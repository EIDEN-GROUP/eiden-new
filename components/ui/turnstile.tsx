"use client";

import { useCallback, useEffect, useRef } from "react";

/* Cloudflare Turnstile: bot check that stays invisible for most visitors and
   only shows a click-box when Cloudflare is unsure. Without a site key the
   hook is a no-op and the server skips the check (it needs the secret too). */

/* Site keys are public. Production defaults to the eiden-group.com widget;
   it refuses other hostnames, so dev stays off unless the env var is set. */
export const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ||
  (process.env.NODE_ENV === "production" ? "0x4AAAAAAGa9L4TLyxek-NLb" : "");

const SCRIPT_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile")));
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("turnstile"));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
}

/**
 * Usage: put `<div ref={turnstile.attach} />` near the submit button, then
 * `await turnstile.getToken()` in the submit handler and `turnstile.reset()`
 * after every attempt (tokens are single-use).
 */
export function useTurnstile() {
  const elRef = useRef<HTMLDivElement | null>(null);
  const widgetRef = useRef<string | null>(null);
  const tokenRef = useRef("");
  const waitersRef = useRef<((token: string) => void)[]>([]);

  const settle = useCallback((token: string) => {
    tokenRef.current = token;
    if (!token) return;
    const waiters = waitersRef.current;
    waitersRef.current = [];
    for (const resolve of waiters) resolve(token);
  }, []);

  const mount = useCallback(
    (el: HTMLDivElement | null) => {
      elRef.current = el;
      if (!el) {
        // Unmounted (e.g. the diagnostic left its last step): drop the widget
        // so it renders fresh next time.
        if (widgetRef.current) window.turnstile?.remove(widgetRef.current);
        widgetRef.current = null;
        tokenRef.current = "";
        return;
      }
      if (!TURNSTILE_SITE_KEY || widgetRef.current) return;
      loadTurnstile()
        .then((api) => {
          if (elRef.current !== el || widgetRef.current) return;
          widgetRef.current = api.render(el, {
            sitekey: TURNSTILE_SITE_KEY,
            appearance: "interaction-only",
            language: "auto",
            callback: (token: string) => settle(token),
            "expired-callback": () => settle(""),
            "error-callback": () => settle(""),
          });
        })
        .catch(() => {
          /* Blocked script: submit goes out without a token, server decides. */
        });
    },
    [settle],
  );

  useEffect(
    () => () => {
      if (widgetRef.current) window.turnstile?.remove(widgetRef.current);
      widgetRef.current = null;
    },
    [],
  );

  /** Resolves with the token, waiting up to `timeoutMs` for the check to finish. */
  const getToken = useCallback((timeoutMs = 15000): Promise<string> => {
    if (!TURNSTILE_SITE_KEY || tokenRef.current) return Promise.resolve(tokenRef.current);
    return new Promise((resolve) => {
      const timer = setTimeout(() => resolve(tokenRef.current), timeoutMs);
      waitersRef.current.push((token) => {
        clearTimeout(timer);
        resolve(token);
      });
    });
  }, []);

  const reset = useCallback(() => {
    tokenRef.current = "";
    if (widgetRef.current) window.turnstile?.reset(widgetRef.current);
  }, []);

  return { attach: mount, getToken, reset };
}
