import { expect, test } from "./fixtures";

test("stepper: at its limit the button keeps focus and stops (aria-disabled, not disabled)", async ({ page }) => {
  await page.goto("/en/", { waitUntil: "networkidle" });
  const form = page.locator("#booking form");
  const more = form.getByRole("button", { name: "Increase Adults" }); // dict: increase + label
  // the sr-only copy is the value; the rolling digits beside it are aria-hidden
  const value = form.getByRole("group", { name: "Adults" }).locator("output .sr-only");

  await more.focus();
  for (let i = 0; i < 8; i++) await page.keyboard.press("Enter"); // max is 6
  await expect(value).toHaveText("6");
  await expect(more).toHaveAttribute("aria-disabled", "true");
  await expect(more).toBeFocused(); // focus did not drop to <body>
  await expect(more).not.toHaveAttribute("disabled");
});

test.describe("form components (styleguide)", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/en/styleguide/", { waitUntil: "networkidle" });
  });

  test("hint is wired to the control; disabled field is really disabled", async ({ page }) => {
    const email = page.getByLabel("Email");
    const hintId = await page.getByText("We'll send the quote to this address").getAttribute("id");
    await expect(email).toHaveAttribute("aria-describedby", hintId!);
    await expect(page.getByLabel("Phuket branch")).toBeDisabled();
  });

  test("submit with gaps: errors appear, fields are invalid, focus goes to the first one", async ({ page }) => {
    await page.getByRole("button", { name: "Send enquiry" }).click();
    const name = page.getByLabel("Full name");
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Please enter your name")).toBeVisible();
    await expect(name).toBeFocused();
    await expect(page.getByText("Please agree before sending")).toBeVisible();
    await expect(page.getByRole("checkbox")).toHaveAttribute("aria-invalid", "true");
  });

  test("email is checked when leaving the field, not while typing", async ({ page }) => {
    const email = page.getByLabel("Email");
    await email.fill("guest@");
    await expect(page.getByText("Please enter a valid email")).toBeHidden();
    await email.blur();
    await expect(page.getByText("Please enter a valid email")).toBeVisible();
    await email.fill("guest@example.com");
    await expect(page.getByText("Please enter a valid email")).toBeHidden();
  });

  test("textarea counter, select and a valid submit", async ({ page }) => {
    await page.getByLabel(/Message to the hotel/).fill("Late arrival, around 22:00.");
    await expect(page.getByText("27/500")).toBeVisible();
    await page.getByLabel(/Room type/).selectOption("sea-view-suite");
    await page.getByLabel("Full name").fill("Ploy S.");
    await page.getByLabel("Email").fill("ploy@example.com");
    await page.getByRole("checkbox").check();
    await page.getByRole("button", { name: "Send enquiry" }).click();
    // <output> (the guest stepper) is also a status region, so target the form's message line
    await expect(page.locator('form div[role="status"]')).toHaveText(/Enquiry sent/);
  });
});
