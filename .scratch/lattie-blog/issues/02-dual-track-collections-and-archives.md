# 02: Dual-Track Content Collections, Home Index & Essays/Notes Archives

**What to build:** Strictly validated `Essays` and `Notes` content collections enforcing the specification's EssayFrontmatter and NoteFrontmatter domain contracts (non-empty `topics` subset of `CS | AI | Math`, `status` enum of `seed | budding | evergreen`, freeform `tags`, optional `series` title and order, `featured`, `comments`, and exclusion of `draft: true` entries from all built output), paired with pure domain helpers for multi-topic filtering, maturity filtering, tag aggregation, deterministic series ordering, and reading-time calculation. Wire up the populated Home index (Roman-numeral Selected Essays TOC + two-column Recent Working Notes grid + topic filter chips), full Essays and Notes archive pages with working filters and tag browsing views, standalone Essay and Note detail pages displaying publication/revision dates, reading time, and Series previous/next navigation, plus starter seed fixtures (including a `draft: true` entry verifying exclusion) covered by Vitest and Playwright tests.

**Blocked by:** 01: Walking Skeleton — Monograph Folio Shell, Theme Toggle, Config & Test Harnesses

**Status:** ready-for-agent

- [x] Vitest validates Essay/Note frontmatter schemas (accepting valid entries, rejecting empty topics, invalid maturity status, missing abstract/excerpt, invalid dates) and verifies multi-topic filtering, series ordering, and reading time calculation
- [x] Home page displays Roman-numeral Selected Essays TOC, 2-column Recent Working Notes with maturity badges (`seed`/`budding`/`evergreen`), and interactive topic filters (`ALL`, `CS`, `AI`, `Math`)
- [x] Essays archive filters by multi-disciplinary topics and supports browsing by tag and viewing series groupings
- [x] Notes archive lists compact standalone short entries filterable by topic and maturity status, each linking to its dedicated permalink page
- [x] Series essays display series title, part order, and working previous/next links
- [x] Entries marked `draft: true` never appear in built routes, archives, or home lists

## Comments

- Implemented on branch `t3/dual-track-collections-archives` (commit `86f8c80`) and merged into `feat/lattie-blog`.
- Verified on `feat/lattie-blog`: `npx astro sync && npx tsc --noEmit` passed, `npm run build` built 23 static routes (drafts excluded), `npm test` passed (5 files, 37 tests), `npm run test:e2e` passed (16 tests).
