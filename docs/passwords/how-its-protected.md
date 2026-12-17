---
description: How Mosaic Browser's vault is encrypted - Argon2id and AES-256-GCM, what's in the file, how Windows Hello and the recovery key open it, what stays encrypted in memory, how sync's files are encrypted, and its limits.
---

# How it's protected

This page is for those who want to know exactly how the vault keeps your passwords, and what it does and doesn't protect against.

## In short

- Everything in the vault is encrypted with a random 256-bit key.
- That key is locked by your primary password, stretched with Argon2id.
- The key and what's decrypted exist only in the browser's own memory, never on disk, and never in a website's process.
- Even unlocked, each password stays encrypted in memory until it's filled or shown.

## The file

The vault is one file, `passwords.vault`, in your profile's folder.

- **Each record is encrypted on its own**: one sign-in, address or card to a record. A card's number is sealed again inside its record.
- **The cipher is AES-256-GCM**, with a fresh nonce each time a record is written.
- **A record's name is bound into its encryption**, so records can't be swapped for one another.
- **Each record's length is padded** to a multiple of 64 bytes, so its size says little.
- **A record's name in the file is a keyed hash of its id**, with the id itself inside the encryption.

So the file shows how many records there are. It doesn't show which are sign-ins, addresses or cards, which sites they're for, or anything in them.

## The key

The vault's key is 256 random bits. It's never stored as it is, only wrapped (locked) by:

| | How |
|---|---|
| **Your primary password** | Stretched by **Argon2id** (64 MB of memory, 3 passes, 4 lanes, a random salt) into the key that wraps the vault's |
| **A recovery key**, if you make one | 160 random bits, shown once, through HKDF |
| **Windows Hello**, if you turn it on | Below |

Argon2id is deliberately slow and memory-hungry, so that guessing passwords against a stolen copy of the file is expensive. A file asking for Argon2id settings outside sensible bounds is refused, so a tampered file can't make the browser do too little work, or too much.

A key that none of the vault's records open with is refused. It's never taken for an empty vault.

### Why the primary password must be strong

Someone with a copy of the file can try passwords against it for as long as they like. Argon2id makes each try slow; only a strong password makes there be too many to try. So the browser insists: 10 characters or more, and the top score of the strength estimate (zxcvbn), which means ten thousand million guesses or more.

## Windows Hello

Windows makes an RSA key for your account and keeps it, in the computer's security chip (TPM) where there is one. It's set to ask for you every time: it signs only once Windows has checked your face, fingerprint or PIN.

The vault's key is sealed by a key made from that signature. So:

- **Only Windows Hello can open it.**
- **A program that could only write the vault's file can't put a key of its own in its place.**
- **Nothing on disk opens it**, nor anything another program can read.

Whenever the vault gets a new key (below), Windows Hello's key is deleted from Windows and has to be set up again. Otherwise it would open an old copy of the file as readily as the current one.

## A new key whenever something changes

These each make a **new vault key**, and seal every record again under it:

- Changing your primary password
- Resetting it with your recovery key
- Making a new recovery key, or removing it

So an old copy of the file, with the old password or the old recovery key, opens only what it held then. And swapping an old wrapper into the current file opens nothing.

| After | Recovery key | Windows Hello |
|---|---|---|
| Changing the primary password | Stops working: make a new one | Set up again, if you confirm |
| Resetting with the recovery key | Goes on working | Set up again, if you confirm |
| A new recovery key, or removing it | The old one stops working everywhere | Set up again, if you confirm |

## In memory

Unlocked, the key and what's decrypted are **only in the browser's own process**: never in a website's, and never on disk.

- **A sign-in's username and password are sealed again** inside its record, with a key of their own (ChaCha20). Even unlocked they're encrypted in memory, each opened only as it's filled or shown.
- **The Passwords page gets a password only when its sign-in is opened there.**
- **Locked, nothing is held.**

### What a website's process sees

A page's process sees only:

- What's filled into it.
- Its own site's sign-ins, once its form asks for them and you've chosen to show them.
- For address and card fields: the saved addresses, and each card's name, expiry date and **last digits**. Never a card's number, which comes only as it's filled, after you've been asked.

### With "Always ask"

Each use unlocks the vault for that alone, and it's locked again a second after. See [Unlocking and locking](/passwords/unlocking#always-ask).

## What's kept outside the vault

A few things the browser needs to know while the vault is locked are kept beside it. None of them says what your passwords are.

| What | Why | How it's protected |
|---|---|---|
| **Fingerprints of the sites with a sign-in saved** | So a site with none doesn't ask you to unlock the vault | A keyed hash, cut to 16 bits, under a key Windows seals for your account. No site can be read from it, and many sites share each fingerprint. |
| **Fingerprints of each site and username saved** | So a sign-in you've already saved isn't offered again while locked | The same |
| **Which kinds of address and card fields are saved** (their names, not what's in them) | So a page knows to offer them while the vault is locked | In the browser's settings file |
| **Sites never offered for saving** | | With the browser's site permissions |

::: details How much those fingerprints give away
Each is short on purpose: 16 bits, so a great many different sites share each one, and the list can't be turned back into a list of your sites.

A program running as you that gets Windows to unseal the key could still test a site it guesses: "does this user have a sign-in for example.com?" With few sign-ins saved, a match is very likely to be a real one. It learns nothing of a username or password.
:::

## Fail safe

Mosaic Browser uses Firefox's machinery to find sign-in forms and fill them, pointed at the vault in place of Firefox's own storage, which keeps passwords less safely.

Soon after the browser starts, and every ten minutes, it checks that Firefox's storage is still replaced by the vault, and that none of Firefox's own password files are back in the profile. If anything is off, **saving and filling are switched off**, and the Passwords page says so. The same happens if the vault can't start at all.

## Copying

- A copied password comes off the clipboard after a minute.
- Copied passwords and usernames are kept out of Windows' clipboard history and cloud clipboard.

## Backups and exports

| | Encrypted? | Opens with |
|---|---|---|
| **A backup** (`.vault`) | Yes: it's the vault's file as it is | The primary password of the time it was made |
| **A CSV export** | **No** | Anything |

That's why exporting asks for your primary password every time.

## Sync

[Sync](/passwords/sync), if you turn it on, writes one file for each of your computers into a folder you choose.

- **The sync code** is 160 random bits, shown as 32 letters and digits. The key that encrypts the files is made from it (HKDF). It's too long to guess, so nothing needs stretching.
- **Each record is encrypted on its own**, as in the vault: AES-256-GCM, a fresh nonce each time, its name bound in, its length padded, under a name that's a keyed hash of its id.
- **The code is kept inside each computer's vault**, so nothing on disk outside the vault reads the folder, and sync runs only while the vault is unlocked.
- **A record travels opened, and is sealed again on arrival.** What's sealed inside a record with one vault's keys (a username, a password, a card's number) is opened, encrypted by the sync key alone, and sealed with the other vault's own keys as it arrives.
- **Turning it on, joining, and showing the code each ask for your primary password**, even with the vault unlocked: all three hand out everything in it.

| Someone with | Can |
|---|---|
| **The folder, without the code** | See how many computers sync, when each last wrote, and roughly how many records there are. Delete or hold back files. Not read or change a record. |
| **The folder, and an old copy of it** | Put old files back. Nothing is lost by that: an older version of a record never replaces a newer one, and a deleted record stays deleted. |
| **The code and the folder** | Read everything in it, and write records your computers will take |

## What it doesn't protect against

No password manager protects against everything. To be plain about the limits:

- **Malware running as you, while the vault is unlocked.** A program with your rights on this computer can read the browser's memory, or watch what you type. The vault limits what's in memory (passwords stay sealed until used) and for how long (it locks itself), but can't stop this.
- **What's decrypted isn't wiped.** Once used, it's let go of for the browser's memory manager to reclaim. JavaScript, which the browser is written in, can't overwrite it. With "Always ask", a memory clean-up follows each use.
- **Not everything is sealed in memory.** The Passwords page decrypts every password for a moment to tell which are weak. Addresses, and cards' names and expiry dates, are plain in memory while unlocked.
- **A weak primary password** on a stolen file. That's why weak ones are refused.
- **Someone who gets your sync code and your sync folder.** They can read what's synced. See [A computer you no longer use](/passwords/sync#a-computer-you-no-longer-use).
- **A site that's a convincing fake.** The vault fills a sign-in only on the site it was saved for, which is itself a good check: if your sign-in isn't offered on a page that looks like your bank's, look at the address. But a password you type or paste yourself goes wherever you put it.
- **A password you fill into a site** is that site's from then on.

## The pieces it's built from

| | |
|---|---|
| Argon2id | hash-wasm's implementation |
| AES-256-GCM, HKDF, HMAC | The browser's own cryptography |
| ChaCha20 | For sealing fields in memory |
| Password strength | zxcvbn-ts |
| Two-factor codes | TOTP, as RFC 6238 defines it |

See [Licenses](/reference/licenses).
