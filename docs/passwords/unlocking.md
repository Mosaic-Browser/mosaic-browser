---
description: Unlocking Mosaic Browser's vault with your primary password, Windows Hello or a recovery key, and how and when it locks itself.
---

# Unlocking and locking

The vault is locked until you unlock it, and locks itself again when you step away.

## Unlocking

The browser asks for your primary password when it's needed:

- When you click a sign-in field on a site that has a sign-in saved, and choose **Show sign-ins**.
- When you click an address or card field.
- When you choose to save a new password.
- When you open the Passwords page.

The question names the site that asked, or what the unlocking is for ("Unlock your passwords for example.com"), so you can tell a real need from a page trying its luck.

**Nothing asks to unlock as a page loads, or as you type.** A site with no sign-in saved doesn't ask at all. And if you turn the question down for a site (**Not now**), it isn't asked there again for two minutes.

## When it locks

The vault locks itself:

| When | To begin with | Change it |
|---|---|---|
| The computer has been idle (nothing typed or clicked anywhere on it) | After 5 minutes | Passwords > Settings > **Lock when the computer's idle for** |
| You haven't used the browser (nothing typed, clicked or scrolled in it, even while you use other apps) | After 15 minutes | Passwords > Settings > **Lock when you haven't used the browser for** |
| Windows locks, or the computer sleeps | Always | |
| The browser closes | Always | |

Each can be set to 1, 5, 15 or 30 minutes, 1 or 4 hours, or **Never**.

**Lock now**, on the Passwords page, locks it at once.

Locked, nothing of your passwords is in the browser's memory.

## Always ask

**Passwords > Settings > Always ask for your primary password** is the strictest setting.

With it on, there are no "unlocked for a while" times. Each use (a field filled, a sign-in saved, a password shown) unlocks the vault for that alone:

1. The browser asks for your primary password (or Windows Hello).
2. What's needed is decrypted, for that one use.
3. The vault is locked again a second later.

Only the Passwords page keeps the vault unlocked, and only while it's the tab in front in the window in front.

## Windows Hello

Unlock with your face, fingerprint or PIN, as Windows asks for them, in place of typing your primary password. (On Windows alone: [Linux](/guide/linux#what-s-different) has none.)

### Turning it on

**Passwords > Settings > Unlock with Windows Hello**. It asks for your primary password first, to be sure it's you; then Windows asks you to confirm.

If Windows Hello isn't set up on the computer, the Passwords page says so: set up a PIN (or a face or fingerprint) in Windows' Settings > Accounts > Sign-in options.

### How it works

- Windows makes a key for your account and keeps it in your computer's security chip (the TPM), where there is one.
- The key works only once Windows has checked it's you, every time.
- Only Windows Hello can open the vault with it. A program that could only change the vault's file can't put a key of its own in its place.

### When it turns itself off

Windows Hello's unlock is switched off whenever the vault is sealed under a new key:

- When you change your primary password.
- When you reset it with your recovery key.
- When you make, replace or remove a recovery key.

That's on purpose. Otherwise an old copy of your passwords' file, put back in place by someone who knew your old password, would be opened by Windows Hello as if nothing had changed.

The question that made the change offers to set Windows Hello up again right away, with the password you just gave. If you don't confirm, it stays off, and the Passwords page says why. Switch it on again there.

## A recovery key

A recovery key unlocks your passwords if you forget your primary password. Without one, forgetting your primary password means losing your passwords.

### Making one

**Passwords > Settings > Recovery key > Make one**. It asks for your primary password, then shows the key: 32 letters and digits, in groups of four.

::: warning It's shown only once
Write it down, or keep it somewhere safe away from this computer. It isn't shown again. Anyone who has it can open your passwords.
:::

Copied, it comes off the clipboard in a minute.

### Using it

On the locked Passwords page, choose **Use your recovery key**, and type it. You're then asked to set a new primary password. Your recovery key goes on working afterwards.

### Replacing or removing it

**Make a new one**, or remove it: both ask for your primary password, and seal your passwords under a new key, so the old recovery key stops working everywhere, even on old copies of your passwords' file.

### When it stops working

**Changing your primary password** makes your recovery key stop working. The Passwords page says so: make a new one.

## Changing your primary password

**Passwords > Settings > Primary password > Change**. Type the current one, and the new one twice. The new password must be strong.

What happens:

- Your passwords are sealed again under a new key.
- The old password no longer opens them. It opens only an old copy of their file, as it was then.
- A recovery key you have stops working: make a new one.
- Windows Hello's unlock is set up again, if you confirm.
- Your two-factor keys are kept.

### If your primary password is weak

If the browser finds that your primary password is easy to guess, it asks you to make it stronger: a weak one could be found by someone with a copy of your passwords' file. **Later** puts it off.

## If you've forgotten your primary password

| You have | What to do |
|---|---|
| **A recovery key** | Passwords page > **Use your recovery key**, then set a new primary password |
| **Windows Hello set up** | Unlock with it, to see and copy your passwords on the Passwords page. Changing the primary password, making a recovery key, exporting and clearing still ask for the primary password itself. |
| **An encrypted backup** | It opens with the primary password it was backed up with, so it doesn't help unless you remember that one |
| **A CSV export you made earlier** | Start a new vault (below), and import the file |
| **None of these** | The passwords can't be had back. Start a new vault (below). |

### Starting a new vault

**Clear passwords data** asks for the primary password, so it can't be used once that's forgotten. To start again without it: close Mosaic Browser, and move the file `passwords.vault` out of your profile's folder (see [Your data on this computer](/reference/your-data)). The browser then offers to create a new primary password. Keep the old file somewhere, in case you remember its password: put back, it opens as it did.

## Settings

In **Passwords > Settings > Security**:

| Setting | What it does |
|---|---|
| **Always ask for your primary password** | For every use: filling, saving, showing |
| **Lock when the computer's idle for** | 5 minutes, to begin with |
| **Lock when you haven't used the browser for** | 15 minutes, to begin with |
| **Unlock with Windows Hello** | Face, fingerprint or PIN in place of the primary password |
| **Recovery key** | Make, replace or remove one |
| **Primary password** | Change it |

They can be changed only while the vault is unlocked.
