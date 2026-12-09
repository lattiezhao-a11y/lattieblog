import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { applyPersonalConfigSource, parseDotEnv } from '../../scripts/apply-personal-config.mjs';

describe('apply-personal-config helpers', () => {
  it('parses write_env single-quoted values including escaped apostrophes and empty strings', () => {
    const parsed = parseDotEnv(`
# comment
SITE_TITLE='Lattie'\\''s Lab'
SITE_URL='https://lattiezhao-a11y.github.io'
SOCIAL_X=''
SOCIAL_EMAIL='lattie@example.org'
`);

    expect(parsed).toEqual({
      SITE_TITLE: "Lattie's Lab",
      SITE_URL: 'https://lattiezhao-a11y.github.io',
      SOCIAL_X: '',
      SOCIAL_EMAIL: 'lattie@example.org',
    });
  });

  it('updates SITE_CONFIG fields cleanly while clearing optional links set to empty or none', () => {
    const source = fs.readFileSync(path.resolve(process.cwd(), 'src/site.config.ts'), 'utf8');
    const updated = applyPersonalConfigSource(source, {
      SITE_TITLE: "Lattie's Archive",
      SITE_SUBTITLE: 'Systems, TinyML, and Convex Duality',
      SITE_URL: 'https://lattiezhao-a11y.github.io',
      EPIGRAPH_HIGHLIGHT: 'embedded systems and learning theory',
      SOCIAL_EMAIL: 'lattie@kit.example.edu',
      SOCIAL_X: 'none',
      SOCIAL_HOMEPAGE: 'https://lattiezhao-a11y.github.io/',
      GISCUS_CATEGORY: 'General',
      GISCUS_CATEGORY_ID: 'DIC_kwDOWNLaZgReal',
    });

    expect(updated).toContain("title: 'Lattie\\'s Archive'");
    expect(updated).toContain("subtitle: 'Systems, TinyML, and Convex Duality'");
    expect(updated).toContain("url: 'https://lattiezhao-a11y.github.io'");
    expect(updated).toContain("highlight: 'embedded systems and learning theory'");
    expect(updated).toContain("email: 'lattie@kit.example.edu'");
    expect(updated).toContain("x: ''");
    expect(updated).toContain("category: 'General'");
    expect(updated).toContain("categoryId: 'DIC_kwDOWNLaZgReal'");
    // Should not disturb helper functions below SITE_CONFIG
    expect(updated).toContain('export function validateSiteConfig');
  });
});
