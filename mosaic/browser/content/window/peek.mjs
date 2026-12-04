/**
 * @file
 * Peek: a link opened in a card over the page it's on, to look at without
 * leaving (Shift+click on a link, or "Peek at link" in its menu). The page
 * under it dims; Esc, a click beside the card, or its ×, puts it away. From
 * its bar its address is copied, or it becomes a tab of its own, or a pane
 * beside the page it was opened from, as it is (not loaded again).
 *
 * Its page is a tab of Firefox's, hidden from the strip and left out of the
 * session, as a sidebar site's is (sidebar/: marked the same way, so one
 * that came back with a closed window goes), in the sandbox of the page it
 * was opened from; the card's shade and bar are the window's own, drawn
 * over the pages (window.css). One at a time in a window.
 * (Part of a window's Shell: shell.mjs.)
 */
import { Mosaic, t, RADIUS, copyText } from "./common.mjs";

const { Sidebar } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sidebar.sys.mjs");
const { SessionStore } = ChromeUtils.importESModule("moz-src:///browser/components/sessionstore/SessionStore.sys.mjs");
const { ClickHandlerParent } = ChromeUtils.importESModule("resource:///actors/ClickHandlerParent.sys.mjs");

const HTML = "http://www.w3.org/1999/xhtml";
const SVG = "http://www.w3.org/2000/svg";
const BAR = 36; // px: the card's own bar, over its page
const MARGIN = { least: 14, most: 56, share: 0.07 }; // the card's room from its pane's edges: a share of the pane's smaller side, within these
const SMALLEST = { width: 260, height: 220 }; // a pane smaller than this has no room for a card: the link opens as it would
const COPIED_SHOWN = 1500; // ms "Copied" stays on the copy button

const ICONS = {
  copy: "M5.5 5.5h7v7h-7zM3.5 10.5v-7h7",
  tab: "M3 5.5h3.2l1.3-2H13v9H3z",
  split: "M2.5 3.5h11v9h-11zM8 3.5v9",
  close: "M4.5 4.5l7 7M11.5 4.5l-7 7",
};

// Shift+click on a link, which Firefox would open in a new window: a peek,
// where there's a Shell to show one. (Firefox's own handler of clicks, in
// the browser's process, once for every window: the page's process has
// already left the link unfollowed for it.)
if (!ClickHandlerParent.prototype.pbPeeks) {
  const contentAreaClick = ClickHandlerParent.prototype.contentAreaClick;
  ClickHandlerParent.prototype.pbPeeks = true;
  ClickHandlerParent.prototype.contentAreaClick = function (data) {
    try {
      if (data?.href && data.button === 0 && data.shiftKey && !data.ctrlKey && !data.metaKey && !data.altKey) {
        const browser = this.manager.browsingContext.top.embedderElement;
        if (browser?.documentGlobal?.pbShell?.peekFrom?.(browser, String(data.href))) return undefined;
      }
    } catch (error) {
      console.error("Mosaic Browser: a link to peek at", error);
    }
    return contentAreaClick.call(this, data);
  };
}

export const part = {
  /**
   * A link of the page in `browser` (a tab's) to peek at: `url` in a card
   * over that page. One clicked in the card itself loads in the card.
   *
   * @param {Element} browser
   * @param {string} url
   * @returns {boolean} false where there's no peeking (not a web address, a
   *   pop-up's window, the sidebar's site, a pane with no room): the link
   *   opens as it would have
   */
  peekFrom(browser, url) {
    if (!/^https?:/i.test(url) || this.popup || this.abandoned) return false;
    const gtab = this.gBrowser.getTabForBrowser(browser);
    const from = gtab && this.tabOf(gtab);
    if (!from || from.sidebarSite) return false;
    if (this.peek && from === this.peek.tab) {
      this.peek.url = url;
      this.load(from, url, { fromPage: true });
      return true;
    }
    return this.openPeek(from, url);
  },

  /**
   * `url` in a card over `host`'s page, in place of one that's up.
   *
   * @param {object} host the tab it's opened from, which must be showing
   * @param {string} url
   * @returns {boolean} whether it's up
   */
  openPeek(host, url) {
    if (!this.peekRectOver(host.id)) return false;
    this.closePeek({ refocus: false });
    let gtab;
    this.sidebarOpening = true; // (not placed in the strip: onTabOpen leaves it be)
    try {
      gtab = this.gBrowser.addTrustedTab("about:blank", { inBackground: true, skipAnimation: true, userContextId: host.gtab.userContextId || 0 });
    } finally {
      this.sidebarOpening = false;
    }
    gtab.pbPeek = true;
    try {
      SessionStore.setCustomTabValue(gtab, Sidebar.SESSION_KEY, "peek");
    } catch {}
    this.gBrowser.hideTab(gtab);
    const tab = { id: `t${Mosaic.ids.tab++}`, gtab, owner: this, peek: true, hibernating: false, hiddenAt: 0, volume: 1, homeInSplit: null, blockedPopups: [], asks: [], page: null };
    this.tabOfElement.set(gtab, tab);
    this.peek = { tab, host: host.id, url, copiedUntil: 0 };
    this.peekKeys ??= (event) => {
      if (event.key !== "Escape" || !this.peek || this.menu) return;
      event.preventDefault();
      event.stopPropagation();
      this.closePeek();
    };
    this.window.addEventListener("keydown", this.peekKeys, true);
    this.load(tab, url, { fromPage: true });
    this.placePeek();
    try {
      gtab.linkedBrowser?.focus();
    } catch {}
    return true;
  },

  /**
   * Where the card goes: over the page of the pane showing tab `hostId`, in
   * from its edges; null if that tab isn't showing, or its pane's too small.
   *
   * @param {string} hostId
   * @returns {{ pane: object, card: object, page: object }|null} the pane's
   *   page's rect, the card's (its bar and page), and its page's
   */
  peekRectOver(hostId) {
    const shown = this.geometry?.panes.find((p) => p.tabId === hostId);
    const group = shown && this.groupForTab(hostId);
    if (!shown || !group || group !== this.activeGroup()) return null;
    const pane = this.pageBounds(shown, 0);
    if (pane.width < SMALLEST.width || pane.height < SMALLEST.height) return null;
    const margin = Math.round(Math.min(MARGIN.most, Math.max(MARGIN.least, Math.min(pane.width, pane.height) * MARGIN.share)));
    const card = { x: pane.x + margin, y: pane.y + margin, width: pane.width - 2 * margin, height: pane.height - 2 * margin };
    return { pane, card, page: { x: card.x, y: card.y + BAR, width: card.width, height: card.height - BAR } };
  },

  /**
   * The card put where it goes, as the window's laid out: its page, the
   * shade round it and its bar; put away if the page it's over no longer
   * shows (another tab's come to the front).
   */
  placePeek() {
    if (!this.peek) return;
    const { tab, host } = this.peek;
    if (tab.gtab.closing || !tab.gtab.isConnected) return void this.closePeek({ refocus: false });
    const at = this.peekRectOver(host);
    if (!at) return void this.closePeek({ refocus: false });
    this.showBrowsers([tab.gtab]);
    this.placePage(tab, at.page, RADIUS);
    const panel = tab.gtab.linkedPanel && this.document.getElementById(tab.gtab.linkedPanel);
    if (panel) panel.style.zIndex = "1";
    const { shade, bar } = this.peekParts();
    // (The shade over the whole pane, cut out where the card is: what's
    // pressed there is the card's.)
    const { pane, card } = at;
    const x = card.x - pane.x;
    const y = card.y - pane.y;
    const r = RADIUS;
    const hole = `M${x + r} ${y}H${x + card.width - r}A${r} ${r} 0 0 1 ${x + card.width} ${y + r}V${y + card.height - r}A${r} ${r} 0 0 1 ${x + card.width - r} ${y + card.height}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + card.height - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
    Object.assign(shade.style, { left: `${pane.x}px`, top: `${pane.y}px`, width: `${pane.width}px`, height: `${pane.height}px`, clipPath: `path(evenodd, "M0 0H${pane.width}V${pane.height}H0Z${hole}")` });
    Object.assign(bar.style, { left: `${card.x}px`, top: `${card.y}px`, width: `${card.width}px`, height: `${BAR}px` });
    shade.hidden = false;
    bar.hidden = false;
    this.renderPeek();
  },

  /**
   * The card's shade and bar, made the first time: the window's own, over
   * the pages. The shade pressed puts the card away; the bar has what it's
   * showing and its four buttons.
   *
   * @returns {{ shade: HTMLElement, bar: HTMLElement }}
   */
  peekParts() {
    if (this.peekShade) return { shade: this.peekShade, bar: this.peekBar };
    const doc = this.document;
    const shade = doc.createElementNS(HTML, "div");
    shade.id = "pb-peek-shade";
    shade.hidden = true;
    shade.addEventListener("mousedown", (event) => {
      event.preventDefault();
      this.closePeek();
    });
    const bar = doc.createElementNS(HTML, "div");
    bar.id = "pb-peek-bar";
    bar.hidden = true;
    bar.setAttribute("role", "toolbar");
    const title = doc.createElementNS(HTML, "span");
    title.className = "pb-peek-title";
    const button = (id, icon, act) => {
      const b = doc.createElementNS(HTML, "button");
      b.className = `pb-peek-${id}`;
      const svg = doc.createElementNS(SVG, "svg");
      svg.setAttribute("viewBox", "0 0 16 16");
      svg.setAttribute("aria-hidden", "true");
      const path = doc.createElementNS(SVG, "path");
      path.setAttribute("d", ICONS[icon]);
      svg.append(path);
      const label = doc.createElementNS(HTML, "span");
      b.append(svg, label);
      b.addEventListener("click", act);
      return b;
    };
    bar.append(
      title,
      button("copy", "copy", () => this.copyPeekLink()),
      button("tab", "tab", () => this.promotePeek("tab")),
      button("split", "split", () => this.promotePeek("split")),
      button("close", "close", () => this.closePeek()),
    );
    this.viewHost.append(shade, bar);
    this.peekShade = shade;
    this.peekBar = bar;
    return { shade, bar };
  },

  /**
   * The card's bar as things are: whose page it shows (its title, or its
   * address while it has none), and its buttons' words in the interface's
   * language. As the window's state is sent.
   */
  renderPeek() {
    if (!this.peek || !this.peekBar || this.peekBar.hidden) return;
    const { tab } = this.peek;
    const url = this.urlOf(tab);
    const title = this.titleOf(tab);
    const shown = (title && title !== "about:blank" ? title : "") || (/^https?:/i.test(url) ? url.replace(/^https?:\/\/(www\.)?/i, "") : "") || tab.torWaiting || "";
    const set = (selector, text, label = text) => {
      const el = this.peekBar.querySelector(selector);
      const span = el.matches("span") ? el : el.querySelector("span");
      if (span.textContent !== text) span.textContent = text;
      if (el !== span && el.getAttribute("aria-label") !== label) el.setAttribute("aria-label", label);
    };
    set(".pb-peek-title", shown);
    set(".pb-peek-copy", t(this.peek.copiedUntil > Date.now() ? "shell-peek-copied" : "shell-peek-copy"));
    set(".pb-peek-tab", t("shell-peek-tab"));
    set(".pb-peek-split", t("shell-peek-split"));
    set(".pb-peek-close", "", t("shell-peek-close"));
  },

  /**
   * The card's address copied: the page it's showing (the link's, while
   * it's yet to load), kept out of Windows' clipboard history from a
   * private tab, as a link's menu copies. "Copied" on the button a moment.
   */
  copyPeekLink() {
    const peek = this.peek;
    if (!peek) return;
    const url = this.urlOf(peek.tab);
    copyText(/^https?:/i.test(url) ? url : peek.url, this.private || Boolean(this.sandboxOf(peek.tab)?.private));
    peek.copiedUntil = Date.now() + COPIED_SHOWN;
    this.renderPeek();
    clearTimeout(this.peekCopiedTimer);
    this.peekCopiedTimer = setTimeout(() => this.renderPeek(), COPIED_SHOWN);
  },

  /**
   * The card put away: its tab closed, the shade and bar hidden, and the
   * keyboard back in the page it was over.
   *
   * @param {object} [options]
   * @param {boolean} [options.refocus=true] false: the keyboard's left where it is
   */
  closePeek({ refocus = true } = {}) {
    const peek = this.peek;
    if (!peek) return;
    this.dropPeek();
    const { gtab } = peek.tab;
    this.tabOfElement.delete(gtab);
    try {
      if (gtab.isConnected && !gtab.closing) this.gBrowser.removeTab(gtab, { animate: false, skipPermitUnload: true });
    } catch (error) {
      console.error("Mosaic Browser: a peek's tab, closing", error);
    }
    if (refocus && !this.window.closed) this.focusPage();
  },

  /** No card any more: its shade and bar hidden, its key let go of. (Its tab is the caller's to deal with.) */
  dropPeek() {
    this.peek = null;
    if (this.peekKeys) this.window.removeEventListener("keydown", this.peekKeys, true);
    if (this.peekShade) this.peekShade.hidden = true;
    if (this.peekBar) this.peekBar.hidden = true;
  },

  /**
   * Firefox closed the card's tab itself (an extension, say): there's no
   * card any more.
   *
   * @param {Element} gtab
   */
  onPeekTabClose(gtab) {
    this.tabOfElement.delete(gtab);
    if (this.peek?.tab.gtab === gtab) this.dropPeek();
  },

  /**
   * The card's page made a tab of the window's, as it is: one of its own
   * after the tab it was opened from, in front (`where` "tab"), or a pane
   * beside that tab's (a tab in its pane, where there's no room for
   * another).
   *
   * @param {string} where "tab" or "split"
   */
  promotePeek(where) {
    const peek = this.peek;
    if (!peek) return;
    this.dropPeek();
    const { gtab } = peek.tab;
    delete gtab.pbPeek;
    try {
      SessionStore.deleteCustomTabValue(gtab, Sidebar.SESSION_KEY);
    } catch {}
    const panel = gtab.linkedPanel && this.document.getElementById(gtab.linkedPanel);
    panel?.style.removeProperty("z-index");
    this.tabOfElement.delete(gtab);
    this.gBrowser.showTab(gtab);
    const tab = this.recordTab(gtab);
    const host = this.tabs.get(peek.host);
    const group = host && this.groupForTab(host.id);
    if (where === "split" && group) {
      const pane = group.layout.paneForTab(host.id) ?? group.layout.focusedPane;
      if (this.roomToSplit(group, pane.id, "row")) group.layout.split(pane.id, "row", tab.id);
      else this.tabBeside(group, pane, tab, host.id);
      const now = group.layout.paneForTab(tab.id);
      if (now) {
        now.active = tab.id;
        group.layout.focusedPaneId = now.id;
      }
    } else if (group) {
      this.placeOpenedTab(tab.id, host.id, true);
      const own = this.groupForTab(tab.id);
      if (own && !own.layout.isSplit) this.activeGroupId = own.id;
      else if (own) {
        const pane = own.layout.paneForTab(tab.id);
        pane.active = tab.id;
        own.layout.focusedPaneId = pane.id;
      }
    } else {
      this.activeGroupId = this.addGroup(tab.id).id;
    }
    this.applyLayout();
    this.focusArrived?.();
  },

  /**
   * The card's page, for Firefox to keep active while it's up.
   *
   * @returns {Element[]} its <browser>, or none
   */
  peekBrowsers() {
    const browser = this.peek?.tab.gtab.linkedBrowser;
    return browser ? [browser] : [];
  },
};
