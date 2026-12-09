import { describe, expect, it } from 'vitest';
import {
  buildTableOfContents,
  findActiveHeadingIndex,
  nextSidenoteNumber,
} from '../../src/lib/reading-spread';

describe('sidenote sequential numbering', () => {
  it('numbers sidenotes 1, 2, 3 within one page render', () => {
    const page = {};
    expect(nextSidenoteNumber(page)).toBe(1);
    expect(nextSidenoteNumber(page)).toBe(2);
    expect(nextSidenoteNumber(page)).toBe(3);
  });

  it('restarts numbering for every separate page render', () => {
    const first = {};
    const second = {};
    nextSidenoteNumber(first);
    nextSidenoteNumber(first);
    expect(nextSidenoteNumber(second)).toBe(1);
    expect(nextSidenoteNumber(first)).toBe(3);
  });
});

describe('table of contents entries', () => {
  it('keeps section (h2) and subsection (h3) headings in document order', () => {
    const toc = buildTableOfContents([
      { depth: 1, slug: 'title', text: 'Title' },
      { depth: 2, slug: 'stability', text: 'Stability' },
      { depth: 3, slug: 'thresholds', text: 'Thresholds' },
      { depth: 4, slug: 'minor', text: 'Minor' },
      { depth: 2, slug: 'geometry', text: 'Geometry' },
    ]);
    expect(toc).toEqual([
      { depth: 2, slug: 'stability', text: 'Stability' },
      { depth: 3, slug: 'thresholds', text: 'Thresholds' },
      { depth: 2, slug: 'geometry', text: 'Geometry' },
    ]);
  });
});

describe('active heading tracking', () => {
  it('returns -1 before the first heading has scrolled past the activation line', () => {
    expect(findActiveHeadingIndex([300, 900, 1500], 120)).toBe(-1);
  });

  it('returns the last heading whose top has crossed the activation line', () => {
    expect(findActiveHeadingIndex([-400, 80, 700], 120)).toBe(1);
    expect(findActiveHeadingIndex([-1400, -800, 40], 120)).toBe(2);
    expect(findActiveHeadingIndex([-400, 120, 700], 120)).toBe(1);
  });

  it('activates the final heading when the page bottom is reached', () => {
    expect(findActiveHeadingIndex([-900, -300, 600], 120, { atPageBottom: true })).toBe(2);
  });
});
