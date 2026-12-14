/**
 * @file
 * Tabs and windows closed lately, and windows saved to open again later.
 *
 * What's closed is Firefox's (SessionStore keeps each window's closed tabs,
 * and the windows closed): listed here newest first, for the history page
 * and the palette to open again. Not a tab that was in a sandbox (as
 * private as a private window's: Ctrl+Shift+T alone brings one back), nor
 * a sidebar's site, nor a new tab page with nothing behind it.
 *
 * A saved session is a window as it was: its strip's entries, each split's
 * layout and panes, each pane's tabs (their addresses and titles; nothing
 * they kept, so they open signed in as the browser is, or a sandbox's
 * signed out, as a saved split's do). Private tabs, and those with Tor,
 * aren't saved. Kept in our store's settings.
 */

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  Sidebar: "chrome://mosaic/content/modules/Sidebar.sys.mjs",
  SessionStore: "moz-src:///browser/components/sessionstore/SessionStore.sys.mjs",
  PrivateBrowsingUtils: "resource://gre/modules/PrivateBrowsingUtils.sys.mjs",
});

const { readTree, readPanes } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Home.sys.mjs");
const { zoneCount } = ChromeUtils.importESModule("chrome://mosaic/content/modules/core/snap-layouts.sys.mjs");

const SAVED = "sessions.saved";
const MAX_SAVED = 50;
const MAX_ENTRIES = 5000; // a saved session's strip entries (only to keep what's read sane)
const CLOSED_SHOWN = 50;
const NEW_TAB_URL = "chrome://mosaic/content/ui/pages/newtab.html";
const BLANK = new Set(["about:blank", "about:newtab", "about:home", "about:privatebrowsing"]);

/**
 * An id for a new saved session: the time and a few random characters.
 *
 * @returns {string}
 */
const newId = () => `w${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
/**
 * `value` as text, trimmed, then cut to `max` characters (null or undefined:
 * empty).
 *
 * @param {*} value
 * @param {number} max
 * @returns {string}
 */
const text = (value, max) =>
  String(value ?? "")
    .trim()
    .slice(0, max);
/**
 * Our store (Store.instance), where the saved sessions are kept.
 *
 * @returns {object}
 */
const store = () => lazy.Store.instance;

/**
 * The page a closed tab was showing ({ url, title }); null for one not to
 * list (see the top).
 *
 * @param {object} state the tab's state, as Firefox's session has it
 * @returns {{ url: string, title: string }|null}
 */
function pageOf(state) {
  if (!state || state.userContextId || state.extData?.[lazy.Sidebar.SESSION_KEY]) return null;
  const entries = Array.isArray(state.entries) ? state.entries : [];
  const entry = entries[Math.max(0, Math.min(entries.length, Number(state.index) || entries.length) - 1)];
  const url = String(entry?.url ?? "");
  if (!url || (entries.length === 1 && (BLANK.has(url) || url.startsWith(NEW_TAB_URL)))) return null;
  return { url, title: String(entry.title ?? "") };
}

/**
 * One entry of a saved session: a split's layout (or 0, one pane) and its
 * panes, its name, whether it's pinned, and the name of the workspace it
 * was in (and whether that was the window's first, by the name it's given:
 * that's in the language of the time). Null if it isn't one.
 *
 * @param {*} raw as the window describes it, or as the file has it
 * @returns {object|null} { tree, panes, name, pinned, workspace,
 *   firstWorkspace, tabGroup }
 */
function readEntry(raw) {
  const tree = raw?.tree === 0 ? 0 : readTree(raw?.tree);
  const panes = tree !== null && readPanes(raw.panes, tree === 0 ? 1 : zoneCount(tree));
  if (!panes) return null;
  return {
    tree,
    panes,
    name: text(raw.name, 80) || null,
    pinned: Boolean(raw.pinned),
    workspace: text(raw.workspace, 40),
    firstWorkspace: raw.firstWorkspace === true,
    tabGroup: readTabGroup(raw.tabGroup),
  };
}

/**
 * An entry's tab group, as a saved session keeps it: { key (the same for
 * each of its entries), name, color, collapsed }, or null.
 *
 * @param {*} raw
 * @returns {{ key: string, name: string, color: string, collapsed: boolean
 *   }|null}
 */
function readTabGroup(raw) {
  const key = text(raw?.key, 40);
  if (!key) return null;
  return { key, name: text(raw.name, 60), color: text(raw.color, 12), collapsed: Boolean(raw.collapsed) };
}

/**
 * How many tabs a saved session's `entries` hold, in all their panes.
 *
 * @param {object[]} entries as readEntry gives each
 * @returns {number}
 */
const tabsIn = (entries) => entries.reduce((n, e) => n + e.panes.reduce((m, p) => m + p.tabs.length, 0), 0);

/**
 * What's been closed lately (Firefox's, listed here) and the windows saved
 * (kept in our store's settings): listed, saved, renamed and removed, and
 * whoever listens told as either changes.
 */
export const Sessions = {
  listeners: new Set(),
  // The lists as last read (null: to read again), kept till they change:
  // the palette asks for them as each key's typed.
  closedKept: null,
  savedKept: null,

  /** Told of what's closed, and what's saved, as they change (Mosaic.init). */
  init() {
    Services.obs.addObserver(() => {
      this.closedKept = null;
      this.notify();
    }, "sessionstore-closed-objects-changed");
    // (A window closed takes its closed tabs with it.)
    Services.obs.addObserver(() => (this.closedKept = null), "domwindowclosed");
    store().onChange((change) => {
      if (change?.key === SAVED) this.savedKept = null;
    });
  },

  /**
   * `listener()` as what's closed, or what's saved, changes. Gives back what
   * stops that.
   *
   * @param {() => void} listener
   * @returns {Function} call it to stop listening
   */
  onChanged(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  },

  /** Every listener told (onChanged). */
  notify() {
    for (const listener of [...this.listeners]) {
      try {
        listener();
      } catch (error) {
        console.error("Mosaic Browser: sessions listener", error);
      }
    }
  },

  // ---- Closed ----

  /**
   * What's been closed, newest first: { id (Firefox's closedId), kind ('tab'
   * or 'window'), title, url (a tab's; a window's, its page in front),
   * tabs (a window's, how many), closedAt }. A tab from every window open
   * (not a private window of Firefox's own), and each window closed.
   *
   * @param {number} [limit=CLOSED_SHOWN] how many at most (never more than
   *   CLOSED_SHOWN)
   * @returns {{ id: number, kind: string, title: string, url: string, tabs:
   *   number, closedAt: number }[]} copies: the caller's to change
   */
  closed(limit = CLOSED_SHOWN) {
    this.closedKept ??= this.readClosed();
    return this.closedKept.slice(0, limit).map((item) => ({ ...item }));
  },

  /**
   * What's been closed, read from Firefox's session as it is now: as closed()
   * lists it, the newest CLOSED_SHOWN.
   *
   * @returns {{ id: number, kind: string, title: string, url: string, tabs:
   *   number, closedAt: number }[]}
   */
  readClosed() {
    const store = lazy.SessionStore;
    const items = [];
    for (const window of Services.wm.getEnumerator("navigator:browser")) {
      if (window.closed || lazy.PrivateBrowsingUtils.isWindowPrivate(window)) continue;
      let tabs = [];
      try {
        tabs = store.getClosedTabDataForWindow(window);
      } catch {}
      for (const tab of tabs) {
        const page = pageOf(tab.state);
        if (page)
          items.push({
            id: tab.closedId,
            kind: "tab",
            title: String(tab.title || page.title || page.url),
            url: page.url,
            tabs: 1,
            closedAt: Number(tab.closedAt) || 0,
          });
      }
    }
    let windows = [];
    try {
      windows = store.getClosedWindowData();
    } catch {}
    for (const window of windows) {
      if (window.isPrivate) continue;
      const tabs = Array.isArray(window.tabs) ? window.tabs : [];
      const pages = tabs.map(pageOf).filter(Boolean);
      if (!pages.length) continue;
      const front = pageOf(tabs[(Number(window.selected) || 1) - 1]) ?? pages[0];
      items.push({
        id: window.closedId,
        kind: "window",
        title: front.title || front.url,
        url: front.url,
        tabs: pages.length,
        closedAt: Number(window.closedAt) || 0,
      });
    }
    return items.sort((a, b) => b.closedAt - a.closedAt).slice(0, CLOSED_SHOWN);
  },

  /**
   * Whether `id` (Firefox's closedId) is a closed window's, not a closed tab's.
   *
   * @param {number} id
   * @returns {boolean}
   */
  isClosedWindow(id) {
    try {
      return lazy.SessionStore.getClosedWindowData().some((w) => w.closedId === id);
    } catch {
      return false;
    }
  },

  /**
   * Off the list (it can't be opened again).
   *
   * @param {number} id a closed tab's or window's (Firefox's closedId)
   */
  forgetClosed(id) {
    try {
      if (this.isClosedWindow(id)) lazy.SessionStore.forgetClosedWindowById(id);
      else lazy.SessionStore.forgetClosedTabById(id, { includePrivate: false });
    } catch {}
  },

  // ---- Saved ----

  /**
   * Each as the history page lists it: { id, name, savedAt, tabs, splits }.
   *
   * @returns {{ id: string, name: string, savedAt: number, tabs: number,
   *   splits: number }[]} newest first; copies: the caller's to change
   */
  saved() {
    this.savedKept ??= this.all().map((s) => ({
      id: s.id,
      name: s.name,
      savedAt: s.savedAt,
      tabs: tabsIn(s.entries),
      splits: s.entries.filter((e) => e.tree !== 0).length,
    }));
    return this.savedKept.map((s) => ({ ...s }));
  },

  /**
   * Every saved session, whole, newest first: { id, name, savedAt, active,
   * entries }, its entries read again (readEntry) and what isn't one left out.
   *
   * @returns {object[]}
   */
  all() {
    const list = store().getSetting(SAVED, []);
    // (Read again as each was saved, through readEntry, not taken as the
    // file has it: only web addresses, opened as typed, whatever's in it.)
    return (Array.isArray(list) ? list : [])
      .filter((s) => s && typeof s.id === "string" && Array.isArray(s.entries))
      .map((s) => ({ ...s, entries: s.entries.slice(0, MAX_ENTRIES).map(readEntry).filter(Boolean) }));
  },

  /**
   * The saved session `id`, whole (as all() gives it), or null.
   *
   * @param {string} id
   * @returns {object|null}
   */
  find(id) {
    return this.all().find((s) => s.id === id) ?? null;
  },

  /**
   * With as many saved as there's room for (MAX_SAVED), what to tell the
   * user (none is dropped for another); else null.
   *
   * @returns {string|null}
   */
  full() {
    return this.all().length >= MAX_SAVED ? lazy.L10n.t("history-save-full", { count: MAX_SAVED }) : null;
  },

  /**
   * A window as Shell.describeWindow has it ({ entries, active }), by `name`:
   * first on the list. Answers it, or null if there was nothing to save (or
   * no room: full).
   *
   * @param {string} name cut to 80 characters; empty: an unnamed one's
   * @param {object} described { entries, active }
   * @returns {{ id: string, name: string, savedAt: number, active: number,
   *   entries: object[] }|null}
   */
  save(name, described) {
    if (this.full()) return null;
    const entries = (Array.isArray(described?.entries) ? described.entries : [])
      .slice(0, MAX_ENTRIES)
      .map(readEntry)
      .filter(Boolean);
    if (!entries.length) return null;
    const active = Math.max(0, Math.min(entries.length - 1, Number.parseInt(described.active, 10) || 0));
    const session = {
      id: newId(),
      name: text(name, 80) || lazy.L10n.t("history-session-unnamed"),
      savedAt: Date.now(),
      active,
      entries,
    };
    store().setSetting(SAVED, [session, ...this.all()]);
    this.notify();
    return session;
  },

  /**
   * Saved session `id` named `name` (cut to 80 characters). Nothing's done if
   * there's no such session, or the name's empty.
   *
   * @param {string} id
   * @param {string} name
   */
  rename(id, name) {
    const list = this.all();
    const session = list.find((s) => s.id === id);
    const named = text(name, 80);
    if (!session || !named) return;
    session.name = named;
    store().setSetting(SAVED, list);
    this.notify();
  },

  /**
   * Saved session `id` off the list, for good.
   *
   * @param {string} id
   */
  remove(id) {
    store().setSetting(
      SAVED,
      this.all().filter((s) => s.id !== id),
    );
    this.notify();
  },
};
