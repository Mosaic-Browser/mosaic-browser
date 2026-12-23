---
description: The display language of Mosaic Browser - 26 languages, right-to-left included - and spell check, with dictionaries for more languages.
---

# Languages and spell check

## Display language

The display language is what Mosaic Browser's menus, settings and messages are in. Pages are in their own.

**Settings > Languages > Display language > Language**:

- **Same as Windows** follows the language Windows is in. It's the choice to begin with.
- Or choose one of the languages below.

Then **Restart now**: the browser has to restart to show it everywhere.

### The languages

English, and 25 more:

| | | |
|---|---|---|
| Arabic | Hebrew | Portuguese (Brazil) |
| Bengali | Hindi | Russian |
| Chinese (simplified) | Indonesian | Spanish |
| Chinese (traditional) | Italian | Thai |
| Czech | Japanese | Turkish |
| Dutch | Korean | Ukrainian |
| French | Persian | Urdu |
| Georgian | Polish | Vietnamese |
| German | | |

All of them come inside the installer. Nothing is downloaded when you choose one.

If Windows is in a language that isn't among them, **Same as Windows** gives English.

### Right to left

In Arabic, Persian, Hebrew and Urdu, the whole interface is mirrored: the tab strip, the toolbar, the sidebar, menus and pages of the browser's own all run from right to left.

Names, page titles and web addresses keep their own direction, in every language: an English title in an Arabic window still runs from left to right, and one too long to fit is cut at its end, not its beginning.

### How they were translated

The translations were made by AI from the English, following Firefox's own terms in each language. They haven't yet been read through by native speakers, so some wording may be off. See [Known limits](/reference/known-limits).

Firefox's own parts (the PDF viewer, reader view, printing and its dialogs) are in Mozilla's translations.

Release notes (Settings > About > **What's new in each version**) are as they were written, in English.

## Translating pages

A page in another language can be translated on your computer. See [Translating a page](/browsing/tools#translating-a-page).

## Spell check

What you type into pages is checked for spelling **on your computer**. Nothing of it goes anywhere.

### What's checked

Text boxes of more than one line, and pages you can edit (an email you're writing, a document). Misspelled words are underlined.

**Settings > Languages > Spell check > Check spelling as you type** turns it on or off.

### Right-clicking a word

Right-click an underlined word:

| Item | What it does |
|---|---|
| Suggestions | Click one to replace the word. "No spelling suggestions" if there are none. |
| **Add to dictionary** | The word isn't underlined again |

And in any text box, **Spell check** opens:

| Item | What it does |
|---|---|
| **Check spelling in this box** | On or off, for that box |
| **Languages…** | Which languages the site is checked in |

### Which language is used

1. The language you chose for the site from a text box's right-click menu, if you did.
2. **The page's own language**, if there's a dictionary for it.
3. Otherwise, the languages turned on in Settings. Several can be on at once.

### Languages for spell check

**Settings > Languages > Languages for spell check** lists the dictionaries you have, each with a switch:

| | |
|---|---|
| **Comes with the browser** | English (United States) |
| **Downloaded from Mozilla** | Those you've added. **Remove** takes one off. |

### Adding a language

**Add languages…** opens Mozilla's list of dictionaries (from addons.mozilla.org, the same ones Firefox has).

1. **Find a language**, or scroll the list.
2. Press **Add**. The dictionary is downloaded and turned on.

What happens then:

- The list is asked for from addons.mozilla.org only when you open it.
- A dictionary is downloaded from that site alone, over https, and checked against the hash the site gives for it before it's installed.
- A dictionary is a list of words. It has no code in it.

If it fails, it says why: "addons.mozilla.org couldn't be reached", "addons.mozilla.org took too long to answer", "the download failed, or the file didn't check out".

## Filter lists for your language

The ad blocker has lists for sites in particular languages, 29 of them, alongside the main ones. None is turned on by a security level: turn on those for the languages you read, in Settings > Ad blocking > Language-specific. See [Filter lists](/privacy/filter-lists#language-specific).
