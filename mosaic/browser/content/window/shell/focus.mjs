// @ts-check
/**
 * @file
 * A window's Shell: where the keyboard is. Given to a view, to the page, or to
 * the address bar (with what's typed there, or into the new tab page's own
 * box), and said to assistive technology.
 */

import { NEW_TAB_URL, isPage } from "../common.mjs";

const { BrowserUIUtils } = ChromeUtils.importESModule("resource:///modules/BrowserUIUtils.sys.mjs");

/**
 * Focus, a part of a window's Shell: its methods, added to the Shell's own
 * (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Focus ----------------------------------------------------------------

  /**
   * `text` for screen readers to say (the strip's own page says it); its first
   * 500 characters.
   *
   * @param {string} text
   */
  announce(text) {
    this.shellView.webContents.send("shell:announce", String(text).slice(0, 500));
  },

  /**
   * The keyboard to `view`, one of ours; remembered as where it is
   * (`focusTarget`), till a page has it again.
   *
   * @param {UiView} view
   */
  giveFocus(view) {
    this.focusTarget = view;
    view.focus();
  },

  /**
   * The keyboard to the page of the tab in front: to the card over it, if a
   * link's peek is up there; to its dialog, if one's up there; to its Wake
   * up button, if it's held resting.
   *
   * @returns {*} nothing of use
   */
  focusPage() {
    const tab = this.focusedTab();
    if (!tab) return;
    this.focusTarget = null;
    this.selectFocused();
    // (A link's peek up over it, ../peek.mjs: the card's page, the one to be typed in.)
    const card = this.peekOver?.(tab.id)?.tab.gtab.linkedBrowser;
    if (card) return void card.focus();
    // (Held resting: its card's Wake up button.)
    const panel = tab.gtab.linkedPanel && this.document.getElementById(tab.gtab.linkedPanel);
    const wake = /** @type {HTMLElement|null|false} */ (
      this.holdsRest?.(tab) && panel?.querySelector(":scope > .pb-rest-cover .pb-rest-wake")
    );
    if (wake) return void wake.focus();
    const browser = tab.gtab.linkedBrowser;
    if (!browser) return;
    if (browser.hasAttribute("tabDialogShowing")) return browser.tabDialogBox?.focus?.();
    browser.focus();
  },

  /**
   * Arriving at a tab: the keyboard goes to its page, or on the new tab
   * page, which has nothing of its own to type in, to the address bar (not
   * in a split: there the page has it, and typing carries on in the pane's
   * address bar).
   */
  focusArrived() {
    const tab = this.focusedTab();
    if (tab && this.isNewTabPage(tab) && !this.activeGroup()?.layout.isSplit) this.focusAddress();
    else this.focusPage();
  },

  /**
   * Whether `tab` shows a new tab page: ours, one of Firefox's (about:newtab,
   * about:home, about:privatebrowsing), or an about:blank that's just that
   * (blankIsEmpty).
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  isNewTabPage(tab) {
    const url = this.urlOf(tab);
    return (
      isPage(url, NEW_TAB_URL) ||
      url === "about:privatebrowsing" ||
      (url === "about:blank" && this.blankIsEmpty(tab)) ||
      url === "about:newtab" ||
      url === "about:home"
    );
  },

  /**
   * Whether `tab`'s about:blank is just that: not a page a site opened,
   * which it can write into, nor of a site (as Firefox tells, showing the
   * address then).
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  blankIsEmpty(tab) {
    try {
      return BrowserUIUtils.checkEmptyPageOrigin(tab.gtab.linkedBrowser);
    } catch {
      return true;
    }
  },

  /**
   * `typed`: text to carry on with there; or, with `replace`, what the
   * address bar is to hold.
   *
   * @param {string} [typed=""]
   * @param {object} options
   * @param {boolean} [options.replace=false]
   * @returns {*} nothing of use
   */
  focusAddress(typed = "", { replace = false } = {}) {
    // (A pop-up's address isn't for typing in: its page has the keyboard.)
    if (this.popup) return this.focusPage();
    const group = this.activeGroup();
    if (group?.layout.isSplit && this.focusBarAddressOf) {
      this.focusBarAddressOf(group.layout.focusedPaneId, typed, replace);
      return;
    }
    this.giveFocus(this.shellView);
    this.shellView.webContents.send("shell:focus-address", typed, replace);
  },

  /**
   * What's typed or pasted on `tab`'s new tab page, other than in a field of
   * its own, carries on in the address bar; if `tab`'s the one in front.
   *
   * @param {MosaicTab} tab
   * @param {string} text '': nothing happens
   */
  typeInAddress(tab, text) {
    if (text && this.focusedTab() === tab) this.focusAddress(text);
  },

  /**
   * A key typed in the strip, the toolbar or a pane's bar with nothing there to
   * type it in: the address bar takes it, if the tab in front is a new tab
   * page.
   *
   * @param {string} text '': nothing happens
   */
  typeIntoHome(text) {
    const tab = this.focusedTab();
    if (text && tab && this.isNewTabPage(tab)) this.focusAddress(text);
  },
};
