import { defineConfig, devices } from '@playwright/test';

/** Footer and app-shell checks use mocked APIs; no backend or database is started. */
export default defineConfig({
  testDir: './e2e', testMatch: ['player-shell-ui.spec.ts', 'owner-shell-ui.spec.ts'],
  workers: 1, retries: 0, reporter: 'list', timeout: 45000,
  outputDir: '/tmp/badminton-footer',
  use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:5197', channel: 'chrome', trace: 'retain-on-failure' },
  webServer: { command: 'npm run dev -- --port 5197 --strictPort --bypass-lock', port: 5197, reuseExistingServer: false },
});
