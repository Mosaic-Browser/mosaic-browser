---
description: How Mosaic Browser stops phishing and malware sites - community lists, Google Safe Browsing through a proxy, the warning pages, and going on anyway.
---

# Dangerous sites

Sites known for phishing, malware and scams are stopped before they load, with a warning page. You can still go on if you know better.

Two sets of lists do this.

## Community lists

Always on, as part of [shields](/privacy/shields): lists of known phishing and malware sites from malware-filter (which gathers OpenPhish, PhishTank, IPThreat and URLhaus), with the Security filter lists you have on.

A site on them is stopped with a **Dangerous site ahead** or **This site may harm your computer** page.

## Google Safe Browsing

On unless you turn it off: **Settings > Privacy and security > Check sites with Google Safe Browsing**. It adds Google's lists of phishing, malware and unwanted software, which catch many more sites than the community lists.

### How it's done without Google seeing you

1. **The lists are kept on your computer.** They aren't lists of addresses, but of short fingerprints of them.
2. **They're updated through Mosaic Browser's proxy server**, hosted by Cloudflare. Google sees the proxy, not you: never your IP address.
3. **An address is checked against them on your computer.** Nothing is sent for the great majority of pages.
4. **Only when an address matches the start of a listed fingerprint** is that short start sent, through the proxy, to make sure. Many different addresses share the same start, so it doesn't say which page you opened.

What the proxy does:

- Passes on only those two kinds of request: list updates, and look-ups of fingerprint starts.
- Keeps nothing about who asks: no logs, and none of your browser's details passed on.
- Holds the key Google needs, so none is in the browser.

Only the pages that go in the address bar, and where they redirect, are checked.

### What isn't checked with Google

**Downloads.** Firefox asks Google about programs it doesn't know; Mosaic Browser never sends anything about a download. Risky downloads are [held back](/browsing/downloads#downloads-held-back) for you to decide instead.

### Google's notice

A page stopped by Google's lists says so, with **Advisory provided by Google** linking to Google's own advisory. Its words are hedged ("suspected", "may"), because no list is perfect: Google can't promise its information is complete and error-free, and safe sites are sometimes flagged by mistake.

## The warning pages

| Page | Means |
|---|---|
| **Dangerous site ahead** | Known for phishing: it may pretend to be a site you trust, to trick you into giving away passwords or card details |
| **This site may harm your computer** | Known for spreading malware |
| **Suspected phishing site ahead** | Flagged by Google Safe Browsing as a likely phishing site |
| **This site may try to install unwanted software** | Flagged as possibly offering programs that change your browser or computer without asking |
| **This site may offer harmful apps** | Flagged as possibly offering apps that steal information or run up charges |
| **This page is blocked by your filter lists** | On a filter list as a site not to open: a scam, malware, or nothing but ads and tracking |
| **This site doesn't offer a secure connection** | It can only be opened over http. See [Secure connections and DNS](/privacy/connections). |

Each page has:

- **Go back to safety**, which is what to do if you're unsure.
- **Details**, saying where the warning comes from.
- A way to **go on to this site anyway**, if you understand the risk.

## Going on anyway

If you go on, the site isn't stopped again until you close the browser.

- In everyday tabs, that holds for the session, for both sets of lists.
- In a [sandbox](/privacy/sandboxes), a private tab or a Tor tab, it holds for that sandbox alone.

It's never written down: the next time the browser starts, the site is stopped again.

::: danger If you didn't expect the warning
A page that looks exactly like your bank's or your email's sign-in can be a copy made to steal your password. If a link in a message brought you to a warning, go back, and reach the real site by typing its address yourself.
:::

## When a list is wrong

Lists can be wrong, and a safe site can be flagged by mistake.

- Go on past the warning, if you're sure.
- A site stopped by **your filter lists** can be let through with an exception of your own (`@@||example.com^`), which wins over the lists. Or turn off the list that names it. See [Filter lists and your own filters](/privacy/filter-lists).

## More protection against bad sites

- **Secure DNS** with Cloudflare Security, the default, also refuses to look up domains known to be malicious. See [Secure connections and DNS](/privacy/connections).
- **Risky downloads are held back** until you keep them. See [Downloads](/browsing/downloads#downloads-held-back).
- **A frame or picture from another site can't ask for a username and password.**
- **Sign-ins aren't filled in on their own**, so a look-alike page doesn't get your password just by loading. See [Filling in and saving](/passwords/filling).
- **Links from other apps can open signed out.** See [Links from other apps](/privacy/links-from-other-apps).

## Turning it off

- Google Safe Browsing: **Settings > Privacy and security > Check sites with Google Safe Browsing**.
- The community lists: turn off the lists under **Security** in Settings > Ad blocking, or shields altogether.

Neither is recommended.
