import type { Code, Root } from 'mdast';
import { visit } from 'unist-util-visit';

/**
 * Turn ```mermaid fences into `<figure class="mermaid-figure" data-mermaid>` holding the raw
 * source in a `<pre class="mermaid-source">`. The figure is not a `pre > code.language-*`
 * pair, so Shiki skips it; the client script renders the SVG (and re-renders on theme change).
 */
export function remarkMermaid() {
  return (tree: Root) => {
    visit(tree, 'code', (node: Code, index, parent) => {
      if (node.lang !== 'mermaid' || !parent || index === undefined) return;
      // A custom node type so remark-rehype's `code` handler (which adds a <pre>) is bypassed.
      const diagram = {
        type: 'mermaidDiagram',
        data: {
          hName: 'figure',
          hProperties: { className: ['mermaid-figure'], dataMermaid: '' },
          hChildren: [
            {
              type: 'element',
              tagName: 'pre',
              properties: { className: ['mermaid-source'] },
              children: [{ type: 'text', value: node.value }],
            },
          ],
        },
      };
      parent.children[index] = diagram as unknown as Code;
    });
  };
}
