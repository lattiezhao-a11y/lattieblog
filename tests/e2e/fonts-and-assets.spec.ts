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

test.describe('Self-hosted fonts, CJK fallback, and static output invariants', () => {
  test('loads only same-origin resources and bundles Newsreader, Inter, and JetBrains Mono locally', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    const requestUrls: string[] = [];
    const woff2Statuses: Array<{ url: string; status: number }> = [];

    page.on('request', (req) => {
      requestUrls.push(req.url());
    });
    page.on('response', (res) => {
      if (res.url().endsWith('.woff2')) {
        woff2Statuses.push({ url: res.url(), status: res.status() });
      }
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => document.fonts.ready);

    const origin = new URL(page.url()).origin;
    expect(requestUrls.length).toBeGreaterThan(0);
    for (const reqUrl of requestUrls) {
      expect(new URL(reqUrl).origin).toBe(origin);
    }

    expect(woff2Statuses.length).toBeGreaterThanOrEqual(3);
    for (const fontRes of woff2Statuses) {
      expect(fontRes.status).toBe(200);
    }

    const loadedFamilies = await page.evaluate(async () => {
      await document.fonts.ready;
      return Array.from(document.fonts)
        .filter((f) => f.status === 'loaded')
        .map((f) => f.family.replace(/^["']|["']$/g, ''));
    });

    expect(loadedFamilies).toContain('Newsreader');
    expect(loadedFamilies).toContain('Inter');
    expect(loadedFamilies).toContain('JetBrains Mono');

    const bodyFontFamily = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    expect(bodyFontFamily).toContain('Newsreader');
    expect(bodyFontFamily).toContain('Songti SC');
    expect(bodyFontFamily).toContain('Noto Serif SC');

    await page.goto('/about/');
    await page.waitForLoadState('networkidle');
    const aboutOrigins = requestUrls.map((u) => new URL(u).origin);
    expect(aboutOrigins.every((o) => o === origin)).toBe(true);

    expect(errors).toEqual([]);
  });

  test('static HTML pages omit external Google Fonts links and unnecessary React runtime scripts', () => {
    const pagesToCheck = [
      'dist/index.html',
      'dist/about/index.html',
      'dist/essays/index.html',
      'dist/notes/index.html',
    ];

    for (const relPath of pagesToCheck) {
      const fullPath = path.resolve(process.cwd(), relPath);
      expect(fs.existsSync(fullPath)).toBe(true);
      const html = fs.readFileSync(fullPath, 'utf-8');

      expect(html).not.toContain('fonts.googleapis.com');
      expect(html).not.toContain('fonts.gstatic.com');
      expect(html).not.toContain('react-dom');
      expect(html).not.toContain('astro-island');
    }
  });
});
