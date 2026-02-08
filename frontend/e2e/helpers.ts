import { Page, expect } from '@playwright/test';

/**
 * Helper function to login to the application
 * @param page Playwright page object
 * @param email User email (default: test@example.com)
 * @param password User password (default: Password123!)
 */
export async function login(
  page: Page,
  email = 'test@example.com',
  password = 'Password123!',
) {
  await page.goto('/login');
  
  // Fill in credentials
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', password);
  
  // Submit form
  const submitButton = page.locator('button[type="submit"]');
  await expect(submitButton).toBeEnabled({ timeout: 2000 });
  await submitButton.click();
  
  // Wait for successful navigation
  await page.waitForURL('/dashboard', { timeout: 15000 });
  
  // Wait for dashboard to be loaded
  await page.waitForLoadState('networkidle');
}
