import { expect, test } from "./fixtures";

test("room dialog: opens with its own URL, Esc closes it and returns focus", async ({ page }) => {
  await page.goto("/th/");
  const row = page.locator('#rooms ul a[href="/th/rooms/sea-view-suite/"]');
  await row.click();

  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/th\/rooms\/sea-view-suite\/$/);
  // shared view-transition name with the room page's hero
  await expect(dialog.locator('[style*="room-photo"]')).toHaveCount(1);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/th\/$/);
  await expect(row).toBeFocused();
});

test("room dialog: the full-page link opens the room page", async ({ page }) => {
  await page.goto("/th/");
  await page.locator('#rooms ul a[href="/th/rooms/cliff-view-room/"]').click();
  await page.getByRole("dialog").getByRole("link", { name: "ดูหน้าห้องแบบเต็ม" }).click();
  await expect(page.locator("h1")).toHaveText("คลิฟ วิว รูม");
  await expect(page.locator('main [style*="room-photo"]')).toHaveCount(1);
});
