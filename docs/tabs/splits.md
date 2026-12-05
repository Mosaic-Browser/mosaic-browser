---
description: Splits in Mosaic Browser - panes side by side and above one another, each with its own tabs and address bar; how to make, resize, fill, save and close them.
---

# Splits

Any tab can become a **split**: panes beside and above one another, as many as you like, each with its own tabs and its own address bar. A split takes one place in the tab strip, so you can have several splits and single tabs side by side there, and switch between them as between tabs.

## Making a split

| How | What happens |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>\\</kbd> | Splits the pane you're in to the right. |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>\\</kbd> | Splits it downwards. |
| The split button on the toolbar | Splits to the right. Rest the pointer on it for [snap layouts](#snap-layouts). |
| Drag a tab onto a page | The tab goes in a new pane at the side of the page you let go nearest. |
| Drag a link out of a page | The link opens in a new pane at the edge you let go near. |
| Right-click a link, picture or video | **Open link in split view**, then **Right**, **Left**, **Top** or **Bottom**. |
| Right-click a tab | **Open sandboxed copy beside it**, **Open private tab beside it** or **Open private tab with Tor beside it**. See [Sandboxes](/privacy/sandboxes). |

A new pane slides and fades in from the side it's split off to. A pane that's closed slides out the other way, as the others take its room.

### Dragging a tab onto a page

Drag a tab from the strip down onto the page in front. As you drag, a preview shows the half it will take: left, right, top or bottom, whichever edge you're nearest. A corner goes to the nearer edge. Let go, and the page is split, with the tab in the new pane.

In a split, the same works on each pane: near one of a pane's edges, the tab gets a new pane there. On the middle of a pane, it joins that pane's own tabs.

### Dragging a link out of a page

A link dragged out of a page does the same as a tab: near the edge of a page, it opens in a new pane there. This works for a bookmark, a shortcut on the new tab page, and a link dragged in from another program too.

- In a split, onto the **middle of a pane**: it opens as a new tab in that pane.
- Onto the **tab strip**, or a pane's row of tabs: it opens as a tab where you let it go.
- A link opens in the [sandbox](/privacy/sandboxes) of the page it came from.

Where the page under the pointer takes the drag itself (a text field, or a site's own drag and drop), the drag is the page's.

## Snap layouts

Snap layouts lay a split out in one go, and fill its spaces from your other tabs.

Rest the pointer on the toolbar's split button, or choose **Snap layouts…** in the [command palette](/tabs/command-palette). They're offered for a tab that isn't split yet.

| Layout | Panes |
|---|---|
| **Two columns** | Two, side by side |
| **Wide and narrow** | Two, the first wider |
| **Three columns** | Three, side by side |
| **One large, two stacked** | One large, with two above one another beside it |
| **Four quarters** | Four |
| **Top and bottom** | Two, one above the other |

1. Choose a layout, and the space in it where the tab you're on goes.
2. For each other space, choose one of your other tabs, or **Keep new tab** to leave a new tab page there.

## Each pane's bar

Every pane has a bar of its own, with its tabs and its own address bar. In a split, the window's toolbar is folded away, and each pane's bar does its work.

- **It slides in** when you point at the pane's top edge, and away again when you move off.
- **Pin it** to keep it in view: its pin button, **Keep this bar visible** in the pane's menu, or <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd>. **Auto-hide this bar** lets it slide away again.
- **It shows itself** for a couple of seconds when a link opens in a new tab in the pane, so you see the tab arrive, and for a moment when the pane's page goes to another site, to show the address.

The bar has the pane's tabs, a **+** for a new tab in the pane, back, forward and reload, the address bar with the [site menu](/privacy/site-settings), and buttons to split the pane side by side, split it top and bottom, and close it, with a menu for the rest.

In a narrow pane, the address bar keeps its room, and the other buttons move into the pane's menu, where they work as they did.

### A pane's tabs

Each pane has tabs of its own. With many, they shrink to fit, or scroll instead if you turn on **Scrollable tabs in split panes** in Settings > Tabs and panes.

With scrollable tabs on, the mouse wheel scrolls the pane's tabs. To turn a tab's [volume](/tabs/sound-and-media) with the wheel there, hold the key chosen in **Key for the volume** (<kbd>Ctrl</kbd>, <kbd>Shift</kbd> or <kbd>Alt</kbd>) over its sound icon.

## Moving between panes

- **The pane under the pointer takes the focus.** Point at a pane and type: the keys go to it.
- <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>←</kbd> <kbd>→</kbd> <kbd>↑</kbd> <kbd>↓</kbd> move to the pane to the left, to the right, above and below.

## Resizing panes

Drag the border between two panes to resize them. **Make panes equal size**, in the command palette, evens them all out.

Panes keep at least 280×200 pixels where there's room. A split that would make a pane smaller than that isn't made, and the browser says so: "No room to split this pane side by side", or "top and bottom".

## Closing a pane

<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>W</kbd>, or the pane's close button, closes the pane **and its tabs**. The other panes take its room. A split left with one pane is a single tab again.

To close a whole split, close it from the tab strip: its entry's close button says **Close split and all its tabs**.

<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> brings a closed tab back, and a whole closed window with its splits. See [Closed tabs and saved sessions](/tabs/sessions).

## A split in the tab strip

A split is one entry in the [tab strip](/tabs/tab-strip). It can be:

- **Pinned** (**Pin split**), to keep it at the start of the strip.
- **Dragged** to reorder it, into another window, or out into a window of its own.
- **Put in a [tab group](/tabs/tab-groups)**, or moved to another [workspace](/tabs/workspaces).
- **Pointed at** for a picture of it, with how many panes and tabs it has.

## Saving a split

Right-click a split in the strip and choose **Save split to new tab page**. It's kept on the [new tab page](/browsing/new-tab-page), to open again later in one go.

A saved split remembers which of its tabs were sandboxed or private, and which shared a sandbox, but not what was kept in them. They open again in fresh sandboxes, signed out, and the split's card shows them with their marks.

## Video in a split

With **video sandboxing**, a video going full screen fills only its pane, not the whole screen, so the rest of the split stays in view. Turn it on for every tab in a split in Settings > Tabs and panes (**Sandbox videos by default in split tabs**), or for one pane from its bar. See [Picture-in-picture and video](/tabs/picture-in-picture).

## The bookmarks bar and the sidebar in a split

- The [bookmarks bar](/browsing/bookmarks) is put away with the toolbar while a split is in front.
- The [sidebar](/tabs/sidebar)'s button sits in the split's top corner, the pane there bending round it. Turn that off in Settings > Sidebar (**Its button in a split's corner**) and the panes keep their corners.

## Settings for splits

In **Settings > Tabs and panes**, under **Split panes**:

| Setting | What it does |
|---|---|
| **Scrollable tabs in split panes** | A pane's tabs scroll, instead of shrinking to fit. |
| **Key for the volume** | The key to hold so the wheel turns a tab's volume instead of scrolling the pane's tabs. |
| **Sandbox videos by default in split tabs** | A video going full screen in a split fills only its pane. |
| **Peek in a split** | Whether a [peek](/tabs/peek) opens over the pane its link is in, or over the whole split. |

## Keys

| Keys | Command |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>\\</kbd> | Split pane right |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>\\</kbd> | Split pane down |
| <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+arrows | Move to the pane left, right, above, below |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>W</kbd> | Close pane and its tabs |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>B</kbd> | Keep pane bar visible |

These keys are always the browser's: a page can't take them. All can be changed in [Settings > Keyboard shortcuts](/reference/keyboard-shortcuts).
