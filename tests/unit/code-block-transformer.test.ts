import { codeToHtml } from 'shiki';
import { describe, expect, it } from 'vitest';
import { codeBlockTransformer, parseCodeMeta } from '../../src/lib/markdown/shiki-code-block';

const SOURCE = 'def f(x):\n    y = x * 2\n    z = y + 1\n    return z';

function highlight(lang: string, meta: string): Promise<string> {
  return codeToHtml(SOURCE, {
    lang,
    themes: { light: 'github-light', dark: 'github-dark' },
    meta: { __raw: meta },
    transformers: [codeBlockTransformer()],
  });
}

describe('parseCodeMeta', () => {
  it('reads title, line-number flag and highlight ranges from a fence meta string', () => {
    expect(parseCodeMeta('title="ir/lower.py" showLineNumbers {1,3-4}')).toEqual({
      title: 'ir/lower.py',
      lineNumbers: true,
      highlight: new Set([1, 3, 4]),
    });
    expect(parseCodeMeta('')).toEqual({ title: null, lineNumbers: false, highlight: new Set() });
  });
});

describe('codeBlockTransformer', () => {
  it('wraps the block in a code card with filename + language header', async () => {
    const html = await highlight('python', 'title="lower.py"');
    expect(html).toMatch(/^<figure class="code-card" data-code-block="">/);
    expect(html).toContain('<figcaption class="code-head"><span class="code-title">lower.py</span><span class="code-lang">python</span></figcaption>');
    expect(html).toContain('data-language="python"');
    expect(html).not.toContain('data-line-numbers');
  });

  it('falls back to the language as the only header label without a title', async () => {
    const html = await highlight('python', '');
    expect(html).toContain('<figcaption class="code-head"><span class="code-lang">python</span></figcaption>');
  });

  it('flags line numbers and marks focal lines as highlighted', async () => {
    const html = await highlight('python', 'showLineNumbers {2-3}');
    expect(html).toContain('data-line-numbers=""');
    const lines = [...html.matchAll(/<span class="(line[^"]*)"/g)].map((m) => m[1]);
    expect(lines).toEqual(['line', 'line highlighted', 'line highlighted', 'line']);
  });
});
