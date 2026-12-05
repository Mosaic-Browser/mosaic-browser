---
description: What Mosaic Browser doesn't do yet, or does differently - known limits, with what to do about each.
---

# Known limits

What Mosaic Browser doesn't do yet, or does in a way worth knowing about. If something's wrong that isn't listed here, [open an issue](https://github.com/Mosaic-Browser/mosaic-browser/issues).

## It's young

Mosaic Browser is a young project: its releases before 1.0 were experimental, and its newest features have had less use than its oldest.

- It's built on Firefox's current release, and takes Mozilla's security fixes with each new Firefox version.
- Its own code has been reviewed for security several times. What each review found, and what was fixed, is in the [release notes](/reference/release-notes).

## Windows only

64-bit Windows only. There's no Mac, Linux or phone version, and nothing syncs between computers.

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

## Tor

- **No bridges.** Tor tabs don't work on a network that blocks Tor.
- **A Tor tab isn't Tor Browser.** Tor tabs send everything through Tor, but to a site they look like Firefox on Windows, not like Tor Browser. Tor Browser makes all its users look alike; a Tor tab hides where you are, and does less to hide which browser you are.
- **No calls.** WebRTC is off in Tor tabs.
- **A page can't be translated** in a Tor tab until that language's files are on your computer.

See [Private tabs with Tor](/privacy/tor#a-tor-tab-isn-t-tor-browser).

## Torrents show your IP address

Everyone sharing a torrent can see the IP address of everyone else sharing it. That's how BitTorrent works, and why torrents never start from private or Tor tabs. See [Torrents](/browsing/torrents).

## The installer unpacks in your temporary folder

The installer unpacks into your own temporary folder before Windows asks for an administrator's permission, as Firefox's installer does. A program already running on your Windows account could change what's unpacked there, and so what gets installed. Nothing from outside your account can.

## Tab groups move whole only within a window

A tab group moves as a whole only within its own window. Its tabs can still be dragged to another window one at a time. See [Tab groups](/tabs/tab-groups).

## The camera question has no live preview

When a site asks for your camera, the question lists your cameras by name, but doesn't show a live picture from one before you allow it. (Sharing a screen or window does show what you're about to share.) See [Screen sharing](/browsing/screen-sharing).

## Extensions

- Firefox extensions work; Chrome's don't.
- Extensions are kept out of private and Tor tabs until you allow each one in. See [Extensions](/browsing/extensions#where-each-extension-runs).

## No sync, no accounts

There's no Mosaic Browser account and no Firefox account. Nothing is synced between computers; to move, see [Your data on this computer](/reference/your-data#moving-to-another-computer).

## Coming from a very old version

A vault from before 0.7.12 can't be opened by this version. See [Release notes](/reference/release-notes#coming-from-an-older-version).
