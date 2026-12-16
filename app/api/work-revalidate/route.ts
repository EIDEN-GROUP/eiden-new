import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { workTag } from "@/lib/work-feed";

/* EIDEN-DRIVE calls this when a manager approves or takes down a file, so the
   client's project page refetches its feed on the next visit instead of
   waiting for the hourly check. The shared secret is the only auth. */

const SLUG = /^[a-z0-9-]{1,60}$/;

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function POST(req: Request) {
  const secret = process.env.SITE_REVALIDATE_SECRET;
  const given = req.headers.get("x-revalidate-secret") ?? "";
  if (!secret || !same(given, secret)) {
    return Response.json({ ok: false }, { status: 401 });
  }

  const body = (await req.json().catch(() => null)) as { client?: unknown } | null;
  const client = typeof body?.client === "string" ? body.client : "";
  if (!SLUG.test(client)) return Response.json({ ok: false }, { status: 400 });

  revalidateTag(workTag(client), { expire: 0 });
  return Response.json({ ok: true });
}
