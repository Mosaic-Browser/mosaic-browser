---
description: Choosing where links from your email, chats and other apps open in Mosaic Browser - a normal tab, a sandbox, a private tab, a Tor tab, or asked each time.
---

# Links from other apps

A link you click in your email, a chat or any other app opens in your default browser. If that's Mosaic Browser, you choose how it opens: with your sign-ins, or without.

## Why it matters

A phishing link is made to be clicked. Opened in a normal tab, the page it leads to has your sign-ins to work with: whatever you're signed in to, it can try to use. Opened signed out (in a sandbox, a private tab or a Tor tab), it has nothing.

## Choosing

**Settings > General > Default browser > Links from other apps**:

| Choice | How the link opens | |
|---|---|---|
| **In a normal tab** (to begin with) | As in any browser | Your sign-ins |
| **In a sandbox** | In a [sandbox](/privacy/sandboxes) of its own | Signed out, gone when it closes |
| **In a private tab** | In a [private tab](/privacy/private-tabs) | Signed out, nothing kept |
| **In a private tab with Tor** | In a [Tor tab](/privacy/tor) | And through Tor |
| **Ask each time** | A question in the middle of the window | You choose per link |

### Asking each time

The question lists the four ways, with a box: **Always open links from other apps this way**. Tick it and your choice is kept, as if you'd set it in Settings.

The question stays until you answer it. A click beside it does nothing: a link doesn't open by accident, and isn't lost.

## When a link needs your sign-ins

Some links only work signed in: a password reset, a "confirm your email" link, a shared document. Opened signed out, they won't.

Right-click the tab and choose **Open in a normal tab**. The page opens again in its place, with your sign-ins.

## Which window, which profile

- With more than one [profile](/tabs/profiles) open, the browser first asks which profile should open the link.
- A link that arrives while a private, Tor or sandbox [window](/tabs/windows) is in front goes into that window's own sandbox.
- If the browser isn't running, it starts, and the link opens once the first window is up.

## What counts as a link

Web links only. A file you open with the browser opens as it always did. Anything else the browser is started with there (one of its own pages, a script, a `data:` address) isn't opened at all.

## Making Mosaic Browser your default

**Settings > General > Default browser** says whether Mosaic Browser opens links from other apps. If it doesn't, **Make default** takes you to Windows' own choice of default browser, where Windows asks you to choose.

Only the installed browser can be your default.
