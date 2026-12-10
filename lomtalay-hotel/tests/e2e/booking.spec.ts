import { expect, test } from "./fixtures";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const inDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};

test("booking bar: one date only → the empty field is marked invalid and tied to the message", async ({ page }) => {
  // fill only after hydration, or the inputs change before React is listening
  await page.goto("/en/", { waitUntil: "networkidle" });
  const form = page.locator("#booking form");
  const checkout = form.getByLabel("Check-out");
  await form.getByLabel("Check-in").fill(inDays(10));
  await checkout.fill("");
  await form.locator('button[type="submit"]').click();

  // the form's message line (the one live region with an id: the fields point at it)
  const message = form.locator('[aria-live="polite"][id]');
  await expect(message).toHaveText(/check-?out|dates?/i);
  await expect(checkout).toHaveAttribute("aria-invalid", "true");
  await expect(checkout).toHaveAttribute("aria-describedby", (await message.getAttribute("id"))!);
  await expect(form.getByLabel("Check-in")).not.toHaveAttribute("aria-invalid");

  // fixing the field clears the error state
  await checkout.fill(inDays(12));
  await expect(checkout).not.toHaveAttribute("aria-invalid");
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
