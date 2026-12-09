<p align="left">
  <img src="public/favicon.svg" width="48" height="48" alt="LattieBlog monogram">
</p>

# LattieBlog

[![Deploy to GitHub Pages](https://github.com/lattiezhao-a11y/lattieblog/actions/workflows/deploy-pages.yml/badge.svg)](https://github.com/lattiezhao-a11y/lattieblog/actions/workflows/deploy-pages.yml)
[![Live Site](https://img.shields.io/badge/Live-lattiezhao--a11y.github.io%2Flattieblog-9e2a2b)](https://lattiezhao-a11y.github.io/lattieblog/)

> *"Notes toward understanding hardware, edge AI, and the math underneath — built by hand, revised openly."*

Personal academic blog and working notebook by **Lattie Zhao** (Computer Science @ Karlsruhe Institute of Technology), focused on computer science, artificial intelligence, embedded/edge systems, and mathematics.

- **Live Blog:** [https://lattiezhao-a11y.github.io/lattieblog/](https://lattiezhao-a11y.github.io/lattieblog/)
- **Main Homepage:** [https://lattiezhao-a11y.github.io/](https://lattiezhao-a11y.github.io/)

---

## Features

- **Dual-Track Publication Structure**
  - **Essays (`src/content/essays/`)**: Long-form technical writing with a three-column desktop reading spread (sticky left table of contents, centered prose, right-hand Tufte margin sidenotes; collapses to an expandable outline and tap-to-toggle inline notes on narrower screens), optional multi-part series navigation, and one-click BibTeX citation copy.
  - **Working Notes (`src/content/notes/`)**: Compact standalone notes tagged with explicit epistemic maturity (`seed` · `budding` · `evergreen`) and filterable by core discipline (`CS` · `AI` · `Math`) and freeform tags (`/tags/`).
- **Academic MDX Pipeline**
  - **Build-Time Mathematics**: LaTeX inline and display equations via `remark-math` + `rehype-katex` with right-aligned numbering (`\tag{n}`) and self-hosted KaTeX fonts.
  - **Semantic Theorem Environments & Sidenotes**: Auto-injected `<Definition>`, `<Theorem>`, `<Lemma>`, `<Proof>` (with `∎` QED mark), `<Remark>`, and `<Sidenote>` components—no boilerplate imports required inside `.mdx` files.
  - **Enhanced Code Blocks & Diagrams**: Dual-theme Shiki highlighting (`vitesse-light` / `vitesse-dark`) supporting filename headers, line numbers, line highlights, and a copy button; Obsidian-style callouts (`> [!note]`, `> [!intuition]`, etc.); lazy client-side Mermaid diagrams synchronized with light/dark theme; co-located image WebP optimization and full-screen Lightbox.
- **Static & Zero-JS by Default**
  - Built with **Astro**, **Tailwind CSS**, and **MDX**. Non-interactive pages ship zero framework runtime; interactive figures can be built as **React** islands and hydrated on demand (`client:visible`).
  - Self-hosted typography (`Newsreader`, `Inter`, `JetBrains Mono`) with a pre-paint persistent light/dark theme switch.
- **Offline Search, Syndication & Sharing**
  - Static **Pagefind** full-text search modal (`⌘K` / `Ctrl+K` / `/`).
  - Auto-discovered feeds at `/rss.xml` and `/atom.xml` (`<link rel="alternate">` in `<head>`).
  - Build-time `1200×630` OpenGraph PNG cards generated locally via `satori` + `@resvg/resvg-js`.
  - Toggleable **Giscus** discussions per post (`comments: true | false`), hidden cleanly in production until configured.

---

## Writing New Posts

- **Essays**: add Markdown/MDX files at `src/content/essays/<slug>.mdx` → served at `/essays/<slug>/`.
- **Working Notes**: add Markdown/MDX files at `src/content/notes/<slug>.mdx` → served at `/notes/<slug>/`.
- **Co-located Figures**: place images in `src/content/essays/<slug>/diagram.png` (or `notes/<slug>/`) and embed via `./diagram.png` for automatic build-time WebP optimization and Lightbox support.
- **Drafts**: set `draft: true` in frontmatter to keep unfinished writing out of builds, feeds, tags, and the search index.

See [`docs/WRITING_GUIDE.md`](docs/WRITING_GUIDE.md) for full frontmatter schemas, math numbering, academic environment syntax, and interactive island examples.

---

## Local Development & Testing

Requires **Node.js `>=22.23.4`**.

```bash
# Install dependencies
npm install

# Start local dev server (note: Pagefind search index is built during production builds)
npm run dev

# Build static site (Astro SSG + Pagefind search index into dist/)
npm run build

# Build with the GitHub Pages project subpath prefix
SITE_BASE=/lattieblog/ npm run build

# Preview the built dist/ locally
npm run preview

# Type-check Astro & TypeScript
npx tsc --noEmit

# Run Vitest unit tests
npm test

# Run Playwright end-to-end tests against built dist/
npm run test:e2e
```

---

## Configuration & Deployment

- **Site & Author Metadata**: centralized in [`src/site.config.ts`](src/site.config.ts) (site title, subtitle, canonical URL, epigraph, research interests, tech stack, social links, and Giscus settings).
- **Interactive Setup Wizard**: run `./scripts/setup-personal-config.sh` (backed by [`scripts/apply-personal-config.mjs`](scripts/apply-personal-config.mjs)) to interactively update personal metadata.
- **GitHub Pages CI/CD**: [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) builds with `SITE_BASE=/lattieblog/` and deploys `./dist` to GitHub Pages automatically on every push to `main` (or via manual `workflow_dispatch`).

---

## Project Structure

```text
.
├── .github/workflows/
│   └── deploy-pages.yml          # GitHub Actions build & Pages deployment
├── docs/
│   └── WRITING_GUIDE.md          # Frontmatter templates & MDX authoring reference
├── public/
│   └── favicon.svg               # Site monogram icon
├── scripts/
│   ├── setup-personal-config.sh  # Interactive personalization wizard
│   ├── apply-personal-config.mjs # Writes .env.personal values into src/site.config.ts
│   └── serve-dist.mjs            # Static server used by Playwright E2E tests
├── src/
│   ├── components/               # Masthead, TOC, Lightbox, SearchModal, academic & MDX UI
│   ├── content/
│   │   ├── essays/               # Long-form Essays (.md / .mdx)
│   │   └── notes/                # Working Notes (.md / .mdx)
│   ├── layouts/                  # BaseLayout, EssayLayout, NoteLayout
│   ├── lib/                      # Content schema/domain, KaTeX/Shiki/Mermaid, feeds, OG cards
│   ├── pages/                    # Home, /essays/, /notes/, /tags/, /about/, /rss.xml, /atom.xml, /og/
│   ├── styles/                   # Editorial CSS tokens, spread layout, sidenotes, lightbox, search
│   ├── content.config.ts         # Astro Content Collections definition
│   └── site.config.ts            # Centralized site, author, and Giscus config
└── tests/
    ├── unit/                     # Vitest unit tests
    └── e2e/                      # Playwright end-to-end tests
```
