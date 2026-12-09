# 07: Full Starter Showcase Content, Softmax Island & Zero-JS Verification

**What to build:** Author the complete v1 starter showcase content and run final end-to-end verification across the integrated publication: (1) complete Featured Essay *"The Information Geometry of Softmax Attention"* (`AI`, `Math`; `Geometry of Deep Learning · Part II`) unifying KaTeX derivations, `Definition`/`Theorem`/`Proof`/`Remark` environments, numbered Tufte `Sidenote` annotations, an Obsidian `[!intuition]` callout, a highlighted Shiki Python block, a Mermaid dual-map diagram, a co-located figure opening in the Lightbox, BibTeX citation, and an embedded interactive **Softmax Attention Temperature & Entropy** React Island whose temperature slider updates simplex probabilities, bar heights, and Shannon entropy live; (2) complete Working Note *"A Two-Line Proof of the Variational Representation of KL Divergence"* (`evergreen`, `Math`/`AI`) exercising KaTeX math, an Obsidian callout, and a brief occasional CJK phrase sanity check; (3) polished About template; and (4) Playwright assertions verifying both live Softmax island interactivity AND the strict guarantee that non-interactive pages (such as the Working Note) ship zero React runtime JavaScript in their built HTML.

**Blocked by:** 03: Three-Column Academic Spread, Tufte Sidenotes & Image Lightbox; 04: Academic MDX Authoring Pipeline — KaTeX, Shiki, Environments, Callouts & Mermaid; 05: Offline Pagefind Search, BibTeX Citation & Toggleable Giscus; 06: RSS & Atom Syndication Feeds and Build-Time OpenGraph Cards

**Status:** ready-for-agent

- [ ] Featured Essay renders every authoring primitive cohesively (KaTeX, Theorem/Proof, Tufte Sidenotes, Obsidian callout, Shiki code, Mermaid diagram, co-located image Lightbox, BibTeX, interactive Softmax island)
- [ ] Dragging the Softmax temperature slider updates displayed bar heights, percentages, and Shannon entropy `H(p)` live in Playwright
- [ ] Working Note renders cleanly as a standalone page with maturity pill, Obsidian callout, KaTeX math, and calm CJK fallback typography
- [ ] Built HTML of non-interactive pages (such as the Working Note) includes zero React/framework client bundle scripts (0 KB React island overhead)
- [ ] Full static build (including Pagefind), Vitest suite, and complete Playwright E2E suite pass green with zero console errors
