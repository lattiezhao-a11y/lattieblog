import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message}`);
  });
  return errors;
}

const DIST = path.resolve(process.cwd(), 'dist');

test.describe('Offline Pagefind search', () => {
  test('build output contains Pagefind index', () => {
    expect(fs.existsSync(path.join(DIST, 'pagefind', 'pagefind.js'))).toBe(true);
  });

  test('⌘K / Ctrl+K, "/" and the masthead trigger open the modal; Escape closes it', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    const dialog = page.getByRole('dialog', { name: 'Search' });
    const input = dialog.getByRole('searchbox');
    await expect(dialog).toBeHidden();

    await page.keyboard.press('ControlOrMeta+k');
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await page.keyboard.press('Control+k');
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await page.keyboard.press('/');
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();
    await expect(input).toHaveValue('');
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    await page.getByRole('button', { name: /Search/ }).first().click();
    await expect(dialog).toBeVisible();
    await expect(input).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('"/" is ignored inside inputs, textareas, and contenteditable regions', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await page.evaluate(() => {
      const host = document.createElement('div');
      host.innerHTML =
        '<input id="t-input" /><textarea id="t-area"></textarea><div id="t-edit" contenteditable="true"></div>';
      document.body.prepend(host);
    });
    const dialog = page.getByRole('dialog', { name: 'Search' });

    for (const selector of ['#t-input', '#t-area', '#t-edit']) {
      await page.locator(selector).click();
      await page.keyboard.press('/');
      await expect(dialog).toBeHidden();
    }
    await expect(page.locator('#t-input')).toHaveValue('/');
    await expect(page.locator('#t-area')).toHaveValue('/');
    await expect(page.locator('#t-edit')).toHaveText('/');

    await page.keyboard.press('ControlOrMeta+k');
    await expect(dialog).toBeVisible();
    const input = dialog.getByRole('searchbox');
    await input.fill('a/b');
    await expect(dialog).toBeVisible();
    await expect(input).toHaveValue('a/b');
    expect(errors).toEqual([]);
  });

  test('queries the offline index and navigates cleanly to matching pages', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await page.keyboard.press('ControlOrMeta+k');
    const dialog = page.getByRole('dialog', { name: 'Search' });
    const input = dialog.getByRole('searchbox');

    await input.fill('zqxjvwk');
    await expect(dialog.getByText(/No results/i)).toBeVisible();

    await input.fill('TinyML');
    const hit = dialog.getByRole('option').first();
    await expect(hit).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/about\/$/);
    expect(errors).toEqual([]);
  });
});
