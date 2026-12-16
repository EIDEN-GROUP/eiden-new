import type { PartItem } from "@/components/case-v2/parts";

/* Photos and videos the team approved in EIDEN-DRIVE for a project page.
   Cached for an hour and tagged, so EIDEN-DRIVE can refresh one client's page
   the moment a manager approves or takes something down
   (see app/api/work-revalidate). If the drive is unreachable the page keeps
   the work it ships with: the feed only ever adds to it. */

export const DRIVE_ORIGIN = "https://drive.eiden-group.com";

export type FeedItem = {
  id: string;
  part: "photos" | "video" | "design" | "creative";
  kind: "image" | "video";
  caption: string | null;
  src: string;
  poster: string | null;
};

export type WorkExtra = Partial<Record<FeedItem["part"], PartItem[]>>;

export const workTag = (client: string) => `work-${client}`;

const fromDrive = (url: string) => url.startsWith(`${DRIVE_ORIGIN}/api/site/media/`);

export async function getWorkExtra(client: string, name: string): Promise<WorkExtra> {
  try {
    const res = await fetch(`${DRIVE_ORIGIN}/api/site/feed?client=${encodeURIComponent(client)}`, {
      next: { revalidate: 3600, tags: [workTag(client)] },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return {};
    const { items } = (await res.json()) as { items?: FeedItem[] };
    const extra: WorkExtra = {};
    for (const item of items ?? []) {
      if (!fromDrive(item.src)) continue;
      const alt = { fr: item.caption || name, en: item.caption || name };
      const entry: PartItem =
        item.kind === "video"
          ? { kind: "video", src: item.src, poster: item.poster && fromDrive(item.poster) ? item.poster : "", alt }
          : { kind: "image", src: item.src, alt };
      (extra[item.part] ??= []).push(entry);
    }
    return extra;
  } catch {
    return {};
  }
}
