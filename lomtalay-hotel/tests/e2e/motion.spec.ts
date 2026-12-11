import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/**
 * Scroll-driven motion (CSS scroll timelines) fails silently: an overflow-hidden ancestor, the wrong
 * subject or a scroll-padding inset all freeze or shift the drift with every other test green.
 * These read the live values instead.
 */
const translateY = (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m42);
const scrollTo = async (page: Page, y: number) => {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(400);
};

test.describe("parallax + tide (motion on)", () => {
  test("room hero: still at the top, drifts once its top has passed the viewport top", async ({ page }) => {
    await page.goto("/en/rooms/sea-view-suite/", { waitUntil: "networkidle" });
    const layer = ".parallax-frame > *";
    const frameTop = await page.locator(".parallax-frame").first().evaluate((el) => el.getBoundingClientRect().top + scrollY);
    await scrollTo(page, 0);
    expect(Math.abs(await translateY(page, layer))).toBeLessThan(0.5);
    // still not crossed (scroll-padding must not start it early)
    await scrollTo(page, Math.max(0, frameTop - 40));
    expect(Math.abs(await translateY(page, layer))).toBeLessThan(0.5);
    await scrollTo(page, frameTop + 200);
    expect(await translateY(page, layer)).toBeGreaterThan(3);
  });

  test("experience tiles drift with the page (not frozen by a clipping ancestor)", async ({ page }) => {
    await page.goto("/en/", { waitUntil: "networkidle" });
    const top = await page.locator("#experiences").evaluate((el) => el.getBoundingClientRect().top + scrollY);
    const h = page.viewportSize()!.height;
    const layer = "#experiences .parallax-frame > *";
    await scrollTo(page, top - h * 0.8);
    const a = await translateY(page, layer);
    await scrollTo(page, top);
    const b = await translateY(page, layer);
    expect(b - a).toBeGreaterThan(3);
  });

  test("footer tide: empty above the fold, full at the end of the page", async ({ page }) => {
    await page.goto("/en/", { waitUntil: "networkidle" });
    const tide = page.locator("footer .tide-text");
    const y = () => tide.evaluate((el) => parseFloat(getComputedStyle(el).backgroundPositionY));
    await scrollTo(page, 0);
    expect(await y()).toBeLessThan(1);
    await scrollTo(page, await page.evaluate(() => document.documentElement.scrollHeight));
    expect(await y()).toBeGreaterThan(99);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("no drift, the tide is a still frame", async ({ page }) => {
    await page.goto("/en/rooms/sea-view-suite/", { waitUntil: "networkidle" });
    await scrollTo(page, 600);
    expect(Math.abs(await translateY(page, ".parallax-frame > *"))).toBeLessThan(0.5);
    const pos = await page.locator("footer .tide-text").evaluate((el) => getComputedStyle(el).backgroundPosition);
    expect(pos).toBe("0px 55%");
  });
});

/**
 * Tailwind 4's translate-*, scale-* and rotate-* set the individual translate/scale/rotate
 * properties. An element that uses one of them and transitions `transform` but none of those
 * meant to ease its movement, but it snaps. This reads the computed styles, so it also catches a
 * transition written in CSS (e.g. `.btn-*`), which the source check in tests/unit can't see.
 */
for (const path of ["/en/", "/th/", "/en/rooms/sea-view-suite/", "/en/styleguide/"]) {
  test(`${path}: movement utilities are covered by the element's transition`, async ({ page }) => {
    await page.goto(path);
    const offenders = await page.evaluate(() => {
      const MOVE = /(^|[\s:])-?(translate|scale|rotate)-/;
      const INDIVIDUAL = ["translate", "scale", "rotate", "all"];
      return [...document.querySelectorAll("[class]")].flatMap((el) => {
        const cls = el.getAttribute("class") ?? "";
        if (!MOVE.test(cls)) return [];
        const props = getComputedStyle(el).transitionProperty.split(",").map((p) => p.trim());
        return props.includes("transform") && !props.some((p) => INDIVIDUAL.includes(p)) ? [`<${el.tagName.toLowerCase()} class="${cls}">`] : [];
      });
    });
    expect(offenders).toEqual([]);
  });
}
