import type { APIRoute } from 'astro';
import { buildRssFeed } from '../lib/feeds';
import { FEED_SITE, getSyndicatedItems } from '../lib/syndication';

export const GET: APIRoute = async () =>
  new Response(buildRssFeed(await getSyndicatedItems(), FEED_SITE), {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
