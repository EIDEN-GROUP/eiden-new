"use client";

import { Check } from "lucide-react";
import { useMemo } from "react";
import { cn } from "@/lib/utils";

const DAYS_OFFERED = 10;
/** First bookable day: two days out, so the slot can be confirmed within 48 h. */
const LEAD_DAYS = 2;
const MORNING = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"];
const AFTERNOON = ["14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"];

const pad = (n: number) => String(n).padStart(2, "0");
export const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** The next working days (Monday to Friday) a call can be booked on, as ISO dates. */
export function bookableDays(from = new Date()): string[] {
  const days: string[] = [];
  const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate() + LEAD_DAYS);
  while (days.length < DAYS_OFFERED) {
    const weekday = cursor.getDay();
    if (weekday !== 0 && weekday !== 6) days.push(toISODate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

const parse = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
};

/** "mar. 2 déc. · 10:30" / "Tue, Dec 2 · 10:30" */
export function formatSlot(date: string, time: string, locale: "fr" | "en") {
  if (!date) return "";
  const day = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(parse(date));
  return time ? `${day} · ${time}` : day;
}

type Labels = {
  dateLabel: string;
  timeLabel: string;
  morning: string;
  afternoon: string;
  note: string;
};

/**
 * Picks the diagnostic call slot: a row of the next working days, then the
 * half-hour times of that day, morning and afternoon. Both are required.
 */
export function SlotPicker({
  locale,
  date,
  time,
  onChange,
  labels,
  dateError,
  timeError,
}: {
  locale: "fr" | "en";
  date: string;
  time: string;
  onChange: (next: { date: string; time: string }) => void;
  labels: Labels;
  dateError?: string;
  timeError?: string;
}) {
  const days = useMemo(() => bookableDays(), []);
  const tag = locale === "fr" ? "fr-FR" : "en-GB";
  const weekday = new Intl.DateTimeFormat(tag, { weekday: "short" });
  const month = new Intl.DateTimeFormat(tag, { month: "short" });

  return (
    <div>
      <fieldset id="dq-date" tabIndex={-1} className="min-w-0 outline-none">
        <legend className="font-label text-ink/45 text-[0.75rem] font-bold tracking-[0.16em] uppercase">
          {labels.dateLabel}
          <span aria-hidden className="text-teal ml-1">
            *
          </span>
        </legend>
        {/* Scrolls sideways on phones, wraps into rows from tablet up. */}
        <div
          data-lenis-prevent
          className="no-scrollbar -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0"
        >
          {days.map((iso) => {
            const d = parse(iso);
            const picked = iso === date;
            return (
              <label
                key={iso}
                className={cn(
                  "relative flex w-[4.5rem] shrink-0 cursor-pointer flex-col items-center rounded-2xl border px-2 py-2.5",
                  "transition-[border-color,background-color,color,transform] duration-300 ease-[var(--ease-brand)]",
                  "has-[:focus-visible]:outline-teal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
                  picked
                    ? "bg-forest border-forest text-canvas shadow-[0_14px_30px_-16px_rgba(18,38,32,0.7)]"
                    : "border-ink/15 bg-canvas hover:border-ink/40 hover:-translate-y-0.5",
                )}
              >
                <input
                  type="radio"
                  name="dq-date"
                  value={iso}
                  checked={picked}
                  onChange={() => onChange({ date: iso, time })}
                  className="absolute opacity-0"
                />
                <span className={cn("text-[0.6875rem] font-semibold uppercase", picked ? "text-gold" : "text-ink/45")}>
                  {weekday.format(d).replace(".", "")}
                </span>
                <span className="font-display mt-0.5 text-[1.35rem] leading-none font-extrabold tracking-[-0.03em]">
                  {d.getDate()}
                </span>
                <span className={cn("mt-1 text-[0.6875rem]", picked ? "text-canvas/60" : "text-ink/45")}>
                  {month.format(d).replace(".", "")}
                </span>
              </label>
            );
          })}
        </div>
        {dateError ? <p className="mt-2 text-[0.82rem] text-red-500">{dateError}</p> : null}
      </fieldset>

      <fieldset id="dq-time" tabIndex={-1} className="mt-7 min-w-0 outline-none">
        <legend className="font-label text-ink/45 text-[0.75rem] font-bold tracking-[0.16em] uppercase">
          {labels.timeLabel}
          <span aria-hidden className="text-teal ml-1">
            *
          </span>
        </legend>
        <div className={cn("mt-3 grid gap-5 sm:grid-cols-[auto_1fr]", !date && "pointer-events-none opacity-40")}>
          {[
            { label: labels.morning, slots: MORNING },
            { label: labels.afternoon, slots: AFTERNOON },
          ].map((group) => (
            <div key={group.label} className="contents">
              <p className="editorial text-ink/50 pt-2 text-[1rem]">{group.label}</p>
              <div className="flex flex-wrap gap-2">
                {group.slots.map((slot) => {
                  const picked = slot === time;
                  return (
                    <label
                      key={slot}
                      className={cn(
                        "relative inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-[0.875rem] font-medium tabular-nums",
                        "transition-[border-color,background-color,color] duration-300 ease-[var(--ease-brand)]",
                        "has-[:focus-visible]:outline-teal has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2",
                        picked
                          ? "bg-forest border-forest text-canvas"
                          : "border-ink/15 bg-canvas hover:border-ink/40 text-ink/80",
                      )}
                    >
                      <input
                        type="radio"
                        name="dq-time"
                        value={slot}
                        checked={picked}
                        disabled={!date}
                        onChange={() => onChange({ date, time: slot })}
                        className="absolute opacity-0"
                      />
                      {picked ? <Check aria-hidden className="text-gold size-3.5" strokeWidth={2.8} /> : null}
                      {slot}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        {timeError ? <p className="mt-2 text-[0.82rem] text-red-500">{timeError}</p> : null}
        <p className="text-ink/45 mt-4 text-[0.8125rem]">{labels.note}</p>
      </fieldset>
    </div>
  );
}
