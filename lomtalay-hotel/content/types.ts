import type { BookingError } from "@/lib/booking";

/** Shape of every language file in /content. Adding a language = copy en.ts and translate. */
export interface Dictionary {
  meta: { title: string; description: string };
  nav: { rooms: string; offers: string; reviews: string; experiences: string; location: string; faq: string; book: string; menu: string; close: string; language: string };
  hero: { eyebrow: string; title: string; subtitle: string; ratingLabel: string };
  booking: {
    checkin: string;
    checkout: string;
    adults: string;
    children: string;
    promo: string;
    promoPlaceholder: string;
    submit: string;
    nights: (n: number) => string;
    /** `{n}` is replaced with the configured limit (site.booking.maxNights / maxAdvanceDays). */
    errors: Record<BookingError, string>;
    note: string;
    secureNote: string;
    adjusted: string;
    decrease: string;
    increase: string;
    title: string;
    demoTitle: string;
    demoBody: string;
    mobileFrom: string;
    mobileCta: string;
  };
  perks: { eyebrow: string; title: string; items: { title: string; body: string }[]; memberTitle: string; memberBody: string; memberCta: string };
  rooms: { eyebrow: string; title: string; from: string; perNight: string; seasonNote: string; size: string; guests: string; bed: string; view: string; details: string; bookRoom: string; close: string; amenities: string; allRooms: string };
  offers: { eyebrow: string; title: string; cta: string; badge: string };
  reviews: { eyebrow: string; title: string; basedOn: string; demoNote: string; pause: string; play: string };
  day: { eyebrow: string; title: string; hint: string; skip: string; moments: { time: string; title: string; body: string }[] };
  experiences: { eyebrow: string; title: string; items: { title: string; body: string }[] };
  location: { eyebrow: string; title: string; body: string; openMap: string; items: { place: string; time: string }[] };
  gallery: { eyebrow: string; title: string; open: string; prev: string; next: string; close: string };
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  contact: { eyebrow: string; title: string; body: string; line: string; whatsapp: string; phone: string; email: string; verified: string };
  footer: { license: string; demo: string; privacy: string; rights: string };
  consent: { text: string; accept: string; decline: string };
  chat: { label: string };
}

export interface Room {
  slug: string;
  name: { th: string; en: string };
  tagline: { th: string; en: string };
  description: { th: string; en: string };
  sizeSqm: number;
  maxGuests: number;
  bed: { th: string; en: string };
  view: { th: string; en: string };
  priceFrom: number;
  amenities: { th: string[]; en: string[] };
  images: string[];
}

export interface Offer {
  id: string;
  featured?: boolean;
  title: { th: string; en: string };
  body: { th: string; en: string };
  includes: { th: string[]; en: string[] };
  price: number;
  unit: { th: string; en: string };
  promo?: string;
}

export interface Review {
  name: string;
  from: string;
  rating: number;
  text: string;
  source: string;
}
