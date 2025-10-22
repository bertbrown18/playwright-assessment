// @ts-check
const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests', // where your test files live
  timeout: 60000, // 60 seconds per test
  use: {
    headless: false, // show the browser
    screenshot: 'only-on-failure', // ✅ take screenshot when a test fails
    video: 'retain-on-failure', // ✅ record video for failed tests
    trace: 'retain-on-failure', // ✅ save trace file to debug
    viewport: { width: 1280, height: 720 },
  },
  reporter: [['list'], ['html', { open: 'never' }]], // ✅ generate HTML report
});
