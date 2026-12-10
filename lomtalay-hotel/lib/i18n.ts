import { locales, type Locale } from "@/config/site";
import type { Dictionary } from "@/content/types";
import th from "@/content/th";
import en from "@/content/en";

const dictionaries: Record<Locale, Dictionary> = { th, en };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Pick the right language from a bilingual field. */
export function t<T>(field: Record<Locale, T>, locale: Locale): T {
  return field[locale];
}

export function formatPrice(amount: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "th" ? "th-TH" : "en-GB", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  }).format(amount);
}
