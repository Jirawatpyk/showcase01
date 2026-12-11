/**
 * ─────────────────────────────────────────────────────────────
 *  SITE CONFIG — the one file a buyer edits to rebrand the template
 *  (contacts, booking engine, analytics, legal info).
 *  Copy/text lives in /content, room data in /content/rooms.ts,
 *  colours & fonts in app/globals.css (@theme).
 * ─────────────────────────────────────────────────────────────
 */
import type { BookingEngineConfig } from "@/lib/booking";

export const locales = ["th", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "th";

export const site = {
  name: { th: "ลมทะเล ไฮด์อะเวย์", en: "Lomtalay Hideaway" },
  shortName: "Lomtalay",
  /** Public URL once deployed — used for canonical/hreflang/schema. */
  url: "https://lomtalay.dxtspace.com",
  rooms: 24,
  address: {
    street: "99/9 Moo 2, Ao Nang",
    locality: "Mueang Krabi",
    region: "Krabi",
    postalCode: "81180",
    country: "TH",
  },
  geo: { lat: 8.0322, lng: 98.8166 },
  mapsUrl: "https://maps.google.com/?q=Ao+Nang+Krabi",
  checkIn: "14:00",
  checkOut: "12:00",
  /** Shown in the footer as a trust signal (Thai Hotel Act licence). */
  hotelLicense: "DEMO-000/2569",
  legalName: "Lomtalay Hideaway Co., Ltd. (demo)",

  contact: {
    phone: "+66 75 000 000",
    email: "stay@lomtalay.example.com",
    /** LINE Official Account id incl. "@". Leave "" to hide. */
    lineOa: "@lomtalay",
    lineVerified: true,
    /** WhatsApp number in international format, digits only. Leave "" to hide. */
    whatsapp: "66800000000",
  },

  /**
   * Booking engine deep link. See lib/booking.ts for the presets
   * ("cloudbeds" | "template" | "contact"). Test with the hotel's real engine
   * during setup: some engines cannot pre-fill dates and land on their search page.
   */
  booking: {
    engine: "template",
    // Placeholders: {checkin} {checkout} {adults} {children} {promo} {lang}
    url: "https://booking.example.com/lomtalay?arrive={checkin}&depart={checkout}&adults={adults}&children={children}&promo={promo}&lang={lang}",
    openInNewTab: false,
    maxNights: 30,
    maxAdvanceDays: 365,
    maxAdults: 6,
    maxChildren: 4,
  } satisfies BookingEngineConfig,

  /** Member / closed-user-group code advertised to LINE followers (no public price undercutting). */
  memberCode: "LOMTALAY10",

  analytics: {
    /** GA4 measurement id, e.g. "G-XXXXXXX". Empty = no analytics script, events go to dataLayer only. */
    ga4Id: "",
  },

  social: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
  },

  /** Mark the build as a demo (footer notice, noindex). Set false for a real hotel. */
  demo: true,
} as const;

export type Site = typeof site;
