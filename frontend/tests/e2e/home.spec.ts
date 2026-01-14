import { test, expect } from '@playwright/test';

test('home shows gauges', async ({ page }) => {
  await page.goto('/');
  // Wait for page to be loaded (but not necessarily networkidle, as some requests might be long-polling)
  await page.waitForLoadState('domcontentloaded');
  
  const sucre = page.locator('[data-testid="gauge-sucre"]');
  await expect(sucre).toBeVisible({ timeout: 5_000 });
});
