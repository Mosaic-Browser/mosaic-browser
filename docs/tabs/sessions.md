---
description: Reopening closed tabs and windows in Mosaic Browser, continuing where you left off, and saving a window's tabs and splits as a session.
---

# Closed tabs and saved sessions

## Reopening what you closed

<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> reopens the last closed tab, or a whole closed window with its splits and [workspaces](/tabs/workspaces). Press it again for the one before.

The [History page](/browsing/history) (<kbd>Ctrl</kbd>+<kbd>H</kbd>) lists what you closed lately at its top, under **Recently closed**:

- A closed **tab** opens again.
- A closed **window** opens again with all its tabs.
- **Remove from this list** forgets one.

The [command palette](/tabs/command-palette) has them too: type **Reopen**, or choose **Recently closed tabs and windows**.

::: tip Private tabs and sandboxes aren't listed
A sandbox's tabs aren't written into the saved session, so a closed sandboxed or private tab can't be reopened. That's part of what makes them private: see [Sandboxes](/privacy/sandboxes).
:::

## Continuing where you left off

**Settings > General > On startup**:

| Choice | What happens when the browser starts |
|---|---|
| **Continue where you left off** | The windows and tabs that were open come back, each loading when you go to it. |
| **Open a new tab page** | It starts afresh each time. |

This holds after a crash, and after Windows restarts, too.

Tab groups, workspaces, splits and pinned tabs come back as they were. Sandboxed and private tabs don't: everything they kept was wiped when they closed. (A [saved sandbox](/privacy/sandboxes#saved-sandboxes)'s tabs do come back, as any tab's.)

## Saved sessions

A session is a window's tabs and splits, as they're laid out, saved under a name to open again later.

### Saving one

- On the History page, choose **Save window**.
- Or in the command palette, **Save this window as a session…**.

Give it a name, or keep the one offered (its first tab's title, and how many more).

What's saved:

- Every tab and split in the window, with their layout.
- [Tab groups](/tabs/tab-groups) and [workspaces](/tabs/workspaces).

What isn't:

- **Private tabs, and those with Tor**, aren't saved in a session.
- **A sandbox's tabs** are saved, but open again in new sandboxes, signed out.

Up to 50 sessions can be saved. Past that, delete one first.

### Opening one

Saved sessions are listed on the History page, under **Saved sessions**, each with how many tabs and splits it has and when it was saved.

| Button | What it does |
|---|---|
| **Open in a new window** | Opens the session in a window of its own |
| **Open in this window** | Adds its tabs to the window you're in |
| **Rename** | Gives it another name |
| **Delete** | Removes the session from History. Its tabs, if they're open, stay. |

Only the tabs in front load as a session opens. The rest load when you go to them.

The command palette opens them by name: **Open session "Name"**, or **Saved sessions** for the list.

## Saved splits

A single split can be saved too, to the new tab page: right-click it in the strip and choose **Save split to new tab page**. See [Splits](/tabs/splits#saving-a-split) and [The new tab page](/browsing/new-tab-page).

## Keys

| Keys | Command |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>T</kbd> | Reopen closed tab (or window) |
| <kbd>Ctrl</kbd>+<kbd>H</kbd> | History |
