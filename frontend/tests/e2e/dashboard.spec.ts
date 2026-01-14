import { test, expect } from '@playwright/test';

test('dashboard shows mocked gauges and values', async ({ page }) => {
  // login (mock)
  await page.goto('/auth');
  await page.fill('[data-testid="login-email"]', 'user@example.com');
  await page.fill('[data-testid="login-password"]', 'password');
  await page.click('[data-testid="login-button"]');

  // Give the app time to process login and navigate
  // Then wait for the gauge to appear
  await page.waitForTimeout(500); // Allow login to process
  await page.waitForLoadState('networkidle');

  // wait for dashboard gauge to appear
  const sucre = page.locator('[data-testid="gauge-sucre"]');
  await sucre.waitFor({ timeout: 15_000 });

  // the mock returns totalSucre: 35 — check that the gauge shows that number
  await expect(sucre).toContainText('35');
});
