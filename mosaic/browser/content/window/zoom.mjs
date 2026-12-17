// @ts-check
/**
 * @file
 * Zooming pages, per site, by Chrome's steps. Firefox zooms by site already, and keeps it
 * (FullZoom); its steps are Chrome's (our prefs: toolkit.zoomManager.zoomValues).
 * (Part of a window's Shell: shell.mjs.)
 */
import { isRect, withKeyLabels, t, startX } from "./common.mjs";

/**
 * Zoom's part of a window's Shell: its methods, added to the Shell's own
 * (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * A sandbox's tabs (private ones, with Tor or not, too) zoom on their own,
   * as tabs do with Firefox's site-specific zoom off: what's set there isn't
   * kept for the site (Firefox would keep it on disk, for every container:
   * a trace of the visit, and a zoom carried from one to the other links
   * them, as a page can tell its zoom), nor is the site's zoom taken from
   * there. Firefox's FullZoom reads and writes a site's zoom through these
   * three, each wrapped for them.
   */
  isolateZoom() {
    const FullZoom = this.window.FullZoom;
    if (!FullZoom || FullZoom.pbIsolated) return;
    FullZoom.pbIsolated = true;
    const isolated = (/** @type {FirefoxBrowser} */ browser) => {
      const tab = browser && this.tabOf(this.gBrowser.getTabForBrowser(browser));
      return Boolean(tab && this.sandboxOf(tab));
    };
    const { _applyPrefToZoom: apply, _applyZoomToPref: save, _removePref: remove } = FullZoom;
    /**
     * @param {number|undefined} value
     * @param {FirefoxBrowser} browser
     * @param {() => void} [callback]
     */
    FullZoom._applyPrefToZoom = function (value, browser, callback) {
      if (isolated(browser)) {
        if (browser.tabHasCustomZoom) return this._executeSoon(callback);
        value = undefined; // (the global zoom, Firefox's default, not the site's)
      }
      return apply.call(this, value, browser, callback);
    };
    /** @param {FirefoxBrowser} browser */
    FullZoom._applyZoomToPref = function (browser) {
      if (isolated(browser)) {
        browser.tabHasCustomZoom = true;
        return null;
      }
      return save.call(this, browser);
    };
    /** @param {FirefoxBrowser} browser */
    FullZoom._removePref = function (browser) {
      if (isolated(browser)) {
        browser.tabHasCustomZoom = false;
        return undefined;
      }
      return remove.call(this, browser);
    };
  },

  /**
   * Zooming the page in `tab` (Ctrl + = / -, Ctrl+wheel, the zoom chip).
   * (Firefox's own zoom, handed the tab's browser: the tab needn't be the one selected.)
   *
   * @param {MosaicTab|null} tab
   * @param {number} step more than 0: in a step; otherwise out a step
   */
  zoomBy(tab, step) {
    const browser = tab?.gtab.linkedBrowser;
    if (browser)
      this.afterZoom(tab, step > 0 ? this.window.FullZoom.enlarge(browser) : this.window.FullZoom.reduce(browser));
  },

  /**
   * The page in `tab` zoomed to `factor` (1: back to 100%, what's kept for its
   * site forgotten, as Firefox's reset does).
   *
   * @param {MosaicTab|null} tab
   * @param {number} factor 1.5: 150%
   */
  zoomTo(tab, factor) {
    const browser = tab?.gtab.linkedBrowser;
    if (!browser) return;
    if (Math.abs(factor - 1) < 0.001) this.afterZoom(tab, this.window.FullZoom.reset(browser));
    else this.afterZoom(tab, this.window.FullZoom.setZoom(factor, browser));
  },

  /**
   * A page's zoom changed, however (Ctrl and the wheel over it, a pinch, a
   * site's own zoom as it loads, ours): Firefox says so on its browser
   * (FullZoomChange), and the address bar's chip, and the zoom menu if it's
   * open, show it.
   *
   * @param {Event} event Firefox's, on the page's <browser>
   */
  onZoomChange(event) {
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(event.target));
    if (tab) this.afterZoom(tab);
  },

  /**
   * A moment after a zoom's done (`done`: Firefox's promise of it, if it gave
   * one): the window's state sent (the address bar's chip), and the zoom menu,
   * if it's open, shown as `tab`'s zoom now is.
   *
   * @param {MosaicTab} tab
   * @param {*} [done] a promise, or nothing
   */
  afterZoom(tab, done) {
    Promise.resolve(done).finally(() =>
      this.window.setTimeout(() => {
        this.sendState();
        if (this.menu?.kind === "zoom")
          this.menuView.webContents.send("menu:update", withKeyLabels(this.zoomMenuModel(tab)));
      }, 50),
    );
  },

  /**
   * The zoom of the page in `tab`, in percent (100 if it can't be told).
   *
   * @param {MosaicTab} tab
   * @returns {number}
   */
  zoomOf(tab) {
    try {
      return Math.round(this.window.ZoomManager.getZoomForBrowser(tab.gtab.linkedBrowser) * 100);
    } catch {
      return 100;
    }
  },

  /**
   * The address bar's zoom chip (there while a page isn't at 100%): zoom in
   * and out, and back to 100%. It stays open as the zoom changes.
   *
   * @param {UiView} view the view the address bar is in
   * @param {Rect} rect the
   *   chip's, in that view
   */
  openZoomMenu(view, rect) {
    const tab = this.tabForView?.(view);
    if (!isRect(rect) || !tab) return;
    const origin = view.getBounds();
    const point = { x: startX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 };
    this.openMenu({ kind: "zoom", tabId: tab.id }, this.zoomMenuModel(tab), point);
  },

  /**
   * The zoom menu for `tab`, as ui/menu.js draws it: its zoom now, zoom in,
   * zoom out, and back to 100% (off at 100%).
   *
   * @param {MosaicTab} tab
   * @returns {{ items: (MenuItem|string)[] }}
   */
  zoomMenuModel(tab) {
    const percent = this.zoomOf(tab);
    return {
      items: [
        { id: "level", label: t("menus-zoom-level", { percent }), icon: "search", disabled: true, strong: true },
        "-",
        { id: "zoom-in", label: t("menus-zoom-in"), icon: "zoom-in", hint: "Ctrl+=" },
        { id: "zoom-out", label: t("menus-zoom-out"), icon: "zoom-out", hint: "Ctrl+-" },
        { id: "zoom-reset", label: t("menus-zoom-reset"), icon: "reload", hint: "Ctrl+0", disabled: percent === 100 },
      ],
    };
  },

  /**
   * What was chosen in the zoom menu, for the tab it was opened for: 'zoom-in'
   * or 'zoom-out' (the menu stays open), or 'zoom-reset' (back to 100%, and it
   * closes). Its tab gone, it closes.
   *
   * @param {string} type
   */
  runZoomAction(type) {
    const tab = this.tabs.get(this.menu?.tabId);
    if (!tab) return this.closeMenu();
    if (type === "zoom-in") return this.zoomBy(tab, 1);
    if (type === "zoom-out") return this.zoomBy(tab, -1);
    if (type === "zoom-reset") {
      this.zoomTo(tab, 1);
      return this.closeMenu();
    }
    return undefined;
  },
};
