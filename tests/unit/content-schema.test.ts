import { describe, expect, it } from 'vitest';
import {
  NOTE_MATURITIES,
  TOPICS,
  essayFrontmatterSchema,
  noteFrontmatterSchema,
} from '../../src/lib/content-schema';

describe('content frontmatter schemas', () => {
  it('exposes canonical topic and note maturity constants', () => {
    expect(TOPICS).toEqual(['CS', 'AI', 'Math']);
    expect(NOTE_MATURITIES).toEqual(['seed', 'budding', 'evergreen']);
  });

  describe('essayFrontmatterSchema', () => {
    const baseEssay = {
      title: 'The Information Geometry of Softmax Attention',
      abstract:
        'Viewing scaled dot-product attention as mirror descent on the probability simplex clarifies temperature scaling.',
      publishedAt: '2026-11-18',
      topics: ['AI', 'Math'],
    };

    it('accepts valid minimal essay frontmatter and applies defaults', () => {
      const parsed = essayFrontmatterSchema.parse(baseEssay);

      expect(parsed.title).toBe(baseEssay.title);
      expect(parsed.abstract).toBe(baseEssay.abstract);
      expect(parsed.publishedAt).toBeInstanceOf(Date);
      expect(parsed.publishedAt.toISOString()).toBe('2026-11-18T00:00:00.000Z');
      expect(parsed.updatedAt).toBeUndefined();
      expect(parsed.topics).toEqual(['AI', 'Math']);
      expect(parsed.tags).toEqual([]);
      expect(parsed.series).toBeUndefined();
      expect(parsed.featured).toBe(false);
      expect(parsed.comments).toBe(true);
      expect(parsed.draft).toBe(false);
    });

    it('accepts Date instances, ISO timestamps, series metadata, and explicit booleans', () => {
      const parsed = essayFrontmatterSchema.parse({
        title: '  Delimited Continuations as a Compiler IR Primitive  ',
        abstract: '  How CPS transformation and stack copying simplify non-local control flow.  ',
        publishedAt: new Date(Date.UTC(2026, 9, 9)),
        updatedAt: '2026-10-21T12:30:00Z',
        topics: ['CS', 'Math'],
        tags: ['compilers', ' type-theory '],
        series: { name: '  Programming Language Notes  ', order: 1 },
        featured: true,
        comments: false,
        draft: true,
      });

      expect(parsed.title).toBe('Delimited Continuations as a Compiler IR Primitive');
      expect(parsed.abstract).toBe(
        'How CPS transformation and stack copying simplify non-local control flow.',
      );
      expect(parsed.publishedAt.toISOString()).toBe('2026-10-09T00:00:00.000Z');
      expect(parsed.updatedAt?.toISOString()).toBe('2026-10-21T12:30:00.000Z');
      expect(parsed.tags).toEqual(['compilers', 'type-theory']);
      expect(parsed.series).toEqual({ name: 'Programming Language Notes', order: 1 });
      expect(parsed.featured).toBe(true);
      expect(parsed.comments).toBe(false);
      expect(parsed.draft).toBe(true);
    });

    it('deduplicates repeated topics while preserving order', () => {
      const parsed = essayFrontmatterSchema.parse({
        ...baseEssay,
        topics: ['Math', 'AI', 'Math'],
      });
      expect(parsed.topics).toEqual(['Math', 'AI']);
    });

    it('rejects missing or whitespace-only title and abstract', () => {
      expect(essayFrontmatterSchema.safeParse({ ...baseEssay, title: '' }).success).toBe(false);
      expect(essayFrontmatterSchema.safeParse({ ...baseEssay, title: '   ' }).success).toBe(false);
      expect(essayFrontmatterSchema.safeParse({ ...baseEssay, abstract: '' }).success).toBe(false);
      expect(essayFrontmatterSchema.safeParse({ ...baseEssay, abstract: '  \t ' }).success).toBe(
        false,
      );
      const { abstract: _omitted, ...withoutAbstract } = baseEssay;
      expect(essayFrontmatterSchema.safeParse(withoutAbstract).success).toBe(false);
    });

    it('rejects empty topics arrays and invalid topic values', () => {
      expect(essayFrontmatterSchema.safeParse({ ...baseEssay, topics: [] }).success).toBe(false);
      expect(essayFrontmatterSchema.safeParse({ ...baseEssay, topics: ['Physics'] }).success).toBe(
        false,
      );
      expect(
        essayFrontmatterSchema.safeParse({ ...baseEssay, topics: ['AI', 'Biology'] }).success,
      ).toBe(false);
    });

    it('rejects malformed dates, impossible calendar dates, non-date primitives, and updatedAt before publishedAt', () => {
      const badDates = [
        'not-a-date',
        '2026-02-30',
        '2026-13-01',
        '11/18/2026',
        '',
        null,
        123456,
        false,
        new Date('invalid'),
      ];

      for (const badDate of badDates) {
        expect(
          essayFrontmatterSchema.safeParse({ ...baseEssay, publishedAt: badDate }).success,
        ).toBe(false);
      }

      expect(
        essayFrontmatterSchema.safeParse({
          ...baseEssay,
          publishedAt: '2026-11-18',
          updatedAt: '2026-11-17',
        }).success,
      ).toBe(false);

      expect(
        essayFrontmatterSchema.safeParse({
          ...baseEssay,
          publishedAt: '2026-11-18',
          updatedAt: '2026-11-18',
        }).success,
      ).toBe(true);
    });

    it('rejects invalid series definitions and blank tag strings', () => {
      expect(
        essayFrontmatterSchema.safeParse({
          ...baseEssay,
          series: { name: 'Geometry', order: 0 },
        }).success,
      ).toBe(false);
      expect(
        essayFrontmatterSchema.safeParse({
          ...baseEssay,
          series: { name: 'Geometry', order: -1 },
        }).success,
      ).toBe(false);
      expect(
        essayFrontmatterSchema.safeParse({
          ...baseEssay,
          series: { name: 'Geometry', order: 1.5 },
        }).success,
      ).toBe(false);
      expect(
        essayFrontmatterSchema.safeParse({
          ...baseEssay,
          series: { name: '   ', order: 1 },
        }).success,
      ).toBe(false);
      expect(essayFrontmatterSchema.safeParse({ ...baseEssay, tags: [''] }).success).toBe(false);
      expect(essayFrontmatterSchema.safeParse({ ...baseEssay, tags: ['   '] }).success).toBe(false);
    });
  });

  describe('noteFrontmatterSchema', () => {
    const baseNote = {
      title: 'A Two-Line Proof of the Variational Representation of KL Divergence',
      excerpt: 'Using the convex conjugate of exp(t) gives the Donsker-Varadhan bound directly.',
      publishedAt: '2026-12-06',
      status: 'evergreen',
      topics: ['Math', 'AI'],
    };

    it('accepts valid minimal notes for each maturity level with defaults', () => {
      for (const status of ['seed', 'budding', 'evergreen'] as const) {
        const parsed = noteFrontmatterSchema.parse({ ...baseNote, status });
        expect(parsed.status).toBe(status);
        expect(parsed.tags).toEqual([]);
        expect(parsed.comments).toBe(true);
        expect(parsed.draft).toBe(false);
        expect(parsed.updatedAt).toBeUndefined();
      }
    });

    it('accepts updatedAt and multiple topics', () => {
      const parsed = noteFrontmatterSchema.parse({
        ...baseNote,
        updatedAt: '2026-12-07',
        tags: ['information-geometry', 'optimization'],
        comments: false,
        draft: true,
      });

      expect(parsed.updatedAt?.toISOString()).toBe('2026-12-07T00:00:00.000Z');
      expect(parsed.tags).toEqual(['information-geometry', 'optimization']);
      expect(parsed.comments).toBe(false);
      expect(parsed.draft).toBe(true);
    });

    it('rejects missing/blank title or excerpt, empty/invalid topics, invalid maturity status, and invalid dates', () => {
      expect(noteFrontmatterSchema.safeParse({ ...baseNote, title: '  ' }).success).toBe(false);
      expect(noteFrontmatterSchema.safeParse({ ...baseNote, excerpt: '' }).success).toBe(false);
      const { excerpt: _omitted, ...withoutExcerpt } = baseNote;
      expect(noteFrontmatterSchema.safeParse(withoutExcerpt).success).toBe(false);

      expect(noteFrontmatterSchema.safeParse({ ...baseNote, topics: [] }).success).toBe(false);
      expect(noteFrontmatterSchema.safeParse({ ...baseNote, topics: ['Systems'] }).success).toBe(
        false,
      );

      expect(noteFrontmatterSchema.safeParse({ ...baseNote, status: 'mature' }).success).toBe(
        false,
      );
      expect(noteFrontmatterSchema.safeParse({ ...baseNote, status: '' }).success).toBe(false);
      const { status: _omittedStatus, ...withoutStatus } = baseNote;
      expect(noteFrontmatterSchema.safeParse(withoutStatus).success).toBe(false);

      expect(
        noteFrontmatterSchema.safeParse({ ...baseNote, publishedAt: '2026-02-29' }).success,
      ).toBe(false);
      expect(
        noteFrontmatterSchema.safeParse({
          ...baseNote,
          publishedAt: '2026-12-06',
          updatedAt: '2026-12-01',
        }).success,
      ).toBe(false);
    });
  });
});
