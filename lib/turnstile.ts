/* Server half of Cloudflare Turnstile.

   When the secret is set, every token is checked with the canonical siteverify:
   it must be `success`, carry the action the surface expects, and come from an
   approved frontend hostname. Any failure, including an unreachable verifier
   or a wrong secret, fails closed. Without the secret at all the forms still
   run but bots are not verified, so that state is logged loudly. */

const SECRET =
  process.env.TURNSTILE_SECRET_KEY?.trim() ||
  process.env.TURNSTILE_SECRET?.trim() ||
  "";

/* Site keys are public; same widget as components/ui/turnstile.tsx. */
const SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ||
  "0x4AAAAAAGkgku7qKDaE43mt";

/* Hostnames a token may originate from. Production must never list localhost
   or 127.0.0.1. These match the widget's registered domains; override per
   deployment with TURNSTILE_HOSTNAMES. */
const DEFAULT_HOSTNAMES =
  process.env.NODE_ENV === "production"
    ? "eiden-group.com,www.eiden-group.com"
    : "localhost,127.0.0.1";

const HOSTNAMES = new Set(
  (process.env.TURNSTILE_HOSTNAMES?.trim() || DEFAULT_HOSTNAMES)
    .split(",")
    .map((hostname) => hostname.trim().toLowerCase())
    .filter(Boolean),
);

/* Local/preview switch only. Production must leave this unset (default true);
   the widget is domain-locked, so unregistered hosts cannot mint a token. */
const ENFORCE = (process.env.TURNSTILE_ENFORCE ?? "true").trim().toLowerCase() !== "false";

if (!ENFORCE) {
  console.warn("[turnstile] TURNSTILE_ENFORCE=false: verification is OFF for this deployment.");
}

if (!SECRET && SITE_KEY) {
  console.warn(
    "[turnstile] TURNSTILE_SECRET_KEY is not set: the widget renders but bots are NOT verified. " +
      "Add the secret from the Cloudflare Turnstile dashboard.",
  );
}

export type TurnstileResult = "passed" | "failed" | "skipped";

export async function verifyTurnstile(
  token: unknown,
  ip: string,
  expectedAction?: string,
): Promise<TurnstileResult> {
  /* Unconfigured is treated as "not installed", never as "verified". */
  if (!SECRET || !ENFORCE) return "skipped";

  if (typeof token !== "string" || token.length === 0 || token.length > 2048) {
    return "failed";
  }
  if (HOSTNAMES.size === 0) {
    console.error("[turnstile] no allowed hostnames configured");
    return "failed";
  }

  const form = new URLSearchParams({ secret: SECRET, response: token });
  if (ip && ip !== "unknown") form.set("remoteip", ip);

  let json: {
    success?: boolean;
    action?: string;
    hostname?: string;
    "error-codes"?: string[];
  };
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[turnstile] siteverify", res.status);
      return "failed";
    }
    json = (await res.json()) as typeof json;
  } catch {
    // Cloudflare unreachable: fail closed. A CAPTCHA that opens on error is
    // no protection at all.
    console.error("[turnstile] siteverify unreachable");
    return "failed";
  }

  if (!json.success) {
    if (json["error-codes"]?.includes("invalid-input-secret")) {
      console.error("[turnstile] TURNSTILE_SECRET_KEY is wrong");
    }
    return "failed";
  }
  if (expectedAction && json.action !== expectedAction) {
    console.error(`[turnstile] action mismatch: got ${json.action}, expected ${expectedAction}`);
    return "failed";
  }
  if (!HOSTNAMES.has((json.hostname ?? "").toLowerCase())) {
    console.error(`[turnstile] hostname not allowed: ${json.hostname}`);
    return "failed";
  }
  return "passed";
}
