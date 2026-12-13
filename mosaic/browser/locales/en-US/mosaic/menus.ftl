# Menus: a page's, a tab's, the strip's, a text field's; the palette and its
# commands; keys' names (ui/menu.*; modules/core/context-menu.sys.mjs,
# commands.sys.mjs; window/menus.mjs, palette.mjs). And the window's other
# menus: the site menu and pop-ups', the address bar's engines and
# suggestions, bookmarks', workspaces', zoom's and translating's; and the
# snap layouts' names (window/sites.mjs, address-bar.mjs, bookmarks.mjs,
# workspaces.mjs, zoom.mjs, tools.mjs; modules/core/snap-layouts.sys.mjs).

## Commands (modules/core/commands.sys.mjs): the command palette lists
## them, a search there matches their words, and Settings' Keyboard
## shortcuts page names them. "(toggle)": choosing it turns the setting on,
## or off again.

menus-command-new-tab = New tab
menus-command-new-private-tab = New private tab
menus-command-new-tor-tab = New private tab with Tor
menus-command-new-sandbox-tab = New sandbox tab
menus-command-new-window = New window
menus-command-close-tab = Close tab
menus-command-close-all-tabs = Close all tabs
menus-command-reopen-closed-tab = Reopen closed tab
menus-command-recently-closed = Recently closed tabs and windows
menus-command-save-session = Save this window as a session…
menus-command-sessions = Saved sessions
menus-command-new-workspace = New workspace…
menus-command-next-workspace = Next workspace
menus-command-previous-workspace = Previous workspace
menus-command-rename-workspace = Rename this workspace…
menus-command-delete-workspace = Delete this workspace…
menus-command-next-tab = Next tab
menus-command-previous-tab = Previous tab
# $number: which of the strip's entries (1 to 8), as Ctrl+1 to Ctrl+8 go to them.
menus-command-select-tab = Go to tab { $number }
menus-command-select-last-tab = Go to the last tab
menus-command-focus-address = Focus address bar
menus-command-command-palette = Command palette
menus-command-back = Back
menus-command-forward = Forward
menus-command-reload = Reload page
menus-command-hard-reload = Reload page, skipping the cache
menus-command-stop = Stop loading
menus-command-find = Find in page
menus-command-find-next = Find next
menus-command-find-previous = Find previous
menus-command-find-in-tabs = Find in all open tabs
menus-command-find-in-tabs-next = Next match in all tabs
menus-command-find-in-tabs-previous = Previous match in all tabs
menus-command-zoom-in = Zoom in
menus-command-zoom-out = Zoom out
menus-command-zoom-reset = Reset zoom to 100%
menus-command-history = History
menus-command-downloads = Downloads
menus-command-toggle-sidebar = Sidebar
menus-command-bookmark-page = Bookmark this page
menus-command-bookmarks = Bookmarks
menus-command-toggle-bookmarks-bar = Bookmarks bar (toggle)
menus-command-extensions = Extensions
menus-command-passwords = Passwords, addresses and payment methods
menus-command-addresses = Addresses
menus-command-payment-methods = Payment methods
menus-command-import = Import from another browser
# The welcome tour's pages.
menus-command-welcome = Welcome: what { -brand-name } does
menus-command-toggle-downloads-button = Always show the downloads button (toggle)
menus-command-toggle-gaming-mode = Gaming mode (toggle)
menus-command-settings = Settings
menus-command-focus-prompt = Answer a site’s question (permission prompt)
menus-command-clear-browsing-data = Clear browsing data…
# The new pane goes after this one: to its right (to its left in a
# right-to-left language, where panes are laid out the other way).
menus-command-split-right = Split pane right
menus-command-split-down = Split pane down
menus-command-snap-layouts = Snap layouts…
menus-command-close-pane = Close pane and its tabs
menus-command-sandbox-tab = Sandbox this tab (sign-ins of its own; signs out)
menus-command-private-tab = Make this tab private (signs out)
menus-command-sandbox-beside = Open sandboxed copy beside this tab
menus-command-private-beside = Open private tab beside this tab
menus-command-tor-beside = Open private tab with Tor beside this tab
menus-command-new-tor-circuit = New Tor circuit for this tab
# A saved sandbox: a sandbox the user named, whose sign-ins stay until they
# delete it.
menus-command-keep-sandbox = Keep this tab’s sandbox…
menus-command-rename-kept-sandbox = Rename this tab’s saved sandbox…
menus-command-delete-kept-sandbox = Delete this tab’s saved sandbox…
menus-command-new-private-window = New private window
menus-command-new-tor-window = New private window with Tor
menus-command-new-sandbox-window = New sandbox window
menus-command-toggle-pane-bar = Keep pane bar visible (toggle)
menus-command-toggle-scrollable-tabs = Scrollable tabs in split panes (toggle)
menus-command-toggle-search-suggestions = Search suggestions from the search engine (toggle)
# Cloudflare Security, Cloudflare Family, AdGuard DNS, Quad9, Cloudflare, Google Public DNS: their names.
menus-command-dns-cloudflare-security = Secure DNS: Cloudflare Security (blocks malicious domains; default)
menus-command-dns-cloudflare-family = Secure DNS: Cloudflare Family (blocks malicious domains and adult content)
menus-command-dns-adguard = Secure DNS: AdGuard DNS (blocks ads and trackers)
menus-command-dns-quad9 = Secure DNS: Quad9 (blocks malicious domains)
menus-command-dns-cloudflare = Secure DNS: Cloudflare (1.1.1.1)
menus-command-dns-google = Secure DNS: Google Public DNS
menus-command-dns-off = Secure DNS: off, use your computer's own DNS (as your router sets it)
menus-command-toggle-rest-tabs = Hibernate and sleep background tabs automatically (toggle)
menus-command-equalize-panes = Make panes equal size
# The pane on that side of the screen (by the arrow keys), in any language.
menus-command-focus-left = Focus pane to the left
menus-command-focus-right = Focus pane to the right
menus-command-focus-up = Focus pane above
menus-command-focus-down = Focus pane below
menus-command-devtools = Developer tools for this page
menus-command-screenshot = Screenshot: an area, or the whole page
menus-command-reader-view = Reader view
menus-command-translate-page = Translate this page
menus-command-view-source = View page source
menus-command-task-manager = Task manager: memory and processor use of each tab
menus-command-block-element = Block an element on this page
menus-command-video-in-pane = Video sandboxing for this tab: full screen in its pane (toggle)
menus-command-export-bookmarks = Export bookmarks to a file…
menus-command-import-bookmarks-file = Import bookmarks from a file…
menus-command-print = Print…
menus-command-quit = Exit

## Keys' names, as shortcuts are shown in menus, the palette and hints
## (Ctrl+Shift+T, Alt+Left, Shift+Enter): each as the key's own label
## names it on keyboards in the language, as short as it can be.

menus-key-ctrl = Ctrl
menus-key-alt = Alt
menus-key-shift = Shift
menus-key-left = Left
menus-key-right = Right
menus-key-up = Up
menus-key-down = Down
menus-key-home = Home
menus-key-end = End
menus-key-page-up = PageUp
menus-key-page-down = PageDown
menus-key-insert = Insert
menus-key-delete = Delete
menus-key-backspace = Backspace
menus-key-enter = Enter
menus-key-space = Space
menus-key-tab = Tab
menus-key-esc = Esc
# The keypad's +, - and 0 keys.
menus-key-numpad-add = NumpadAdd
menus-key-numpad-subtract = NumpadSubtract
menus-key-numpad-0 = Numpad0

## Why keys can't be a command's shortcut, as Settings' Keyboard shortcuts
## page says when they're pressed for one. $keys: the keys (Ctrl+C).

menus-shortcut-bad-key = That key can’t be a shortcut.
menus-shortcut-not-one = That isn’t a shortcut.
# Ctrl, Alt: the keys, as menus-key-ctrl and menus-key-alt name them.
menus-shortcut-needs-modifier = A shortcut needs Ctrl or Alt (or an F key).
menus-shortcut-taken-select-all = { $keys } is for selecting everything, everywhere. Choose other keys.
menus-shortcut-taken-copy = { $keys } is for copying, everywhere. Choose other keys.
menus-shortcut-taken-paste = { $keys } is for pasting, everywhere. Choose other keys.
menus-shortcut-taken-cut = { $keys } is for cutting, everywhere. Choose other keys.
menus-shortcut-taken-undo = { $keys } is for undoing, everywhere. Choose other keys.
menus-shortcut-taken-redo = { $keys } is for redoing, everywhere. Choose other keys.
menus-shortcut-taken-paste-plain = { $keys } is for pasting as plain text, everywhere. Choose other keys.
menus-shortcut-taken-delete-word = { $keys } is for deleting a word, everywhere. Choose other keys.
menus-shortcut-taken-move-words = { $keys } is for moving by words, everywhere. Choose other keys.
menus-shortcut-taken-select-words = { $keys } is for selecting by words, everywhere. Choose other keys.
menus-shortcut-taken-start = { $keys } is for going to the start, everywhere. Choose other keys.
menus-shortcut-taken-end = { $keys } is for going to the end, everywhere. Choose other keys.
menus-shortcut-taken-select-start = { $keys } is for selecting to the start, everywhere. Choose other keys.
menus-shortcut-taken-select-end = { $keys } is for selecting to the end, everywhere. Choose other keys.
menus-shortcut-taken-close-window = { $keys } is for closing the window, everywhere. Choose other keys.
menus-shortcut-taken-switch-apps = { $keys } is for switching apps, everywhere. Choose other keys.
menus-shortcut-taken-window-menu = { $keys } is for the window’s menu, everywhere. Choose other keys.
# Windows (the system) uses these keys itself.
menus-shortcut-taken-windows = { $keys } is for Windows, everywhere. Choose other keys.
# Task Manager: Windows' own, as Windows names it.
menus-shortcut-taken-task-manager = { $keys } is for Task Manager, everywhere. Choose other keys.

## Editing, in any text field's menu (a page's, the address bar's): spelling
## first, then the usual commands.

# A sign-in's two-factor code typed in for it (the sign-in's username beside it).
menus-edit-fill-code = Fill two-factor code
menus-edit-no-suggestions = No spelling suggestions
menus-edit-add-word = Add to dictionary
menus-edit-undo = Undo
menus-edit-redo = Redo
menus-edit-cut = Cut
menus-edit-copy = Copy
menus-edit-paste = Paste
menus-edit-paste-plain = Paste as plain text
menus-edit-select-all = Select all
# Opens a submenu: spell check on or off in the field, and its languages.
menus-edit-spell = Spell check
menus-edit-spell-toggle = Check spelling in this box
menus-edit-spell-languages = Languages…
# An address field's: going straight to what's been copied (an address), or
# searching for it.
menus-edit-paste-go = Paste and go
menus-edit-paste-search = Paste and search

## A page's menu (right-clicking it): a link, a picture, a video or sound,
## selected text, or the page itself.

menus-page-copy-email = Copy email address
menus-page-link-tab = Open link in new tab
menus-page-link-sandbox = Open link in new sandbox tab
menus-page-link-split = Open link in split view
menus-page-link-peek = Peek at link
# The sides a split view’s new pane opens at (a submenu of “Open link in split view” and the like). Right to left, panes are mirrored: “right” is the side the interface ends at.
menus-page-split-right = Right
menus-page-split-left = Left
menus-page-split-top = Top
menus-page-split-bottom = Bottom
menus-page-link-window = Open link in new window
menus-page-link-private = Open link in private tab
menus-page-link-tor = Open link in private tab with Tor
menus-page-link-pin = Pin link to sidebar
menus-page-link-copy = Copy link address
menus-page-link-save = Save link as…
menus-page-image-tab = Open image in new tab
menus-page-image-sandbox = Open image in new sandbox tab
menus-page-image-private = Open image in private tab
menus-page-image-tor = Open image in private tab with Tor
menus-page-image-split = Open image in split view
menus-page-image-save = Save image as…
menus-page-image-copy = Copy image
menus-page-image-copy-address = Copy image address
menus-page-media-play = Play
menus-page-media-pause = Pause
menus-page-media-mute = Mute
menus-page-media-unmute = Unmute
menus-page-media-loop = Loop
menus-page-media-controls = Show controls
# A video in a window of its own, over the others (and back).
menus-page-media-pip = Picture-in-picture
menus-page-media-pip-exit = Exit picture-in-picture
menus-page-video-tab = Open video in new tab
menus-page-video-sandbox = Open video in new sandbox tab
menus-page-video-private = Open video in private tab
menus-page-video-tor = Open video in private tab with Tor
menus-page-video-split = Open video in split view
menus-page-video-save = Save video as…
menus-page-video-copy-address = Copy video address
menus-page-audio-save = Save audio as…
menus-page-audio-copy-address = Copy audio address
# $text: the selected text (an address: example.com/page), cut short with "…".
menus-page-go-to = Go to { $text }
# $engine: the search engine's name (Google); $text: the selected text, cut
# short with "…".
menus-page-search = Search { $engine } for “{ $text }”
menus-page-back = Back
menus-page-forward = Forward
menus-page-reload = Reload
menus-page-print = Print…
menus-page-pin = Pin to sidebar
# Hiding what was right-clicked, on its site from now on (the ad blocker's).
menus-page-block-element = Block element…
# Firefox's developer tools, at what was right-clicked.
menus-page-inspect = Inspect

## New tabs (the + button's menu, and the tab strip's), and the tab strip's
## own menu (right-clicking its empty space).

menus-new-tab = New tab
menus-new-private-tab = New private tab
menus-new-tor-tab = New private tab with Tor
menus-new-sandbox-tab = New sandbox tab
menus-strip-new-window = New window
menus-strip-minimize = Minimize
menus-strip-maximize = Maximize
menus-strip-restore = Restore
menus-strip-close-window = Close window

## The command palette (window/palette.mjs): what it finds for what's typed,
## and a pane bar's buttons that didn't fit, first in its menu.

# $text: what's typed, searched for with the search engine.
menus-palette-search = Search for “{ $text }”
# $url: the address what's typed goes to.
menus-palette-go = Go to { $url }
# $name: a workspace's name.
menus-palette-workspace = Switch to workspace “{ $name }”
# $name: a saved session's name.
menus-palette-session = Open session “{ $name }”
# A closed window, to open again. $title: its tab in front's title.
menus-palette-reopen-window = Reopen window: { $title }
# A closed tab, to open again. $title: its page's title.
menus-palette-reopen = Reopen { $title }
# How many tabs a session, a closed window or a workspace has (beside its
# name, in the palette and the workspaces' menu).
menus-tab-count =
    { $count ->
        [one] { $count } tab
       *[other] { $count } tabs
    }
menus-pane-extensions = Extensions
menus-pane-split-right = Split this pane side by side
menus-pane-split-down = Split this pane top and bottom
menus-pane-sticky = Keep this bar visible
menus-pane-unstick = Auto-hide this bar
menus-pane-close = Close pane and its tabs
menus-pane-downloads = Downloads

## The address bar's suggestions as it's typed in (window/address-bar.mjs):
## beside what's typed, what choosing it does.

# $engine: the search engine's name (Google).
menus-suggest-search = { $engine } search
menus-suggest-go = Go to page

## The site menu (the button at the start of the address bar): how safe the
## page's connection is (in bold, with a line under it saying more), and what
## the site's allowed. $site: the site's name (example.com).

menus-site-secure = Connection is secure
menus-site-secure-more = What you send this site is private.
menus-site-not-secure = Connection is not secure
menus-site-insecure-more = Don’t enter passwords or card details: others could see them.
# A site without https, stopped by the warning page.
menus-site-http-more = This site doesn’t offer a secure connection.
menus-site-cert-more = The site’s certificate isn’t valid, so it wasn’t opened.
# An onion site: one reached only through Tor.
menus-site-onion = Onion site
menus-site-onion-more = Through Tor, encrypted all the way.
menus-site-local = A page on this computer
menus-site-local-more = Served from this computer.
menus-site-file = A file on this computer
menus-site-file-more = Opened from a file.
menus-site-other = A page made by the browser or a site
menus-site-other-more = Not from a web address.
# An https page whose connection isn’t known yet: still loading, or restored
# and not loaded again since.
menus-site-unchecked = Connection not checked yet
menus-site-unchecked-more = Reload the page to see whether it’s secure.
menus-site-dangerous = Dangerous site
menus-site-dangerous-more = Known for phishing or malware: it was stopped.
menus-site-malware-more = Known for spreading malware: it was stopped.
menus-site-phishing-more = Known for phishing: it was stopped.
menus-site-listed = Blocked by your filter lists
menus-site-listed-more = A filter list says not to open it: it was stopped.
menus-site-crashed = This page crashed
menus-site-crashed-more = Reload it to try again.
menus-site-failed = This page couldn’t be opened
menus-site-failed-more = Nothing was loaded from the site.
# The shields: the ad blocker, on the site or not.
menus-site-shields = Block ads and trackers on { $site }
# $count: how many ads and trackers the shields stopped on the page.
menus-site-shields-count =
    { $count ->
        [0] None blocked on this page
       *[other] { $count } blocked on this page
    }
menus-site-shields-down = Shields are down here
menus-site-block-element = Block an element on this page…
# In a private tab: showing again what was blocked on the site there.
menus-site-unblock-elements =
    { $count ->
        [one] Show the blocked element again
       *[other] Show the { $count } blocked elements again
    }
menus-site-popups = Pop-ups and redirects on { $site }
# Asking again before leaving its pages, after "Don’t ask again" in a "Leave site?".
menus-site-leave-ask = Ask before leaving { $site }
# Keeping every extension off the site (a bank, an email), but those let run
# on restricted sites (the extensions page).
menus-site-extensions-off = Keep extensions off { $site }
menus-site-cookies-blocked = Cookies blocked on this site
# $count: how many cookies the site keeps.
menus-site-cookies =
    { $count ->
        [0] No cookies kept by { $site }
        [one] { $count } cookie kept by { $site }
       *[other] { $count } cookies kept by { $site }
    }
menus-site-manage-cookies = Cookies and site data…
menus-site-forget = Forget { $site } when its tabs close
menus-site-always-sandbox = Always open { $site } in a sandbox
menus-site-clear-data = Clear cookies and data for { $site }…
# Beside a permission the site's been refused (a tick shows one allowed).
menus-site-permission-blocked = Blocked
# Beside a kind of link to another app the site isn't allowed to open
# by itself: it's asked about each time.
menus-site-permission-asks = Asks first
menus-site-permissions-reset = Reset permissions
menus-site-settings = Site settings
menus-site-tor-circuit = New Tor circuit for this tab

## Blocked pop-ups (the address bar's button for them): each to open, by its
## address.

# A pop-up whose address isn't known.
menus-popups-unnamed = a pop-up
menus-popups-allow = Always allow pop-ups on { $site }

## Translating a page (the address bar's button for it). $from, $to,
## $language: languages' names (French).

menus-translate-done = Translated from { $from } to { $to }
menus-translate-original = Show the original
menus-translate-language = This page is in { $language }
menus-translate-to = Translate to { $language }

## Zoom (the address bar's button while a page isn't at 100%).

# $percent: the page's zoom (110).
menus-zoom-level = Zoom: { $percent }%
menus-zoom-in = Zoom in
menus-zoom-out = Zoom out
menus-zoom-reset = Reset to 100%

## Workspaces (the tab strip's switcher). $name: the one in front's name.

menus-workspace-new = New workspace…
menus-workspace-rename = Rename “{ $name }”…
menus-workspace-delete = Delete “{ $name }”…

## The profile button's menu (beside the window's own buttons): this
## profile, the others (each opens in windows of its own), making one, and
## what's kept in this one.

# Under this profile's name.
menus-profile-edit = Edit profile
menus-profile-add = Add profile
menus-profile-passwords = Passwords and autofill
menus-profile-private = Private window

## A tab group's label's menu (right-clicking it, in the tab strip).

menus-tab-group-edit = Name and colour…
menus-tab-group-new-tab = New tab in group
menus-tab-group-collapse = Collapse group
menus-tab-group-expand = Expand group
menus-tab-group-ungroup = Ungroup
menus-tab-group-close = Close group

## A bookmark's menu, and a folder's (the sidebar's Bookmarks panel).

menus-bookmark-new-folder = New folder…
menus-bookmark-rename = Rename…
menus-bookmark-delete-folder = Delete folder
menus-bookmark-open = Open
menus-bookmark-open-tab = Open in new tab
menus-bookmark-open-background = Open in background tab
menus-bookmark-open-sandbox = Open in new sandbox tab
menus-bookmark-open-private = Open in private tab
menus-bookmark-open-tor = Open in private tab with Tor
menus-bookmark-open-split = Open in split view
menus-bookmark-edit = Edit…
menus-bookmark-copy = Copy address
menus-bookmark-delete = Delete

## The bookmarks bar (window/bookmarks-bar.mjs): its own menu, and what a
## folder of it with nothing in it shows.

menus-bookmarks-bar-add-page = Add this page to the bookmarks bar
menus-bookmarks-bar-hide = Hide the bookmarks bar
menus-bookmarks-empty-folder = Empty

## Snap layouts (modules/core/snap-layouts.sys.mjs): the ready-made splits
## the toolbar's split button offers, by their shapes.

menus-snap-halves = Two columns
menus-snap-wide-narrow = Wide and narrow
menus-snap-thirds = Three columns
menus-snap-main-stack = One large, two stacked
menus-snap-quarters = Four quarters
menus-snap-top-bottom = Top and bottom
