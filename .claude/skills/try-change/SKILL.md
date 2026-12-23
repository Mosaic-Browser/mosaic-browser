---
name: try-change
description: See a change to Mosaic Browser working in a real build - build it, start it headless, drive it (mouse, keys, scripts, screenshots), then write or run its smoke test check. Use after changing anything in mosaic/ that shows or does something, when asked to try, look at, screenshot or reproduce something in the browser, or before saying a change or a fix works. Not for the full test before a release or a new Firefox.
---

# Seeing a change work

`BUILDING.md` has the whole of it: **Driving a running build** and **Writing
a check**. This is the short way through, with what isn't said there. If they
disagree with this, they're right.

## 1. Build

```bash
npm run build -- artifact faster
```

Seconds, for our JavaScript, HTML, CSS and text. If a build is being driven
already, quit it first (below): a running one keeps the code it started with.
"No build at ...": a whole `npm run build` first, in the background.

## 2. Start it

```bash
node .claude/skills/try-change/start.js
```

It starts the build headless, on a new `profile-try/` with the welcome page
out of the way, waits until it answers, and says so. Never start it with a
window on the person's screen unless they ask to see it. Options:

- `--pref name=value`, as many as needed: `--pref intl.l10n.pseudo=bidi`
  (right to left, any text), `--pref intl.locale.requested=de` (German; `ar`,
  Arabic, is right to left for real)
- `--size 700x600`: the window's size (1366x768 without it)
- `--same`: the last run's profile kept, its `--pref`s too, to see what
  survives a restart. Have a real page open in it first: new tabs alone don't
  come back

## 3. Drive it

As a person would, with the mouse and the keyboard:

```bash
node .claude/skills/try-change/steps.js --keys Control+t --type "example.com" --keys Enter
node .claude/skills/try-change/steps.js --right "Example Domain" --click "Add to new group" \
  --type "Research" --click Green --click Done --shot <outside the repository>.png
```

- It clicks what says that, in the tab strip, menus, questions and Settings;
  the top of `steps.js` has every step, `--list` what there is to click.
- Do what belongs together in one go. Each command is a new session, and that
  takes the keyboard out of a question that's open.

By script, to get to a state quickly or to ask what's so:

```bash
node scripts/drive.js --eval "const s = window.pbShell; s.openSettingsPage('gaming'); return s.groups.length"
```

- A script runs in the window; `--content` runs it in the page of the tab in
  front instead. `window.pbShell` is the window's Shell; what it can do is in
  `mosaic/browser/content/window/shell.mjs` and `shell/`. The checks in
  `scripts/tests/` for the same feature show how to get to a state: read
  those before working it out.
- Wait for what should happen, not for a time: a loop in the script until
  it's so, and an error if it never is.
- **Look at each screenshot** (Read opens it), and say what it shows. A
  script's answer says a thing is there; only the picture says it looks
  right. (The striped bar along the top is Firefox's mark for being driven.)
- Pages to load: `https://example.com/`, or a file of your own. Not a real
  site with an account, and never the person's own profile.
- Try it the ways it could break: twice, undone, in a split's narrow pane, in
  a private tab, with the window small. Text that's new or longer: German,
  and right to left, there with a long English name too, which must keep its
  beginning.
- What it logged as an error, if something's off:

  ```bash
  node scripts/drive.js --eval "return Services.console.getMessageArray().map(String).filter((m) => m.includes('Mosaic Browser:')).slice(-20)"
  ```

## 4. Quit it

Always, before going on or ending:

```bash
node scripts/drive.js --quit
```

If it no longer answers, stop it by the id `start.js` said, and nothing else:
the person's own Mosaic Browser is a `mosaic.exe` too.

## 5. Its check

What you've just seen by hand becomes a check in the feature's file in
`scripts/tests/`, if it hasn't one: read **Writing a check** first. Then run
that file, and any other there that a search for the feature finds:

```bash
MOZ_HEADLESS=1 npm test -- --feature gaming
```

A check for a fix must fail without the fix. See it do so: take the fix out,
build, run it with `--only`, put it back.

## Say at the end

What you did in the browser and what you saw, with a screenshot if it's
something that shows; how the check ended; and what headless can't tell:
sound, sharing a screen, another monitor or scaling, how an animation feels.
