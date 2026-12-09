import { expect, test, type Page } from '@playwright/test';
import { SITE_CONFIG } from '../../src/site.config';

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

test.describe('Monograph Folio shell, epigraph indent, and clean About profile', () => {
  test('Home renders masthead, indented epigraph, Warm Paper palette, Lorenz Ex Libris SVG, and clean footer', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);

    const header = page.locator('header');
    await expect(header).toBeVisible();
    await expect(header).toContainText(SITE_CONFIG.title);
    await expect(header).toContainText(SITE_CONFIG.subtitle);

    const mastheadStyles = await header.evaluate((el) => {
      const s = getComputedStyle(el);
      return {
        borderBottomStyle: s.borderBottomStyle,
        borderBottomWidth: parseFloat(s.borderBottomWidth),
      };
    });
    expect(mastheadStyles.borderBottomStyle).toBe('double');
    expect(mastheadStyles.borderBottomWidth).toBeGreaterThanOrEqual(2);

    const navLinks = header.locator('nav a');
    await expect(navLinks).toHaveCount(4);
    await expect(navLinks.nth(0)).toHaveText('Home');
    await expect(navLinks.nth(1)).toHaveText('Essays');
    await expect(navLinks.nth(2)).toHaveText('Notes');
    await expect(navLinks.nth(3)).toHaveText('About');
    await expect(navLinks.nth(0)).toHaveAttribute('aria-current', 'page');

    const epigraph = page.locator('.folio-epigraph');
    await expect(epigraph).toContainText(SITE_CONFIG.author.epigraph.highlight);
    const indentPx = await epigraph.evaluate((el) => parseFloat(getComputedStyle(el).textIndent));
    expect(indentPx).toBeGreaterThan(20);

    const bodyColors = await page.evaluate(() => {
      const s = getComputedStyle(document.body);
      return {
        backgroundColor: s.backgroundColor,
        color: s.color,
      };
    });
    expect(bodyColors.backgroundColor).toBe('rgb(250, 248, 243)');
    expect(bodyColors.color).toBe('rgb(30, 27, 24)');

    const activeNavColor = await navLinks.nth(0).evaluate((el) => getComputedStyle(el).color);
    expect(activeNavColor).toBe('rgb(158, 42, 43)');

    const exLibris = page.locator('svg[aria-label*="Ex Libris"]');
    await expect(exLibris).toBeVisible();
    const box = await exLibris.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThan(50);
    expect(box!.height).toBeGreaterThan(50);
    expect(await exLibris.locator('path').count()).toBeGreaterThanOrEqual(3);
    await expect(exLibris).toContainText(`EX LIBRIS · ${SITE_CONFIG.title.toUpperCase()}`);

    const footer = page.locator('footer.folio-footer');
    await expect(footer).toContainText(`© 2026 ${SITE_CONFIG.author.name}`);
    await expect(footer).not.toContainText(/Monograph Folio/i);

    expect(errors).toEqual([]);
  });

  test('About renders KIT profile facts, interests, tech stack, colophon without placeholder bio, and centralized links', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/');

    const aboutNav = page.locator('header nav a', { hasText: 'About' });
    await aboutNav.click();
    await expect(page).toHaveURL(/\/about\/?$/);
    await expect(aboutNav).toHaveAttribute('aria-current', 'page');

    const article = page.locator('main article');
    await expect(
      article.getByRole('heading', { level: 1, name: `About ${SITE_CONFIG.author.name}` }),
    ).toBeVisible();
    await expect(article).toContainText(SITE_CONFIG.author.role);
    await expect(article).not.toContainText('stray Chinese remark');

    await expect(article.getByRole('region', { name: 'Profile' })).toContainText(
      SITE_CONFIG.author.facts[0].text,
    );
    for (const d of ['CS', 'AI', 'Math']) {
      await expect(article.locator('.folio-interest-tag', { hasText: new RegExp(`^${d}$`) })).toBeVisible();
    }
    await expect(article.getByRole('region', { name: 'Tech Stack' })).toContainText('PyTorch');

    const colophon = article.getByRole('region', { name: 'Colophon' });
    await expect(colophon).toBeVisible();
    await expect(colophon).not.toContainText(/Monograph Folio/i);
    await expect(colophon).toContainText('汉语');
    const specimen = colophon.locator('dl');
    await expect(specimen).toContainText('Newsreader');
    await expect(specimen).toContainText('Inter');
    await expect(specimen).toContainText('JetBrains Mono');
    await expect(specimen).toContainText('Editorial Crimson');

    const links = article.getByRole('navigation', { name: 'Elsewhere' });
    await expect(links.locator(`a[href="${SITE_CONFIG.social.github}"]`)).toBeVisible();
    await expect(links.locator(`a[href="mailto:${SITE_CONFIG.social.email}"]`)).toBeVisible();
    if (SITE_CONFIG.social.x) {
      await expect(links.locator(`a[href="${SITE_CONFIG.social.x}"]`)).toBeVisible();
    }
    if (SITE_CONFIG.social.homepage) {
      await expect(links.locator(`a[href="${SITE_CONFIG.social.homepage}"]`)).toBeVisible();
    }

    const bodyText = await page.locator('body').innerText();
    expect(bodyText).not.toMatch(/\b(views|claps|likes)\b/i);

    expect(errors).toEqual([]);
  });

  test('Essays and Notes routes resolve HTTP 200 with active nav indicators', async ({ page }) => {
    const errors = collectErrors(page);

    const essaysResponse = await page.goto('/essays/');
    expect(essaysResponse?.status()).toBe(200);
    await expect(page.locator('header nav a', { hasText: 'Essays' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Essays');

    const notesResponse = await page.goto('/notes/');
    expect(notesResponse?.status()).toBe(200);
    await expect(page.locator('header nav a', { hasText: 'Notes' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Working Notes');

    expect(errors).toEqual([]);
  });
});
