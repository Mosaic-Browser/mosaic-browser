---
description: Two-factor codes in Mosaic Browser's vault - adding a site's setup key to a saved sign-in so the vault makes its six-digit codes, as an authenticator app does.
---

# Two-factor codes

Many sites ask for a six-digit code as well as your password when you sign in, from an authenticator app. The vault can be that authenticator: give it the site's setup key, and it makes the codes.

These are the codes that change with time (TOTP): the kind Google Authenticator, Authy and others make.

## Adding a site's key

1. On the site, turn on two-factor sign-in (or go to where it's set up). When it shows a QR code, **choose to enter the key instead of scanning** ("Can't scan it?", "Enter a setup key").
2. Copy the key the site shows: a string of letters and digits. An `otpauth://` link works too, which is what the QR code holds.
3. On the Passwords page, open the site's saved sign-in, and choose **Add two-factor code**.
4. Paste the key, and save.
5. Back on the site, type the code the Passwords page now shows, to finish setting up.

::: tip Keep the site's backup codes
When you turn on two-factor sign-in, most sites give you backup codes. Keep them somewhere safe: they're your way in if you ever lose the vault.
:::

## Using a code

### On the site

Click the site's code field. The code is offered in a menu under it; choose it to fill it in. The vault is unlocked first, as for a sign-in field.

Or right-click the field and choose **Fill two-factor code**.

### On the Passwords page

Open the sign-in. It shows:

- **The code now**, and how many seconds it's good for.
- **Copy two-factor code**. A copied code comes off the clipboard in a minute.

The key itself is never shown again.

## What's kept, and how

- **The key is sealed in the vault** with the rest, inside its sign-in's record, as its password is.
- **Codes are worked out on this computer.** Nothing is sent anywhere.
- **Only the code reaches a page, never the key.**

## Where codes aren't offered

- **Never in a private or Tor tab.**
- **Not on an http page**, for an https sign-in.

## What happens to the keys

| When you | The keys |
|---|---|
| Change your primary password | Are kept |
| Restore a backup | Come back with it |
| Make an encrypted backup | Are in it |
| **Export to a CSV file** | **Aren't in it.** Other browsers' files have no place for them. |
| Clear passwords data | Are deleted |

::: warning A CSV export doesn't carry your two-factor keys
If you move to another password manager by CSV, your two-factor keys don't come along. Before you clear the vault, set up two-factor sign-in again on each site with your new authenticator, or have each site's backup codes ready.
:::

## Removing a key

Open the sign-in and remove its two-factor code. It asks first, because you'll need another way to get that site's codes to sign in: another authenticator app, or the backup codes the site gave you. Or turn two-factor sign-in off at the site first.

## Passwords and codes in one place

Keeping a site's password and its two-factor key in the same vault is convenient, and still protects you against a password leaked or phished from the site: the thief has no code.

It doesn't protect you if someone gets into the vault itself, since both are there. If that matters for an account, keep its codes in a separate authenticator on your phone instead.
