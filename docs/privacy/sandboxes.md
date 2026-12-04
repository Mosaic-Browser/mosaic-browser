---
description: Sandboxes in Mosaic Browser - tabs with sign-ins of their own, wiped when they close - and saved sandboxes, which keep a second account on a site.
---

# Sandboxes

A sandboxed tab has sign-ins of its own. What you're signed in to in your other tabs, it doesn't know; what you sign in to in it, your other tabs don't. So you can use two accounts on one site side by side, or open a site you don't trust without it seeing your sign-ins.

When a sandbox's last tab closes, everything it kept is wiped.

## Making a sandbox

| How | What you get |
|---|---|
| Right-click a tab > **Sandbox this tab** | The tab reloads in a new sandbox, signed out |
| Right-click a tab > **Open sandboxed copy beside it** | The same page in a sandbox, in a pane beside it: two accounts, side by side |
| Right-click the **+** button > **New sandbox tab** | A new tab in a sandbox of its own |
| Right-click a link > **Open link in new sandbox tab** | The link in a fresh sandbox |
| The command palette > **New sandbox window** | A window whose every new tab gets a sandbox of its own |
| The [site menu](/privacy/site-settings) > **Always open example.com in a sandbox** | That site in a sandbox of its own every time |

All of these are in the [command palette](/tabs/command-palette) too, for the tab in front.

## Telling sandboxes apart

Each sandbox has a number and a colour. They show:

- On its tabs: a box and the number.
- Round its pane's outline, in a split.
- In the address bar: "Sandbox 2". Point at it for what that means.

Two tabs with the same number and colour share a sandbox, and its sign-ins.

## What stays in a sandbox

Everything a sandboxed page opens stays in its sandbox: a link opened in a new tab, a pop-up, a [peek](/tabs/peek), a link dragged out into a pane.

## What a sandbox keeps, and doesn't

While it lasts, a sandbox is as private as a private window:

| | In a sandbox |
|---|---|
| Its pages in history | No, nor their icons |
| What you type into forms | Not remembered |
| Its downloads in your download history | No: they leave the downloads list as the sandbox ends |
| Its tabs in the saved session | No: a closed sandboxed tab can't be reopened |
| What it loads, cached on disk | No: in memory only |
| Its sites' permissions | Its own, apart from your other tabs' |
| Its zoom | Its tabs' own, not kept for the site |
| Its fingerprint | [Varied](/privacy/fingerprinting) apart from your other tabs' |
| Saved passwords, addresses and cards | Filled in and kept as in any tab |

That last row is where a plain sandbox differs from a [private tab](/privacy/private-tabs), which fills nothing in and offers to save nothing.

### What's on disk while it's open

What a sandbox's sites keep themselves (cookies, and their own storage) is on disk while the sandbox is open. It's wiped when the sandbox ends.

## When a sandbox ends

A sandbox ends when its last tab closes. Then everything it kept is wiped: cookies, storage, cache and permissions.

- It's wiped at once, once more ten seconds later, and again as the browser next starts.
- **After a crash**, sandboxes are wiped as the browser starts, before any page loads.
- Once a sandbox has ended, nothing more is asked for in it, and an answer still on its way isn't taken in.
- Sites first marked "https only from now on" in it are forgotten.
- The key the browser keeps for a site that used a camera or microphone in it is forgotten.

## Leaving a sandbox

Right-click a sandboxed tab and choose **Open in a normal tab**. Its page opens again in its place, with your own sign-ins.

That's what to do with a link that needs your sign-ins and opened signed out: a password reset link from an email, say.

## Saved sandboxes

A sandbox is wiped when its last tab closes. To keep one, for a second account on a site, save it.

### Saving one

Right-click the sandbox's tab, choose **Keep this sandbox…**, and give it a name ("Work", say). Its sign-ins then stay, even with all its tabs closed and from one day to the next, until you delete it.

A private tab's sandbox can't be kept.

### Using one

A saved sandbox is for the site it was saved on. That site still opens normally, in a normal tab. When you want the other account:

- Right-click a tab on that site and point at **Sandbox this tab**. The sandboxes you saved for the site are listed there. Choose one, and the page opens again in it, signed in as you left it. **New sandbox**, under them, is a fresh one as before.
- **Open sandboxed copy beside it** offers the same list, to have both accounts side by side.

### Telling it apart

A saved sandbox's tabs show the first letter of its name in its own colour, where a sandbox's show its number. The address bar shows its name. Point at it: "sign-ins of its own, kept until you delete this sandbox".

### Managing them

Right-click a tab and choose **Manage saved sandboxes…**. They're listed in **Settings > Site settings**, above the sites, and those for one site on that site's page. Each can be renamed or deleted.

A tab in a saved sandbox also has **Rename this sandbox…** and **Delete this sandbox…** in its own menu.

Deleting one asks first. Its sign-ins go, with everything its sites keep in it, and its open tabs close.

::: warning A saved sandbox is for a second account, not for privacy
Its tabs are like any tab's but for their sign-ins: its pages are kept in history, its tabs come back with the session, what it loads is cached, and its downloads are on the downloads list. Nothing of it is wiped until you delete it.
:::

## Sandbox windows

**New sandbox window** (the command palette, or the menu) opens a window whose every new tab gets a sandbox of its own. A box beside the window's buttons marks it.

Tabs can move in and out of it as between any windows, each keeping its sandbox, or none. See [Windows and pop-ups](/tabs/windows).

## Always opening a site in a sandbox

In the site menu, **Always open example.com in a sandbox** opens that site in a sandbox of its own each time: signed out, and gone when it closes. **Settings > Site settings** can set it to a private tab instead. See [Site settings and permissions](/privacy/site-settings).

## Extensions in sandboxes

Each extension runs in sandboxes only if you allow it. By default, extensions run in sandboxes, and are kept out of private and Tor tabs. See [Extensions](/browsing/extensions#where-each-extension-runs).

## Saved splits and sessions

- A [split saved to the new tab page](/tabs/splits#saving-a-split) remembers which of its tabs were sandboxed and which shared a sandbox. They open again in fresh sandboxes, signed out.
- A [saved session](/tabs/sessions) does the same. Private tabs aren't saved at all.

## Sandboxes, private tabs, profiles

| | Sign-ins | History | Fills in passwords | Lasts |
|---|---|---|---|---|
| **A sandbox** | Its own | Not kept | Yes | Until its last tab closes |
| **A saved sandbox** | Its own | Kept | Yes | Until you delete it |
| **A [private tab](/privacy/private-tabs)** | Its own | Not kept | No | Until its last tab closes |
| **A [Tor tab](/privacy/tor)** | Its own | Not kept | No | Until it closes |
| **A [profile](/tabs/profiles)** | Its own, with its own passwords, bookmarks and settings | Kept | Yes | Until you delete it |
