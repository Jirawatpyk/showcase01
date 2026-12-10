import { defineConfig, devices } from "@playwright/test";

/**
 * Tests run against the real static export (`npm run build` → out/), served the way a CDN would.
 *  - unit:    pure functions (booking adapters, SEO builders) — no browser
 *  - desktop: 1440×900 Chromium
 *  - mobile:  390×844 touch phone (DPR 2)
 */
const PORT = 4321;

export default defineConfig({
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : [["list"]],
  use: { baseURL: `http://localhost:${PORT}`, trace: "retain-on-failure" },
  projects: [
    { name: "unit", testDir: "tests/unit" },
    { name: "desktop", testDir: "tests/e2e", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      testDir: "tests/e2e",
      use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command: `npx serve out -l ${PORT} --no-clipboard`,
    url: `http://localhost:${PORT}/th/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
