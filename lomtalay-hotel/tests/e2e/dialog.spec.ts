import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/** The shared Dialog portals to <body> and makes the rest of the page inert while it is open. */
const mainInert = (page: Page) => page.locator("#main").evaluate((el) => (el as HTMLElement).inert);
const portalledToBody = (page: Page) => page.getByRole("dialog").evaluate((el) => el.parentElement?.parentElement === document.body);

test("room dialog: portals to <body>, page behind is inert, backdrop click closes it", async ({ page }) => {
  await page.goto("/th/");
  await page.locator('#rooms ul a[href="/th/rooms/garden-deluxe/"]').click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  expect(await portalledToBody(page)).toBe(true);
  expect(await mainInert(page)).toBe(true);

  // a point on the dimmed page, outside the panel (top-left corner on desktop, top edge of the sheet on phones)
  await page.mouse.click(4, 4);
  await expect(dialog).toBeHidden();
  expect(await mainInert(page)).toBe(false);
  await expect(page).toHaveURL(/\/th\/$/);
});

test("room dialog → booking sheet: stacking keeps the page inert until the last one closes", async ({ page }) => {
  await page.goto("/th/");
  await page.locator('#rooms ul a[href="/th/rooms/sea-view-suite/"]').click();
  await page.getByRole("dialog").getByRole("button", { name: "จองห้องนี้" }).click();

  const sheet = page.getByRole("dialog", { name: "ค้นหาห้องว่าง" });
  await expect(sheet).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(1); // the room dialog has gone
  expect(await mainInert(page)).toBe(true);

  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  expect(await mainInert(page)).toBe(false);
  // focus comes back into the page (the room row), never left on <body>
  expect(await page.evaluate(() => document.activeElement?.closest("#rooms") !== null)).toBe(true);
});

test("photo viewer: fullscreen dialog, header and page behind are inert", async ({ page }) => {
  await page.goto("/en/rooms/sea-view-suite/");
  await page.getByRole("button", { name: "Open photo 2 of 4" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await portalledToBody(page)).toBe(true);
  expect(await mainInert(page)).toBe(true);
  expect(await page.locator("header").first().evaluate((el) => (el as HTMLElement).inert)).toBe(true);

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  expect(await mainInert(page)).toBe(false);
});

type Frame = { opacity: number; top: number };

/** Opens the booking sheet (through a room) and waits for its entrance to settle. */
async function openBookingSheet(page: Page) {
  await page.goto("/th/");
  await page.locator('#rooms ul a[href="/th/rooms/sea-view-suite/"]').click();
  await page.getByRole("dialog").getByRole("button", { name: "จองห้องนี้" }).click();
  const sheet = page.getByRole("dialog", { name: "ค้นหาห้องว่าง" });
  await expect(sheet).toBeVisible();
  await page.waitForTimeout(700);
  return sheet;
}

/**
 * Closes the dialog with a backdrop click and returns every frame of its exit. The recorder is
 * installed and has taken its first frame before the click is sent, so frame 0 is the resting state.
 */
async function closeAndRecord(page: Page): Promise<Frame[]> {
  await page.evaluate(
    () =>
      new Promise<void>((started) => {
        const out: Frame[] = [];
        const w = window as unknown as { __exit: Promise<Frame[]> };
        w.__exit = new Promise((done) => {
          const tick = () => {
            const el = document.querySelector<HTMLElement>('[role="dialog"]');
            if (!el) return done(out);
            out.push({ opacity: +getComputedStyle(el).opacity, top: el.getBoundingClientRect().top });
            if (out.length === 1) started();
            requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        });
      }),
  );
  await page.mouse.click(5, 5);
  return page.evaluate(() => (window as unknown as { __exit: Promise<Frame[]> }).__exit);
}

/** Below md the sheet sits at the bottom and slides off; from md (768px) it is a card that fades. */
const SHEET_CASES = [
  { width: 1440, closes: "card" },
  { width: 800, closes: "card" },
  { width: 700, closes: "sheet" },
  { width: 390, closes: "sheet" },
] as const;

for (const { width, closes } of SHEET_CASES) {
  test(`booking sheet at ${width}px closes as a ${closes === "card" ? "fading card" : "sheet sliding off the bottom"}`, async ({ page }, testInfo) => {
    // 390 runs on the phone project as it is; the wider ones on the desktop project, resized.
    test.skip((testInfo.project.name === "mobile") !== (width === 390), "covered by the other project");
    await page.setViewportSize({ width, height: 900 });
    const sheet = await openBookingSheet(page);
    const exit = await closeAndRecord(page);
    await expect(sheet).toBeHidden();

    expect(exit.length).toBeGreaterThan(1);
    const startTop = exit[0].top;
    if (closes === "card") {
      expect(Math.min(...exit.map((f) => f.opacity))).toBeLessThan(0.2); // fades out
      expect(Math.max(...exit.map((f) => f.top - startTop))).toBeLessThan(40); // no slide by its own height
    } else {
      expect(exit.at(-1)!.top).toBeGreaterThan(900 * 0.8); // slid (almost) off the bottom
    }
  });
}

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("the booking sheet opens and closes without animating", async ({ page }) => {
    const sheet = await openBookingSheet(page);
    expect(await sheet.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
    const exit = await closeAndRecord(page);
    await expect(sheet).toBeHidden();
    // Never part-way through a fade or a slide: fully shown (or already at 0 on its last frame),
    // never moved. Frame counts aren't asserted: on a busy machine removal can take a few frames.
    expect(exit.every((f) => (f.opacity === 1 || f.opacity === 0) && f.top === exit[0].top)).toBe(true);
  });
});

test("opening a dialog doesn't shift the page by the scrollbar's width", async ({ page }) => {
  // Playwright hides scrollbars, so check the mechanism: the root keeps its scrollbar gutter while
  // the dialog locks scrolling with overflow: hidden.
  await page.goto("/en/");
  const root = () => page.evaluate(() => ({ gutter: getComputedStyle(document.documentElement).scrollbarGutter, overflow: document.documentElement.style.overflow }));
  expect(await root()).toEqual({ gutter: "stable", overflow: "" });
  await page.locator("#rooms ul a").first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(await root()).toEqual({ gutter: "stable", overflow: "hidden" });
});
