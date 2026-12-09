# LattieBlog — Personal Academic CS / AI / Math Blog

Status: ready-for-agent

## Problem Statement

As an independent learner and writer exploring Computer Science, Artificial Intelligence, and Mathematics, Lattie needs a personal publishing home on the web that treats technical writing with the rigor and quiet permanence of an academic press. Existing generic blog templates and hosted CMS platforms create friction in both directions:

- **Publishing perfectionism blocks momentum**: when every post is expected to be a polished essay, half-formed derivations, paper annotations, and geometric intuitions never get written down.
- **Technical expression feels bolted on**: mathematics, code listings, diagrams, marginal commentary, and interactive explorations rarely share coherent typography or layout discipline.
- **Maintenance and bloat distract from thinking**: managing databases, online editors, or heavy client-side frameworks shifts energy away from local writing in plain files and version control.

Lattie needs a unified, English-primary static blog tailored for an international technical and academic readership—one that invites both polished long-form essays and evolving working notes under an authentic classical print aesthetic.

## Solution

Build **Lattie**, a static, Git-driven personal academic publication using the validated **Monograph Folio** design (Prototype Variant A). The site pairs a calm, warm-paper editorial design system—grounded in serif typography and an editorial crimson accent—with a dual-track content architecture:

- **Essays**: long-form, deeply argued analyses organized into a Roman-numeral table of contents on the front page and read in a classic three-column academic spread (sticky left table of contents, centered prose column, and right-hand Tufte margin sidenotes that collapse cleanly inline on narrow screens).
- **Notes**: shorter, lower-friction derivations, paper sketches, and intuitions, each published at its own standalone URL with a growth maturity status (`seed`, `budding`, or `evergreen`) and surfaced through a compact scannable index.

Everything is authored locally in Markdown and MDX with co-located assets, validated strictly at build time, and compiled into zero-bloat static HTML, RSS/Atom feeds, OpenGraph preview cards, and an offline local search index ready for deployment to Cloudflare Pages, Vercel, or GitHub Pages.

## User Stories

1. As a first-time international CS/AI/Math reader, I want to land on a calm, uncrowded Home page featuring an introduction, a mathematical Ex Libris emblem, Selected Essays, and Recent Working Notes, so that I immediately understand Lattie's focus and best work.
2. As a reader browsing the Home page, I want Selected Essays numbered with Roman numerals alongside concise abstracts, dates, reading times, and topic tags, so that the archive feels like a curated monograph rather than a noisy feed.
3. As a reader exploring specific disciplines, I want to filter Essays and Notes by one or more core topics (`CS`, `AI`, `Math`), so that cross-disciplinary work (such as AI optimization theory tagged with both `AI` and `Math`) appears accurately under every relevant domain.
4. As a reader browsing Working Notes, I want to see each note's maturity badge (`seed`, `budding`, or `evergreen`) and inspect a compact index with filters by topic and maturity, so that I know whether a piece is an early sketch or a settled reference.
5. As a reader opening a Working Note, I want it to have its own dedicated, cleanly formatted permalink page rather than an ephemeral feed snippet, so that I can bookmark, share, and cite mathematical derivations or paper notes cleanly.
6. As a reader interested in a multi-part topic, I want posts belonging to a `Series` to display their series title, part order, and previous/next series navigation links, so that I can follow a structured sequence of arguments without losing context.
7. As a reader exploring finer-grained subjects, I want posts to display freeform tags and let me browse entries sharing a tag, so that I can follow specific threads such as `transformers` or `compilers`.
8. As a reader visiting the About page, I want to see Lattie's background, CS/AI/Math research interests, and external contact/social links (such as GitHub, X, Email, and RSS), so that I can connect or follow further work.
9. As a reader inspecting a long-form Essay on desktop viewports, I want a sticky left table of contents alongside a centered readable prose column and right-margin Tufte sidenotes, so that I can navigate sections and read side commentary without losing my place in the main text.
10. As a reader viewing an Essay or Note on a mobile phone or narrow viewport, I want margin sidenotes to transition cleanly into toggleable inline annotations next to their reference markers, so that no commentary is clipped or hidden on small screens.
11. As a reader preferring low-glare reading at night or matching my OS setting, I want a persistent theme toggle between Warm Paper (light default) and Warm Ink (dark paper), so that the typography, accent red, formulas, code blocks, and diagrams stay comfortable without blinding contrast.
12. As a returning reader using dark mode, I want my chosen theme applied before first paint, so that page loads and route transitions never flash bright white.
13. As a reader studying mathematical derivations, I want inline and display LaTeX equations rendered crisply via KaTeX with matching serif proportions and optional equation numbering, so that dense notation remains legible across devices.
14. As a reader scanning formal arguments, I want dedicated academic blocks for `Definition`, `Theorem`, `Lemma`, `Proof`, and `Remark` styled with crisp editorial crimson rules and typography, so that formal claims stand apart visually from surrounding narrative.
15. As a reader skimming conceptual explanations, I want Obsidian-compatible callout blocks (such as `[!note]`, `[!warning]`, and `[!intuition]`) rendered consistently, so that key caveats and intuitive takeaways stand out clearly.
16. As a reader studying code implementations, I want syntax-highlighted code blocks displaying language/filename headers, optional line numbers, highlighted focal lines, and a one-click Copy button, so that I can inspect and reuse snippets effortlessly.
17. As a reader examining system architectures or proofs via diagrams, I want Mermaid diagrams rendered cleanly inline and automatically harmonized with the current light or dark paper palette, so that figures look native to the publication.
18. As a reader inspecting detailed figures or charts inside an article, I want to click embedded images to view them in a full-screen Lightbox overlay and dismiss it with Escape or a backdrop click, so that fine details are easy to examine.
19. As a reader encountering occasional Chinese terms or annotations mixed into English prose, I want CJK characters rendered with a calm system serif fallback aligned with the surrounding line height, so that bilingual phrases never look jarring.
20. As a reader exploring interactive mathematical or ML concepts inside an Essay, I want embedded interactive widgets (such as a Softmax temperature slider updating simplex probabilities and Shannon entropy in real time) to work smoothly, while plain prose/math articles ship zero unnecessary client framework JavaScript so pages open instantaneously.
21. As a reader looking for a specific concept across the entire site, I want to press `⌘K` (or `/` when not typing in an input field) or click a subtle Search trigger to search titles, abstracts, and article bodies instantly offline, so that I can jump straight to any theorem, note, or term.
22. As a reader using a feed reader, I want standard RSS and Atom feeds covering Essays and Notes with full metadata and links, so that I can subscribe to new publications reliably.
23. As a researcher or student referencing Lattie's writing, I want a BibTeX citation block at the bottom of Essays with a one-click Copy button and confirmation feedback, so that I can cite posts accurately in papers or notes.
24. As a reader wanting to discuss an article's technical points, I want an embedded Giscus comment thread (supporting Markdown and LaTeX) at the bottom of posts where comments are enabled, while allowing individual posts to opt out cleanly.
25. As a reader sharing an article link on X, Hacker News, or Reddit, I want each page to serve a tailored build-time OpenGraph preview image bearing the post title, track, and Warm Paper / Crimson editorial visual identity, so that shared links look authoritative.
26. As a reader seeking focused scholarly reading, I want the site free of vanity view counters, like buttons, popups, or ad trackers, so that the page remains serene and distraction-free.
27. As the author (Lattie), I want to write every Essay and Note locally in Markdown or MDX using my preferred editor and publish via `git push`, so that my writing stays portable, versioned, and effortless to back up.
28. As the author, I want to store figures alongside an article and reference them via relative paths, expecting the build pipeline to optimize, size, and wire them for Lightbox viewing automatically, so that organizing article assets stays natural.
29. As the author, I want strict build-time validation of frontmatter fields (required metadata, valid topic enum values, valid maturity statuses, draft exclusion), so that malformed metadata or accidental unpublished drafts cannot silently break production.
30. As the author, I want site identity, author bio links, domain URL, navigation structure, and Giscus repository parameters managed in one centralized configuration module, so that rebranding or updating social handles takes one edit.
31. As the author, I want to deploy the compiled static output directly to Cloudflare Pages, Vercel, or GitHub Pages without server runtime configuration, so that hosting remains zero-maintenance and globally fast.
32. As the author inspecting the initial deliverable, I want one complete Featured Essay demonstrating every authoring capability (KaTeX, Theorem/Proof, Sidenotes, Shiki code, Mermaid diagram, interactive React math widget, BibTeX), one complete Working Note, and a structured About template out of the box, so that I can immediately experience the final aesthetic and reuse them as writing templates.

## Implementation Decisions

### 1. Architecture & Static Build Pipeline
- **Framework & Rendering Model**: Built on Astro static site generation with Tailwind CSS, MDX, and React Islands. Non-interactive articles and index pages emit zero framework client JavaScript; interactive React components mount selectively only on articles that embed them.
- **Portability**: Outputs pure static assets compatible out of the box with Cloudflare Pages, Vercel, and GitHub Pages without server-side routes, databases, or runtime APIs.
- **Asset & Font Strategy**: All core fonts (`Newsreader` serif for prose and display titles, `Inter` sans-serif for UI metadata and labels, `JetBrains Mono` monospace for code and dates, plus KaTeX math fonts) are self-hosted via local font packages and bundled into the static output. Occasional CJK characters fall back cleanly to system serif stacks (`Songti SC`, `Noto Serif SC`, `PingFang SC`) harmonized with the body line height.

### 2. Visual Design System — Monograph Folio (Variant A)
- **Aesthetic & Color Tokens**: Preserves the Warm Paper & Warm Ink palette with Editorial Crimson accent validated in Prototype Variant A. Below is the exact semantic color token mapping carried over from the validated Variant A prototype:

```css
/* Taken from Prototype Variant A (Monograph Folio) */
:root {
  --paper: #faf8f3;
  --paper-elev: #f3efe6;
  --paper-code: #f1ede4;
  --ink: #1e1b18;
  --ink-soft: #4e473f;
  --ink-muted: #7b7267;
  --rule: #e2dacd;
  --rule-strong: #c8beae;
  --crimson: #9e2a2b;
  --crimson-soft: rgba(158, 42, 43, 0.08);
  --crimson-border: rgba(158, 42, 43, 0.28);
}

[data-theme="dark"] {
  --paper: #171513;
  --paper-elev: #201d1a;
  --paper-code: #24201c;
  --ink: #ebe5dc;
  --ink-soft: #bdb4a7;
  --ink-muted: #8c8377;
  --rule: #2e2924;
  --rule-strong: #433c35;
  --crimson: #e06a62;
  --crimson-soft: rgba(224, 106, 98, 0.12);
  --crimson-border: rgba(224, 106, 98, 0.34);
}
```

- **Masthead & Global Chrome**: Centered Variant A press masthead featuring tracked uppercase `LATTIE` wordmark, italic subtitle, four-item top navigation (`Home`, `Essays`, `Notes`, `About`) with crimson active underline, compact utility actions (`⌘K` Search trigger, RSS link, Dark/Paper theme toggle), and a classic double-hairline bottom border.
- **Home Composition**: Hero epigraph paired beside a monochrome fine-line Lorenz phase-space `EX LIBRIS · LATTIE` SVG emblem that adapts via CSS custom properties to both themes; topic filter chips (`ALL`, `CS`, `AI`, `Math`); Roman-numeral **Selected Essays** list showing title, abstract, date, reading time, and topic tags; and a two-column **Recent Working Notes** grid displaying maturity status pills (`seed`, `budding`, `evergreen`).
- **Four-Route Information Architecture**:
  - **Home**: Epigraph + Ex Libris emblem, Featured/Selected Essays, Recent Working Notes.
  - **Essays**: Full essay archive filterable by multi-select/single topic (`CS`, `AI`, `Math`), tags, and series groupings.
  - **Notes**: Compact standalone index of working notes filterable by topic and maturity status.
  - **About**: Author profile, CS/AI/Math interests, colophon/typography note, and external links.
- **Long-Form Essay Reading Spread**: Desktop viewports render a balanced three-column spread: sticky left Table of Contents tracking active headings, centered prose column (`~62ch–66ch` line measure), and right Tufte margin column hosting numbered `Marginalia` aligned cleanly without overlapping body text. On narrow/mobile viewports, the left TOC collapses to an expandable outline at top and each sidenote marker toggles an inline indented annotation block.

### 3. Content Domain, Collections & Centralized Configuration
- **Two Separate Content Collections**: `Essays` and `Notes` are modeled as distinct validated content collections so their required metadata and archive semantics stay explicit without overloaded optional fields. Draft items (`draft: true`) are excluded from all production routes, search indexing, feeds, and OG image generation.
- **Centralized Site Configuration Module**: A single typed configuration module exposes site title, subtitle, author display name, canonical site URL, placeholder social links (GitHub, X, Email), Giscus integration fields (`repo`, `repoId`, `category`, `categoryId`), and navigation items.
- **Decision-Rich Schema Shapes** (adapted and formalized from the prototype's seed entry data model):

```ts
/* Adapted from Prototype seed model for strict build-time validation */
type Topic = 'CS' | 'AI' | 'Math';
type NoteMaturity = 'seed' | 'budding' | 'evergreen';

interface EssayFrontmatter {
  title: string;
  abstract: string;
  publishedAt: Date;
  updatedAt?: Date;
  topics: [Topic, ...Topic[]]; // non-empty subset of CS | AI | Math
  tags: string[];
  series?: { name: string; order: number };
  featured: boolean;           // default false
  comments: boolean;           // default true
  draft: boolean;              // default false
}

interface NoteFrontmatter {
  title: string;
  excerpt: string;
  publishedAt: Date;
  updatedAt?: Date;
  status: NoteMaturity;
  topics: [Topic, ...Topic[]];
  tags: string[];
  comments: boolean;           // default true
  draft: boolean;              // default false
}
```

### 4. Authoring & Markdown / MDX Pipeline
- **Mathematics**: `remark-math` + `rehype-katex` compile inline and display LaTeX equations at build time (zero client math parsing), bundling KaTeX stylesheets and fonts locally.
- **Code Blocks (Shiki)**: Dual-theme Shiki syntax highlighting synchronized with Warm Paper / Warm Ink themes, augmented with language/optional filename headers, optional line numbers, highlighted line ranges, and a lightweight progressive-enhancement Copy button.
- **Diagrams (Mermaid)**: Build-time or theme-reactive Mermaid diagram rendering (`remark` / client hydration only when diagrams exist on a page) that respects `data-theme="light" | "dark"` token changes without requiring a full page reload.
- **Academic Semantic Environments & Sidenotes**: Dedicated MDX components for `Definition`, `Theorem`, `Lemma`, `Proof` (with classic QED tombstone), `Remark`, and `Sidenote` (accepting inline Markdown/math content and assigning sequential reference numbers cleanly across desktop margin and mobile inline layouts).
- **Obsidian-Compatible Callouts**: A custom remark plugin transforms Obsidian blockquote callout syntax (`> [!note]`, `> [!intuition]`, `> [!warning]`, `> [!tip]`, etc.) into styled editorial callout cards so notes written in Obsidian render identically without conversion scripts.
- **Co-Located Images & Lightbox**: Relative image references inside content folders are resolved and optimized via Astro's asset pipeline, and article images gain a subtle click-to-zoom Lightbox modal supporting Escape key and backdrop dismissal.
- **Reading Time & BibTeX**: Reading time is computed deterministically during content processing/render; each Essay generates an accurate `@misc` BibTeX citation block (incorporating author, title, year, and canonical URL) with one-click clipboard copy.

### 5. Interactive Widgets, Search, Syndication & Social Sharing
- **Theme Persistence Module**: An inline head script runs before body paint to read stored theme preference (defaulting to `light` Warm Paper, optionally respecting OS preference if unset) and apply `data-theme` immediately, paired with an accessible toggle button updating storage and theme attributes dynamically.
- **Offline Full-Text Search (`⌘K` / `/`)**: Post-build Pagefind indexing indexes published Essays and Notes into static chunks. A lightweight modal search trigger listens for `⌘K` / `Ctrl+K` (and `/` when focus is outside inputs/textareas/contenteditable) to query the Pagefind static index without a backend.
- **Syndication (RSS & Atom)**: Generates valid RSS and Atom XML feeds sorted chronologically across published Essays and Notes, including titles, abstracts/excerpts, canonical links, and publication dates.
- **Build-Time OpenGraph Image Generation**: Generates per-entry and fallback site PNG OpenGraph cards at build time using Satori + Resvg (or equivalent SVG-to-PNG renderer) styled with Warm Paper, Editorial Crimson rule accents, site emblem, entry title, and track/topic metadata.
- **Comments (Giscus)**: A thin wrapper renders the Giscus widget at the bottom of articles only when the entry's `comments` flag is `true` and valid Giscus IDs exist in site config; when placeholder config is active, the comment box omits broken network iframes or renders a clean unconfigured placeholder notice in dev.
- **No Vanity Metrics**: Deliberately excludes view counters, applause/like counters, and third-party analytics trackers.

### 6. Starter Seed Content & Reusable Authoring Templates
- **Featured Essay Seed**: *"The Information Geometry of Softmax Attention"* (`AI`, `Math`; `Geometry of Deep Learning · Part II`), expanded from the prototype excerpt into a complete showcase article containing inline/display KaTeX equations, `Definition`/`Theorem`/`Proof` blocks, numbered Tufte `Sidenote` annotations, an Obsidian `[!intuition]` callout, a highlighted Shiki Python block, a Mermaid dual-map diagram, an embedded interactive **Softmax Attention Temperature & Entropy** React island (slider adjusting temperature $\tau$ and updating probability bars and Shannon entropy $H(p)$ live), a relative-path figure demonstrating Lightbox zoom, and its BibTeX citation block.
- **Working Note Seed**: One complete standalone Note (e.g., *"A Two-Line Proof of the Variational Representation of KL Divergence"* with `evergreen` or `budding` maturity) demonstrating concise note authoring, Obsidian callouts, and KaTeX math.
- **About Template**: Ready-to-edit About page pre-populated with clean section structure and placeholder links matching the centralized site configuration.

## Testing Decisions

### Philosophy
Tests must verify **only external, observable behavior**—compiled HTML structure, browser interactions, rendered CSS variable themes, generated feeds/images/search indices, and pure domain input-output contracts. Tests must never assert on internal component hierarchy, private utility names, or exact Tailwind utility class lists.

### Primary Seam (Highest Seam): Built Static Site + Browser Verification
- **Seam Definition**: Drive the full real static build pipeline (Astro static build + Pagefind indexing) against the actual content collections and site configuration, producing the deployable static output directory. Serve that output over a local static HTTP server and test it end-to-end with **Playwright**, complemented by static artifact assertions on the generated output files.
- **What This Seam Verifies**:
  - **Routes & Monograph Folio Layout**: Home, Essays, Notes, and About routes render HTTP 200 with Warm Paper default palette, Ex Libris SVG emblem, Roman-numeral essay index, and Note maturity badges.
  - **Responsive Tufte Sidenotes & TOC**: Desktop viewport displays sticky TOC and right-margin sidenotes; mobile viewport collapses TOC and toggles inline sidenote expansion on marker click.
  - **Theme Persistence**: Toggling Warm Paper ↔ Warm Ink updates computed document theme tokens, persists across page reloads, and updates theme-sensitive elements.
  - **Topics, Tags, Maturity & Series Filtering**: Multi-topic filtering (`CS` / `AI` / `Math`), maturity status filtering, tag views, and Series prev/next links work across all published items while excluding `draft: true` entries.
  - **Rich Academic Authoring**: KaTeX math markup renders visually without raw `$` delimiters; academic blocks and Obsidian callouts render properly; Shiki code copy button updates button feedback; Mermaid diagrams render SVGs; clicking an article image opens and closes the Lightbox.
  - **Islands & Zero-JS Guarantee**: The interactive Softmax temperature slider updates displayed probabilities and entropy live in the browser; meanwhile, built HTML for non-interactive Notes and plain prose pages contains zero unnecessary React/framework runtime scripts.
  - **Discovery & Scholarly Output**: `⌘K` / `/` opens Pagefind search and returns live matches (while ignoring `/` inside focused inputs); BibTeX copy button works; Giscus honors per-post `comments: false` opt-out; generated RSS/Atom XML validates structurally; generated OpenGraph PNG endpoints exist with valid image headers and non-zero dimensions.

### Secondary Lightweight Seam: Pure Domain Unit Tests (Vitest)
- **Seam Definition**: Direct function/schema boundary calls on pure TypeScript domain helpers (frontmatter validation schemas, topic/series/date sorting and filtering, BibTeX string formatting, and reading-time calculation).
- **What This Seam Verifies**: Exhaustive boundary conditions—rejecting empty `topics` arrays, invalid maturity statuses, malformed dates, or missing abstracts; deterministic ordering of `Series` parts; escaping special characters in generated BibTeX entries; and stable reading-time estimation.

### Prior Art
This repository is greenfield (contains only initial documentation and no prior source or test suite); this specification establishes the inaugural Playwright E2E and Vitest pure-domain testing patterns.

## Out of Scope

- Multi-language / bilingual UI toggling or automatic article translation workflows (only graceful serif font fallback for occasional CJK characters inside English writing).
- Online CMS, web-based Markdown editor, authentication, or admin dashboard.
- Server-side runtime databases, dynamic SSR endpoints, or API servers.
- Vanity engagement widgets (view counters, likes, claps, reactions) or third-party analytics scripts.
- Additional top-level sections beyond the core four (`Home`, `Essays`, `Notes`, `About`), such as Projects, Bookshelf, or Newsletter/Email capture backends.
- Production implementation of discarded Prototype Variants B (Broadsheet Ledger) and C (Notebook Archive).

## Further Notes

- **Prototype Reference & Verdict**: Three structurally distinct UI prototypes were built and evaluated on branch `prototype/ui-variants` (commit `4477c02`), answering the design question *"Which academic-print structural layout best fits Lattie's dual-track CS/AI/Math publication?"*. **Verdict**: **Variant A (Monograph Folio)** was selected over Variant B (Broadsheet Ledger) and Variant C (Notebook Archive) for its balanced classical press masthead, uncrowded reading hierarchy, and Tufte margin sidenotes. The throwaway prototype stays isolated on `prototype/ui-variants` and out of `main`.
- **Placeholder Configuration**: Personal identity details (canonical domain URL, GitHub/X/Email links, Giscus repository identifiers, and biographical details on About) will ship as clean, clearly marked placeholders in the centralized site configuration so Lattie can customize them in one place prior to deploying on Cloudflare Pages, Vercel, or GitHub Pages.
