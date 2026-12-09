import { describe, expect, it } from 'vitest';
import { buildBibtexKey, escapeBibtex, generateBibtex } from '../../src/lib/bibtex';

describe('generateBibtex', () => {
  it('formats a deterministic @misc entry with aligned author, title, year, and url fields', () => {
    const bib = generateBibtex({
      author: 'Lattie',
      title: 'The Information Geometry of Softmax Attention',
      publishedAt: new Date(Date.UTC(2026, 10, 3)),
      url: 'https://lattie.example.com/essays/geometry-of-attention/',
    });

    expect(bib).toBe(
      [
        '@misc{lattie2026information,',
        '  author = {Lattie},',
        '  title  = {The Information Geometry of Softmax Attention},',
        '  year   = {2026},',
        '  url    = {https://lattie.example.com/essays/geometry-of-attention/}',
        '}',
      ].join('\n'),
    );
  });

  it('is stable across repeated calls', () => {
    const input = {
      author: 'Lattie',
      title: 'Delimited Continuations as an IR',
      publishedAt: new Date(Date.UTC(2025, 0, 1)),
      url: 'https://lattie.example.com/essays/delimited-continuations-ir/',
    };
    expect(generateBibtex(input)).toBe(generateBibtex(input));
  });

  it('uses the UTC calendar year of the publication date', () => {
    const bib = generateBibtex({
      author: 'Lattie',
      title: 'Edge of Year',
      publishedAt: new Date('2025-12-31T23:30:00Z'),
      url: 'https://x.test/',
    });
    expect(bib).toContain('year   = {2025}');
    expect(bib.startsWith('@misc{lattie2025edge,')).toBe(true);
  });

  it('escapes LaTeX special characters in author and title but leaves the url verbatim', () => {
    const bib = generateBibtex({
      author: 'Ada & Co_Op',
      title: '100% of $x^2$ #1 {braces} ~tilde \\ back',
      publishedAt: new Date(Date.UTC(2026, 0, 1)),
      url: 'https://x.test/a_b?q=1&r=2#frag',
    });
    expect(bib).toContain('author = {Ada \\& Co\\_Op},');
    expect(bib).toContain(
      'title  = {100\\% of \\$x\\textasciicircum{}2\\$ \\#1 \\{braces\\} \\textasciitilde{}tilde \\textbackslash{} back},',
    );
    expect(bib).toContain('url    = {https://x.test/a_b?q=1&r=2#frag}');
  });
});

describe('escapeBibtex', () => {
  it('leaves plain text and non-ASCII characters untouched', () => {
    expect(escapeBibtex('Gödel, Escher — 汉语')).toBe('Gödel, Escher — 汉语');
  });

  it('escapes each special character exactly once', () => {
    expect(escapeBibtex('\\{}')).toBe('\\textbackslash{}\\{\\}');
  });
});

describe('buildBibtexKey', () => {
  it('combines lowercase ASCII author surname, year, and the first significant title word', () => {
    expect(buildBibtexKey('Lattie', 2026, 'The Information Geometry of Softmax Attention')).toBe(
      'lattie2026information',
    );
  });

  it('uses the last name token of a multi-word author and strips diacritics and punctuation', () => {
    expect(buildBibtexKey('Kurt Gödel', 1931, 'On Formally Undecidable Propositions')).toBe(
      'godel1931formally',
    );
  });

  it('skips leading stop words and punctuation in the title', () => {
    expect(buildBibtexKey('Lattie', 2026, 'A "Two-Line" Proof of KL')).toBe('lattie2026twoline');
  });

  it('falls back to safe placeholders when author or title has no ASCII word', () => {
    expect(buildBibtexKey('汉语', 2026, '汉语')).toBe('anon2026untitled');
  });
});
