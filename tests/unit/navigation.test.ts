import { describe, expect, it } from 'vitest';
import { isNavItemActive, normalizePathname } from '../../src/lib/navigation';

describe('navigation path normalization and active matching', () => {
  it('normalizes trailing slashes, missing leading slashes, queries, and hashes', () => {
    expect(normalizePathname('/')).toBe('/');
    expect(normalizePathname('/about/')).toBe('/about');
    expect(normalizePathname('/about')).toBe('/about');
    expect(normalizePathname('about/')).toBe('/about');
    expect(normalizePathname('/essays/?topic=AI#top')).toBe('/essays');
  });

  it('matches root Home path strictly', () => {
    expect(isNavItemActive('/', '/')).toBe(true);
    expect(isNavItemActive('/', '/about/')).toBe(false);
    expect(isNavItemActive('/', '/essays/')).toBe(false);
  });

  it('matches section routes regardless of trailing slash', () => {
    expect(isNavItemActive('/about/', '/about')).toBe(true);
    expect(isNavItemActive('/about/', '/about/')).toBe(true);
  });

  it('matches nested child routes under their parent section', () => {
    expect(isNavItemActive('/essays/', '/essays/geometry-of-attention/')).toBe(true);
    expect(isNavItemActive('/notes/', '/notes/jensen-gap-kl')).toBe(true);
  });

  it('does not falsely match sibling routes sharing a prefix', () => {
    expect(isNavItemActive('/notes/', '/essays/')).toBe(false);
    expect(isNavItemActive('/notes/', '/notes-extra/')).toBe(false);
  });
});
