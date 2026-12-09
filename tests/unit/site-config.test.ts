import { describe, expect, it } from 'vitest';
import {
  SITE_CONFIG,
  buildCanonicalUrl,
  stripBase,
  withBase,
  isGiscusConfigured,
  validateSiteConfig,
  type SiteConfig,
} from '../../src/site.config';

function cloneConfig(): SiteConfig {
  return {
    ...SITE_CONFIG,
    author: {
      ...SITE_CONFIG.author,
      epigraph: { ...SITE_CONFIG.author.epigraph },
      bio: [...SITE_CONFIG.author.bio],
      facts: SITE_CONFIG.author.facts.map((fact) => ({ ...fact })),
      interests: [...SITE_CONFIG.author.interests],
      stack: SITE_CONFIG.author.stack.map((group) => ({ ...group, items: [...group.items] })),
    },
    nav: SITE_CONFIG.nav.map((item) => ({ ...item })),
    social: { ...SITE_CONFIG.social },
    giscus: { ...SITE_CONFIG.giscus },
  };
}

describe('centralized site configuration', () => {
  it('validates the default shipped SITE_CONFIG cleanly', () => {
    expect(validateSiteConfig(SITE_CONFIG)).toEqual({
      valid: true,
      errors: [],
    });
  });

  it('defines the four core Monograph Folio navigation routes in exact order', () => {
    expect(SITE_CONFIG.nav).toEqual([
      { label: 'Home', href: '/' },
      { label: 'Essays', href: '/essays/' },
      { label: 'Notes', href: '/notes/' },
      { label: 'About', href: '/about/' },
    ]);
  });

  it('rejects malformed site config fields', () => {
    const emptyTitle = cloneConfig();
    emptyTitle.title = '   ';
    expect(validateSiteConfig(emptyTitle).valid).toBe(false);

    const badUrl = cloneConfig();
    badUrl.url = 'lattie.blog';
    expect(validateSiteConfig(badUrl).valid).toBe(false);

    const emptyNav = cloneConfig();
    emptyNav.nav = [];
    expect(validateSiteConfig(emptyNav).valid).toBe(false);

    const badNavHref = cloneConfig();
    badNavHref.nav[1] = { label: 'Essays', href: 'essays/' };
    expect(validateSiteConfig(badNavHref).valid).toBe(false);

    const badEmail = cloneConfig();
    badEmail.social.email = 'not-an-email';
    expect(validateSiteConfig(badEmail).valid).toBe(false);
  });

  it('treats placeholder Giscus identifiers as unconfigured and real identifiers as configured', () => {
    expect(
      isGiscusConfigured({
        ...SITE_CONFIG.giscus,
        repo: 'YOUR_GITHUB_USER/YOUR_REPO',
        repoId: 'YOUR_GISCUS_REPO_ID',
        category: 'Announcements',
        categoryId: 'YOUR_GISCUS_CATEGORY_ID',
      }),
    ).toBe(false);

    expect(
      isGiscusConfigured({
        ...SITE_CONFIG.giscus,
        repo: 'lattie/lattie-blog',
        repoId: 'R_kgDOExample123',
        category: 'General',
        categoryId: 'DIC_kwDOExample456',
      }),
    ).toBe(true);
  });

  it('includes Lattie Zhao profile facts and tech stack from portfolio metadata', () => {
    expect(SITE_CONFIG.author.name).toBe('Lattie Zhao');
    expect(SITE_CONFIG.author.facts.length).toBeGreaterThanOrEqual(6);
    expect(SITE_CONFIG.author.stack.length).toBeGreaterThanOrEqual(5);
  });

  it('builds canonical URLs cleanly with or without trailing slash on site URL', () => {
    expect(buildCanonicalUrl('/about/', 'https://lattie.example.com')).toBe(
      'https://lattie.example.com/about/',
    );
    expect(buildCanonicalUrl('/', 'https://lattie.example.com/')).toBe(
      'https://lattie.example.com/',
    );
    expect(buildCanonicalUrl('essays/', 'https://lattie.example.com/')).toBe(
      'https://lattie.example.com/essays/',
    );
  });
});

describe('deployment base path (SITE_BASE)', () => {
  it('leaves route paths unchanged at the root base', () => {
    expect(withBase('/essays/foo/', '/')).toBe('/essays/foo/');
    expect(withBase('/', '/')).toBe('/');
    expect(withBase('essays/', '/')).toBe('/essays/');
  });

  it('prefixes route paths under a project-site base without double slashes', () => {
    expect(withBase('/essays/foo/', '/lattieblog/')).toBe('/lattieblog/essays/foo/');
    expect(withBase('/', '/lattieblog/')).toBe('/lattieblog/');
    expect(withBase('/pagefind/pagefind.js', '/lattieblog')).toBe('/lattieblog/pagefind/pagefind.js');
  });

  it('is idempotent for paths that already carry the base', () => {
    expect(withBase('/lattieblog/essays/foo/', '/lattieblog/')).toBe('/lattieblog/essays/foo/');
    expect(withBase('/lattieblog', '/lattieblog/')).toBe('/lattieblog');
    expect(withBase(withBase('/tags/', '/lattieblog/'), '/lattieblog/')).toBe('/lattieblog/tags/');
    // A sibling path sharing the prefix text is still prefixed.
    expect(withBase('/lattieblog-old/', '/lattieblog/')).toBe('/lattieblog/lattieblog-old/');
  });

  it('never prefixes external or fragment URLs', () => {
    for (const url of ['https://github.com/x', 'http://a.b/', 'mailto:hi@x.y', '//cdn.example/x.js', '#top']) {
      expect(withBase(url, '/lattieblog/')).toBe(url);
    }
  });

  it('strips the base back to a route path', () => {
    expect(stripBase('/lattieblog/essays/', '/lattieblog/')).toBe('/essays/');
    expect(stripBase('/lattieblog/', '/lattieblog/')).toBe('/');
    expect(stripBase('/lattieblog', '/lattieblog/')).toBe('/');
    expect(stripBase('/essays/', '/')).toBe('/essays/');
  });

  it('builds canonical URLs under both bases from route or already-based paths', () => {
    const site = 'https://lattie.example.com/';
    expect(buildCanonicalUrl('/essays/foo/', site, '/')).toBe('https://lattie.example.com/essays/foo/');
    expect(buildCanonicalUrl('/essays/foo/', site, '/lattieblog/')).toBe(
      'https://lattie.example.com/lattieblog/essays/foo/',
    );
    // Astro.url.pathname already includes the base — must not become /lattieblog/lattieblog/.
    expect(buildCanonicalUrl('/lattieblog/essays/foo/', site, '/lattieblog/')).toBe(
      'https://lattie.example.com/lattieblog/essays/foo/',
    );
    expect(buildCanonicalUrl('/og/default.png', site, '/lattieblog/')).toBe(
      'https://lattie.example.com/lattieblog/og/default.png',
    );
  });
});
