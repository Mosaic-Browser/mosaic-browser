---
description: Mosaic Browser on Arch Linux, CachyOS and others made from Arch - installing, updating and removing it, and what's different from Windows.
---

# On Linux

From version 1.2, Mosaic Browser runs on 64-bit **Arch Linux** and what's made from it, such as **CachyOS** and EndeavourOS. There's no package for other kinds of Linux.

It's the same browser as on Windows, but for [what's different](#what-s-different) below. The rest of this documentation is written for Windows.

::: info New on Linux
It's been used on CachyOS with KDE Plasma (Wayland), and hardly anywhere else yet. If something's wrong on yours, [open an issue](https://github.com/Mosaic-Browser/mosaic-browser/issues), and say which desktop you have.
:::

## Installing

1. Download `mosaic-browser-<version>-1-x86_64.pkg.tar.zst` from the [latest release](https://github.com/Mosaic-Browser/mosaic-browser/releases/latest).
2. [Check it](/guide/verifying-downloads), if you like. pacman can't: the project's signature is on the release's checksums, not on the package.
3. In a terminal, in the folder it's in, with its own version in the name:

```bash
sudo pacman -U mosaic-browser-1.2.1-1-x86_64.pkg.tar.zst
```

It's then in your desktop's menu as **Mosaic Browser**, and in a terminal as `mosaic-browser`. The browser itself is in `/opt/mosaic-browser`.

## Updating

The browser looks for a new version as it does [on Windows](/guide/updating#when-it-looks), takes only one [signed by the project](/guide/updating#how-an-update-is-checked), and tells you of it in the same ways. Installing it is yours to do:

1. In **Settings > About**, choose **What's new**. It opens the release's page.
2. Download the new package and install it with `pacman -U`, as above. Your tabs, passwords and settings are kept.
3. Close the browser and start it again.

::: warning Your system's updates don't bring it
`pacman -Syu` doesn't update Mosaic Browser: it isn't in Arch's or CachyOS's own packages. New versions often have Firefox's security fixes, so install them soon.
:::

## Removing it

```bash
sudo pacman -R mosaic-browser
```

That leaves your data, for when you install it again. To delete that too, delete the folder `.mosaic-browser` in your home folder: it has every profile's tabs, bookmarks, settings and passwords. (What it keeps of pages, to open them faster, is in `.cache/mosaic-browser`.) It can't be undone, so [make a backup](/passwords/managing#backups) of any passwords you might want.

## What's different

| | On Linux |
|---|---|
| **[Windows Hello](/passwords/unlocking#windows-hello)** | There's none: unlock your passwords with your primary password or recovery key |
| **[Locking when the computer's idle](/passwords/unlocking#when-it-locks)** | Only GNOME, and desktops on X11, say when the computer's idle. Elsewhere, KDE Plasma on Wayland included, it counts from when you last used the browser |
| **[Gaming mode](/browsing/gaming-mode) turning on by itself** | It knows a game by how it was started: by Steam, or with Proton. Add any other to **Programs it always turns on for**. Full screen or not makes no difference, as the browser isn't told what other programs show |
| **[Gaming mode](/browsing/gaming-mode#your-own-programs)'s Choose a running program…** | It lists the programs that use the graphics card, not those with a window open |
| **[Gaming mode](/browsing/gaming-mode#what-it-does)'s Let the game draw first** | It isn't there: Linux has no such priority on the graphics card |
| **Dragging a window's only tab** | With another window open, it drags the tab, to put into that window. Move the window by the empty part of its tab strip. With no other window open, it moves the window |
| **Where a new window opens** | Your desktop decides |
| **[Your data](/reference/your-data)** | In `.mosaic-browser`, in your home folder |
