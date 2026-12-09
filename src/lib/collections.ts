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

export type PublishedEssay = CollectionEntry<'essays'> & {
  slug: string;
  readingTime: ReadingTimeResult;
};

export type PublishedNote = CollectionEntry<'notes'> & {
  slug: string;
  readingTime: ReadingTimeResult;
};

function enrichEssay(entry: CollectionEntry<'essays'>): PublishedEssay {
  return {
    ...entry,
    slug: normalizeEntrySlug(entry.id),
    readingTime: calculateReadingTime(entry.body ?? ''),
  };
}

function enrichNote(entry: CollectionEntry<'notes'>): PublishedNote {
  return {
    ...entry,
    slug: normalizeEntrySlug(entry.id),
    readingTime: calculateReadingTime(entry.body ?? ''),
  };
}

export async function getPublishedEssays(): Promise<PublishedEssay[]> {
  const entries = await getCollection('essays', ({ data }) => !data.draft);
  return sortByPublishedDesc(filterPublished(entries)).map(enrichEssay);
}

export async function getPublishedNotes(): Promise<PublishedNote[]> {
  const entries = await getCollection('notes', ({ data }) => !data.draft);
  return sortByPublishedDesc(filterPublished(entries)).map(enrichNote);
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
