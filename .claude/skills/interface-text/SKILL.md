---
name: interface-text
description: Add, reword or remove text the browser shows, in English and the 25 other languages (Fluent .ftl files in mosaic/browser/locales). Use for any change in mosaic/ that brings, alters or drops a visible label, message, tooltip, aria-label or settings search keyword, even as a small part of a feature, and when npm run l10n complains or a language is under 100%. Not for the documentation site or README, which are English only.
---

# The interface's text

The rules are `BUILDING.md`'s **Adding or changing a string**, and
`mosaic/README.md`'s **Languages** (with **Right to left** if the text says a
side). Read them where this leaves a doubt; if they disagree with it, they're
right.

No text is written in the code: it's an id, in English and all 25 others, in
the same change. The checker fails for a variable or an attribute left out,
but an id a language lacks it only counts. Complete is up to you.

## 1. English

- Look for one that's there already: `grep -rn "Close tab" mosaic/browser/locales/en-US`.
- The file is the part's (`settings.ftl`), and the id starts with its name
  (`settings-...`). Put it beside its neighbours; name it like them.
- Short and plain, in the words the interface already uses for the same
  thing. A comment above it if a variable, a side or where it shows isn't
  plain; the other languages mostly go without. A `##` heading that no
  longer says what's under it is put right by hand.
- The browser's name is `{ -brand-name }`. A count is a select with plurals.
- Can a variable be empty (a group with no name)? See what the texts beside
  it do, and say it in the comment.
- A setting also has a `...-row` with `.data-keywords`, what the search finds
  it by: do as the settings beside it do.

## 2. The other 25

First see how each language says the same things: two or three entries with
the same terms, and one with a count if yours has one, whole, in all 26:

```bash
node .claude/skills/interface-text/put-text.js --show menus-tab-count prompts-tab-group-edit-title
```

- **The word that language already has** for a tab, a pane, a sandbox, the
  sidebar; failing that, Firefox's own. The same way of addressing the
  reader as its other entries.
- **Everything English's has**: each `{ $variable }`, attribute
  (`.aria-label`) and `data-l10n-name` element, in whatever order the
  language wants. (A form for exactly one or two may say it in words, without
  `{ $count }`, where that language's others do.)
- **Its own quotes and spaces**, as its other entries have them: „…“, «…»,
  「…」; French has a narrow no-break space inside « » and before `?`.
- **A name can't be declined**: where a case would show, put a noun before it
  ("in the group “{ $name }”").
- **Its own plural forms**, not English's two: Russian, Ukrainian, Polish and
  Czech have `few` and `many`, Hebrew `two`, Arabic usually five (`zero` in
  some). Japanese, Chinese, Korean, Thai, Vietnamese and
  Indonesian seldom need a select; Bengali, Georgian and Persian sometimes.
  Copy the shape of a like count that language has.
- **Keywords**: lower case, separated by spaces, that language's words with
  English's beside them.
- Left and right: English's comment says whether the side turns round in a
  right-to-left language.

Put them in with the helper, not one file at a time, and never with
PowerShell's `Set-Content`, which breaks the encoding. Write a JSON file
outside the repository, then:

```bash
node .claude/skills/interface-text/put-text.js <changes.json>
```

```json
[
  { "file": "settings", "id": "settings-x-name", "after": "settings-w-about",
    "texts": { "en-US": "# Where it shows.\nsettings-x-name = Close all", "de": "settings-x-name = Alle schließen" } },
  { "file": "settings", "id": "settings-y", "texts": { "de": "settings-y = Neu" } },
  { "file": "menus", "id": "menus-old", "remove": true }
]
```

A count, as one string: `"x =\n    { $count ->\n        [one] { $count } tab\n       *[other] { $count } tabs\n    }"`.

With `after`: added, and `texts` must have all 26. With `texts` alone: one
that's there replaced, in the languages given (English's comment stays unless
a new one's given). `remove`: gone from every language. Each text is the whole
Fluent entry. It checks everything first, and writes all or nothing.

- **English's meaning changed**: replace it in all 26. A slip put right in
  English alone (a typo, a comma): English only.
- **Removed**: its uses in the code go too.

## 3. The code

`t('...')` or `tNodes('...')` in a page or view, `L10n.t('...')` in a module,
`data-l10n-id="..."` in HTML. Ask for the text where it's used, not as the
file loads. An element a script fills has no `data-l10n-id`.

If only the text was asked for, leave this out and the looking in step 4, and
say so, with what's left: the code, its check, the page in `docs/`.

## 4. Check

1. `npm run l10n`: exits 0, and every language `(100%)`. Text with no
   code yet raises "English has <n> the code doesn't ask for" (it names only
   the first ten). An id there may be built at run time: look before
   removing it.
2. The old words elsewhere: `grep -rn "Old label" docs scripts/tests`. The
   documentation quotes labels exactly as English shows them, and some checks
   look for them.
3. `npm run build -- artifact faster`, then look at it where it shows
   (`BUILDING.md`, Driving a running build), in English and, if space is
   tight, in German and an RTL language. The pref `intl.l10n.pseudo` set to
   `bidi` turns English round.

## Say at the end

The ids, and any translation you're unsure of, by language and why. They're
made by AI, and only someone who speaks the language can pass them: don't
call them reviewed.
