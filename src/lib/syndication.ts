import { getPublishedEssays, getPublishedNotes } from './collections';
import { buildFeedItems, type FeedItem, type FeedSite } from './feeds';
import { SITE_CONFIG } from '../site.config';

export const FEED_SITE: FeedSite = {
  title: SITE_CONFIG.title,
  description: SITE_CONFIG.description,
  url: SITE_CONFIG.url,
  authorName: SITE_CONFIG.author.name,
};

/** Loads all published Essays and Notes as newest-first syndication items. */
export async function getSyndicatedItems(): Promise<FeedItem[]> {
  const [essays, notes] = await Promise.all([getPublishedEssays(), getPublishedNotes()]);
  return buildFeedItems(essays, notes, SITE_CONFIG.url);
}

/** Host label printed in OpenGraph card footers. */
export const OG_CAPTION = new URL(SITE_CONFIG.url).host;
