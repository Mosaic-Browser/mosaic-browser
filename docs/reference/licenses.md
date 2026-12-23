---
description: The licenses of Mosaic Browser and of everything it's built on and ships with - Firefox, Tor, Transmission, the ad-blocking engine and the libraries.
---

# Licenses

Mosaic Browser is free and open-source software. Its own code is under the **Mozilla Public License 2.0**, as Firefox's is.

## Mosaic Browser

| | What it is | License |
|---|---|---|
| **Mosaic Browser's own code** | The interface and everything behind it, the installer, and its changes to Firefox | [Mozilla Public License 2.0](https://www.mozilla.org/MPL/2.0/) |
| **What builds it** | The scripts that fetch Firefox, put Mosaic Browser's code in it, and build, test and package it; and these pages | Mozilla Public License 2.0 |

All of it is in one repository, [github.com/Mosaic-Browser/mosaic-browser](https://github.com/Mosaic-Browser/mosaic-browser), which also says how to build the browser from source, step by step ([`BUILDING.md`](https://github.com/Mosaic-Browser/mosaic-browser/blob/master/BUILDING.md)).

## Firefox

Mosaic Browser is built on [Firefox](https://www.firefox.com/), and is Firefox itself underneath: its engine, its networking, its security, its extensions.

| | License | Source |
|---|---|---|
| **Firefox** (Mozilla) | Mozilla Public License 2.0 | [github.com/mozilla-firefox/firefox](https://github.com/mozilla-firefox/firefox) |

Each release says which Firefox version it's built on. See [Release notes](/reference/release-notes).

::: tip Not Mozilla's
Mosaic Browser isn't made, endorsed or supported by Mozilla. Firefox is a trademark of the Mozilla Foundation.
:::

## Programs that ship with it

Two programs come inside the installer and run as programs of their own, each unchanged from its makers' own build:

| Program | What it's for | License | Source |
|---|---|---|---|
| **Tor** (`tor.exe`), by the Tor Project | [Private tabs with Tor](/privacy/tor) | GNU General Public License 3.0 | [dist.torproject.org](https://dist.torproject.org/) |
| **Transmission** (`transmission-daemon.exe`) | [Torrents](/browsing/torrents) | GNU General Public License | [transmission/transmission](https://github.com/transmission/transmission) on GitHub |

Transmission comes with the libraries it needs:

| Library | License |
|---|---|
| **curl** | curl license |
| **OpenSSL** | Apache License 2.0 |
| **zlib** | zlib license |

### Where their licenses are

In the folder Mosaic Browser is installed in (`C:\Program Files\Mosaic Browser`, unless you chose another):

| Folder | What's in it |
|---|---|
| `tor\docs` | Tor's licenses, and where its source is |
| `transmission\docs` | Transmission's and its libraries' licenses, and where their source is |

## Libraries built into the browser

| Library | What it's for | License |
|---|---|---|
| [**Ghostery's ad-blocking engine**](https://github.com/ghostery/adblocker) (@ghostery/adblocker) | [Shields](/privacy/shields): matching pages and requests against the filter lists | Mozilla Public License 2.0 |
| [**tldts**](https://github.com/remusao/tldts) | Telling a site's name from its address | MIT |
| [**hash-wasm**](https://github.com/Daninet/hash-wasm)'s Argon2 | Making the vault's key from your primary password. See [How the vault is protected](/passwords/how-its-protected). | MIT |
| [**zxcvbn-ts**](https://github.com/zxcvbn-ts/zxcvbn) | The password strength meter | MIT |
| [**CodeMirror**](https://codemirror.net) | The code editor for [custom panels](/tabs/custom-panels) | MIT |

zxcvbn-ts's word lists come from Mark Burnett's list of common passwords (public domain), the EFF's diceware word list (CC BY 4.0) and OpenSubtitles' word frequencies via OPUS (ODC-BY).

## Filter lists

The ad blocker's [filter lists](/privacy/filter-lists) aren't part of the browser: they're downloaded from the people who make them, and kept up to date. Each has a license of its own, which its **Homepage** (beside the list in Settings > Ad blocking) gives.

The scriptlets the lists call on (uBlock Origin's small scripts that undo ads in a page) aren't shipped either. They're uBlock Origin's own (GNU General Public License 3.0), downloaded once as Ghostery's engine packages them, and checked against a hash kept in the browser.

## Services it uses

Nothing here is licensed software, but for completeness: what the browser connects to, and whose service each is, is in [What the browser connects to](/privacy/what-is-sent).

## Languages

Firefox's own text in each language comes from Mozilla's language packs (Mozilla Public License 2.0). Mosaic Browser's own text was translated from the English. See [Languages](/browsing/languages).

## This documentation

These pages are part of the project (they're in [`docs/`](https://github.com/Mosaic-Browser/mosaic-browser/tree/master/docs) of its repository, under the same license), and describe the browser as its latest release is. Corrections are welcome: [open an issue](https://github.com/Mosaic-Browser/mosaic-browser/issues).
