// @ts-check
/**
 * @file
 * One browser window:
 * the tab strip lists groups, a group being a single tab or a split of
 * several panes, each pane in a split with its own tabs. Here every tab is
 * one of Firefox's (gBrowser's), which does what a tab does (loading pages,
 * their history, session restore, devtools...): this decides which of them
 * show and where, and draws the rest, our interface (ui/), over and under
 * them.
 *
 * The window's own document (browser.xhtml) keeps Firefox's tabs and their
 * pages; its bars (the tab strip, the toolbar) are hidden (window.css), and
 * our tab strip and toolbar (ui/shell.html) fill the window behind the
 * pages, which sit where the layout puts them (applyLayout). Each of our
 * other views (menus, the palette, pane bars, previews...) is a frame over
 * them (views.mjs).
 *
 * Here: the Shell made and started. The rest of it is its parts, each
 * adding its methods to the Shell below (PARTS). Its own, which the window
 * can't do without, are in shell/: Firefox's tabs made ours
 * (firefox-tabs.mjs), the strip's entries (groups.mjs), tabs opened and
 * shown (tabs.mjs), focus (focus.mjs), going to an address (going.mjs),
 * the window itself (window.mjs), the messages from our views
 * (messages.mjs), and panes, state, closing, sandboxes and keeping. The
 * window's other parts are in this folder, the sidebar's in sidebar/; what
 * they all share is common.mjs.
 */

import { Mosaic, firstWorkspace, newWorkspaceId } from "./common.mjs";
import { UiView, connector } from "./views.mjs";

const { Native } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Native.sys.mjs");

const SHOW_AT_LATEST = 3000; // ms: a new window that's never ready shows anyway
const PAINT_AT_LATEST = 250; // ms: waiting for a paint, when nothing needs one
// ms: waiting for a new window's UI to be drawn, before it's shown; slow the
// first time after an update, with the graphics card's shaders made afresh
// (shown sooner, it's seen without it: Firefox's fill of the window, and its
// acrylic).
const DRAWN_AT_LATEST = 2000;

/**
 * One browser window: its tabs (each one of Firefox's), the strip's entries (a
 * tab, or a split of panes), which of them show and where, and our views over
 * and under the pages. Made as the window opens (startShell); its larger parts
 * add their methods to it (PARTS).
 */
export class Shell {
  /**
   * The window's Shell, with nothing of the window touched yet: start() takes
   * it over.
   *
   * @param {MosaicWindow} window a browser window (browser.xhtml)
   */
  constructor(window) {
    this.window = window;
    this.document = window.document;
    this.gBrowser = window.gBrowser;
    this.store = Mosaic.store;
    this.private = window.PrivateBrowsingUtils?.isWindowPrivate(window) ?? false;
    // A page's pop-up (window.open with features): its one tab, shown as the
    // window's (it can't be closed or dragged into another window: dragging
    // it moves the window), and a toolbar of its page's (its address, not
    // to be typed in; back, forward, reload). What would open another tab
    // opens in the browser's window in front (mainShell).
    this.popup = !window.toolbar.visible;
    /** @type {Map<string, MosaicTab>} id -> tab */
    this.tabs = new Map();
    /** @type {WeakMap<FirefoxTab, MosaicTab>} Firefox's tab -> ours */
    this.tabOfElement = new WeakMap();
    /** @type {MosaicGroup[]} the strip's entries */
    this.groups = [];
    /** @type {MosaicTabGroup[]} */
    this.tabGroups = []; // its tab groups (tab-groups.mjs): entries kept together under a label
    // Its workspaces (workspaces.mjs): each entry is in one, and the strip
    // shows the one in front's. (Each remembers its entry in front.)
    /** @type {MosaicWorkspace[]} */
    this.workspaces = [{ id: newWorkspaceId(), name: firstWorkspace(), activeGroupId: null }];
    this.activeWorkspace = this.workspaces[0].id;
    /** @type {string|null} */
    this.activeGroupId = null;
    /** @type {Map<string, PaneBar>} */
    this.bars = new Map(); // pane id -> pane bar
    /** @type {Rect|null} */
    this.area = null;
    this.toolbarProgress = 1; // 1 = toolbar fully shown, 0 = folded away
    this.toolbarTarget = 1;
    /** @type {ToolbarMotion|null} */
    this.toolbarMotion = null;
    /** @type {PaneMotion|null} */
    this.paneMotion = null; // panes coming in, uncovered or leaving (paneMotionFor)
    /** @type {PlacedPanes|null} */
    this.placed = null; // the panes as the last layout placed them, to move from
    /** @type {LeavingPane|null} */
    this.leavingPane = null; // a pane leaving, as the layout's made without it (leavePane)
    this.motionTimer = null; // steps the motions if the UI's frames stop
    this.motionStepped = 0;
    /** @type {{ panes: ComputedPane[], dividers: Divider[] }} */
    this.geometry = { panes: [], dividers: [] };
    this.paletteOpen = false;
    this.focusedAt = Date.now();
    this.handleWidth = 0;
    this.restoring = false; // Firefox restoring the window's tabs (its session)
    this.shown = false; // on the screen, ready (showWhenReady); its UI's told the state from then
    this.hidden = false; // (out of sight until it's shown: showWhenReady)
    this.withMica = false; // (its acrylic, and what Windows draws for it, held back meanwhile)
    this.backdrop = null;
    this.arrival = null; // (what a window opened for a drag out of another takes: startShell)
    /** @type {"private"|"sandbox"|null} */
    this.kind = null; // "private" or "sandbox": what its new tabs are in (becomeKind, newTabSandbox)
    this.windowSandbox = 0; // a private window's sandbox, its new tabs' (newTabSandbox)
    this.selecting = false; // (we're choosing Firefox's selected tab: not news to us)
    this.closing = false;
    this.stateTimer = null;
    this.sessionTimer = null;
  }

  // ---- Starting ------------------------------------------------------------

  /**
   * Takes the window over: our style and views made, Firefox's tab browser
   * hooked, its tabs taken into the strip, the keys and the window watched, the
   * layout applied; then it's shown once it's ready (showWhenReady).
   */
  start() {
    const { document, window } = this;
    document.documentElement.setAttribute("mosaic", "true");
    this.addStyle();
    if (this.popup) {
      document.documentElement.setAttribute("mosaic-popup", "true");
      this.ownTitleBar();
    }
    // Our views: the tab strip and toolbar fill the window behind the pages;
    // the rest go over them, each in its layer (window.css).
    this.viewHost = document.createElementNS("http://www.w3.org/1999/xhtml", "div");
    this.viewHost.id = "pb-views";
    document.body.appendChild(this.viewHost);
    window.Mosaic = Object.freeze({ connect: connector(this) });
    this.shellView = new UiView(this, "shell", "shell.html", {
      layer: "shell",
      full: true,
      onMessage: (channel, args) => this.handleShellMessage(channel, args),
    });
    this.prepareUiViews();
    this.watchPageMenus?.();
    this.watchStripMenu?.();
    this.watchFieldMenus?.(this.shellView);
    this.watchLinkDrops?.();
    this.watchLinkRow?.(this.shellView);
    this.watchTabDrops?.();
    this.watchTabRow?.(this.shellView);
    this.watchViewPresses();
    this.hookPrompts?.();
    this.hookExtensionPanels?.();
    this.hookTabbrowser();
    this.hookTabDialogs?.();
    this.adoptTabs();
    this.watchWindow();
    this.installKeys();
    Mosaic.shells.add(this);
    this.applyLayout();
    this.startResting?.();
    this.startBookmarksBar?.();
    this.startMedia?.();
    this.startGaming?.();
    this.startAgents?.();
    this.watchExternalLinks();
    this.focusOnShow();
    this.applyTaskbarGroup?.(); // (on its profile's taskbar button before it's shown)
    this.showWhenReady();
  }

  /**
   * A new window starts with the keyboard where arriving at its tab puts it
   * (on a new tab page, the address bar), once its strip has loaded; again
   * once it's shown (showNow); and once Windows has made it the active
   * window, which can hand the keyboard to a page of its own accord.
   */
  focusOnShow() {
    this.shellView.onLoad(() => this.refocus(), { once: true });
    this.window.addEventListener("activate", () => this.window.setTimeout(() => this.refocus(), 0), { once: true });
  }

  /**
   * The keyboard where arriving at the tab in front puts it (focusArrived),
   * unless one of our views over the pages was given it since. Nothing in a
   * window that's closed.
   */
  refocus() {
    if (this.window.closed) return;
    if (!this.focusTarget || this.focusTarget === this.shellView) this.focusArrived();
  }

  /**
   * A new window stays out of sight until it's ready: until its strip and
   * toolbar are drawn, with its tabs as they'll be. Firefox shows a window
   * once its document has loaded, painting it there and then over a plain
   * fill, and brings back the session the browser starts with only after
   * that first paint; so the window's shown with none of it in its region
   * (drawn as usual, unseen) until it's ready. Meanwhile its UI's told
   * nothing (sendState): the first it hears is the tabs it shows, so none of
   * them animates in.
   */
  async showWhenReady() {
    const { window } = this;
    // Its acrylic up to its top, with no title bar of the accent color over it.
    Native.noTitleBarColor(window);
    // (Unless it's on the screen already: the first window, shown early by
    // a stand-in of Firefox's (branding prefs). It's left be.)
    if (Native.isShown(window) === false && Native.hide(window, true)) {
      this.hidden = true;
      // (Nor animated by Windows as it's shown, unseen; and without its
      // acrylic, which Windows would draw all the same, until it's shown.)
      Native.animate(window, false);
      const root = this.document.documentElement;
      this.withMica = root.hasAttribute("windowsmica");
      root.removeAttribute("windowsmica");
    }
    this.showTimer = window.setTimeout(() => this.showNow(), SHOW_AT_LATEST);
    // Loaded (a window reopened has its tabs back by then), and a moment
    // after; as the browser starts, its session back too. A window opened
    // for something dragged out of another takes it (waited for, if it waits
    // for Firefox's own start: still unseen).
    await new Promise((resolve) => {
      const onLoad = (/** @type {Event} */ event) => {
        if (event.target !== this.document) return;
        window.removeEventListener("load", onLoad);
        window.setTimeout(resolve, 0);
      };
      window.addEventListener("load", onLoad);
    });
    // Shown by Firefox now: its acrylic back, for Firefox to frame the window
    // to suit well before it's seen, though Windows doesn't draw it till then.
    if (this.hidden && this.withMica) {
      this.document.documentElement.setAttribute("windowsmica", "true");
      this.backdrop = Native.backdrop(window);
      Native.setBackdrop(window, Native.NO_BACKDROP);
    }
    if (this.arrival) {
      try {
        await this.arrival(this);
      } catch (error) {
        console.error("Mosaic Browser: taking what was dragged out", error);
      }
      this.arrival = null;
    }
    if (Mosaic.restoringStartup) await Mosaic.startupRestored;
    // (Firefox loads the window's first page into the tab in front by then: a
    // new tab opened sooner, Ctrl+T as the window shows, would have it in
    // place of its own, and the first tab stay blank.)
    await window.delayedStartupPromise;
    this.showNow();
  }

  /** Its UI told everything, and the window shown once that's drawn. */
  async showNow() {
    if (this.shown || this.window.closed) return;
    this.shown = true;
    this.window.clearTimeout(this.showTimer);
    this.sendState();
    if (this.hidden) {
      await this.nextPaint(DRAWN_AT_LATEST);
      // (A tab torn off into it is put in at its first paint: and drawn.)
      if (this.window.gBrowserInit?.isAdoptingTab()) await this.nextPaint();
      this.hidden = false;
      if (!this.window.closed) {
        // (Its acrylic drawn as it's shown, not before: it'd be seen. Shown
        // before it loaded, it's given back here.)
        if (this.backdrop != null) Native.setBackdrop(this.window, this.backdrop);
        if (this.withMica) this.document.documentElement.setAttribute("windowsmica", "true");
        Native.hide(this.window, false);
        Native.animate(this.window, true);
      }
    }
    this.refocus();
    // (A new profile's first window: the welcome, once.)
    try {
      this.maybeWelcome?.();
    } catch (error) {
      console.error("Mosaic Browser: the welcome", error);
    }
  }

  /**
   * Once what's drawn from now on is on the screen (or after `atLatest` ms,
   * if nothing needs drawing).
   *
   * @param {number} [atLatest=PAINT_AT_LATEST] ms
   * @returns {Promise<void>}
   */
  nextPaint(atLatest = PAINT_AT_LATEST) {
    const { window } = this;
    return new Promise((resolve) => {
      let since = Infinity;
      const done = (/** @type {*} */ event) => {
        if (event && !(event.transactionId > since)) return;
        window.removeEventListener("MozAfterPaint", done);
        window.clearTimeout(timer);
        resolve();
      };
      const timer = window.setTimeout(done, atLatest);
      window.addEventListener("MozAfterPaint", done);
      window.requestAnimationFrame(() => (since = window.windowUtils.lastTransactionId));
    });
  }

  /**
   * A press on the tab strip or toolbar: the pane bars that are out go away.
   * (A pane bar's own presses do the same for the others: handlePaneMessage.)
   */
  watchViewPresses() {
    this.shellView.onLoad(() => {
      this.shellView.frame.contentWindow?.addEventListener("mousedown", () => this.dismissBars?.(this.shellView), true);
    });
  }

  /**
   * A pop-up's title bar is ours, as every window's is (Firefox leaves a
   * pop-up with one tab Windows' own: TabBarVisibility).
   */
  ownTitleBar() {
    const titlebar = this.window.CustomTitlebar;
    if (!titlebar?.allowedBy) return;
    const allowedBy = titlebar.allowedBy.bind(titlebar);
    titlebar.allowedBy = (/** @type {string} */ condition, /** @type {boolean} */ allow) =>
      allowedBy(condition, condition === "non-popup" || allow);
    allowedBy("non-popup", true);
  }

  /** Our stylesheet for the window's own document (window.css), added to it. */
  addStyle() {
    const link = /** @type {HTMLLinkElement} */ (this.document.createElementNS("http://www.w3.org/1999/xhtml", "link"));
    link.rel = "stylesheet";
    link.href = "chrome://mosaic/content/window/window.css";
    this.document.head.appendChild(link);
    this.styleLink = link;
  }

  /**
   * The views over the pages (views.mjs): null until
   * made. They're made at once here (frames in the window), hidden.
   */
  prepareUiViews() {
    // (The sidebar's, just over the strip's and under the pages: sidebar/.
    // Not a pop-up's.)
    if (!this.popup) this.prepareSidebar?.();
    /** @type {Suggestions|null} */
    this.suggestions = null;
    /** @type {number|null} */
    this.suggestTrim = null;
    /** @type {MosaicTip|null} */
    this.tip = null;
    /** @type {OpenSnap|null} */
    this.snap = null;
    /** @type {number|null} */
    this.snapHideTimer = null;
    /** @type {TabPreview|null} */
    this.preview = null;
    /** @type {number|null} */
    this.previewHideTimer = null;
    this.menu = null;
    /** @type {OpenPrompt|null} */
    this.prompt = null;
    const view = (
      /** @type {string} */ name,
      /** @type {string} */ file,
      /** @type {string} */ layer,
      /** @type {object} */ extra = {},
    ) =>
      new UiView(this, name, file, {
        layer,
        onMessage: (channel, args, v) => this.handleViewMessage(v, channel, args),
        ...extra,
      });
    this.findView = view("find", "find.html", "hanging");
    this.promptView = view("prompt", "prompt.html", "hanging");
    this.previewView = view("preview", "preview.html", "preview");
    this.snapView = view("snap", "snap.html", "snap");
    this.suggestView = view("suggest", "suggest.html", "suggest");
    this.menuView = view("menu", "menu.html", "menu", {
      onInvoke: (/** @type {string} */ channel, /** @type {*[]} */ args) => this.answerMenu?.(channel, args) ?? null,
    });
    this.overlay = view("overlay", "overlay.html", "overlay", {
      onInvoke: (/** @type {string} */ channel, /** @type {*[]} */ args) => this.answerOverlay(channel, args),
    });
    this.tooltipView = view("tooltip", "tooltip.html", "tooltip");
  }
}

// The window's parts, each adding its methods. (Those in shell/ are the
// Shell's own, which the window can't do without.)
const PARTS = [
  "shell/firefox-tabs",
  "shell/groups",
  "shell/tabs",
  "shell/focus",
  "shell/going",
  "shell/window",
  "shell/messages",
  "shell/panes",
  "shell/state",
  "shell/closing",
  "shell/sandboxes",
  "shell/keeping",
  "commands",
  "menus",
  "palette",
  "address-bar",
  "tooltips",
  "previews",
  "pane-bars",
  "peek",
  "link-drops",
  "kept-sandboxes",
  "snap",
  "find",
  "find-all",
  "zoom",
  "sites",
  "downloads",
  "extensions",
  "passwords",
  "welcome",
  "resting",
  "pages",
  "moving",
  "permissions",
  "dialogs",
  "sidebar/sidebar",
  "sidebar/place",
  "sidebar/panel",
  "sidebar/view",
  "sidebar/site-pages",
  "sidebar/pinning",
  "bookmarks",
  "bookmarks-bar",
  "tools",
  "sessions",
  "workspaces",
  "profiles",
  "tab-groups",
  "media",
  "gaming",
  "agents",
  "links",
];
for (const part of PARTS) {
  try {
    const module = ChromeUtils.importESModule(`chrome://mosaic/content/window/${part}.mjs`, { global: "current" });
    Object.defineProperties(Shell.prototype, Object.getOwnPropertyDescriptors(module.part));
  } catch (error) {
    console.error(`Mosaic Browser: the window's ${part} didn't load`, error);
  }
}

/**
 * A window's Shell, made and started as the window opens (start.js), and kept
 * on it as `pbShell`. What the window was opened to take (its `pbArrival`: what
 * was dragged out of another, a session, its kind) is the Shell's to take
 * before it's shown; not a pop-up's.
 *
 * @param {MosaicWindow} window a browser window (browser.xhtml)
 * @returns {Shell}
 */
export function startShell(window) {
  const shell = new Shell(window);
  window.pbShell = shell;
  // (A window opened to take something dragged out of another: it does, once
  // it's loaded, before it's seen: showWhenReady.)
  // (Not a pop-up, which isn't what was opened.)
  // (Its own, set on the window it was opened for, so another window opening
  // meanwhile can't take it.)
  if (!shell.popup && typeof window.pbArrival === "function") {
    shell.arrival = window.pbArrival;
    window.pbArrival = null;
  }
  shell.start();
  return shell;
}
