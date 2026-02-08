import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('should redirect to login page', async ({ page }) => {
    await expect(page).toHaveURL(/\/login/);
  });

  test('should show validation errors for empty login form', async ({ page }) => {
    await page.goto('/login');
    
    // Touch the fields to trigger validation
    await page.click('input[type="email"]');
    await page.click('input[type="password"]');
    await page.click('h2'); // Click away to blur
    
    await expect(page.locator('text=Email is required')).toBeVisible();
    await expect(page.locator('text=Password is required')).toBeVisible();
  });

  test('should show error for invalid email format', async ({ page }) => {
    await page.goto('/login');
    await page.fill('input[type="email"]', 'invalid-email');
    await page.fill('input[type="password"]', 'password123');
    await page.click('h2'); // Blur to trigger validation
    
    await expect(page.locator('text=Please enter a valid email')).toBeVisible();
    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeDisabled();
  });

  test('should navigate to register page', async ({ page }) => {
    await page.goto('/login');
    await page.click('a[routerLink="/register"]');
    
    await expect(page).toHaveURL('/register');
    await expect(page.locator('h2')).toContainText('Create Account');
  });

  test('should register new user successfully', async ({ page }) => {
    await page.goto('/register');
    
    const timestamp = Date.now();
    const email = `test${timestamp}@example.com`;
    
    await page.fill('input[type="email"]', email);
    await page.fill('input[formControlName="name"]', 'Test User');
    await page.fill('input[type="password"]', 'Password123!');
    await page.fill('input[formControlName="confirmPassword"]', 'Password123!');
    
    // Wait for form to be valid
    await page.waitForTimeout(500);
    
    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeEnabled({ timeout: 2000 });
    await submitButton.click();
    
    // Should show success message
    await expect(page.locator('text=Registration successful')).toBeVisible({ timeout: 10000 });
  });

  test('should show error for unverified email login', async ({ page }) => {
    await page.goto('/login');
    
    await page.fill('input[type="email"]', 'unverified@example.com');
    await page.fill('input[type="password"]', 'password123');
    
    const submitButton = page.locator('button[type="submit"]');
    await expect(submitButton).toBeEnabled();
    await submitButton.click();
    
    // Wait for error message from backend
    await expect(page.locator('text=Please verify your email')).toBeVisible({ timeout: 5000 });
    await expect(page.locator('button.btn-link')).toContainText('resend verification email', { timeout: 2000 });
  });
});
