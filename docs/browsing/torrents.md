---
description: Torrents in Mosaic Browser - magnet links and .torrent files among your downloads, choosing files, seeding and speed limits, and how the torrent engine is confined.
---

# Torrents

Torrents download among your other downloads: in the same downloads button, list, page and sidebar panel. There's no separate program to install.

## Starting one

- Click a **magnet link**, or
- download or open a **`.torrent` file**.

**Every torrent asks before it starts**: "Download this torrent? example.com wants to download 'Name' as a torrent. Everyone sharing it can see your computer's IP address as soon as it starts looking for its files."

::: warning Torrents show your IP address
That's how BitTorrent works: everyone sharing a torrent can see the address of everyone else sharing it. A VPN changes which address they see; a private tab or Tor doesn't help, which is why torrents never start from those.
:::

## Choosing files

Once the torrent's files are known, a torrent with several files asks which you want:

- Each file with its size, and a tick box. **All files** ticks or unticks them all.
- How much is chosen, of how much in all.
- **Save in**: where it goes, with **Change folder…**
- **Download** starts it.

You can still tick or untick files later, on the downloads page.

## A torrent's row

In the downloads list, a torrent shows where it's at:

| It says | Meaning |
|---|---|
| **Torrent · finding peers…** | Looking for others who have it |
| **Choose which of its files to download** | Waiting for you |
| **Checking** | Checking what's already on disk |
| Progress, speed, time left, peers | Downloading |
| **Paused** | |
| **Seeding · ↑ 1.2 GB** | Downloaded, and sharing with others |
| **1.4 GB · Torrent** | Done |

Its actions: **Choose files**, **Pause**, **Resume**, **Cancel**, **Stop seeding**, **Show in folder**, **Remove from list**.

## Details

On the downloads page (<kbd>Ctrl</kbd>+<kbd>J</kbd>), **Details** opens the rest under a torrent's row:

| | |
|---|---|
| **Downloaded** | How much, and what share of it |
| **Download speed**, **Upload speed**, **Time left** | |
| **Uploaded** | How much you've shared, and the ratio of shared to downloaded |
| **Peers** | How many are connected, sending to you, and getting from you |
| **Available** | How much of it the peers you can see have between them |
| **Size** | And how much of it you chose |
| **Pieces** | |
| **Wasted** | Data that failed its checks and was thrown away |
| **Location** | Where its files are |
| **Added**, **Completed**, **Created** | Dates, and what made the torrent |
| **Comment** | The torrent's own |
| **Private** | Whether it takes peers only from its trackers |
| **Hash** | The torrent's identifier |

Then:

- **Files**: each file's progress. Untick one to skip it; tick a skipped one to download it.
- **Trackers**: each tracker, with how many are seeding and downloading.

More actions there: **Copy magnet link**, **Delete files**.

## Seeding and speed limits

**Settings > Downloads > Torrents**:

| Setting | Choices |
|---|---|
| **Download only** | On or off; off to start with. On: nothing is uploaded to others, while a torrent downloads or after |
| **Keep sharing after downloading** | **Until as much is shared as downloaded** · **No, stop once it's downloaded** · **Until I stop it** |
| **Download speed** | The most torrents may download at, together; or **No limit** |
| **Upload speed** | The most torrents may share at, together; or **No limit** |

Seeding means others download from you while it's on, and see your IP address. **Stop seeding** on a torrent's row stops it for that one.

### Download only

With **Download only** on, nothing of a torrent is uploaded to anyone: not while it downloads, and not after. A torrent is done as soon as it's all there, and never shows **Seeding**. One that was seeding when you turned it on stops at once.

**Keep sharing after downloading** and **Upload speed** leave the page while it's on: there's nothing for them to set. **Download speed** stays.

Two things it doesn't change:

- **Downloads can be slower.** In BitTorrent, others downloading a torrent give more to those who upload to them.
- **Your IP address is still seen** by everyone sharing the torrent while it downloads: your computer still connects to theirs to ask for its pieces.

## Never in private or Tor tabs

A magnet link or torrent file opened in a [private](/privacy/private-tabs) or [Tor](/privacy/tor) tab doesn't start: "Torrents don't download in private tabs. Everyone sharing a torrent can see your computer's IP address, and BitTorrent can give it away even through Tor. To download it, open the link in a normal tab."

## Quitting

Torrents pick up where they left off when you open the browser again. Quitting while one is downloading asks first, as for any download.

## The torrent engine

Torrents are downloaded by **Transmission**, a well-known open-source torrent program. Its background service ships with the browser and runs as a program of its own, started when you first need it.

### How it's confined

It runs locked down:

- **It reaches the folders it downloads into, and its own folder.**
- **Not your profile, not your other files, and not the browser's memory.**

A profile you keep outside your user folder, on a second drive, say, is in a folder other programs may read, so the browser has that folder refuse the service before starting it.

If it can't be started with less access than the browser has, it isn't started at all. The browser says so, rather than run it unconfined. That includes a profile on a drive that can't refuse a program anything, such as a USB stick formatted FAT or exFAT.

A folder the engine can't be given is refused: choose another.

### What it is

Transmission's own Windows build, unchanged: only its background service and the libraries it needs (curl, OpenSSL, zlib). Its licenses and where its source is are in `transmission\docs`, in the folder the browser is installed in. See [Licenses](/reference/licenses).

## Where things are kept

- **A torrent's files**: where you chose to save them.
- **Each torrent's state** (what's done, what's chosen): in a `torrents` folder in your profile, while it's downloading, paused or seeding.

Uninstalling with **Also delete my data** deletes your torrents' list and their progress. The downloaded files stay.

## If torrents don't work

| Message | What to do |
|---|---|
| **Torrents can't be downloaded: this copy doesn't have its torrent engine** | Install Mosaic Browser again, which puts it back |
| **The torrent engine couldn't be started with less access than the browser has** | It never runs without that. See [Troubleshooting](/reference/troubleshooting). |
| **The torrent engine can't be given "folder"** | Choose another folder to save in |
| **That isn't a torrent** | The file or link isn't a valid torrent |
| Stuck at **finding peers…** | No one is sharing it right now, or your network blocks BitTorrent |
