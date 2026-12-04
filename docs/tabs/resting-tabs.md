---
description: Resting tabs in Mosaic Browser - how tabs out of sight hibernate and then sleep to free memory, which tabs never rest, and how to set the timings.
---

# Resting tabs

Tabs you haven't looked at for a while rest, to free memory. There are two stages:

| Stage | What happens | Waking |
|---|---|---|
| **Hibernating** | The tab is frozen just as it was, and its memory is handed back to Windows. | At once, exactly where you left it: its scroll position, what you'd typed, a paused video. |
| **Sleeping** | The tab's page is closed, freeing all its memory. It keeps its history. | It loads again when you go back to it. |

A tab first hibernates, and later sleeps.

## Timings

In **Settings > Tabs and panes**:

| Setting | To begin with | What it does |
|---|---|---|
| **Sleeping tabs** | On | Whether tabs rest by themselves at all |
| **Hibernate after** | 10 minutes | Out of sight this long, a tab hibernates |
| **Sleep after** | 2 hours | Out of sight this long, a tab sleeps |

Each time is a number from 1 to 9999, in seconds, minutes or hours.

If **Sleep after** is no later than **Hibernate after**, tabs go straight to sleep, and Settings says so.

## Tabs that never rest

- Pinned tabs
- Tabs playing sound
- Tabs in a call, or sharing your screen, camera or microphone
- A tab whose video is out in picture-in-picture
- Pages with unsaved work

## Resting a tab yourself

Right-click a tab:

| Item | What it does |
|---|---|
| **Hibernate** | Freezes it now, keeping its state |
| **Put to sleep** | Closes its page now, freeing all its memory |
| **Wake up** | Wakes a resting tab |

You can rest the tab you're on, too. It stays asleep, blurred, with a **Wake up** button, until you wake it.

## Keeping resting tabs asleep

Normally, going to a resting tab wakes it.

Turn on **Keep resting tabs asleep when you go to them** (Settings > Tabs and panes), and a hibernating or sleeping tab stays that way when you go to it: blurred, saying **Hibernating** or **Asleep**, until you press **Wake up**. That lets you move through your tabs without waking them all.

A tab you put to rest yourself always stays asleep until you wake it, whatever this setting.

## What a resting tab shows

Point at a tab in the strip. Its [preview](/tabs/tab-strip#tab-previews) says:

- **Hibernating**, with how much of it is still in memory (the rest is on disk), or
- **Sleeping**: it loads again when you open it.

## Resting and searching

[Find in all open tabs](/tabs/find) can't search a sleeping tab, which has no page to search. Its list says how many tabs were asleep and weren't searched.

## Sites pinned to the sidebar, and custom panels

A site pinned to the [sidebar](/tabs/sidebar) can sleep when unused, too: right-click its icon and choose **Sleep when unused**.

A [custom panel](/tabs/custom-panels) that runs like a tab sleeps when it's been unused for as long as a background tab. One set to keep running never sleeps.

## Turning it off

Turn off **Sleeping tabs** in Settings > Tabs and panes, or run **Hibernate and sleep background tabs automatically (toggle)** in the command palette. Tabs then rest only when you rest them yourself.
