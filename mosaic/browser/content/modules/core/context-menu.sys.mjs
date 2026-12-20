// @ts-check
/**
 * @file
 * What right-clicking offers: in a page (pageMenuItems), and in a text field
 * of our own, the address bar or a pane bar's (fieldMenuItems). Items are
 * MenuItems, with SEPARATOR between groups; ui/menu.js draws them and Shell.runContextAction carries
 * out the one chosen. Their labels are in the interface's language as the
 * menu's made.
 */

import { normalizeInput, searchEngine } from "./url.sys.mjs";
const { L10n } = ChromeUtils.importESModule("chrome://mosaic/content/modules/L10n.sys.mjs");

/**
 * A menu's item.
 *
 * @typedef {object} MenuItem
 * @property {string} id what's done if it's chosen (Shell.runContextAction)
 * @property {string} label
 * @property {string} [arg] which one, where several items do the same
 * @property {string} [icon] ui/menu.js' name for it
 * @property {string} [hint] said at its end: its shortcut, a username
 * @property {boolean} [disabled]
 * @property {boolean} [checked]
 * @property {boolean} [strong] in bold
 * @property {boolean} [danger] in red
 * @property {MenuEntry[]} [submenu]
 */
/**
 * Items before they're a menu (build), what isn't offered in its place false
 * (or another of JavaScript's nothings).
 *
 * @typedef {(MenuItem|false|null|undefined|0|"")[]} MenuGroup
 */
/**
 * Spell check in the field right-clicked: whether it's on, its languages, and
 * whether they can be chosen for the site.
 *
 * @typedef {{ enabled: boolean, languages: { code: string, name: string,
 *   checked: boolean }[], choose: boolean }} Spelling
 */
/**
 * A text field right-clicked, a page's or one of ours.
 *
 * @typedef {object} FieldParams
 * @property {{ canUndo?: boolean, canRedo?: boolean, canCut?: boolean,
 *   canCopy?: boolean, canPaste?: boolean, canSelectAll?: boolean,
 *   canEditRichly?: boolean }} editFlags
 * @property {string} [misspelledWord]
 * @property {string[]} dictionarySuggestions
 * @property {{ guid: string, username: string }[]} [codes] its site's sign-ins
 *   with two-factor codes
 * @property {Spelling|null} [spell]
 */
/**
 * What was right-clicked in a page (Shell.openPageMenu): `isEditable` for a
 * text field, with FieldParams' own. `mediaType`: "image", "video", "audio" or
 * "none".
 *
 * @typedef {FieldParams & { isEditable: boolean, linkURL: string, srcURL:
 *   string, mediaType: string, hasImageContents: boolean, mediaFlags:
 *   MediaFlags, selectionText: string }} PageParams
 */
/**
 * A video or audio element right-clicked.
 *
 * @typedef {{ isPaused: boolean, isMuted: boolean, hasAudio: boolean, canLoop:
 *   boolean, isLooping: boolean, canToggleControls: boolean, isControlsVisible:
 *   boolean, canSave: boolean, canPictureInPicture: boolean,
 *   inPictureInPicture: boolean }} MediaFlags
 */

/** @type {"-"} A menu's divider, as ui/menu.js reads it. */
const SEPARATOR = "-";
const QUOTE_LENGTH = 28; // characters of a selection quoted in a label
const SUGGESTIONS = 4; // spelling suggestions offered at most

/**
 * Groups of items, with a separator between those that have any.
 *
 * @param {(MenuGroup|false|null|undefined|0|"")[]} groups a group, or an item in
 *   one, that's false (or null) is left out
 * @returns {MenuEntry[]} items, SEPARATOR between groups
 */
function build(groups) {
  /** @type {MenuEntry[]} */
  const items = [];
  for (const group of groups) {
    const present = /** @type {MenuItem[]} */ ((group || []).filter(Boolean));
    if (!present.length) continue;
    if (items.length) items.push(SEPARATOR);
    items.push(...present);
  }
  return items;
}

// (Cut between characters as they're seen, so none is left in pieces: an
// emoji, or a Hindi or Thai letter with its marks. Only its start is looked
// at, however long it is.)
const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });
/**
 * `text` as a label quotes it: on one line, and cut short past QUOTE_LENGTH
 * characters (an ellipsis at its end), between characters as they're seen.
 *
 * @param {string} text
 * @returns {string}
 */
function quote(text) {
  const flat = text.replace(/\s+/g, " ").trim();
  const start = flat.slice(0, QUOTE_LENGTH * 8);
  const parts = Array.from(graphemes.segment(start), (s) => s.segment);
  return parts.length > QUOTE_LENGTH || start.length < flat.length
    ? `${parts.slice(0, QUOTE_LENGTH - 1).join("")}…`
    : flat;
}

/**
 * Selected text that is itself an address, like "example.com/page": where it
 * goes, or null. (Without its scheme, only a name that ends as a real one
 * does: "example.com", not "Node.js" or "config.yaml".) A web address only:
 * the page chose the text, and it opens as if typed, so never the
 * browser's own pages, files, data: or view-source: ones.
 *
 * @param {string} text
 * @returns {string|null}
 */
function addressIn(text) {
  if (!text || /\s/.test(text)) return null;
  const target = normalizeInput(text);
  if (!target || target.isSearch || !/^https?:/i.test(target.url)) return null;
  if (/^https?:/i.test(text)) return target.url;
  try {
    const host = new URL(target.url).hostname;
    if (host === "localhost" || /^[\d.]+$|^\[|\.onion$/.test(host) || Services.eTLD.hasKnownPublicSuffixFromHost(host))
      return target.url;
  } catch {}
  return null;
}

// The sides a split pane can open at, as a submenu's items (`id`, `arg`: the side).
const SIDES = ["right", "left", "top", "bottom"];
/**
 * An item whose submenu is the sides a split pane can open at (SIDES): each
 * with the same `id`, the side its `arg`.
 *
 * @param {string} id
 * @param {string} label
 * @returns {MenuItem}
 */
const splitItem = (id, label) => ({
  id,
  label,
  icon: "split",
  submenu: SIDES.map((side) => ({ id, arg: side, label: L10n.t(`menus-page-split-${side}`), icon: `split-${side}` })),
});

/**
 * Where a link, picture or video (`what`: 'link', 'image', 'media', as
 * the items' ids have it; `url`, its address) can open: a new tab, a new
 * sandbox's, a private one, one with Tor (web addresses only), a pane of
 * a split, on the side chosen. `labels`: their labels' ids by where.
 *
 * @param {string} what
 * @param {string} url
 * @param {object} options
 * @param {boolean} options.open false: none of them
 * @param {boolean} options.split whether it can open in a split
 * @param {boolean} [options.tor=false] whether it's from a Tor tab (no new
 *   sandbox, nor a private tab, from there)
 * @param {{ tab: string, sandbox: string, private: string, tor: string, split:
 *   string }} options.labels
 * @returns {MenuGroup} items; false where one isn't offered (none at
 *   all: [])
 */
function openItems(what, url, { open, split, tor = false, labels }) {
  if (!open) return [];
  return [
    { id: `open-${what}-tab`, label: L10n.t(labels.tab), icon: what === "image" ? "image" : "new-tab" },
    !tor && { id: `open-${what}-sandbox`, label: L10n.t(labels.sandbox), icon: "sandbox" },
    !tor && { id: `open-${what}-private`, label: L10n.t(labels.private), icon: "private" },
    /^https?:/i.test(url) && { id: `open-${what}-tor`, label: L10n.t(labels.tor), icon: "tor" },
    split && splitItem(`open-${what}-split`, L10n.t(labels.split)),
  ];
}

/**
 * The item that opens devtools on what was right-clicked.
 *
 * @returns {MenuItem}
 */
const inspect = () => ({ id: "inspect", label: L10n.t("menus-page-inspect"), icon: "inspect" });
/**
 * The item that blocks the element right-clicked.
 *
 * @returns {MenuItem}
 */
const blockElementItem = () => ({
  id: "block-element",
  label: L10n.t("menus-page-block-element"),
  icon: "block-element",
});

/**
 * Spelling, then the usual editing commands, for any text field; and for
 * one in a page, spell check's own (`params.spell`: whether it's on there,
 * its languages, and whether they can be chosen for the site; and
 * `params.codes`, its site's sign-ins with two-factor codes, to fill one in).
 *
 * @param {FieldParams} params
 * @param {MenuItem|null} [extraPaste=null] an item to add after the paste ones
 * @returns {(MenuGroup|false|null|undefined|0|"")[]} groups, for build
 */
function editingGroups(params, extraPaste = null) {
  const can = params.editFlags;
  const suggestions = params.dictionarySuggestions.slice(0, SUGGESTIONS);
  return [
    params.codes?.length &&
      params.codes.map(
        /** @returns {MenuItem} */ (c) => ({
          id: "fill-code",
          arg: c.guid,
          label: L10n.t("menus-edit-fill-code"),
          hint: c.username,
          icon: "key",
        }),
      ),
    params.misspelledWord && [
      ...suggestions.map(
        /** @returns {MenuItem} */ (word) => ({ id: "replace-word", arg: word, label: word, strong: true }),
      ),
      !suggestions.length && { id: "no-suggestions", label: L10n.t("menus-edit-no-suggestions"), disabled: true },
      { id: "add-word", label: L10n.t("menus-edit-add-word"), icon: "dictionary" },
    ],
    [
      { id: "undo", label: L10n.t("menus-edit-undo"), icon: "undo", hint: "Ctrl+Z", disabled: !can.canUndo },
      { id: "redo", label: L10n.t("menus-edit-redo"), icon: "redo", hint: "Ctrl+Y", disabled: !can.canRedo },
    ],
    [
      { id: "cut", label: L10n.t("menus-edit-cut"), icon: "cut", hint: "Ctrl+X", disabled: !can.canCut },
      { id: "copy", label: L10n.t("menus-edit-copy"), icon: "copy", hint: "Ctrl+C", disabled: !can.canCopy },
      { id: "paste", label: L10n.t("menus-edit-paste"), icon: "paste", hint: "Ctrl+V", disabled: !can.canPaste },
      can.canEditRichly && {
        id: "paste-plain",
        label: L10n.t("menus-edit-paste-plain"),
        icon: "paste",
        hint: "Ctrl+Shift+V",
        disabled: !can.canPaste,
      },
      extraPaste,
    ],
    [
      {
        id: "select-all",
        label: L10n.t("menus-edit-select-all"),
        icon: "select-all",
        hint: "Ctrl+A",
        disabled: !can.canSelectAll,
      },
    ],
    params.spell && [
      { id: "spell", label: L10n.t("menus-edit-spell"), icon: "dictionary", submenu: spellMenu(params.spell) },
    ],
  ];
}

/**
 * Spell check's submenu: on or off in the field; the languages it's checked
 * in there (several at once, kept for the site); and the settings' own.
 *
 * @param {Spelling} spell
 * @returns {MenuEntry[]}
 */
function spellMenu({ enabled, languages, choose }) {
  const choices =
    enabled && choose
      ? languages.map(
          /** @returns {MenuItem} */ (l) => ({ id: "spell-language", arg: l.code, label: l.name, checked: l.checked }),
        )
      : [];
  return [
    { id: "spell-toggle", label: L10n.t("menus-edit-spell-toggle"), checked: enabled },
    ...(choices.length ? [SEPARATOR, ...choices] : []),
    SEPARATOR,
    { id: "spell-settings", label: L10n.t("menus-edit-spell-languages"), icon: "settings" },
  ];
}

/**
 * Of its options: `canGoBack`, `canGoForward`. `peek`: whether a link
 * can be peeked at (a card over the page). `mediaControls`: whether a video or
 * audio element under the pointer can be played, muted and so on from here
 * (it can't inside a frame). `pinPage`: whether the page can be pinned to
 * the sidebar (a site's, not one in the sidebar already); `pinLink`, a link
 * on it (not from a Tor tab's: the sidebar's sites don't go through Tor).
 * `split`: whether a link, picture or video can open in a split (not from
 * a pop-up). `tor`: whether it's a Tor tab's (its links don't open in a
 * new sandbox, or a private tab without Tor, from here). `openLink`,
 * `openMedia`: whether the link, or the picture or video, can
 * open in a tab of ours (not a magnet: link, say: only in a window, which
 * hands it on). `inspect`: whether devtools can be opened on it.
 *
 * @param {PageParams} params
 * @param {object} options
 * @param {boolean} options.canGoBack
 * @param {boolean} options.canGoForward
 * @param {boolean} options.mediaControls
 * @param {boolean} [options.pinPage=false]
 * @param {boolean} [options.pinLink=true]
 * @param {boolean} [options.split=true]
 * @param {boolean} [options.peek=false]
 * @param {boolean} [options.tor=false]
 * @param {boolean} [options.openLink=true]
 * @param {boolean} [options.openMedia=true]
 * @param {boolean} [options.blockElement=false] whether what was right-clicked
 *   can be blocked (a site's page, shields up)
 * @param {boolean} [options.inspect=true]
 * @returns {MenuEntry[]} the menu's items, SEPARATOR between groups
 */
function pageMenuItems(
  params,
  {
    canGoBack,
    canGoForward,
    mediaControls,
    pinPage = false,
    pinLink = true,
    split = true,
    peek = false,
    tor = false,
    openLink = true,
    openMedia = true,
    blockElement = false,
    inspect: canInspect = true,
  },
) {
  if (params.isEditable) return build([...editingGroups(params), [canInspect && inspect()]]);

  /** @type {(MenuGroup|false|null|undefined|0|"")[]} */
  const groups = [];
  const link = params.linkURL;
  if (link && /^mailto:/i.test(link)) {
    groups.push([{ id: "copy-email", label: L10n.t("menus-page-copy-email"), icon: "copy" }]);
  } else if (link && !/^javascript:/i.test(link)) {
    groups.push(
      [
        ...openItems("link", link, {
          open: openLink,
          split,
          tor,
          labels: {
            tab: "menus-page-link-tab",
            sandbox: "menus-page-link-sandbox",
            private: "menus-page-link-private",
            tor: "menus-page-link-tor",
            split: "menus-page-link-split",
          },
        }),
        peek &&
          openLink &&
          /^https?:/i.test(link) && { id: "peek-link", label: L10n.t("menus-page-link-peek"), icon: "search" },
        { id: "open-link-window", label: L10n.t("menus-page-link-window"), icon: "window" },
        pinLink && /^https?:/i.test(link) && { id: "pin-link", label: L10n.t("menus-page-link-pin"), icon: "sidebar" },
      ],
      [
        { id: "copy-link", label: L10n.t("menus-page-link-copy"), icon: "link" },
        { id: "save-link", label: L10n.t("menus-page-link-save"), icon: "download" },
      ],
    );
  }

  const src = params.srcURL;
  if (params.mediaType === "image" && src) {
    groups.push(
      openItems("image", src, {
        open: openMedia,
        split,
        tor,
        labels: {
          tab: "menus-page-image-tab",
          sandbox: "menus-page-image-sandbox",
          private: "menus-page-image-private",
          tor: "menus-page-image-tor",
          split: "menus-page-image-split",
        },
      }),
      [
        { id: "save-image", label: L10n.t("menus-page-image-save"), icon: "download" },
        params.hasImageContents && { id: "copy-image", label: L10n.t("menus-page-image-copy"), icon: "copy" },
        { id: "copy-image-address", label: L10n.t("menus-page-image-copy-address"), icon: "link" },
      ],
    );
  }

  if (params.mediaType === "video" || params.mediaType === "audio") {
    const what = params.mediaType;
    const state = params.mediaFlags;
    const video = what === "video";
    groups.push(
      mediaControls && [
        {
          id: "media-play",
          label: L10n.t(state.isPaused ? "menus-page-media-play" : "menus-page-media-pause"),
          icon: state.isPaused ? "play" : "pause",
        },
        state.hasAudio && {
          id: "media-mute",
          label: L10n.t(state.isMuted ? "menus-page-media-unmute" : "menus-page-media-mute"),
          icon: state.isMuted ? "unmute" : "mute",
        },
        state.canLoop && {
          id: "media-loop",
          label: L10n.t("menus-page-media-loop"),
          icon: "loop",
          checked: state.isLooping,
        },
        state.canToggleControls && {
          id: "media-controls",
          label: L10n.t("menus-page-media-controls"),
          icon: "controls",
          checked: state.isControlsVisible,
        },
        // (A video in a window of its own on top of the others, or back.)
        video &&
          state.canPictureInPicture && {
            id: "media-pip",
            label: L10n.t(state.inPictureInPicture ? "menus-page-media-pip-exit" : "menus-page-media-pip"),
            icon: "pip",
          },
      ],
      video &&
        src &&
        !/^blob:/i.test(src) &&
        openItems("media", src, {
          open: openMedia,
          split,
          tor,
          labels: {
            tab: "menus-page-video-tab",
            sandbox: "menus-page-video-sandbox",
            private: "menus-page-video-private",
            tor: "menus-page-video-tor",
            split: "menus-page-video-split",
          },
        }),
      src &&
        !/^blob:/i.test(src) && [
          state.canSave && {
            id: "save-media",
            label: L10n.t(video ? "menus-page-video-save" : "menus-page-audio-save"),
            icon: "download",
          },
          {
            id: "copy-media-address",
            label: L10n.t(video ? "menus-page-video-copy-address" : "menus-page-audio-copy-address"),
            icon: "link",
          },
        ],
    );
  }

  const text = params.selectionText.trim();
  if (text) {
    const address = addressIn(text);
    // (An address: going there, and searching for it too.)
    groups.push([
      { id: "copy", label: L10n.t("menus-edit-copy"), icon: "copy", hint: "Ctrl+C" },
      address && { id: "go-to", arg: address, label: L10n.t("menus-page-go-to", { text: quote(text) }), icon: "globe" },
      {
        id: "search",
        label: L10n.t("menus-page-search", { engine: searchEngine().name, text: quote(text) }),
        icon: "search",
      },
    ]);
  }

  // Nothing in particular: the page itself.
  if (!groups.length) {
    groups.push(
      [
        // (Hints as the commands' own keys are written: the user's, if they've changed them: keyLabel.)
        { id: "back", label: L10n.t("menus-page-back"), icon: "back", hint: "Alt+Left", disabled: !canGoBack },
        {
          id: "forward",
          label: L10n.t("menus-page-forward"),
          icon: "forward",
          hint: "Alt+Right",
          disabled: !canGoForward,
        },
        { id: "reload", label: L10n.t("menus-page-reload"), icon: "reload", hint: "Ctrl+R" },
      ],
      [
        { id: "print", label: L10n.t("menus-page-print"), icon: "print" },
        pinPage && { id: "pin-page", label: L10n.t("menus-page-pin"), icon: "sidebar" },
      ],
    );
  }
  // (Hiding what was right-clicked, on its site from now on: a site's page, shields up.)
  groups.push([blockElement && blockElementItem(), canInspect && inspect()]);
  return build(groups);
}

/**
 * New tabs, as the + button's menu has them (and the strip's): a new tab,
 * a private one, one with Tor (modules/Tor.sys.mjs), a sandbox.
 *
 * @returns {MenuItem[]}
 */
function newTabs() {
  return [
    { id: "new-tab", label: L10n.t("menus-new-tab"), icon: "new-tab", hint: "Ctrl+T" },
    { id: "new-private-tab", label: L10n.t("menus-new-private-tab"), icon: "private" },
    { id: "new-tor-tab", label: L10n.t("menus-new-tor-tab"), icon: "tor" },
    { id: "new-sandbox-tab", label: L10n.t("menus-new-sandbox-tab"), icon: "sandbox" },
  ];
}

/**
 * The + button's menu: the new tabs there are (newTabs).
 *
 * @returns {MenuEntry[]}
 */
function newTabMenuItems() {
  return build([newTabs()]);
}

/**
 * The tab strip's empty space (part of the title bar, where Windows would
 * offer its own window menu). `maximized`: whether the window is.
 *
 * @param {object} options
 * @param {boolean} options.maximized
 * @returns {MenuEntry[]}
 */
function stripMenuItems({ maximized }) {
  return build([
    [...newTabs(), { id: "new-window", label: L10n.t("menus-strip-new-window"), icon: "window" }],
    [
      { id: "minimize", label: L10n.t("menus-strip-minimize"), icon: "minimize" },
      maximized
        ? { id: "restore", label: L10n.t("menus-strip-restore"), icon: "restore" }
        : { id: "maximize", label: L10n.t("menus-strip-maximize"), icon: "maximize" },
    ],
    [{ id: "close-window", label: L10n.t("menus-strip-close-window"), icon: "close", hint: "Alt+F4", danger: true }],
  ]);
}

/**
 * An address field: editing, plus going straight to what's on the clipboard.
 *
 * @param {FieldParams} params
 * @param {string} clipboardText
 * @returns {MenuEntry[]}
 */
function fieldMenuItems(params, clipboardText) {
  const target = clipboardText.trim() ? normalizeInput(clipboardText) : null;
  const pasteAndGo = {
    id: "paste-go",
    label: L10n.t(target?.isSearch ? "menus-edit-paste-search" : "menus-edit-paste-go"),
    icon: target?.isSearch ? "search" : "globe",
    disabled: !target,
  };
  return build(editingGroups(params, pasteAndGo));
}

export { pageMenuItems, fieldMenuItems, stripMenuItems, newTabMenuItems, SEPARATOR, SIDES as SPLIT_SIDES };
