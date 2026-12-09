/**
 * Normalizes a URL path for section matching by stripping queries/hashes,
 * ensuring a leading slash, and removing trailing slashes except for root `'/'`.
 */
export function normalizePathname(path: string): string {
  const withoutQueryOrHash = path.split(/[?#]/, 1)[0] ?? '/';
  const withLeadingSlash = withoutQueryOrHash.startsWith('/')
    ? withoutQueryOrHash
    : `/${withoutQueryOrHash}`;
  const trimmed = withLeadingSlash.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

/**
 * Returns `true` when `currentPath` belongs to the navigation section `navHref`,
 * respecting path segment boundaries.
 */
export function isNavItemActive(navHref: string, currentPath: string): boolean {
  const target = normalizePathname(navHref);
  const current = normalizePathname(currentPath);

  if (target === '/') {
    return current === '/';
  }

  return current === target || current.startsWith(`${target}/`);
}
