/**
 * schema.org JSON-LD builders — pure functions over the static config and catalog, so every hotel
 * built from this template gets correct structured data without touching this file.
 *
 * Deliberately no `aggregateRating`: reviews a hotel shows on its own site are "self-serving" in
 * Google's review-snippet policy, so they never earn stars and can be treated as spammy markup.
 * Ratings belong in the hotel's Google Business Profile instead.
 */
import { locales, site, type Locale } from "@/config/site";
import { rooms } from "@/content/catalog";
import type { Room } from "@/content/types";
import { getDictionary } from "@/lib/i18n";

type JsonLd = Record<string, unknown>;

const abs = (path: string) => new URL(path, site.url).toString();
/** Stable id of the hotel entity, shared by every page and language so rooms can point at it. */
export const hotelId = abs("/#hotel");

const LANGUAGE_NAMES: Record<Locale, string> = { th: "Thai", en: "English" };

function roomUrl(room: Room, locale: Locale) {
  return abs(`/${locale}/rooms/${room.slug}/`);
}

function feature(name: string) {
  return { "@type": "LocationFeatureSpecification", name, value: true };
}

function offerFor(room: Room, locale: Locale): JsonLd {
  return {
    "@type": "Offer",
    name: room.name[locale],
    url: roomUrl(room, locale),
    price: room.priceFrom,
    priceCurrency: "THB",
    // lead-in nightly price — the real price for a date comes from the booking engine
    priceSpecification: { "@type": "UnitPriceSpecification", price: room.priceFrom, priceCurrency: "THB", unitCode: "DAY", referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: "DAY" } },
    itemOffered: { "@id": `${roomUrl(room, locale)}#room` },
  };
}

export function hotelJsonLd(locale: Locale): JsonLd {
  const dict = getDictionary(locale);
  const prices = rooms.map((r) => r.priceFrom);
  const sameAs = Object.values(site.social).filter((u) => u && !/^https:\/\/(www\.)?(instagram|facebook)\.com\/?$/.test(u));
  return {
    "@context": "https://schema.org",
    "@type": "Hotel",
    "@id": hotelId,
    name: site.name[locale],
    alternateName: site.name[locale === "th" ? "en" : "th"],
    description: dict.meta.description,
    url: abs(`/${locale}/`),
    image: [abs("/images/hero.webp"), ...rooms.map((r) => abs(r.images[0]))],
    telephone: site.contact.phone,
    email: site.contact.email,
    priceRange: `THB ${Math.min(...prices)}–${Math.max(...prices)}`,
    currenciesAccepted: "THB",
    numberOfRooms: site.rooms,
    checkinTime: site.checkIn,
    checkoutTime: site.checkOut,
    availableLanguage: locales.map((l) => LANGUAGE_NAMES[l]),
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
    hasMap: site.mapsUrl,
    amenityFeature: dict.experiences.items.map((i) => feature(i.title)),
    makesOffer: rooms.map((r) => offerFor(r, locale)),
    // placeholder profile URLs (the bare network homepage) are not the hotel — leave them out
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function roomJsonLd(room: Room, locale: Locale): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "HotelRoom",
    "@id": `${roomUrl(room, locale)}#room`,
    name: room.name[locale],
    description: room.description[locale],
    url: roomUrl(room, locale),
    image: room.images.map(abs),
    bed: room.bed[locale],
    occupancy: { "@type": "QuantitativeValue", maxValue: room.maxGuests },
    floorSize: { "@type": "QuantitativeValue", value: room.sizeSqm, unitCode: "MTK" },
    amenityFeature: room.amenities[locale].map(feature),
    containedInPlace: { "@id": hotelId },
    offers: offerFor(room, locale),
  };
}
