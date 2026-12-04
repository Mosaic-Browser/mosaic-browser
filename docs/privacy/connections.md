---
description: Secure connections in Mosaic Browser - always https, secure DNS with 46 providers to choose from, strict mode, Ping and DNSSEC checks, and certificates.
---

# Secure connections and DNS

## Always use secure connections

With **Always use secure connections** on (Settings > Privacy and security), sites are opened over https.

A site that doesn't have https, where others on the network could see or change what you send, is shown only after a warning: **This site doesn't offer a secure connection**. From there you can **go on to this site over http**. You won't be asked about that site again until you close the browser.

- **Turned off**, an http site is opened over http without asking.
- **Pages on this computer and your local network** aren't affected: a router's or printer's page, `nas`, `printer.local` and private addresses are left on http.
- **An https address that doesn't answer** isn't quietly tried over plain http in the background.
- **Onion sites** in a [Tor tab](/privacy/tor) count as secure: Tor encrypts them all the way.

### What the address bar shows

The site menu, at the left of the address bar, says how the connection is:

| It says | Meaning |
|---|---|
| **Connection is secure** | What you send this site is private |
| **Connection is not secure** | Don't enter passwords or card details: others could see them |
| **Onion site** | Through Tor, encrypted all the way |
| **Dangerous site** | Known for phishing or malware: it was stopped |
| **A page on this computer**, **A file on this computer** | Served or opened from here |

## Secure DNS

Before your browser can open a site, it has to look up the site's name. Normally that look-up goes to your network's DNS server unencrypted, so your internet provider, or anyone on the same Wi-Fi, can see every site you visit, and can answer falsely.

Secure DNS sends those look-ups encrypted (DNS over HTTPS) to a provider you choose.

To begin with, the provider is **Cloudflare Security**, which also refuses to look up domains known to be malicious.

### Choosing a provider

**Settings > Privacy and security > Secure DNS** lists 46 providers in four groups, by what they block. Each says what it blocks; some also turn on safe search, or tell sites' DNS servers roughly where you are so they can send you to a nearer server.

#### Blocks dangerous sites

| Provider | Blocks |
|---|---|
| **Cloudflare Security** (default) | Malware and phishing sites |
| Quad9 | Malware and phishing sites |
| Quad9 ECS | Malware and phishing sites; tells sites' DNS servers roughly where you are |
| CleanBrowsing Security | Malware and phishing sites |
| Control D Malware | Malware and phishing sites |
| DNS4EU Protective | Malware and phishing sites |
| OpenDNS | Malware and phishing sites |
| CIRA Canadian Shield Protected | Malware and phishing sites |
| SWITCH DNS | Malware and phishing sites, gambling |

#### Blocks dangerous sites and adult content

| Provider | Blocks |
|---|---|
| Cloudflare Family | Malware and phishing sites, adult content |
| AdGuard DNS Family | Malware and phishing sites, adult content, ads and trackers; turns on safe search |
| CleanBrowsing Family | Malware and phishing sites, adult content, sites with mixed content, proxies and VPNs; turns on safe search |
| CleanBrowsing Adult | Malware and phishing sites, adult content; turns on safe search |
| Control D Family Friendly | Malware and phishing sites, adult content, drugs, ads and trackers |
| DNS4EU Child | Malware and phishing sites, adult content, violence, drugs, gambling |
| DNS4EU Child, No Ads | The same, and ads and trackers |
| OpenDNS FamilyShield | Malware and phishing sites, adult content |
| CIRA Canadian Shield Family | Malware and phishing sites, adult content |
| dnsforge Clean | Adult content, gambling, ads and trackers |

#### Blocks ads and trackers

| Provider | Blocks |
|---|---|
| AdGuard DNS | Ads and trackers, malware and phishing sites |
| Control D Ads & Tracking | Ads and trackers, malware and phishing sites |
| Control D Social | Ads and trackers, malware and phishing sites, social media |
| DNS4EU No Ads | Ads and trackers, malware and phishing sites |
| dnsforge | Ads and trackers |
| LibreDNS No Ads | Ads and trackers |

#### Blocks nothing

Cloudflare (1.1.1.1), Google Public DNS, Quad9 Unsecured, AdGuard DNS Non-filtering, Control D Unfiltered, DNS4EU Unfiltered, NextDNS, OpenDNS Sandbox, CIRA Canadian Shield Private, Wikimedia DNS, Hurricane Electric, DNS.SB, Freifunk München, Digitale Gesellschaft, Applied Privacy, CZ.NIC ODVR, UncensoredDNS, LibreDNS, Quad101 (TWNIC), AliDNS and DNSPod.

#### Another provider

Use any provider by its `https://` address: your own configuration at NextDNS or AdGuard DNS, say, or a server you run. Paste the address and choose **Use**.

#### Off

Your computer's own DNS, as your router or network sets it up, in the clear. Use it if you rely on your network's own blocking, or on names only it knows.

### Ping and DNSSEC

Beside each provider:

- **Ping** shows how long it takes to answer a look-up, to help you pick a fast one from where you are.
- **DNSSEC** checks whether it refuses forged answers for names that are signed: **Yes**, **Not always**, **No** or **Unclear**.

Neither is checked until you press it.

### Falling back, and strict mode

Normally, your computer's own DNS is also asked when the provider can't be reached, or says a name doesn't exist. That keeps things working: a hotel's Wi-Fi sign-in page, a name only your office network knows.

**Never fall back to your computer's DNS** (strict mode) turns that off. Then nothing loads when the provider can't answer, public Wi-Fi sign-in pages included.

::: warning Blocking is complete only in strict mode, with many providers
Many blocking providers, Cloudflare and Quad9 among them, block a domain by saying it doesn't exist. Without strict mode, the browser then asks your computer's own DNS, which answers, and the site loads anyway.

Settings marks these providers: "Blocks malware and phishing sites (fully, with strict on)". A provider that instead sends you to a page of its own always blocks.

The **Maximum** security level turns strict mode on. **Balanced** leaves it off, so that public Wi-Fi and local names keep working.
:::

### Coming from an older version

Up to 0.8.11 the default provider was Quad9. A profile from then keeps Quad9: the provider that's asked about every site you visit isn't changed under you.

### From the command palette

The [command palette](/tabs/command-palette) switches between a few providers without opening Settings: type **Secure DNS**.

## Certificates

A site's certificate is what proves it is who it says. If one can't be trusted, the page isn't opened: "The site's security certificate can't be trusted, so the page wasn't opened, to keep your connection safe."

### Revoked certificates

A certificate can be withdrawn before it expires. Whether one was is checked against **lists downloaded in full**, never by asking the certificate's issuer about the one site you're opening. So no one is told which sites you visit, and nothing about a Tor tab's sites goes out around Tor.

## Other connection protections

- **WebRTC uses only your default network connection**, and with **Prevent IP address leaks through WebRTC** on, isn't offered your computer's local addresses. See [Tracking protection and cookies](/privacy/tracking-protection#other).
- **TLS only with safe renegotiation**: a server that can't renegotiate safely isn't connected to.
- **Files on other computers** (`\\server\share`) are never opened by a page.

## Error pages

When a page can't be opened, the browser says why, with **Try again**:

| It says | Usually means |
|---|---|
| The site's address couldn't be found | A typo, or the site is gone. With a blocking DNS provider in strict mode, a blocked site looks like this too. |
| You seem to be offline | No connection |
| The site refused the connection, or cut it off | The site is down for now |
| The site took too long to answer | It's busy, or your connection is slow |
| The site keeps sending the browser somewhere else | Clearing its cookies may help |
| The proxy server isn't answering | Check your proxy settings |
| A secure connection to the site couldn't be made | |
| The site's security certificate can't be trusted | |

## What each security level sets

| Setting | Maximum | Balanced | Minimum | None |
|---|---|---|---|---|
| Always use secure connections | On | On | Off | Off |
| Secure DNS | Cloudflare Security | Cloudflare Security | Cloudflare Security | Off |
| Never fall back to your computer's DNS | On | Off | Off | — |
