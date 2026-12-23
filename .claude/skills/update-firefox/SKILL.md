---
name: update-firefox
description: Move Mosaic Browser to a new Firefox release - version, tag and commit in package.json, the 25 language packs' hashes, our patches, a whole build and the full smoke test. Use when asked to update, bump or move to a Firefox version, to check whether a new Firefox is out, or to deal with a "Firefox ... is out" issue. Not for Tor, Transmission or the bundled libraries (BUILDING.md, Keeping things up to date), nor for making a release of ours.
---

# Moving to a new Firefox

The steps are `BUILDING.md`'s **Moving to a new Firefox**. Read that section
first (and **Making or changing a patch** only if a patch stops). If it
disagrees with this, it's right. This adds the order, the helper, and where
to stop.

## Before

- Which version: the one asked for, or Mozilla's latest. Compare it with
  `config.firefox` in `package.json`; if it isn't newer, say so and stop.

  ```bash
  curl -fsS https://product-details.mozilla.org/1.0/firefox_versions.json | grep LATEST_FIREFOX_VERSION
  ```

- `git status` clean, on an up-to-date `master`. Then a branch:
  `git switch -c firefox-X.Y.Z`. Other work in the tree: ask, don't stash it.
- No `node_modules/`: `npm install`, or the checks in step 4 have nothing to
  run with.

## Steps

1. **Version, commit and hashes**, from Mozilla, by the helper. Never type or
   copy a hash yourself:

   ```bash
   node .claude/skills/update-firefox/set-firefox.js X.Y.Z
   ```

   It changes `package.json` (three values) and `LANGPACKS` in
   `scripts/build.js` (the version and 25 hashes), or nothing if anything's
   missing. `git diff --stat` shows those two files alone.

2. **`npm run sync`**. In the background: it can take ten minutes. It ends
   `Patches: <n> (...)`, `<n>` being the files in `mosaic/patches/`, then
   `Firefox X.Y.Z: in src/, with ours.` If it stops at a patch, Firefox
   changed there: redo that patch by hand, as few lines as before, and say
   what moved.

3. **`npm run build`**, whole, in the background. It ends
   `Built artifact in <n> min`.
   - Asks for a clobber: `npm run clobber`, then build again. Usual for a
     new major version.
   - Says tools are out of date: `npm run bootstrap`, then build again.
   - A licence file isn't there (`TOR.gpl`, `TRANSMISSION.licences`): find
     where Firefox moved it, and correct the path in `scripts/build.js`.

4. **Check**: `npm run format:check`, `lint`, `check`, `types`, `unit` (types
   reads the new Firefox's own), each exiting 0, then the full smoke test,
   headless, in the background. It must end `all <n> ok`.

   What breaks is usually something of Firefox's that was renamed or moved.
   Find the new name in `src/`, and fix our code, never Firefox's. Don't
   loosen a check to get past it: if what it checks has really changed, say
   so and ask.

5. **What's in it**, for the commit's message: Mozilla's release notes
   (`https://www.firefox.com/en-US/firefox/X.Y.Z/releasenotes/`) and its
   security fixes
   (`https://www.mozilla.org/en-US/security/known-vulnerabilities/firefox/`:
   open the release's advisory for the ratings, which that page shows only by
   colour). None listed: "No security fixes named so far", since they can
   come later. If a page can't be read, say so; don't guess at fixes.

## Where to stop

Stop here and report, with nothing committed unless that was asked:

- the version, and how many patches went on unchanged or were redone;
- whether it needed a clobber or a bootstrap;
- how each check and the smoke test ended;
- security fixes, first and with their rating: they decide how soon to
  release;
- that nobody has tried it by hand yet, with the Browser Console open (the
  guide's step 5): that's for the person.

If a commit was asked for, it's made after step 4 has passed. If a step
couldn't be run or didn't pass, say which and ask first; committed all the
same, the message says what's untested.

Subject `Firefox X.Y.Z`; `package.json`, `scripts/build.js`, and whatever had
to change. For the body, see the last ones:
`git log -3 -E --grep='^Firefox [0-9.]+$'`.

The Firefox version in `docs/` changes with our release, not here.
