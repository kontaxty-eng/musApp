import { test, expect } from '@playwright/test';
import { login } from './helpers';

test.describe('Dashboard - Info Translations', () => {
  test.beforeEach(async ({ page }) => {
    await login(page);
    
    // Create a language if needed
    await page.click('button.btn-manage-languages');
    const hasLanguages = await page.locator('text=Your Languages').isVisible();
    
    if (!hasLanguages) {
      await page.fill('input#lang-code', 'de');
      await page.fill('input#lang-name', 'German');
      const createButton = page.locator('button.btn-primary');
      await expect(createButton).toBeEnabled({ timeout: 2000 });
      await createButton.click();
      await page.waitForTimeout(1000);
    }
    
    await page.click('button.btn-close');
  });

  test('should open translations modal', async ({ page }) => {
    // Create an info first
    await page.click('button.btn-add');
    await page.fill('input#info-title', `Test Info ${Date.now()}`);
    await page.fill('textarea#info-content', 'Test content');
    
    const submitButton = page.locator('button.btn-save');
    await expect(submitButton).toBeEnabled({ timeout: 2000 });
    await submitButton.click();
    await page.waitForTimeout(1000);
    
    // Open translations
    const infoCard = page.locator('.info-card').first();
    await infoCard.locator('button.btn-languages').click();
    
    await expect(page.locator('h2:has-text("Manage Translations")')).toBeVisible();
  });

  test('should add translation', async ({ page }) => {
    // Create an info
    await page.click('button.btn-add');
    const title = `Translatable Info ${Date.now()}`;
    await page.fill('input#info-title', title);
    await page.fill('textarea#info-content', 'English content');
    
    const submitButton = page.locator('button.btn-save');
    await expect(submitButton).toBeEnabled({ timeout: 2000 });
    await submitButton.click();
    await page.waitForTimeout(1000);
    
    // Open translations
    const infoCard = page.locator(`text=${title}`).locator('..').locator('..');
    await infoCard.locator('button.btn-languages').click();
    
    await expect(page.locator('h2:has-text("Manage Translations")')).toBeVisible();
    
    // Add a translation for the first available language
    const addTranslationButton = page.locator('button:has-text("Add Translation")').first();
    if (await addTranslationButton.isVisible()) {
      await addTranslationButton.click();
      
      await page.fill('input[formControlName="title"]', `${title} DE`);
      await page.fill('textarea[formControlName="content"]', 'German content');
      
      const saveButton = page.locator('button:has-text("Save")');
      await expect(saveButton).toBeEnabled({ timeout: 2000 });
      await saveButton.click();
      
      // Should see the translation in the list
      await expect(page.locator(`text=${title} DE`)).toBeVisible({ timeout: 5000 });
    }
  });

  test('should edit translation', async ({ page }) => {
    // Create an info first
    await page.click('button.btn-add');
    const title = `Info for Edit Translation ${Date.now()}`;
    await page.fill('input#info-title', title);
    await page.fill('textarea#info-content', 'English content');
    
    let submitButton = page.locator('button.btn-save');
    await expect(submitButton).toBeEnabled({ timeout: 2000 });
    await submitButton.click();
    await page.waitForTimeout(1000);
    
    // Open translations modal
    const infoCard = page.locator(`text=${title}`).locator('..').locator('..');
    await infoCard.locator('button.btn-languages').click();
    
    // Add a translation first
    const addButton = page.locator('button:has-text("Add Translation")').first();
    if (await addButton.isVisible()) {
      await addButton.click();
      await page.fill('input[formControlName="title"]', `${title} Original`);
      await page.fill('textarea[formControlName="content"]', 'Original translation');
      
      const saveButton = page.locator('button:has-text("Save")');
      await saveButton.click();
      await page.waitForTimeout(1000);
      
      // Now edit it
      const editButton = page.locator('button.btn-edit-translation').first();
      if (await editButton.isVisible()) {
        await editButton.click();
        
        await page.fill('input[formControlName="title"]', `${title} Edited`);
        
        const updateButton = page.locator('button:has-text("Save")');
        await updateButton.click();
        
        // Should see updated translation
        await expect(page.locator(`text=${title} Edited`)).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('should delete translation', async ({ page }) => {
    // Create an info first
    await page.click('button.btn-add');
    const title = `Info for Delete Translation ${Date.now()}`;
    await page.fill('input#info-title', title);
    await page.fill('textarea#info-content', 'English content');
    
    let submitButton = page.locator('button.btn-save');
    await expect(submitButton).toBeEnabled({ timeout: 2000 });
    await submitButton.click();
    await page.waitForTimeout(1000);
    
    // Open translations modal
    const infoCard = page.locator(`text=${title}`).locator('..').locator('..');
    await infoCard.locator('button.btn-languages').click();
    
    // Add a translation to delete
    const addButton = page.locator('button:has-text("Add Translation")').first();
    if (await addButton.isVisible()) {
      await addButton.click();
      const translationTitle = `Translation to Delete ${Date.now()}`;
      await page.fill('input[formControlName="title"]', translationTitle);
      await page.fill('textarea[formControlName="content"]', 'Content to delete');
      
      const saveButton = page.locator('button:has-text("Save")');
      await saveButton.click();
      await page.waitForTimeout(1000);
      
      // Setup dialog handler before deleting
      page.on('dialog', dialog => dialog.accept());
      
      // Delete the translation
      const deleteButton = page.locator('button.btn-delete-translation').first();
      if (await deleteButton.isVisible()) {
        await deleteButton.click();
        
        // Translation should be removed
        await expect(page.locator(`text=${translationTitle}`)).not.toBeVisible({ timeout: 5000 });
      }
    }
  });
});
