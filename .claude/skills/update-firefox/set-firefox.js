/**
 * @file
 * The Firefox we're on, set to another release, for the update-firefox skill
 * (BUILDING.md: Moving to a new Firefox, steps 1 and 3):
 *
 *   node .claude/skills/update-firefox/set-firefox.js 162.0.2
 *
 * package.json's config (version, tag, and the commit Mozilla's repository has
 * that tag at) and scripts/build.js's LANGPACKS (version, and each language
 * pack's SHA-256 from Mozilla's SHA256SUMS for the release). Everything is
 * read and found before anything is written: both files change, or neither.
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

const ROOT = path.join(__dirname, "..", "..", "..");
const PACKAGE = path.join(ROOT, "package.json");
const BUILD = path.join(ROOT, "scripts", "build.js");
const FIREFOX_URL = "https://github.com/mozilla-firefox/firefox";

/**
 * `text` with what `pattern` finds in it, once and only once, replaced.
 *
 * @param {string} text
 * @param {RegExp} pattern with the g flag; its first group is kept, before `value`
 * @param {string} value
 * @param {string} what it is, for the error
 * @returns {string}
 */
function replacedOnce(text, pattern, value, what) {
  const found = [...text.matchAll(pattern)].length;
  if (found !== 1) throw new Error(`${what}: found ${found} times, not once`);
  return text.replace(pattern, (_, before) => before + value);
}

/**
 * The commit a release's tag is at (an annotated tag's own commit, not the tag's id).
 *
 * @param {string} tag
 * @returns {string}
 */
function commitOf(tag) {
  const refs = execFileSync("git", ["ls-remote", FIREFOX_URL, `refs/tags/${tag}`, `refs/tags/${tag}^{}`], {
    encoding: "utf8",
  });
  const lines = refs.trim().split("\n").filter(Boolean);
  const line = lines.find((l) => l.endsWith("^{}")) ?? lines[0];
  const commit = line?.split("\t")[0] ?? "";
  if (!/^[0-9a-f]{40}$/.test(commit)) throw new Error(`No tag ${tag} in ${FIREFOX_URL}`);
  return commit;
}

/**
 * The header's steps, for the version given.
 */
async function main() {
  const version = process.argv[2] ?? "";
  if (!/^\d+\.\d+(\.\d+)?$/.test(version)) throw new Error("Which release? set-firefox.js 162.0.2 (not a beta or ESR)");
  const tag = `FIREFOX_${version.replaceAll(".", "_")}_RELEASE`;
  const commit = commitOf(tag);

  const url = `https://archive.mozilla.org/pub/firefox/releases/${version}/SHA256SUMS`;
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Couldn't fetch ${url}: ${response.status} ${response.statusText}`);
  const sums = new Map(
    [...(await response.text()).matchAll(/^([0-9a-f]{64}) {2}win64\/xpi\/([\w-]+)\.xpi$/gm)].map((m) => [m[2], m[1]]),
  );

  let config = fs.readFileSync(PACKAGE, "utf8");
  const before = JSON.parse(config).config.firefox;
  config = replacedOnce(config, /("firefox": ")[^"]*/g, version, "config.firefox");
  config = replacedOnce(config, /("tag": ")[^"]*/g, tag, "config.tag");
  config = replacedOnce(config, /("commit": ")[^"]*/g, commit, "config.commit");

  const build = fs.readFileSync(BUILD, "utf8");
  const [table] = /^const LANGPACKS = \{[\s\S]*?^\};/m.exec(build) ?? [];
  if (!table) throw new Error("scripts/build.js: no LANGPACKS");
  let packs = replacedOnce(table, /(firefox: ')[^']*/g, version, "LANGPACKS.firefox");
  let count = 0;
  packs = packs.replace(/^( +'?([\w-]+)'?: ')[0-9a-f]{64}(?=',$)/gm, (_, start, code) => {
    const sum = sums.get(code);
    if (!sum) throw new Error(`${url} has no language pack for ${code}`);
    count++;
    return start + sum;
  });
  if (!count) throw new Error("LANGPACKS: no hashes found");

  fs.writeFileSync(PACKAGE, config);
  fs.writeFileSync(
    BUILD,
    build.replace(table, () => packs),
  );
  console.log(`Firefox ${before} -> ${version}: ${tag}, at ${commit}; ${count} language packs' hashes.`);
}

main().catch((error) => {
  console.error(`${error.message}\nNothing was changed.`);
  process.exit(1);
});
