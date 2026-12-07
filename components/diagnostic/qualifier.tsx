"use client";

import { useTurnstile } from "@/components/ui/turnstile";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, ArrowRight, Check, Lock, X } from "lucide-react";
import { FunnelGauge } from "@/components/diagnostic/funnel-gauge";
import { SlotPicker, bookableDays, formatSlot } from "@/components/diagnostic/slot-picker";
import { Wordmark } from "@/components/ui/wordmark";
import { useLanguage } from "@/components/providers/language-provider";
import { setScrollLock } from "@/components/providers/smooth-scroll";
import { trackEvent } from "@/lib/analytics";
import Image from "next/image";
import {
  diagnosticCopy,
  needImages,
  railImages,
  type BudgetKey,
  type DiagnosticCopy,
  type NeedKey,
  type StageKey,
  type WhenKey,
} from "@/lib/data/diagnostic";
import { siteConfig } from "@/lib/data/site";
import { cn } from "@/lib/utils";
import {
  budgetBounds,
  currencies,
  currencySymbol,
  formatMoney,
  setCurrency,
  useCurrency,
  type Currency,
} from "@/lib/currency";

const TOTAL = 4;
const STORAGE_KEY = "eiden-diagnostic-v1";
const HASH = "#diagnostic";
const WHATSAPP = siteConfig.phoneMa.replace(/\D/g, "");

// Same rules as /api/contact, so a request the funnel accepts is never refused there.
const NAME_RE = /^[a-zA-ZÀ-ÿ\s'-]{2,120}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[\d\s()+-]{7,20}$/;

type Need = NeedKey | "unsure";

type Answers = {
  needs: Need[];
  stage: StageKey | "";
  budget: BudgetKey | "";
  when: WhenKey | "";
  name: string;
  email: string;
  phone: string;
  company: string;
  message: string;
  /** The requested call slot: ISO date and "HH:MM", Morocco time. */
  date: string;
  time: string;
};

const empty: Answers = {
  needs: [],
  stage: "",
  budget: "",
  when: "",
  name: "",
  email: "",
  phone: "",
  company: "",
  message: "",
  date: "",
  time: "",
};

type Stored = Answers & { step?: number };

function readStored(): Stored | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? ({ ...empty, ...JSON.parse(raw) } as Stored) : null;
  } catch {
    return null;
  }
}

function writeStored(value: Stored | null) {
  try {
    if (value) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
    else window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* Private mode: answers simply don't persist between visits. */
  }
}

function isStepValid(step: number, a: Answers) {
  if (step === 1) return a.needs.length > 0;
  if (step === 2) return Boolean(a.stage);
  if (step === 3) return Boolean(a.budget) && Boolean(a.when);
  return true;
}

type FunnelContextValue = {
  openFunnel: (preset: NeedKey | null, source: string) => void;
};

const FunnelContext = createContext<FunnelContextValue | null>(null);

export function useFunnel() {
  const value = useContext(FunnelContext);
  if (!value) throw new Error("useFunnel must be used inside <DiagnosticFunnel>");
  return value;
}

/**
 * The qualifier: four questions in a full-screen focus mode, then the
 * confirmation. Any button on the page opens it through `useFunnel()`; a door
 * tile passes its answer along, so the first question is never asked twice.
 */
export function DiagnosticFunnel({ children }: { children: ReactNode }) {
  const { locale } = useLanguage();
  const copy = diagnosticCopy[locale];
  const q = copy.q;

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Answers>(empty);
  const [errors, setErrors] = useState<Partial<Record<"name" | "email" | "phone" | "date" | "time", string>>>({});
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sent, setSent] = useState(false);
  const [openedAt, setOpenedAt] = useState(0);
  const [csrfToken, setCsrfToken] = useState("");
  const { attach: attachTurnstile, getToken: getTurnstileToken, reset: resetTurnstile } = useTurnstile({ action: "diagnostic" });

  const lastFocus = useRef<HTMLElement | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const advanceTimer = useRef(0);

  const go = useCallback((next: number) => {
    setStep(next);
    if (next <= TOTAL) trackEvent("funnel_step", { funnel: "diagnostic", step: next });
  }, []);

  const openFunnel = useCallback(
    (preset: NeedKey | null, source: string) => {
      lastFocus.current = document.activeElement as HTMLElement | null;
      const stored = readStored();
      // Budget is never carried over: a visitor should not find an amount
      // already picked for them.
      const restored: Answers = stored ? { ...empty, ...stored, budget: "" } : { ...empty };
      // A saved slot only survives while that day is still on offer.
      if (!bookableDays().includes(restored.date)) {
        restored.date = "";
        restored.time = "";
      }
      if (preset && !restored.needs.includes(preset)) {
        restored.needs = [...restored.needs.filter((n) => n !== "unsure"), preset];
      }
      setAnswers(restored);
      setErrors({});
      setFailed(false);
      setOpenedAt(Date.now());
      setCsrfToken(`${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`);
      setOpen(true);

      // Always start at the first question. A door tile arrives with its choice
      // already ticked, so the visitor sees their own click confirmed rather
      // than being thrown past it.
      go(sent ? TOTAL + 1 : 1);

      if (window.location.hash !== HASH) window.history.pushState(null, "", HASH);
      trackEvent("funnel_open", { funnel: "diagnostic", source, preset: preset ?? "none" });
    },
    [go, sent],
  );

  const close = useCallback(() => {
    if (window.location.hash === HASH) {
      // Popping the entry we pushed; the popstate listener does the closing.
      window.history.back();
      return;
    }
    setOpen(false);
  }, []);

  // Back button / swipe-back closes the funnel instead of leaving the page.
  useEffect(() => {
    const onPop = () => {
      if (window.location.hash !== HASH) setOpen(false);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // Deep link: /diagnostic#diagnostic lands straight in the qualifier.
  useEffect(() => {
    if (window.location.hash !== HASH) return;
    // Drop the hash from this entry first, so closing returns to the page
    // rather than leaving the site.
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    const id = window.setTimeout(() => openFunnel(null, "deeplink"), 0);
    return () => window.clearTimeout(id);
    // Only on first load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Lock the page behind, and hand focus back on close.
  useEffect(() => {
    if (!open) return;
    setScrollLock(true);
    return () => {
      setScrollLock(false);
      lastFocus.current?.focus?.();
    };
  }, [open]);

  // Keep the answers between visits until the request is sent.
  useEffect(() => {
    if (!open || sent) return;
    writeStored({ ...answers, step: Math.min(step, TOTAL) });
  }, [answers, step, open, sent]);

  // Each new question takes focus and starts at the top.
  useEffect(() => {
    if (!open) return;
    bodyRef.current?.scrollTo({ top: 0 });
    const heading = dialogRef.current?.querySelector<HTMLElement>("[data-step-title]");
    heading?.focus({ preventScroll: true });
  }, [open, step]);

  useEffect(() => () => window.clearTimeout(advanceTimer.current), []);

  // Escape closes; Tab stays inside the dialog.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = [
        ...dialogRef.current.querySelectorAll<HTMLElement>(
          "a[href], button:not([disabled]), input:not([tabindex='-1']), textarea",
        ),
      ].filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const toggleNeed = (value: Need) => {
    setAnswers((current) => {
      const has = current.needs.includes(value);
      let needs: Need[];
      if (has) needs = current.needs.filter((n) => n !== value);
      else if (value === "unsure") needs = ["unsure"];
      else needs = [...current.needs.filter((n) => n !== "unsure"), value];
      return { ...current, needs };
    });
  };

  const pick = <K extends "stage" | "budget" | "when">(key: K, value: Answers[K]) => {
    setAnswers((current) => ({ ...current, [key]: value }));
    // Single-choice question: move on by itself, still reversible with "Back".
    if (key === "stage" && step === 2) {
      window.clearTimeout(advanceTimer.current);
      advanceTimer.current = window.setTimeout(() => go(3), 280);
    }
  };

  const setField = (key: "name" | "email" | "phone" | "company" | "message", value: string) => {
    setAnswers((current) => ({ ...current, [key]: value }));
    if (key in errors) {
      setErrors((current) => {
        const nextErrors = { ...current };
        const problem = fieldProblem(key as "name" | "email" | "phone", value, q);
        if (problem) nextErrors[key as "name"] = problem;
        else delete nextErrors[key as "name"];
        return nextErrors;
      });
    }
  };

  const currency = useCurrency();
  const budgetTitle = (value: BudgetKey) => budgetLabel(value, currency, locale, q);

  const labels = useMemo(() => {
    const budget = answers.budget ? budgetLabel(answers.budget, currency, locale, q) : "";
    return {
      need: answers.needs.map((n) => q.labels.need[n]).join(", "),
      stage: answers.stage ? q.labels.stage[answers.stage] : "",
      budget,
      when: answers.when ? q.labels.when[answers.when] : "",
      slot: formatSlot(answers.date, answers.time, locale),
    };
  }, [answers, q, locale, currency]);

  const summary = () =>
    [
      q.summaryTitle,
      "",
      `${q.s4.name}: ${answers.name}`,
      `Email: ${answers.email}`,
      `${q.s4.phone}: ${answers.phone || "-"}`,
      `${q.s4.company}: ${answers.company || "-"}`,
      "",
      `${q.briefLabels.need}: ${labels.need}`,
      `${q.briefLabels.stage}: ${labels.stage || "-"}`,
      `${q.briefLabels.budget}: ${labels.budget || "-"}`,
      `${q.briefLabels.when}: ${labels.when || "-"}`,
      `${q.briefLabels.slot}: ${labels.slot ? `${labels.slot} (GMT+1)` : "-"}`,
      answers.message ? `\n${answers.message}` : "",
    ]
      .join("\n")
      .trim();

  const whatsappHref = (text?: string) =>
    `https://wa.me/${WHATSAPP}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

  const submit = async () => {
    const nextErrors: typeof errors = {};
    if (!answers.date) nextErrors.date = q.errors.date;
    else if (!answers.time) nextErrors.time = q.errors.time;
    (["name", "email", "phone"] as const).forEach((key) => {
      const problem = fieldProblem(key, answers[key], q);
      if (problem) nextErrors[key] = problem;
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const first = Object.keys(nextErrors)[0];
      dialogRef.current?.querySelector<HTMLElement>(`#dq-${first}`)?.focus();
      return;
    }

    setSending(true);
    setFailed(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          source: "diagnostic",
          name: answers.name.trim(),
          email: answers.email.trim(),
          phone: answers.phone.trim(),
          company: answers.company.trim(),
          subject: q.summaryTitle,
          subjectDetail: `${labels.need} · ${labels.slot}`,
          message: summary(),
          locale,
          formLoadedAt: openedAt,
          jsChallenge: String(openedAt),
          csrfToken,
          turnstileToken: await getTurnstileToken(),
          website: (dialogRef.current?.querySelector<HTMLInputElement>("#dq-website")?.value ?? ""),
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        errors?: { email?: string };
      } | null;
      // Server-side check: the address's domain cannot receive mail.
      if (json?.errors?.email) {
        setErrors((current) => ({ ...current, email: q.errors.email }));
        return;
      }
      if (!res.ok || !json?.ok) throw new Error("send_failed");
      setSent(true);
      writeStored(null);
      trackEvent("generate_lead", {
        method: "diagnostic_funnel",
        needs: answers.needs.join(","),
        stage: answers.stage,
        budget: answers.budget,
        currency,
        when: answers.when,
        slot: `${answers.date} ${answers.time}`,
      });
      go(TOTAL + 1);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
      resetTurnstile();
    }
  };

  const onNext = () => {
    if (step < TOTAL) {
      if (isStepValid(step, answers)) go(step + 1);
      return;
    }
    void submit();
  };

  const done = step > TOTAL;
  const canGo = isStepValid(step, answers);
  const first = answers.name.trim().split(" ")[0] || "";

  const brief: { label: string; value: string; at: number }[] = [
    { label: q.briefLabels.need, value: labels.need, at: 1 },
    { label: q.briefLabels.stage, value: labels.stage, at: 2 },
    { label: q.briefLabels.budget, value: labels.budget, at: 3 },
    { label: q.briefLabels.when, value: labels.when, at: 3 },
    { label: q.briefLabels.slot, value: labels.slot, at: 4 },
  ];

  const value = useMemo(() => ({ openFunnel }), [openFunnel]);

  return (
    <FunnelContext.Provider value={value}>
      {children}

      {/* Portalled to <body>: the page sits in a z-10 stacking context under the
          site header, and the qualifier has to cover everything. */}
      {open ? createPortal(
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="dq-title"
          className="bg-canvas text-ink fixed inset-0 z-[100] grid grid-cols-[minmax(0,1fr)] motion-safe:animate-[eiden-fade-in_0.4s_var(--ease-brand)] lg:grid-cols-[minmax(20rem,26rem)_minmax(0,1fr)]"
        >
          {/* ── The rail: where you are, why it matters, your brief so far (desktop) ── */}
          <aside className="grain bg-forest text-canvas relative isolate hidden flex-col overflow-hidden px-10 py-10 lg:flex xl:px-12">
            {/* Real work behind each question; the founder once it reaches him. */}
            <div key={railImages[Math.min(step, railImages.length) - 1]} aria-hidden className="absolute inset-0 -z-20 motion-safe:animate-[eiden-fade-in_0.9s_var(--ease-brand)]">
              <Image
                src={railImages[Math.min(step, railImages.length) - 1]}
                alt=""
                fill
                sizes="30vw"
                className={cn("object-cover opacity-40", step >= TOTAL ? "object-[50%_20%] grayscale" : "grayscale-[40%]")}
              />
            </div>
            <div aria-hidden className="from-forest via-forest/80 to-forest/30 absolute inset-0 -z-10 bg-gradient-to-t" />
            <div aria-hidden className="from-forest/90 absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b to-transparent" />

            <div className="flex items-center justify-between">
              <Wordmark label={siteConfig.name} className="h-6 self-start" />
              <FunnelGauge step={step} total={TOTAL} done={done} className="w-14" />
            </div>

            <div className="mt-auto">
              <p className="font-label text-gold flex items-center gap-3 text-[0.75rem] font-bold tracking-[0.28em] uppercase">
                <span aria-hidden className="bg-gold h-px w-8" />
                {done ? (sent ? q.sentLabel : "") : q.question}
              </p>
              {!done ? (
                <p key={step} className="mt-3 flex items-baseline gap-3 motion-safe:animate-[eiden-fade-in_0.6s_var(--ease-brand)]">
                  <span className="editorial text-gold text-[clamp(6rem,9vw,8.5rem)] leading-[0.85]">
                    {String(step).padStart(2, "0")}
                  </span>
                  <span className="font-display text-canvas/35 text-[1.25rem] font-bold">/ {String(TOTAL).padStart(2, "0")}</span>
                </p>
              ) : null}
              <p className="editorial text-canvas/85 mt-5 max-w-[19rem] text-[1.3rem] leading-snug">
                {done ? q.rail.done : q.rail.lines[step - 1]}
              </p>
            </div>

            {/* The brief, as a ticket that fills itself in */}
            <div className="border-canvas/12 bg-forest/60 mt-10 rounded-[1.5rem] border p-6 backdrop-blur-md">
              <p className="font-label text-canvas/50 text-[0.6875rem] font-bold tracking-[0.26em] uppercase">
                {q.briefTitle}
              </p>
              <div aria-hidden className="border-canvas/15 -mx-6 my-4 border-t border-dashed" />
              <dl className="grid gap-3">
                {brief.map((row) => (
                  <div key={row.label} className="grid grid-cols-[1rem_5.5rem_1fr] items-baseline gap-2">
                    <span
                      aria-hidden
                      className={cn(
                        "size-1.5 translate-y-[-1px] rounded-full transition-colors duration-500",
                        row.value ? "bg-gold" : "bg-canvas/20",
                      )}
                    />
                    <dt className="text-canvas/45 text-[0.8125rem]">{row.label}</dt>
                    <dd
                      className={cn(
                        "font-display truncate text-[0.9375rem] font-semibold transition-colors duration-500",
                        row.value ? "text-canvas" : "text-canvas/25",
                      )}
                    >
                      {row.value || q.briefEmpty}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>

          {/* ── The question ── */}
          <div className="relative isolate flex min-h-0 min-w-0 flex-col">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(50%_40%_at_100%_0%,rgba(14,122,115,0.08),transparent_70%),radial-gradient(40%_35%_at_0%_100%,rgba(218,165,32,0.08),transparent_70%)]"
            />
            <header className="grid grid-cols-[1fr_auto] items-center gap-5 px-5 py-4 sm:px-8">
              <div className="flex items-center gap-4">
                <FunnelGauge
                  step={step}
                  total={TOTAL}
                  done={done}
                  tone="light"
                  horizontal
                  className="h-7 w-auto lg:hidden"
                />
                <p className="font-label text-ink/50 text-[0.75rem] font-bold tracking-[0.22em] uppercase lg:hidden">
                  {done ? (sent ? q.sentLabel : "") : q.stepOf(step, TOTAL)}
                </p>
                <p className="text-ink/45 hidden items-center gap-2 text-[0.8125rem] lg:flex">
                  <Lock className="size-3.5" strokeWidth={2} aria-hidden />
                  {copy.start.privacy}
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label={q.close}
                className="border-ink/10 hover:bg-beige flex size-11 items-center justify-center rounded-full border transition-colors duration-300"
              >
                <X className="size-4" strokeWidth={1.8} aria-hidden />
              </button>
            </header>

            <div ref={bodyRef} data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
              <form
                noValidate
                onSubmit={(event) => {
                  event.preventDefault();
                  onNext();
                }}
                className="mx-auto w-full max-w-3xl px-5 pt-6 pb-12 sm:px-8 sm:pt-10"
              >
                <div key={step} className="motion-safe:animate-[eiden-fade-in_0.45s_var(--ease-brand)]">
                  {step === 1 ? (
                    <Step n={1} label={q.question} title={q.s1.title} help={q.s1.help}>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {q.needs.map((option) => (
                          <Option
                            key={option.value}
                            kind="checkbox"
                            variant="card"
                            image={needImages[option.value]}
                            checked={answers.needs.includes(option.value)}
                            onChange={() => toggleNeed(option.value)}
                            title={option.title}
                            hint={option.hint}
                          />
                        ))}
                        <Option
                          kind="checkbox"
                          variant="wide"
                          checked={answers.needs.includes("unsure")}
                          onChange={() => toggleNeed("unsure")}
                          title={q.s1.unsure.title}
                          hint={q.s1.unsure.hint}
                        />
                      </div>
                    </Step>
                  ) : null}

                  {step === 2 ? (
                    <Step n={2} label={q.question} title={q.s2.title} help={q.s2.help}>
                      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={q.s2.title}>
                        {q.stages.map((option, index) => (
                          <Option
                            key={option.value}
                            kind="radio"
                            variant="numbered"
                            index={index}
                            checked={answers.stage === option.value}
                            onChange={() => pick("stage", option.value)}
                            title={option.title}
                            hint={option.hint}
                          />
                        ))}
                      </div>
                    </Step>
                  ) : null}

                  {step === 3 ? (
                    <Step n={3} label={q.question} title={q.s3.title} help={q.s3.help}>
                      <Group label={q.s3.when}>
                        {q.whens.map((option) => (
                          <Option
                            key={option.value}
                            kind="radio"
                            variant="chip"
                            checked={answers.when === option.value}
                            onChange={() => pick("when", option.value)}
                            title={option.title}
                          />
                        ))}
                      </Group>
                      <Group
                        label={q.s3.budget}
                        aside={
                          <span
                            role="radiogroup"
                            aria-label={q.budgetWords.currency}
                            className="border-ink/12 bg-canvas inline-flex rounded-full border p-0.5"
                          >
                            {currencies.map((code) => (
                              <button
                                key={code}
                                type="button"
                                role="radio"
                                aria-checked={currency === code}
                                onClick={() => setCurrency(code)}
                                className={cn(
                                  "h-7 min-w-9 rounded-full px-2.5 text-[0.75rem] font-semibold transition-colors duration-300",
                                  currency === code ? "bg-forest text-canvas" : "text-ink/55 hover:text-ink",
                                )}
                              >
                                {currencySymbol[code]}
                              </button>
                            ))}
                          </span>
                        }
                      >
                        {q.budgets.map((option) => (
                          <Option
                            key={option.value}
                            kind="radio"
                            variant="chip"
                            checked={answers.budget === option.value}
                            onChange={() => pick("budget", option.value)}
                            title={budgetTitle(option.value)}
                          />
                        ))}
                      </Group>
                    </Step>
                  ) : null}

                  {step === 4 ? (
                    <Step n={4} label={q.question} title={q.s4.title} help={q.s4.help}>
                      <p className="font-display text-[1.15rem] font-bold tracking-[-0.02em]">{q.s4.slotTitle}</p>
                      <div className="mt-4">
                        <SlotPicker
                          locale={locale}
                          date={answers.date}
                          time={answers.time}
                          onChange={(next) => {
                            setAnswers((current) => ({
                              ...current,
                              date: next.date,
                              // A new day keeps the time; both stay editable.
                              time: next.time,
                            }));
                            setErrors((current) => {
                              const rest = { ...current };
                              if (next.date) delete rest.date;
                              if (next.time) delete rest.time;
                              return rest;
                            });
                          }}
                          labels={{
                            dateLabel: q.s4.dateLabel,
                            timeLabel: q.s4.timeLabel,
                            morning: q.s4.morning,
                            afternoon: q.s4.afternoon,
                            note: q.s4.slotNote,
                          }}
                          dateError={errors.date}
                          timeError={errors.time}
                        />
                      </div>

                      <p className="font-display border-ink/10 mt-10 border-t pt-8 text-[1.15rem] font-bold tracking-[-0.02em]">
                        {q.s4.contactTitle}
                      </p>
                      <div className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
                        <Field id="name" label={q.s4.name} error={errors.name} required>
                          <input
                            id="dq-name"
                            autoComplete="name"
                            placeholder={q.s4.namePlaceholder}
                            value={answers.name}
                            onChange={(e) => setField("name", e.target.value)}
                            onBlur={(e) =>
                              e.target.value &&
                              setErrors((c) => withProblem(c, "name", fieldProblem("name", e.target.value, q)))
                            }
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={errors.name ? "dq-name-error" : undefined}
                            className={cn(fieldClass, errors.name && "border-red-400")}
                          />
                        </Field>
                        <Field id="email" label={q.s4.email} error={errors.email} required>
                          <input
                            id="dq-email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            placeholder={q.s4.emailPlaceholder}
                            value={answers.email}
                            onChange={(e) => setField("email", e.target.value)}
                            onBlur={(e) =>
                              e.target.value &&
                              setErrors((c) => withProblem(c, "email", fieldProblem("email", e.target.value, q)))
                            }
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={errors.email ? "dq-email-error" : undefined}
                            className={cn(fieldClass, errors.email && "border-red-400")}
                          />
                        </Field>
                        <Field
                          id="phone"
                          label={`${q.s4.phone} (${q.s4.optional})`}
                          error={errors.phone}
                          hint={q.s4.phoneHint}
                        >
                          <input
                            id="dq-phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            placeholder="+212 6…"
                            value={answers.phone}
                            onChange={(e) => setField("phone", e.target.value)}
                            aria-invalid={Boolean(errors.phone)}
                            aria-describedby={errors.phone ? "dq-phone-error" : "dq-phone-hint"}
                            className={cn(fieldClass, errors.phone && "border-red-400")}
                          />
                        </Field>
                        <Field id="company" label={`${q.s4.company} (${q.s4.optional})`}>
                          <input
                            id="dq-company"
                            autoComplete="organization"
                            placeholder={q.s4.companyPlaceholder}
                            value={answers.company}
                            onChange={(e) => setField("company", e.target.value)}
                            className={fieldClass}
                          />
                        </Field>
                      </div>
                      <div className="mt-7">
                        <Field id="message" label={`${q.s4.message} (${q.s4.optional})`}>
                          <textarea
                            id="dq-message"
                            rows={3}
                            placeholder={q.s4.messagePlaceholder}
                            value={answers.message}
                            onChange={(e) => setField("message", e.target.value)}
                            className={cn(fieldClass, "resize-y")}
                          />
                        </Field>
                      </div>

                      {/* Honeypot: off-screen, humans never reach it. */}
                      <input
                        id="dq-website"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        className="absolute top-0 left-[-9999px] h-px w-px overflow-hidden"
                      />
                      <div ref={attachTurnstile} className="mt-4" />

                      <Ticks items={q.s4.reassure} className="mt-8" />

                      {failed ? (
                        <p
                          role="alert"
                          className="mt-6 rounded-2xl border border-red-300/60 bg-red-50 px-5 py-4 text-[0.9375rem]"
                        >
                          {q.errors.send}{" "}
                          <a
                            href={whatsappHref(summary())}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-teal font-medium underline underline-offset-4"
                          >
                            {q.errors.sendLink}
                          </a>
                          .
                        </p>
                      ) : null}
                    </Step>
                  ) : null}

                  {done ? (
                    <div>
                      <span className="bg-gold text-forest flex size-16 items-center justify-center rounded-full">
                        <Check className="size-7" strokeWidth={2.2} aria-hidden />
                      </span>
                      <h2
                        id="dq-title"
                        data-step-title
                        tabIndex={-1}
                        className="mt-8 text-[clamp(1.75rem,3.6vw,2.6rem)] leading-[1.04] tracking-[-0.04em] outline-none"
                      >
                        {q.done.title(first)}
                      </h2>
                      <p className="text-ink/60 mt-4 text-[1.0625rem] leading-relaxed">{q.done.text}</p>
                      {labels.slot ? (
                        <p className="bg-forest text-canvas mt-6 inline-flex items-center gap-3 rounded-full py-2 pr-5 pl-2 text-[0.9375rem]">
                          <span className="bg-gold text-forest flex size-8 items-center justify-center rounded-full">
                            <Check className="size-4" strokeWidth={2.6} aria-hidden />
                          </span>
                          {q.done.slot(labels.slot)}
                        </p>
                      ) : null}

                      <dl className="border-ink/10 bg-beige/40 divide-ink/10 mt-8 divide-y rounded-[1.5rem] border px-6">
                        {brief.map((row) => (
                          <div key={row.label} className="grid grid-cols-[7rem_1fr] gap-4 py-3.5 text-[0.9375rem]">
                            <dt className="text-ink/50">{row.label}</dt>
                            <dd className="font-medium">{row.value || "-"}</dd>
                          </div>
                        ))}
                      </dl>

                      <ol className="mt-10 grid gap-5">
                        {q.done.steps.map((item, index) => (
                          <li key={item.title} className="grid grid-cols-[2.25rem_1fr] items-baseline gap-3 text-[0.9375rem]">
                            <span className="font-display text-teal text-sm font-bold">
                              {String(index + 1).padStart(2, "0")}
                            </span>
                            <span className="text-ink/70">
                              <b className="font-display text-ink font-semibold">{item.title}</b>
                              {locale === "fr" ? " : " : ": "}
                              {item.text}
                            </span>
                          </li>
                        ))}
                      </ol>

                      <div className="mt-10 flex flex-wrap items-center gap-4">
                        <a
                          href={whatsappHref()}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="border-ink/20 hover:border-ink/50 hover:bg-ink/5 inline-flex h-12 items-center rounded-full border px-7 text-[0.9375rem] font-medium transition-colors duration-300"
                        >
                          {q.done.whatsapp}
                        </a>
                        <button
                          type="button"
                          onClick={close}
                          className="text-ink/60 hover:text-ink text-[0.9375rem] underline-offset-4 hover:underline"
                        >
                          {q.done.home}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>
                <button type="submit" hidden aria-hidden tabIndex={-1} />
              </form>
            </div>

            {!done ? (
              <footer className="border-ink/10 bg-canvas/90 relative border-t px-5 py-3.5 backdrop-blur-md sm:px-8">
                <span
                  aria-hidden
                  style={{ width: `${(step / TOTAL) * 100}%` }}
                  className="bg-gold absolute -top-px left-0 h-[2px] transition-[width] duration-700 ease-[var(--ease-brand)]"
                />
                <div className="mx-auto flex w-full max-w-2xl items-center justify-between gap-4">
                  {step > 1 ? (
                    <button
                      type="button"
                      onClick={() => go(step - 1)}
                      className="text-ink/55 hover:text-ink inline-flex h-12 items-center gap-2 px-1 text-[0.9375rem] font-medium transition-colors"
                    >
                      <ArrowLeft className="size-4" strokeWidth={2} aria-hidden />
                      {q.back}
                    </button>
                  ) : (
                    <span />
                  )}
                  <span className="flex items-center gap-5 max-sm:flex-1">
                  <span aria-hidden className="text-ink/35 hidden text-[0.8125rem] sm:inline">
                    {q.enterHint}
                  </span>
                  <button
                    type="button"
                    onClick={onNext}
                    disabled={!canGo || sending}
                    aria-busy={sending || undefined}
                    className={cn(
                      "group/btn glass-light bg-gold text-forest hover:bg-gold-dk inline-flex h-13 min-w-[13rem] items-center justify-center gap-3 rounded-full px-8",
                      "font-display shadow-[0_18px_40px_-18px_rgba(184,134,11,0.85)] text-[1rem] font-bold whitespace-nowrap transition-[background-color,opacity,transform] duration-300 ease-[var(--ease-brand)] active:scale-[0.98]",
                      "disabled:pointer-events-none disabled:opacity-40 max-sm:flex-1 max-sm:min-w-0",
                    )}
                  >
                    {sending ? q.sending : step === TOTAL ? (failed ? q.retry : q.submit) : q.next}
                    {!sending ? (
                      <ArrowRight
                        className="size-4 transition-transform duration-300 group-hover/btn:translate-x-0.5"
                        strokeWidth={2}
                        aria-hidden
                      />
                    ) : null}
                  </button>
                  </span>
                </div>
              </footer>
            ) : null}
          </div>
        </div>,
        document.body,
      ) : null}
    </FunnelContext.Provider>
  );
}

/* ─────────────────────────── pieces ─────────────────────────── */

const fieldClass =
  "w-full border-b border-ink/25 bg-transparent px-0 py-3 text-[1rem] text-ink caret-teal " +
  "placeholder:text-ink/30 transition-colors duration-300 " +
  "hover:border-ink/45 focus:border-teal focus:outline-none focus-visible:outline-none";

function fieldProblem(key: "name" | "email" | "phone", raw: string, q: DiagnosticCopy["q"]) {
  const value = raw.trim();
  if (key === "name") return NAME_RE.test(value) ? "" : q.errors.name;
  if (key === "email") return EMAIL_RE.test(value) ? "" : q.errors.email;
  return !value || PHONE_RE.test(value) ? "" : q.errors.phone;
}

function withProblem<T extends Record<string, string | undefined>>(current: T, key: keyof T, problem: string) {
  const next = { ...current };
  if (problem) next[key] = problem as T[keyof T];
  else delete next[key];
  return next;
}

function Step({
  n,
  label,
  title,
  help,
  children,
}: {
  n: number;
  label: string;
  title: string;
  help: string;
  children: ReactNode;
}) {
  return (
    <section>
      <p className="font-label text-teal flex items-center gap-3 text-[0.75rem] font-bold tracking-[0.24em] uppercase">
        <span aria-hidden className="bg-gold h-px w-8" />
        {label} {String(n).padStart(2, "0")}
      </p>
      <h2
        id="dq-title"
        data-step-title
        tabIndex={-1}
        className="mt-5 text-[clamp(2rem,4.4vw,3.4rem)] leading-[0.98] font-extrabold tracking-[-0.045em] outline-none"
      >
        {title}
      </h2>
      <p className="editorial text-ink/55 mt-4 text-[1.15rem]">{help}</p>
      <div className="mt-10">{children}</div>
    </section>
  );
}

/** "Under 3 000 €", "3 000 € – 7 500 €", "Over $20,000"… in the visitor's currency. */
function budgetLabel(value: BudgetKey, currency: Currency, locale: "fr" | "en", q: DiagnosticCopy["q"]) {
  if (value === "unknown") return q.budgets.find((b) => b.value === "unknown")?.title ?? "";
  const [a, b, c] = budgetBounds[currency];
  const money = (n: number) => formatMoney(n, currency, locale);
  if (value === "lt30") return `${q.budgetWords.under} ${money(a)}`;
  if (value === "30-80") return `${money(a)} – ${money(b)}`;
  if (value === "80-200") return `${money(b)} – ${money(c)}`;
  return `${q.budgetWords.over} ${money(c)}`;
}

function Group({ label, aside, children }: { label: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <fieldset className="mt-10 min-w-0 first:mt-0">
      <div className="flex items-center justify-between gap-4">
        <legend className="font-label text-ink/45 float-left text-[0.75rem] font-bold tracking-[0.22em] uppercase">
          {label}
        </legend>
        {aside}
      </div>
      <div className="mt-4 flex flex-wrap gap-2.5">{children}</div>
    </fieldset>
  );
}

const roman = ["i", "ii", "iii", "iv", "v"];

function Option({
  kind,
  variant,
  checked,
  onChange,
  title,
  hint,
  image,
  index = 0,
}: {
  kind: "checkbox" | "radio";
  variant: "card" | "wide" | "numbered" | "chip";
  checked: boolean;
  onChange: () => void;
  title: string;
  hint?: string;
  image?: string;
  index?: number;
}) {
  // A click on a radio that is already picked fires no change; still treat it
  // as an answer, so a restored choice moves the visitor on like a new one.
  const input = (
    <input
      type={kind}
      checked={checked}
      onChange={onChange}
      onClick={kind === "radio" && checked ? onChange : undefined}
      className="absolute opacity-0"
    />
  );
  const focus =
    "has-[:focus-visible]:outline-teal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2";
  const motion = "transition-[border-color,background-color,color,transform,box-shadow] duration-300 ease-[var(--ease-brand)]";

  const mark = (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors duration-300",
        checked ? "border-gold bg-gold text-forest" : "border-current/25 bg-canvas/70 text-transparent",
      )}
    >
      <Check className="size-3.5" strokeWidth={3} />
    </span>
  );

  if (variant === "chip") {
    return (
      <label
        className={cn(
          "relative inline-flex h-12 cursor-pointer items-center gap-2.5 rounded-full border px-5 text-[0.9375rem] font-medium",
          motion,
          focus,
          checked
            ? "bg-forest border-forest text-canvas shadow-[0_14px_30px_-16px_rgba(18,38,32,0.7)]"
            : "border-ink/15 bg-canvas hover:border-ink/40 text-ink/80",
        )}
      >
        {input}
        {checked ? <Check aria-hidden className="text-gold size-4" strokeWidth={2.6} /> : null}
        {title}
      </label>
    );
  }

  if (variant === "card") {
    return (
      <label
        className={cn(
          "group relative flex cursor-pointer items-center overflow-hidden rounded-[1.5rem] border p-2 sm:flex-col sm:items-stretch",
          motion,
          focus,
          checked
            ? "bg-forest border-forest text-canvas shadow-[0_24px_50px_-28px_rgba(18,38,32,0.8)]"
            : "border-ink/10 bg-canvas hover:border-ink/30 hover:-translate-y-0.5",
        )}
      >
        {input}
        <span className="relative block size-20 shrink-0 overflow-hidden rounded-[1.1rem] sm:aspect-[16/8] sm:size-auto">
          {image ? (
            <Image
              src={image}
              alt=""
              fill
              sizes="(max-width: 640px) 90vw, 360px"
              className={cn(
                "object-cover transition-[transform,filter] duration-700 ease-[var(--ease-brand)] group-hover:scale-105",
                checked ? "" : "grayscale-[60%]",
              )}
            />
          ) : null}
          <span className="absolute top-3 right-3 hidden sm:block">{mark}</span>
        </span>
        <span className="min-w-0 flex-1 px-4 py-2 sm:px-3 sm:pt-4 sm:pb-3">
          <span className="font-display block text-[1.15rem] leading-tight font-bold tracking-[-0.02em]">{title}</span>
          {hint ? (
            <span className={cn("mt-1 block text-[0.8125rem] leading-snug", checked ? "text-canvas/60" : "text-ink/50")}>
              {hint}
            </span>
          ) : null}
        </span>
        <span className="pr-2 sm:hidden">{mark}</span>
      </label>
    );
  }

  if (variant === "numbered") {
    return (
      <label
        className={cn(
          "group relative flex min-h-[10rem] cursor-pointer flex-col justify-between gap-6 rounded-[1.5rem] border p-6",
          motion,
          focus,
          checked
            ? "bg-forest border-forest text-canvas shadow-[0_24px_50px_-28px_rgba(18,38,32,0.8)]"
            : "border-ink/10 bg-canvas hover:border-ink/30 hover:-translate-y-0.5",
        )}
      >
        {input}
        <span className="flex items-start justify-between">
          <span className={cn("editorial text-[2.5rem] leading-none", checked ? "text-gold" : "text-teal/70")}>
            {roman[index]}.
          </span>
          {mark}
        </span>
        <span>
          <span className="font-display block text-[1.2rem] leading-tight font-bold tracking-[-0.02em]">{title}</span>
          {hint ? (
            <span className={cn("mt-1 block text-[0.875rem] leading-snug", checked ? "text-canvas/60" : "text-ink/50")}>
              {hint}
            </span>
          ) : null}
        </span>
      </label>
    );
  }

  // wide: the "not sure yet" way out, deliberately quieter
  return (
    <label
      className={cn(
        "relative flex cursor-pointer items-center justify-between gap-4 rounded-[1.5rem] border border-dashed px-6 py-5 sm:col-span-2",
        motion,
        focus,
        checked ? "bg-forest border-forest text-canvas border-solid" : "border-ink/25 hover:border-ink/50",
      )}
    >
      {input}
      <span>
        <span className="font-display block text-[1.05rem] font-bold">{title}</span>
        {hint ? (
          <span className={cn("editorial mt-0.5 block text-[1rem]", checked ? "text-canvas/65" : "text-ink/55")}>
            {hint}
          </span>
        ) : null}
      </span>
      {mark}
    </label>
  );
}

function Field({
  id,
  label,
  error,
  hint,
  required,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label
        htmlFor={`dq-${id}`}
        className="font-label text-ink/45 text-[0.75rem] font-bold tracking-[0.16em] uppercase"
      >
        {label}
        {required ? (
          <span aria-hidden className="text-teal ml-1">
            *
          </span>
        ) : null}
      </label>
      {children}
      {error ? (
        <p id={`dq-${id}-error`} className="text-[0.82rem] text-red-500">
          {error}
        </p>
      ) : hint ? (
        <p id={`dq-${id}-hint`} className="text-ink/45 text-[0.82rem]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Ticks({
  items,
  tone = "light",
  className,
}: {
  items: string[];
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <ul
      className={cn(
        "flex flex-wrap gap-x-5 gap-y-2 text-[0.875rem]",
        tone === "dark" ? "text-canvas/65" : "text-ink/55",
        className,
      )}
    >
      {items.map((item) => (
        <li key={item} className="inline-flex items-center gap-2">
          <Check
            className={cn("size-3.5", tone === "dark" ? "text-gold" : "text-teal")}
            strokeWidth={2.6}
            aria-hidden
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
