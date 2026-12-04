# Extensions (ui/pages/extensions.*; window/extensions.mjs;
# modules/Extensions.sys.mjs).
# An extension's own name, description and commands are its own, and what
# it may do (its permissions) is said in Firefox's words: none of them is
# here.

## The extensions page (ui/pages/extensions.*): every extension a card,
## and their keyboard shortcuts.

extensions-title = Extensions
extensions-nav =
    .aria-label = Extensions
extensions-yours = Your extensions
extensions-shortcuts = Keyboard shortcuts
extensions-find-more = Find more extensions
extensions-settings = Settings
extensions-support = Add-ons support
extensions-search = Search your extensions
extensions-search-shortcuts = Search shortcuts
extensions-check-updates = Check for updates
extensions-install-file = Install from file
# What "Check for updates" did, under the search for a few seconds.
extensions-checking = Looking for updates…
# $count: how many updates were found.
extensions-updating =
    { $count ->
        [one] Updating one extension.
       *[other] Updating { $count } extensions.
    }
extensions-up-to-date = Your extensions are up to date.
# $query: what's typed in the search.
extensions-none-match = None of your extensions matches “{ $query }”.
extensions-none = No extensions yet. They add to what the browser does: blocking ads, filling in passwords, and much more.
extensions-search-amo = Search addons.mozilla.org for it
extensions-find = Find extensions

## An extension's card, opened: its settings, what it may do, and about
## it. $name: the extension's name.

# Its switch, as a screen reader says it.
extensions-switch = { $name }: on
extensions-its-button = Its button
extensions-its-button-about = Where it shows: beside the address bar, inside it, or only in the extensions button’s list.
# The three choices, side by side, as a screen reader says them.
extensions-its-button-place = Where its button shows
extensions-place-toolbar = Toolbar
extensions-place-address = Address bar
extensions-place-list = Extensions list
extensions-runs = Where it runs
extensions-runs-private = Private tabs
extensions-runs-tor = Tor tabs
extensions-runs-sandbox = Sandbox tabs
extensions-runs-never = Never in private or Tor tabs: its maker says so.
extensions-runs-always = Always in private tabs: it’s set to. It can see and change what you do where it runs.
extensions-runs-about = Private tabs go with private windows. It can see and change what you do where it runs.
extensions-restricted = Run on restricted sites
extensions-restricted-about = Sites Mozilla keeps extensions off, to keep you safe, and those you keep extensions off (from the site menu).
extensions-updates = Automatic updates
extensions-updates-about = Default: as the browser updates extensions, every day or so.
extensions-updates-default = Default
extensions-updates-on = On
extensions-updates-off = Off
extensions-check-now = Check now
# What "Check now" found, in place of extensions-updates-about for a few
# seconds.
extensions-check-now-found = Updating it now.
extensions-check-now-none = It’s up to date.
extensions-can-do = What it can do
extensions-can-do-nothing = Nothing that needs your permission.
# Over what it may do only once allowed, each with a switch.
extensions-can-do-if-allowed = And, if you allow it:
# $version: its version.
extensions-version = Version { $version }
# $date: the day it was last updated.
extensions-updated = Updated { $date }
# $author: who made it.
extensions-author = By { $author }
extensions-homepage = Homepage
extensions-options = Options
extensions-remove = Remove

## What's wrong with an extension, or worth knowing, on its card.

extensions-notice-blocked = Blocked by Mozilla: it's known to harm your security or the browser's stability.
extensions-notice-unverified-off = Turned off: it couldn't be verified as safe to use.
extensions-notice-unverified = It couldn't be verified as safe to use. Go on with care.
extensions-notice-incompatible = It doesn't work with this version of the browser.
extensions-notice-softblocked = Mozilla advises against it: it's known to cause security or stability problems.
extensions-notice-temporary = Installed for now: it's gone once the browser closes.

## The keyboard shortcuts, on the extensions page: each extension's
## commands, each with its keys (as "Ctrl+Shift+U": those stay as they
## are).

extensions-shortcuts-lead = Keys that run an extension's commands, wherever you are in the browser. Click one to change it: Ctrl or Alt (and Shift, if you like) with a key; Backspace for none.
extensions-shortcuts-none = None of your extensions has keyboard shortcuts.
# $query: what's typed in the search.
extensions-shortcuts-none-match = No shortcut matches “{ $query }”.
# What the commands every extension with a button (or a sidebar) has do,
# where the extension doesn't say.
extensions-command-button = Open it (its button)
extensions-command-page-action = Open it (its address bar button)
extensions-command-sidebar = Open its sidebar
extensions-shortcut-taken = Another extension has the same keys: only one of them gets it.
# In place of the keys, for a command without any.
extensions-shortcut-not-set = Not set
# The keys' button, as a screen reader says it: $command, what the command
# does; $keys, its keys.
extensions-shortcut-change = { $command }: { $keys }. Change it
extensions-shortcut-change-none = { $command }: no shortcut. Change it
# In place of the keys while they're pressed.
extensions-shortcut-press = Press keys…
extensions-shortcut-reset = Reset
# Its tooltip.
extensions-shortcut-reset-tip = Back to the extension’s own
# Why the keys pressed can't be the command's.
extensions-shortcut-not-running = It isn't running.
extensions-shortcut-no-command = It has no such command.
extensions-shortcut-modifier = Hold Ctrl or Alt with it.
extensions-shortcut-combination = Ctrl or Alt, with Shift if you like, and one key.
extensions-shortcut-invalid = That key can't be used.
extensions-shortcut-browser = The browser uses that one.
# $name: the extension that has those keys.
extensions-shortcut-other = { $name } uses that one.

## The extensions button beside the address bar: its list (every
## extension running, and the extensions page last), and the buttons of
## those pinned. $name: what an extension's button is called.

extensions-menu-none = No extensions
extensions-menu-manage = Manage extensions
# A pinned button's tooltip: $badge, what its badge says.
extensions-button-badge = { $name } ({ $badge })
# A pinned button's tooltip, in a tab it isn't allowed in: $kind, which
# kind of tab that is.
extensions-button-kept-out =
    { $kind ->
        [tor] { $name }: not allowed in Tor tabs
        [private] { $name }: not allowed in private tabs
       *[sandbox] { $name }: not allowed in sandbox tabs
    }
# Where an extension isn't allowed, in the list (in its own message
# there: "Not in private tabs").
extensions-kind-private = private tabs
extensions-kind-tor = Tor tabs
extensions-kind-sandbox = sandbox tabs

## An extension's menu (a right-click on its button), and where it may run
## asked as it's added (beside Firefox's own question).

extensions-menu-pin-toolbar = Pin to toolbar
extensions-menu-pin-address = Pin inside address bar
extensions-allow-private = Allow in private tabs
extensions-allow-tor = Allow in Tor tabs
extensions-allow-sandbox = Allow in sandbox tabs
extensions-menu-manage-one = Manage extension
extensions-menu-remove = Remove extension

## Removing one (asked first), and installing one from a file.

# $name: the extension's name.
extensions-remove-title = Remove { $name }?
extensions-remove-text = It's taken off this browser, with what it keeps.
extensions-remove-cancel = Cancel
# The title of the window to choose the files in.
extensions-install-title = Install an extension from a file
# The kind of file it shows.
extensions-install-filter = Extensions
