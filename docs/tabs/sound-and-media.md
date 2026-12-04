---
description: Sound in Mosaic Browser - each tab's own volume and mute, and the media controls that list every tab with sound in every window.
---

# Sound and media controls

## Every tab has its own volume

A tab playing sound shows a speaker on it. Each tab's volume is its own, so a video can play quietly while a call stays loud.

| Do this | To |
|---|---|
| Click the speaker | Mute the tab, or let it play again |
| Turn the mouse wheel over the speaker | Raise or lower the tab's volume |
| Right-click the tab | A **Volume** slider |

As you turn it, the browser shows the level ("Volume 60%").

### How far the wheel turns it

**Settings > Tabs and panes > Volume step** sets how much each notch of the wheel changes the volume: 1, 2, 5, 10, 20 or 25%. It's 5% to begin with.

### In a split pane with scrollable tabs

With **Scrollable tabs in split panes** on, the wheel scrolls a pane's tabs. To turn a tab's volume there instead, hold the key set in **Key for the volume** (<kbd>Ctrl</kbd>, <kbd>Shift</kbd> or <kbd>Alt</kbd>) while turning the wheel over its speaker.

### Tabs with sound don't rest

A tab playing sound never [hibernates or sleeps](/tabs/resting-tabs) by itself.

## Media controls

While any tab has sound, a button with three moving bars joins the window's buttons, just before your profile's. Its bars move while something is playing.

It lists **every tab with sound, in every window**, with sites pinned to the sidebar and custom panels too. Each row shows:

- **What's playing**: its title and who it's by, with its artwork, or its site's icon where it has none. A row for a tab in another window says so.
- **Play and pause.**
- **Back and forward 10 seconds**, either side of it, for any player.
- **Previous and next**, where the site offers them.
- **Its volume, and mute.**

Click what's playing to go to its tab.

A tab that only plays sound, with nothing to control (a call, a game), gets its volume alone.

### How long a row stays

A row lasts while the browser can control its player:

- While it plays.
- Paused, for a day.
- Until its video or song ends, or its tab closes.

### Where the controls are

**Settings > General > Toolbar > Media controls**:

| Choice | Where they are |
|---|---|
| **Beside the profile button** (to begin with) | A button in the window's buttons, there only while a tab has sound |
| **In the sidebar** | A **Media** panel in the [sidebar](/tabs/sidebar). Its icon is there only while a tab has sound, or while the panel is open. |
| **Off** | Nowhere |

Or do it from the button itself:

- Right-click the media button: **Move to sidebar**, or **Remove from toolbar**.
- Right-click the sidebar's Media icon: **Move to toolbar**, or **Remove from sidebar**.

If the sidebar is [turned off altogether](/tabs/sidebar#turning-the-sidebar-off), controls put in it show beside the profile button meanwhile.

### Artwork and privacy

Artwork is the picture a site gives for what it's playing (an album cover, a video's thumbnail).

- It's fetched **without your cookies**, and without saying which page asked.
- It's **kept only in memory**, while its tab is listed, and never in the browser's cache.
- It isn't fetched from addresses on your local network, or from a site on the dangerous-sites lists.
- **A Tor tab's artwork is never fetched**: that would go past Tor. Its site's icon shows instead.

## Picture-in-picture

To watch a tab's video in a small window of its own, see [Picture-in-picture and video](/tabs/picture-in-picture).

## Sound a site plays by itself

Whether a site may play sound by itself is one of its permissions, **Autoplay**, in the [site menu](/privacy/site-settings).

## Settings

| Setting | Where | What it does |
|---|---|---|
| **Volume step** | Tabs and panes | How much the wheel changes a tab's volume |
| **Key for the volume** | Tabs and panes > Split panes | The key to hold in a pane with scrollable tabs |
| **Media controls** | General > Toolbar | Beside the profile button, in the sidebar, or off |
