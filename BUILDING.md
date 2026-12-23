# Building Mosaic Browser

Mosaic Browser is a web browser built for heavy multitasking, and for
security:
a tab strip whose entries are single tabs or splits of several panes, each
pane with its own tabs, tabs that rest when they're out of sight, and a
command palette over everything; sandboxes and private tabs (with Tor too),
passwords and cards in an encrypted vault, and shields on every site. It's
Firefox, at a fixed release, with Mosaic Browser's interface and everything
behind it in place of Firefox's own.

This repository is the whole project. Our code is in [`mosaic/`](mosaic)
([its README](mosaic/README.md) says how it works inside); around it are the
scripts that fetch Firefox, put our code in it, and build, run, test,
package, sign and release the result, the documentation for users
([`docs/`](docs)), and the releases themselves (GitHub's, of this
repository). [`README.md`](README.md) is the front page for users: what the
browser does in short, each line a link to its page in the documentation.

This file is the whole developer guide, from a new Windows PC to a
published release. If you only want a build running, the
[Quick start](#quick-start) is enough. If you're going to work on it, read
it in order as far as [Working on it](#working-on-it); the rest is
reference.

- [Quick start](#quick-start)
- [What's what](#whats-what)
- [Setting up a new computer](#setting-up-a-new-computer)
- [Getting the code and the first build](#getting-the-code-and-the-first-build)
- [Working on it](#working-on-it)
- [Commands](#commands)
- [Profiles](#profiles)
- [Types](#types)
- [Unit tests](#unit-tests)
- [The smoke test](#the-smoke-test)
- [Driving a running build](#driving-a-running-build)
- [Test pages](#test-pages)
- [Languages](#languages)
- [Changing Firefox itself](#changing-firefox-itself)
- [Security scans](#security-scans)
- [Keeping things up to date](#keeping-things-up-to-date)
- [Signing keys](#signing-keys)
- [Releasing](#releasing)
- [The installer](#the-installer)
- [Tor](#tor)
- [Transmission (torrents)](#transmission-torrents)
- [Google Safe Browsing](#google-safe-browsing)
- [Where things are in our code](#where-things-are-in-our-code)
- [When something's wrong](#when-somethings-wrong)
- [License](#license)

## Quick start

The shortest way from a Windows 11 PC to a running build, in PowerShell.
The whys, and what else there is to set up, are in
[Setting up a new computer](#setting-up-a-new-computer) and
[Getting the code and the first build](#getting-the-code-and-the-first-build).

1. Check that Smart App Control isn't on. `Off` and `Eval` are fine; if it
   says `On`, see [Windows settings](#1-windows-settings) first:

   ```powershell
   (Get-MpComputerStatus).SmartAppControlState
   ```

2. Install Git and Node.js:

   ```powershell
   winget install --id Git.Git
   winget install --id OpenJS.NodeJS.LTS
   ```

   And [MozillaBuild](https://ftp.mozilla.org/pub/mozilla/libraries/win32/MozillaBuildSetup-Latest.exe),
   at the folder it offers (`C:\mozilla-build`).

3. **Open a new PowerShell window**: one from before doesn't find what was
   just installed.

4. Get the code and build it. `sync` fetches Firefox (about 1.2 GB), and the
   first build fetches a few hundred MB more:

   ```powershell
   git clone https://github.com/Mosaic-Browser/mosaic-browser C:\src\mosaic-browser
   cd C:\src\mosaic-browser
   npm.cmd install
   npm.cmd run sync
   npm.cmd run build
   ```

5. Start it:

   ```powershell
   npm.cmd run run
   ```

If a step fails: [When something's wrong](#when-somethings-wrong).

## What's what

### One repository

Everything is in
[Mosaic-Browser/mosaic-browser](https://github.com/Mosaic-Browser/mosaic-browser),
on its `master` branch: our code, the scripts, the documentation, and (as
GitHub releases) the installers. It's public, and the code is open source
([License](#license)).

Firefox itself isn't in it: `npm run sync` fetches it, at the release
`package.json` names, into `src/`. So a clone, set up, looks like this:

```
mosaic-browser/               this repository
  mosaic/                     our code
  scripts/                    every npm run command
  docs/                       the documentation site
  src/                        Firefox at the pinned release (Mozilla's; fetched, not committed)
    mosaic/                   a link to mosaic/ above (made by npm run sync)
    obj-artifact/             the artifact build (not committed)
    obj-dev/                  the dev build, if you ever make one (not committed)
```

Why the link: Firefox builds only what's inside its own source tree, so our
code has to be there as `src/mosaic`; but `src/` is Firefox's own git
checkout, and git can't keep files inside another repository's folder from
outside it. So our code is kept in `mosaic/`, where this repository's git
tracks it, and `npm run sync` makes `src/mosaic` a link to that folder (a
directory junction, which Windows lets anyone make: nothing is copied, and a
file edited in `mosaic/` is the file Firefox builds). Firefox's own git is
told to leave `/mosaic/` and the builds alone (`.git/info/exclude`, by the
same command).

In practice: edit our code in `mosaic/`, and everything else where it is;
commit both here. Files keep LF line endings in every checkout
(`.gitattributes`), so a clone is byte for byte what was committed, whatever
git's `core.autocrlf` is.

Releases are GitHub releases of this same repository: installed browsers ask
GitHub for its latest one (`Updates.sys.mjs`: `REPO`), without signing in.

The documentation for users is a site of its own,
<https://mosaic-browser.github.io/mosaic-browser/>: its pages are in
`docs/` (one page for each feature, written for users: nothing of how the
browser is built), VitePress builds them, and GitHub Pages serves what a
workflow here built (`.github/workflows/docs.yml`: by itself, whenever a
change to `docs/` reaches `master`; [Releasing](#releasing), step 11). No
branch holds the built site.

### What's where in this folder

| Here | What it is | Kept in git |
|---|---|---|
| `mosaic/` | Our code: the interface and everything behind it, the branding, the installer, our patches to Firefox, the mozconfigs ([its README](mosaic/README.md)). | yes |
| `scripts/` | The scripts behind every `npm run` command (below), and what they share (`env.js`: where everything is, how mach is run). | yes |
| `docs/` | The documentation site's pages (a folder for each section), its look and navigation (`.vitepress/`), its front page (`index.md`: the animated scenes of the browser in `.vitepress/theme/showcase/`, drawn in HTML and CSS, the version and Firefox's read from this folder as the site's built), and VitePress as a package of its own (`docs/package.json`, `docs/package-lock.json`, `docs/node_modules/`: apart from the scripts' packages, so building the browser installs none of it). `docs/.vitepress/dist/` is the site as built. | yes (not `node_modules/`, `dist/`, `cache/`) |
| `pages/` | Pages to try a build with by hand (`npm run pages`): sharing a screen or a window. | yes |
| `proxy/safebrowsing/` | The Google Safe Browsing proxy the browser fetches Google's lists through (a Cloudflare Worker: [Google Safe Browsing](#google-safe-browsing)). | yes |
| `.github/workflows/firefox-release.yml` | The release watcher: a daily check for new versions of what we ship ([Keeping things up to date](#keeping-things-up-to-date)). | yes |
| `.github/workflows/docs.yml` | The documentation site built and published to GitHub Pages: by itself when a change to `docs/` reaches `master`, and when asked ([Releasing](#releasing), step 11). A pull request that changes `docs/` is built, not published. | yes |
| `.github/workflows/checks.yml` | The checks GitHub runs on every push to `master` and every pull request: `npm run format:check`, `npm run lint`, `npm run check`, `npm run unit` and `npm run types`, and on a pull request `npm run credits`, each a result of its own (`format`, `lint`, `parse`, `unit`, `types`, `credits`), and `checks`, which passes when they all have ([Working on it](#working-on-it)). | yes |
| `.github/workflows/smoke-test.yml` | The smoke test on one of GitHub's Windows computers (MozillaBuild, `npm run sync`, the artifact build, `npm run coverage`), for a pull request that changes `mosaic/`, `scripts/` or the packages, for such a change once it's on `master`, or started by hand. It says on the pull request how much of the change the checks ran ([Coverage on a pull request](#coverage-on-a-pull-request)). No merge waits for it ([On GitHub](#on-github)). | yes |
| `.github/CODEOWNERS` | Whose review a pull request asks for: every file, the maintainer ([How a change gets into `master`](#how-a-change-gets-into-master)). | yes |
| `.github/pull_request_template.md` | What a new pull request's description starts as on GitHub: what and why, what was tried, what goes with it. | yes |
| `.git-blame-ignore-revs` | The commits `git blame` looks past: the ones that only laid the code out again (Prettier's). GitHub's blame view reads it by itself; on a computer, once: `git config blame.ignoreRevsFile .git-blame-ignore-revs`. A commit that only runs `npm run format` over many files goes in it, by its whole id. | yes |
| `eslint.config.js` | ESLint's rules for `npm run lint`, and why each one that's off is off. | yes |
| `tsconfig.json` | The type checker's settings, for `npm run types` and an editor ([Types](#types)). | yes |
| `package.json` | The Firefox release we're on (`config.firefox`, `config.tag`, and `config.commit`, the commit that tag must be at), the commands, and the packages the scripts use. | yes |
| `package-lock.json` | Those packages' exact versions and integrity hashes. | yes |
| `README.md`, `BUILDING.md`, `LICENSE` | For users; this guide; the Mozilla Public License 2.0. | yes |
| `CLAUDE.md` | What Claude Code reads as it starts here: the rules that always hold, and which section of this guide or of `mosaic/README.md` to read for what. Kept short: how to do a thing goes in this guide. | yes |
| `.claude/settings.json` | Its settings for whoever uses it here: nothing it commits or opens a pull request for credits Claude ([How a change gets into `master`](#how-a-change-gets-into-master)). | yes |
| `.claude/skills/` | Its instructions for four jobs, each read only when it is needed, with a script for the part a person would get wrong by hand: `update-firefox` ([Moving to a new Firefox](#moving-to-a-new-firefox)), `interface-text` ([Adding or changing a string](#adding-or-changing-a-string)), `try-change` ([Driving a running build](#driving-a-running-build)) and `release` ([Releasing](#releasing)), which only a person starts (`/release X.Y.Z`) and which stops for the signing. They follow this guide: a step changed here is looked at there too. | yes |
| `SECURITY.md` | How to report a vulnerability, privately (GitHub links to it from the Security tab and as an issue is opened). What GitHub itself looks for is under [Security scans](#security-scans). | yes |
| `src/` | Firefox itself, at exactly that release's tag (a shallow clone of github.com/mozilla-firefox/firefox). Not ours: fetched by `npm run sync`, never edited by hand except through our patches. | no: Mozilla's |
| `src/mosaic/` | The link to `mosaic/`: our code, in Firefox's tree as `/mosaic`. | no (what it points at is) |
| `src/obj-artifact/`, `src/obj-dev/` | Builds. The program is `dist/bin/mosaic.exe` in each (beside Mozilla's `firefox.exe`, in the artifact build); packages land in `dist/`. | no |
| `profile-*/` | Profiles to try a build in (`profile-dev/` is the everyday one). Never Firefox's own. | no |
| `node_modules/` | What `npm install` fetched. | no |
| `vendor/downloads/` | What builds take in, fetched once and checked: Tor, Transmission, Firefox's language packs. | no |
| `logs/` | Build logs, when kept. | no |
| `artifacts/` | Test and build output saved by hand (`... > artifacts/<name>.log`). | no |

### Builds: artifact and dev

What a build is, is in `mosaic/build/`: `mozconfig.common` for every
build, and one `mozconfig.<name>` for each. The scripts pick one by name
(`npm run build -- <name>`; `artifact` when no name is given).

- **artifact** (`mozconfig.artifact`, `src/obj-artifact`): Mozilla's own
  compiled Firefox for this very release (Gecko, SpiderMonkey and the rest,
  fetched from Mozilla's CI: `--enable-artifact-builds`), with our code and
  branding packaged in. No C++ or Rust is compiled, so no compilers are
  needed and a build takes minutes. Our code is all JavaScript, HTML and
  CSS, as Firefox's own interface is, so an artifact build is a whole
  Mosaic Browser. **This is the build everything here uses, releases
  included.** The program files themselves are Mozilla's, so `firefox.exe`
  keeps Firefox's icon and version details; the build makes `mosaic.exe`
  beside it, a copy with our icons, name and a build ID of its own, and
  `npm run run` starts that, so the window and its taskbar button show ours.
- **dev** (`mozconfig.dev`, `src/obj-dev`): everything compiled here,
  optimized, no debug checks. Needs the toolchain mach bootstraps (several
  GB: `npm run bootstrap`) and a few hours the first time. Only needed for
  what an artifact build can't change (Firefox's C++ or Rust); nothing we
  ship needs it today.

Every build (`mozconfig.common`): our branding
(`--with-branding=mosaic/branding`, which brings in the rest of our
code), `--with-app-basename=Mosaic`, mach's own toolchain fetching
(`--enable-bootstrap`), and none of Mozilla's crash reporter, updater, tests
or default-browser agent. (An artifact build's program, Mozilla's, has the
crash reporter built in: its package leaves out what would send a report,
and `npm run run` and `npm test` turn it off, with
`MOZ_CRASHREPORTER_DISABLE`.) Started without a profile, a dev build keeps
its own folder (`%APPDATA%\Mozilla\Mosaic`). An artifact build's program
is Mozilla's, with Firefox's name, version and build ID built into it, so
it keeps Firefox's (`%APPDATA%\Mozilla\Firefox`), in a profile of its own
there: see [The installer](#the-installer).

## Setting up a new computer

Everything here is on **Windows 11 (x64)** (Windows 10 x64 works too). Do
these once.

**After installing something with winget, open a new terminal** before using
it. A terminal keeps the `PATH` it started with, so in the one you installed
from, `git`, `node`, `npm` and `gh` aren't found ("The term 'node' is not
recognized...") though they're there. One inside an editor needs the editor
itself started again.

### 1. Windows settings

- **Smart App Control must not be on.** On, it blocks MozillaBuild's
  `mozmake.exe` and the DLLs a build makes, and the build fails with
  `WinError 4551` or "An Application Control policy has blocked this file".
  To see how it is on this computer:

  ```powershell
  (Get-MpComputerStatus).SmartAppControlState
  ```

  - `Off`: nothing to do.
  - `Eval` (evaluation mode, as on many new PCs): nothing to do either. It
    only watches, and blocks nothing: the first build works as it is.
    Windows then turns it on or off by itself (off, if it takes the computer
    for a developer's), so if builds that worked start failing with the
    error above, look here again.
  - `On`: turn it off in **Windows Security > App & browser control > Smart
    App Control settings > Off**. It has no exceptions for an app or a
    folder, and off, it's off for the whole computer. An up-to-date Windows
    can turn it back on there; an older one only once it's reset, so read
    [Microsoft's page on it](https://support.microsoft.com/en-us/topic/what-is-smart-app-control-285ea03d-fa88-4d56-882e-6698afdb7003)
    first.

  Windows Defender exclusions don't help: it isn't Defender. To see whether
  it's what blocked something:

  ```powershell
  Get-WinEvent -LogName "Microsoft-Windows-CodeIntegrity/Operational" -MaxEvents 20 | Format-List TimeCreated, Message
  ```

- **Windows Defender exclusions are optional.** Excluding this folder and
  `%USERPROFILE%\.mozbuild` makes builds a little faster. Add them in
  **Windows Security > Virus & threat protection > Manage settings >
  Exclusions**, if you want them.
- **Disk space**: leave about 20 GB free. What it takes here: Firefox's
  shallow clone (its `.git` alone is 1.2 GB, plus its files), the artifact
  build (`src/obj-artifact`, about 2 GB with packages in it), mach's
  toolchains and caches (`%USERPROFILE%\.mozbuild`, about 1.3 GB), and
  `vendor/downloads` (about 100 MB). A dev build needs far more.
- **Keep the folder's path short and without spaces** (`C:\src\mosaic-browser`,
  say): mach doesn't like either.

### 2. Git and Git Bash

[Git for Windows](https://git-scm.com/download/win), which brings Git Bash,
and with it `gpg` and `openssl` (both used below). With winget:

```powershell
winget install --id Git.Git
```

The scripts run git with their own settings for Firefox's checkout
(`core.autocrlf` off, long paths on: `scripts/env.js`), so your own git
settings don't matter.

### 3. Node.js

Node.js 26 (the LTS, which the command below installs). The first build
here (`npm install`, `npm run sync`, `npm run build`, `npm run check`) has
been run with 26.15.0; Node.js 24, the LTS before it, is what everything
here was used with until then. The scripts use Node's built-in `fetch`,
`crypto` and `child_process`; anything much older won't do.

```powershell
winget install --id OpenJS.NodeJS.LTS
```

Then, in a new terminal:

```powershell
node --version
```

With Node.js 26's npm (11), `npm install` warns that esbuild's install
script isn't "covered by allowScripts". esbuild works all the same: there's
nothing to do about it.

**In PowerShell, type `npm.cmd` and `npx.cmd`, not `npm` and `npx`.**
Windows PowerShell's default execution policy blocks the `npm.ps1` and
`npx.ps1` scripts that `npm` and `npx` resolve to; the `.cmd` ones aren't
affected. In Git Bash, `npm` and `npx` work as they are. Every command
below is written `npm run ...`: in PowerShell, read it as
`npm.cmd run ...`.

### 4. MozillaBuild

Firefox's build tool, mach, runs in MozillaBuild's shell. Install
MozillaBuild at `C:\mozilla-build` (its default) from
https://ftp.mozilla.org/pub/mozilla/libraries/win32/MozillaBuildSetup-Latest.exe.
Elsewhere works too, with the environment variable `MOZILLABUILD_DIR` set to
where it is. You never open its shell yourself: the scripts start it
(`scripts/env.js`: `mach()`), so everything is run from an ordinary
PowerShell or Git Bash.

The rest of what mach needs (its Python packages, the tools for an
artifact build, and for a dev build clang, Rust and the Windows SDK) it
fetches itself into `%USERPROFILE%\.mozbuild`, the first time it needs
them. `npm run bootstrap` (`scripts/bootstrap.js`) runs mach's own setup
without questions (`mach --no-interactive bootstrap --application-choice
browser`); it's needed only for a dev build, or when mach says the tools
are out of date.

### 5. The GitHub CLI

`gh`, for pushing, releases and the release watcher:

```powershell
winget install --id GitHub.cli
```

Then, in a new terminal:

```powershell
gh auth login --hostname github.com --git-protocol https --web
```

It says that its sign-in is a token that expires, which `gh` renews by
itself, and asks how to proceed: choose **Set up gh as your Git credential
helper (recommended)**. Plain `git push` then uses the same sign-in; without
it, git's pushes over HTTPS start failing within hours, as the token runs
out. Then it shows a code to type on GitHub's page in your browser. Sign in
as someone who may push to the repository (reading and cloning it needs no
sign-in: it's public).

If you chose to go on without the credential helper, or an older `gh` didn't
ask, `gh auth setup-git` sets it up afterwards. (Git's own credential manager
works too, with a sign-in of its own.) `gh auth status` says who's signed in.

### 6. The C# compiler, for the installer

Nothing to install. Our installer (`mosaic/installer`: `Setup.cs`,
`Setup.xaml`, `Uninstall.cs`) is a .NET Framework 4.8 WPF program, and
`npm run package` compiles it with the C# compiler every Windows 10 and 11
has: `%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe`
(`scripts/build.js`: `compileSetup`). To check it's there:

```powershell
Test-Path "$env:SystemRoot\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
```

`npm run build` and `npm run package` also use Windows' own `tar.exe` and
`msiexec.exe`, and `powershell.exe` (for `scripts/icons.ps1`). No Visual Studio, no .NET SDK.

### 7. gpg, for checking Tor's signature

Only for moving to a new Tor ([Moving to a new Tor](#moving-to-a-new-tor)).
Git Bash has `gpg`; [Gpg4win](https://gpg4win.org) works too.

### 8. Cloudflare's wrangler, for the Safe Browsing proxy

Only for whoever deploys the proxy ([Google Safe Browsing](#google-safe-browsing)).
Nothing to install: `npx wrangler` (in PowerShell, `npx.cmd wrangler`)
fetches it when it's run. It needs a Cloudflare account with access to the
proxy's Worker (`npx wrangler login` once).

## Getting the code and the first build

In PowerShell (Git Bash is the same, with `npm` for `npm.cmd`):

1. Clone this repository, somewhere short without spaces:

   ```powershell
   git clone https://github.com/Mosaic-Browser/mosaic-browser C:\src\mosaic-browser
   cd C:\src\mosaic-browser
   ```

2. The scripts' packages, into `node_modules/` (esbuild; rcedit, for the
   program's and installer's names and icons; `@fluent/syntax`, for
   `npm run l10n`; Prettier, for `npm run format`; TypeScript, for `npm run types`; and the libraries
   `npm run vendor` bundles):

   ```powershell
   npm.cmd install
   ```

3. Firefox, and our code beside it:

   ```powershell
   npm.cmd run sync
   ```

   What it does (`scripts/sync.js`):
   - clones Firefox at exactly `config.tag` from `package.json` into
     `src/` (`git clone --depth 1 --branch <tag> --single-branch
     https://github.com/mozilla-firefox/firefox src`: that release only, not
     its history; about 1.2 GB), and stops if that tag isn't at
     `config.commit` ("... not taken"): a tag moved since isn't built;
   - lists `/mosaic/` and `/obj-*/` in Firefox's `.git/info/exclude`, so
     Firefox's git ignores them;
   - makes `src/mosaic` a link to `mosaic/`, our code, if it isn't one
     already (a directory junction: nothing copied), and stops if
     something else is there;
   - puts our patches on Firefox (`npm run patches`, below).

   Don't make `src/` yourself first: `git clone` into `src` refuses a
   folder that isn't empty.

4. Check the patches are on (sync did it; this says so):

   ```powershell
   npm.cmd run patches
   ```

   It should say `Patches: 6 (0 put on now, 6 on already).`

5. Optionally, set up the build folder without building, to see that mach
   and MozillaBuild work (the build does this itself anyway):

   ```powershell
   npm.cmd run configure
   ```

6. The first build:

   ```powershell
   npm.cmd run build
   ```

   The first time, mach fetches its Python packages and tools into
   `%USERPROFILE%\.mozbuild` and Mozilla's compiled Firefox for this release
   (about 150 MB); the build fetches Tor, Transmission and Firefox's 25
   language packs into `vendor/downloads/`, each checked against the SHA-256
   pinned in `scripts/build.js`. After that, a build takes a minute or two.
   It ends with `Built artifact in <n> min`.

7. Start it:

   ```powershell
   npm.cmd run run
   ```

   That's `src/obj-artifact/dist/bin/mosaic.exe` with `profile-dev/`.

8. Run the smoke test once, to know the computer's good
   ([The smoke test](#the-smoke-test)):

   ```powershell
   $env:MOZ_HEADLESS = 1
   npm.cmd test
   ```

## Working on it

The usual round:

1. Change our code in `mosaic/` (its README says where things are;
   [Where things are in our code](#where-things-are-in-our-code) is the
   short map).
2. Build. Only what's ours again, in seconds:

   ```powershell
   npm.cmd run build -- artifact faster
   ```

   The name comes first: `npm run build -- faster` alone stops with "No
   build called faster". A whole `npm run build` is needed after a sync,
   when something other than our JavaScript, HTML, CSS and branding has
   changed, and always before packaging.
3. Close every window of the build, and start it again (`npm run run`, or
   the desktop shortcut, which starts the same build with the same
   profile). A running browser keeps the code it started with.
4. `npm run format`, `npm run lint`, `npm run check`, `npm run types`,
   `npm run unit`, then `npm test` (headless), before committing. The format lays the code out
   one way (seconds); the lint, the check and the types
   ([Types](#types)) read it without running it (seconds each); the unit
   tests run the rules that need no browser (less
   than a second: [Unit tests](#unit-tests)); the test starts a build of its
   own, on a profile of its own, so it's fine to leave yours open. GitHub
   runs the first five itself on every push to `master` and every pull
   request (`.github/workflows/checks.yml`, with `npm run format:check`,
   which changes nothing, for the format), and marks the commit with how
   they went. The test it runs too, for a pull request that changes
   the browser ([On GitHub](#on-github)), but a quarter of an hour after
   the push and with no merge waiting for it: run it here first all the
   same.
5. `npm run l10n` if you changed any text.
6. Commit on a branch, push it, and open a pull request: `master` takes a
   change only through one ([How a change gets into
   `master`](#how-a-change-gets-into-master), below).

   ```powershell
   git switch -c <branch>
   git status
   git add <files>
   git commit -m "<what changed>"
   git push -u origin <branch>
   gh pr create --base master --fill
   ```

   Then, once GitHub's checks have passed on it:

   ```powershell
   gh pr checks --watch
   gh pr merge --rebase --admin
   git switch master
   git pull --ff-only
   git branch -D <branch>
   ```

   (`gh pr checks --watch` waits for the checks and says how they went.
   Asked in the first seconds, it can say there are none yet: once more.
   For a change to the browser it waits for the smoke test too, a quarter
   of an hour; `gh pr checks --watch --required` waits only for the one
   the merge needs.)

   `--fill` makes the pull request's description of the commit's message.
   Opened on GitHub's own page, or by `gh pr create` without it, the
   description starts as `.github/pull_request_template.md`: what and why,
   what was tried, what goes with it. Fill it in for anything that isn't
   plain from the commit.

Firefox keeps a compiled copy of our scripts in each profile, and a faster
build doesn't change the version it checks that copy against. So that the
next start runs what was just built, `npm run build` leaves Firefox a sign to
compile them again (`dist/bin/browser/.purgecaches`) and asks the same of
every profile here (`InvalidateCaches=1` in its `compatibility.ini`). A
profile elsewhere would need starting once with `-purgecaches`.

Where Windows lets you make symbolic links (developer mode on, or a
terminal run as administrator), mach links the build's files to the
source's where it otherwise copies them, and Firefox's sandbox opens no
linked file for a page's process: no page could load a script of the
browser's. So `npm run build` puts copies in the links' place each time
(`linksAsCopies` in `scripts/build.js`, which says how many). Either way,
a change to our code needs `npm run build -- artifact faster` to be in the
build.

Errors in our code go to Firefox's Browser Console, each
starting with "Mosaic Browser:". If a window's Shell can't start at all, the
window is left as Firefox's own, usable, rather than blank.

Other builds and profiles:

```powershell
npm.cmd run run -- artifact --profile test             # profile-test/, made if it isn't there
npm.cmd run run -- artifact --profile test --marionette   # drivable by scripts/drive.js (port 2828)
npm.cmd run run -- dev                                  # the dev build
```

`npm run run` starts the browser detached and prints its process id; it
always passes `-no-remote` and `-profile <folder>`, and turns Mozilla's crash
reporter off.

### How a change gets into `master`

`master` is protected on GitHub (Settings > Branches), so a `git push origin
master` of a new commit is refused. A change is a branch and a pull request:

- **The checks must have passed** on the pull request's last commit: the
  `checks` job of `.github/workflows/checks.yml`, which passes when its
  six have, each shown by itself on the pull request (`format`: `npm run
  format:check`; `lint`: `npm run lint`; `parse`: `npm run check`;
  `unit`: `npm run unit`; `types`: `npm run types`; `credits`: `npm run
  credits`, below). The
  smoke test isn't one of them: it's
  run here, before the pull request (step 4). GitHub runs it too, for a
  pull request that changes the browser, and shows how it went beside the
  checks, but the merge doesn't wait for it ([On GitHub](#on-github)).
- **Nothing credits Claude**: GitHub shows whoever a commit credits as a
  contributor. `.claude/settings.json` has Claude Code add no such line, and
  `credits` fails for a commit by Claude or co-authored by it, and for
  "Generated with Claude Code" in a commit or the description. A commit:
  take the line out of its message (`git commit --amend`, or `git rebase
  -i`) and push again, with `--force-with-lease`. The description: edit it,
  and the checks run again by themselves.
- **A review by a code owner is asked for** (`.github/CODEOWNERS`: every
  file, the maintainer). Nobody can approve their own pull request, and the
  repository has one maintainer, so that account is allowed to merge without
  the review: `--admin` in `gh pr merge`, or on GitHub the box "Merge
  without waiting for requirements to be met". Only once the checks are
  green: `gh pr checks` says.
- **Merged by rebase** (`--rebase`; on GitHub, "Rebase and merge"): the
  commits go onto `master` with their messages as written, and no merge commit.
  GitHub makes them again as it does, so they have new ids on `master`: the
  same changes, not the same commits as the branch's.
- **The branch is deleted on GitHub by itself** once it's merged (Settings >
  General). The one here stays, and git doesn't count it merged (the new
  ids): `git branch -D <branch>`.
- **No force pushes to `master`**, and it can't be deleted.

A pull request that changes `docs/` also has the documentation site built
(`.github/workflows/docs.yml`), and merging it publishes the site.

## Commands

Every command is run from this folder. In PowerShell, `npm.cmd` for `npm`.

| Command | What it does |
|---|---|
| `npm install` | The scripts' packages, into `node_modules/`: esbuild, rcedit, `@fluent/syntax`, Prettier, ESLint, TypeScript (for its checker alone: [Types](#types)), the ad-blocking engine and tldts, CodeMirror, and `@lezer/javascript` (CodeMirror's own JavaScript parser, which `npm run check` reads our code with). |
| `npm run sync` | Firefox at the release in `package.json`, in `src/`: cloned, or moved to that release if it's at another (`git fetch --depth 1 origin tag <tag>`, then `git checkout --force`). Then our code: `src/mosaic` made a link to `mosaic/` if it isn't one. Then our patches. Run again after changing the release. |
| `npm run patches` | Our patches (`mosaic/patches/*.patch`: six: four the installer's, one the launcher of programs we start, one picture-in-picture's) put on Firefox, each unless it's on already ([Changing Firefox itself](#changing-firefox-itself)). |
| `npm run bootstrap` | mach's own setup, without questions: clang, Rust, the Windows SDK and the rest, into `%USERPROFILE%\.mozbuild`. Only needed for a `dev` build, or when mach asks for it. |
| `npm run configure -- <name>` | The build folder for `<name>` set up (`mach configure`), nothing built. Leave out `<name>` for the artifact build. |
| `npm run build` | The artifact build (`src/obj-artifact`), then Tor, Transmission and the language packs into it, and `mosaic.exe`. |
| `npm run build -- artifact faster` | Only what's ours again (`mach build faster`), into the artifact build: seconds. |
| `npm run build -- dev` | Everything compiled here (`src/obj-dev`): hours the first time. |
| `npm run clobber -- <name>` | The build folder for `<name>` emptied (`mach clobber`), for when a build stops asking for it. Leave out `<name>` for the artifact build. Profiles aren't touched. |
| `npm run run` | The artifact build, with `profile-dev/`. |
| `npm run run -- <name> --profile <p>` | Build `<name>` with `profile-<p>/`, made if it isn't there. |
| `npm run run -- artifact --profile test --marionette` | Drivable from outside by `scripts/drive.js` and `scripts/keys.js` (on port 2828). |
| `npm run types` | The types of our code checked, not run (`scripts/types.js`), in the files that ask for it, in seconds ([Types](#types)). Needs `src/` (`npm run sync`), for Firefox's types. |
| `npm run unit` | The unit tests (`scripts/unit/`): the rules that need no browser, run in Node, in less than a second ([Unit tests](#unit-tests)). `node --test scripts/unit/layout.test.js`: one file's. |
| `npm run credits` | That none of this branch's commits credits Claude (`scripts/credits.js`), as GitHub looks on a pull request, there at its description too ([How a change gets into `master`](#how-a-change-gets-into-master)). |
| `npm run check` | Our code read, not run (`scripts/check.js`): every script and module parses; Firefox would read every pref of our preference file (`mosaic/branding/pref/`, read by Firefox's own parser, which leaves a pref it can't read at Firefox's default without saying so); in our code's modules and in each view, no name is used that isn't defined, and nothing imported, or defined at a module's top and not exported, goes unused; and what a module takes from another of ours by name is something that one exports. Seconds; nothing is built or started. |
| `npm run lint` | Our code read by ESLint (`eslint.config.js`), with a narrow set of rules: its recommended ones (a key twice in an object, code after a `return`, a condition that's always the same, a name declared in a function and never used), less those that don't fit how this code is written, each with why in that file. Not for names that aren't there (`npm run check` knows what a view's scripts share and what Firefox gives a module; ESLint doesn't), nor the layout (Prettier's). Not the bundled libraries or Firefox's preference file. Seconds; fails if it finds anything. |
| `npm run format` | Our code laid out one way, by Prettier (`.prettierrc.json`): the scripts, modules and stylesheets (`.js`, `.mjs`, `.ts`, `.css`) and `package.json`, in lines of 120 characters at most, each folder with the quotes it has (single in `scripts/`, the views' scripts in `ui/` and the documentation site's; double in the rest). Not the bundled libraries, nor the pages, views and documentation (`.html`, `.vue`, `.md`: `.prettierignore`), which are laid out by hand, nor Firefox's preference file (`mosaic/branding/pref/`: named `.js` but not JavaScript, and Firefox drops a pref Prettier has wrapped). Only the layout changes, never what the code does. Seconds. `npm run format:check` changes nothing: it lists the files that aren't laid out so, and fails if there are any. |
| `npm test` | The smoke test, on the artifact build. Always with `MOZ_HEADLESS=1` ([The smoke test](#the-smoke-test)). `-- dev`: another build, if it has a `firefox.exe` (a dev build makes only `mosaic.exe`: give that with `--exe`); `-- --keep`: left running afterwards; `-- --exe <path>`: another program (a package's `mosaic.exe`, unpacked); `-- --feature <name>`: one feature's checks (its file in `scripts/tests/`); `-- --only <text>`: the checks whose names have it; `-- --stand-in-sound`: on a computer with no sound device; `-- --browser-log <file>`: the browser's own output kept. |
| `npm run coverage` | The smoke test with the engine counting what it runs, then how much of our code the checks ran, and which functions never did ([What the checks run of our code](#what-the-checks-run-of-our-code)). `npm test`'s options, and headless as it is; `-- --report`: the report again, of the last run. |
| `npm run coverage:pr` | What the last `npm run coverage` says of your change, as GitHub puts it on a pull request: how much of what it adds or alters ran, and which lines never did ([Coverage on a pull request](#coverage-on-a-pull-request)). `-- --since <commit>`: the lines changed since that one, not since the branch left `master`. |
| `npm run drive -- <options>` | `scripts/drive.js`: a script run in a driven build, or a screenshot ([Driving a running build](#driving-a-running-build)). |
| `node scripts/keys.js <keys>` | Keys pressed in a driven build (no npm script). |
| `npm run pages` | The test pages in `pages/`, on http://127.0.0.1:2831/, until Ctrl+C ([Test pages](#test-pages)). |
| `npm run l10n` | The interface's translations checked ([Languages](#languages)). |
| `npm run uninstaller-check` | What the uninstaller does with "Also delete my data", checked without uninstalling anything (`scripts/uninstaller-check.cs`, compiled with the installer's own sources): stand-ins for a profile and for Firefox's folders deleted, with links in them and on the way to them, some put there by another thread while it deletes, and the profile lists rewritten. Seconds; no administrator's rights. `npm run package` runs it too, and stops if a check fails. |
| `npm run vendor` | The ad-blocking engine bundled again into our code. `-- codemirror`, `-- argon2`, `-- zxcvbn`: the others ([The bundled libraries](#the-bundled-libraries)). |
| `npm run package -- <name>` | The installer, the zip and `SHA256SUMS`, in `src/obj-<name>/dist/`, after checks ([Releasing](#releasing)). Leave out `<name>` for the artifact build. After a full `npm run build`. |
| `npm run signing-keys` | Once ever: the two keys releases are signed with ([Signing keys](#signing-keys)). |
| `npm run sign` | After `npm run package`: its `SHA256SUMS` signed (`SHA256SUMS.sig`), asking the passphrase. `-- --spare <file>`: with the spare key. |
| `npm run docs:dev` | The documentation site on this computer (http://localhost:5173/mosaic-browser/), each page again as it's saved, until Ctrl+C. First, once: `npm install` in `docs/` (VitePress, a package of its own there). |
| `npm run docs:build` | The site built, into `docs/.vitepress/dist/`: stops on a link to a page that isn't there. `npm run docs:preview` serves what was built. |

The build and the package run below normal priority, so the computer stays
usable while they do.

Ports: 2828 is a build driven by hand (`--marionette`), 2829 the smoke
test's own build, 2830 the smoke test's own web server, 2831
`npm run pages`, 2832 the sites the smoke test stands in for.

## Profiles

Each profile is a folder here, `profile-<name>/`, so a build never touches
Firefox's own profiles, nor an installed browser's.

| Profile | For |
|---|---|
| `profile-dev/` | Everyday use: `npm run run` and the desktop shortcut. |
| `profile-test/` | Driving a build from outside (`--profile test --marionette`). |
| `profile-smoke/` | The smoke test: made new every time it runs. |
| any other | `npm run run -- artifact --profile <name>` |

Our own settings and state are in each profile's `mosaic.json`; history,
permissions, the session and downloads are Firefox's own, in its usual
files there.

These aren't the browser's own profiles (its profile button, beside the
window's buttons: `window/profiles.mjs`, `modules/Profiles.sys.mjs`).
Those are Firefox's selectable profiles, which Firefox offers only in a
profile it lists in `profiles.ini` (an installed copy's), never in one
opened by its folder, as these are: here the button isn't shown, and the
smoke test stands in a pretend profile service for it.

## Types

Our code is JavaScript, and stays so: nothing's compiled, and what's in
`mosaic/` is what runs. `npm run types` has TypeScript's checker read it as
it is, taking the types from its doc comments (`@param`, `@returns`,
`@type`) and Firefox's from Firefox's own (`src/tools/@types`). It finds
what would otherwise only be found by running that very line: a method that
isn't there, or is spelled another way; an argument left out, or in another
one's place; a field the vault's file doesn't have.

**Every file, by its first line.** It checks the files with `// @ts-check`
as their first line; any other would only be read, for what the checked
ones use of it. Every module of ours has it (`modules/`, `actors/`,
`window/`: 143) and every script of the views (`ui/`: 81, below), and
`npm run types` begins by seeing that they all do: one that hasn't (a new
one, or one whose line was taken off, moved down, misspelled, or taken
back with a `// @ts-nocheck` below it) is named, and nothing's checked
until it has. For a new one, or what was done for those that have:

1. Put `// @ts-check` at its top, and run `npm run types`.
2. `const lazy = {}` with `ChromeUtils.defineESModuleGetters` becomes
   `const lazy = XPCOMUtils.declareLazy({ ... })`, which does the same, and
   whose types the checker knows. Or, to leave the code as it is, a comment
   over it says what's loaded (`shields/lists.sys.mjs`): ours by
   `typeof import("...").Name`, Firefox's own as `*`.
3. Where a doc comment says only `{object}`, it says what's in it: a
   `@typedef`, if it's used more than once (`VaultFile`, in
   `Vault.sys.mjs`). `{*}` is for what really may be anything: nothing done
   with it is checked.
4. A parameter nothing says the type of gets a comment that does. What's
   Firefox's is by Firefox's name (`nsILoginInfo`,
   `CanonicalBrowsingContext`). What a module gives as its `instance` is
   `typeof import("./Notes.sys.mjs").Notes.instance`: `import(...).Notes`
   alone isn't a type, and is taken as `{*}` without a word.
5. A part of the window (`window/`) has `@satisfies {ThisType<MosaicShell>}`
   in its `part`'s doc comment: its `this` is the whole Shell. What it keeps
   there of its own (`this.noticeTimer`) is listed in `ShellFields`
   (`mosaic/types/window.d.ts`). A parameter whose default reads `this` has
   `// @ts-expect-error` over it, as in `shell/groups.mjs`.
6. A DOM class's `isInstance` is Firefox's alone: where it's used, the class
   is said to be Firefox's, `GeckoClass<typeof HTMLInputElement>`
   (`actors/MosaicPageChild.sys.mjs`), and what it's asked of is that class
   from there on.
7. A function of ours put in the place of one of Firefox's says what it's
   called on, `@this` in its doc comment (`Drm.sys.mjs`, `Import.sys.mjs`):
   without it, nothing it does with `this` is checked.
8. A cast is a comment before something in parentheses, and the parentheses
   stay in the code. So what's put together with a cast is the whole of an
   expression, never part of a `?.` chain (which would no longer stop
   where it did); and a function is typed by a comment over its `const`,
   not by a cast around it.
9. What's one thing or another (`{ id }`, or `{ error }`) is said as one
   object with each field optional (`Panels.save`, `Fetched` in
   `Icons.sys.mjs`): the checker doesn't tell two apart by
   `if (made.error)`, not being told what may be `null`.
10. What Firefox has no types for is anything, under a name that says what
    it is: `@typedef {*} WinApi` (js-ctypes, `Native.sys.mjs`),
    `FirefoxDownload` (`DownloadsList.sys.mjs`). And a name of ours isn't
    one a page has already (`MosaicMediaSession`, not `MediaSession`): the
    two would be taken as one.
11. What a module keeps on itself is among its fields from the start, as
    `null` if there's nothing yet (`Confine.changing`, `Sandboxes.saves`):
    one only added as it runs isn't there, to the checker.
12. What one of Firefox's hands a function of ours put in its place
    (`Extensions.sys.mjs`: guard) is anything, said at each parameter. And
    the formatter moves a cast that begins something in parentheses to the
    whole of it: where that changes what's cast, what's said is said another
    way (the parameter's type, or `firefox.d.ts`).

**The views, each by itself.** A view (`ui/`: a page of ours with the plain
scripts it loads) isn't a module: its scripts share their top-level names,
and two views may each have a `render` of their own. So after the modules,
`npm run types` checks each view as a project of its own, which it writes to
`artifacts/types/views/<view>/` as it runs: the scripts the view's HTML
loads, in order, the names its bridge gives it, and what each element its
HTML gives an id is. All 81 scripts of the 22 views have `// @ts-check`,
and a new one starts with it. What's different for a view's script:

- **Its bridge's names.** A bridge script keeps what it hands
  `exposeInMainWorld` under a name (`const shellApi = (() => { ... return
  contextBridge.exposeInMainWorld('shell', { ... }); })();`), and
  `scripts/types.js` says `shell` is that, for the views that load it: a
  method of the bridge misspelled in a view, or given the wrong thing, is
  noticed. A new bridge script is written the same way. A script that
  more than one view loads, and that's handed the bridge of whichever it's
  in (`ExtensionButtons.setup({ api: window.shell, ... })` in the window,
  `window.pane` in a pane's bar), says it's a `ViewBridge`: the view's own
  bridge, by a name every view has. What it uses of it has to be in both.
- **What it's sent is said once.** What the window sends a view has a name
  in `mosaic/types/window.d.ts` (`PreviewCard`, `Suggestion`, `PaletteItem`,
  `PromptModel`, `SnapChoice`, `ExtensionDetails`, `TorrentDetails`): the
  window's code or the module says it returns that, and the bridge that its
  callback is given it or its question answered with it. A field one side
  renames is noticed on the other. Everything the settings page shows is
  `SettingsState` (`mosaic/types/settings.d.ts`), by section: a setting
  added to `Settings.sys.mjs`'s `state` is added there, and only then can
  the page read it. The Passwords page's are in
  `mosaic/types/passwords.d.ts` (`VaultState`, `ListedLogin`,
  `ListedAutofill`), the new tab page's `HomePageData`. What a menu
  shows is `MenuModel` (`mosaic/types/menus.d.ts`): a tab's menu
  (`TabMenuModel`), a question (`DialogModel`), or a list of entries
  (`MenuEntry[]`: items, dividers, and the rows of a download, an
  extension, a profile or a tab with sound, told apart by their `kind`).
  `openMenu` takes only that, so a list of entries put together before
  it's sent says what it is (`/** @type {MenuEntry[]} */ const items =
  [...]`): with nothing said, the checker takes its `"-"` and its rows'
  `kind` for any text, and the list isn't one. Entries made one for each
  of something say so as well (`things.map(/** @returns {MenuEntry} */
  (thing) => ({ ... }))`), or a field misspelled in one isn't noticed. A
  download as it's listed, in the menu and on its page, is
  `ListedDownload`, field by field. The sidebar's are in
  `mosaic/types/sidebar.d.ts`: its state (`SidebarViewState`), and what
  its panels list (`ListedWindow` and its tabs, `ListedVisit`,
  `GamingPanel`). What an address bar shows for its tab is `NavState`
  (with the engine, `EngineInfo`, and where the screenshot button is, all
  it reads of its page's state: `AddressBarState`), and what's typed is
  completed with an `AddressCompletion`. A tab's drag is told to a row
  of tabs as the window keeps it: what's dragged (`DragPayload`), what
  kind of thing that is (`DragInfo`) and what its copy shows
  (`DrawnTab`); the row answers where it goes with a `DropAnswer`.
  Everything the window's own view shows is `WindowViewState`, and a
  pane's bar `PaneViewState` (`mosaic/types/shell-state.d.ts`): what
  `sendState` sends is checked against them where it's sent, so a field
  added to the state is added there, and only then can `shell.js` or
  `pane.js` read it. Their parts have names too: a tab as a row shows it
  (`ShownTab`), the strip's entry for a tab or a split (`StripEntry`), a
  tab group's label (`ShownTabGroup`), a split's panes and dividers as
  they're outlined (`FramedPane`, `ShownDivider`, `MovingPane`) and a
  step of the pages' slide (`SlideStep`). What a page keeps for itself as
  it's used (a draft being typed) is a `@typedef` in its own script.
- **An element looked up by its id is what the view's HTML says it is.**
  `scripts/types.js` reads each view's HTML, so
  `document.getElementById('text')` is a text field where the HTML has
  `<input id="text">`, and its `value` can be read with nothing more said.
  A view's own `$` says it's that in short (`@type {ElementById}`,
  `pages/elements.js`), and `element('button')` there makes a button. One
  found another way says what it is, where more is read of it than any
  element has: `/** @type {HTMLElement|null} */
  (list.querySelector('.row'))`, and so does what an event happened on
  (`/** @type {Element} */ (event.target)`). (Firefox's types give
  `closest` and `appendChild` back as any element and any node: what
  comes of them is said the same way.)
- **A name the browser's window has already isn't one of a view's own.** A
  view's top-level names are beside the window's (`scrollTo`, `status`,
  `name`...): the checker takes one spelt the same for the window's.
- **An editor doesn't know a view's project** (they're written as the
  checker runs), so it can't tell what a view's script has from its bridge
  or the scripts before it: go by `npm run types`.

| File | What it is |
|---|---|
| `tsconfig.json` | The checker's settings. As strict as Firefox is with its own code, and with `noImplicitAny`: without it, a misspelled method of one of our objects is let through. Whether something may be `null` isn't checked (`strictNullChecks`). |
| `mosaic/types/firefox.d.ts` | What Firefox's types leave out (`GeckoClass`: a DOM class with its `isInstance`; its modules and actors imported by name; the styles our code sets; a running extension on its policy; that `crypto.getRandomValues` gives back the view it's given), and what we add to its things (`window.pbShell`; a frame's actor of ours, asked for by its name). |
| `mosaic/types/menus.d.ts` | What the menus' view draws, as `openMenu` is given it (`MenuModel`): a tab's menu (`TabMenuModel`), and a list's entries (`MenuEntry`: an item, a divider, or the row of a download, an extension, a profile or a tab with sound); and a tab with sound as the media controls show it, in the menu and in the sidebar (`MediaRow`). |
| `mosaic/types/passwords.d.ts` | `MosaicPasswords`: Passwords' own methods and its parts', as they're put together when it's loaded; and what the Passwords page is sent: the vault's state and settings (`VaultState`), a sign-in as it's listed (`ListedLogin`: not its password), and the addresses and cards kept (`ListedAutofill`). |
| `mosaic/types/shell-state.d.ts` | What a window tells its own view and each pane's bar, everything they show: the window's state (`WindowViewState`: the strip's entries, `StripEntry`; its tab groups, `ShownTabGroup`; the split in front's panes and dividers; the toolbar's buttons) and a pane's (`PaneViewState`: its tabs, `ShownTab`); and a step of the pages' slide (`SlideStep`). |
| `mosaic/types/sidebar.d.ts` | What the sidebar's view is sent: its state (`SidebarViewState`: how it's set, its panels, each pinned site as its icon shows it, the site's page showing), and what its own panels list: every window's tabs (`ListedWindow`, `ListedEntry`, `ListedPane`, `ListedTab`), a page visited (`ListedVisit`) and what gaming mode's doing (`GamingPanel`). |
| `mosaic/types/shields.d.ts` | `MosaicShields`: the shields' own fields and methods (`ShieldsImpl`) and those in their parts (`modules/shields/`), added to their own as they're loaded; a list of the catalogue's and what's noted of one, a request as Firefox's webRequest tells of it, and Ghostery's engine (anything: it's vendored without types). |
| `mosaic/types/settings.d.ts` | `SettingsState`: everything the settings page shows, by section, as `Settings.sys.mjs` reads it and the page's scripts draw it; and its parts' shapes (the sidebar's settings, ad blocking's and tracking protection's state, a panel as it's listed, a release in the changelog). |
| `mosaic/types/window.d.ts` | What the window's code works with: a tab (`MosaicTab`), an entry of the strip (`MosaicGroup`), Firefox's tabs and window as far as our code goes into them; panes in motion; a drag, and where it can land; the sidebar, its sites, and bookmarks; suggestions, matches found and saved sessions; what a new tab page is sent (`HomePageData`) and how Tor's getting on; profiles, a page's dialogs and a link's peek; a site's question and the prompt that asks it; an extension, its button and its details; one of our dialogs as it's drawn, and the menus that keep a sign-in's question; what's kept of a window with its session; and what the Shell's parts keep on it. |
| `mosaic/types/views/views.d.ts` | What every view's scripts have: `t` and `tNodes` (`ui/l10n.js`), the bridge they're given (`window.__bridge`: `contextBridge`, `ipcRenderer`, `process`), what an element with an id is (`ElementById`, filled in for each view as it's checked), the code editor's library where a view loads it (`CodeMirror`: anything, as it's others' code), and the styles they set that the modules don't. Not read with the modules. |
| `artifacts/types/views/<view>/` | Written by `scripts/types.js` as it runs, for each view: `tsconfig.json` (the root's settings, with the view's scripts as its files), `bridge.d.ts` (the names its bridge gives it: `shell` as what `shellApi` is; and `ViewBridge`, that bridge by a name every view has) and `elements.d.ts` (each element its HTML gives an id, by its tag). |
| `artifacts/types/mosaic.d.ts` | Written by `scripts/types.js` as it runs: each of our modules by its address, and `MosaicShell`, a window's Shell (`window/shell.mjs`) with every part's methods, there for `shell.mjs` itself too. |

GitHub hasn't Firefox's source, so it fetches only the types, at the commit
`package.json` names (`checks.yml`).

## Unit tests

`npm run unit` runs what's in `scripts/unit/` with Node's own test runner:
the parts of our code that are rules alone, with no window, page or file in
them. They take less than a second and need no build, so they're for what
has many cases: what counts as an address, how splits share out a window,
what's taken out of a filter list.

| File | What it tests |
|---|---|
| `layout.test.js` | Splits (`core/layout.sys.mjs`): panes made, removed and sized, their least size, right to left; a few hundred layouts made at random, the same each run, none with a gap or two panes over one another. And the ready-made ones. |
| `credits.test.js` | What counts as crediting Claude in a commit or a pull request (`scripts/credits.js`), and what only speaks of it. |
| `address.test.js` | What's typed in the address bar, as an address or a search (`core/url.sys.mjs`); selected text that's an address; secure DNS addresses, and the providers offered. |
| `tracking-links.test.js` | Links through trackers sent straight on, and tracking parameters taken off (`shields/tracking-links.sys.mjs`). |
| `filter-lists.test.js` | Filter lists (`shields/list-text.sys.mjs`): what other people's may not do, `!#if`, pop-ups, what a list says of itself. And the lists offered. |
| `core.test.js` | The vault's ChaCha20, against its RFC's own example and OpenSSL's; keyboard shortcuts; when tabs rest; the easing. |

`support.js` loads our modules in Node as the browser does: `ours('modules/core/url.sys.mjs')`
gives what it exports, what it imports with it. Of Firefox it has only the
little these modules ask for, and a text of the interface is its message's
id. A module that asks for more fails, naming what isn't there.

**Which kind of test?** If what's being tested needs a window, a page, a
file or Firefox to mean anything, it's a check of the smoke test. If it's a
rule (this in, that out), it's a unit test; where a rule is in the middle of
something that isn't, it can be put in a module of its own (`core/`). A new
file named `<what>.test.js` is run by itself, with nothing to add it to.

Unit tests aren't in the coverage ([What the checks run of our
code](#what-the-checks-run-of-our-code)), which is the smoke test's alone.

## The smoke test

`npm test` (`scripts/test.js`) starts the build on a new `profile-smoke/`
(deleted and made again each run), drives it through Firefox's remote
control (Marionette, on port 2829, so a build being driven on 2828 can stay
open), runs each check in the browser window itself, and quits. Each check
prints `ok - <title>` or `not ok - <title>: <why>`; it ends with
`all <n> ok` or `<n> of <total> not ok`, and the exit code is how many
weren't ok.

If the browser goes during a check (a crash, mostly), the run carries on.
That check is `not ok` with the browser's exit code, and so is the rest of
its feature's, not run (a file's checks can go on from one another; files
don't). Then the build is started again on a new profile, a line starting
`#` says so, and the run goes on from the next feature. After the fourth
such exit in one run it isn't started again, and the checks left are
counted not ok, not run.

What the checks load is served by the test itself, on
http://127.0.0.1:2830 (sign-in, card, update, torrent and other pages:
`serveSignIn` in `scripts/tests/support/server.js`).

The internet's sites they use are stood in for too
(`scripts/tests/support/sites.js`): example.com and example.org, Firefox's
phishing test page, every filter list of the catalogue, and Mozilla's list
of dictionaries. A check says whether the browser works, not whether a site
does today: a slow list server used to fail checks with nothing wrong. The
browser still goes to `https://example.com/`, over https: requests for those
names are sent to the test (127.0.0.1:2832), which answers with a certificate
made for the run, trusted in the test's profile alone. One file is still
fetched, on a computer's first run: the scriptlets, pinned by their hash and
kept in `artifacts/smoke-cache/`.

That a real list still reads as it did, or a real site still answers, it
can't say. For that, now and then (`shields` above all), the real ones:

```bash
MOZ_HEADLESS=1 npm test -- --real-sites --feature shields
```

Its profile has had its welcome (one
check shows it), and imports only from Firefox's testing importer: the
other browsers on the computer, and what's in them, are left alone.
Downloads go into the profile, not your Downloads folder.

### Running it

**Always headless.** Without `MOZ_HEADLESS=1` its windows open on your
screen, take the focus while you work, and the display's scaling makes
checks that measure pixels fail.

Git Bash:

```bash
MOZ_HEADLESS=1 npm test
```

PowerShell (the variable stays set for the rest of that window):

```powershell
$env:MOZ_HEADLESS = 1
npm.cmd test
```

A full run goes through every check, and takes a while. To keep what it
printed, save it under `artifacts/` (not committed):

```bash
MOZ_HEADLESS=1 npm test 2>&1 | tee artifacts/test-full.log
```

```powershell
npm.cmd test | Tee-Object artifacts\test-full.log
```

(Windows PowerShell 5.1 writes that file as UTF-16.)

One feature's checks, by its file's name in `scripts/tests/` (without
`.js`), or several separated by `|`. The first check (the window coming
up) always runs too:

```bash
MOZ_HEADLESS=1 npm test -- --feature media
MOZ_HEADLESS=1 npm test -- --feature "passwords|sandboxes"
```

Only some checks, those whose titles contain a text (case matters), or any
of several separated by `|` (with `--feature`, of those features' checks):

```bash
MOZ_HEADLESS=1 npm test -- --only "passwords|cards"
```

```powershell
node scripts/test.js --only "passwords|cards"
```

In PowerShell call `node` directly for `--feature` or `--only` with a `|` in it: `npm.cmd`
is a batch file, and cmd.exe takes the `|` as a pipe even inside quotes
(`'b' is not recognized as an internal or external command`).

Other ways to run it:

```bash
MOZ_HEADLESS=1 npm test -- --exe src/obj-dev/dist/bin/mosaic.exe   # the dev build
MOZ_HEADLESS=1 npm test -- --keep                  # leave the browser running after, to look at
MOZ_HEADLESS=1 npm test -- --exe <folder>/mosaic/mosaic.exe   # an unpacked package's program
```

(Left by `--keep`, it no longer has the sites the test stood in for:
example.com and the rest don't load in it. With `--real-sites` they do.)

A build left by `--keep` is driven on port 2829: `MARIONETTE_PORT=2829 node
scripts/drive.js ...` (PowerShell: `$env:MARIONETTE_PORT = 2829` first).

**A check that fails only in the full run** is usually timing: something an
earlier check left still settling, or the computer busy. Run it alone with
`--only` (with the checks it builds on, below), or with its feature's file
(`--feature`); if it passes there and again in a second full run, it was
timing. If it fails alone too, it's real.

What it goes through (an outline; the checks themselves, several hundred
now, are in `scripts/tests/`, a file for each feature):

- the window has our interface
- a new tab opens our new tab page, with the address bar ready (and is never
  shown loading)
- a page loads, and its address and lock show
- the page's own parts are there (volume, freezing, shields)
- a split: two panes, both pages shown side by side
- a narrow pane's bar: its address bar keeps room, the buttons around it
  gone in order to the top of its menu, which does what each did; typed in,
  it opens across the whole bar; a wide pane's keeps them all; a divider
  stops where a pane is 280px wide; in a narrow window, a split with no room
  is refused (and said), and its menu stays inside it
- a pane is focused by a press on its page (ours too), and by the pointer
  resting on it
- the wheel over a tab's sound icon turns its volume (and over a pane's
  scrolling tabs, with the key held)
- holding Ctrl over a pane's bar leaves it out; a key on the page puts it
  away
- moving between panes, then closing one, unsplits
- closing the tab in front shows the next one in the strip
- a closed tab comes back
- the command palette opens, finds history, and closes
- zoom goes in Chrome's steps, and back
- find in page finds
- find in all open tabs: every match in every tab's page listed under its
  tab (a frame's too; not what's hidden, nor a password), one gone to and
  selected in its page, F4 and Shift+F4 through them from tab to tab, "This
  tab" and the find bar's list button, a tab asleep said not to be searched
- peek: Shift+click on a link opens it in a card over its page, put away by
  Esc or Close tab, made a pane or a tab from its bar
- saved sandboxes: a sandbox kept under a name stays signed in with its last
  tab closed and through what wipes sandboxes left from before; its site
  still opens in a normal tab; "Sandbox this tab" on a tab of its site lists
  it and opens the page again in it, as "Open sandboxed copy beside it" does
  a copy beside the tab; not on another site's tab; renamed;
  deleted with its sign-ins; saved from its tab, for its page's site
- a background tab hibernates, sleeps and wakes
- a site's question comes up in our prompt, and is answered
- a site known for phishing is stopped, with the warning page
- Google Safe Browsing: its lists only through our proxy; a page
  Firefox's Safe Browsing stops (its own test page) gets our warning
  page, Google credited only for Google's lists, its words hedged, its
  advisory opened; going on passes the site for the session alone (never
  written to the profile); turned off, nothing checked or fetched
- menus: a tab menu opens and closes
- menus: right-clicking the strip's empty space and the address bar
- sandboxes: a copy beside a tab, and a tab in its place, each with sign-ins
  of its own, out of history, wiped as it closes
- sandboxes: a site that first asked for https only in one (HSTS, kept by
  Firefox under the site it was visited under) is forgotten as it ends;
  one from before isn't
- zoom: a sandbox's tab zooms on its own: not kept for the site, not
  carried to a normal tab of it, and a normal tab's not taken there
- settings for Firefox, ours and not Firefox's own: downloads out of
  Windows' recent files, PDFs' scripts off, extensions only from the
  profile, no background plain http, safe TLS renegotiation, origin-only
  referrers, no form history, weather, region look-up, system add-on
  updates, push or AI link previews, and DRM and its downloads off
- protected content (DRM): a page asking for it asks in our prompt; "Not
  now" leaves it off (asked again as the page loads again); allowed, it's
  on and the page loads again; Settings turns it off
- tools: Ctrl+1 to 8 go to the strip's tabs, Ctrl+9 the last; a screenshot
  starts over the page, the whole page and the visible part offered;
  reader view for an article, its button in the address bar, in and out;
  view source and the task manager in tabs; bookmarks exported to an HTML
  file and imported from it
- shields: EasyList's Cookie List and uBlock Origin's Cookie Notices among
  the lists, and a site's cookie notice given a style hiding it
- fingerprinting: at Standard and Strict a page can't tell our audio
  variation is there (Firefox's lengths, nothing of ours in an error's
  stack); canvas and WebGL pixels as read, a picture saved, audio and an
  AudioWorklet's sound the same again on a site and not on another; audio
  varied anew as the site's variation's cleared; Strict keeps WebGL's
  limits and WebCodecs; Off varies nothing, Firefox's baseline and private
  windows' included
- ad blocking: a filter list added by its address (fetched, named as it
  names itself; not a web page, nor one twice) blocks what it says, is
  checked for new versions with the rest (taken only once its filters
  change), turned off and removed; the user's own filters block and hide,
  their exception wins over a list, and `$removeparam` and `$document` work
  (a page not to open: the warning page, and on from it); updating on its
  own turned off, and on
- procedural filters: what they pick out is hidden (by its text,
  `:has-text()`; from it, its ancestor, `:upward()`), and kept to as the
  page changes (one added hidden, one whose text no longer matches shown
  again); the lists' own ones and their pop-up filters built into the
  engines
- pop-ups: one a filter names (`$popup`) is stopped and closed (a tab, and
  a window), counted on the page that opened it; another opens; the same
  page opened by the user isn't stopped
- block element: the picker over a page, from the site menu (a click on
  the page choosing what to hide, which the page doesn't hear of; Enter
  blocking it), hides it at once and from then on (a filter of the user's,
  a notice saying so); from a page's right-click menu, what was
  right-clicked; Esc leaves all as it was
- sites: a site's cookies listed (not a sandbox's), one deleted, then all;
  its data cleared; cookies blocked or kept till the browser closes;
  forgotten once its tabs close, not before; the site menu offers it all
- sites: one always opened in a sandbox: a new tab going there replaced by
  the sandboxed one; a tab with a page keeps it, the sandboxed one beside
  it; a private tab's rule, a private tab
- the history page (Ctrl+H): pages visited, by day, searched, and taken out
  of history
- recently closed: a closed tab listed (not a sandbox's), found by the
  palette, opened again from the history page; a window with a split
  closed, and back as it was from Ctrl+Shift+T
- saved sessions: a window saved (named in our dialog), opened in a new
  window as it was, only its front entry's pages loading; listed on the
  history page, renamed and deleted
- workspaces: a second made (named in our dialog), in front with a new tab
  page, its switcher in the strip; the strip only its own, Ctrl+Tab and
  Ctrl+1 within it; back to the first from the switcher's menu; an entry
  moved from its menu; a workspace's last tab closed leaves a new tab page;
  renamed; a saved session opens in a new window with both, and that window
  closed and opened again keeps them; deleted, asked first, its tabs closed
- profiles (a stand-in for Firefox's profile service): the round button
  just before minimize, its menu under it; a new profile named and
  coloured, made and opened (this one made one of Firefox's, its startup
  chooser off); another opened from the menu; this one renamed,
  recoloured and given a picture, each avatar drawn as a 128px PNG and
  listed with its folders beside the group's database; deleting it asked
  first
- tab groups: one made from a tab's menu, named and coloured in our
  dialog under its new label; another tab added from its menu's list, a
  link opened from a grouped tab joining it; its label folding the tabs
  away (the one in front moving out of it) and back (unfolded for one
  brought to the front); dragged over the strip, the space opened among
  its tabs (or just after its last) in it, after it or before its label
  not; let go among them joining, after them leaving; the whole group
  moved by its label; kept in the session; ungrouped from its label's menu
- what's new (Settings > About): the releases looked up from the test
  server once the card's in sight, GitHub not answering said so and Try
  again looking again; newest first, no drafts or pre-releases, this
  copy's and newer open and marked; notes with HTML, a `javascript:` link
  and a page elsewhere drawn as text, only https links, the repeated
  sections left out; a link opened in a tab beside it
- profiles' taskbar buttons (a stand-in for Windows' taskbar and shell
  service, too): with two, the second's windows on a button of its own and
  its Start menu shortcut (that button's id, named for it, opening it),
  made again as it's renamed; one deleted elsewhere gone from the menu as
  it opens, and the second, the first now, back on the install's button,
  its shortcut gone; deleted, with its shortcut
- a link from another app (`-osint -url`, as Windows hands one over),
  with another profile open (a stand-in, again): asked in the middle of
  the window which profile opens it, only those open listed; another's
  gets it, this one opens it in a tab, Esc drops it; with none other open,
  or a link a profile sent, it opens as ever
- spell check: Settings > Languages lists the dictionaries (the browser's
  own; a test one added, removable), one turned on and off, spell check off
  and on; Mozilla's list offered, a language once; a text box's menu has
  Spell check, its languages ticked, one chosen, spelling off and on there;
  not a sandbox's tab's languages; the test one removed
- two-factor codes: a sign-in given a setup key (an otpauth:// link; a
  counter-based one and a wrong key refused), sealed in its record; its
  code an authenticator's, on the Passwords page with how long it's good
  for, never its key; copied; a code field clicked into offers it under
  the field and fills it, not offering it again once filled; the
  right-click menu fills one too; not in a
  private tab; kept through a new primary password and a backup restored;
  removed, asked first
- private and sandbox windows: new tabs in one shared private sandbox, or
  each in its own; tabs moved between windows keep theirs
- bookmarks: Ctrl+D bookmarks the page and the star fills; the sidebar lists
  it, the address bar suggests it; removed, the star empties
- the sidebar: its icons beside the page; a click on one brings its panel
  out over the page (which keeps its size), another, or the pointer leaving,
  puts it away; pinned, the page makes room (kept); a pinned site keeps its
  page, out of the strip and the session, with sign-ins of its own if it's set
  to
- pin to sidebar: from a page's menu and a link's; a tab moved there leaves the
  strip with its page as it was; unpinned while it shows, its panel closes
- splits: in the sidebar's Tabs panel with their layout, panes and stacked
  tabs; a saved split's name on the strip; private tabs red, sandbox tabs
  yellow
- the sidebar in a split: its icons the panes' gap from them, its button atop
  them; put away, the panes grow into its room, then the pane at the split's
  top corner on its side (page, bar and outline) bends round its button
  there; a click on either shows it or puts it away; set not to have that
  button, the corner stays square; set to come out at the window's edge only
  in splits, it does; a hint over its button goes with it, and none comes for
  a button that comes under the pointer at rest
- Tor: the + button's menu, the strip's and a link's offer private tabs with
  Tor; one is a private sandbox of its own whose every request goes to Tor
  (its SOCKS port here, names looked up by Tor), no other tab's; a page asked
  for waits for Tor; a saved split keeps it a Tor tab; Tor stops with the
  last of them (Tor isn't asked to connect: the check needs no network)
- private tabs keep nothing typed in them: a sign-in submitted there, and
  a card paid with, aren't offered for saving
- private tabs fill nothing in: a sign-in page there gets no saved
  sign-in (a normal tab's is filled), the list under a field finds nothing,
  addresses and cards aren't handed to it, its sign-in fields don't ask to
  unlock the vault; a private tab with Tor is private too, a plain sandbox
  isn't
- private tabs: a page of their own, not the new tab page's clock, shortcuts
  and splits; a plain one's offers Tor in it, which takes its place as a
  private tab with Tor, whose page says how Tor's getting on
- onion sites: typed bare, over http, and shown as onion sites; from a tab
  without Tor, in a new private tab with Tor (typed, or from the error page a
  link to one leads to, the tab going back); a new Tor circuit asks Tor by
  another name
- Back from the error page (a site that isn't there): the page before, as it
  was
- the accent colour: chosen in settings (ours, Windows' own, or one picked),
  it's every page of ours' at once, the window's and the sidebar's too; blue,
  as it was
- custom panels: one made in Settings (its HTML with a script in it, CSS
  and JavaScript) is an icon in the sidebar, not running till it's opened;
  opened, its page runs as an extension's, of its own origin (a page that
  isn't it can't load its files; another panel can't read its storage),
  its title's number on its icon; saved, it loads again; set to keep
  running, another runs unopened; taken out of the sidebar, it stays in
  Settings; its editor shows its code; deleted, it's gone, files and all
- custom panels kept running: one page for every window, moved to the
  window it's opened in, running still; the window it left says so, and
  its button brings it back; a window closing hands it on, still running
- custom panels: one asked for while it's stopping (saved, the sidebar
  showing it) starts once it has, its extension in place
- custom panels' API: `mosaic.openTab` opens a tab; `mosaic.currentPage`
  is refused until it may read the page you're on, then has its address,
  title and text; not a private tab's
- custom panels as files: exported (its code, how it runs, that it reads
  pages), imported as a new panel that may not read pages till let; not a
  panel's file, refused
- custom panels' code editor: each kind of its code in CodeMirror, one at
  a time, highlighted; what's changed in it is what's saved
- the sidebar's panel over a split: the panes' outlines cut where their pages
  are, on either side; one all under it, none
- a pinned tab in a sandbox (private, with Tor) is as wide as its icon and its
  mark; a plain one, as it was
- extensions: listed under their button beside the address bar, with Manage
  extensions last; pinned to the toolbar and inside the address bar, with
  their badges; the extensions page, in place of Firefox's add-ons manager;
  kept out of a sandbox they aren't allowed in, and asked as they're added;
  their items at the bottom of a page's menu; a button's popup under it
- passwords: a sign-in submitted is offered for saving (our question, not
  Firefox's), and kept in our vault once a primary password's made; the
  vault's file says nothing readable, Firefox's store has nothing, and
  locked, Firefox finds nothing
- passwords: not filled in on their own (as it starts): a sign-in field
  clicked while the vault's locked gets its own menu under it (Show
  sign-ins, Manage passwords); Show sign-ins unlocks the vault in the menu
  and lists the site's, the one picked filled; with "always ask" it locks
  again at once; with filling on their own turned on, the page is filled
  as it loads
- passwords: nothing of the saved passwords is kept beside the vault, only
  which sites have sign-ins (fingerprints under a key Windows seals); the
  file is read again as the browser starts, and one of another version is
  left unread
- passwords: locked, a site with no sign-in kept (localhost) offers no
  menu under its sign-in field; a search for a page's form finds nothing
  and asks nothing, even on a site with sign-ins (127.0.0.1), though a
  site's HTTP sign-in asks; with no fingerprints of every site yet (a
  profile from before), a site with none offers its menu too; the accounts
  kept known by their usernames, as fingerprints
- downloads: nothing about one is sent to Google to ask about it
- downloads: a private tab's are its own: its downloads button and the
  downloads page opened from it (in a tab of its sandbox, saying so) list
  only them; everyone else's lists don't have them, nor its theirs
- pages: one hidden mid-switch is turned off through Firefox's tab
  switcher (which asks it to draw again once it's back), and the selected
  page, found not drawing, draws again (else left blank)
- picture-in-picture: a video's right-click menu offers it, and it opens
  in a window of its own; its tab's menu offers to take it out of it, and
  to put it back in
- video sandboxing: turned on from a tab's menu (ticked there; not in its
  split's), its page going full screen in a split fills only its pane (the
  page's size the pane's), the window, the strip and the other pane left as
  they are; out again, by the page and by Esc; turned off
- video sandboxing by default in splits: set in Settings, a split's tab
  has it (ticked in its menu) and its page's full screen fills only its
  pane, where a tab out of a split doesn't; unticked for one tab, that one
  doesn't, and ticked again it goes with the default; set off, none does
- windows: a new tab opened the moment a new window shows keeps its own
  page; the window's first page loads in its first tab
- windows: a page's pop-up is one of ours (our title bar, its tab, its
  page's address not to be typed in; no new tab, sidebar or other
  buttons), its page the size it asked for and able to tell its opener; a
  new tab or a link from it opens in the window behind
- sites: a frame like Google's sign-in prompt (from another site,
  see-through around a rounded card) on a page that says it's dark isn't
  white around its card (Firefox's backdrop for a light frame on a dark
  page, without our stylesheet; with it, see-through), its card as dark as
  it was; on a light page that says nothing, as it was
- torrents: a `.torrent` file downloaded asks first, even with one file,
  nothing of it downloaded meanwhile; then it's downloaded as a torrent, among
  the downloads (its own row gone), from its web seed (the test's server:
  nothing goes to the BitTorrent network), its file marked as from the
  internet, then seeding; seeding stopped from its row, the service lets
  it go and closes, and it's listed as done; removed, its file is kept; a
  magnet link clicked asks first (nothing added or contacted until then),
  then is added (finding peers) and the page stays, quitting
  meanwhile asks first ("Keep downloading" keeps it), and cancelled it's
  gone; in a private tab it isn't added, and the page says why; a
  `.torrent` file with several files asks which to download (their sizes,
  the total ticked, where it goes) and only those ticked come; with
  "Download only" on, the service is told to upload nothing and seed
  nothing (in its settings file before it starts, and as the setting
  changes), a torrent is done as soon as it's all there, never seeding,
  nothing of it uploaded, and the settings it overrides leave the page; a
  torrent's details (its pieces, files, speeds) on the downloads page; one done with,
  deleted, takes only its own files, not the rest of a folder of the
  user's it went into, and one named to lead elsewhere deletes nothing
- the Passwords page: locked, nothing of them in it, and unlocking asks in
  the window (a wrong password told so; a site asking, the question names
  it); unlocked, each sign-in, its password there once opened; deleting one
  asks first
- the welcome: its seventeen steps, each with its picture and its words,
  its controls always in sight; a
  new profile's first window has it, till it's finished, the
  window's controls put away and every shortcut off meanwhile; Next, Back
  and the dots go through its steps; its import step finds the browsers on
  this computer and imports from one; finished, the controls and shortcuts
  back, and never again; "Import from another browser" is that step alone,
  its tab closed once done
- passwords: exporting to a CSV file asks for the primary password even
  unlocked (a wrong one told so); clearing deletes the vault, and the sites never to save for, once given the
  primary password and CLEAR
- cards: one paid with is offered for saving (our question), kept in the
  vault (its number sealed again, nothing readable in the file); filling it
  asks for the primary password again (a wrong one told so); a backup
  brings it back, number and all; locked, Firefox has none, but knows there
  are some
- the vault, hardened: a new primary password must be strong (a weak one
  refused, with why), and brings a new key (an old copy of the file with the
  old password opens none of the records now); its file names no record;
  unlocked, a password is kept encrypted in memory, and a wrong password is
  refused even then; set to always ask, it unlocks for one use and locks
  again at once; the storage check finds nothing wrong
- the recovery key: made on the Passwords page given the primary password,
  shown once and not in the vault's file; locked, it unlocks the vault
  however it's typed (a wrong one told so), and can set a new primary
  password, after which the old one doesn't; replaced, removed, or dropped
  by a new primary password, it unlocks nothing kept since, and the page
  says so
- the vault locking by itself: 5 minutes of the computer idle and 15 of the
  browser unused unless set otherwise; a time chosen on the page taken up at
  once, "never" never, one that makes no sense none

### On GitHub

`.github/workflows/smoke-test.yml` runs the whole test on one of GitHub's
Windows computers: for a pull request that changes `mosaic/`, `scripts/`,
`package.json` or `package-lock.json`, for such a change again once it's on
`master`, and whenever it's started by hand
(Actions > Smoke test > Run workflow, or `gh workflow run smoke-test.yml`;
`-f feature=media` for some features only). The computer starts with
nothing, so the run installs MozillaBuild, fetches Firefox's source, makes
the artifact build and then tests it: about a quarter of an hour, half of
it the test.

It shows on the pull request as `smoke-test`, beside `checks`. **No merge
waits for it**: it's there to be looked at. The run's page (the check's
Details) has a summary, the count and each check that wasn't ok with why,
and under Artifacts `smoke-test-log`: every check's line
(`smoke-test.log`) and the browser's own output with Marionette's account
of each command (`browser.log`), and what never ran (`never-ran.txt`,
`lcov.info`), kept two weeks. A pull request from
someone who isn't a member of the organization runs nothing on GitHub until
the maintainer approves the run (Settings > Actions > General, "Require
approval for all external contributors"); read what it changes in
`scripts/` and `.github/` first, since that's what the run runs.

GitHub's computer is a server, and three things about it are made a
desktop's for the run, in the workflow. None changes a check:

- **Windows' animations are turned on.** Off, as a server has them, pages
  are told the user wants less motion, and the new tab page's animation
  isn't there to check.
- **A stand-in for the sound device** it doesn't have: `--stand-in-sound`
  (Firefox's own tests' device, which plays to nowhere), without which
  nothing is ever heard playing.
- **Its fonts are read once before the test.** The computer is new each
  run, and what its disk reads for the first time comes slowly: seconds
  for one file. A minute after it starts, Firefox on Windows reads the
  names out of every font there is, on the window's own thread, a little
  at a time when there's nothing else to do (`gfx.font_loader.delay`,
  `gfxPlatformFontList::LoadFontInfo`); there, one read took up to 12.9 s,
  and the window stood still that long in whichever check was running a
  minute in (the bookmarks bar's, mostly). Your computer has read its
  fonts many times. The library of Windows' own media controls, which a
  tab's first sound loads, is read with them (7.6 s there, once).

One thing is left as it is, and is worth having. GitHub keeps the folder,
and so the test's profile, where every program of the computer may read it
(Users are granted it), which your own folder isn't. The browser keeps the
programs it confines out of such a profile itself (`keepOut` in
`modules/Confine.sys.mjs`), so the checks that Tor and the torrents'
service can't read the profile are run there on a profile that needed it,
and here on one that didn't.

A check that's not ok there and ok here: download `smoke-test-log` and look
in `browser.log` near the check for an error of the browser's (`JavaScript
error:`, `Failed to load`). The same file from a run here:

```bash
MOZ_HEADLESS=1 npm test -- --feature media --browser-log artifacts/browser.log
```

### Writing a check

The checks are in `scripts/tests/`, a file for each feature (`media.js`,
`passwords.js`, `splits.js`...), each a list of checks. `scripts/test.js`
runs them, all in one browser and one profile: the files in the order
`scripts/tests/index.js` lists them, and each file's checks in order.
What they share is in `scripts/tests/support/`: `common.js` (the test
server's address, `SIGN_IN`, and the update check's keys), `server.js` (the
test's web server), `extensions.js` (the extensions written into the
profile), `names.js` (long and short names, written each way, and whether a
place shows them right with the interface run each way) and `coverage.js`
(what `npm run coverage` has recorded in the browser). A check for a new
feature goes in that feature's file; a new feature gets a file of its own,
added to `index.js`.

Each check is an entry in its file's list:

```js
  [
    'my feature: what it does, as a sentence',
    `s.navigate('` + SIGN_IN + `/article');
     await until(() => s.urlOf(s.focusedTab())?.startsWith('` + SIGN_IN + `/article') && !s.focusedTab().gtab.hasAttribute('busy'), 20000);
     expect(s.navState(s.focusedTab()).url.includes('/article'), 'address bar: ' + s.navState(s.focusedTab()).url);`,
  ],
```

- The **title** is what's printed, and what `--only` matches.
- The **body** is the body of an async function, run in the window's chrome
  (where our Shell is), with these in scope (`PRELUDE`):
  - `s`: the window's Shell (`window.pbShell`);
  - `wait(ms)`: a pause (not for an animation: a slow machine may draw
    nothing for longer than it lasts. Wait till
    `!el.getAnimations().length`);
  - `until(test, ms = 10000)`: calls `test` (it may be async) every 100 ms
    until it returns something truthy, and returns that; throws "timed out
    waiting" after `ms`. Its `ms` are counted in the time the window was
    running: a look and the wait after it count for 200 ms at most, however
    long they took, so a window that stood still a while (a busy computer)
    isn't said to be late. Wait for what you need with it, not with `wait`,
    whose pause is the clock's;
  - `expect(ok, what)`: throws `what` unless `ok`;
  - `shown(tab)`: whether a tab's page is on screen.

  It can import our modules (`ChromeUtils.importESModule('chrome://mosaic/content/modules/...')`)
  and use anything Firefox's chrome can. Import a module by the address the
  browser's own code imports it by: all but `Shields.sys.mjs` and
  `ExtensionsContent.sys.mjs`, which are at `resource://mosaic/modules/...`.
  By the other address it's a second module, with a state of its own, and
  the check tests that one (`npm run coverage` says when one's loaded twice).
- A check **fails** by throwing, or by returning a string (the reason it
  prints). It passes by returning nothing.
- An optional third part, `{ content: '<script>' }`, is run first in the
  page of the tab in front; its failing counts against the check.
- `SIGN_IN` is `http://127.0.0.1:2830`, the test's own server (a file
  using it has `const { SIGN_IN } = require('./support/common');` at its
  top). The body is a string, so it's put in by closing the template and
  adding it (`'` + SIGN_IN + `/otp'`), as above. A check that needs a page
  of its own adds a route to `serveSignIn` in `support/server.js` (`if
  (request.url.startsWith('/mine')) return response.end(page('<p>...</p>'));`).
  One that needs a site of the internet uses `https://example.com/` or
  `https://example.org/`, which the test stands in for; another name goes
  into `support/sites.js` first, never to the real site.
- A check goes by what happens, not by how long it takes: `until` it has,
  not `wait` and then look. What's moving is measured once it's still
  (`!element.getAnimations().length`): an animation goes on only as frames
  are drawn, and a busy computer draws few. To see how one does there, run
  it with few: `['layout.frame_rate', 4],` in `USER_PREFS` (`scripts/test.js`)
  for the run.
- A check may run 5 minutes at most (`CHECK_TIMEOUT`); one cut off is waited
  for, up to 2 more, before the next starts.
- Where the window's own thread did nothing for 3 seconds or more at a
  stretch during a check (`STOOD_STILL`), the run says so, a line of its own
  before the check's: `# the window stood still for 6.1 s during: ...`. A
  check that's not ok beside such a line was most likely late, not wrong.
  With `--freezes` the run also says what the window was doing then, a few
  lines under that one, and says so from 1 second (`STOOD_STILL_TOLD`): Firefox's profiler runs throughout, and what it
  noted of that stretch is read back (`scripts/tests/support/freezes.js`):
  how long the window's thread ran for (little: it was waiting, or the
  whole computer stood still), where it was (the function it was in first,
  then what called it), and anything it did that took 300 ms or more.
  Under each of those, the same as it was found most often with the places
  in the program's own code, each a file of the program and how far into
  it (`xul.dll+0x1a2b3c`), and the ids those files' symbols
  are kept under: Mozilla's symbol server gives the names
  (`symbolication.services.mozilla.com`). The profiler changes how fast
  things happen, and a check or two may not pass with it that pass without,
  so GitHub's run has it only when started by hand with "freezes" ticked
  (Actions, Smoke test, Run workflow); such a run also keeps what the
  computer itself was doing each second (its processor, memory and disk:
  `system.csv` in `smoke-test-log`).
- Clean up what a check makes (tabs, windows, settings) unless the checks
  after it need it.

**Checks within a file can build on each other**, and say so when what
they need is missing ("no vault (the checks before)", "nothing pinned (the
check before)"); files don't build on one another. These are chains:

- `first-steps.js`: the run's opening, each step going on from the last (a
  page loaded, a split made and closed, a tab closed and reopened, then the
  palette, zoom and find on it). It stays first, together and in order.
- `passwords.js`: "passwords: a sign-in page loaded, saving on" opens the
  page, "passwords: a sign-in submitted is offered for saving" makes the
  vault, and the later passwords, two-factor, cards and vault checks unlock
  and use it.
- `extensions.js`: the first installs and pins the test extensions the rest
  use. `torrents.js`: the first's seeding torrent and web seed setting are
  used after it.
- `site-questions.js`: its first check opens a web page in front, which the
  questions after it are asked from.

Run a chain with its file (`--feature passwords`); `--only` keeps the
order too, so a chain still runs in order with a text its checks share.

### What the checks run of our code

`npm run coverage` (`scripts/coverage.js`) runs the smoke test with
Firefox's JavaScript engine counting every function and line it runs, then
says how much of our code the checks ran: the scripts and modules under
`mosaic/browser/content` (not `vendor/`). It takes `npm test`'s
options and is run as it is, headless:

```bash
MOZ_HEADLESS=1 npm run coverage                      # every check
MOZ_HEADLESS=1 npm run coverage -- --feature media   # what one feature's checks run
npm run coverage -- --report                         # the report again, of the last run
```

After the test's own output comes the report: the functions and the lines
that ran, in all and by folder; the files the run never loaded; the files
with the most functions that never ran; and any file one process loaded
twice. (A module imported both as `chrome://mosaic/content/...` and as
`resource://mosaic/...` is two modules, each with its own state: a check
that imports one by the address the browser doesn't use makes a second
one and tests that. Import each by one address.) Three files are written to
`artifacts/coverage/` (not committed; what was recorded is in `raw/` there,
emptied by the next run):

- `never-ran.txt`: every function that never ran, by file and line. Where
  a check is missing, or code nothing uses any more.
- `lcov.info`: each line's count, in LCOV's format, for an editor to show
  beside the code (VS Code's Coverage Gutters, for one).
- `summary.json`: the totals, for `npm run coverage:pr`.

The exit code is the test's. A run with coverage takes about as long as
the test alone (the counting costs less than one run differs from the
next); the report itself, seconds.

**What the numbers are.** A function ran if the engine went into it once;
a line, if anything on it ran. That says what no check touches. It doesn't
say that what a check touches is checked: a function can run in passing
with nothing looking at what it did. And only a full run's numbers are the
suite's: one feature's are that feature's.

**How it's recorded.** The engine counts in any build once
`JS_CODE_COVERAGE_OUTPUT_DIR` is set, but writes the counts of a window, a
page or a worker only as that ends, and never those of what's still alive
when the browser exits. So `scripts/test.js`, started with that variable
(which is all `npm run coverage` adds), asks the engine for the rest
before it quits the browser (`scripts/tests/support/coverage.js`): the
browser's own process, and each process with pages, which also hands its
counts over as it's told to shut down. The report reads our code itself
for its functions (with the parser `npm run check` uses), so a file the
run never loaded counts in full, as never run.

**What it can't see:**

- code of ours put into a page as text (what `MosaicPageChild` gives a
  page for fingerprinting, Tor and the tab's volume): not counted at all,
  run or not;
- a process with pages that crashed or was killed, and what a page's own
  world ran of ours once the page was gone;
- a worker still running as the browser exits, if the exit doesn't get as
  far as ending it;
- which of several functions with one name ran, where they're each one
  line long and not all ran (how many of them ran is exact; `never-ran.txt`
  may name the wrong one of them).

#### Coverage on a pull request

GitHub's smoke test is run with coverage, and says on the pull request, in
one comment each run writes over (and on the run's page):

- **This change**: how many of the lines it adds or alters ran, of those
  with code on them, and which never did. A file the run never loaded
  counts as never run.
- **All our code**: the lines and functions that ran, beside `master`'s. Those
  are of the smoke test's last run on `master` that passed, named by its
  commit; with none kept yet (GitHub drops what hasn't been read for a
  week), there's no comparison.

It's there to be read: no percentage is asked for, and no merge waits for
it. A line that never ran is one no check would notice breaking; whether
that matters is for whoever reads it. The totals can move a little from
run to run with nothing changed, as timing decides what runs.

The same here, after `npm run coverage` (`scripts/coverage-pr.js`):

```bash
npm run coverage:pr
```

The comment is put up by a job of its own, the only one that may write to a
pull request, and it runs none of the pull request's code. A pull request
from a fork gets no comment: GitHub doesn't let its run write one, and the
run's page has it.

## Driving a running build

Start a build that can be driven:

```
npm run run -- artifact --profile test --marionette
```

(With `MOZ_HEADLESS=1` set, without a window on the screen; everything below
works the same. `node .claude/skills/try-change/start.js` starts it so, on a
profile of its own past the welcome page, and waits until it can be driven.)

Then, from another terminal:

```
node scripts/drive.js --eval "return window.pbShell.groups.length"
node scripts/drive.js --file some-script.js
node scripts/drive.js --content --eval "return document.title"
node scripts/drive.js --screenshot window.png
node scripts/keys.js Control+t
node scripts/keys.js --type "example.com" Enter
node scripts/keys.js --wait 1000 Escape
```

- A script is the body of a function, run in the window in front (its
  chrome, where our Shell is), or with `--content` in the page of its
  selected tab; it can be async, and what it returns is printed.
- `--screenshot` saves a picture of the window.
- `keys.js` presses keys through Firefox's own input handling, as the user
  would: shortcuts (`Control+Shift+t`), text (`--type`), and pauses
  (`--wait <ms>`).
- `--quit` quits the driven browser.
- `MARIONETTE_PORT` gives `drive.js` another port (2829 reaches a
  `npm test -- --keep` build); `keys.js` always uses 2828.
- Each command is a session of its own, and starting one takes the keyboard
  out of a question or a menu that's open.
  `node .claude/skills/try-change/steps.js` does a row of steps in one, with
  the mouse too: `--right "Example Domain" --click "Add to new group" --type
  "Research" --click Done` (the file's header has them all).

## Test pages

For what the smoke test can't do, as it needs a person: `npm run pages`
serves `pages/` on http://127.0.0.1:2831/ (secure to a page, as https would
be), to open in a build (`npm run run`, or the MBD shortcut).

- `share.html`: sharing a screen or a window. It asks with the options
  chosen (frame rate, largest size, sound; the surface and pointer hints
  are ones Firefox ignores), shows each share live with what it is (its
  size, frames per second, sound), and logs what happens: a share given or
  turned down and why, its size changing, it muted, and it ended by the
  browser (our bar's Stop sharing, the window closed) or by the page. It
  also asks without a click (to be refused), twice at once, and opens a
  window to share (`share-target.html`, "Share me", something moving in
  it). A list of what to check by hand in our picker and bar is at its
  foot.

## Languages

The interface's text is in Fluent files in our code
(`mosaic/browser/locales/<locale>/mosaic/*.ftl`; how the browser
uses them: `mosaic/README.md`, Languages). English (`en-US`) is the source: a new
string goes there first, its id starting with its file's name, with a
comment above it saying what a variable is and where it shows if that
isn't plain. Each other language has a file for each of English's, with the
same ids.

`npm run l10n` checks them all (`scripts/l10n.js`, with Fluent's own
parser, `@fluent/syntax`): that every file parses; that an id is in one
file only, starts with its file's name, and isn't a term's name too; that
every id our code asks for (`t('...')`, `tNodes('...')`,
`data-l10n-id="..."`) is in English; that every other language has
only English's ids, each with the same variables (shown in every variant
of a select where English's are), attributes and `data-l10n-name`
elements; and that every language has each of English's files, which are
`L10n.sys.mjs`'s `FILES`. It counts how much of English each language has
(what one hasn't shows in English). Run it after changing any text;
`npm run package` runs it too, and stops if anything's wrong.

To try a page for text left in English: `intl.l10n.pseudo` set to
`accented` (about:config, or a driven build) shows every string from the
files accented; anything that isn't, isn't from them.

A new language: its folder of files, its code and name (in itself) in
`L10n.sys.mjs`'s `LOCALES`, and Mozilla's language pack for it in
`scripts/build.js`'s `LANGPACKS` (its SHA-256 from the release's
`SHA256SUMS`: `win64/xpi/<code>.xpi`). The packs are fetched once into
`vendor/downloads/langpacks/<version>`, checked, and put in the build's
`distribution/extensions`, which Firefox installs into a profile as it
starts; Firefox checks Mozilla's signature on them too. The package takes
them (`browser-installer-package-manifest.in.patch`: Firefox's own
packaging takes that folder for Mozilla's builds only), and `npm run
package` stops if its zip hasn't every one. A new Firefox
release needs its own packs: their hashes again. A language written right
to left needs nothing more: Firefox knows it is, and the interface turns
round for it (`mosaic/README.md`: Languages, Right to left). To look at the
interface turned round without one, `intl.l10n.pseudo` set to `bidi`
mirrors it, in a right-to-left version of English.

### Adding or changing a string

The interface is in 26 languages: English (`en-US`) and 25 more, each a
folder under `mosaic/browser/locales/` (`ar bn cs de es-ES fa fr he
hi-IN id it ja ka ko nl pl pt-BR ru th tr uk ur vi zh-CN zh-TW`).

1. Add it to English first, in the file of the part it's for
   (`en-US/mosaic/settings.ftl` for Settings, say), its id starting with
   the file's name (`settings-...`), with a comment above it when a variable
   or where it shows isn't plain.
2. Use it from the code: `t('settings-...')` or `tNodes(...)` in a page or
   view, `L10n.t(...)` in a module, `data-l10n-id="settings-..."` in HTML.
3. **Add the same id, translated, to the same file in every one of the 25
   other languages.** The checker only counts a missing one (it shows in
   English), but every language is kept complete. Keep each variable
   (`{ $name }`), attribute (`.placeholder`) and `data-l10n-name` element
   that English's has.
4. Changing English's meaning means changing every translation too; taking
   a string out means taking it out of every language.
5. Check, then build and look:

   ```powershell
   npm.cmd run l10n
   npm.cmd run build -- artifact faster
   ```

`npm run l10n` ends with how much of English each language has (`ar
<n> of <n> (100%)`...) and exits with 1 if anything's wrong, listing what.
It also says "English has <n> the code doesn't ask for". That's a hint, not
an error: an id the code builds at run time (`'settings-adblock-about-' +
key`, say) isn't one the checker can find, so it's listed though it's used.
Look for where its id is built before deleting one from that list.

## Changing Firefox itself

Almost nothing of Firefox's is changed: six patches, four of them the
installer's (below). Firefox builds our branding
folder, which brings in the rest of our code, and Firefox starts our code
itself, from its own startup categories (`mosaic/browser/Mosaic.manifest`),
as it starts its own parts.

`npm run patches` is there for a change that can't be made from outside.
A patch would go in `mosaic/patches/`, one per Firefox file, named
after its path (`browser/base/content/browser.js` is
`browser-base-content-browser.js.patch`), kept to a few lines. Each is put on
unless it's on already; one that no longer fits (Firefox changed there)
stops it, saying which, to be redone by hand. `npm run sync` puts them on
too.

The six there are:

- `browser-installer-windows-nsis-installer.nsi.patch`: the installer's
  window has our icon (the branding's `firefox64.ico`, not the setup box),
  and makes no "Private Browsing" shortcut unless asked (Mozilla's
  `private_browsing.exe`, in an artifact build, starts `firefox.exe`, which
  isn't installed: ours is `mosaic.exe`). The version Windows' Installed
  apps shows is Mosaic Browser's, as our installer gives it, and no install
  ping goes to Mozilla.
- `browser-installer-windows-nsis-uninstaller.nsi.patch`: the uninstaller's
  window, the same icon.
- `browser-installer-windows-nsis-shared.nsh.patch`: Windows' Installed
  apps runs our uninstaller (`uninstall\mosaic-uninstall.exe --uninstall`)
  rather than Firefox's own wizard.
- `browser-installer-package-manifest.in.patch`: the package (and so the
  installer) takes Tor, from `dist/bin/tor` (below: Tor), Transmission,
  from `dist/bin/transmission` (below: Transmission), and our
  uninstaller, from `dist/bin/uninstall`; and leaves out Mozilla's
  `private_browsing.exe`, which starts `firefox.exe` (not installed: ours
  is `mosaic.exe`). Installing over a copy that has it takes it away.
- `toolkit-modules-subprocess-subprocess_win.worker.js.patch`: Firefox's
  launcher of programs (Subprocess) takes a token to start one with, and
  then starts it in a job that lets it start nothing else and reach
  neither the desktop nor the clipboard, and ends it with the browser.
  Tor is started so, with a restricted, low-integrity token
  (`modules/Confine.sys.mjs`): it can't read the user's files or reach
  the browser, and writes only its own folder (the profile's `tor`).
  Transmission is started restricted too, at the browser's integrity (it
  writes where the user downloads): each folder it downloads into is
  granted its SID once (a permission entry on the folder), and it reaches
  that and its own folder (the profile's `torrents`), not the profile, the
  user's other files or the browser's memory. A folder that can't be
  granted (one the user can't change, a drive without permissions) is
  refused, saying so; where either can't be confined at all it isn't
  started, never with all the browser has. A profile isn't always in the
  user's own folder, which grants only the user: one kept where Users may
  read (a folder of another drive) is made to deny each program's SID
  before it starts (`keepOut`), and on a drive that can't (FAT's) neither
  is started. `mosaic.helpers.confined` false
  starts both as before.
- `toolkit-components-pictureinpicture-PictureInPicture.sys.mjs.patch`:
  Firefox's picture-in-picture doesn't set its window's icon in a headless
  browser (`npm test`'s). The call (`setWindowIconNoData`,
  `widget/windows/WindowsUIUtils.cpp`) takes any window's widget for
  Windows' own kind (`nsWindow`); a headless window's is a smaller one, so
  the two icons were written past its end, over the start of whatever was
  next in memory, and the browser exited (0xC0000005) somewhere else a
  moment later: in about half the runs that opened picture-in-picture. A
  window that's shown is unchanged. Firefox's own bug, to be dropped when
  the release we're on has it fixed.

### Making or changing a patch

Keep them few: first look for a way from outside (a pref in
`branding/pref/firefox-branding.js`, an observer, an actor, our own page).

`npm run patches` puts each patch on with `git apply --3way`, which also
stages it in Firefox's own git index, so `git -C src diff --cached` shows
every patch as it's on now. To make a new patch or change one:

1. Change the Firefox file in `src/` (`src/browser/installer/windows/nsis/shared.nsh`,
   say), in as few lines as you can, with a comment saying it's ours
   (`; Mosaic Browser: ...`, `// Mosaic Browser: ...`).
2. Stage it in Firefox's git, so the patch is everything that differs from
   Mozilla's release, the old patch and your change together:

   ```powershell
   git -C src add browser/installer/windows/nsis/shared.nsh
   ```

3. Write the patch file, named after the file's path (`/` as `-`). The
   paths here are relative to `src/`, because of `-C src`. `--output`
   rather than `>`, since PowerShell's `>` would write UTF-16:

   ```powershell
   git -C src diff --cached --output=mosaic/patches/browser-installer-windows-nsis-shared.nsh.patch -- browser/installer/windows/nsis/shared.nsh
   ```

4. Check it's taken as on already, then build and test:

   ```powershell
   npm.cmd run patches
   npm.cmd run build
   ```

   (`Patches: <n> (0 put on now, <n> on already).`)
5. Commit the `.patch` in `mosaic/`, and say what it's for in the list
   above.

`npm run package` checks that the installer and uninstaller patches still
stop Firefox's installer and uninstaller pings (`noMozillaPings`: their
`SendPingIfApplicable` and `un.SendUninstallPing` must `Return` at once),
so redoing one of them by hand can't lose that unnoticed.

When `npm run sync` (or `npm run patches`) stops at a patch after a new
Firefox, Firefox changed where it goes: redo the change by hand in the new
file, and write the patch again as above.

## Security scans

GitHub's own, set in the repository's Settings > Advanced Security, with no
file here. What they find is in the repository's Security tab, for those who
can push to it:

- **Secret scanning**, with **push protection**: a token or key of a kind
  GitHub knows, in what's committed; a push with one in it is refused. It
  doesn't know our signing keys: those stay out by [Signing keys](#signing-keys)'
  rules.
- **Dependabot alerts**: a package in a `package-lock.json` with a known
  vulnerability. It only says so: new versions are the release watcher's to
  say ([below](#the-release-watcher)), and moving to them is done by hand. It doesn't
  see what isn't in a lock file: Firefox, Tor, Transmission, and what
  `scripts/vendor.js` fetches.
- **CodeQL** (its default setup): our JavaScript, C# and workflows read for
  security mistakes, on pull requests, on pushes to `master` and every week.
- **Private vulnerability reporting**: what `SECURITY.md` points to.

## Keeping things up to date

Mosaic Browser ships Firefox, Tor, Transmission (with its curl, OpenSSL and
zlib) and a few libraries. Their security fixes reach users only by a move
to them here and a release of ours, so each new version is worth taking
soon.

### The release watcher

`.github/workflows/firefox-release.yml`, a GitHub Actions workflow in this
repository, runs every day at 06:17 UTC and compares:

| What | Ours, from | Latest, from |
|---|---|---|
| Firefox | `package.json`: `config.firefox` | product-details.mozilla.org (`LATEST_FIREFOX_VERSION`) |
| Tor | `scripts/build.js`: `TOR.version` (its first number, Tor Browser's) | aus1.torproject.org's Windows x86_64 download JSON |
| Transmission | `scripts/build.js`: `TRANSMISSION.version` | GitHub's latest release of transmission/transmission |
| @ghostery/adblocker, tldts-experimental, @codemirror/view | `package.json` | the npm registry |
| hash-wasm, @zxcvbn-ts/core | `scripts/vendor.js`: the version in `PUBLISHED`'s `from` | the npm registry |

For each newer one it opens an issue here, titled `<name> <version> is out
(we're on <ours>)`, saying what to change. Each is opened once: an issue
with that title, open or closed, stops it opening another. GitHub tells the
repository's watchers. Keep `TOR.version` in its form (`'16.0.1 (tor
0.4.9.16)'`): the workflow reads the first number in it.

To run it now rather than wait, and see what it did:

```powershell
gh workflow run firefox-release.yml
gh run list --workflow firefox-release.yml --limit 3
gh issue list
```

### Moving to a new Firefox

1. In `package.json`, set `config.firefox` to the version, `config.tag`
   to its tag in github.com/mozilla-firefox/firefox
   (`FIREFOX_159_0_1_RELEASE` for 159.0.1; the watcher's issue gives both),
   and `config.commit` to the commit that tag is at (`git ls-remote
   https://github.com/mozilla-firefox/firefox refs/tags/<tag>`): syncing
   and packaging stop if the tag isn't at it.
2. Move `src/` to it. Our code is left as it is; our patches are put on
   again:

   ```powershell
   npm.cmd run sync
   ```

   If it stops at a patch, Firefox changed there: redo it
   ([Making or changing a patch](#making-or-changing-a-patch)).
3. The language packs for the new release: in `scripts/build.js`'s
   `LANGPACKS`, `firefox` (the version) and each pack's SHA-256, from
   Mozilla's list for that release:

   ```bash
   curl -fsS https://archive.mozilla.org/pub/firefox/releases/159.0.1/SHA256SUMS | grep "win64/xpi/"
   ```

   ```powershell
   curl.exe -fsS https://archive.mozilla.org/pub/firefox/releases/159.0.1/SHA256SUMS | Select-String "win64/xpi/"
   ```

   Take only the 25 codes `LANGPACKS` lists.

   (Steps 1 and 3 in one go, from Mozilla's own lists, with nothing copied
   by hand: `node .claude/skills/update-firefox/set-firefox.js 159.0.1`.)
4. A whole build (the compiled parts are new):

   ```powershell
   npm.cmd run build
   ```

   - If it stops at once asking for a clobber (the new release changed
     Firefox's `CLOBBER` file, as 159.0 did): `npm run clobber`, then build
     again.
   - If mach asks for newer tools: `npm run bootstrap`, then build again.
   - Paths in Firefox's tree that `scripts/build.js` copies licences from
     (`TOR.gpl`, `TRANSMISSION.licences`) can move in a new release: a
     build that stops on one of those files not being there means finding
     where it went.
5. The full smoke test (`MOZ_HEADLESS=1 npm test`), then try it by hand,
   with the Browser Console open.
6. Commit here (`package.json`, `scripts/build.js`: "Firefox 159.0.1"), and
   in `mosaic/` whatever had to change, then release.

What breaks is usually something of Firefox's we use that was renamed or
moved: a module now under `moz-src:///` rather than `resource://`, a
property renamed (Firefox 158 has `documentGlobal` where earlier ones had
`ownerGlobal`). Errors in the Browser Console say where. Fix it in our code,
not Firefox's.

### Moving to a new Tor

We ship `tor.exe` from the Tor Project's Tor Expert Bundle for Windows
(x86_64), released with each Tor Browser. In Git Bash, in a new empty
folder (with `V` the Tor Browser version: `16.0`, say):

1. Download the bundle and its signature from dist.torproject.org:

   ```bash
   mkdir -p ~/tor-check && cd ~/tor-check
   V=16.0
   curl -fLO https://dist.torproject.org/torbrowser/$V/tor-expert-bundle-windows-x86_64-$V.tar.gz
   curl -fLO https://dist.torproject.org/torbrowser/$V/tor-expert-bundle-windows-x86_64-$V.tar.gz.asc
   ```

2. Get the Tor Browser Developers' signing key, whose fingerprint is
   **EF6E 286D DA85 EA2A 4BA7 DE68 4E2C 6E87 9329 8290**:

   ```bash
   gpg --auto-key-locate nodefault,wkd --locate-keys torbrowser@torproject.org
   ```

   If gpg can't start `dirmngr` (it often can't in Git Bash), fetch it from
   keys.openpgp.org instead:

   ```bash
   curl -fsS https://keys.openpgp.org/vks/v1/by-fingerprint/EF6E286DDA85EA2A4BA7DE684E2C6E8793298290 -o tor-browser-developers.asc
   gpg --import tor-browser-developers.asc
   ```

   Either way, check what you got:

   ```bash
   gpg --fingerprint EF6E286DDA85EA2A4BA7DE684E2C6E8793298290
   ```

3. Check the signature:

   ```bash
   gpg --verify tor-expert-bundle-windows-x86_64-$V.tar.gz.asc tor-expert-bundle-windows-x86_64-$V.tar.gz
   ```

   It must say `Good signature from "Tor Browser Developers (signing key)
   <torbrowser@torproject.org>"`, with that primary key fingerprint. (A
   warning that the key isn't certified with a trusted signature is gpg's
   usual one for a key you haven't signed yourself.) Anything else: stop.
4. Its SHA-256, and the version of tor inside it:

   ```bash
   sha256sum tor-expert-bundle-windows-x86_64-$V.tar.gz
   tar -xzf tor-expert-bundle-windows-x86_64-$V.tar.gz tor/tor.exe
   ./tor/tor.exe --version
   ```

5. The tag it was built from (`git_tag`, `tbb-<version>-build<n>`):

   ```bash
   curl -fsS https://aus1.torproject.org/torbrowser/update_3/release/download-windows-x86_64.json
   ```

6. In `scripts/build.js`, `TOR`:
   - `version`: `'<V> (tor <tor version>)'`, in that form;
   - `url`: the bundle's address from step 1;
   - `sha256`: from step 4;
   - `source`: the lines saying which tor (its version, twice: the first
     line and the tarball's address), which bundle (its version, twice: the
     bundle's line and the tag), the source tarball (`https://dist.torproject.org/tor-<tor version>.tar.gz`)
     and the tag from step 5.
7. Build (the build sees the new version and fetches the bundle again into
   `vendor/downloads/tor`, checking it against your SHA-256), test the Tor
   checks, then the full test:

   ```bash
   npm run build
   MOZ_HEADLESS=1 npm test -- --only "Tor|onion"
   ```

8. Commit here ("Tor: the Tor Expert Bundle from Tor Browser <V> (tor <tor
   version>), its signature checked with the Tor Browser Developers' key"),
   and release.

### Moving to a new Transmission

1. Its x64 installer's SHA-256, as GitHub has it for the release (with `4.1.4`
   for the new version):

   ```bash
   gh api repos/transmission/transmission/releases/tags/4.1.4 --jq '.assets[] | select(.name == "transmission-4.1.4-x64.msi") | .digest'
   ```

2. In `scripts/build.js`, `TRANSMISSION`: `version`, `url`
   (`https://github.com/transmission/transmission/releases/download/<v>/transmission-<v>-x64.msi`)
   and `sha256` (without `sha256:`).
3. `npm run build`. It fetches the installer into
   `vendor/downloads/transmission`, checks it, and takes its files out
   without installing anything (`msiexec /a`). If a DLL it copies (`files`)
   isn't there any more, the installer's files changed: adjust the list.
4. The versions of what came with it, for the `source` text:

   ```powershell
   foreach ($f in 'transmission-daemon.exe','libcurl.dll','libssl-3-x64.dll','z.dll') { '{0}: {1}' -f $f, (Get-Item "src\obj-artifact\dist\bin\transmission\$f").VersionInfo.ProductVersion }
   ```

5. Put them in `TRANSMISSION.source` (Transmission's version, curl,
   OpenSSL, zlib, and the source link). The build rewrites
   `dist/bin/transmission` only when the version changes, so delete it and
   build again for the new text to go in:

   ```powershell
   Remove-Item -Recurse -Force src\obj-artifact\dist\bin\transmission
   npm.cmd run build
   ```

6. Test the torrent checks, then the full test:

   ```powershell
   node scripts/test.js --only "torrent"
   ```

7. Commit here, and release.

### The bundled libraries

What's bundled into our code, kept in `mosaic/`, and how each is pinned:

| Library | Pinned in | How it's pinned | Into `mosaic/browser/content/` | Command |
|---|---|---|---|---|
| Ghostery's ad-blocking engine, `@ghostery/adblocker` (MPL-2.0), and its procedural filters' matcher | `package.json` | exact version, and `package-lock.json`'s integrity hash | `modules/vendor/ghostery.sys.mjs`, `ghostery-selectors.sys.mjs` | `npm run vendor` |
| tldts (`tldts-experimental`, and `tldts-core` by `overrides`, kept at the same version) (MIT) | `package.json` | the same | in `ghostery.sys.mjs`; `tldts-LICENSE` | `npm run vendor` |
| CodeMirror (`codemirror`, `@codemirror/*`, `@lezer/highlight`, and `@lezer/javascript`, its JavaScript parser, which `npm run check` reads our code with too) (MIT) | `package.json` | the same | `ui/vendor/codemirror.js`, `codemirror-LICENSE` | `npm run vendor -- codemirror` |
| hash-wasm's Argon2 (MIT) | `scripts/vendor.js`: `PUBLISHED.argon2` | each file's SHA-256 (base64), checked as it's fetched from unpkg.com | `modules/vendor/argon2.umd.min.js`, `hash-wasm-LICENSE` | `npm run vendor -- argon2` |
| zxcvbn-ts: core, common, English (MIT) | `scripts/vendor.js`: `PUBLISHED.zxcvbn` | the same | `modules/vendor/zxcvbn-*.js`, `zxcvbn-LICENSE`, `zxcvbn-common-NOTICE.md`, `zxcvbn-en-NOTICE.md` | `npm run vendor -- zxcvbn` |

The browser is built without `node_modules`, so what it uses is bundled
(esbuild) or copied into our code and committed there; none of it is
edited by hand.

- **The ad-blocking engine** blocks with the lists the browser fetches itself
  from their makers; this is only the engine. It loads as one module
  (`ghostery.sys.mjs`); beside it, its matcher for procedural filters
  (`@ghostery/adblocker-extended-selectors`, at the engine's version), which
  runs in pages, as a function of a page's window. One line of the engine's
  is changed as it's bundled (`scripts/vendor.js`: `ENGINE_FIX`): a
  scriptlet's argument is put into its script as text, where the published
  engine reads `$` patterns in it. If a new version no longer has that
  line, `npm run vendor` stops and says so: look at the engine's `getScript`
  again before going on.
- **CodeMirror** is Settings' code editor (custom panels'), bundled and
  minified into one script the page loads as `window.CodeMirror`. Each
  editor is in a shadow root, where CodeMirror's styles go in as
  stylesheets made in script, which the page's `style-src 'self'` lets in.
- **zxcvbn-ts** says how guessable a new primary password is, in a worker.
- **Argon2** makes the vault's key from the primary password, in a worker.

To move one from npm (`package.json`):

1. Change its version in `package.json` (for tldts, `tldts-experimental` and
   the `tldts-core` override together; for CodeMirror, the `@codemirror/*`
   and `codemirror` versions).
2. Install and bundle:

   ```powershell
   npm.cmd install
   npm.cmd run vendor                  # the engine and tldts
   npm.cmd run vendor -- codemirror    # CodeMirror
   ```

To move one fetched by `scripts/vendor.js` (hash-wasm, zxcvbn-ts):

1. In `PUBLISHED`, the new version in each `from`, and each file's SHA-256
   (base64) as npm published it. To get them, in Git Bash in a new empty
   folder:

   ```bash
   npm pack hash-wasm@4.13.0
   tar -xzf hash-wasm-4.13.0.tgz
   openssl dgst -sha256 -binary package/dist/argon2.umd.min.js | openssl base64
   openssl dgst -sha256 -binary package/LICENSE | openssl base64
   ```

   (For zxcvbn-ts, the same for `@zxcvbn-ts/core`'s `dist/zxcvbn-ts.js`, and
   `@zxcvbn-ts/language-common`'s and `@zxcvbn-ts/language-en`'s
   `dist/zxcvbn-ts.js` and `NOTICE.md`. Its packages ship no `LICENSE.txt`
   since 4.3.0: the licence stays core 4.2.0's, the same text as the
   project's own, unless that changes.)
2. Fetch them (each is checked against your hash; a mismatch keeps nothing):

   ```powershell
   npm.cmd run vendor -- argon2
   npm.cmd run vendor -- zxcvbn
   ```

Then, for any of them:

3. Update the version in `mosaic/README.md`'s License table.
4. `npm run build`, and the full smoke test (the vault checks open vaults
   made before, so a new Argon2 is tested against old ones too).
5. Commit the new files in `mosaic/`, and `package.json`,
   `package-lock.json` or `scripts/vendor.js` here. Release.

## Signing keys

Releases are signed so that someone who got into the GitHub account can't
put out an update installed copies would take. Two Ed25519 keys, made once
ever by `scripts/signing.js`: the one releases are signed with, and a spare,
for when that one's lost or exposed.

```powershell
npm.cmd run signing-keys
```

Run it in a real terminal (it asks for a passphrase, 14 characters or more,
twice, showing `*`). It:

- writes the two private keys to `%USERPROFILE%\.mosaic-release\signing-key.json`
  and `spare-signing-key.json`, each encrypted with a key made from the
  passphrase (scrypt, then AES-256-GCM);
- writes their public halves into `SIGNERS` in
  `mosaic/browser/content/modules/Updates.sys.mjs`, which the
  browser takes a release's signature from. Commit that.

It refuses to run again: if there are key files there already, or if
`SIGNERS` already has keys (new keys would be refused by every copy
installed).

Rules:

- **Never commit, upload, paste or copy the private keys anywhere else**, and
  never write the passphrase down where a repository, a chat or a log could
  have it. The passphrase is asked each time, never kept; without it nothing
  can be signed.
- **The spare goes offline.** Move `spare-signing-key.json` to a USB stick
  or a password manager, and delete it from the computer. It's encrypted
  with the same passphrase as the main key (`signing-keys` asks for one
  passphrase for both), so keep that passphrase with it, or somewhere the
  person who'd need the spare can get it.
- The private keys stay on the computer releases are made from. Their public
  halves are public (the documentation lists them:
  `docs/guide/verifying-downloads.md`).

**If the signing key is lost, or may have been exposed:**

1. Sign the next release with the spare:

   ```powershell
   npm.cmd run sign -- --spare E:\spare-signing-key.json
   ```

2. In that same release, put a new public key in `SIGNERS` in place of the
   lost one, so copies that update to it take the new key from then on.
   (`npm run signing-keys` won't make it: it refuses while `SIGNERS` has
   keys. A new key pair has to be made and sealed by hand, or the script
   changed to make one.)
3. Say so in the release's notes, and update the public keys in
   `docs/guide/verifying-downloads.md`.

Without the passphrase, or with both keys lost, no installed copy can
update itself again: its users would have to download and run the next
installer themselves.

## Releasing

A release is a GitHub release of
[Mosaic-Browser/mosaic-browser](https://github.com/Mosaic-Browser/mosaic-browser):
the installer, `SHA256SUMS` and `SHA256SUMS.sig` attached, and its notes.
Installed browsers ask GitHub for the latest release there
(`Updates.sys.mjs`: `REPO`), without signing in.

Each release is tagged with Mosaic Browser's own version, the one the
browser compares itself with (`mosaic.version` in
`mosaic/branding/pref/firefox-branding.js`; Settings > About shows it,
with Firefox's): `v1.0`. A letter after the numbers (a beta: `b`, `b2`,
`rc`) comes before the same numbers without one: 1.1b, 1.1b2, 1.1rc, 1.1,
1.2b. The tag goes on the commit the release was built from.

Every release, in this order. Commands are PowerShell, from this folder;
`X.Y.Z` is the new version (`1.0.1`, say), and `159.0.1` stands for the
Firefox version in the installer's name.

1. **Raise the version.** In `mosaic/branding/pref/firefox-branding.js`:

   ```js
   pref("mosaic.version", "X.Y.Z");
   ```

   and commit it alone, last on the release's branch, after the
   documentation's commit (step 11: "Docs for X.Y.Z"), so the two go into
   `master` together:

   ```powershell
   git switch -c release-X.Y.Z        # before the documentation's commit
   git add mosaic/branding/pref/firefox-branding.js
   git commit -m "Mosaic Browser X.Y.Z"
   ```

   Anything else waiting goes into `master` first (a pull request of its
   own), and the branch is made from `master` as it is then, so the release
   is built from what the tag will be on.
2. **A whole build** (packaging checks that the build is of the source's
   version, and stops if it isn't):

   ```powershell
   npm.cmd run build
   ```

3. **The full smoke test, headless.** It must end `all <n> ok`:

   ```powershell
   $env:MOZ_HEADLESS = 1
   npm.cmd test
   ```

4. **Package:**

   ```powershell
   npm.cmd run package
   ```

   In a few minutes, `scripts/build.js` (`--package`):
   - checks Firefox's installer and uninstaller won't send Mozilla their
     ping (our patches must make `SendPingIfApplicable` and
     `un.SendUninstallPing` return at once);
   - checks Firefox's source is at `config.commit`, every patch of ours is
     on it, and the helpers' confinement is in its launcher of programs
     (`scripts/patches.js`: check);
   - checks the translations (`scripts/l10n.js --quiet`, as `npm run l10n`);
   - checks the build is of the version in `firefox-branding.js`;
   - makes `mosaic.exe` from Mozilla's `firefox.exe`: our names (rcedit),
     every icon Windows shows (`scripts/icons.ps1`), and a build ID of its
     own (the time it's packaged), and its `VisualElementsManifest.xml`
     (the Start menu tile) under our name;
   - puts Tor, Transmission and the 25 language packs in, each checked;
   - compiles our installer (`csc.exe`: `Setup.cs`, `Setup.xaml`,
     `Uninstall.cs`), checks what its uninstaller deletes (as
     `npm run uninstaller-check`), puts it in as the uninstaller, builds
     Firefox's `helper.exe` from our branding and checks it looks for
     `mosaic.exe`;
   - runs `mach package` (the zip), then checks the zip has every language
     pack;
   - makes Firefox's installer again with our icon on its stub (`mach
     repackage installer`), then ours around it, with its SHA-256; runs
     ours with `--verify` to check the payload; then puts ours inside
     Mozilla's self-extracting stub (`wrapInStub`), which is the file
     released;
   - writes `SHA256SUMS`: its first line `version X.Y.Z`, then the
     installer's and the zip's SHA-256 (and deletes an old
     `SHA256SUMS.sig`).

   What's made, in `src/obj-artifact/dist/`:
   - `mosaic-browser-159.0.1.en-US.win64.installer.exe`: the installer to
     release (named with Firefox's version, not ours; the browser's update
     looks for any `*.win64.installer.exe`);
   - `mosaic-159.0.1.en-US.win64.zip`: the browser, to unpack and run
     anywhere (not attached to releases, but in `SHA256SUMS`);
   - `….installer.nsis.exe`: Firefox's own installer, which ours carries.
     Not to be released;
   - `mosaic-159.0.1.en-US.win64.installer.exe` (no `-browser`): Firefox's
     own again, as `mach package` leaves it. Not to be released, though
     its name ends as the update looks for;
   - `SHA256SUMS`.

   `dist/` keeps files from earlier Firefox versions too
   (`mosaic-browser-159.0.en-US...`): attach the one with the current
   Firefox version.

   Optionally, test the package itself, unpacked (Windows' own tar):

   ```powershell
   New-Item -ItemType Directory -Force C:\temp\mosaic-pkg | Out-Null
   tar -xf src/obj-artifact/dist/mosaic-159.0.1.en-US.win64.zip -C C:\temp\mosaic-pkg
   node scripts/test.js --exe C:\temp\mosaic-pkg\mosaic\mosaic.exe
   ```

5. **Sign.** The person releasing runs this and types the passphrase; no one
   else, and nothing else, ever handles it:

   ```powershell
   npm.cmd run sign
   ```

   It needs a real terminal (PowerShell or Windows Terminal; in Git Bash's
   own window node may not see one, and it says "Run this in a terminal").
   It checks `SHA256SUMS` is for the source's version, opens the key,
   checks the key is one of `SIGNERS`, signs, verifies, and writes
   `src/obj-artifact/dist/SHA256SUMS.sig` (base64 of the 64-byte Ed25519
   signature).
6. **Verify the signature** against the keys in `SIGNERS`. Either with Node
   (PowerShell or Git Bash, from this folder):

   ```powershell
   node -e "const c=require('crypto'),fs=require('fs');const sums=fs.readFileSync('src/obj-artifact/dist/SHA256SUMS');const sig=Buffer.from(fs.readFileSync('src/obj-artifact/dist/SHA256SUMS.sig','utf8').trim(),'base64');const src=fs.readFileSync('mosaic/browser/content/modules/Updates.sys.mjs','utf8');const keys=/SIGNERS: \[(.*)\]/.exec(src)[1].match(/[A-Za-z0-9+\/=]{40,}/g);for(const k of keys){const key=c.createPublicKey({key:{kty:'OKP',crv:'Ed25519',x:Buffer.from(k,'base64').toString('base64url')},format:'jwk'});console.log(k,c.verify(null,sums,key,sig)?'VERIFIED':'not this key');}console.log(sums.toString().split('\n')[0]);"
   ```

   One key must say `VERIFIED` (the main key, or the spare if it signed),
   and the last line must be `version X.Y.Z`. Or with OpenSSL 3, as users
   can (`docs/guide/verifying-downloads.md`: the two public keys as
   `mosaic.pem` and `mosaic-spare.pem`, saved in `src/obj-artifact/dist`), in
   Git Bash there:

   ```bash
   openssl base64 -d -A -in SHA256SUMS.sig -out SHA256SUMS.sig.bin
   openssl pkeyutl -verify -pubin -inkey mosaic.pem -rawin -in SHA256SUMS -sigfile SHA256SUMS.sig.bin
   ```

   It must say `Signature Verified Successfully`.
7. **Into `master`, and tag** `vX.Y.Z`. The release's branch goes in as
   any change does ([How a change gets into
   `master`](#how-a-change-gets-into-master)), and the tag goes on `master`
   after it. First see that nothing got into `master` since the branch was
   made (`git fetch origin`, then `git log release-X.Y.Z..origin/master` shows
   nothing): GitHub merges it all the same, and `master` would then say it's a
   version that wasn't built from it.

   ```powershell
   git push -u origin release-X.Y.Z
   gh pr create --base master --fill
   gh pr checks --watch
   gh pr merge --rebase --admin
   git switch master
   git pull --ff-only
   git diff release-X.Y.Z master
   git tag vX.Y.Z
   git push origin vX.Y.Z
   ```

   `git diff` must show nothing: `master` is then exactly what was built
   and signed (the commit has a new id there, its files are the same). If
   it shows something, another change got into `master` meanwhile: don't
   tag, and build again from `master`.

   (A plain tag, not an annotated one. The release in the next step is
   made of this tag.)
8. **Write the notes** in a Markdown file outside the repository
   ([Release notes](#release-notes), below), and **make the release** of
   that tag, with the three files, none renamed (the browser looks for
   `*.win64.installer.exe`, `SHA256SUMS` and `SHA256SUMS.sig`).
   `--verify-tag` stops it if the tag wasn't pushed, rather than making
   one elsewhere:

   ```powershell
   gh release create vX.Y.Z --repo Mosaic-Browser/mosaic-browser --verify-tag --title "Mosaic Browser X.Y.Z" --notes-file C:\temp\notes-X.Y.Z.md src/obj-artifact/dist/mosaic-browser-159.0.1.en-US.win64.installer.exe src/obj-artifact/dist/SHA256SUMS src/obj-artifact/dist/SHA256SUMS.sig
   ```

   Not a draft, not a pre-release: browsers ask GitHub for the latest
   release only, which is neither.
9. **Check it's the latest:**

   ```powershell
   gh release list --repo Mosaic-Browser/mosaic-browser --limit 3
   gh release view --repo Mosaic-Browser/mosaic-browser --json tagName,isDraft,isPrerelease,assets
   ```

   `vX.Y.Z` must be marked `Latest`, with the three files.
10. **Download the three files back from the latest release and compare
    them, byte for byte**, with what was made:

    ```powershell
    gh release download --repo Mosaic-Browser/mosaic-browser --pattern "*" --dir C:\temp\mosaic-X.Y.Z --clobber
    fc.exe /b src\obj-artifact\dist\mosaic-browser-159.0.1.en-US.win64.installer.exe C:\temp\mosaic-X.Y.Z\mosaic-browser-159.0.1.en-US.win64.installer.exe
    fc.exe /b src\obj-artifact\dist\SHA256SUMS C:\temp\mosaic-X.Y.Z\SHA256SUMS
    fc.exe /b src\obj-artifact\dist\SHA256SUMS.sig C:\temp\mosaic-X.Y.Z\SHA256SUMS.sig
    ```

    Each must say `FC: no differences encountered`. (Git Bash: `cmp` the
    same pairs; silence means the same.) Without a tag,
    `gh release download` takes the latest release, as browsers do.

    `node .claude/skills/release/check-release.js` checks what step 6 does,
    and that `master` hasn't moved; with `--published`, steps 9 and 10.
11. **Update `README.md` and the documentation** for what changed. Done
    before step 1, as the first commit on the release's branch ("Docs for
    X.Y.Z"), so the release's tag has them; what's found after it is a
    commit of its own on `master`. In `README.md`, only its short feature
    list, if a feature is new or taken out (a line linking to its page).
    In the documentation: the page of each feature that changed (`docs/`,
    a folder for each section), the version in
    `docs/guide/verifying-downloads.md` if the Firefox version changed,
    and in `docs/reference/` the pages that list things:
    `settings.md` (every setting and its default), `keyboard-shortcuts.md`
    and `release-notes.md` (a row for each version); and the front page's
    scenes (`docs/.vitepress/theme/showcase/`) if a feature one shows
    changed how it looks or what it's called. Labels are quoted as
    the browser shows them (`mosaic/browser/locales/en-US/mosaic/*.ftl`), and
    numbers and defaults as the code has them. Then (`npm install` in
    `docs/` once, for VitePress):

    ```powershell
    npm run docs:build     # builds the site; stops on a link to a missing page
    npm run docs:dev       # the site on this computer, to read it through
    ```

    Get the pages into `master` (a pull request: one that changes `docs/`
    is built on GitHub too, which stops on a link to a missing page).
    GitHub publishes them by itself once they're there, in a minute or
    two (`.github/workflows/docs.yml`: the site goes to GitHub Pages
    straight from that run, with no branch of built pages in between;
    Settings > Pages has "GitHub Actions" as its source):

    ```powershell
    gh run list --workflow docs.yml --limit 3    # how the publishing went
    ```

    The front page names the browser's version and Firefox's as `master`
    has them when the site is built (`mosaic/branding/pref/` and
    `package.json`, not `docs/`). A release changes a page anyway (its row
    in `release-notes.md`), so it's published with the new ones; to
    publish without a change to a page:

    ```powershell
    gh workflow run docs.yml             # builds master's pages on GitHub and publishes them
    ```

    (Or on GitHub: Actions > Documentation > Run workflow, on `master`.)

### Release notes

What each release's notes have:

- A first paragraph: what Mosaic Browser is, the Firefox version, and how
  copies find it ("An installed copy finds this release when it starts (or
  at once: Settings > About > Check for updates).").
- A quoted note under it (`> **...** ...`), only where a release has
  something its users must know before they update.
- A link to the documentation, where everything it does is, page by page.
- The changes, under `## New in X.Y.Z`, `## Fixed`, `## Changed` (or
  `## Taken out`), each a bold sentence then what it means for the user.
  A pointer to the last release's notes when this one builds on it.
- `## Installing` (the installer's name, where it installs, SmartScreen's
  More info > Run anyway, `SHA256SUMS` and the `certutil -hashfile ...
  SHA256` line) and `## Known limits`, every release.

Settings > About's What's new shows every release's notes from GitHub, and
leaves out what every release repeats: sections headed `Installing`,
`Known limits` or `What's in it`, and anything before the first heading
except a quoted note (`settings/changelog.js`: `SKIPPED_NOTES`). So a quoted
note shows there; the first paragraph doesn't.

### How installed copies find it

`Updates.sys.mjs`, in an installed copy (a copy run from here checks
nothing):

- With **Check for updates on every launch** on (Settings > About; the
  default, `mosaic.update.checkOnLaunch`), it looks 30 seconds after the
  browser starts, and if there's a newer release says so in a small popup in
  the window in front, whose button opens Settings > About. With it off, it
  looks 30 seconds after starting if the last look was a day ago or more.
  Either way, then once a day (`app.update.interval`, 86400 s), or an hour
  after a look that couldn't be made.
- **Settings > About > Check for updates** looks at once.
- It takes the latest release only if `SHA256SUMS.sig` is a signature of
  `SHA256SUMS` by one of `SIGNERS`, and `SHA256SUMS`'s first line is that
  release's version; then, on **Download** (Settings > About), it downloads the installer
  into a folder of its own in the profile's `updates/` and checks it
  against `SHA256SUMS` (again, and that it's alone in its folder, before
  it's run). Where GitHub's API says no (403, 429), the release is found
  from `releases/latest/download/SHA256SUMS` and its signature alone.
  **Install and restart** (refused while another profile of the browser
  is open) quits the browser, and the installer (run with `--update`)
  installs over it and starts it again.

The checksum is good against a download that didn't arrive whole, or isn't
the file the release lists; the signature against a release
made by someone who got into the GitHub account. The installer and
`mosaic.exe` themselves aren't code-signed (a certificate), so Windows'
SmartScreen still warns of them the first time.

## The installer

`npm run package` makes it, beside the zip:
`src/obj-artifact/dist/mosaic-browser-<Firefox version>.en-US.win64.installer.exe`.

What people see is ours: `mosaic/installer` (`Setup.cs`,
`Setup.xaml`), one window in the browser's light or dark and its accent,
with Install (or Update, over a copy that's installed), Options (the folder,
a desktop shortcut), a progress bar and Open Mosaic Browser. No taskbar pin:
Windows lets an installer pin only on builds before Windows 10's
19045.3996 and Windows 11's 22621.2361, and on newer ones only through
`TaskbarManager`, which Microsoft unlocks for each publisher (a Limited
Access Feature: Firefox's own is Mozilla's); with one of our own, the
browser could offer it (Windows asking first). It's a .NET Framework 4.8 program (WPF), built by `compileSetup`
in `scripts/build.js` with Windows' own C# compiler, so nothing's installed
to build it and nothing to run it (`setupAsOurs` then puts Firefox's
installer after its end). What's released isn't that program as it is,
but Mozilla's self-extracting stub carrying it (`wrapInStub`): .NET reads
a settings file named after the program (`<name>.exe.config`) from beside
it before any of its code runs, which can have it load a program of its
own from there, and it's run from Downloads, where a site could have left
one. The stub isn't .NET; it unpacks ours into a new folder of its own in
Temp and runs it there, with what it was given (`--update`). Ours also has
Windows look for its DLLs in System32 alone before anything else of it
loads (one named as one of Windows', `CRYPTSP.dll`, left beside it, was
loaded; tried with 124 such DLLs planted beside it: none loaded). Firefox's own installer (NSIS), below,
travels inside it, after its end, with its SHA-256; ours checks that, then
runs it silently (`/INI=`: the folder, the shortcuts, no maintenance
service or background agent), and it does the installing as it always did:
asking for an administrator's permission where the folder needs it, the
files, the shortcuts, the uninstaller, Windows knowing the browser. Run
with `--update` (the browser's own update does), it installs at once over
the installed copy and starts it again. Firefox's installer is kept beside
it in `dist` as `….installer.nsis.exe`, not to be released. Its screens can
be seen without running it: `MosaicSetup.exe --render <folder>` draws
each, light and dark, to pictures (`src/obj-artifact/setup/`).

The same program, without Firefox's installer in it, is the installed
copy's **uninstaller** (`uninstall\mosaic-uninstall.exe`, which Windows'
Installed apps runs; `Uninstall.cs`): our window, with an "Also delete my
data" switch, in front of Firefox's uninstaller (`helper.exe`), run
silently. That `helper.exe` is made as the package is, from our installer's
settings (Firefox's `browser/installer/windows/helper.exe`, copied into
`dist` over the artifacts' own: `build.js`, helperAsOurs, which checks it
names `mosaic.exe`): the one an artifact build brings is
Mozilla's, which looks for `firefox.exe`, doesn't find it and quits at once,
removing nothing. Asked to, it deletes everything Mosaic Browser keeps on the
computer: the install's own profile (found by the install's hash in
`profiles.ini`, which keeps every other install's and profile's entries
as they are) and its cache, and the vault's Windows Hello key; with more
than one profile (the profile button), every other one too, from the list
the browser keeps beside their group's database (`Profile Groups\<StoreID>.mosaic.json`),
with their keys, their pictures and that database. It never
deletes a profile another install uses too, or one outside Firefox's
Profiles folder. `mosaic-uninstall.exe --uninstall --dry-run <file>`
writes what it would remove, and the profile lists as they'd be, without
changing anything.

Windows starts it with an administrator's rights for a copy installed for
everyone (in Program Files: its entry in Installed apps is the computer's,
under `HKLM`), asking for permission first, whatever the program's own
manifest asks for (`asInvoker`). With those rights it runs nothing from,
and unpacks nothing into, a folder a program of the user's could write to:
the copy of itself it runs goes into a folder of its own in `Windows\Temp`
that only administrators can open, and Firefox's uninstaller is given that
folder as its temporary one too (`HelperTemp`: the copy of itself it runs,
and what it unpacks to load, would otherwise be in the user's). Where the
administrator is another account than the one signed in (a standard
account, an administrator's password given), what it would find is the
administrator's data, not that of whoever is uninstalling: it says so, and
deletes no data (`OtherAccount`).

What it deletes and rewrites of the user's data it reaches by handle
(`ByHandle`), with those rights or without. A folder is opened once; what's
in it is listed from it and opened from it by name, as itself (a link, a
junction say, is opened, not what it leads to); each thing is deleted by
its own handle; a profile list is written beside the old one and renamed
over it within that folder. No path is gone down a second time, so a link
put in a folder's place between its being looked at and its being used
leads nowhere. With an administrator's rights the folder itself is reached
the same way, a name at a time from its drive, and not at all if a link is
on the way (what's past it is said to be left, for the user to delete):
a program of the user's could otherwise point a folder of theirs at what
only an administrator may delete. Without those rights it's opened by its
path, as any program of the user's could open it. `npm run uninstaller-check`
checks both ways on stand-ins, without those rights: all they change is
which way a folder is opened.

Firefox's own installer (NSIS), inside it, with our branding:

- It installs as **Mosaic Browser**, in `C:\Program Files\Mosaic Browser`,
  with a Start menu entry, a desktop shortcut and an uninstaller (Windows'
  Installed apps). The program is `mosaic.exe`. An installed copy is found
  by its folder and updated where it is, whatever it was installed as; its
  Start menu and desktop shortcuts are made to start `mosaic.exe`
  (`installer.nsi.patch`), and Installed apps shows Mosaic Browser
  (`shared.nsh.patch`).
- Its pictures (`wizWatermark.bmp`, `wizHeader.bmp`, `wizHeaderRTL.bmp`)
  and names (`branding.nsi`) are in `mosaic/branding/`; its window's
  icon is the branding's `firefox64.ico` (patched in, above).
- In an artifact build, the program (`firefox.exe`) and the installer's
  self-extracting stub are Mozilla's, with Firefox's icons. `scripts/build.js`
  makes them ours as it packages: `mosaic.exe` is a copy of `firefox.exe`
  with our icons and name, and the installer is made again (`mach repackage
  installer`, as Mozilla's packaging makes it) with a copy of the stub with
  our icon. The names by rcedit; the program's icons by `scripts/icons.ps1`
  (Windows' own resource updating), as `firefox.exe` has several and rcedit
  reaches only the first: the one Explorer and shortcuts show (1), while
  Firefox's windows, so the taskbar, take theirs from another (32512), and
  the taskbar menu's new window, new tab and private window, and the web
  pages and PDFs it opens, have theirs (2 to 6). All of them, from
  `mosaic/branding/`.
- In an artifact build, the program's identity (the name, version and build
  ID Firefox keeps profiles by) is Mozilla's Firefox, built into
  `firefox.exe`. So the installed browser keeps its profile in Firefox's
  folder, `%APPDATA%\Mozilla\Firefox`: one of its own (Firefox gives each
  install its own, so a Firefox there keeps its profile), but listed with
  Firefox's in its `profiles.ini`. (A dev build has its own folder,
  `%APPDATA%\Mozilla\Mosaic`.)
- Each packaged build has a build ID of its own: the time it was packaged,
  put in place of Mozilla's in `mosaic.exe` (`scripts/build.js`:
  `buildIdAsOurs`; the engine's own, in `xul.dll`, stays Mozilla's). Firefox
  drops the scripts a profile keeps compiled (its startup cache) when that
  changes, so one installed over an older one runs its own scripts, not the
  older ones'. (With Mozilla's ID on every build, it didn't: the sidebar and
  the + button's menu went missing.)
- It isn't signed: Windows (SmartScreen) says it "protected your PC" the
  first time; **More info**, then **Run anyway**.
- A known limit, left as Firefox has it: everything is unpacked into the
  user's own temporary folder before Windows is asked for an administrator's
  permission (the stub unpacks ours there, ours unpacks Firefox's installer,
  which unpacks itself and its files, and only then asks, running itself
  again from there with those rights). Ours holds Firefox's installer and
  its settings open, unchangeable, from checking them until it's done, but
  not what that installer unpacks after. So a program already running as
  the user could change what's unpacked, and have it run or installed with
  an administrator's rights once the user says yes. Only such a program
  can: another account's, or a page's sandboxed process, can't write there.
  Asking for permission first and unpacking where only administrators can
  write wouldn't stop it: the first program given those rights would still
  be one in a folder the user's programs can write to (Downloads, or the
  stub's folder in Temp), unsigned, which the same program could change
  before Windows asks, and Windows doesn't count a same-account program as
  kept out by that question anyway. What would: the installer code-signed
  (what Windows asks about would then say whose it is), or installed copies
  updated by a program of ours in Program Files that checks the release's
  signature itself before running anything with those rights. Neither is
  done. The uninstaller, which Windows starts from Program Files, doesn't
  have the limit (above).
- Updates: an installed browser looks up the project's releases on
  GitHub 30 seconds after it starts (unless that's turned off in Settings >
  About) and once a day (`mosaic/`'s `modules/Updates.sys.mjs`),
  offers a newer one, and on Download fetches its installer and checks
  its signature and checksum before it can be installed: see
  [How installed copies find it](#how-installed-copies-find-it). A build
  run from here checks nothing.
- What's new: Settings > About lists every release's notes (What's new in
  each version), looked up from GitHub's list of the project's releases
  when that card comes into view (`Updates.changelog`, kept 30 minutes),
  not shipped with the browser: a release's notes, as written for its
  GitHub release, are what it shows. The page draws them from their
  Markdown as text (headings, lists, quotes, bold, code, https links),
  leaving out the sections every release repeats (Installing, Known
  limits) and anything before the first heading but a quoted note.
- It has Tor in it (`tor\`, below), for private tabs with Tor,
  Transmission (`transmission\`, below), for torrents, and the 25 language
  packs (`distribution\extensions\`).

## Tor

Private tabs with Tor (the + button's right-click menu, the strip's, a
tab's, a link's, the command palette) run Tor's own program, `tor.exe`,
shipped with the browser. It's the Tor Project's Tor Expert Bundle for
Windows (x86_64), at the version `scripts/build.js` pins (`TOR`), fetched
once into `vendor/downloads/tor` (not kept in git) and checked against the
SHA-256 pinned there: that of the one whose signature was checked, by the
Tor Browser Developers' key (EF6E 286D DA85 EA2A 4BA7 DE68 4E2C 6E87 9329
8290). Each build puts its `tor.exe`, GeoIP files and licenses in
`dist/bin/tor`, and the package takes them
(`browser-installer-package-manifest.in.patch`: [Changing Firefox
itself](#changing-firefox-itself)). Not its pluggable transports (bridges,
for where Tor itself is blocked).

That `tor.exe` is under the GPL-3.0 (`tor --version` says so; Tor's own code
is BSD), so its text (`docs/gpl-3.0.txt`, GNU's, from Firefox's tree) and
where its source is (`docs/source.txt`) go with it. Our code isn't affected:
the browser runs it as a program of its own.

To move to a newer Tor: [Moving to a new Tor](#moving-to-a-new-tor).

What it does (`mosaic/browser/content/modules/Tor.sys.mjs`): Tor
starts as the first such tab opens, on a port of this computer's that it
picks itself and says (none is picked ahead and handed to it, which another
program could take first), with what it learns of the network kept in the profile's `tor` folder, and
stops 30 seconds after the last one closes (and with the browser). Each tab
is a private sandbox of its own, and everything from it goes through Tor
(its SOCKS port, sites' names looked up by Tor), on circuits of its own.
Until Tor's connected nothing of its goes out (a page asked for loads once
it is: its new tab page shows how Tor's getting on); a request whose proxy
fails never goes direct instead. In its pages WebRTC is gone and names
aren't looked up ahead of links; the address bar asks no search engine for
suggestions there. It isn't Tor Browser: a site can still tell this
browser apart from others (its fingerprint), which Tor Browser makes the
same for everyone.

Onion sites (`.onion`) open in Tor tabs, over http unless https is typed
(Tor encrypts them all the way; the address bar shows an onion, not "Not
secure", and they count as secure, as in Tor Browser). From any other tab
they can't be had (Firefox looks none up itself): typed, one opens in a new
Tor tab; a link to one leads to a page offering that. "New Tor circuit for
this tab" (its menu, the site menu, the palette) asks Tor by another name
from then on, for a site that turned away the last one's exit.

## Transmission (torrents)

Torrents (magnet links, `.torrent` files) are downloaded by Transmission's
background service, `transmission-daemon.exe`, run as its own process and
driven by `modules/Torrents.sys.mjs`. It's the Transmission project's own
Windows build, at the version `scripts/build.js` pins (`TRANSMISSION`):
its installer (`transmission-<version>-x64.msi`, signed by SignPath
Foundation for the project) fetched once into
`vendor/downloads/transmission` (not kept in git) and checked against the
SHA-256 pinned there (GitHub's for that file). Each build takes its files
out without installing anything (`msiexec /a`, into a temporary folder) and
puts the service and the libraries it needs (curl, OpenSSL, zlib) in
`dist/bin/transmission`, with Microsoft's C++ runtime from Firefox's own
(the installer leaves that to Windows); not its app, web interface or
tools. The package takes them (`browser-installer-package-manifest.in.patch`).
To move to a newer one: [Moving to a new Transmission](#moving-to-a-new-transmission).

Transmission is under the GPL (2 or 3); its text (`docs/gpl-3.0.txt`,
GNU's, from Firefox's tree), the libraries' licences (from Firefox's tree)
and where its source is (`docs/source.txt`) go with it, as Tor's do.

## Google Safe Browsing

The browser checks pages against Google Safe Browsing's lists (unless
turned off in its Settings) through our proxy, `proxy/safebrowsing`: a
Cloudflare Worker (`worker.js`) that passes the browser's two requests (list
updates, `/v5/hashLists:batchGet`, and hash look-ups, `/v5/hashes:search`)
on to Google with our API key. The key stays out of the browser, and Google
sees the proxy, never who's asking. It keeps nothing about who asks: no
logs, no browser headers passed on. It's at
`https://mosaic-safebrowsing.mosaic-browser.workers.dev`, which our defaults
point Firefox's Safe Browsing at
(`mosaic/branding/pref/firefox-branding.js`: the two
`browser.safebrowsing.provider.google5.*URL` prefs).

What it lets through (`worker.js`), in this order:

| Asked | Answer |
|---|---|
| anything but GET | 405 |
| any other path | 404 |
| a query over 16,384 characters | 414 |
| no `GOOGLE_API_KEY` secret set | 503 |
| with an `Origin` header, or `Sec-Fetch-Site` other than `none` (a web page's request) | 403 |
| more than 120 requests a minute from one address | 429, `Retry-After: 60` |
| a parameter other than the browser's (`names`, `version` for updates; `hashPrefixes`, at most 64, for look-ups), or none | 400 |
| the rest | Google's answer, as it came |

List updates are the same for every browser on the same versions of the
lists, so the proxy keeps Google's answer in Workers KV for `CACHE_SECONDS`
and gives it to every browser asking the same: Google is asked once for
them all, not each browser every 30 minutes, which is what the key's quota
(10,000 updates a day) would otherwise run out on, at about 200 browsers
open all day. What's kept is Google's list data, by the lists and versions
asked for; look-ups, which carry the start of the hash of an address
someone's visiting, are never kept. The longer it's kept, the later
browsers hear of a newly listed site: with more quota from Google, it can be
shortened (or 0, for none). Its answers to updates say `X-Mosaic-Cache: hit`
or `miss`. (Each Cloudflare location keeps what it last read from Workers KV
for 30 seconds, so a repeat right after a `miss` can miss too, asking Google
again.)

`wrangler.toml` holds its settings, none of them secret:

- `name = "mosaic-safebrowsing"`, `main = "worker.js"`, `workers_dev = true`
  (the `workers.dev` address only), `preview_urls = false`;
- `[observability] enabled = false`: no request logs kept by Cloudflare;
- `[vars] CACHE_SECONDS = "600"`: how long an update's answer is shared;
- `[[kv_namespaces]]`: the binding `SB_CACHE`, the Workers KV namespace the
  answers are kept in (its id, not a secret);
- `[[ratelimits]]`: the binding `LIMIT`, 120 requests per 60 seconds for one
  address (counted by a hash of it, per Cloudflare location). A browser asks
  a few times an hour, so only someone using up the quota reaches it.

The API is free for non-commercial use only ("not for sale or revenue
generating purposes"); a Mosaic that made money would need Google's paid
Web Risk instead. Its terms also shape the warning page: hedged words,
"Advisory provided by Google" linked to Google's advisory on what Google's
lists flagged (and only that), and a notice that it isn't perfect.

### Setting it up (once)

1. In the Google Cloud console, a project; in it, the **Safe Browsing API**
   enabled, and an API key made under **Credentials**, restricted to that
   API.
2. A Cloudflare account (the free plan is enough: 100,000 requests a day).
3. From `proxy/safebrowsing` (PowerShell; `npx` in Git Bash):

   ```powershell
   cd proxy\safebrowsing
   npx.cmd wrangler login
   npx.cmd wrangler secret put GOOGLE_API_KEY
   npx.cmd wrangler kv namespace create SB_CACHE
   npx.cmd wrangler deploy
   ```

   - `login` opens Cloudflare in the browser to sign in.
   - `secret put` asks for the key and keeps it in Cloudflare, as the
     Worker's secret.
     **This is the only place the key goes**: never in `wrangler.toml`, a
     file, a commit, a chat or a log.
   - `kv namespace create` makes the cache's store and prints its id, for
     `wrangler.toml`'s `[[kv_namespaces]]` (ours is there already).
   - `deploy` prints the proxy's address,
     `https://mosaic-safebrowsing.<account>.workers.dev`.
4. That address in our defaults (`firefox-branding.js`, above), and a build.

### Changing it

- **A new key:** `npx.cmd wrangler secret put GOOGLE_API_KEY` again, from
  `proxy\safebrowsing`. It takes effect at once; browsers already out keep
  working, unchanged.
- **A change to `worker.js` or `wrangler.toml`** (`CACHE_SECONDS`, the
  limit): commit it, then deploy from an up-to-date checkout. The browser
  needs nothing.

  ```powershell
  cd proxy\safebrowsing
  npx.cmd wrangler deploy
  ```

### Checking it

From Git Bash (in PowerShell, type `curl.exe`, not `curl`, which is
Invoke-WebRequest there):

```bash
P=https://mosaic-safebrowsing.mosaic-browser.workers.dev
# An update: 200, and X-Mosaic-Cache: miss, then hit (a second miss can come first: see above)
curl -si "$P/v5/hashLists:batchGet?names=se" | grep -iE "^HTTP|^x-mosaic-cache"
curl -si "$P/v5/hashLists:batchGet?names=se" | grep -iE "^HTTP|^x-mosaic-cache"
# A web page's request: 403
curl -s -o /dev/null -w "%{http_code}\n" -H "Origin: https://example.com" "$P/v5/hashLists:batchGet?names=se"
curl -s -o /dev/null -w "%{http_code}\n" -H "Sec-Fetch-Site: cross-site" "$P/v5/hashLists:batchGet?names=se"
# A parameter the browser doesn't send, or a malformed one: 400
curl -s -o /dev/null -w "%{http_code}\n" "$P/v5/hashLists:batchGet?foo=1"
curl -s -o /dev/null -w "%{http_code}\n" "$P/v5/hashes:search?hashPrefixes=AAAA"
# Another path: 404. POST: 405
curl -s -o /dev/null -w "%{http_code}\n" "$P/"
curl -s -o /dev/null -w "%{http_code}\n" -X POST "$P/v5/hashLists:batchGet?names=se"
```

The rate limit, last (it then refuses your address for the rest of the
minute; the repeated update is answered from the cache, so it costs Google's
quota nothing):

```bash
for i in $(seq 1 130); do curl -s -o /dev/null -w "%{http_code}\n" "$P/v5/hashLists:batchGet?names=se"; done | sort | uniq -c
```

Some `200`s, then `429`s once 120 were reached that minute.

### Google's quota

The key's quota is Google's: 10,000 list updates a day is what it's had.
The cache makes one browser's updates everyone's, but look-ups
(`hashes:search`) aren't cached, and each Cloudflare location asks Google
on its own. See the use, and request an increase, on the Safe Browsing
API's **Quotas** page in the Google Cloud console. **Ask for more before
there are more users**, not once it's run out: past it, Google refuses the
proxy's requests until the quota resets.

## Where things are in our code

`mosaic/` is our code; its README explains the
architecture (how Firefox runs our code, a window's Shell, our pages,
actors, what's kept where, protection, settings). In short:

```
mosaic/
  branding/
    pref/firefox-branding.js   our defaults for Firefox's settings, mosaic.version, the update and Safe Browsing addresses
    *.ico, *.png, *.bmp        icons and installer pictures (made by tools/branding.ps1)
    branding.nsi               the installer's names
  build/                       mozconfig.common, mozconfig.artifact, mozconfig.dev
  installer/                   Setup.cs, Setup.xaml, Uninstall.cs, app.manifest: our installer and uninstaller
  patches/                     our six patches to Firefox (its installer, its launcher of programs, its picture-in-picture)
  tools/                       branding.ps1, the logo
  browser/
    Mosaic.manifest          how Firefox starts our code
    content/
      window/                  a browser window's Shell and its parts (shell.mjs, commands, menus, palette...)
      modules/                 what's the same for every window (Mosaic, Settings, Shields, Passwords, Vault, Updates, Tor...)
        vendor/                bundled libraries (npm run vendor): not edited by hand
      ui/                      the interface drawn in frames, and our pages (ui/pages: settings, new tab, downloads...)
        vendor/                CodeMirror, bundled (npm run vendor -- codemirror): not edited by hand
      actors/                  what runs in web pages' own processes
    locales/<locale>/mosaic/ the interface's text, Fluent files, 26 languages
```

## When something's wrong

- **A build fails with `WinError 4551`, or "An Application Control policy has
  blocked this file"** (on `mozmake.exe`, or a DLL in the build): Windows'
  Smart App Control, on (Windows can turn it on by itself, from evaluation
  mode). Turn it off ([Windows settings](#1-windows-settings)); Defender
  exclusions don't help. The CodeIntegrity log says what it blocked.
- **`node`, `npm`, `git` or `gh` isn't recognized**, just after installing
  it: open a new terminal ([Setting up a new computer](#setting-up-a-new-computer)).
- **`npm` says running scripts is disabled on this system** (PowerShell):
  type `npm.cmd` (and `npx.cmd`), or use Git Bash.
- **"No MozillaBuild at C:\mozilla-build"**: install it there, or set
  `MOZILLABUILD_DIR` to where it is.
- **"No build at ...\firefox.exe"**: build that one first (`npm run build`,
  or `npm run build -- dev`).
- **"No build called faster"**: the build's name comes first:
  `npm run build -- artifact faster`.
- **A change doesn't show**: was the build run after it, and was every window
  of the browser closed before starting it again? A browser that's still
  running (a window on another desktop, say) keeps the old code. For a
  profile outside this folder, start it once with `-purgecaches`.
- **The smoke test can't start: port 2830 or 2832 in use** (`EADDRINUSE`): a test run
  that was stopped left `node scripts/test.js` running, holding its web
  servers' ports. Stop that node process, and only it:

  ```powershell
  Get-NetTCPConnection -LocalPort 2830 -State Listen | Select-Object OwningProcess
  Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.CommandLine -match 'scripts[\\/]test\.js' } | ForEach-Object { Stop-Process -Id $_.ProcessId }
  ```

- **`npm test` says "the build never answered"**: it couldn't reach the
  build it started. Another one may be holding port 2829 (one left running
  by `--keep`, or by a stopped run); or the build doesn't start at all,
  which `npm run run` shows.
- **A build's browser left running** (after a stopped test run, or one
  started by hand), holding its profile or its port: stop the build's own
  processes, and only those. **Never stop the installed Mosaic Browser**
  (`C:\Program Files\Mosaic Browser\mosaic.exe`), which is someone's
  real browser:

  ```powershell
  Get-Process firefox, mosaic -ErrorAction SilentlyContinue | Where-Object { $_.Path -like '*\src\obj-artifact\*' } | Stop-Process
  ```

- **`EPERM` (or `EBUSY`) on `profile-smoke`, or another `profile-*`**: a
  build's browser still has that profile open. Stop it as above, then run
  again.
- **A check fails only in the full run**: timing. Run it alone with
  `--only` (and the checks it builds on), then the full run again
  ([The smoke test](#the-smoke-test)).
- **`npm run sync` stops at a patch**: Firefox changed where that patch
  goes; redo it by hand against the new code
  ([Making or changing a patch](#making-or-changing-a-patch)).
- **A build stops at once, asking for a clobber** ("you can ignore this
  clobber requirement by running: touch ...CLOBBER"): the build folder is
  from before a change that needs it built from nothing. `npm run clobber`
  (`-- dev` for that one), then build again. Profiles aren't in it, so
  nothing of them goes.
- **`npm run package` stops**: it says which check failed: the build isn't
  of the source's version (build again), a translation is wrong
  (`npm run l10n`), a language pack is missing from the zip, the
  uninstaller isn't ours, the installer's payload didn't check out, an
  installer patch lost its no-ping `Return`, or Firefox's source isn't at
  `config.commit`, or lacks one of our patches (`npm run sync`).
- **`npm run sign` says "Run this in a terminal"**: run it in PowerShell or
  Windows Terminal, not where its input isn't a terminal. "Wrong
  passphrase.": it's the passphrase given when the keys were made.
  "SHA256SUMS is for version ...": package again after raising the version.
- **"src/mosaic is there, and isn't the link to mosaic/"** (`npm run
  sync`): something else is at `src/mosaic` (a folder of its own, a clone
  from when our code had a repository of its own). Sync never replaces it,
  since it may hold work: move it away, and run sync again.
- **Firefox's build can't find our code** (`mosaic/moz.build`, a
  mozconfig): `src/mosaic` isn't there. `npm run sync` makes the link.
- **Git warns "LF will be replaced by CRLF" (or the other way)**: harmless.
  The repository keeps LF (`.gitattributes`), so what's committed is LF
  whatever your editor or `core.autocrlf` does, and the scripts run git with
  `core.autocrlf` off for Firefox's checkout. Set your editor to LF to quiet
  it.

## License

Mosaic Browser is under the Mozilla Public License 2.0 ([`LICENSE`](LICENSE)), as
Firefox is: the scripts, the documentation in `docs/` and our code in
`mosaic/` alike. What
it's built from and carries keeps its own license: Firefox (MPL 2.0), the
Tor Project's `tor.exe` (GPL 3.0, its source where `dist/bin/tor/docs` says),
Transmission's `transmission-daemon.exe` (GPL 2 or 3, its source where
`dist/bin/transmission/docs` says),
and the libraries in `mosaic/browser/content/modules/vendor` and
`.../ui/vendor` (their
licenses beside them, or MPL 2.0: `mosaic/README.md`, License).
