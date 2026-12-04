---
description: The site menu and Settings > Site settings in Mosaic Browser - what a site may do, its permissions, cookies and data, shields, pop-ups, zoom, sandboxing and extensions.
---

# Site settings and permissions

What a site may do, and what it keeps, is yours to see and to change. There are two places for it:

- **The site menu**, at the left of the address bar, for the site you're on.
- **Settings > Site settings**, for every site you've changed something for.

## The site menu

Click the icon at the left of the address bar. The menu has:

### The connection

Whether it's secure, and what that means. See [Secure connections and DNS](/privacy/connections#what-the-address-bar-shows).

### Permissions

What the site may do, each to change:

| Permission | Lets the site |
|---|---|
| **Camera** | Use your camera |
| **Microphone** | Use your microphone |
| **Location** | Know your location |
| **Notifications** | Show notifications |
| **MIDI devices** | Use your MIDI devices |
| **Virtual reality** | Use your virtual reality devices |
| **Autoplay** | Play sound by itself |
| **Storage** | Keep data on this computer |
| **Requests to open app links** | Ask to handle links like `mailto:` |
| **Screen sharing** | See your screen |
| **Speakers** | Use other speakers |
| **Open *scheme*: links** | Open a kind of link in another app |

**Reset permissions** puts them all back to asking.

### Shields

- **Block ads and trackers on example.com**, a switch, with how many were blocked on this page.
- **Block an element on this page…**
- **Show the blocked elements again**, if you've blocked some.

See [Shields](/privacy/shields).

### Pop-ups, leaving, extensions

- **Pop-ups and redirects on example.com**: allowed, or blocked as on every site.
- **Ask before leaving example.com**: whether the site may ask "Leave site?" when a page has something you haven't saved.
- **Keep extensions off example.com**: see [below](#keeping-extensions-off-a-site).

### Cookies and data

- How many cookies the site keeps.
- **Cookies and site data…**, which opens the site's page in Settings.
- **Forget example.com when its tabs close**
- **Always open example.com in a sandbox**
- **Clear cookies and data for example.com…**

### More

- **Zoom** for the site.
- **New Tor circuit for this tab**, in a Tor tab.
- **Site settings**, which opens the site's page in Settings.

## A site's questions

When a site asks for something (your location, your camera), the question appears in the browser's own prompt: "example.com wants to: Know your location".

| Button | What it does |
|---|---|
| **Allow** | Allows it for this site from now on |
| **Allow this time** | Allows it once |
| **Block** | Blocks it for this site from now on |
| Closing the question, or **Not now** | Turns the site down this once. It can ask again. |

- <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd> goes to the waiting question, to answer it from the keyboard.
- **A camera, microphone or speakers** come with the choice of which one, with the default already chosen.
- **Screen sharing** shows what you can share as pictures: see [Sharing your screen](/browsing/screen-sharing).
- **A site inside another** (an embedded frame) asks as "example.com wants to let other.com…", so you know who's really asking.

You can take your answer back at any time from the site menu.

### Other things a page can ask

| Prompt | What it is |
|---|---|
| **This page says…** | A page's own alert, confirm or prompt box. **Don't let this page show more dialogs** stops a page that keeps showing them. |
| **Sign in** | A site asking for a username and password with the browser's own box. It warns if the connection isn't private. A frame or picture from another site can't ask this. |
| **Leave site?** | A page with unsaved changes. **Don't ask again on example.com** stops it for that site. |
| **Open in another app?** | A link that opens another program (a meeting app, a mail program). **Always allow** remembers it for that site and that kind of link. |
| **Wants to play protected content** | A streaming site that needs DRM. See [Known limits](/reference/known-limits). |

## Settings > Site settings

Lists every site you've changed something for, each with a summary: "Ad blocking off", "Pop-ups allowed", "Cookies blocked", "Always opened in a sandbox", "Camera allowed", "Zoom 125%".

Above the sites are your [saved sandboxes](/privacy/sandboxes#saved-sandboxes), each to rename or delete.

Open a site for its page:

### Ad and tracker blocking

**Block ads and trackers**: blocked, as on every site, or not blocked on this site.

### Pop-ups and redirects

Allowed, or blocked as on every site.

### Ask before leaving

Whether it asks when a page has something you haven't saved.

### Forget when its tabs close

On, the site's cookies and data are cleared once none of its tabs is open. Good for a site you use but don't want remembering you.

### Open in

| Choice | What happens |
|---|---|
| **A normal tab** | A tab like any other |
| **A sandbox** | A sandbox of its own each time: its own sign-ins, gone when it closes |
| **A private tab** | A private tab each time: nothing kept, nothing filled in |

### Keep extensions off

See [below](#keeping-extensions-off-a-site).

### Cookies

| Choice | What happens |
|---|---|
| **Allow** | Kept, as on every site |
| **Clear when the browser closes** | Kept only until the browser closes |
| **Block** | None kept: some sites won't sign you in |

### Permissions

Each permission the site has asked for, or that you've set, as **Ask**, **Allow** or **Block**.

### Zoom

The site's zoom, from 25% to 500%, with **Reset** back to 100%.

### Your ad blocking filters

Your own filters that name the site: from Ad blocking > Custom > Your filters, and what you've blocked on its pages. Each says what it does, and can be removed.

### Cookies and site data

How many cookies are kept for the site and its other addresses, outside sandboxes and private tabs (theirs go as they close). Each cookie is listed with its name and how long it's kept:

- **until** a date,
- **until the browser closes**, or
- **kept for example.com only**, for a cookie another site set while embedded in this one.

**Delete** removes one; **Delete all cookies** removes them all; **Clear all data for this site** signs you out and deletes what it keeps on this computer (its storage and cache). What you've allowed it, and its zoom, stay.

### Reset all for this site

Puts everything on the page back as it is for every site.

## Keeping extensions off a site

For a site where no extension should see anything, your bank's or your email's, turn on **Keep extensions off example.com** in the site menu.

- **No extension runs on any of its pages, or sees what's on them**, not even those Mozilla recommends, which Firefox lets through on its own restricted sites.
- **Except** those you let run on restricted sites: each extension's card on the extensions page has **Run on restricted sites**.
- It covers the site's other addresses too (`www.` and any other host of it), as its pages load.
- The site's open pages load again when you turn it on.

Settings > Site settings lists it, to undo. See [Extensions](/browsing/extensions).

## Zoom

Each site has its own zoom, from 25% to 500%.

| Keys | |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>=</kbd> | Zoom in |
| <kbd>Ctrl</kbd>+<kbd>-</kbd> | Zoom out |
| <kbd>Ctrl</kbd>+<kbd>0</kbd> | Back to 100% |

A zoom other than 100% shows in the address bar; click it to change it or reset it.

In a sandbox, a tab's zoom is its own, not kept for the site.

## Permissions in sandboxes

A [sandbox](/privacy/sandboxes) has its sites' permissions apart from your other tabs'. What you allow a site in a sandbox is wiped when the sandbox ends.

## Notifications

A site's notifications come only while it's open in a tab. The browser keeps no connection open to deliver them for closed sites. See [Known limits](/reference/known-limits).
