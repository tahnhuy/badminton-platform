import { defineConfig, devices } from '@playwright/test';

/** Timeline and quick-book contracts use mocked APIs, without a database. */
export default defineConfig({
  testDir: './e2e', testMatch: ['facility-quick-book-ui.spec.ts', 'owner-schedule-ui.spec.ts'],
  workers: 1, retries: 0, reporter: 'list', timeout: 45000,
  outputDir: '/tmp/badminton-timeline',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:5199', channel: 'chrome', trace: 'retain-on-failure' },
  webServer: { command: 'npm run dev -- --port 5199 --strictPort --bypass-lock', port: 5199, reuseExistingServer: false },
});
