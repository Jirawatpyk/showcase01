import { expect, test } from "./fixtures";

for (const locale of ["th", "en"] as const) {
  test(`home page (${locale}) renders, LCP photo is prioritised, nothing overflows`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", locale);

    const hero = page.locator("#top img").first();
    await expect(hero).toHaveAttribute("fetchpriority", "high");
    await expect(hero).toHaveAttribute("loading", "eager");

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("room page renders with its price and a working way back", async ({ page }) => {
  await page.goto("/en/rooms/sea-view-suite/");
  await expect(page.locator("h1")).toHaveText("Sea View Suite");
  await expect(page.getByText("THB 7,400").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "All rooms" })).toHaveAttribute("href", "/en/#rooms");
});

test("phones download small responsive photos, not the originals", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "phone-only check");
  await page.goto("/th/");
  const src = await page.locator("#top img").first().evaluate((img: HTMLImageElement) => img.currentSrc);
  expect(src).toMatch(/\/images\/_r\/hero-sm-\d+\.(avif|webp)$/);
});

for (const [browserLocale, expected] of [["th-TH", "th"], ["en-US", "en"], ["de-DE", "en"]] as const) {
  test.describe(`"/" with a ${browserLocale} browser`, () => {
    test.use({ locale: browserLocale });

    test(`forwards to /${expected}/ before the app's JS loads, and leaves "/" out of history`, async ({ page }) => {
      // Emptying the bundles "/" asks for proves the redirect runs from the inline <head> script,
      // not after hydration. The page it lands on loads its JS as usual.
      await page.route("**/_next/static/**/*.js", (route) => {
        const from = route.request().headers()["referer"];
        return from && new URL(from).pathname === "/"
          ? route.fulfill({ contentType: "text/javascript", body: "" })
          : route.continue();
      });
      await page.goto("/");
      await expect(page).toHaveURL(new RegExp(`/${expected}/$`));
      await page.goBack(); // "/" was replaced, so Back goes to what came before (the blank tab)
      expect(page.url()).toBe("about:blank");
    });
  });
}

test.describe('"/" without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test("shows the language picker with working links", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "ภาษาไทย" })).toHaveAttribute("href", "th/");
    await expect(page.getByRole("link", { name: "English" })).toHaveAttribute("href", "en/");
    await expect(page.locator("main")).toBeVisible();
  });
});
