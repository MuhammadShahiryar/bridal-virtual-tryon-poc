import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: './e2e', fullyParallel: true, forbidOnly: !!process.env.CI, retries: process.env.CI ? 1 : 0,
  reporter: 'list', use: { baseURL: 'http://localhost:3100', screenshot: 'off', trace: 'off' },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } }, { name: 'mobile', use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium' } }],
  webServer: { command: 'pnpm start --hostname 127.0.0.1 --port 3100', url: 'http://localhost:3100/api/health', reuseExistingServer: false, timeout: 90_000, env: { TRYON_PROVIDER_MODE: 'mock', FASHN_API_KEY: '', DEMO_SESSION_SECRET: '' } },
});
