---
description: The vault in Mosaic Browser - where your passwords, addresses and payment cards are kept, encrypted with a primary password, on this computer only.
---

# The vault

Mosaic Browser keeps your passwords, addresses and payment cards in a **vault** of its own: one encrypted file on this computer, opened only by a primary password that only you know.

::: tip Never leaves your computer
Your passwords, addresses and cards never leave your computer through the browser. There's no sync, no account and no cloud. They go out only when you fill one into a site, or when you export or back them up to a file yourself.
:::

## What's in it

| | What's kept |
|---|---|
| **Passwords** | Each sign-in's site, username and password, and its [two-factor key](/passwords/two-factor-codes) if you add one |
| **Addresses** | Name, organization, street address, city, state or region, postal code, country, phone and email |
| **Payment methods** | The name on the card, its number, and its expiry month and year |

Every bit of it is encrypted, sites and usernames too. Without the primary password, the file doesn't even say which records are sign-ins and which are cards: only how many records there are.

It isn't Firefox's password store. Firefox keeps addresses unencrypted, and card numbers under a key Windows holds without a password. Here both are in the vault with your passwords.

## Setting it up

The vault is made the first time it's needed: when you save a password, or from the Passwords page (**Create a primary password**).

### Your primary password

It locks your saved passwords: nobody can read them without it, not even on this computer.

**It must be strong.** A meter shows how strong as you type, and says what's wrong with a weak one ("Sequences, like abc or 123, are easy to guess"). It needs:

- 10 characters or more, and
- to be hard to guess: the top score of the strength estimate.

A few uncommon words together work well. A longer mix of letters, digits and symbols does too. Swapping letters for look-alikes (@ for a), or spelling a common word backwards, doesn't help much.

::: danger There's no way back without it
If you forget your primary password and have no [recovery key](/passwords/unlocking#a-recovery-key), your passwords can't be had back. No one can reset it for you: there's no account, and no copy anywhere else.

Make a recovery key, and keep it somewhere safe away from this computer.
:::

### What Firefox had saved

In a profile that had passwords, addresses or cards saved in Firefox's own storage, they're moved into the vault, and Firefox's files are deleted.

## Opening the Passwords page

- The profile menu > **Passwords and autofill**
- The command palette: **Passwords, addresses and payment methods**
- The menu button > Passwords

It has five parts: **Your passwords**, **Addresses**, **Payment methods**, **Checkup** and **Settings**. See [The Passwords page](/passwords/managing).

## Day to day

| | In short | More |
|---|---|---|
| **Unlocking** | Your primary password, Windows Hello, or a recovery key. It locks itself when you step away. | [Unlocking and locking](/passwords/unlocking) |
| **Filling in** | Click a sign-in field and pick the sign-in. Nothing is filled in on its own. | [Filling in and saving](/passwords/filling) |
| **Saving** | The browser asks whether to save new and changed passwords, addresses and cards. | [Filling in and saving](/passwords/filling#saving) |
| **Two-factor codes** | The vault makes a site's six-digit codes, as an authenticator app does. | [Two-factor codes](/passwords/two-factor-codes) |
| **Managing** | See, copy, change, generate, add and delete; check for weak and reused passwords. | [The Passwords page](/passwords/managing) |
| **Backups, import, export** | Encrypted backups; CSV in and out. | [The Passwords page](/passwords/managing#backups) |

## Importing your passwords

- **From another browser on this computer** (Chrome, Edge, Brave, Opera, Vivaldi and others): the welcome tour's import step, or **Import from another browser** on the Passwords page.
- **From a CSV file** exported by Chrome, Edge, Firefox or another password manager: Passwords > Settings > **Import from a CSV file**.

See [Importing](/passwords/managing#importing).

## In private and Tor tabs

Nothing is filled in or offered for saving in [private](/privacy/private-tabs) or [Tor](/privacy/tor) tabs: no sign-in, address, card or two-factor code. Their sign-in fields don't ask to unlock the vault.

A plain [sandbox](/privacy/sandboxes) fills in, and saves, as any tab does.

## Each profile has its own

Every [profile](/tabs/profiles) has a vault of its own, with its own primary password.

## Where it's kept

The vault is the file `passwords.vault` in your profile's folder. See [Your data on this computer](/reference/your-data), and [How it's protected](/passwords/how-its-protected) for how it's encrypted.

::: warning Coming from 0.7.11 or earlier
The vault was made anew in 0.7.12, and a vault from before can't be opened by later versions. Before updating from 0.7.11 or earlier, export your passwords to a CSV file; after updating, set a new primary password and import that file. The old vault is set aside as `passwords.vault.before-0.7.12`, not deleted.
:::
