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

test.describe('Clean empty-start archives and zero-JS static output', () => {
  test('Home, Essays, Notes, and Tags render clean empty states without unused filter controls', async ({
    page,
  }) => {
    const errors = collectErrors(page);

    await page.goto('/');
    await expect(page.getByRole('region', { name: 'Selected Essays' })).toContainText(
      'No essays published yet.',
    );
    await expect(page.getByRole('region', { name: 'Recent Working Notes' })).toContainText(
      'No working notes published yet.',
    );
    await expect(page.locator('[data-topic-chip]')).toHaveCount(0);

    await page.goto('/essays/');
    await expect(page.locator('main')).toContainText('No essays published yet.');
    await expect(page.locator('[data-topic-chip]')).toHaveCount(0);

    await page.goto('/notes/');
    await expect(page.locator('main')).toContainText('No working notes published yet.');
    await expect(page.locator('[data-topic-chip]')).toHaveCount(0);
    await expect(page.locator('[data-maturity-chip]')).toHaveCount(0);

    await page.goto('/tags/');
    await expect(page.locator('main')).toContainText('No tags published yet.');

    expect(errors).toEqual([]);
  });

  test('built static pages ship zero React/framework client bundle scripts', async ({ page }) => {
    const errors = collectErrors(page);
    const nonInteractive = [
      'dist/index.html',
      'dist/about/index.html',
      'dist/essays/index.html',
      'dist/notes/index.html',
      'dist/tags/index.html',
    ];

    for (const relPath of nonInteractive) {
      const fullPath = path.resolve(process.cwd(), relPath);
      expect(fs.existsSync(fullPath)).toBe(true);
      const html = fs.readFileSync(fullPath, 'utf-8');
      expect(html).not.toContain('react-dom');
      expect(html).not.toContain('astro-island');
      expect(html).not.toContain('@astrojs/react');
    }

    const scriptRequests: string[] = [];
    page.on('request', (req) => {
      if (req.resourceType() === 'script') scriptRequests.push(req.url());
    });
    for (const route of ['/', '/about/', '/essays/', '/notes/']) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
    }
    expect(scriptRequests.filter((url) => /react|Softmax/i.test(url))).toEqual([]);
    expect(errors).toEqual([]);
  });
});
