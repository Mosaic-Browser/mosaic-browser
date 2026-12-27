---
description: Gaming mode in Mosaic Browser - how the browser makes way for a game, the limits you can set on its processor, memory, graphics and network use, and where to see what it's doing.
---

# Gaming mode

While you play, the browser makes way for your game. It asks for less of the processor and the graphics card, and keeps under the limits you set. Whenever you switch to the browser, nothing is limited, so it's as quick as ever, even mid-game.

Gaming mode is in **Settings > Gaming mode**. This page is written for Windows: on Linux, it knows games in another way, and a few things differ. See [On Linux](/guide/linux#what-s-different).

## When it's on

**By itself.** When another program fills the screen in front for a few seconds, as a game does, full screen or borderless, gaming mode turns on. It stays on while that program runs, and turns off once the program closes, or once it has been out of the front for 10 minutes. A maximized window doesn't count, nor do Windows' own full-screen windows, such as the desktop, Start and the lock screen. **Turn on for full-screen games** turns this off. A game you play in a window doesn't fill the screen: [add it yourself](#your-own-programs).

Any program that fills the screen turns it on, not only games: a film playing full screen in another program does too. A program can be left out, as [below](#your-own-programs).

**By hand.** **Turn on** in Settings > Gaming mode or in its [sidebar panel](#the-sidebar-panel), or **Gaming mode (toggle)** in the [command palette](/tabs/command-palette). It stays on until you turn it off.

Turn it off while a game runs, and it stays off for that game until the game closes.

## Your own programs

Settings > Gaming mode has two lists under **Programs**, each of programs by their file names, such as *game.exe*:

| List | What it does |
|---|---|
| **Programs it always turns on for** | Gaming mode turns on within a couple of seconds of one of these coming to the front, in a window too. It does so even with **Turn on for full-screen games** off, so you can have it on for your own games only |
| **Programs it doesn't turn on for** | Gaming mode never turns on by itself for these, whatever fills the screen: a video player, say |

To add a program, type its file name and choose **Add**, choose **Choose a file…** and pick the program's .exe file, or start the program and choose **Choose a running program…**, which lists those with a window open. A name typed without *.exe* gets it, and only the file's name is kept, not its folder: every program of that name counts. Each program has **Remove**, or **Turn on for it again**, beside it. A program is in one list at most: added to one, it leaves the other.

The name is the one Task Manager shows under **Details**. A game's launcher is often another program than the game itself: add the game's.

**Never for** *game.exe*, in the gaming button's menu or the panel while gaming mode is on for a program, adds that program to the second list.

## What it does

Only while gaming mode is on and the browser isn't in front:

| Setting | To begin with | What it does |
|---|---|---|
| **Let the game go first** | On | The browser runs at a lower priority, in Windows' efficiency mode |
| **Efficiency mode** | Pages only | How much of the browser runs at the lowest priority, as [below](#efficiency-mode) |
| **Processor limit** | No limit | The most of the processor the browser may use, every core together: 5% to 50%. Windows holds the browser's processes to it, sharing it among them by what each needs |
| **Memory limit** | No limit | 1 GB to 16 GB of what the browser holds in memory, all its processes together. Over it, the browser first asks its pages to let go of what they can; then tabs out of sight [rest](/tabs/resting-tabs), two at a time, the longest unused first: they hibernate, then sleep |
| **Hard memory limit** | Off | Windows holds the browser to the memory limit, whatever its tabs are doing, as [below](#hard-memory-limit) |
| **Let the game draw first** | On | The browser's work on the graphics card waits behind the game's |
| **Graphics memory limit** | No limit | 0.5 GB to 8 GB. Over it, tabs out of sight sleep, the longest unused first, which lets go of their graphics memory |
| **Frame rate** | 60 FPS | How often pages are drawn, at most: 30, 60, 90 or 120 times a second, or **As often as the screen** |
| **Download speed** | No limit | The most downloads may download at, all together |
| **Upload speed** | No limit | The most pages may upload at, all together |

### Efficiency mode

With **Let the game go first** on, the browser's pages run at the lowest priority and in Windows' efficiency mode: together, that's what Task Manager shows as **Efficiency mode**, with its leaf. The browser itself (its main process, and the ones that carry its sound, its downloads and every page's traffic) runs in efficiency mode too, but a step above the lowest priority, so what you hear from it and what it downloads keep going. **Efficiency mode** chooses how far that goes:

| Choice | The browser itself |
|---|---|
| **Pages only** | A step above the lowest priority, as it is to begin with |
| **Whole browser, while it's silent** | At the lowest priority while no page plays sound or is in a call; a step above it again as soon as one does |
| **Whole browser** | At the lowest priority whatever plays. The game gets the most, and sound or a call in the browser may break up while the game keeps the processor busy |

A page playing sound or in a call is held back less than the others, so music and voices don't break up: it runs a step under the game, not at the lowest priority, stays out of efficiency mode, and has first call on the processor limit.

### Hard memory limit

By itself, **Memory limit** only puts tabs to rest, and only tabs that are out of sight and silent. A tab playing a video keeps its memory, so the browser can stay over the limit: the reading then shows more than the limit beside it.

**Hard memory limit** has Windows hold the browser to the limit instead. Each of the browser's processes gets a share of the limit, by how much it holds, and Windows keeps no more than that share in memory: the rest is moved out, to disk once the game wants the room, and comes back as it's used. Nothing is lost, and no tab needs to rest for it.

It costs speed. A tab in use while you play, a video say, may stutter as its memory comes and goes, and the browser takes a moment to come back when you switch to it. It's off to begin with, and needs a **Memory limit** to hold the browser to.

Tabs that never rest don't rest for gaming mode either: the tabs showing, pinned tabs, tabs playing sound, tabs in a call or sharing your screen, a video in picture-in-picture, and pages with unsaved work.

Back in the browser, everything is as usual again the moment its window comes to the front: its priority, its frame rate and its speed. Tabs gaming mode put to rest stay resting until you go to them.

## The gaming button

While gaming mode is on, a gamepad button shows in the tab strip, left of the [media controls](/tabs/sound-and-media). Click it for what gaming mode is doing, and how much the browser uses now:

| Reading | What it is |
|---|---|
| **Processor** | All the browser's processes together, as a share of the whole processor |
| **Memory** | What the browser holds in memory, all its processes together |
| **Graphics card** | The browser's use of the graphics card, at its busiest part |
| **Graphics memory** | The graphics card's memory the browser holds |

Each shows against its limit, if it has one, and how many tabs gaming mode has put to rest. **Turn off**, **Never for** *game.exe* and **Gaming mode settings** are in the same menu. The graphics card's two readings are measured only while the menu or the panel is open, or a graphics memory limit is set.

Right-click the button to **Move to sidebar** or **Remove from toolbar**. **Button in the tab strip**, in Settings > Gaming mode, brings it back.

## The sidebar panel

Turn on **Gaming mode** in Settings > Sidebar, or **Panel in the sidebar** in Settings > Gaming mode, and [the sidebar](/tabs/sidebar) has a Gaming mode panel: what it's doing, a button to turn it on or off, and the same readings. It's off to begin with.

See [Settings](/reference/settings#gaming-mode) for every setting.
