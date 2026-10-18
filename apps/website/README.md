# MindChart website

Public site and documentation, built with [Starlight](https://starlight.astro.build/).

```bash
yarn workspace website dev
yarn workspace website build
```

Local preview is at `/mindchart/website/`. Pushing to `WEBSITE` publishes the built site under `website/` on [maximelegare/mindchart](https://github.com/maximelegare/mindchart) `main`. This workflow file also needs to exist on the default branch (`MAIN`) or GitHub will not list it under Actions / allow **Run workflow**. Enable Pages there: **Settings → Pages → Deploy from a branch → `main` / root**. The site URL is https://maximelegare.github.io/mindchart/website/. Requires Node.js 22.12+.

Content lives under `src/content/docs/`, grouped by product, download, guides, and legal. Brand colors and Quicksand are in `src/styles/`.
