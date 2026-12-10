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
