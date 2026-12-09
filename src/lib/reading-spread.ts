/**
 * Pure domain logic for the Essay reading spread: sidenote numbering,
 * table-of-contents entries, and scroll-driven active heading tracking.
 */

export interface TocHeading {
  depth: number;
  slug: string;
  text: string;
}

const SIDENOTE_COUNTER = Symbol.for('lattie.sidenoteCounter');

type CounterStore = { [SIDENOTE_COUNTER]?: number };

/**
 * Returns the next sidenote reference number for one page render.
 * Pass the per-request store (`Astro.locals`) so numbering restarts per page.
 */
export function nextSidenoteNumber(pageStore: object): number {
  const store = pageStore as CounterStore;
  const next = (store[SIDENOTE_COUNTER] ?? 0) + 1;
  store[SIDENOTE_COUNTER] = next;
  return next;
}

/** Section (h2) and subsection (h3) headings shown in the outline, in document order. */
export function buildTableOfContents(headings: readonly TocHeading[]): TocHeading[] {
  return headings
    .filter((heading) => heading.depth === 2 || heading.depth === 3)
    .map(({ depth, slug, text }) => ({ depth, slug, text }));
}

/**
 * Given each heading's viewport-relative top (px, document order) and the
 * activation line offset, returns the index of the heading the reader is in,
 * or -1 when no heading has been reached yet.
 */
export function findActiveHeadingIndex(
  headingTops: readonly number[],
  activationOffset: number,
  options: { atPageBottom?: boolean } = {},
): number {
  if (options.atPageBottom && headingTops.length > 0) {
    return headingTops.length - 1;
  }
  let active = -1;
  headingTops.forEach((top, index) => {
    if (top <= activationOffset) active = index;
  });
  return active;
}
