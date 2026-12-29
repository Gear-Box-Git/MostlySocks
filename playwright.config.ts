import { defineConfig, devices } from '@playwright/test';

/**
 * Tests run against the finished build (npm run build first), served the way GitHub Pages serves it.
 * DIST and RELEASE point at another build. Chromium runs everything; Firefox and WebKit run the smoke tests, in CI only.
 */
const CI = Boolean(process.env.CI);
const PORT = Number(process.env.PORT ?? 4173);
const smoke = /smoke\.spec\.ts/;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  workers: CI ? '100%' : 4,
  timeout: 40_000,
  expect: { timeout: 7_000 },
  reporter: CI ? [['github'], ['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}/mostlysocks/`,
    locale: 'en-AU',
    timezoneId: 'Australia/Melbourne',
    serviceWorkers: 'block', // pwa.spec.ts lets them in
    actionTimeout: 7_000,
    trace: CI ? 'on-first-retry' : 'off',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 } } },
    ...(CI ? [
      { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: smoke },
      { name: 'webkit', use: { ...devices['iPhone 15'] }, testMatch: smoke },
    ] : []),
  ],
  webServer: { command: 'node tests/e2e/server.mjs', url: `http://127.0.0.1:${PORT}/mostlysocks/`, env: { PORT: String(PORT) }, reuseExistingServer: !CI },
});
