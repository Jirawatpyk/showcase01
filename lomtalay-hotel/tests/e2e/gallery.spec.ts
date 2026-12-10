import { expect, test } from "./fixtures";

test("room gallery: viewer pages with keys, closes with Esc and Back, focus returns", async ({ page }) => {
  await page.goto("/en/rooms/canopy-pool-villa/");
  const tile = page.getByRole("button", { name: "Open photo 2 of 5" });
  await tile.click();

  const viewer = page.getByRole("dialog");
  const counter = viewer.locator('[aria-live="polite"]');
  await expect(counter).toHaveText("Photo 2 of 5");
  await expect(page).toHaveURL(/#photos$/);

  await page.keyboard.press("ArrowRight");
  await expect(counter).toHaveText("Photo 3 of 5");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(counter).toHaveText("Photo 1 of 5");
  await page.keyboard.press("ArrowLeft"); // wraps around
  await expect(counter).toHaveText("Photo 5 of 5");

  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(page).not.toHaveURL(/#photos$/);
  await expect(tile).toBeFocused();

  // the phone's Back button closes the viewer instead of leaving the page
  await page.getByRole("button", { name: "View all 5 photos" }).click();
  await expect(viewer).toBeVisible();
  await page.goBack();
  await expect(viewer).toBeHidden();
  await expect(page).toHaveURL(/\/en\/rooms\/canopy-pool-villa\/$/);
});

test("room gallery: swipe turns the photo on touch screens", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "touch-only check");
  await page.goto("/th/rooms/sea-view-suite/");
  await page.getByRole("button", { name: "เปิดภาพที่ 2 จาก 4" }).click();
  const viewer = page.getByRole("dialog");
  const area = viewer.locator(".touch-pan-y");
  const box = (await area.boundingBox())!;
  const y = box.y + box.height / 2;
  await area.dispatchEvent("pointerdown", { clientX: box.x + box.width * 0.8, clientY: y, pointerType: "touch" });
  await area.dispatchEvent("pointerup", { clientX: box.x + box.width * 0.2, clientY: y, pointerType: "touch" });
  await expect(viewer.locator('[aria-live="polite"]')).toHaveText("ภาพที่ 3 จาก 4");
});
