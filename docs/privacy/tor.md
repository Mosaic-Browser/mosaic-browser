---
description: Private tabs with Tor in Mosaic Browser - how they send everything through Tor, onion sites, new circuits, how Tor is confined, and how a Tor tab differs from Tor Browser.
---

# Private tabs with Tor

A private tab with Tor is a [private tab](/privacy/private-tabs) whose every request goes through the Tor network. Sites see a Tor exit's address, not yours; your network and internet provider see that you're using Tor, not what you open.

Tor ships with the browser. There's nothing to install or set up.

## Opening a Tor tab

| How | What you get |
|---|---|
| Right-click the **+** button > **New private tab with Tor** | A Tor tab |
| Right-click a tab > **Open private tab with Tor beside it** | A Tor tab in a pane beside the tab |
| Right-click a link > **Open link in private tab with Tor** | The link in a Tor tab |
| The command palette > **New private window with Tor** | A window whose new tabs all go through Tor |
| The taskbar button's menu | A private tab or window with Tor |
| Type an onion address in any tab | It opens in a new Tor tab |

## How it works

- **Tor starts when you first need it**: as the first Tor tab opens. The tab's new tab page shows how Tor is getting on while it connects.
- **Nothing goes out until Tor is connected.** A page you asked for loads once it is.
- **Everything from the tab goes through Tor**, sites' names included: they're looked up by Tor, not by your computer or your DNS provider.
- **Nothing ever falls back to a direct connection.** A request that can't go through Tor fails; it never goes out directly instead.
- **Each Tor tab is a private sandbox of its own**, on circuits of its own: two Tor tabs don't share sign-ins. (In a private window with Tor, the window's new tabs share one private sandbox, as a private window's do.)
- **Tor stops** 30 seconds after the last Tor tab closes, and with the browser.

## What's taken out of a Tor tab's pages

| | Why |
|---|---|
| **WebRTC** (video calls, peer-to-peer connections) | It could show your real address |
| **Speech recognition** | It would send what you say past Tor |
| **Looking names up ahead of links** | Nothing is asked before you ask |
| **Search suggestions** | What you type isn't sent to a search engine as you type |
| **Links to other apps** | They don't open from Tor tabs: the app would connect without Tor |
| **Torrents** | Everyone sharing a torrent can see your IP address, even through Tor |
| **Media artwork** | Not fetched for the [media controls](/tabs/sound-and-media): it would go past Tor |

Whether a certificate was revoked is checked against lists the browser already has, so nothing about a Tor tab's sites goes out around Tor that way either.

### Translating a page

A page can't be translated in a Tor tab until its language's files are on your computer: they would download without Tor. Translate a page in that language once in an everyday tab, and it works in Tor tabs too.

## Onion sites

Onion sites (addresses ending in `.onion`) can be reached only through Tor.

- **In a Tor tab**, they open as any site does. They open over http unless you type https, because Tor encrypts them all the way. The address bar shows an onion, not "Not secure", and the site menu says "Onion site: through Tor, encrypted all the way".
- **Typed in any other tab**, an onion address opens in a new Tor tab.
- **A link to one in a normal tab** leads to a page saying it's an onion site, with **Open in a private tab with Tor**.

## A new circuit

If a site turns you away (many block some Tor exits) or is slow, ask for another path to it: **New Tor circuit for this tab**, in the tab's right-click menu, the site menu, or the command palette. From then on the tab reaches the site through another exit.

## How Tor is confined

Tor runs as a program of its own, `tor.exe`, started by the browser and locked down:

- It can't read your files.
- It can't reach the browser's memory.
- It writes only its own folder.

"Your files" are those Windows keeps to you alone: your user folder, with your documents and the browser's profile in it. A profile you keep somewhere else, on a second drive, say, is in a folder other programs may read, so the browser has that folder refuse Tor before starting it. A file you keep where every account on the computer may read it is open to any program, this one included.

If Tor can't be started with less access than the browser has, it isn't started at all: the browser says so, rather than run it unconfined. That includes a profile on a drive that can't refuse a program anything, such as a USB stick formatted FAT or exFAT.

Tor picks the port it listens on itself, on this computer only, and tells the browser. No port is picked ahead that another program could take first.

What Tor learns of the network is kept in a `tor` folder in your profile, so it connects faster the next time. Uninstalling with **Also delete my data** deletes it.

## A Tor tab isn't Tor Browser

::: warning Sites can still tell your browser apart
A Tor tab sends everything through Tor, but to a site it looks like Firefox on Windows: its user agent, screen size, fonts and time zone are your computer's. Tor Browser makes all of those the same for everyone who uses it, so its users can't be told apart; a Tor tab doesn't.

[Fingerprinting protection](/privacy/fingerprinting) keeps a site from telling two of your sessions apart, but a site can tell a Mosaic Browser Tor tab from Tor Browser. If your safety depends on not being identified, use Tor Browser.
:::

## Where Tor doesn't work

- **On a network that blocks Tor.** Bridges, which get round such blocks, aren't included.
- **While a proxy setup script is in use** (in Windows' proxy settings, or found automatically). It would see Tor tabs' addresses, and look them up outside Tor, so Tor tabs won't connect. The browser says so.

## Extensions in Tor tabs

Extensions are kept out of Tor tabs unless you allow each one in. One you do allow, with a proxy of its own, is asked before Tor is, never after: its proxy can't take a request off Tor. See [Extensions](/browsing/extensions#where-each-extension-runs).

## Sidebar sites don't go through Tor

Sites pinned to the [sidebar](/tabs/sidebar) don't go through Tor, and aren't private: they use your everyday sign-ins.

## The Tor that ships with the browser

It's the Tor Project's own `tor.exe`, unchanged, from its Tor Expert Bundle for Windows. Its signature is checked before it's built in. Its license and where its source is are in `tor\docs`, in the folder the browser is installed in. See [Licenses](/reference/licenses).
