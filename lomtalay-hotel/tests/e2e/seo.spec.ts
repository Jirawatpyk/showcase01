import { expect, test } from "./fixtures";

async function jsonLd(page: import("@playwright/test").Page) {
  const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
  return blocks.map((b) => JSON.parse(b) as Record<string, unknown>);
}

test("home and room pages carry valid Hotel / HotelRoom structured data", async ({ page }) => {
  await page.goto("/th/");
  const home = await jsonLd(page);
  const hotel = home.find((d) => d["@type"] === "Hotel");
  expect(hotel).toBeTruthy();
  expect(hotel).not.toHaveProperty("aggregateRating");

  await page.goto("/en/rooms/garden-deluxe/");
  const room = (await jsonLd(page)).find((d) => d["@type"] === "HotelRoom");
  expect(room).toHaveProperty("containedInPlace.@id", hotel!["@id"]);
});

test("sitemap lists every page in both languages with hreflang; demo robots.txt blocks crawling", async ({ request }) => {
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap.match(/<url>/g)).toHaveLength(10); // (home + 4 rooms) × th/en
  expect(sitemap).toContain('hreflang="x-default"');

  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toMatch(/Disallow: \/\s*$/m);
});
