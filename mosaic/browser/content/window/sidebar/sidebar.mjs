// @ts-check
/**
 * @file
 * A window's sidebar: a column of icons at the page's right or left (Settings >
 * Sidebar), and a panel beside it. Its icons are its panels: bookmarks,
 * history, downloads, the tabs of every window, notes (each can be turned off
 * in settings), and the sites pinned to it, each a page kept as it was while
 * another shows, and the user's custom panels (their own pages,
 * Panels.sys.mjs), shown as a site is. (Part of a window's Shell: ../shell.mjs.)
 *
 * Its button, or Ctrl+B, brings its icons out (the page making room for them)
 * or puts it all away; resting the pointer at the window's side brings them out
 * too, over the page, until the pointer leaves (a peek). A click on an icon
 * slides its panel in, over the page, which keeps its size, only hidden where
 * it's covered; a click on it again (or its hide button, Esc), or the pointer
 * leaving the sidebar (unless that's turned off in settings), slides it away.
 * Pinned (its pin; kept), the page makes room for the panel, and it stays.
 *
 * Its own look (the icons, a panel's header, the bookmarks...) is a view of its
 * own (ui/sidebar.*), behind the pages as the tab strip and toolbar are
 * (window.css: the "sidebar" layer); a site's page is placed over it, where its
 * panel shows, as a pane's page is. A site's page is a tab of the window's own,
 * hidden (Firefox's hideTab), never in the strip, nor in the session
 * (Sidebar.leaveOut); it sleeps once unused for as long as a background tab
 * does, unless the site's set not to. A custom panel set to keep running has
 * one page for every window, made as the browser starts, in a window
 * (keepPanelsRunning), and moved, running still, to the window it's opened in
 * (bringPanelHere), or to another as its window closes; a window it isn't in
 * says where it is, with a button to bring it there.
 *
 * It's in this folder's files, each a part of the Shell: this one (it's
 * started, turned on and off, and takes the keyboard), place.mjs (where it is,
 * and its button in a split), panel.mjs (its panel, its panels and what they
 * show), view.mjs (its state for its view, and the view's messages),
 * site-pages.mjs (pinned sites' pages) and pinning.mjs (pinning sites, and
 * their menus); what they share is common.mjs.
 */

import { Mosaic, GUTTER } from "../common.mjs";
import { UiView } from "../views.mjs";
import { HISTORY_PAGE } from "./common.mjs";

const { Native } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Native.sys.mjs");
const { Sidebar } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sidebar.sys.mjs");
const { Icons } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Icons.sys.mjs");
const { SessionStore } = ChromeUtils.importESModule("moz-src:///browser/components/sessionstore/SessionStore.sys.mjs");

const SLEEP_CHECK = 60_000; // ms between looks for sites to put to sleep

/**
 * The sidebar's part of a window's Shell: its methods, added to the Shell's own
 * (../shell.mjs): it's started, turned on and off, and takes the keyboard.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Starting ----

  /**
   * Its view, made before the others (just after the strip's, which it
   * shows over), hidden until it's out. A new window starts as the sidebar
   * was last turned on or off, its panel out if it's pinned (and with none
   * of it out while it's turned off in Settings: sidebarOn).
   */
  prepareSidebar() {
    const kept = Sidebar.settings();
    if (!kept.enabled) kept.shown = false;
    this.sidebar = {
      shown: kept.shown, // its icons out, beside the page (its button, Ctrl+B)
      peeking: false, // its icons out over the page, from the pointer at the window's side
      open: false, // its panel out (or coming)
      panel: kept.panel,
      progress: 0, // how far out its panel is, 0 to 1 (sliding: `motion`)
      motion: null,
      rail: kept.shown ? 1 : 0, // how far out its icons are, 0 to 1 (sliding: `railMotion`)
      railMotion: null,
      reach: 0, // (put away: how far in from the window's side the pages showed from, beside it)
      motionTimer: null,
      width: null, // its panel's, while it's dragged
      resizing: false,
      watch: null,
      awayFrom: 0,
      reached: false, // (the pointer's been over it since its panel came out, or it peeked)
      timers: new Map(),
      split: false, // (the entry showing is a split: its own button's atop its icons)
      gave: false, // (put away beside a split: the panes grow into its room, ../shell/panes.mjs: paneMotionFor)
      notch: { progress: 0, motion: null }, // its button's corner in a split, bent in 0 to 1 (bending: `motion`)
      history: { text: "", limit: HISTORY_PAGE }, // what the History panel lists: its search, and how many
    };
    if (kept.shown && kept.pinned) {
      this.sidebar.panel = this.sidebarPanelOr(kept.panel);
      this.sidebar.open = Boolean(this.sidebar.panel);
      this.sidebar.progress = this.sidebar.open ? 1 : 0;
    }
    this.sidebarTabs = new Map(); // site id -> ours for its tab
    this.sidebarView = new UiView(this, "sidebar", "sidebar.html", {
      layer: "sidebar",
      full: true,
      onMessage: (channel, args) => this.handleSidebarMessage(channel, args),
      onInvoke: (channel, args) => this.answerSidebar(channel, args),
    });
    this.sidebarView.setVisible(false);
    this.sidebarView.onLoad(() => {
      this.sendSidebarState();
      this.placeSidebar();
    });
    this.watchFieldMenus?.(this.sidebarView);
    const stopStore = this.store.onChange((/** @type {{ key?: string }|undefined} */ change) => {
      if (String(change?.key ?? "").startsWith("sidebar.")) this.sidebarSettingsChanged(change.key);
    });
    const stopNotes = Mosaic.notes.onChange(() => this.sidebarChanged("notes"));
    const stopIcons = Icons.instance.onChange(() => this.sendSidebarStateSoon());
    this.gBrowser.tabContainer.addEventListener("TabAttrModified", (e) => {
      if (/** @type {FirefoxTab} */ (e.target).pbSidebarSite) this.sendSidebarStateSoon();
    });
    const ofSite = (/** @type {FirefoxBrowser} */ browser) =>
      Boolean(this.gBrowser.getTabForBrowser(browser)?.pbSidebarSite);
    // (The Notes panel out: the site of the page in front, as that changes.)
    const notesOut = () => this.sidebar.panel === "notes" && this.sidebarOut();
    this.gBrowser.tabContainer.addEventListener("TabSelect", () => notesOut() && this.sendSidebarStateSoon());
    this.gBrowser.addTabsProgressListener({
      onLocationChange: (browser) =>
        (ofSite(browser) || (notesOut() && this.focusedTab()?.gtab.linkedBrowser === browser)) &&
        this.sendSidebarStateSoon(),
      onStateChange: (browser) => ofSite(browser) && this.sendSidebarStateSoon(),
    });
    const sleeper = this.window.setInterval(() => this.restSidebarSites(), SLEEP_CHECK);
    // (A panel saved: its page, if it's open here, loads again. Its extension
    // started again, its page closes first, and is made again once it's saved.)
    const onPanelSaved = (/** @type {*} */ subject, /** @type {string} */ topic, /** @type {string} */ id) => {
      if (topic === "mosaic-panel-restarting") return this.closeSiteTab(id);
      this.reloadPanel(id);
      this.keepPanelsRunning();
      this.placeSidebar();
      return this.sendSidebarStateSoon();
    };
    Services.obs.addObserver(onPanelSaved, "mosaic-panel-saved");
    Services.obs.addObserver(onPanelSaved, "mosaic-panel-restarting");
    // (Once Firefox has put the windows' tabs back as they were, which would close one made sooner.)
    SessionStore.promiseAllWindowsRestored
      .then(() => this.window.delayedStartupPromise)
      .then(() => this.keepPanelsRunning());
    // (The window closing, as Firefox asks first whether it may: its
    // custom panels kept running move on to another, running still.)
    const mayClose = this.window.WindowIsClosing;
    if (typeof mayClose === "function" && !this.popup) {
      const handingOn = (/** @type {*[]} */ ...args) => {
        const closing = mayClose.apply(this.window, args);
        if (closing) this.handPanelsOn();
        return closing;
      };
      this.window.WindowIsClosing = handingOn;
      if (this.window.onclose === mayClose) this.window.onclose = handingOn;
    }
    // (Or closing with its last tab, or that tab dragged to another window:
    // Firefox's closeWindow, once it's agreed, if it asks.)
    const closeAs = this.window.closeWindow;
    if (typeof closeAs === "function" && !this.popup) {
      this.window.closeWindow = (/** @type {boolean} */ close, /** @type {*} */ ask, /** @type {*[]} */ ...rest) => {
        if (close && typeof ask !== "function") this.handPanelsOn();
        const asking = close && typeof ask === "function" ? () => Boolean(ask()) && (this.handPanelsOn(), true) : ask;
        return closeAs.call(this.window, close, asking, ...rest);
      };
    }
    this.stopSidebar = () => {
      stopStore();
      stopNotes();
      stopIcons();
      Services.obs.removeObserver(onPanelSaved, "mosaic-panel-saved");
      Services.obs.removeObserver(onPanelSaved, "mosaic-panel-restarting");
      // (Its panels kept running go on in another window.)
      if (!Services.startup.shuttingDown)
        Mosaic.forEachShell((shell) => shell.window.setTimeout(() => shell.keepPanelsRunning?.(), 0));
      this.window.clearInterval(sleeper);
      this.window.clearInterval(this.sidebar.motionTimer);
      this.stopWatchingSidebarPointer();
      for (const timer of this.sidebar.timers.values()) this.window.clearTimeout(timer);
    };
  },

  // ---- Turning it on and off ----

  /**
   * Its button and Ctrl+B: its icons out, beside the page (and its panel,
   * if that's pinned), or all of it away. Remembered for new windows.
   * `focus`: the keyboard to it (Ctrl+B), not from a click.
   *
   * @param {object} [options]
   * @param {boolean} [options.focus=false]
   */
  toggleSidebar({ focus = false } = {}) {
    if (!this.sidebarOn() || this.fullscreenBrowser()) return;
    if (this.sidebar.shown) {
      Sidebar.set("shown", false);
      return this.closeSidebar();
    }
    Sidebar.set("shown", true);
    this.sidebar.shown = true;
    this.sidebar.peeking = false;
    this.moveSidebar("rail", true);
    this.stopWatchingSidebarPointer();
    if (Sidebar.settings().pinned && !this.sidebar.open) {
      this.sidebar.panel = this.sidebarPanelOr(this.sidebar.panel);
      if (this.sidebar.panel) {
        this.sidebar.open = true;
        this.slideSidebarPanel(true);
      }
    }
    this.applyLayout();
    this.sendSidebarState();
    if (focus) this.focusSidebar();
    return undefined;
  },

  /**
   * All of it away: its icons, and its panel if it's out, slide off to the
   * window's side, fading; the pages have its room back at once, uncovered
   * as it goes (sidebarOverReach).
   *
   * @param {object} [options]
   * @param {boolean} [options.refocus=true] the keyboard to the page, if the
   *   sidebar had it
   */
  closeSidebar({ refocus = true } = {}) {
    if (!this.sidebar || (!this.sidebar.shown && !this.sidebar.peeking && !this.sidebar.open)) return;
    const hadKeyboard = this.sidebarHasFocus();
    // (Beside a split, the panes grow into the room it leaves; then its
    // button's corner bends in: settleSidebarNotch.)
    this.sidebar.gave = this.sidebar.shown && Boolean(this.activeGroup()?.layout.isSplit);
    this.sidebar.reach = Math.max(this.sidebarDock()?.width ?? 0, this.sidebarOverReach());
    Object.assign(this.sidebar, { shown: false, peeking: false, open: false, resizing: false });
    this.moveSidebar("progress", false);
    this.moveSidebar("rail", false);
    this.hideTip?.(this.sidebarView); // (its buttons are going)
    this.stopWatchingSidebarPointer();
    if (this.menu?.sidebar) this.closeMenu({ refocus: false });
    this.applyLayout();
    this.sendSidebarState();
    this.sendState(); // (its button)
    if (hadKeyboard && refocus) this.focusPage();
  },

  /**
   * Whether the pointer resting at the window's side brings it out here:
   * as it's set, always, or only beside a split (whose corner may not have
   * its button: sidebarNotchPlace), or never.
   *
   * @returns {boolean}
   */
  sidebarPeeks() {
    const { peek } = Sidebar.settings();
    return peek === "always" || (peek === "splits" && Boolean(this.activeGroup()?.layout.isSplit));
  },

  /**
   * The pointer resting at the window's side (the strip's UI says so): its
   * icons out over the page, until the pointer leaves them.
   */
  peekSidebar() {
    const { side } = Sidebar.settings();
    if (
      !this.sidebarOn() ||
      this.sidebar.shown ||
      this.sidebar.peeking ||
      !this.sidebarPeeks() ||
      this.menu ||
      this.paletteOpen ||
      this.fullscreenBrowser()
    )
      return;
    // (Only if it's still there: it may have moved on to the page.)
    const at = Native.cursorIn(this.window);
    if (at && (side === "left" ? at.x > GUTTER : at.x < this.window.innerWidth - GUTTER)) return;
    this.sidebar.peeking = true;
    this.moveSidebar("rail", true);
    this.watchSidebarPointer();
    this.applyLayout();
    this.sendSidebarState();
  },

  // ---- The keyboard ----

  /**
   * The keyboard to the sidebar: to the site's page in its panel, if one shows
   * and is awake; else to its own view.
   */
  focusSidebar() {
    const site = this.sidebar.open ? this.sidebarSiteTab() : null;
    if (site?.gtab.linkedBrowser && !this.asleep(site)) {
      this.window.setTimeout(() => site.gtab.linkedBrowser?.focus(), 0);
      return;
    }
    this.giveFocus(this.sidebarView);
    this.sidebarView.webContents.send("sidebar:focus");
  },

  /**
   * Whether the keyboard's in the sidebar: in its own view, or in the site's
   * page that shows.
   *
   * @returns {boolean}
   */
  sidebarHasFocus() {
    if (!this.sidebarView) return false;
    const site = this.sidebarShownTab();
    return this.sidebarView.isFocused() || (Boolean(site) && this.document.activeElement === site.gtab.linkedBrowser);
  },

  /**
   * The page in the sidebar when the keyboard's in it (for Back, Reload,
   * zoom...: ../commands.mjs), else null.
   *
   * @returns {MosaicTab|null} ours for the site's tab
   */
  sidebarFocusedTab() {
    const site = this.sidebarShownTab();
    return site && this.document.activeElement === site.gtab.linkedBrowser ? site : null;
  },
};
