import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { THEME_STORAGE_KEY } from '../../src/lib/theme';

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

test.describe('Theme toggle, persistence, and no-FOWT', () => {
  test('built static HTML places the synchronous pre-paint theme script inside <head>', () => {
    const html = fs.readFileSync(path.resolve(process.cwd(), 'dist/index.html'), 'utf-8');
    const headMatch = html.match(/<head>([\s\S]*?)<\/head>/i);
    expect(headMatch).not.toBeNull();

    const headContent = headMatch![1];
    expect(headContent).toContain(THEME_STORAGE_KEY);
    expect(headContent).toContain('data-theme');

    const themeScriptTag = headContent
      .match(/<script\b[^>]*>[\s\S]*?<\/script>/gi)
      ?.find((tag) => tag.includes(THEME_STORAGE_KEY));
    expect(themeScriptTag).toBeDefined();
    expect(themeScriptTag).not.toMatch(/\b(defer|async)\b/i);
  });

  test('toggles Warm Paper ↔ Warm Ink, updates computed colors, and persists across reloads and navigation', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/');

    const toggleBtn = page.locator('[data-theme-toggle]');
    await expect(toggleBtn).toBeVisible();
    await expect(toggleBtn).toHaveText(/Dark/);
    await expect(toggleBtn).toHaveAttribute('aria-pressed', 'false');

    await toggleBtn.click();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggleBtn).toHaveText(/Paper/);
    await expect(toggleBtn).toHaveAttribute('aria-pressed', 'true');

    const stored = await page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY);
    expect(stored).toBe('dark');

    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(23, 21, 19)');
    await expect(page.locator('body')).toHaveCSS('color', 'rgb(235, 229, 220)');
    await expect(page.locator('header nav a[aria-current="page"]')).toHaveCSS(
      'color',
      'rgb(224, 106, 98)',
    );

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.locator('[data-theme-toggle]')).toHaveText(/Paper/);

    await page.locator('header nav a', { hasText: 'About' }).click();
    await expect(page).toHaveURL(/\/about\/?$/);
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const aboutBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(aboutBg).toBe('rgb(23, 21, 19)');

    expect(errors).toEqual([]);
  });

  test('applies stored dark theme before body insertion (no flash of white theme)', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    await page.addInitScript(() => {
      const observedThemes = new Set<string>();
      const recordAttr = () => {
        const current = document.documentElement?.getAttribute('data-theme');
        if (current) observedThemes.add(current);
      };

      let themeAtBodyInsert: string | null = null;
      recordAttr();

      const observer = new MutationObserver(() => {
        recordAttr();
        if (document.body && themeAtBodyInsert === null) {
          themeAtBodyInsert = document.documentElement?.getAttribute('data-theme') ?? null;
        }
      });

      observer.observe(document, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-theme'],
      });

      Object.defineProperty(window, '__themeFowtTrace', {
        value: () => ({
          themeAtBodyInsert:
            themeAtBodyInsert ?? document.documentElement?.getAttribute('data-theme') ?? null,
          observedThemes: Array.from(observedThemes),
        }),
        configurable: true,
      });
    });

    await page.reload();

    const trace = await page.evaluate(
      () =>
        (
          window as unknown as {
            __themeFowtTrace: () => {
              themeAtBodyInsert: string | null;
              observedThemes: string[];
            };
          }
        ).__themeFowtTrace(),
    );

    expect(trace.themeAtBodyInsert).toBe('dark');
    expect(trace.observedThemes).toEqual(['dark']);
    expect(trace.observedThemes).not.toContain('light');
    expect(errors).toEqual([]);
  });

  test('toggles back to Warm Paper and stays light across reload even when OS prefers dark', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');

    // With no stored value and OS dark, should respect dark first
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

    // Toggle back to Warm Paper (light)
    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    const stored = await page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY);
    expect(stored).toBe('light');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(lightBg).toBe('rgb(250, 248, 243)');

    expect(errors).toEqual([]);
  });
});
