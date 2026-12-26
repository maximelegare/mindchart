# MindChart website

Public site and documentation, built with [Starlight](https://starlight.astro.build/).

```bash
yarn workspace website dev
yarn workspace website build
```

Pushing to `WEBSITE` (or running **Deploy website**) builds the site and publishes it to [maximelegare/mindchart-website](https://github.com/maximelegare/mindchart-website) `main`. The public URL is https://mindchart.app. Enable Pages on that repo: **Settings → Pages → Deploy from a branch → `main` / root**, then set the custom domain to `mindchart.app`. Requires Node.js 22.12+.

Content lives under `src/content/docs/`, grouped by product, download, guides, and legal. Brand colors and Quicksand are in `src/styles/`.

## Assets (UploadThing)

Site media is hosted on [UploadThing](https://docs.uploadthing.com/). Create an app, copy the token from the [dashboard API keys](https://uploadthing.com/dashboard), then:

```bash
cp apps/website/.env.example apps/website/.env
# set UPLOADTHING_TOKEN
yarn workspace website upload-asset path/to/hero.png
```

Paste the printed URL into `src/data/remote-assets.ts` and use it from pages or components. The FileRouter lives at `/api/uploadthing` (`imageUploader`, `videoUploader`) for local `astro dev`. The production GitHub Pages site is static, so uploads happen locally or from the dashboard — the live site only references the CDN URLs.
