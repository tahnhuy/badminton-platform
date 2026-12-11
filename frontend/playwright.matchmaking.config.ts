import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './e2e', testMatch: ['matchmaking-redesign.spec.ts', 'matchmaking-list-ui.spec.ts', 'matchmaking-detail-ui.spec.ts', 'social.spec.ts'], workers: 1, fullyParallel: false,
  timeout: 60000, reporter: 'list', outputDir: '../.local-artifacts/playwright-matchmaking',
  use: { baseURL: 'http://localhost:5173', ...devices['Desktop Chrome'], channel: 'chrome', trace: 'retain-on-failure' },
  webServer: [
    ...(process.env.MATCHMAKING_UI_ONLY ? [] : [{ command: 'npm run start:e2e --prefix ../backend', port: 3000, reuseExistingServer: false, timeout: 60000 }]),
    { command: 'npm run dev -- --host localhost --port 5173', port: 5173, reuseExistingServer: false, timeout: 60000 },
  ],
});
