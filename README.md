# LattieBlog

Personal blog and working notebook on hardware, edge AI, computer science, and mathematics.

- **Live:** [https://lattiezhao-a11y.github.io/lattieblog/](https://lattiezhao-a11y.github.io/lattieblog/)
- **Homepage:** [https://lattiezhao-a11y.github.io/](https://lattiezhao-a11y.github.io/)

Built with Astro, MDX, KaTeX, Shiki, and Pagefind. Automatically deployed to GitHub Pages on push to `main`.

## Writing

- Put essays in `src/content/essays/<slug>.mdx` and notes in `src/content/notes/<slug>.mdx`.
- Frontmatter & MDX syntax reference: [`docs/WRITING_GUIDE.md`](docs/WRITING_GUIDE.md)
- Site metadata & links: [`src/site.config.ts`](src/site.config.ts)

## Development

```bash
npm install
npm run dev       # local dev server
npm run build     # production build + Pagefind index
npm test          # unit tests
```
