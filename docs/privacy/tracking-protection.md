---
description: Tracking protection in Mosaic Browser - blocking trackers, removing tracking parameters, hiding search queries, cookie lifetimes, WebRTC and Referer - and how cookies are kept apart.
---

# Tracking protection and cookies

Beside the filter lists, **Settings > Ad blocking > Tracking protection** has Firefox's own protections against tracking, and more.

The **Tracking protection** switch at its top turns the whole section on or off. Turned off, none of the options below is used; each keeps your choice for when it's on again.

## General

| Option | What it does |
|---|---|
| **Block trackers** | Firefox's tracking protection: trackers, social media and email trackers, cryptominers and fingerprinters blocked, on every site |
| **Remove tracking parameters from addresses** | Takes `utm_source`, `fbclid` and the like off the addresses of the pages you open |
| **Hide search queries** | A site you open from a search engine's results isn't told what you searched for |
| **Ask websites not to track me** | Sends the Global Privacy Control signal to the sites you visit, asking them not to sell or share your data. It's up to each site to respect it. |

### Why not Do Not Track?

Mosaic Browser sends Global Privacy Control, not the older Do Not Track. Sites ignore Do Not Track, and few browsers send it any more, so sending it would only mark your browser out.

## Cookies

Two options delete cookies once they're a certain age. Each has a **lifetime, in minutes**, up to a year.

| Option | What it does | Lifetime of 0 |
|---|---|---|
| **Delete third-party cookies** | Cookies kept by sites embedded in others, which can follow you from site to site, deleted once they're this old | Blocks third-party cookies altogether |
| **Delete first-party cookies** (*not recommended*) | Sites' own cookies, which keep you signed in and remember your choices, deleted once they're this old | Blocks all cookies |

::: warning What deleting cookies costs
With third-party cookies deleted or blocked, you may have to sign in again on some sites, or a sign-in may not carry over from one site to another.

With first-party cookies deleted, you'll be signed out of sites as their cookies go. Blocked, many sites won't work properly.
:::

At the **Maximum** security level, third-party cookies are deleted after 2 days (2880 minutes). At the other levels, neither option is on.

### Sites whose cookies are kept

Under **Sites whose cookies are kept**, add a site by its name or address, and choose **Keep**. These sites:

- Are never deleted from for their cookies' age.
- Are still allowed their cookies while cookies are blocked (a lifetime of 0).

**Sites pinned to the sidebar** keep their cookies the same way, without being listed.

Cookies in sandboxes and private tabs aren't touched by any of this: they go when their sandbox ends.

Changing your security level leaves this list as it is.

### Third-party cookies are kept apart, whatever you choose

Separately from these options, and always on: third-party cookies and storage are kept apart per site. A tracker embedded in two sites gets a different set of cookies on each, so it can't tell you're the same visitor.

### Trackers you never visit

Firefox clears, once a day, the cookies of tracking sites you never use yourself. That clean-up spares the sites of a company whose site you do use: a Google sign-in stays on YouTube, though YouTube is on tracker lists too.

## Other

| Option | What it does |
|---|---|
| **Prevent IP address leaks through WebRTC** | Calls and other WebRTC connections aren't offered your computer's local addresses, which can give you away behind a proxy or VPN. Some calls may connect less easily. |
| **Hide Referer from third parties** | Other sites a page loads things from aren't told which page you're on. A few sites may not work properly. |

### What Hide Referer leaves alone

Some things don't work unless they're told which site they're on, so they still are:

- **A YouTube video put in a page** is told which site it's on, or it won't play.
- **Facebook's and Instagram's own video servers** are told too, or their videos don't play.
- **Services a page's scripts exchange data with** on another site are told the site's address, never the page's. So are the sites its web fonts come from, and some of its scripts and pictures (module scripts, and what it asks for with `crossorigin`). Browsers tell them all that anyway, in another header (Origin), and some, such as the search on SteamDB, refuse to answer without Referer.

## A site's own cookies

Apart from these browser-wide options, each site can be set its own way, from the [site menu](/privacy/site-settings) or Settings > Site settings:

| For a site | What it does |
|---|---|
| **Cookies: Allow** | Kept, as on every site |
| **Cookies: Clear when the browser closes** | Kept only until the browser closes |
| **Cookies: Block** | None kept: some sites won't sign you in |
| **Forget when its tabs close** | Its cookies and data are cleared once none of its tabs is open |
| **Clear all data for this site** | Signs you out now, and deletes what it keeps on this computer |

The site menu says how many cookies a site keeps. Settings > Site settings lists them, each with how long it's kept, to delete one or all. See [Site settings and permissions](/privacy/site-settings#cookies-and-site-data).

## Clearing all cookies

**Settings > Privacy and security > Clear browsing data** clears cookies and other site data for every site, whatever the time range. See [History and clearing data](/browsing/history#clearing-browsing-data).

## What each security level sets

| Option | Maximum | Balanced | Minimum | None |
|---|---|---|---|---|
| Block trackers | On | On | On | Off |
| Remove tracking parameters from addresses | On | On | Off | Off |
| Hide search queries | On | On | Off | Off |
| Ask websites not to track me | On | On | On | Off |
| Delete third-party cookies | On, 2 days | Off | Off | Off |
| Delete first-party cookies | Off | Off | Off | Off |
| Prevent IP address leaks through WebRTC | On | Off | Off | Off |
| Hide Referer from third parties | On | Off | Off | Off |
