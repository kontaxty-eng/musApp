import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe.serial('Dashboard - Profile Management', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('should open profile edit modal', async ({ page }) => {
    await page.click('button.btn-edit-profile');
    
    await expect(page.locator('h2:has-text("Edit Profile")')).toBeVisible();
  });

  test('should update profile name', async ({ page }) => {
    await page.click('button.btn-edit-profile');
    
    const newName = `Updated User ${Date.now()}`;
    await page.fill('input#profile-name', newName);
    
    const saveButton = page.locator('button.btn-save');
    await expect(saveButton).toBeEnabled({ timeout: 2000 });
    await saveButton.click();
    
    // Should show success message
    await expect(page.locator('.success-message')).toBeVisible({ timeout: 5000 });
  });

  test('should change password', async ({ page }) => {
    await page.click('button.btn-edit-profile');
    
    // Fill in a new password in the password field
    const newPassword = 'NewPassword123!';
    await page.fill('input#profile-password', newPassword);
    
    const saveButton = page.locator('button.btn-save');
    await expect(saveButton).toBeEnabled({ timeout: 2000 });
    await saveButton.click();
    
    // Should show success message
    await expect(page.locator('.success-message')).toBeVisible({ timeout: 5000 });
    
    // Close the modal
    await page.click('button.btn-close');
    await page.waitForTimeout(500);
    
    // Reset password back to original for subsequent tests
    await page.click('button.btn-edit-profile');
    await page.fill('input#profile-password', 'Password123!');
    const saveButton2 = page.locator('button.btn-save');
    await expect(saveButton2).toBeEnabled({ timeout: 2000 });
    await saveButton2.click();
    await expect(page.locator('.success-message')).toBeVisible({ timeout: 5000 });
    await page.click('button.btn-close');
  });

  test('should show validation error for short password', async ({ page }) => {
    await page.click('button.btn-edit-profile');
    
    // Fill password field with too short password
    await page.fill('input#profile-password', 'short');
    await page.click('input#profile-name'); // Blur to trigger validation
    
    // Should show error message for minimum length
    await expect(page.locator('mat-error')).toBeVisible({ timeout: 2000 });
    
    // Button should be disabled
    const saveButton = page.locator('button.btn-save');
    await expect(saveButton).toBeDisabled();
  });

  test('should switch language', async ({ page }) => {
    const languageSelect = page.locator('select');
    await languageSelect.selectOption('de');
    
    // UI should change to German
    await expect(page.locator('text=Abmelden')).toBeVisible({ timeout: 3000 });
  });

  test('should toggle dark mode', async ({ page }) => {
    const darkModeToggle = page.locator('mat-slide-toggle');
    
    // Get initial state
    const initialChecked = await darkModeToggle.getAttribute('class');
    
    // Toggle
    await darkModeToggle.click();
    await page.waitForTimeout(500);
    
    // State should change
    const newChecked = await darkModeToggle.getAttribute('class');
    expect(initialChecked).not.toBe(newChecked);
  });

  test('should logout successfully', async ({ page }) => {
    await page.click('button:has-text("Logout")');
    
    // Should redirect to login page
    await expect(page).toHaveURL('/login', { timeout: 5000 });
  });
});
