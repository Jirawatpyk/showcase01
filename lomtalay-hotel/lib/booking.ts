/**
 * Booking deep-link builder.
 * The site has no booking system of its own — it hands the guest's search to the
 * engine the hotel already uses. Each engine formats its URL differently, so every
 * engine is an adapter. Add a new adapter here when onboarding a hotel on another engine.
 */

/** Rules shared by every engine. */
export interface BookingLimits {
  openInNewTab: boolean;
  /** Longest stay bookable online (nights). */
  maxNights: number;
  /** How far ahead a check-in may be (days from today). */
  maxAdvanceDays: number;
  maxAdults: number;
  maxChildren: number;
}

export type BookingEngineConfig = BookingLimits &
  (
    | {
        /** Generic: any engine whose URL accepts query/hash params. Use placeholders in `url`. */
        engine: "template";
        url: string;
      }
    | {
        /** Cloudbeds booking engine: params go after "#", children are `kids`. */
        engine: "cloudbeds";
        /** e.g. https://hotels.cloudbeds.com/reservation/AbCdEf */
        url: string;
      }
    | {
        /** No engine: booking request goes to LINE / WhatsApp with the dates pre-filled. */
        engine: "contact";
        url?: undefined;
      }
  );

export interface BookingQuery {
  checkin: string; // YYYY-MM-DD
  checkout: string; // YYYY-MM-DD
  adults: number;
  children: number;
  promo?: string;
  lang: string;
}

export type BookingError = "missingDates" | "pastDate" | "tooFar" | "checkoutBeforeCheckin" | "tooLong" | "guests";

const DAY = 86_400_000;

/** Parse YYYY-MM-DD as a local calendar date (no timezone drift). */
export function parseISODate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  // Reject impossible dates like 2027-02-31 (JS would silently roll them into March).
  if (Number.isNaN(d.getTime()) || d.getMonth() !== Number(m[2]) - 1 || d.getDate() !== Number(m[3])) return null;
  return d;
}

export function toISODate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function addDays(d: Date, days: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + days);
  return out;
}

export function nightsBetween(checkin: string, checkout: string): number {
  const a = parseISODate(checkin);
  const b = parseISODate(checkout);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / DAY);
}

export function validateBooking(q: BookingQuery, cfg: BookingEngineConfig, today = new Date()): BookingError | null {
  const a = parseISODate(q.checkin);
  const b = parseISODate(q.checkout);
  if (!a || !b) return "missingDates";
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  if (a < start) return "pastDate";
  if (a > addDays(start, cfg.maxAdvanceDays)) return "tooFar";
  const nights = nightsBetween(q.checkin, q.checkout);
  if (nights < 1) return "checkoutBeforeCheckin";
  if (nights > cfg.maxNights) return "tooLong";
  if (q.adults < 1 || q.adults > cfg.maxAdults || q.children < 0 || q.children > cfg.maxChildren) return "guests";
  return null;
}

/** Keep only safe characters in a promo code before it goes into a URL. */
export function sanitizePromo(code: string | undefined): string {
  return (code ?? "").toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24);
}

function fillTemplate(template: string, q: BookingQuery): string {
  const values: Record<string, string> = {
    checkin: q.checkin,
    checkout: q.checkout,
    adults: String(q.adults),
    children: String(q.children),
    promo: sanitizePromo(q.promo),
    lang: q.lang,
  };
  return template.replace(/\{(\w+)\}/g, (_, key: string) => encodeURIComponent(values[key] ?? ""));
}

/** Pre-filled chat message (used by the "contact" engine and the chat buttons). */
export function bookingMessage(q: Partial<BookingQuery>, lang: string): string {
  if (!q.checkin || !q.checkout) {
    return lang === "th" ? "สวัสดีค่ะ สนใจสอบถามห้องพัก" : "Hello, I'd like to ask about a stay.";
  }
  const guests =
    lang === "th"
      ? `ผู้ใหญ่ ${q.adults ?? 2} ท่าน${q.children ? ` เด็ก ${q.children} คน` : ""}`
      : `${q.adults ?? 2} adult(s)${q.children ? `, ${q.children} child(ren)` : ""}`;
  return lang === "th"
    ? `สวัสดีค่ะ ขอสอบถามห้องว่าง เช็คอิน ${q.checkin} เช็คเอาท์ ${q.checkout} ${guests}`
    : `Hello, is there availability from ${q.checkin} to ${q.checkout} for ${guests}?`;
}

export function lineUrl(lineOa: string, text: string): string {
  return `https://line.me/R/oaMessage/${encodeURIComponent(lineOa)}/?${encodeURIComponent(text)}`;
}

export function whatsappUrl(number: string, text: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}

/** Only allow http(s) destinations — protects against a mis-typed `javascript:` config. */
function assertSafeUrl(url: string): string {
  const parsed = new URL(url);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") throw new Error("Unsafe booking URL");
  return parsed.toString();
}

/**
 * Open the booking engine in a new tab. Returns false when the browser blocked the window, so the
 * caller can offer the same tab instead. Do NOT pass "noopener" to window.open: with it the call
 * always returns null and a block is indistinguishable from success — cut the opener by hand instead.
 */
export function openInNewTab(url: string, open: (url: string, target: string) => Window | null = (u, t) => window.open(u, t)): boolean {
  const win = open(url, "_blank");
  if (!win) return false;
  try {
    win.opener = null;
  } catch {
    /* cross-origin already: nothing to cut */
  }
  return true;
}

export function buildBookingUrl(
  q: BookingQuery,
  cfg: BookingEngineConfig,
  contact: { lineOa: string; whatsapp: string },
): string {
  switch (cfg.engine) {
    case "template":
      return assertSafeUrl(fillTemplate(cfg.url, q));
    case "cloudbeds": {
      const hash = new URLSearchParams({
        checkin: q.checkin,
        checkout: q.checkout,
        adults: String(q.adults),
        kids: String(q.children),
      });
      const promo = sanitizePromo(q.promo);
      if (promo) hash.set("promo", promo);
      const base = assertSafeUrl(cfg.url).split("#")[0];
      return `${base}#${hash.toString()}`;
    }
    case "contact": {
      const text = bookingMessage(q, q.lang);
      if (q.lang === "th" && contact.lineOa) return lineUrl(contact.lineOa, text);
      if (contact.whatsapp) return whatsappUrl(contact.whatsapp, text);
      return lineUrl(contact.lineOa, text);
    }
  }
}
