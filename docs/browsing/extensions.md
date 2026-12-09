---
description: Extensions in Mosaic Browser - installing from addons.mozilla.org, their buttons, where each may run (private, Tor and sandbox tabs), keeping them off a site, and the extensions page.
---

# Extensions

Mosaic Browser runs Firefox extensions, from [addons.mozilla.org](https://addons.mozilla.org).

## Installing

Go to addons.mozilla.org, find an extension, and add it. **Find more extensions**, on the extensions page, takes you there.

As it's added, the browser asks, beside Firefox's own question about what it may do, **where it may run**: in private tabs, Tor tabs and sandbox tabs (below).

To install from a file, use **Install from file** on the extensions page.

Extensions come only from your profile and the browser itself. Ones another program tries to add through Windows' folders or registry aren't loaded.

## The extensions button

The extensions button, beside the address bar, lists your extensions. Click one to open it. **Manage extensions**, at the bottom, opens the extensions page.

### An extension's own button

Each extension can have a button of its own, with its icon, its badge and its popup:

| Place | Where |
|---|---|
| **Toolbar** | Beside the address bar |
| **Address bar** | Inside the address bar, at its end |
| **Extensions list** | Only in the extensions button's list |

Change it from the extension's row in the list (**Pin to toolbar**, **Pin inside address bar**), from its card on the extensions page (**Its button**), or by right-clicking its button.

In a split, pinned extensions' buttons are on every pane's bar too.

### An extension's right-click menu

Right-click an extension's button, or its row in the list:

- **Pin to toolbar** / **Pin inside address bar**, or unpinning
- **Allow in private tabs**, **Allow in Tor tabs**, **Allow in sandbox tabs**
- **Manage extension**: its card on the extensions page
- **Remove extension**

From the list, the menu opens over the list, which stays open: <kbd>Esc</kbd> puts away only the extension's menu.

### Items in a page's right-click menu

What extensions add to a page's right-click menu is at its bottom, after a divider. An extension with several items has them under its name.

## Where each extension runs

An extension can see and change what you do where it runs. So for each one, you choose:

| | To begin with |
|---|---|
| **Private tabs** (and private windows) | Kept out |
| **Tor tabs** | Kept out |
| **Sandbox tabs** | Allowed |

Change it as the extension is added, on its card (**Where it runs**), or from its button's right-click menu.

Where an extension is kept out:

- It doesn't run on those tabs' pages.
- It doesn't see their tabs or their requests.
- Its blocking rules don't apply there, and it can't read their cookies.
- Its button is dimmed in such a tab, and does nothing: "not allowed in private tabs".

Some extensions say for themselves that they never run in private tabs; their card says "Never in private or Tor tabs: its maker says so."

::: tip Extensions and Tor
An extension you allow in Tor tabs that has a proxy of its own is asked before Tor is, never after. It can't take a Tor tab's requests off Tor.
:::

## Keeping extensions off a site

For a site where no extension should see anything (your bank's, your email's), turn on **Keep extensions off example.com** in the [site menu](/privacy/site-settings#keeping-extensions-off-a-site).

- No extension runs on any of its pages or sees what's on them.
- That includes the extensions Mozilla recommends, which Firefox lets onto its own restricted sites whatever you choose.
- The exception is any extension you let run on restricted sites (next).

### Run on restricted sites

Each extension's card has **Run on restricted sites**: the sites Mozilla keeps extensions off, to keep you safe, and those you keep extensions off yourself. Turn it on only for an extension you trust everywhere, a password manager, say.

## The extensions page

<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd> opens the extensions page, in place of Firefox's add-ons manager. Typing `about:addons` opens it too.

It has two parts: **Your extensions** and **Keyboard shortcuts**.

### Your extensions

Every extension installed, a card each, searchable. Each card has a switch to turn the extension on or off. Open one for:

| | |
|---|---|
| **Its button** | Where it shows: toolbar, address bar, or extensions list |
| **Where it runs** | Private tabs, Tor tabs, sandbox tabs |
| **Run on restricted sites** | |
| **Automatic updates** | **Default** (as the browser updates extensions, every day or so), **On** or **Off**; and **Check now** |
| **What it can do** | Its permissions; and, under "if you allow it", switches for the optional ones |
| **Version**, when it was updated, its author and homepage | |
| **Options** | The extension's own settings |
| **Remove** | Takes it off the browser, with what it keeps |

At the top: **Check for updates** (for all of them), **Install from file**, and **Find more extensions**.

### Notices

A card says when something's wrong with an extension:

| Notice | Meaning |
|---|---|
| **Blocked by Mozilla** | It's known to harm your security or the browser's stability |
| **Mozilla advises against it** | It's known to cause security or stability problems |
| **It couldn't be verified as safe to use** | Turned off, or to be used with care |
| **It doesn't work with this version of the browser** | |
| **Installed for now** | It's gone once the browser closes |

### Keyboard shortcuts

Keys that run an extension's commands, wherever you are in the browser. Click one and press the new keys: <kbd>Ctrl</kbd> or <kbd>Alt</kbd> (and <kbd>Shift</kbd>, if you like) with a key. <kbd>Backspace</kbd> sets none. **Reset** puts back the extension's own.

Keys the browser uses, or another extension has, are refused or flagged.

## Updates

Extensions update themselves from addons.mozilla.org, every day or so. The browser asks addons.mozilla.org for updates to the extensions you have; nothing else is sent. See [What the browser connects to](/privacy/what-is-sent).

## What isn't there

- No add-on recommendations.
- No extensions bundled or added without you.

## Do I need an ad blocker?

No. [Shields](/privacy/shields) block ads and trackers on every site with the same filter lists uBlock Origin uses, uBlock Origin's own included. Running a second ad blocker on top mostly slows pages down.

## Custom panels aren't extensions

A [custom panel](/tabs/custom-panels) in the sidebar is a page you write yourself. It isn't listed among your extensions, and has far fewer powers than one.

## Keys

| Keys | Command |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd> | Extensions |
