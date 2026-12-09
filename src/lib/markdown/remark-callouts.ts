import type { Blockquote, BlockContent, DefinitionContent, Paragraph, PhrasingContent, Root } from 'mdast';
import { visit } from 'unist-util-visit';

/**
 * Obsidian-compatible callouts:
 *
 *   > [!intuition] Optional title
 *   > Body markdown…
 *
 * becomes `<aside class="callout callout-intuition" data-callout="intuition" role="note">`
 * with a `.callout-title` paragraph and a `.callout-body` wrapper. Fold markers (`+`/`-`)
 * are accepted and ignored. Plain blockquotes are left alone.
 */
const MARKER = /^\[!([A-Za-z][\w-]*)\][+-]?[ \t]*/;

function defaultTitle(type: string): string {
  return type.charAt(0).toUpperCase() + type.slice(1);
}

/** Split the first paragraph's inline children at the first line break. */
function splitFirstLine(children: PhrasingContent[]): { title: PhrasingContent[]; rest: PhrasingContent[] } {
  const title: PhrasingContent[] = [];
  for (let i = 0; i < children.length; i++) {
    const node = children[i];
    if (node.type === 'break') {
      return { title, rest: children.slice(i + 1) };
    }
    if (node.type === 'text' && node.value.includes('\n')) {
      const cut = node.value.indexOf('\n');
      const before = node.value.slice(0, cut);
      const after = node.value.slice(cut + 1);
      if (before) title.push({ type: 'text', value: before });
      const rest = children.slice(i + 1);
      if (after) rest.unshift({ type: 'text', value: after });
      return { title, rest };
    }
    title.push(node);
  }
  return { title, rest: [] };
}

function trimTitle(nodes: PhrasingContent[]): PhrasingContent[] {
  const last = nodes[nodes.length - 1];
  if (last?.type === 'text') {
    last.value = last.value.trimEnd();
    if (!last.value) nodes.pop();
  }
  return nodes;
}

function transform(node: Blockquote): void {
  const first = node.children[0];
  if (first?.type !== 'paragraph') return;
  const lead = first.children[0];
  if (lead?.type !== 'text') return;
  const match = MARKER.exec(lead.value);
  if (!match) return;

  const type = match[1].toLowerCase();
  lead.value = lead.value.slice(match[0].length);
  if (!lead.value) first.children.shift();

  const { title, rest } = splitFirstLine(first.children);
  const titleChildren = trimTitle(title);

  const titleNode: Paragraph = {
    type: 'paragraph',
    children: titleChildren.length ? titleChildren : [{ type: 'text', value: defaultTitle(type) }],
    data: { hProperties: { className: ['callout-title'] } },
  };

  const bodyChildren: Array<BlockContent | DefinitionContent> = [];
  if (rest.length) bodyChildren.push({ type: 'paragraph', children: rest });
  bodyChildren.push(...node.children.slice(1));

  // A container mdast node with `data.hName`; remark-rehype maps it to a <div>.
  const body = {
    type: 'calloutBody',
    children: bodyChildren,
    data: { hName: 'div', hProperties: { className: ['callout-body'] } },
  } as unknown as BlockContent;

  node.children = [titleNode, body];
  node.data = {
    ...node.data,
    hName: 'aside',
    hProperties: { className: ['callout', `callout-${type}`], dataCallout: type, role: 'note' },
  };
}

export function remarkCallouts() {
  return (tree: Root) => {
    visit(tree, 'blockquote', transform);
  };
}
