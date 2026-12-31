import { cp, rm, writeFile } from "node:fs/promises";
import { games, label, tagline, audience } from "../src/games.mjs";

const esc = (text) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const paths = {
  Phone:
    '<rect x="5" y="1" width="14" height="22" rx="2"/><path d="M10 19h4"/>',
  Desktop:
    '<rect x="1" y="3" width="22" height="15" rx="1"/><path d="M12 18v4m-6 0h12"/>',
  play: '<path fill="currentColor" stroke="none" d="M4 1v22l18-11Z"/>',
  screen:
    '<rect x="2" y="3" width="20" height="18" rx="1"/><circle cx="8" cy="9" r="2"/><path d="m3 19 5-5 3 3 6-7 5 6"/>',
  close: '<path d="m4 4 16 16M4 20 20 4"/>',
  notice: '<path d="M12 2 1 21h22ZM12 8v6m0 2v2"/>',
};
const icon = (name) =>
  `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">${paths[name]}</svg>`;

function actions(g) {
  if (!g.play) return `<p class="status">${esc(g.status)}</p>`;
  const hasStores = g.appStore || g.googlePlay;
  const label = g.demo
    ? `<span>Play the demo <small>on ${esc(g.demo)}</small></span>`
    : "Play free";
  const playLabel = g.demo
    ? `Play the demo on ${esc(g.demo)} for ${esc(g.name)}`
    : `Play free, ${esc(g.name)} in your browser`;
  const apple = g.appStore
    ? `<a class="app-store" href="${esc(g.appStore)}" aria-label="Download ${esc(g.name)} on the App Store"><img src="/assets/app-store.svg" width="120" height="40" alt="Download on the App Store"></a>`
    : "";
  const google = g.googlePlay
    ? `<a class="google-play" href="${esc(g.googlePlay)}" aria-label="Get ${esc(g.name)} on Google Play"><img src="/assets/google-play-badge.png" width="646" height="250" alt="Get it on Google Play"></a>`
    : "";
  return `<div class="actions">
    <a class="play" href="${esc(g.play)}" aria-label="${playLabel}">${icon("play")}${label}</a>
    ${hasStores ? `<div class="store-badges">${apple}${google}</div>` : ""}
    <button class="shot" popovertarget="${g.id}-view" aria-label="Screenshot of ${esc(g.name)}">${icon("screen")}Screenshot</button>
  </div>
  <div class="viewer" id="${g.id}-view" popover>
    <div><strong>${esc(g.name)}</strong><button popovertarget="${g.id}-view" popovertargetaction="hide" aria-label="Close screenshot">${icon("close")}</button></div>
    <img src="/assets/${g.id}.webp" width="${g.capture.width}" height="${g.capture.height}" alt="${esc(g.capture.alt)}" loading="lazy">
  </div>`;
}

function entry(g, feature = false) {
  const print = g.play
    ? `<figure class="ingame">
        <img src="/assets/${g.id}.webp" width="${g.capture.width}" height="${g.capture.height}" alt=""${feature ? "" : ' loading="lazy"'}>
        <figcaption>IN THE GAME</figcaption>
      </figure>`
    : "";
  return `<article id="${g.id}" aria-labelledby="${g.id}-title">
    <div class="poster">
      <picture>
        ${feature ? '<source media="(max-width: 600px)" srcset="/assets/prison-small.webp">' : ""}
        <img src="/assets/${g.art}.webp" alt="${esc(g.artAlt)}" ${feature ? 'width="1536" height="1024" fetchpriority="high"' : 'width="1200" height="500" loading="lazy"'}>
      </picture>
      ${print}
    </div>
    <div class="copy">
      <p class="genre">${g.platform ? icon(g.platform.split(" ")[0]) + esc(g.platform) + " <i></i> " : ""}${esc(g.genre)}</p>
      <h2 id="${g.id}-title">${feature ? esc(g.name).replace(" ", '<span aria-hidden="true" class="tally"></span> <br>') : esc(g.name)}</h2>
      <p class="pitch">${esc(g.intro)}</p>
      ${g.content ? `<p class="note">${icon("notice")}${esc(g.content)}</p>` : ""}
      ${actions(g)}
      ${g.controls ? `<p class="credit">${esc(g.controls)}</p>` : ""}
      ${g.credit ? `<p class="credit">${esc(g.credit)}</p>` : ""}
    </div>
  </article>`;
}

const origin =
  process.env.SITE_ORIGIN ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
    "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL);
const card = "/assets/social.png";
const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${label} | ${games.filter((game) => game.play).map((game) => esc(game.name)).join(" and ")}</title>
  <link rel="canonical" href="https://outgrown.toyboxes.app/">
  <meta name="description" content="${tagline} ${audience} Play Jax's Jailbreak on your phone or Flatline on desktop.">
  <meta name="theme-color" content="#120f20">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${label}">
  <meta property="og:description" content="${tagline} ${audience}">
  <meta property="og:image" content="${origin ? new URL(card, origin).href : card}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${label} with Jax and the prison watchtower">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="/assets/favicon.svg">
  <link rel="preload" href="/assets/fonts/anton.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/styles.css">
</head>
<body>
  <header>
    <h1><img src="/assets/mark.svg" width="568" height="122" alt="${label}"></h1>
    <p><b>${tagline}</b> ${audience}</p>
  </header>
  <main>
    ${entry(games[0], true)}
    <div class="pair">${games
      .slice(1)
      .map((g) => entry(g))
      .join("\n")}</div>
  </main>
  <footer>
    <a href="https://toyboxes.app/">Looking for games for everyone? <span>Visit Toyboxes</span></a>
    <p>© 2026 Randroid LLC, doing business as Toyboxes Outgrown.<br>Questions or help: toyboxes-outgrown@randroid.dev</p>
    <small>Apple, the Apple logo and App Store are trademarks of Apple Inc., registered in the U.S. and other countries.<br>Google Play and the Google Play logo are trademarks of Google LLC.</small>
  </footer>
</body>
</html>\n`;

await rm("dist", { recursive: true, force: true });
await cp("public", "dist", { recursive: true });
await writeFile("dist/index.html", html);
