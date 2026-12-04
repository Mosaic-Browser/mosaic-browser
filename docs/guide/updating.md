---
description: How Mosaic Browser finds, checks and installs its own updates, and how to turn the check on launch off.
---

# Updating

Mosaic Browser updates itself from its [releases on GitHub](https://github.com/Mosaic-Browser/mosaic-browser/releases). Nothing runs in the background to do it: the browser looks while it's open, and installs only when you say so.

## When it looks

| Setting | When it looks for a newer release |
|---|---|
| **Check for updates on every launch**, on (the default) | 30 seconds after the browser starts, then once a day while it stays open |
| **Check for updates on every launch**, off | 30 seconds after it starts, but only if the last look was a day ago or more; then once a day |
| **Check for updates**, the button | At once |

Both are in **Settings > About**. If a look can't be made (no connection, say), it tries again an hour later.

When there's a newer release, a small popup says so in the window in front. Its button opens Settings > About.

## Installing an update

1. Open **Settings > About**.
2. Choose **Download**. The new installer is downloaded and checked (below).
3. Close your other [profiles](/tabs/profiles), if any are open: an update is refused while another profile of the browser is running.
4. Choose **Install and restart**. The browser closes, the installer puts the new version in place with its progress showing, and Mosaic Browser starts again.

Your tabs, passwords and settings are kept.

You can also update by hand: download the new installer from the releases page and run it. Over an installed copy, it offers **Update**. See [Installing](/guide/installing#installing-over-a-copy-that-s-already-there).

::: warning From 0.8.15 or earlier: update by hand, once
Versions up to 0.8.15 look for updates where the releases used to be, so they don't find newer ones. Download the installer from the [latest release](https://github.com/Mosaic-Browser/mosaic-browser/releases/latest) and run it over your copy. From then on the browser updates itself again.
:::

## How an update is checked

An update is taken only if all of this holds:

1. **The release's checksums are signed by the project.** Each release carries `SHA256SUMS` and `SHA256SUMS.sig`, a signature made with the project's own key. The browser has the project's two public keys built in, and takes a release only if the signature is by one of them.
2. **The checksums are for that very version.** The first line of `SHA256SUMS` names the version, which must be the release's.
3. **The installer matches its checksum.** The downloaded installer is checked against `SHA256SUMS`, and again just before it's run.
4. **It came over https.** A release's files are taken over https only.

So someone who got into the project's GitHub account still couldn't put out an update the browser would take: they'd need the signing key, which isn't kept there.

The checksum guards against a download that didn't arrive whole. The signature guards against a release made by someone else. You can check both yourself: see [Checking the download](/guide/verifying-downloads).

## What's new in each version

**Settings > About** lists every version's release notes, with yours marked. They're looked up from the releases on GitHub as you scroll to them or check for updates, not shipped with the browser, so notes written after your version came out show too.

The same notes are on the [releases page](https://github.com/Mosaic-Browser/mosaic-browser/releases), and there's a summary on [Release notes](/reference/release-notes).

## What's asked of GitHub

The check asks GitHub for the project's latest release, without signing in and without cookies. GitHub sees your IP address and that a Mosaic Browser asked, as it would for any download. See [What the browser connects to](/privacy/what-is-sent).
