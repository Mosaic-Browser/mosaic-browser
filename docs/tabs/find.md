---
description: Finding text in Mosaic Browser - find in page with Highlight all and a list of every match, and find in all open tabs at once.
---

# Find in page and in all tabs

## Find in page

<kbd>Ctrl</kbd>+<kbd>F</kbd> opens the find bar. Type, and the first match is selected and scrolled into view.

| Keys | What it does |
|---|---|
| <kbd>F3</kbd> or <kbd>Ctrl</kbd>+<kbd>G</kbd>, or <kbd>Enter</kbd> in the bar | The next match |
| <kbd>Shift</kbd>+<kbd>F3</kbd> or <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd> | The previous match |
| <kbd>Esc</kbd> | Closes the bar |

The bar shows which match you're on and how many there are ("3 of 12"), or **No results**.

### Highlight all

**Highlight all** marks every match on the page, with the one you're on in another colour.

### Listing every match

The find bar's list button (**List all matches**) shows every match on the page at once, each in the words around it. Choose one to go to it.

It's the same list as **Find in all open tabs** shows, kept to **This tab**.

## Find in all open tabs

<kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd> looks for a word in every open tab of the window at once.

Type what to look for. Every match is listed under its tab's title, in the words around it, with a count of matches.

| Keys | What it does |
|---|---|
| <kbd>↑</kbd> <kbd>↓</kbd> | Choose a match |
| <kbd>Enter</kbd> | Goes to it: its tab comes to the front, with the match selected and in sight |
| <kbd>F4</kbd> | Once the list is closed, the next match, from tab to tab |
| <kbd>Shift</kbd>+<kbd>F4</kbd> | The previous match |
| <kbd>Esc</kbd> | Closes the list |

At the top, **All tabs** and **This tab** switch between searching every tab and only the page in front.

### What's searched, and what isn't

- **Each page searches itself**, frames included, with the same finder as Find in page uses. So what Find in page wouldn't find isn't found here either: hidden text, or what's typed in a password field.
- **Sleeping tabs aren't searched.** A [tab that's asleep](/tabs/resting-tabs) has no page to search. The list says how many tabs were asleep and weren't searched. Wake them to include them.
- **Only this window's tabs** are searched.
- A tab with very many matches lists the first of them, and says more aren't listed.

Nothing is sent anywhere: the search happens in the pages already open on your computer.

## Finding a tab, rather than text

To find a tab by its title, use the sidebar's **Tabs** panel, which lists every window's tabs and is searchable. See [The sidebar](/tabs/sidebar#tabs).

To find a page you visited before, type in the [command palette](/tabs/command-palette) or the address bar: both search your history.

## Keys

| Keys | Command |
|---|---|
| <kbd>Ctrl</kbd>+<kbd>F</kbd> | Find in page |
| <kbd>F3</kbd>, <kbd>Ctrl</kbd>+<kbd>G</kbd> | Find next |
| <kbd>Shift</kbd>+<kbd>F3</kbd>, <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd> | Find previous |
| <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd> | Find in all open tabs |
| <kbd>F4</kbd> | Next match in all tabs |
| <kbd>Shift</kbd>+<kbd>F4</kbd> | Previous match in all tabs |

A page gets <kbd>Ctrl</kbd>+<kbd>F</kbd> first, as in any browser: a site with a find of its own (a document editor, say) keeps it. See [Keyboard shortcuts](/reference/keyboard-shortcuts#keys-a-page-gets-first).
