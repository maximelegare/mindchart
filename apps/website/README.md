# MindChart website

Public site and documentation, built with [Starlight](https://starlight.astro.build/).

```bash
yarn workspace website dev
yarn workspace website build
```

Local preview is at `/mindchart/`. Pushing to `WEBSITE` publishes the built site at the root of [maximelegare/mindchart](https://github.com/maximelegare/mindchart) `main`. The site is https://maximelegare.github.io/mindchart/. Enable Pages: **Settings → Pages → Deploy from a branch → `main` / root**. Requires Node.js 22.12+.

Content lives under `src/content/docs/`, grouped by product, download, guides, and legal. Brand colors and Quicksand are in `src/styles/`.
