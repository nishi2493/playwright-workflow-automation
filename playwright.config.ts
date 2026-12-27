import { defineConfig } from '@playwright/test';
import { settings } from './src/foundation/config';

export default defineConfig({
  testDir: './tests',
  workers: 1, // workflows share state, so run one at a time
  reporter: [['list'], ['html', { outputFolder: 'reports/html', open: 'never' }]],
  outputDir: 'test-results',
  expect: { timeout: settings.timeout },
  use: {
    baseURL: settings.baseUrl,
    headless: settings.headless,
    actionTimeout: settings.timeout,
    testIdAttribute: 'data-test',
    // optional: use an installed browser, e.g. BROWSER_CHANNEL=chrome
    channel: process.env.BROWSER_CHANNEL,
  },
});
