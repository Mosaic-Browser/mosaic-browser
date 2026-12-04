# Downloads: the page, the menu's and the sidebar's lines, torrents
# (ui/pages/downloads.*, ui/download-text.js; window/downloads.mjs;
# modules/DownloadsList.sys.mjs, Torrents.sys.mjs).

## Sizes, speeds and times, as the downloads page, the downloads menu and
## the sidebar write them (ui/download-text.js). $size: the number, already
## written as the language writes it ("1.5", "820"): the unit goes with it.

downloads-size-b = { $size } B
downloads-size-kb = { $size } KB
downloads-size-mb = { $size } MB
downloads-size-gb = { $size } GB
downloads-size-tb = { $size } TB
# A speed: $size, a size (downloads-size-...), each second.
downloads-speed = { $size }/s
# How long a download has left (short: they're in a line of several).
# $count: the number of seconds, minutes or hours.
downloads-time-seconds = { $count } s
downloads-time-minutes = { $count } min
downloads-time-hours = { $count } h
# $time: one of those above.
downloads-time-left = { $time } left
# How much of a download has come: $received and $total, sizes.
downloads-progress = { $received } of { $total }
# $percent: a number (45.3).
downloads-percent = { $percent }%

## A torrent's line under its name, its parts kept apart by " · ". $got:
## how much of it has come (downloads-progress, or a size).

downloads-torrent-finding = Torrent · finding peers…
downloads-torrent-checking = Checking · { $got }
downloads-torrent-choosing = Choose which of its files to download
downloads-torrent-paused = Paused · { $got }
# $uploaded: how much it's sent to others (a size).
downloads-torrent-seeding = Seeding · ↑ { $uploaded }
# $speed: how fast it's sending now (downloads-speed).
downloads-torrent-seeding-at = Seeding · ↑ { $uploaded } at { $speed }
downloads-torrent-gone = Torrent · deleted or moved
# One done: $size, its size.
downloads-torrent-done = { $size } · Torrent
# The peers it's connected to.
downloads-torrent-peers =
    { $count ->
        [one] { $count } peer
       *[other] { $count } peers
    }
# Web servers it's downloading from as well.
downloads-web-seeds =
    { $count ->
        [one] { $count } web seed
       *[other] { $count } web seeds
    }

## The downloads page (ui/pages/downloads.*).

downloads-title = Downloads
# The page's title (and its tab's) in a private tab's (or a Tor tab's)
# sandbox, whose downloads alone it shows. $name: its name
# (downloads-sandbox-...).
downloads-title-in = Downloads in { $name }
# A private tab's sandbox, and a Tor tab's: $number, its number.
downloads-sandbox-private = Private { $number }
downloads-sandbox-tor = Tor { $number }
# $name: the sandbox's (downloads-sandbox-...).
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
downloads-action-details = Details
downloads-action-hide-details = Hide details
downloads-action-choose = Choose files
downloads-action-cancel = Cancel
downloads-action-pause = Pause
downloads-action-resume = Resume
downloads-action-show = Show in folder
downloads-action-stop-seeding = Stop seeding
downloads-action-retry = Try again
downloads-action-copy-magnet = Copy magnet link
downloads-action-delete-files = Delete files
downloads-action-remove = Remove from list
# One held back (it could harm the computer): deleted, or kept.
downloads-action-discard = Delete
downloads-action-keep = Keep
downloads-action-download-anyway = Download anyway
downloads-action-copy-link = Copy link
downloads-action-delete-file = Delete file (to the Recycle Bin)
downloads-insecure = Downloaded insecurely: it could have been changed
downloads-harmful = This type of file can harm your computer
# Where it came from is on Google Safe Browsing's lists (credited so, as Google asks).
downloads-flagged = Possibly malware: Google Safe Browsing flags where it came from. Advisory provided by Google
downloads-cancelled = Cancelled
downloads-gone = Deleted or moved
downloads-blocked = Blocked: the page tried to download several files
downloads-failed = Failed
# $problem: why, as the torrent engine says it (in English).
downloads-failed-why = Failed: { $problem }

## A torrent's details, opened under its row: what's known of it (each
## with its value beside it), its files, and its trackers.

downloads-details-loading = Loading…
downloads-details-gone = Its details aren’t there any more.
downloads-fact-downloaded = Downloaded
# $got: how much of what's chosen has come (downloads-progress); $percent,
# that much of it (downloads-percent).
downloads-fact-downloaded-value = { $got } ({ $percent })
downloads-fact-down-speed = Download speed
downloads-fact-up-speed = Upload speed
downloads-fact-time-left = Time left
downloads-fact-uploaded = Uploaded
# $size: how much it's sent to others; $ratio, that against its size
# ("0.50").
downloads-fact-uploaded-value = { $size } (ratio { $ratio })
downloads-fact-peers = Peers
# How many peers it's connected to, how many are sending it pieces, and
# how many it's sending pieces to.
downloads-fact-peers-value = { $connected } connected · { $sending } sending to you · { $getting } getting from you
downloads-fact-available = Available
downloads-fact-size = Size
# $size: the whole torrent's; $chosen, the size of the files chosen.
downloads-fact-size-chosen = { $size } ({ $chosen } chosen)
downloads-fact-pieces = Pieces
downloads-fact-wasted = Wasted
# $size: how much came that failed its checks (and came again).
downloads-fact-wasted-value = { $size } (failed checks)
downloads-fact-location = Location
downloads-fact-added = Added
downloads-fact-completed = Completed
downloads-fact-created = Created
# $date: when it was made; $creator, the program that made it.
downloads-fact-created-by = { $date } by { $creator }
downloads-fact-comment = Comment
downloads-fact-private = Private
downloads-fact-private-yes = Yes: peers only from its trackers
downloads-fact-hash = Hash
downloads-fact-problem = Problem
# Over its files: $count, how many.
downloads-files = Files ({ $count })
# A file's checkbox's tooltip, while the torrent's coming.
downloads-file-untick = Downloaded: untick to skip it
downloads-file-tick = Skipped: tick to download it
# How much of a file is here: $percent (downloads-percent) of $size.
downloads-file-done = { $percent } of { $size }
downloads-file-skipped = Skipped · { $size }
# After the first 500 files: $count, how many more there are.
downloads-files-more = and { $count } more
downloads-trackers = Trackers
# What a tracker says: how many peers have all of it ($seeding), and how
# many are still downloading it.
downloads-tracker-peers = { $seeding } seeding · { $downloading } downloading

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

## A torrent asked for (a magnet link clicked, a .torrent file downloaded):
## said over the page where it can't be, and which of its files to
## download asked over the window.

downloads-torrent-ok = OK
downloads-torrent-private-title = Torrents don’t download in private tabs
downloads-torrent-private-text = Everyone sharing a torrent can see your computer’s IP address, and BitTorrent can give it away even through Tor. To download it, open the link in a normal tab.
downloads-torrent-missing-title = Torrents can’t be downloaded
downloads-torrent-missing-text = This copy of { -brand-name } doesn’t have its torrent engine. Installing it again puts it back.
# Why, under it: one of the downloads-torrent-not-... below, or the
# torrent engine's own words.
downloads-torrent-add-failed = The torrent couldn’t be added
downloads-torrent-not-built = Torrents aren't part of this build of { -brand-name }
downloads-torrent-not-torrent = That isn't a torrent.
# $problem: why, as the torrent engine says it (in English).
downloads-torrent-not-started = Torrents didn't start: { $problem }
# Why torrents didn't start, or a torrent couldn't be added (said after
# downloads-torrent-not-started's colon, or under downloads-torrent-add-failed).
downloads-torrent-no-answer = The torrent engine didn’t answer.
downloads-torrent-not-confined = The torrent engine couldn’t be started with less access than the browser has, and it never runs without that.
downloads-torrent-folder-refused = The torrent engine can’t be given “{ $folder }”: choose another folder.
# Why a torrent failed (after downloads-failed-why's colon), or torrents
# didn't start: the engine ended by itself.
# $code: the number it ended with, as Windows gives it (a code, not a count).
downloads-torrent-stopped = The torrent engine stopped unexpectedly (code { $code }).
# The title of the window to choose a folder in.
downloads-torrent-folder = Save torrent in
downloads-torrent-magnet-title = Download this torrent?
# $site: the site the link is on; $name: the torrent's name.
downloads-torrent-magnet-text = { $site } wants to download “{ $name }” as a torrent. Everyone sharing it can see your computer’s IP address as soon as it starts looking for its files.
# $name: the torrent's name.
downloads-torrent-magnet-text-unknown = Download “{ $name }” as a torrent? Everyone sharing it can see your computer’s IP address as soon as it starts looking for its files.
# $name: the torrent's name.
downloads-torrent-files-title = Download “{ $name }”
# $count: how many files it has; $size, their size together.
downloads-torrent-files-text =
    { $count ->
        [one] Download it? { $count } file, { $size }.
       *[other] Choose what to download: { $count } files, { $size } in all.
    }
downloads-torrent-download = Download
downloads-torrent-change-folder = Change folder…
downloads-torrent-cancel = Cancel

## Quitting (or restarting) while something's still downloading, a torrent
## too: asked first.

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
downloads-quit-torrents =
    { $count ->
        [one] It picks up where it left off when you open { -brand-name } again.
       *[other] They pick up where they left off when you open { -brand-name } again.
    }
downloads-quit-torrents-and-others = Torrents pick up where they left off when you open { -brand-name } again; other downloads stop, and can be tried again from the downloads page.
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
