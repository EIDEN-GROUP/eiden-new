"use client";

import { useCallback, useEffect, useRef } from "react";

/* Cloudflare Turnstile: bot check that stays invisible for most visitors and
   only shows a click-box when Cloudflare is unsure. Without a site key the
   hook is a no-op and the server skips the check (it needs the secret too). */

/* Site keys are public. This is the EIDEN GROUP widget; it only issues tokens
   for hostnames registered on it, so dev works only when the widget lists
   localhost + 127.0.0.1. */
export const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ||
  "0x4AAAAAAGkgku7qKDaE43mt";

/* The widget only issues tokens for its registered hostnames. Gating the
   script on them stops localhost and the Funnel from waiting for a challenge
   that will never render. Override with NEXT_PUBLIC_TURNSTILE_HOSTS. */
const TURNSTILE_HOSTS = (
  process.env.NEXT_PUBLIC_TURNSTILE_HOSTS?.trim() ||
  "eiden-group.com,www.eiden-group.com"
)
  .split(",")
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean);

function hostCovered(): boolean {
  if (typeof window === "undefined") return true;
  return TURNSTILE_HOSTS.includes(window.location.hostname.toLowerCase());
}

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
 *
 * `action` labels the surface (1-32 chars: letters, digits, `_` or `-`). The
 * server compares it against the action it expects, so a token minted for the
 * contact form cannot be replayed against the rental one.
 */
export function useTurnstile({ action = "submit" }: { action?: string } = {}) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const widgetRef = useRef<string | null>(null);
  const tokenRef = useRef("");
  const waitersRef = useRef<((token: string) => void)[]>([]);
  /* Set when the script or the widget fails (blocked extension, wrong
     hostname, offline). Without it every submit would sit out the full
     timeout waiting for a token that cannot arrive. */
  const erroredRef = useRef(false);

  const settle = useCallback((token: string) => {
    tokenRef.current = token;
    if (!token) return;
    const waiters = waitersRef.current;
    waitersRef.current = [];
    for (const resolve of waiters) resolve(token);
  }, []);

  const fail = useCallback(() => {
    erroredRef.current = true;
    const waiters = waitersRef.current;
    waitersRef.current = [];
    for (const resolve of waiters) resolve("");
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
      if (!TURNSTILE_SITE_KEY || !hostCovered() || widgetRef.current) return;
      erroredRef.current = false;
      loadTurnstile()
        .then((api) => {
          if (elRef.current !== el || widgetRef.current) return;
          widgetRef.current = api.render(el, {
            sitekey: TURNSTILE_SITE_KEY,
            action,
            appearance: "interaction-only",
            language: "auto",
            callback: (token: string) => settle(token),
            "expired-callback": () => settle(""),
            "error-callback": fail,
          });
        })
        .catch(() => {
          /* Blocked script: submit goes out without a token, server decides. */
          fail();
        });
    },
    [settle, fail, action],
  );

  useEffect(
    () => () => {
      if (widgetRef.current) window.turnstile?.remove(widgetRef.current);
      widgetRef.current = null;
    },
    [],
  );

  /** Resolves with the token, waiting up to `timeoutMs` for the check to finish. */
  const getToken = useCallback((timeoutMs = 10000): Promise<string> => {
    if (!TURNSTILE_SITE_KEY || tokenRef.current) return Promise.resolve(tokenRef.current);
    if (!hostCovered() || erroredRef.current) return Promise.resolve("");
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
