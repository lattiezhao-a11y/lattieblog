# 03: Three-Column Academic Spread, Tufte Sidenotes & Image Lightbox

**What to build:** Upgrade Essay reading pages to the desktop three-column Variant A Monograph Folio reading spread—a sticky left Table of Contents tracking active headings, a centered readable prose column, and a right Tufte margin column displaying sequentially numbered `Sidenote` annotations without overlapping body prose—with responsive narrow-viewport adaptation that collapses the outline to the top and turns each sidenote superscript marker into an interactive inline expandable annotation. Also add build-time optimization for co-located relative article images paired with an accessible click-to-zoom Lightbox overlay dismissible via Escape key or backdrop click.

**Blocked by:** 02: Dual-Track Content Collections, Home Index & Essays/Notes Archives

**Status:** ready-for-agent

- [x] Desktop Essay viewport renders sticky left TOC, centered prose measure, and right-margin Tufte sidenotes aligned cleanly without overlapping body text
- [x] Clicking TOC items navigates to matching section headings and active heading tracks scroll
- [x] Mobile viewport collapses TOC cleanly and clicking a sidenote marker toggles its inline annotation open and closed
- [x] Co-located relative images in articles optimize at build time and open in a full-screen Lightbox on click, closing via Escape key or backdrop click
- [x] Playwright verifies both desktop and mobile viewports end-to-end against built static output

## Comments

- Implemented on branch `t3/three-column-sidenotes-lightbox` (commit `8833622`) and merged into `feat/lattie-blog` (`0ac6e2c`).
- Integrated all Wave 3 features (Tickets 03, 04, 05, 06) and verified on `feat/lattie-blog`: `npm run build` (Astro + image optimization + Pagefind) passed, `npx tsc --noEmit` passed, `npm test` passed (12 files, 72 tests), `npm run test:e2e` passed (42 tests).
