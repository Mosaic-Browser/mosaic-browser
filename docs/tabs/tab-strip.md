---
description: The tab strip in Mosaic Browser - previews, dragging, pinning, where new tabs go, scrolling, and the keys for moving between tabs.
---

# The tab strip

The tab strip runs along the top of the window. Each entry in it is a single tab or a [split](/tabs/splits), side by side.

## Going to a tab

- **Click it.** A tab is selected once it's clicked, not as it's pressed, so a tab you drag doesn't come to the front first.
- <kbd>Ctrl</kbd>+<kbd>1</kbd> to <kbd>Ctrl</kbd>+<kbd>8</kbd> go to the strip's first eight entries; <kbd>Ctrl</kbd>+<kbd>9</kbd> goes to its last.
- <kbd>Ctrl</kbd>+<kbd>Tab</kbd> or <kbd>Ctrl</kbd>+<kbd>PageDown</kbd> goes to the next tab; <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Tab</kbd> or <kbd>Ctrl</kbd>+<kbd>PageUp</kbd> to the previous one.
- The sidebar's **Tabs** panel lists every window's tabs, searchable: see [The sidebar](/tabs/sidebar).

With [workspaces](/tabs/workspaces), these keys stay within the workspace in front.

## Tab previews

Point at a tab for a picture of its page, its title and address, and how much memory it's using. Where tabs share memory, it says with how many others.

While you point, the tab's page is drawn ahead, so going to it shows it at once.

A resting tab's preview says **Hibernating** (with how much is still in memory, the rest on disk) or **Sleeping** (it loads again when you open it). A split's shows how many panes and tabs it has. See [Resting tabs](/tabs/resting-tabs).

## New tabs

| How | Opens |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>T</kbd>, or the **+** button | A new tab |
| Right-click the **+** button | **New tab**, **New private tab**, **New private tab with Tor**, **New sandbox tab** |
| Right-click an empty part of the strip | New tabs and windows, and the window's own Minimize, Maximize or Restore, and Close window |

A new tab opens on the [new tab page](/browsing/new-tab-page). Typing there goes straight into the address bar.

### Where a tab opened from another goes

A link opened in a new tab goes where you choose in **Settings > Tabs and panes > Tabs opened from a tab**:

| Choice | Where it goes |
|---|---|
| **After it, in the order opened** (to begin with) | After the tab it came from, and after those that tab opened just before: three links opened one after another stay in that order. |
| **Right after it, newest first** | Directly after the tab it came from, each new one before the last. |
| **At the end of the tab strip** | Last. |

A link opened from a tab in a [tab group](/tabs/tab-groups) joins its group.

## Dragging tabs

Drag a tab:

- **Along the strip**, to reorder it.
- **Into a split's pane**, to add it to that pane's tabs, or onto a split's entry in the strip.
- **Onto the page in front**, to split it: the tab takes the half at the edge you let go nearest. See [Splits](/tabs/splits#dragging-a-tab-onto-a-page).
- **Into another window's strip**, to move it there.
- **Out of the window**, to give it a window of its own.
- **In among a tab group's tabs**, to add it to the group; out of them to take it out.

A tab keeps its [sandbox](/privacy/sandboxes) wherever it's dragged, into a private or sandbox window too.

## Pinning

Right-click a tab and choose **Pin tab** (**Pin split** for a split). A pinned tab is kept small, showing only its icon, at the start of the strip. **Unpin tab** puts it back.

Pinned tabs never [rest](/tabs/resting-tabs).

## Closing tabs

| How | Closes |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>W</kbd> or <kbd>Ctrl</kbd>+<kbd>F4</kbd>, or the tab's × | The tab |
| Right-click a tab > **Close other tabs** | Every other tab |
| Right-click a tab > **Close tabs to the left** / **Close tabs to the right** | The tabs on that side of it |
| Right-click a tab > **Close all tabs** | All of them |
| A split's × | The split and all its tabs |

<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> reopens the last closed tab, or a whole closed window. See [Closed tabs and saved sessions](/tabs/sessions).

## When there are more tabs than fit

The strip scrolls sideways: turn the mouse wheel over it. It fades out at an end that has more tabs beyond.

## What a tab shows

| Mark | Meaning |
|---|---|
| A ring turning round its icon | Its page is loading |
| A speaker | It's playing sound. Click to mute; turn the wheel over it for its volume. See [Sound and media controls](/tabs/sound-and-media). |
| A box and a number, in a colour | It's in a [sandbox](/privacy/sandboxes) |
| A mask and a number | It's a [private tab](/privacy/private-tabs), or one with [Tor](/privacy/tor) |
| A letter in a colour | It's in a [saved sandbox](/privacy/sandboxes#saved-sandboxes): the first letter of its name |
| A tint, under a label | It's in a [tab group](/tabs/tab-groups) |
| Blurred, with **Wake up** | It's [resting](/tabs/resting-tabs) |

## The window's buttons

At the end of the strip, beside the window's own Minimize, Maximize and Close:

- **Your profile's avatar**, a round button that opens the [profiles](/tabs/profiles) menu.
- **The media controls**, three moving bars, there while any tab has sound. See [Sound and media controls](/tabs/sound-and-media).
- **A mask or a box**, in a private, Tor or sandbox [window](/tabs/windows), saying which it is.
- **Restart to update**, once an update has been downloaded. See [Updating](/guide/updating).

At the start of the strip, once there are two or more [workspaces](/tabs/workspaces), a pill shows the one in front and switches between them.

## A tab's right-click menu

Right-click a tab for everything that can be done with it: see [Right-click menus](/tabs/right-click-menus#a-tab).

## Keys

| Keys | Command |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>T</kbd> | New tab |
| <kbd>Ctrl</kbd>+<kbd>W</kbd>, <kbd>Ctrl</kbd>+<kbd>F4</kbd> | Close tab |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> | Reopen closed tab (or window) |
| <kbd>Ctrl</kbd>+<kbd>1</kbd> to <kbd>Ctrl</kbd>+<kbd>8</kbd> | Go to tab 1 to 8 |
| <kbd>Ctrl</kbd>+<kbd>9</kbd> | Go to the last tab |
| <kbd>Ctrl</kbd>+<kbd>Tab</kbd>, <kbd>Ctrl</kbd>+<kbd>PageDown</kbd> | Next tab |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Tab</kbd>, <kbd>Ctrl</kbd>+<kbd>PageUp</kbd> | Previous tab |

New tab, close tab, reopen closed tab, and next and previous tab are always the browser's: a page can't take those keys.
