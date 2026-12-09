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

test.describe('Dual-track collections, archives, tags, series, and draft exclusion', () => {
  test('Home displays Roman-numeral Selected Essays, 2-column Recent Working Notes, and interactive topic filters', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/');

    const essaysSection = page.getByRole('region', { name: 'Selected Essays' });
    const essayItems = essaysSection.locator('[data-home-essay]');
    await expect(essayItems).toHaveCount(3);
    await expect(essayItems.nth(0)).toContainText('I.');
    await expect(essayItems.nth(0)).toContainText('The Information Geometry of Softmax Attention');
    await expect(essayItems.nth(1)).toContainText('II.');
    await expect(essayItems.nth(1)).toContainText('Delimited Continuations as a Compiler IR Primitive');
    await expect(essayItems.nth(2)).toContainText('III.');
    await expect(essayItems.nth(2)).toContainText(
      'Why Large-Step SGD Prefers Flat Minima Without Regularization',
    );
    await expect(essaysSection).not.toContainText(
      'Region-Based Arena Allocators for Low-Latency Compilers',
    );

    const notesSection = page.getByRole('region', { name: 'Recent Working Notes' });
    const notesGrid = notesSection.locator('[data-notes-grid]');
    const gridCols = await notesGrid.evaluate((el) => {
      const cols = getComputedStyle(el).gridTemplateColumns.trim().split(/\s+/);
      return cols.length;
    });
    expect(gridCols).toBe(2);

    const noteItems = notesSection.locator('[data-home-note]');
    await expect(noteItems).toHaveCount(4);
    await expect(notesSection).toContainText('evergreen');
    await expect(notesSection).toContainText('budding');
    await expect(notesSection).toContainText('seed');

    const topicGroup = page.getByRole('group', { name: 'Filter by topic' });
    await expect(topicGroup.getByRole('button', { name: 'ALL' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    await topicGroup.getByRole('button', { name: 'CS' }).click();
    await expect(topicGroup.getByRole('button', { name: 'CS' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await expect(essaysSection.locator('[data-home-essay]:visible')).toHaveCount(1);
    await expect(essaysSection.locator('[data-home-essay]:visible')).toContainText(
      'Delimited Continuations as a Compiler IR Primitive',
    );
    await expect(notesSection.locator('[data-home-note]:visible')).toHaveCount(2);
    await expect(notesSection).toContainText('Online Softmax Rescaling and SRAM Tiling Invariants');
    await expect(notesSection).toContainText('Van Emde Boas Layouts in 40 Lines of Rust');

    // Clicking the active topic again toggles it off and falls back to ALL.
    await topicGroup.getByRole('button', { name: 'CS' }).click();
    await expect(topicGroup.getByRole('button', { name: 'CS' })).toHaveAttribute('aria-pressed', 'false');
    await expect(topicGroup.getByRole('button', { name: 'ALL' })).toHaveAttribute('aria-pressed', 'true');
    await expect(essaysSection.locator('[data-home-essay]:visible')).toHaveCount(3);
    await expect(notesSection.locator('[data-home-note]:visible')).toHaveCount(4);

    await topicGroup.getByRole('button', { name: 'AI' }).click();
    await expect(essaysSection.locator('[data-home-essay]:visible')).toHaveCount(2);
    await expect(notesSection.locator('[data-home-note]:visible')).toHaveCount(3);

    // Multi-select: AI + Math keeps both active and shows the union.
    await topicGroup.getByRole('button', { name: 'Math' }).click();
    await expect(topicGroup.getByRole('button', { name: 'AI' })).toHaveAttribute('aria-pressed', 'true');
    await expect(topicGroup.getByRole('button', { name: 'Math' })).toHaveAttribute('aria-pressed', 'true');
    await expect(topicGroup.getByRole('button', { name: 'ALL' })).toHaveAttribute('aria-pressed', 'false');
    await expect(essaysSection.locator('[data-home-essay]:visible')).toHaveCount(3);
    await expect(notesSection.locator('[data-home-note]:visible')).toHaveCount(3);

    // Toggling AI off leaves Math alone.
    await topicGroup.getByRole('button', { name: 'AI' }).click();
    await expect(topicGroup.getByRole('button', { name: 'AI' })).toHaveAttribute('aria-pressed', 'false');
    await expect(topicGroup.getByRole('button', { name: 'Math' })).toHaveAttribute('aria-pressed', 'true');
    await expect(essaysSection.locator('[data-home-essay]:visible')).toHaveCount(3);
    await expect(notesSection.locator('[data-home-note]:visible')).toHaveCount(1);
    await expect(notesSection.locator('[data-home-note]:visible')).toContainText(
      'A Two-Line Proof of the Variational Representation of KL Divergence',
    );

    await topicGroup.getByRole('button', { name: 'ALL' }).click();
    await expect(topicGroup.getByRole('button', { name: 'ALL' })).toHaveAttribute('aria-pressed', 'true');
    await expect(topicGroup.getByRole('button', { name: 'Math' })).toHaveAttribute('aria-pressed', 'false');
    await expect(essaysSection.locator('[data-home-essay]:visible')).toHaveCount(3);
    await expect(notesSection.locator('[data-home-note]:visible')).toHaveCount(4);

    // Clicking essay and note links resolves their standalone detail routes
    await essaysSection
      .getByRole('link', { name: 'The Information Geometry of Softmax Attention' })
      .click();
    await expect(page).toHaveURL(/\/essays\/geometry-of-attention\/?$/);

    await page.goto('/');
    await notesSection
      .getByRole('link', {
        name: 'A Two-Line Proof of the Variational Representation of KL Divergence',
      })
      .click();
    await expect(page).toHaveURL(/\/notes\/jensen-gap-kl\/?$/);

    expect(errors).toEqual([]);
  });

  test('Essays archive filters by multi-disciplinary topics, shows Series groupings, and links to tag views', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/essays/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Essays');

    const archiveItems = page.locator('[data-essay-item]');
    await expect(archiveItems).toHaveCount(4);

    const topicGroup = page.getByRole('group', { name: 'Filter by topic' });
    await topicGroup.getByRole('button', { name: 'CS' }).click();
    await expect(page.locator('[data-essay-item]:visible')).toHaveCount(2);
    await expect(page.locator('[data-essay-item]:visible').first()).toContainText(
      'Delimited Continuations as a Compiler IR Primitive',
    );
    await expect(page.locator('[data-essay-item]:visible').last()).toContainText(
      'Region-Based Arena Allocators for Low-Latency Compilers',
    );

    // Re-clicking CS toggles it off (back to ALL).
    await topicGroup.getByRole('button', { name: 'CS' }).click();
    await expect(page.locator('[data-essay-item]:visible')).toHaveCount(4);

    await topicGroup.getByRole('button', { name: 'AI' }).click();
    await expect(page.locator('[data-essay-item]:visible')).toHaveCount(2);

    // AI + Math union
    await topicGroup.getByRole('button', { name: 'Math' }).click();
    await expect(page.locator('[data-essay-item]:visible')).toHaveCount(3);
    await expect(
      page.locator('[data-essay-item]', {
        hasText: 'Region-Based Arena Allocators for Low-Latency Compilers',
      }),
    ).toBeHidden();

    // Adding CS selects every core topic; removing it again hides the CS-only essay.
    await topicGroup.getByRole('button', { name: 'CS' }).click();
    await expect(page.locator('[data-essay-item]:visible')).toHaveCount(4);
    await topicGroup.getByRole('button', { name: 'CS' }).click();
    await expect(page.locator('[data-essay-item]:visible')).toHaveCount(3);

    await topicGroup.getByRole('button', { name: 'ALL' }).click();
    await expect(page.locator('[data-essay-item]:visible')).toHaveCount(4);
    for (const topic of ['CS', 'AI', 'Math']) {
      await expect(topicGroup.getByRole('button', { name: topic })).toHaveAttribute('aria-pressed', 'false');
    }

    // Series groupings show ordered parts and omit draft Part III
    const seriesSection = page.getByRole('region', { name: 'Series' });
    const geometrySeries = seriesSection.locator('[data-series-card]', {
      hasText: 'Geometry of Deep Learning',
    });
    await expect(geometrySeries).toBeVisible();
    const geometryParts = geometrySeries.locator('li');
    await expect(geometryParts).toHaveCount(2);
    await expect(geometryParts.nth(0)).toContainText(
      'Why Large-Step SGD Prefers Flat Minima Without Regularization',
    );
    await expect(geometryParts.nth(1)).toContainText(
      'The Information Geometry of Softmax Attention',
    );
    await expect(geometrySeries).not.toContainText('Higher-Order Mirror Descent');

    // Clicking a tag navigates to its dedicated tag page
    await page.locator('[data-essay-item]').first().getByRole('link', { name: '#optimization' }).click();
    await expect(page).toHaveURL(/\/tags\/optimization\/?$/);

    expect(errors).toEqual([]);
  });

  test('Notes archive filters by topic and maturity status together and links to standalone Note pages', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/notes/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Working Notes');
    await expect(page.locator('[data-note-item]')).toHaveCount(4);

    const topicGroup = page.getByRole('group', { name: 'Filter by topic' });
    const maturityGroup = page.getByRole('group', { name: 'Filter by maturity' });

    await maturityGroup.getByRole('button', { name: 'evergreen' }).click();
    await expect(page.locator('[data-note-item]:visible')).toHaveCount(2);

    await topicGroup.getByRole('button', { name: 'CS' }).click();
    await expect(page.locator('[data-note-item]:visible')).toHaveCount(1);
    await expect(page.locator('[data-note-item]:visible')).toContainText(
      'Van Emde Boas Layouts in 40 Lines of Rust',
    );

    // Math + seed has zero published notes (draft Math/seed note must stay excluded)
    await topicGroup.getByRole('button', { name: 'CS' }).click();
    await topicGroup.getByRole('button', { name: 'Math' }).click();
    await maturityGroup.getByRole('button', { name: 'seed' }).click();
    await expect(maturityGroup.getByRole('button', { name: 'seed' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-note-item]:visible')).toHaveCount(0);
    await expect(page.locator('[data-filter-empty]')).toBeVisible();
    await expect(page.locator('[data-archive-list]')).not.toContainText(
      'Unpublished Draft Sketch on Measure Transport',
    );

    await page.getByRole('button', { name: /Reset filters/i }).click();
    await expect(page.locator('[data-note-item]:visible')).toHaveCount(4);

    // Maturity stays single-select alongside multi-topic selection, and re-clicking toggles it off.
    await topicGroup.getByRole('button', { name: 'AI' }).click();
    await topicGroup.getByRole('button', { name: 'Math' }).click();
    await maturityGroup.getByRole('button', { name: 'evergreen' }).click();
    await expect(page.locator('[data-note-item]:visible')).toHaveCount(1);
    await maturityGroup.getByRole('button', { name: 'budding' }).click();
    await expect(maturityGroup.getByRole('button', { name: 'evergreen' })).toHaveAttribute('aria-pressed', 'false');
    await expect(page.locator('[data-note-item]:visible')).toHaveCount(1);
    await expect(page.locator('[data-note-item]:visible')).toContainText('Online Softmax Rescaling');
    await maturityGroup.getByRole('button', { name: 'budding' }).click();
    await expect(maturityGroup.getByRole('button', { name: 'ALL' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-note-item]:visible')).toHaveCount(3);
    await topicGroup.getByRole('button', { name: 'ALL' }).click();
    await expect(page.locator('[data-note-item]:visible')).toHaveCount(4);

    await page
      .locator('[data-note-item]')
      .getByRole('link', {
        name: 'A Two-Line Proof of the Variational Representation of KL Divergence',
      })
      .click();
    await expect(page).toHaveURL(/\/notes\/jensen-gap-kl\/?$/);

    expect(errors).toEqual([]);
  });

  test('Standalone Essay pages display dates, reading time, and working Series prev/next links', async ({
    page,
  }) => {
    const errors = collectErrors(page);

    // Part I of Geometry of Deep Learning
    await page.goto('/essays/implicit-bias-sgd/');
    await expect(page.locator('header nav a', { hasText: 'Essays' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Why Large-Step SGD Prefers Flat Minima Without Regularization',
    );
    await expect(page.locator('main')).toContainText('Geometry of Deep Learning');
    await expect(page.locator('main')).toContainText('Part I');
    await expect(page.locator('main')).toContainText('2026-08-27');
    await expect(page.locator('main')).toContainText('2026-09-02');
    await expect(page.locator('main')).toContainText(/\d+\s+min read/);

    const seriesNav1 = page.getByRole('navigation', { name: 'Series navigation' });
    await expect(seriesNav1).toBeVisible();
    await expect(seriesNav1.locator('a', { hasText: 'Previous' })).toHaveCount(0);
    const nextLink = seriesNav1.locator('a', {
      hasText: 'The Information Geometry of Softmax Attention',
    });
    await expect(nextLink).toBeVisible();

    await nextLink.click();
    await expect(page).toHaveURL(/\/essays\/geometry-of-attention\/?$/);
    await expect(page.locator('main')).toContainText('Part II');
    await expect(page.locator('main')).toContainText('2026-11-18');
    await expect(page.locator('main')).toContainText('2026-12-04');

    const seriesNav2 = page.getByRole('navigation', { name: 'Series navigation' });
    await expect(
      seriesNav2.locator('a', {
        hasText: 'Why Large-Step SGD Prefers Flat Minima Without Regularization',
      }),
    ).toBeVisible();
    // Draft Part III must not appear as Next
    await expect(seriesNav2.locator('a', { hasText: 'Next' })).toHaveCount(0);
    await expect(seriesNav2).not.toContainText('Higher-Order Mirror Descent');

    // Standalone essay has no Series navigation
    await page.goto('/essays/cache-aware-arena-allocators/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Region-Based Arena Allocators for Low-Latency Compilers',
    );
    await expect(page.getByRole('navigation', { name: 'Series navigation' })).toHaveCount(0);

    expect(errors).toEqual([]);
  });

  test('Standalone Note detail page displays maturity badge, dates, reading time, tags, and prose', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    const response = await page.goto('/notes/jensen-gap-kl/');
    expect(response?.status()).toBe(200);

    await expect(page.locator('header nav a', { hasText: 'Notes' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'A Two-Line Proof of the Variational Representation of KL Divergence',
    );
    await expect(page.locator('main')).toContainText('evergreen');
    await expect(page.locator('main')).toContainText('2026-12-06');
    await expect(page.locator('main')).toContainText('2026-12-07');
    await expect(page.locator('main')).toContainText(/\d+\s+min read/);
    await expect(page.locator('main')).toContainText('Fenchel');
    await expect(page.locator('main a[href="/tags/information-geometry/"]')).toBeVisible();

    expect(errors).toEqual([]);
  });

  test('Tag index and Tag detail views group published Essays and Notes sharing a tag', async ({
    page,
  }) => {
    const errors = collectErrors(page);
    await page.goto('/tags/');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tags');
    await expect(page.locator('main a[href="/tags/optimization/"]')).toBeVisible();
    await expect(page.locator('main a[href="/tags/transformers/"]')).toBeVisible();
    await expect(page.locator('main')).not.toContainText('draft-only-essay-tag');
    await expect(page.locator('main')).not.toContainText('draft-only-note-tag');

    await page.locator('main a[href="/tags/transformers/"]').click();
    await expect(page).toHaveURL(/\/tags\/transformers\/?$/);
    await expect(page.locator('main')).toContainText(
      'The Information Geometry of Softmax Attention',
    );
    await expect(page.locator('main')).toContainText(
      'Online Softmax Rescaling and SRAM Tiling Invariants',
    );

    expect(errors).toEqual([]);
  });

  test('Entries marked draft: true are completely excluded from built output and routes, and pages ship zero React islands', async ({
    page,
  }) => {
    const errors = collectErrors(page);

    const forbiddenPaths = [
      'dist/essays/draft-unreleased-manuscript',
      'dist/essays/draft-unreleased-manuscript.html',
      'dist/notes/draft-unreleased-sketch',
      'dist/notes/draft-unreleased-sketch.html',
      'dist/tags/draft-only-essay-tag',
      'dist/tags/draft-only-note-tag',
    ];
    for (const relPath of forbiddenPaths) {
      expect(fs.existsSync(path.resolve(process.cwd(), relPath))).toBe(false);
    }

    const draftRoutes = [
      '/essays/draft-unreleased-manuscript/',
      '/notes/draft-unreleased-sketch/',
      '/tags/draft-only-essay-tag/',
      '/tags/draft-only-note-tag/',
    ];
    for (const route of draftRoutes) {
      const res = await page.request.get(route);
      expect(res.status()).toBe(404);
    }

    for (const route of ['/', '/essays/', '/notes/', '/tags/', '/tags/optimization/']) {
      await page.goto(route);
      const text = await page.locator('body').innerText();
      expect(text).not.toContain('Unpublished Draft: Higher-Order Mirror Descent');
      expect(text).not.toContain('Unpublished Draft Sketch on Measure Transport');
      expect(text).not.toContain('draft-only-essay-tag');
      expect(text).not.toContain('draft-only-note-tag');
    }

    const zeroJsHtmlFiles = [
      'dist/index.html',
      'dist/essays/index.html',
      'dist/notes/index.html',
      // geometry-of-attention intentionally hydrates the Softmax island; every other page stays zero-JS.
      'dist/essays/cache-aware-arena-allocators/index.html',
      'dist/essays/implicit-bias-sgd/index.html',
      'dist/notes/jensen-gap-kl/index.html',
      'dist/tags/index.html',
      'dist/tags/optimization/index.html',
    ];
    for (const relPath of zeroJsHtmlFiles) {
      const fullPath = path.resolve(process.cwd(), relPath);
      expect(fs.existsSync(fullPath)).toBe(true);
      const html = fs.readFileSync(fullPath, 'utf-8');
      expect(html).not.toContain('react-dom');
      expect(html).not.toContain('astro-island');
    }

    expect(errors).toEqual([]);
  });
});
