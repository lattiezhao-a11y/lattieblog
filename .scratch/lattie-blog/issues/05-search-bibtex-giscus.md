# 05: Offline Pagefind Search, BibTeX Citation & Toggleable Giscus

**What to build:** Three scholarly discovery and discussion utilities wired into the static build and article pages: (1) post-build Pagefind static full-text indexing paired with a global search modal triggered via `⌘K`, `Ctrl+K`, `/` (strictly ignored when focus is inside input, textarea, or contenteditable elements), or header search button; (2) deterministic `@misc` BibTeX citation generation rendered at the bottom of Essays with a one-click Copy button and feedback (covered by Vitest for escaping and formatting); and (3) a clean Giscus discussion wrapper at the bottom of articles that respects per-post `comments: false` opt-out and handles unconfigured placeholder Giscus identifiers cleanly without broken iframes or console errors.

**Blocked by:** 02: Dual-Track Content Collections, Home Index & Essays/Notes Archives

**Status:** ready-for-agent

- [x] Build pipeline generates Pagefind search index over published Essays and Notes (excluding drafts)
- [x] Pressing `⌘K` / `Ctrl+K` or `/` (outside text inputs) or clicking the header search button opens the search modal, queries Pagefind offline, and navigates to matching entries
- [x] Essays display an auto-generated `@misc` BibTeX citation block with a working Copy button and confirmation feedback; Vitest verifies BibTeX formatting and special character escaping
- [x] Giscus wrapper honors per-post `comments: false` opt-out and handles placeholder config cleanly without console errors or broken iframes
- [x] Playwright verifies search modal keyboard behavior, live search hits, BibTeX copy, and comment toggle behavior

## Comments

- Implemented on branch `t3/add-search-bibtex-giscus` (commit `dc8b73a`) and merged into `feat/lattie-blog` (`5c99158`).
- Verified on `feat/lattie-blog`: `npm run build` (Astro + Pagefind indexing 8 entries, 664 words) passed, `npx tsc --noEmit` passed, `npm test` passed (8 files, 56 tests), `npm run test:e2e` passed (32 tests).
