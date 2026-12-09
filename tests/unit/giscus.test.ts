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

  it('falls back to an unconfigured placeholder for placeholder or empty IDs', () => {
    expect(resolveGiscusEmbed(true, SITE_CONFIG.giscus)).toEqual({ kind: 'unconfigured' });
    expect(resolveGiscusEmbed(true, { ...REAL, categoryId: '' })).toEqual({ kind: 'unconfigured' });
  });

  it('emits the standard Giscus data attributes when configured', () => {
    expect(resolveGiscusEmbed(true, REAL)).toEqual({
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
