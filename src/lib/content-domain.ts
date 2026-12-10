import type {
  EssayFrontmatter,
  NoteFrontmatter,
  NoteMaturity,
  Topic,
} from './content-schema';

export interface ContentEntry<T> {
  id: string;
  data: T;
  body?: string;
}

export type EssayEntry = ContentEntry<EssayFrontmatter>;
export type NoteEntry = ContentEntry<NoteFrontmatter>;

export interface ReadingTimeResult {
  minutes: number;
  words: number;
  label: string;
}

export interface SeriesGroup<T extends EssayEntry = EssayEntry> {
  name: string;
  slug: string;
  parts: T[];
}

export interface SeriesNavigation<T extends EssayEntry = EssayEntry> {
  name: string;
  slug: string;
  currentOrder: number;
  currentIndex: number;
  totalParts: number;
  prev: T | null;
  next: T | null;
  parts: T[];
}

export interface TagSummary<
  E extends EssayEntry = EssayEntry,
  N extends NoteEntry = NoteEntry,
> {
  slug: string;
  label: string;
  essays: E[];
  notes: N[];
  totalCount: number;
}

const ENGLISH_WPM = 220;
const CJK_CPM = 300;
const CJK_CHAR_RE = /[\u4e00-\u9fff\u3400-\u4dbf\uf900-\ufaff]/g;
const LATIN_WORD_RE = /[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g;

/**
 * Normalizes a collection entry ID into a clean URL slug segment.
 */
export function normalizeEntrySlug(id: string): string {
  const trimmed = id.trim().replace(/^\/+|\/+$/g, '');
  if (trimmed === 'index') return '';
  return trimmed.replace(/\/index$/, '');
}

/**
 * Normalizes a freeform tag label into a URL-safe lowercase kebab slug.
 *
 * Symbol-bearing programming tags keep distinct identities (`C` → `c`, `C++` → `c-plus-plus`,
 * `C#` → `c-sharp`, `.NET` → `dotnet`), and Unicode letters/digits (e.g. `信息几何`) are preserved
 * rather than stripped, so non-Latin tags never collapse to an empty slug.
 */
export function normalizeTagSlug(tag: string): string {
  return tag
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/(?<=[\p{L}\p{N}])\+\+/gu, ' plus plus ')
    .replace(/(?<=[\p{L}\p{N}])\+/gu, ' plus ')
    .replace(/(?<=[\p{L}\p{N}])#/gu, ' sharp ')
    .replace(/(^|\s)\.(?=\p{L})/gu, '$1dot')
    .replace(/[^\p{L}\p{M}\p{N}\s_-]/gu, ' ')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Excludes draft entries from any collection list.
 */
export function filterPublished<T extends ContentEntry<{ draft: boolean }>>(
  entries: readonly T[],
): T[] {
  return entries.filter((entry) => !entry.data.draft);
}

/**
 * Returns a new array sorted newest-first by `publishedAt`, breaking ties by `id` ascending.
 */
export function sortByPublishedDesc<T extends ContentEntry<{ publishedAt: Date }>>(
  entries: readonly T[],
): T[] {
  return [...entries].sort((a, b) => {
    const timeDiff = b.data.publishedAt.getTime() - a.data.publishedAt.getTime();
    if (timeDiff !== 0) return timeDiff;
    return a.id.localeCompare(b.id);
  });
}

/**
 * Selects featured published essays newest-first, falling back to all published essays if none are featured.
 */
export function selectSelectedEssays<T extends EssayEntry>(
  essays: readonly T[],
  limit?: number,
): T[] {
  const published = sortByPublishedDesc(filterPublished(essays));
  const featured = published.filter((entry) => entry.data.featured);
  const selected = featured.length > 0 ? featured : published;
  return typeof limit === 'number' ? selected.slice(0, Math.max(0, limit)) : selected;
}

/**
 * Filters entries by one or more selected topics (`'any'` union by default, or `'all'` intersection).
 */
export function filterByTopics<T extends ContentEntry<{ topics: readonly Topic[] }>>(
  entries: readonly T[],
  selectedTopics: readonly Topic[],
  mode: 'any' | 'all' = 'any',
): T[] {
  if (selectedTopics.length === 0) return [...entries];
  return entries.filter((entry) => {
    if (mode === 'all') {
      return selectedTopics.every((topic) => entry.data.topics.includes(topic));
    }
    return selectedTopics.some((topic) => entry.data.topics.includes(topic));
  });
}

/**
 * Filters working notes by maturity status (`'ALL'` keeps all).
 */
export function filterNotesByMaturity<T extends NoteEntry>(
  notes: readonly T[],
  status: NoteMaturity | 'ALL',
): T[] {
  if (status === 'ALL') return [...notes];
  return notes.filter((note) => note.data.status === status);
}

/**
 * Filters published notes by optional topic list and maturity status, sorted newest-first.
 */
export function filterNotes<T extends NoteEntry>(
  notes: readonly T[],
  options: {
    topics?: readonly Topic[];
    status?: NoteMaturity | 'ALL';
    topicMode?: 'any' | 'all';
  } = {},
): T[] {
  const { topics = [], status = 'ALL', topicMode = 'any' } = options;
  const published = filterPublished(notes);
  const byTopics = filterByTopics(published, topics, topicMode);
  const byMaturity = filterNotesByMaturity(byTopics, status);
  return sortByPublishedDesc(byMaturity);
}

/**
 * Aggregates all tags across published Essays and Notes, excluding drafts.
 */
export function aggregateTags<E extends EssayEntry, N extends NoteEntry>(
  essays: readonly E[],
  notes: readonly N[],
): TagSummary<E, N>[] {
  const map = new Map<string, { label: string; essays: E[]; notes: N[] }>();

  const register = (
    rawTags: readonly string[],
    target: 'essays' | 'notes',
    entry: E | N,
  ): void => {
    const seenInEntry = new Set<string>();
    for (const rawTag of rawTags) {
      const slug = normalizeTagSlug(rawTag);
      if (!slug || seenInEntry.has(slug)) continue;
      seenInEntry.add(slug);

      let bucket = map.get(slug);
      if (!bucket) {
        bucket = { label: rawTag.trim(), essays: [], notes: [] };
        map.set(slug, bucket);
      }
      if (target === 'essays') {
        bucket.essays.push(entry as E);
      } else {
        bucket.notes.push(entry as N);
      }
    }
  };

  for (const essay of sortByPublishedDesc(filterPublished(essays))) {
    register(essay.data.tags, 'essays', essay);
  }
  for (const note of sortByPublishedDesc(filterPublished(notes))) {
    register(note.data.tags, 'notes', note);
  }

  return Array.from(map.entries())
    .map(([slug, bucket]) => ({
      slug,
      label: bucket.label,
      essays: bucket.essays,
      notes: bucket.notes,
      totalCount: bucket.essays.length + bucket.notes.length,
    }))
    .sort((a, b) => {
      if (b.totalCount !== a.totalCount) return b.totalCount - a.totalCount;
      return a.slug.localeCompare(b.slug);
    });
}

/**
 * Looks up published Essays and Notes sharing a tag (accepts raw label or slug).
 */
export function getEntriesByTag<E extends EssayEntry, N extends NoteEntry>(
  tagOrSlug: string,
  essays: readonly E[],
  notes: readonly N[],
): TagSummary<E, N> | null {
  const targetSlug = normalizeTagSlug(tagOrSlug);
  if (!targetSlug) return null;
  const all = aggregateTags(essays, notes);
  return all.find((item) => item.slug === targetSlug) ?? null;
}

/**
 * Groups published series essays by series name and sorts each series deterministically by part order.
 */
export function groupSeries<T extends EssayEntry>(essays: readonly T[]): SeriesGroup<T>[] {
  const grouped = new Map<string, T[]>();

  for (const essay of filterPublished(essays)) {
    const series = essay.data.series;
    if (!series) continue;
    const name = series.name.trim();
    const list = grouped.get(name) ?? [];
    list.push(essay);
    grouped.set(name, list);
  }

  return Array.from(grouped.entries())
    .map(([name, parts]) => {
      const sortedParts = [...parts].sort((a, b) => {
        const orderDiff = (a.data.series?.order ?? 0) - (b.data.series?.order ?? 0);
        if (orderDiff !== 0) return orderDiff;
        const dateDiff = a.data.publishedAt.getTime() - b.data.publishedAt.getTime();
        if (dateDiff !== 0) return dateDiff;
        return a.id.localeCompare(b.id);
      });
      return {
        name,
        slug: normalizeTagSlug(name),
        parts: sortedParts,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Computes previous/next navigation for a published essay belonging to a Series.
 */
export function getSeriesNavigation<T extends EssayEntry>(
  currentEssay: T,
  allEssays: readonly T[],
): SeriesNavigation<T> | null {
  if (currentEssay.data.draft || !currentEssay.data.series) {
    return null;
  }

  const targetName = currentEssay.data.series.name.trim();
  const group = groupSeries(allEssays).find((g) => g.name === targetName);
  if (!group) return null;

  const currentIndex = group.parts.findIndex((part) => part.id === currentEssay.id);
  if (currentIndex === -1) return null;

  return {
    name: group.name,
    slug: group.slug,
    currentOrder: currentEssay.data.series.order,
    currentIndex,
    totalParts: group.parts.length,
    prev: currentIndex > 0 ? group.parts[currentIndex - 1] : null,
    next: currentIndex < group.parts.length - 1 ? group.parts[currentIndex + 1] : null,
    parts: group.parts,
  };
}

/**
 * Computes deterministic reading time from Markdown/MDX source text.
 * `overrideMinutes` (frontmatter `readingTime`) wins for posts whose main content
 * is not in the text, e.g. an embedded slide deck.
 */
export function calculateReadingTime(rawBody: string, overrideMinutes?: number): ReadingTimeResult {
  const withoutFrontmatter = rawBody.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '');
  const withoutFenceHeaders = withoutFrontmatter.replace(/```[^\n\r]*/g, ' ').replace(/~~~[^\n\r]*/g, ' ');
  const withoutLinks = withoutFenceHeaders.replace(/!?\[([^\]]*)\]\([^)]*\)/g, ' $1 ');
  const withoutTags = withoutLinks.replace(/<[^>]+>/g, ' ');

  const cjkMatches = withoutTags.match(CJK_CHAR_RE);
  const cjkCount = cjkMatches ? cjkMatches.length : 0;

  const withoutCjk = withoutTags.replace(CJK_CHAR_RE, ' ');
  const latinMatches = withoutCjk.match(LATIN_WORD_RE);
  const latinCount = latinMatches ? latinMatches.length : 0;

  const totalWords = latinCount + cjkCount;
  const minutes = overrideMinutes ?? Math.max(1, Math.ceil(latinCount / ENGLISH_WPM + cjkCount / CJK_CPM));

  return {
    minutes,
    words: totalWords,
    label: `${minutes} min read`,
  };
}

const ROMAN_PAIRS: ReadonlyArray<readonly [number, string]> = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];

/**
 * Formats a positive integer as an uppercase Roman numeral.
 */
export function toRomanNumeral(n: number): string {
  if (!Number.isInteger(n) || n <= 0) {
    throw new RangeError(`Expected a positive integer for Roman numeral, got ${n}`);
  }
  let remaining = n;
  let out = '';
  for (const [value, symbol] of ROMAN_PAIRS) {
    while (remaining >= value) {
      out += symbol;
      remaining -= value;
    }
  }
  return out;
}

/**
 * Formats a Date in UTC as ISO `YYYY-MM-DD`.
 */
export function formatIsoDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
