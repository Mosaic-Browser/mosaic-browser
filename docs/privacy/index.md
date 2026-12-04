---
description: An overview of Mosaic Browser's privacy and security protections, and exactly what each security level - Maximum, Balanced, Minimum, None - turns on.
---

# Overview and security levels

Mosaic Browser is built on Firefox, and keeps Firefox's protections. On top of them it adds its own: sandboxes, shields, a vault for passwords, and more. This page lists them all, and what each security level sets.

## What protects you

| Protection | What it does | More |
|---|---|---|
| **Sandboxes** | A tab with sign-ins of its own, wiped when it closes | [Sandboxes](/privacy/sandboxes) |
| **Private tabs and windows** | Sandboxes that keep nothing and fill nothing in | [Private tabs and windows](/privacy/private-tabs) |
| **Private tabs with Tor** | Every request through Tor | [Private tabs with Tor](/privacy/tor) |
| **Links from other apps** | Opened signed out, if you choose | [Links from other apps](/privacy/links-from-other-apps) |
| **Shields** | Ads and trackers blocked on every site | [Shields](/privacy/shields) |
| **Filter lists** | 65 lists to choose from, and your own | [Filter lists](/privacy/filter-lists) |
| **Tracking protection** | Trackers, tracking parameters, cookies, WebRTC, Referer | [Tracking protection and cookies](/privacy/tracking-protection) |
| **Fingerprinting protection** | What sites can measure of your computer varies per site | [Fingerprinting protection](/privacy/fingerprinting) |
| **Dangerous sites** | Phishing and malware sites stopped before they load | [Dangerous sites](/privacy/dangerous-sites) |
| **Secure connections** | https always, and secure DNS | [Secure connections and DNS](/privacy/connections) |
| **Each site's settings** | What a site may do, and what it keeps | [Site settings and permissions](/privacy/site-settings) |
| **The vault** | Passwords, addresses and cards, encrypted on this computer | [The vault](/passwords/) |
| **Downloads held back** | Risky files wait for you to keep them | [Downloads](/browsing/downloads#downloads-held-back) |
| **Nothing sent to Mozilla** | No telemetry, studies, crash reports or accounts | [What the browser connects to](/privacy/what-is-sent) |

## Security levels

A security level sets many protections at once. You choose one the [first time the browser starts](/guide/first-start), and can choose another at the top of **Settings > Ad blocking**.

| Level | In short |
|---|---|
| **Maximum** | Every protection on, at its strictest. A few sites may not work properly, and public Wi-Fi sign-in pages won't open. What a new profile starts on. |
| **Balanced** | Ads, trackers and dangerous sites blocked, and secure connections always: everything but what can break sites. |
| **Minimum** | The essentials: dangerous sites stopped, known trackers blocked, secure DNS and fingerprinting protection. Ads aren't blocked. |
| **None** | Every protection you can turn off is off. Not recommended. |

A level isn't a mode of its own. It turns Settings' own switches on or off, so anything it sets can be changed afterwards, one switch at a time.

### What each level sets in Privacy and security

| Setting | Maximum | Balanced | Minimum | None |
|---|---|---|---|---|
| **Block ads and trackers** | On | On | Off | Off |
| **Always use secure connections** | On | On | Off | Off |
| **Check sites with Google Safe Browsing** | On | On | On | Off |
| **Fingerprinting protection** | Strict | Standard | Standard | Off |
| **Secure DNS** | Cloudflare Security | Cloudflare Security | Cloudflare Security | Off |
| **Never fall back to your computer's DNS** | On | Off | Off | — |

### What each level sets in tracking protection

| Option | Maximum | Balanced | Minimum | None |
|---|---|---|---|---|
| **Block trackers** | On | On | On | Off |
| **Remove tracking parameters from addresses** | On | On | Off | Off |
| **Hide search queries** | On | On | Off | Off |
| **Ask websites not to track me** | On | On | On | Off |
| **Delete third-party cookies** | On, after 2 days | Off | Off | Off |
| **Delete first-party cookies** | Off | Off | Off | Off |
| **Prevent IP address leaks through WebRTC** | On | Off | Off | Off |
| **Hide Referer from third parties** | On | Off | Off | Off |

### Which filter lists each level turns on

uBlock Origin's own four lists (**uBlock filters**, **uBlock filters – Privacy**, **uBlock filters – Unbreak** and **uBlock filters – Quick fixes**) stay on at every level. Beyond them:

| Level | Lists on |
|---|---|
| **Maximum** | 28 more: both main ad lists, eight privacy lists, both social lists, eleven annoyance lists, and all five security lists |
| **Balanced** | 15 more: both main ad lists, four privacy lists, four annoyance lists (cookie notices, pop-ups, app banners, ad-blocker warnings), and all five security lists |
| **Minimum** | 7 more: both main ad lists and the five security lists. Ad blocking itself is off, so they aren't used until you turn it on. |
| **None** | No more. Ad blocking is off. |

The full list, with which level turns each on, is on [Filter lists and your own filters](/privacy/filter-lists#the-catalogue).

### What a level doesn't touch

Switching level replaces your choices for everything in the tables above. It leaves:

- Filter lists you added yourself
- Your own filters
- The sites whose cookies are kept
- Each site's own settings

### Switching level

At the top of **Settings > Ad blocking**, choose a level. It asks first ("Switch to Balanced?") and says what it will replace.

## Maximum's side effects

Maximum is the strictest setting of each protection, and a few things follow:

- **Public Wi-Fi sign-in pages won't open.** Secure DNS never falls back to your computer's own DNS, which is what a hotel's or café's sign-in page relies on.
- **A few sites may not work properly**, with third-party cookies deleted after two days, Referer hidden from third parties, and strict fingerprinting protection.
- **You may be signed out** of sites that sign you in through another site's cookies.

Balanced, or turning off the one protection that's in the way, puts each right. [Troubleshooting](/reference/troubleshooting) goes through them.

## Protections that are always on

Some protections have no switch:

- **Third-party cookies and storage are kept apart per site**, so a tracker embedded in two sites can't tell they're the same visitor.
- **Revoked certificates** are checked against lists downloaded in full, so no one is asked about the sites you visit.
- **WebRTC uses only your default network connection.**
- **A frame or picture from another site can't ask for a username and password.**
- **Files on other computers** (`\\server\share`) are never opened.
- **Links are never handed to Windows handlers that have been used to run code.**
- **Extensions come only from your profile and the browser itself**, not ones another program puts in Windows' folders or registry.
- **PDFs' own scripts aren't run.**
- **No more than a site's name is sent to another site** as where you came from, a link followed to it too.
- **Downloads are kept out of Windows' recent files and Jump Lists.**
- **Nothing you type into a page's fields is kept.** Addresses and cards come from the [vault](/passwords/).
- **Protected content (DRM) is off** until you allow it.
- **Nothing about you is sent to Mozilla.**
