---
description: Private tabs and private windows in Mosaic Browser - what they keep and don't, how they differ from sandboxes, and how their downloads and cookies are handled.
---

# Private tabs and windows

A private tab is a [sandbox](/privacy/sandboxes) that starts on a new tab page, and goes a step further: it fills nothing in, and offers to save nothing. Because it's a tab, it can sit right beside a normal one, in the same window or the same split.

## Opening a private tab

| How | What you get |
|---|---|
| Right-click the **+** button > **New private tab** | A private tab |
| Right-click a tab > **Open private tab beside it** | A private tab in a pane beside the tab |
| Right-click a tab > **Make this tab private** | The tab reloads as a private tab, signed out |
| Right-click a link > **Open link in private tab** | The link in a private tab |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd> | A private window |
| The profile menu > **Private window** | A private window |
| The taskbar button's menu | A private tab or a private window |

A private tab shows a mask and a number, in its colour, on its tab, round its pane and in the address bar.

## What a private tab doesn't keep

Everything a sandbox doesn't:

- Its pages aren't kept in history.
- What you type into its forms isn't remembered.
- Its tabs aren't written into the saved session.
- Nothing it loads is cached on disk.
- Everything it kept is wiped when its last tab closes.

And more:

| | A private tab |
|---|---|
| **Saved sign-ins** | Not filled in, as a page loads or from the list under a field |
| **Addresses and cards** | Not filled in |
| **What was typed into forms before** | Not offered |
| **Unlocking the vault** | Its sign-in fields don't ask to |
| **A password, address or card typed there** | Not offered for saving |
| **Two-factor codes** | Not offered |
| **Search suggestions** | Not asked of the search engine as you type |

## Cookies

A private tab's cookies are kept **in memory only**, never in the profile's cookies file or the saved session. They're gone when the tab's sandbox ends.

What its pages store themselves (local storage and the like) is written to the profile while the tab is open, and wiped when it closes.

Its pages get no service workers.

## Downloads

A private tab's downloads are its own, as a private window's are in other browsers:

- Only its own tabs' downloads button, list, sidebar panel and downloads page show them. The downloads page opened from a private tab opens in a tab of its sandbox, and says so.
- Your other tabs' lists never show them.
- They aren't added to your download history.
- **They're never kept to start again later.** One still coming when the browser quits is stopped, and its partial file deleted. Quitting doesn't name it when it asks about downloads in progress.

The files you downloaded stay where you saved them.

## Links that open another app

A link can open another app on your computer: an email address, a video call, a magnet link. You're asked first, as in any tab. **What the app does then isn't private.** It goes online by itself, and may keep a record of what it opened.

A **magnet link** opens a torrent program, and everyone sharing that torrent can see your IP address. In a private tab the question says so.

## Private windows

In a private window, every new tab shares **one private sandbox**: signed in once for all of them, wiped once they've all closed. A mask beside the window's buttons marks it.

Unlike Firefox's private windows, tabs can move in and out. Each keeps its sandbox, or none: a private tab dragged into a normal window is still private, and a normal tab dragged into a private window is still normal.

Links clicked in other apps that open in a private window go into its sandbox.

## Private, or a sandbox?

| | A [sandbox](/privacy/sandboxes) | A private tab |
|---|---|---|
| Sign-ins of its own | Yes | Yes |
| Wiped when it closes | Yes | Yes |
| Fills in saved passwords | Yes | No |
| Cookies in memory only | No | Yes |
| Hides your IP address from sites | No | No |

::: tip What private doesn't mean
A private tab keeps what you do out of this computer's history. It doesn't hide you from the sites you visit, your network or your internet provider: they still see your IP address.
:::

## Extensions in private tabs

By default, extensions are kept out of private tabs. Each can be allowed in on its card on the extensions page. See [Extensions](/browsing/extensions#where-each-extension-runs).

## Blocking an element in a private tab

An element you [block](/privacy/shields#blocking-an-element) in a private tab is hidden in that tab alone, and forgotten when it closes. It isn't added to your own filters.

## Dangerous sites in a private tab

Going on past a [dangerous-site warning](/privacy/dangerous-sites) in a sandbox or a private tab passes the site for that sandbox alone.

## Leaving a private tab

Right-click it and choose **Open in a normal tab**: its page opens again in its place, with your own sign-ins.

## Keys

| Keys | Command |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd> | New private window |

New private tab has no keys to begin with; give it some in [Settings > Keyboard shortcuts](/reference/keyboard-shortcuts).
