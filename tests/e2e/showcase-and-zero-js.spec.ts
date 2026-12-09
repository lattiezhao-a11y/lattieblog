import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Locator, type Page } from '@playwright/test';
import { SITE_CONFIG } from '../../src/site.config';

const ESSAY = '/essays/geometry-of-attention/';
const NOTE = '/notes/jensen-gap-kl/';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

async function readWidget(widget: Locator) {
  const percents = await widget.locator('[data-softmax-percent]').allInnerTexts();
  // Declared (target) heights: the CSS transition would otherwise be sampled mid-animation.
  const heights = await widget
    .locator('[data-softmax-bar]')
    .evaluateAll((bars) => bars.map((b) => parseFloat((b as HTMLElement).style.height)));
  const entropyText = await widget.getByLabel('Shannon entropy H(p)').innerText();
  const entropy = Number(entropyText.match(/[\d.]+/)?.[0]);
  return { percents, heights, entropy };
}

test.describe('Featured Essay showcase — every authoring primitive', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('renders KaTeX, environments, sidenotes, callout, Shiki, Mermaid, figure, and citation', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto(ESSAY);
    const prose = page.locator('.folio-article-prose');

    // KaTeX: inline + numbered display equations, no raw TeX.
    expect(await prose.locator('.katex').count()).toBeGreaterThanOrEqual(6);
    const tags = prose.locator('.katex-display .tag');
    expect(await tags.count()).toBeGreaterThanOrEqual(2);
    await expect(tags.first()).toContainText('1');
    await expect(tags.nth(1)).toContainText('2');

    // Academic environments.
    for (const kind of ['definition', 'theorem', 'proof', 'remark']) {
      await expect(prose.locator(`[data-env="${kind}"]`).first()).toBeVisible();
    }
    await expect(prose.locator('[data-env="proof"] .qed').first()).toHaveText('∎');

    // Numbered Tufte sidenotes in the margin.
    const markers = page.locator('[data-sidenote-marker]');
    expect(await markers.count()).toBeGreaterThanOrEqual(2);
    await expect(markers.first()).toHaveText('1');
    await expect(page.locator('[data-sidenote-body]').first()).toBeVisible();

    // Obsidian intuition callout.
    const callout = prose.locator('aside.callout[data-callout="intuition"]');
    await expect(callout).toBeVisible();
    await expect(callout.locator('.callout-title')).not.toBeEmpty();
    await expect(prose).not.toContainText('[!');

    // Shiki code card with filename, line numbers, highlighted lines, copy button.
    const card = page.locator('figure.code-card', { has: page.locator('.code-title') }).first();
    await expect(card.locator('.code-title')).toHaveText('attention_entropy.py');
    await expect(card.locator('pre')).toHaveAttribute('data-line-numbers', '');
    expect(await card.locator('.line.highlighted').count()).toBe(2);
    await expect(card.getByRole('button', { name: /copy/i })).toBeVisible();

    // Mermaid diagram renders an SVG.
    const mermaid = page.locator('.mermaid-figure').first();
    await expect(mermaid.locator('svg')).toBeVisible({ timeout: 15_000 });

    // Co-located optimized figure opens in the Lightbox.
    const figure = prose.locator('img').first();
    await expect(figure).toHaveAttribute('src', /^\/_astro\/.+\.webp$/);
    await figure.scrollIntoViewIfNeeded();
    expect(await figure.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await page.getByRole('button', { name: /^Enlarge figure/ }).first().click();
    const dialog = page.getByRole('dialog', { name: /Figure/ });
    await expect(dialog).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // BibTeX citation.
    await expect(page.getByRole('region', { name: /Cite this essay/i }).locator('pre')).toContainText(
      'The Information Geometry of Softmax Attention',
    );

    expect(errors).toEqual([]);
  });

  test('Softmax island hydrates and the temperature slider updates bars, percentages, and H(p) live', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto(ESSAY);

    const widget = page.getByRole('group', { name: /Attention simplex & entropy/i });
    await widget.scrollIntoViewIfNeeded();
    await expect(page.locator('astro-island:not([ssr])')).toHaveCount(1);

    const slider = widget.getByRole('slider', { name: /Softmax temperature/i });
    await expect(slider).toHaveAttribute('min', '0.2');
    await expect(slider).toHaveAttribute('max', '3');
    await expect(slider).toHaveAttribute('step', '0.05');
    await expect(widget.locator('[data-softmax-bar]')).toHaveCount(5);
    await expect(widget.getByLabel('Temperature τ')).toContainText('1.00');

    const initial = await readWidget(widget);
    expect(initial.entropy).toBeGreaterThan(0);

    // Drag the thumb all the way left → sharp distribution, low entropy.
    const box = (await slider.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await page.mouse.move(box.x - 20, box.y + box.height / 2, { steps: 8 });
    await page.mouse.up();
    await expect(widget.getByLabel('Temperature τ')).toContainText('0.20');
    const sharp = await readWidget(widget);
    expect(sharp.entropy).toBeLessThan(initial.entropy);
    expect(sharp.percents).not.toEqual(initial.percents);
    expect(sharp.heights[0]).toBeGreaterThan(initial.heights[0]);
    expect(sharp.heights[4]).toBeLessThanOrEqual(initial.heights[4]);

    // Keyboard / programmatic adjustment to the hot end → near-uniform, high entropy.
    await slider.fill('3');
    await expect(widget.getByLabel('Temperature τ')).toContainText('3.00');
    const hot = await readWidget(widget);
    expect(hot.entropy).toBeGreaterThan(initial.entropy);
    expect(hot.entropy).toBeLessThanOrEqual(Math.log(5) + 1e-9);
    expect(hot.heights[0]).toBeLessThan(initial.heights[0]);

    await slider.focus();
    await page.keyboard.press('ArrowLeft');
    await expect(widget.getByLabel('Temperature τ')).toContainText('2.95');

    expect(errors).toEqual([]);
  });
});

test.describe('Working Note showcase', () => {
  test('renders maturity badge, KaTeX, callout, and calm CJK serif fallback', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(NOTE);
    const main = page.locator('main');
    await expect(main).toContainText('evergreen');
    await expect(main).toContainText('Fenchel');

    const prose = page.locator('[data-pagefind-body]');
    expect(await prose.locator('.katex').count()).toBeGreaterThanOrEqual(3);
    await expect(prose.locator('.katex-display').first()).toBeVisible();
    await expect(prose.locator('aside.callout').first()).toBeVisible();
    await expect(prose).not.toContainText('[!');

    const cjk = prose.locator('[lang="zh"]').first();
    await expect(cjk).toBeVisible();
    await expect(cjk).toContainText(/[一-鿿]/);
    const font = await cjk.evaluate((el) => getComputedStyle(el).fontFamily);
    expect(font).toMatch(/Newsreader/);
    expect(font).toMatch(/Noto Serif SC|Songti SC/);
    expect(font).not.toMatch(/sans-serif\s*$/);

    expect(errors).toEqual([]);
  });
});

test.describe('About template', () => {
  test('presents bio, profile facts, interests, tech stack, typographic colophon, and centralized links', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/about/');
    const article = page.locator('main article');
    await expect(article.getByRole('heading', { level: 1 })).toHaveText(`About ${SITE_CONFIG.author.name}`);
    await expect(article).toContainText(SITE_CONFIG.author.role);
    await expect(article.getByRole('region', { name: 'Profile' })).toContainText(SITE_CONFIG.author.facts[0].text);
    for (const d of ['CS', 'AI', 'Math']) {
      await expect(article.locator('.folio-interest-tag', { hasText: new RegExp(`^${d}$`) })).toBeVisible();
    }
    await expect(article.getByRole('region', { name: 'Tech Stack' })).toContainText('PyTorch');
    const colophon = article.getByRole('region', { name: 'Colophon' });
    await expect(colophon).toContainText('Monograph Folio');
    const specimen = colophon.locator('dl');
    await expect(specimen).toContainText('Newsreader');
    await expect(specimen).toContainText('Inter');
    await expect(specimen).toContainText('JetBrains Mono');
    await expect(specimen).toContainText('Editorial Crimson');
    const links = article.getByRole('navigation', { name: 'Elsewhere' });
    for (const name of [/GitHub/, /RSS/, /Atom/]) {
      await expect(links.getByRole('link', { name })).toBeVisible();
    }
    if (SITE_CONFIG.social.homepage) {
      await expect(links.getByRole('link', { name: /Aero Garden/ })).toBeVisible();
    }
    if (SITE_CONFIG.social.x) {
      await expect(links.getByRole('link', { name: /X \/ Twitter/ })).toBeVisible();
    }
    expect(errors).toEqual([]);
  });
});

test.describe('Zero-JS guarantee', () => {
  const nonInteractive = [
    'dist/notes/jensen-gap-kl/index.html',
    'dist/about/index.html',
    'dist/essays/cache-aware-arena-allocators/index.html',
    'dist/essays/implicit-bias-sgd/index.html',
    'dist/index.html',
    'dist/essays/index.html',
    'dist/notes/index.html',
  ];

  for (const rel of nonInteractive) {
    test(`${rel} ships no React/framework island runtime`, () => {
      const html = fs.readFileSync(path.resolve(process.cwd(), rel), 'utf-8');
      expect(html).not.toContain('react-dom');
      expect(html).not.toContain('astro-island');
      expect(html).not.toContain('@astrojs/react');
      expect(html).not.toMatch(/component-url=/);
    });
  }

  test('only the interactive essay carries the island, and non-interactive pages request no React chunks', async ({
    page,
  }) => {
    const essayHtml = fs.readFileSync(path.resolve('dist/essays/geometry-of-attention/index.html'), 'utf-8');
    expect(essayHtml).toContain('astro-island');
    expect(essayHtml).toMatch(/client="visible"/);

    const scripts: string[] = [];
    page.on('request', (req) => {
      if (req.resourceType() === 'script') scripts.push(req.url());
    });
    for (const route of [NOTE, '/about/', '/']) {
      await page.goto(route);
      await page.waitForLoadState('networkidle');
    }
    expect(scripts.filter((s) => /react|client\.[\w-]+\.js/i.test(s))).toEqual([]);
  });
});
