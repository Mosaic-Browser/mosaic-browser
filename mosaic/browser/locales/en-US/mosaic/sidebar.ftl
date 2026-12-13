# The sidebar: its panels (bookmarks, history, downloads, tabs, notes),
# pinned sites and custom panels (ui/sidebar.*; window/sidebar/).

## Its view (ui/sidebar.html): the column of icons at the window's side (the
## rail), and the panel beside it. Tooltips (.data-tip) are short.

# The view's title, and the panel's heading when it has none to show.
sidebar-title = Sidebar
# The gap between the panel and the page, dragged to make it wider.
sidebar-handle =
    .aria-label = Sidebar width
sidebar-rail =
    .aria-label = Sidebar panels
# Its own button, atop its icons in a split (the toolbar, and its button,
# folded away there): puts it away, or brings it out.
sidebar-toggle =
    .data-tip = Sidebar
    .aria-label = Sidebar
sidebar-sites =
    .aria-label = Pinned sites
sidebar-add-site =
    .data-tip = Pin a site
    .aria-label = Pin a site
sidebar-settings =
    .data-tip = Sidebar settings
    .aria-label = Sidebar settings
# A pinned site's tooltip, with the count its page puts in its title (unread
# messages, say). $title: the site's name (the user's); $badge: the count (as
# 3, or 99+).
sidebar-site-badge = { $title } ({ $badge })
# A pinned site's tooltip, when it has sign-ins of its own (apart from the
# browser's). $site: its name (with its count: sidebar-site-badge).
sidebar-site-own-sign-in = { $site }: its own sign-in

## The panel's header: a pinned site's buttons (back, forward, reload), its
## title, the panel's own buttons, its pin and its hide button.

sidebar-site-back =
    .data-tip = Back
    .aria-label = Back
sidebar-site-forward =
    .data-tip = Forward
    .aria-label = Forward
# The reload button's tooltip: while its page isn't loading (reloads it),
# and while it is (stops it).
sidebar-site-reload-tip = Reload
sidebar-site-stop-tip = Stop
sidebar-site-elsewhere = Not { $site }, the site pinned here: this page went to another site
sidebar-site-not-secure = Not secure: the connection to this site isn’t encrypted
# A pinned site's button for its menu.
sidebar-site-more = More
# The pin's tooltips: pinned, the panel stays out and the page makes room for
# it; not, it's over the page, and goes once the pointer leaves it.
sidebar-pin-tip = Pin: it stays, and the page makes room
sidebar-unpin-tip = Unpin: over the page, away once the pointer leaves
# The pin's name (for screen readers): not pinned, and pinned.
sidebar-pin = Pin panel
sidebar-unpin = Unpin panel
sidebar-hide =
    .data-tip = Hide
    .aria-label = Hide panel

## Its own panels: their names (the rail's tooltips, the panel's heading) and
## their header buttons' tooltips.

sidebar-bookmarks = Bookmarks
sidebar-history = History
sidebar-downloads = Downloads
sidebar-tabs = Tabs
sidebar-notes = Notes
# The media controls, when they're put in the sidebar (Settings > Toolbar):
# every tab with sound, in every window.
sidebar-media = Media
sidebar-media-empty = Nothing is playing.
# Gaming mode's panel (Settings > Sidebar turns it on).
sidebar-gaming = Gaming mode
sidebar-bookmarks-new-folder = New folder
sidebar-history-all = Open the history page
sidebar-downloads-all = Open the downloads page

## What a panel shows in place of a pinned site's page, or a custom panel's.

# A custom panel kept running has one page, in one window's sidebar: what
# the others say, with a button (sidebar-show-here) to bring it.
sidebar-elsewhere = This panel is open in another window, still running.
sidebar-show-here = Show it here
sidebar-loading = Loading…

## The Bookmarks panel.

# Placeholder of its search field.
sidebar-bookmarks-search = Search bookmarks
sidebar-bookmarks-none-match = No bookmarks match.
# Ctrl+D: the keys that bookmark the page.
sidebar-bookmarks-empty = No bookmarks yet. Press Ctrl+D, or the star in the address bar, to bookmark the page you’re on.

## The History panel. Its pages are under the day they were visited on (today,
## yesterday, or the date).

# Placeholder of its search field.
sidebar-history-search = Search history
sidebar-history-none-match = Nothing in your history matches.
sidebar-history-empty = Pages you visit show here.
sidebar-today = Today
sidebar-yesterday = Yesterday
# Tooltip of a page's button.
sidebar-history-remove = Remove from history
# A button at the end of the list, for older pages.
sidebar-history-more = Show more

## The Downloads panel: a download's buttons (their tooltips), and the line
## under its name.

sidebar-downloads-empty = Files you download show here.
sidebar-download-pause = Pause
sidebar-download-choose = Choose files
sidebar-download-resume = Resume
sidebar-download-stop-seeding = Stop seeding
sidebar-download-cancel = Cancel
sidebar-download-show = Show in folder
sidebar-download-remove = Remove from the list
# A dangerous download's buttons: kept, or deleted.
sidebar-download-keep = Keep
sidebar-download-discard = Delete
sidebar-download-insecure = Downloaded insecurely
sidebar-download-harmful = This type of file can harm your computer
# Where it came from is on Google Safe Browsing's lists (credited so, as Google asks).
sidebar-download-flagged = Possibly malware (advisory provided by Google)
# $received: how much of it's downloaded; $total: its size (each as 1.5 MB).
sidebar-download-progress = { $received } of { $total }
# A finished download: its size (as 1.5 MB), and the site it's from.
sidebar-download-done = { $size } · { $host }
sidebar-download-cancelled = Cancelled: click to try again
sidebar-download-gone = Deleted or moved
sidebar-download-blocked = Blocked
sidebar-download-failed = Failed: click to try again

## The Tabs panel: every window's tabs, as their strips have them (a split,
## then its panes' tabs).

# Placeholder of its search field.
sidebar-tabs-search = Search tabs
sidebar-tabs-none-match = No tabs match.
sidebar-tabs-empty = No tabs.
# A window's heading, when there's more than one. $window: its name
# (sidebar-tabs-this-window, sidebar-tabs-window); $count: its tabs.
sidebar-tabs-heading =
    { $window } · { $count ->
        [one] { $count } tab
       *[other] { $count } tabs
    }
sidebar-tabs-this-window = This window
# The other windows, in the order they were opened. $number: 2 and up.
sidebar-tabs-window = Window { $number }
# Tooltip of a tab's button.
sidebar-tabs-close = Close tab
# A split's name in the list, when it has none of its own.
sidebar-tabs-split = Split
# Under a split's name. $panes: how many panes it has (2 or more); $tabs:
# how many tabs (in all its panes).
sidebar-tabs-split-detail =
    { $panes ->
        [one] { $panes } pane
       *[other] { $panes } panes
    } · { $tabs ->
        [one] { $tabs } tab
       *[other] { $tabs } tabs
    }
# Tooltip of a split's button.
sidebar-tabs-close-split = Close split

## The Notes panel: a general note, and one for the site of the page in
## front. $host: that site's name (as example.com).

sidebar-notes-general = General
# The site's button, when the page in front isn't a site's.
sidebar-notes-this-site = This site
sidebar-notes-site-tip = A note for { $host }
sidebar-notes-no-site-tip = Open a site to keep a note for it
# Placeholders of the note.
sidebar-notes-placeholder = Notes…
sidebar-notes-site-placeholder = Notes for { $host }…
# Shown under the note once what's typed is kept.
sidebar-notes-saved = Saved

## A pinned site's menu (its icon right-clicked, or its header's More), and a
## custom panel's (the user's own page, made in Settings); and the sidebar's own
## panels' (Bookmarks, History, ... Media: their icons right-clicked).

sidebar-menu-open = Open
sidebar-menu-reload = Reload
sidebar-menu-keep-running = Keep running while the browser is open
sidebar-menu-open-tab = Open in a new tab
sidebar-menu-open-split = Open in split view
sidebar-menu-edit = Edit in Settings…
sidebar-menu-rename = Rename…
# The site's page as a phone's browser is shown it.
sidebar-menu-mobile = Mobile view
# The site signed in apart from the browser's tabs (its own cookies); checked,
# turning it off signs it out.
sidebar-menu-own-sign-in = Own sign-in, apart from your tabs
sidebar-menu-own-sign-in-on = Own sign-in (turning off signs out)
sidebar-menu-sleep = Sleep when unused
sidebar-menu-copy = Copy address
# Each item's, out of the sidebar (a pinned site unpinned; a custom panel
# still in Settings; one of its own panels turned off, as in Settings >
# Sidebar). The Media panel's icon has -to-toolbar too: the media controls
# put back beside the profile button.
sidebar-menu-remove = Remove from sidebar
sidebar-menu-to-toolbar = Move to toolbar

## Dialogs: a site pinned (the rail's "+"), a pinned site renamed.

sidebar-pin-dialog-title = Pin a site to the sidebar
sidebar-pin-dialog-text = Its page stays as you left it while another shows.
# After it, in a private or Tor tab or window (its address isn’t offered there).
sidebar-pin-dialog-not-private = Sites in the sidebar don’t go through Tor, and aren’t private: they use your everyday sign-ins.
sidebar-pin-dialog-address = Address
sidebar-pin-dialog-pin = Pin
sidebar-rename-dialog-title = Rename
sidebar-rename-dialog-name = Name
sidebar-rename-dialog-save = Save
sidebar-dialog-cancel = Cancel
# Shown when a site can't be pinned (the rail's "+", a page's or a tab's
# menu): the sidebar holds 40 sites and custom panels at most, counting
# custom panels taken out of it.
sidebar-full = The sidebar is full. Unpin a site, or delete a custom panel in Settings, to make room.
