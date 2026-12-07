---
description: Mosaic Browser's page tools - screenshots, reader view, translating a page on your computer, zoom, printing, PDFs, page source, the task manager and developer tools.
---

# Screenshots and other tools

Tools for the page you're on. Each is also in the [command palette](/tabs/command-palette) (<kbd>Ctrl</kbd>+<kbd>K</kbd>).

## Screenshots

<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> takes a screenshot of the page: **an area, the visible part, or the whole page**.

1. Press <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd>. The page dims.
2. Choose what to capture:
   - **Drag** over an area, or click a part of the page to take just that. Drag the area's edges to adjust it.
   - Or take **the visible part**, or **the whole page**, top to bottom, with the buttons that show.
3. **Copy** it to the clipboard, or **download** it as a picture to your downloads folder.

<kbd>Esc</kbd> leaves without taking one.

In a [split](/tabs/splits), the screenshot is of the pane you're in.

### The screenshot button

A button for it can sit on the toolbar or in the address bar. It's off to begin with.

**Settings > General > Toolbar > Screenshot button**:

| Choice | Where it is |
|---|---|
| **Off** | Nowhere. <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> and the palette still take one. |
| **In the toolbar** | Among the toolbar's buttons, and on each split pane's bar |
| **In the address bar** | At the address bar's end |

Right-click the button to move it to the other place, or take it away.

### What can be captured

A screenshot can be taken of web pages, files on your computer and the browser's own pages.

## Reader view

<kbd>F9</kbd> shows a page as plain text and pictures, without its clutter: reader view.

- Its button is in the address bar **while a page can be read so** (an article, mostly).
- <kbd>F9</kbd> again, or the button (**Close reader view**), goes back to the page.
- It's Firefox's reader view, with its own controls beside the text: the text's size and font, the colours, and reading aloud.

## Translating a page

Pages are translated **on your computer**. What's on the page is never sent to a translation service.

A translate button shows in the address bar while a page is in a language other than yours:

| The menu says | |
|---|---|
| **This page is in French** | The language it found |
| **Translate to English** | Translates the page, into your language |

Once translated:

| | |
|---|---|
| **Translated from French to English** | |
| **Show the original** | Puts the page back |

The command palette has it too: **Translate this page**.

### What's downloaded

The first time you translate from a language, its language files are downloaded from Mozilla, once. After that, pages in that language are translated without anything being downloaded. See [What the browser connects to](/privacy/what-is-sent).

### Languages

It's Firefox's translation, with the languages Firefox can translate. The button doesn't show for a page in your own language, in one Firefox can't translate, or that isn't a web page.

### In Tor tabs

A page can't be translated in a [Tor tab](/privacy/tor) until its language's files are on your computer: they would download without Tor. Translate a page in that language once in an everyday tab, and it works in Tor tabs too.

## Zoom

| Keys | |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>=</kbd> (or <kbd>Ctrl</kbd>+<kbd>Numpad +</kbd>) | Zoom in |
| <kbd>Ctrl</kbd>+<kbd>-</kbd> (or <kbd>Ctrl</kbd>+<kbd>Numpad -</kbd>) | Zoom out |
| <kbd>Ctrl</kbd>+<kbd>0</kbd> (or <kbd>Ctrl</kbd>+<kbd>Numpad 0</kbd>) | Back to 100% |
| <kbd>Ctrl</kbd> + mouse wheel | Zoom in and out |

- **Steps**: 25, 33, 50, 67, 75, 80, 90, 100, 110, 125, 150, 175, 200, 250, 300, 400 and 500%.
- **Kept per site**: a site opens at the zoom you last set for it.
- **A button in the address bar** shows the zoom while a page isn't at 100% ("Zoom: 110%"). Click it for **Zoom in**, **Zoom out** and **Reset to 100%**.
- **The menu** (the menu button) has a zoom row too: −, the level (a click puts it back to 100%), +, and full screen.
- **A site's zoom is listed** in its [site settings](/privacy/site-settings), with **Reset**.

### In sandboxes and private tabs

A [sandbox](/privacy/sandboxes)'s tabs, private and Tor tabs included, zoom on their own: what you set there isn't kept for the site, and the site's kept zoom isn't used there. A kept zoom would be a trace of the visit, and a page can tell its zoom, so one carried between sandboxes would link them.

## Printing

<kbd>Ctrl</kbd>+<kbd>P</kbd> opens the print dialog, hanging from the toolbar. It's Firefox's print preview, in Mosaic Browser's look and your accent colour:

- **The pages as they'll print**, with buttons to go from one to the next.
- **Beside them, the settings**: **Destination** (a printer, or **Save to PDF**), **Copies**, **Orientation**, **Pages** and **Color mode**. **More settings** has the paper size, scale, pages per sheet, margins, and whether headers, footers and backgrounds are printed.
- **Print** (or **Save**, for a PDF) and **Cancel**. **Print using the system dialog…** goes to Windows' own.

Under a Windows contrast theme, the dialog is left as Firefox has it.

A page's right-click menu has **Print…** too, and so does the menu button.

## PDFs

PDFs open in the browser, in Firefox's PDF viewer. **A PDF's own scripts aren't run.**

## Page source

<kbd>Ctrl</kbd>+<kbd>U</kbd> opens the page's source in a tab beside it (in its sandbox, if it's in one).

## Task manager

The command palette > **Task manager: memory and processor use of each tab** opens Firefox's task manager: every tab, extension and process of the browser, with the memory and processor each is using, and a way to close one that's using too much.

A tab's hover card also shows its memory. See [The tab strip](/tabs/tab-strip).

## Developer tools

<kbd>F12</kbd> or <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>I</kbd> opens Firefox's developer tools for the page: the inspector, console, debugger, network and the rest.

A page's right-click menu has **Inspect**, which opens them at what you right-clicked.

They don't open on the browser's own pages (Settings, the new tab page and the like).

## Find

See [Find in page and in all tabs](/tabs/find).

## Spell check

See [Languages and spell check](/browsing/languages#spell-check).

## Keys

| Keys | Command |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>S</kbd> | Screenshot |
| <kbd>F9</kbd> | Reader view |
| <kbd>Ctrl</kbd>+<kbd>=</kbd> / <kbd>Ctrl</kbd>+<kbd>-</kbd> / <kbd>Ctrl</kbd>+<kbd>0</kbd> | Zoom in / out / back to 100% |
| <kbd>Ctrl</kbd>+<kbd>P</kbd> | Print |
| <kbd>Ctrl</kbd>+<kbd>U</kbd> | Page source |
| <kbd>F12</kbd>, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>I</kbd> | Developer tools |
