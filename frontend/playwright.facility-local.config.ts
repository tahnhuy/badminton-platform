import { defineConfig, devices } from '@playwright/test';

/** Facility photo UI contracts; APIs are mocked, no application database is changed. */
export default defineConfig({
  testDir: './e2e',
  testMatch: ['facility-photos-ui.spec.ts', 'booking-date-facility-ui.spec.ts', 'court-search-ui.spec.ts', 'admin-configs-ui.spec.ts', 'admin-facilities-ui.spec.ts', 'owner-facilities-ui.spec.ts'],
  workers: 1, retries: 0, reporter: 'list', timeout: 30000,
  outputDir: '/tmp/badminton-facility-local',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:5198', channel: 'chrome', trace: 'retain-on-failure' },
  webServer: { command: 'npm run dev -- --port 5198 --strictPort --bypass-lock', port: 5198, reuseExistingServer: false },
});
