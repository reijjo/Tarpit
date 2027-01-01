import { loadEnvConfig } from "@next/env";
import { defineConfig, devices } from "@playwright/test";

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });
loadEnvConfig(process.cwd());

/**
 * See https://playwright.dev/docs/test-configuration.
 */
export default defineConfig({
  testDir: "./e2e",
  /* Run tests sequentially since suites share a single test database */
  fullyParallel: false,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  /* Retry on CI only */
  retries: process.env.CI ? 2 : 0,
  /* Run with a single worker to avoid database truncation races across spec files */
  workers: 1,
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: "html",
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL to use in actions like `await page.goto('')`. */
    baseURL: "http://localhost:3100",

    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: "on-first-retry",
  },

  /* Configure projects for major browsers */
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },

    // {
    //   name: "firefox",
    //   use: { ...devices["Desktop Firefox"] },
    // },

    // {
    //   name: "webkit",
    //   use: { ...devices["Desktop Safari"] },
    // },

    /* Test against mobile viewports. */
    // {
    //   name: 'Mobile Chrome',
    //   use: { ...devices['Pixel 5'] },
    // },
    // {
    //   name: 'Mobile Safari',
    //   use: { ...devices['iPhone 12'] },
    // },

    /* Test against branded browsers. */
    // {
    //   name: 'Microsoft Edge',
    //   use: { ...devices['Desktop Edge'], channel: 'msedge' },
    // },
    // {
    //   name: 'Google Chrome',
    //   use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    // },
  ],

  /* Run your local dev server before starting the tests */
  webServer: [
    {
      name: "Frontend",
      command: "bun run dev --port 3100",
      url: "http://localhost:3100",
      env: {
        NEXT_PUBLIC_API_URL: "http://localhost:3101",
        PLAYWRIGHT: "true",
      },
      reuseExistingServer: false,
    },
    {
      name: "Backend",
      command: "cargo run",
      cwd: "../server",
      url: "http://127.0.0.1:3101/ready",
      env: {
        APP_ENV: "test",
        DISABLE_RATE_LIMIT: "true",
        HOST: "127.0.0.1",
        PORT: "3101",
        FRONTEND_URL: "http://localhost:3100",
        TEST_DATABASE_URL: process.env.TEST_DATABASE_URL!,
        SESSION_COOKIE_SECURE: "false",
      },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
