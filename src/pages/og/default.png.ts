import type { APIRoute } from 'astro';
import { renderOgCard } from '../../lib/og-card';
import { OG_CAPTION } from '../../lib/syndication';

export const GET: APIRoute = async () =>
  new Response(
    await renderOgCard({
      title: 'Essays & Working Notes',
      subtitle: 'On computer science, artificial intelligence, and mathematics.',
      eyebrow: 'Monograph Folio',
      topics: ['CS', 'AI', 'Math'],
      caption: OG_CAPTION,
    }),
    { headers: { 'Content-Type': 'image/png' } },
  );

