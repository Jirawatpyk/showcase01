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

test("booking sheet closes the way it sits: a fading card from md, a sheet sliding off on phones", async ({ page }, testInfo) => {
  await page.goto("/th/");
  await page.locator('#rooms ul a[href="/th/rooms/sea-view-suite/"]').click();
  await page.getByRole("dialog").getByRole("button", { name: "จองห้องนี้" }).click();
  const sheet = page.getByRole("dialog", { name: "ค้นหาห้องว่าง" });
  await expect(sheet).toBeVisible();
  await page.waitForTimeout(700); // let the entrance settle

  // Record every frame of the exit, then click the dimmed page to close.
  const frames = page.evaluate(
    () =>
      new Promise<{ opacity: number; top: number }[]>((resolve) => {
        const out: { opacity: number; top: number }[] = [];
        const tick = () => {
          const el = document.querySelector<HTMLElement>('[role="dialog"]');
          if (!el) return resolve(out);
          out.push({ opacity: +getComputedStyle(el).opacity, top: el.getBoundingClientRect().top });
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
  await page.mouse.click(5, 5);
  const exit = await frames;
  await expect(sheet).toBeHidden();

  const startTop = exit[0].top;
  const last = exit.at(-1)!;
  if (testInfo.project.name === "desktop") {
    expect(Math.min(...exit.map((f) => f.opacity))).toBeLessThan(0.2); // fades out
    expect(Math.max(...exit.map((f) => f.top - startTop))).toBeLessThan(40); // no slide by its own height
  } else {
    expect(last.top).toBeGreaterThan(page.viewportSize()!.height * 0.8); // slid (almost) off the bottom
  }
});
