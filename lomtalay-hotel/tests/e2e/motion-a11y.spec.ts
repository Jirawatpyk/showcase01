import { expect, test } from "./fixtures";

test("reduced motion: hero depth layers stay still while scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/th/");
  await page.evaluate(() => window.scrollTo(0, 400));
  await page.waitForTimeout(400);
  const transforms = await page.locator("#top > div[aria-hidden] > div > div").evaluateAll((els) => els.map((e) => getComputedStyle(e).transform));
  expect(transforms.length).toBeGreaterThan(0);
  for (const t of transforms) expect(t).toBe("none");
});

test("mobile menu: modal (page behind is inert) and Esc closes it", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "mobile", "the menu button only exists on small screens");
  await page.goto("/th/");
  const toggle = page.locator("header button[aria-expanded]");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(await page.locator("#main").evaluate((el) => (el as HTMLElement).inert)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});
