"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import { setScrollLock } from "@/components/providers/smooth-scroll";
import { Caption, Chapter, useSay, type Say } from "@/components/case-v2/kit";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

export type PartItem =
  | { kind: "image"; src: string; alt: Say }
  | { kind: "video"; src: string; poster: string; alt: Say };

export type Part = {
  id: string;
  label: Say;
  /** Empty: the box reads "coming soon" and does not open. */
  items: PartItem[];
};

/** Adds the work approved in EIDEN-DRIVE after what the page ships with. */
export function withExtra(
  parts: Part[],
  extra: Partial<Record<string, PartItem[]>> = {},
): Part[] {
  return parts.map((part) => ({ ...part, items: [...part.items, ...(extra[part.id] ?? [])] }));
}

export const WORK_CHAPTER = {
  id: "le-travail",
  label: { fr: "Nos créations", en: "Our work" },
};

export const countWork = (parts: Part[]) =>
  parts.reduce((n, part) => n + part.items.length, 0);

/** Chapters with "Our work" last, only when there is work to show. */
export function withWorkChapter<T extends { id: string }>(chapters: readonly T[], parts: Part[]) {
  const base = chapters.filter((chapter) => chapter.id !== WORK_CHAPTER.id);
  return countWork(parts) ? [...base, WORK_CHAPTER] : base;
}

/** The project's "Our work" chapter: its four boxes, or nothing while all four are empty. */
export function WorkChapter({ index, client, parts }: { index: number; client: string; parts: Part[] }) {
  const say = useSay();
  const total = countWork(parts);
  if (!total) return null;

  return (
    <Chapter id={WORK_CHAPTER.id}>
      <Caption
        index={index}
        title={say({
          fr: `Tout ce que nous avons créé pour ${client}.`,
          en: `Everything we made for ${client}.`,
        })}
        meta={`${total} ${say({ fr: "pièces", en: "pieces" })}`}
      />
      <WorkParts parts={parts} />
    </Chapter>
  );
}

/** How long each print stays on top of a box before the next one slides over it. */
const TURN_MS = 3200;

function useInView<T extends Element>(amount = 0.35) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: amount },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [amount]);

  return [ref, inView] as const;
}

/** The project's work in four boxes; each box shows what is inside it and opens it full screen. */
export function WorkParts({ parts }: { parts: Part[] }) {
  const [open, setOpen] = useState<Part | null>(null);

  return (
    <>
      <div className="grid grid-cols-2 gap-1.5">
        {parts.map((part, index) => (
          <Reveal
            key={part.id}
            amount={0.15}
            delay={(index % 2) * 0.08 + Math.floor(index / 2) * 0.12}
          >
            {part.items.length === 0 ? (
              <SoonBox part={part} />
            ) : (
              <PartBox part={part} order={index} onOpen={() => setOpen(part)} />
            )}
          </Reveal>
        ))}
      </div>

      {open ? <Viewer part={open} onClose={() => setOpen(null)} /> : null}
    </>
  );
}

const BOX = "relative block aspect-square w-full overflow-hidden rounded-xl sm:aspect-4/3";

function PartBox({
  part,
  order,
  onOpen,
}: {
  part: Part;
  order: number;
  onOpen: () => void;
}) {
  const say = useSay();
  const reduce = useReducedMotion();
  const [ref, inView] = useInView<HTMLButtonElement>();
  const video = useRef<HTMLVideoElement>(null);
  const [turn, setTurn] = useState(0);

  const first = part.items[0];
  const isVideo = first.kind === "video";
  const prints = part.items.filter((item) => item.kind === "image").slice(0, 5);
  const live = inView && !reduce;

  /* Prints turn over while the box is on screen; boxes start out of step so they never flip together. */
  useEffect(() => {
    if (!live || isVideo || prints.length < 2) return;
    let id: number | undefined;
    const start = window.setTimeout(() => {
      setTurn((t) => t + 1);
      id = window.setInterval(() => setTurn((t) => t + 1), TURN_MS);
    }, 900 + order * 700);
    return () => {
      window.clearTimeout(start);
      if (id) window.clearInterval(id);
    };
  }, [live, isVideo, prints.length, order]);

  /* The film plays itself, silent, only while it is on screen. */
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (live) void el.play().catch(() => {});
    else el.pause();
  }, [live]);

  const top = prints.length ? turn % prints.length : 0;
  const count = part.items.length;
  const unit = isVideo
    ? say({ fr: "vidéo", en: "video" }) + (count > 1 ? "s" : "")
    : count > 1
      ? "images"
      : "image";

  return (
    <button
      ref={ref}
      type="button"
      onClick={onOpen}
      aria-label={`${say(part.label)}, ${count} ${unit}`}
      className={cn(
        BOX,
        "group bg-sd-ground focus-visible:outline-teal cursor-pointer text-left focus-visible:outline-2 focus-visible:-outline-offset-4",
      )}
    >
      {first.kind === "video" ? (
        <video
          ref={video}
          src={first.src}
          poster={first.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden
          className="absolute inset-0 size-full object-cover transition-transform duration-[1400ms] ease-[var(--ease-brand)] group-hover:scale-[1.04] motion-reduce:transition-none"
        />
      ) : (
        prints.map((print, i) => (
          <Image
            key={print.src}
            src={print.src}
            alt=""
            fill
            quality={85}
            sizes="(max-width: 1024px) 50vw, 38vw"
            className={cn(
              "object-cover transition-[opacity,transform,clip-path] duration-[1100ms] ease-[var(--ease-brand)] motion-reduce:transition-none",
              i === top
                ? "z-[1] scale-100 opacity-100 [clip-path:inset(0_0_0_0)] group-hover:scale-[1.04]"
                : "z-0 scale-[1.08] opacity-0 [clip-path:inset(0_0_0_100%)]",
            )}
          />
        ))
      )}

      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 z-[2] h-3/5 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
      />

      <span className="absolute inset-x-0 bottom-0 z-[3] flex items-end justify-between gap-3 p-4 sm:p-6">
        <span className="min-w-0">
          <span className="font-display text-canvas block text-[clamp(1.25rem,2.6vw,2.25rem)] leading-none font-extrabold tracking-[-0.04em] transition-transform duration-700 ease-[var(--ease-brand)] group-hover:translate-x-1 motion-reduce:transition-none">
            {say(part.label)}
          </span>
          <span className="text-canvas/80 mt-1.5 block text-[0.8125rem] tabular-nums">
            {count} {unit}
          </span>
        </span>
        <span
          aria-hidden
          className="border-canvas text-canvas group-hover:bg-canvas group-hover:text-ink hidden size-11 shrink-0 items-center justify-center rounded-full border transition-[background-color,color,transform] duration-500 ease-[var(--ease-brand)] group-hover:rotate-45 motion-reduce:transition-none sm:flex"
        >
          <ArrowUpRight className="size-4" strokeWidth={2} />
        </span>
      </span>
    </button>
  );
}

function SoonBox({ part }: { part: Part }) {
  const say = useSay();

  return (
    <div className={cn(BOX, "bg-beige border-beige-dk flex flex-col justify-between border p-4 sm:p-6")}>
      <span className="text-ink/60 text-[0.8125rem]">
        {say({ fr: "En préparation", en: "In the studio" })}
      </span>
      <span>
        <span className="font-display text-ink/45 block text-[clamp(1.25rem,2.6vw,2.25rem)] leading-none font-extrabold tracking-[-0.04em]">
          {say(part.label)}
        </span>
        <span className="text-ink/60 mt-1.5 block text-[0.8125rem]">
          {say({ fr: "Bientôt", en: "Coming soon" })}
        </span>
      </span>
    </div>
  );
}

function Viewer({ part, onClose }: { part: Part; onClose: () => void }) {
  const say = useSay();
  const track = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(false);
  const count = part.items.length;

  const go = useCallback(
    (to: number) => {
      const el = track.current;
      if (!el) return;
      const next = Math.max(0, Math.min(count - 1, to));
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    },
    [count],
  );

  useEffect(() => {
    setScrollLock(true);
    closeButton.current?.focus();
    const frame = requestAnimationFrame(() => setShown(true));
    return () => {
      cancelAnimationFrame(frame);
      setScrollLock(false);
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") go(index + 1);
      if (event.key === "ArrowLeft") go(index - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, onClose]);

  /* A slide that leaves the screen stops talking. */
  useEffect(() => {
    track.current?.querySelectorAll("video").forEach((video, i) => {
      if (i !== index) video.pause();
    });
  }, [index]);

  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  const item = part.items[index];
  const round =
    "hover:bg-ink hover:text-canvas flex size-11 cursor-pointer items-center justify-center rounded-full border border-current transition-colors duration-300 disabled:cursor-default disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-current";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={say(part.label)}
      data-lenis-prevent
      className={cn(
        "bg-sd-ground text-ink fixed inset-0 z-[200] flex flex-col transition-opacity duration-500 ease-[var(--ease-brand)] motion-reduce:transition-none",
        shown ? "opacity-100" : "opacity-0",
      )}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
        <p className="font-display text-[1.25rem] font-extrabold tracking-[-0.03em] sm:text-[1.5rem]">
          {say(part.label)}
        </p>
        <button
          ref={closeButton}
          type="button"
          onClick={onClose}
          aria-label={say({ fr: "Fermer", en: "Close" })}
          className={round}
        >
          <X className="size-5" strokeWidth={1.8} />
        </button>
      </div>

      <div
        ref={track}
        onScroll={onScroll}
        className={cn(
          "no-scrollbar flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overscroll-contain transition-transform duration-700 ease-[var(--ease-brand)] motion-reduce:transition-none",
          shown ? "scale-100" : "scale-[0.96]",
        )}
      >
        {part.items.map((slide, i) => (
          <figure key={slide.src} className="relative h-full w-full shrink-0 snap-center px-2 sm:px-20">
            {slide.kind === "image" ? (
              <div className="relative h-full w-full">
                <Image
                  src={slide.src}
                  alt={say(slide.alt)}
                  fill
                  quality={95}
                  sizes="100vw"
                  priority={i === 0}
                  className="object-contain"
                />
              </div>
            ) : (
              <video
                src={slide.src}
                poster={slide.poster}
                controls
                autoPlay={i === 0}
                playsInline
                preload="metadata"
                aria-label={say(slide.alt)}
                className="h-full w-full object-contain"
              />
            )}
          </figure>
        ))}
      </div>

      <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6 sm:py-4">
        <p className="text-ink/75 min-w-0 truncate text-[0.875rem]">
          {item ? say(item.alt) : null}
          {count > 1 ? (
            <span className="text-ink/55 ml-3 tabular-nums">
              {index + 1} / {count}
            </span>
          ) : null}
        </p>
        {count > 1 ? (
          <div className="flex shrink-0 gap-2">
            <button
              type="button"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              aria-label={say({ fr: "Précédente", en: "Previous" })}
              className={round}
            >
              <ArrowLeft className="size-5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              disabled={index === count - 1}
              aria-label={say({ fr: "Suivante", en: "Next" })}
              className={round}
            >
              <ArrowRight className="size-5" strokeWidth={1.8} />
            </button>
          </div>
        ) : null}
      </div>
    </div>,
    document.body,
  );
}
