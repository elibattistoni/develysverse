import { defineConfig, devices } from "@playwright/test"
import { SITE_WITH_NOTES } from "./tests/e2e/notes-sites"

// One port per worktree: set E2E_PORT to run two worktrees' e2e at the same time.
const port = process.env.E2E_PORT || "4174"
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: "./tests/e2e",
  outputDir: "test-results/revision-2026-11-20",
  // In CI a leftover test.only fails the run instead of skipping every other test.
  forbidOnly: !!process.env.CI,
  fullyParallel: true,
  workers: 3,
  reporter: [
    ["list"],
    ["html", { open: "never", outputFolder: "playwright-report/revision-2026-11-20" }],
    ["json", { outputFile: "test-results/revision-2026-11-20-summary.json" }],
  ],
  use: { baseURL, trace: "retain-on-failure" },
  projects: [
    {
      name: "chromium",
      testIgnore: "**/touch.spec.ts",
      use: {
        ...devices["Desktop Chrome"],
        deviceScaleFactor: 1,
        launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] },
      },
    },
    { name: "firefox", testIgnore: "**/touch.spec.ts", use: { ...devices["Desktop Firefox"], deviceScaleFactor: 1 } },
    { name: "webkit", testIgnore: "**/touch.spec.ts", use: { ...devices["Desktop Safari"], deviceScaleFactor: 1 } },
    {
      name: "touch-chromium",
      testMatch: "**/touch.spec.ts",
      use: { ...devices["Pixel 7"], browserName: "chromium", reducedMotion: "reduce" },
    },
  ],
  webServer: [
    {
      command: "node scripts/serve-static.mjs",
      env: { PORT: port },
      url: baseURL,
      reuseExistingServer: false,
    },
    // Two temporary copies of the site, built with 1 and 3 sample notes, for notes.spec.ts.
    ...Object.entries(SITE_WITH_NOTES).map(([notes, url]) => ({
      command: `node scripts/serve-with-notes.mjs ${notes}`,
      env: { PORT: new URL(url).port },
      url,
      reuseExistingServer: false,
      timeout: 180_000,
    })),
  ],
})
