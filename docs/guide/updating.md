---
description: How Mosaic Browser finds, checks and installs its own updates, and how to turn the check on launch off.
---

# Updating

Mosaic Browser updates itself from its [releases on GitHub](https://github.com/Mosaic-Browser/mosaic-browser/releases). Nothing runs in the background to do it: the browser looks while it's open, and installs only when you say so. On Linux it tells you of a new version, and you [install it yourself](/guide/linux#updating).

## When it looks

| Setting | When it looks for a newer release |
|---|---|
| **Check for updates on every launch**, on (the default) | 30 seconds after the browser starts, then once a day while it stays open |
| **Check for updates on every launch**, off | 30 seconds after it starts, but only if the last look was a day ago or more; then once a day |
| **Check for updates**, the button | At once |

Both are in **Settings > About**. If a look can't be made (no connection, say), it tries again an hour later.

How you're told depends on the version's number:

| From 1.1.3 to | How you're told |
|---|---|
| 1.2, or 2.0 | With **Check for updates on every launch** on, a small popup in the window in front, whose button opens Settings > About. Tick **Skip this version** in it, and that version isn't brought up again: the next one is. |
| 1.1.4 (a hotfix: the first two numbers stay the same) | No popup: a small button with an arrow at the top of the window, near the minimize button. It opens Settings > About. |

A hotfix of a version you skipped has the button too, not the popup. A version you skipped can still be installed from Settings > About.

::: tip
Hotfixes often bring Firefox's security fixes. When the button's there, it's worth installing soon.
:::

## Installing an update

1. Open **Settings > About**.
2. Choose **Download**. The new installer is downloaded and checked (below).
3. Close your other [profiles](/tabs/profiles), if any are open: an update is refused while another profile of the browser is running.
4. Choose **Install and restart**. The browser closes, the installer puts the new version in place with its progress showing, and Mosaic Browser starts again.

Your tabs, passwords and settings are kept.

You can also update by hand: download the new installer from the releases page and run it. Over an installed copy, it offers **Update**. See [Installing](/guide/installing#installing-over-a-copy-that-s-already-there).

## From 1.1.3 or earlier

Mosaic Browser had private tabs with Tor, and downloaded torrents, up to 1.1.3. Later versions have neither. The first time a later one starts:

| | What happens |
|---|---|
| **Torrents still downloading or seeding** | They stop for good. The browser's list of them is deleted; **the files, and what had come of unfinished ones, stay in the folder you chose** |
| **Torrents that hadn't finished** | What another program needs to go on with them is put in a folder named **Unfinished torrents**, in your downloads folder, and a message says so: see [below](#going-on-with-a-torrent) |
| **[Links from other apps](/privacy/links-from-other-apps)** set to open with Tor | It's set to **Ask each time**, so none opens with your sign-ins by surprise |
| **[Saved splits](/browsing/new-tab-page#saved-splits)** with a Tor tab in them | An empty private tab is in its place. Its address isn't opened, nor asked for its icon |
| **Tor's own data**, and the settings of both | Deleted from your profile |

A **magnet link** now goes to the torrent program you have, once you've said it may open. With none, a message says it needs one. **Onion addresses** don't open: they need [Tor Browser](https://www.torproject.org/).

Right after updating, the taskbar button's menu can still have its two entries for Tor, until Windows shows the new one. Choose one, and Mosaic Browser says that it no longer has Tor, and offers a private tab or window instead. Those don't hide your IP address.

### Going on with a torrent

The **Unfinished torrents** folder has a `.torrent` file for each torrent, and a list, `Unfinished torrents.txt`: each one's name, the folder it was going to, and its `.torrent` file's name. One that hadn't found its files yet has its magnet link there instead.

1. In the folder it was going to, take `.part` off the end of the name of each file that has it. That's how the unfinished ones were marked.
2. Open the `.torrent` file, or the magnet link, in a torrent program, and choose that same folder.
3. If the program doesn't look at what's there by itself, have it check the files. It goes on from what had come.

The folder is yours: delete it once you're done.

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
