import type { APIRoute, GetStaticPaths } from 'astro';
import { getPublishedEssays, type PublishedEssay } from '../../../lib/collections';
import { toRomanNumeral } from '../../../lib/content-domain';
import { renderOgCard } from '../../../lib/og-card';
import { OG_CAPTION } from '../../../lib/syndication';

export const getStaticPaths = (async () => {
  const essays = await getPublishedEssays();
  return essays.map((essay) => ({ params: { slug: essay.slug }, props: { essay } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ essay: PublishedEssay }> = async ({ props }) => {
  const { essay } = props;
  const series = essay.data.series;
  return new Response(
    await renderOgCard({
      title: essay.data.title,
      subtitle: series ? `${series.name} · Part ${toRomanNumeral(series.order)}` : undefined,
      eyebrow: 'Essay',
      topics: essay.data.topics,
      caption: OG_CAPTION,
    }),
    { headers: { 'Content-Type': 'image/png' } },
  );
};
