/* Server half of Cloudflare Turnstile. Enforced only when the secret is set,
   so a deploy without it keeps the forms working. */

const SECRET = process.env.TURNSTILE_SECRET_KEY?.trim() ?? "";

export type TurnstileResult = "passed" | "failed" | "skipped";

export async function verifyTurnstile(token: unknown, ip: string): Promise<TurnstileResult> {
  if (!SECRET) return "skipped";
  if (typeof token !== "string" || !token || token.length > 2048) return "failed";

  const form = new URLSearchParams({ secret: SECRET, response: token });
  if (ip && ip !== "unknown") form.set("remoteip", ip);

  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(5000),
    });
    const json = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (json.success) return "passed";
    // A bad secret is our misconfiguration, not the visitor's fault.
    if (json["error-codes"]?.includes("invalid-input-secret")) {
      console.error("[turnstile] TURNSTILE_SECRET_KEY is wrong");
      return "skipped";
    }
    return "failed";
  } catch {
    // Cloudflare unreachable: don't drop a real lead over it.
    return "skipped";
  }
}
