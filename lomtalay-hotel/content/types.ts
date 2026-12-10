import type { BookingError } from "@/lib/booking";

/** Map-pin ids used by the location section (see components/sections/location-map.tsx). */
export type PlaceId = "airport" | "beach" | "pier" | "town";

/** Shape of every language file in /content. Adding a language = copy en.ts and translate. */
export interface Dictionary {
  meta: { title: string; description: string };
  nav: { rooms: string; offers: string; reviews: string; experiences: string; location: string; faq: string; book: string; menu: string; close: string; language: string; skipToContent: string };
  hero: {
    place: string;
    /** The headline, one entry per visual line (Thai has no spaces, so line breaks are chosen by hand). */
    titleLines: string[];
    subtitle: string;
    ratingLabel: string;
  };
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
    /** Short reassurances shown under the hero form. */
    assurances: string[];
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
  perks: { title: string; items: { title: string; body: string }[]; memberTitle: string; memberBody: string; memberCta: string };
  rooms: {
    title: string;
    lede: string;
    from: string;
    perNight: string;
    seasonNote: string;
    size: string;
    guests: string;
    bed: string;
    view: string;
    details: string;
    /** Label that follows the mouse over room photos. */
    viewRoom: string;
    bookRoom: string;
    /** Link from the room dialog to the room's own page. */
    fullPage: string;
    close: string;
    amenities: string;
    allRooms: string;
    /** Room page photo gallery + full-screen viewer. `i` is 1-based. */
    gallery: {
      title: string;
      openAll: (n: number) => string;
      open: (i: number, n: number) => string;
      position: (i: number, n: number) => string;
      prev: string;
      next: string;
      close: string;
    };
  };
  offers: { title: string; lede: string; includes: string; cta: string; badge: string };
  reviews: { title: string; basedOn: string; demoNote: string; prev: string; next: string; position: (i: number, n: number) => string };
  day: { title: string; lede: string; hint: string; skip: string; moments: { time: string; title: string; body: string }[] };
  experiences: { title: string; items: { title: string; body: string }[] };
  location: {
    title: string;
    body: string;
    openMap: string;
    mapLabel: string;
    mapNote: string;
    resort: string;
    items: { id: PlaceId; place: string; time: string }[];
  };
  faq: { title: string; items: { q: string; a: string }[] };
  contact: { title: string; body: string; line: string; whatsapp: string; phone: string; email: string; verified: string; copy: string; copied: string };
  footer: { license: string; demo: string; privacy: string; rights: string };
  consent: { text: string; accept: string; decline: string };
  chat: { label: string };
  /** Notifications (components/ui/toast.tsx). */
  toast: { region: string; close: string; popupBlocked: string; popupBlockedBody: string; openHere: string };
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
