---
description: Every filter list in Mosaic Browser's catalogue, which security level turns each on, adding lists of your own, writing your own filters, and how lists update.
---

# Filter lists and your own filters

What [shields](/privacy/shields) block and hide comes from filter lists, kept up to date by the people who make them. **Settings > Ad blocking** has them all in one place.

## The page

- At the top, your [security level](/privacy/#security-levels).
- **Filter lists**: how many rules are in use, **Update now**, and how often to update.
- Eight categories, each with a switch for the whole category and a count of how many of its lists are on ("On: 4 of 8").
- A search box that finds any list by name, and **All**, **On** and **Off** to narrow what's shown.

Open a category for its lists. Each shows:

- What it does
- Its version, when it was updated, and how many filters it has
- Its homepage
- Its tags (*recommended*, *ads*, *privacy*, *annoyances*, *cookies*, *security*, *unbreak*, *problematic* and so on)
- The languages it's for, for a language-specific list
- **Already part of** another list, where a bigger list includes it
- Its own switch

## The catalogue

65 lists. The columns say which [security level](/privacy/#security-levels) turns each on: **Max**imum, **Bal**anced, **Min**imum. uBlock Origin's own four core lists are on at every level, None included.

### Ad blocking

Ads, and the scripts that bring them, blocked or hidden.

| List | What it does | Max | Bal | Min |
|---|---|---|---|---|
| **uBlock filters** | uBlock Origin's own ad rules, with the scriptlets that undo ads and anti-ad-blocking tricks on popular sites | ✓ | ✓ | ✓ |
| **AdGuard Base** | AdGuard's main ad list for English and international sites, in the edition without EasyList | ✓ | ✓ | ✓ |
| **EasyList** | The most widely used ad list, made for English-language sites | ✓ | ✓ | ✓ |
| **AdGuard Mobile Ads** | Ad networks used by mobile apps and mobile sites; of little use on a computer | | | |

### Privacy

Trackers, analytics and tracking parameters, blocked or taken off.

| List | What it does | Max | Bal | Min |
|---|---|---|---|---|
| **uBlock filters – Privacy** | uBlock Origin's own tracker rules, adding to EasyPrivacy | ✓ | ✓ | ✓ |
| **AdGuard Tracking Protection** | Analytics, counters and other trackers that follow what you do across the web | ✓ | ✓ | |
| **AdGuard URL Tracking** | Removes tracking parameters (`utm_source`, `fbclid` and the like) from the addresses of pages and links | ✓ | ✓ | |
| **AdGuard Mail Tracking Protection** | Tracking pixels in emails read in webmail, which tell senders when and where you opened them | ✓ | | |
| **EasyPrivacy** | EasyList's companion for trackers, web bugs and analytics scripts | ✓ | ✓ | |
| **Legitimate URL Shortener** | Trims needless tracking and referral parts off links on thousands of sites | ✓ | | |
| **Block Outsider Intrusion into LAN** | Stops public websites from reaching devices and services on your own network (routers, printers, local servers) | ✓ | ✓ | |
| **Peter Lowe's Blocklist** | A long-kept list of ad, tracking and other unwanted servers, blocked by name | ✓ | | |
| **Fanboy's Anti-Facebook** | Blocks Facebook's tracking on other sites; can break Facebook comments, logins and games there | ✓ | | |

### Social widgets

Like and Share buttons and other social media widgets, which track you too.

| List | What it does | Max | Bal | Min |
|---|---|---|---|---|
| **AdGuard Social Media** | Like and Share buttons and other social media widgets embedded in sites | ✓ | | |
| **Fanboy's Social Blocking** | Social media buttons, widgets, scripts and icons on other sites | ✓ | | |

### Annoyances

Cookie notices, pop-ups, app banners and other clutter that isn't an ad.

| List | What it does | Max | Bal | Min |
|---|---|---|---|---|
| **AdGuard Cookie Notices** | Hides cookie banners and consent pop-ups, or turns them down where that's what makes them go | ✓ | ✓ | |
| **AdGuard Popups** | In-page pop-ups: newsletter sign-ups, notification requests, "before you go" boxes | ✓ | ✓ | |
| **AdGuard Mobile App Banners** | Banners asking you to install a site's app instead | ✓ | ✓ | |
| **AdGuard Other Annoyances** | Other clutter that isn't an ad: sticky headers and videos, "recommended for you" boxes, and the like | ✓ | | |
| **AdGuard Widgets** | Third-party widgets such as chat boxes, support assistants and feedback buttons | ✓ | | |
| **Adblock Warning Removal List** | Removes messages asking you to turn your ad blocker off | ✓ | ✓ | |
| **Fanboy's Annoyances** | Pop-ups, sticky bars, chat and newsletter boxes; also has Fanboy's Social Blocking and EasyList Cookie List in it | ✓ | | |
| **Web Annoyances Ultralist** | Hides floating boxes, pop-overs and other distractions on pages | ✓ | | |
| **EasyList Cookie List** | Hides cookie and privacy notices | ✓ | | |
| **Dandelion Sprout's Annoyances** | A broad annoyances list: pop-ups, cookie notices, clutter, and Dandelion Sprout's URL tidying and anti-malware rules | ✓ | | |
| **Stevo's AI Blocklist** | Hides AI-generated images and AI content farms in search results, and AI prompts and widgets on sites | ✓ | | |
| **uBlock filters – Cookie Notices** | uBlock Origin's own rules for cookie notices, turning them down where it can | | | |

### Security

Sites known for malware, phishing and scams, stopped before they load.

| List | What it does | Max | Bal | Min |
|---|---|---|---|---|
| **Online Malicious URL Blocklist** | Addresses currently spreading malware, from abuse.ch's URLhaus | ✓ | ✓ | ✓ |
| **Phishing URL Blocklist** | Known phishing sites, from PhishTank, OpenPhish and others | ✓ | ✓ | ✓ |
| **Scam Blocklist by DurableNapkin** | Scam shops, fake tech support and other fraud sites | ✓ | ✓ | ✓ |
| **uBlock Origin – Badware risks** | Sites known to push malware, fake updates or scams, with a warning before you go in | ✓ | ✓ | ✓ |
| **Dandelion Sprout's Anti-Malware** | Domains and addresses used in malware chains, unwanted-software nags and some scams | ✓ | ✓ | ✓ |

### Other

Fixes for sites the lists break, and lists for special cases.

| List | What it does | Max | Bal | Min |
|---|---|---|---|---|
| **uBlock filters – Unbreak** | Exceptions that fix sites other lists break | ✓ | ✓ | ✓ |
| **uBlock filters – Quick fixes** | uBlock Origin's fast-moving fixes for sites that changed this week | ✓ | ✓ | ✓ |
| **AdGuard Experimental** | Rules AdGuard is still testing before they go into its main lists; may break sites | | | |
| **Allow search ads and self-promotion** | Lets through ads in search results (Google, Bing, DuckDuckGo, Yahoo) and sites' ads for themselves | | | |

### Language-specific

Lists for sites in a particular language, alongside the main ones. None is turned on by a security level: turn on those for the languages you read.

| Language | Lists |
|---|---|
| Arabic | Liste AR |
| Chinese | AdGuard Chinese (with EasyList China built in), EasyList China |
| Czech and Slovak | EasyList Czech and Slovak |
| Dutch | AdGuard Dutch (with EasyList Dutch built in), EasyList Dutch |
| French | AdGuard French (with Liste FR built in), Liste FR |
| German | AdGuard German (with EasyList Germany built in), EasyList Germany |
| Hebrew | EasyList Hebrew |
| Hindi, Bengali and other languages of India | IndianList |
| Indonesian and Malay | ABPindo |
| Italian | AdGuard Italian, EasyList Italy |
| Japanese | AdGuard Japanese |
| Korean | List-KR Classic |
| Persian | Persian Blocker |
| Polish | AdGuard Polish, Polish Filters |
| Portuguese | AdGuard Spanish/Portuguese, EasyList Portuguese |
| Russian | AdGuard Russian, RU AdList |
| Spanish | AdGuard Spanish/Portuguese, EasyList Spanish |
| Thai | EasyList Thailand |
| Turkish | AdGuard Turkish |
| Ukrainian | AdGuard Ukrainian, RU AdList |
| Vietnamese | ABPVN |

### Custom

Lists you add by their address, and your own filters: below.

::: tip Where a list is part of another
Some lists include others: Fanboy's Annoyances has Fanboy's Social Blocking and EasyList Cookie List in it, AdGuard German has EasyList Germany. Settings marks these **Already part of…**, so you needn't turn on both.
:::

### About AdGuard's lists

AdGuard's lists come as AdGuard's own builds for uBlock-style blockers, so their page-fixing scripts work here.

## Adding a list

Under **Custom**, add any number of filter lists by their address:

1. Paste the list's `https://` address.
2. Choose **Add list**. The browser fetches it, and its filters are in use at once.

Each list you add is named as it names itself, and can be turned off or removed.

What's refused, and why:

| Message | Meaning |
|---|---|
| "A filter list's address starts with https://" | Lists can't be added over http, where anyone along the way could change them |
| "That one's built in already" | It's in the catalogue: turn it on there |
| "You've added that list already" | |
| "That address gives a web page, not a filter list" | Use the list's raw address, not its page on GitHub |
| "There are no filters in it" | |
| "It's too big to be a filter list" | |

## Your own filters

Under **Custom > Your filters**, write filters one to a line, as filter lists write them:

| Filter | What it does |
|---|---|
| `\|\|ads.example.com^` | Blocks a site's requests |
| `example.com##.banner` | Hides what matches on a site |
| `@@\|\|example.com^` | Lets a site's requests through (an exception) |

**Yours come first, so they win over the lists**, exceptions included.

**Save** puts them in use. Settings then says how many filters are in use, and how many lines weren't understood or were the same as another.

Your filters can hold up to a million characters.

What you [block on a page](/privacy/shields#blocking-an-element) (right-click > **Block element…**) is added here, so this is also where to undo it.

### Per site

**Settings > Site settings**, on a site's page, lists your filters that name that site, each marked with what it does (hides what matches, shows what a list hides, blocks requests, lets requests through), and each removable.

## Updating

| Setting | What it does |
|---|---|
| **Update now** | Checks every list that's on for a new version, now |
| **Update automatically** | Checks in the background, as often as you choose. Off, the lists update only when you press **Update now**. |
| **Update every** | How long between checks: from 5 minutes to 30 days. A day, to begin with. |

- **A list that hasn't changed isn't downloaded again.** The browser asks only whether it changed.
- **One that can't be had stays as it was**, and is tried again an hour later.
- **Built-in lists that couldn't be had yet** are tried again every hour; ads are blocked with the rest meanwhile.

Settings shows when the lists were last checked, and how many were updated.

## Categories as a whole

Each category's switch turns all its lists on or off at once. That's the quick way to drop a whole kind of filtering, annoyances say, if it's breaking sites you use.

## What a security level does to your lists

Choosing a [security level](/privacy/#security-levels) replaces which catalogue lists are on. It leaves alone the lists you added and your own filters.
