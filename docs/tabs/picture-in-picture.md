---
description: Picture-in-picture in Mosaic Browser - a video in a small window of its own - and video sandboxing, which keeps a full-screen video inside its tab's pane.
---

# Picture-in-picture and video

## Picture-in-picture

Picture-in-picture puts a video in a small window of its own, on top of everything else, so you can go on with other tabs or other programs while it plays.

### Popping a video out

| How | Which video |
|---|---|
| Right-click a video > **Picture-in-picture** | That video |
| Right-click a tab > **Picture-in-picture** | The tab's video, without going to the tab |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>]</kbd> | The video of the tab in front |

A tab offers it in its right-click menu when it has a video that's long enough and has sound. Popped out from the tab, it picks the video that's playing, or else the longest.

Some sites put a menu of their own over their videos. Right-click the tab instead, or use the keys.

### Putting it back

While a video is out, the same items say **Exit picture-in-picture**. Closing the small window puts it back too.

### The small window

- **Any size and shape.** Drag its edges to whatever you like. The video stays whole and centred inside it, never stretched or cut.
- **Its controls** are in Mosaic Browser's look, with corners rounded a little on Windows 11.
- **A speed button**, from 0.25x to 2x, once the window is bigger than about 475 by 325.

### While it's out

A tab whose video is in picture-in-picture never [rests](/tabs/resting-tabs).

## Video sandboxing

Normally a video going full screen fills the whole screen. With **video sandboxing**, it fills only its tab's place: its pane in a split, or the window. The tab strip and the other panes stay as they are.

That makes a split usable with video: one pane's video at "full screen" within the pane, and the rest of the split still in view.

### Turning it on

| For | How |
|---|---|
| One tab | Right-click the tab > **Video sandboxing**. It's ticked while on. |
| One pane in a split | From the pane's bar |
| The tab in front | The command palette: **Video sandboxing for this tab: full screen in its pane (toggle)** |
| Every tab in a split | Settings > Tabs and panes > **Sandbox videos by default in split tabs** |

A tab keeps its choice across restarts.

With the default on, a tab you set your own way keeps it. Set back to what the default is, it goes with the default again.

### Leaving full screen

<kbd>Esc</kbd>, or the player's own button, as usual.

## A video's right-click menu

Right-click a video for:

- **Play** / **Pause**, **Mute** / **Unmute**, **Loop**, **Show controls**
- **Picture-in-picture**
- **Open video in new tab**, in a new sandbox tab, in a private tab, in a private tab with Tor, or in split view
- **Save video as…**, **Copy video address**

## Protected video

Netflix, Disney+, Spotify and other protected streaming don't play until you allow it. The site asks the first time, or turn on **Play protected content (DRM)** in Settings > Privacy and security. Nothing is downloaded from Google (Widevine) or Cisco (OpenH264) before that. See [Known limits](/reference/known-limits).

## Keys

| Keys | Command |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>]</kbd> | Picture-in-picture for the tab in front |
| <kbd>Esc</kbd> | Leave full screen |
