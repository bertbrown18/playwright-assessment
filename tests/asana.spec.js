const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

// Load test data dynamically
const tasksPath = path.join(__dirname, '..', 'data', 'tasks.json');
const tasks = JSON.parse(fs.readFileSync(tasksPath, 'utf-8'));

// Constants for demo login
const BASE_URL = 'https://animated-gingersnap-8cf7f2.netlify.app/';
const EMAIL = 'admin';
const PASSWORD = 'password123';

// ---- LOGIN FUNCTION ----
async function login(page) {
  await page.goto(BASE_URL);
  await page.getByRole('textbox', { name: 'Username' }).fill(EMAIL);
  await page.getByRole('textbox', { name: 'Password' }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in' }).click();

  // Wait for dashboard confirmation (use the first match only)
  await page.getByRole('heading', { name: /Web Application/i }).first().waitFor({ timeout: 10000 });
}

// ---- MAIN TEST SUITE ----
test.describe('Data-driven Asana board checks', () => {
  for (const t of tasks) {
    test(`"${t.task}" is under ${t.app} → ${t.column}`, async ({ page }) => {
      // Step 1: Login
      await login(page);

      // Step 2: Navigate to correct app (Web or Mobile)
      await page.getByRole('heading', { name: new RegExp(t.app, 'i') }).first().click();
      await page.waitForLoadState('networkidle');

      // Step 3: Verify column (To Do / In Progress / Done)
      await expect(page.getByRole('heading', { name: new RegExp(t.column, 'i') })).toBeVisible();

      // Step 4: Verify the specific task name
      await expect(page.getByText(t.task, { exact: false })).toBeVisible();

      // Step 5: Verify tags *within the correct card*
      for (const tag of t.tags) {
        const tagLocator = page.getByText(t.task, { exact: false })
          .locator('xpath=ancestor::div[1]')
          .locator(`text=${tag}`);
        await expect(tagLocator.first()).toBeVisible();
      }
    });
  }
});
