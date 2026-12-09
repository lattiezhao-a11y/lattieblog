import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';

const SHOWCASE = '/essays/delimited-continuations-ir/';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

test.describe('Academic MDX authoring pipeline', () => {
  test('KaTeX renders inline + numbered display math at build time with self-hosted fonts', async ({ page }) => {
    const errors = collectErrors(page);
    const requests: string[] = [];
    page.on('request', (req) => requests.push(req.url()));

    await page.goto(SHOWCASE);
    await page.waitForLoadState('networkidle');

    const prose = page.locator('.folio-article-prose');
    expect(await prose.locator('.katex').count()).toBeGreaterThanOrEqual(3);
    await expect(prose.locator('.katex-display').first()).toBeVisible();
    await expect(prose.locator('.katex-display .tag').first()).toContainText('1');
    // No raw TeX delimiters survive in visible prose.
    const visibleText = await prose.evaluate((el) => {
      const clone = el.cloneNode(true) as HTMLElement;
      clone.querySelectorAll('.katex-mathml, pre, .mermaid-figure').forEach((n) => n.remove());
      return clone.textContent ?? '';
    });
    expect(visibleText).not.toContain('$');

    const katexFonts = await page.evaluate(async () => {
      await document.fonts.ready;
      return Array.from(document.fonts)
        .filter((f) => f.status === 'loaded' && f.family.includes('KaTeX'))
        .map((f) => f.family);
    });
    expect(katexFonts.length).toBeGreaterThan(0);

    const origin = new URL(page.url()).origin;
    for (const url of requests) expect(new URL(url).origin).toBe(origin);
    expect(errors).toEqual([]);
  });

  test('Shiki code cards: dual theme, filename header, line numbers, focal lines, and Copy feedback', async ({
    page,
    context,
  }) => {
    const errors = collectErrors(page);
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(SHOWCASE);

    const card = page.locator('figure.code-card', { has: page.locator('.code-title') }).first();
    await expect(card.locator('.code-title')).toHaveText('lower_handlers.py');
    await expect(card.locator('.code-lang')).toHaveText('python');
    await expect(card.locator('pre')).toHaveAttribute('data-line-numbers', '');
    expect(await card.locator('.line.highlighted').count()).toBeGreaterThanOrEqual(1);

    const token = card.locator('pre .line span[style]').first();
    const lightColor = await token.evaluate((el) => getComputedStyle(el).color);
    await page.locator('[data-theme-toggle]').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const darkColor = await token.evaluate((el) => getComputedStyle(el).color);
    expect(darkColor).not.toBe(lightColor);

    const copy = card.getByRole('button', { name: /copy/i });
    await expect(copy).toHaveText('Copy');
    await copy.click();
    await expect(copy).toHaveText(/Copied/);
    const clipboard = await page.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toContain('def lower_handler(');
    expect(clipboard).not.toMatch(/^\s*1\s/);
    expect(errors).toEqual([]);
  });

  test('academic environments render with labels and a QED tombstone', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(SHOWCASE);
    const prose = page.locator('.folio-article-prose');

    for (const kind of ['definition', 'theorem', 'lemma', 'remark']) {
      const env = prose.locator(`[data-env="${kind}"]`).first();
      await expect(env).toBeVisible();
      await expect(env.locator('.academic-env-label')).toContainText(new RegExp(kind, 'i'));
    }
    await expect(prose.locator('[data-env="theorem"] .academic-env-label').first()).toContainText('Theorem 1');
    const proof = prose.locator('[data-env="proof"]').first();
    await expect(proof.locator('.academic-env-label')).toHaveText('Proof of Theorem 1.');
    await expect(proof.locator('.qed')).toHaveText('∎');

    const borderColor = await prose
      .locator('[data-env="theorem"]')
      .first()
      .evaluate((el) => getComputedStyle(el).borderLeftColor);
    expect(borderColor).toBe('rgb(158, 42, 43)');
    expect(errors).toEqual([]);
  });

  test('Obsidian callouts become editorial callout boxes', async ({ page }) => {
    await page.goto(SHOWCASE);
    const prose = page.locator('.folio-article-prose');
    for (const kind of ['note', 'intuition', 'warning', 'tip']) {
      const callout = prose.locator(`aside.callout[data-callout="${kind}"]`);
      await expect(callout).toBeVisible();
      await expect(callout.locator('.callout-title')).not.toBeEmpty();
    }
    await expect(prose).not.toContainText('[!');
  });

  test('Mermaid renders an inline SVG that re-themes on Warm Paper ↔ Warm Ink toggle', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(SHOWCASE);
    const figure = page.locator('.mermaid-figure').first();
    const svg = figure.locator('svg');
    await expect(svg).toBeVisible({ timeout: 15_000 });
    await expect(figure.locator('.mermaid-source')).toBeHidden();
    await expect(figure).toHaveAttribute('data-mermaid-theme', 'light');

    const nodeFill = () => svg.locator('.node rect, .node polygon').first().evaluate((el) => getComputedStyle(el).fill);
    const lightFill = await nodeFill();
    await page.locator('[data-theme-toggle]').click();
    await expect(figure).toHaveAttribute('data-mermaid-theme', 'dark');
    await expect(svg).toBeVisible();
    expect(await nodeFill()).not.toBe(lightFill);
    expect(errors).toEqual([]);
  });

  test('Mermaid and React runtimes are not shipped to pages without diagrams or islands', async ({ page }) => {
    const scripts: string[] = [];
    page.on('request', (req) => {
      if (req.resourceType() === 'script') scripts.push(req.url());
    });
    await page.goto('/essays/cache-aware-arena-allocators/');
    await page.waitForLoadState('networkidle');
    expect(scripts.filter((s) => /mermaid|react/i.test(s))).toEqual([]);

    const html = fs.readFileSync(path.resolve('dist/essays/delimited-continuations-ir/index.html'), 'utf-8');
    expect(html).not.toContain('astro-island');
    expect(html).not.toContain('cdn.jsdelivr');
  });
});
