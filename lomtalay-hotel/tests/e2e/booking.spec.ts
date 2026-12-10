import { expect, test } from "./fixtures";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const inDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};

test("booking bar: one date only → a clear error in the live region", async ({ page }) => {
  // fill only after hydration, or the inputs change before React is listening
  await page.goto("/en/", { waitUntil: "networkidle" });
  const form = page.locator("#booking form");
  await form.getByLabel("Check-in").fill(inDays(10));
  await form.getByLabel("Check-out").fill("");
  await form.locator('button[type="submit"]').click();
  await expect(form.locator('p[aria-live="polite"]')).toHaveText(/check-?out|dates?/i);
});

test("booking bar: valid stay → hands the search to the booking engine (demo shows the URL)", async ({ page }) => {
  // fill only after hydration, or the inputs change before React is listening
  await page.goto("/en/", { waitUntil: "networkidle" });
  const form = page.locator("#booking form");
  const checkin = inDays(14);
  const checkout = inDays(17);
  await form.getByLabel("Check-in").fill(checkin);
  await form.getByLabel("Check-out").fill(checkout);
  await form.locator('button[type="submit"]').click();

  const url = new URL(await form.locator("code").innerText());
  expect(url.hostname).toBe("booking.example.com");
  expect(url.searchParams.get("arrive")).toBe(checkin);
  expect(url.searchParams.get("depart")).toBe(checkout);
  expect(url.searchParams.get("adults")).toBe("2");
});
