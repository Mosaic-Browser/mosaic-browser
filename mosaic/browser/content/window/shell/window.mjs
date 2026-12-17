// @ts-check
/**
 * @file
 * A window's Shell: the window itself. Its size, state and focus watched;
 * Firefox's fullscreen notices; the Shell stopped as the window closes; and its
 * own buttons (minimize, maximize, close).
 */

import { Mosaic } from "../common.mjs";

/**
 * The window itself, a part of a window's Shell: its methods, added to the
 * Shell's own (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- The window -----------------------------------------------------------

  /**
   * What the window itself says, heard: its UI told as it's maximized, active
   * or full screen; menus, hints and previews put away as it's left or resized,
   * and the layout applied again; ours kept as it closes or the browser quits;
   * another language chosen, Tor's state changing, and its end (stop).
   */
  watchWindow() {
    const window = this.window;
    // (Active as the event says, or as Firefox's focus has it: while
    // "activate" is handled, the document needn't have the keyboard yet.)
    const sendWindowState = (/** @type {Event|undefined} */ event) =>
      this.shellView.webContents.send("shell:window-state", {
        maximized: window.windowState === window.STATE_MAXIMIZED,
        active: event?.type === "activate" || (event?.type !== "deactivate" && Services.focus.activeWindow === window),
        fullscreen: window.fullScreen,
      });
    this.sendWindowState = sendWindowState;
    // (Our frames' own events come up to the window too: only the window's are its.)
    const own = (/** @type {(event: Event) => void} */ handler) => (/** @type {Event} */ event) =>
      event.target === window || event.target === this.document ? handler(event) : undefined;
    for (const event of ["sizemodechange", "activate", "deactivate", "fullscreen"])
      window.addEventListener(event, own(sendWindowState));
    window.addEventListener(
      "activate",
      own(() => {
        this.focusedAt = Date.now();
        this.updateDialogs?.(); // (one put away as the window was left comes back)
        this.profilesActivated?.();
        this.fullscreenNoticeAgain?.();
      }),
    );
    // (Our own questions wait for their answer as the user goes to another
    // app, to look up a code or a password, say: menus go. Those in the
    // middle of the window stay as it's resized too.)
    const waits = () => ["ask", "login", "own-dialog"].includes(this.menu?.kind);
    window.addEventListener(
      "deactivate",
      own(() => {
        this.hidePreview?.();
        this.hideTip?.();
        this.hideSuggestions?.();
        if (!waits()) this.closeMenu?.({ refocus: false });
      }),
    );
    window.addEventListener(
      "resize",
      own(() => {
        this.closeSnap?.();
        this.hidePreview?.();
        if (this.tip?.notice)
          this.placeTip?.(this.tip.size); // (going full screen: it stays, in the middle)
        else this.hideTip?.();
        if (this.menu && (this.menu.kind === "ask" || this.menu.kind === "login"))
          this.menuView.setBounds({ x: 0, y: 0, width: window.innerWidth, height: window.innerHeight });
        else this.closeMenu?.();
        this.fitOverlay?.();
        this.applyLayout();
      }),
    );
    // (As Firefox marks the window, which is what fullscreenBrowser reads, not
    // as its events say: for a frame of another site's, a video player's say,
    // the mark is set or taken off only once the page's frames have answered,
    // after the event, and a layout applied between would keep the page over
    // the whole window, and a split's other panes hidden, once it's out.)
    new window.MutationObserver(() => this.applyLayout()).observe(this.document.documentElement, {
      attributeFilter: ["inDOMFullscreen"],
    });
    this.hookFullscreenNotices();
    // Firefox about to keep the window as it closes, or every window as the
    // browser quits: ours goes with it as it is now.
    window.addEventListener(
      "SSWindowClosing",
      own(() => this.saveSessionNow({ closing: true })),
    );
    this.quitObserver = { observe: () => this.saveSessionNow() };
    Services.obs.addObserver(this.quitObserver, "quit-application-requested");
    // Another language chosen: one written the other way lays the window out
    // the other way round (a split's panes, the sidebar's side unless it's
    // been chosen, where things hang from). Our views turn round themselves,
    // as their text comes in the new language.
    this.localeObserver = {
      observe: () => {
        if (this.window.closed) return;
        this.closeSnap?.();
        this.hidePreview?.();
        this.hideTip?.();
        this.closeMenu?.();
        this.sidebarSettingsChanged?.("sidebar.side");
        this.placeFind?.();
        this.placePrompt?.();
      },
    };
    Services.obs.addObserver(this.localeObserver, "intl:app-locales-changed");
    // How Tor's getting on (Tor.sys.mjs), on its tabs' new tab pages.
    this.stopTorWatch = Mosaic.tor.onChange((info) => this.torChanged(info));
    window.addEventListener(
      "unload",
      own(() => this.stop()),
    );
  },

  /**
   * A page going full screen, or taking the pointer: our notice (../tooltips.mjs),
   * in place of Firefox's, saying whose page it is and how to get out.
   */
  hookFullscreenNotices() {
    // (Firefox's script for them comes in the first time FullScreen is used:
    // now, so its notices are there to be had.)
    void this.window.FullScreen;
    const warning = this.window.PointerlockFsWarning;
    if (!warning) return;
    this.firefoxWarning = {
      showFullScreen: warning.showFullScreen,
      showPointerLock: warning.showPointerLock,
      close: warning.close,
    }; // (back: abandon)
    warning.showFullScreen = (
      /** @type {BrowsingContext|null} */ browsingContext,
      /** @type {boolean} */ keyboardLockEnabled,
    ) => {
      const browser = browsingContext?.top?.embedderElement;
      const tab = (browser && this.tabOf(this.gBrowser.getTabForBrowser(browser))) ?? this.focusedTab();
      this.fullscreenKeyboardLock = Boolean(keyboardLockEnabled);
      if (tab) this.showFullscreenNotice?.(tab, { keyboardLock: this.fullscreenKeyboardLock });
    };
    // And again, as Firefox does, once the pointer rests at the top of the
    // screen (where a page could draw an address bar of its own) or the
    // window's back in front: whose page it is, and how to get out.
    /** @type {number|null} */
    let showTimer = null;
    this.window.addEventListener(
      "mousemove",
      (event) => {
        if (this.abandoned || !this.fullscreenBrowser() || event.clientY > 0) {
          this.window.clearTimeout(showTimer);
          showTimer = null;
          return;
        }
        showTimer ??= this.window.setTimeout(
          () => {
            showTimer = null;
            this.fullscreenNoticeAgain();
          },
          Math.max(0, Services.prefs.getIntPref("full-screen-api.warning.delay", 500)),
        );
      },
      true,
    );
    warning.showPointerLock = () => {
      const tab = this.focusedTab();
      if (tab && !this.document.fullscreen) this.showFullscreenNotice?.(tab, { pointer: true });
    };
    // (Only the notice Firefox names: a pointer lock let go of closes the
    // pointer's notice, not the full-screen one, as in Firefox; and that one
    // keeps its time while the page is full screen.)
    warning.close = (/** @type {string} */ id) => {
      if (id === "pointerlock-warning") return this.hideFullscreenNotice?.({ kind: "pointer" });
      if (id === "fullscreen-warning")
        return this.fullscreenBrowser() ? undefined : this.hideFullscreenNotice?.({ kind: "fullscreen", ended: true });
      return this.fullscreenBrowser() ? undefined : this.hideFullscreenNotice?.({ ended: true });
    };
  },

  /**
   * The full screen notice up again, if a page is full screen and it isn't
   * up already (a word of ours in its place gives way to it).
   */
  fullscreenNoticeAgain() {
    const full = this.fullscreenBrowser();
    const tab = full && this.tabOf(this.gBrowser.getTabForBrowser(full));
    if (!tab || this.tip?.kind === "fullscreen" || this.window.closed) return;
    this.showFullscreenNotice?.(tab, { keyboardLock: Boolean(this.fullscreenKeyboardLock) });
  },

  /**
   * As the window closes (or is given back to Firefox: abandon): out of
   * Mosaic's windows, its timers and observers stopped, and its parts' own.
   */
  stop() {
    Mosaic.shells.delete(this);
    this.window.clearInterval(this.motionTimer);
    this.window.clearTimeout(this.stateTimer);
    this.window.clearTimeout(this.sessionTimer);
    this.window.clearTimeout(this.showTimer);
    try {
      Services.obs.removeObserver(this.quitObserver, "quit-application-requested");
      Services.obs.removeObserver(this.localeObserver, "intl:app-locales-changed");
    } catch {}
    this.stopResting?.();
    this.stopHoverWatch?.();
    this.stopDragging?.();
    this.stopSidebar?.();
    this.stopTorWatch?.();
    this.stopMedia?.();
    this.stopGaming?.();
  },

  /**
   * start() failed part way (start.js): the window given back to Firefox,
   * its own bars and tabs as they'd be without us. Firefox's tab browser
   * without our hooks, our views and style gone, and nothing of ours
   * answering what it does from now on.
   */
  abandon() {
    this.abandoned = true;
    try {
      this.stop();
    } catch {}
    const gBrowser = this.gBrowser;
    try {
      if (this.tabsListener) gBrowser.removeTabsProgressListener(this.tabsListener);
    } catch {}
    // (Own properties over its prototype's: gone, its own are back.)
    for (const name of ["splitViewBrowsers", "_adjustFocusAfterTabSwitch", "discardBrowser", "addTab"]) {
      if (Object.hasOwn(gBrowser, name)) delete (/** @type {*} */ (gBrowser)[name]);
    }
    delete gBrowser.pbOwnTabs;
    // (None of its tabs ours now: its dialogs, page menus and questions are
    // Firefox's again. Its keys and full screen warnings too.)
    this.tabs.clear();
    this.tabOfElement = /** @type {WeakMap<FirefoxTab, MosaicTab>} */ (new WeakMap());
    try {
      this.uninstallKeys?.();
    } catch {}
    if (this.firefoxWarning) Object.assign(this.window.PointerlockFsWarning, this.firefoxWarning);
    for (const panel of /** @type {Iterable<XULElement>} */ (gBrowser.tabpanels?.children ?? [])) {
      panel.classList.remove("pb-shown");
      for (const property of ["left", "top", "width", "height", "opacity", "clip-path", "--pb-radius"])
        panel.style.removeProperty(property);
    }
    this.viewHost?.remove();
    this.styleLink?.remove();
    const root = this.document.documentElement;
    root.removeAttribute("mosaic");
    root.removeAttribute("mosaic-popup");
    for (const property of ["--pb-page-x", "--pb-page-y", "--pb-page-width"]) root.style.removeProperty(property);
    delete this.window.Mosaic;
    if (this.window.pbShell === this) this.window.pbShell = null;
  },

  /**
   * Our window buttons in the tab strip.
   *
   * @param {string} action 'minimize', 'maximize' (or back, if it is) or
   *   'close'
   */
  windowControl(action) {
    const window = this.window;
    if (action === "minimize") window.minimize();
    else if (action === "maximize") {
      if (window.windowState === window.STATE_MAXIMIZED) window.restore();
      else window.maximize();
    } else if (action === "close") this.closeWindow();
  },
};
