import fs from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { SITE_CONFIG } from '../../src/site.config';

const DIST = path.resolve(process.cwd(), 'dist');
const SITE_URL = SITE_CONFIG.url.replace(/\/+$/, '');
const SITE_TITLE = SITE_CONFIG.title;
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const DRAFT_TITLES = ['Unpublished Draft: Higher-Order Mirror Descent', 'Unpublished Draft Sketch on Measure Transport'];

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

function readDist(relative: string): Buffer {
  return fs.readFileSync(path.join(DIST, relative));
}

function expectValidOgPng(relative: string): void {
  const png = readDist(relative);
  expect(Array.from(png.subarray(0, 8)), relative).toEqual(PNG_MAGIC);
  expect(png.subarray(12, 16).toString('latin1')).toBe('IHDR');
  expect({ width: png.readUInt32BE(16), height: png.readUInt32BE(20) }).toEqual({ width: 1200, height: 630 });
}

async function parseXml(page: Page, xml: string, mime: 'application/xml') {
  return page.evaluate(
    ({ source, type }) => {
      const doc = new DOMParser().parseFromString(source, type);
      return {
        parseError: doc.getElementsByTagName('parsererror').length > 0,
        root: doc.documentElement.nodeName,
        rows: Array.from(doc.querySelectorAll('item, entry')).map((node) => ({
          title: node.querySelector('title')?.textContent ?? '',
          link: node.querySelector('link')?.getAttribute('href') || node.querySelector('link')?.textContent || '',
          date: node.querySelector('pubDate, published')?.textContent ?? '',
          summary: node.querySelector('description, summary')?.textContent ?? '',
        })),
      };
    },
    { source: xml, type: mime },
  );
}

function publishedSlugs(collection: 'essays' | 'notes'): string[] {
  const dir = path.resolve(process.cwd(), 'src/content', collection);
  return fs
    .readdirSync(dir)
    .filter((file) => /\.mdx?$/.test(file))
    .filter((file) => !/^draft:\s*true\s*$/m.test(fs.readFileSync(path.join(dir, file), 'utf8')))
    .map((file) => file.replace(/\.mdx?$/, ''));
}

test.describe('RSS & Atom feeds and OpenGraph cards', () => {
  for (const feed of [
    { file: 'rss.xml', root: 'rss', contentType: 'xml' },
    { file: 'atom.xml', root: 'feed', contentType: 'xml' },
  ]) {
    test(`/${feed.file} is well-formed, newest-first, and excludes drafts`, async ({ page, request }) => {
      const response = await request.get(`/${feed.file}`);
      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain(feed.contentType);
      const xml = await response.text();

      const parsed = await parseXml(page, xml, 'application/xml');
      expect(parsed.parseError).toBe(false);
      expect(parsed.root).toBe(feed.root);

      const expectedCount = publishedSlugs('essays').length + publishedSlugs('notes').length;
      expect(parsed.rows).toHaveLength(expectedCount);

      const times = parsed.rows.map((row) => new Date(row.date).getTime());
      expect(times.every((time) => Number.isFinite(time))).toBe(true);
      expect([...times].sort((a, b) => b - a)).toEqual(times);

      const titles = parsed.rows.map((row) => row.title);
      expect(titles).toContain('The Information Geometry of Softmax Attention');
      expect(titles).toContain('A Two-Line Proof of the Variational Representation of KL Divergence');
      for (const draft of DRAFT_TITLES) expect(titles).not.toContain(draft);

      for (const row of parsed.rows) {
        expect(row.link).toMatch(new RegExp(`^${SITE_URL}/(essays|notes)/[a-z0-9-]+/$`));
        expect(row.summary.length).toBeGreaterThan(0);
      }
    });
  }

  test('build emits valid 1200x630 PNG cards for the default site and every published entry', () => {
    expectValidOgPng('og/default.png');
    for (const slug of publishedSlugs('essays')) expectValidOgPng(`og/essays/${slug}.png`);
    for (const slug of publishedSlugs('notes')) expectValidOgPng(`og/notes/${slug}.png`);
    expect(fs.existsSync(path.join(DIST, 'og/essays/draft-unreleased-manuscript.png'))).toBe(false);
    expect(fs.existsSync(path.join(DIST, 'og/notes/draft-unreleased-sketch.png'))).toBe(false);
  });

  const metaCases = [
    { route: '/', type: 'website', image: '/og/default.png', title: SITE_TITLE },
    { route: '/about/', type: 'website', image: '/og/default.png', title: `About · ${SITE_TITLE}` },
    {
      route: '/essays/geometry-of-attention/',
      type: 'article',
      image: '/og/essays/geometry-of-attention.png',
      title: `The Information Geometry of Softmax Attention · ${SITE_TITLE}`,
    },
    {
      route: '/notes/jensen-gap-kl/',
      type: 'article',
      image: '/og/notes/jensen-gap-kl.png',
      title: `A Two-Line Proof of the Variational Representation of KL Divergence · ${SITE_TITLE}`,
    },
  ];

  for (const c of metaCases) {
    test(`${c.route} wires feed discovery, og:* and twitter:* tags to its card`, async ({ page, request }) => {
      const errors = collectErrors(page);
      await page.goto(c.route);
      const head = page.locator('head');
      const meta = (selector: string) => head.locator(selector).getAttribute('content');

      await expect(head.locator('link[rel="alternate"][type="application/rss+xml"]')).toHaveAttribute('href', '/rss.xml');
      await expect(head.locator('link[rel="alternate"][type="application/atom+xml"]')).toHaveAttribute('href', '/atom.xml');

      expect(await meta('meta[property="og:title"]')).toBe(c.title);
      expect((await meta('meta[property="og:description"]'))?.length).toBeGreaterThan(0);
      expect(await meta('meta[property="og:type"]')).toBe(c.type);
      expect(await meta('meta[property="og:url"]')).toBe(`${SITE_URL}${c.route}`);
      expect(await meta('meta[property="og:image"]')).toBe(`${SITE_URL}${c.image}`);
      expect(await meta('meta[property="og:image:width"]')).toBe('1200');
      expect(await meta('meta[property="og:image:height"]')).toBe('630');
      expect(await meta('meta[name="twitter:card"]')).toBe('summary_large_image');
      expect(await meta('meta[name="twitter:image"]')).toBe(`${SITE_URL}${c.image}`);

      const card = await request.get(c.image);
      expect(card.status()).toBe(200);
      expect(card.headers()['content-type']).toBe('image/png');
      expect(errors).toEqual([]);
    });
  }

  test('footer and About page expose visible RSS and Atom links', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto('/');
    const footer = page.locator('footer.folio-footer');
    await expect(footer.getByRole('link', { name: 'RSS' })).toHaveAttribute('href', '/rss.xml');
    await expect(footer.getByRole('link', { name: 'Atom' })).toHaveAttribute('href', '/atom.xml');

    await page.goto('/about/');
    const article = page.locator('main article');
    await expect(article.getByRole('link', { name: /RSS/ })).toHaveAttribute('href', '/rss.xml');
    await expect(article.getByRole('link', { name: /Atom/ })).toHaveAttribute('href', '/atom.xml');
    expect(errors).toEqual([]);
  });
});
