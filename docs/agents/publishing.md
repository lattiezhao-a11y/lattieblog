# Publishing Blog Posts

Follow these steps whenever the user provides a draft and asks to format, categorize, or publish a post.

## 1. Preserve language and voice

- Keep the draft's original language: Chinese drafts stay in Chinese; English drafts stay in English.
- Restrict edits to structural formatting (headings, lists, code fences, math delimiters, MDX components) and grammar/typo fixes.
- Keep the author's wording, reasoning, and claims faithful to the draft; leave unstated ideas, derivations, or examples out.

## 2. Classify and scaffold

Consult `docs/WRITING_GUIDE.md` for frontmatter templates and available MDX components.

- Choose the track:
  - `src/content/essays/<slug>.mdx` for long-form analyses.
  - `src/content/notes/<slug>.mdx` for shorter standalone notes (assign `status`: `seed`, `budding`, or `evergreen`).
- Use a concise lowercase ASCII kebab-case `<slug>` (even for Chinese titles).
- Fill required frontmatter: `title`, `abstract` (essay) or `excerpt` (note), `publishedAt` (today's `YYYY-MM-DD` unless specified), `topics` (one or more of `CS`, `AI`, `Math`), and freeform `tags`. Set `draft: false` unless the user asks for a draft.
- Save any images provided by the user into a co-located directory (`src/content/<essays|notes>/<slug>/`) and reference them with relative paths (`./image.png`).

**Done when:** the `.mdx` file and any co-located images exist on disk with valid frontmatter matching `src/lib/content-schema.ts`.

## 3. Format with academic MDX

Apply MDX features where the draft naturally calls for them (see `docs/WRITING_GUIDE.md`):

- KaTeX inline (`$...$`) and numbered display (`$$ ... \tag{n} $$`) math.
- Auto-injected `<Definition>`, `<Theorem>`, `<Lemma>`, `<Proof>`, `<Remark>`, and `<Sidenote>` components (no imports needed).
- Fenced code blocks with language, optional `title="..."`, `showLineNumbers`, and `{line-range}` highlights.
- Obsidian callouts (`> [!note]`, `> [!intuition]`, etc.) and Mermaid blocks where appropriate.

**Done when:** all formatting accurately reflects the user's draft with zero unrequested content additions.

## 4. Verify locally

Run:

```bash
npm run build && npx tsc --noEmit
```

**Done when:** both commands exit `0` and `dist/<essays|notes>/<slug>/index.html` is generated (skip the `dist/` check only if `draft: true`).

## 5. Commit and publish

Commit the new post and any co-located assets directly on `main` and push without waiting for confirmation (unless the user explicitly asked to preview first or set `draft: true`):

```bash
git add src/content/<essays|notes>/<slug>* && git commit -m "content: add <slug>" && git push origin main
```

GitHub Actions (`.github/workflows/deploy-pages.yml`) builds and deploys to GitHub Pages automatically.

**Done when:** `git push origin main` succeeds and the reply reports the created file path, track/topics/tags, commit SHA, and live URL (`https://lattiezhao-a11y.github.io/lattieblog/<essays|notes>/<slug>/`).
