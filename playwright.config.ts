import { defineConfig, devices } from "@playwright/test";
import {
  E2E_AUTH_SECRET,
  E2E_BASE_URL,
  E2E_DATABASE_URL,
  E2E_EMAIL_ALLOWLIST,
  E2E_PORT,
} from "./e2e/support/fixture";

/**
 * Tests run against a production build by default, as users do: only there
 * does the service worker cache audio files. `E2E_SERVER=dev` uses `next dev`
 * for faster iteration on test code.
 */
const useProductionServer = process.env.E2E_SERVER !== "dev";
const serverCommand = useProductionServer
  ? `next build && next start -p ${E2E_PORT}`
  : `next dev -p ${E2E_PORT}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: E2E_BASE_URL,
    launchOptions: { args: ["--autoplay-policy=no-user-gesture-required"] },
    trace: "retain-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    { name: "desktop-chrome", use: devices["Desktop Chrome"] },
    {
      name: "android-chrome",
      use: devices["Pixel 7"],
      testMatch: "audio-player.spec.ts",
    },
  ],
  webServer: {
    command: `tsx e2e/prepare.ts && ${serverCommand}`,
    url: `${E2E_BASE_URL}/api/health`,
    timeout: useProductionServer ? 600_000 : 180_000,
    reuseExistingServer: false,
    stdout: "pipe",
    env: {
      DATABASE_URL: E2E_DATABASE_URL,
      AUTH_SECRET: E2E_AUTH_SECRET,
      AUTH_URL: E2E_BASE_URL,
      AUTH_PASSKEY_DISABLED: "true",
      MAIL_REGISTRATION_ENABLED: "false",
      AUTH_EMAIL_ALLOWLIST: E2E_EMAIL_ALLOWLIST,
      REQUIRE_AUTH_FOR_PUBLIC_CONTENT: "false",
      DEFAULT_LOCALE: "en",
      NEXT_PUBLIC_SENTRY_DSN: "",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
