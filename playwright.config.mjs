import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [['list']],
  use: {
    browserName: 'chromium',
    baseURL: 'http://127.0.0.1:8001/',
    headless: true,
  },
  webServer: {
    command: 'node scripts/serve.mjs --port 8001',
    url: 'http://127.0.0.1:8001/',
    reuseExistingServer: false,
    timeout: 15000,
  },
});
