/**
 * @file
 * A release checked, for the release skill (BUILDING.md: Releasing, steps 6,
 * 7, 9 and 10). It reads and compares; it changes nothing, here or on GitHub.
 *
 *   node .claude/skills/release/check-release.js   what npm run package made, its signature, and that
 *                                                  master on GitHub hasn't moved since the branch was made
 *   ... --notes <file>                             the same, and the notes to go with it
 *   ... --published                                what was made, then GitHub's latest release against it
 *   ... --windows-only                             with any of these: no package for Linux goes with it
 *
 * Each check is a line, "ok" or "NOT OK" and why. The exit code is how many
 * weren't ok.
 */
const crypto = require("node:crypto");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { isPackageOf, linuxPackage } = require("../../../scripts/arch.js");

const ROOT = path.join(__dirname, "..", "..", "..");
const DIST = path.join(ROOT, "src", "obj-artifact", "dist");
const PREFS = "mosaic/branding/pref/firefox-branding.js";
const UPDATES = "mosaic/browser/content/modules/Updates.sys.mjs";

let failed = 0;
/**
 * One check, run and said.
 *
 * @param {string} what
 * @param {() => string|void} test throws why it isn't ok; may return more to say
 * @returns {boolean} whether it was ok
 */
function check(what, test) {
  try {
    const more = test();
    console.log(`ok - ${what}${more ? `: ${more}` : ""}`);
    return true;
  } catch (error) {
    failed++;
    console.log(`NOT OK - ${what}: ${error.message.trim().split("\n")[0]}`);
    return false;
  }
}

/**
 * Throws `why` unless `right`.
 *
 * @param {unknown} right
 * @param {string} why
 */
function expect(right, why) {
  if (!right) throw new Error(why);
}

/**
 * A program's output.
 *
 * @param {string} program
 * @param {string[]} args
 * @returns {string}
 */
const output = (program, args) =>
  execFileSync(program, args, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();

const source = (file) => fs.readFileSync(path.join(ROOT, file), "utf8");
const versionIn = (prefs) => /^pref\("mosaic\.version",\s*"([^"]+)"\)/m.exec(prefs)?.[1];
const sha256 = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");

const version = versionIn(source(PREFS));
const firefox = JSON.parse(source("package.json")).config.firefox;
const repo = /REPO = "([^"]+)"/.exec(source(UPDATES))?.[1] ?? "Mosaic-Browser/mosaic-browser";
const installer = `mosaic-browser-${firefox}.en-US.win64.installer.exe`;
const windowsOnly = process.argv.includes("--windows-only");
// (Made on Linux and put in dist/: its name as it would be, till it's there.)
const linux =
  (fs.existsSync(DIST) ? fs.readdirSync(DIST) : []).find((name) => isPackageOf(version, name)) ??
  `mosaic-browser-${version}-1-x86_64.pkg.tar.zst`;
const files = [installer, ...(windowsOnly ? [] : [linux]), "SHA256SUMS", "SHA256SUMS.sig"];

/** What's in dist/, against the source's versions and SIGNERS. */
function made() {
  check("every change is committed", () => {
    const changed = output("git", ["status", "--porcelain", "--untracked-files=no"]);
    expect(!changed, changed.split("\n").join(", "));
  });
  let sums = "";
  const there = check("SHA256SUMS is for this version", () => {
    sums = fs.readFileSync(path.join(DIST, "SHA256SUMS"), "utf8");
    const [first] = sums.split("\n");
    expect(first === `version ${version}`, `it says "${first}", the source ${version}: npm run package again`);
    return version;
  });
  if (!there) return;
  const listed = [...sums.matchAll(/^([0-9a-f]{64}) {2}(.+)$/gm)];
  check("it lists this Firefox's installer", () =>
    expect(
      listed.some(([, , name]) => name === installer),
      `no ${installer}`,
    ),
  );
  if (windowsOnly)
    check("it lists no package for Linux", () => {
      const packages = listed.map(([, , name]) => name).filter((name) => name.endsWith(".pkg.tar.zst"));
      expect(!packages.length, `${packages.join(", ")}: take it out of dist/, and npm run package again`);
    });
  else {
    const here = check("the package for Linux is there, made from this source", () => {
      expect(
        linuxPackage(DIST, version),
        "it isn't (BUILDING.md: For Linux too; or --windows-only, for a release without)",
      );
    });
    if (here)
      check("it lists the package for Linux", () =>
        expect(
          listed.some(([, , name]) => name === linux),
          `no ${linux}: npm run package again, now it's there`,
        ),
      );
  }
  for (const [, sum, name] of listed)
    check(`${name} is the file it lists`, () =>
      expect(sha256(path.join(DIST, name)) === sum, "its SHA-256 is another"),
    );
  check("it's signed by a key the browser takes", () => {
    const at = path.join(DIST, "SHA256SUMS.sig");
    expect(fs.existsSync(at), "not signed yet (npm run sign: the maintainer's)");
    const signature = Buffer.from(fs.readFileSync(at, "utf8").trim(), "base64");
    const [, list] = /^ {2}SIGNERS: (\[.*\]),$/m.exec(source(UPDATES)) ?? [];
    expect(list, `no SIGNERS in ${UPDATES}`);
    const by = JSON.parse(list).findIndex((signer) => {
      const jwk = { kty: "OKP", crv: "Ed25519", x: Buffer.from(signer, "base64").toString("base64url") };
      const key = crypto.createPublicKey({ key: jwk, format: "jwk" });
      return crypto.verify(null, Buffer.from(sums, "utf8"), key, signature);
    });
    expect(by !== -1, "the signature isn't of this SHA256SUMS by any of SIGNERS");
    return by === 0 ? "the main key" : "the spare key";
  });
}

/** That it can still go into master and be tagged as it was built. */
function mergeable() {
  check("master on GitHub has nothing this branch hasn't", () => {
    output("git", ["fetch", "--quiet", "--no-tags", "origin", "master"]);
    const news = output("git", ["log", "--format=%h %s", "HEAD..FETCH_HEAD"]);
    expect(!news, `it has ${news.split("\n").join(", ")}: build again with it in, and sign again`);
  });
  check(`v${version} isn't a tag yet`, () =>
    expect(!output("git", ["ls-remote", "origin", `refs/tags/v${version}`]), "it is, on GitHub"),
  );
}

/**
 * A release's notes: the sections every release has (Settings > About leaves
 * those out by name), and this installer's name, no other's.
 *
 * @param {string} notes
 */
function checkNotes(notes) {
  check("the notes have the sections every release has", () => {
    const lacks = ["## Installing", "## Known limits"].filter((h) => !notes.split(/\r?\n/).includes(h));
    expect(!lacks.length, `no ${lacks.join(", ")}`);
  });
  check("the notes name this installer", () => {
    const names = new Set(notes.match(/mosaic-browser-\S+?\.installer\.exe/g) ?? []);
    expect(names.size === 1 && names.has(installer), `they name ${[...names].join(", ") || "none"}`);
  });
  check(windowsOnly ? "the notes name no package for Linux" : "the notes name this package for Linux", () => {
    const names = new Set(notes.match(/mosaic-browser-\S+?\.pkg\.tar\.zst/g) ?? []);
    const right = windowsOnly ? !names.size : names.size === 1 && names.has(linux);
    expect(right, `they name ${[...names].join(", ") || "none"}`);
  });
}

/** GitHub's latest release, against what's in dist/. */
function published() {
  const tag = `v${version}`;
  const to = fs.mkdtempSync(path.join(os.tmpdir(), "mosaic-release-"));
  try {
    check(`${tag} is GitHub's latest release`, () => {
      const latest = output("gh", ["api", `repos/${repo}/releases/latest`, "--jq", ".tag_name"]);
      expect(latest === tag, `the latest is ${latest}`);
    });
    const release = {};
    const found = check("it's neither a draft nor a pre-release", () => {
      const fields = "isDraft,isPrerelease,assets,body,url";
      Object.assign(release, JSON.parse(output("gh", ["release", "view", tag, "--repo", repo, "--json", fields])));
      expect(!release.isDraft && !release.isPrerelease, release.isDraft ? "a draft" : "a pre-release");
      return release.url;
    });
    if (!found) return;
    check(`it has the ${files.length} files, and no other`, () => {
      const names = release.assets.map((asset) => asset.name).sort();
      expect(names.join() === [...files].sort().join(), names.join(", ") || "none");
    });
    checkNotes(release.body);
    check("its tag has this version", () => {
      output("git", ["fetch", "--quiet", "--no-tags", "origin", `refs/tags/${tag}`]);
      const theirs = versionIn(output("git", ["show", `FETCH_HEAD:${PREFS}`]));
      expect(theirs === version, `mosaic.version there is ${theirs}`);
    });
    for (const name of files)
      check(`${name}, downloaded, is the same byte for byte`, () => {
        output("gh", ["release", "download", tag, "--repo", repo, "--pattern", name, "--dir", to]);
        const same = fs.readFileSync(path.join(to, name)).equals(fs.readFileSync(path.join(DIST, name)));
        expect(same, "it differs from the one here");
      });
  } finally {
    fs.rmSync(to, { recursive: true, force: true });
  }
}

console.log(`Mosaic Browser ${version}, on Firefox ${firefox}`);
made();
const notes = process.argv.indexOf("--notes");
if (notes !== -1) {
  const file = process.argv[notes + 1] ?? "";
  if (check("the notes are there", () => expect(fs.existsSync(file), `no file ${file || "named after --notes"}`)))
    checkNotes(fs.readFileSync(file, "utf8"));
}
if (process.argv.includes("--published")) published();
else {
  mergeable();
  console.log(`For the release: ${files.map((name) => `src/obj-artifact/dist/${name}`).join(" ")}`);
}
console.log(failed ? `${failed} not ok` : "all ok");
process.exit(failed);
