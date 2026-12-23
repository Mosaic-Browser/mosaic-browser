---
description: Fixing common problems in Mosaic Browser - sites that break, public Wi-Fi sign-in pages, video that won't play, being signed out, Tor, torrents, passwords, updates and installing.
---

# Troubleshooting

Find what's wrong below. If it isn't here, see [Known limits](/reference/known-limits), or [report it](#reporting-a-problem).

## A site doesn't work properly

Most often, a protection is blocking something the site needs. Try these in order, reloading after each:

| Try | How |
|---|---|
| 1. **Put shields down for the site** | The site menu (at the left of the address bar) > the shields switch. See [Shields for one site](/privacy/shields#shields-for-one-site). |
| 2. **Fingerprinting protection: Standard** | Settings > Privacy and security. Strict can break a few sites. See [Fingerprinting](/privacy/fingerprinting#if-a-site-breaks). |
| 3. **Hide Referer from third parties: off** | Settings > Ad blocking > Tracking protection > Other. A few sites need it. |
| 4. **Keep extensions out of it** | An extension may be the cause: turn extensions off one at a time on the extensions page. |
| 5. **Choose Balanced** | Settings > Ad blocking > Security level. Maximum is the strictest. |

To find out whether it's your settings at all, open the site in **a new [profile](/tabs/profiles)**: a new profile starts with nothing changed, and you choose its security level as it starts.

::: tip Tell the list's makers
If a filter list breaks a site, the list's own makers want to know: each list's **Homepage** is beside it in Settings > Ad blocking.
:::

## A site keeps saying I'm a robot

- Set **Fingerprinting protection** to **Standard**, if it's on Strict.
- Put shields down for the site while you get through its check.
- A secure DNS provider that blocks things can get in the way of a check's own servers: try another provider (Settings > Privacy and security > Secure DNS).
- In a [Tor tab](/privacy/tor), many sites challenge everyone who comes through Tor. That's the site's choice.

## Public Wi-Fi's sign-in page doesn't open

Hotels', cafés' and airports' sign-in pages rely on your computer's own DNS, which strict secure DNS never uses.

1. Settings > Privacy and security > Secure DNS: turn off **Never fall back to your computer's DNS**.
2. Sign in to the Wi-Fi.
3. Turn it back on.

At **Balanced**, it's off already. See [Falling back, and strict mode](/privacy/connections#falling-back-and-strict-mode).

## Nothing loads at all

- **Are you online?** Try another program.
- **Secure DNS can't be reached.** With **Never fall back to your computer's DNS** on, nothing loads while the provider is unreachable. Choose another provider, or turn strict off. **Ping** beside a provider shows whether it answers.
- **A VPN or proxy** may be blocking the provider.

## One site says it can't be found

Your secure DNS provider may block it: the ones under **Blocks dangerous sites**, **Blocks dangerous sites and adult content** and **Blocks ads and trackers** refuse to look some sites up. Try a provider under **Blocks nothing**. See [Choosing a provider](/privacy/connections#choosing-a-provider).

## A warning page stopped me

| The page says | What it is |
|---|---|
| **Dangerous site ahead**, or **This site may harm your computer** | It's on a list of phishing or malware sites. **Go back to safety** leaves. See [Dangerous sites](/privacy/dangerous-sites#going-on-anyway) for going on anyway, and for when a list is wrong. |
| **This site doesn't offer a secure connection** | It has no https. You can go on to it over http, where others on the network could see or change what you send. |
| **This page is blocked by your filter lists** | A filter list, or a filter of your own, blocks the whole page. You can go on to it, or take the filter out. |
| **Can't open this page** | The page couldn't be loaded: the reason is on the page. See [Connections](/privacy/connections#error-pages). |

## Netflix, Disney+ or Spotify won't play

Protected video needs DRM, which is off until you allow it. The site asks the first time: choose **Allow protected content**. Or turn on **Play protected content (DRM)** in Settings > Privacy and security, and reload.

## I keep getting signed out

| Check | Where |
|---|---|
| **Delete first-party cookies** is set | Settings > Ad blocking > Tracking protection > Cookies. Not recommended: it signs you out as cookies go. |
| **Delete third-party cookies** is short, or 0 | The same place. Some sign-ins that carry from one site to another need third-party cookies. |
| The site is set to **Forget when its tabs close**, or its cookies to **Clear when the browser closes** | Settings > Site settings > the site |
| You're in a **sandbox** or **private tab** | They keep sign-ins only until they close. See [Sandboxes](/privacy/sandboxes). |

To keep one site signed in whatever the lifetimes say, add it to **Sites whose cookies are kept** (Settings > Ad blocking > Tracking protection > Cookies). See [Tracking protection](/privacy/tracking-protection).

## "Sign in with Google" doesn't carry over to another site

A sign-in that carries from one site to another relies on third-party cookies. If **Delete third-party cookies** is 0, they're blocked altogether; give it a lifetime instead, or sign in on the site directly.

## Ads still show

- **Are shields up?** The site menu shows whether ads and trackers are blocked on this site.
- **Update the lists**: Settings > Ad blocking > **Update now**.
- **Turn on more lists**: the Annoyances, Social widgets and Language-specific categories have lists that are off at lower security levels. See [Filter lists](/privacy/filter-lists).
- **Block it yourself**: right-click what's left > **Block element…** See [Blocking an element](/privacy/shields#blocking-an-element).
- "Some of the built-in lists couldn't be had yet": the browser tries again every hour, and blocks with the rest meanwhile.

## A link from my email opened signed out

Links from other apps can be set to open in a sandbox or a private tab, where you aren't signed in. A link that needs your sign-in (a password reset) won't work there: **the tab's right-click menu opens it in a normal tab**. To change where they open: Settings > General > Default browser > **Links from other apps**. See [Links from other apps](/privacy/links-from-other-apps).

## Tabs reload when I go back to them

Tabs you haven't looked at for a while [rest](/tabs/resting-tabs) to free memory: they hibernate, then sleep, and a sleeping tab loads again when you go to it.

- Make **Sleep after** longer, or turn **Sleeping tabs** off: Settings > Tabs and panes.
- **Pin** a tab you never want to rest. Pinned tabs, and tabs playing sound, never do.

## A keyboard shortcut does nothing

- **The page took it.** Pages get most keys first. For the palette, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> always works. See [Keys a page gets first](/reference/keyboard-shortcuts#keys-a-page-gets-first).
- **It was changed.** Settings > Keyboard shortcuts shows each command's keys; **Put every shortcut back** undoes every change.
- **<kbd>Ctrl</kbd>+<kbd>B</kbd> does nothing**: the sidebar is turned off. Settings > Sidebar > **Show the sidebar**.

## The sidebar is gone

Settings > Sidebar > **Show the sidebar**. With it off there's no sidebar, no button, and <kbd>Ctrl</kbd>+<kbd>B</kbd> does nothing. What was in it is kept.

## An extension doesn't work in a private tab

Extensions are kept out of private and Tor tabs until you allow each one: its card on the extensions page > **Where it runs**. Some extensions never run in private tabs, by their makers' choice. See [Where each extension runs](/browsing/extensions#where-each-extension-runs).

## A download is waiting, or was blocked

- **"This type of file can harm your computer"**, or **"Downloaded insecurely"**: it's [held back](/browsing/downloads#downloads-held-back) until you choose **Keep** or **Delete**.
- **"Blocked: the page tried to download several files"**: **Download anyway** lets it through.
- **A network share can't be chosen** as the downloads folder: choose a folder on this computer, or a share with a drive letter.

## Video calls don't connect

- **Prevent IP address leaks through WebRTC** can make some calls connect less easily: Settings > Ad blocking > Tracking protection > Other.
- Calls don't work in [Tor tabs](/privacy/tor): WebRTC is off there.
- Check what the site may use: its site menu > Camera, Microphone.

## Tor tabs don't connect

| The browser says | What to do |
|---|---|
| **Starting Tor**, and it never finishes | Your network may block Tor. Bridges aren't included. Try another network. |
| **Tor tabs can't connect while a proxy setup script is in use** | A proxy script is set in Windows' proxy settings, or found automatically. It would see Tor tabs' addresses, so they don't connect. Turn it off in Windows' Settings > Network & internet > Proxy. |
| **Tor couldn't be started with less access than the browser has** | Tor is never run unconfined. Restart the browser. If your profile is on a drive formatted FAT or exFAT (many USB sticks are), that's why: such a drive can't keep a program out of a folder, so keep the profile on an NTFS drive. Otherwise, if it keeps happening, [report it](#reporting-a-problem). |
| **Tor stopped** | Open a new Tor tab to start it again |
| **Tor isn't part of this build** | Install Mosaic Browser again |

See [Where Tor doesn't work](/privacy/tor#where-tor-doesn-t-work).

## Torrents don't start

See [If torrents don't work](/browsing/torrents#if-torrents-don-t-work). In short: torrents never start from private or Tor tabs; a torrent stuck at **finding peers…** has no one sharing it, or your network blocks BitTorrent.

## Passwords

| Problem | What to do |
|---|---|
| **I forgot my primary password** | Use your recovery key, if you made one. Without either, the vault can't be opened by anyone. See [If you've forgotten your primary password](/passwords/unlocking#if-you-ve-forgotten-your-primary-password). |
| **Windows Hello stopped unlocking** | It turns itself off when the vault's key changes. Unlock with your primary password and turn it on again. See [When it turns itself off](/passwords/unlocking#when-it-turns-itself-off). |
| **It keeps asking me to unlock** | Change when it locks: the Passwords page > Settings. See [When it locks](/passwords/unlocking#when-it-locks). |
| **It doesn't offer to fill** | Private and Tor tabs fill nothing in. Elsewhere, click the sign-in field for the site's sign-ins. See [Filling in](/passwords/filling). |

## Updating

| Settings > About says | What to do |
|---|---|
| **Close your other profiles first** | The update can't replace the browser while another profile's windows are open. Close them, then **Install and restart** again. |
| **Version … wasn't installed**: the download didn't match the release's checksum | It was deleted, and will be tried again later. Nothing was installed. |
| **Version … wasn't offered**: the release isn't signed with Mosaic Browser's key | Nothing was downloaded. It checks again later. |
| **Version … is out, but can't be installed from here** | Get it from the [releases page](https://github.com/Mosaic-Browser/mosaic-browser/releases), and run the installer over your copy. |
| **Couldn't check for updates** | You may be offline; it tries again later. |

You can always update by hand: download the new installer and run it. It offers **Update**, and keeps your profile. See [Updating](/guide/updating).

## Installing

| Problem | What to do |
|---|---|
| **"Windows protected your PC"** | The installer isn't code-signed yet. **More info** > **Run anyway**. First [check the download](/guide/verifying-downloads), if you like. |
| **Windows asks for an administrator's permission** | Installing in Program Files needs it. Or choose a folder of your own under **Options**. |
| **The installer is blocked outright** | Smart App Control (on some Windows 11 computers) can block programs that aren't signed. See [Known limits](/reference/known-limits#not-code-signed). |

See [Installing](/guide/installing).

## Something reads wrong in my language

The translations haven't been reviewed by native speakers yet. [Open an issue](https://github.com/Mosaic-Browser/mosaic-browser/issues) saying where, and what it should say. Meanwhile you can switch to English: Settings > Languages > Language.

## Starting afresh

To see whether a problem comes from something you've set:

1. **Make a new profile** (the profile button > **Add profile**). It starts with nothing changed.
2. If the problem is gone there, it's a setting, an extension or a filter in your own profile.

Your own profile isn't touched by this, and the new one can be deleted afterwards.

## Reporting a problem

A security problem is better reported privately: [how](https://github.com/Mosaic-Browser/mosaic-browser/blob/master/SECURITY.md).

[Open an issue](https://github.com/Mosaic-Browser/mosaic-browser/issues) on GitHub. It helps to say:

- **The version**: Settings > About ("Version 1.1.3 · Firefox 162.0.2").
- **Your Windows version.**
- **What you did, what you expected, and what happened**, step by step.
- **The site**, if it's about one, and whether it works with shields down.
- **Your security level.**

::: warning Issues are public
Don't post passwords, recovery keys, or addresses of pages that are private to you.
:::
