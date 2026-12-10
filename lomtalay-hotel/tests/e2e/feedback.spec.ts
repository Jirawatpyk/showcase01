import { expect, test } from "./fixtures";

const region = 'section[aria-label="Notifications"]';
const card = `${region} [data-tone]`;

test.describe("toasts (styleguide)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/en/styleguide/", { waitUntil: "networkidle" });
  });

  test("the live region exists before any toast and announces politely; success leaves on its own", async ({ page }) => {
    await expect(page.locator(region)).toHaveAttribute("data-inert-exempt", "");
    await expect(page.locator(card)).toHaveCount(0);

    await page.getByRole("button", { name: "Success toast" }).click();
    await expect(page.locator(card)).toHaveText(/Room saved to favourites/);
    await expect(page.locator(`${region} [role="status"]`)).toHaveText(/Room saved to favourites/);
    await expect(page.locator(card)).toHaveCount(0, { timeout: 8000 }); // TOAST_TIMEOUT 5s
  });

  test("errors stay until dismissed, are assertive, and Esc closes the focused one", async ({ page }) => {
    await page.getByRole("button", { name: "Error toast" }).click();
    await expect(page.locator(`${region} [role="alert"]`)).toHaveText(/wasn't sent/);
    await page.waitForTimeout(6000);
    await expect(page.locator(card)).toHaveCount(1);

    await page.locator(card).getByRole("button", { name: "Dismiss notification" }).focus();
    await page.keyboard.press("Escape");
    await expect(page.locator(card)).toHaveCount(0);
  });

  test("hovering pauses the timer", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name === "mobile", "hover is a pointer behaviour");
    await page.getByRole("button", { name: "Info toast" }).click();
    await page.locator(card).hover();
    await page.waitForTimeout(6000);
    await expect(page.locator(card)).toHaveCount(1);
    await page.mouse.move(5, 5);
    await expect(page.locator(card)).toHaveCount(0, { timeout: 8000 });
  });

  test("over an open dialog the page is inert but toasts are not, and can be dismissed", async ({ page }) => {
    await page.getByRole("button", { name: "Open a dialog" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    expect(await page.locator("#main").evaluate((el) => (el as HTMLElement).inert)).toBe(true);
    expect(await page.locator(region).evaluate((el) => (el as HTMLElement).inert)).toBe(false);

    await dialog.getByRole("button", { name: "Show a toast from the dialog" }).click();
    await expect(page.locator(card)).toHaveCount(1);
    await page.locator(card).getByRole("button", { name: "Dismiss notification" }).click();
    await expect(page.locator(card)).toHaveCount(0);
    await expect(dialog).toBeVisible(); // dismissing a toast does not close the dialog
  });

  test("keyboard over a dialog: Tab reaches the toast, Esc there closes only the toast and focus goes back", async ({ page }) => {
    await page.getByRole("button", { name: "Open a dialog" }).click();
    const dialog = page.getByRole("dialog");
    const raise = dialog.getByRole("button", { name: "Show a toast from the dialog" });
    await raise.click();
    await expect(page.locator(card)).toHaveCount(1);

    await raise.focus(); // the dialog's last stop → the focus ring continues into the toast
    await page.keyboard.press("Tab");
    await expect(page.locator(card).getByRole("button", { name: "Try again" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(page.locator(card)).toHaveCount(0);
    await expect(dialog).toBeVisible();
    await expect(raise).toBeFocused();
  });
});

test("booking demo result: its status region is there before submit, the URL is announced in it", async ({ page }) => {
  await page.goto("/en/", { waitUntil: "networkidle" });
  const form = page.locator("#booking form");
  const result = form.locator('div[role="status"]:not([id])');
  await expect(result).toHaveCount(1);
  await expect(result).toBeEmpty();
  await form.locator('button[type="submit"]').click(); // no dates is allowed: the engine opens on its own picker
  await expect(result).toContainText("booking.example.com");
});
