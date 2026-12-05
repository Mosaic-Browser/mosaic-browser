---
description: Mosaic Browser's release history - what each version added, changed and fixed, which Firefox it's built on, and what to do when coming from an older version.
---

# Release notes

Each release's full notes are on [GitHub's releases page](https://github.com/Mosaic-Browser/mosaic-browser/releases), and inside the browser: Settings > About > **What's new in each version**. This page is the short history. (Versions up to 0.8.15 were released from an earlier repository, no longer used: what they changed is summed up below.)

## The latest version

**1.0**, on Firefox 161.0.1. To see which version you have: Settings > About.

An installed copy finds a new release when it starts (or at once: Settings > About > **Check for updates**). See [Updating](/guide/updating).

## Coming from an older version

::: warning From 0.8.15 or earlier: update by hand, once
Versions up to 0.8.15 look for updates where the releases used to be, so they don't find newer ones. Download the installer from the [latest release](https://github.com/Mosaic-Browser/mosaic-browser/releases/latest) and run it over your copy: it offers **Update**, and keeps your profile. From then on the browser updates itself again.
:::

::: warning From 0.7.11 or earlier: export your passwords first
Since 0.7.12 the password vault is made anew. **Before updating**, open the Passwords page, unlock it, and **export your passwords to a CSV file** (a vault backup won't do). After updating, set a new primary password on the Passwords page and import that CSV file.

Your old vault is kept in your profile as `passwords.vault.before-0.7.12`, but this version can't open it.

Already on 0.7.12 or later: nothing to do.
:::

::: tip From 0.7.22 or earlier, with Windows Hello
Since 0.7.23 Windows Hello unlocking is set up a safer way, so the old setup is switched off. Unlock once with your primary password, then turn Windows Hello on again on the Passwords page (Windows asks twice).
:::

Everything else moves over by itself, whatever version you're coming from: run the new installer over your copy, and it keeps your profile.

## 1.0

The first release from the project's one home: its code, its documentation and its releases are all at [Mosaic-Browser/mosaic-browser](https://github.com/Mosaic-Browser/mosaic-browser).

| Version | Date | Firefox | What changed |
|---|---|---|---|
| 1.0 | 2026-12-05 | 161.0.1 | **A peek stays with its tab**: switch to another tab and the card is there when you come back; each pane of a split can have its own. **Peek in a split**: a link's peek opens over the pane it's in, or over the whole split (Settings > Tabs and panes). **The print dialog in Mosaic's own look.** No sliver of the page underneath at the ends of a peek's bar. |

## 0.8

Links dragged out of pages, media controls, secure DNS providers, and security fixes.

| Version | Date | Firefox | What changed |
|---|---|---|---|
| 0.8.15 | 2026-12-04 | 161.0.1 | **Security fixes from a review of the browser's own code**: a filter list you add can't put script of its own into pages; a filter list's server, or a site's icon, can't be used to reach your own network; Tor picks its own port; the torrent service's password is off its command line; started by a link from another app, the browser opens web links, files and mail links only; a release's files are taken over https only; uninstalling with "Also delete my data" can't be led elsewhere by a link. Also: the selected tab's contents are level with the other tabs'; a screenshot saved from a private or sandboxed tab no longer takes other downloads with it. |
| 0.8.14 | 2026-12-03 | 161.0.1 | Mozilla's fixes in Firefox 161.0.1. A newer list of domain endings for the ad blocker. |
| 0.8.13 | 2026-12-02 | 161.0 | Facebook videos and reels load with Hide Referer on. No more "Sorry. We're having trouble getting your pages back." The question where a link from another app opens stays until you answer it. |
| 0.8.12 | 2026-12-01 | 161.0 | **46 secure DNS providers** to choose from, or your own; **Ping** and a **DNSSEC** check for each. Cloudflare Security is the default in a new profile. |
| 0.8.11 | 2026-11-30 | 161.0 | A site's own ad blocking filters, on its page in Site settings. Dragging a tab while a page loads no longer lags. |
| 0.8.10 | 2026-11-28 | 161.0 | **A screenshot button**, if you want one; screenshots in the browser's own look. Facebook videos and reels play. Sites stop taking you for a bot. |
| 0.8.9 | 2026-11-26 | 161.0 | **Firefox 161.0**, with Mozilla's security fixes; a newer Tor. Windows' taskbar no longer stays in front of a full-screen window. |
| 0.8.8 | 2026-11-20 | 160.0.1 | **Turn the sidebar off.** Move or remove the media controls and the sidebar's icons with a right-click. Reddit's pictures open as pictures. |
| 0.8.7 | 2026-11-19 | 160.0.1 | Copy link, in a peek. |
| 0.8.6 | 2026-11-19 | 160.0.1 | **Media controls. Keep extensions off a site. Choose where links from other apps open.** |
| 0.8.5 | 2026-11-18 | 160.0.1 | Using a site in a private or Tor tab no longer signs you out of it in your other tabs. |
| 0.8.4 | 2026-11-17 | 160.0.1 | Firefox 160.0.1: tabs no longer crash on some sites. |
| 0.8.3 | 2026-11-17 | 160.0 | **Ad blocking on YouTube works.** A page's ad-blocking rules are in place before its own scripts start. Blocking trackers under a site's own name holds pages up much less. |
| 0.8.2 | 2026-11-16 | 160.0 | Shortcuts on the new tab page can be dragged out, like any link. Fingerprinting protection fixes: sites can no longer tell Mosaic Browser from Firefox by it; Off is really off. |
| 0.8.1 | 2026-11-16 | 160.0 | The address bar keeps its caret when the window goes away and comes back. |
| 0.8 | 2026-11-16 | 160.0 | **Drag a link out of a page to open it beside it.** Rounds off the 0.7 releases. |

## 0.7

Profiles and tab groups, the rename all the way through, the new vault, and two security reviews.

| Version | Date | Firefox | What changed |
|---|---|---|---|
| 0.7.31 | 2026-11-15 | 160.0 | No more Do Not Track. Strict fingerprinting protection looks like ordinary Firefox. |
| 0.7.30 | 2026-11-15 | 160.0 | Signed in to Google, then signed out of YouTube: fixed. Far less of the graphics card's memory used. A stricter password strength meter. |
| 0.7.29 | 2026-11-14 | 160.0 | The ad blocker reads addresses with a newer library. |
| 0.7.28 | 2026-11-14 | 160.0 | **Find in all open tabs. Peek at a link. Saved sandboxes.** Every match in a page, listed. The welcome tour shows everything. |
| 0.7.27 | 2026-11-14 | 160.0 | A pane's bar shows itself when a tab opens in it. The new tab page's opening animation can be turned off. |
| 0.7.26 | 2026-11-14 | 160.0 | Security: Windows Hello no longer opens an old copy of your passwords; the uninstaller, run as an administrator or as another account. Bugs found in a review of the code fixed. |
| 0.7.25 | 2026-11-14 | 160.0 | **Drag a tab onto the page to split it. The address bar completes what you type.** Choose where a tab opened from another goes. |
| 0.7.24 | 2026-11-13 | 160.0 | **Trackers hiding behind a site's own name are blocked.** Web pages get the editing keys first. Fixes from a second security review. |
| 0.7.23 | 2026-11-11 | 160.0 | The security review's lower-risk findings fixed. Windows Hello set up a safer way. |
| 0.7.22 | 2026-11-11 | 160.0 | The security review's medium-risk findings fixed: translating, custom panels, updates, the installer. |
| 0.7.21 | 2026-11-11 | 160.0 | The security review's most serious findings fixed: links stay in their tab's sandbox; saves from a sandbox are that sandbox's; extensions kept out of private and Tor tabs stay out; filter lists you add can't run trusted scripts. |
| 0.7.20 | 2026-11-11 | 160.0 | **Firefox 160.0**; a newer Tor. Speech recognition is off. |
| 0.7.19 | 2026-11-09 | 159.0.1 | **The bookmarks bar.** |
| 0.7.18 | 2026-11-09 | 159.0.1 | **Private windows with Tor.** The taskbar button's jump list. |
| 0.7.17 | 2026-11-09 | 159.0.1 | New private tab with Tor. |
| 0.7.14 to 0.7.16 | 2026-11-09 | 159.0.1 | Rest the tab you're on; keep resting tabs asleep. Open links, pictures and videos more ways. Highlight all, in find. Fixes to the tab strip and tab previews. |
| 0.7.13 | 2026-11-09 | 159.0.1 | The ad-blocking engine and Argon2 updated. |
| 0.7.12 | 2026-11-08 | 159.0.1 | **The password vault is made anew** (see above). Everything else moves over by itself. |
| 0.7.11 | 2026-11-08 | 159.0.1 | Mosaic Browser all the way through: the program is `mosaic.exe`. |
| 0.7.8 to 0.7.10 | 2026-11-08 | 159.0.1 | **Tor and the torrent engine run locked down.** Pictures from the web are opened in a sandbox. Filter lists you add must come over https. |
| 0.7.6, 0.7.7 | 2026-11-07 | 159.0.1 | **Filter lists, all in one place. Your security level, in Settings. Tracking protection.** Picture-in-picture at any size, in the browser's look. |
| 0.7.4, 0.7.5 | 2026-11-07 | 159.0.1 | Check for updates on every launch. Tor brought up to date. |
| 0.7.2, 0.7.3 | 2026-11-07 | 159.0.1 | **Fixes for everything a review of the whole browser found**: private, Tor and sandbox tabs leave less behind; magnet links ask first; prompts can't be faked; the installer and uninstaller hardened. Follows Windows' language. |
| 0.7.1 | 2026-11-06 | 159.0.1 | What's new in each version, in About. Each profile on a taskbar button of its own. |
| 0.7 | 2026-11-06 | 159.0.1 | **Profiles. Tab groups.** Which profile opens a link. More tabs than fit. |

## 0.6

| Version | Date | Firefox | What changed |
|---|---|---|---|
| 0.6.2 | 2026-11-06 | 159.0.1 | Signing in while your passwords are locked. No more offers to save what's already saved. |
| 0.6.1 | 2026-11-06 | 159.0.1 | **How protected to be, on first start.** Fingerprinting protection can be turned off. A fuller welcome tour. |
| 0.6 | 2026-11-06 | 159.0.1 | **26 languages. Google Safe Browsing.** Custom panels' editor and API. More kinds of ad-blocking filter. Faster. |

## 0.5

| Version | Date | Firefox | What changed |
|---|---|---|---|
| 0.5.1 | 2026-10-31 | 159.0 | **Custom panels. Workspaces. Video sandboxing. Two-factor codes in the vault.** Ad blocking you can tune: your own lists and filters, blocking an element. Recently closed and saved sessions. Each site's cookies and data. **Updates must be signed.** |
| 0.5 | 2026-10-30 | 159.0 | On Firefox 159.0. |

## 0.4 and before

| Version | Date | Firefox | What changed |
|---|---|---|---|
| 0.4.9 | 2026-10-26 | 158.0.1 | Pages no longer go blank. |
| 0.4.8 | 2026-10-25 | 158.0.1 | Uninstalling works. |
| 0.4.7 | 2026-10-25 | 158.0.1 | Picture-in-picture from a video's, and a tab's, right-click menu. |
| 0.4.6 | 2026-10-25 | 158.0.1 | **Torrents, in your downloads.** Private and Tor tabs keep their downloads to themselves, fill nothing in and save nothing. Quitting while something's downloading asks first. |
| 0.4.5 | 2026-10-25 | 158.0.1 | **Project B is now Mosaic Browser.** |
| 0.4.1 to 0.4.4 | 2026-10-24, 25 | 158.0.1 | Pick a sign-in instead of having it filled in. Downloads aren't reported to Google. A safer installer. A screen or window is shared only once you've picked it. |
| 0.4 | 2026-10-24 | 158.0.1 | Our own uninstaller. Choose which camera, microphone or speakers. A new screen-sharing picker, and sharing bar. |
| 0.3 | 2026-10-24 | 158.0.1 | A new installer. **Updates install themselves. Keyboard shortcuts are yours to change.** |
| 0.2b | 2026-10-24 | 158.0.1 | The earliest release still published: tabs in groups and splits, sandboxes and private tabs, resting tabs, the sidebar, the command palette, the new tab page, the encrypted vault, extensions, a welcome tour. |

## How versions are numbered

- **The first two numbers** (1.0, 0.8) mark a run of releases; **the third** (0.8.15) counts the releases within it.
- Each release says which **Firefox** it's built on. A new Firefox version brings Mozilla's security fixes with it.

## How releases are made trustworthy

- Each release has a `SHA256SUMS` file, and from 0.5.1 on, `SHA256SUMS.sig`: its signature, made with the project's own key.
- The browser takes an update only if its checksums are signed with that key, for that very version.

See [Checking a download](/guide/verifying-downloads) and [Updating](/guide/updating#how-an-update-is-checked).
