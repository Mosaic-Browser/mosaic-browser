// @ts-check
/**
 * @file
 * The address bar: its search engine menu, and suggestions as it's typed
 * in. (Part of a window's Shell: shell.mjs.) An address bar is the window's (the tab
 * strip's view) or a pane bar's: `view` here.
 */
import {
  Mosaic,
  normalizeInput,
  searchUrl,
  isRect,
  isPoint,
  SUGGEST_ROW,
  SUGGEST_PAD,
  SUGGEST_SIDE,
  SUGGEST_OVERLAP,
  SUGGEST_BELOW,
  SUGGEST_ANIM,
  SUGGEST_DEBOUNCE,
  SUGGEST_REMOTE,
  SUGGEST_PAGES,
  suggestion,
  shortUrl,
  t,
  startX,
} from "./common.mjs";

const { History } = ChromeUtils.importESModule("chrome://mosaic/content/modules/History.sys.mjs");
const { Bookmarks } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Bookmarks.sys.mjs");

const SUGGEST_BOOKMARKS = 2; // of the pages suggested, bookmarks at most (first)
const PAGES_DEBOUNCE = 100; // ms typing pauses before pages that match are looked for

/**
 * The channel an address bar's page hears its suggestions on: the window's
 * (`shell:suggestions`), or a pane bar's (`pane:suggestions`).
 *
 * @param {MosaicShell} shell the window's
 * @param {UiView} view the address bar's view
 * @returns {string}
 */
const channelFor = (shell, view) => (view === shell.shellView ? "shell:suggestions" : "pane:suggestions");

/**
 * The Shell's part for the address bars: the search engine menu, addresses
 * completed as they're typed, and the suggestions under them (what's typed, the
 * engine's, bookmarks and pages from history).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * The engine button at the start of an address bar (`rect` is the button
   * there) opens a menu of engines under it. `text` is what had been typed:
   * it carries on once an engine is chosen (or the menu is closed).
   *
   * @param {UiView} view the address bar's view
   * @param {Rect} rect in
   *   the view; anything else: nothing's done
   * @param {string} text
   */
  openEngineMenu(view, rect, text) {
    if (!isRect(rect)) return;
    const origin = view.getBounds();
    this.hideSuggestions();
    const current = Mosaic.engines.current().id;
    const items = Mosaic.engines
      .list()
      .map((e) => ({ id: "engine", arg: e.id, label: e.name, isName: true, image: e.icon, checked: e.id === current }));
    const point = { x: startX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 };
    this.openMenu({ kind: "engine", view, text: String(text ?? "").slice(0, 2000) }, { items }, point);
  },

  /**
   * What's chosen in the engine menu. An engine (`type` 'engine', `arg` its id)
   * becomes the one searched with; then, as when the menu's only closed, the
   * keyboard's back in the address bar it was opened from, holding what had
   * been typed. Closed by a press elsewhere ('close', `arg` where): the press
   * goes through to what's there instead.
   *
   * @param {string} type 'engine' or 'close'
   * @param {*} arg the engine's id; or where the press was ({ x, y, button })
   * @returns {*} nothing of use
   */
  runEngineAction(type, arg) {
    const { text, view } = this.menu;
    this.closeMenu({ refocus: false });
    if (type === "engine") Mosaic.engines.choose(String(arg));
    if (type === "close" && isPoint(arg)) return this.pressThrough?.(arg);
    if (view === this.shellView || !this.focusBarAddressOf) return this.focusAddress(text, { replace: true });
    const paneId = this.paneIdForBar?.(view);
    if (paneId) this.focusBarAddressOf(paneId, text, true);
    return undefined;
  },

  /**
   * Typing in an address bar brings up suggestions under it, the address bar
   * growing down into a panel of them: what's typed, the engine's
   * suggestions for it, and pages from history that match. The engine's are
   * fetched once typing pauses. Empty text puts them away.
   *
   * @param {UiView} view the address bar's view
   * @param {string} text what's typed (its first 2000 characters count)
   * @param {Rect} rect the
   *   address bar, in the view
   * @param {boolean} [complete=false] what's typed is to be completed too
   *   (completeAddress)
   */
  suggest(view, text, rect, complete = false) {
    text = String(text ?? "").slice(0, 2000);
    if (complete) this.completeAddress(view, text);
    const before = this.suggestions;
    if (before) {
      this.window.clearTimeout(before.debounce);
      this.window.clearTimeout(before.pagesTimer);
      before.cancelled = true;
    }
    if (!text.trim() || !isRect(rect) || this.paletteOpen || this.menu) return this.hideSuggestions();
    const typed = suggestion(text);
    typed.hint =
      typed.kind === "search"
        ? t("menus-suggest-search", { engine: Mosaic.engines.current().name })
        : t("menus-suggest-go");
    const start = text.trim().toLowerCase();
    // (Not in a private or Tor tab: what's typed would go to the engine as
    // it's typed, and from here, not through Tor; as Firefox asks for none
    // in a private window; nor in one of Firefox's own private windows.)
    const ask =
      typed.kind === "search" &&
      this.store.getSetting("searchSuggestions", true) &&
      !this.private &&
      !this.sandboxOf(this.addressTab(view))?.private;
    const kept =
      ask && before && !before.hidden && before.view === view
        ? before.remote.filter((r) => r.text.toLowerCase().startsWith(start) && r.text.toLowerCase() !== start)
        : [];
    const pagesKept = before && !before.hidden && before.view === view ? before.pages : [];
    /** @type {Suggestions} */
    const s = {
      view,
      text,
      rect,
      origin: view.getBounds(),
      typed,
      pages: pagesKept,
      remote: kept,
      selected: 0,
      hidden: false,
      cancelled: false,
    };
    if (ask) s.debounce = this.window.setTimeout(() => this.fetchSuggestions(s), SUGGEST_DEBOUNCE);
    this.suggestions = s;
    this.showSuggestions();
    s.pagesTimer = this.window.setTimeout(() => this.findPages(s), PAGES_DEBOUNCE);
  },

  /**
   * What's being typed in `view`'s address bar (`text`), completed: the site
   * visited most that starts so, or a page of it (History.completion), told
   * to the bar, which fills in the rest of it, selected, as it's typed
   * (ui/address-bar.js); and the first of the suggestions, what Enter does,
   * is going there. Unless that's turned off (Settings > General: Complete
   * addresses as you type). From the history and bookmarks here alone:
   * nothing's asked of anyone.
   *
   * @param {UiView} view the address bar's view
   * @param {string} text
   */
  async completeAddress(view, text) {
    const channel = view === this.shellView ? "shell:completion" : "pane:completion";
    const found = this.store.getSetting("addressCompletion", true) && text ? await History.completion(text) : null;
    if (this.window.closed) return;
    try {
      view.webContents.send(channel, { typed: text, value: found?.value ?? null, url: found?.url ?? null });
    } catch {}
    const s = this.suggestions;
    if (!found || !s || s.view !== view || s.text !== text || s.hidden || s.selected > 0) return;
    s.typed = { ...suggestion(found.url), title: shortUrl(found.url), hint: t("menus-suggest-go") };
    this.showSuggestions();
  },

  /**
   * Bookmarks that match, first, then pages from history (Firefox's). One
   * search at a time (each reads through all of history): the last asked
   * for while one runs goes once it's done.
   *
   * @param {Suggestions} s the suggestions asked for, as suggest made them
   *   (this.suggestions); nothing's done once they're not the latest, or put away
   */
  findPages(s) {
    if (this.suggestions !== s || s.hidden) return;
    if (this.pagesSearch) {
      this.pagesSearch.next = s;
      return;
    }
    /** @type {{ next: Suggestions|null }} */
    const search = (this.pagesSearch = { next: null });
    const { text } = s;
    Promise.all([
      History.search(text, SUGGEST_PAGES + 1),
      Bookmarks.search(text, SUGGEST_BOOKMARKS).catch(() => /** @type {FoundPage[]} */ ([])),
    ])
      .then(([found, marked]) => {
        if (this.suggestions !== s || s.hidden || s.selected > 0) return;
        const going = normalizeInput(text)?.url;
        const item = (/** @type {string} */ kind) => (/** @type {FoundPage} */ p) => ({
          kind,
          text: p.url,
          title: p.title || p.url,
          hint: p.title ? shortUrl(p.url) : "",
        });
        const bookmarks = marked.filter((p) => p.url !== going).map(item("bookmark"));
        const seen = new Set(bookmarks.map((b) => b.text));
        const pages = found.filter((p) => p.url !== going && !seen.has(p.url)).map(item("page"));
        s.pages = [...bookmarks, ...pages].slice(0, SUGGEST_PAGES);
        this.showSuggestions();
      })
      .finally(() => {
        this.pagesSearch = null;
        if (search.next) this.findPages(search.next);
      });
  },

  /**
   * The tab an address bar's for: the window's, the focused pane's; a pane
   * bar's, its pane's.
   *
   * @param {UiView} view the address bar's view
   * @returns {MosaicTab|null} null if there's none
   */
  addressTab(view) {
    if (view === this.shellView) return this.focusedTab();
    const paneId = this.paneIdForBar?.(view);
    const found = paneId && this.findPane(paneId);
    return found ? this.tabs.get(found.pane.active) : null;
  },

  /**
   * The engine's suggestions for what's typed (`s.text`), fetched and shown:
   * SUGGEST_REMOTE of them at most, each a search whatever it looks like.
   * Dropped if more's been typed since, they've been put away, or another's
   * been picked with the arrow keys meanwhile.
   *
   * @param {Suggestions} s the suggestions asked for, as suggest made them
   *   (this.suggestions)
   */
  async fetchSuggestions(s) {
    if (this.suggestions !== s || s.hidden || s.cancelled) return;
    const found = await Mosaic.engines.suggestions(s.text);
    // (Once another's been picked with the arrow keys, the list stays as it is.)
    if (this.suggestions !== s || s.hidden || s.cancelled || s.selected > 0) return;
    const typed = s.text.trim().toLowerCase();
    s.remote = found
      .filter((x) => x.trim().toLowerCase() !== typed)
      .slice(0, SUGGEST_REMOTE)
      // (Searched for, whatever they look like: an engine's word, not the
      // user's, never an address gone to as if typed.)
      .map((x) => ({ ...suggestion(x.trim()), kind: "search", remote: true }));
    this.showSuggestions();
  },

  /**
   * The panel goes right under the address bar, exactly as wide, joining it.
   * It grows or shrinks to fit (animated in the view); while it shrinks, the
   * view keeps its size until it has.
   */
  showSuggestions() {
    const s = this.suggestions;
    if (!s) return;
    s.items = [s.typed, ...s.remote, ...s.pages];
    const left = s.origin.x + s.rect.x;
    const top = s.origin.y + s.rect.y + s.rect.height - SUGGEST_OVERLAP;
    const x = Math.floor(left) - SUGGEST_SIDE;
    const y = Math.floor(top);
    const panel = {
      left: left - x,
      top: top - y,
      width: s.rect.width,
      height: s.items.length * SUGGEST_ROW + SUGGEST_PAD * 2 + 1 + SUGGEST_OVERLAP,
    };
    const height = Math.ceil(panel.top + panel.height) + SUGGEST_BELOW;
    const shown = this.suggestView.getVisible() ? this.suggestView.getBounds() : null;
    this.window.clearTimeout(this.suggestTrim);
    this.suggestView.setBounds({
      x,
      y,
      width: Math.ceil(left + s.rect.width) + SUGGEST_SIDE - x,
      height: shown && shown.x === x && shown.y === y ? Math.max(shown.height, height) : height,
    });
    this.suggestTrim = this.window.setTimeout(() => {
      if (this.suggestions === s && !s.hidden) this.suggestView.setBounds({ ...this.suggestView.getBounds(), height });
    }, SUGGEST_ANIM + 40);
    this.suggestView.webContents.send("suggest:show", { items: s.items, typed: s.text, selected: s.selected, panel });
    if (this.preview) this.hidePreview?.();
    this.suggestView.setVisible(true);
    s.view.webContents.send(channelFor(this, s.view), s.items);
  },

  /**
   * The address bar moved its pick to `index` (0: what was typed).
   *
   * @param {UiView} view the address bar's view; nothing's done unless
   *   the suggestions are its
   * @param {number} index
   */
  selectSuggestion(view, index) {
    const s = this.suggestions;
    if (s?.view !== view || s.hidden || !Number.isInteger(index)) return;
    s.selected = Math.max(0, Math.min(index, s.items.length - 1));
    this.suggestView.webContents.send("suggest:select", s.selected);
  },

  /**
   * Put away: the panel shrinks back into the address bar (or, `instant`,
   * just goes).
   *
   * @param {object} [options]
   * @param {boolean} [options.instant=false]
   */
  hideSuggestions({ instant = false } = {}) {
    const s = this.suggestions;
    if (!s || s.hidden) return;
    s.hidden = true;
    this.window.clearTimeout(s.debounce);
    this.window.clearTimeout(s.pagesTimer);
    this.window.clearTimeout(this.suggestTrim);
    s.view.webContents.send(channelFor(this, s.view), [], instant);
    this.suggestView.webContents.send("suggest:hide", instant);
    if (instant) return this.suggestView.setVisible(false);
    this.suggestTrim = this.window.setTimeout(() => {
      if (this.suggestions === s) this.suggestView.setVisible(false);
    }, SUGGEST_ANIM + 40);
    return undefined;
  },

  /**
   * What's gone to for `input`, an address bar's text as Enter's pressed:
   * one of the engine's suggestions picked with the arrow keys (its text put
   * in the field as it's picked) is searched for, as one clicked is, never
   * gone to as an address typed, whatever it looks like; anything else, as
   * it is.
   *
   * @param {string} input
   * @returns {string} the address of a search for it, for an engine's
   *   suggestion; otherwise `input`
   */
  pickedSuggestion(input) {
    const s = this.suggestions;
    const item = s && !s.hidden && s.selected > 0 ? s.items?.[s.selected] : null;
    return item?.remote && item.text === String(input).trim() ? searchUrl(item.text) : input;
  },

  /**
   * From the suggestions' panel (ui/suggest.js). `choose`: the suggestion at
   * index `arg` clicked. They're put away and it's gone to, in the tab its
   * address bar's for: an engine's, searched for; any other, as an address
   * bar's text.
   *
   * @param {string} type
   * @param {*} arg choose's index
   * @returns {*} nothing of use
   */
  handleSuggestMessage(type, arg) {
    if (type !== "choose") return;
    const s = this.suggestions;
    const item = s?.items?.[Number(arg)];
    if (!item) return;
    this.hideSuggestions();
    const text = item.remote ? searchUrl(item.text) : item.text;
    if (s.view === this.shellView) return this.navigate(text);
    this.handlePaneMessage?.(s.view, "navigate", text);
  },
};
