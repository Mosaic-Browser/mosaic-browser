---
description: How Mosaic Browser fills in and saves sign-ins, addresses and payment cards - the menu under a field, saving new and changed passwords, and the extra check for card numbers.
---

# Filling in and saving

## Signing in

**Sign-ins aren't filled in on their own.** A page loading fills nothing.

1. Click a sign-in field (the username or the password).
2. The site's saved sign-ins are listed under it.
3. Pick one, and it's filled in.

### While your passwords are locked

The menu under the field offers:

| Item | What it does |
|---|---|
| **Show sign-ins** | Unlocks your passwords right there (your primary password, or Windows Hello) and lists the site's |
| **Manage passwords** | Opens the Passwords page |

A site with no sign-in saved says "No sign-ins kept for this site", and doesn't ask you to unlock anything. The browser can tell that while locked, without being able to read which sites you do have sign-ins for.

### Why not fill in as the page loads?

A sign-in filled in by itself is given to whatever page loaded. If that page is a look-alike of the real one, or has a script on it that shouldn't be there, your password is in its hands before you've done anything.

Filled in only when you pick it, your password goes only where you chose to put it.

### Filling in on their own, if you'd rather

**Passwords > Settings > Fill in sign-ins on their own** turns it back on: sign-ins are filled as a page loads, or as soon as you unlock.

### Rules that always hold

- **Never in a private or Tor tab.**
- **A sign-in saved for an https site isn't filled on an http page.**
- **Only on the site it was saved for.**

## Saving

When you sign in to a site with a password that isn't saved, the browser asks: **Save your password for example.com?**

| Button | What it does |
|---|---|
| **Save** | Keeps it in the vault, encrypted, to fill in next time |
| **Not now** | Doesn't keep it this time |
| **Never for this site** | Doesn't keep it, and doesn't ask again on this site |

If the vault is locked, saving asks for your primary password first. If there's no vault yet, it asks you to create a primary password.

### A changed password

Sign in with a different password from the one saved, and the browser asks: **Update your password for example.com?** With more than one account saved for the site, it asks which account it's for.

### While locked

While your passwords are locked, a sign-in you already saved for a site isn't offered for saving again. (The browser can tell it's saved without reading it: see [How it's protected](/passwords/how-its-protected#what-s-kept-outside-the-vault).)

### Sites never offered for

**Passwords > Settings > Never offered for** lists the sites you said never to save for. **Offer again** takes one off the list.

### Turning the offer off

**Passwords > Settings > Offer to save passwords**.

## A strong password, made up for you

In a new-password field on a site, the browser offers a strong password. On the Passwords page, **Make up a strong password** does the same when you add or change a sign-in.

## Addresses

Click an address field, and your saved addresses are offered under it. Pick one, and the form's fields are filled: name, street, city, postal code, country, phone, email, whichever the form has. It works for addresses in every country.

When you fill in an address on a site that isn't saved, the browser asks whether to keep it, or to update the one it matches. **Never save addresses** stops the offer.

| Setting (Passwords > Settings) | What it does |
|---|---|
| **Fill in addresses** | Offered as you click an address field |
| **Offer to save addresses** | Asks whether to keep one you filled in |

## Payment cards

Click a card field, and your saved cards are offered: each by its name, its expiry date and its last four digits. The number itself isn't there yet.

**A card's number stays sealed until you fill it.** Picking a card asks for your primary password again (or Windows Hello): "Fill your card ending in 1234 on example.com?" Only then is the number opened and filled.

That check holds for a few minutes, so a second field or a second card soon after doesn't ask again.

So even the page's own process only ever sees the card's last digits, until you say to fill it.

When you pay with a card that isn't saved, the browser asks **Save this card?** **Never save cards** stops the offer.

**Passwords > Settings > Fill in and save payment methods** turns both off.

### What's never saved

The security code on the back (CVV or CVC) is never saved. You type it each time.

## Two-factor codes

If a sign-in has a two-factor key saved, its six-digit code is offered under the site's code field, and in the field's right-click menu (**Fill two-factor code**). See [Two-factor codes](/passwords/two-factor-codes).

## HTTP sign-in boxes

A site that asks for a username and password with the browser's own **Sign in** box (rather than a form in the page) can use a saved sign-in too, asking to unlock the vault first. The box warns when your connection to the site isn't private. A frame or a picture from another site can't put up this box.

## In private and Tor tabs

Nothing is filled in or offered for saving:

- No saved sign-in, as a page loads or from the list under a field.
- No address or card.
- None of what was typed into forms before.
- No two-factor code.
- A sign-in field doesn't ask to unlock the vault.
- A password, address or card typed there isn't offered for saving.

A plain [sandbox](/privacy/sandboxes) fills in and saves as any tab does.

## Nothing you type into forms is remembered

Firefox keeps what you type into forms (names, emails, searches) to offer again, unencrypted on disk. Mosaic Browser doesn't: nothing typed into a page's fields is kept. What's offered in a form comes from the vault, and only from the vault.

## If nothing is offered

| What you see | Why |
|---|---|
| "No sign-ins kept for this site" | None is saved for this site |
| Nothing under the field at all | The field isn't one the browser recognises as a sign-in field. Copy the password from the Passwords page. |
| Nothing in a private or Tor tab | By design: see above |
| "Saving and filling are switched off" on the Passwords page | The browser found Firefox's own storage where the vault should be, and switched both off to be safe. Update or reinstall Mosaic Browser. |

See [Troubleshooting](/reference/troubleshooting).
