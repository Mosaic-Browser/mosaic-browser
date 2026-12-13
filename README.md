# Mosaic Browser

A browser for Windows, built on Firefox for heavy multitasking and for security.

**[Download the latest release](https://github.com/Mosaic-Browser/mosaic-browser/releases/latest)** · **[Read the documentation](https://mosaic-browser.github.io/mosaic-browser/)** · [Release notes](https://mosaic-browser.github.io/mosaic-browser/reference/release-notes)

This repository is the whole project: its releases, its documentation (the site's pages are in [`docs/`](docs)) and its source, which is open ([Building it](#building-it)).

## What it does

Each of these has a page of its own in the documentation.

### Many pages at once

- [Splits](https://mosaic-browser.github.io/mosaic-browser/tabs/splits): any tab becomes panes beside and above one another, each with its own tabs and address bar. Drag a tab or a link onto a page to split it.
- [Tab groups](https://mosaic-browser.github.io/mosaic-browser/tabs/tab-groups), [workspaces](https://mosaic-browser.github.io/mosaic-browser/tabs/workspaces), and [profiles](https://mosaic-browser.github.io/mosaic-browser/tabs/profiles): keep tabs together, switch between sets of them, or keep work and home accounts apart.
- [Resting tabs](https://mosaic-browser.github.io/mosaic-browser/tabs/resting-tabs) give their memory back to Windows while you're elsewhere.
- [Peek at a link](https://mosaic-browser.github.io/mosaic-browser/tabs/peek) without leaving the page, [find in all open tabs](https://mosaic-browser.github.io/mosaic-browser/tabs/find), and [the command palette](https://mosaic-browser.github.io/mosaic-browser/tabs/command-palette) (Ctrl+K), with every command.
- [The sidebar](https://mosaic-browser.github.io/mosaic-browser/tabs/sidebar): bookmarks, history, notes, sites pinned apart from your tabs, and [panels you write yourself](https://mosaic-browser.github.io/mosaic-browser/tabs/custom-panels).
- [A volume for each tab](https://mosaic-browser.github.io/mosaic-browser/tabs/sound-and-media), media controls for every tab with sound, and [picture-in-picture](https://mosaic-browser.github.io/mosaic-browser/tabs/picture-in-picture).

### Privacy and security

- [Sandboxes](https://mosaic-browser.github.io/mosaic-browser/privacy/sandboxes): tabs with sign-ins of their own, wiped when they close, or kept for a second account.
- [Private tabs](https://mosaic-browser.github.io/mosaic-browser/privacy/private-tabs) right beside normal ones, and [private tabs with Tor](https://mosaic-browser.github.io/mosaic-browser/privacy/tor), Tor included.
- [Shields](https://mosaic-browser.github.io/mosaic-browser/privacy/shields) block ads, trackers and cookie notices, from [65 filter lists you choose](https://mosaic-browser.github.io/mosaic-browser/privacy/filter-lists) and your own filters.
- [Tracking protection](https://mosaic-browser.github.io/mosaic-browser/privacy/tracking-protection), [fingerprinting protection](https://mosaic-browser.github.io/mosaic-browser/privacy/fingerprinting), [dangerous sites stopped](https://mosaic-browser.github.io/mosaic-browser/privacy/dangerous-sites), and [secure DNS and HTTPS only](https://mosaic-browser.github.io/mosaic-browser/privacy/connections).
- [Nothing about you is sent to Mozilla](https://mosaic-browser.github.io/mosaic-browser/privacy/what-is-sent): no telemetry, studies or crash reports, and no sponsored tiles or AI chat.

### Passwords, addresses and cards

- [Kept in a vault on this computer](https://mosaic-browser.github.io/mosaic-browser/passwords/), encrypted with your primary password: no sync, no account, no cloud.
- [Windows Hello and a recovery key](https://mosaic-browser.github.io/mosaic-browser/passwords/unlocking) to unlock it, and [two-factor codes](https://mosaic-browser.github.io/mosaic-browser/passwords/two-factor-codes) made by the vault.

### Everyday browsing

- [The address bar](https://mosaic-browser.github.io/mosaic-browser/browsing/address-bar), [the new tab page](https://mosaic-browser.github.io/mosaic-browser/browsing/new-tab-page), [bookmarks](https://mosaic-browser.github.io/mosaic-browser/browsing/bookmarks) and the bookmarks bar, and [history](https://mosaic-browser.github.io/mosaic-browser/browsing/history).
- [Downloads](https://mosaic-browser.github.io/mosaic-browser/browsing/downloads) (risky ones held back), [torrents](https://mosaic-browser.github.io/mosaic-browser/browsing/torrents), and [extensions](https://mosaic-browser.github.io/mosaic-browser/browsing/extensions) from addons.mozilla.org.
- [Screenshots and other tools](https://mosaic-browser.github.io/mosaic-browser/browsing/tools), [sharing your screen](https://mosaic-browser.github.io/mosaic-browser/browsing/screen-sharing), [26 languages](https://mosaic-browser.github.io/mosaic-browser/browsing/languages), and [light, dark and your accent colour](https://mosaic-browser.github.io/mosaic-browser/browsing/appearance).
- [Gaming mode](https://mosaic-browser.github.io/mosaic-browser/browsing/gaming-mode): while a game runs, the browser makes way for it, within limits you set on its processor, memory, graphics card and network use.

Every setting is in [Settings](https://mosaic-browser.github.io/mosaic-browser/reference/settings), every key in [Keyboard shortcuts](https://mosaic-browser.github.io/mosaic-browser/reference/keyboard-shortcuts), and what the browser keeps on your computer in [Your data on this computer](https://mosaic-browser.github.io/mosaic-browser/reference/your-data).

## Installing

Download `mosaic-browser-<Firefox version>.en-US.win64.installer.exe` from the [latest release](https://github.com/Mosaic-Browser/mosaic-browser/releases/latest) and run it. The installer isn't code-signed yet, so Windows SmartScreen says it "protected your PC": choose **More info**, then **Run anyway**. It installs in `C:\Program Files\Mosaic Browser`.

The browser tells you when a newer release is out, and takes only one signed with the project's key. See [Installing](https://mosaic-browser.github.io/mosaic-browser/guide/installing), [Checking the download](https://mosaic-browser.github.io/mosaic-browser/guide/verifying-downloads), [Updating](https://mosaic-browser.github.io/mosaic-browser/guide/updating) and [Uninstalling](https://mosaic-browser.github.io/mosaic-browser/guide/uninstalling).

## Known limits

Windows only, 64-bit, and not code-signed yet. Mosaic Browser is young, and its translations haven't been read through by native speakers yet: if something's wrong, [open an issue](https://github.com/Mosaic-Browser/mosaic-browser/issues). The rest are in [Known limits](https://mosaic-browser.github.io/mosaic-browser/reference/known-limits).

## Building it

Mosaic Browser is open source. Its own code is in [`mosaic/`](mosaic) ([its README](mosaic/README.md) is the guide to it), and the scripts that fetch Firefox, put that code in it, build, test and package it are in [`scripts/`](scripts). [`BUILDING.md`](BUILDING.md) is the full guide, step by step: setting up a computer, the first build, the tests, moving to a new Firefox, and making a release.

## Licenses

Mosaic Browser's own code is under the Mozilla Public License 2.0 ([`LICENSE`](LICENSE)), as is [Firefox](https://www.firefox.com/), which it's built on. It ships Tor and Transmission unchanged (GNU GPL) and a few other open-source parts: [Licenses](https://mosaic-browser.github.io/mosaic-browser/reference/licenses) lists each one, its license and where its source is.
