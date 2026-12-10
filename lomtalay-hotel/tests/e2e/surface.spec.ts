import { expect, test } from "./fixtures";

const toRgb = (page: import("@playwright/test").Page, css: string) =>
  page.evaluate((c) => {
    const d = document.createElement("div");
    d.style.color = c;
    document.body.append(d);
    const v = getComputedStyle(d).color;
    d.remove();
    return v;
  }, css);

test("a deep surface switches the focus ring to foam (it sets .on-dark)", async ({ page }) => {
  await page.goto("/en/styleguide/", { waitUntil: "networkidle" });
  // the link's own colour is canvas, so the outline can only be foam via --focus-ring from .on-dark
  const link = page.locator('[data-surface-demo="deep"] a');
  await link.focus();
  const { style, color } = await link.evaluate((el) => ({ style: getComputedStyle(el).outlineStyle, color: getComputedStyle(el).outlineColor }));
  expect(style).toBe("solid");
  expect(color).toBe(await toRgb(page, "var(--color-foam)"));
  expect(color).not.toBe(await toRgb(page, "var(--color-tide)"));
});
