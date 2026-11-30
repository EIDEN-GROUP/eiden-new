import { promises as dns } from "node:dns";

/* Bots type made-up addresses; mailing a confirmation to them bounces back
   to our inbox and hurts the sending domain. A domain with no MX (and no
   A/AAAA fallback, RFC 5321 §5.1) cannot receive mail at all. */

const cache = new Map<string, { ok: boolean; at: number }>();
const TTL_MS = 6 * 60 * 60 * 1000;
const TIMEOUT_MS = 2500;

/* Only these mean "the domain does not exist / has no records". Anything
   else (timeout, resolver down) fails open so a DNS hiccup never drops a lead. */
const DEFINITE_MISS = new Set(["ENOTFOUND", "ENODATA", "NXDOMAIN"]);

async function hasRecords(lookup: () => Promise<unknown[]>): Promise<boolean | null> {
  try {
    const records = await lookup();
    return records.length > 0;
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code ?? "";
    return DEFINITE_MISS.has(code) ? false : null;
  }
}

async function check(domain: string): Promise<boolean> {
  const mx = await hasRecords(async () =>
    (await dns.resolveMx(domain)).filter((r) => r.exchange && r.exchange !== "."),
  );
  if (mx !== false) return true;
  const a = await hasRecords(() => dns.resolve4(domain));
  if (a !== false) return true;
  const aaaa = await hasRecords(() => dns.resolve6(domain));
  return aaaa !== false;
}

export async function emailDomainAcceptsMail(email: string): Promise<boolean> {
  const domain = email.split("@").pop()?.toLowerCase() ?? "";
  if (!domain) return false;

  const hit = cache.get(domain);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.ok;

  const ok = await Promise.race([
    check(domain),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), TIMEOUT_MS)),
  ]);
  // Timed out: let it through, but don't remember the guess.
  if (ok === null) return true;
  cache.set(domain, { ok, at: Date.now() });
  if (cache.size > 5000) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }
  return ok;
}
