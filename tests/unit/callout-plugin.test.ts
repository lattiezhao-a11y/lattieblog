import { describe, expect, it } from 'vitest';
import rehypeStringify from 'rehype-stringify';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { remarkCallouts } from '../../src/lib/markdown/remark-callouts';

async function render(markdown: string): Promise<string> {
  const file = await unified()
    .use(remarkParse)
    .use(remarkCallouts)
    .use(remarkRehype)
    .use(rehypeStringify)
    .process(markdown);
  // Inter-tag newlines are serialisation detail, not behaviour.
  return String(file).replace(/>\s+</g, '><');
}

describe('remarkCallouts (Obsidian blockquote callouts)', () => {
  it('turns `> [!note]` into a semantic aside with a default title and body', async () => {
    const html = await render('> [!note]\n> Keep the prompt delimiter explicit.');
    expect(html).toBe(
      '<aside class="callout callout-note" data-callout="note" role="note">' +
        '<p class="callout-title">Note</p>' +
        '<div class="callout-body"><p>Keep the prompt delimiter explicit.</p></div>' +
        '</aside>',
    );
  });

  it('uses the custom title written after the marker and keeps inline markdown in the body', async () => {
    const html = await render('> [!intuition] Why rank collapses\n> The metric *degenerates* at $\\tau \\to 0$.');
    expect(html).toContain('class="callout callout-intuition" data-callout="intuition"');
    expect(html).toContain('<p class="callout-title">Why rank collapses</p>');
    expect(html).toContain('<div class="callout-body"><p>The metric <em>degenerates</em> at $\\tau \\to 0$.</p></div>');
    expect(html).not.toContain('[!intuition]');
  });

  it('normalises the type case-insensitively and supports warning/tip and multi-paragraph bodies', async () => {
    const warning = await render('> [!WARNING] Careful\n>\n> First.\n>\n> Second.');
    expect(warning).toContain('class="callout callout-warning" data-callout="warning"');
    expect(warning).toContain('<p class="callout-title">Careful</p>');
    expect(warning).toContain('<div class="callout-body"><p>First.</p><p>Second.</p></div>');

    const tip = await render('> [!tip]-\n> Folded marker is tolerated.');
    expect(tip).toContain('data-callout="tip"');
    expect(tip).toContain('<p class="callout-title">Tip</p>');
  });

  it('leaves ordinary blockquotes untouched', async () => {
    const html = await render('> Just a quotation, [!not] a callout.');
    expect(html).toBe('<blockquote><p>Just a quotation, [!not] a callout.</p></blockquote>');
  });
});
