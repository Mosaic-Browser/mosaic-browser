# The new tab page (ui/pages/newtab.*; modules/Home.sys.mjs).

## The page: the clock, the shortcuts and saved splits, and the hints at
## its foot.

# The tab's title (short).
newtab-title = New tab
# The button in its corner that opens the Customize dialog (short).
newtab-customize = Customize
newtab-shortcuts = Shortcuts
newtab-splits = Saved splits
# “Save split to new tab page”: the item in a split's menu in the tab
# strip, as it's called there.
newtab-splits-empty = Right-click a split in the tab strip and choose <strong>Save split to new tab page</strong> to keep it here.
# $count: how many saved splits there can be.
newtab-splits-full = There are { $count } saved splits already, as many as fit. Remove one from the new tab page to save this one.
newtab-split-not-saved = This split couldn’t be saved.
# The hints at the foot of the page, each after the keys it's for (Ctrl K,
# Ctrl \), which are shown before it.
newtab-footer-palette = commands and history
newtab-footer-split = split
newtab-footer-right-click = Right-click a tab for more

## A private tab's page, in place of the rest: what's private there and
## what isn't; and a private tab with Tor's.

# Its title, and the tab's (short).
newtab-private-title = Private tab
newtab-private-history = Pages you visit here aren’t kept in your history, and what you type in their forms isn’t remembered.
newtab-private-apart = Sign-ins, cookies and what sites keep are kept apart from your other tabs, and wiped once the last tab using them closes.
newtab-private-seen = Your internet provider, your employer or school, and the sites you visit can still see what you do. Downloads and bookmarks you make are kept.
# The button that makes it a private tab with Tor.
newtab-private-use-tor = Use Tor in this tab

# Its title, and the tab's (short).
newtab-tor-title = Private tab with Tor
newtab-tor-address = Sites you visit see an address of the Tor network, not yours; your internet provider sees that you use Tor, not which sites.
newtab-tor-private = As in any private tab, nothing’s kept in your history, and sign-ins are kept apart from your other tabs and wiped once it closes.
newtab-tor-wait = Pages wait until Tor’s connected, and the address bar asks no search engine for suggestions here.
newtab-tor-not-tor-browser = It isn’t Tor Browser: sites can still tell this browser apart from others. For the strongest anonymity, use Tor Browser.

## How Tor's getting on, in a private tab with Tor.

newtab-tor-ready = Connected through Tor
newtab-tor-failed = Tor couldn’t connect
# Under “Tor couldn’t connect”: what to do.
newtab-tor-failed-about = Check that you’re online, then try again. Some networks block Tor.
newtab-tor-off = Tor isn’t running
# $progress: how far it's got, 0 to 100 (percent).
newtab-tor-connecting = Connecting to Tor… { $progress }%
# What Tor's doing as it connects, under how far it's got.
newtab-tor-phase-connecting = Reaching the Tor network…
newtab-tor-phase-directory = Getting the list of Tor relays…
newtab-tor-phase-circuit = Building a path through Tor…
newtab-tor-retry = Try again
# Opens what Tor said went wrong, as Tor said it (in English) (short).
newtab-tor-details = Details

## Shortcuts: their tiles, and the dialog for adding or editing one.

# $name: the shortcut's name. (Its buttons' names, said by screen readers.)
newtab-shortcut-edit = Edit { $name }
newtab-shortcut-remove = Remove { $name }
# The last tile, for adding another (short).
newtab-shortcut-add = Add shortcut
# Said when a shortcut's added with no room for it. $count: how many
# shortcuts there can be.
newtab-shortcuts-full = There are { $count } shortcuts already, as many as fit. Remove one to add another.
# The dialog's title.
newtab-shortcut-dialog-add = Add shortcut
newtab-shortcut-dialog-edit = Edit shortcut
# Its fields' names (also in the dialog for a saved split).
newtab-dialog-name = Name
newtab-dialog-address = Address
# What the name field says while it's empty: it can be left so (the site's
# name is used).
newtab-shortcut-name-input =
    .placeholder = Optional
# The sites visited most, offered under the fields to fill them in.
newtab-shortcut-suggestions =
    .aria-label = Often visited
newtab-dialog-cancel = Cancel
newtab-dialog-save = Save

## Saved splits: their cards (each drawing its layout, its panes' sites in
## their places), and the dialog for editing one.

# A pane, or a page in the dialog, that opens a new tab page.
newtab-split-new-tab = New tab
# Under a card's name. $count: how many pages the split has.
newtab-split-count =
    { $count ->
        [one] { $count } page
       *[other] { $count } pages
    }
# $count: how many pages it has; $kinds: how many of them open sandboxed,
# in a private tab or with Tor (newtab-split-sandboxed, -private, -tor, in
# a list: “1 sandboxed, 2 private”).
newtab-split-count-kinds =
    { $count ->
        [one] { $count } page
       *[other] { $count } pages
    } · { $kinds }
# $count: how many of its pages open in a sandbox, in a private tab, in a
# private tab with Tor.
newtab-split-sandboxed =
    { $count ->
        [one] { $count } sandboxed
       *[other] { $count } sandboxed
    }
newtab-split-private =
    { $count ->
        [one] { $count } private
       *[other] { $count } private
    }
newtab-split-tor =
    { $count ->
        [one] { $count } with Tor
       *[other] { $count } with Tor
    }
# What a screen reader says of a card. $name: the split's name; $summary:
# its pages (newtab-split-count or newtab-split-count-kinds).
newtab-split-label = { $name }, { $summary }
newtab-split-label-sandboxed = { $name }, { $summary }, sandboxed pages open signed out
# A card's tooltip, if some of its pages open sandboxed.
newtab-split-sandboxed-tip = Sandboxed pages open in new sandboxes, signed out
# $name: the split's name. (Its buttons' names, said by screen readers.)
newtab-split-rename = Rename { $name }
newtab-split-edit = Edit { $name }
newtab-split-remove = Remove { $name }
# The dialog's title.
newtab-split-dialog = Edit split
# $number: which of the split's panes, 1 and up.
newtab-split-pane = Pane { $number }
# A pane's button: its bar pinned (docked along its top), or not (short).
newtab-split-pin = Pin bar
newtab-split-pinned = Bar pinned
newtab-split-add-page = Add page
newtab-split-remove-page = Remove page
# The tooltip of the mark on a page saved as sandboxed. $sandbox: which
# sandbox it was (“Sandbox 2”, “Private 1”, “Tor 3”).
newtab-split-page-sandboxed = { $sandbox }: opens signed out
newtab-split-page-sandboxed-tor = { $sandbox }: opens signed out, through Tor
newtab-dialog-delete = Delete

## The name a saved split is given from its pages (modules/Home.sys.mjs),
## until it's given one of its own. $first, $second: the titles (or sites)
## of the pages in its first two panes.

newtab-split-name-two = { $first } + { $second }
# $count: how many panes it has besides the first.
newtab-split-name-more =
    { $count ->
        [one] { $first } + { $count } more
       *[other] { $first } + { $count } more
    }

## The Customize dialog: the background picture, and how the shortcuts are
## laid out.

newtab-customize-title = Customize new tab
newtab-background-none = No background picture
newtab-background-pick = Choose from PC…
newtab-background-remove = Remove
newtab-background-link = Or use a picture from a link
# The button that takes the picture from the link typed beside it (short).
newtab-background-link-use = Use
# Under the picture. $name: its file's name, or its link.
newtab-background-from-link = From a link: { $name }
newtab-background-from-pc = From your PC: { $name }
newtab-blur = Blur
# How blurred the picture is, beside its slider: not at all, or $level
# (1 to 100) percent.
newtab-blur-off = Off
newtab-blur-level = { $level }%
newtab-frosted = Frosted panels
newtab-frosted-about = Put the clock, shortcuts and saved splits on frosted glass, like the window itself, so text stays easy to read.
newtab-animated = Animate as it opens
newtab-animated-about = The clock, shortcuts and saved splits fade and rise into place when a new tab opens. Off, they’re there at once.
# How each row of shortcuts is lined up: the buttons' tooltips and names.
newtab-shortcuts-align = Line them up
# Lined up to that side of the page, in any language.
newtab-shortcuts-left =
    .title = To the left
    .aria-label = To the left
newtab-shortcuts-center =
    .title = In the middle
    .aria-label = In the middle
newtab-shortcuts-right =
    .title = To the right
    .aria-label = To the right
# The most shortcuts in a row (a list: this, or 2 to 12).
newtab-shortcuts-per-row = Most in a row
newtab-shortcuts-per-row-any = As many as fit
newtab-customize-done = Done

## What went wrong with a background picture, said under its buttons (some
## from modules/Home.sys.mjs).

newtab-background-failed = Something went wrong. Try again?
newtab-background-unreadable = That picture couldn’t be read.
newtab-background-too-big = That picture is too big.
# $size: the most it can be, in megabytes.
newtab-background-too-big-max = That picture is too big ({ $size } MB at most).
newtab-background-not-picture = That isn’t a picture this can use.
newtab-background-not-link = That isn’t a link.
newtab-background-not-http = Only http and https links work here.
# $status: the HTTP status code the site answered with (404, say).
newtab-background-link-error = The link answered with an error ({ $status }).
newtab-background-link-not-picture = That link isn’t a picture.
newtab-background-link-slow = That link took too long to answer.
newtab-background-link-failed = That link couldn’t be loaded.
newtab-background-link-unsafe = That link is on a list of dangerous sites, so it wasn’t loaded.
# The link sent the browser on to a device on this computer or its
# network (a router, a printer...).
newtab-background-link-local = That link leads somewhere on your own network, so it wasn’t loaded.
# The file picker's title, and the name of the kind of files it shows.
newtab-background-picker = Choose a background picture
newtab-background-picker-filter = Pictures

## A shortcut or saved split removed: the notice, with a button to put it
## back.

# $name: the shortcut's or split's name.
newtab-removed = Removed { $name }
newtab-undo = Undo
