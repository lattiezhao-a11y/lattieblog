import { describe, expect, it } from 'vitest';
import {
  buildAtomFeed,
  buildFeedItems,
  buildRssFeed,
} from '../../src/lib/feeds';
import type { EssayEntry, NoteEntry } from '../../src/lib/content-domain';

const SITE = {
  title: 'Lattie',
  description: 'Personal academic publication.',
  url: 'https://lattie.example.com',
  authorName: 'Lattie',
};

function essay(id: string, publishedAt: string, extra: Partial<EssayEntry['data']> = {}): EssayEntry {
  return {
    id,
    data: {
      title: `Essay ${id}`,
      abstract: `Abstract of ${id} & <friends>`,
      publishedAt: new Date(publishedAt),
      topics: ['AI'],
      tags: [],
      featured: false,
      comments: true,
      draft: false,
      ...extra,
    },
  };
}

function note(id: string, publishedAt: string, extra: Partial<NoteEntry['data']> = {}): NoteEntry {
  return {
    id,
    data: {
      title: `Note ${id}`,
      excerpt: `Excerpt of ${id}`,
      publishedAt: new Date(publishedAt),
      topics: ['Math'],
      tags: [],
      status: 'seed',
      draft: false,
      ...extra,
    } as NoteEntry['data'],
  };
}

const essays = [
  essay('old-essay', '2026-01-10T00:00:00Z'),
  essay('hidden-essay', '2026-12-01T00:00:00Z', { draft: true }),
  essay('new-essay', '2026-06-01T00:00:00Z'),
];
const notes = [
  note('mid-note', '2026-03-05T00:00:00Z'),
  note('hidden-note', '2026-11-30T00:00:00Z', { draft: true }),
];

describe('buildFeedItems', () => {
  it('merges essays and notes newest-first, excludes drafts, and resolves canonical links', () => {
    const items = buildFeedItems(essays, notes, SITE.url);
    expect(items.map((item) => item.link)).toEqual([
      'https://lattie.example.com/essays/new-essay/',
      'https://lattie.example.com/notes/mid-note/',
      'https://lattie.example.com/essays/old-essay/',
    ]);
    expect(items[0]).toMatchObject({
      title: 'Essay new-essay',
      summary: 'Abstract of new-essay & <friends>',
      track: 'essay',
    });
    expect(items[1]).toMatchObject({ summary: 'Excerpt of mid-note', track: 'note' });
  });
});

describe('buildRssFeed', () => {
  it('produces RSS 2.0 XML with escaped text and RFC-822 dates', () => {
    const xml = buildRssFeed(buildFeedItems(essays, notes, SITE.url), SITE);
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<rss version="2.0"');
    expect(xml).toContain('<atom:link href="https://lattie.example.com/rss.xml" rel="self" type="application/rss+xml"/>');
    expect(xml).toContain('<description>Abstract of new-essay &amp; &lt;friends&gt;</description>');
    expect(xml).toContain('<pubDate>Mon, 01 Jun 2026 00:00:00 GMT</pubDate>');
    expect(xml).toContain('<guid isPermaLink="true">https://lattie.example.com/notes/mid-note/</guid>');
    expect(xml.match(/<item>/g)).toHaveLength(3);
    expect(xml).not.toContain('hidden');
  });
});

describe('buildAtomFeed', () => {
  it('produces Atom 1.0 XML with ISO-8601 timestamps and the newest entry as feed updated', () => {
    const xml = buildAtomFeed(buildFeedItems(essays, notes, SITE.url), SITE);
    expect(xml).toContain('<feed xmlns="http://www.w3.org/2005/Atom">');
    expect(xml).toContain('<link href="https://lattie.example.com/atom.xml" rel="self" type="application/atom+xml"/>');
    expect(xml).toContain('<updated>2026-06-01T00:00:00.000Z</updated>');
    expect(xml).toContain('<id>https://lattie.example.com/essays/new-essay/</id>');
    expect(xml).toContain('<summary type="text">Abstract of new-essay &amp; &lt;friends&gt;</summary>');
    expect(xml.match(/<entry>/g)).toHaveLength(3);
    expect(xml).not.toContain('hidden');
  });
});

import { buildCardTree, getOgBranding, getOgImagePath, renderOgCard } from '../../src/lib/og-card';
import { SITE_CONFIG } from '../../src/site.config';

function readPngSize(png: Uint8Array): { width: number; height: number } {
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  return { width: view.getUint32(16), height: view.getUint32(20) };
}

describe('getOgImagePath', () => {
  it('maps the site default and each track entry to its static card path', () => {
    expect(getOgImagePath()).toBe('/og/default.png');
    expect(getOgImagePath('essay', 'geometry-of-attention')).toBe('/og/essays/geometry-of-attention.png');
    expect(getOgImagePath('note', 'jensen-gap-kl')).toBe('/og/notes/jensen-gap-kl.png');
  });
});

describe('renderOgCard', () => {
  it('renders a 1200x630 PNG from local fonts', async () => {
    const png = await renderOgCard({
      title: 'The Information Geometry of Softmax Attention',
      eyebrow: 'Essay',
      topics: ['AI', 'Math'],
    });
    expect(Array.from(png.slice(0, 8))).toEqual([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    expect(String.fromCharCode(...png.slice(12, 16))).toBe('IHDR');
    expect(readPngSize(png)).toEqual({ width: 1200, height: 630 });
  }, 30_000);
});

describe('OG card branding', () => {
  it('derives masthead and Ex Libris text from SITE_CONFIG.title by default', () => {
    const upper = SITE_CONFIG.title.toUpperCase();
    expect(getOgBranding()).toEqual({ masthead: upper, emblem: `EX LIBRIS · ${upper}` });
  });

  it('propagates a custom site title into the card tree with no hardcoded brand', () => {
    const tree = JSON.stringify(buildCardTree({ title: 'A Note', eyebrow: 'Essay', siteTitle: 'Marginalia' }));
    expect(tree).toContain('"MARGINALIA"');
    expect(tree).toContain('EX LIBRIS · MARGINALIA');
    expect(tree).not.toContain('LATTIE');
  });
});
