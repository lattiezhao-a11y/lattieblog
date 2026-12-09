# 03: Three-Column Academic Spread, Tufte Sidenotes & Image Lightbox

**What to build:** Upgrade Essay reading pages to the desktop three-column Variant A Monograph Folio reading spread—a sticky left Table of Contents tracking active headings, a centered readable prose column, and a right Tufte margin column displaying sequentially numbered `Sidenote` annotations without overlapping body prose—with responsive narrow-viewport adaptation that collapses the outline to the top and turns each sidenote superscript marker into an interactive inline expandable annotation. Also add build-time optimization for co-located relative article images paired with an accessible click-to-zoom Lightbox overlay dismissible via Escape key or backdrop click.

**Blocked by:** 02: Dual-Track Content Collections, Home Index & Essays/Notes Archives

**Status:** ready-for-agent

- [ ] Desktop Essay viewport renders sticky left TOC, centered prose measure, and right-margin Tufte sidenotes aligned cleanly without overlapping body text
- [ ] Clicking TOC items navigates to matching section headings and active heading tracks scroll
- [ ] Mobile viewport collapses TOC cleanly and clicking a sidenote marker toggles its inline annotation open and closed
- [ ] Co-located relative images in articles optimize at build time and open in a full-screen Lightbox on click, closing via Escape key or backdrop click
- [ ] Playwright verifies both desktop and mobile viewports end-to-end against built static output
