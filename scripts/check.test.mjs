import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

test("the release checks reject bad output without touching the build", async (t) => {
  const cwd = await mkdtemp(join(tmpdir(), "toyboxes-check-"));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const dir = join(cwd, "dist");
  await cp("dist", dir, { recursive: true });
  const check = () =>
    execFileSync(process.execPath, [resolve("scripts/check.mjs")], {
      cwd,
      stdio: "pipe",
    });
  check();

  const file = join(dir, "index.html");
  const original = await readFile(file, "utf8");
  for (const [reason, before, after] of [
    ["wrong App Store listing", "id6847793828", "id6847447649"],
    ["wrong Play package", "dev.randroid.jaxsjailbreak", "dev.example.other"],
    ["wrong Play referrer", "utm_source%3Doutgrown.toyboxes.app", "utm_source%3Dexample.org"],
    ["missing Play campaign", "%26utm_campaign%3Djax-play-launch", ""],
    ["missing Play accessible name", "Get Jax's Jailbreak on Google Play", ""],
    ["missing Play badge", "google-play-badge.png", "app-store.svg"],
    ["missing Play trademark", "Google Play and the Google Play logo", ""],
    ["missing demo label", "Play the demo <small>", "Play <small>"],
    ["missing demo destination", "on CrazyGames</small>", "</small>"],
    ["incomplete title", "<title>Toyboxes ", "<title>"],
    ["missing game title", "Jax's Jailbreak and Flatline", "Browser games"],
    ["missing canonical", '<link rel="canonical" href="https://outgrown.toyboxes.app/">', ""],
    ["preview as canonical", 'rel="canonical" href="https://outgrown.toyboxes.app/"', 'rel="canonical" href="https://preview.invalid/"'],
    ["duplicate canonical", "</head>", '<link rel="canonical" href="https://outgrown.toyboxes.app/"></head>'],
    ["incomplete image label", 'alt="Toyboxes Outgrown"', 'alt="Outgrown"'],
    [
      "incomplete metadata",
      'content="Toyboxes Outgrown"',
      'content="Outgrown"',
    ],
    ["standalone name", "<body>", "<body><div>Outgrown</div>"],
    ["adjacent words", "<body>", "<body>Toyboxes Outgrown <span>Link</span>"],
    ["encoded dash", "<body>", "<body>&#8212;"],
    [
      "lookalike contact address",
      "toyboxes-outgrown@randroid.dev<",
      "toyboxes-outgrown@randroid.dev.example<",
    ],
    [
      "lookalike contact address, other script",
      "toyboxes-outgrown@randroid.dev<",
      "toyboxes-outgrown@randroid.dev.рф<",
    ],
    [
      "contact address inside other text",
      "<body>",
      "<body><p>support!toyboxes-outgrown@randroid.dev</p>",
    ],
    [
      "unexpected link",
      "<body>",
      '<body><a href="https://example.org/">Other</a>',
    ],
    [
      "unexpected play query",
      "crazygames.com/game/jax-s-jailbreak",
      "crazygames.com/game/jax-s-jailbreak?from=site",
    ],
    ["wrong game", "flatline-gamma.vercel.app/", "www.crazygames.com/game/jax-s-jailbreak"],
    ["missing alt", "alt=", "data-alt="],
    ["missing asset", "prison-small.webp", "missing.webp"],
  ]) {
    const broken = original.replace(before, after);
    assert.notEqual(original, broken, reason);
    await writeFile(file, broken);
    assert.throws(check, reason);
  }
  await writeFile(file, original);
  for (const name of ["robots.txt", "sitemap.xml"]) {
    const path = join(dir, name);
    const content = await readFile(path, "utf8");
    await rm(path);
    assert.throws(check, (error) => error.stderr.toString().includes(`Missing /${name}`));
    await writeFile(path, content.replace("outgrown.toyboxes.app", "preview.invalid"));
    assert.throws(check, `preview host in ${name}`);
    await writeFile(path, content);
  }
  for (const dash of ["\u2013", "\u2014"]) {
    await writeFile(join(dir, "extra.txt"), dash);
    assert.throws(check, "unexpected dash");
  }
  await rm(join(dir, "extra.txt"));
  await rm(join(dir, "assets/fonts/archivo.woff2"));
  assert.throws(check, "missing CSS asset");
});
