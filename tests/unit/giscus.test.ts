import { describe, expect, it } from 'vitest';
import { getGiscusTheme, resolveGiscusEmbed } from '../../src/lib/giscus';
import { SITE_CONFIG, type GiscusConfig } from '../../src/site.config';

const REAL: GiscusConfig = {
  ...SITE_CONFIG.giscus,
  repo: 'lattie/blog',
  repoId: 'R_kgDOabc',
  category: 'Comments',
  categoryId: 'DIC_kwDOxyz',
};

describe('resolveGiscusEmbed', () => {
  it('renders nothing when the entry opts out, regardless of config', () => {
    expect(resolveGiscusEmbed(false, REAL)).toEqual({ kind: 'disabled' });
    expect(resolveGiscusEmbed(false, SITE_CONFIG.giscus)).toEqual({ kind: 'disabled' });
  });

  it('shows the unconfigured setup notice for placeholder or empty IDs only in dev', () => {
    expect(resolveGiscusEmbed(true, SITE_CONFIG.giscus)).toEqual({ kind: 'unconfigured' });
    expect(resolveGiscusEmbed(true, SITE_CONFIG.giscus, true)).toEqual({ kind: 'unconfigured' });
    expect(resolveGiscusEmbed(true, { ...REAL, categoryId: '' }, true)).toEqual({ kind: 'unconfigured' });
  });

  it('renders nothing in production builds when IDs are placeholders or empty', () => {
    expect(resolveGiscusEmbed(true, SITE_CONFIG.giscus, false)).toEqual({ kind: 'disabled' });
    expect(resolveGiscusEmbed(true, { ...REAL, categoryId: '' }, false)).toEqual({ kind: 'disabled' });
  });

  it('embeds identically in dev and production when real IDs are configured', () => {
    expect(resolveGiscusEmbed(true, REAL, false)).toEqual(resolveGiscusEmbed(true, REAL, true));
  });

  it('emits the standard Giscus data attributes when configured', () => {
    expect(resolveGiscusEmbed(true, REAL, false)).toEqual({
      kind: 'embed',
      attributes: {
        'data-repo': 'lattie/blog',
        'data-repo-id': 'R_kgDOabc',
        'data-category': 'Comments',
        'data-category-id': 'DIC_kwDOxyz',
        'data-mapping': 'pathname',
        'data-strict': '0',
        'data-reactions-enabled': '0',
        'data-emit-metadata': '0',
        'data-input-position': 'top',
        'data-lang': 'en',
        'data-loading': 'lazy',
      },
    });
  });
});

describe('getGiscusTheme', () => {
  it('maps site themes to Giscus themes', () => {
    expect(getGiscusTheme('light')).toBe('light');
    expect(getGiscusTheme('dark')).toBe('dark_dimmed');
  });
});
