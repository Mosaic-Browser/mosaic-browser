---
description: Every setting in Mosaic Browser, section by section - what each does, its choices, what it starts as, and where it's explained.
---

# Every setting

<kbd>Ctrl</kbd>+<kbd>,</kbd> opens Settings. This page lists every setting, in the order Settings has them, with what each starts as where that's fixed, and a link to where it's explained.

## Finding a setting

- **Search settings**, at the top, finds a setting by its name or by what it's about, in every section at once. It finds filter lists by name too, under **Lists found**.
- The sections are listed down the side: General, Tabs and panes, Sidebar, Custom panels, Keyboard shortcuts, Privacy and security, Ad blocking, Site settings, Languages, Downloads, Gaming mode, AI agents, New tab page, About Mosaic Browser.
- A change takes effect at once. There's no Save button, except where a page says so (your own filters, a custom panel's code).

Each [profile](/tabs/profiles) has its own settings.

## General

### Appearance

| Setting | Choices | Starts as |
|---|---|---|
| **Theme** | System · Light · Dark. The browser's look, and the look sites are asked for. | |
| **Accent colour** | Blue · Purple · Pink · Red · Orange · Green · Teal · Graphite · Windows' accent colour · A colour you pick | Blue |

See [Appearance and the toolbar](/browsing/appearance).

### On startup

| Setting | What it does | Starts as |
|---|---|---|
| **Continue where you left off** | The windows and tabs that were open come back, each loading when you go to it | Chosen |
| **Open a new tab page** | Start afresh each time | |

See [Closed tabs and saved sessions](/tabs/sessions).

### Default browser

| Setting | What it does | Starts as |
|---|---|---|
| **Default browser** | Says whether Mosaic Browser opens links from other apps. **Make default** takes you to Windows' own choice. | |
| **Links from other apps** | Where links from your email, chats and other apps open: In a normal tab · In a sandbox · In a private tab · Ask each time | In a normal tab |

See [Links from other apps](/privacy/links-from-other-apps).

### Address bar and search

| Setting | What it does | Starts as |
|---|---|---|
| **Search engine** | Used in the address bar and on the new tab page: Google, Bing, DuckDuckGo, Brave Search | Google |
| **Search suggestions** | What you type in the address bar is sent to the search engine, to suggest searches | On |
| **Complete addresses as you type** | The site you visit most that starts with what you've typed is filled in, ready for <kbd>Enter</kbd>. From your history and bookmarks on this computer: nothing is sent anywhere. | On |

See [The address bar and search](/browsing/address-bar).

### Toolbar

| Setting | What it does | Starts as |
|---|---|---|
| **Always show the downloads button** | Otherwise it shows once you've downloaded something | Off |
| **Show the bookmarks bar** | Under the address bar: what's in your Bookmarks bar folder. In a split, it's put away with the toolbar. | On |
| **Media controls** | Every tab with sound, in every window, in one list: Beside the profile button · In the sidebar · Off | Beside the profile button |
| **Screenshot button** | Off · In the toolbar · In the address bar | Off |
| **Button order** | Drag the buttons beside the address bar to put them in the order you like. **Reset** puts them back. | |

See [Appearance and the toolbar](/browsing/appearance), [Sound and media controls](/tabs/sound-and-media), [Screenshots](/browsing/tools#screenshots).

## Tabs and panes

### Tabs

| Setting | What it does | Starts as |
|---|---|---|
| **Tabs opened from a tab** | Where a link opened in a new tab goes on the tab strip: After it, in the order opened · Right after it, newest first · At the end of the tab strip | After it, in the order opened |
| **Sleeping tabs** | Tabs you haven't looked at for a while hibernate, then sleep, to free memory. Tabs playing sound, and pinned ones, never do. | On |
| **Hibernate after** | Out of sight this long, a tab is frozen and its memory moved to disk. It wakes at once, just as it was. A number from 1 to 9999, in seconds, minutes or hours. | 10 minutes |
| **Sleep after** | Out of sight this long, a tab's page is closed, freeing all its memory. It keeps its history, and loads again when you go back to it. A number and a unit, as for **Hibernate after**. | 2 hours |
| **Keep resting tabs asleep when you go to them** | A hibernating or sleeping tab stays that way, blurred, until you wake it. One you put to rest yourself always does. | Off |
| **Volume step** | How much scrolling the mouse wheel over a tab's sound icon turns its volume: 1, 2, 5, 10, 20 or 25% | 5% |

See [The tab strip](/tabs/tab-strip), [Resting tabs](/tabs/resting-tabs), [Sound and media controls](/tabs/sound-and-media).

### Split panes

| Setting | What it does | Starts as |
|---|---|---|
| **Scrollable tabs in split panes** | A pane's tabs scroll, instead of shrinking to fit | Off |
| **Key for the volume** | With scrollable tabs, the wheel scrolls a pane's tabs; hold this key to turn a tab's volume with it instead: Ctrl · Shift · Alt | Ctrl |
| **Sandbox videos by default in split tabs** | A video going full screen in a split fills only its pane, not the whole screen. Any tab can still be set its own way. | Off |
| **Peek in a split** | A link you peek at in a split opens in a card over the pane it's in, or over the whole split: Over its pane · Over the whole split | Over its pane |

See [Splits](/tabs/splits), [Picture-in-picture and video](/tabs/picture-in-picture), [Peek at a link](/tabs/peek).

## Sidebar

| Setting | What it does | Starts as |
|---|---|---|
| **Show the sidebar** | Off, there's no sidebar at all, nor its button (<kbd>Ctrl</kbd>+<kbd>B</kbd> does nothing), and its sites' pages close. What's in it is kept for when it's on again. | On |
| **Side** | Where its icons are: Left · Right | |
| **Pin its panel** | The page makes room for its panel, which stays, rather than the panel going over the page; and it's out as soon as the sidebar is | Off |
| **Hide its panel when the pointer leaves** | Over the page (not pinned), its panel slides away once the pointer's moved off the sidebar; off, it stays until its icon's clicked again | On |
| **Show at the window's edge** | While it's put away, resting the pointer at that side of the window brings its icons out over the page: Always · In splits · Never | Always |
| **Its button in a split's corner** | A split folds the toolbar away, and the sidebar's button with it: the button sits in the split's top corner. Off, the panes keep their corners. | On |

### Panels

Each of the sidebar's own panels, on or off: **Bookmarks**, **History**, **Downloads**, **Tabs**, **Notes**, and **Gaming mode** (off to begin with).

See [The sidebar](/tabs/sidebar).

## Custom panels

| | |
|---|---|
| **Your panels** | Each panel, with **Edit** and a switch for whether it's in the sidebar |
| **New panel** | From a template (**Blank**, **Scratchpad**), or **From a file** (**Import…** a `.mosaicpanel` someone exported) |

A panel's own page:

| Setting | What it does |
|---|---|
| **Name** | As its icon's hint and its header say |
| **Icon** | An emoji, or a letter or two |
| **When it runs** | **Like a tab** (starts when you open it, and sleeps when unused) or **Keep running** (starts with the browser and never sleeps) |
| **Can read the page you're on** | Its address, title, text and what's selected, in any tab but private tabs. Only for a panel you trust. |
| Its code | HTML, CSS and JavaScript, in an editor |
| **Save**, **Export…**, **Open in the sidebar**, **Delete** | |

See [Custom panels](/tabs/custom-panels).

## Keyboard shortcuts

Every command with its keys, in groups: Tabs and windows · Splits and panes · Private tabs and sandboxes · The page · The browser · More. **Put every shortcut back** undoes every change.

See [Keyboard shortcuts](/reference/keyboard-shortcuts).

## Privacy and security

What these start as depends on the [security level](/privacy/#security-levels) you chose.

### Clear browsing data

| Setting | What it does |
|---|---|
| **Time range** | Last hour · Last 24 hours · Last 7 days · Last 4 weeks · All time. For history and downloads. |
| **Browsing history** | The pages you've been to, what the address bar suggests from them, and older downloads on the downloads list (their files stay) |
| **Download history** | The list of downloads; the files stay where they are |
| **Cookies and other site data** | Signs you out of most sites. All of it, whatever the time range. |
| **Cached images and files** | Frees space. All of it, whatever the time range. |
| **Clear data** | Clears what's ticked |

See [History and clearing data](/browsing/history#clearing-browsing-data).

### Ads and trackers

| Setting | What it does |
|---|---|
| **Block ads and trackers** | On every site, unless you turn it off for one (in the site's menu, at the left of the address bar) |
| **Ad blocking** | Goes to the Ad blocking section |
| **Site settings** | Goes to the Site settings section |

See [Shields](/privacy/shields).

### Security

| Setting | What it does |
|---|---|
| **Always use secure connections** | Sites are opened over https. One that doesn't have it is shown only after a warning. Pages on this computer and your local network aren't affected. |
| **Check sites with Google Safe Browsing** | Adds Google's lists of dangerous sites to the community lists that are always used. Kept on this computer, and updated through Mosaic Browser's proxy, so Google never sees your IP address or the pages you visit. |
| **Fingerprinting protection** | Off · Standard · Strict |
| **Play protected content (DRM)** | Streaming sites like Netflix, Disney+ and Spotify need it. Off (as it starts), nothing is downloaded, and a site that needs it asks first. |

See [Connections](/privacy/connections), [Dangerous sites](/privacy/dangerous-sites), [Fingerprinting](/privacy/fingerprinting).

### Secure DNS

| Setting | What it does |
|---|---|
| The provider | One of 46, in four groups: **Blocks dangerous sites** · **Blocks dangerous sites and adult content** · **Blocks ads and trackers** · **Blocks nothing**. Each can be timed (**Ping**) and checked for DNSSEC. |
| **Another provider** | By its `https://` address: your own at NextDNS or AdGuard DNS, say, or a server you run |
| **Off** | Your computer's own DNS, as your router or network sets it up, in the clear |
| **Never fall back to your computer's DNS** | Strict: nothing loads when the provider can't be reached, public Wi-Fi sign-in pages included |

See [Connections](/privacy/connections#secure-dns).

## Ad blocking

| Setting | What it does |
|---|---|
| **Security level** | Maximum · Balanced · Minimum · None. Sets the filter lists, tracking protection and the protections in Privacy and security all at once. It asks first; you can change any of them after. |
| **Block ads and trackers** | The same switch as in Privacy and security |

### Filter lists

| Setting | What it does | Starts as |
|---|---|---|
| **Update now** | Checks every list for a new version | |
| **Update automatically** | Checks for new versions in the background. Off, the lists are updated only when you press Update now. | On |
| **Update every** | How long between checks, from 5 minutes to 30 days | A day |
| **Search filter lists** | Finds any list by name; **All**, **On** and **Off** narrow what's shown | All |
| The categories | **Ad blocking**, **Privacy**, **Social widgets**, **Annoyances**, **Security**, **Other**, **Language-specific**, **Custom**: each opens its lists, each list with a switch | By security level |
| **Custom** | Lists you add by their `https://` address (**Add list**), and **Your filters**, one to a line (**Save**) | |

See [Filter lists and your own filters](/privacy/filter-lists).

### Tracking protection

| Setting | What it does |
|---|---|
| **Tracking protection** | Turned off, none of the options below is used. Each keeps your choice for when it's on again. |
| **Block trackers** | Firefox's tracking protection: trackers, social media and email trackers, cryptominers and fingerprinters blocked |
| **Remove tracking parameters from addresses** | Takes `utm_source`, `fbclid` and the like off the addresses of the pages you open |
| **Hide search queries** | A site you open from a search engine's results isn't told what you searched for |
| **Ask websites not to track me** | Sends the Global Privacy Control signal |
| **Delete third-party cookies** | Deleted once they're this old, in minutes. 0 blocks third-party cookies altogether. |
| **Delete first-party cookies** | Not recommended. Sites' own cookies deleted once they're this old. 0 blocks all cookies. |
| **Sites whose cookies are kept** | These sites, and the sites pinned to the sidebar, keep their cookies whatever the lifetimes say |
| **Prevent IP address leaks through WebRTC** | Calls aren't offered your computer's local addresses |
| **Hide Referer from third parties** | Other sites a page loads things from aren't told which page you're on |

See [Tracking protection](/privacy/tracking-protection).

## Site settings

| | |
|---|---|
| **Saved sandboxes** | Each, to **Rename** or **Delete** |
| **Sites you've changed something for** | Every site you've allowed, blocked or changed something for, with a summary |

A site's own page:

| Setting | Choices |
|---|---|
| **Block ads and trackers** | Blocked, as on every site · Not blocked on this site |
| **Pop-ups and redirects** | Blocked, as on every site · Allowed |
| **Ask before leaving** | Asks, when a page has something you haven't saved · Doesn't ask |
| **Forget when its tabs close** | Kept, as for every site · Its cookies and data are cleared once none of its tabs is open |
| **Open in** | A normal tab · A sandbox · A private tab |
| **Keep extensions off** | No extension runs on its pages or sees what's in them, but those you let run on restricted sites |
| **Cookies** | Allow · Clear when the browser closes · Block |
| Each permission it asked for | Ask · Allow · Block: Camera, Microphone, Location, Notifications, MIDI devices, Virtual reality, Autoplay, Storage, Screen sharing, Speakers, opening links in another app |
| **Zoom** | Its zoom, with **Reset** |
| **Saved sandboxes for this site** | |
| **Your ad blocking filters** | Yours that name the site, each to **Remove** |
| **Cookies and site data** | Each cookie, by name and how long it's kept, to **Delete**; **Delete all cookies**; **Clear all data for this site** |
| **Reset all for this site** | |

See [Site settings and permissions](/privacy/site-settings).

## Languages

### Display language

| Setting | What it does | Starts as |
|---|---|---|
| **Language** | What Mosaic Browser's menus, settings and messages are in: **Same as Windows**, or one of 26. **Restart now** shows it everywhere. | Same as Windows |

### Spell check

| Setting | What it does | Starts as |
|---|---|---|
| **Check spelling as you type** | Misspelled words are underlined in text boxes; right-click one for suggestions | On |
| **Languages for spell check** | The dictionaries you have, each with a switch. English (United States) comes with the browser; **Add languages…** opens **Add a language**, Mozilla's list of dictionaries to get more from. | |

See [Languages and spell check](/browsing/languages).

## Downloads

| Setting | What it does | Starts as |
|---|---|---|
| **Location** | The folder downloads are saved to: **Open**, **Change…** | Your Downloads folder |
| **Back to the Downloads folder** | **Reset** saves to your own Downloads folder again | |
| **Ask where to save each file** | Instead of saving straight to the location above | Off |
| **Download history** | Everything you've downloaded (<kbd>Ctrl</kbd>+<kbd>J</kbd>) | |

See [Downloads](/browsing/downloads).

## Gaming mode

At the top, what gaming mode is doing now, with **Turn on** or **Turn off**.

| Setting | What it does | Starts as |
|---|---|---|
| **Turn on for full-screen games** | When another program fills the screen for a few seconds, as games do. It turns off once that program closes, or after 10 minutes away from it. | On |

While it's on, and the browser isn't in front:

| Setting | What it does | Starts as |
|---|---|---|
| **Let the game go first** | The browser runs at a lower priority, in Windows' efficiency mode | On |
| **Efficiency mode** | How much of the browser runs at the lowest priority, which Task Manager shows as efficiency mode: Pages only, Whole browser while it's silent, or Whole browser | Pages only |
| **Processor limit** | The most of the processor the browser may use, every core together: No limit, or 5% to 50% | No limit |
| **Memory limit** | Over it, tabs out of sight are put to rest, the longest unused first: No limit, or 1 GB to 16 GB | No limit |
| **Hard memory limit** | Windows holds the browser to the memory limit by moving the rest to disk, tabs in use too. Needs a memory limit | Off |
| **Let the game draw first** | The browser's work on the graphics card waits behind the game's | On |
| **Graphics memory limit** | Over it, tabs out of sight are put to sleep, the longest unused first: No limit, or 0.5 GB to 8 GB | No limit |
| **Frame rate** | How often pages are drawn, at most: As often as the screen, or 30 to 120 FPS | 60 FPS |
| **Download speed** | The most downloads may download at, all together: No limit, or a speed | No limit |
| **Upload speed** | The most pages may upload at, all together: No limit, or a speed | No limit |
| **Button in the tab strip** | While gaming mode is on, left of the media controls: what it's doing, and how much the browser uses | On |
| **Panel in the sidebar** | Turn it on or off, and see how much the browser uses while you play (the same as Settings > Sidebar's **Gaming mode**) | Off |

Under **Programs**, two lists of programs by their file names (*game.exe*), each added to by typing a name and choosing **Add**, or with **Choose a file…**:

| List | What it does |
|---|---|
| **Programs it always turns on for** | Gaming mode turns on as soon as one of these is in front, in a window too, even with **Turn on for full-screen games** off. Each has **Remove** |
| **Programs it doesn't turn on for** | Gaming mode never turns on by itself for these. **Never for** in the gaming button's menu adds to it too. Each has **Turn on for it again** |

See [Gaming mode](/browsing/gaming-mode).

## AI agents

| Setting | What it does | Starts as |
|---|---|---|
| **Let AI agents use the browser** | Claude and other programs that speak MCP can connect, from this computer only, each with a key you give it | Off |
| **Pause agents** | They stay connected, but can't do anything until you turn this off | Off |
| **Port** | Where on this computer they connect, from 1024 to 65535. If you change it, connect them again. | 27615, or the next that's free |

Under **Your agents**, type a name and choose **Add agent**. What connects it is shown once, with its key: for Claude Code, Claude Desktop and other programs, each with **Copy**. Each agent then has:

| Setting | What it does | Starts as |
|---|---|---|
| **What it may do** | **Look** (see your tabs and read them), **Use pages** (also open and close tabs, click, type and fill in forms) or **Everything** (also run scripts, upload files, and use your history, bookmarks, downloads and settings) | Use pages |
| **Only tabs it opens** | It can't see or use your other tabs | Off |
| **New key** | Makes another key, and the old one stops working | |
| **Remove** | It can't connect any more | |

See [AI agents](/browsing/ai-agents).

## New tab page

### Background

| Setting | What it does | Starts as |
|---|---|---|
| **Picture** | The background picture, from your PC or from a link: **Remove**, or **Change on the new tab page** | None |
| **Blur** | Softens the picture behind the clock and shortcuts, from Off to 100% | Off |
| **Frosted panels** | The clock, shortcuts and saved splits on frosted glass, so text stays easy to read | On |
| **Animate as it opens** | The clock, shortcuts and saved splits fade and rise into place when a new tab opens | On |

The rest of the new tab page (its shortcuts, how many to a row, saved splits) is set on the page itself, with **Customize**. See [The new tab page](/browsing/new-tab-page).

## About Mosaic Browser

| | What it does | Starts as |
|---|---|---|
| The version | "Version 1.1.4 · Firefox 162.0.2" | |
| **Check for updates** | Looks for a newer version now. Then **Download**, and **Install and restart**. | |
| **Check for updates on every launch** | Each time Mosaic Browser starts, it looks for a newer version and, if there is one, tells you: in a small popup, or by a button at the top of the window if it's only a hotfix. Off, it checks once a day. See [Updating](/guide/updating#when-it-looks). | On |
| **What's new in each version** | Every version's changes, from Mosaic Browser's releases on GitHub, in English | |

See [Updating](/guide/updating).

## Settings that aren't in Settings

| | Where |
|---|---|
| **Passwords, addresses and cards**: locking, filling, saving, backups, Windows Hello | The Passwords page. See [Passwords](/passwords/). |
| **Extensions**: where each runs, its button, updates | The extensions page (<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd>). See [Extensions](/browsing/extensions). |
| **The new tab page's shortcuts and layout** | **Customize**, on the page |
| **A site's permissions**, as you browse | Its site menu, at the left of the address bar |
| **Profiles** | The profile button. See [Profiles](/tabs/profiles). |

## Firefox's own settings

Mosaic Browser's Settings is its own page, in place of Firefox's. Where Firefox has a setting of its own for something (the theme, how it starts, secure DNS, always using https, where downloads go), Mosaic Browser's setting changes that one, so the two never disagree.

::: warning about:config
Firefox's `about:config` is still there, as in Firefox. Changing things in it can undo protections described in these pages, and some are set again by the browser as it starts. Nothing here needs it.
:::
