# The welcome tour (ui/pages/welcome.*; window/welcome.mjs).

## The page: its tab's title, and the buttons under its steps.

welcome-title = Welcome to { -brand-name }
welcome-button-skip = Skip
welcome-button-back = Back
# The button to go on: on the first step, the ones between, the last; and
# with the import step alone (opened from the menu), to close it (short).
welcome-button-get-started = Get started
welcome-button-next = Next
welcome-button-start-browsing = Start browsing
welcome-button-done = Done
# Under the security levels: to go on with the one chosen (then the tour).
welcome-button-continue = Continue
# The row of dots, one for each step.
welcome-steps =
    .aria-label = Steps
# Above each step's title. $step: which step it is; $count: how many there
# are.
welcome-step-count = { $step } of { $count }

## Before the tour, the first time the browser starts: how protected to be.
## Each level turns Settings' own switches (Privacy and security, and Ad
## blocking's lists and tracking protection) on or off, so any of it can be
## changed after, and another level chosen in Ad blocking; Maximum is chosen
## to start with, and Skip (welcome-button-skip) takes it too.

welcome-security-title = How protected do you want to be?
welcome-security-lead = Choose how much { -brand-name } does to keep you safe. You can choose another level later, in Settings › Ad blocking, or change any part of it there and in Settings › Privacy and security.
# The levels' name, for screen readers.
welcome-security-levels = Security level
# Strict fingerprinting protection, and secure DNS that never falls back to
# the computer's own (so a public Wi-Fi's sign-in page can't open).
welcome-security-maximum = Maximum
welcome-security-maximum-about = Every protection on, at its strictest. A few sites may not work properly, and public Wi‑Fi sign-in pages won’t open.
welcome-security-balanced = Balanced
welcome-security-balanced-about = Ads, trackers and dangerous sites blocked, and secure connections always: everything but what can break sites.
welcome-security-minimum = Minimum
welcome-security-minimum-about = The essentials: dangerous sites stopped, known trackers blocked, secure DNS and fingerprinting protection. Ads aren’t blocked.
welcome-security-none = None
welcome-security-none-about = Every protection you can turn off is off. Not recommended.

## The steps: each one's title (also its dot's name), a line or two, and
## its points, each beside the keys it's for, or after a dot. The keys
## themselves (Ctrl, Shift, K...) are shown as they're written on them.

welcome-intro-title = Welcome to { -brand-name }
welcome-intro-about = A browser built for heavy multitasking, and for security. Here’s everything it does, a step at a time.
# The first step's points: what's most worth knowing, each a step of its
# own after.
welcome-intro-splits = Pages side by side, each pane with its own tabs
welcome-intro-tabs = Tab groups, workspaces and profiles for your tabs
welcome-intro-find = Find in every open tab at once, and peek at a link
welcome-intro-private = Sandboxes and private tabs, a tab at a time
welcome-intro-shields = Ads, trackers and dangerous sites blocked
welcome-intro-vault = Passwords in an encrypted vault of their own
welcome-intro-rest = A sidebar, and every command a few keys away

welcome-import-title = Bring your things over
welcome-import-lead = Your bookmarks, history and passwords from another browser on this computer. Passwords go into your vault, encrypted.

welcome-splits-title = Pages side by side
welcome-splits-lead = Any tab can become a split: panes beside and above one another, each with its own tabs. Drag a tab onto a page to put it beside it, or split from the keyboard.
# The new pane goes after this one: to its right (to its left in a
# right-to-left language, where panes are laid out the other way).
welcome-splits-right = Split the pane to the right
welcome-splits-down = Split it downwards
welcome-splits-move = Move between panes (any arrow)
# A pane's bar: its tabs and its address bar, which slides away by itself.
welcome-splits-bar = Keep a pane’s bar in view, or let it slide away again
welcome-splits-close = Close the pane, and its tabs
welcome-splits-snap = Snap layouts lay a split out in one go

welcome-tabs-title = Tabs, kept in order
welcome-tabs-lead = Group tabs under a label, pin the ones you always want, and let the rest sleep until you need them.
welcome-tabs-next = The next tab
# Beside Ctrl and 1.
welcome-tabs-number = The first tab, up to 8; 9 is the last
welcome-tabs-groups = Right-click a tab to group it: a name and a colour, and it folds away
welcome-tabs-pin = Pin a tab to keep it small, at the start of the strip

# “Work” and “Home”: example names of workspaces.
welcome-workspaces-title = Workspaces and sessions
welcome-workspaces-lead = Keep sets of tabs apart in one window, a “Work” and a “Home”, say, and save a window’s tabs and splits to open again later.
# The pill: the workspace's name, at the start of the tab strip.
welcome-workspaces-switch = Switch workspaces from the pill at the start of the tab strip
welcome-workspaces-move = Move a tab to another workspace from its right-click menu
welcome-workspaces-history = History: what you closed lately, and your saved sessions
# The round button: the profile's, with its name's first letter or its picture.
welcome-workspaces-profiles = Profiles, from the round button beside the window’s buttons: each a browser of its own, with its own tabs, passwords and settings

welcome-find-title = Find it, peek at it
welcome-find-lead = Search every open tab at once, and look at a link without leaving the page you’re on.
welcome-find-tabs = Find a word in all open tabs: every match, listed under its tab
# Beside F4.
welcome-find-step = On to the next match, from tab to tab
welcome-find-page = Find in the page; its list button shows every match at once
# Beside Shift and Click (welcome-key-click).
welcome-find-peek = Peek at a link: it opens in a card over the page
welcome-find-peek-keep = From the card’s bar, keep it as a tab or as a pane beside the page; Esc puts it away

welcome-sandboxes-title = Sandboxes and private tabs
welcome-sandboxes-lead = A sandbox tab has sign-ins of its own: two accounts on one site, side by side. Nothing it does goes into history, and all it keeps is wiped once its last tab closes.
welcome-sandboxes-tab = Right-click a tab: sandbox it, or open a sandboxed copy beside it
welcome-sandboxes-window = A private window
# “Sandbox this tab”: the item in a tab's right-click menu, as it's called
# there.
welcome-sandboxes-keep = Keep a sandbox under a name: its sign-ins stay until you delete it, and “Sandbox this tab” offers it on that site
welcome-sandboxes-always = A site can always open in a sandbox: its site menu

welcome-shields-title = Protected as you browse
welcome-shields-lead = Ads and trackers are blocked, and tracking taken off the links you follow. Phishing and malware sites are stopped before they load.
welcome-shields-fingerprinting = Fingerprinting varies from site to site, so you can’t be followed by it
welcome-shields-https = Always https, and secure DNS
# “Google Safe Browsing” stays as Google's name for it.
welcome-shields-google = Google Safe Browsing’s lists too, without Google seeing the pages you visit
# “Block element…”: the item in a page's right-click menu, as it's called
# there.
welcome-shields-block = Right-click anything on a page to hide it (Block element…), and add lists and filters of your own in Settings
welcome-shields-site-menu = The site menu, in the address bar: what a site may do, and its shields

welcome-sites-title = Each site, on your terms
welcome-sites-lead = What a site may do, and what it keeps, is yours to see and to change, from the site menu in the address bar.
welcome-sites-ask = A site asks before it uses your location, camera or microphone, and you can take your answer back
welcome-sites-cookies = See a site’s cookies, clear all it keeps, or have it forgotten whenever its tabs close
welcome-sites-popups = Pop-ups stay blocked until you allow a site’s
welcome-sites-downloads = A download that could harm your computer is held back until you say
# “Mozilla” stays: the makers of Firefox, which the browser is built on.
welcome-sites-nothing = Nothing about you is sent to Mozilla: no telemetry, no studies, no crash reports

welcome-passwords-title = Passwords, locked away
welcome-passwords-lead = Passwords, addresses and cards you save are kept in a vault of their own, encrypted with a primary password only you know: unreadable without it, even on this computer.
welcome-passwords-fill = A sign-in fills in when you choose it, never by itself
welcome-passwords-lock =
    { PLATFORM() ->
        [linux] It locks itself when you step away, and as the screen locks
       *[other] It locks itself when you step away, and as Windows locks
    }
welcome-passwords-card = A card fills only once you’ve given your primary password again
welcome-passwords-codes = Two-factor codes, made in the vault and offered in a site’s code field
welcome-passwords-checkup = A checkup finds weak and reused passwords
welcome-passwords-hello = Unlock with Windows Hello, and keep a recovery key, if you like

welcome-palette-title = Every command in one place
welcome-palette-lead = The command palette has every command, and your history: type what you’re after.
welcome-palette-palette = The command palette
welcome-palette-address = The address bar
welcome-palette-reopen = Bring back the tab you closed
welcome-palette-screenshot = Take a screenshot
welcome-palette-reader = Reader view
welcome-palette-shortcuts = Every shortcut is yours to change: Settings › Keyboard shortcuts

welcome-sidebar-title = The sidebar
welcome-sidebar-lead = Bookmarks, history, downloads, your tabs and notes, at the side of the window; and sites pinned there, apart from your tabs.
welcome-sidebar-toggle = Show or hide it
welcome-sidebar-pin = Pin a site there from a page’s or a link’s right-click menu
welcome-sidebar-notes = Keep notes for a site, beside its page
welcome-sidebar-panels = Panels of your own, written in HTML, CSS and JavaScript: Settings › Custom panels

welcome-everyday-title = The everyday things
welcome-everyday-lead = Downloads, bookmarks and their bar, extensions: all here, with a few things you might not expect.
welcome-everyday-downloads = Downloads
welcome-everyday-bookmark = Bookmark this page
welcome-everyday-extensions = Extensions: you choose which run in private tabs
welcome-everyday-translate = Translate a page, or read it without clutter, from the address bar
welcome-everyday-spell = Spell check as you type, in the languages you choose

welcome-sound-title = Every tab, its own sound
welcome-sound-lead = A tab playing sound shows its speaker, and each has a volume of its own: a video can play quietly while a call doesn’t.
# Beside the mouse's wheel (welcome-key-wheel).
welcome-sound-wheel = Over a tab’s sound icon: turn it up or down
# Beside a click (welcome-key-click).
welcome-sound-click = The icon: mute it, or let it play
# Beside a right-click (welcome-key-right-click).
welcome-sound-right-click = A tab: its volume slider, and resting it now
welcome-sound-rest = Tabs out of sight rest by themselves: they hibernate, then sleep, to save memory
# Video sandboxing: a video going full screen fills only its pane.
welcome-sound-video = Right-click a video for picture-in-picture, or keep its full screen inside its pane

welcome-menus-title = A right-click away
welcome-menus-lead = More than they show: right-click almost anything for what it can do.
# Beside Right-click and + (the tab strip's + button).
welcome-menus-new-tab = A private tab, or a sandbox
# Beside Right-click and strip (welcome-key-strip).
welcome-menus-strip = New tabs and windows, and the window’s own
# Beside Right-click and address (welcome-key-address).
welcome-menus-address = Paste and go, in one
welcome-menus-tab = A tab: pin, group, sandbox or rest it
welcome-menus-link = A link: open it in a split or a sandbox, or peek at it
welcome-menus-preview = Point at a tab: a picture of its page, and the memory it’s using
welcome-menus-drag = Drag a tab out of the window, into another, or onto a page to split

welcome-yours-title = Make it yours
welcome-yours-lead = The new tab page is your own: your shortcuts, your splits, your picture.
welcome-yours-shortcuts = Add shortcuts, and drag them into the order you like
welcome-yours-splits = Save a split to open again in one go: right-click it in the strip
welcome-yours-customize = Customize: a background picture of your own, under frosted panels
welcome-yours-accent =
    { PLATFORM() ->
        [linux] An accent colour: one of ours, your desktop’s own, or any you pick
       *[other] An accent colour: one of ours, Windows’ own, or any you pick
    }
# 26: how many languages the browser can be shown in (English among them).
welcome-yours-language = In your language: 26 to choose from, in Settings › Languages

welcome-done-title = You’re all set
# “Welcome”: the tour's command in the command palette, as it's called there.
welcome-done-lead = Make it yours in Settings: the accent colour, the search engine, how tabs rest, and more. This tour is in the command palette (“Welcome”) whenever you’d like it again.
welcome-done-settings = Open Settings

## Words shown as keys are, beside the keys they go with (short).

# The mouse's wheel.
welcome-key-wheel = Wheel
welcome-key-click = Click
welcome-key-right-click = Right-click
# What to right-click: the tab strip.
welcome-key-strip = strip
# What to right-click: the address bar.
welcome-key-address = address

## The import step: the other browsers on this computer (each of its
## profiles, if it has several), which to bring over, and how it went.
## $browser: a browser's name, as it calls itself (Google Chrome,
## Microsoft Edge...).

welcome-import-looking = Looking for other browsers on this computer…
welcome-import-none = No other browser was found on this computer.
welcome-import-none-csv = Passwords another browser exported to a file (CSV) can be imported on the Passwords page, in its settings.
welcome-import-open-passwords = Open Passwords
# The list of browsers, for screen readers.
welcome-import-from = Import from
welcome-import-start = Import
welcome-import-again = Import something else

# Beside each browser: when it was used last.
welcome-used-today = Used today
welcome-used-yesterday = Used yesterday
# $days: how many days ago (2 to 30).
welcome-used-days =
    { $days ->
        [one] Used { $days } day ago
       *[other] Used { $days } days ago
    }
# $months: how many months ago (1 to 11).
welcome-used-months =
    { $months ->
        [one] Used { $months } month ago
       *[other] Used { $months } months ago
    }
welcome-used-long-ago = Used over a year ago

# What can be brought over (checkboxes).
welcome-kind-bookmarks = Bookmarks
welcome-kind-history = History
welcome-kind-passwords = Passwords
welcome-kind-cards = Payment cards
welcome-kind-forms = Form entries

# A browser that keeps its passwords where other programs can't read them
# (Chrome): they come from a file it exports them to. Its own settings'
# names (“Autofill and passwords”...) are as it says them.
welcome-file-why = { $browser } keeps its passwords where other programs can’t read them.
welcome-file-how = In it, go to Settings › Autofill and passwords › Google Password Manager › Settings, and Export passwords; then choose that file here.
welcome-file-choose = Choose the file
welcome-file-choose-another = Choose another file
welcome-file-delete = Delete it once they’re in (it isn’t encrypted)
# The file picker's title, and the name of the kind of files it shows
# (window/welcome.mjs).
welcome-file-picker = Choose the passwords you exported
welcome-file-picker-filter = CSV files

## How each kind went (or is going), a line each. $kind: what it is
## (welcome-kind-...).

welcome-result-doing = { $kind }…
# $why: why not (welcome-result-unreadable, or welcome-why-...).
welcome-result-failed = { $kind }: { $why }
welcome-result-unreadable = it couldn’t be read.
# $count: how many were brought over.
welcome-result-bookmarks =
    { $count ->
        [one] { $count } bookmark
       *[other] { $count } bookmarks
    }
welcome-result-bookmarks-none = Bookmarks: none to bring over
# $count: how many pages were brought over.
welcome-result-history =
    { $count ->
        [one] { $count } page of history
       *[other] { $count } pages of history
    }
welcome-result-history-none = History: none to bring over
welcome-result-passwords-unread = Passwords: none could be read. Export them from { $browser } to a file, and import that on the Passwords page.
# $count: how many passwords were brought over; $same: how many of them
# were there already. “The file”: the one they were exported to, deleted
# as asked (welcome-file-delete).
welcome-result-passwords =
    { $count ->
        [one] { $count } password, into your vault
       *[other] { $count } passwords, into your vault
    }
welcome-result-passwords-deleted =
    { $count ->
        [one] { $count } password, into your vault; the file is deleted
       *[other] { $count } passwords, into your vault; the file is deleted
    }
welcome-result-passwords-same =
    { $count ->
        [one] { $count } password
       *[other] { $count } passwords
    }, into your vault ({ $same ->
        [one] { $same } was
       *[other] { $same } were
    } there already)
welcome-result-passwords-same-deleted =
    { $count ->
        [one] { $count } password
       *[other] { $count } passwords
    }, into your vault ({ $same ->
        [one] { $same } was
       *[other] { $same } were
    } there already); the file is deleted
# $count: how many cards were brought over.
welcome-result-cards =
    { $count ->
        [one] { $count } card, into your vault
       *[other] { $count } cards, into your vault
    }
welcome-result-cards-none = Payment cards: none could be read

## Why something wasn't brought over (modules/Import.sys.mjs; the page).

welcome-why-vault = Not imported: it needs a primary password, to be kept encrypted.
welcome-why-no-file = Not imported: choose the file you exported them to.
welcome-why-unreadable = It couldn't be read.
welcome-why-bad-file = That file couldn't be read as a list of passwords.
# $failed: how many of the file's passwords couldn't be brought over (a
# row with no password, say); $count: how many were. The file isn't
# deleted, even if that was asked.
welcome-why-some-failed =
    { $failed ->
        [one] { $failed } couldn’t be brought over, so the file is kept
       *[other] { $failed } couldn’t be brought over, so the file is kept
    } ({ $count ->
        [one] { $count } is in your vault
       *[other] { $count } are in your vault
    }).
# $failed: how many of another browser's saved passwords couldn't be read
# or brought over (it can encrypt newer ones so only it can read them);
# $count: how many were; $browser: the browser's name.
welcome-why-some-unread =
    { $failed ->
        [one] { $failed } couldn’t be read
       *[other] { $failed } couldn’t be read
    } ({ $count ->
        [one] { $count } is in your vault
       *[other] { $count } are in your vault
    }). Export them from { $browser } to a file, and import that on the Passwords page.
# The page's own, if the browser didn't answer.
welcome-why-failed = It couldn’t be read.
# What the question for the primary password says it's for, at the end of
# its sentence: “Your primary password, …” (unlocking it) and “It locks
# your saved passwords, …” (making one).
welcome-import-vault-why = to keep the passwords and cards you're importing encrypted
