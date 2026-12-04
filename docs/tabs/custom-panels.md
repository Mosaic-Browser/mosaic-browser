---
description: Custom panels in Mosaic Browser - your own pages in the sidebar, written in HTML, CSS and JavaScript, with the panel API, what a panel can and can't do, and exporting and importing.
---

# Custom panels

A custom panel is a page of your own in the [sidebar](/tabs/sidebar), written in HTML, CSS and JavaScript. A scratchpad, a timer, a to-do list, a dashboard that reads the page you're on: anything a small web page can be.

Panels are made and edited in **Settings > Custom panels**.

## Making a panel

Under **New panel**, start from a template, and choose **Make**:

| Template | What you get |
|---|---|
| **Blank** | A page to make your own |
| **Scratchpad** | Notes kept as you type |

Or bring in a panel someone exported: **From a file > Import…** (a `.mosaicpanel` file).

Each panel gets an icon in the sidebar, beside the pinned sites.

## A panel's settings

| Setting | What it is |
|---|---|
| **Name** | What its icon's hint and its header say |
| **Icon** | An emoji, or a letter or two |
| **When it runs** | **Like a tab** or **Keep running** (below) |
| **Can read the page you're on** | Lets it use `mosaic.currentPage()` (below). Only for a panel you trust. |

Then its **HTML**, **CSS** and **JavaScript**, each in its own editor. **Save** saves it: the panel is loaded again wherever it's open.

Each of the three can hold up to a million characters.

### When it runs

| | How it runs |
|---|---|
| **Like a tab** | Starts when you open it, and sleeps when unused for as long as a background tab does |
| **Keep running** | Starts with the browser and never sleeps: its timers and connections go on while it's closed |

A panel that keeps running is **one page for all your windows**. Open it in another window and it moves there, still running. A window it isn't in says "This panel is open in another window, still running", with **Show it here** to bring it over.

## The editor

The code is written in a code editor, with:

- Syntax highlighting, line numbers and bracket matching
- Find and replace (<kbd>Ctrl</kbd>+<kbd>F</kbd>)
- <kbd>Tab</kbd> to indent
- <kbd>Ctrl</kbd>+<kbd>/</kbd> to comment a line out
- <kbd>Ctrl</kbd>+<kbd>S</kbd> to save

Leaving a panel with changes not saved asks first.

## Writing a panel

Write a whole page, or just what goes in it. Its CSS and JavaScript are added either way.

```html
<h1>Hello</h1>
<p id="clock"></p>
```

```js
const clock = document.getElementById('clock');
setInterval(() => {
  clock.textContent = new Date().toLocaleTimeString();
}, 1000);
```

### Rules for scripts

- **Scripts written in the page run**, as well as the JavaScript box's.
- **Inline handlers don't.** Attributes like `onclick="…"` aren't run: use `addEventListener` instead.
- **Scripts can come from https sites** the page names in a `<script src>`, or that an `import` names: up to 30 sites.
- A panel that **can read the page you're on** runs only its own scripts: no `eval`.

### A number on its icon

A number in brackets at the start of the panel's title shows on its icon, as a badge:

```js
document.title = '(3) Inbox';
```

### Notifications

A panel can show notifications with `browser.notifications`:

```js
browser.notifications.create({
  type: 'basic',
  title: 'Tea',
  message: 'It has steeped.',
});
```

### Saving things

What a panel stores (with `localStorage` or IndexedDB) is its own:

- No site, no file opened from the computer, and no other panel can read it.
- It stays through restarts, and through [clearing browsing data](/browsing/history#clearing-browsing-data).
- It's deleted only when you delete the panel.

## The panel API

Every panel's page has a `mosaic` object, there before the panel's own scripts run.

### `mosaic.openTab(url, options)`

Opens a tab.

```js
await mosaic.openTab('https://example.com');
await mosaic.openTab('https://example.com', { background: true });
```

| Option | Meaning |
|---|---|
| `background` | `true` opens the tab without going to it. `false` to begin with. |

### `mosaic.canReadPages`

`true` if the panel is let read the page you're on, `false` otherwise.

### `mosaic.currentPage()`

For a panel that **can read the page you're on**. Gives the page in front in the panel's window:

```js
const page = await mosaic.currentPage();
// { url, title, text, selection }
```

| Field | What it is |
|---|---|
| `url` | The page's address |
| `title` | Its title |
| `text` | Its text |
| `selection` | What's selected in it |

- For a page that can't be read (one of the browser's own pages), `text` and `selection` are `null`.
- For a **private or Tor tab**, the whole result is `null`. A panel never sees those.
- Without the permission, it throws.

### `mosaic.onPageChange(callback)`

For a panel that can read the page you're on. Calls `callback` when another tab comes to the front in the panel's window, or when that tab goes somewhere else. It returns a function that stops it.

```js
const stop = mosaic.onPageChange(async () => {
  const page = await mosaic.currentPage();
  show(page);
});

// later
stop();
```

The page in front is looked at about once a second.

### A panel that summarises the page

```html
<h2 id="title"></h2>
<p id="count"></p>
```

```js
async function show() {
  const page = await mosaic.currentPage();
  const title = document.getElementById('title');
  const count = document.getElementById('count');
  if (!page) {
    title.textContent = 'A private tab';
    count.textContent = '';
    return;
  }
  title.textContent = page.title;
  const words = page.text ? page.text.split(/\s+/).filter(Boolean).length : 0;
  count.textContent = words + ' words';
}

show();
mosaic.onPageChange(show);
```

Turn on **Can read the page you're on** for it to work.

## What a panel can and can't do

A panel is a page with an origin of its own, started by the browser. It isn't listed among your extensions.

| A panel can | A panel can't |
|---|---|
| Keep its own data | Read another panel's data, a site's, or a file's |
| Open a tab | Close, move or change your tabs |
| Show notifications | Change a page, or run anything in one |
| Fetch from sites that allow it, as any page does | See a private or Tor tab, ever |
| Read the page in front, if you let it | Read any page without that permission |

A panel that reads pages doesn't reach into them itself. The browser reads the page for it, after checking that it's that panel and that you let it. The panel has no permission for any site or tab.

::: warning Only let a panel you trust read pages
A panel that can read the page you're on sees its address, title, text and selection, on every tab but private and Tor ones: your email, your bank. Turn it on only for code you wrote or have read.
:::

## Exporting and importing

**Export…** saves a panel as a `.mosaicpanel` file: its code, how it runs, and whether it reads pages. The file can be imported in Settings > Custom panels, on this computer or another.

**Import…** makes a new panel from such a file. An imported panel:

- Is never let read pages until you turn that on yourself. If the file asks for it, the import says so.
- Runs like a tab until you choose **Keep running**.

A file from a newer Mosaic Browser than yours may not import; it says so.

## Deleting a panel

**Delete** removes the panel **and what it kept**. It asks first.

## From the sidebar

Right-click a panel's icon:

| Item | What it does |
|---|---|
| **Open** | Shows it |
| **Reload** | Starts it afresh |
| **Keep running while the browser is open** | Switches how it runs |
| **Open in a new tab** | Opens the panel as a tab |
| **Edit in Settings…** | Opens its editor |
| **Rename…** | Gives it another name |
| **Remove from sidebar** | Takes its icon away. The panel stays in Settings, where **In the sidebar** puts it back. |

## Limits

- A million characters in each of a panel's HTML, CSS and JavaScript.
- The sidebar holds a set number of sites and panels; when it's full, delete a panel or unpin a site.
