import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { generateBibtex } from '../../src/lib/bibtex';
import { SITE_CONFIG, buildCanonicalUrl } from '../../src/site.config';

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
  test('build output contains a Pagefind index scoped to published article bodies', () => {
    expect(fs.existsSync(path.join(DIST, 'pagefind', 'pagefind.js'))).toBe(true);
    const essayHtml = fs.readFileSync(
      path.join(DIST, 'essays', 'geometry-of-attention', 'index.html'),
      'utf-8',
    );
    const noteHtml = fs.readFileSync(path.join(DIST, 'notes', 'jensen-gap-kl', 'index.html'), 'utf-8');
    expect(essayHtml).toContain('data-pagefind-body');
    expect(noteHtml).toContain('data-pagefind-body');
    const homeHtml = fs.readFileSync(path.join(DIST, 'index.html'), 'utf-8');
    expect(homeHtml).not.toContain('data-pagefind-body');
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

  test('queries the offline index, shows live hits, excludes drafts, and navigates to the selected entry', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    await page.keyboard.press('ControlOrMeta+k');
    const dialog = page.getByRole('dialog', { name: 'Search' });
    const input = dialog.getByRole('searchbox');

    await input.fill('zqxjvwk');
    await expect(dialog.getByText(/No results/i)).toBeVisible();

    await input.fill('Unpublished Draft Bregman Measure Transport');
    await expect(dialog.getByRole('status')).toHaveText(/result/i);
    await expect(dialog.getByRole('option', { name: /Unpublished/ })).toHaveCount(0);

    await input.fill('Donsker');
    const hit = dialog.getByRole('option', {
      name: /A Two-Line Proof of the Variational Representation of KL Divergence/,
    });
    await expect(hit).toBeVisible();

    await input.fill('softmax attention temperature');
    await expect(
      dialog.getByRole('option', { name: /The Information Geometry of Softmax Attention/ }),
    ).toBeVisible();

    await input.fill('Donsker');
    await expect(hit).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/notes\/jensen-gap-kl\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'A Two-Line Proof of the Variational Representation of KL Divergence',
    );
    expect(errors).toEqual([]);
  });
});

test.describe('BibTeX citation', () => {
  test('Essays render a deterministic @misc citation that copies to the clipboard with feedback', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const errors = collectErrors(page);
    await page.goto('/essays/geometry-of-attention/');

    const cite = page.getByRole('region', { name: /Cite this essay/i });
    await expect(cite).toBeVisible();
    const expected = generateBibtex({
      author: SITE_CONFIG.author.name,
      title: 'The Information Geometry of Softmax Attention',
      publishedAt: new Date('2026-11-18T00:00:00Z'),
      url: buildCanonicalUrl('/essays/geometry-of-attention/'),
    });
    await expect(cite.locator('pre')).toHaveText(expected);

    const copy = cite.getByRole('button', { name: /Copy BibTeX/i });
    await copy.click();
    await expect(cite.getByRole('button', { name: /Copied/i })).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
    expect(errors).toEqual([]);
  });

  test('Notes do not render a BibTeX citation', async ({ page }) => {
    await page.goto('/notes/jensen-gap-kl/');
    await expect(page.getByRole('region', { name: /Cite this essay/i })).toHaveCount(0);
  });
});

test.describe('Giscus comments wrapper', () => {
  test('production build with placeholder config hides setup notice and never loads Giscus', async ({ page }) => {
    const errors = collectErrors(page);
    const giscusRequests: string[] = [];
    page.on('request', (req) => {
      if (req.url().includes('giscus.app')) giscusRequests.push(req.url());
    });

    for (const url of ['/essays/geometry-of-attention/', '/notes/jensen-gap-kl/']) {
      await page.goto(url);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      // Setup instructions are dev-only; public readers see no Discussion section at all.
      await expect(page.getByRole('region', { name: /Discussion/i })).toHaveCount(0);
      await expect(page.locator('body')).not.toContainText(/not configured/i);
      await expect(page.locator('body')).not.toContainText('src/site.config.ts');
      await expect(page.locator('iframe')).toHaveCount(0);
      await expect(page.locator('script[src*="giscus"]')).toHaveCount(0);
    }
    expect(giscusRequests).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('entries with comments: false render no discussion section', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/notes/spectral-norm-lip/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('region', { name: /Discussion/i })).toHaveCount(0);
    expect(errors).toEqual([]);
  });
});
