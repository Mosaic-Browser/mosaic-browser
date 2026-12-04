---
description: Windows in Mosaic Browser - normal, private, Tor and sandbox windows, moving tabs between them, sites' pop-up windows, and quitting.
---

# Windows and pop-ups

## Kinds of window

| Window | Its new tabs | Open it with |
|---|---|---|
| **A normal window** | Normal tabs | <kbd>Ctrl</kbd>+<kbd>N</kbd> |
| **A private window** | All share one private sandbox: signed in once for all of them, wiped once they've closed | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd>, or the profile menu's **Private window** |
| **A private window with Tor** | All share one private sandbox that goes through Tor | The command palette: **New private window with Tor** |
| **A sandbox window** | Each gets a sandbox of its own | The command palette: **New sandbox window** |

A mask or a box beside the window's buttons says which kind a window is. Point at it for what that means.

See [Private tabs and windows](/privacy/private-tabs), [Private tabs with Tor](/privacy/tor) and [Sandboxes](/privacy/sandboxes) for what each keeps and wipes.

## Tabs move between windows

Unlike Firefox's private windows, tabs can move in and out of private, Tor and sandbox windows as between any windows. Each tab keeps its sandbox, or none:

- A private tab dragged into a normal window is still private there.
- A normal tab dragged into a private window is still a normal tab.

Drag a tab into another window's strip to move it, or out of the window to give it a window of its own. See [The tab strip](/tabs/tab-strip#dragging-tabs).

## Workspaces and profiles

- A window's tabs can be kept in named sets, [workspaces](/tabs/workspaces), with the strip showing one at a time.
- Each [profile](/tabs/profiles) has windows of its own, and with two or more profiles, each but the first has its own taskbar button.

## Closing and reopening a window

Closing a window closes its tabs. <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> opens the last closed window again, with its splits, tab groups and workspaces. The History page lists closed windows too. See [Closed tabs and saved sessions](/tabs/sessions).

To keep a window's tabs for later, save it as a session first.

## Sites' pop-up windows

A site's pop-up window (a "Sign in with Google" window, say) is a Mosaic Browser window too, with:

- The browser's own title bar, and its one tab.
- A slim toolbar: the page's address, with back, forward and reload, and the site's lock and [site menu](/privacy/site-settings).
- The size the site asked for.

The address is there to read, not to type over: you can always see which site the pop-up is really on.

It has no new tab button, sidebar or other buttons. A new tab, one of the browser's own pages, or a link opened from a pop-up goes to your main window. Dragging its tab moves it into a window like any tab.

### Blocked pop-ups

Pop-ups a page opens by itself stay blocked until you allow a site's. When one is blocked, the address bar offers it: open that pop-up once, or **Always allow pop-ups** on the site. The same choice is in the site menu, under **Pop-ups and redirects**.

## Full screen

A page's full screen (a video's) fills the screen, and a notice says how to leave: press <kbd>Esc</kbd>, or press and hold it on a site that uses Esc itself.

With [video sandboxing](/tabs/picture-in-picture#video-sandboxing), full screen fills only the tab's pane.

The command palette's menu has **Full screen** for the whole window, beside the zoom controls.

## The sharing bar

While a site shares your screen, a window, your camera or your microphone, a small bar stays on top of everything, saying what's shared and with which site. See [Sharing your screen](/browsing/screen-sharing).

## Quitting

<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Q</kbd>, or **Exit** in the menu, closes every window of the profile.

If anything is still downloading, torrents included, the browser asks first: **Keep downloading** or **Quit anyway**. A private tab's download isn't named there, and is stopped as the browser quits, its partial file deleted.

With **Continue where you left off**, your windows and tabs come back the next time.

## Keys

| Keys | Command |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>N</kbd> | New window |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>N</kbd> | New private window |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> | Reopen closed tab (or window) |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Q</kbd> | Exit |

New window, new private window and exit are always the browser's: a page can't take those keys.
