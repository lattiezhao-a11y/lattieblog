import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { unified } from '@astrojs/markdown-remark';
import tailwindcss from '@tailwindcss/vite';
import rehypeKatex from 'rehype-katex';
import remarkMath from 'remark-math';
import { SITE_CONFIG } from './src/site.config';
import { remarkCallouts } from './src/lib/markdown/remark-callouts';
import { remarkMermaid } from './src/lib/markdown/remark-mermaid';
import { codeBlockTransformer } from './src/lib/markdown/shiki-code-block';

export default defineConfig({
  site: SITE_CONFIG.url,
  output: 'static',
  integrations: [mdx(), react()],
  markdown: {
    // Academic pipeline: build-time KaTeX, Obsidian callouts, Mermaid figures (rendered client-side).
    processor: unified({
      remarkPlugins: [remarkMath, remarkCallouts, remarkMermaid],
      rehypePlugins: [[rehypeKatex, { strict: 'ignore' }]],
    }),
    shikiConfig: {
      // Warm Paper (light, default) / Warm Ink (dark) — toggled by [data-theme="dark"] in academic-mdx.css.
      themes: { light: 'vitesse-light', dark: 'vitesse-dark' },
      defaultColor: 'light',
      transformers: [codeBlockTransformer()],
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
