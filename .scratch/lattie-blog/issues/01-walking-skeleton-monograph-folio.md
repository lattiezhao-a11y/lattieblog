# 01: Walking Skeleton — Monograph Folio Shell, Theme Toggle, Config & Test Harnesses

**What to build:** A buildable, deployable static publication shell built with Astro, Tailwind CSS, MDX, and React Islands in the validated Variant A (Monograph Folio) academic print aesthetic. Deliver the centered double-hairline masthead (`LATTIE`, italic subtitle, four-item navigation across Home, Essays, Notes, and About, plus theme toggle), self-hosted typography (`Newsreader`, `Inter`, and `JetBrains Mono` with calm system serif fallback for occasional CJK glyphs), Warm Paper light default and Warm Ink dark theme tokens with a pre-paint no-flash head script and persistent toggle, the monochrome fine-line Lorenz phase-space `EX LIBRIS · LATTIE` emblem on Home, a centralized typed site configuration module holding clean placeholders (canonical domain, GitHub/X/Email links, Giscus identifiers), an About template page free of vanity counters, ignore rules excluding build artifacts while preserving deterministic lockfiles, and both testing seams (Vitest for pure logic and Playwright driving the compiled static output).

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

- [x] Static build succeeds cleanly and outputs portable static assets with zero errors
- [x] Home and About routes render HTTP 200 in Playwright with Variant A Monograph Folio masthead, double hairline rule, Warm Paper default palette, Editorial Crimson accent, and Lorenz Ex Libris SVG emblem
- [x] Theme toggle switches between Warm Paper and Warm Ink, persists across reloads, and applies before first paint without light-mode flash
- [x] Self-hosted fonts bundle cleanly (no external Google Fonts network requests required) with system serif CJK fallback configured
- [x] Centralized site configuration drives branding, nav, and About external links from one module
- [x] Vitest and Playwright harnesses execute cleanly against the real built static output

## Comments

- Implemented on branch `t3/ticket-01-monograph-folio` (commit `548d413`) and merged into `feat/lattie-blog`.
- Verified on `feat/lattie-blog`: `npx tsc --noEmit` passed, `npm run build` built 4 static routes, `npm test` passed (3 files, 17 tests), `npm run test:e2e` passed (9 tests).
