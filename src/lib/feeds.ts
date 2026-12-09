import type { Topic } from './content-schema';
import {
  filterPublished,
  normalizeEntrySlug,
  type EssayEntry,
  type NoteEntry,
} from './content-domain';

export type FeedTrack = 'essay' | 'note';

export interface FeedItem {
  title: string;
  summary: string;
  link: string;
  track: FeedTrack;
  topics: readonly Topic[];
  publishedAt: Date;
  updatedAt: Date;
}

export interface FeedSite {
  title: string;
  description: string;
  url: string;
  authorName: string;
}

function trimBase(url: string): string {
  return url.replace(/\/+$/, '');
}

function entryLink(siteUrl: string, section: 'essays' | 'notes', id: string): string {
  return `${trimBase(siteUrl)}/${section}/${normalizeEntrySlug(id)}/`;
}

/**
 * Merges published Essays and Notes into one newest-first syndication list, excluding drafts.
 */
export function buildFeedItems(
  essays: readonly EssayEntry[],
  notes: readonly NoteEntry[],
  siteUrl: string,
): FeedItem[] {
  const essayItems = filterPublished(essays).map(
    (entry): FeedItem => ({
      title: entry.data.title,
      summary: entry.data.abstract,
      link: entryLink(siteUrl, 'essays', entry.id),
      track: 'essay',
      topics: entry.data.topics,
      publishedAt: entry.data.publishedAt,
      updatedAt: entry.data.updatedAt ?? entry.data.publishedAt,
    }),
  );
  const noteItems = filterPublished(notes).map(
    (entry): FeedItem => ({
      title: entry.data.title,
      summary: entry.data.excerpt,
      link: entryLink(siteUrl, 'notes', entry.id),
      track: 'note',
      topics: entry.data.topics,
      publishedAt: entry.data.publishedAt,
      updatedAt: entry.data.updatedAt ?? entry.data.publishedAt,
    }),
  );
  return [...essayItems, ...noteItems].sort((a, b) => {
    const diff = b.publishedAt.getTime() - a.publishedAt.getTime();
    return diff !== 0 ? diff : a.link.localeCompare(b.link);
  });
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const XML_DECLARATION = '<?xml version="1.0" encoding="UTF-8"?>';

/**
 * Serializes feed items as an RSS 2.0 document with RFC-822 dates.
 */
export function buildRssFeed(items: readonly FeedItem[], site: FeedSite): string {
  const base = trimBase(site.url);
  const lastBuild = items[0]?.updatedAt ?? new Date(0);
  const itemXml = items
    .map((item) =>
      [
        '    <item>',
        `      <title>${escapeXml(item.title)}</title>`,
        `      <link>${escapeXml(item.link)}</link>`,
        `      <guid isPermaLink="true">${escapeXml(item.link)}</guid>`,
        `      <description>${escapeXml(item.summary)}</description>`,
        `      <pubDate>${item.publishedAt.toUTCString()}</pubDate>`,
        `      <category>${item.track === 'essay' ? 'Essay' : 'Note'}</category>`,
        ...item.topics.map((topic) => `      <category>${escapeXml(topic)}</category>`),
        '    </item>',
      ].join('\n'),
    )
    .join('\n');

  return [
    XML_DECLARATION,
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    '  <channel>',
    `    <title>${escapeXml(site.title)}</title>`,
    `    <link>${escapeXml(`${base}/`)}</link>`,
    `    <description>${escapeXml(site.description)}</description>`,
    '    <language>en</language>',
    `    <lastBuildDate>${lastBuild.toUTCString()}</lastBuildDate>`,
    `    <atom:link href="${escapeXml(`${base}/rss.xml`)}" rel="self" type="application/rss+xml"/>`,
    itemXml,
    '  </channel>',
    '</rss>',
    '',
  ]
    .filter((line) => line !== '')
    .join('\n')
    .concat('\n');
}

/**
 * Serializes feed items as an Atom 1.0 document with ISO-8601 timestamps.
 */
export function buildAtomFeed(items: readonly FeedItem[], site: FeedSite): string {
  const base = trimBase(site.url);
  const updated = items.reduce<Date>(
    (latest, item) => (item.updatedAt > latest ? item.updatedAt : latest),
    new Date(0),
  );
  const entryXml = items
    .map((item) =>
      [
        '  <entry>',
        `    <title>${escapeXml(item.title)}</title>`,
        `    <link href="${escapeXml(item.link)}" rel="alternate" type="text/html"/>`,
        `    <id>${escapeXml(item.link)}</id>`,
        `    <published>${item.publishedAt.toISOString()}</published>`,
        `    <updated>${item.updatedAt.toISOString()}</updated>`,
        `    <summary type="text">${escapeXml(item.summary)}</summary>`,
        `    <category term="${item.track}"/>`,
        ...item.topics.map((topic) => `    <category term="${escapeXml(topic)}"/>`),
        '  </entry>',
      ].join('\n'),
    )
    .join('\n');

  return [
    XML_DECLARATION,
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    `  <title>${escapeXml(site.title)}</title>`,
    `  <subtitle>${escapeXml(site.description)}</subtitle>`,
    `  <link href="${escapeXml(`${base}/atom.xml`)}" rel="self" type="application/atom+xml"/>`,
    `  <link href="${escapeXml(`${base}/`)}" rel="alternate" type="text/html"/>`,
    `  <id>${escapeXml(`${base}/`)}</id>`,
    `  <updated>${updated.toISOString()}</updated>`,
    `  <author><name>${escapeXml(site.authorName)}</name></author>`,
    entryXml,
    '</feed>',
  ]
    .filter((line) => line !== '')
    .join('\n')
    .concat('\n');
}
