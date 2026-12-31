import assert from "node:assert/strict";
import { relative, join } from "node:path";
import { readdir, readFile } from "node:fs/promises";

// Keep the policy independent of the catalog. Never request a game URL here.
const games = new Map([
  ["jax", "https://www.crazygames.com/game/jax-s-jailbreak"],
  ["flatline", "https://flatline-gamma.vercel.app/"],
  ["not-again", null],
]);
const home = "https://toyboxes.app/";
const catalog = "https://outgrown.toyboxes.app/";
const appStore = "https://apps.apple.com/us/app/jaxs-jailbreak/id6847793828";
const googlePlay = "https://play.google.com/store/apps/details?id=dev.randroid.jaxsjailbreak&referrer=utm_source%3Doutgrown.toyboxes.app%26utm_medium%3Dreferral%26utm_campaign%3Djax-play-launch";
const origin =
  process.env.SITE_ORIGIN ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL &&
    "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL);
const base = "https://local.invalid/";
const entries = await readdir("dist", { recursive: true, withFileTypes: true });
const files = new Set(
  entries
    .filter((entry) => entry.isFile())
    .map((entry) => "/" + relative("dist", join(entry.parentPath, entry.name))),
);
const entities = {
  amp: "&",
  apos: "'",
  quot: '"',
  lt: "<",
  gt: ">",
  nbsp: " ",
  copy: "©",
};

function decode(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (_, entity) => {
    if (entity.startsWith("#"))
      return String.fromCodePoint(Number(entity.slice(1).replace(/^x/i, "0x")));
    assert(
      Object.hasOwn(entities, entity),
      `Use literal text instead of &${entity};`,
    );
    return entities[entity];
  });
}

function checkWords(value, file) {
  const text = value.normalize("NFKC").replace(/\s+/g, " ");
  assert.doesNotMatch(text, /[\u2013\u2014]/u, file);
  // The site's own address (outgrown.toyboxes.app, the owner's pick) and its public contact address are not label text.
  const words = text
    .replace(/https?:\/\/\S+/gi, " ")
    .replace(/(?<=^|\s)toyboxes-outgrown@randroid\.dev(?=\s|$)/gi, " ");
  assert.doesNotMatch(
    words,
    /(?<!\bToyboxes )\bOutgrown\b/i,
    `Incomplete label in ${file}: ${text}`,
  );
  assert.doesNotMatch(
    words,
    /\b(?:link\W+outgrown|outgrown\W+link)\b/i,
    `Forbidden word pair in ${file}`,
  );
}

function asset(ref, file) {
  if (ref.startsWith("#")) return;
  assert(
    ref && !/^[\w+.-]+:|^\/\/|\\/.test(ref),
    `External reference: ${ref} in ${file}`,
  );
  const url = new URL(ref, new URL(file, base));
  assert(
    files.has(decodeURIComponent(url.pathname)),
    `Missing ${ref} in ${file}`,
  );
}

// The builder emits a small, known vocabulary of HTML and SVG with no scripts.
function markup(source, file) {
  const clean = source.replace(/<!--[\s\S]*?-->/g, "");
  const words = decode(clean.replace(/<[^>]*>/g, " "));
  checkWords(words, file);
  for (const [, title] of clean.matchAll(/<title[^>]*>([\s\S]*?)<\/title>/gi))
    checkWords(decode(title), file);
  assert.doesNotMatch(
    clean,
    /<(?:script|iframe|base|object|embed)\b|\son\w+\s*=/i,
  );
  const links = [];
  const canonicals = [];
  for (const [, name, raw] of clean.matchAll(/<([a-z][\w:-]*)\b([^>]*)>/gi)) {
    const tag = name.toLowerCase();
    const attr = Object.create(null);
    for (const [, key, double, single, bare] of raw.matchAll(
      /([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g,
    )) {
      const prop = key.toLowerCase();
      assert(!(prop in attr), `Repeated ${prop} in ${file}`);
      attr[prop] = decode(double ?? single ?? bare);
    }
    if (tag === "img")
      assert("alt" in attr && attr.src, `Missing alt or src in ${file}`);
    for (const key of [
      "alt",
      "title",
      "aria-label",
      "content",
      "placeholder",
      "value",
    ]) {
      if (attr[key]) checkWords(attr[key], file);
    }
    if (tag === "meta") {
      assert(!attr["http-equiv"], "Unexpected HTTP directive");
      if (attr.property === "og:image" || attr.name === "twitter:image") {
        const path = "/assets/social.png";
        assert.equal(attr.content, origin ? new URL(path, origin).href : path);
        asset(path, file);
      }
    }
    if (tag === "a") {
      assert(
        [home, appStore, googlePlay, ...games.values()].includes(attr.href) && attr.href,
        `Invalid destination: ${attr.href}`,
      );
      links.push(attr.href);
    } else if (tag === "link" && attr.rel === "canonical" && file === "/index.html") {
      canonicals.push(attr.href);
    } else if ("href" in attr) asset(attr.href, file);
    for (const key of ["src", "poster", "xlink:href", "action", "formaction"]) {
      if (key in attr) asset(attr[key], file);
    }
    for (const part of attr.srcset?.split(",") ?? [])
      asset(part.trim().split(/\s+/)[0], file);
  }
  if (file !== "/index.html") return;
  assert.deepEqual(canonicals, [catalog]);
  assert(clean.includes("<title>Toyboxes Outgrown | Jax's Jailbreak and Flatline</title>"));
  assert.deepEqual(links, [games.get("jax"), appStore, googlePlay, games.get("flatline"), home]);
  assert(clean.includes("Apple, the Apple logo and App Store are trademarks of Apple Inc., registered in the U.S. and other countries."));
  assert(clean.includes("Google Play and the Google Play logo are trademarks of Google LLC."));
  const articles = [
    ...clean.matchAll(/<article id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g),
  ];
  assert.deepEqual(
    articles.map((match) => match[1]),
    [...games.keys()],
  );
  for (const [, id, body] of articles) {
    assert.equal(body.includes(appStore), id === "jax", `App Store link on ${id}`);
    assert.equal(decode(body).includes(googlePlay), id === "jax", `Google Play link on ${id}`);
    if (id === "jax") {
      assert(body.includes("Play the demo <small>on CrazyGames</small>"));
      assert(body.includes(`aria-label="Play the demo on CrazyGames for Jax's Jailbreak"`));
      assert(body.includes(`href="${appStore}" aria-label="Download Jax's Jailbreak on the App Store"><img src="/assets/app-store.svg"`));
      assert(body.includes(`href="${googlePlay.replace("&", "&amp;")}" aria-label="Get Jax's Jailbreak on Google Play"><img src="/assets/google-play-badge.png" width="646" height="250" alt="Get it on Google Play">`));
      assert(body.indexOf("google-play-badge.png") < body.indexOf('<button class="shot"'));
    }
    const play = games.get(id);
    if (play)
      assert(
        body.includes(`<a class="play" href="${play}"`),
        `Incorrect play button for ${id}`,
      );
    else {
      assert.doesNotMatch(body, /<(a|button)\b/i);
      assert(body.includes("Prototype, not playable yet"));
    }
  }
  for (const line of [
    "Jax's Jailbreak, a Toyboxes Outgrown game",
    "You grew up. So did our games. Original games for teens and adults.",
    "© 2026 Randroid LLC, doing business as Toyboxes Outgrown.",
    "Questions or help: toyboxes-outgrown@randroid.dev",
    "Looking for games for everyone? Visit Toyboxes",
  ])
    assert(words.replace(/\s+/g, " ").includes(line), `Missing: ${line}`);
}

assert(files.has("/index.html"), "Build the site first");
for (const file of ["/robots.txt", "/sitemap.xml"])
  assert(files.has(file), `Missing ${file}`);
assert.equal(
  (await readFile("dist/robots.txt", "utf8")).trim().replace(/\r\n/g, "\n"),
  `User-agent: *\nAllow: /\n\nSitemap: ${catalog}sitemap.xml`,
);
assert.equal(
  (await readFile("dist/sitemap.xml", "utf8")).trim().replace(/>\s+</g, "><"),
  `<?xml version="1.0" encoding="UTF-8"?>` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">` +
    `<url><loc>${catalog}</loc></url></urlset>`,
);
for (const file of files) {
  const buffer = await readFile("dist" + file);
  assert(buffer.length, `Empty file: ${file}`);
  assert(
    !buffer.includes("\u2013") && !buffer.includes("\u2014"),
    `Dash in ${file}`,
  );
  if (file === "/assets/social.png") {
    assert.deepEqual(
      [buffer.readUInt32BE(16), buffer.readUInt32BE(20)],
      [1200, 630],
    );
  }
  if (!/\.(html|css|svg)$/.test(file)) continue;
  const text = buffer.toString();
  if (file.endsWith(".css")) {
    assert.doesNotMatch(text, /@import\b/i);
    for (const [, content] of text.matchAll(/content:\s*["']([^"']*)/gi))
      checkWords(content, file);
  } else markup(text, file);
  for (const [, ref] of text.matchAll(/url\(\s*["']?([^)"'\s]+)["']?\s*\)/gi))
    asset(ref, file);
}
console.log(
  `Verified ${files.size} files, three games and five destinations.`,
);
