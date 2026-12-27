# Downloads: the page, the menu's and the sidebar's lines
# (ui/pages/downloads.*, ui/download-text.js; window/downloads.mjs;
# modules/DownloadsList.sys.mjs).

## Sizes and times, as the downloads page, the downloads menu and
## the sidebar write them (ui/download-text.js). $size: the number, already
## written as the language writes it ("1.5", "820"): the unit goes with it.

downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
# How long a download has left (short: they're in a line of several).
# $count: the number of seconds, minutes or hours.
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } h
# $time: one of those above.
downloads-time-left = { $time } left
# How much of a download has come: $received and $total, sizes.
downloads-progress = { $received } of { $total }

## The downloads page (ui/pages/downloads.*).

downloads-title = Downloads
# The page's title (and its tab's) in a private tab's sandbox,
# whose downloads alone it shows. $name: its name
# (downloads-sandbox-private).
downloads-title-in = Downloads in { $name }
# A private tab's sandbox: $number, its number.
downloads-sandbox-private = Private { $number }
# $name: the sandbox's (downloads-sandbox-private).
downloads-private-note = Only what’s downloaded in { $name }’s tabs, kept apart from your other downloads. They leave this list once its last tab closes; the files stay where they were saved.
downloads-search =
    .placeholder = Search downloads
    .aria-label = Search downloads
downloads-open-folder = Open folder
downloads-clear-all = Clear all
downloads-clear-question = Clear the whole list? Your files stay where they are.
downloads-clear-yes = Clear list
downloads-clear-no = Cancel
downloads-list =
    .aria-label = Downloads
downloads-show-more = Show more
downloads-empty = Files you download appear here.
downloads-empty-search = No downloads match your search.
# Over the downloads of a day (the others are dates).
downloads-today = Today
downloads-yesterday = Yesterday

## A download's row on the page: its name, the line under it (its parts
## kept apart by " · "), and its buttons. $name: its file's name.

# Its name's tooltip (a click opens it).
downloads-open = Open { $name }
# A button, as a screen reader says it: $action, what it does (one of
# those below); $name, the file's name.
downloads-action-for = { $action }: { $name }
downloads-action-cancel = Cancel
downloads-action-show = Show in folder
downloads-action-retry = Try again
downloads-action-remove = Remove from list
# One held back (it could harm the computer): deleted, or kept.
downloads-action-discard = Delete
downloads-action-keep = Keep
downloads-action-download-anyway = Download anyway
downloads-action-copy-link = Copy link
downloads-action-delete-file =
    { PLATFORM() ->
        [linux] Delete file (to the Trash)
       *[other] Delete file (to the Recycle Bin)
    }
downloads-insecure = Downloaded insecurely: it could have been changed
downloads-harmful = This type of file can harm your computer
# Where it came from is on Google Safe Browsing's lists (credited so, as Google asks).
downloads-flagged = Possibly malware: Google Safe Browsing flags where it came from. Advisory provided by Google
downloads-cancelled = Cancelled
downloads-gone = Deleted or moved
downloads-blocked = Blocked: the page tried to download several files
downloads-failed = Failed

## The downloads button beside the address bar: its tooltip.

downloads-button = Downloads
downloads-button-attention = Downloads: a file is waiting to be kept
# $count: how many are downloading.
downloads-button-downloading =
    { $count ->
        [one] Downloading a file
       *[other] Downloading { $count } files
    }
# $downloading: the line above; $percent, how far they've got together
# (a number).
downloads-button-progress = { $downloading }, { $percent }%

## The downloads button's menu (the latest downloads), and its right-click
## menu.

downloads-menu-none = No recent downloads
downloads-menu-all = Show all downloads
downloads-menu-folder = Open Downloads folder
downloads-menu-pin = Always show in toolbar

## Quitting (or restarting) while something's still downloading: asked first.

# $count: how many (2 or more).
downloads-quit-title =
    { $count ->
        [one] { $count } download hasn’t finished
       *[other] { $count } downloads haven’t finished
    }
downloads-quit-title-private = A private tab’s download hasn’t finished
# $name: its file's name.
downloads-quit-title-one = “{ $name }” is still downloading
# $then: what happens to them (one of the downloads-quit-... below).
downloads-quit-text = Quit anyway? { $then }
downloads-quit-restart-text = Restart anyway? { $then }
# What happens to them. $count: how many there are.
downloads-quit-stop =
    { $count ->
        [one] It stops, and can be tried again from the downloads page.
       *[other] They stop, and can be tried again from the downloads page.
    }
downloads-quit-private =
    { $count ->
        [one] It stops, and isn’t kept: private tabs don’t come back.
       *[other] They stop, and aren’t kept: private tabs don’t come back.
    }
# Some of them a private tab's: $then, what happens to the others.
downloads-quit-private-too = { $then } Private tabs’ downloads stop, and aren’t kept.
downloads-quit-keep = Keep downloading
downloads-quit-anyway = Quit anyway
downloads-quit-restart-anyway = Restart anyway

## Torrents that hadn't finished as the browser stopped downloading them, after
## 1.1.3 (modules/Leftovers.sys.mjs, window/downloads.mjs).

# The name of a folder made for them in the downloads folder, and of the list
# in it: letters and spaces only.
downloads-unfinished-folder = Unfinished torrents
# Said once, over the window. $count: how many there were.
downloads-unfinished-title =
    { $count ->
        [one] A torrent hadn’t finished
       *[other] { $count } torrents hadn’t finished
    }
# $folder: that folder's name (downloads-unfinished-folder).
downloads-unfinished-text = { -brand-name } no longer downloads torrents. To go on with them in a torrent program, use what’s in “{ $folder }”, in your downloads folder.
