---
description: Sharing your screen, a window, your camera or microphone with a site in Mosaic Browser - choosing what to share from live pictures, the warnings, and the bar that stays on top while you share.
---

# Screen sharing, camera and microphone

A site that wants your screen, camera or microphone (a video call, say) has to ask. Its question hangs from under the address bar; nothing is shared until you answer.

## A site asks

The question says who's asking and what for:

> **example.com wants to**
> See your screen

or **Use your camera**, **Use your microphone**, **Use other speakers**. When the request comes from another site in a frame on the page, it says so: "example.com wants to let other.example…".

<kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd> moves the keyboard to the question. It never takes the keyboard by itself, so a key you were about to press can't answer it by accident.

## Sharing a screen or a window

The question shows **pictures of what you can share**, under two tabs:

| Tab | What's there |
|---|---|
| **Screens** | Each of your screens |
| **Windows** | Each open window, of any program |

1. Choose one. **The one you choose is shown live**, so you can see exactly what the site will see.
2. Press **Share**.

Nothing is chosen for you: until you pick a screen or window, there's nothing to share. **Block** or **Not now** shares nothing.

### Warnings

Under the pictures, once you choose something that shows more than you might mean to:

| You chose | The warning |
|---|---|
| **A whole screen** | "Only share a whole screen with sites you trust: everything on it shows, your other tabs and windows too." |
| **One of Mosaic Browser's windows** | "Only share Mosaic Browser's windows with sites you trust: what's in your other tabs can show." |

::: tip Share a window, not a screen
Sharing one window of another program shows only that window. A whole screen shows everything that comes up on it: notifications, other windows, a password manager.
:::

### Never remembered

A screen is shared **this time only**. A site can't be allowed to see your screen from now on: it asks, and you choose, each time.

## Camera, microphone and speakers

The question lists your cameras, microphones or speakers, to choose which one the site gets.

| Button | What it does |
|---|---|
| **Allow this time** | While the tab stays on the page. It's the first button, and the one <kbd>Enter</kbd> chooses. |
| **Allow** | From now on, for this site |
| **Block** | |

- **Over plain http, a site can't be allowed from now on**: only this time.
- **In a private or Tor tab, allowing is always for this time only.** Nothing of it is kept once the tab's sandbox ends.
- **Speakers are chosen each time**, like a screen.
- What you've allowed a site is in its [site menu](/privacy/site-settings), and in Settings > Site settings, to change or take back.

The camera's question lists your cameras by name. It doesn't show a live picture from the camera before you allow it.

## While you're sharing

### The bar on top

While a screen, a window or a tab is shared, a small bar stays **on top of every window**, at the top of the page that's sharing. Drag it anywhere.

| On the bar | |
|---|---|
| **What's shared** | "Sharing your screen", "Sharing a window", "Sharing a Mosaic Browser window" or "Sharing a tab" |
| **With whom** | "with example.com", or "with example.com and 2 more". Click it to go to the tab that's sharing. |
| **Stop sharing** | Ends it at once |
| **Hide** | Puts the bar away to the taskbar. Sharing goes on. |
| **Mute the microphone** / **Turn the camera off** | Where they're in use too |

**Closing the bar any other way (<kbd>Alt</kbd>+<kbd>F4</kbd>, from the taskbar) stops sharing.** It's never left going on unseen.

### Camera or microphone alone

A camera or microphone in use without a screen has no bar. It has:

- An icon in Windows' notification area (by the clock), as in Firefox.

### The tab that's sharing

The tab that's sharing, or using your camera or microphone, has a **red ring around its icon** on the tab strip.

Such a tab never [rests](/tabs/resting-tabs): a call isn't put to sleep under you.

### Stopping

- **Stop sharing** on the bar.
- Close the tab, or leave the page.
- The site's own button for it.

## In sandboxes, private and Tor tabs

A site asks the same way. What you allow in a sandbox is for that sandbox only, and gone with it; in a private tab, it's for this time only.

::: warning Calls in Tor tabs
Video calls (WebRTC) connect directly between computers, and would give away your IP address, so WebRTC is off in [Tor tabs](/privacy/tor). Calls don't work there.
:::

## Protecting your IP address in calls

Settings > Ad blocking > Tracking protection > **Prevent IP address leaks through WebRTC**: calls and other WebRTC connections aren't offered your computer's local addresses, which can give you away behind a proxy or VPN. Some calls may connect less easily. See [Tracking protection](/privacy/tracking-protection).

## Changing what a site may use

| To | Go to |
|---|---|
| See or change what one site may use | Its site menu, at the left of the address bar |
| See every site you've allowed or blocked | Settings > Site settings |
| Take everything back for a site | Settings > Site settings > the site > **Reset all for this site** |

See [Site settings and permissions](/privacy/site-settings).

## Keys

| Keys | Command |
|---|---|
| <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd> | Answer a site's question |
