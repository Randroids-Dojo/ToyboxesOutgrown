# Toyboxes Outgrown

Static browser game catalog for teens and adults. Requires Node 22. No runtime dependencies, client scripts, cookies or analytics.

```sh
npm ci
npm run build
npm run check
node --test scripts/check.test.mjs
npm run dev
```

The dev command builds once and serves `dist/` at http://127.0.0.1:5219/. Set `PORT` to change the port. Run the build again after edits. Vercel runs the same build and check commands. The social image uses `SITE_ORIGIN` (an absolute URL) or Vercel's `VERCEL_PROJECT_PRODUCTION_URL`, with a root-relative path for local builds.

Edit [the catalog](src/games.mjs), [template](scripts/build.mjs) and [styles](public/styles.css). Keep [the checks](scripts/check.mjs) independent of catalog data. They read local files only. Never follow the production play button for Jax's Jailbreak in automated tests. It counts visits.

See [design and verification](docs/DESIGN.md) and [screenshots](docs/shots/).

## Search

The page title names the playable games. The canonical URL and the single entry in the sitemap always point to the public catalog at https://outgrown.toyboxes.app/, even on preview builds. Keep the sitemap limited to the catalog. The games run on other domains.

## Store badges

[US English black badge](https://developer.apple.com/assets/elements/badges/download-on-the-app-store.svg) from [Apple's marketing guidelines](https://developer.apple.com/app-store/marketing/guidelines/). The original SVG is stored unchanged at `public/assets/app-store.svg`.

The [Google Play badge](https://toyboxes.app/assets/google-play-badge.png) is the unmodified 646 × 250 US English PNG. At 154 CSS pixels wide its visible artwork matches the 40-pixel App Store badge. Keep Apple first and preserve the Play referrer so Google Play can report catalog visits separately from story visits.
