// @ts-check
/**
 * @file
 * A window's sidebar: its panel (shown, hidden, pinned, resized; the pointer
 * watched while it's over the page), which panels it has, and what they show
 * (what a panel asks, and what's opened from one).
 */

import { Mosaic, t } from "../common.mjs";
import { CHANGED_AFTER, HISTORY_PAGE, BUILT_IN, siteOfPanel, keptRunning } from "./common.mjs";

const { Native } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Native.sys.mjs");
const { Sidebar } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sidebar.sys.mjs");
const { Bookmarks } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Bookmarks.sys.mjs");
const { History } = ChromeUtils.importESModule("chrome://mosaic/content/modules/History.sys.mjs");

const LEAVE_AFTER = 450; // ms the pointer's been away before a peek, or a panel over the page, goes
const WATCH_EVERY = 100; // ms between looks at the pointer meanwhile
const MARGIN = 16; // px the pointer can stray out of it meanwhile

/**
 * The sidebar's panels, a part of a window's Shell: its methods, added to the
 * Shell's own (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Its panel ----

  /**
   * Panel `panel` out (a click on its icon, a command, a site just
   * pinned...); a click on the icon of the panel that's out puts it away
   * (`toggle`). Its icons come out first, if they weren't; out in a peek,
   * they stay now.
   *
   * @param {string} panel 'bookmarks', 'history'..., or 'site:<id>'
   * @param {object} [options]
   * @param {boolean} [options.toggle=false]
   * @param {boolean} [options.focus=false] the keyboard to it
   */
  showSidebarPanel(panel, { toggle = false, focus = false } = {}) {
    if (!this.sidebarOn() || !this.sidebarPanels().includes(panel) || this.fullscreenBrowser()) return;
    if (toggle && this.sidebar.open && this.sidebar.panel === panel) return this.hideSidebarPanel();
    if (!this.sidebar.shown) {
      Sidebar.set("shown", true);
      this.sidebar.shown = true;
      this.sidebar.peeking = false;
      this.moveSidebar("rail", true);
      this.stopWatchingSidebarPointer();
    }
    Sidebar.set("panel", panel);
    this.sidebar.panel = panel;
    // (A custom panel kept running, its page in another window: brought here.)
    const site = Sidebar.site(siteOfPanel(panel));
    if (keptRunning(site) && this.panelElsewhere(site.id)) this.bringPanelHere(site.id);
    if (!this.sidebar.open) {
      this.sidebar.open = true;
      this.slideSidebarPanel(true);
    } else {
      this.applyLayout();
    }
    this.watchSidebarPointer();
    this.sendSidebarState();
    this.sendState();
    if (focus) this.focusSidebar();
    return undefined;
  },

  /** Its panel away (a click on its icon again, its hide button, Esc). */
  hideSidebarPanel() {
    if (!this.sidebar?.open) return;
    const hadKeyboard = this.sidebarHasFocus();
    this.sidebar.open = false;
    if (this.menu?.sidebar) this.closeMenu({ refocus: false });
    this.slideSidebarPanel(false);
    this.sendSidebarState();
    if (hadKeyboard) this.focusPage();
  },

  /** Its panel gone at once, not slid away (what it showed is gone). */
  dropSidebarPanel() {
    if (!this.sidebar.open && !this.sidebar.progress) return;
    const hadKeyboard = this.sidebarHasFocus();
    Object.assign(this.sidebar, { open: false, progress: 0, motion: null, resizing: false });
    // (Its icons may still be sliding: the timer stops once nothing is.)
    if (!this.sidebar.railMotion) {
      this.window.clearInterval(this.sidebar.motionTimer);
      this.sidebar.motionTimer = null;
    }
    if (this.menu?.sidebar) this.closeMenu({ refocus: false });
    this.sendSidebarState();
    if (hadKeyboard) this.focusPage();
  },

  /**
   * Its pin: its panel pinned out, the page making room (kept, for every
   * window), or out over the page again.
   *
   * @param {boolean} pinned
   */
  pinSidebarPanel(pinned) {
    Sidebar.set("pinned", pinned);
  },

  /**
   * While its icons peek, or its panel's out over the page (not pinned, and
   * set to: Settings > Sidebar):
   * what's out goes once the pointer's been away from the sidebar (its
   * icons, the panel, a site's page in it) a moment. Only once the pointer's
   * been over it since (a panel opened from a page's menu, or the keyboard,
   * waits for it), and not while a menu or dialog is open, or it's being
   * dragged wider.
   */
  watchSidebarPointer() {
    const watching = () =>
      this.sidebarOut() &&
      (this.sidebar.peeking || (this.sidebar.open && !this.sidebarDocked() && Sidebar.settings().autoHide));
    if (this.sidebar.watch || !watching()) return;
    this.sidebar.awayFrom = 0;
    this.sidebar.reached = false;
    this.sidebar.watch = this.window.setInterval(() => {
      if (this.window.closed || !watching()) return this.stopWatchingSidebarPointer();
      const b = this.sidebarBounds();
      const at = Native.cursorIn(this.window);
      const busy = this.sidebar.resizing || this.menu || this.paletteOpen || this.sidebar.motion;
      const near =
        !b ||
        !at ||
        (at.x >= b.x - MARGIN &&
          at.x <= b.x + b.width + MARGIN &&
          at.y >= b.y - MARGIN &&
          at.y <= b.y + b.height + MARGIN);
      if (near && !busy) this.sidebar.reached = true;
      if (busy || near || !this.sidebar.reached) {
        this.sidebar.awayFrom = 0;
        return undefined;
      }
      this.sidebar.awayFrom ||= Date.now();
      if (Date.now() - this.sidebar.awayFrom < LEAVE_AFTER) return undefined;
      this.sidebar.awayFrom = 0;
      if (this.sidebar.peeking) this.closeSidebar();
      else this.hideSidebarPanel();
      return undefined;
    }, WATCH_EVERY);
  },

  /** The watch on the pointer (watchSidebarPointer) stopped. */
  stopWatchingSidebarPointer() {
    if (!this.sidebar?.watch) return;
    this.window.clearInterval(this.sidebar.watch);
    this.sidebar.watch = null;
  },

  /**
   * Its panel dragged wider or narrower (`done`: let go, and kept for every
   * window).
   *
   * @param {number} width px; kept within the least and most it can be
   * @param {boolean} done
   */
  resizeSidebar(width, done) {
    if (!this.sidebarIsOpen() || !Number.isFinite(width)) return;
    this.sidebar.resizing = !done;
    this.sidebar.width = Math.round(Math.min(Sidebar.MAX_WIDTH, Math.max(Sidebar.MIN_WIDTH, width)));
    if (done) {
      Sidebar.set("width", this.sidebar.width);
      this.sidebar.width = null; // (the store's from now on)
    }
    this.applyLayout();
  },

  // ---- Its panels ----

  /**
   * The panels it has: its own that are on (Settings > Sidebar), then the
   * pinned sites; none while it's turned off (sidebarOn).
   *
   * @returns {string[]} 'bookmarks', 'history'..., then 'site:<id>' for each
   *   site
   */
  sidebarPanels() {
    if (!this.sidebarOn()) return [];
    return [...this.ownSidebarPanels(), ...Sidebar.sites().map((s) => `site:${s.id}`)];
  },

  /**
   * Its own panels it has now: those that are on (Settings > Sidebar), then
   * Media while it has it (the media controls put there, and a tab with
   * sound: ../media.mjs).
   *
   * @returns {string[]}
   */
  ownSidebarPanels() {
    const { panels, enabled } = Sidebar.settings();
    this.sidebarMediaShown = Boolean(this.mediaInSidebar?.());
    if (!enabled) return [];
    return [...BUILT_IN.filter((p) => panels[p]), ...(this.sidebarMediaShown ? ["media"] : [])];
  },

  /**
   * `panel`, if the sidebar has it (sidebarPanels); else the first it has, or
   * null if it has none.
   *
   * @param {string|null} panel
   * @returns {string|null}
   */
  sidebarPanelOr(panel) {
    const panels = this.sidebarPanels();
    return panels.includes(panel) ? panel : (panels[0] ?? null);
  },

  /**
   * Settings changed (here or in another window): what it shows follows.
   * (Whether it was last turned on, and the panel it last showed, are for
   * new windows: each window's is its own.)
   *
   * @param {string} key the store's key: 'sidebar.pinned', 'sidebar.sites'...
   */
  sidebarSettingsChanged(key) {
    if (key === "sidebar.shown" || key === "sidebar.panel") return;
    if (key === "sidebar.sites") {
      this.syncSidebarSites();
      this.keepPanelsRunning();
    }
    // (Turned off: all of it away, its sites' pages closed, and new windows
    // start without it too once it's on again. On: its button's back, and its
    // custom panels set to keep running run again.)
    if (key === "sidebar.enabled") {
      if (this.sidebarOn()) {
        this.keepPanelsRunning();
      } else {
        Sidebar.set("shown", false);
        this.closeSidebar({ refocus: true });
        for (const siteId of [...this.sidebarTabs.keys()]) this.closeSiteTab(siteId);
      }
    }
    // (The panel showing gone, a site unpinned or a panel turned off: it
    // goes too, at once; the next to come out is whichever's clicked.)
    if (!this.sidebarPanels().includes(this.sidebar.panel)) this.dropSidebarPanel();
    // (Pinned no more, or set to go: out over the page, it goes once the pointer leaves.)
    if (key === "sidebar.pinned" || key === "sidebar.autoHide") this.watchSidebarPointer();
    this.applyLayout();
    this.sendSidebarState();
    this.sendState(); // (the strip's UI: the side it peeks from)
  },

  /**
   * Something a panel of its own shows changed (`kind`: 'bookmarks',
   * 'history', 'downloads', 'tabs', 'notes'): it's told, if that panel's
   * showing, a moment after (changes that come together, once).
   *
   * @param {string} kind
   */
  sidebarChanged(kind) {
    if (!this.sidebarView || this.window.closed || !this.sidebarIsOpen() || this.sidebar.panel !== kind) return;
    if (this.sidebar.timers.has(kind)) return;
    this.sidebar.timers.set(
      kind,
      this.window.setTimeout(() => {
        this.sidebar.timers.delete(kind);
        if (!this.window.closed) this.sidebarView.webContents.send("sidebar:changed", kind);
      }, CHANGED_AFTER),
    );
  },

  // ---- What its panels show ----

  /**
   * What its view asks for, to show in a panel: the bookmarks
   * ('sidebar:bookmarks'), history's visits for a search ('sidebar:history'),
   * the downloads, every window's tabs, a site's note. Null for anything else.
   *
   * @param {string} channel
   * @param {*[]} args what came with it: the first says what of it (a search, a
   *   site)
   * @returns {*} the answer, or a promise of it
   */
  answerSidebar(channel, args) {
    const [a] = args;
    switch (channel) {
      case "sidebar:bookmarks":
        return Bookmarks.tree();
      case "sidebar:history": {
        // (All of it each time, as long as it's been made for the same
        // search, longer by a page for "Show more" (`before` said): it keeps
        // its place as history changes, and each page is there once a day.)
        const text = String(a?.text ?? "");
        const shown = this.sidebar.history;
        const limit = shown.text === text ? shown.limit : HISTORY_PAGE;
        this.sidebar.history = {
          text,
          limit: shown.text === text && Number.isFinite(a?.before) ? limit + HISTORY_PAGE : limit,
        };
        return History.visits({ text, before: null, limit: this.sidebar.history.limit });
      }
      case "sidebar:downloads":
        return Mosaic.downloads.list({ limit: 100, query: String(a ?? ""), scope: this.downloadsScope() });
      case "sidebar:tabs":
        return this.everyWindowsTabs();
      case "sidebar:media":
        return this.mediaSessions?.() ?? [];
      case "sidebar:gaming":
        return this.gamingPanel?.() ?? null;
      case "sidebar:note":
        return { text: Mosaic.notes.get(String(a ?? "")), sites: Mosaic.notes.sites() };
    }
    return null;
  },

  /**
   * Every window's tabs, as its Tabs panel lists them (this window first),
   * as their strips have them: each entry a tab, or a split, with how it's
   * laid out (`tree`: its splits, each a `dir` and `ratio` of its two
   * sides, its panes numbered in order, as the layout's template has it)
   * and each of its panes' tabs (stacked: one showing, the rest behind).
   *
   * @returns {object[]} a window each: { id, title, kind, count, entries }
   */
  everyWindowsTabs() {
    const shells = [this, ...[...Mosaic.shells].filter((s) => s !== this && !s.window.closed)];
    return shells.map((shell, i) => {
      shell.uid ??= Mosaic.ids.window = (Mosaic.ids.window ?? 0) + 1;
      const tabOf = (/** @type {string} */ id, /** @type {boolean} */ shown, /** @type {boolean} */ active) => {
        const tab = shell.tabs.get(id);
        return {
          id,
          title: shell.titleOf(tab),
          url: shell.displayUrl(tab),
          icon: shell.faviconOf(tab),
          shown,
          active,
          asleep: shell.asleep(tab) || Boolean(tab.hibernating),
          playing: Boolean(tab.gtab.soundPlaying) && !tab.gtab.muted,
          // (Its mark: a private one's mask, or a sandbox's box, in their colours.)
          sandbox: shell.markOf(tab)
            ? {
                color: shell.markOf(tab).color,
                private: Boolean(shell.markOf(tab).private),
                tor: Boolean(shell.markOf(tab).tor),
              }
            : null,
        };
      };
      return {
        id: shell.uid,
        title: i === 0 ? t("sidebar-tabs-this-window") : t("sidebar-tabs-window", { number: i + 1 }),
        kind: shell.kind,
        count: shell.tabs.size,
        entries: shell.groups.map((group) => {
          const front = group.id === shell.activeGroupId;
          const { tree, zones } = group.layout.toTemplate();
          return {
            id: group.id,
            front,
            pinned: Boolean(group.pinned),
            split: group.layout.isSplit,
            name: group.layout.isSplit ? (group.name ?? null) : null,
            tree,
            panes: zones.map((pane, zone) => {
              const focused = pane.id === group.layout.focusedPaneId;
              return {
                zone,
                focused,
                tabs: pane.tabs.map((id) => tabOf(id, id === pane.active, front && focused && id === pane.active)),
              };
            }),
          };
        }),
      };
    });
  },

  /**
   * A page from a panel (a bookmark, history), opened: here, in the tab in
   * front ('current'), or in a new one ('tab', shown; 'background'); one in
   * a new sandbox ('sandbox'), a private one ('private'), one with Tor
   * ('tor'); or in a new pane beside the tab in front ('split', at `side`).
   *
   * @param {string} url http, https, file or ftp; anything else isn't opened
   * @param {string} where
   * @param {string} [side="right"] 'left', 'right', 'top' or 'bottom'
   */
  openFromSidebar(url, where, side = "right") {
    if (!/^(https?|file|ftp):/i.test(url)) return;
    if (where === "sandbox" || where === "private") return void this.openPrivately(url, { kept: where === "sandbox" });
    if (where === "tor") return void (/^https?:/i.test(url) && this.openPrivately(url, { tor: true }));
    const front = this.focusedTab();
    if (where === "split" && front && !this.popup) return this.splitWith(front, url, side);
    if (where === "current" && front) {
      this.load(front, url);
      if (!this.sidebarDocked()) this.hideSidebarPanel();
      this.focusPage();
      return;
    }
    this.openTab(url, { background: where === "background" });
    this.applyLayout();
  },

  /**
   * A tab from the Tabs panel: shown (its window brought forward), or closed;
   * or a split, as a whole ('show-group', 'close-group': `tabId` is its id).
   *
   * @param {object} act
   * @param {number} act.windowId the window's, as everyWindowsTabs gave it
   * @param {string} act.tabId the tab's id, or the split's
   * @param {string} act.action 'show', 'close', 'show-group' or 'close-group'
   */
  sidebarTabAct({ windowId, tabId, action }) {
    const shell = [...Mosaic.shells].find((s) => s.uid === windowId);
    if (!shell) return undefined;
    if (action === "show-group" || action === "close-group") {
      const group = shell.groups.find((g) => g.id === String(tabId));
      if (!group) return undefined;
      if (action === "close-group") return shell.askToCloseGroup(group.id);
      shell.activateGroup(group.id);
    } else {
      const tab = shell.tabs.get(String(tabId));
      if (!tab) return undefined;
      if (action === "close") return shell.askToClose([tab]);
      shell.showTab(tab);
    }
    if (shell !== this) shell.window.focus();
    return undefined;
  },
};
