# MindChart website

Public site and documentation, built with [Starlight](https://starlight.astro.build/).

```bash
yarn workspace website dev
yarn workspace website build
```

Pushing to `WEBSITE` (or running **Deploy website**) builds the site and publishes it to [maximelegare/mindchart-website](https://github.com/maximelegare/mindchart-website) `main`. The public URL is https://mindchart.app. Enable Pages on that repo: **Settings → Pages → Deploy from a branch → `main` / root**, then set the custom domain to `mindchart.app`. Requires Node.js 22.12+.

Content lives under `src/content/docs/`, grouped by product, download, guides, and legal. Brand colors and Quicksand are in `src/styles/`.
