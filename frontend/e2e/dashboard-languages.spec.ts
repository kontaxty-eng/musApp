import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('Dashboard - Language Management', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
  });

  test('should open language management modal', async ({ page }) => {
    await page.click('button.btn-manage-languages');
    
    await expect(page.locator('h2:has-text("Manage Languages")')).toBeVisible();
  });

  test('should create new language', async ({ page }) => {
    await page.click('button.btn-manage-languages');
    
    const timestamp = Date.now();
    const code = 'tl' + String.fromCharCode(97 + (timestamp % 26)); // Use letters only
    const name = `Language ${timestamp}`;
    
    await page.fill('input#lang-code', code);
    await page.fill('input#lang-name', name);
    
    const createButton = page.locator('button.btn-primary');
    await expect(createButton).toBeEnabled({ timeout: 2000 });
    await createButton.click();
    
    // Should see the language in the list
    await expect(page.locator(`text=${name}`)).toBeVisible({ timeout: 5000 });
    await expect(page.locator(`text=(${code})`)).toBeVisible();
  });

  test('should edit language', async ({ page }) => {
    await page.click('button.btn-manage-languages');
    
    // Create a language first
    const code = 'el' + String.fromCharCode(97 + (Date.now() % 26));
    const name = `Edit Test ${Date.now()}`;
    await page.fill('input#lang-code', code);
    await page.fill('input#lang-name', name);
    
    let createButton = page.locator('button.btn-primary');
    await expect(createButton).toBeEnabled({ timeout: 2000 });
    await createButton.click();
    
    // Should see the language in the list
    await expect(page.locator(`text=${name}`)).toBeVisible({ timeout: 5000 });
    
    // Now edit the language
    const editButton = page.locator(`text=${name}`).locator('xpath=ancestor::mat-list-item').locator('button.btn-edit-lang');
    await editButton.click();
    
    // Form should be populated with existing values
    await expect(page.locator('input#lang-code')).toHaveValue(code);
    await expect(page.locator('input#lang-name')).toHaveValue(name);
    
    // Edit the name
    const newName = `Completely New ${Date.now()}`;
    await page.fill('input#lang-name', newName);
    
    // Save button should show 'Save' instead of 'Create'
    const saveButton = page.locator('button.btn-primary');
    await expect(saveButton).toBeEnabled({ timeout: 2000 });
    await saveButton.click();
    
    // Should see the updated language in the list and old name should not appear
    await expect(page.locator(`text=${newName}`)).toBeVisible({ timeout: 5000 });
    // Check the exact old name is not present (using more specific selector)
    const oldNameElement = page.locator(`strong:has-text("${name}")`);
    await expect(oldNameElement).not.toBeVisible();
  });

  test('should delete language', async ({ page }) => {
    await page.click('button.btn-manage-languages');
    
    // Create a language to delete
    const code = 'dl' + String.fromCharCode(97 + (Date.now() % 26));
    const name = `Delete Test ${Date.now()}`;
    await page.fill('input#lang-code', code);
    await page.fill('input#lang-name', name);
    
    const createButton = page.locator('button.btn-primary');
    await expect(createButton).toBeEnabled({ timeout: 2000 });
    await createButton.click();
    
    // Wait for the language to appear in the list
    const languageListItem = page.locator(`strong:has-text("${name}")`);
    await expect(languageListItem).toBeVisible({ timeout: 5000 });
    
    // Setup dialog handler to accept confirmation
    page.on('dialog', dialog => dialog.accept());
    
    // Now delete the language - find the delete button in the same list item
    const deleteButton = languageListItem.locator('xpath=ancestor::mat-list-item').locator('button.btn-delete-lang');
    await deleteButton.click();
    
    // Language should be removed from the list
    await expect(languageListItem).not.toBeVisible({ timeout: 5000 });
  });

  test('should validate language code format', async ({ page }) => {
    await page.click('button.btn-manage-languages');
    
    await page.fill('input#lang-code', 'INVALID123');
    await page.fill('input#lang-name', 'Test Language');
    await page.click('input#lang-name'); // Blur to trigger validation
    
    // Button should be disabled
    await expect(page.locator('button.btn-primary')).toBeDisabled();
    
    // Fix the validation error
    await page.fill('input#lang-code', 'valid');
    await expect(page.locator('button.btn-primary')).toBeEnabled({ timeout: 2000 });
  });
});
