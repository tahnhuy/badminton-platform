import { defineConfig, devices } from '@playwright/test';
// Reuse the existing isolated test proxy; never bind to a developer's 3000/5173.
process.env.E2E_API_ORIGIN = 'http://localhost:3195';
process.env.E2E_WEB_ORIGIN = 'http://localhost:5195';
export default defineConfig({
  testDir: './e2e', testMatch: ['matchmaking-redesign.spec.ts', 'matchmaking-list-ui.spec.ts', 'matchmaking-detail-ui.spec.ts', 'matchmaking-split-booking.spec.ts', 'social.spec.ts'], workers: 1, fullyParallel: false,
  timeout: 60000, reporter: 'list', outputDir: '../.local-artifacts/playwright-matchmaking',
  use: { baseURL: 'http://localhost:5195', ...devices['Desktop Chrome'], channel: 'chrome', trace: 'retain-on-failure' },
  webServer: [
    ...(process.env.MATCHMAKING_UI_ONLY ? [] : [{ command: 'npm run start:e2e --prefix ../backend', port: 3195, reuseExistingServer: false, timeout: 60000, env: { PORT: '3195' } }]),
    { command: 'npm run dev -- --config vite.core-test.config.ts --host localhost --port 5195 --strictPort', port: 5195, reuseExistingServer: false, timeout: 60000 },
  ],
});
