---
description: Syncing Mosaic Browser's vault between your own computers through a folder you choose - no account and no server, encrypted with a sync code, merged by how many times each record changed.
---

# Sync between your computers

Sync keeps the [vault](/passwords/) the same on each of your computers. It works through **a folder you choose**, one that reaches both computers: a cloud drive's folder, a mapped network drive, or a USB stick you carry.

There's no account, and no server of the project's. The browser only reads and writes files in that folder. Whatever carries the folder between your computers (OneDrive, Dropbox, the stick in your pocket) sees encrypted files and nothing else.

Sync is off until you turn it on.

## What syncs

| | |
|---|---|
| **Syncs** | Sign-ins with their [two-factor keys](/passwords/two-factor-codes), addresses and payment cards |
| **Doesn't** | Bookmarks, history, open tabs, workspaces, saved sessions, settings, extensions |

Everything that syncs is in the vault. See [Your data on this computer](/reference/your-data#moving-to-another-computer) for moving the rest.

## Turning it on

### On the first computer

1. Open the Passwords page > **Settings**, and find **Sync**.
2. **Choose a folder**: an empty one, inside your cloud drive's folder, say.
3. Give your primary password.
4. The page shows **your sync code**: 32 letters and digits. Copy it down, or leave the page open while you set up the other computer.

### On each other computer

1. Wait until your cloud drive has brought the folder there.
2. Passwords page > **Settings** > **Sync** > **Choose a folder**, and pick the same folder.
3. The browser sees another computer already syncs there, and asks for **its sync code** and this computer's primary password.

From then on the two have the same passwords, addresses and cards. What each had before is put together: see [The first time](#the-first-time).

::: tip A folder on another computer
A network folder named by its computer (`\\server\share`) can't be chosen: the browser doesn't open those. Give it a drive letter in Windows (**Map network drive**), then choose it by that letter.
:::

## The sync code

The code is what encrypts the files in the folder. **Anyone who has the code and the folder can read your passwords**, so keep it as safe as your [recovery key](/passwords/unlocking#a-recovery-key).

- It's made on the first computer, and typed once on each other one.
- It's kept inside each computer's vault, and nowhere else.
- **Show the code** shows it again, after asking for your primary password.
- It's random and long, so it can't be guessed, even by someone with a copy of the folder.

**Each computer keeps its own primary password.** They needn't be the same, and changing one changes nothing on the others.

## When it syncs

Sync runs only **while the vault is unlocked**, because the code is locked inside it:

- as the vault is unlocked,
- a few seconds after something in it changes,
- every two minutes while it stays unlocked,
- and as it locks.

**Sync now** runs it at once. The row says when it last ran, and with how many other computers.

How quickly a change reaches the other computer then depends on what carries the folder. A cloud drive usually takes seconds to minutes.

## How changes are put together

Each sign-in, address and card is merged on its own. Changing one on computer A and another on computer B loses nothing.

**The same one changed on both** is decided by count, not by the clock. Each record carries how many times it has been changed. A computer that changes one counts up from the highest count it has seen, so the higher count is the change made knowing of the other, and it's kept. A computer whose clock is wrong can't override anything that way.

The clock is asked only when both computers changed the same record without having seen each other's change. Then:

1. A record that's still there is kept over its deletion.
2. Otherwise the later change is kept.

**Deleting** is remembered. A sign-in deleted on one computer is deleted on the others, and isn't brought back by a computer that hadn't heard.

**Using** a sign-in (filling it in) isn't a change. It never overrides a new password.

### The first time

When a computer joins, what it has and what the others have are put together:

- **Everything on either is kept.**
- **The same sign-in on both** (the same site and username, saved on each before they were synced) becomes one: the one whose password was changed last, with the other's two-factor key if it has none. The same goes for an address that's identical in every field, and a card with the same number.
- Nothing has been counted yet, so here the browser goes by when each password was last changed, as each computer recorded it.

::: warning Something deleted before sync was on
A sign-in you deleted on one computer **before** turning sync on, and which the other still has, comes back: nothing recorded that it was deleted. Delete it again and it stays deleted everywhere.
:::

## Turning it off

**Stop syncing** turns it off on this computer:

- Your passwords stay here.
- Your other computers keep theirs, and go on syncing with each other.
- This computer's file is taken out of the folder.

To turn it on again later, choose the same folder and type the code. What changed on either side meanwhile is put together as it is [the first time](#the-first-time).

[Clearing everything](/passwords/managing#clearing-it-all) turns sync off first, the same way. It clears this computer only.

## What's in the folder

One file for each computer, named with 16 letters and digits and ending in `.mosaic-sync`. Each computer writes only its own file and reads the others', so a cloud drive never has two computers writing the same file.

A file holds everything its computer has, each record encrypted on its own as in the vault (see [How it's protected](/passwords/how-its-protected#sync)). Someone with the folder but not the code can see:

- how many computers sync, and when each last wrote,
- roughly how many records there are, counting deleted ones.

They can't see which are sign-ins, addresses or cards, which sites they're for, or anything in them.

## If something's wrong

The Sync row says what, in place of when it last ran:

| It says | What it means | What to do |
|---|---|---|
| **The sync folder can't be reached.** | The folder is gone, renamed, or on a drive that isn't there | Bring it back; or stop syncing and choose it again where it is now |
| **A file in the sync folder couldn't be read.** | Usually a file your cloud drive hasn't finished bringing | Nothing: it's read again once it changes |
| **A file in the sync folder was made with another sync code.** | Two different sync setups share one folder | Use a folder of its own for each |
| **Another computer has a newer Mosaic Browser.** | Its file is in a newer form than this one reads | [Update](/guide/updating) this computer |
| **This computer's file couldn't be written.** | The folder is read-only, or the disk is full | Free space, or check the folder; it tries again |

## A computer you no longer use

Its file stays in the folder. That's harmless: the other computers already have what's in it. You can delete that one file.

If a computer was **lost or stolen**, its vault is still locked by its primary password, and the sync code is inside it. To be sure it can never read the folder again:

1. On each computer you still have, **Stop syncing**.
2. Delete what's left in the folder.
3. Turn sync on again on one computer, for a new code, and join the others with it.

Then change the passwords that matter, as you would after losing any device.

## Limits

- **Windows computers only.** There's no phone version of Mosaic Browser.
- **Keep both computers up to date.** Records are carried as the browser keeps them, and two very different versions may keep them differently.
- **Only the vault.** Bookmarks, history and settings don't sync.
- **Each [profile](/tabs/profiles) syncs on its own.** A profile's vault syncs with the same folder only if you turn it on in that profile.
