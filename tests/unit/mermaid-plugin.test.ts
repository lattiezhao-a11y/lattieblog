import rehypeStringify from 'rehype-stringify';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { describe, expect, it } from 'vitest';
import { remarkMermaid } from '../../src/lib/markdown/remark-mermaid';

async function render(markdown: string): Promise<string> {
  const file = await unified().use(remarkParse).use(remarkMermaid).use(remarkRehype).use(rehypeStringify).process(markdown);
  return String(file).replace(/>\s+</g, '><');
}

describe('remarkMermaid', () => {
  it('turns a ```mermaid fence into a diagram figure holding the escaped source (not a code block)', async () => {
    const html = await render('```mermaid\ngraph LR\n  A --> B<br/>\n```');
    expect(html).toBe(
      '<figure class="mermaid-figure" data-mermaid=""><pre class="mermaid-source">graph LR\n  A --> B&#x3C;br/></pre></figure>',
    );
    expect(html).not.toContain('language-mermaid');
  });

  it('leaves other code fences alone', async () => {
    const html = await render('```ts\nconst a = 1;\n```');
    expect(html).toContain('<code class="language-ts">');
  });
});
