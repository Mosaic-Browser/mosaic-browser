---
description: Downloads in Mosaic Browser - the downloads button, list and page, where files go, which downloads are held back and why, and downloads in private tabs.
---

# Downloads

## The downloads button

The downloads button, on the toolbar, shows a download's progress as it comes. Click it for a list of your recent downloads.

It shows once you've downloaded something. To have it there always, turn on **Always show the downloads button** in Settings > General > Toolbar, or choose **Always show in toolbar** in its list.

When a file is waiting for you to keep it, the button says so.

### Its list

Each recent download, with its progress, size and time left. Click one to open it. Each has, as applies:

| Action | What it does |
|---|---|
| **Show in folder** | Opens its folder with the file selected |
| **Pause**, **Resume**, **Cancel** | While it's coming |
| **Try again** | For one that failed or was cancelled |
| **Keep** / **Delete** | For a file that's [held back](#downloads-held-back) |
| **Download anyway** | For one that was blocked |
| **Delete file (to the Recycle Bin)** | Deletes the file itself |
| **Remove from list** | Takes it off the list. The file stays. |

At the bottom: **Show all downloads** and **Open Downloads folder**.

## The downloads page

<kbd>Ctrl</kbd>+<kbd>J</kbd> opens the downloads page: everything you've downloaded, by day, searchable.

It has everything the button's list has, and:

- **Copy link**: the address a file came from.
- **Open folder**: your downloads folder.
- **Clear all**: clears the whole list. Your files stay where they are.
- For [torrents](/browsing/torrents), their **Details**.

## The sidebar's panel

The [sidebar](/tabs/sidebar)'s **Downloads** panel shows your downloads as they come, beside the page.

## Where files go

**Settings > Downloads**:

| Setting | What it does |
|---|---|
| **Location** | The folder downloads are saved to. **Open** opens it; **Change…** chooses another. |
| **Back to the Downloads folder** | **Reset** saves to your own Downloads folder again |
| **Ask where to save each file** | Asks each time, instead of saving straight to the location above |
| **Download history** | Opens the downloads page |

A folder on another computer (a network share, `\\server\share`) can't be used: Windows would sign in to it with your password. Choose a folder on this computer, or a share with a drive letter.

## Downloads held back

Some downloads wait for you to **Keep** or **Delete** them before they count as downloaded:

| Held back | Why |
|---|---|
| **Files that can run code** | Programs, installers, scripts, shortcuts, disk images, Office files with macros, and the like: "This type of file can harm your computer" |
| **A web page or picture a site downloaded by itself** | An HTML or SVG file opened from your disk can run scripts with more reach than it had on the web. One you asked for (by clicking, within a few seconds) isn't held. |
| **Anything that came over plain http** | "Downloaded insecurely: it could have been changed" on the way |

A held-back file:

- **Isn't in its place under its own name** until you keep it.
- **Is deleted when the browser closes**, if you never kept it.

### What isn't held back

What you save yourself with **Save link as…**, **Save image as…** and the like is kept as you saved it: you chose its name and where it goes.

### Nothing is sent to Google

Firefox asks Google about programs it doesn't know. Mosaic Browser never sends anything about a download to anyone. Holding risky kinds of file back for you to decide is what it does instead.

A download can still be marked **"Possibly malware: Google Safe Browsing flags where it came from"** when the site it came from is on Google's lists, which are [checked on your computer](/privacy/dangerous-sites#google-safe-browsing).

### A page that downloads several files

A page that tries to download several files by itself is blocked after the first: "Blocked: the page tried to download several files". **Download anyway** lets one through.

## Downloads in private and Tor tabs

A [private tab](/privacy/private-tabs)'s downloads are its own:

- Only its own tabs' downloads button, list, sidebar panel and downloads page show them. That page is titled "Downloads in Private 1", and says: only what's downloaded in its tabs, kept apart from your other downloads.
- Your other tabs' lists never show them.
- They leave the list once the private tab's last tab closes. **The files stay where they were saved.**
- **One still coming when the browser quits is stopped, and its partial file deleted.** Private tabs don't come back, so their downloads aren't kept to start again.

A plain [sandbox](/privacy/sandboxes)'s downloads aren't added to your download history, and leave the downloads list as the sandbox ends.

## Quitting while downloading

Quitting while anything is still downloading asks first:

| Button | What happens |
|---|---|
| **Keep downloading** | The browser stays open |
| **Quit anyway** | Ordinary downloads stop, and can be tried again from the downloads page. Torrents pick up where they left off when you open the browser again. Private tabs' downloads stop, and aren't kept. |

The same question comes before restarting for an update.

## Other protections

- **Downloads are kept out of Windows' recent files and Jump Lists.**
- **Windows' mark that a file came from the internet** is put on downloads, as in Firefox, so Windows and other programs treat them with care.
- **PDFs open in the browser**, and their own scripts aren't run.

## Messages

| Message | Meaning |
|---|---|
| **Cancelled** | You cancelled it. Click to try again. |
| **Failed** | It didn't finish; it says why, where it knows. Try again. |
| **Deleted or moved** | The file isn't where it was saved any more |
| **Blocked** | The page tried to download several files |

## Keys

| Keys | Command |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>J</kbd> | Downloads |
