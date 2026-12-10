import { getCollection, type CollectionEntry } from 'astro:content';
import {
  aggregateTags,
  calculateReadingTime,
  filterPublished,
  getEntriesByTag,
  groupSeries,
  normalizeEntrySlug,
  sortByPublishedDesc,
  type ReadingTimeResult,
  type SeriesGroup,
  type TagSummary,
} from './content-domain';

type Enriched<C extends 'essays' | 'notes'> = CollectionEntry<C> & {
  slug: string;
  readingTime: ReadingTimeResult;
};

export type PublishedEssay = Enriched<'essays'>;
export type PublishedNote = Enriched<'notes'>;

function enrichEntry<C extends 'essays' | 'notes'>(entry: CollectionEntry<C>): Enriched<C> {
  return {
    ...entry,
    slug: normalizeEntrySlug(entry.id),
    readingTime: calculateReadingTime(entry.body ?? '', entry.data.readingTime),
  };
}

/** Loads a collection with drafts excluded (single filter pass), newest-first, enriched for rendering. */
async function getPublished<C extends 'essays' | 'notes'>(collection: C): Promise<Enriched<C>[]> {
  const entries = (await getCollection(collection)) as CollectionEntry<C>[];
  return sortByPublishedDesc(filterPublished(entries)).map(enrichEntry);
}

export async function getPublishedEssays(): Promise<PublishedEssay[]> {
  return getPublished('essays');
}

export async function getPublishedNotes(): Promise<PublishedNote[]> {
  return getPublished('notes');
}

export async function getPublishedSeries(): Promise<SeriesGroup<PublishedEssay>[]> {
  const essays = await getPublishedEssays();
  return groupSeries(essays);
}

export async function getPublishedTags(): Promise<TagSummary<PublishedEssay, PublishedNote>[]> {
  const [essays, notes] = await Promise.all([getPublishedEssays(), getPublishedNotes()]);
  return aggregateTags(essays, notes);
}

export async function getPublishedEntriesByTag(
  tagOrSlug: string,
): Promise<TagSummary<PublishedEssay, PublishedNote> | null> {
  const [essays, notes] = await Promise.all([getPublishedEssays(), getPublishedNotes()]);
  return getEntriesByTag(tagOrSlug, essays, notes);
}
