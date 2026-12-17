---
description: Where Mosaic Browser keeps your data on this computer - the profile folder, what each file in it is, what's kept outside it, and backing up, moving or deleting it.
---

# Your data on this computer

Everything Mosaic Browser keeps is on your computer, in your Windows account. There's no account to sign in to, and nothing is synced anywhere unless you turn on [sync](/passwords/sync) for the vault, which goes through a folder you choose.

## Where it is

Each [profile](/tabs/profiles) has a folder of its own. Mosaic Browser is built on Firefox, and keeps its profiles where Firefox keeps profiles:

| | Folder |
|---|---|
| **Your data** | `%APPDATA%\Mozilla\Firefox\Profiles\` |
| **The cache** (copies of pages' files, safe to delete) | `%LOCALAPPDATA%\Mozilla\Firefox\Profiles\` |

In each is a folder for each profile, named with eight random letters and digits and a name, like `ab12cd34.default-release`.

::: tip Finding your profile's folder
Type `about:profiles` in the address bar. It lists every profile with its **Root Directory** (your data) and **Local Directory** (the cache), each with a button that opens the folder. The one marked as in use is the profile you're in.

Or paste `%APPDATA%\Mozilla\Firefox\Profiles` into File Explorer's address bar.
:::

### If Firefox is installed too

Firefox's own profiles are in the same folder, and both browsers list their profiles in the same file (`profiles.ini`, one folder up). They don't share a profile: each install has its own, and Mosaic Browser's first one is named **Mosaic Browser** in that list, so it's never taken for Firefox's.

Uninstalling either one leaves the other's profiles alone.

## What's in a profile

### Mosaic Browser's own files

| File or folder | What it keeps |
|---|---|
| `mosaic.json` | Your settings, and the browser's state: the new tab page's shortcuts and saved splits, saved sessions, the order of the toolbar's buttons, workspaces, which filter lists are on, lists you added, your own filters, sites whose shields are down, the sites each saved sandbox is for, changed keyboard shortcuts. Written soon after each change. |
| `mosaic-backup.json` | `mosaic.json` as it was before its last write |
| `passwords.vault` | Your saved passwords, addresses and cards, encrypted. See [How the vault is protected](/passwords/how-its-protected). |
| `sign-in-sites.json` | Short fingerprints of the sites you have sign-ins for, under a key Windows seals for your account. No site's name is readable in it, and nothing of a password. See [What's kept outside the vault](/passwords/how-its-protected#what-s-kept-outside-the-vault). |
| `mosaic-notes.json` | The sidebar's notes |
| `shields\` | The filter lists as they last came, and the ad-blocking engine built from them |
| `safe-browsing\` | The community lists of phishing and malware sites, as they last came |
| `sidebar-panels\` | Your [custom panels](/tabs/custom-panels): their code, and the pages made from it |
| `backgrounds\` | The new tab page's background pictures |
| `torrents\` | Each torrent's state, while it's downloading, paused or seeding |
| `tor\` | Tor's own data |
| `updates\` | A downloaded update, until it's installed |
| `mosaic-sandboxes.json` | What's still to be cleaned up after sandboxes. There only while there's something to clean up. |

### Firefox's files

Mosaic Browser uses Firefox's own storage for what Firefox already keeps well:

| What | Kept in |
|---|---|
| **History and bookmarks** | Firefox's Places database (`places.sqlite`) |
| **Cookies** | `cookies.sqlite` |
| **What each site keeps** (its storage) | The `storage\` folder |
| **What you've allowed each site** | Firefox's permission manager (`permissions.sqlite`) |
| **Each site's zoom** | Firefox's content preferences |
| **Your windows and tabs**, to come back next time; tab groups and splits with them | Firefox's session restore (`sessionstore.jsonlz4` and the `sessionstore-backups\` folder) |
| **The download list** | With history, in Places |
| **Saved sandboxes' names and colours** | `containers.json` |
| **Extensions** and what they keep | The `extensions\` folder, and each extension's own storage |
| **Settings Firefox has too** (the theme, startup, secure DNS, the downloads folder, spell check, the display language) | `prefs.js` |
| **Spell-check dictionaries you added** | With extensions |

### What isn't in the files

- **Saved passwords are never in Firefox's own password files** (`logins.json`, `logins.db`), nor addresses and cards in `autofill-profiles.json`. They're only in the vault.
- **What you type into pages' forms** isn't remembered at all.
- **Nothing of sandboxes, private tabs and Tor tabs** once they've closed, except a [saved sandbox](/privacy/sandboxes#saved-sandboxes)'s own cookies and data.

## What's kept outside the profile

| What | Where |
|---|---|
| **Your downloaded files** | Where you saved them: your Downloads folder, unless you chose another |
| **The list of your profiles, their names and pictures** | Beside the profiles, in Firefox's `Profile Groups` folder |
| **The vault's Windows Hello key** | In Windows itself, in your computer's security chip (TPM) where there is one. Not in any file of the browser's. |
| **The key that seals `sign-in-sites.json`** | Sealed by Windows for your account |
| **The vault's sync files**, if [sync](/passwords/sync) is on | In the folder you chose for it: one encrypted file for each computer, ending in `.mosaic-sync` |
| **The program** | `C:\Program Files\Mosaic Browser`, unless you chose another folder. Nothing of yours is kept there. |
| **Windows' record of the install** | Its entry in Installed apps, its shortcuts, and its registration as a browser that can be your default |

Mosaic Browser keeps downloads out of Windows' recent files and Jump Lists.

## Backing up

### Just your passwords

On the Passwords page, **Back up** saves an encrypted copy of the vault, and **Export to a CSV file** a readable one, for another browser or password manager. See [Backups](/passwords/managing#backups) and [Exporting](/passwords/managing#exporting).

### Just your bookmarks

The command palette > **Export bookmarks to a file…** See [Bookmarks](/browsing/bookmarks#exporting-and-importing).

### Everything

1. **Close Mosaic Browser**, every window of every profile.
2. Copy your profile's folder from `%APPDATA%\Mozilla\Firefox\Profiles\` somewhere safe.

The cache (under `%LOCALAPPDATA%`) needn't be copied.

::: warning What a copy can't carry
- **Windows Hello unlocking.** Its key stays in the computer it was made on. On another computer, or after reinstalling Windows, unlock with your primary password or recovery key, then set Windows Hello up again.
- **`sign-in-sites.json`.** It's sealed for your Windows account on this computer. Elsewhere it can't be read, and is simply made again.

Your primary password (or recovery key) opens the vault anywhere. **Without one of them, a copied vault can't be opened by anyone**, you included.
:::

## Moving to another computer

The surest way is piece by piece:

| | How |
|---|---|
| **Passwords, addresses, cards** | **Back up** the vault on the old computer; **Restore a backup** on the new one, with the primary password it was backed up with. See [Backups](/passwords/managing#backups). Or, to keep both computers the same from then on, [sync](/passwords/sync). |
| **Bookmarks** | Export to a file; import it on the new computer |
| **Custom panels** | **Export…** each one; **Import…** on the new computer |
| **Your own filters** | Copy them out of Settings > Ad blocking > Custom > Your filters |
| **Settings** | Set them again |

## Deleting your data

| To delete | Do this |
|---|---|
| **History, downloads, cookies, the cache** | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Delete</kbd>. See [Clearing browsing data](/browsing/history#clearing-browsing-data). |
| **One site's cookies and data** | Its site menu > **Clear cookies and data for example.com…** |
| **Saved passwords, addresses and cards** | The Passwords page. See [Clearing it all](/passwords/managing#clearing-it-all). |
| **One profile** | The profile button > **Edit profile** > delete it. See [Profiles](/tabs/profiles). |
| **Everything, with the browser** | Uninstall with **Also delete my data** turned on. See [Uninstalling](/guide/uninstalling). |
| **Everything, by hand** | With the browser closed, delete your profiles' folders from both `Profiles` folders above |

::: danger Deleting a profile's folder can't be undone
It doesn't go through the browser, and nothing asks twice. Make sure it's Mosaic Browser's profile, not Firefox's, if you have both: `about:profiles` says which is which.
:::

## Who else can read it

Your profile is in your Windows account's own folder. Other accounts on the computer can't read it, unless they're administrators.

**A program running as you can read your profile's files**, as it can any of your files. That's why the vault is encrypted with your primary password, which is nowhere on disk. Everything else in the profile (history, cookies, bookmarks) is as readable to such a program as it is in any browser.

For more on what's protected from what, see [How the vault is protected](/passwords/how-its-protected).
