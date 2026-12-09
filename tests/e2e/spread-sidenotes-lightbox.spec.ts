import { expect, test, type Locator, type Page } from '@playwright/test';

const ESSAY_PATH = '/essays/implicit-bias-sgd/';

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  return errors;
}

async function box(locator: Locator) {
  const b = await locator.boundingBox();
  if (!b) throw new Error('element has no bounding box');
  return b;
}

/** Width of the prose column measured in `ch` of its own font. */
async function proseMeasureInCh(prose: Locator): Promise<number> {
  return prose.evaluate((el) => {
    const probe = document.createElement('span');
    probe.textContent = '0'.repeat(100);
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    el.appendChild(probe);
    const chWidth = probe.getBoundingClientRect().width / 100;
    probe.remove();
    const styles = getComputedStyle(el);
    const contentWidth =
      el.getBoundingClientRect().width -
      parseFloat(styles.paddingLeft) -
      parseFloat(styles.paddingRight);
    return contentWidth / chWidth;
  });
}

test.describe('Essay reading spread — desktop', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('renders sticky TOC, centered prose measure, and non-overlapping margin sidenotes', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto(ESSAY_PATH);

    const toc = page.getByRole('navigation', { name: 'Table of Contents' });
    await expect(toc).toBeVisible();
    const tocLinks = toc.getByRole('link');
    await expect(tocLinks.first()).toHaveText('Stability Thresholds Along Sharp Directions');
    expect(await tocLinks.count()).toBeGreaterThanOrEqual(3);
    await expect(page.getByRole('button', { name: 'Outline' })).toBeHidden();

    const prose = page.locator('[data-prose]');
    const measure = await proseMeasureInCh(prose);
    expect(measure).toBeGreaterThanOrEqual(62);
    expect(measure).toBeLessThanOrEqual(66);

    const proseBox = await box(prose);
    const tocBox = await box(toc);
    expect(tocBox.x + tocBox.width).toBeLessThanOrEqual(proseBox.x);

    const notes = page.locator('[data-sidenote-body]');
    await expect(notes).toHaveCount(3);

    let previousBottom = -Infinity;
    for (let i = 0; i < 3; i++) {
      const note = notes.nth(i);
      await expect(note).toBeVisible();
      await expect(note).toContainText(String(i + 1));
      const noteBox = await box(note);
      expect(noteBox.x).toBeGreaterThanOrEqual(proseBox.x + proseBox.width);
      expect(noteBox.x + noteBox.width).toBeLessThanOrEqual(1440);
      expect(noteBox.y).toBeGreaterThanOrEqual(previousBottom);
      previousBottom = noteBox.y + noteBox.height;
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const markers = page.locator('[data-sidenote-marker]');
    await expect(markers).toHaveText(['1', '2', '3']);

    // Sidenote bodies keep inline Markdown formatting and links.
    await expect(notes.nth(0).locator('em')).toHaveCount(1);
    await expect(notes.nth(1).getByRole('link')).toHaveAttribute('href', /^https?:\/\//);

    // Sticky: after scrolling far down the TOC remains on screen.
    await page.mouse.wheel(0, 1800);
    await expect
      .poll(async () => (await box(toc)).y)
      .toBeGreaterThanOrEqual(0);
    await expect(toc).toBeInViewport();

    expect(errors).toEqual([]);
  });

  test('TOC links navigate to headings and the active link tracks scroll', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(ESSAY_PATH);
    const toc = page.getByRole('navigation', { name: 'Table of Contents' });
    const links = toc.getByRole('link');
    const count = await links.count();

    const last = links.nth(count - 1);
    const lastHref = await last.getAttribute('href');
    await last.click();
    await expect(page).toHaveURL(new RegExp(`${lastHref}$`));
    const target = page.locator(lastHref!);
    await expect(target).toBeInViewport();
    await expect(last).toHaveAttribute('aria-current', 'true');
    await expect(toc.locator('[aria-current="true"]')).toHaveCount(1);

    await page.evaluate(() => window.scrollTo(0, 0));
    const firstHeadingId = (await links.first().getAttribute('href'))!;
    await page.locator(firstHeadingId).evaluate((el) =>
      window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 40),
    );
    await expect(links.first()).toHaveAttribute('aria-current', 'true');
    await expect(last).not.toHaveAttribute('aria-current', 'true');

    expect(errors).toEqual([]);
  });

  test('co-located figure is optimized and opens/closes in a Lightbox', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(ESSAY_PATH);

    const figure = page.locator('[data-prose] img').first();
    await expect(figure).toHaveAttribute('src', /^\/_astro\/.+\.webp$/);
    await expect(figure).toHaveAttribute('width', /\d+/);
    await expect(figure).toHaveAttribute('height', /\d+/);
    await figure.scrollIntoViewIfNeeded();
    expect(await figure.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);

    const trigger = page.getByRole('button', { name: /^Enlarge figure/ });
    await trigger.click();
    const dialog = page.getByRole('dialog', { name: /Figure/ });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img')).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();

    await trigger.click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(8, 8);
    await expect(dialog).toBeHidden();

    expect(errors).toEqual([]);
  });
});

test.describe('Essay reading spread — mobile', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

  test('collapses TOC to an expandable outline and toggles inline sidenotes', async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(ESSAY_PATH);

    await expect(page.getByRole('navigation', { name: 'Table of Contents' })).toBeHidden();
    const outlineToggle = page.getByRole('button', { name: 'Outline' });
    await expect(outlineToggle).toBeVisible();
    await expect(outlineToggle).toHaveAttribute('aria-expanded', 'false');
    const outline = page.getByRole('navigation', { name: 'Outline' });
    await expect(outline).toBeHidden();
    await outlineToggle.click();
    await expect(outline).toBeVisible();
    await expect(outline.getByRole('link').first()).toHaveText(
      'Stability Thresholds Along Sharp Directions',
    );
    await outlineToggle.click();
    await expect(outline).toBeHidden();

    // No horizontal overflow on narrow screens.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    const marker = page.getByRole('button', { name: 'Sidenote 1' });
    const note = page.locator('[data-sidenote-body]').first();
    await expect(note).toBeHidden();
    await expect(marker).toHaveAttribute('aria-expanded', 'false');

    await marker.click();
    await expect(note).toBeVisible();
    await expect(marker).toHaveAttribute('aria-expanded', 'true');
    const prose = await box(page.locator('[data-prose]'));
    const noteBox = await box(note);
    expect(noteBox.x).toBeGreaterThanOrEqual(prose.x);
    expect(noteBox.x + noteBox.width).toBeLessThanOrEqual(prose.x + prose.width + 1);

    await marker.click();
    await expect(note).toBeHidden();
    await expect(marker).toHaveAttribute('aria-expanded', 'false');

    expect(errors).toEqual([]);
  });
});
