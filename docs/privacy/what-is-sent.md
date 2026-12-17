---
description: Everything Mosaic Browser connects to by itself, what each connection sends, and what it never sends - no telemetry, no accounts, no sync server.
---

# What the browser connects to

A browser connects to the sites you open. This page is about everything else: what Mosaic Browser connects to by itself, what each of those connections carries, and how to turn each off.

## What's never sent

**Nothing about you is sent to Mozilla, or to the project:**

- No telemetry, usage reports or health reports
- No studies, and no settings changed from afar
- No crash reports
- No ping from the installer or the uninstaller
- No Firefox account, none of Mozilla's sync, no email masks

**Nothing of Mozilla's own is offered or fetched for it:**

- No sponsored tiles, sponsored suggestions or stories
- No Pocket, no add-on recommendations, no promotions
- No AI chat, and no AI previews of links
- No weather forecast for the new tab page
- No look-up of your country
- No daily check for updates to Firefox's own built-in add-ons

**The project has no server that knows you.** There are no accounts. Updates come from GitHub, and the one server the project runs (the Safe Browsing proxy, below) keeps no logs.

**Your passwords, addresses and cards never leave your computer through the browser.** There's no cloud of the project's: see [The vault](/passwords/). [Sync](/passwords/sync), if you turn it on, makes no connection either: the browser writes encrypted files into a folder you choose, and whatever you use to carry that folder to your other computers does the sending.

## What the browser connects to

### Always

| Connects to | For | What's sent | Turn it off |
|---|---|---|---|
| **Your secure DNS provider** (Cloudflare Security, to begin with) | Looking up the name of every site you open | The site's name, encrypted | Settings > Privacy and security > Secure DNS: choose another, or **Off** |
| **GitHub** | Looking for a newer release, 30 seconds after the browser starts and once a day | An anonymous request for the project's latest release: no sign-in, no cookies | The check on every launch: Settings > About. The daily check can't be turned off. |
| **Filter lists' publishers** (GitHub, AdGuard, EasyList and others) | Updating the filter lists that are on, and fetching the scriptlets they call on (one file, from GitHub, checked against its hash) | A request for each list, only if it changed | Settings > Ad blocking > **Update automatically** |
| **Mosaic Browser's Safe Browsing proxy** (hosted by Cloudflare) | Updating Google's lists of dangerous sites, and checking a possible match | List versions; and, for a possible match, the short start of an address's fingerprint | Settings > Privacy and security > **Check sites with Google Safe Browsing** |
| **Mozilla's servers** | Firefox's own lists, the same for everyone: revoked certificates, blocked add-ons, and its fixes for sites | A request for the lists | Not offered |
| **addons.mozilla.org** | Updates to the extensions you've installed | Which extensions, and their versions | Each extension's card: automatic updates |

### Once, on a profile's first start

| Connects to | For | What's sent |
|---|---|---|
| **Google, Bing, DuckDuckGo and Brave Search** | Each search engine's logo, to show in the address bar | One anonymous request each: no cookies, and not saying where it came from. The logos are kept after. |

### As you use a feature

| Connects to | When | What's sent | Turn it off |
|---|---|---|---|
| **Your search engine** | As you type in the address bar, for search suggestions | What you've typed so far. Never in a private or Tor tab. | Settings > General > **Search suggestions** |
| **The sites on your new tab page** | To fetch each shortcut's large icon | A request to the site itself, without your cookies | Remove the shortcut |
| **A site's artwork address** | For the [media controls](/tabs/sound-and-media), while a tab plays | A request without your cookies; kept only in memory. Never for a Tor tab. | Settings > General > Media controls: **Off** |
| **Mozilla** | Translating a page: the language's files are downloaded once. The translating itself happens on your computer. | A request for the language files | Don't translate |
| **addons.mozilla.org** | Adding a spell-check dictionary, or installing an extension | A request for it | |
| **A DNS provider** | Pressing **Ping** or **DNSSEC** beside it in Settings | A test look-up | Don't press it |
| **GitHub** | Scrolling to **What's new in each version** in Settings > About | An anonymous request for the release notes | |
| **The Tor network** | While a [Tor tab](/privacy/tor) is open | Everything that tab does | Don't open Tor tabs |
| **Torrent trackers and peers** | While a [torrent](/browsing/torrents) downloads or seeds | Your IP address, as with any torrent program | Stop the torrent |
| **Google (Widevine) and Cisco (OpenH264)** | Only after you allow protected content | A download of the component | Settings > Privacy and security > **Play protected content (DRM)** |
| **A background picture's address** | Once, when you set your new tab page's picture from a link | A request for the picture, with nothing of yours. The picture is kept after. | Use a file, or none |

## What sites are told about you

Beyond what you type into them:

| | What a site learns |
|---|---|
| **Your IP address** | Always, unless you use a [Tor tab](/privacy/tor) or a VPN |
| **Your browser** | Firefox on Windows. Mosaic Browser doesn't announce itself. |
| **Where you came from** | No more than the site's name, even when you follow a link. With **Hide Referer from third parties**, embedded sites aren't told which page you're on. |
| **What you searched for** | Not told to the site you open from a search, with **Hide search queries** on |
| **That you'd rather not be tracked** | The Global Privacy Control signal, with **Ask websites not to track me** on |
| **Your fingerprint** | [Varied per site](/privacy/fingerprinting), so it can't follow you |
| **Your cookies** | A site's own. Third-party cookies are kept apart per site. |

## Things Firefox sends that Mosaic Browser doesn't

| Firefox | Mosaic Browser |
|---|---|
| Asks Google about programs you download that it doesn't know | Never sends anything about a download |
| Asks a certificate's issuer whether it was revoked (OCSP) | Uses lists downloaded in full; asks no one |
| Keeps a connection to Mozilla open for push notifications | No push service: a site notifies only while it's open in a tab |
| Looks up your country, for its search engines | Doesn't |
| Tells Windows' text services the address of the page you type into | Doesn't |
| Sends Do Not Track, if turned on | Sends Global Privacy Control instead |

## Your data stays on this computer

History, bookmarks, cookies, settings, notes, the vault: all in your profile's folder, on this computer. None of it is uploaded anywhere by the browser.

One thing to know: if you save a backup or an export **into a folder that something else syncs** (OneDrive, say), that program uploads it. A vault backup is encrypted; a CSV export of your passwords isn't. The same goes for the folder you choose for [sync](/passwords/sync), whose files are encrypted. See [Your data on this computer](/reference/your-data).
