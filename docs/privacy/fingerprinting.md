---
description: Fingerprinting protection in Mosaic Browser - what sites measure to recognise your computer, how Standard and Strict vary it, and what's left alone so sites keep working.
---

# Fingerprinting protection

A site can recognise your computer without cookies, by measuring it: how it draws a picture, how it processes sound, which graphics card it has, how many processor cores. Put together, those measurements make a fingerprint that's the same on every site, and so can follow you from one to the next.

Fingerprinting protection makes those measurements come out a little different on each site, so they can't be used to follow you.

## The three settings

**Settings > Privacy and security > Fingerprinting protection**:

| Setting | What it does |
|---|---|
| **Off** | Nothing is varied. Firefox's own baseline protection, and its protection in private windows, are off with it. |
| **Standard** | What sites can measure comes out a little different on each site |
| **Strict** | Also covers the background scripts sites run from their own addresses, which can break a few sites |

The Maximum [security level](/privacy/#security-levels) sets Strict; Balanced and Minimum set Standard; None sets Off.

## What's varied

| Measurement | How it's handled |
|---|---|
| **Canvas** (how your computer draws a picture) | Varied per site and per session, both as a page reads the pixels back and when it saves them as a picture |
| **WebGL** (how your graphics card draws) | Varied the same way |
| **Audio** (how your computer processes sound) | Scaled by an inaudible hair, differently per site |
| **Processor cores** | Given only as 4 or 8 |

The variation:

- **Differs from site to site**, so two sites can't compare notes.
- **Differs from session to session**, and is made new every day.
- **Is made new when you clear a site's data**, so clearing a site really does make you a new visitor to it.
- **Is kept apart per sandbox**: a [sandbox](/privacy/sandboxes) or private tab has a fingerprint apart from your other tabs'.

So a site sees a different fingerprint from every other site, and in every session.

## Sites can't tell it's there

The variation is small enough that pages work as they did: a picture drawn on a canvas looks the same to you. And the answers a page gets are the kind an ordinary Firefox gives, so the protection doesn't itself mark your browser out.

## What Strict adds, and what it leaves alone

Strict goes further than Standard, while still answering as ordinary Firefox does:

- **Your graphics card** is named as ordinary Firefox names it: a family of cards, not the exact model.
- **Touch points** are given as 0, 1 or 5, with touch events only where there's a touch screen.

What Strict deliberately doesn't do, because it breaks sites or makes your browser stand out:

- **It doesn't make your window look like a bot's.** The screen is told as the screen, the window's frame as it is, and the pointer's place as it is. Bot checks challenge browsers that report otherwise, and you'd be shown CAPTCHAs everywhere.
- **It doesn't cut WebGL's limits** to the least any graphics card has, or take video decoding features away. Sites break without them.
- **It doesn't give the fixed answers Tor Browser gives.** Those hide a browser only among the many others giving the same answers.

## When nothing is varied

- With fingerprinting protection **Off**.
- On a site where **shields are down**: turning [shields](/privacy/shields) off for a site turns this off there too.
- On a site Mozilla lists as broken by the protection, less is varied. That list of fixes comes from Mozilla, as Firefox itself fetches it.

## In Tor tabs

A [Tor tab](/privacy/tor) hides your address, but to a site it still looks like Firefox on Windows, with your screen, fonts and time zone. The variation above is what keeps a site from telling two of your sessions apart there. It doesn't make you look like every other Tor user, as Tor Browser does.

## If a site breaks

A few sites that draw with canvas or WebGL (some maps, games and editors) can misbehave with Strict.

1. Switch from **Strict** to **Standard**.
2. If it still misbehaves, turn shields off for that site from the site menu, which turns the variation off there.

See [Troubleshooting](/reference/troubleshooting).
