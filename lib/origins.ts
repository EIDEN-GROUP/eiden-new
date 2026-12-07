import { siteConfig } from "@/lib/data/site";

/* Only the canonical production origin is hardcoded. Every other origin
   (www, previews, localhost) must come from ALLOWED_ORIGINS, so a deployment
   cannot quietly start accepting a stray origin. */

const PRIMARY_ORIGIN = siteConfig.url.replace(/\/+$/, "");

function normalize(value: string): string {
  const trimmed = value.trim().replace(/\/+$/, "");
  if (!trimmed) return "";
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    return url.origin;
  } catch {
    return "";
  }
}

const EXTRA_ORIGINS = (process.env.ALLOWED_ORIGINS ?? "")
  .split(",")
  .map(normalize)
  .filter(Boolean);

export const ALLOWED_ORIGINS = new Set([PRIMARY_ORIGIN, ...EXTRA_ORIGINS]);

/** Exact-origin check, normalised so a trailing slash or casing cannot slip by. */
export function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  const normalized = normalize(origin);
  return normalized !== "" && ALLOWED_ORIGINS.has(normalized);
}