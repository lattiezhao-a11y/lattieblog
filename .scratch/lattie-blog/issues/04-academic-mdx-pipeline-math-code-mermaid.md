# 04: Academic MDX Authoring Pipeline — KaTeX, Shiki, Environments, Callouts & Mermaid

**What to build:** The complete technical and academic Markdown/MDX authoring pipeline: build-time KaTeX inline and display mathematics (using self-hosted KaTeX stylesheets and fonts, with optional equation numbering), dual-theme Shiki syntax highlighting synchronized with Warm Paper and Warm Ink palettes (language or filename header, optional line numbers, highlighted focal line ranges, and a one-click Copy button with visual confirmation), dedicated MDX academic environment components (`Definition`, `Theorem`, `Lemma`, `Proof` with QED tombstone, and `Remark`) styled with Editorial Crimson Monograph Folio accents, Obsidian-compatible blockquote callout transformation (`> [!note]`, `> [!intuition]`, `> [!warning]`, `> [!tip]`, etc.), and theme-adaptive Mermaid diagram rendering that harmonizes smoothly across light/dark theme switches.

**Blocked by:** 02: Dual-Track Content Collections, Home Index & Essays/Notes Archives

**Status:** ready-for-agent

- [x] Inline and display LaTeX equations compile at build time via KaTeX with zero raw `$` delimiters left in rendered HTML and self-hosted KaTeX fonts
- [x] Shiki code blocks render dual light/dark themes, display language/filename header, support line numbers and focal line highlights, and copy code cleanly on button click with visible feedback
- [x] `Definition`, `Theorem`, `Lemma`, `Proof` (with QED square), and `Remark` MDX components render with distinct Monograph Folio crimson styling
- [x] Obsidian blockquote callouts (`> [!note]`, `> [!intuition]`, `> [!warning]`, etc.) transform automatically into editorial callout boxes
- [x] Mermaid diagrams render crisp SVGs inline and adapt harmoniously when toggling light/dark themes
- [x] Playwright verifies every authoring primitive in built static output

## Comments

- Implemented on branch `t3/academic-mdx-pipeline` (commit `69b0e73`) and merged into `feat/lattie-blog` (`1c2b472`).
- Verified on `feat/lattie-blog`: `npm run build` (Astro + Pagefind) passed, `npx tsc --noEmit` passed, `npm test` passed (11 files, 66 tests), `npm run test:e2e` passed (38 tests).
