import { describe, expect, it } from 'vitest';
import {
  SITE_CONFIG,
  buildCanonicalUrl,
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
      interests: [...SITE_CONFIG.author.interests],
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

  it('treats shipped placeholder Giscus identifiers as unconfigured and real identifiers as configured', () => {
    expect(isGiscusConfigured(SITE_CONFIG.giscus)).toBe(false);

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
