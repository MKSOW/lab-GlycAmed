import { test, expect } from '@playwright/test';

test('login flow (mock)', async ({ page }) => {
  await page.goto('/auth');

  await page.fill('[data-testid="login-email"]', 'user@example.com');
  await page.fill('[data-testid="login-password"]', 'password');
  await page.click('[data-testid="login-button"]');

  // Give the app time to process login and navigate
  // Then wait for the gauge to appear
  await page.waitForTimeout(500); // Allow login to process
  await page.waitForLoadState('networkidle');
  
  // Now wait for gauge to appear (indicates dashboard has loaded after successful login)
  await page.locator('[data-testid="gauge-sucre"]').waitFor({ timeout: 15_000 });
  
  // Verify dashboard loaded by checking for a gauge (always rendered)
  await expect(page.locator('[data-testid="gauge-sucre"]')).toBeVisible();
});
