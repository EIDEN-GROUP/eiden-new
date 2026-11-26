"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's currency for the /diagnostic funnel: guessed from where they
 * are, overridable, remembered. Amounts are rounded equivalents per currency,
 * not live conversions: they qualify a budget, they never quote a price.
 */

export type Currency = "MAD" | "EUR" | "USD";
export const currencies: Currency[] = ["MAD", "EUR", "USD"];

const STORAGE_KEY = "eiden-currency";
const EVENT = "eiden-currency-change";

/** Budget band edges per currency: under A, A–B, B–C, over C. */
export const budgetBounds: Record<Currency, [number, number, number]> = {
  MAD: [30000, 80000, 200000],
  EUR: [3000, 7500, 18000],
  USD: [3000, 8000, 20000],
};

function guess(): Currency {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    if (zone === "Africa/Casablanca" || zone === "Africa/El_Aaiun") return "MAD";
    if (zone.startsWith("Europe/") || zone.startsWith("Atlantic/")) return "EUR";
    if (zone.startsWith("America/")) return "USD";
    const region = (navigator.language.split("-")[1] ?? "").toUpperCase();
    if (region === "MA") return "MAD";
    if (region === "US" || region === "CA") return "USD";
  } catch {
    /* No Intl or navigator: fall through. */
  }
  return "EUR";
}

function read(): Currency {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "MAD" || stored === "EUR" || stored === "USD") return stored;
  } catch {
    /* Private mode: guess every time. */
  }
  return guess();
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

export function setCurrency(next: Currency) {
  try {
    window.localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* Not remembered, still applied for this event. */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Server renders MAD (the business's home currency); the client swaps after hydration. */
export function useCurrency(): Currency {
  return useSyncExternalStore(subscribe, read, () => "MAD");
}

export function formatMoney(amount: number, currency: Currency, locale: "fr" | "en") {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    style: "currency",
    currency,
    // "$3,000", not "US$3,000"; MAD keeps its code.
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  }).format(amount);
}

/** Short symbol for the switch: "MAD", "€", "$". */
export const currencySymbol: Record<Currency, string> = { MAD: "MAD", EUR: "€", USD: "$" };
