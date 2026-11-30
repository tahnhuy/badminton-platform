import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './e2e',
  testMatch: ['court-search-ui.spec.ts', 'partnership-ui.spec.ts', 'matchmaking-list-ui.spec.ts', 'matchmaking-detail-ui.spec.ts', 'admin-facilities-ui.spec.ts', 'admin-users-ui.spec.ts'],
  workers: 1,
  fullyParallel: false,
  reporter: 'list',
  outputDir: '../.local-artifacts/playwright-locations',
  use: { baseURL: 'http://127.0.0.1:5175', ...devices['Desktop Chrome'], channel: 'chrome' },
  webServer: { command: 'npm run dev -- --host 127.0.0.1 --port 5175', port: 5175, reuseExistingServer: false },
});
