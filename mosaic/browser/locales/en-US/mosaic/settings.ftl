# Settings (ui/pages/settings.*; modules/Settings.sys.mjs and what it
# answers).

## The page: its sections down the side, and the search across them.
## (Search keywords, .data-keywords: words a setting is found by in the
## search, though they're not on it; never shown. Lower case, separated by
## spaces; the English ones can stay beside your language's.)

# The tab's title.
settings-page-title = Settings
settings-heading = Settings
settings-nav =
    .aria-label = Settings sections
settings-nav-general = General
settings-nav-tabs = Tabs and panes
settings-nav-sidebar = Sidebar
settings-nav-panels = Custom panels
settings-nav-shortcuts = Keyboard shortcuts
settings-nav-privacy = Privacy and security
settings-nav-adblock = Ad blocking
settings-nav-sites = Site settings
settings-nav-languages = Languages
settings-nav-downloads = Downloads
settings-nav-gaming = Gaming mode
settings-nav-agents = AI agents
settings-nav-newtab = New tab page
settings-nav-about = About { -brand-name }
# Each section's name, as the search finds it: its name down the side.
settings-section-general =
    .data-title = { settings-nav-general }
settings-section-tabs =
    .data-title = { settings-nav-tabs }
settings-section-sidebar =
    .data-title = { settings-nav-sidebar }
settings-section-panels =
    .data-title = { settings-nav-panels }
settings-section-shortcuts =
    .data-title = { settings-nav-shortcuts }
settings-section-privacy =
    .data-title = { settings-nav-privacy }
settings-section-adblock =
    .data-title = { settings-nav-adblock }
settings-section-sites =
    .data-title = { settings-nav-sites }
settings-section-languages =
    .data-title = { settings-nav-languages }
settings-section-downloads =
    .data-title = { settings-nav-downloads }
settings-section-gaming =
    .data-title = { settings-nav-gaming }
settings-section-agents =
    .data-title = { settings-nav-agents }
settings-section-newtab =
    .data-title = { settings-nav-newtab }
settings-section-about =
    .data-title = { settings-nav-about }
settings-search =
    .placeholder = Search settings
    .aria-label = Search settings
# $query: what's typed in the search box.
settings-search-nothing = No settings match “{ $query }”

## Shared by several sections.

# $value: a number (a volume step, the blur, a zoom, how much is downloaded).
settings-percent = { $value }%
# Said of what's been changed in a box and not saved yet.
settings-not-saved = Not saved yet
# How long ago something was done, put in a sentence as its $when (in place
# of a date, if it was a day or more ago). $minutes, $hours: how many.
settings-ago-now = just now
settings-ago-minutes =
    { $minutes ->
        [one] { $minutes } minute ago
       *[other] { $minutes } minutes ago
    }
settings-ago-hours =
    { $hours ->
        [one] { $hours } hour ago
       *[other] { $hours } hours ago
    }

## General

settings-appearance = Appearance
settings-theme-row =
    .data-keywords = dark mode light mode appearance colour color
settings-theme-name = Theme
settings-theme-about = The browser’s look, and the look sites are asked for
settings-theme-choice =
    .aria-label = Theme
settings-theme-system = System
settings-theme-light = Light
settings-theme-dark = Dark
settings-accent-row =
    .data-keywords = accent colour color highlight blue purple pink red orange green teal graphite windows
settings-accent-name = Accent colour
settings-accent-about =
    { PLATFORM() ->
        [linux] What’s selected, focused or on, all through the browser: one of these, your desktop’s own, or one you pick
       *[other] What’s selected, focused or on, all through the browser: one of these, Windows’ own, or one you pick
    }
settings-accent-choice =
    .aria-label = Accent colour
# The accent colours, each a swatch (its name as its tooltip).
settings-accent-blue = Blue
settings-accent-purple = Purple
settings-accent-pink = Pink
settings-accent-red = Red
settings-accent-orange = Orange
settings-accent-green = Green
settings-accent-teal = Teal
settings-accent-graphite = Graphite
settings-accent-windows =
    { PLATFORM() ->
        [linux] Your desktop’s accent colour
       *[other] Windows’ accent colour
    }
# The swatch that opens a colour picker.
settings-accent-own = A colour you pick
settings-accent-own-field = Accent colour you pick

settings-startup = On startup
settings-startup-choice =
    .aria-label = On startup
settings-startup-restore-row =
    .data-keywords = restore session reopen tabs windows
settings-startup-restore-name = Continue where you left off
settings-startup-restore-about = The windows and tabs that were open come back, each loading when you go to it
settings-startup-newtab-row =
    .data-keywords = startup new tab
settings-startup-newtab-name = Open a new tab page
settings-startup-newtab-about = Start afresh each time
# Under “Continue where you left off”, when Firefox’s own settings
# (about:preferences) mean nothing comes back.
settings-startup-not-kept = They won’t come back: { -brand-name } is set (in about:preferences) to never remember history, or to clear it when it closes.

settings-default-browser = Default browser
settings-default-browser-row =
    .data-keywords = default browser links open
settings-default-browser-name = Default browser
settings-default-browser-unavailable =
    { PLATFORM() ->
        [linux] Only the installed browser can be your default (run from source, the desktop doesn’t know it)
       *[other] Only the installed browser can be your default (run from source, it isn’t registered with Windows)
    }
settings-default-browser-yes = { -brand-name } opens links from other apps
# “Make default”: the button beside it (settings-make-default).
settings-default-browser-no =
    { PLATFORM() ->
        [linux] Links from other apps open in another browser.
       *[other] Links from other apps open in another browser. Windows asks you to choose: “Make default” takes you there.
    }
settings-make-default = Make default
# Where a link from another app (an email’s, a chat’s) opens: signed out
# (a sandbox or a private tab), a link that’s a trap can’t use the user’s
# sign-ins; or asked each time.
settings-external-links-row =
    .data-keywords = email chat link phishing open sandbox private external apps
settings-external-links-name = Links from other apps
settings-external-links-about = Where links from your email, chats and other apps open. Signed out, a phishing link can’t use your sign-ins, but one that needs them (a password reset) won’t work there: its tab’s menu opens it in a normal tab.
settings-external-links-choice =
    .aria-label = Links from other apps
settings-external-links-normal = In a normal tab
settings-external-links-sandbox = In a sandbox
settings-external-links-private = In a private tab
settings-external-links-ask = Ask each time

settings-address-bar = Address bar and search
settings-engine-row =
    .data-keywords = google bing duckduckgo brave default
settings-engine-name = Search engine
settings-engine-about = Used in the address bar and on the new tab page
settings-engine-choice =
    .aria-label = Search engine
settings-suggestions-row =
    .data-keywords = autocomplete privacy
settings-suggestions-name = Search suggestions
settings-suggestions-about = What you type in the address bar is sent to the search engine, to suggest searches
# The address bar filling in the rest of an address as it’s typed (the site
# visited most that starts so), selected, for Enter to go there.
settings-completion-row =
    .data-keywords = autofill autocomplete inline history
settings-completion-name = Complete addresses as you type
settings-completion-about = The site you visit most that starts with what you’ve typed is filled in, ready for Enter. From your history and bookmarks on this computer: nothing is sent anywhere.

settings-toolbar = Toolbar
settings-downloads-button-row =
    .data-keywords = pin
settings-downloads-button-name = Always show the downloads button
settings-downloads-button-about = Otherwise it shows once you’ve downloaded something
settings-bookmarks-bar-row =
    .data-keywords = bookmarks bar favorites toolbar show hide
settings-bookmarks-bar-name = Show the bookmarks bar
settings-bookmarks-bar-about = Under the address bar: what’s in your Bookmarks bar folder. In a split, it’s put away with the toolbar.
settings-button-order-row =
    .data-keywords = drag rearrange reorder
settings-button-order-name = Button order
settings-button-order-about = Drag the buttons beside the address bar to put them in the order you like
settings-button-order-reset = Reset
# Where the media controls are (every tab with sound, with play, pause,
# previous, next and its volume): beside the profile button in the tab
# strip, as a button there only while a tab has sound; as a panel in the
# sidebar; or nowhere.
settings-media-row =
    .data-keywords = media music video sound audio play pause volume controls player
settings-media-name = Media controls
settings-media-about = Every tab with sound, in every window, in one list: play and pause it, skip, set its volume, or go to it. Shown only while a tab has sound.
settings-media-choice =
    .aria-label = Media controls
settings-media-strip = Beside the profile button
settings-media-sidebar = In the sidebar
settings-media-off = Off
settings-screenshot-row =
    .data-keywords = screenshot capture button toolbar address bar
settings-screenshot-name = Screenshot button
settings-screenshot-about = A button that takes a screenshot of the page, as Ctrl+Shift+S does: in the toolbar (and each split pane’s bar) or at the address bar’s end. Right-click it to move it or take it away.
settings-screenshot-choice =
    .aria-label = Screenshot button
settings-screenshot-off = Off
settings-screenshot-toolbar = In the toolbar
settings-screenshot-address = In the address bar

## Tabs and panes

settings-tabs = Tabs
# Where a tab opened from another tab (a link opened in a new tab) is put:
# after that tab and the ones it opened just before, right after it, or at
# the end. "It" in the choices is the tab it was opened from.
settings-opened-tabs-row =
    .data-keywords = new tab link position order place
settings-opened-tabs-name = Tabs opened from a tab
settings-opened-tabs-about = Where a link opened in a new tab goes on the tab strip
settings-opened-tabs-choice =
    .aria-label = Tabs opened from a tab
settings-opened-tabs-after = After it, in the order opened
settings-opened-tabs-next = Right after it, newest first
settings-opened-tabs-end = At the end of the tab strip
settings-rest-tabs-row =
    .data-keywords = memory hibernate performance
settings-rest-tabs-name = Sleeping tabs
settings-rest-tabs-about = Tabs you haven’t looked at for a while hibernate, then sleep, to free memory. Tabs playing sound, and pinned ones, never do.
settings-hibernate-row =
    .data-keywords = memory hibernate performance time seconds minutes hours
settings-hibernate-name = Hibernate after
settings-hibernate-about = Out of sight this long, a tab is frozen and its memory moved to disk. It wakes at once, just as it was.
# A number's box, and beside it the list of units it's in (settings-unit-...).
settings-hibernate-number =
    .aria-label = Hibernate after
settings-hibernate-unit =
    .aria-label = Hibernate after, in
settings-sleep-row =
    .data-keywords = memory sleep performance time seconds minutes hours
settings-sleep-name = Sleep after
# The <span> is shown only when sleeping comes no later than hibernating:
# keep it at the end, its text starting with a space.
settings-sleep-about = Out of sight this long, a tab’s page is closed, freeing all its memory. It keeps its history, and loads again when you go back to it.<span data-l10n-name="first"> This is no later than hibernating, so tabs go straight to sleep.</span>
settings-sleep-number =
    .aria-label = Sleep after
settings-sleep-unit =
    .aria-label = Sleep after, in
# The units a time is in, after a number's box (whatever the number).
settings-unit-seconds = seconds
settings-unit-minutes = minutes
settings-unit-hours = hours
settings-keep-asleep-row =
    .data-keywords = sleep hibernate wake blur memory
settings-keep-asleep-name = Keep resting tabs asleep when you go to them
settings-keep-asleep-about = A hibernating or sleeping tab stays that way, blurred, until you wake it. One you put to rest yourself always does.
settings-volume-step-row =
    .data-keywords = sound audio volume mouse wheel scroll speaker
settings-volume-step-name = Volume step
settings-volume-step-about = Scrolling the mouse wheel over a tab’s sound icon turns its volume up or down this much
settings-volume-step-choice =
    .aria-label = Volume step

settings-split-panes = Split panes
settings-scrollable-tabs-row =
    .data-keywords = scroll
settings-scrollable-tabs-name = Scrollable tabs in split panes
settings-scrollable-tabs-about = A pane’s tabs scroll, instead of shrinking to fit
settings-volume-key-row =
    .data-keywords = sound audio volume mouse wheel scroll speaker key ctrl shift alt
settings-volume-key-name = Key for the volume
settings-volume-key-about = The wheel scrolls a pane’s tabs; hold this key to turn a tab’s volume with it instead, over its sound icon
settings-volume-key-choice =
    .aria-label = Key for the volume
# Keys on the keyboard, as they're marked on it.
settings-key-ctrl = Ctrl
settings-key-shift = Shift
settings-key-alt = Alt
settings-video-sandbox-row =
    .data-keywords = video sandboxing full screen fullscreen maximize youtube player
settings-video-sandbox-name = Sandbox videos by default in split tabs
# “Video sandboxing”: the item in a tab's menu.
settings-video-sandbox-about = A video going full screen in a split fills only its pane, not the whole screen. Any tab can still be set its own way: right-click it › Video sandboxing.
# A link’s peek (Shift+click on a link, or “Peek at link”) in a split: the
# card it opens in is over the pane its link is in, or over the whole split.
settings-peek-split-row =
    .data-keywords = peek link card preview split pane whole shift click
settings-peek-split-name = Peek in a split
settings-peek-split-about = A link you peek at in a split opens in a card over the pane it’s in, or over the whole split
settings-peek-split-choice =
    .aria-label = Peek in a split
settings-peek-split-pane = Over its pane
settings-peek-split-whole = Over the whole split

## Keyboard shortcuts. A command's keys are written as they're pressed
## (Ctrl+Shift+K); $keys: one shortcut, or several (Ctrl+T, Ctrl+N);
## $command: a command's name.

settings-shortcuts = Keyboard shortcuts
settings-shortcuts-lead = Choose a shortcut to change it, then press the keys you want: Ctrl or Alt with a key, or an F key. Backspace takes it away. Every command is also in the command palette (Ctrl+K), with or without keys.
settings-shortcuts-reset = Put every shortcut back
# The groups the commands are in.
settings-shortcuts-tabs = Tabs and windows
settings-shortcuts-splits = Splits and panes
settings-shortcuts-private = Private tabs and sandboxes
settings-shortcuts-page = The page
settings-shortcuts-browser = The browser
settings-shortcuts-more = More
settings-shortcut-keywords = keyboard shortcut keys
# A command's name, in a list of them (settings-shortcut-taken).
settings-shortcut-command = “{ $command }”
# Keys another command has, chosen for this one. $commands: the commands
# that have them (settings-shortcut-command, in a list: “Find” and “Print”).
settings-shortcut-taken = { $keys } is { $commands }’s. Use it here instead?
settings-shortcut-take = Use it here
settings-shortcut-keep = Cancel
# A changed command's own keys, to put back.
settings-shortcut-defaults = Its own: { $keys }
settings-shortcut-no-defaults = It had none of its own
# A shortcut's button: chosen, it takes the next keys pressed (its tooltip,
# and what a screen reader says of it).
settings-shortcut-change-title = Change: press the new keys
settings-shortcut-change-label = { $keys }, for { $command }: change
# What a command without keys has instead.
settings-shortcut-none = None
# Short: a button beside a command's keys.
settings-shortcut-add = Add
settings-shortcut-add-first = Add a shortcut
settings-shortcut-add-label = Add a shortcut for { $command }
# A changed command's button to put its own keys back (its tooltip, and
# what a screen reader says of it).
settings-shortcut-reset-title = Back to its own
settings-shortcut-reset-label = { $command }: back to its own shortcut
# In a shortcut's button, while it waits for keys; and under it.
settings-shortcut-press = Press keys…
settings-shortcut-recording = Press the keys you want. Esc leaves it as it was; Backspace takes it away.
settings-shortcut-no-command = No such command.

## Sidebar

settings-sidebar = Sidebar
# The sidebar at all (its first row). Off, the rest of its settings are hidden.
settings-sidebar-enabled-row =
    .data-keywords = sidebar show hide on off disable button
settings-sidebar-enabled-name = Show the sidebar
settings-sidebar-enabled-about = Off, there’s no sidebar at all, nor its button (Ctrl+B does nothing), and its sites’ pages close. What’s in it is kept for when it’s on again
settings-sidebar-side-row =
    .data-keywords = sidebar side left right
settings-sidebar-side-name = Side
settings-sidebar-side-about = Where its icons are (Ctrl+B, or the sidebar button); a click on one brings its panel out over the page, another puts it away
settings-sidebar-side-choice =
    .aria-label = Sidebar side
# That side of the window, in any language.
settings-sidebar-left = Left
settings-sidebar-right = Right
settings-sidebar-pinned-row =
    .data-keywords = sidebar pin dock panel resize
settings-sidebar-pinned-name = Pin its panel
settings-sidebar-pinned-about = The page makes room for its panel, which stays, rather than the panel going over the page; and it’s out as soon as the sidebar is
settings-sidebar-auto-hide-row =
    .data-keywords = sidebar hide pointer mouse leave away close
settings-sidebar-auto-hide-name = Hide its panel when the pointer leaves
settings-sidebar-auto-hide-about = Over the page (not pinned), its panel slides away once the pointer’s moved off the sidebar; off, it stays until its icon’s clicked again
settings-sidebar-peek-row =
    .data-keywords = sidebar hover edge pointer mouse peek split
settings-sidebar-peek-name = Show at the window’s edge
settings-sidebar-peek-about = While it’s put away, resting the pointer at that side of the window brings its icons out over the page, until you move away: always, only in a split, or never
settings-sidebar-peek-choice =
    .aria-label = Show the sidebar at the window’s edge
settings-sidebar-peek-always = Always
settings-sidebar-peek-splits = In splits
settings-sidebar-peek-never = Never
settings-sidebar-split-button-row =
    .data-keywords = sidebar button icon split corner pane
settings-sidebar-split-button-name = Its button in a split’s corner
settings-sidebar-split-button-about = A split folds the toolbar away, and the sidebar’s button with it: the button sits in the split’s top corner, the pane there bending round it. Off, the panes keep their corners, and the sidebar comes out at the window’s edge (if it’s set to show there in splits) or with Ctrl+B
settings-sidebar-panels = Panels
settings-sidebar-bookmarks-row =
    .data-keywords = sidebar panel bookmarks favourites favorites
settings-sidebar-bookmarks-name = Bookmarks
settings-sidebar-bookmarks-about = Your bookmarks, in folders, searchable (Ctrl+Shift+O)
settings-sidebar-history-row =
    .data-keywords = sidebar panel history
settings-sidebar-history-name = History
settings-sidebar-history-about = Pages you’ve visited, by day, searchable
settings-sidebar-downloads-row =
    .data-keywords = sidebar panel downloads files
settings-sidebar-downloads-name = Downloads
settings-sidebar-downloads-about = Your downloads as they come
settings-sidebar-tabs-row =
    .data-keywords = sidebar panel tabs windows search
settings-sidebar-tabs-name = Tabs
settings-sidebar-tabs-about = Every window’s tabs, searchable: switch to one or close it
settings-sidebar-notes-row =
    .data-keywords = sidebar panel notes notepad
settings-sidebar-notes-name = Notes
settings-sidebar-notes-about = A notepad, and a note of its own for each site
settings-sidebar-gaming-row =
    .data-keywords = sidebar panel gaming game play
settings-sidebar-gaming-name = Gaming mode
settings-sidebar-gaming-about = Turn it on or off, and see how much the browser uses while you play
# The link goes to the Custom panels section.
settings-sidebar-hint = Sites pinned to the sidebar keep their page as you left it. Right-click one’s icon for its mobile view, a sign-in of its own, sleeping when unused, or to unpin it. Your own panels are made in <a data-l10n-name="panels">Custom panels</a>.

## Custom panels: the user's own pages in the sidebar, and the editor of
## one. $panel: a panel's name (the user's); $template: a ready-made one's
## (settings-template-...). What's in <code> is code: keep it as it is.

settings-panels-yours = Your panels
settings-panels-lead = Your own pages in the sidebar, written in HTML, CSS and JavaScript. What each one stores is its own: no site, file or other panel can read it.
settings-panels-new = New panel
settings-panels-none = None yet: start one below.
settings-panel-keywords = custom panel sidebar html css javascript code
settings-panel-keeps-running = Keeps running while the browser is open
settings-panel-like-a-tab = Like a tab: starts when opened, sleeps when unused
settings-panel-reads-pages = Can read the page you’re on
settings-panel-edit = Edit
# A panel's switch, to have it in the sidebar or not (its tooltip, and what
# a screen reader says of it).
settings-panel-shown-title = In the sidebar
settings-panel-shown-label = { $panel } in the sidebar
# The ready-made ones to start a panel from: each one's name, what it's
# for, and (blank) a new one's name.
settings-template-keywords = custom panel new template
settings-template-blank = Blank
settings-template-blank-about = A page to make your own
settings-template-blank-title = My panel
# What a panel made from Blank shows at first: its heading, and a line under
# it (where it's edited: the Custom panels section, settings-nav-panels).
settings-template-blank-heading = Hello
settings-template-blank-text = Edit this panel in Settings › Custom panels.
settings-template-scratchpad = Scratchpad
settings-template-scratchpad-about = Notes kept as you type
# Placeholder of a panel made from Scratchpad, in its empty page.
settings-template-scratchpad-placeholder = Write anything…
settings-template-make = Make
settings-template-make-label = Make a panel from { $template }
settings-panel-import-keywords = custom panel import file share
settings-panel-import-name = From a file
settings-panel-import-about = A panel someone exported (.mosaicpanel)
settings-panel-import = Import…
settings-panel-imported = Imported.
settings-panel-imported-reads-pages = Imported. It asks to read the page you’re on: turn that on above if you trust it.

# The editor's link back to the list.
settings-panel-back = Custom panels
# The editor's heading, until the panel's open (then it's the panel's name).
settings-panel-heading = Panel
settings-panel-not-found = There’s no such panel
# A panel's name when it's given none.
settings-panel-default-name = Custom panel
settings-panel-name = Name
settings-panel-name-about = As its icon’s hint and its header say
settings-panel-icon = Icon
settings-panel-icon-about = An emoji, or a letter or two
settings-panel-runs = When it runs
settings-panel-runs-choice =
    .aria-label = When it runs
settings-panel-runs-tab = Like a tab
settings-panel-runs-running = Keep running
settings-panel-runs-tab-about = Starts when you open it, and sleeps when unused for as long as a background tab
settings-panel-runs-running-about = Starts with the browser and never sleeps: its timers and connections go on while it’s closed
settings-panel-access-name = Can read the page you’re on
settings-panel-access-about = Its address, title, text and what’s selected, for <code>mosaic.currentPage()</code>: in any tab but private tabs. Only for a panel you trust.
# The tabs above the code (HTML, CSS, JavaScript).
settings-panel-code =
    .aria-label = Its code
settings-panel-hint = Write a whole page, or just what goes in it: its CSS and JavaScript are added either way. Scripts written in the page run too, but not attributes like <code>onclick="…"</code>: use <code>addEventListener</code>. Scripts can come from https sites the page or an <code>import</code> names. A number in brackets at the start of its title, like <code>document.title = "(3) Inbox"</code>, shows on its icon; <code>browser.notifications</code> shows a notification; <code>mosaic.openTab(url)</code> opens a tab. One that can read the page you’re on has <code>await mosaic.currentPage()</code> (its <code>url</code>, <code>title</code>, <code>text</code> and <code>selection</code>) and <code>mosaic.onPageChange(callback)</code>. In the code, Tab indents (press Esc first to move on with Tab), Ctrl+F finds and replaces, Ctrl+/ comments a line out; Ctrl+S saves.
settings-panel-delete = Delete
# Delete, pressed once: pressed again in a moment, it deletes.
settings-panel-delete-confirm = Delete it and what it kept?
settings-panel-export = Export…
settings-panel-open = Open in the sidebar
settings-panel-save = Save
settings-panel-saved = Saved: it’s loaded again wherever it’s open.
settings-panel-exported = Exported: the file can be imported in Settings › Custom panels.
settings-panel-leave = Leave this panel without saving your changes?
# Why a panel couldn't be saved, exported, imported or deleted.
# $error: why not, as Windows or the browser says it.
settings-panel-missing = There’s no such panel.
settings-panel-too-big = That’s more than a panel can hold: a million characters in each of its HTML, CSS and JavaScript.
settings-panel-sidebar-full = The sidebar has as many sites and panels as it can hold.
settings-panel-write-failed = It couldn’t be written there: { $error }
settings-panel-not-a-file = That isn’t a panel’s file.
settings-panel-newer = That panel was made by a newer { -brand-name }.
settings-panel-file-too-big = That file is too big to be a panel.
settings-panel-read-failed = It couldn’t be read: { $error }
# Exporting and importing a panel: the file dialog's title, the kind of file
# it lists (Mosaic: the browser's name, short), and the file's name as it
# starts (its panel's name, when that won't do for a file).
settings-panel-export-title = Export a panel
settings-panel-import-title = Import a panel
settings-panel-file-type = Mosaic panels
settings-panel-file-name = Panel

## Privacy and security

settings-clear = Clear browsing data
settings-clear-range-row =
    .data-keywords = delete erase clear
settings-clear-range-name = Time range
settings-clear-range-about = History and downloads from then on
settings-clear-range =
    .aria-label = Time range
settings-clear-range-hour = Last hour
settings-clear-range-day = Last 24 hours
settings-clear-range-week = Last 7 days
settings-clear-range-month = Last 4 weeks
settings-clear-range-all = All time
settings-clear-history-row =
    .data-keywords = delete erase clear
settings-clear-history-name = Browsing history
settings-clear-history-about-downloads = The pages you’ve been to, what the address bar suggests from them, and older downloads on the downloads list (their files stay)
settings-clear-downloads-row =
    .data-keywords = delete erase clear
settings-clear-downloads-name = Download history
settings-clear-downloads-about = The list of downloads; the files stay where they are
settings-clear-cookies-row =
    .data-keywords = delete erase clear sign out
settings-clear-cookies-name = Cookies and other site data
settings-clear-cookies-about = Signs you out of most sites. All of it, whatever the time range.
settings-clear-cache-row =
    .data-keywords = delete erase clear cache
settings-clear-cache-name = Cached images and files
settings-clear-cache-about = Frees space; some sites load more slowly the next time. All of it, whatever the time range.
settings-clear-now = Clear data
settings-clearing = Clearing…
settings-cleared = Cleared
settings-clear-failed = Not everything could be cleared

settings-ads = Ads and trackers
settings-shields-row =
    .data-keywords = adblock ad block shields privacy
settings-shields-name = Block ads and trackers
# The site's menu is at the start of the address bar: its left (its right
# in a right-to-left language).
settings-shields-about = On every site, unless you turn it off for one (in the site’s menu, at the left of the address bar)
settings-adblock-link-row =
    .data-keywords = filter lists custom filters update element block
settings-adblock-link-name = Ad blocking
settings-adblock-link-about = Filter lists by category, lists you add, your own filters, and tracking protection
settings-sites-link-name = Site settings
settings-sites-link-about = What you’ve allowed or changed for each site

settings-security = Security
settings-https-only-row =
    .data-keywords = https only http secure connection
settings-https-only-name = Always use secure connections
settings-https-only-about = Sites are opened over https. One that doesn’t have it (where others on the network could see or change what you send) is shown only after a warning. Turned off, it’s opened over http without asking. Pages on this computer and your local network aren’t affected.
# Google Safe Browsing: Google's lists of dangerous sites as well as the
# community ones (always on). "Mosaic's proxy server" fetches the lists for
# the browser; Cloudflare, the company it runs on, stays as a name. Google's
# terms ask for the last sentence.
settings-google-safe-browsing-row =
    .data-keywords = safe browsing google phishing malware dangerous deceptive sites downloads
settings-google-safe-browsing-name = Check sites with Google Safe Browsing
settings-google-safe-browsing-about = Dangerous sites are always stopped using community lists of phishing and malware. This adds Google’s lists, which catch many more. They’re kept on this computer and updated through { -brand-name }’s proxy server (hosted by Cloudflare), so Google never sees your IP address or the pages you visit; when a page might be on them, only a short piece of its address’s fingerprint is checked. No list is perfect: Google can’t promise its information is complete and error-free, so safe sites can be flagged and dangerous ones missed.
settings-fingerprinting-row =
    .data-keywords = fingerprint fingerprinting tracking farbling strict
settings-fingerprinting-name = Fingerprinting protection
# “Strict”: settings-fingerprinting-strict.
settings-fingerprinting-about = What sites can measure to recognise this computer comes out a little different on each site. Strict also covers the background scripts sites run from their own addresses, which can break a few sites.
settings-fingerprinting-choice =
    .aria-label = Fingerprinting protection
# Off: none of it (the security level None turns it off).
settings-fingerprinting-off = Off
settings-fingerprinting-standard = Standard
settings-fingerprinting-strict = Strict
settings-drm-row =
    .data-keywords = drm protected content widevine netflix spotify openh264 video
settings-drm-name = Play protected content (DRM)
settings-drm-about = Streaming sites like Netflix, Disney+ and Spotify need it. Turned on, it downloads Google’s Widevine and Cisco’s OpenH264 (for some video calls); off, nothing is downloaded, and a site that needs it asks first.

# Secure DNS's providers (their names are their own: DnsProviders.sys.mjs).
settings-dns = Secure DNS
settings-dns-choice =
    .aria-label = Secure DNS
# Its name, as the one to start with. $name: the provider’s.
settings-dns-default = { $name } (default)
# Groups of providers, by what they block: headings that open. (The last
# also says of each in it what it blocks.)
settings-dns-group-security = Blocks dangerous sites
settings-dns-group-family = Blocks dangerous sites and adult content
settings-dns-group-ads = Blocks ads and trackers
settings-dns-group-none = Blocks nothing
# $what: a list of settings-dns-what-... (“malware and phishing sites, gambling”). With
# “strict”: settings-dns-strict-name, below.
settings-dns-blocks = Blocks { $what }
settings-dns-blocks-strict = Blocks { $what } (fully, with strict on)
settings-dns-what-sites = malware and phishing sites
settings-dns-what-ads = ads and trackers
settings-dns-what-adult = adult content
settings-dns-what-gambling = gambling
settings-dns-what-social = social media
settings-dns-what-drugs = drugs
settings-dns-what-violence = violence
settings-dns-what-proxies = proxies and VPNs
settings-dns-what-mixed = sites with mixed content (Reddit, say)
settings-dns-safe-search = Turns on safe search
settings-dns-ecs = Tells sites’ DNS servers roughly where you are, so they can send you to a nearer server
# A provider’s button, which times it; what it’s called for a screen reader
# ($name: the provider’s), its tooltip, and what’s said if it can’t be reached.
settings-dns-ping = Ping
settings-dns-ping-label = Ping { $name }
settings-dns-ping-about = How long it takes to answer a look-up
settings-dns-ping-failed = No answer
# The same for DNSSEC (the button’s called that), and what it found.
settings-dns-dnssec-label = Check DNSSEC at { $name }
settings-dns-dnssec-about = Whether it refuses forged answers for names signed with DNSSEC
settings-dns-dnssec-yes = Yes
settings-dns-dnssec-sometimes = Not always
settings-dns-dnssec-no = No
settings-dns-dnssec-unclear = Unclear
# A provider that’s not one of ours, by its address.
settings-dns-own-about = By its https:// address: your own at NextDNS or AdGuard DNS, say, or a server you run
settings-dns-own-address =
    .placeholder = https://
    .aria-label = The provider’s address
settings-dns-own-use = Use
settings-dns-own-wrong = That isn’t an https:// address.
settings-dns-custom-name = Another provider
settings-dns-off-row =
    .data-keywords = dns off router network pi-hole adguard local names
settings-dns-off-name = Off
settings-dns-off-about = Your computer’s own DNS, as your router or network sets it up (for its blocking, or names only it knows), in the clear
settings-dns-strict-row =
    .data-keywords = dns strict fallback captive portal public wifi sign-in
settings-dns-strict-name = Never fall back to your computer’s DNS
settings-dns-strict-about = Normally your computer’s DNS is also asked when the provider can’t be reached, or says a name doesn’t exist. Strict: never, so nothing loads then — public Wi‑Fi sign-in pages included

## Ad blocking. $count: how many; $error: why not (as the ad blocker
## says it, settings-adblock-..., or as the browser does); $when: how long
## ago (settings-ago-...), or a date.

# The security levels, as the welcome offers them (welcome-security-...),
# at the top of Ad blocking: choosing one asks first, as it replaces the
# choices made here and in Privacy and security.
settings-security-level-row =
    .data-keywords = security level protection maximum balanced minimum none preset
settings-security-level-name = Security level
settings-security-level-about = Sets the filter lists, tracking protection and the protections in Privacy and security all at once. You can change any of them after.
settings-security-level-maximum = Maximum
settings-security-level-balanced = Balanced
settings-security-level-minimum = Minimum
settings-security-level-none = None
# The question before a level's chosen. $level: its name
# (settings-security-level-...).
settings-security-level-ask-title = Switch to { $level }?
settings-security-level-ask-text = Your choices are replaced by { $level }’s: which filter lists are on, every tracking protection option (cookie lifetimes too), and whether ads and trackers are blocked. In Privacy and security, so are secure connections, Google Safe Browsing, fingerprinting protection, and secure DNS (its provider, and whether it falls back to your computer’s DNS). Lists you added, your own filters, and the sites whose cookies are kept stay as they are.
settings-security-level-ask-apply = Switch to { $level }
settings-security-level-ask-cancel = Cancel
settings-adblock-shields-row =
    .data-keywords = adblock ad block shields privacy trackers
settings-filter-lists = Filter lists
settings-filter-lists-lead = What’s blocked and hidden comes from these lists, kept up to date by the people who make them.
settings-adblock-status-row =
    .data-keywords = filter lists rules update new version check easylist ublock
# How many rules the lists that are on, and the user's own filters, have.
settings-adblock-rules =
    { $count ->
        [one] { $count } rule in use
       *[other] { $count } rules in use
    }
# How the last check for new versions of the lists went (after a dot, when).
settings-adblock-checking = Checking for new versions…
settings-adblock-failed = Couldn’t update: { $error }
settings-adblock-updated =
    { $count ->
        [one] { $count } list updated
       *[other] { $count } lists updated
    }
settings-adblock-up-to-date = Up to date
settings-adblock-checked = Checked for new versions { $when }
settings-adblock-not-checked = Not checked for new versions yet
# After settings-adblock-checked, with a dot between them.
settings-adblock-lists-failed =
    { $count ->
        [one] { $count } list couldn’t be had, so stayed as they were
       *[other] { $count } lists couldn’t be had, so stayed as they were
    }
settings-adblock-update = Update now
settings-adblock-updating = Updating…
settings-adblock-auto-row =
    .data-keywords = filter lists update automatically daily every day
settings-adblock-auto-name = Update automatically
# “Update now”: the button above (settings-adblock-update).
settings-adblock-auto-about = Checks for new versions in the background, as often as you choose. Turned off, the lists are updated only when you press Update now.
settings-adblock-every-row =
    .data-keywords = filter lists update how often interval every minutes hours days
settings-adblock-every-name = Update every
settings-adblock-every-about = How long between checks, from 5 minutes to 30 days. A list that hasn’t changed isn’t downloaded again.
# A number's box, and beside it the list of units it's in (settings-adblock-every-...).
settings-adblock-every-number =
    .aria-label = Update filter lists every
settings-adblock-every-unit =
    .aria-label = Update filter lists every, in
# The units after the number's box. $count: the number in it.
settings-adblock-every-minutes =
    { $count ->
        [one] minute
       *[other] minutes
    }
settings-adblock-every-hours =
    { $count ->
        [one] hour
       *[other] hours
    }
settings-adblock-every-days =
    { $count ->
        [one] day
       *[other] days
    }
# The search over every filter list (and each category's, on its page),
# and which lists it shows: all, those on, or those off.
settings-adblock-find =
    .placeholder = Search filter lists
    .aria-label = Search filter lists
# $category: a category's name (settings-adblock-category-...).
settings-adblock-page-find =
    .placeholder = Search { $category }
    .aria-label = Search the lists in { $category }
settings-adblock-show =
    .aria-label = Show
settings-adblock-show-all = All
settings-adblock-show-on = On
settings-adblock-show-off = Off
settings-adblock-categories =
    .aria-label = Categories of filter lists
# The heading over the lists found while the settings are searched.
settings-adblock-all-lists = Lists found
settings-adblock-results =
    .aria-label = Filter lists found
settings-adblock-category-keywords = filter lists category
settings-adblock-custom-keywords = your own filters custom lists add address url block element
# How many of a category's lists are on. $on, $total: how many.
settings-adblock-category-count = On: { $on } of { $total }
settings-adblock-category-empty = No lists yet
# A category's switch, which turns all its lists on or off. $category: its name.
settings-adblock-category-label = All lists in { $category }
# The link back to all the categories, from one category's lists.
settings-adblock-back = Ad blocking
settings-adblock-no-match = No lists match.
settings-adblock-custom-none = None yet. Add one by its address below.
settings-adblock-list-keywords = filter list
# A language-specific list's languages. $languages: their names, as a list
# (“German and French”).
settings-adblock-for-languages = For sites in { $languages }
# A list that has another in it already. $list: the other's name.
settings-adblock-included-in = Already part of { $list }
# A list's version, when it was last updated (a date and time), and its
# filters, with dots between them.
settings-adblock-version = Version { $version }
settings-adblock-list-updated = Updated { $when }
settings-adblock-filter-count =
    { $count ->
        [one] { $count } filter
       *[other] { $count } filters
    }
settings-adblock-not-fetched = Not fetched yet
settings-adblock-last-error = Last time: { $error }
# A link to the list's own page, opened in a new tab.
settings-adblock-homepage = Homepage
# $list: a list's name (as it says it), or its site.
settings-adblock-homepage-label = Homepage of { $list }
settings-adblock-remove = Remove
settings-adblock-remove-label = Remove { $list }
settings-adblock-use-label = Use { $list }
settings-adblock-none = None yet.
settings-adblock-add-url =
    .placeholder = Address of a filter list (https://…)
    .aria-label = Address of a filter list
settings-adblock-add = Add list
settings-adblock-adding = Getting the list…
settings-adblock-list-added = Added. Its filters are in use now.
settings-adblock-filters = Your filters
# What's in <code> is a filter, written as filter lists write them: keep it
# as it is. “Block element”: the item in a page's menu.
settings-adblock-filters-lead = One to a line, as filter lists write them: <code>||ads.example.com^</code> blocks a site’s requests, <code>example.com##.banner</code> hides what matches on a site, <code>@@||example.com^</code> lets a site’s requests through. Yours come first, so they win over the lists. What you block on a page (right-click it › Block element) is added here.
# The placeholder is a filter: keep it as it is.
settings-adblock-filters-box =
    .aria-label = Your filters
    .placeholder = example.com##.newsletter-popup
settings-adblock-filters-save = Save
# The user's filters, under them; after a dot, those it couldn't use.
settings-adblock-filters-in-use =
    { $count ->
        [one] { $count } filter in use
       *[other] { $count } filters in use
    }
settings-adblock-filters-unread =
    { $count ->
        [one] { $count } line not understood, or the same as another
       *[other] { $count } lines not understood, or the same as another
    }
# Why a list couldn't be added or updated, or the user's filters kept.
# $status: the number a web server answered with (404, say).
settings-adblock-not-an-address = That isn’t a web address.
settings-adblock-not-https = A filter list’s address starts with https://.
settings-adblock-http-refused = Lists can’t be added over http://, where anyone along the way could change them. Use the list’s https:// address.
# Under a list added over http:// before that was refused, turned off.
settings-adblock-http-off = Off: it comes over http://, where anyone along the way could change it, and its https:// address didn’t give a filter list. Add it again by an https:// address.
settings-adblock-built-in-already = That one’s built in already.
settings-adblock-added-already = You’ve added that list already.
settings-adblock-no-list = There’s no such list.
settings-adblock-not-had = It couldn’t be had.
settings-adblock-too-big = It’s too big to be a filter list.
settings-adblock-web-page = That address gives a web page, not a filter list.
settings-adblock-no-filters = There are no filters in it.
settings-adblock-not-as-it-was = It didn’t look like the list it was.
settings-adblock-server-answered = The server answered { $status }.
settings-adblock-too-slow = It took too long to come.
settings-adblock-unreachable = It couldn’t be reached. Are you online?
settings-adblock-no-scriptlets = The scriptlets couldn’t be had.
settings-adblock-builtin-missing = Some of the built-in lists couldn’t be had yet. Ads are blocked with the rest meanwhile, and they’re tried again every hour.
settings-adblock-went-wrong = Something went wrong. It’ll be tried again.
settings-adblock-filters-too-long = That’s more than your filters can hold: a million characters.

## Filter catalogue: the lists Ad blocking offers, by category
## (modules/ShieldsCatalogue.sys.mjs). The lists' own names aren't
## translated; these are what each category, and each list, is for, and the
## tags a list has (shown after a #, as #recommended).

settings-adblock-category-ads = Ad blocking
settings-adblock-category-ads-about = Ads, and the scripts that bring them, blocked or hidden
settings-adblock-category-privacy = Privacy
settings-adblock-category-privacy-about = Trackers, analytics and tracking parameters, blocked or taken off
settings-adblock-category-social = Social widgets
settings-adblock-category-social-about = Like and Share buttons and other social media widgets, which track you too
settings-adblock-category-annoyances = Annoyances
settings-adblock-category-annoyances-about = Cookie notices, pop-ups, app banners and other clutter that isn’t an ad
settings-adblock-category-security = Security
settings-adblock-category-security-about = Sites known for malware, phishing and scams, stopped before they load
settings-adblock-category-other = Other
settings-adblock-category-other-about = Fixes for sites the lists break, and lists for special cases
settings-adblock-category-language = Language-specific
settings-adblock-category-language-about = Lists for sites in a particular language, alongside the main ones
settings-adblock-category-custom = Custom
settings-adblock-category-custom-about = Lists you add by their address, and your own filters
settings-adblock-tag-recommended = recommended
settings-adblock-tag-ads = ads
settings-adblock-tag-privacy = privacy
settings-adblock-tag-social = social
settings-adblock-tag-annoyances = annoyances
settings-adblock-tag-cookies = cookies
settings-adblock-tag-mobile = mobile
settings-adblock-tag-security = security
settings-adblock-tag-unbreak = unbreak
settings-adblock-tag-antiadblock = antiadblock
settings-adblock-tag-problematic = problematic
# uBlock Origin's own lists.
settings-adblock-tag-ublock = ublock
settings-adblock-about-ublock-filters = uBlock Origin’s own ad rules, with the scriptlets that undo ads and anti-ad-blocking tricks on popular sites.
settings-adblock-about-adguard-base = AdGuard’s main ad list for English and international sites, in the edition without EasyList, which is a separate list here.
settings-adblock-about-easylist = The most widely used ad list, made for English-language sites.
settings-adblock-about-adguard-mobile-ads = Ad networks used by mobile apps and mobile sites; of little use on a computer.
settings-adblock-about-ublock-privacy = uBlock Origin’s own tracker rules, adding to EasyPrivacy.
settings-adblock-about-adguard-tracking-protection = Analytics, counters and other trackers that follow what you do across the web.
settings-adblock-about-adguard-url-tracking = Removes tracking parameters (utm_source, fbclid and the like) from the addresses of pages and links.
settings-adblock-about-adguard-mail-tracking = Tracking pixels in emails read in webmail, which tell senders when and where you opened them.
settings-adblock-about-easyprivacy = EasyList’s companion for trackers, web bugs and analytics scripts.
settings-adblock-about-legitimate-url-shortener = Trims needless tracking and referral parts off links on thousands of sites.
settings-adblock-about-block-lan = Stops public websites from reaching devices and services on your own network (routers, printers, local servers).
settings-adblock-about-peter-lowe = A long-kept list of ad, tracking and other unwanted servers, blocked by name.
settings-adblock-about-fanboy-anti-facebook = Blocks Facebook’s tracking on other sites; can break Facebook comments, logins and games there.
settings-adblock-about-adguard-social = Like and Share buttons and other social media widgets embedded in sites, which also track you.
settings-adblock-about-fanboy-social = Social media buttons, widgets, scripts and icons on other sites.
settings-adblock-about-adguard-cookie-notices = Hides cookie banners and consent pop-ups, or turns them down where that’s what makes them go.
settings-adblock-about-adguard-popups = In-page pop-ups: newsletter sign-ups, notification requests, "before you go" boxes.
settings-adblock-about-adguard-app-banners = Banners asking you to install a site’s app instead.
settings-adblock-about-adguard-other-annoyances = Other clutter that isn’t an ad: sticky headers and videos, "recommended for you" boxes, and the like.
settings-adblock-about-adguard-widgets = Third-party widgets such as chat boxes, support assistants and feedback buttons.
settings-adblock-about-adblock-warning-removal = Removes messages asking you to turn your ad blocker off.
settings-adblock-about-fanboy-annoyances = Pop-ups, sticky bars, chat and newsletter boxes; also has Fanboy’s Social Blocking and EasyList Cookie List in it.
settings-adblock-about-web-annoyances-ultralist = Hides floating boxes, pop-overs and other distractions on pages.
settings-adblock-about-easylist-cookie = Hides cookie and privacy notices (its uBlock Origin edition).
settings-adblock-about-dandelion-annoyances = A broad annoyances list: pop-ups, cookie notices, clutter, and Dandelion Sprout’s URL tidying and anti-malware rules.
settings-adblock-about-stevo-ai-blocklist = Hides AI-generated images and AI content farms in search results, and AI prompts and widgets on sites.
settings-adblock-about-ublock-annoyances-cookies = uBlock Origin’s own rules for cookie notices, turning them down where it can.
settings-adblock-about-urlhaus-online = Addresses currently spreading malware, from abuse.ch’s URLhaus.
settings-adblock-about-phishing-filter = Known phishing sites, from PhishTank, OpenPhish and others.
settings-adblock-about-scam-blocklist = Scam shops, fake tech support and other fraud sites.
settings-adblock-about-ublock-badware = Sites known to push malware, fake updates or scams, with a warning before you go in.
settings-adblock-about-dandelion-anti-malware = Domains and addresses used in malware chains, unwanted-software nags and some scams.
settings-adblock-about-ublock-unbreak = Exceptions that fix sites other lists break.
settings-adblock-about-ublock-quick-fixes = uBlock Origin’s fast-moving fixes for sites that changed this week.
settings-adblock-about-adguard-experimental = Rules AdGuard is still testing before they go into its main lists; may break sites.
settings-adblock-about-adguard-search-ads = Lets through ads in search results (Google, Bing, DuckDuckGo, Yahoo) and sites’ ads for themselves.
settings-adblock-about-liste-ar = Ads on Arabic-language sites.
settings-adblock-about-indianlist = Ads on sites in Hindi, Bengali and other languages of India.
settings-adblock-about-easylist-czech-slovak = Ads on Czech and Slovak sites.
settings-adblock-about-adguard-german = AdGuard’s list for German-language sites, with EasyList Germany built in.
settings-adblock-about-easylist-germany = Ads on German-language sites.
settings-adblock-about-adguard-spanish-portuguese = AdGuard’s list for Spanish- and Portuguese-language sites.
settings-adblock-about-easylist-spanish = Ads on Spanish-language sites.
settings-adblock-about-easylist-portuguese = Ads on Portuguese-language sites, Brazil’s included.
settings-adblock-about-persian-blocker = Ads, trackers and annoyances on Persian-language sites.
settings-adblock-about-adguard-french = AdGuard’s list for French-language sites, with Liste FR built in.
settings-adblock-about-liste-fr = Ads on French-language sites.
settings-adblock-about-easylist-hebrew = Ads on Hebrew-language sites.
settings-adblock-about-abpindo = Ads on Indonesian and Malay sites.
settings-adblock-about-adguard-italian = AdGuard’s list for Italian-language sites.
settings-adblock-about-easylist-italy = Ads on Italian-language sites.
settings-adblock-about-adguard-japanese = AdGuard’s list for Japanese sites.
settings-adblock-about-filterslist-ko = Ads on Korean sites (its uBlock Origin edition).
settings-adblock-about-adguard-dutch = AdGuard’s list for Dutch-language sites, with EasyList Dutch built in.
settings-adblock-about-easylist-dutch = Ads on Dutch-language sites.
settings-adblock-about-adguard-polish = AdGuard’s list for Polish sites.
settings-adblock-about-polish-filters = Ads on Polish sites, from the Polish Filters team.
settings-adblock-about-adguard-russian = AdGuard’s list for Russian-language sites.
settings-adblock-about-ruadlist = Ads on Russian- and Ukrainian-language sites (its uBlock Origin edition).
settings-adblock-about-easylist-thailand = Ads on Thai sites.
settings-adblock-about-adguard-turkish = AdGuard’s list for Turkish sites.
settings-adblock-about-adguard-ukrainian = AdGuard’s list for Ukrainian sites.
settings-adblock-about-abpvn = Ads on Vietnamese sites (its uBlock Origin edition).
settings-adblock-about-adguard-chinese = AdGuard’s list for Chinese sites, with EasyList China built in.
settings-adblock-about-easylist-china = Ads on Chinese sites.

## Tracking protection (Settings > Ad blocking; modules/TrackingProtection.sys.mjs):
## what's done against tracking besides the filter lists.

settings-tracking = Tracking protection
settings-tracking-lead = Firefox’s own protections against tracking, and more, beside the filter lists.
settings-tracking-on-row =
    .data-keywords = tracking protection trackers privacy
settings-tracking-on-name = Tracking protection
settings-tracking-on-about = Turned off, none of the options below is used. Each keeps your choice for when it’s on again.
settings-tracking-general = General
settings-tracking-trackers-row =
    .data-keywords = block trackers analytics fingerprinters cryptominers social email enhanced tracking protection etp
settings-tracking-trackers-name = Block trackers
settings-tracking-trackers-about = Firefox’s tracking protection: trackers, social media and email trackers, cryptominers and fingerprinters blocked
settings-tracking-params-row =
    .data-keywords = tracking parameters url address utm fbclid gclid query stripping links
settings-tracking-params-name = Remove tracking parameters from addresses
settings-tracking-params-about = Takes utm_source, fbclid and the like off the addresses of the pages you open
settings-tracking-search-row =
    .data-keywords = hide search queries referer referrer search engine results
settings-tracking-search-name = Hide search queries
settings-tracking-search-about = A site you open from a search engine’s results isn’t told what you searched for
settings-tracking-ask-row =
    .data-keywords = do not track dnt global privacy control gpc ask not to track
settings-tracking-ask-name = Ask websites not to track me
settings-tracking-ask-about = Sends the Global Privacy Control signal to the sites you visit, asking them not to sell or share your data. It’s up to each site to respect it.
settings-tracking-cookies = Cookies
# A cookie's lifetime: how many minutes old it may get before it's deleted.
settings-tracking-lifetime = Lifetime, in minutes
settings-tracking-third-row =
    .data-keywords = delete third-party cookies cross-site lifetime minutes block
settings-tracking-third-name = Delete third-party cookies
settings-tracking-third-about = Cookies kept by sites embedded in others, which can follow you from site to site, deleted once they’re this old
settings-tracking-third-zero = 0 blocks third-party cookies altogether.
settings-tracking-third-note = Deleted or blocked, you may have to sign in again on some sites, or a sign-in may not carry over from one site to another.
settings-tracking-first-row =
    .data-keywords = delete first-party cookies lifetime minutes block signed in
settings-tracking-first-name = Delete first-party cookies
# Beside settings-tracking-first-name.
settings-tracking-not-recommended = Not recommended
settings-tracking-first-about = Sites’ own cookies, which keep you signed in and remember your choices, deleted once they’re this old
settings-tracking-first-zero = 0 blocks all cookies.
settings-tracking-first-note = You’ll be signed out of sites as their cookies go. Blocked, many sites won’t work properly.
settings-tracking-kept-row =
    .data-keywords = keep cookies sites exceptions allow signed in
settings-tracking-kept-name = Sites whose cookies are kept
settings-tracking-kept-about = These sites, and the sites pinned to the sidebar, keep their cookies: they’re never deleted for their age, and while cookies are blocked (a lifetime of 0), these sites are still allowed theirs. Cookies in sandboxes and private tabs aren’t touched.
settings-tracking-kept-site =
    .placeholder = example.com
    .aria-label = A site whose cookies to keep
settings-tracking-kept-add = Keep
settings-tracking-kept-remove = Remove
# $site: a site (example.com).
settings-tracking-kept-remove-label = Stop keeping cookies for { $site }
settings-tracking-kept-not-a-site = That isn’t a site’s name or address.
settings-tracking-more = Other
settings-tracking-webrtc-row =
    .data-keywords = webrtc ip address leak vpn proxy local network calls
settings-tracking-webrtc-name = Prevent IP address leaks through WebRTC
settings-tracking-webrtc-about = Calls and other WebRTC connections aren’t offered your computer’s local addresses, which can give you away behind a proxy or VPN. Some calls may connect less easily.
settings-tracking-referrer-row =
    .data-keywords = hide referer referrer third parties header
settings-tracking-referrer-name = Hide Referer from third parties
settings-tracking-referrer-about = Other sites a page loads things from aren’t told which page you’re on. A few sites may not work properly.

## Site settings: what's been allowed, blocked or changed for each site.
## $site: a site (example.com).

settings-sites-changed = Sites you’ve changed something for
# The site's menu is at the start of the address bar: its left (its right
# in a right-to-left language).
settings-sites-lead = What you’ve allowed, blocked or changed for a site, from its menu at the left of the address bar.
settings-sites-none = No sites yet. What you allow, block or change for a site shows here.
# The link back to the list, from one site's settings.
settings-sites-back = Site settings
settings-site-reset = Reset all for this site
# What's been changed for a site, in the list of sites (several, with dots
# between them). $permission: a permission's name (settings-permission-...).
settings-site-shields-summary = Ad blocking off
settings-site-popups-summary = Pop-ups allowed
settings-site-leave-summary = Doesn’t ask before leaving
settings-site-cookies-blocked-summary = Cookies blocked
settings-site-cookies-session-summary = Cookies cleared when the browser closes
settings-site-forget-summary = Forgotten when its tabs close
settings-site-private-summary = Always opened in a private tab
settings-site-sandbox-summary = Always opened in a sandbox
settings-site-extensions-summary = Extensions kept off
settings-site-permission-allowed = { $permission } allowed
settings-site-permission-blocked = { $permission } blocked
# $zoom: a site's zoom, in percent.
settings-site-zoom-summary = Zoom { $zoom }%
# One site's settings, each a switch or a choice, and what it's set to.
settings-site-shields-label = Ad and tracker blocking
settings-site-shields-name = Block ads and trackers
settings-site-shields-on = Blocked, as on every site
settings-site-shields-off = Not blocked on this site
settings-site-popups-name = Pop-ups and redirects
settings-site-popups-on = Allowed
settings-site-popups-off = Blocked, as on every site
settings-site-leave-name = Ask before leaving
settings-site-leave-on = Asks, when a page has something you haven’t saved
settings-site-leave-off = Doesn’t ask
settings-site-forget-name = Forget when its tabs close
settings-site-forget-on = Its cookies and data are cleared once none of its tabs is open
settings-site-forget-off = Kept, as for every site
settings-site-sandbox-name = Open in
settings-site-sandbox-none = A normal tab
settings-site-sandbox-none-about = A tab like any other
settings-site-sandbox-sandbox = A sandbox
settings-site-sandbox-sandbox-about = A sandbox of its own each time: its own sign-ins, gone when it closes
settings-site-sandbox-private = A private tab
settings-site-sandbox-private-about = A private tab each time: nothing kept, nothing filled in
# Extensions kept off the site (its site menu): none runs on its pages, but
# those let run on restricted sites (each one’s page in Extensions).
settings-site-extensions-name = Keep extensions off
settings-site-extensions-on = No extension runs on its pages or sees what’s in them, but those you let run on restricted sites
settings-site-extensions-off = Extensions run on it as they’re allowed to

## Saved sandboxes (Settings > Sites): each a sandbox the user named, whose
## sign-ins stay until they delete it. Listed over the sites, and those that
## are for a site on that site's page.

settings-kept-title = Saved sandboxes
settings-kept-lead = Each keeps sign-ins of its own until you delete it. To save one, right-click a sandbox’s tab and choose “Keep this sandbox”.
settings-kept-site-title = Saved sandboxes for this site
settings-kept-no-sites = Not for any site yet
settings-kept-rename = Rename
settings-kept-delete = Delete
settings-site-cookies-name = Cookies
settings-site-cookies-allow = Allow
settings-site-cookies-allow-about = Kept, as on every site
settings-site-cookies-session = Clear when the browser closes
settings-site-cookies-session-about = Kept only until the browser closes
settings-site-cookies-block = Block
settings-site-cookies-block-about = None kept: some sites won’t sign you in
settings-site-permission-app-about = Opening another app from this site
settings-site-permission-about = Asked for by this site
settings-site-permission-ask = Ask
settings-site-permission-allow = Allow
settings-site-permission-block = Block
settings-site-zoom-name = Zoom
settings-site-zoom-default = 100%, as every site
settings-site-zoom-reset = Reset
# A site's cookies, each to delete.
# A site's own ad blocking filters, on its page: the user's that name it,
# each with what it does, and a button that takes it out. $site: the site
# (example.com); $filter: one filter, as it's written.
settings-site-filters = Your ad blocking filters
settings-site-filters-lead = Yours that name { $site }: from Ad blocking › Custom › Your filters, and what you’ve blocked on its pages (right-click › Block element…).
settings-site-filter-hides = Hides what matches on its pages
settings-site-filter-shows = Shows what a list hides on its pages
settings-site-filter-script = Changes how its pages run
settings-site-filter-blocks = Blocks requests that match
settings-site-filter-allows = Lets requests that match through
settings-site-filter-remove = Remove
settings-site-filter-remove-label = Remove the filter { $filter }
settings-site-cookies = Cookies and site data
# $count: how many cookies.
settings-site-cookies-lead =
    { $count ->
        [one] { $count } cookie kept for { $site } and its other addresses, outside sandboxes and private tabs (theirs go as they close).
       *[other] { $count } cookies kept for { $site } and its other addresses, outside sandboxes and private tabs (theirs go as they close).
    }
settings-site-cookies-none = No cookies kept for { $site }, outside sandboxes and private tabs.
# When a cookie goes. $date: a date.
settings-cookie-until = until { $date }
settings-cookie-session = until the browser closes
# A cookie kept for one site it's on only: $site.
settings-cookie-partitioned = kept for { $site } only
settings-cookie-no-name = (no name)
settings-cookie-delete = Delete
# $cookie: a cookie's name.
settings-cookie-delete-label = Delete the cookie { $cookie }
settings-site-cookies-delete = Delete all cookies
settings-site-clear-data = Clear all data for this site

## Permissions a site can be given (as the settings page, the site menu and
## the permission prompt say them), and what a site asks for with each, in
## the prompt (“example.com wants to” above it). $scheme: a kind of link
## (mailto, zoommtg), opened in another app.

settings-permission-camera = Camera
settings-permission-camera-ask = Use your camera
settings-permission-microphone = Microphone
settings-permission-microphone-ask = Use your microphone
settings-permission-location = Location
settings-permission-location-ask = Know your location
settings-permission-notifications = Notifications
settings-permission-notifications-ask = Show notifications
settings-permission-midi = MIDI devices
settings-permission-midi-ask = Use your MIDI devices
settings-permission-xr = Virtual reality
settings-permission-xr-ask = Use your virtual reality devices
settings-permission-autoplay = Autoplay
settings-permission-autoplay-ask = Play sound by itself
settings-permission-storage = Storage
settings-permission-storage-ask = Keep data on this computer
settings-permission-app-links = Requests to open app links
settings-permission-app-links-ask = Ask to open app links
settings-permission-screen = Screen sharing
settings-permission-screen-ask = See your screen
settings-permission-speaker = Speakers
settings-permission-speaker-ask = Use other speakers
settings-permission-app = Open { $scheme }: links
settings-permission-app-ask = Open { $scheme }: links in another app

## Languages: spell check, and its languages. $language: a language's name
## (as English (United States)); $error: why not (as below, or as the
## browser says it).

## Settings > Languages: the language the browser's own menus, settings
## and messages are in. $language: a language's name, in itself
## (as "Deutsch").

settings-display-language = Display language
settings-display-language-row =
    .data-keywords = language interface menus translation translate locale
settings-display-language-name = Language
settings-display-language-about = What { -brand-name }’s menus, settings and messages are in. Pages are in their own.
settings-display-language-choice =
    .aria-label = Display language
settings-display-language-windows =
    { PLATFORM() ->
        [linux] Same as the system ({ $language })
       *[other] Same as Windows ({ $language })
    }
settings-display-language-restart-note = Restart { -brand-name } to see it everywhere.
settings-display-language-restart = Restart now

settings-spell = Spell check
settings-spell-lead = A page is checked in its own language if there’s a dictionary for it, else in the languages turned on here. Right-click in a text box to choose a site’s.
settings-spell-row =
    .data-keywords = spelling spell check typos misspelled underline dictionary
settings-spell-name = Check spelling as you type
settings-spell-about = Misspelled words are underlined in text boxes; right-click one for suggestions
settings-spell-languages = Languages for spell check
settings-spell-keywords = spell check language dictionary
settings-spell-downloaded = Downloaded from Mozilla
settings-spell-built-in = Comes with the browser
settings-spell-remove = Remove
settings-spell-remove-label = Remove { $language }
settings-spell-use-label = Check spelling in { $language }
settings-spell-add = Add languages…
settings-spell-picker = Add a language
settings-spell-picker-lead = Dictionaries from Mozilla (addons.mozilla.org), as Firefox has them. Adding one downloads it.
settings-spell-find =
    .placeholder = Find a language
    .aria-label = Find a language
settings-spell-getting = Getting Mozilla’s list…
settings-spell-offered-failed = Mozilla’s list couldn’t be had: { $error }
# Mozilla's list didn't come, and nothing said why.
settings-spell-no-answer = no answer
settings-spell-no-match = No language matches that.
settings-spell-has-all = You have every dictionary Mozilla has.
settings-spell-offer-add = Add
settings-spell-offer-add-label = Add { $language }
settings-spell-adding = Adding…
settings-spell-add-failed = Couldn’t be added: { $error }
# Why a dictionary couldn't be had (after settings-spell-offered-failed or
# settings-spell-add-failed). $status: the number Mozilla's site answered
# with (404, say).
settings-spell-amo-said = addons.mozilla.org said { $status }
settings-spell-not-offered = not one of Mozilla's dictionaries
settings-spell-no-download = no download for it
settings-spell-not-a-dictionary = not a dictionary
settings-spell-too-slow = addons.mozilla.org took too long to answer
settings-spell-unreachable = addons.mozilla.org couldn’t be reached
settings-spell-install-failed = the download failed, or the file didn’t check out

## Downloads

settings-downloads = Downloads
settings-downloads-folder-row =
    .data-keywords = folder path save
settings-downloads-folder-name = Location
settings-downloads-folder-open = Open
settings-downloads-folder-change = Change…
# The title of the dialog Change… opens, to choose a folder.
settings-downloads-folder-title = Save downloads to
# A folder on another computer chosen for downloads.
settings-downloads-folder-share = That folder is on another computer (a network share), which can’t be used: Windows would sign in to it with your password. Choose one on this computer, or a share with a drive letter.
settings-downloads-folder-reset-name = Back to the Downloads folder
settings-downloads-folder-reset-about = Save to your own Downloads folder again
settings-downloads-folder-reset = Reset
settings-downloads-ask-row =
    .data-keywords = save as folder
settings-downloads-ask-name = Ask where to save each file
settings-downloads-ask-about = Instead of saving straight to the location above
settings-downloads-history-row =
    .data-keywords = delete erase clear
settings-downloads-history-name = Download history
settings-downloads-history-about = Everything you’ve downloaded (Ctrl+J)
# Speed limits. $speed: a number of kilobytes, or megabytes, a second.
settings-speed-none = No limit
settings-speed-kilobytes = { $speed } KB/s
settings-speed-megabytes = { $speed } MB/s

## Gaming mode: while a game fills the screen (or it's turned on by hand),
## the browser makes way for it, and keeps under the limits set here.
## Whenever the browser itself is in front, nothing is limited.

settings-gaming = Gaming mode
settings-gaming-now-row =
    .data-keywords = gaming game games play full screen turn on off
settings-gaming-auto-row =
    .data-keywords = gaming game full screen automatic detect start
settings-gaming-auto-name =
    { PLATFORM() ->
        [linux] Turn on for games
       *[other] Turn on for full-screen games
    }
settings-gaming-auto-about =
    { PLATFORM() ->
        [linux] While a Steam game, or another one run with Proton, is running and you’re not in the browser. It turns off once the game closes, or after 10 minutes in the browser.
       *[other] When another program fills the screen for a few seconds, as games do. It turns off once that program closes, or after 10 minutes away from it.
    }
settings-gaming-hint = While it’s on, the browser makes way for your game, within the limits below. Whenever you switch to the browser, nothing is limited, so it’s as quick as ever.
settings-gaming-windows-only = Gaming mode works on Windows only.
# A limit's choice for none (the processor's, memory's, the graphics card's).
settings-gaming-none = No limit
settings-gaming-processor = Processor and memory
settings-gaming-yield-cpu-row =
    .data-keywords = gaming cpu processor priority efficiency mode eco
settings-gaming-yield-cpu-name = Let the game go first
settings-gaming-yield-cpu-about =
    { PLATFORM() ->
        [linux] While both want the processor, most of it goes to the game
       *[other] The browser runs at a lower priority, in Windows’ efficiency mode
    }
settings-gaming-efficiency-row =
    .data-keywords = gaming efficiency mode eco task manager leaf priority low whole browser
settings-gaming-efficiency-name = Efficiency mode
settings-gaming-efficiency-about =
    { PLATFORM() ->
        [linux] How much of the browser runs at the lowest priority. The whole browser makes more way for the game, but sound and downloads in it may falter.
       *[other] How much of the browser runs at the lowest priority, which Task Manager shows as efficiency mode. The whole browser makes more way for the game, but sound and downloads in it may falter.
    }
settings-gaming-efficiency-choice =
    .aria-label = Efficiency mode
settings-gaming-efficiency-pages = Pages only
settings-gaming-efficiency-quiet = Whole browser, while it’s silent
settings-gaming-efficiency-all = Whole browser
settings-gaming-cpu-limit-row =
    .data-keywords = gaming cpu processor limit cap percent
settings-gaming-cpu-limit-name = Processor limit
settings-gaming-cpu-limit-about = The most of the processor the browser may use, every core together. { -brand-system } holds it to this.
settings-gaming-cpu-limit-choice =
    .aria-label = Processor limit
settings-gaming-ram-limit-row =
    .data-keywords = gaming ram memory limit tabs rest sleep
settings-gaming-ram-limit-name = Memory limit
settings-gaming-ram-limit-about = Over it, tabs out of sight are put to rest, the longest unused first
settings-gaming-ram-limit-choice =
    .aria-label = Memory limit
settings-gaming-ram-hard-row =
    .data-keywords = gaming ram memory hard limit cap strict hold disk
settings-gaming-ram-hard-name = Hard memory limit
settings-gaming-ram-hard-about = { -brand-system } holds the browser to the memory limit by moving the rest to disk, tabs in use too. Video and sound in the browser may stutter while you play, and the browser takes a moment to come back.
settings-gaming-graphics = Graphics
settings-gaming-yield-gpu-row =
    .data-keywords = gaming gpu graphics card priority
settings-gaming-yield-gpu-name = Let the game draw first
settings-gaming-yield-gpu-about = The browser’s work on the graphics card waits behind the game’s
settings-gaming-vram-limit-row =
    .data-keywords = gaming vram gpu graphics video memory limit
settings-gaming-vram-limit-name = Graphics memory limit
settings-gaming-vram-limit-about = Over it, tabs out of sight are put to sleep, the longest unused first
settings-gaming-vram-limit-choice =
    .aria-label = Graphics memory limit
settings-gaming-frame-rate-row =
    .data-keywords = gaming fps frame rate frames refresh animation
settings-gaming-frame-rate-name = Frame rate
settings-gaming-frame-rate-about = How often pages are drawn, at most
settings-gaming-frame-rate-choice =
    .aria-label = Frame rate
settings-gaming-frame-rate-screen = As often as the screen
# $rate: frames a second.
settings-gaming-frame-rate-value = { $rate } FPS
# $size: gigabytes (as 0.5, or 4).
settings-gaming-gigabytes = { $size } GB
settings-gaming-network = Network
settings-gaming-down-limit-row =
    .data-keywords = gaming download speed limit bandwidth network
settings-gaming-down-limit-name = Download speed
settings-gaming-down-limit-about = The most downloads may download at, all together.
settings-gaming-down-limit-choice =
    .aria-label = Download speed while gaming
settings-gaming-up-limit-row =
    .data-keywords = gaming upload speed limit bandwidth network
settings-gaming-up-limit-name = Upload speed
settings-gaming-up-limit-about = The most pages may upload at, all together.
settings-gaming-up-limit-choice =
    .aria-label = Upload speed while gaming
settings-gaming-where = Where it shows
settings-gaming-button-row =
    .data-keywords = gaming button tab strip toolbar
settings-gaming-button-name = Button in the tab strip
settings-gaming-button-about = While gaming mode is on, left of the media controls: what it’s doing, and how much the browser uses
settings-gaming-panel-row =
    .data-keywords = gaming sidebar panel
settings-gaming-panel-name = Panel in the sidebar
settings-gaming-panel-about = Turn it on or off, and see how much the browser uses while you play
settings-gaming-left = Programs it doesn’t turn on for
settings-gaming-bring-back = Turn on for it again
settings-gaming-programs = Programs
settings-gaming-games-row =
    .data-keywords = gaming game program exe app add always windowed borderless list
settings-gaming-games-name = Programs it always turns on for
settings-gaming-games-about = Gaming mode turns on as soon as one of these is in front, in a window too, even with “{ settings-gaming-auto-name }” off. Type a program’s file name (game.exe), or choose its file.
settings-gaming-games-program =
    .placeholder = game.exe
    .aria-label = A program it always turns on for
settings-gaming-add = Add
settings-gaming-choose = Choose a file…
settings-gaming-choose-running = Choose a running program…
settings-gaming-running =
    .aria-label = Running programs
settings-gaming-running-none = No other program with a window is running.
# $program: a program’s file name (game.exe).
settings-gaming-add-label = Add { $program }
settings-gaming-remove = Remove
# $program: a program’s file name (game.exe).
settings-gaming-remove-label = Remove { $program }
settings-gaming-left-row =
    .data-keywords = gaming program exe app never leave out exclude video player list
settings-gaming-left-about = Gaming mode never turns on by itself for these, whatever fills the screen: a video player, say. Type a program’s file name, or choose its file.
settings-gaming-left-program =
    .placeholder = player.exe
    .aria-label = A program it doesn’t turn on for
# $program: a program’s file name (player.exe).
settings-gaming-bring-back-label = Turn on for { $program } again
settings-gaming-pick-title = Choose a program
settings-gaming-not-a-program = That isn’t a program’s file name.

## Settings > AI agents: Claude and other programs let in through MCP (the
## Model Context Protocol), to use the browser (modules/Agents.sys.mjs).

settings-agents = AI agents
settings-agents-on-row =
    .data-keywords = ai agents mcp model context protocol claude assistant automation control connect
settings-agents-on-name = Let AI agents use the browser
settings-agents-on-about = Claude and other programs that speak MCP (Model Context Protocol) can connect, from this computer only, each with a key you give it
settings-agents-paused-row =
    .data-keywords = ai agents pause stop
settings-agents-paused-name = Pause agents
settings-agents-paused-about = They stay connected, but can’t do anything until you turn this off
settings-agents-port-row =
    .data-keywords = ai agents port address url mcp server
settings-agents-port-name = Port
# $url: the address (http://127.0.0.1:27615/mcp).
settings-agents-port-about = Agents connect to { $url }. If you change it, connect them again.
settings-agents-port-taken = Another program is using this port, so agents can’t connect. Choose another, from 1024 to 65535.
settings-agents-hint = An agent acts as you on the sites you’re signed in to, and what it reads goes to the AI service it uses. A page can try to mislead it, so allow it no more than it needs. Private tabs, saved passwords and these settings are never open to it.
# The agents let in, each with a name, a key, and how much it may do.
settings-agents-list = Your agents
settings-agents-new-name =
    .placeholder = Name (Claude, say)
    .aria-label = The agent’s name
settings-agents-add = Add agent
# $when: how long ago (settings-ago-...), or a date.
settings-agents-used = Last used { $when }
settings-agents-never-used = Not used yet
# How much an agent may do: a list of three, each with what it lets it do,
# beyond the one before.
settings-agents-access = What it may do
settings-agents-access-look = Look
settings-agents-access-look-about = See your tabs and read what’s in them
settings-agents-access-browse = Use pages
settings-agents-access-browse-about = Also open and close tabs, click, type and fill in forms
settings-agents-access-full = Everything
settings-agents-access-full-about = Also run scripts in pages, upload files, and use your history, bookmarks, downloads and settings
settings-agents-own-tabs = Only tabs it opens
settings-agents-own-tabs-about = It can’t see or use your other tabs
# A button: the agent’s old key stops working, and it’s given another.
settings-agents-new-key = New key
# How to connect the agent just added: a heading over what to copy, for each
# kind of program. $agent: its name.
settings-agents-connect = Connect { $agent }
settings-agents-connect-about = Its key is in each of these, and is shown only this once. Copy the one for your program and keep it to yourself: with it, a program on this computer can use your browser.
settings-agents-claude-code-about = Run this in a terminal
# “Developer” and “Edit Config”: Claude’s own words, in English.
settings-agents-claude-desktop-about = In Claude’s settings, under Developer, choose Edit Config. Add this to the file, then restart Claude.
settings-agents-other = Other programs
settings-agents-other-about = For any that connect to MCP servers over HTTP. The program’s own help says where this goes.
# A button beside each, and what it says for a moment once pressed.
settings-agents-copy = Copy
settings-agents-copied = Copied
# Puts what’s to be copied away.
settings-agents-connect-done = Done

## New tab page

settings-background = Background
settings-background-row =
    .data-keywords = wallpaper image photo
settings-background-name = Picture
# The picture's name ($name: a file's, or an address's).
settings-background-from-link = From a link: { $name }
settings-background-from-pc = From your PC: { $name }
settings-background-none = None
settings-background-remove = Remove
settings-background-change = Change on the new tab page
settings-blur-row =
    .data-keywords = wallpaper
settings-blur-name = Blur
settings-blur-about = Softens the picture behind the clock and shortcuts
settings-blur =
    .aria-label = Blur
# The blur at none.
settings-blur-off = Off
settings-frosted-row =
    .data-keywords = glass transparency
settings-frosted-name = Frosted panels
settings-frosted-about = The clock, shortcuts and saved splits on frosted glass, so text stays easy to read
settings-newtab-animated-row =
    .data-keywords = animation motion fade opening
settings-newtab-animated-name = Animate as it opens
settings-newtab-animated-about = The clock, shortcuts and saved splits fade and rise into place when a new tab opens. Off, they’re there at once.

## About, and updates. $version: a version of the browser (0.5.1); $when:
## how long ago (settings-ago-...), or a date.

settings-about = About { -brand-name }
settings-about-name = { -brand-name }
# $firefox: the version of Firefox it's made from.
settings-version = Version { $version } · Firefox { $firefox }
settings-update-check = Check for updates
settings-update-download = Download
settings-update-releases = What’s new
settings-update-install = Install and restart
# How updates stand (each with a line under it).
settings-update-unsupported = Updates aren’t available in this copy
settings-update-unsupported-source = Updates aren’t checked when running from where it was built
settings-update-unsupported-platform = Updates come only for Windows
settings-update-unsupported-about = Get a new version from the project’s releases when there is one
settings-update-idle = Updates are checked for once a day
settings-update-checked = Checked { $when }
settings-update-checking = Checking for updates…
settings-update-available = Version { $version } is available
settings-update-available-about = Once downloaded, it’s checked against the release’s checksum before it can be installed
# $size: how big its download is, in megabytes.
settings-update-available-size = { $size } MB. Once downloaded, it’s checked against the release’s checksum before it can be installed
settings-update-downloading = Downloading version { $version }…
settings-update-ready = Version { $version } is downloaded and checked
settings-update-ready-about = Installing closes the browser; the installer starts the new one when it’s done
# Asked over the window when “Install and restart” is chosen with other
# profiles open: the update can replace the browser only once they’re
# all closed.
settings-update-profiles-title = Close your other profiles first
# $names: the other profiles open, as a list (“Work and School”);
# $count: how many there are.
settings-update-profiles-text =
    { $count ->
        [one] { $names } is open too. Close its windows, then install again: the update can’t replace the browser while it’s running.
       *[other] { $names } are open too. Close their windows, then install again: the update can’t replace the browser while they’re running.
    }
settings-update-profiles-ok = OK
settings-update-latest = { -brand-name } is up to date
settings-update-incomplete = Version { $version } is out, but can’t be installed from here
settings-update-incomplete-about = The release has no installer or no checksum beside it; get it from the project’s releases
settings-update-unverified = Version { $version } wasn’t installed
settings-update-unverified-about = The download didn’t match the release’s checksum, so it may not be the real one. It was deleted; it’ll check again later
settings-update-unsigned = Version { $version } wasn’t offered
settings-update-unsigned-about = The release isn’t signed with { -brand-name }’s key, so it may not be the real one. Nothing was downloaded; it’ll check again later
settings-update-download-failed = Version { $version } couldn’t be downloaded
settings-update-download-failed-about = The download didn’t finish; try again
settings-update-failed = Couldn’t check for updates
settings-update-failed-about = You may be offline; it’ll try again later
settings-update-on-launch-row =
    .data-keywords = updates check start startup launch new version popup
settings-update-on-launch-name = Check for updates on every launch
settings-update-on-launch-about = Each time { -brand-name } starts, it looks for a newer version and, if there is one, tells you
# The small popup over the window a while after the browser starts, when a
# newer version is found (settings-update-on-launch-name). “Go to the
# update” opens this page at About, where it can be downloaded and
# installed.
# $version: the newer version (0.8.0).
settings-update-offer-title = { -brand-name } { $version } is available
settings-update-offer-text = You can download and install it from Settings, under About.
# A box to tick, above the buttons: this version isn’t told of again.
settings-update-offer-skip = Skip this version
settings-update-offer-go = Go to the update
settings-update-offer-not-now = Not now
# Every release's notes, looked up from the project's releases on GitHub as
# this is shown.
settings-changelog-name = What’s new in each version
settings-changelog-about = Every version’s changes, from { -brand-name }’s releases on GitHub
settings-changelog-loading = Looking up the releases…
settings-changelog-failed = Couldn’t reach GitHub to look up the releases. You may be offline.
settings-changelog-retry = Try again
settings-changelog-none = There are no releases yet.
# Under the list's heading, once it's there: the notes aren't translated.
settings-changelog-english = Each version’s notes are as they were written, in English.
# Beside this copy's version, and beside versions newer than it.
settings-changelog-this = This version
settings-changelog-newer = Newer
settings-changelog-on-github = Its release on GitHub
