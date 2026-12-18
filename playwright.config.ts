import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['html', { open: 'never' }], ['list']],
  use: {
    testIdAttribute: 'data-test', // saucedemo uses data-test
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    // UI tests also run in Firefox and on a mobile viewport. API tests only need to run once.
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: /api\// },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testIgnore: /api\// },
  ],
});
