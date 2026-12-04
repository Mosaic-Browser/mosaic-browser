---
description: Shields in Mosaic Browser - how ads and trackers are blocked, what else shields do, turning them off for a site, and blocking an element yourself.
---

# Shields: ads and trackers

Shields block ads and trackers on every site. They work from filter lists, the same ones ad blockers such as uBlock Origin use, and you choose which lists.

Shields are on unless you turn them off: for one site, from its site menu, or altogether, in **Settings > Privacy and security > Block ads and trackers**.

## What shields do

| | How |
|---|---|
| **Block ad and tracker requests** | A request a filter list names is never sent |
| **Hide ad leftovers** | The empty boxes and placeholders ads leave on a page are hidden |
| **Take ads out of what a page's scripts read** | uBlock Origin's scripts run in the page itself, before the page's own. That's how YouTube's video ads are blocked. |
| **Hide "we use cookies" notices** | Or turn them down, where that's what makes them go |
| **Strip tracking parameters** | `utm_source`, `fbclid` and the like are taken off addresses |
| **Skip redirect trackers** | A link that goes through a tracker's address first is taken straight to where it leads |
| **Block pop-up ads** | A pop-up a list names is stopped and closed |
| **Stop pages a list says not to open** | Badware and scam pages are stopped with a warning you can go past |
| **Catch trackers under a site's own name** | See [below](#trackers-under-a-site-s-own-name) |

### The kinds of filter shields understand

Shields use Ghostery's ad-blocking engine, which reads uBlock Origin's filter syntax:

- **Network filters**, which block or allow requests.
- **Cosmetic filters**, which hide parts of a page.
- **Procedural filters**, which hide an element by its text, its styles or what it's inside (`:has-text()`, `:upward()`, `:xpath()`, `:matches-css()`, `:matches-attr()`, `:matches-path()`, `:remove()` and the rest the engine takes).
- **Scriptlets**: uBlock Origin's small scripts that undo ads and anti-ad-blocking tricks.
- **Pop-up filters** (`$popup`).
- **`$removeparam`**, which takes tracking parameters off addresses, and **`$csp`** rules.

Not supported: `:min-text-length()`, `:watch-attr()`, and `$popunder`.

## Shields for one site

The [site menu](/privacy/site-settings), at the left of the address bar, has:

- **Block ads and trackers on example.com**: a switch. Off, the menu says "Shields are down here".
- **How many were blocked** on the page.
- **Block an element on this page…**
- **Show the blocked elements again**, if you've blocked some there.

With shields down for a site:

- Its ads and trackers aren't blocked.
- [Fingerprinting](/privacy/fingerprinting) isn't varied there.

**Settings > Site settings** lists every site you've turned them off for, to turn back on.

## Blocking an element

Anything on a page can be hidden from then on.

1. Right-click it and choose **Block element…**. Or use the site menu, or the command palette (**Block an element on this page**).
2. The picker outlines what's under the pointer. Click what to hide.
3. Make the choice **Broader** or **Narrower** with the buttons, or <kbd>↑</kbd> and <kbd>↓</kbd>. The picker says how many like it on the page will be hidden.
4. Press <kbd>Enter</kbd>, or **Block**. <kbd>Esc</kbd> stops without blocking.

It's hidden on that site from then on.

While you pick, the page doesn't see your clicks: clicking a link or a button to choose it doesn't follow or press it.

### Undoing it

What you've blocked is kept among **your own filters**, in Settings > Ad blocking > Custom > Your filters, where each can be removed. The site's page in Settings > Site settings lists those that name it, and the site menu has **Show the blocked elements again**.

### In a private or Tor tab

An element blocked in a private or Tor tab is hidden in that tab alone, until it's closed. It isn't added to your filters. Undo it from the site menu.

## Trackers under a site's own name

A tracker can be given a name on the site you're visiting: `metrics.example.com`, say, which really is a tracking company's server under another name. No list that names the tracker sees it, because the name is the site's.

So a request the lists let through is looked at again by the name its host really has, and blocked if that's a tracker's. uBlock Origin and Brave do the same.

- The real name is kept for a day, separately for each site, sandbox and private window, so a site's next pages aren't held up for it.
- **Not in Tor tabs or through a proxy**, where the name isn't looked up on your computer.

## What's let through on purpose

- **Bot checks.** What sites run to tell a person from a bot (Akamai's, DataDome's and PerimeterX's checks) is let through whatever the lists say. Blocked, those checks lock you out of the site.
- **A YouTube video put in a page** is still told which site it's on, or it won't play.
- **Addresses on your local network** (`nas`, `printer.local`, private addresses) are left on http.
- **Mozilla's fixes for sites** that protections break still apply.

## How the lists are kept safe

Filter lists come from their publishers over https. They aren't signed (no ad blocker's are), so the browser is careful with them:

- **A list that suddenly changes size isn't taken.** One of the catalogue's lists that shrank by half or grew fourfold since last time is refused, unless it has come at that size for three days.
- **The scripts themselves are fixed.** Scriptlets come from a file pinned by its hash, not from the lists. A list can only name which to run.
- **"Trusted" scriptlets run only from uBlock Origin's own lists**, as in uBlock Origin: not from a list you add, nor from your own filters.
- **What a list can do is limited** to blocking, redirecting to those built-in resources, hiding, and adding `$csp` rules.
- **Lists can't be added over http**, where anyone along the way could change them.

## Updating

The lists update on their own, as often as you choose: see [Filter lists and your own filters](/privacy/filter-lists#updating).

## If a site breaks

1. Turn shields off for that site from the site menu, and reload. If that fixes it, a filter was in the way.
2. Turn them on again, and try turning off annoyance lists (cookie notices, pop-ups), the most likely to break a site.
3. Or add an exception of your own: `@@||example.com^` lets a site's requests through.

See [Troubleshooting](/reference/troubleshooting).

## Settings

| Setting | Where |
|---|---|
| **Block ads and trackers** | Settings > Privacy and security |
| **Security level**, **Filter lists**, **Your filters** | Settings > Ad blocking |
| **Tracking protection** | Settings > Ad blocking |
| Per-site shields | The site menu; Settings > Site settings |
