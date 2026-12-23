# Mosaic Browser

A Windows web browser: Firefox at a fixed release (`package.json`:
`config`), with our interface and everything behind it in place of Firefox's
own. Our code is `mosaic/`, all JavaScript, HTML and CSS; `scripts/` fetches
Firefox, builds, tests, packages and releases; `docs/` is the users' site.

## Where to read

`BUILDING.md` (how to do things) and `mosaic/README.md` (how the browser
works inside) are the truth, and long: about 45,000 words together. Don't
read either whole. List the headings, then read the section:

```bash
grep -n '^#' BUILDING.md mosaic/README.md
```

| For | Section |
|---|---|
| Any change to our code | `BUILDING.md`: Working on it; `mosaic/README.md`: What's where, Writing code here |
| Text the browser shows | the `interface-text` skill |
| A new Firefox | the `update-firefox` skill |
| Tor, Transmission, a bundled library | `BUILDING.md`: Keeping things up to date |
| A smoke test check | `BUILDING.md`: Writing a check |
| Seeing a change work in the browser | the `try-change` skill |
| A patch to Firefox | `BUILDING.md`: Changing Firefox itself |
| A release | `BUILDING.md`: Releasing. The maintainer starts one, with `/release X.Y.Z` |
| Something failing | `BUILDING.md`: When something's wrong |

If this file or a skill disagrees with those two, they're right: say so, and
offer to correct it here.

## The usual round

In Git Bash as written; in PowerShell, `npm.cmd` for `npm`.

```bash
npm run build -- artifact faster     # only what's ours again, in seconds ("artifact" first)
npm run format && npm run lint && npm run check && npm run unit
npm run types                        # needs src/ (npm run sync)
npm run l10n                         # if any text changed (only .ftl files: this alone)
MOZ_HEADLESS=1 npm test -- --feature splits    # one feature's checks (scripts/tests/<name>.js)
MOZ_HEADLESS=1 npm test              # all of them, before a pull request that changes the browser
```

- A whole `npm run build` after `npm run sync`, when more than our
  JavaScript, HTML, CSS and branding changed, and before packaging.
- The full test takes minutes: run it in the background. One run at a time
  from a folder: its ports (2829, 2830, 2832) and `profile-smoke/` are fixed.
- A check that fails only in the full run is usually timing: run its feature
  alone, then the full run again, before calling it either way.

## Rules

- **Always test headless** (`MOZ_HEADLESS=1`). Without it, windows open over
  the person's work and checks that measure pixels fail.
- **Never stop or start the installed browser** (`C:\Program Files\Mosaic
  Browser\`): it's someone's real one. Stop only processes whose path is
  under `src\obj-*`, by their id.
- **Start a build with `npm run run`** (`profile-dev/`), never the program
  alone: without a profile it uses Firefox's own folder in `%APPDATA%`.
- **Signing is the maintainer's alone.** Never run `npm run sign` or
  `npm run signing-keys`, and never ask for, read or handle the passphrase or
  the keys.
- **Commit, push, open or merge a pull request, tag or release only when
  asked.** `master` takes changes only through a pull request, so commit on a
  branch.
- **Edit our code in `mosaic/`, not `src/mosaic`**: that's a link to it, so
  searching both finds everything twice. Before deleting `src/`, take the
  link away by itself (`cmd /c rmdir src\mosaic`), or what's deleted may be
  our code.
- **`src/` is Mozilla's.** Fix what a new Firefox breaks in our code. A patch
  (`mosaic/patches/`) is the last resort.
- **Not edited by hand**: `mosaic/browser/content/**/vendor/`
  (`npm run vendor` makes it).
- **`mosaic/branding/pref/firefox-branding.js` isn't JavaScript**: Firefox's
  own parser reads it, and silently drops a pref wrapped over lines. Each
  `pref(...)` on one line.

## Code and words

- Every file, class and function has a doc comment with its types; every
  module and view script starts with `// @ts-check`. Comments say why.
- What fails must leave the window and page working: catch, say it with
  `console.error("Mosaic Browser: ...")`, carry on.
- A change goes with its check in `scripts/tests/` (or `scripts/unit/` for a
  rule that needs no browser), and with whatever describes it: its page in
  `docs/`, `docs/reference/settings.md` and `keyboard-shortcuts.md`,
  `mosaic/README.md`, `BUILDING.md`.
- A commit's subject says what changed ("Torrents: download only"); its body,
  in plain sentences, why, and what was found on the way. `git log` has many.
