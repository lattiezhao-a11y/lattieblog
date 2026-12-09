import type { APIRoute, GetStaticPaths } from 'astro';
import { getPublishedNotes, type PublishedNote } from '../../../lib/collections';
import { renderOgCard } from '../../../lib/og-card';
import { OG_CAPTION } from '../../../lib/syndication';

export const getStaticPaths = (async () => {
  const notes = await getPublishedNotes();
  return notes.map((note) => ({ params: { slug: note.slug }, props: { note } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ note: PublishedNote }> = async ({ props }) =>
  new Response(
    await renderOgCard({
      title: props.note.data.title,
      eyebrow: 'Working Note',
      topics: props.note.data.topics,
      caption: OG_CAPTION,
    }),
    { headers: { 'Content-Type': 'image/png' } },
  );
