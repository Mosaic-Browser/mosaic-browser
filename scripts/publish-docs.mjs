/**
 * @file
 * Publishes the documentation site: builds docs/ with VitePress, and puts
 * what was built on this repository's `gh-pages` branch, which GitHub Pages
 * serves at https://mosaic-browser.github.io/mosaic-browser/ (Settings >
 * Pages: the gh-pages branch, its root).
 *
 *   npm run docs:publish            builds, commits to gh-pages and pushes it
 *   npm run docs:publish -- --dry   builds and commits in a temporary folder,
 *                                   and pushes nothing (says what it would)
 *
 * The branch keeps its history: each publish is one more commit on it (never
 * a forced push). Nothing on `main` is touched. VitePress is docs/'s own
 * package (docs/package.json: `npm install` in docs/ once), apart from the
 * build's, so building the browser installs none of it.
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const BRANCH = "gh-pages";
const root = dirname(dirname(fileURLToPath(import.meta.url)));
const docs = join(root, "docs");
const dist = join(docs, ".vitepress", "dist");
const vitepress = join(docs, "node_modules", "vitepress", "bin", "vitepress.js");
const dry = process.argv.includes("--dry");

/** Runs a program, its output shown as it comes. */
const run = (program, args, cwd = root) => execFileSync(program, args, { cwd, stdio: "inherit" });
/** Runs a program and gives back what it wrote. */
const read = (program, args, cwd = root) => execFileSync(program, args, { cwd, encoding: "utf8" }).trim();

// 1. Build. (VitePress stops on a link to a page that isn't there.)
if (!existsSync(vitepress)) throw new Error("VitePress isn't installed: run `npm install` in docs/ first");
run(process.execPath, [vitepress, "build"], docs);
if (!existsSync(join(dist, "index.html"))) throw new Error("The build left no index.html in docs/.vitepress/dist");

// 2. The branch as it is now, in a temporary folder (or a new one, the first time).
const remote = read("git", ["remote", "get-url", "origin"]);
const source = read("git", ["rev-parse", "--short", "HEAD"]);
const unsaved = read("git", ["status", "--porcelain", "--", "docs"]) !== "";
const work = mkdtempSync(join(tmpdir(), "mosaic-docs-"));
try {
  const exists = read("git", ["ls-remote", "--heads", remote, BRANCH]) !== "";
  if (exists) {
    run("git", ["clone", "--quiet", "--depth", "1", "--branch", BRANCH, remote, work]);
  } else {
    run("git", ["init", "--quiet", work]);
    run("git", ["checkout", "--quiet", "--orphan", BRANCH], work);
    run("git", ["remote", "add", "origin", remote], work);
  }
  // (This clone's own name and email, for the commit.)
  for (const key of ["user.name", "user.email"]) {
    let value = "";
    try {
      value = read("git", ["config", key]);
    } catch {
      // (Not set here: git's own for the temporary folder, if any.)
    }
    if (value) run("git", ["config", key, value], work);
  }

  // 3. What was built, in place of what was there.
  for (const name of readdirSync(work)) {
    if (name !== ".git") rmSync(join(work, name), { recursive: true, force: true });
  }
  cpSync(dist, work, { recursive: true });
  // (No Jekyll: GitHub would leave out files and folders that start with "_".)
  writeFileSync(join(work, ".nojekyll"), "");

  // 4. One more commit, pushed.
  run("git", ["-c", "core.autocrlf=false", "add", "--all"], work);
  if (read("git", ["status", "--porcelain"], work) === "") {
    console.log("\nThe site is as it was: nothing to publish.");
  } else {
    const message = `Documentation, from ${source}${unsaved ? " and changes not committed yet" : ""}`;
    run("git", ["-c", "core.autocrlf=false", "commit", "--quiet", "-m", message], work);
    if (dry) {
      console.log(`\nDry run: built and committed in ${work}, nothing pushed.`);
      console.log(`It would push ${BRANCH} to ${remote}: "${message}"`);
    } else {
      run("git", ["push", "origin", BRANCH], work);
      console.log(`\nPublished to ${BRANCH} of ${remote}.`);
    }
  }
} finally {
  if (!dry) rmSync(work, { recursive: true, force: true });
}
