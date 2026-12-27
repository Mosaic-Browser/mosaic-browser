---
description: What Mosaic Browser doesn't do yet, or does differently - known limits, with what to do about each.
---

# Known limits

What Mosaic Browser doesn't do yet, or does in a way worth knowing about. If something's wrong that isn't listed here, [open an issue](https://github.com/Mosaic-Browser/mosaic-browser/issues).

## It's young

Mosaic Browser is a young project: 1.0 is its first release, and it hasn't had many users yet. Many of its features have had little use beyond the project's own tests.

- It's built on Firefox's current release, and takes Mozilla's security fixes with each new Firefox version.
- Its own code was reviewed for security several times before this release.

## Windows and Arch Linux only

64-bit Windows, and 64-bit Arch Linux and what's made from it, such as CachyOS. There's no Mac or phone version and no package for other kinds of Linux, and nothing syncs between computers.

A few things aren't there, or work differently, on Linux: see [what's different](/guide/linux#what-s-different).

## Not code-signed

The installer isn't code-signed yet, so Windows SmartScreen warns before running it ("Windows protected your PC"). Choose **More info**, then **Run anyway**.

What you can check instead: every release has checksums signed with the project's own key, and the browser checks that signature itself before it takes an update. See [Checking a download](/guide/verifying-downloads).

::: details On a computer with Smart App Control
Smart App Control, on Windows 11 computers that have it on, can block programs that aren't signed, and has no way to make an exception for one program. Where it blocks Mosaic Browser, that can't be got round until the browser is code-signed.
:::

## Translations haven't been reviewed

The 25 languages other than English were translated by AI, and haven't been read through by native speakers yet. If something reads wrong, [open an issue](https://github.com/Mosaic-Browser/mosaic-browser/issues). See [Languages](/browsing/languages).

## Maximum can break things

At **Maximum**, the security level a new profile starts on:

| | Why | What to do |
|---|---|---|
| **A few sites may not work properly** | More filter lists, strict fingerprinting protection, third-party cookies deleted after two days | Put shields down for the site, or choose **Balanced** |
| **Public Wi-Fi sign-in pages won't open** | Secure DNS never falls back to your computer's own, which those pages rely on | Turn off **Never fall back to your computer's DNS** in Settings > Privacy and security, sign in, and turn it back on. Or choose **Balanced**. |

See [Security levels](/privacy/#security-levels) and [Troubleshooting](/reference/troubleshooting).

## Protected video doesn't play until you allow it

Netflix, Disney+, Spotify and other protected streaming need DRM, which is off to begin with. The site asks the first time, or turn on **Play protected content (DRM)** in Settings > Privacy and security.

Nothing is downloaded from Google (Widevine) or Cisco (OpenH264) before you allow it.

## Notifications only while a site is open

A site's notifications come only while it's open in a tab. Sites can't wake up in the background to notify you once their tabs are closed.

## No Tor, and no torrents

- **Onion addresses don't open.** They need Tor: use [Tor Browser](https://www.torproject.org/).
- **Torrents aren't downloaded by the browser.** A magnet link goes to the torrent program you have (with none, a message says it needs one), and a `.torrent` file is downloaded as any file is.

Versions up to 1.1.3 had both: see [Updating](/guide/updating#from-1-1-3-or-earlier).

## The installer unpacks in your temporary folder

The installer unpacks into your own temporary folder before Windows asks for an administrator's permission, as Firefox's installer does. A program already running on your Windows account could change what's unpacked there, and so what gets installed. Nothing from outside your account can.

## Tab groups move whole only within a window

A tab group moves as a whole only within its own window. Its tabs can still be dragged to another window one at a time. See [Tab groups](/tabs/tab-groups).

## The camera question has no live preview

When a site asks for your camera, the question lists your cameras by name, but doesn't show a live picture from one before you allow it. (Sharing a screen or window does show what you're about to share.) See [Screen sharing](/browsing/screen-sharing).

## Extensions

- Firefox extensions work; Chrome's don't.
- Extensions are kept out of private tabs until you allow each one in. See [Extensions](/browsing/extensions#where-each-extension-runs).

## No sync, no accounts

There's no Mosaic Browser account and no Firefox account. Nothing is synced between computers; to move, see [Your data on this computer](/reference/your-data#moving-to-another-computer).