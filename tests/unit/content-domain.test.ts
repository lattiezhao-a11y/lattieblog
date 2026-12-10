import { describe, expect, it } from 'vitest';
import {
  aggregateTags,
  calculateReadingTime,
  filterByTopics,
  filterNotes,
  filterNotesByMaturity,
  filterPublished,
  formatIsoDate,
  getEntriesByTag,
  getSeriesNavigation,
  groupSeries,
  normalizeEntrySlug,
  normalizeTagSlug,
  selectSelectedEssays,
  sortByPublishedDesc,
  toRomanNumeral,
  type EssayEntry,
  type NoteEntry,
} from '../../src/lib/content-domain';

function makeEssay(
  id: string,
  overrides: Partial<EssayEntry['data']> = {},
  body = 'Sample essay prose.',
): EssayEntry {
  return {
    id,
    body,
    data: {
      title: `Title for ${id}`,
      abstract: `Abstract for ${id}`,
      publishedAt: new Date(Date.UTC(2026, 10, 1)),
      topics: ['CS'],
      tags: [],
      featured: false,
      comments: true,
      draft: false,
      ...overrides,
    },
  };
}

function makeNote(
  id: string,
  overrides: Partial<NoteEntry['data']> = {},
  body = 'Sample note prose.',
): NoteEntry {
  return {
    id,
    body,
    data: {
      title: `Note ${id}`,
      excerpt: `Excerpt for ${id}`,
      publishedAt: new Date(Date.UTC(2026, 10, 1)),
      status: 'seed',
      topics: ['Math'],
      tags: [],
      comments: true,
      draft: false,
      ...overrides,
    },
  };
}

describe('content domain helpers', () => {
  it('normalizes entry ids into clean route slugs', () => {
    expect(normalizeEntrySlug('geometry-of-attention')).toBe('geometry-of-attention');
    expect(normalizeEntrySlug('/geometry-of-attention/')).toBe('geometry-of-attention');
    expect(normalizeEntrySlug('notes/jensen-gap/index')).toBe('notes/jensen-gap');
    expect(normalizeEntrySlug('single/index')).toBe('single');
  });

  it('excludes draft entries and sorts published entries newest-first deterministically', () => {
    const older = makeEssay('b-older', { publishedAt: new Date(Date.UTC(2026, 7, 1)) });
    const newerA = makeEssay('a-newer', { publishedAt: new Date(Date.UTC(2026, 10, 18)) });
    const newerB = makeEssay('b-newer', { publishedAt: new Date(Date.UTC(2026, 10, 18)) });
    const draft = makeEssay('draft-item', {
      publishedAt: new Date(Date.UTC(2026, 11, 20)),
      draft: true,
    });

    const input = [older, newerB, draft, newerA];
    const published = filterPublished(input);
    expect(published.map((e) => e.id)).toEqual(['b-older', 'b-newer', 'a-newer']);

    const sorted = sortByPublishedDesc(published);
    expect(sorted.map((e) => e.id)).toEqual(['a-newer', 'b-newer', 'b-older']);
    // Must not mutate input array
    expect(published.map((e) => e.id)).toEqual(['b-older', 'b-newer', 'a-newer']);
  });

  it('selects featured published essays first and falls back to all published when none are featured', () => {
    const f1 = makeEssay('f1', { featured: true, publishedAt: new Date(Date.UTC(2026, 8, 1)) });
    const f2 = makeEssay('f2', { featured: true, publishedAt: new Date(Date.UTC(2026, 10, 1)) });
    const fDraft = makeEssay('f-draft', {
      featured: true,
      draft: true,
      publishedAt: new Date(Date.UTC(2026, 11, 1)),
    });
    const nonFeat = makeEssay('non-feat', {
      featured: false,
      publishedAt: new Date(Date.UTC(2026, 11, 5)),
    });

    expect(selectSelectedEssays([f1, nonFeat, fDraft, f2]).map((e) => e.id)).toEqual(['f2', 'f1']);
    expect(selectSelectedEssays([f1, nonFeat, fDraft, f2], 1).map((e) => e.id)).toEqual(['f2']);

    // Fallback when no published essay is featured
    const p1 = makeEssay('p1', { featured: false, publishedAt: new Date(Date.UTC(2026, 6, 1)) });
    const p2 = makeEssay('p2', { featured: false, publishedAt: new Date(Date.UTC(2026, 9, 1)) });
    expect(selectSelectedEssays([p1, fDraft, p2]).map((e) => e.id)).toEqual(['p2', 'p1']);
  });

  it('filters cross-disciplinary entries by single or multiple topics in any/all modes', () => {
    const csOnly = makeEssay('cs-only', { topics: ['CS'] });
    const aiMath = makeEssay('ai-math', { topics: ['AI', 'Math'] });
    const csMath = makeEssay('cs-math', { topics: ['CS', 'Math'] });
    const all = [csOnly, aiMath, csMath];

    expect(filterByTopics(all, []).map((e) => e.id)).toEqual(['cs-only', 'ai-math', 'cs-math']);
    expect(filterByTopics(all, ['AI']).map((e) => e.id)).toEqual(['ai-math']);
    expect(filterByTopics(all, ['Math']).map((e) => e.id)).toEqual(['ai-math', 'cs-math']);
    expect(filterByTopics(all, ['CS']).map((e) => e.id)).toEqual(['cs-only', 'cs-math']);
    expect(filterByTopics(all, ['CS', 'AI'], 'any').map((e) => e.id)).toEqual([
      'cs-only',
      'ai-math',
      'cs-math',
    ]);
    expect(filterByTopics(all, ['CS', 'Math'], 'all').map((e) => e.id)).toEqual(['cs-math']);
  });

  it('filters notes by maturity status and composes with topic filtering while excluding drafts', () => {
    const n1 = makeNote('n1', {
      status: 'evergreen',
      topics: ['Math', 'AI'],
      publishedAt: new Date(Date.UTC(2026, 11, 6)),
    });
    const n2 = makeNote('n2', {
      status: 'budding',
      topics: ['CS', 'AI'],
      publishedAt: new Date(Date.UTC(2026, 10, 29)),
    });
    const n3 = makeNote('n3', {
      status: 'seed',
      topics: ['AI'],
      publishedAt: new Date(Date.UTC(2026, 10, 12)),
    });
    const n4 = makeNote('n4', {
      status: 'evergreen',
      topics: ['CS'],
      publishedAt: new Date(Date.UTC(2026, 9, 30)),
    });
    const draftSeedMath = makeNote('draft-seed', {
      status: 'seed',
      topics: ['Math'],
      draft: true,
      publishedAt: new Date(Date.UTC(2026, 11, 8)),
    });

    const notes = [n4, n2, draftSeedMath, n1, n3];

    expect(filterNotesByMaturity(notes, 'ALL').map((n) => n.id)).toEqual([
      'n4',
      'n2',
      'draft-seed',
      'n1',
      'n3',
    ]);
    expect(filterNotesByMaturity(notes, 'evergreen').map((n) => n.id)).toEqual(['n4', 'n1']);

    expect(filterNotes(notes, { topics: [], status: 'evergreen' }).map((n) => n.id)).toEqual([
      'n1',
      'n4',
    ]);
    expect(filterNotes(notes, { topics: ['CS'], status: 'evergreen' }).map((n) => n.id)).toEqual([
      'n4',
    ]);
    expect(filterNotes(notes, { topics: ['Math'], status: 'seed' })).toEqual([]);
  });

  it('normalizes tags, aggregates tag counts excluding drafts, and looks up entries by tag', () => {
    expect(normalizeTagSlug('  Information Geometry  ')).toBe('information-geometry');
    expect(normalizeTagSlug('Type_Theory & Compilers!')).toBe('type-theory-compilers');

    // Symbol-bearing language tags keep distinct identities.
    expect(normalizeTagSlug('C')).toBe('c');
    expect(normalizeTagSlug('C++')).toBe('c-plus-plus');
    expect(normalizeTagSlug('C#')).toBe('c-sharp');
    expect(normalizeTagSlug('F#')).toBe('f-sharp');
    expect(normalizeTagSlug('.NET')).toBe('dotnet');
    const languageSlugs = ['C', 'C++', 'C#', 'F#'].map(normalizeTagSlug);
    expect(new Set(languageSlugs).size).toBe(languageSlugs.length);

    // Unicode / CJK tags are preserved instead of collapsing to an empty slug.
    expect(normalizeTagSlug('信息几何')).toBe('信息几何');
    expect(normalizeTagSlug('  信息 几何 ')).toBe('信息-几何');
    expect(normalizeTagSlug('Théorie des Catégories')).toBe('théorie-des-catégories');
    expect(normalizeTagSlug('信息几何')).not.toBe(normalizeTagSlug('优化'));

    const e1 = makeEssay('e1', {
      tags: ['Information Geometry', 'transformers'],
      publishedAt: new Date(Date.UTC(2026, 10, 18)),
    });
    const e2 = makeEssay('e2', {
      tags: ['compilers', 'transformers'],
      publishedAt: new Date(Date.UTC(2026, 9, 9)),
    });
    const eDraft = makeEssay('e-draft', {
      tags: ['transformers', 'draft-only'],
      draft: true,
    });
    const n1 = makeNote('n1', {
      tags: ['information-geometry'],
      publishedAt: new Date(Date.UTC(2026, 11, 6)),
    });
    const nDraft = makeNote('n-draft', {
      tags: ['draft-only'],
      draft: true,
    });

    const summaries = aggregateTags([e1, e2, eDraft], [n1, nDraft]);
    expect(summaries.map((s) => ({ slug: s.slug, count: s.totalCount }))).toEqual([
      { slug: 'information-geometry', count: 2 },
      { slug: 'transformers', count: 2 },
      { slug: 'compilers', count: 1 },
    ]);
    expect(summaries.some((s) => s.slug === 'draft-only')).toBe(false);

    const lookup = getEntriesByTag('Information Geometry', [e1, e2, eDraft], [n1, nDraft]);
    expect(lookup?.slug).toBe('information-geometry');
    expect(lookup?.essays.map((e) => e.id)).toEqual(['e1']);
    expect(lookup?.notes.map((n) => n.id)).toEqual(['n1']);
    expect(getEntriesByTag('draft-only', [e1, e2, eDraft], [n1, nDraft])).toBeNull();
  });

  it('groups series deterministically by order and computes prev/next navigation excluding drafts', () => {
    const part2 = makeEssay('part-2', {
      series: { name: 'Geometry of Deep Learning', order: 2 },
      publishedAt: new Date(Date.UTC(2026, 10, 18)),
    });
    const part1 = makeEssay('part-1', {
      series: { name: 'Geometry of Deep Learning', order: 1 },
      publishedAt: new Date(Date.UTC(2026, 7, 27)),
    });
    const part3Draft = makeEssay('part-3-draft', {
      series: { name: 'Geometry of Deep Learning', order: 3 },
      publishedAt: new Date(Date.UTC(2026, 11, 7)),
      draft: true,
    });
    const otherSeries = makeEssay('pl-1', {
      series: { name: 'Programming Language Notes', order: 1 },
      publishedAt: new Date(Date.UTC(2026, 9, 9)),
    });
    const standalone = makeEssay('standalone', {
      publishedAt: new Date(Date.UTC(2026, 6, 14)),
    });

    const allEssays = [part2, part3Draft, standalone, otherSeries, part1];
    const groups = groupSeries(allEssays);

    expect(groups.map((g) => g.name)).toEqual([
      'Geometry of Deep Learning',
      'Programming Language Notes',
    ]);
    expect(groups[0].parts.map((p) => p.id)).toEqual(['part-1', 'part-2']);

    const nav1 = getSeriesNavigation(part1, allEssays);
    expect(nav1).not.toBeNull();
    expect(nav1?.currentOrder).toBe(1);
    expect(nav1?.currentIndex).toBe(0);
    expect(nav1?.totalParts).toBe(2);
    expect(nav1?.prev).toBeNull();
    expect(nav1?.next?.id).toBe('part-2');

    const nav2 = getSeriesNavigation(part2, allEssays);
    expect(nav2?.currentOrder).toBe(2);
    expect(nav2?.currentIndex).toBe(1);
    expect(nav2?.totalParts).toBe(2);
    expect(nav2?.prev?.id).toBe('part-1');
    expect(nav2?.next).toBeNull();

    expect(getSeriesNavigation(standalone, allEssays)).toBeNull();
    expect(getSeriesNavigation(part3Draft, allEssays)).toBeNull();
  });

  it('calculates reading time deterministically while stripping frontmatter, tags, and link URLs', () => {
    const words440 = Array.from({ length: 440 }, (_, i) => `word${i}`).join(' ');
    expect(calculateReadingTime(words440)).toEqual({
      minutes: 2,
      words: 440,
      label: '2 min read',
    });

    const words441 = `${words440} extra`;
    expect(calculateReadingTime(words441)).toEqual({
      minutes: 3,
      words: 441,
      label: '3 min read',
    });

    expect(calculateReadingTime('')).toEqual({
      minutes: 1,
      words: 0,
      label: '1 min read',
    });

    expect(calculateReadingTime('two words', 80)).toEqual({
      minutes: 80,
      words: 2,
      label: '80 min read',
    });

    const noisyMarkdown = [
      '---',
      'title: Ignored Frontmatter',
      'abstract: Many words inside YAML frontmatter should not inflate the reading count at all.',
      '---',
      '',
      'See [attention notes](https://example.com/very/long/url/that/must/not/count/as/extra/words) and <span>four plain text words</span>.',
      '',
      '```python',
      'return x + y',
      '```',
    ].join('\n');

    const cleaned = calculateReadingTime(noisyMarkdown);
    // "See", "attention", "notes", "and", "four", "plain", "text", "words", "return", "x", "y" => 11 words
    expect(cleaned.words).toBe(11);
    expect(cleaned.minutes).toBe(1);
    expect(cleaned.label).toBe('1 min read');

    // CJK characters contribute to reading time without breaking word-based English calculation
    const cjkSample = '汉语'.repeat(300); // 600 CJK chars => > 1 min at ~300 cjk/min
    expect(calculateReadingTime(cjkSample).minutes).toBe(2);
  });

  it('formats Roman numerals and UTC ISO dates cleanly', () => {
    expect(toRomanNumeral(1)).toBe('I');
    expect(toRomanNumeral(2)).toBe('II');
    expect(toRomanNumeral(3)).toBe('III');
    expect(toRomanNumeral(4)).toBe('IV');
    expect(toRomanNumeral(9)).toBe('IX');
    expect(toRomanNumeral(14)).toBe('XIV');

    expect(formatIsoDate(new Date(Date.UTC(2026, 10, 18)))).toBe('2026-11-18');
    expect(formatIsoDate(new Date(Date.UTC(2026, 0, 5)))).toBe('2026-01-05');
  });
});
