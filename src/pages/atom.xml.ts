import type { APIRoute } from 'astro';
import { buildAtomFeed } from '../lib/feeds';
import { FEED_SITE, getSyndicatedItems } from '../lib/syndication';

export const GET: APIRoute = async () =>
  new Response(buildAtomFeed(await getSyndicatedItems(), FEED_SITE), {
    headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' },
  });
