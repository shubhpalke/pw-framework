declare const process: { env: Record<string, string | undefined> };

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,   // keep 0 locally so flakiness is visible
  outputDir: 'reports/test-results',
  reporter: [
    ['list'],
    ['./reporters/ExtentStyleReporter.ts', { outputDir: 'reports' }],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
  ],
  use: {
    headless: false,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  projects: [
    {
      name: 'ui',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], baseURL: 'https://sauce-demo.myshopify.com' },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: 'https://restful-booker.herokuapp.com' },
    },
  ],
});
