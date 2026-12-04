# History and recently closed (ui/pages/history.*; window/sessions.mjs;
# modules/History.sys.mjs, Sessions.sys.mjs).

## The history page (ui/pages/history.*): what was closed lately, the
## sessions saved, and the pages visited, by day.

history-title = History
history-search =
    .placeholder = Search history
    .aria-label = Search history
# The "Save window" button's tooltip.
history-save-session =
    .title = Save this window’s tabs, as they’re laid out, to open again later
history-save-session-label = Save window
history-clear = Clear browsing data
history-closed = Recently closed
history-closed-list =
    .aria-label = Recently closed
history-sessions = Saved sessions
history-sessions-list =
    .aria-label = Saved sessions
history-visited = Pages visited
history-list =
    .aria-label = History
history-show-more = Show more
history-empty = Pages you visit will show up here.
history-empty-search = Nothing in your history matches that.
# Over the pages visited a day (the others are dates); and when one was
# closed.
history-today = Today
history-yesterday = Yesterday
# A page's × button, as a screen reader says it: $title, the page's title
# (or its site).
history-remove-page = Remove { $title } from history
# Its tooltip.
history-remove = Remove from history
# Said to a screen reader once a page's × has taken it out of history:
# $title, its title (or its site).
history-removed = Removed { $title } from history
# How many tabs a closed window, or a saved session, has.
history-tabs =
    { $count ->
        [one] { $count } tab
       *[other] { $count } tabs
    }

## What was closed lately, on the history page.

# Under the first few: $count, how many there are.
history-closed-show-all = Show all { $count }
# A closed window: $title, the title of its tab in front.
history-closed-window = Window: { $title }
history-closed-window-tip = Open this window again
# A closed tab's tooltip: $url, its address.
history-closed-tab-tip = Open again: { $url }
history-closed-forget = Remove from this list
# Said to a screen reader once a closed tab or window's × has taken it
# off the list: $title, its title.
history-closed-forgotten = Removed { $title } from this list

## The sessions saved, on the history page.

# A session's name's tooltip (a click opens it).
history-session-open = Open in a new window
history-session-open-here = Open in this window
history-session-rename = Rename
history-session-delete = Delete
# How many of its entries are splits.
history-session-splits =
    { $count ->
        [one] { $count } split
       *[other] { $count } splits
    }
# When it was saved: today, yesterday, or $date (as "Oct 30").
history-session-saved-today = saved today
history-session-saved-yesterday = saved yesterday
history-session-saved-on = saved { $date }

## Saving the window as a session, renaming one, deleting one: asked over
## the window.

# A session's name, to start with: $title, the title of the window's tab
# in front; $count, how many more tabs it has.
history-session-name =
    { $count ->
        [one] { $title } and { $count } more tab
       *[other] { $title } and { $count } more tabs
    }
# (For a tab without a title.)
history-session-new-tab = New tab
# The name of one saved without a name.
history-session-unnamed = Saved window
history-save-nothing-title = Nothing to save here
history-save-nothing-private = Private tabs, and those with Tor, aren’t saved in a session.
history-save-nothing-text = There are no pages open in this window.
# $count: how many saved sessions there can be.
history-save-full = You have { $count } saved sessions, as many as there’s room for. Delete one on the history page to save this window.
history-save-ok = OK
history-save-title = Save this window as a session
# $count: how many tabs the window has.
history-save-text =
    { $count ->
        [one] Its tab to open again later from History.
       *[other] Its { $count } tabs, as they’re laid out, to open again later from History.
    }
# More said after it: $text, what's said before (history-save-text).
history-save-text-sandboxed = { $text } A sandbox’s tabs open in new sandboxes, signed out.
history-save-text-private = { $text } Private tabs aren’t saved.
# The field for its name.
history-session-field-name = Name
history-session-save = Save
history-session-cancel = Cancel
history-rename-title = Rename session
# $name: the session's name.
history-delete-title = Delete “{ $name }”?
history-delete-text = The session goes from History. Its tabs, if they’re open, stay.
