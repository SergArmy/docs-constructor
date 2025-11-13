import { test, expect } from '@playwright/test';

test.describe('DocsConstructor', () => {
  test('should load and display content', async ({ page }) => {
    await page.goto('/');
    
    const component = page.locator('docs-constructor');
    await expect(component).toBeVisible();
  });

  test('should display document title', async ({ page }) => {
    await page.goto('/');
    
    const title = page.locator('h1');
    await expect(title).toContainText('Новый документ');
  });
});

