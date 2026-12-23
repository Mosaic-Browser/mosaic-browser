// @ts-check
/**
 * @file
 * The command palette (ui/overlay.*). (Part of a window's Shell: shell.mjs.) Ctrl+K
 * opens it in the middle of the window; a menu button (the toolbar's, a pane
 * bar's) under itself, as a browser's menu opens.
 */
import { COMMANDS, GUTTER, keyLabel, normalizeInput, t } from "./common.mjs";

const { History } = ChromeUtils.importESModule("chrome://mosaic/content/modules/History.sys.mjs");
const { Bookmarks } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Bookmarks.sys.mjs");
const { Sessions } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sessions.sys.mjs");

const FOUND_CLOSED = 3; // closed tabs and windows the palette finds, at most
const FOUND_SESSIONS = 3;
const PAGES_DEBOUNCE = 100; // ms typing pauses before pages that match are looked for

// With nothing typed, the commands come as a browser's menu has them (in
// Chrome's order and groups, '-' between them; "zoom" is the zoom row, with
// its own buttons), and then the rest, as they're listed.
const MENU = [
  [
    "new-tab",
    "new-private-tab",
    "new-tor-tab",
    "new-sandbox-tab",
    "new-window",
    "new-private-window",
    "new-tor-window",
    "new-sandbox-window",
  ],
  [
    "history",
    "downloads",
    "bookmark-page",
    "bookmarks",
    "toggle-sidebar",
    "extensions",
    "passwords",
    "clear-browsing-data",
  ],
  ["zoom"],
  ["print", "find", "find-in-tabs", "screenshot", "devtools"],
  ["settings", "quit"],
];
const IN_MENU = new Set(MENU.flat());
// A pane bar's buttons that didn't fit, as its menu has them first (with
// the keys of the command each does, as the user has them).
/** @type {Record<string, { titleId: string, command: string }>} */
const PANE_ACTION_ITEMS = {
  extensions: { titleId: "menus-pane-extensions", command: "" },
  "split-right": { titleId: "menus-pane-split-right", command: "split-right" },
  "split-down": { titleId: "menus-pane-split-down", command: "split-down" },
  sticky: { titleId: "menus-pane-sticky", command: "toggle-pane-bar" },
  unstick: { titleId: "menus-pane-unstick", command: "toggle-pane-bar" },
  "close-pane": { titleId: "menus-pane-close", command: "close-pane" },
  downloads: { titleId: "menus-pane-downloads", command: "downloads" },
};
// (In the zoom row; and the palette itself, which is open.)
const NOT_LISTED = new Set(["zoom-in", "zoom-out", "zoom-reset", "command-palette"]);

/**
 * The text `id` says with a name in it, taken apart at the name, for the
 * palette to show that in an element of its own (ui/overlay.js): run its own
 * way, right to left or left to right, so one too long keeps its beginning.
 *
 * @param {string} id
 * @param {string} arg the name's variable in it
 * @param {string} name
 * @returns {{ before: string, title: string, after: string }} `title`: the
 *   name; the others, our words round it
 */
function around(id, arg, name) {
  // (A single word, so t doesn't put marks round it to keep it apart: L10n.sys.mjs.)
  const [before, after = ""] = t(id, { [arg]: "__NAME__" }).split("__NAME__");
  return { before, title: name, after };
}

/**
 * What a window's Shell does for the command palette: these are added to its
 * methods (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * `anchor`: a menu button's place in the window ({ x, y, width, height }),
   * to open under; none for the middle (Ctrl+K). (`bottom`: where the pages
   * end, which it keeps as far from as it is from its button.) `paneActions`:
   * a pane bar's buttons that didn't fit ({ sender: its bar, rect: its menu
   * button there, actions }), first. `find`: opened as the list of what's
   * found in all open tabs, or in the one in front (find-all.mjs: { scope,
   * text: what to start from, keys: the next and previous match commands' }).
   *
   * @param {object} [options]
   * @param {Rect|null}
   *   [options.anchor=null]
   * @param {{ sender: UiView, rect: Rect, actions: string[] }|null}
   *   [options.paneActions=null]
   * @param {{ scope: string, text: string, keys: object }|null}
   *   [options.find=null]
   */
  openPalette({ anchor = null, paneActions = null, find = null } = {}) {
    this.paletteActions = paneActions;
    this.paletteFind = Boolean(find);
    // (Where the keyboard was; a menu in its place: where it was before that.)
    if (!this.paletteOpen) this.paletteBack = this.menu ? this.menuBack : this.keyboardPlace();
    this.hidePreview?.();
    this.hideTip?.();
    this.hideSuggestions?.();
    this.closeSnap?.({ refocus: false });
    this.closeMenu?.({ refocus: false });
    this.fitOverlay();
    this.overlay.setVisible(true);
    this.giveFocus(this.overlay);
    this.overlay.webContents.send("palette:open", {
      anchor: anchor && { x: anchor.x, y: anchor.y, width: anchor.width, height: anchor.height },
      bottom: this.window.innerHeight - GUTTER,
      find,
    });
    this.paletteOpen = true;
  },

  /**
   * (`refocus`: the keyboard to the page; "back", back where it was.)
   *
   * @param {object} [options]
   * @param {boolean|string} [options.refocus=true] false: the keyboard's left
   *   where it is
   */
  closePalette({ refocus = true } = {}) {
    if (!this.paletteOpen) return;
    this.paletteOpen = false;
    this.overlay.setVisible(false);
    const back = this.paletteBack;
    this.paletteBack = null;
    if (refocus === "back") this.focusBack(back);
    else if (refocus) this.focusArrived();
  },

  /** The palette's view (the overlay) made to fill the window. */
  fitOverlay() {
    this.overlay?.setBounds({ x: 0, y: 0, width: this.window.innerWidth, height: this.window.innerHeight });
  },

  /**
   * A command as the palette lists it (null if it's not to be, here, now).
   *
   * @param {(typeof COMMANDS)[number]} c
   * @returns {{ kind: string, title: string, hint: string, value: string, icon:
   *   string }|null}
   */
  paletteCommand(c) {
    if (c.id === "close-all-tabs" && !this.canCloseAll()) return null;
    if (c.id === "install-update") return null;
    if ((c.id === "toggle-sidebar" || c.id === "bookmarks") && !this.sidebarOn?.()) return null; // (the sidebar's turned off)
    if ((c.id === "sandbox-tab" || c.id === "private-tab") && this.sandboxOf(this.focusedTab())) return null; // (it's in one)
    if (c.id === "new-tor-circuit" && !this.sandboxOf(this.focusedTab())?.tor) return null; // (a Tor tab's)
    // (Saved sandboxes, kept-sandboxes.mjs: a sandbox's tab's, not a private one's; a saved sandbox's tab's.)
    if (c.id === "keep-sandbox" && (this.sandboxOf(this.focusedTab())?.private ?? true)) return null;
    if ((c.id === "rename-kept-sandbox" || c.id === "delete-kept-sandbox") && !this.keptOf?.(this.focusedTab()))
      return null;
    if (/^select-(tab-\d|last-tab)$/.test(c.id)) return null; // (keys only: Ctrl+1 to 9)
    if (/^(next|previous|rename|delete)-workspace$/.test(c.id) && this.workspaces.length < 2) return null; // (there's one)
    const tab = this.focusedTab();
    if (c.id === "reader-view" && !(tab && this.readerState?.(tab))) return null; // (a page that can be read so)
    if (c.id === "translate-page" && !(tab && this.translateState?.(tab))) return null; // (one in another language)
    return { kind: "command", title: c.title, hint: keyLabel(c.keys[0] ?? ""), value: c.id, icon: c.id };
  },

  /**
   * What the command palette lists for `text`: going there (or searching for
   * it), the commands that match, the window's workspaces, saved sessions
   * and what was closed lately that match (sessions.mjs), and pages from
   * history. With nothing
   * typed: the commands as a menu (MENU), the rest after, then recent pages.
   *
   * @param {string} text what's typed
   * @returns {Promise<PaletteItem[]>} its items, each with its kind ("command",
   *   "go", "page", "separator"...); none if the palette isn't open
   */
  async queryPalette(text) {
    if (!this.paletteOpen) return [];
    const query = text.trim().toLowerCase();
    const words = query.split(/\s+/).filter(Boolean);
    /** @type {PaletteItem[]} */
    const items = [];
    if (query) {
      const target = normalizeInput(text);
      items.push({
        kind: "go",
        ...(target.isSearch
          ? around("menus-palette-search", "text", text.trim())
          : around("menus-palette-go", "url", target.url)),
        hint: "",
        value: text,
      });
      for (const c of COMMANDS) {
        const item = words.every((w) => c.title.toLowerCase().includes(w)) && this.paletteCommand(c);
        if (item) items.push(item);
      }
      const has = (/** @type {string} */ text) => words.every((w) => text.toLowerCase().includes(w));
      // (A workspace by its name, or the word for one, as its item says.)
      for (const w of this.workspaces.filter((w) => w.id !== this.activeWorkspace)) {
        const said = around("menus-palette-workspace", "name", w.name);
        if (has(said.before + said.title + said.after))
          items.push({ kind: "workspace", ...said, hint: "", value: w.id });
      }
      for (const s of Sessions.saved()
        .filter((s) => has(s.name))
        .slice(0, FOUND_SESSIONS)) {
        items.push({
          kind: "session",
          ...around("menus-palette-session", "name", s.name),
          hint: t("menus-tab-count", { count: s.tabs }),
          value: s.id,
        });
      }
      for (const c of Sessions.closed()
        .filter((c) => has(`${c.title} ${c.url}`))
        .slice(0, FOUND_CLOSED)) {
        const isWindow = c.kind === "window";
        items.push({
          kind: "closed",
          ...around(isWindow ? "menus-palette-reopen-window" : "menus-palette-reopen", "title", c.title),
          ...(isWindow ? { hint: t("menus-tab-count", { count: c.tabs }) } : { address: c.url }),
          value: String(c.id),
        });
      }
    } else {
      for (const id of this.paletteActions?.actions ?? []) {
        const action = PANE_ACTION_ITEMS[id];
        const keys = COMMANDS.find((c) => c.id === action?.command)?.keys[0] ?? "";
        if (action)
          items.push({ kind: "pane-action", title: t(action.titleId), hint: keyLabel(keys), value: id, icon: id });
      }
      const byId = new Map(COMMANDS.map((c) => [c.id, c]));
      for (const group of MENU) {
        if (items.length) items.push({ kind: "separator" });
        for (const id of group) {
          if (id === "zoom") {
            const tab = this.focusedTab();
            items.push({ kind: "zoom", zoom: tab ? this.navState(tab).zoom : 100 });
            continue;
          }
          const item = byId.has(id) && this.paletteCommand(byId.get(id));
          if (item) items.push(item);
        }
      }
      items.push({ kind: "separator" });
      for (const c of COMMANDS) {
        if (IN_MENU.has(c.id) || NOT_LISTED.has(c.id)) continue;
        const item = this.paletteCommand(c);
        if (item) items.push(item);
      }
    }
    const [pages, marked] = query ? ((await this.palettePages(query)) ?? [[], []]) : [await History.recent(6), []];
    // (Typed for: bookmarks that match, first.)
    const seen = new Set(marked.map((b) => b.url));
    if (pages.length && !query) items.push({ kind: "separator" });
    for (const b of marked) items.push({ kind: "bookmark", title: b.title || b.url, address: b.url, value: b.url });
    for (const p of pages)
      if (!seen.has(p.url)) items.push({ kind: "page", title: p.title || p.url, address: p.url, value: p.url });
    return items;
  },

  /**
   * Pages from history and bookmarks that match `query` ([pages, marked]), once
   * typing pauses, one search at a time (each reads through all of history):
   * the last asked for while one runs goes once it's done. Null for one a
   * later query took the place of (or that failed).
   *
   * @param {string} query
   * @returns {Promise<[FoundPage[], FoundPage[]]|null>} [pages, marked]
   */
  palettePages(query) {
    this.palettePending?.resolve(null);
    return new Promise((resolve) => {
      this.palettePending = { query, resolve };
      this.window.clearTimeout(this.paletteTimer);
      this.paletteTimer = this.window.setTimeout(() => this.searchPalettePages(), PAGES_DEBOUNCE);
    });
  },

  /**
   * The search for the pages last asked for (palettePages), unless one's
   * running: once that's done, this goes again for whatever was asked for
   * meanwhile.
   */
  searchPalettePages() {
    this.paletteTimer = null;
    const ask = this.palettePending;
    if (!ask || this.paletteSearching) return;
    this.palettePending = null;
    this.paletteSearching = true;
    Promise.all([
      History.search(ask.query, 8),
      Bookmarks.search(ask.query, 4).catch(() => /** @type {FoundPage[]} */ ([])),
    ])
      .then(ask.resolve, () => ask.resolve(null))
      .finally(() => {
        this.paletteSearching = false;
        if (!this.paletteTimer) this.searchPalettePages();
      });
  },

  /**
   * One of a pane bar's buttons that didn't fit, chosen from its menu: as
   * the button would (a list opens where the menu button is).
   *
   * @param {string} id "extensions", "downloads", "split-right", "split-down",
   *   "sticky", "unstick" or "close-pane"
   * @returns {*} nothing meant
   */
  runPaneAction(id) {
    const from = this.paletteActions;
    this.paletteActions = null;
    if (!from?.actions.includes(id)) return undefined;
    /** @type {(type: string, arg?: *) => *} */
    const send = (type, arg) => this.handlePaneMessage?.(from.sender, type, arg);
    if (id === "extensions") return send("open-extensions", from.rect);
    if (id === "downloads") return send("open-downloads", from.rect);
    if (id === "split-right" || id === "split-down") return send("command", id);
    if (id === "sticky" || id === "unstick") return send("toggle-sticky");
    if (id === "close-pane") return send("close-pane");
    return undefined;
  },

  /**
   * The zoom row: zoomed in or out a step (0: back to 100%), the palette
   * staying open; answers the zoom now.
   *
   * @param {number} step above 0: in; below: out; 0: back to 100%
   * @returns {number} percent (100 if the palette isn't open)
   */
  paletteZoom(step) {
    const tab = this.focusedTab();
    if (!this.paletteOpen || !tab) return 100;
    if (step === 0) this.zoomTo?.(tab, 1);
    else this.zoomBy?.(tab, step > 0 ? 1 : -1);
    return this.navState(tab).zoom;
  },

  /** The zoom row's full screen button: the window full screen (or back). */
  paletteFullScreen() {
    if (!this.paletteOpen) return;
    this.closePalette();
    const commands = this.window.BrowserCommands;
    if (commands?.fullScreen) commands.fullScreen();
    else this.window.fullScreen = !this.window.fullScreen;
  },

  /**
   * An item chosen in the palette: the palette closes, and the item's done (its
   * command run, a pane bar's button, a closed tab or window reopened, a
   * session opened, a workspace shown, a match found in a tab shown, or its
   * address gone to). Nothing happens
   * if the palette isn't open.
   *
   * @param {{ kind?: string, value?: string }|null} item the item as the palette
   *   sends it back
   */
  runPaletteItem(item) {
    if (!this.paletteOpen) return;
    const value = String(item?.value ?? "");
    const going = item?.kind === "go" || item?.kind === "page" || item?.kind === "bookmark";
    this.closePalette({ refocus: !going });
    if (item?.kind === "command") this.runCommand(value);
    else if (item?.kind === "pane-action") this.runPaneAction(value);
    else if (item?.kind === "closed") this.reopenClosed?.(value);
    else if (item?.kind === "session") this.openSession?.(value);
    else if (item?.kind === "workspace") this.switchWorkspace?.(value);
    else if (item?.kind === "match")
      this.runFound?.(value); // (found in a tab: find-all.mjs)
    else if (going) this.navigate(value);
  },
};
