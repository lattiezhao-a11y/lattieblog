# 06: RSS & Atom Syndication Feeds and Build-Time OpenGraph Cards

**What to build:** Chronological RSS and Atom XML syndication feeds aggregating all published Essays and Notes (excluding drafts) with full titles, abstracts/excerpts, canonical links, and publication dates alongside `<link rel="alternate">` discovery metadata and visible feed links, plus build-time static PNG OpenGraph card generation styled in Warm Paper and Editorial Crimson with the site emblem, entry title, and track/topic labels for the default site card and every published Essay and Note, wired into canonical `og:*` and `twitter:*` head meta tags.

**Blocked by:** 02: Dual-Track Content Collections, Home Index & Essays/Notes Archives

**Status:** ready-for-agent

- [x] Static build outputs well-formed RSS and Atom XML feeds containing published Essays and Notes sorted newest-first and excluding drafts
- [x] Site `<head>` includes proper `<link rel="alternate">` discovery tags for RSS and Atom feeds
- [x] Build generates valid PNG OpenGraph images (verified PNG magic header and standard 1200x630 dimensions) for the default site card and each published Essay/Note
- [x] HTML `<head>` of every page wires canonical `og:title`, `og:description`, `og:image`, and `twitter:card` tags pointing to its generated OG card
- [x] Automated build-artifact & Playwright tests validate XML structure, PNG headers, and meta tag wiring

## Comments

- Implemented on branch `t3/add-rss-atom-og-cards` (commit `7dd60bc`) and merged into `feat/lattie-blog`.
- Verified on `feat/lattie-blog`: `npm run build` generated `/rss.xml`, `/atom.xml`, and 9 1200x630 OG PNG cards alongside 23 HTML pages; `npx tsc --noEmit` passed; `npm test` passed (6 files, 42 tests); `npm run test:e2e` passed (24 tests).
