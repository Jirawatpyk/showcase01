import { expect, test } from "./fixtures";

// Playwright waits for aria-disabled to clear before clicking; force models a user pressing it anyway.
const anyway = { force: true } as const;

test.describe("buttons (styleguide)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/en/styleguide/", { waitUntil: "networkidle" });
  });

  test("disabled stays focusable and its handler never runs (click or keyboard)", async ({ page }) => {
    const btn = page.getByRole("button", { name: "Not bookable yet" });
    await expect(btn).toHaveAttribute("aria-disabled", "true");
    await btn.click(anyway);
    await btn.focus();
    await expect(btn).toBeFocused();
    await btn.press("Enter");
    await btn.press(" ");
    await page.waitForTimeout(300);
    await expect(page.locator('section[aria-label="Notifications"] [data-tone]')).toHaveCount(0);
  });

  test("a disabled link does not navigate", async ({ page }) => {
    const link = page.getByRole("link", { name: "Not bookable yet" });
    await expect(link).toHaveAttribute("aria-disabled", "true");
    await link.click(anyway);
    await link.press("Enter");
    expect(new URL(page.url()).hash).toBe("");
  });

  test("loading: busy, width unchanged, clicks ignored, then back to normal", async ({ page }) => {
    const btn = page.getByRole("button", { name: "Press to see loading" });
    const before = (await btn.boundingBox())!.width;
    await btn.click();
    await expect(btn).toHaveAttribute("aria-busy", "true");
    await expect(btn).toHaveAttribute("aria-disabled", "true");
    expect(Math.abs((await btn.boundingBox())!.width - before)).toBeLessThan(1);
    await expect(btn).not.toHaveAttribute("aria-busy", { timeout: 4000 });
  });

  test("circle buttons carry their label as the accessible name", async ({ page }) => {
    await expect(page.getByRole("button", { name: "Previous" })).toHaveCount(4);
  });

  test("sample form: submit shows loading, then announces the result", async ({ page }) => {
    // The demo "request" takes 600 ms. Hold the clock so the busy window can't close before the
    // repeat attempts on a slow machine (that would make a second submit legitimate, and flaky).
    await page.clock.install();
    await page.clock.pauseAt(new Date("2027-01-10T10:00:00"));
    await page.goto("/en/styleguide/", { waitUntil: "networkidle" });
    const form = page.locator("form").first();
    await form.getByLabel("Full name").fill("Somchai");
    await form.getByLabel("Email").fill("somchai@example.com");
    await form.getByRole("checkbox").check();
    const submit = form.locator('button[type="submit"]');
    await form.evaluate((f) => {
      (window as unknown as { submits: number }).submits = 0;
      f.addEventListener("submit", () => (window as unknown as { submits: number }).submits++);
    });
    await submit.click();
    await expect(submit).toHaveAttribute("aria-busy", "true");
    // while busy: a second click and Enter in a field (implicit submit) must not submit again
    await submit.click(anyway);
    await form.getByLabel("Full name").press("Enter");
    expect(await page.evaluate(() => (window as unknown as { submits: number }).submits)).toBe(1);
    await expect(submit).toHaveAttribute("aria-busy", "true"); // the attempts above really were while busy
    await page.clock.runFor(700);
    await expect(form.locator('div[role="status"]')).toHaveText(/Enquiry sent/);
    await expect(submit).not.toHaveAttribute("aria-busy");
  });
});
