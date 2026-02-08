import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('Dashboard - Info Management', () => {
  test.beforeEach(async ({ page }) => {
    // Login before each test
    await login(page);
  });

  test('should display dashboard after login', async ({ page }) => {
    await expect(page.locator('h1:has-text("Dashboard")')).toBeVisible();
  });

  test('should open and close add info modal', async ({ page }) => {
    await page.click('button.btn-add');
    
    await expect(page.locator('h2:has-text("Add New Info")')).toBeVisible();
    
    // Close modal
    await page.click('button.btn-cancel');
    await expect(page.locator('h2:has-text("Add New Info")')).not.toBeVisible();
  });

  test('should create new info', async ({ page }) => {
    await page.click('button.btn-add');
    
    const timestamp = Date.now();
    const title = `Test Info ${timestamp}`;
    const content = 'This is test content';
    
    await page.fill('input#info-title', title);
    await page.fill('textarea#info-content', content);
    
    const submitButton = page.locator('button.btn-save');
    await expect(submitButton).toBeEnabled({ timeout: 2000 });
    await submitButton.click();
    
    // Should see the new info in the list
    await expect(page.locator(`text=${title}`)).toBeVisible({ timeout: 5000 });
  });

  test('should edit existing info', async ({ page }) => {
    // First create an info
    await page.click('button.btn-add');
    const title = `Info to Edit ${Date.now()}`;
    await page.fill('input#info-title', title);
    await page.fill('textarea#info-content', 'Original content');
    
    let submitButton = page.locator('button.btn-save');
    await expect(submitButton).toBeEnabled({ timeout: 2000 });
    await submitButton.click();
    
    await page.waitForTimeout(1000);
    
    // Find and click edit button for the created info
    const infoCard = page.locator(`text=${title}`).locator('..').locator('..');
    await infoCard.locator('button.btn-icon mat-icon:has-text("edit")').first().click();
    
    // Update the info
    await page.fill('input#info-title', `${title} Updated`);
    
    submitButton = page.locator('button.btn-save');
    await expect(submitButton).toBeEnabled({ timeout: 2000 });
    await submitButton.click();
    
    // Should see updated title
    await expect(page.locator(`text=${title} Updated`)).toBeVisible({ timeout: 5000 });
  });

  test('should delete info', async ({ page }) => {
    // Create an info to delete
    await page.click('button.btn-add');
    const title = `Info to Delete ${Date.now()}`;
    await page.fill('input#info-title', title);
    await page.fill('textarea#info-content', 'To be deleted');
    
    const submitButton = page.locator('button.btn-save');
    await expect(submitButton).toBeEnabled({ timeout: 2000 });
    await submitButton.click();
    
    await page.waitForTimeout(1000);
    
    // Setup dialog handler before clicking delete
    page.on('dialog', dialog => dialog.accept());
    
    // Find and click delete button
    const infoCard = page.locator(`text=${title}`).locator('..').locator('..');
    await infoCard.locator('button.btn-icon mat-icon:has-text("delete")').first().click();
    
    // Info should be removed from list
    await expect(page.locator(`text=${title}`)).not.toBeVisible({ timeout: 5000 });
  });
});
