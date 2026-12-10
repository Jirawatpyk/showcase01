import { site, type Locale } from "@/config/site";
import { reviewSummary, rooms } from "@/content/catalog";

/** schema.org Hotel JSON-LD — helps Google show the hotel's details and price range. Built from static config only. */
export function HotelSchema({ locale }: { locale: Locale }) {
  const prices = rooms.map((r) => r.priceFrom);
  const data = {
    "@context": "https://schema.org",
    "@type": "Hotel",
    name: site.name[locale],
    url: `${site.url}/${locale}/`,
    image: `${site.url}/images/hero.webp`,
    telephone: site.contact.phone,
    email: site.contact.email,
    priceRange: `THB ${Math.min(...prices)}–${Math.max(...prices)}`,
    numberOfRooms: site.rooms,
    checkinTime: site.checkIn,
    checkoutTime: site.checkOut,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address.street,
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      postalCode: site.address.postalCode,
      addressCountry: site.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
    // Only publish aggregateRating for a real hotel with real, verifiable reviews.
    ...(site.demo ? {} : { aggregateRating: { "@type": "AggregateRating", ratingValue: reviewSummary.score, bestRating: reviewSummary.outOf, ratingCount: reviewSummary.count } }),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
