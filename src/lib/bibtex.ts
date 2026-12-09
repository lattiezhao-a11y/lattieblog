/**
 * Pure, deterministic BibTeX `@misc` citation generation for published Essays.
 */

export interface BibtexInput {
  author: string;
  title: string;
  publishedAt: Date;
  url: string;
}

const TITLE_STOP_WORDS = new Set(['a', 'an', 'the', 'of', 'on', 'in', 'and', 'for', 'to', 'as']);

const LATEX_ESCAPES: Record<string, string> = {
  '\\': '\\textbackslash{}',
  '{': '\\{',
  '}': '\\}',
  '&': '\\&',
  '%': '\\%',
  $: '\\$',
  '#': '\\#',
  _: '\\_',
  '^': '\\textasciicircum{}',
  '~': '\\textasciitilde{}',
};

/** Escapes LaTeX/BibTeX special characters in a single pass. Non-ASCII text is preserved. */
export function escapeBibtex(value: string): string {
  return value.replace(/[\\{}&%$#_^~]/g, (ch) => LATEX_ESCAPES[ch]);
}

function toAsciiWord(token: string): string {
  return token
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/** Builds a citation key: `<author surname><year><first significant title word>`. */
export function buildBibtexKey(author: string, year: number, title: string): string {
  const authorTokens = author.trim().split(/\s+/).map(toAsciiWord).filter(Boolean);
  const surname = authorTokens.at(-1) ?? 'anon';

  const titleWord =
    title
      .trim()
      .split(/\s+/)
      .map(toAsciiWord)
      .find((word) => word.length > 0 && !TITLE_STOP_WORDS.has(word)) ?? 'untitled';

  return `${surname}${year}${titleWord}`;
}

/** Generates a deterministic `@misc` BibTeX entry with aligned fields. */
export function generateBibtex({ author, title, publishedAt, url }: BibtexInput): string {
  const year = publishedAt.getUTCFullYear();
  const key = buildBibtexKey(author, year, title);
  return [
    `@misc{${key},`,
    `  author = {${escapeBibtex(author)}},`,
    `  title  = {${escapeBibtex(title)}},`,
    `  year   = {${year}},`,
    `  url    = {${url.replace(/[{}]/g, encodeURIComponent)}}`,
    '}',
  ].join('\n');
}
