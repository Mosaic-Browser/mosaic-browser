---
description: The Passwords page in Mosaic Browser - seeing, copying, changing and adding passwords, addresses and cards; the checkup; backups; importing and exporting; and clearing it all.
---

# The Passwords page

The Passwords page is where everything in the [vault](/passwords/) is seen and changed. It has five parts, listed down its side:

- **Your passwords**
- **Addresses**
- **Payment methods**
- **Checkup**
- **Settings**

Open it from the profile menu (**Passwords and autofill**), the command palette (**Passwords, addresses and payment methods**), or the menu button.

Locked, it says "Your passwords are locked", with **Unlock** and **Use your recovery key**. **Lock now**, at the top, locks it again.

## Your passwords

Every saved sign-in, with how many there are, and a search box. A sign-in that's weak or reused is flagged in the list.

Open one for:

| | |
|---|---|
| **Its site** | With a button to open it |
| **Username** | **Copy username** |
| **Password** | **Show password**, **Copy password** |
| **Two-factor code** | The code now and how long it's good for, **Copy two-factor code**; or **Add two-factor code**. See [Two-factor codes](/passwords/two-factor-codes). |
| **Dates** | When it was saved, last used, and when its password last changed |
| **Warnings** | If it's weak ("short, or only one or two kinds of character"), or used for other sign-ins too, with **Change it on the site** |

### Copying

- A copied **password** comes off the clipboard in a minute, and stays out of Windows' clipboard history and cloud clipboard.
- A copied **username** stays out of Windows' clipboard history too.
- A copied **two-factor code** or **recovery key** comes off the clipboard in a minute.

### Changing one

**Change** lets you edit the username and password. **Make up a strong password** fills in a new one.

Changing it here changes only what's saved. To change the password the site knows, change it on the site; the browser then offers to update the saved one.

### Adding one

**Add password**: the site, a username and a password.

### Deleting one

**Delete** asks first, naming the account. It can't be brought back.

## Addresses

Each saved address, searchable. **Add address** makes one, with:

Name, organization, street address, city, state or region, postal code, country (its name, or its two letters: GB), phone and email.

Open one to change or delete it.

## Payment methods

Each saved card, shown as its network and last four digits ("Visa ending in 1234") with its expiry date.

- **Add card**: the name on the card, its number, and its expiry month and year.
- **Show the number** shows a card's whole number, after your primary password again (or Windows Hello). That holds for a few minutes.
- Open one to change or delete it.

## Checkup

A check of your saved passwords, **worked out here, on this computer: nothing is sent anywhere.**

| | What it finds | What to do |
|---|---|---|
| **Weak passwords** | Short ones, or of only one or two kinds of character: easy to guess | Change them on their sites to strong ones. The site's password field offers one. |
| **Reused passwords** | A password used for several sign-ins: if one site leaks it, the others are open too | Give each its own |

Each one listed has **Change on the site**, which opens the site, and **Edit**.

The checkup doesn't compare your passwords against lists of leaked ones on a server: that would mean sending something about them out.

## Settings

### Saving and filling

| Setting | What it does |
|---|---|
| **Offer to save passwords** | When you sign in to a site, ask whether to keep what you typed |
| **Fill in sign-ins on their own** | As a page loads, or as soon as you unlock. Off (to begin with): clicking a sign-in field lists the site's, and the one you pick is filled. |
| **Fill in addresses** | Offered as you click an address field |
| **Offer to save addresses** | When you fill in an address on a site, ask whether to keep it |
| **Fill in and save payment methods** | Filling a card asks for your primary password (or Windows Hello) first |
| **Never offered for** | Sites you said not to save passwords for. **Offer again** takes one off. |

See [Filling in and saving](/passwords/filling).

### Security

Always ask, the two lock times, Windows Hello, the recovery key and the primary password. See [Unlocking and locking](/passwords/unlocking).

### Backups and importing

Below.

### Clearing

Below.

## Backups

### Backing up

**Settings > Back up** saves your passwords to a file, **encrypted as they are in the browser**. The file is named "Mosaic Browser passwords" with the date, ending in `.vault`.

- It opens with your primary password as it is at the time of the backup.
- It holds everything: sign-ins, two-factor keys, addresses and cards.
- Because it's encrypted, it's safe to keep on another drive or a USB stick.

::: tip Where you save it matters
A backup goes wherever you save it. Saved into a folder that OneDrive or another program syncs, it's uploaded. It's still encrypted there, and only as strong as your primary password.
:::

### Restoring

**Settings > Restore a backup**: choose the file, and give **the primary password it was backed up with** (which may not be your current one).

Restoring brings back the backup's sign-ins, addresses and cards, with their two-factor keys.

### After changing your primary password

A backup opens with the primary password of its time. If you've since changed your primary password, you need the old one to open an old backup. Make a fresh backup after changing it.

## Importing

### From another browser

**Settings > Import from another browser** brings over passwords from Chrome, Edge, Brave, Opera, Vivaldi and others on this computer, with their bookmarks and history if you like. It's the same step as in the [welcome tour](/guide/first-start#importing-from-another-browser).

**Chrome's passwords** can't be read directly: Chrome keeps them where other programs can't read them. So the import asks for the file Chrome exports them to:

1. In Chrome, go to Settings > Autofill and passwords > Google Password Manager > Settings, and choose **Export passwords**.
2. Back in Mosaic Browser, choose that file.
3. Tick **Delete it once they're in**: the file isn't encrypted.

Passwords already in your vault aren't added twice; the import says how many were there already.

### From a CSV file

**Settings > Import from a CSV file** takes a file of passwords exported from Chrome, Edge, Firefox or another password manager: a CSV file with `url`, `username` and `password` columns.

::: warning Delete the file once they're in
A CSV file isn't encrypted. Anyone who opens it can read your passwords. Delete it, and empty the Recycle Bin.
:::

### Coming from 0.7.11 or earlier

A vault from before 0.7.12 can't be opened by later versions. Export your passwords to CSV **before** updating; after updating, set a new primary password and import that file here.

## Exporting

**Settings > Export to a CSV file**, for another browser or password manager.

- **It asks for your primary password every time**, because the file isn't encrypted.
- The file is named "Mosaic Browser passwords" with the date, ending in `.csv`.
- **Two-factor keys aren't in it**: other browsers' files have no place for them. Addresses and cards aren't either.

Delete the file once you've used it.

## Clearing it all

**Settings > Clear passwords data** deletes from this computer, for good:

- Every saved password, address and card
- Your primary password
- Your recovery key
- Windows Hello's unlock, and its key in Windows
- The sites never to save for

It asks for your **primary password**, and for you to **type CLEAR** (the word in the browser's language; case doesn't matter).

It can't be undone. Backups you've made aren't touched.

## Messages you might see

| Message | Meaning |
|---|---|
| **Your passwords can't be read** | The file they're kept in isn't one this browser can read. It's left as it is. This is what a vault from before 0.7.12 looked like to newer versions. |
| **Saving and filling are switched off** | Firefox's own storage was found where the vault should be. Nothing is saved or filled until Mosaic Browser is updated or reinstalled. The browser checks this soon after it starts and every ten minutes, and fails safe. |
| **The vault's file couldn't be written** | Your latest changes aren't saved yet. The browser keeps trying. Check that the disk isn't full, and that no other program is holding the file. |
| **Passwords saved in Firefox couldn't be moved into the vault** | They're tried again each time you unlock. |
