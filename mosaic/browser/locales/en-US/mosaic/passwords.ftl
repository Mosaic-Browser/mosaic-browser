# Passwords, addresses and cards, two-factor codes, the vault
# (ui/pages/passwords.*; window/passwords.mjs; modules/Passwords.sys.mjs,
# Vault.sys.mjs and the like).

## Said in several places: buttons, and the fields of a sign-in and of the
## questions asked about the vault.

passwords-cancel = Cancel
passwords-save = Save
passwords-delete = Delete
passwords-remove = Remove
passwords-add = Add
passwords-copy = Copy
passwords-done = Done
passwords-change = Change
passwords-unlock = Unlock
passwords-not-now = Not now
passwords-username = Username
passwords-password = Password
passwords-primary-password = Primary password
# A new password's second field: the same typed again.
passwords-again = Again
# In place of a sign-in's username, where it has none.
passwords-no-username = (no username)
# In place of a site's name, where there's none to say.
passwords-this-site = this site
passwords-type-primary = Type your primary password.
passwords-wrong-primary = That isn't the primary password.
passwords-gone-for-good = It can't be brought back.

## The Passwords page (ui/pages/passwords.*): its sections down the side,
## each one's heading, and the search and the button over them.

# The tab's title, and the page's name over its sections.
passwords-page-title = Passwords
passwords-nav =
    .aria-label = Passwords
passwords-list-title = Your passwords
# $count: how many sign-ins are kept.
passwords-list-title-count = Your passwords ({ $count })
passwords-addresses-title = Addresses
# $count: how many addresses are kept.
passwords-addresses-title-count = Addresses ({ $count })
passwords-cards-title = Payment methods
# $count: how many cards are kept.
passwords-cards-title-count = Payment methods ({ $count })
passwords-checkup-title = Checkup
passwords-settings-title = Settings
passwords-lock-now = Lock now
passwords-search-list = Search your passwords
passwords-search-addresses = Search your addresses
passwords-search-cards = Search your payment methods
passwords-add-login = Add password
passwords-add-address = Add address
passwords-add-card = Add card
# $problems: what was found wrong (passwords-guard-...), one after
# another.
passwords-broken = Saving and filling are switched off: Firefox's own storage was found where the vault should be ({ $problems }). Nothing is saved or filled until { -brand-name } is updated or reinstalled.
# $count: how many passwords saved in Firefox are still in its own storage.
passwords-not-moved =
    { $count ->
        [one] One password saved in Firefox couldn’t be moved into the vault. It’s tried again each time you unlock the vault.
       *[other] { $count } passwords saved in Firefox couldn’t be moved into the vault. They’re tried again each time you unlock the vault.
    }
# Under the Passwords page’s title while the vault’s file can’t be written (a
# full disk, a file another program holds): what’s changed since is only in
# memory.
passwords-not-written = The vault’s file couldn’t be written, so your latest changes aren’t saved yet. { -brand-name } keeps trying. If this stays, check that the disk isn’t full and that no other program is holding the file.

## The Passwords page locked, with no vault yet, or with one it can't read.

passwords-locked-title = Your passwords are locked
passwords-locked-about = They're encrypted with your primary password. Unlock them to see and change them; they lock again by themselves.
passwords-use-recovery = Use your recovery key
passwords-welcome-title = No saved passwords yet
passwords-welcome-about = Passwords you save are kept here, encrypted with a primary password only you know: sites, usernames and passwords alike, unreadable without it. They're filled in for you when you sign in.
passwords-welcome-create = Create a primary password
passwords-unreadable-title = Your passwords can't be read
# passwords.vault: the file's name, as it is.
passwords-unreadable-about = The file they're kept in (passwords.vault, in your profile) isn't one this browser can read. It's left as it is.

## The Passwords page: what was just done, under the search for a few
## seconds. $site: a site's name (its host).

passwords-copied-password = Password copied. It comes off the clipboard in a minute, and stays out of Windows' clipboard history.
passwords-copied-code = Two-factor code copied. It comes off the clipboard in a minute.
passwords-copied-username = Username copied.
passwords-copied-recovery = Recovery key copied. It comes off the clipboard in a minute.
passwords-deleted-login = Deleted your password for { $site }.
passwords-saved-login = Saved your password for { $site }.
passwords-added-login = Password saved.
passwords-code-kept = Two-factor code kept for { $site }.
passwords-card-deleted = Card deleted.
passwords-address-deleted = Address deleted.
passwords-card-saved = Card saved.
passwords-address-saved = Address saved.

## The Passwords page's list of sign-ins, a row each, and one opened.

# $query: what's typed in the search.
passwords-list-none-match = No saved passwords match “{ $query }”.
passwords-list-empty = No saved passwords yet. They're offered for saving as you sign in to sites; or add one, or import them (Settings).
# A row's flag, short: what's wrong with its password.
passwords-flag-weak-reused = Weak, reused
passwords-flag-weak = Weak
passwords-flag-reused = Reused
# What's wrong with a password, said long (the row opened, and the
# checkup). $count: how many other sign-ins have the same password.
passwords-weak-reused =
    { $count ->
        [one] Weak, and used for { $count } other sign-in too.
       *[other] Weak, and used for { $count } other sign-ins too.
    }
passwords-weak = Weak: short, or only one or two kinds of character. Easy to guess.
passwords-reused =
    { $count ->
        [one] Used for { $count } other sign-in too: one site's leak opens the others.
       *[other] Used for { $count } other sign-ins too: one site's leak opens the others.
    }
passwords-copy-code = Copy two-factor code
passwords-copy-username = Copy username
passwords-copy-password = Copy password
passwords-show-password = Show password
passwords-hide-password = Hide password
passwords-generate = Make up a strong password
# A tooltip on the site's address. $origin: its address.
passwords-login-open = Open { $origin }
# When it was saved, last used and its password last changed. $date: the
# date (Nov 4, 2026, as the interface's language writes dates).
passwords-login-saved = Saved { $date }
passwords-login-saved-never = Saved never
passwords-login-used = Last used { $date }
passwords-login-used-never = Last used never
passwords-login-changed = Password changed { $date }
passwords-login-changed-never = Password changed never
passwords-change-on-site = Change it on the site
passwords-add-login-title = Add a password
passwords-site = Site

## A sign-in's two-factor code, on the Passwords page: now, with how long
## it's good for; or added from the setup key its site gave.

passwords-code = Two-factor code
passwords-code-none = None kept for this sign-in
passwords-code-add = Add two-factor code
passwords-code-setup-placeholder = Setup key, or otpauth:// link
passwords-code-setup-label = The setup key the site gave, or its otpauth:// link
passwords-code-about = When you turn on two-factor sign-in at the site, choose to enter the key instead of scanning the QR code.
# How long the code shown is good for, beside it: short. $seconds: the
# seconds left.
passwords-code-left = { $seconds }s

## Addresses and payment cards, on the Passwords page.

passwords-address-name = Name
passwords-address-organization = Organization
passwords-address-street = Street address
passwords-address-city = City
passwords-address-region = State or region
passwords-address-postal = Postal code
passwords-address-country = Country
# A hint in the country field: GB is the United Kingdom's two letters.
passwords-address-country-placeholder = Its name, or two letters (GB)
passwords-address-tel = Phone
passwords-address-email = Email
# An address's name in the list, where it has nothing else to go by.
passwords-address-untitled = Address
passwords-card-name = Name on card
passwords-card-number = Card number
passwords-card-month = Expiry month
passwords-card-year = Expiry year
# Hints in the expiry fields: the month in two digits, the year in four.
passwords-card-month-placeholder = MM
passwords-card-year-placeholder = YYYY
# A card's name in the list. $network: its kind (Visa, Mastercard...);
# $last4: the last four digits of its number.
passwords-card-title = { $network } ending in { $last4 }
passwords-card-title-plain = Card ending in { $last4 }
# $date: the month and year it expires (07/31).
passwords-card-expires = expires { $date }
# In the number field of a card kept, its number left as it is unless a
# new one's typed. $last4: its last four digits.
passwords-card-number-kept = •••• { $last4 } (as it is)
passwords-card-show-number = Show the number
# $query: what's typed in the search.
passwords-records-none-match = None match “{ $query }”.
passwords-cards-empty = No payment methods saved yet. They’re offered for saving as you pay on sites; or add one. Their numbers are kept encrypted, and filling one asks for your primary password.
passwords-addresses-empty = No addresses saved yet. They’re offered for saving as you fill them in on sites; or add one.
passwords-add-card-title = Add a card
passwords-add-address-title = Add an address

## The Passwords page's checkup of weak and reused passwords.

passwords-checkup-lead = Worked out here, on this computer: nothing is sent anywhere.
passwords-checkup-weak-title = Weak passwords
passwords-checkup-weak-about = Short ones, or of only one or two kinds of character, are easy to guess. Change them on their sites to strong ones (the password field offers one).
passwords-checkup-weak-none = None of your passwords is weak.
passwords-checkup-reused-title = Reused passwords
passwords-checkup-reused-about = A password used for several sign-ins: if one site leaks it, the others are open too. Give each its own.
passwords-checkup-reused-none = Each of your passwords is used once.
passwords-checkup-change = Change on the site
passwords-checkup-edit = Edit

## The Passwords page's settings: saving and filling.

passwords-settings-saving = Saving and filling
passwords-settings-offer-save = Offer to save passwords
passwords-settings-offer-save-about = When you sign in to a site, ask whether to keep what you typed.
passwords-settings-fill = Fill in sign-ins on their own
passwords-settings-fill-about = As a page loads, or as soon as you unlock. Off: clicking a sign-in field lists the site's, and the one you pick is filled.
passwords-settings-fill-addresses = Fill in addresses
passwords-settings-fill-addresses-about = Offered as you click an address field.
passwords-settings-save-addresses = Offer to save addresses
passwords-settings-save-addresses-about = When you fill in an address on a site, ask whether to keep it.
passwords-settings-cards = Fill in and save payment methods
passwords-settings-cards-about = Filling a card asks for your primary password (or Windows Hello) first.
passwords-settings-never = Never offered for
passwords-settings-never-about = Sites you said not to save passwords for.
passwords-settings-offer-again = Offer again

## The Passwords page's settings: security (locking, Windows Hello, the
## recovery key, the primary password).

passwords-settings-security = Security
passwords-settings-locked-about = Unlock them to change how they're kept.
passwords-settings-always-ask = Always ask for your primary password
passwords-settings-always-ask-about = For every use: filling, saving, showing. What's needed is decrypted for that alone and locked away again at once; this page keeps them unlocked only while it's in front.
# Followed by a choice of how long (passwords-lock-...).
passwords-settings-idle-lock = Lock when the computer's idle for
passwords-settings-idle-lock-about = Nothing typed or clicked anywhere on it. They also lock as Windows locks or sleeps, and as the browser closes.
passwords-settings-browser-lock = Lock when you haven't used the browser for
passwords-settings-browser-lock-about = Nothing typed, clicked or scrolled in it, even while you're using other apps.
# How long, in a list to choose from. $count: how many.
passwords-lock-minutes =
    { $count ->
        [one] { $count } minute
       *[other] { $count } minutes
    }
passwords-lock-hours =
    { $count ->
        [one] { $count } hour
       *[other] { $count } hours
    }
passwords-lock-never = Never
passwords-settings-hello = Unlock with Windows Hello
passwords-hello-on-text = Your primary password first, to be sure it’s you: Windows Hello will open your saved passwords from now on.
passwords-settings-hello-missing = Windows Hello isn't set up on this computer: set up a PIN (or a face or fingerprint) in Windows' Settings, Accounts, Sign-in options.
passwords-settings-hello-rotated = It was switched off when your primary password or recovery key changed, so an old copy of your passwords’ file can’t be opened with it. Switch it on again to use it.
passwords-settings-hello-about = Your face, fingerprint or PIN, as Windows asks for them, in place of your primary password. Its key stays in your computer's security chip, and works only once Windows has checked it's you.
# A recovery key just made, shown this once.
passwords-recovery-shown = Your recovery key
passwords-recovery-shown-about = Write it down, or keep it somewhere safe away from this computer. It's shown only now: it unlocks your passwords if you forget your primary password.
passwords-recovery = Recovery key
passwords-recovery-make = Make one
passwords-recovery-make-new = Make a new one
passwords-recovery-dropped = Your primary password changed, so the recovery key you had no longer works. Make a new one.
passwords-recovery-has = You have one: it unlocks your passwords if you forget your primary password. Making a new one, or removing it, asks for your primary password and seals your passwords under a new key, so the old one stops working everywhere.
passwords-recovery-none = Without one, forgetting your primary password means losing your passwords.
passwords-settings-primary-about = What your passwords are encrypted with. Changing it seals them under a new key: the old password no longer opens them, only an old copy of their file, as it was then.

## The Passwords page's settings: sync with the user's other computers,
## through a folder they choose (modules/Sync.sys.mjs), and our questions
## about it (window/passwords.mjs). "Sync code": 32 letters and digits made
## on the first computer and typed once on each other one.

passwords-sync = Sync
passwords-sync-off-label = Sync with your other computers
passwords-sync-off-about = Keeps your passwords, two-factor codes, addresses and cards the same on each computer, through a folder you choose (one your cloud drive keeps on both, say). They're encrypted in it. There's no account, and nothing goes through us.
passwords-sync-choose-folder = Choose a folder
passwords-sync-on-label = Syncing
# $time: a time of day ("14:05"). $count: how many other computers.
passwords-sync-last =
    { $count ->
        [0] Last synced at { $time }. No other computer has joined yet.
        [one] Last synced at { $time }, with { $count } other computer.
       *[other] Last synced at { $time }, with { $count } other computers.
    }
passwords-sync-not-yet = Not synced yet.
passwords-sync-now = Sync now
passwords-sync-done = Synced.
passwords-sync-code = Sync code
passwords-sync-code-about = To add another computer, choose the same folder there and type this code.
passwords-sync-show-code = Show the code
# The sync code, just made or asked for, shown till Done is pressed.
passwords-sync-code-shown = Your sync code
passwords-sync-code-shown-about = Type it on your other computer, once: on its Passwords page, under Sync, choose the same folder. Anyone who has this code and the folder can read your passwords, so keep it as safe as your recovery key.
passwords-sync-code-copied = Sync code copied. It comes off the clipboard in a minute.
passwords-sync-stop-label = Stop syncing on this computer
passwords-sync-stop-about = Your passwords stay here, and your other computers keep theirs.
passwords-sync-stop = Stop syncing
passwords-sync-stopped = Sync is off on this computer.
passwords-sync-picker = The folder to sync through
passwords-sync-share = That folder is on another computer. Give it a drive letter in Windows first, then choose it by that letter.
# $folder: the folder's path.
passwords-sync-start-title = Sync through this folder?
passwords-sync-start-text = Your passwords, two-factor codes, addresses and cards go into { $folder }, encrypted. Your primary password, to go on.
passwords-sync-start = Start syncing
passwords-sync-join-title = Join the computers syncing here?
passwords-sync-join-text = Another computer already syncs through this folder. Type its sync code, as its Passwords page shows it under Sync, and your primary password here.
passwords-sync-join = Join
passwords-sync-type-code = Type the sync code.
passwords-sync-joined = This computer syncs with the others now.
passwords-sync-code-title = Show the sync code?
passwords-sync-code-text = Anyone who has it and the folder can read your passwords. Your primary password, to go on.
passwords-sync-stop-title = Stop syncing on this computer?
passwords-sync-stop-text = Your passwords stay here. Your other computers keep theirs, and go on syncing with each other. This computer's file is taken out of the folder.
passwords-sync-problem-folder = The sync folder can't be reached.
passwords-sync-problem-file = A file in the sync folder couldn't be read. It's read again once it changes.
passwords-sync-problem-code = A file in the sync folder was made with another sync code, so it isn't read.
passwords-sync-problem-newer = Another computer has a newer { -brand-name }. Update this one to sync with it.
passwords-sync-problem-write = This computer's file couldn't be written to the sync folder.
passwords-sync-in-use = Other computers already sync through that folder.
passwords-sync-not-code = That's not a sync code: it has 32 letters and digits.
passwords-sync-wrong-code = That's not this folder's sync code.
passwords-sync-off = Sync is off.

## The Passwords page's settings: backups, importing, exporting, clearing.

passwords-settings-files = Backups and importing
passwords-back-up = Back up
passwords-back-up-about = Your passwords, encrypted as they are here, to a file: it opens with your primary password.
passwords-restore-backup = Restore a backup
passwords-restore-about = Passwords from a backup made here (asks for its primary password).
passwords-restore = Restore
passwords-import-browser = Import from another browser
passwords-import-browser-about = Chrome, Edge, Brave, Opera, Vivaldi... on this computer: its passwords, and its bookmarks and history if you like.
passwords-import = Import
passwords-import-csv = Import from a CSV file
passwords-import-csv-about = Passwords exported from Chrome, Edge, Firefox or another password manager. Delete the file once they're in: it isn't encrypted.
passwords-export-csv = Export to a CSV file
passwords-export-csv-about = For another browser or password manager. It isn't encrypted, so it asks for your primary password every time.
passwords-export = Export
passwords-settings-clearing = Clearing
passwords-clear-data = Clear passwords data
passwords-clear-data-about = Every saved password, address and card, your primary password, recovery key and Windows Hello unlock, and the sites never to save for: deleted from this computer, for good. It asks for your primary password.
passwords-clear = Clear

## Our questions about a sign-in typed into a site (window/passwords.mjs):
## kept? updated? $site: the site's name (its host).

passwords-save-title = Save your password for { $site }?
passwords-save-text = It's kept in your passwords, encrypted, and filled in for you next time.
passwords-save-never = Never for this site
passwords-update-title = Update your password for { $site }?
# $username: the account's username.
passwords-update-text-for = The one kept for { $username } becomes the one you just used.
passwords-update-text = The one kept becomes the one you just used.
passwords-update = Update
passwords-which-title = Update a password for { $site }?
passwords-which-text = Which account is it for?

## Our questions about an address or card typed into a site, and a card's
## number filled or shown. $last4: the last four digits of its number.

passwords-keep-card-title = Save this card?
passwords-keep-card-update-title = Update this card?
passwords-keep-address-title = Save this address?
passwords-keep-address-update-title = Update this address?
passwords-keep-never-cards = Never save cards
passwords-keep-never-addresses = Never save addresses
passwords-keep-card-ending = The card ending in { $last4 }
passwords-keep-card-note = It's kept encrypted in your vault, and filling it asks for your primary password.
passwords-use-card-show-title = Show your card ending in { $last4 }?
passwords-use-card-fill-title = Fill your card ending in { $last4 }?
passwords-use-card-fill-site-title = Fill your card ending in { $last4 } on { $site }?
passwords-use-card-text = Your primary password, to be sure it's you. It's not asked again for a few minutes.
passwords-show = Show
passwords-fill = Fill
passwords-use-hello = Use Windows Hello
# Shown by Windows in its own question, as it asks for a face, a finger or
# the PIN.
passwords-hello-card-reason = { -brand-name } wants to use your saved card.
passwords-hello-unlock-reason = Unlock your saved passwords in { -brand-name }
passwords-hello-set-up-reason = Let Windows Hello unlock your saved passwords in { -brand-name }

## Our questions about the vault: made, unlocked, its primary password
## changed, unlocked by the recovery key. $site: the site's name (its host)
## asking; $why: what it's for, as another part of the browser says it
## ("to keep the passwords and cards you're importing encrypted").

passwords-try-again = That didn't work: try again.
passwords-create-title = Create a primary password
passwords-create-text = It locks your saved passwords: nobody can read them without it, not even on this computer. Pick a strong one you'll remember (a few uncommon words together work well): without it, or a recovery key (Passwords, Settings), they can't be had back.
passwords-create-text-site = It locks your saved passwords, to keep your sign-in for { $site }: nobody can read them without it, not even on this computer. Pick a strong one you'll remember (a few uncommon words together work well): without it, or a recovery key (Passwords, Settings), they can't be had back.
passwords-create-text-why = It locks your saved passwords, { $why }: nobody can read them without it, not even on this computer. Pick a strong one you'll remember (a few uncommon words together work well): without it, or a recovery key (Passwords, Settings), they can't be had back.
passwords-create = Create
passwords-unlock-title = Unlock your passwords
passwords-unlock-title-site = Unlock your passwords for { $site }
passwords-unlock-text = Your primary password, to fill in and keep sign-ins.
passwords-unlock-text-fill = Your primary password, to fill in { $site }.
passwords-unlock-text-save = Your primary password, to keep a sign-in for { $site }.
passwords-unlock-text-why = Your primary password, { $why }.
# Set to lock again as soon as it's been used. $text: what it's unlocked
# for (passwords-unlock-text-...).
passwords-unlock-text-again = { $text } They're locked again right after.
passwords-strengthen-title = Make your primary password stronger?
passwords-strengthen-text = The one you have is easy to guess: someone with a copy of your passwords' file could find it. Your passwords are sealed again under a new key; a recovery key you have stops working, so make a new one after.
passwords-new-primary = New primary password
passwords-later = Later
passwords-recovery-unlock-title = Unlock with your recovery key
passwords-recovery-unlock-text = The key you were shown when you made it: 32 letters and digits, in groups of four.
passwords-type-recovery = Type your recovery key.
passwords-reset-title = Set a new primary password?
passwords-reset-text = If you've forgotten yours, pick a new, strong one. Your passwords are sealed again under a new key; your recovery key goes on working.
passwords-reset-set = Set it
passwords-change-title = Change your primary password
passwords-change-text = Your passwords are sealed again under a new key: the old password no longer opens them, only an old copy of their file, as it was then. A recovery key you have stops working: make a new one after. The new password must be strong: a few uncommon words together work well.
passwords-current-primary = Current primary password
passwords-type-current = Type your current primary password.
passwords-changed = Your primary password is changed.
passwords-changed-recovery-dropped = Your primary password is changed. Your recovery key no longer works: make a new one.
# What's wrong with a new primary password. $said: what's wrong with it,
# and what would help (passwords-strength-said).
passwords-new-weak = Not strong enough. { $said }
passwords-new-mismatch = The two don't match.

## How strong a new primary password is (modules/Strength.sys.mjs).

# $count: the fewest characters it may have.
passwords-strength-short =
    { $count ->
        [one] It needs { $count } character or more.
       *[other] It needs { $count } characters or more.
    }
passwords-strength-guessable = It's too easy to guess.
passwords-strength-help = Use a few uncommon words together, or a longer mix of letters, digits and symbols.
# What's wrong with a new primary password (passwords-strength-warn-*) and
# what would help (passwords-strength-tip-*), from the strength estimate,
# in passwords-strength-said.
passwords-strength-warn-keyboard = Rows and patterns of keys on the keyboard are easy to guess.
passwords-strength-warn-repeat = Repeated characters, like “aaa” or “abcabc”, are easy to guess.
passwords-strength-warn-sequence = Sequences, like “abc” or “123”, are easy to guess.
passwords-strength-warn-dates = Dates and recent years are easy to guess.
passwords-strength-warn-common = It's a commonly used password, or close to one.
passwords-strength-warn-word = A single word or name is easy to guess.
passwords-strength-warn-personal = It has something in it that's easy to link to you or this browser.
passwords-strength-tip-l33t = Swapping letters for look-alikes (@ for a) doesn't help much.
passwords-strength-tip-reversed = Spelling a common word backwards doesn't help much.
passwords-strength-tip-capitals = Capitals help only somewhere unexpected, not just first or everywhere.
passwords-strength-tip-dates = Leave out dates and years, especially ones linked to you.
passwords-strength-tip-repeats = Leave out repeats and sequences, or add a few uncommon words.
passwords-strength-tip-keyboard = Leave out keyboard patterns, or add a few uncommon words.
# $why: what's wrong with it; $help: what would help.
passwords-strength-said = { $why } { $help }

## Our questions about deleting a sign-in, its two-factor code, an address
## or a card; and the menu under a page's code field.

passwords-remove-login-title = Delete your password for { $site }?
# $username: the account's username.
passwords-remove-login-text-for = The one for { $username }. It can't be brought back.
passwords-remove-code-title = Remove the two-factor code for { $site }?
passwords-remove-code-text = You'll need another way to get { $site }'s codes to sign in (another authenticator app, or the backup codes it gave you), or to turn two-factor sign-in off there first.
# The menu's heading, over the site's accounts with codes.
passwords-codes-fill = Fill in your two-factor code
# The menu under a page's sign-in field while the passwords are locked: its
# heading ($site: the page's site; or, without one, "this site"), seeing
# the site's sign-ins (which unlocks them in the menu), and the Passwords
# page; then the sign-ins, or, with none, that there are none.
passwords-field-for = Sign-ins for { $site }
passwords-field-for-page = Sign-ins for this site
passwords-field-show = Show sign-ins
passwords-field-manage = Manage passwords
passwords-field-none = No sign-ins kept for this site
# $last4: the last four digits of its number.
passwords-remove-card-title-ending = Delete your card ending in { $last4 }?
passwords-remove-card-title = Delete your card?
# $name: the name in the address.
passwords-remove-address-title-for = Delete the address for { $name }?
passwords-remove-address-title = Delete this address?

## Our questions about the recovery key, backups, importing, exporting and
## clearing; and what came of them. $file: a file's name.

passwords-recovery-new-title = Make a recovery key?
passwords-recovery-new-text = Anyone who has it can open your passwords, so keep it somewhere safe. Your primary password, to go on.
passwords-recovery-replace-title = Make a new recovery key?
passwords-recovery-replace-text = The one you have stops working, even on old copies of your passwords' file: your passwords are sealed again under a new key. Your primary password, to go on.
passwords-recovery-remove-title = Remove your recovery key?
passwords-recovery-remove-text = It stops working, even on old copies of your passwords' file: your passwords are sealed again under a new key. Without one, forgetting your primary password means losing your passwords. Your primary password, to go on.
# The file picker's title.
passwords-back-up-picker = Back up your passwords
# A backup's file name, as it's first offered. $date: today (2026-11-04).
# Keep .vault at its end.
passwords-backup-file-name = { -brand-name } passwords { $date }.vault
# In the file picker's list of kinds of file.
passwords-backup-filter = Passwords backups
passwords-backed-up = Backed up, encrypted, to { $file }. It opens with your primary password as it is now.
# $file: the file's name.
passwords-back-up-failed = Not backed up: { $file } couldn't be written there. Try another folder or drive.
# The file picker's title.
passwords-restore-picker = Restore passwords from a backup
passwords-restore-title = Open the backup
passwords-restore-text = The primary password { $file } was backed up with.
passwords-backup-primary = Its primary password
passwords-type-backup-primary = Type the backup's primary password.
# The file picker's title.
passwords-import-picker = Import passwords from a CSV file
# In the file picker's list of kinds of file.
passwords-csv-filter = CSV files
passwords-import-unreadable = That file couldn't be read as a list of passwords (a CSV file with url, username and password columns).
# The question's title, and the file picker's.
passwords-export-title = Export your passwords
passwords-export-text = To a CSV file, which isn't encrypted: anyone who opens it can read them. Your primary password, to go on.
# An export's file name, as it's first offered. $date: today (2026-11-04).
# Keep .csv at its end.
passwords-export-file-name = { -brand-name } passwords { $date }.csv
# $count: how many passwords were written to it.
passwords-exported =
    { $count ->
        [one] Exported { $count } password to { $file }. It isn't encrypted: delete it once you've used it.
       *[other] Exported { $count } passwords to { $file }. It isn't encrypted: delete it once you've used it.
    }
# $file: the file's name.
passwords-export-failed = Not exported: { $file } couldn't be written there. Try another folder or drive.
passwords-clear-title = Clear all your passwords data?
passwords-clear-text = Every saved password, address and card is deleted from this computer, with your primary password, recovery key and Windows Hello unlock, and the list of sites never to save for. It can't be undone; backups you've made aren't touched. Your primary password, and { passwords-clear-word } typed, to go on.
passwords-clear-text-unreadable = Every saved password, address and card is deleted from this computer, with your primary password, recovery key and Windows Hello unlock, and the list of sites never to save for. It can't be undone; backups you've made aren't touched. Type { passwords-clear-word } to go on.
# The word the user types to say they mean it (any case): one word, in
# capitals where the language has them.
passwords-clear-word = CLEAR
passwords-clear-type = Type { passwords-clear-word }
passwords-clear-type-wrong = Type { passwords-clear-word } to clear everything, or Cancel.
passwords-clear-everything = Clear everything
passwords-cleared = Your passwords data is cleared.

## What came of an import or a restore: what's in this list, said one after
## another as the language lists things. $count: how many.

# $list: the list (passwords-imported-added, -updated...).
passwords-imported = { $list }.
passwords-imported-added =
    { $count ->
        [one] { $count } password added
       *[other] { $count } passwords added
    }
passwords-imported-updated = { $count } updated
passwords-imported-same = { $count } already here
passwords-imported-errors =
    { $count ->
        [one] { $count } row couldn't be read
       *[other] { $count } rows couldn't be read
    }
passwords-imported-addresses =
    { $count ->
        [one] { $count } address added
       *[other] { $count } addresses added
    }
passwords-imported-cards =
    { $count ->
        [one] { $count } card added
       *[other] { $count } cards added
    }
passwords-imported-none = There were no passwords in it.

## Why a sign-in, address or card couldn't be kept or changed, shown where
## it was (modules/Passwords.sys.mjs, Autofill.sys.mjs).

passwords-not-a-site = That isn't a site's address.
passwords-needs-password = It needs a password.
passwords-already-kept = There's one for that site and username already.
passwords-gone = It's gone.
passwords-locked = Your passwords are locked.
passwords-address-empty = It's empty.
passwords-card-needs-number = It needs the card's number.
passwords-card-not-number = That isn't a card number.
passwords-record-not-kept = It couldn't be kept: something in it isn't right.

## Why a site's two-factor setup couldn't be kept (modules/Totp.sys.mjs).
## Keep otpauth://, TOTP and HOTP as they are.

passwords-setup-empty = Paste the setup key, or the otpauth:// link.
passwords-setup-too-long-text = That's too long to be a setup key.
passwords-setup-link-incomplete = That otpauth:// link isn't complete.
passwords-setup-hotp = That's a counter-based code (HOTP): only codes that change with time (TOTP) are kept here.
passwords-setup-not-totp = That isn't a two-factor (TOTP) link.
# $algorithm: the way its codes are made, as the site named it (SHA3).
passwords-setup-algorithm = Codes made with { $algorithm } aren't supported.
passwords-setup-digits = Codes of that many digits aren't supported.
passwords-setup-period = Codes that change that often aren't supported.
passwords-setup-not-key = That isn't a setup key: it's letters A to Z and digits 2 to 7.
passwords-setup-short = That setup key is too short: it's usually 16 or 32 characters.
passwords-setup-long = That setup key is too long.

## Why the vault couldn't be opened, or changed (modules/Vault.sys.mjs).
## $error: what went wrong, as Windows or the program says it (in English).

passwords-vault-unreadable = The passwords' vault isn't one this browser can read.
passwords-vault-exists = There's a vault already.
passwords-vault-none = There's no vault yet.
passwords-vault-locked = The vault is locked.
passwords-vault-not-unlocked = That didn't unlock it.
passwords-vault-no-recovery = There's no recovery key for this vault.
passwords-vault-kdf = The vault's key is made a way this browser doesn't allow.
passwords-vault-key-failed = The key couldn't be made: { $error }
passwords-vault-key-needs-primary = The primary password is needed to change the vault's key.
passwords-recovery-needs-primary = The primary password is needed to replace the recovery key.
passwords-wrong-recovery = That isn't the recovery key.
passwords-not-recovery = That isn't a recovery key.
passwords-backup-not = That isn't a passwords' backup.
passwords-backup-unreadable = That isn't a passwords' backup this browser can read.
passwords-backup-wrong-primary = That isn't the backup's primary password.
passwords-hello-not-set = Windows Hello isn't set to unlock this vault.
passwords-hello-missing = Windows Hello isn't set up on this computer: set up a PIN (or a face or fingerprint) in Windows' Settings, Accounts, Sign-in options, first.
passwords-hello-unavailable = Windows Hello couldn't be used just now.
passwords-hello-failed = Windows Hello couldn't be used: { $error }
passwords-hello-cancelled = Windows didn't confirm it's you.
passwords-hello-key-gone = Windows Hello's key for this vault is gone. Unlock with your primary password, and set Windows Hello up again.
passwords-hello-not-unlocked = Windows Hello didn't unlock it.

## What the check of the passwords' storage found wrong (Passwords.guard,
## Autofill.guard), in passwords-broken. Keep Firefox's file names as they
## are.

passwords-guard-storage = Firefox's password storage isn't the vault
passwords-guard-prompts = Firefox's password prompts aren't ours
passwords-guard-manager = Firefox's password manager isn't on the vault
# $file: the file's name (logins.json).
passwords-guard-file = Firefox's own { $file } is in the profile
passwords-guard-autofill = Firefox's autofill isn't on the vault
passwords-guard-autofill-storage = Firefox's autofill storage isn't the vault
passwords-guard-autofill-not-checked = Firefox's autofill storage couldn't be checked
passwords-guard-check-failed = the check itself couldn't be done
