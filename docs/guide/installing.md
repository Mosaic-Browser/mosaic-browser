---
description: How to download and install Mosaic Browser on Windows, what the installer does, and how to get past the SmartScreen warning.
---

# Installing

## Download

Get the installer from the [latest release](https://github.com/Mosaic-Browser/mosaic-browser/releases/latest) on GitHub. Each release has three files:

| File | What it is |
|---|---|
| `mosaic-browser-<Firefox version>.en-US.win64.installer.exe` | The installer. This is the one to download and run. |
| `SHA256SUMS` | The installer's checksum, to [check the download](/guide/verifying-downloads) against. |
| `SHA256SUMS.sig` | The project's signature on `SHA256SUMS`. |

The installer is named after the Firefox version it's built on, not Mosaic Browser's own version. `en-US` in the name is the language it starts in; the other [25 languages](/browsing/languages) are inside it.

## Run it

1. Run the installer.
2. Windows SmartScreen says it **"protected your PC"**, because the installer isn't code-signed yet. Choose **More info**, then **Run anyway**.
3. In the installer's window, choose **Install**.
4. Windows asks for an administrator's permission, which installing in Program Files needs. Say yes.
5. When it's done, choose **Open Mosaic Browser**.

::: tip Not sure the file is the real one?
The SmartScreen warning says only that Windows doesn't know the publisher. To make sure the file is the project's own, [check its checksum and signature](/guide/verifying-downloads) before you run it.
:::

## What it installs

- The browser, as **Mosaic Browser**, in `C:\Program Files\Mosaic Browser`. The program is `mosaic.exe`.
- A Start menu entry and a desktop shortcut.
- An uninstaller, listed in Windows' Installed apps.

It installs no background service and no update agent: the browser looks for updates itself, while it's running ([Updating](/guide/updating)).

## Options

**Options**, in the installer's window, lets you:

- **Choose another folder.** A folder that doesn't need an administrator's permission can be installed to without one.
- **Leave out the desktop shortcut.**

## Pinning it to the taskbar

Windows doesn't let an installer pin a program to the taskbar. To pin it yourself, open Mosaic Browser, right-click its button on the taskbar and choose **Pin to taskbar**.

With more than one [profile](/tabs/profiles), each profile but your first has a taskbar button of its own, which can be pinned the same way.

## Installing over a copy that's already there

Run over a copy that's installed already, the installer offers **Update** in place of Install. It keeps your profile: your tabs, passwords and settings.

A copy that was installed as Project B (before 0.4.5) is updated where it is, and its shortcuts take the new name.

::: warning Coming from 0.7.11 or earlier
The password vault was made anew in 0.7.12, and a vault from before can't be opened by later versions. Before updating from 0.7.11 or earlier, open the **Passwords** page, unlock it, and **export your passwords to a CSV file**. After updating, set a new primary password and import that file. See [The Passwords page](/passwords/managing#importing).
:::

## How the installer protects itself

The installer is run from your Downloads folder, where a site could have left a file of its own. Two things keep such a file from being loaded when you run it:

- What you download is a small self-extracting stub. It unpacks the real installer into a new folder of its own and runs it there, so nothing sitting beside it in Downloads is read.
- The installer loads Windows' own system files only from Windows' folder.

One limit remains, the same as Firefox's installer has: everything is unpacked into your own temporary folder before Windows asks for an administrator's permission. A program already running on your Windows account could change what's unpacked there, and so what gets installed. Nothing from outside your account can. See [Known limits](/reference/known-limits).

## Next

- [The first start](/guide/first-start): choosing a security level, the welcome tour, and bringing your bookmarks and passwords over from another browser.
