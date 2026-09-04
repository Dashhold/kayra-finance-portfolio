import { defineConfig, devices } from '@playwright/test';

const PREVIEW_URL = 'http://localhost:4321';

// Browser-only checks (responsive columns, focus indicators, no-JS rendering,
// native form validation) run against the preview server serving `dist/`.
export default defineConfig({
  testDir: './tests/browser',
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: PREVIEW_URL,
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'npm run build && npm run preview',
    url: PREVIEW_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
