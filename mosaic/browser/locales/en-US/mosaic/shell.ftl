# The window: its tab strip and toolbar, the address bar and what it
# suggests, panes and their bars, find in page, previews, hints, and the bar
# while a screen is shared (ui/shell.*, pane.*, find.*, overlay.*, snap.*,
# suggest.*, preview.*, tooltip.*, ghost.*, address-bar.js, indicator.*;
# window/*.mjs).

## The tab strip and the window's own buttons (ui/shell.*). A button's
## .data-tip is its hint, shown as the pointer rests on it; .aria-label is
## what screen readers call it. Both short.

shell-window-title = { -brand-name }
shell-tabs =
    .aria-label = Tabs
shell-new-tab =
    .data-tip = New tab
    .aria-label = New tab
# A new version is downloaded: the button that restarts the browser into it.
shell-update =
    .aria-label = Restart to update
# $version: the new version's number (0.6.0, say).
shell-update-tip = Restart to update to { $version }
shell-minimize =
    .data-tip = Minimize
    .aria-label = Minimize
# The window's button to maximize it, or (shell-restore) to make it as it
# was before.
shell-maximize = Maximize
shell-restore = Restore
shell-close-window =
    .data-tip = Close
    .aria-label = Close
# The mark beside the window's buttons in a private window, or in a sandbox
# window (a sandbox: sign-ins of its own); then its hint.
shell-window-private = Private window
shell-window-private-tip = Private window: its new tabs share one private sandbox, wiped once they close
shell-window-tor = Private window with Tor
shell-window-tor-tip = Private window with Tor: its new tabs share one private sandbox that goes through Tor, wiped once they close
shell-window-sandbox = Sandbox window
shell-window-sandbox-tip = Sandbox window: each new tab gets a sandbox of its own
# The workspace switcher, at the start of the tab strip. $name: the
# workspace in front; $count: how many workspaces the window has.
shell-workspace-label = Workspace: { $name }, one of { $count }
shell-workspace-tip = Workspaces
# The profile button, beside the window's own: this profile's avatar,
# opening its menu (menus-profile-*). $name: this profile's name.
shell-profile-label = Profile: { $name }
shell-profile-tip = { $name } · Profiles
# The media button, beside the profile button while any tab has sound: it
# opens the media controls, a list of every tab with sound, in every window.
# -label is what screen readers call it; $count: how many tabs are listed.
shell-media = Media controls
shell-media-label =
    { $count ->
        [one] Media controls: { $count } tab with sound
       *[other] Media controls: { $count } tabs with sound
    }
# In the media controls (and the sidebar's Media panel), each tab with
# sound: clicking what it plays goes to its tab (-show); its buttons; and,
# after its artist and site, -elsewhere when it's in another window.
shell-media-show = Go to its tab
shell-media-play = Play
shell-media-pause = Pause
shell-media-previous = Previous
shell-media-next = Next
# Back and forward a few seconds in what's playing. $seconds: how many (10).
shell-media-back =
    { $seconds ->
        [one] Back { $seconds } second
       *[other] Back { $seconds } seconds
    }
shell-media-forward =
    { $seconds ->
        [one] Forward { $seconds } second
       *[other] Forward { $seconds } seconds
    }
shell-media-elsewhere = in another window
# The media button right-clicked: its menu, to put the media controls in
# the sidebar instead, or nowhere (Settings > Toolbar puts them back).
shell-media-to-sidebar = Move to sidebar
shell-media-remove = Remove from toolbar
# Gaming mode (Settings > Gaming mode): while it's on, the browser makes way
# for a game. Its button in the tab strip, left of the media controls',
# shows what it's doing and how much the browser uses (with
# shell-media-to-sidebar and shell-media-remove in its own menu); so do its
# panel in the sidebar and its section in Settings. $program: the game's
# file's name (as game.exe).
shell-gaming-off = Gaming mode is off
shell-gaming-off-auto = It turns on by itself when a game fills the screen.
shell-gaming-on-for = Gaming mode is on for { $program }
shell-gaming-on-by-hand = Gaming mode is on
shell-gaming-active = Making way for your game now
shell-gaming-paused = Nothing is limited while the browser is in front.
shell-gaming-turn-on = Turn on
shell-gaming-turn-off = Turn off
# Not turned on by itself for this program again (Settings > Gaming mode
# brings it back).
shell-gaming-leave-out = Never for { $program }
shell-gaming-settings = Gaming mode settings
# What the browser uses, all of it together: the processor (every core),
# memory, the graphics card (its busiest part) and the card's own memory.
shell-gaming-processor = Processor
shell-gaming-memory = Memory
shell-gaming-graphics = Graphics card
shell-gaming-graphics-memory = Graphics memory
# A reading and its limit. $value, $limit: each a percentage or a size.
shell-gaming-of-limit = { $value } of { $limit }
shell-gaming-measuring = Measuring…
# $count: tabs out of sight put to rest, to keep under a memory limit.
shell-gaming-rested =
    { $count ->
        [one] { $count } tab put to rest
       *[other] { $count } tabs put to rest
    }
# The screenshot button, if it's put in the toolbar or the address bar
# (Settings > Toolbar): its hint, and its menu's (with shell-media-remove and
# sidebar-menu-to-toolbar for the toolbar's): moved to the address bar, or
# out of it.
shell-screenshot = Take a screenshot
shell-screenshot-to-address = Move to address bar
shell-screenshot-remove-address = Remove from address bar
# A tab group's label in the tab strip (clicking it folds its tabs away, or
# back). $name: its name (or, unnamed, its colour: shell-tab-group-colour-*);
# $count: how many tabs it has. -label is what screen readers call it;
# -tip its hint.
shell-tab-group-label =
    { $count ->
        [one] { $name }: tab group, { $count } tab
       *[other] { $name }: tab group, { $count } tabs
    }
shell-tab-group-tip =
    { $count ->
        [one] { $name } · { $count } tab
       *[other] { $name } · { $count } tabs
    }
# A tab group with no name (its hint, and how menus list it).
shell-tab-group-unnamed =
    { $count ->
        [one] Tab group · { $count } tab
       *[other] Tab group · { $count } tabs
    }
# A tab group's colours (each a swatch, named for screen readers).
shell-tab-group-colour-grey = Grey
shell-tab-group-colour-blue = Blue
shell-tab-group-colour-red = Red
shell-tab-group-colour-yellow = Yellow
shell-tab-group-colour-green = Green
shell-tab-group-colour-pink = Pink
shell-tab-group-colour-purple = Purple
shell-tab-group-colour-cyan = Cyan
shell-tab-group-colour-orange = Orange

## A tab, in the tab strip or a pane's bar (ui/shell.js, pane.js, ghost.js).

# The title of a tab whose page has none yet.
shell-tab-untitled = New tab
# The tab's speaker button (it's playing sound).
shell-tab-mute = Mute
shell-tab-unmute = Unmute
shell-tab-close = Close
shell-tab-close-tab = Close tab
shell-tab-close-split = Close split and all its tabs
# What screen readers call a tab: its title ($title) and address ($url).
shell-tab-label-url = { $title }, { $url }
# A tab in a sandbox (or a private tab): what it's called ($label: its
# title, or shell-tab-label-url), then its sandbox's kind ($kind) and
# number ($number).
shell-tab-label-sandboxed = { $label }, { $kind ->
        [tor] tor { $number }
        [private] private { $number }
       *[sandbox] sandbox { $number }
    }
# The same, for a tab in a saved sandbox. $name: the sandbox's name.
shell-tab-label-kept = { $label }, sandbox { $name }
# A split, as one entry in the tab strip. $count: how many panes it has;
# $titles: their titles, one after another.
shell-tab-split-label = { $count ->
        [one] Split view, { $count } pane: { $titles }
       *[other] Split view, { $count } panes: { $titles }
    }

## A sandbox's name: the sign-ins of its own a tab or a page has
## (ui/sandbox-marks.js; also on the new tab page and in the sidebar).
## $kind: sandbox, private (a private tab's) or tor (a private tab with
## Tor's); $number: its number.

shell-sandbox-label = { $kind ->
        [tor] Tor { $number }
        [private] Private { $number }
       *[sandbox] Sandbox { $number }
    }

## The toolbar (ui/shell.html) and a pane's bar (ui/pane.html).

shell-back =
    .data-tip = Back
    .aria-label = Back
shell-forward =
    .data-tip = Forward
    .aria-label = Forward
shell-reload =
    .aria-label = Reload
# The reload button's hint, or while the page loads (shell-stop-tip) its
# stop button's.
shell-reload-tip = Reload
shell-stop-tip = Stop loading
shell-extensions =
    .data-tip = Extensions
    .aria-label = Extensions
# The split button: a click splits the window side by side; resting on it
# shows the other layouts (Snap layouts).
shell-split =
    .aria-label = Split side by side, or rest here for more layouts
# The menu button (the command palette, as a menu).
shell-palette-button =
    .data-tip = Command palette
    .aria-label = Command palette
shell-sidebar =
    .data-tip = Sidebar
    .aria-label = Sidebar

## The address bar (ui/address-bar.js, in ui/shell.html and pane.html), and
## the buttons in it.

shell-address =
    .placeholder = Search or enter address
    .aria-label = Address and search bar
# The button at its start: the search engine's.
shell-address-engine = Search engine
# $engine: the search engine's name.
shell-address-search-with = Search with { $engine }
shell-address-engine-named = Search engine: { $engine }
# The same button, while the page's address is shown: how safe its
# connection is (shell-address-not-secure and -dangerous are shown on it,
# a word or two).
shell-address-not-secure = Not secure
shell-address-dangerous = Dangerous
shell-address-site-info = View site information
shell-address-site-secure = Connection is secure: view site information
shell-address-site-onion = Onion site, through Tor: view site information
shell-address-site-not-secure = Not secure: view site information
shell-address-site-dangerous = Dangerous: view site information
# Pop-ups the page wasn't allowed to open. $count: how many.
shell-address-popups =
    .aria-label = Pop-ups blocked
shell-address-popups-tip = { $count ->
        [one] Pop-up blocked
       *[other] { $count } pop-ups blocked
    }
# The page's sandbox. $sandbox: its name (shell-sandbox-label).
shell-address-sandbox-tip = { $sandbox }: sign-ins of its own, nothing kept once its last tab closes
shell-address-sandbox-tor-tip = { $sandbox }: through Tor, with sign-ins of its own, nothing kept once its last tab closes
# A saved sandbox's. $sandbox: its name, as the user called it.
shell-address-kept-tip = { $sandbox }: sign-ins of its own, kept until you delete this sandbox
# A zoom or a volume level. $value: the number (100 for 100%).
shell-percent = { $value }%
# The page's zoom (while it isn't 100%). $zoom: the number (110 for 110%).
shell-address-zoom-tip = Zoom: { $zoom }%
shell-address-zoom-label = Zoom { $zoom }%
shell-address-reader = Reader view
shell-address-reader-close = Close reader view
# $language: the page's language's name (French, say).
shell-address-translated = Translated from { $language }
shell-address-translate-from = Translate from { $language }
shell-address-translate = Translate this page
shell-address-bookmark = Bookmark this page
shell-address-bookmark-edit = Edit bookmark
# Empties the address bar.
shell-address-clear =
    .data-tip = Clear
    .aria-label = Clear

## A pane's bar, in a split (ui/pane.*): its tabs and address bar, as the
## window's toolbar has them.

shell-pane-title = Pane bar
shell-pane-tabs =
    .aria-label = Tabs in this pane
shell-pane-new-tab =
    .data-tip = New tab in this pane
    .aria-label = New tab in this pane
shell-pane-address =
    .placeholder = Search or enter address
    .aria-label = Address and search bar for this pane
# The pin that keeps the bar out (or, shell-pane-unstick-tip, lets it hide
# again while the pointer's away).
shell-pane-sticky =
    .aria-label = Keep this bar visible
shell-pane-sticky-tip = Keep this bar visible
shell-pane-unstick-tip = Auto-hide this bar
# A link’s peek: the card a link opens in over its page (Shift+click, or
# “Peek at link”). Its bar’s buttons: the card’s address copied (and, for a
# moment after, that it has been); the card’s page made a tab, or a pane
# beside the page it was opened from; and the card put away.
shell-peek-copy = Copy link
shell-peek-copied = Copied
shell-peek-tab = Open as a tab
shell-peek-split = Open beside
shell-peek-close = Close (Esc)
shell-pane-split-right =
    .data-tip = Split this pane side by side
    .aria-label = Split this pane side by side
shell-pane-split-down =
    .data-tip = Split this pane top and bottom
    .aria-label = Split this pane top and bottom
shell-pane-close =
    .data-tip = Close pane and its tabs
    .aria-label = Close pane
shell-pane-menu =
    .data-tip = Menu
    .aria-label = Menu

## Find in page (ui/find.*).

## The bookmarks bar, under the toolbar: its name, the menu at its end of those
## that don’t fit, the folder after them (ours: "Bookmarks"), and what it
## says with nothing on it.

shell-bookmarks-bar =
    .aria-label = Bookmarks bar
shell-bookmarks-bar-more =
    .data-tip = More bookmarks
    .aria-label = More bookmarks
shell-bookmarks-bar-other = Bookmarks
shell-bookmarks-bar-empty = Bookmarks in your Bookmarks bar folder show here. Right-click to add this page.

shell-find-title = Find in page
shell-find-text =
    .placeholder = Find in page
    .aria-label = Find in page
shell-find-previous =
    .data-tip = Previous
    .aria-label = Previous match
shell-find-next =
    .data-tip = Next
    .aria-label = Next match
shell-find-close =
    .data-tip = Close
    .aria-label = Close
# A button: every match in the page in a list, to choose among.
shell-find-list =
    .data-tip = List all matches
    .aria-label = List all matches
# A checkbox: every match highlighted on the page, not only the one picked.
shell-find-highlight-all = Highlight all
shell-find-none = No results
# $active: which match is picked; $matches: how many there are.
shell-find-count = { $active } of { $matches }
# Past this many matches the page stops counting. $active: which match is
# picked; $limit: how many are counted at most (1000).
shell-find-count-limit =
    { $limit ->
        [one] { $active } of more than { $limit }
       *[other] { $active } of more than { $limit }
    }

## The command palette (ui/overlay.*): commands and history, also opened as
## the browser's menu. What it lists comes from menus.ftl.

shell-palette-title = Command palette
shell-palette =
    .aria-label = Command palette
shell-palette-query =
    .placeholder = Search commands and history, or enter an address
# Along its bottom: the keys, then what they do.
shell-palette-choose = <kbd>↑</kbd><kbd>↓</kbd> choose
shell-palette-run = <kbd>Enter</kbd> run
shell-palette-close = <kbd>Esc</kbd> close
shell-palette-nothing = Nothing found

## Find in all open tabs (Ctrl+Shift+F): the palette as a list of what's
## found in the tabs' pages, each match under its tab's title.

shell-findall-query-tabs =
    .placeholder = Find in all open tabs
    .aria-label = Find in all open tabs
shell-findall-query-page =
    .placeholder = Find in this tab
    .aria-label = Find in this tab
# Two buttons under the field: where to look.
shell-findall-scope-tabs = All tabs
shell-findall-scope-page = This tab
# With nothing typed yet.
shell-findall-empty = Type what to look for
# How many were found: in all, and beside each tab's title.
shell-findall-count =
    { $count ->
        [one] { $count } match
       *[other] { $count } matches
    }
# The counting stops at a limit. $count: how many were counted (1000).
shell-findall-count-more =
    { $count ->
        [one] More than { $count } match
       *[other] More than { $count } matches
    }
# Under a tab's matches, when it has more than the list shows.
shell-findall-more = More matches in this tab aren’t listed
# Under the list. A tab that's asleep has no page loaded to search.
shell-findall-asleep =
    { $count ->
        [one] { $count } tab is asleep and wasn’t searched
       *[other] { $count } tabs are asleep and weren’t searched
    }
# Along its bottom: the key, then what it does.
shell-findall-go = <kbd>Enter</kbd> go to match
# Along its bottom: the keys that go through the matches once the list is
# closed. $next, $previous: the keys (F4, Shift+F4).
shell-findall-step = { $next } next, { $previous } previous, once closed
# Its zoom row: Zoom, then − (shell-palette-zoom-out), the level (a click
# puts it back to 100%), + and full screen.
shell-palette-zoom = Zoom
shell-palette-zoom-reset = Back to 100%
shell-palette-zoom-out = Zoom out
shell-palette-zoom-in = Zoom in
shell-palette-full-screen = Full screen

## Snap layouts (ui/snap.*): the layouts picker under the split button, and
## then, in each new space, a choice of tab for it.

shell-snap-title = Snap layouts
shell-snap-picker =
    .aria-label = Snap layouts
# Under the layouts (a layout's name in its place, as one's pointed at).
shell-snap-caption = Choose where this tab goes
# A space in a layout, for screen readers. $layout: the layout's name;
# $number: which space; $count: how many it has.
shell-snap-space = { $layout }, space { $number } of { $count }
shell-snap-choose = Choose a tab for this space
shell-snap-keep = Keep new tab

## Suggestions under the address bar (ui/suggest.*).

shell-suggest-title = Suggestions
shell-suggest-rows =
    .aria-label = Suggestions
# A suggestion under the address bar, picked with the arrow keys, as screen
# readers say it. $title: what it shows (what was typed, a search, a page's
# title); $kind: what it is (search, url, bookmark or page, a page from
# history).
shell-suggest-picked =
    { $kind ->
        [search] { $title }, search
        [url] { $title }, address
        [bookmark] { $title }, bookmark
       *[page] { $title }, from history
    }

## A tab's preview card, as the pointer rests on the tab (ui/preview.*).

shell-preview-title = Tab preview
# How much memory. $size: gigabytes, with one decimal.
shell-preview-gigabytes = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } GB
# $size: megabytes, under 100 (with one decimal).
shell-preview-megabytes-tenths = { NUMBER($size, minimumFractionDigits: 1, maximumFractionDigits: 1) } MB
# $size: megabytes, 100 or more (a whole number).
shell-preview-megabytes = { NUMBER($size, useGrouping: "false") } MB
# $size: how much (shell-preview-gigabytes, -megabytes), in bold.
shell-preview-memory = Memory { $size }
# $size: as above; $count: how many other tabs share its process.
shell-preview-memory-shared = { $count ->
        [one] Memory { $size } · shared with { $count } other tab
       *[other] Memory { $size } · shared with { $count } other tabs
    }
# A tab put to sleep (its page closed) or hibernating (frozen, its memory
# mostly on disk); then what that means. $sleeping, $hibernating: those
# words, in bold; $size: how much of it is in memory.
shell-preview-sleeping = Sleeping
shell-preview-sleeping-line = { $sleeping } · loads again when you open it
shell-preview-hibernating = Hibernating
shell-preview-hibernating-line = { $hibernating } · { $size } in RAM, the rest on disk
# A split's card. $count: how many panes, or how many tabs in a pane.
shell-preview-split = { $count ->
        [one] Split view · { $count } pane
       *[other] Split view · { $count } panes
    }
shell-preview-tabs = { $count ->
        [one] { $count } tab
       *[other] { $count } tabs
    }

## Other views over the window: a button's hint, a dragged tab.

shell-tooltip-title = Hint
shell-ghost-title = Dragged tab

## A site's question (ui/prompt.*): what it asks comes from prompts.ftl; the
## lists of devices and of screens and windows to share are named here.

shell-prompt-title = Site permission
shell-prompt-camera = Camera
shell-prompt-microphone = Microphone
shell-prompt-screen-or-window = Screen or window
shell-prompt-speakers = Speakers
# The tabs over the pictures of what can be shared.
shell-prompt-screens = Screens
shell-prompt-windows = Windows
# Its close button.
shell-prompt-not-now = Not now
# Under the pictures, once a whole screen, or one of the browser's windows,
# is chosen.
shell-prompt-warning-screen = Only share a whole screen with sites you trust: everything on it shows, your other tabs and windows too.
shell-prompt-warning-browser = Only share { -brand-name }’s windows with sites you trust: what’s in your other tabs can show.

## The right-click menus (ui/menu.*): a tab's, and what the view writes
## itself in the others (the rest comes from menus.ftl).

shell-menu-title = Menu

## A tab's menu (or a split's, its entry in the tab strip).

shell-menu-pin-tab = Pin tab
shell-menu-unpin-tab = Unpin tab
shell-menu-pin-split = Pin split
shell-menu-unpin-split = Unpin split
shell-menu-to-sidebar = Move to sidebar
shell-menu-to-workspace = Move to workspace
shell-menu-new-workspace = New workspace…
# The tab's sandbox (sign-ins of its own). $kind: sandbox, private (a
# private tab's) or tor (a private tab with Tor's); $number: its number.
# Then its hint (shell-menu-own-sign-ins), short.
shell-menu-in-sandbox = { $kind ->
        [tor] In private tab with Tor { $number }
        [private] In private tab { $number }
       *[sandbox] In sandbox { $number }
    }
shell-menu-own-sign-ins = own sign-ins
shell-menu-tor-circuit = New Tor circuit for this tab
shell-menu-sandbox = Sandbox this tab
# Under it, where its site has saved sandboxes: after them, a new one, as
# "Sandbox this tab" is with none.
shell-menu-sandbox-new = New sandbox
shell-menu-private = Make this tab private
# The hint after those two: the tab's page loses its sign-ins.
shell-menu-signs-out = signs out
# A sandbox’s tab, a private tab’s or a Tor tab’s: its page in a normal tab
# in its place, with the user’s own sign-ins (the hint).
shell-menu-to-normal = Open in a normal tab
shell-menu-signs-in = your sign-ins
shell-menu-sandbox-beside = Open sandboxed copy beside it
shell-menu-private-beside = Open private tab beside it
shell-menu-tor-beside = Open private tab with Tor beside it
# A saved sandbox: one the user named, whose sign-ins stay until they delete
# it. In a tab's menu: which one it's in ($name), then its hint, short; the
# one it's in renamed or deleted; and a sandbox kept (then its hint, short).
shell-menu-in-kept = In the sandbox { $name }
shell-menu-kept-sign-ins = sign-ins kept
shell-menu-kept-rename = Rename this sandbox…
shell-menu-kept-delete = Delete this sandbox…
shell-menu-keep-sandbox = Keep this sandbox…
shell-menu-keeps-sign-ins = keeps its sign-ins
# To where they're listed, to rename and delete: Settings > Sites.
shell-menu-manage-kept = Manage saved sandboxes…
# Resting: hibernating keeps the page as it is (its memory moved to disk);
# sleeping closes it (it loads again when it's opened). Each with a short hint.
shell-menu-wake = Wake up
shell-menu-hibernate = Hibernate
shell-menu-hibernate-hint = keeps its state
shell-menu-sleep = Put to sleep
shell-menu-sleep-hint = frees all memory
# A tab resting while it shows (put to rest there, or kept so): its page blurred,
# under a card with its state, what that means, and a Wake up button (shell-menu-wake).
shell-rest-hibernating = Hibernating
shell-rest-hibernating-about = Frozen just as it was, its memory set aside. It wakes exactly where you left it.
shell-rest-sleeping = Asleep
shell-rest-sleeping-about = Closed to free its memory. Woken, it loads again where you left it.
shell-menu-pip = Picture-in-picture
shell-menu-pip-exit = Exit picture-in-picture
# A page's full screen filling only its tab's place in the window.
shell-menu-video-in-pane = Video sandboxing
# The tab's volume slider.
shell-menu-volume = Volume
shell-menu-save-split = Save split to new tab page
shell-menu-close-tab = Close tab
shell-menu-close-split = Close split
shell-menu-close-others = Close other tabs
# The tabs before this one in the strip: to its left (in a right-to-left
# language, where the strip runs the other way, to its right; and the next
# one, to its left).
shell-menu-close-left = Close tabs to the left
shell-menu-close-right = Close tabs to the right
shell-menu-close-all = Close all tabs

## The downloads menu's rows (the downloads button's), and the extensions
## button's.

# $action: what a row's button does (its label); $name: the download's file
# or the extension.
shell-menu-action-on = { $action }: { $name }
# $name: the file's name.
shell-menu-download-open = Open { $name }
shell-menu-download-choose-files = Choose files
shell-menu-download-cancel = Cancel
shell-menu-download-pause = Pause
shell-menu-download-resume = Resume
shell-menu-download-show = Show in folder
shell-menu-download-stop-seeding = Stop seeding
shell-menu-download-remove = Remove from list
shell-menu-download-retry = Try again
# A file that could harm the computer: deleted, or kept all the same.
shell-menu-download-discard = Delete
shell-menu-download-keep = Keep
shell-menu-download-delete = Delete file (to the Recycle Bin)
shell-menu-download-anyway = Download anyway
# Under a download's name.
shell-menu-download-insecure = Downloaded insecurely: it could have been changed
shell-menu-download-harmful = This type of file can harm your computer
# Where it came from is on Google Safe Browsing's lists (credited so, as Google asks).
shell-menu-download-flagged = Possibly malware (advisory provided by Google)
# $received: how much has come (1.5 MB, say); $total: of how much; $left:
# the time it has left (3 min left, say).
shell-menu-download-progress = { $received } of { $total }
shell-menu-download-progress-left = { $received } of { $total }, { $left }
shell-menu-download-cancelled = Cancelled
shell-menu-download-gone = Moved or deleted
shell-menu-download-blocked = Blocked: the page tried to download several files
shell-menu-download-failed = Failed
# An extension not allowed in the tab in front. $kind: that tab's kind
# (Tor tabs, say).
shell-menu-extension-kept-out = Not in { $kind }
shell-menu-extension-no-button = No button
# $name: the extension's name.
shell-menu-extension-manage = { $name } has no button of its own: manage it
shell-menu-extension-pin-toolbar = Pin to toolbar
shell-menu-extension-unpin-toolbar = Unpin from toolbar
shell-menu-extension-pin-address = Pin inside address bar
shell-menu-extension-unpin-address = Unpin from address bar

## A question in the menus' view (a dialog: the rest of it comes from
## prompts.ftl).

shell-menu-save-in = Save in
shell-menu-all-files = All files
# A torrent's files ticked. $chosen: how much they come to (1.5 MB, say);
# $total: how much all its files do.
shell-menu-files-chosen = { $chosen } of { $total }
shell-menu-nothing-to-choose = Nothing to choose from.
# How strong a new password is, as it's typed (one of five); then it's
# good enough (shell-menu-strength-enough), or what's wrong with it
# (shell-menu-strength-said). $strength: how strong; $said: what's wrong (a
# sentence).
shell-menu-strength-very-weak = Very weak
shell-menu-strength-weak = Weak
shell-menu-strength-fair = Fair
shell-menu-strength-good = Good
shell-menu-strength-strong = Strong
shell-menu-strength-enough = { $strength }: good enough.
# A profile's colours to choose among (prompts-profile-look), each a round
# swatch; this is what a screen reader calls one. $number: which (1 to 8).
shell-menu-profile-colour = Colour { $number }
# A tab's menu: into a tab group (a new one, or one of the strip's, listed
# under -to-tab-group), or out of its own (-move-to-tab-group: into another).
shell-menu-to-new-tab-group = Add to new group
shell-menu-to-tab-group = Add to group
shell-menu-from-tab-group = Remove from group
shell-menu-move-to-tab-group = Move to group
shell-menu-new-tab-group = New group
shell-menu-strength-said = { $strength }. { $said }

## The bar while a screen, a window or a tab is shared (ui/indicator.*),
## in a small window of its own on top of the others.

shell-indicator-title = { -brand-name } is sharing
shell-indicator-what =
    .title = Go to the tab that’s sharing
shell-indicator-stop = Stop sharing
shell-indicator-hide =
    .title = Hide
# What's shared (or in use, with nothing shared).
shell-indicator-screen = Sharing your screen
shell-indicator-window = Sharing a window
shell-indicator-browser-window = Sharing a { -brand-name } window
shell-indicator-tab = Sharing a tab
shell-indicator-camera = Using your camera
shell-indicator-microphone = Using your microphone
# $what: one of those, while it's paused.
shell-indicator-paused = { $what } (paused)
# Who it's shared with. $site: the site (or an extension, or a file's
# name); $more: how many others it's shared with too.
shell-indicator-with = with { $site }
shell-indicator-with-more = with { $site } and { $more } more
# A page opened from a file, in place of $site.
shell-indicator-local-file = a file on this computer
shell-indicator-microphone-mute = Mute the microphone
shell-indicator-microphone-unmute = Unmute the microphone
shell-indicator-camera-off = Turn the camera off
shell-indicator-camera-on = Turn the camera on
