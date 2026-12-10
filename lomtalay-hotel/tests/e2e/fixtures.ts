import { test as base, expect } from "@playwright/test";

/**
 * Every e2e test fails if the page logs a console error or throws — hydration mismatches and
 * runtime errors are bugs even when the page "looks fine".
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      page.on("pageerror", (e) => errors.push(e.message));
      await use(errors);
      expect(errors, "console errors").toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const isMobile = (name: string) => name === "mobile";
