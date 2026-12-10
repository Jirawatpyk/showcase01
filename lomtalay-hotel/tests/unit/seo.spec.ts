import { expect, test } from "@playwright/test";
import { rooms } from "@/content/catalog";
import { hotelId, hotelJsonLd, roomJsonLd } from "@/lib/seo";

test("Hotel JSON-LD has the fields Google reads, and no self-serving rating", () => {
  for (const locale of ["th", "en"] as const) {
    const data = hotelJsonLd(locale);
    expect(data["@type"]).toBe("Hotel");
    expect(data["@id"]).toBe(hotelId);
    expect(data).toHaveProperty("address.@type", "PostalAddress");
    expect(data).toHaveProperty("geo.@type", "GeoCoordinates");
    expect(data.priceRange).toMatch(/^THB \d+–\d+$/);
    expect(data).not.toHaveProperty("aggregateRating");
    expect(data.makesOffer).toHaveLength(rooms.length);
  }
});

test("HotelRoom JSON-LD points back to the hotel and carries an offer", () => {
  const room = rooms[0];
  const data = roomJsonLd(room, "en");
  expect(data["@type"]).toBe("HotelRoom");
  expect(data.containedInPlace).toEqual({ "@id": hotelId });
  expect(data).toHaveProperty("offers.price", room.priceFrom);
  expect(data).toHaveProperty("offers.priceCurrency", "THB");
  expect(data).toHaveProperty("occupancy.maxValue", room.maxGuests);
  expect((data.image as string[]).every((u) => u.startsWith("https://"))).toBe(true);
});
