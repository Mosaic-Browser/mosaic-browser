---
description: Mosaic Browser's releases - the latest version, which Firefox it's built on, how versions are numbered, and how a release is made trustworthy.
---

# Release notes

Each release's full notes are on [GitHub's releases page](https://github.com/Mosaic-Browser/mosaic-browser/releases), and inside the browser: Settings > About > **What's new in each version**. This page is the short history.

## The latest version

**1.2.1**, on Firefox 162.0.2. To see which version you have: Settings > About.

An installed copy finds a new release when it starts (or at once: Settings > About > **Check for updates**). See [Updating](/guide/updating).

It has no private tabs with Tor and doesn't download torrents, as versions up to 1.1.3 did. What happens to yours: [Updating from 1.1.3 or earlier](/guide/updating#from-1-1-3-or-earlier).

## 1.2

| Version | Date | Firefox | What changed |
|---|---|---|---|
| 1.2.1 | 2027-01-01 | 162.0.2 | With **Hide Referer from third parties** on, as it is at Maximum, services that answer only a site they know, such as the search on SteamDB, are told the site again, never the page: see [What Hide Referer leaves alone](/privacy/tracking-protection#what-hide-referer-leaves-alone). Every tracking parameter your [filter lists](/privacy/filter-lists) name comes off an address, where some could be left on. A large background picture on the [new tab page](/browsing/new-tab-page) takes much less memory. |
| 1.2 | 2026-12-28 | 162.0.2 | It runs on Arch Linux and what's made from it, such as CachyOS: see [On Linux](/guide/linux). [AI agents](/browsing/ai-agents): Claude, or another program that speaks MCP, can read and use your tabs, as far as you allow each one; off until you turn it on. [Gaming mode](/browsing/gaming-mode) stays on when it turns on by itself, where it turned off again at once, and a program that's running can be chosen for its lists. A new version can be skipped, and a hotfix is told of by a button alone: see [Updating](/guide/updating). |

## 1.1

| Version | Date | Firefox | What changed |
|---|---|---|---|
| 1.1.4 | 2026-12-25 | 162.0.2 | No more private tabs with Tor, and no more torrent downloads. What you had of them is cleared as the new version first starts, and torrents that hadn't finished can go on in another program: see [Updating from 1.1.3 or earlier](/guide/updating#from-1-1-3-or-earlier). A magnet link opens the torrent program you have, once you've said it may; in a [private tab](/privacy/private-tabs), the question says what that gives away. |
| 1.1.3 | 2026-12-23 | 162.0.2 | Spaces typed in a question's box just as it opens (a new tab group's name, say) are no longer lost. A name, title or web address too long to fit keeps its beginning, whichever way it's written and the interface runs: see [Right to left](/browsing/languages#right-to-left). On the [History page](/browsing/history), the site stays in view beside a long title. |
| 1.1.2 | 2026-12-23 | 162.0.2 | Firefox 162.0.2, with its fixes: tabs that crashed on some sites, pages left blank after a link was followed, and Hebrew and Arabic text with its letters reversed on some sites. A new tab opened with Ctrl+T just as a new window shows keeps its own page. A [custom panel](/tabs/custom-panels) you save starts again as it should. What a site can measure of how your computer processes sound differs properly from site to site: see [Fingerprinting](/privacy/fingerprinting). Tor turned off while it's still starting stops. Newer domain endings are known. |
| 1.1.1 | 2026-12-16 | 162.0.1 | Firefox 162.0.1, with its security fix, rated high, and its fix for a freeze of up to 30 seconds after starting. A profile kept outside your own Windows folder is kept from Tor and the torrents' service. A picture-in-picture window opened before its video has a size takes the video's shape once it has. Newer domain endings are known. |
| 1.1 | 2026-12-13 | 162.0 | Gaming mode: while a game runs, the browser makes way for it, within limits you set on its processor, memory, graphics card and network use. It turns on by itself when a game fills the screen, or for programs you list, and its button in the tab strip and its sidebar panel show what the browser uses. See [Gaming mode](/browsing/gaming-mode). Firefox's notification bars, across the top of a page, are no longer see-through. A window is put back as it was after a video in a frame from another site leaves full screen. Newer domain endings are known. |

## 1.0

| Version | Date | Firefox | What changed |
|---|---|---|---|
| 1.0.3 | 2026-12-09 | 162.0 | A bookmark right-clicked in one of the bookmarks bar's menus, or an extension in the extensions list, has its own menu over the one it's in, which stays open: see [Bookmarks](/browsing/bookmarks#the-bookmarks-bar) and [Extensions](/browsing/extensions#an-extension-s-right-click-menu). A loop between the toolbar and Firefox's translations, which logged errors over and over, is fixed. |
| 1.0.2 | 2026-12-09 | 162.0 | Firefox 162.0, Tor 16.0.4 and Transmission 4.1.5, with their security fixes. In the bookmarks bar's menus, the middle button opens a bookmark in a tab behind, and a right-click gives it its own menu: see [Bookmarks](/browsing/bookmarks#the-bookmarks-bar). A saved split's name is changed in its edit dialog. |
| 1.0.1 | 2026-12-07 | 161.0.1 | Torrents can download only: Settings > Downloads > Torrents > **Download only**. |
| 1.0 | 2026-12-05 | 161.0.1 | The first release: everything this documentation describes. |

## How versions are numbered

- A version is numbers with dots between them: 1.0, then 1.0.1 or 1.1. A later release always has the higher number, and that's how the browser knows a release is newer than the copy you have.
- Each release says which **Firefox** it's built on. A new Firefox version brings Mozilla's security fixes with it.

## How releases are made trustworthy

- Each release has a `SHA256SUMS` file, and `SHA256SUMS.sig`: its signature, made with the project's own key.
- The browser takes an update only if its checksums are signed with that key, for that very version.

See [Checking a download](/guide/verifying-downloads) and [Updating](/guide/updating#how-an-update-is-checked).
