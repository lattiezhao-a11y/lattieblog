export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLinks {
  github: string;
  x?: string;
  homepage?: string;
  email: string;
  rss: string;
  atom: string;
}

export interface GiscusConfig {
  repo: string;
  repoId: string;
  category: string;
  categoryId: string;
  mapping: 'pathname' | 'url' | 'title' | 'og:title';
  strict: '0' | '1';
  reactionsEnabled: '0' | '1';
  emitMetadata: '0' | '1';
  inputPosition: 'top' | 'bottom';
  lang: string;
}

export interface AuthorInterest {
  discipline: 'CS' | 'AI' | 'Math';
  summary: string;
}

export interface AuthorFact {
  label: string;
  text: string;
}

export interface TechStackGroup {
  label: string;
  items: string[];
}

export interface AuthorProfile {
  name: string;
  role: string;
  epigraph: {
    prefix: string;
    highlight: string;
    suffix: string;
  };
  bio: string[];
  facts: AuthorFact[];
  interests: AuthorInterest[];
  stack: TechStackGroup[];
}

export interface SiteConfig {
  title: string;
  subtitle: string;
  description: string;
  url: string;
  locale: string;
  author: AuthorProfile;
  nav: NavItem[];
  social: SocialLinks;
  giscus: GiscusConfig;
}

export interface SiteConfigValidationResult {
  valid: boolean;
  errors: string[];
}

export const SITE_CONFIG: SiteConfig = {
  title: 'Lattie',
  subtitle: 'Essays & working notes on computer science, artificial intelligence, and mathematics',
  description: 'Personal academic publication on computer science, artificial intelligence, and mathematics.',
  url: 'https://lattiezhao-a11y.github.io',
  locale: 'en-US',
  author: {
    name: 'Lattie Zhao',
    role: 'Computer Science Student · Karlsruhe Institute of Technology (KIT)',
    epigraph: {
      prefix: 'A quiet notebook on ',
      highlight: 'algorithms, learning theory, and mathematical structure',
      suffix: '—written slowly, revised openly.',
    },
    bio: [
      'I write here to sharpen my own understanding of computer science, artificial intelligence, and mathematics. Longer pieces live under Essays once an argument settles into a clear narrative; half-formed derivations, paper annotations, and intuitions live in Notes.',
      'Occasionally a stray Chinese remark appears when an idea is clearer in 汉语—the typography is tuned to keep both scripts calm on the page.',
    ],
    facts: [
      { label: 'Focus', text: 'Embedded systems, edge AI / TinyML, computer architecture and large language models (LLMs)' },
      { label: 'Interest', text: 'Running LLMs on resource-constrained devices: quantization and compression, inference acceleration, and private on-device deployment' },
      { label: 'Approach', text: 'Building tools that solve my own problems, and understanding systems from the hardware up' },
      { label: 'Currently', text: 'Trying to build fun little tools with microcontrollers' },
      { label: 'Open to', text: 'Internships, student assistant (HiWi) positions and open-source collaboration' },
      { label: 'This page', text: 'A collection of my GitHub projects, as I learn from and contribute to open source' },
    ],
    interests: [
      {
        discipline: 'CS',
        summary: 'Embedded systems, computer architecture, compiler intermediate representations, and cache-oblivious systems.',
      },
      {
        discipline: 'AI',
        summary: 'Edge AI / TinyML, on-device LLM quantization and inference acceleration, optimization dynamics, and information geometry.',
      },
      {
        discipline: 'Math',
        summary: 'Convex duality, probability on manifolds, and variational bounds.',
      },
    ],
    stack: [
      { label: 'Languages', items: ['Python', 'C', 'Java', 'Go', 'SQL', 'Assembly'] },
      { label: 'AI & LLM', items: ['PyTorch', 'Ollama', 'LLM APIs'] },
      { label: 'Embedded', items: ['STM32', 'ESP32', 'Raspberry Pi', 'Linux'] },
      { label: 'Web & App', items: ['HTML', 'CSS', 'JavaScript', 'Flutter'] },
      { label: 'Tools', items: ['Git & GitHub', 'Docker', 'LaTeX', 'Markdown'] },
    ],
  },
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Essays', href: '/essays/' },
    { label: 'Notes', href: '/notes/' },
    { label: 'About', href: '/about/' },
  ],
  social: {
    github: 'https://github.com/lattiezhao-a11y',
    homepage: 'https://lattiezhao-a11y.github.io/',
    x: 'https://x.com/your-x-handle',
    email: 'hello@lattie.example.com',
    rss: '/rss.xml',
    atom: '/atom.xml',
  },
  giscus: {
    repo: 'lattiezhao-a11y/lattieblog',
    repoId: 'R_kgDOWNLaZg',
    category: 'Announcements',
    categoryId: 'YOUR_GISCUS_CATEGORY_ID',
    mapping: 'pathname',
    strict: '0',
    reactionsEnabled: '0',
    emitMetadata: '0',
    inputPosition: 'top',
    lang: 'en',
  },
};

const PLACEHOLDER_MARKERS = ['YOUR_', 'PLACEHOLDER', 'example.invalid'];

/**
 * Validates required site configuration fields and invariants.
 */
export function validateSiteConfig(config: SiteConfig): SiteConfigValidationResult {
  const errors: string[] = [];

  if (!config.title || config.title.trim().length === 0) {
    errors.push('Site title must be a non-empty string.');
  }

  if (!config.subtitle || config.subtitle.trim().length === 0) {
    errors.push('Site subtitle must be a non-empty string.');
  }

  try {
    const parsed = new URL(config.url);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      errors.push('Site URL must use http:// or https://.');
    }
  } catch {
    errors.push('Site URL must be a valid HTTP(S) URL.');
  }

  if (!config.author.name || config.author.name.trim().length === 0) {
    errors.push('Author name must be a non-empty string.');
  }

  if (!Array.isArray(config.nav) || config.nav.length === 0) {
    errors.push('Navigation list must contain at least one item.');
  } else {
    for (const item of config.nav) {
      if (!item.label.trim()) {
        errors.push('Navigation item label must be non-empty.');
      }
      if (!item.href.startsWith('/')) {
        errors.push(`Navigation href "${item.href}" must start with "/".`);
      }
    }
  }

  if (!config.social.email || !config.social.email.includes('@')) {
    errors.push('Social contact email must contain "@".');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Returns `true` only when all required Giscus fields are populated with
 * non-placeholder identifiers.
 */
export function isGiscusConfigured(giscus: GiscusConfig): boolean {
  const required = [giscus.repo, giscus.repoId, giscus.category, giscus.categoryId];
  return required.every((value) => {
    const trimmed = value.trim();
    if (trimmed.length === 0) return false;
    return !PLACEHOLDER_MARKERS.some((marker) => trimmed.includes(marker));
  });
}

const EXTERNAL_URL_RE = /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i;

/** Returns the deployment base path configured via `SITE_BASE` (Astro's `BASE_URL`), defaulting to `'/'`. */
function defaultBase(): string {
  return import.meta.env?.BASE_URL ?? '/';
}

/** Strips trailing slashes so `'/'` → `''` and `'/lattieblog/'` → `'/lattieblog'`. */
function trimBasePath(base: string): string {
  const withLeading = base.startsWith('/') ? base : `/${base}`;
  return withLeading.replace(/\/+$/, '');
}

/**
 * Prefixes a site-relative pathname with the deployment base path (GitHub Pages project sites).
 * External URLs (`https:`, `mailto:`, `//host`, `#hash`) pass through untouched, and the result is
 * idempotent: a pathname that already carries the base (e.g. `Astro.url.pathname`) is not prefixed twice.
 */
export function withBase(pathname: string, base: string = defaultBase()): string {
  if (EXTERNAL_URL_RE.test(pathname)) return pathname;
  const prefix = trimBasePath(base);
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  if (!prefix) return path;
  if (path === prefix || path.startsWith(`${prefix}/`)) return path;
  return `${prefix}${path}`;
}

/**
 * Removes the deployment base path from a pathname (inverse of `withBase`), always returning a
 * leading-slash route path such as `'/essays/foo/'`.
 */
export function stripBase(pathname: string, base: string = defaultBase()): string {
  const prefix = trimBasePath(base);
  if (!prefix) return pathname;
  if (pathname === prefix) return '/';
  if (pathname.startsWith(`${prefix}/`)) return pathname.slice(prefix.length);
  return pathname;
}

/**
 * Resolves a route pathname against the configured canonical site origin and deployment base path.
 * Accepts either a route path (`'/essays/foo/'`) or an already-based one (`Astro.url.pathname`).
 */
export function buildCanonicalUrl(
  pathname: string,
  siteUrl: string = SITE_CONFIG.url,
  base: string = defaultBase(),
): string {
  const origin = siteUrl.replace(/\/+$/, '');
  return `${origin}${withBase(pathname, base)}`;
}
