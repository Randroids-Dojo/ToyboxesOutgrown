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
    ["missing browser label", "in your browser</small>", "</small>"],
    ["incomplete title", "<title>Toyboxes ", "<title>"],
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
      "jaxs-jailbreak.vercel.app/",
      "jaxs-jailbreak.vercel.app/?from=site",
    ],
    ["wrong game", "flatline-gamma.vercel.app/", "jaxs-jailbreak.vercel.app/"],
    ["missing alt", "alt=", "data-alt="],
    ["missing asset", "prison-small.webp", "missing.webp"],
  ]) {
    const broken = original.replace(before, after);
    assert.notEqual(original, broken, reason);
    await writeFile(file, broken);
    assert.throws(check, reason);
  }
  await writeFile(file, original);
  for (const dash of ["\u2013", "\u2014"]) {
    await writeFile(join(dir, "extra.txt"), dash);
    assert.throws(check, "unexpected dash");
  }
  await rm(join(dir, "extra.txt"));
  await rm(join(dir, "assets/fonts/archivo.woff2"));
  assert.throws(check, "missing CSS asset");
});
