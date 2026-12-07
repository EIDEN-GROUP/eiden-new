/* Time-trap shared by the public forms.

   The client sends the moment it rendered the form. We want to reject instant
   submissions, but the client clock can be a few seconds ahead of the server
   (or behind it), and the old strict comparison silently dropped real leads
   whenever it was. Skew is now tolerated in both directions. */

const MIN_FORM_OPEN_MS = 2000;
const MAX_CLOCK_SKEW_MS = 5 * 60_000;
const MAX_FORM_AGE_MS = 24 * 60 * 60_000;

export function timeTrapOk(formLoadedAt: unknown, now: number): boolean {
  const at = Number(formLoadedAt);
  if (!Number.isFinite(at) || at <= 0) return false;

  const elapsed = now - at;
  // Client far in the future: the timestamp is not trustworthy.
  if (elapsed < -MAX_CLOCK_SKEW_MS) return false;
  // Submitted faster than a human could have filled the form.
  if (elapsed >= 0 && elapsed < MIN_FORM_OPEN_MS) return false;
  // Stale tab, or a clock that is badly behind.
  if (elapsed > MAX_FORM_AGE_MS) return false;
  return true;
}