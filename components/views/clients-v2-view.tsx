"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, SlidersHorizontal, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties,} from "react";
import { createPortal } from "react-dom";
import { scrollToElement, scrollToTop, setScrollLock } from "@/components/providers/smooth-scroll";
import { useLanguage } from "@/components/providers/language-provider";
import { HeroVideo } from "@/components/ui/hero-video";
import { getProjectCase } from "@/lib/data/projects/index";
import { useFooterRevealed } from "@/lib/footer-reveal";
import { useHydrated } from "@/lib/hooks";
import { portfolioProjectUrl, projects, type ProjectCategory, } from "@/lib/data/site";
import { cn } from "@/lib/utils";

type Project = (typeof projects)[number];
type Filter = ProjectCategory | "all";

const FILTERS: Filter[] = [
  "all",
  "web",
  "hospitality",
  "restaurants",
  "lounge",
  "education",
  "health",
  "product",
];

const SHOW_FILTERS = false;
const ZOOM ="transition-transform duration-[1100ms] ease-[var(--ease-brand)] group-hover:scale-[1.05] motion-reduce:transition-none";
/* Hidden from the frontend without deleting anything: medical-bay and
   droguerie-souss are kept in `projects` and keep their routes on disk.
   Restore them by removing their slugs from this set. */
const HIDDEN = new Set<string>([
  "anisal",
  "madaef",
  "centre-accompagnement",
  "medical-bay",
  "droguerie-souss",
  "pulso",
  "twino",
]);
const LISTED = projects.filter((project) => !HIDDEN.has(project.slug));
// Three cards per screen: the big one is first on screens 1, 3, 5… and last on 2, 4…
const ORDER = [
  "lunja-village",
  "educazen-kids",
  "bopassage",

  "dmc-morocco",
  "mabrouk",
  "chillout-lounge",

  "medical-bay",
  "droguerie-souss",

  "pulso",
  "twino",
];
const WALL: Project[] = [
  ...ORDER.flatMap((slug) => LISTED.filter((project) => project.slug === slug)),
  ...LISTED.filter((project) => !ORDER.includes(project.slug)),
];

const V2_CASES: Record<string, string> = {
  "lunja-village": "/lunja-village",
  bopassage: "/bopassage",
  "dmc-morocco": "/dmc-morocco",
  "educazen-kids": "/educazen-kids",
  "medical-bay": "/medical-bay",
  "droguerie-souss": "/droguerie-souss",
  anisal: "/anisal",
  madaef: "/madaef",
  "chillout-lounge": "/chillout-lounge",
  mabrouk: "/mabrouk",
  "centre-accompagnement": "/ca-challenge-academy",
};

/* Our own products: the card opens the live product, not a case study. */
const EXTERNAL: Record<string, string> = {
  pulso: "https://pulso-theta-seven.vercel.app",
  twino: "https://twino.eiden-group.com",
};

/* Product screens read left to right: keep the logo and headline in frame
   when the tile crops the sides. */
const FOCUS: Record<string, string> = {
  pulso: "object-left",
  twino: "object-left",
};

const COVERS: Record<string, string> = {
  bopassage: "/work/bopassage/bopassage-cover.jpg",
};

const VIDEOS: Record<string, { src: string; poster: string }> = {
  "lunja-village": {
    src: "/work/lunja-village/lunja-web-1080p.mp4",
    poster: "/work/lunja-village/lunja-poster.jpg",
  },
  "educazen-kids": {
    src: "/work/educazen-kids/educazenkids.mp4",
    poster: "/work/educazen-kids/educazen-hero.png",
  },
  "bopassage": {
    src: "/work/bopassage/bo_passage_siteweb.mp4",
    poster: "/work/bopassage/bopassage-cover.jpg",
  },
  "dmc-morocco": {
    src: "/work/dmc-morocco/dmc-web-1080p.mp4",
    poster: "/work/dmc-morocco/dmc-poster.jpg",
  },
  mabrouk: {
    src: "/work/mabrouk/mabrouk-web-1080p.mp4",
    poster: "/work/mabrouk/mabrouk-poster.jpg",
  },
  "chillout-lounge": {
    src: "/work/chillout-lounge/chilloutt-web-1080p.mp4",
    poster: "/work/chillout-lounge/chillout-poster.jpg",
  },
  pulso: {
    src: "/work/pulso/pulso-90s.mp4",
    poster: "/work/pulso/pulso-poster.jpg",
  },
};

const THUMBS = FILTERS.reduce(
  (thumbs, filter) => {
    const found =
      filter === "all"
        ? LISTED[0]
        : LISTED.find((project) => project.category === filter);
    thumbs[filter] = (found ?? LISTED[0]).image;
    return thumbs;
  },
  {} as Record<Filter, string>,
);

export function ClientsV2View() {
  const { t } = useLanguage();
  const page = t.pages.clients;
  const copy = page.v2;
  const [active, setActive] = useState<Filter>("all");
  const wall = useRef<HTMLDivElement>(null);

  // A new industry starts the wall from its first project.
  const pick = useCallback((filter: Filter) => {
    setActive((current) => (current === filter && filter !== "all" ? "all" : filter));
    const node = wall.current;
    if (!node) return;
    if (window.matchMedia("(min-width: 1024px)").matches) {
      if (window.scrollY > 0) scrollToTop();
    } else {
      scrollToElement(node, -72);
    }
  }, []);

  const counts = useMemo(() => {
    const tally = { all: WALL.length } as Record<Filter, number>;
    for (const filter of FILTERS) {
      if (filter === "all") continue;
      tally[filter] = WALL.filter((project) => project.category === filter).length;
    }
    return tally;
  }, []);

  const shown = useMemo(
    () =>
      active === "all"
        ? WALL
        : WALL.filter((project) => project.category === active),
    [active],
  );

  const screens = useMemo(() => {
    const grouped: { project: Project; index: number }[][] = [];
    shown.forEach((project, index) => {
      if (index % 3 === 0) grouped.push([]);
      grouped[grouped.length - 1].push({ project, index });
    });
    return grouped;
  }, [shown]);

  return (
    <div data-nav-tone="light" className="bg-canvas text-ink">
      <div className="lg:grid lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] xl:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <Rail
          eyebrow={page.eyebrow}
          title={page.workTitle}
          lead={page.workLead}
          active={active}
          counts={counts}
          labels={page.filters}
          onPick={pick}
        />

        <div ref={wall} className="min-w-0 scroll-mt-24 p-1.5 lg:scroll-mt-0">
          {shown.length === 0 ? (
            <p className="text-ink/55 px-4 py-24 text-[0.9375rem]">{page.empty}</p>
          ) : (
            <div key={active} className="grid gap-1.5">
              {screens.map((screen, row) => (
                <div
                  key={row}
                  className={cn(
                    "grid grid-cols-1 gap-1.5 sm:grid-cols-2",
                    screen.length === 2
                      ? "sm:h-[calc((100svh-1.125rem)/2)] sm:grid-rows-1"
                      : "sm:h-[calc(100svh-0.75rem)] sm:grid-rows-2",
                  )}
                >
                  {screen.map(({ project, index }, slot) => (
                    <Tile
                      key={project.slug}
                      project={project}
                      index={index}
                      image={COVERS[project.slug] ?? project.image}
                      video={VIDEOS[project.slug]}
                      className={place(screen.length, row, slot)}
                      category={page.filters[project.category]}
                      line={page.projectLines[project.slug]}
                      label={page.viewProject}
                    />
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {SHOW_FILTERS ? (
        <FilterDock
          active={active}
          counts={counts}
          labels={page.filters}
          copy={copy}
          onPick={setActive}
        />
      ) : null}
    </div>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   The rail   everything the old page put in a hero, stood on its side
   ──────────────────────────────────────────────────────────────────────── */

function Rail({
  eyebrow,
  title,
  lead,
  active,
  counts,
  labels,
  onPick,
}: {
  eyebrow: string;
  title: string;
  lead: string;
  active: Filter;
  counts: Record<Filter, number>;
  labels: Record<Filter, string>;
  onPick: (filter: Filter) => void;
}) {
  return (
    <aside className="border-ink/10 no-scrollbar relative z-20 border-b lg:sticky lg:top-0 lg:h-dvh lg:self-start lg:overflow-y-auto lg:border-r lg:border-b-0">
      <div className="flex h-full flex-col px-5 pt-24 pb-6 sm:px-10 sm:pt-32 lg:px-7 lg:pt-30 lg:pb-6 xl:px-9">
        <p className="eyebrow text-teal flex items-center gap-3">
          <span aria-hidden className="h-px w-8 bg-current opacity-50" />
          {eyebrow}
        </p>

        <h1 className="text-ink mt-6 text-[clamp(1.75rem,4.4vw,2.5rem)] lg:mt-7 lg:text-[clamp(1.6rem,2.1vw,2.15rem)]">
          {title}
        </h1>

        <p className="text-ink/55 mt-5 max-w-md text-[0.9375rem] leading-relaxed lg:mt-6 lg:text-[0.9375rem]">
          {lead}
        </p>

        <Industries active={active} counts={counts} labels={labels} onPick={onPick} />
      </div>
    </aside>
  );
}

/* ────────────────────────────────────────────────────────────────────────────
   Industries   a mosaic of colour blocks, one per trade, each a filter
   ──────────────────────────────────────────────────────────────────────── */

const INDUSTRY: Partial<Record<Filter, { tone: string; mark: string }>> = {
  all: { tone: "bg-ink text-beige", mark: "text-teal-lt" },
  hospitality: { tone: "bg-teal text-beige", mark: "text-beige" },
  education: { tone: "bg-gold text-ink", mark: "text-ink" },
  restaurants: { tone: "bg-beige text-teal-dk", mark: "text-teal-dk" },
  lounge: { tone: "bg-beige-dk text-ink", mark: "text-ink" },
  health: { tone: "bg-teal-dk text-beige", mark: "text-beige" },
  web: { tone: "bg-ink text-beige", mark: "text-gold" },
  product: { tone: "bg-beige text-ink", mark: "text-teal" },
};

// Five blocks: "All" across the top, the biggest trade tall on the left.
const SPANS_FIVE = ["col-span-2", "row-span-2", "", "", "col-span-2"];

function Industries({
  active,
  counts,
  labels,
  onPick,
}: {
  active: Filter;
  counts: Record<Filter, number>;
  labels: Record<Filter, string>;
  onPick: (filter: Filter) => void;
}) {
  const trades = FILTERS.filter((filter) => filter !== "all" && counts[filter] > 0).sort(
    (a, b) => counts[b] - counts[a],
  );
  const blocks: Filter[] = ["all", ...trades];

  return (
    <div
      role="group"
      aria-label={labels.all}
      className="mt-8 grid h-[26rem] grid-cols-2 grid-rows-4 gap-1.5 sm:h-[30rem] lg:mt-9 lg:h-auto lg:min-h-[22rem] lg:flex-1"
    >
      {blocks.map((filter, index) => {
        const look = INDUSTRY[filter] ?? INDUSTRY.all!;
        const on = active === filter;
        const dimmed = active !== "all" && !on;
        return (
          <button
            key={filter}
            type="button"
            aria-pressed={on}
            onClick={() => onPick(filter)}
            className={cn(
              "group/block relative flex flex-col items-start justify-start overflow-hidden rounded-xl p-3.5 text-left xl:p-4",
              "focus-visible:outline-gold focus-visible:outline-2 focus-visible:outline-offset-2",
              "transition-[opacity,filter] duration-500 ease-[var(--ease-brand)] motion-reduce:transition-none",
              look.tone,
              blocks.length === 5 ? SPANS_FIVE[index] : index === 0 ? "col-span-2" : "",
              dimmed && "opacity-35 saturate-50 hover:opacity-80 hover:saturate-100",
            )}
          >
            <span className="font-display block text-[1.15rem] leading-[1.05] font-semibold tracking-[-0.03em] xl:text-[1.3rem]">
              {labels[filter]}
            </span>
            <span className="numeral absolute bottom-3 left-3.5 text-[0.75rem] tabular-nums opacity-70 xl:left-4">
              {counts[filter]}
            </span>
            <Mark
              filter={filter}
              className={cn(
                "absolute right-3 bottom-3 h-[34%] max-h-20 w-auto transition-transform duration-700 ease-[var(--ease-brand)] group-hover/block:-translate-y-1 motion-reduce:transition-none",
                look.mark,
              )}
            />
          </button>
        );
      })}
    </div>
  );
}

/* Drawn marks, one per trade, in the block's own ink. */
function Mark({ filter, className }: { filter: Filter; className?: string }) {
  const common = {
    "aria-hidden": true,
    className,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 3,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };
  switch (filter) {
    case "hospitality": // an arched doorway with its key
      return (
        <svg viewBox="0 0 64 80" {...common}>
          <path d="M8 78V32a24 24 0 0 1 48 0v46" />
          <path d="M20 78V36a12 12 0 0 1 24 0v42" />
          <circle cx="32" cy="54" r="3.5" fill="currentColor" stroke="none" />
        </svg>
      );
    case "education": // an open book
      return (
        <svg viewBox="0 0 80 56" {...common}>
          <path d="M40 12C31 5 17 4 4 7v42c13-3 27-2 36 5 9-7 23-8 36-5V7C63 4 49 5 40 12z" />
          <path d="M40 12v42" />
        </svg>
      );
    case "restaurants": // a cup and its steam
      return (
        <svg viewBox="0 0 72 72" {...common}>
          <path d="M8 34h44v10a20 20 0 0 1-20 20h-4A20 20 0 0 1 8 44z" />
          <path d="M52 38h4a8 8 0 0 1 0 16h-6" />
          <path d="M22 24c-3-4 3-7 0-11M34 24c-3-4 3-7 0-11" />
        </svg>
      );
    case "lounge": // a crescent over the horizon
      return (
        <svg viewBox="0 0 72 72" {...common}>
          <path d="M44 10a24 24 0 1 0 18 34A20 20 0 0 1 44 10z" fill="currentColor" stroke="none" />
          <path d="M6 66h60" />
        </svg>
      );
    case "health":
      return (
        <svg viewBox="0 0 64 64" {...common}>
          <path d="M24 6h16v18h18v16H40v18H24V40H6V24h18z" />
        </svg>
      );
    default: // all work: four tiles of a wall
      return (
        <svg viewBox="0 0 64 64" {...common} fill="currentColor" stroke="none">
          <rect x="4" y="4" width="26" height="34" rx="4" />
          <rect x="34" y="4" width="26" height="18" rx="4" />
          <rect x="34" y="26" width="26" height="34" rx="4" />
          <rect x="4" y="42" width="26" height="18" rx="4" />
        </svg>
      );
  }
}

/* ────────────────────────────────────────────────────────────────────────────
   One brick of the wall
   ──────────────────────────────────────────────────────────────────────── */

// On a phone the big card fills the screen and the others go two to a screen.
const WHOLE_SCREEN = "h-[calc(100svh-0.75rem)]";
const HALF_SCREEN = "h-[calc((100svh-1.125rem)/2)]";

function place(size: number, row: number, slot: number) {
  if (size === 1) return cn(WHOLE_SCREEN, "sm:col-span-2 sm:row-span-2");
  if (size === 2) return HALF_SCREEN;
  const left = row % 2 === 0;
  if (slot !== (left ? 0 : size - 1)) return HALF_SCREEN;
  return cn(
    WHOLE_SCREEN,
    "sm:row-start-1 sm:row-span-2",
    left ? "sm:col-start-1" : "sm:col-start-2",
  );
}

function Tile({
  project,
  image,
  video,
  index,
  className,
  category,
  line,
  label,
}: {
  project: Project;
  image: string;
  video?: { src: string; poster: string };
  index: number;
  className?: string;
  category: string;
  line: string;
  label: string;
}) {
  const external = EXTERNAL[project.slug];
  const cased = !external && Boolean(getProjectCase(project.slug));
  const href =
    external ??
    V2_CASES[project.slug] ??
    (cased ? `/projects/${project.slug}` : portfolioProjectUrl(project.slug));

  const Tag = cased ? Link : "a";
  const opening = cased
    ? { transitionTypes: ["case-open"] }
    : { target: "_blank" as const, rel: "noreferrer noopener" };

  return (
    <Tag
      href={href}
      {...opening}
      style={
        {
          animationDelay: `${Math.min(index * 45, 450)}ms`,
        } as CSSProperties
      }
      className={cn(
        "group focus-visible:outline-gold relative block focus-visible:outline-2 focus-visible:-outline-offset-2 sm:h-auto",
        "motion-safe:[animation:eiden-tile-in_0.7s_var(--ease-brand)_both]",
        className,
      )}
    >
      <div className="bg-ink/5 relative size-full overflow-hidden rounded-xl">
        {video ? (
          <HeroVideo
            src={video.src}
            poster={video.poster}
            title={`Vidéo de présentation — ${project.name}`}
            className={cn("absolute inset-0", FOCUS[project.slug], ZOOM)}
          />
        ) : (
          <Image
            src={image}
            alt={project.imageAlt}
            fill
            sizes="(max-width: 1024px) 80vw, 75vw"
            quality={95}
            priority={index === 0}
            className={cn("size-full object-cover", FOCUS[project.slug], ZOOM)}
          />
        )}

        <span aria-hidden className="from-ink/95 via-ink/25 pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent opacity-0 transition-opacity duration-500 ease-[var(--ease-brand)] group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100" />

        <span className="numeral text-canvas absolute top-3 left-3.5 text-[0.7rem] font-bold tracking-[0.14em] mix-blend-difference">
          {String(index + 1).padStart(2, "0")}
        </span>

        <div className="absolute inset-x-0 bottom-0 translate-y-2 p-4 opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-brand)] group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none sm:p-5 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
          <p className="font-label text-gold text-[0.62rem] font-bold tracking-[0.2em] uppercase">
            {category}
          </p>
          <h2 className="font-display text-canvas mt-2 text-[1.0625rem] leading-snug font-bold tracking-[-0.02em] sm:text-lg">
            {project.name}
          </h2>
          <p className="text-canvas/60 mt-1.5 line-clamp-2 max-w-md text-[0.875rem] leading-relaxed">
            {line}
          </p>
        </div>

        <span aria-hidden className="bg-canvas text-ink absolute right-4 bottom-4 flex size-9 scale-75 items-center justify-center rounded-full opacity-0 transition-[opacity,scale] duration-400 ease-[var(--ease-brand)] group-hover:scale-100 group-hover:opacity-100 motion-reduce:transition-none" title={label}>
          <ArrowUpRight className="size-4" strokeWidth={2} />
        </span>
      </div>
    </Tag>
  );
}


type Copy = {
  filterCta: string;
  filterTitle: string;
  filterClose: string;
};

function FilterDock({
  active,
  counts,
  labels,
  copy,
  onPick,
}: {
  active: Filter;
  counts: Record<Filter, number>;
  labels: Record<Filter, string>;
  copy: Copy;
  onPick: (filter: Filter) => void;
}) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);

  const footerRevealed = useFooterRevealed();
  const stowed = open || footerRevealed;

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <div className="pointer-events-none fixed right-[4.75rem] bottom-5 z-50 sm:right-[5.5rem] sm:bottom-8">
        <button
          ref={opener}
          type="button"
          onClick={() => setOpen(true)}
          aria-haspopup="dialog"
          aria-expanded={open}
          tabIndex={stowed ? -1 : undefined}
          aria-hidden={stowed || undefined}
          className={cn(
            "glass-dark bg-ink text-canvas hover:bg-teal flex h-11 items-center gap-3 rounded-full pr-4 pl-5",
            "shadow-[0_14px_44px_-16px_rgba(0,0,0,0.8)] transition-[color,border-color,opacity,scale] duration-300 ease-[var(--ease-brand)] motion-reduce:transition-none",
            stowed
              ? "scale-90 opacity-0"
              : "pointer-events-auto scale-100 opacity-100",
          )}
        >
          <span className="font-label text-[0.7rem] font-bold tracking-[0.22em] uppercase">
            {copy.filterCta}
          </span>
          {active === "all" ? (
            <SlidersHorizontal className="size-3.5" strokeWidth={2} aria-hidden />
          ) : (
            <span aria-hidden className="bg-gold size-2 rounded-full" />
          )}
        </button>
      </div>

      <FilterSheet
        open={open}
        active={active}
        counts={counts}
        labels={labels}
        copy={copy}
        onPick={(filter) => {
          onPick(filter);
          close();
        }}
        onClose={() => {
          close();
          opener.current?.focus();
        }}
      />
    </>
  );
}

function FilterSheet({
  open,
  active,
  counts,
  labels,
  copy,
  onPick,
  onClose,
}: {
  open: boolean;
  active: Filter;
  counts: Record<Filter, number>;
  labels: Record<Filter, string>;
  copy: Copy;
  onPick: (filter: Filter) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const hydrated = useHydrated();

  useEffect(() => {
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") return onClose();
      if (event.key !== "Tab") return;

      const stops = dialog.current?.querySelectorAll<HTMLElement>(
        "button:not([tabindex='-1'])",
      );
      if (!stops?.length) return;
      const first = stops[0];
      const last = stops[stops.length - 1];
      const on = document.activeElement;

      if (event.shiftKey && (on === first || !dialog.current?.contains(on))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && on === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  /* The wall behind is held still, the smooth scroll included. */
  useEffect(() => {
    if (!open) return;
    setScrollLock(true);
    return () => setScrollLock(false);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    closer.current?.focus();
  }, [open]);

  if (!hydrated) return null;

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={copy.filterTitle}
      inert={!open ? true : undefined}
      className={cn(
        "fixed inset-0 z-[100] overscroll-contain",
        "transition-opacity duration-[500ms] ease-[cubic-bezier(0.65,0,0.35,1)] motion-reduce:transition-none",
        open ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    >
      <button
        type="button"
        tabIndex={-1}
        onClick={onClose}
        aria-label={copy.filterClose}
        className="absolute inset-0 cursor-default bg-black/90 backdrop-blur-[48px] md:bg-black/80 md:backdrop-blur-[32px]"
      />

      <div className="relative flex h-full items-center justify-center overflow-y-auto px-5 py-24 sm:px-10">
        <div className="w-full max-w-[56rem]">
          <p className="text-canvas/80 text-[0.9375rem]">{copy.filterTitle}</p>

          <ul className="mt-5 grid gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
            {FILTERS.map((filter) => {
              const on = filter === active;

              return (
                <li key={filter}>
                  {/* No rule around the card. It is told from the ground by its
                      own lift alone, so eight of them read as one block of
                      tiles rather than as eight framed boxes. */}
                  <button
                    type="button"
                    onClick={() => onPick(filter)}
                    aria-pressed={on}
                    className={cn(
                      "focus-visible:outline-gold flex w-full items-stretch gap-3 rounded-lg p-1.5 text-left",
                      "transition-colors duration-300 ease-[var(--ease-brand)] focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none",
                      on
                        ? "bg-canvas/22"
                        : "bg-canvas/[0.07] hover:bg-canvas/[0.14]",
                    )}
                  >
                    <span className="bg-canvas/10 relative size-[5.375rem] shrink-0 overflow-hidden rounded-md">
                      <Image
                        src={THUMBS[filter]}
                        alt={`Vision client — ${String(filter)} — tarif et contenu EIDEN`}
                        fill
                        sizes="86px"
                        className="object-cover"
                      />
                    </span>

                    <span className="flex min-w-0 flex-1 flex-col justify-between py-1.5 pr-2">
                      <span className="text-canvas line-clamp-2 text-[0.9375rem] leading-snug font-medium">
                        {labels[filter]}
                      </span>
                      <span className="numeral text-canvas/35 text-[0.7rem]">
                        {String(counts[filter]).padStart(2, "0")}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* The closer takes the dock own place, so the corner does one job. */}
      <button
        ref={closer}
        type="button"
        onClick={onClose}
        aria-label={copy.filterClose}
        className="bg-canvas/12 text-canvas hover:bg-canvas hover:text-ink absolute right-[4.75rem] bottom-5 flex size-11 items-center justify-center rounded-lg transition-colors duration-300 ease-[var(--ease-brand)] motion-reduce:transition-none sm:right-[5.5rem] sm:bottom-8"
      >
        <X className="size-4.5" strokeWidth={1.8} aria-hidden />
      </button>
    </div>,
    document.body,
  );
}
