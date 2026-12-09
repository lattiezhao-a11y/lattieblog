export interface NavItem {
  label: string;
  href: string;
}

export interface SocialLinks {
  github: string;
  x: string;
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

export interface AuthorProfile {
  name: string;
  epigraph: {
    prefix: string;
    highlight: string;
    suffix: string;
  };
  bio: string[];
  interests: AuthorInterest[];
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
  url: 'https://lattie.example.com',
  locale: 'en-US',
  author: {
    name: 'Lattie',
    epigraph: {
      prefix: 'A quiet notebook on ',
      highlight: 'algorithms, learning theory, and mathematical structure',
      suffix: '—written slowly, revised openly.',
    },
    bio: [
      'I write here to sharpen my own understanding of computer science, artificial intelligence, and mathematics. Longer pieces live under Essays once an argument settles into a clear narrative; half-formed derivations, paper annotations, and intuitions live in Notes.',
      'Occasionally a stray Chinese remark appears when an idea is clearer in 汉语—the typography is tuned to keep both scripts calm on the page.',
    ],
    interests: [
      {
        discipline: 'CS',
        summary: 'Programming language semantics, compiler intermediate representations, and cache-oblivious systems.',
      },
      {
        discipline: 'AI',
        summary: 'Optimization dynamics, information geometry of attention, and implicit bias in deep learning.',
      },
      {
        discipline: 'Math',
        summary: 'Convex duality, probability on manifolds, and variational bounds.',
      },
    ],
  },
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Essays', href: '/essays/' },
    { label: 'Notes', href: '/notes/' },
    { label: 'About', href: '/about/' },
  ],
  social: {
    github: 'https://github.com/your-github-handle',
    x: 'https://x.com/your-x-handle',
    email: 'hello@lattie.example.com',
    rss: '/rss.xml',
    atom: '/atom.xml',
  },
  giscus: {
    repo: 'YOUR_GITHUB_USER/YOUR_REPO',
    repoId: 'YOUR_GISCUS_REPO_ID',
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

/**
 * Resolves a route pathname against the configured canonical site origin.
 */
export function buildCanonicalUrl(pathname: string, siteUrl: string = SITE_CONFIG.url): string {
  const normalizedBase = siteUrl.replace(/\/+$/, '');
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${normalizedBase}${normalizedPath}`;
}
