# Questions and notices in the window: dialogs, permission prompts, a page's
# full screen, notices along the bottom (ui/prompt.*; window/dialogs.mjs,
# permissions.mjs, tooltips.mjs and the like). And what else the window's
# code says or names (a new tab, a workspace, bookmarks' folders: shell.mjs,
# workspaces.mjs, bookmarks.mjs, sites.mjs, tools.mjs); the modules' own
# questions and states (modules/Drm.sys.mjs, Bookmarks.sys.mjs); and the panel for blocking an element on a page
# (actors/MosaicShieldsChild.sys.mjs).

## Buttons and fields many of the window's questions have.

prompts-button-ok = OK
prompts-button-cancel = Cancel
prompts-button-save = Save
# Makes the new thing asked for (a folder, a workspace).
prompts-button-make = Make
prompts-button-create = Create
prompts-button-done = Done
prompts-button-delete = Delete
prompts-field-name = Name

## A page's own alert(), confirm() and prompt(), over its tab: who's asking
## is its title. $host: the site's name (example.com).

prompts-page-says = This page says
prompts-site-says = { $host } says
# A frame in the page, from another site.
prompts-frame-says = An embedded page at { $host } says
# Shown from the page's second dialog on.
prompts-page-no-more = Don’t let this page show more dialogs

## A site asking for a username and password (its own sign-in, not a
## page's). $host: the site's name (example.com).

prompts-sign-in-title = Sign in
prompts-sign-in-needs = { $host } needs a username and password.
prompts-sign-in-insecure = Your connection to this site isn’t private: others could see what you send.
prompts-sign-in-username = Username
prompts-sign-in-password = Password
prompts-sign-in-button = Sign in

## A page asking to be stayed on, as it's left (its unsaved work).

prompts-leave-title = Leave site?
prompts-leave-text = Changes you made may not be saved.
# $site: the site's name (example.com): its pages are just left from now on.
prompts-leave-quiet = Don’t ask again on { $site }
prompts-leave-button = Leave
prompts-stay-button = Stay

## A site's questions, hanging from under the address bar: what it wants
## (each a line under the title, "Know your location", "Use your camera":
## modules/Sites.sys.mjs's), and a link to another app. $site: the site's
## name (example.com).

# The start of the question: what it wants follows, a line for each.
prompts-permission-title = { $site } wants to
# The same, for a page whose site isn't known.
prompts-permission-title-unknown = This site wants to
# $site: the site you're on; $other: a site in a frame on it, whose request this is.
prompts-permission-title-other = { $site } wants to let { $other }
# $other: a site in a frame on the page, whose request this is.
prompts-permission-title-other-unknown = This site wants to let { $other }
# Shares the screen or window chosen.
prompts-permission-share = Share
prompts-permission-allow = Allow
prompts-permission-once = Allow this time
prompts-permission-block = Block
# Said by screen readers as a question comes up (it doesn't take the
# keyboard). $question: its title; $asks: what it wants, in a list; $keys:
# the shortcut to it (Alt+Shift+A).
prompts-permission-announce = { $question } { $asks }. Press { $keys } to answer.
prompts-app-title = Open in another app?
# $scheme: the kind of link (mailto, zoommtg), its address's start.
prompts-app-text = { $site } wants to open a { $scheme }: link in an app on this computer.
prompts-app-text-unknown = This site wants to open a { $scheme }: link in an app on this computer.
# After prompts-app-text, for a magnet link (a torrent's) in a private tab.
prompts-app-magnet-private = What the app does isn’t private: everyone sharing the torrent can see your IP address, and the app may keep a record of it.
prompts-app-always = Always allow { $site } to open { $scheme }: links
prompts-app-open = Open
# A magnet link clicked, and nothing on this computer opens them.
prompts-magnet-no-app-title = No app here opens magnet links
prompts-magnet-no-app-text = They’re for downloading torrents, which { -brand-name } doesn’t do. With a torrent program installed on this computer, the link opens there.
# A private tab or window with Tor chosen from the taskbar button's menu, as an
# older version left it: a private one is offered in its place (its button:
# menus-command-new-private-tab, or -window).
prompts-tor-gone-title = { -brand-name } no longer has Tor
prompts-tor-gone-text = A private tab isn’t the same: the sites you visit in it see your IP address, and your internet provider sees which they are.

## Protected content (DRM): a site asking to play it (modules/Drm.sys.mjs).
## Widevine and OpenH264: their names, as their makers (Google, Cisco) give
## them.

# $site: the site's name (example.com).
prompts-drm-title = { $site } wants to play protected content
prompts-drm-title-unknown = This site wants to play protected content
prompts-drm-text = It uses DRM, which { -brand-name } keeps off until you allow it. Allowing it downloads Google’s Widevine (for protected video) and Cisco’s OpenH264 (for some video calls), and turns it on for every site. You can turn it off again in Settings.
prompts-drm-allow = Allow protected content
prompts-drm-not-now = Not now

## AI agents (Settings > AI agents): one wants to change a setting that
## matters, and is asked about first. $agent: its name. $setting: the
## setting’s name, as Settings has it. $value: what it’d be.

prompts-agents-setting-title = Let { $agent } change a setting?
prompts-agents-setting-text = { $setting }: { $value }
# What a setting’d be, that’s on or off.
prompts-agents-setting-on = On
prompts-agents-setting-off = Off

## Notices for a moment at the top of the window, where a page's full
## screen notice is. $key: a key, shown as one (Esc), in its place in the
## sentence.

# $site: the site's name (example.com).
prompts-fullscreen = { $site } is full screen. Press { $key } to exit
prompts-fullscreen-page = This page is full screen. Press { $key } to exit
# $site: the site; $key: the key to hold (Esc).
prompts-fullscreen-hold = { $site } is full screen. Press and hold { $key } to exit
# $key: the key to hold (Esc).
prompts-fullscreen-page-hold = This page is full screen. Press and hold { $key } to exit
# A page that's taken the pointer (a game, say), hiding it.
prompts-pointer-lock = Press { $key } to show your cursor
prompts-split-no-room-row = No room to split this pane side by side
prompts-split-no-room-column = No room to split this pane top and bottom
# An element blocked on a page. $site: the site's name (example.com).
# Settings > Ad blocking: where in Settings, as it names it.
prompts-element-hidden = Hidden on { $site } from now on. Undo it in Settings > Ad blocking.
# The same, blocked in a private tab: kept only till it's closed.
prompts-element-hidden-private = Hidden on { $site } in this private tab only, until it’s closed. Undo it from the site menu.
# Beside a tab's sound icon, as the wheel turns it up or down. $level: 0 to 100.
prompts-volume = Volume { $level }%

## Workspaces: a window's tabs in named sets, the tab strip showing one at
## a time (window/workspaces.mjs).

# A window's first workspace's name, till it's renamed.
prompts-workspace-first = Main
# A new one's name, unless it's given another. $number: 2, 3...
prompts-workspace-name = Workspace { $number }
prompts-workspaces-full-title = That's as many workspaces as a window can have
# $max: how many (30).
prompts-workspaces-full-text = A window keeps up to { $max }.
prompts-workspace-new-title = New workspace
prompts-workspace-new-text = A set of tabs of its own, in this window: the tab strip shows one workspace at a time.
prompts-workspace-rename-title = Rename workspace
# $name: its name.
prompts-workspace-delete-title = Delete “{ $name }”?
# $count: how many tabs it has (they close with it).
prompts-workspace-delete-tabs =
    { $count ->
        [one] Its { $count } tab closes. Closed tabs can be opened again from History.
       *[other] Its { $count } tabs close. Closed tabs can be opened again from History.
    }
prompts-workspace-delete-empty = It has no tabs.

## Saved sandboxes (window/kept-sandboxes.mjs): a sandbox the user names, whose
## sign-ins stay until they delete it.

prompts-kept-keep-title = Keep this sandbox
prompts-kept-rename-title = Rename sandbox
# Under the question for a new one's name.
prompts-kept-about = Its sign-ins stay, even with all its tabs closed, until you delete it. Its pages are kept in history, like any tab’s.
prompts-kept-full-title = No room for another saved sandbox
prompts-kept-full-text = Delete one you no longer use first.
# $name: the saved sandbox's name.
prompts-kept-delete-title = Delete “{ $name }”?
prompts-kept-delete-text = Its sign-ins go, with everything its sites keep in it.
# $count: how many tabs of it are open.
prompts-kept-delete-tabs =
    { $count ->
        [one] Its sign-ins go, with everything its sites keep in it, and its { $count } open tab closes.
       *[other] Its sign-ins go, with everything its sites keep in it, and its { $count } open tabs close.
    }

## Profiles (the profile button's menu): each a browser of its own, with its
## own tabs, passwords, history and settings, open in windows of its own.

# What this profile's called until it's renamed (before there's a second).
prompts-profile-first-name = Personal
# A profile with no name.
prompts-profile-unnamed = Profile
# A new one's suggested name. $number: how many there'll be (2, say).
prompts-profile-new-name = Profile { $number }
prompts-profile-new-title = New profile
prompts-profile-new-text = It opens in a window of its own, with its own tabs, passwords, history and settings.
prompts-profile-edit-title = Edit profile
# Above the colours (each with the name's first letter on it) and a picture.
prompts-profile-look = Colour or picture
# The swatch that picks a picture from a file, or (-change) another one.
prompts-profile-picture = Choose a picture
prompts-profile-picture-change = Choose another picture
# The file picker's title.
prompts-profile-picture-title = Choose a picture for this profile
prompts-profile-picture-unreadable = That picture couldn’t be opened
prompts-profile-delete = Delete profile…
# $name: this profile's name.
prompts-profile-delete-title = Delete “{ $name }”?
# $other: the profile that opens instead.
prompts-profile-delete-text = Its tabs, bookmarks, passwords, history and settings are deleted from this computer. Its windows close, and “{ $other }” opens.
# A link (or a file) opened from another app while two or more profiles are
# open: the profiles to open it in are listed under its address. $count:
# how many links (nearly always one).
prompts-profile-link-title =
    { $count ->
        [one] Which profile do you want this link to open in?
       *[other] Which profile do you want these links to open in?
    }
# Beside the profile whose window asks (the one used last).
prompts-profile-link-here = This window
# A link from another app (an email’s, a chat’s), where it opens asked each
# time (Settings > General > Links from other apps): where it’s to open,
# listed under its address, each with what it means; and a box to always
# open them so. $count: how many links (nearly always one).
prompts-external-link-title =
    { $count ->
        [one] Where do you want this link from another app to open?
       *[other] Where do you want these links from other apps to open?
    }
prompts-external-link-normal = In a normal tab
prompts-external-link-normal-hint = Your sign-ins
prompts-external-link-sandbox = In a sandbox
prompts-external-link-sandbox-hint = Signed out, gone when it closes
prompts-external-link-private = In a private tab
prompts-external-link-private-hint = Signed out, nothing kept
prompts-external-link-always = Always open links from other apps this way

## A tab group's name and colour (asked under its label as it's made, and
## from its menu).

prompts-tab-group-new-title = New tab group
prompts-tab-group-edit-title = Tab group
# In its name's box while it's empty: a group can be just a colour.
prompts-tab-group-name-placeholder = Name it, or leave it as a colour
# Above its colours.
prompts-tab-group-colour = Colour

## Bookmarks: the star's question (what a bookmark's called and where it
## goes), the sidebar panel's (a folder's name), and bookmarks to and from a
## file (window/bookmarks.mjs, tools.mjs).

prompts-bookmark-added = Bookmark added
prompts-bookmark-edit = Edit bookmark
prompts-bookmark-address = Address
prompts-bookmark-done = Done
prompts-bookmark-remove = Remove
prompts-folder-new = New folder
prompts-folder-rename = Rename folder
# The file picker's title.
prompts-bookmarks-export-pick = Export bookmarks
# The kind of file it saves (an HTML file).
prompts-bookmarks-export-kind = Web page
prompts-bookmarks-exported = Bookmarks exported
# $file: the file's name (bookmarks.html).
prompts-bookmarks-exported-text = They’re in { $file }, which any browser can import.
prompts-bookmarks-export-failed = The bookmarks couldn’t be exported
# $file: the file's name (bookmarks.html).
prompts-bookmarks-export-failed-text = { $file } couldn’t be saved there. Try another folder.
# The file picker's title.
prompts-bookmarks-import-pick = Import bookmarks from a file
# The kind of file it opens.
prompts-bookmarks-import-kind = Bookmarks (HTML)
prompts-bookmarks-imported = Bookmarks imported
# $count: how many bookmarks were added.
prompts-bookmarks-imported-text =
    { $count ->
        [one] { $count } bookmark added, in the folders they were in.
       *[other] { $count } bookmarks added, in the folders they were in.
    }
prompts-bookmarks-import-failed = The bookmarks couldn’t be imported
prompts-bookmarks-import-failed-text = That file isn’t a bookmarks file another browser exported.

## Bookmarks' folders, as the sidebar's panel and the star's question name
## them (modules/Bookmarks.sys.mjs): where new bookmarks go, and Firefox's
## own (bookmarks imported or made in Firefox before).

prompts-bookmarks-root = Bookmarks
prompts-bookmarks-toolbar = Bookmarks bar
prompts-bookmarks-menu = Bookmarks menu
prompts-bookmarks-mobile = Mobile bookmarks
# A folder without a name.
prompts-bookmarks-untitled-folder = Folder
# A new folder's name, when it's given none.
prompts-bookmarks-new-folder = New folder

## A site's cookies and data cleared (the site menu's). $site: the site's
## name (example.com).

prompts-clear-site-title = Clear cookies and data for { $site }?
prompts-clear-site-text = You’ll be signed out of { $site }, and what it keeps on this computer (its storage and cache) is deleted. What you’ve allowed it, and its zoom, stay.
prompts-clear-site-button = Clear

## What the window calls things.

# A tab's title while it shows the new tab page (in the strip, its preview).
prompts-new-tab-title = New tab

## Blocking an element on a page: the panel over it, while what to hide is
## chosen (the ad blocker's: actors/MosaicShieldsChild.sys.mjs).

prompts-picker-title = Block element
# Makes what's chosen its parent: more of the page.
prompts-picker-broader = Broader
# Back to less of it.
prompts-picker-narrower = Narrower
prompts-picker-block = Block
# ↑ ↓: the arrow keys; Esc: the key.
prompts-picker-hint = Click what to hide. ↑ ↓ for more or less of it; Esc to stop.
prompts-picker-nothing = Nothing chosen yet
prompts-picker-point = Point at something on the page and click it.
# $count: how many elements on the page what's chosen hides.
prompts-picker-count =
    { $count ->
        [1] Hides this one on the page.
       *[other] Hides { $count } like it on the page.
    }
prompts-picker-failed = That couldn’t be blocked.
