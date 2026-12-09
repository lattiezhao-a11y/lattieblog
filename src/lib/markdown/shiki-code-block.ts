import type { Element } from 'hast';
import type { ShikiTransformer } from 'shiki';

export interface CodeMeta {
  title: string | null;
  lineNumbers: boolean;
  highlight: Set<number>;
}

/**
 * Parse a fenced-code meta string such as
 * `title="ir/lower.py" showLineNumbers {1,3-4}`.
 */
export function parseCodeMeta(raw: string): CodeMeta {
  const title = /(?:title|filename)=(?:"([^"]*)"|'([^']*)'|(\S+))/.exec(raw);
  const highlight = new Set<number>();
  const ranges = /\{([\d,\s-]+)\}/.exec(raw);
  if (ranges) {
    for (const part of ranges[1].split(',')) {
      const [start, end = start] = part.trim().split('-').map(Number);
      if (!Number.isInteger(start) || !Number.isInteger(end)) continue;
      for (let n = start; n <= end; n++) highlight.add(n);
    }
  }
  return {
    title: title ? (title[1] ?? title[2] ?? title[3]) : null,
    lineNumbers: /(?:^|\s)(?:showLineNumbers|lineNumbers)(?:\s|$)/.test(raw),
    highlight,
  };
}

function span(className: string, text: string): Element {
  return { type: 'element', tagName: 'span', properties: { className: [className] }, children: [{ type: 'text', value: text }] };
}

/**
 * Shiki transformer producing the Monograph Folio code card:
 * `<figure class="code-card"><figcaption class="code-head">title · lang</figcaption><pre>…</pre></figure>`.
 * The Copy button is added client-side (progressive enhancement).
 */
export function codeBlockTransformer(): ShikiTransformer {
  return {
    name: 'lattie:code-block',
    pre(node) {
      const meta = parseCodeMeta(this.options.meta?.__raw ?? '');
      node.properties['data-language'] = this.options.lang;
      if (meta.lineNumbers) node.properties['data-line-numbers'] = '';
    },
    line(node, line) {
      const meta = parseCodeMeta(this.options.meta?.__raw ?? '');
      if (meta.highlight.has(line)) this.addClassToHast(node, 'highlighted');
    },
    root(root) {
      const meta = parseCodeMeta(this.options.meta?.__raw ?? '');
      const head: Element = {
        type: 'element',
        tagName: 'figcaption',
        properties: { className: ['code-head'] },
        children: [
          ...(meta.title ? [span('code-title', meta.title)] : []),
          span('code-lang', this.options.lang),
        ],
      };
      return {
        ...root,
        children: [
          {
            type: 'element',
            tagName: 'figure',
            properties: { className: ['code-card'], 'data-code-block': '' },
            children: [head, ...(root.children as Element[])],
          },
        ],
      };
    },
  };
}
