"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Lock,
  Plus,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { useTravel } from "@/components/home2/motion";
import { DiagnosticFunnel, Ticks, useFunnel } from "@/components/diagnostic/qualifier";
import { FunnelGauge } from "@/components/diagnostic/funnel-gauge";
import { LogoMarquee } from "@/components/ui/marquee";
import { Reveal, RevealGroup } from "@/components/ui/reveal";
import { useLanguage } from "@/components/providers/language-provider";
import { diagnosticCopy, needImages, type DiagnosticCopy } from "@/lib/data/diagnostic";
import { clientLogos } from "@/lib/data/site";
import { cn } from "@/lib/utils";
import { formatMoney, useCurrency } from "@/lib/currency";

/**
 * /diagnostic: a funnel landing page.
 *
 * The page is built like the thing it sells: wide at the top (every provider,
 * every channel), narrowing section by section into one point, the diagnostic.
 * The same funnel shape returns as the hero's background lines, the
 * scattered-providers stage, the four process bands and the qualifier's gauge.
 */
export function DiagnosticView() {
  return (
    <DiagnosticFunnel>
      <Page />
    </DiagnosticFunnel>
  );
}

function Page() {
  const { locale } = useLanguage();
  const copy = diagnosticCopy[locale];

  return (
    <div className="bg-canvas text-ink overflow-x-clip">
      <Hero copy={copy} />
      <Trust copy={copy} />
      <Convergence copy={copy} />
      <Results copy={copy} />
      <Offer copy={copy} />
      <Expertise copy={copy} />
      <Process copy={copy} />
      <Founder copy={copy} />
      <Faq copy={copy} />
      <Final copy={copy} />
      <Dock copy={copy} />
    </div>
  );
}

/* ───────────────────────────── shared ───────────────────────────── */

function Eyebrow({ children, tone = "light" }: { children: ReactNode; tone?: "light" | "dark" }) {
  return (
    <p
      className={cn(
        "eyebrow flex items-center gap-3",
        tone === "dark" ? "text-gold" : "text-teal",
      )}
    >
      <span aria-hidden className="bg-gold h-px w-8" />
      {children}
    </p>
  );
}

const h2Class =
  "text-[clamp(2rem,4.6vw,3.75rem)] leading-[1] font-extrabold tracking-[-0.045em]";

/** The one action of the page: gold on every ground, so the eye always finds it. */
function Cta({
  label,
  source,
  className,
  full,
}: {
  label: string;
  source: string;
  className?: string;
  full?: boolean;
}) {
  const { openFunnel } = useFunnel();
  return (
    <button
      type="button"
      onClick={() => openFunnel(null, source)}
      className={cn(
        "group/btn glass-light bg-gold text-forest hover:bg-gold-dk relative inline-flex h-14 items-center justify-center gap-3 rounded-full px-8",
        "font-display text-[1rem] font-bold tracking-[-0.01em] whitespace-nowrap",
        "shadow-[0_18px_40px_-18px_rgba(184,134,11,0.85)] transition-[background-color,transform,box-shadow] duration-300 ease-[var(--ease-brand)]",
        "hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]",
        full && "w-full",
        className,
      )}
    >
      <span className="relative z-10">{label}</span>
      <ArrowRight
        aria-hidden
        strokeWidth={2.2}
        className="relative z-10 size-4 transition-transform duration-300 group-hover/btn:translate-x-1"
      />
    </button>
  );
}

/* ───────────────────────────── 1 · hero ───────────────────────────── */

/** Lines that start spread across the left edge and pull into one point. */
function FunnelLines() {
  const spread = [60, 150, 240, 330, 470, 560, 650, 740];
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 800"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 -z-10 size-full"
    >
      {spread.map((y, index) => (
        <path
          key={y}
          d={`M-20 ${y} C 420 ${y}, 640 400, 1060 400 L 1460 400`}
          fill="none"
          pathLength={1}
          vectorEffect="non-scaling-stroke"
          strokeWidth={index === 3 ? 1.4 : 1}
          className={cn(
            index === 3 ? "stroke-gold/60" : "stroke-canvas/[0.09]",
            "[stroke-dasharray:1] motion-safe:[animation:diag-draw_2.4s_var(--ease-brand)_both]",
          )}
          style={{ animationDelay: `${0.15 + index * 0.07}s` }}
        />
      ))}
    </svg>
  );
}

function Hero({ copy }: { copy: DiagnosticCopy }) {
  const { openFunnel } = useFunnel();

  return (
    <section
      id="diag-hero"
      data-nav-tone="dark"
      className="grain bg-forest text-canvas relative isolate overflow-hidden"
    >
      <div
        aria-hidden
        className="zellige text-canvas pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(70%_60%_at_20%_10%,black,transparent)]"
      />
      <div
        aria-hidden
        className="bg-teal/40 pointer-events-none absolute -top-48 -right-40 -z-10 size-[44rem] rounded-full blur-[120px]"
      />
      <FunnelLines />

      <div className="container-eiden grid grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-12 pt-32 pb-16 sm:pt-40 sm:pb-24 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <div>
          <Reveal direction="none" duration={0.5}>
            <span className="border-canvas/15 bg-canvas/[0.04] text-canvas/70 inline-flex items-center gap-3 rounded-full border py-1.5 pr-4 pl-1.5 text-[0.875rem]">
              <span className="bg-gold text-forest font-label rounded-full px-2.5 py-1 text-[0.6875rem] font-bold tracking-[0.14em] uppercase">
                {copy.badge.tag}
              </span>
              {copy.badge.text}
            </span>
          </Reveal>

          <h1 className="mt-8 text-[clamp(2.25rem,4.9vw,4.25rem)] leading-[1.02] font-extrabold tracking-[-0.045em]">
            <span className="motion-safe:[animation:eiden-fade-in_0.9s_var(--ease-brand)_0.1s_both] inline">
              {copy.hero.titleLead}{" "}
            </span>
            <span className="editorial text-gold inline text-[1.08em] leading-[1] tracking-[-0.02em] motion-safe:[animation:eiden-fade-in_0.9s_var(--ease-brand)_0.3s_both]">
              {copy.hero.titleAccent}
            </span>
          </h1>

          <Reveal delay={0.2}>
            <p className="text-canvas/65 mt-7 max-w-[36rem] text-[1.0625rem] leading-relaxed sm:text-[1.125rem]">
              <strong className="text-canvas font-semibold">{copy.hero.leadStrong}</strong>{" "}
              {copy.hero.lead}
            </p>
          </Reveal>

          <RevealGroup className="border-canvas/12 mt-10 flex flex-wrap gap-x-10 gap-y-6 border-t pt-8">
            {copy.hero.proof.map((item) => (
              <div key={item.label} className="grid gap-1.5">
                <span
                  className={cn(
                    "font-display text-[2rem] leading-none font-extrabold tracking-[-0.04em]",
                    item.accent && "text-gold",
                  )}
                >
                  {item.value}
                </span>
                <span className="text-canvas/55 text-[0.875rem]">{item.label}</span>
              </div>
            ))}
          </RevealGroup>
        </div>

        {/* ── The first question, asked by the person who will call you ── */}
        <Reveal delay={0.15} direction="up">
          <div className="bg-canvas text-ink relative rounded-[1.75rem] p-5 shadow-[0_50px_90px_-40px_rgba(0,0,0,0.75)] sm:p-7">
            {/* Who is asking */}
            <div className="flex items-center gap-3.5">
              <span className="relative shrink-0">
                <span className="relative block size-12 overflow-hidden rounded-full ring-2 ring-gold/70 ring-offset-2 ring-offset-canvas">
                  <Image src="/work/CEO.png" alt={copy.founder.alt} fill sizes="48px" className="object-cover object-[50%_18%]" />
                </span>
                <span aria-hidden className="border-canvas absolute right-0 bottom-0 size-3.5 rounded-full border-2 bg-[#3ccf91]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="font-display block text-[0.9375rem] leading-tight font-bold">{copy.start.signName}</span>
                <span className="text-ink/50 block truncate text-[0.8125rem]">{copy.start.signRole}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                <FunnelGauge step={1} total={4} tone="light" horizontal className="h-5 w-auto" />
                <span className="font-label text-ink/45 text-[0.6875rem] font-bold tracking-[0.14em]">1/4</span>
              </span>
            </div>

            {/* His note, handwritten in spirit */}
            <p className="editorial bg-beige/70 text-ink/80 relative mt-4 rounded-2xl rounded-tl-sm px-4 py-3 text-[1.05rem] leading-snug">
              « {copy.start.note} »
            </p>

            <h2 className="mt-6 text-[clamp(1.3rem,1.9vw,1.6rem)] leading-tight font-bold tracking-[-0.025em]">
              {copy.start.title}
            </h2>

            <div className="mt-4 grid gap-2">
              {copy.doors.map((door) => (
                <button
                  key={door.value}
                  type="button"
                  onClick={() => openFunnel(door.value, "hero_door")}
                  className={cn(
                    "group border-ink/10 hover:border-forest hover:bg-forest grid w-full grid-cols-[3.25rem_1fr_auto] items-center gap-4 rounded-2xl border p-2 pr-4 text-left",
                    "transition-[border-color,background-color,color] duration-300 ease-[var(--ease-brand)] hover:text-canvas",
                  )}
                >
                  <span className="relative block size-[3.25rem] overflow-hidden rounded-xl">
                    <Image
                      src={needImages[door.value]}
                      alt=""
                      fill
                      sizes="52px"
                      className="object-cover transition-transform duration-500 ease-[var(--ease-brand)] group-hover:scale-110"
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="font-display block text-[1rem] leading-snug font-semibold">{door.title}</span>
                    <span className="text-ink/50 group-hover:text-canvas/60 block truncate text-[0.8125rem] leading-snug transition-colors duration-300">
                      {door.hint}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    strokeWidth={2}
                    className="text-ink/30 group-hover:text-gold size-4 transition-[color,transform] duration-300 group-hover:translate-x-1"
                  />
                </button>
              ))}
            </div>

            {/* The people behind the answer */}
            <div className="border-ink/10 mt-5 flex items-center justify-between gap-3 border-t pt-4">
              <span className="flex items-center gap-2.5">
                <span className="flex" aria-hidden>
                  {teamFaces.map((src, index) => (
                    <span
                      key={src}
                      className={cn("border-canvas relative size-7 overflow-hidden rounded-full border-2 bg-[#ddd]", index > 0 && "-ml-2")}
                    >
                      <Image src={src} alt="" fill sizes="28px" className="object-cover" />
                    </span>
                  ))}
                </span>
                <span className="text-ink/55 text-[0.8125rem]">{copy.start.team}</span>
              </span>
              <span className="text-ink/40 hidden items-center gap-1.5 text-[0.75rem] sm:flex" title={copy.start.privacy}>
                <Lock className="size-3" strokeWidth={2.2} aria-hidden />
                {copy.response}
              </span>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── 2 · trust ───────────────────────────── */

function Trust({ copy }: { copy: DiagnosticCopy }) {
  return (
    <section id="diag-trust" aria-label={copy.trust} className="border-ink/10 border-b py-10 sm:py-12">
      <div className="container-eiden grid items-center gap-6 md:grid-cols-[12rem_1fr] md:gap-10">
        <p className="font-label text-ink/40 text-[0.75rem] font-bold tracking-[0.28em] uppercase">
          {copy.trust}
        </p>
        <LogoMarquee logos={clientLogos} speed={36} tone="dark" className="opacity-70" />
      </div>
    </section>
  );
}

/* ───────────────────────────── 3 · convergence ───────────────────────────── */

/** Where each provider starts (scattered) and ends (filed in a tidy grid under
    EIDEN), in % of the stage. `x/y` on larger screens, `m*` on phones. */
const providerSpots = [
  { x: 40, y: 14, fx: 21, fy: 62, mx: 60, my: 32, mfx: 30, mfy: 44, r: -4 },
  { x: 66, y: 10, fx: 40, fy: 62, mx: 72, my: 42, mfx: 70, mfy: 44, r: 3 },
  { x: 86, y: 24, fx: 59, fy: 62, mx: 56, my: 52, mfx: 30, mfy: 55, r: -3 },
  { x: 48, y: 46, fx: 78, fy: 62, mx: 71, my: 62, mfx: 70, mfy: 55, r: 2 },
  { x: 80, y: 56, fx: 30, fy: 76, mx: 57, my: 72, mfx: 30, mfy: 66, r: 4 },
  { x: 36, y: 80, fx: 50, fy: 76, mx: 70, my: 80, mfx: 70, mfy: 66, r: -3 },
  { x: 66, y: 86, fx: 70, fy: 76, mx: 52, my: 88, mfx: 50, mfy: 77, r: 2 },
];

/** The one line: you, EIDEN, where it leads. Higher on phones to leave room below. */
const anchors = {
  wide: { you: { x: 9, y: 34 }, one: { x: 50, y: 34 }, goal: { x: 86, y: 34 } },
  phone: { you: { x: 14, y: 14 }, one: { x: 56, y: 14 }, goal: { x: 90, y: 14 } },
};

/** A deliberately messy line from you to one provider. */
function tangle(from: { x: number; y: number }, x: number, y: number, index: number) {
  const bend = index % 2 === 0 ? 1 : -1;
  return `M${from.x} ${from.y} C ${from.x + 14} ${from.y - bend * 30}, ${x - 18} ${100 - y}, ${x} ${y}`;
}

const fadeOut = "calc(1 - var(--p, 0) * 1.4)";
const fadeIn = "calc(var(--p, 0) * 1.8 - 0.8)";

/** You, the gold line, EIDEN and the outcome, for one layout. */
function Anchors({ layout, copy, className }: { layout: keyof typeof anchors; copy: DiagnosticCopy["problem"]; className: string }) {
  const { you, one, goal } = anchors[layout];
  return (
    <div className={cn("absolute inset-0", className)}>
      {/* The line grows from you to the outcome as the providers file in. */}
      <span
        className="bg-gold absolute h-[3px] origin-left -translate-y-1/2 rounded-full"
        style={{
          left: `${you.x}%`,
          top: `${you.y}%`,
          width: `${goal.x - you.x}%`,
          transform: "translateY(-50%) scaleX(var(--p, 0))",
        }}
      />

      <span
        className="font-display bg-forest text-canvas absolute flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-[0.875rem] font-bold shadow-[0_18px_40px_-18px_rgba(18,38,32,0.8)] sm:size-16 sm:text-[0.9375rem]"
        style={{ left: `${you.x}%`, top: `${you.y}%` }}
      >
        {copy.you}
        <span
          style={{ opacity: fadeOut }}
          className="border-beige absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full border-2 bg-[#c0392b] text-[0.6875rem] font-bold text-white"
        >
          {copy.providers.length}
        </span>
        <span
          style={{ opacity: fadeIn }}
          className="border-beige absolute -top-1 -right-1 flex size-6 items-center justify-center rounded-full border-2 bg-[#3ccf91] text-white"
        >
          <Check className="size-3.5" strokeWidth={3} />
        </span>
      </span>

      <div
        className="absolute flex flex-col items-center gap-2"
        style={
          {
            left: `${one.x}%`,
            top: `${one.y}%`,
            opacity: fadeIn,
            transform: "translate(-50%, -50%) scale(calc(0.7 + var(--p, 0) * 0.3))",
          } as CSSProperties
        }
      >
        <span className="grain bg-forest text-canvas font-display flex items-center gap-2.5 rounded-full py-2.5 pr-5 pl-2.5 text-[1rem] font-bold shadow-[0_30px_60px_-24px_rgba(18,38,32,0.8)]">
          <span className="bg-gold text-forest flex size-7 items-center justify-center rounded-full">
            <Check className="size-3.5" strokeWidth={2.8} />
          </span>
          EIDEN
        </span>
        <span className="font-label text-forest/55 absolute top-full mt-2 text-[0.625rem] font-bold tracking-[0.22em] whitespace-nowrap uppercase sm:text-[0.6875rem]">
          {copy.convergedLabel}
        </span>
      </div>

      <span
        className="bg-gold text-forest font-display absolute flex items-center gap-1.5 rounded-full px-3 py-2 text-[0.875rem] font-bold whitespace-nowrap shadow-[0_18px_40px_-18px_rgba(184,134,11,0.9)] sm:px-4"
        style={{
          left: `${goal.x}%`,
          top: `${goal.y}%`,
          opacity: "calc(var(--p, 0) * 3 - 2)",
          transform: "translate(-50%, -50%)",
        }}
      >
        <span className="hidden lg:inline">{copy.outcome}</span>
        <ArrowRight className="size-4" strokeWidth={2.4} />
      </span>
    </div>
  );
}

/**
 * Plays the untangling on its own once the stage is on screen, and loops while
 * it stays there: chaos, untangle, hold the order, reset. Drives `--p` (0 → 1)
 * on the node, the same variable the scroll version used, so the CSS is shared.
 * Pauses off screen; with reduced motion it rests on the ordered state.
 */
function useAutoPlay(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      node.style.setProperty("--p", "1");
      return;
    }

    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    // Seconds: hold chaos, untangle, hold order, rewind.
    const CHAOS = 1.8, UNTANGLE = 2.4, ORDER = 3.6, REWIND = 1.2;
    const LOOP = CHAOS + UNTANGLE + ORDER + REWIND;
    const progressAt = (t: number) => {
      const s = t % LOOP;
      if (s < CHAOS) return 0;
      if (s < CHAOS + UNTANGLE) return ease((s - CHAOS) / UNTANGLE);
      if (s < CHAOS + UNTANGLE + ORDER) return 1;
      return 1 - ease((s - CHAOS - UNTANGLE - ORDER) / REWIND);
    };

    let raf = 0;
    let last = 0;
    let elapsed = 0;
    let running = false;

    const tick = (now: number) => {
      if (last) elapsed += Math.min(now - last, 100) / 1000;
      last = now;
      node.style.setProperty("--p", progressAt(elapsed).toFixed(4));
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !running) {
          running = true;
          last = 0;
          raf = requestAnimationFrame(tick);
        } else if (!entry.isIntersecting && running) {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}

function Convergence({ copy }: { copy: DiagnosticCopy }) {
  const p = copy.problem;
  const stageRef = useRef<HTMLDivElement>(null);
  useAutoPlay(stageRef);

  return (
    <section aria-labelledby="diag-problem" className="py-20 sm:py-28 lg:py-32">
      <div className="container-eiden">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:items-end lg:gap-16">
          <div>
            <Reveal direction="none" duration={0.5}>
              <Eyebrow>{p.kicker}</Eyebrow>
            </Reveal>
            <Reveal delay={0.06}>
              <h2 id="diag-problem" className={cn(h2Class, "mt-6")}>
                {p.title}
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.1}>
            <p className="text-ink/60 max-w-xl text-[1.0625rem] leading-relaxed lg:pb-2">{p.lead}</p>
          </Reveal>
        </div>

        {/* Scroll-linked story: every provider pulling you their own way, then
            the same people filed under one team and one line. */}
        <div
          ref={stageRef}
          aria-hidden
          className="bg-beige/45 relative mt-14 h-[32rem] overflow-hidden rounded-[1.75rem] [container-type:size] sm:mt-20 sm:h-[34rem]"
        >
          <div className="zellige text-forest absolute inset-0 opacity-60 [mask-image:radial-gradient(70%_80%_at_50%_50%,black,transparent)]" />

          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            {(["wide", "phone"] as const).map((layout) => (
              <g key={layout} style={{ opacity: fadeOut }} className={layout === "wide" ? "hidden sm:block" : "sm:hidden"}>
                {providerSpots.map((spot, index) => (
                  <path
                    key={index}
                    d={
                      layout === "wide"
                        ? tangle(anchors.wide.you, spot.x, spot.y, index)
                        : tangle(anchors.phone.you, spot.mx, spot.my, index)
                    }
                    fill="none"
                    vectorEffect="non-scaling-stroke"
                    strokeDasharray="5 5"
                    className="stroke-[#a24a3a]/35"
                  />
                ))}
              </g>
            ))}
          </svg>

          <Anchors layout="wide" copy={p} className="hidden sm:block" />
          <Anchors layout="phone" copy={p} className="sm:hidden" />

          {/* The providers: scattered and complaining, then filed and settled. */}
          {p.providers.map((provider, index) => {
            const spot = providerSpots[index % providerSpots.length];
            return (
              <div
                key={provider.name}
                style={
                  {
                    "--wx": spot.x,
                    "--wy": spot.y,
                    "--wfx": spot.fx,
                    "--wfy": spot.fy,
                    "--mx": spot.mx,
                    "--my": spot.my,
                    "--mfx": spot.mfx,
                    "--mfy": spot.mfy,
                    left: "calc(var(--x) * 1%)",
                    top: "calc(var(--y) * 1%)",
                    // Idle float while scattered; it settles as they file in.
                    translate: "0 calc(var(--bob) * (1 - var(--p, 0)))",
                    animationDelay: `${index * -0.45}s`,
                    transform: `translate(-50%, -50%) translate(calc((var(--fx) - var(--x)) * 1cqw * var(--p, 0)), calc((var(--fy) - var(--y)) * 1cqh * var(--p, 0))) rotate(calc(${spot.r}deg * (1 - var(--p, 0))))`,
                  } as CSSProperties
                }
                className={cn(
                  "[--x:var(--mx)] [--y:var(--my)] [--fx:var(--mfx)] [--fy:var(--mfy)]",
                  "sm:[--x:var(--wx)] sm:[--y:var(--wy)] sm:[--fx:var(--wfx)] sm:[--fy:var(--wfy)]",
                  "motion-safe:[animation:diag-bob_3.2s_ease-in-out_infinite]",
                  "border-ink/8 bg-canvas absolute flex max-w-[44%] items-start gap-2 rounded-2xl border px-3 py-2 shadow-[0_16px_34px_-20px_rgba(18,38,32,0.55)] sm:max-w-[15rem] sm:gap-2.5 sm:px-3.5 sm:py-2.5",
                )}
              >
                <span className="relative mt-1 flex size-2 shrink-0">
                  <span
                    style={{ opacity: "calc(1 - var(--p, 0) * 3)" }}
                    className="absolute inset-0 rounded-full bg-[#c0392b] motion-safe:animate-ping motion-safe:[animation-duration:2.4s]"
                  />
                  <span
                    style={{ backgroundColor: "color-mix(in oklab, #3ccf91 calc(var(--p, 0) * 100%), #c0392b)" }}
                    className="relative size-2 rounded-full"
                  />
                </span>
                <span className="min-w-0">
                  <span className="font-display text-ink block truncate text-[0.8125rem] leading-tight font-bold sm:text-[0.875rem]">
                    {provider.name}
                  </span>
                  {/* Their complaint folds away once it is handled. */}
                  <span
                    style={{ maxHeight: "calc((1 - var(--p, 0) * 1.6) * 3rem)", opacity: fadeOut }}
                    className="editorial text-ink/55 mt-0.5 hidden overflow-hidden text-[0.875rem] leading-snug sm:block"
                  >
                    « {provider.says} »
                  </span>
                </span>
              </div>
            );
          })}

          {/* The caption, before and after */}
          <div className="absolute bottom-5 left-6 right-6 sm:bottom-7 sm:left-9">
            <p className="font-display text-ink relative h-11 text-[0.9375rem] leading-snug font-semibold sm:h-7 sm:text-[1.0625rem]">
              <span className="absolute inset-x-0 bottom-0 text-[#a24a3a]" style={{ opacity: fadeOut }}>
                {p.before}
              </span>
              <span className="text-teal absolute inset-x-0 bottom-0" style={{ opacity: fadeIn }}>
                {p.after}
              </span>
            </p>
          </div>
        </div>

        {/* Row by row: what it costs today, what it becomes. */}
        <Reveal className="mt-6 sm:mt-8">
          <div className="border-ink/10 overflow-hidden rounded-[1.75rem] border md:grid md:grid-cols-2">
            <div className="bg-canvas px-6 pt-7 pb-5 sm:px-9">
              <span className="font-label inline-flex rounded-full border border-[#a24a3a]/40 px-2.5 py-1 text-[0.6875rem] font-bold tracking-[0.14em] text-[#a24a3a] uppercase">
                {p.todayTag}
              </span>
              <h3 className="mt-3 text-[1.5rem] font-bold tracking-[-0.03em]">{p.todayTitle}</h3>
            </div>
            <div className="grain bg-forest text-canvas hidden px-6 pt-7 pb-5 sm:px-9 md:block">
              <span className="font-label border-gold/50 text-gold inline-flex rounded-full border px-2.5 py-1 text-[0.6875rem] font-bold tracking-[0.14em] uppercase">
                {p.eidenTag}
              </span>
              <h3 className="mt-3 text-[1.5rem] font-bold tracking-[-0.03em]">{p.eidenTitle}</h3>
            </div>

            {p.rows.map((row) => (
              <div key={row.label} className="contents">
                <div className="bg-canvas border-ink/10 grid grid-cols-[1.75rem_1fr] gap-3 border-t px-6 py-5 sm:px-9">
                  <X className="mt-1 size-4 text-[#a24a3a]" strokeWidth={2.4} aria-hidden />
                  <div>
                    <p className="font-label text-ink/40 text-[0.6875rem] font-bold tracking-[0.16em] uppercase">
                      {row.label}
                    </p>
                    <p className="font-display text-ink/70 mt-1 text-[1.0625rem] leading-snug font-medium">
                      {row.today}
                    </p>
                  </div>
                </div>
                <div className="grain bg-forest text-canvas border-canvas/10 grid grid-cols-[1.75rem_1fr] gap-3 border-t px-6 py-5 sm:px-9">
                  <Check className="text-gold mt-1 size-4" strokeWidth={2.6} aria-hidden />
                  <div>
                    <p className="font-label text-canvas/45 text-[0.6875rem] font-bold tracking-[0.16em] uppercase">
                      <span className="md:hidden">{p.eidenTag} · </span>
                      {row.label}
                    </p>
                    <p className="font-display mt-1 text-[1.0625rem] leading-snug font-medium">{row.eiden}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── 4 · results ───────────────────────────── */

function Results({ copy }: { copy: DiagnosticCopy }) {
  const r = copy.results;
  const [lead, ...rest] = r.cases;

  return (
    <section aria-labelledby="diag-results" className="bg-beige/60 py-20 sm:py-28 lg:py-32">
      <div className="container-eiden">
        <Reveal direction="none" duration={0.5}>
          <Eyebrow>{r.kicker}</Eyebrow>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 id="diag-results" className={cn(h2Class, "mt-6 max-w-3xl")}>
            {r.title}
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:mt-16 md:grid-cols-2">
          <Reveal className="md:col-span-2">
            <Link
              href={`/${lead.slug}`}
              className="group bg-canvas grid overflow-hidden rounded-[1.75rem] lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]"
            >
              <div className="relative aspect-[16/11] overflow-hidden lg:aspect-auto lg:min-h-[30rem]">
                <Image
                  src={lead.image}
                  alt={lead.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-brand)] group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex flex-col justify-center gap-5 p-7 sm:p-10 lg:p-12">
                <p className="font-label text-teal text-[0.75rem] font-bold tracking-[0.18em] uppercase">
                  {lead.sector}
                </p>
                <h3 className="text-[clamp(1.5rem,2.5vw,2.1rem)] leading-[1.08] font-bold tracking-[-0.035em]">
                  {lead.title}
                </h3>
                {lead.stat ? (
                  <p className="border-ink/10 flex items-baseline gap-4 border-y py-5">
                    <span className="font-display text-teal text-[clamp(3rem,6vw,4.5rem)] leading-[0.9] font-extrabold tracking-[-0.05em] whitespace-nowrap">
                      {lead.stat.value}
                    </span>
                    <span className="font-display max-w-[12rem] text-[1rem] leading-snug font-medium">
                      {lead.stat.label}
                    </span>
                  </p>
                ) : null}
                <p className="text-ink/60 text-[0.9375rem] leading-relaxed">{lead.text}</p>
                <Tags tags={lead.tags} />
                <ReadMore label={r.read} />
              </div>
            </Link>
          </Reveal>

          {rest.map((item, index) => (
            <Reveal key={item.slug} delay={index * 0.08}>
              <Link href={`/${item.slug}`} className="group bg-canvas flex h-full flex-col overflow-hidden rounded-[1.75rem]">
                <div className="relative aspect-[16/10] overflow-hidden">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover transition-transform duration-[1200ms] ease-[var(--ease-brand)] group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex flex-1 flex-col gap-3.5 p-7 sm:p-8">
                  <p className="font-label text-teal text-[0.75rem] font-bold tracking-[0.18em] uppercase">
                    {item.sector}
                  </p>
                  <h3 className="text-[1.375rem] leading-[1.15] font-bold tracking-[-0.03em]">{item.title}</h3>
                  <p className="text-ink/60 text-[0.9375rem] leading-relaxed">{item.text}</p>
                  <Tags tags={item.tags} />
                  <ReadMore label={r.read} className="mt-auto pt-2" />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Tags({ tags, tone = "light" }: { tags: string[]; tone?: "light" | "dark" }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <li
          key={tag}
          className={cn(
            "rounded-full border px-3 py-1 text-[0.75rem]",
            tone === "dark" ? "border-canvas/15 text-canvas/80" : "border-ink/10 bg-beige/50 text-ink/70",
          )}
        >
          {tag}
        </li>
      ))}
    </ul>
  );
}

function ReadMore({ label, className }: { label: string; className?: string }) {
  return (
    <span className={cn("text-ink inline-flex items-center gap-1.5 text-[0.875rem] font-medium", className)}>
      {label}
      <ArrowUpRight
        className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        strokeWidth={2}
        aria-hidden
      />
    </span>
  );
}

/* ───────────────────────────── 5 · offer ───────────────────────────── */

function Offer({ copy }: { copy: DiagnosticCopy }) {
  const o = copy.offer;
  const { locale } = useLanguage();
  // The free price, shown in the visitor's own currency.
  const currency = useCurrency();
  return (
    <section id="offre" aria-labelledby="diag-offer" className="py-20 sm:py-28 lg:py-32">
      <div className="container-eiden grid items-center gap-12 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-20">
        <div>
          <Reveal direction="none" duration={0.5}>
            <Eyebrow>{o.kicker}</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 id="diag-offer" className={cn(h2Class, "mt-6")}>
              {o.title}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="editorial border-gold text-ink mt-8 border-l-2 pl-6 text-[clamp(1.3rem,2vw,1.6rem)]">
              {o.promise}
            </p>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="text-ink/60 mt-7 max-w-xl text-[1rem] leading-relaxed">{o.lead}</p>
          </Reveal>
          <Reveal delay={0.18}>
            <div className="mt-10 grid gap-8 sm:grid-cols-2">
              <div>
                <p className="font-label text-ink text-[0.75rem] font-bold tracking-[0.18em] uppercase">
                  {o.fitTitle}
                </p>
                <ul className="mt-4 grid gap-2.5 text-[0.9375rem]">
                  {o.fit.map((item) => (
                    <li key={item} className="grid grid-cols-[1.25rem_1fr] gap-2">
                      <Check className="text-teal mt-1 size-4" strokeWidth={2.6} aria-hidden />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="text-ink/50">
                <p className="font-label text-[0.75rem] font-bold tracking-[0.18em] uppercase">
                  {o.unfitTitle}
                </p>
                <ul className="mt-4 grid gap-2.5 text-[0.9375rem]">
                  {o.unfit.map((item) => (
                    <li key={item} className="grid grid-cols-[1.25rem_1fr] gap-2">
                      <span aria-hidden className="bg-ink/30 mt-3 h-px w-3" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>

        {/* The ticket */}
        <Reveal delay={0.1} direction="up">
          <div
            data-nav-tone="dark"
            className="grain bg-forest text-canvas relative isolate overflow-hidden rounded-[2rem] p-7 sm:p-10"
          >
            <div
              aria-hidden
              className="zellige text-canvas pointer-events-none absolute inset-0 -z-10 [mask-image:linear-gradient(135deg,black,transparent_60%)]"
            />
            <div className="flex items-start justify-between gap-6">
              <div>
                <p className="font-label text-gold text-[0.75rem] font-bold tracking-[0.2em] uppercase">
                  {o.ticketKicker}
                </p>
                <h3 className="mt-3 text-[clamp(1.6rem,2.8vw,2.2rem)] leading-[1.02] font-bold tracking-[-0.035em]">
                  {o.ticketTitle}
                </h3>
              </div>
              <div className="text-right">
                <p className="font-display text-gold text-[2.5rem] leading-none font-extrabold tracking-[-0.04em]">
                  {formatMoney(0, currency, locale)}
                </p>
                <p className="text-canvas/55 mt-1.5 text-[0.8125rem]">{o.priceNote}</p>
              </div>
            </div>

            {/* Perforation between the stub and the body */}
            <div aria-hidden className="relative my-8">
              <span className="bg-canvas absolute top-1/2 -left-12 size-8 -translate-y-1/2 rounded-full sm:-left-14" />
              <span className="bg-canvas absolute top-1/2 -right-12 size-8 -translate-y-1/2 rounded-full sm:-right-14" />
              <div className="border-canvas/20 border-t border-dashed" />
            </div>

            <ol className="grid">
              {o.deliverables.map((item, index) => (
                <li
                  key={item.title}
                  className="border-canvas/10 grid grid-cols-[2.75rem_1fr] gap-3 border-t py-4 first:border-t-0 first:pt-0"
                >
                  <span className="font-display text-gold pt-0.5 text-[0.875rem] font-semibold">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <p className="font-display text-[1.0625rem] leading-snug font-semibold">{item.title}</p>
                    <p className="text-canvas/60 mt-1 text-[0.875rem] leading-relaxed">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <Cta label={copy.cta} source="offer_ticket" full className="mt-8" />
            <Ticks items={o.notes} tone="dark" className="mt-5 justify-center" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── 6 · expertise ───────────────────────────── */

function Expertise({ copy }: { copy: DiagnosticCopy }) {
  const e = copy.expertise;
  return (
    <section
      aria-labelledby="diag-expertise"
      data-nav-tone="dark"
      className="grain bg-forest text-canvas relative isolate overflow-hidden py-20 sm:py-28 lg:py-32"
    >
      <div
        aria-hidden
        className="bg-teal/30 pointer-events-none absolute -bottom-60 -left-40 -z-10 size-[40rem] rounded-full blur-[120px]"
      />
      <div className="container-eiden">
        <Reveal direction="none" duration={0.5}>
          <Eyebrow tone="dark">{e.kicker}</Eyebrow>
        </Reveal>
        <Reveal delay={0.06}>
          <h2 id="diag-expertise" className={cn(h2Class, "mt-6 max-w-3xl")}>
            {e.title}
          </h2>
        </Reveal>

        <RevealGroup className="border-canvas/12 mt-14 grid border-t sm:mt-16 sm:grid-cols-2 lg:grid-cols-4">
          {e.items.map((item, index) => (
            <div
              key={item.title}
              className={cn(
                "border-canvas/12 grid content-start gap-3.5 border-b py-8 sm:px-6 lg:border-b-0",
                index % 2 === 1 && "sm:border-l",
                index > 0 && "lg:border-l",
                index === 0 && "sm:pl-0",
                index === 2 && "sm:pl-0 lg:pl-6",
              )}
            >
              <span className="font-display text-gold text-[0.875rem] font-semibold">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="text-[1.375rem] leading-[1.1] font-bold tracking-[-0.03em]">{item.title}</h3>
              <p className="text-canvas/60 text-[0.9375rem] leading-relaxed">{item.text}</p>
              <Tags tags={item.tags} tone="dark" />
            </div>
          ))}
        </RevealGroup>

        <Reveal className="mt-12">
          <div className="border-canvas/12 bg-canvas/[0.04] flex flex-wrap items-center justify-between gap-6 rounded-[1.5rem] border px-7 py-6 sm:px-9">
            <p className="font-display max-w-xl text-[1.125rem] leading-snug font-medium">{e.note}</p>
            <Cta label={copy.cta} source="expertise" />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── 7 · process (the funnel) ───────────────────────────── */

// Each band's top width, phone and desktop, as % of the column. The last value
// is the spout, so every band's bottom edge meets the next band's top.
const bandWidths = {
  sm: [100, 92, 84, 76, 58],
  lg: [100, 84, 68, 52, 30],
};

const bandTones = [
  "bg-beige text-ink",
  "bg-beige-dk text-ink",
  "grain bg-teal-dk text-canvas",
  "grain bg-forest text-canvas",
];

/** Each band narrows into the next: the bottom edge is cut to the next band's width. */
function clipFor(widths: number[], index: number) {
  const w = widths[index];
  const inset = ((w - widths[index + 1]) / (2 * w)) * 100;
  return `polygon(0 0, 100% 0, ${100 - inset}% 100%, ${inset}% 100%)`;
}

/** Text never wider than the band's narrow (bottom) edge, less breathing room. */
function safeFor(widths: number[], index: number) {
  return `calc(${(widths[index + 1] / widths[index]) * 100}% - 2.5rem)`;
}

/** How lit a band is as the funnel fills: 0 → 1, band by band, then the spout. */
const lit = (index: number) => `clamp(0, calc(var(--p, 0) * 5 - ${index}), 1)`;

function Process({ copy }: { copy: DiagnosticCopy }) {
  const pr = copy.process;
  const funnelRef = useRef<HTMLOListElement>(null);
  // Scroll-linked: the bands close up into the funnel and fill top to bottom.
  useTravel(funnelRef, { from: 0.85, to: 0.2 });

  return (
    <section aria-labelledby="diag-process" className="py-20 sm:py-28 lg:py-32">
      <div className="container-eiden">
        <div className="mx-auto max-w-3xl text-center">
          <Reveal direction="none" duration={0.5}>
            <p className="eyebrow text-teal flex items-center justify-center gap-3">
              <span aria-hidden className="bg-gold h-px w-8" />
              {pr.kicker}
              <span aria-hidden className="bg-gold h-px w-8" />
            </p>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 id="diag-process" className={cn(h2Class, "mt-6")}>
              {pr.title}
            </h2>
          </Reveal>
        </div>

        <ol ref={funnelRef} className="mx-auto mt-14 flex max-w-5xl flex-col items-center gap-1.5 sm:mt-16">
          {pr.steps.map((item, index) => (
            <li
              key={item.title}
              style={
                {
                  "--w-sm": `${bandWidths.sm[index]}%`,
                  "--w-lg": `${bandWidths.lg[index]}%`,
                  "--clip-sm": clipFor(bandWidths.sm, index),
                  "--clip-lg": clipFor(bandWidths.lg, index),
                  "--safe-sm": safeFor(bandWidths.sm, index),
                  "--safe-lg": safeFor(bandWidths.lg, index),
                  "--lit": lit(index),
                  transform: `translate3d(0, calc((1 - var(--p, 0)) * ${index * 2.25}rem), 0)`,
                  opacity: "calc(0.3 + var(--lit) * 0.7)",
                } as CSSProperties
              }
              className={cn(
                "relative w-[var(--w-sm)] pt-7 pb-9 text-center [clip-path:var(--clip-sm)] lg:w-[var(--w-lg)] lg:[clip-path:var(--clip-lg)]",
                "will-change-transform",
                bandTones[index],
              )}
            >
              <div className="mx-auto max-w-[min(26rem,var(--safe-sm))] lg:max-w-[min(26rem,var(--safe-lg))]">
                <p
                  className={cn(
                    "font-label inline-flex items-center gap-2 text-[0.6875rem] font-bold tracking-[0.2em] uppercase",
                    index < 2 ? "text-teal" : "text-gold",
                  )}
                >
                  <span
                    style={
                      {
                        backgroundColor: `color-mix(in oklab, var(--color-gold) calc(var(--lit) * 100%), ${
                          index < 2 ? "rgb(18 38 32 / 0.1)" : "rgb(254 253 251 / 0.15)"
                        })`,
                        transform: "scale(calc(0.85 + var(--lit) * 0.15))",
                      } as CSSProperties
                    }
                    className={cn(
                      "flex size-6 items-center justify-center rounded-full text-[0.6875rem] tracking-normal",
                      index < 2 ? "text-ink" : "text-canvas",
                    )}
                  >
                    {index + 1}
                  </span>
                  {item.when}
                </p>
                <h3 className="mt-3 text-[clamp(1.25rem,2.2vw,1.75rem)] leading-tight font-bold tracking-[-0.03em]">
                  {item.title}
                </h3>
                <p
                  className={cn(
                    "mt-2 text-[0.875rem] leading-relaxed sm:text-[0.9375rem]",
                    index < 2 ? "text-ink/65" : "text-canvas/65",
                  )}
                >
                  {item.text}
                </p>
              </div>
            </li>
          ))}

          {/* The spout: an outline that fills with gold once every band has lit up. */}
          <li
            aria-hidden
            style={{ "--lit": lit(4) } as CSSProperties}
            className="border-gold/50 relative h-12 w-[58%] overflow-hidden rounded-b-xl border-2 border-t-0 lg:w-[30%]"
          >
            <span
              style={{ transform: "scaleY(var(--lit))" }}
              className="bg-gold absolute inset-0 origin-top"
            />
          </li>
        </ol>

        <Reveal className="mt-10 flex justify-center">
          <Cta label={copy.cta} source="process" />
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── 8 · founder ───────────────────────────── */

const teamFaces = ["/Team/hassan.png", "/Team/abdelhakim.png", "/Team/youssef.png", "/Team/marouane.jpg"];

function Founder({ copy }: { copy: DiagnosticCopy }) {
  const f = copy.founder;
  return (
    <section aria-labelledby="diag-founder" className="bg-beige/60 py-20 sm:py-28 lg:py-32">
      <div className="container-eiden grid items-center gap-12 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
        <Reveal effect="curtain" className="relative aspect-[4/5] max-w-sm overflow-hidden rounded-[1.75rem] md:max-w-none">
          <Image
            src="/work/CEO.png"
            alt={f.alt}
            fill
            sizes="(max-width: 768px) 90vw, 35vw"
            className="object-cover grayscale"
          />
        </Reveal>
        <div>
          <Reveal direction="none" duration={0.5}>
            <Eyebrow>{f.kicker}</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 id="diag-founder" className={cn(h2Class, "mt-6")}>
              {f.title}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <blockquote className="editorial text-ink/70 mt-8 text-[clamp(1.2rem,1.8vw,1.5rem)]">
              {f.quote}
            </blockquote>
          </Reveal>
          <Reveal delay={0.14}>
            <div className="mt-8">
              <p className="font-display text-[1.125rem] font-bold">{f.name}</p>
              <p className="text-ink/55 text-[0.875rem]">{f.role}</p>
            </div>
            <div className="border-ink/10 mt-8 flex items-center gap-4 border-t pt-7">
              <div className="flex" aria-hidden>
                {teamFaces.map((src, index) => (
                  <span
                    key={src}
                    className={cn(
                      "border-beige relative size-11 overflow-hidden rounded-full border-2 bg-[#ddd]",
                      index > 0 && "-ml-3",
                    )}
                  >
                    <Image src={src} alt="" fill sizes="44px" className="object-cover grayscale" />
                  </span>
                ))}
              </div>
              <p className="text-ink/60 text-[0.875rem]">{f.team}</p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────────── 9 · faq ───────────────────────────── */

function Faq({ copy }: { copy: DiagnosticCopy }) {
  const fq = copy.faq;
  return (
    <section aria-labelledby="diag-faq" className="py-20 sm:py-28 lg:py-32">
      <div className="container-eiden grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-24">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Reveal direction="none" duration={0.5}>
            <Eyebrow>{fq.kicker}</Eyebrow>
          </Reveal>
          <Reveal delay={0.06}>
            <h2 id="diag-faq" className="mt-6 text-[clamp(1.9rem,3.6vw,2.9rem)] leading-[1] font-extrabold tracking-[-0.045em]">
              {fq.title}
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="mt-8">
            <Cta label={copy.cta} source="faq" />
          </Reveal>
        </div>
        <Reveal delay={0.08}>
          <div className="border-ink/10 border-b">
            {fq.items.map((item) => (
              <details key={item.q} name="diag-faq" className="group border-ink/10 border-t">
                <summary className="font-display flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[clamp(1.05rem,1.5vw,1.2rem)] leading-snug font-semibold [&::-webkit-details-marker]:hidden">
                  {item.q}
                  <span className="bg-beige group-open:bg-forest group-open:text-canvas flex size-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300">
                    <Plus
                      className="size-4 transition-transform duration-300 ease-[var(--ease-brand)] group-open:rotate-45"
                      strokeWidth={2}
                      aria-hidden
                    />
                  </span>
                </summary>
                <p className="text-ink/60 max-w-2xl pr-12 pb-6 text-[0.9375rem] leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ───────────────────────────── 10 · final ───────────────────────────── */

function Final({ copy }: { copy: DiagnosticCopy }) {
  const { openFunnel } = useFunnel();
  const fn = copy.final;
  return (
    <section
      id="diag-final"
      aria-labelledby="diag-final-title"
      data-nav-tone="dark"
      className="grain bg-forest text-canvas relative isolate overflow-hidden py-20 sm:py-28 lg:py-36"
    >
      <div
        aria-hidden
        className="zellige text-canvas pointer-events-none absolute inset-0 -z-10 [mask-image:radial-gradient(60%_70%_at_50%_100%,black,transparent)]"
      />
      <div className="container-eiden flex flex-col items-center text-center">
        <Reveal direction="none" duration={0.5}>
          <p className="eyebrow text-gold">{fn.kicker}</p>
        </Reveal>
        <Reveal delay={0.06}>
          <h2
            id="diag-final-title"
            className="mt-6 max-w-4xl text-[clamp(2.5rem,6.4vw,5.25rem)] leading-[0.98] font-extrabold tracking-[-0.05em]"
          >
            {fn.titleLead}{" "}
            <span className="editorial text-gold text-[1.06em] tracking-[-0.02em]">{fn.titleAccent}</span>
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="text-canvas/60 mt-6 max-w-xl text-[1.0625rem] leading-relaxed">{fn.lead}</p>
        </Reveal>

        {/* An index of entry points, each row a little narrower than the last:
            the mouth of the funnel. Hover pours gold in and shows the work. */}
        <RevealGroup as="ol" className="mt-14 flex w-full max-w-6xl flex-col items-center sm:mt-16">
          {copy.doors.map((door, index) => (
            <li
              key={door.value}
              style={{ "--w": `${100 - index * 6}%` } as CSSProperties}
              className="border-canvas/15 w-full border-t last:border-b lg:w-[var(--w)]"
            >
              <button
                type="button"
                onClick={() => openFunnel(door.value, "final_door")}
                className="group relative isolate grid w-full grid-cols-[2.25rem_1fr_auto] items-center gap-4 overflow-hidden px-1 py-5 text-left sm:grid-cols-[3.5rem_1fr_auto] sm:gap-6 sm:px-5 sm:py-7"
              >
                <span
                  aria-hidden
                  className="bg-gold absolute inset-0 -z-10 origin-bottom scale-y-0 transition-transform duration-500 ease-[var(--ease-brand)] group-hover:scale-y-100 group-focus-visible:scale-y-100"
                />
                <span className="font-display text-gold group-hover:text-forest/60 text-[0.875rem] font-semibold transition-colors duration-300">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="flex min-w-0 flex-col gap-1 md:flex-row md:items-baseline md:gap-6">
                  <span className="font-display group-hover:text-forest text-[clamp(1.6rem,3.6vw,3rem)] leading-[1] font-extrabold tracking-[-0.045em] transition-colors duration-300">
                    {door.title}
                  </span>
                  <span className="editorial text-canvas/50 group-hover:text-forest/70 text-[1rem] transition-colors duration-300 sm:text-[1.125rem]">
                    {door.short}
                  </span>
                </span>
                <span className="flex items-center gap-4">
                  <span className="relative hidden aspect-[4/3] w-28 overflow-hidden rounded-xl opacity-0 transition-[opacity,transform] duration-500 ease-[var(--ease-brand)] group-hover:-rotate-3 group-hover:opacity-100 sm:block">
                    <Image src={needImages[door.value]} alt="" fill sizes="112px" className="object-cover" />
                  </span>
                  <span className="border-canvas/25 group-hover:border-forest group-hover:bg-forest group-hover:text-gold flex size-11 items-center justify-center rounded-full border transition-colors duration-300 sm:size-12">
                    <ArrowRight
                      aria-hidden
                      strokeWidth={2}
                      className="size-4 -rotate-45 transition-transform duration-500 ease-[var(--ease-brand)] group-hover:rotate-0"
                    />
                  </span>
                </span>
              </button>
            </li>
          ))}
        </RevealGroup>

        <Ticks items={fn.notes} tone="dark" className="mt-10 justify-center" />
      </div>
    </section>
  );
}

/* ───────────────────────────── sticky phone CTA ───────────────────────────── */

function Dock({ copy }: { copy: DiagnosticCopy }) {
  const [pastHero, setPastHero] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("diag-hero");
    const final = document.getElementById("diag-final");
    if (!hero || !final) return;
    const heroObserver = new IntersectionObserver(([entry]) => setPastHero(!entry.isIntersecting));
    const finalObserver = new IntersectionObserver(([entry]) => setAtEnd(entry.isIntersecting));
    heroObserver.observe(hero);
    finalObserver.observe(final);
    return () => {
      heroObserver.disconnect();
      finalObserver.disconnect();
    };
  }, []);

  const shown = pastHero && !atEnd;

  return (
    <div
      aria-hidden={!shown || undefined}
      inert={!shown ? true : undefined}
      className={cn(
        // Leaves the right edge to the floating WhatsApp / back-to-top buttons.
        "fixed bottom-5 left-4 right-[4.75rem] z-40 md:hidden",
        "transition-[opacity,transform] duration-500 ease-[var(--ease-brand)] motion-reduce:transition-none",
        shown ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0",
      )}
    >
      <Cta label={copy.ctaDock} source="dock" full className="h-12 px-5 text-[0.9375rem]" />
    </div>
  );
}
