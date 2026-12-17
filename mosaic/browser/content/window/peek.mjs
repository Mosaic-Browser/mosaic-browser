// @ts-check
/**
 * @file
 * Peek: a link opened in a card over the page it's on, to look at without
 * leaving (Shift+click on a link, or "Peek at link" in its menu). The page
 * under it dims; Esc, a click beside the card, or its ×, puts it away. From
 * its bar its address is copied, or it becomes a tab of its own, or a pane
 * beside the page it was opened from, as it is (not loaded again).
 *
 * A card is its tab's: it stays over the tab it was opened from until it's
 * put away. Another tab brought to the front (or another workspace), it
 * goes out of sight with its tab, as it is (what it was playing paused),
 * and is back over it when the tab shows again; its tab closed, it goes
 * too. One to a tab: each pane of a split may have its own up, and what's
 * done from the keyboard is for the one over the focused pane.
 *
 * In a split it's over the pane its link is in, or, if so chosen (Settings:
 * peekInSplit), over the whole split: one at a time then, the last opened
 * of the split's (any other waits out of sight, its tab's still), the
 * panes' bars out of its way while it's up (pane-bars.mjs: tuckBars).
 *
 * Its page is a tab of Firefox's, hidden from the strip and left out of the
 * session, as a sidebar site's is (sidebar/: marked the same way, so one
 * that came back with a closed window goes), in the sandbox of the page it
 * was opened from; the card's shade and bar are the window's own, drawn
 * over the pages (window.css).
 * (Part of a window's Shell: shell.mjs.)
 */
import { Mosaic, t, RADIUS, copyText } from "./common.mjs";

const { Sidebar } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sidebar.sys.mjs");
const { Settings } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Settings.sys.mjs");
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
  ClickHandlerParent.prototype.contentAreaClick = function (/** @type {*} */ data) {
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

/**
 * This part of a window's Shell: its methods, added to the Shell's own
 * (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * The card in front: the one up over the focused pane's tab, which Esc,
   * Close tab and the page's commands are for. (The window's cards, each
   * by the tab it was opened from, are `peeks`: { tab, host, url, up,
   * whole, shade, bar }, `up` while it shows, `whole` while that's over
   * the whole split.)
   *
   * @returns {MosaicPeek|null} null if that tab has none up
   */
  get peek() {
    return this.peekOver(this.focusedTab()?.id);
  },

  /**
   * The card up over tab `hostId`'s page: its own, or the one over the
   * whole split it's showing in.
   *
   * @param {string} [hostId]
   * @returns {MosaicPeek|null} null if there's none over it, or its card's out
   *   of sight
   */
  peekOver(hostId) {
    const whole = this.peekOverSplit();
    if (whole) return this.geometry?.panes.some((p) => p.tabId === hostId) ? whole : null;
    const peek = this.peeks?.get(hostId);
    return peek?.up ? peek : null;
  },

  /**
   * The card up over the whole split.
   *
   * @returns {MosaicPeek|null} null if none is
   */
  peekOverSplit() {
    for (const peek of this.peeks?.values() ?? []) if (peek.up && peek.whole) return peek;
    return null;
  },

  /**
   * Whether a card goes over the whole split, not the one pane: so chosen
   * in Settings, and a split's what's showing.
   *
   * @returns {boolean}
   */
  peeksOverSplit() {
    return Settings.peekInSplit() === "split" && Boolean(this.activeGroup()?.layout.isSplit);
  },

  /**
   * The card whose page `tab` is.
   *
   * @param {MosaicTab} tab a card's own tab
   * @returns {MosaicPeek|null}
   */
  peekOfPage(tab) {
    for (const peek of this.peeks?.values() ?? []) if (peek.tab === tab) return peek;
    return null;
  },

  /**
   * A link of the page in `browser` (a tab's) to peek at: `url` in a card
   * over that page, in place of one that tab has. One clicked in a card
   * itself loads in the card.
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
    if (from.peek) {
      const own = this.peekOfPage(from);
      if (!own) return false;
      own.url = url;
      this.load(from, url, { fromPage: true });
      return true;
    }
    return this.openPeek(from, url);
  },

  /**
   * `url` in a card over `host`'s page, in place of one it has; its pane the
   * focused one, in a split.
   *
   * @param {MosaicTab} host the tab it's opened from, which must be showing
   * @param {string} url
   * @returns {boolean} whether it's up
   */
  openPeek(host, url) {
    if (!this.peekRectOver(host.id)) return false;
    const before = this.peeks?.get(host.id);
    if (before) this.closePeek({ peek: before, refocus: false, place: false });
    let gtab;
    this.sidebarOpening = true; // (not placed in the strip: onTabOpen leaves it be)
    try {
      gtab = this.gBrowser.addTrustedTab("about:blank", {
        inBackground: true,
        skipAnimation: true,
        userContextId: host.gtab.userContextId || 0,
      });
    } finally {
      this.sidebarOpening = false;
    }
    gtab.pbPeek = true;
    try {
      SessionStore.setCustomTabValue(gtab, Sidebar.SESSION_KEY, "peek");
    } catch {}
    this.gBrowser.hideTab(gtab);
    /** @type {MosaicTab} */
    const tab = {
      id: `t${Mosaic.ids.tab++}`,
      gtab,
      owner: this,
      peek: true,
      hibernating: false,
      hiddenAt: 0,
      volume: 1,
      homeInSplit: null,
      blockedPopups: [],
      asks: [],
      page: null,
    };
    this.tabOfElement.set(gtab, tab);
    /** @type {MosaicPeek} */
    const peek = {
      tab,
      host: host.id,
      url,
      up: false,
      whole: false,
      copiedUntil: 0,
      copiedTimer: 0,
      shade: null,
      bar: null,
    };
    this.makePeekParts(peek);
    (this.peeks ??= new Map()).set(host.id, peek);
    this.peekKeys ??= (event) => {
      const front = event.key === "Escape" && !this.menu ? this.peek : null;
      if (!front) return;
      event.preventDefault();
      event.stopPropagation();
      this.closePeek({ peek: front });
    };
    this.window.addEventListener("keydown", this.peekKeys, true);
    const layout = this.groupForTab(host.id)?.layout;
    const pane = layout?.paneForTab(host.id);
    const refocused = Boolean(pane) && layout.focusedPaneId !== pane.id;
    if (refocused) {
      layout.focusedPaneId = pane.id;
      this.selectFocused();
    }
    this.load(tab, url, { fromPage: true });
    this.placePeeks();
    if (refocused) this.sendState();
    try {
      gtab.linkedBrowser?.focus();
    } catch {}
    return true;
  },

  /**
   * Where a card goes: over the page of the pane showing tab `hostId`, or
   * over the whole split that's in (peeksOverSplit), in from its edges;
   * null if that tab isn't showing, or there's too little room.
   *
   * @param {string} hostId
   * @returns {{ over: Rect, card: Rect, page: Rect, whole: boolean }|null}
   *   the rect it's over (the pane's page's, or the split's), the card's
   *   (its bar and page), its page's, and whether that's the whole split
   */
  peekRectOver(hostId) {
    const shown = this.geometry?.panes.find((p) => p.tabId === hostId);
    const group = shown && this.groupForTab(hostId);
    if (!shown || !group || group !== this.activeGroup()) return null;
    const whole = this.peeksOverSplit();
    const over = whole ? this.splitBounds() : this.pageBounds(shown, 0);
    if (over.width < SMALLEST.width || over.height < SMALLEST.height) return null;
    const margin = Math.round(
      Math.min(MARGIN.most, Math.max(MARGIN.least, Math.min(over.width, over.height) * MARGIN.share)),
    );
    const card = {
      x: over.x + margin,
      y: over.y + margin,
      width: over.width - 2 * margin,
      height: over.height - 2 * margin,
    };
    return { over, card, page: { x: card.x, y: card.y + BAR, width: card.width, height: card.height - BAR }, whole };
  },

  /**
   * The showing split, whole: all its panes (their bars, the gaps between
   * them), where they're drawn (with the toolbar's slide).
   *
   * @returns {Rect} px,
   *   in the window
   */
  splitBounds() {
    const rects = this.geometry.panes.map((p) => p.rect);
    const x = Math.min(...rects.map((r) => r.x));
    const y = Math.min(...rects.map((r) => r.y));
    const right = Math.max(...rects.map((r) => r.x + r.width));
    const bottom = Math.max(...rects.map((r) => r.y + r.height));
    return { x, y: y + this.slideOffset(), width: right - x, height: bottom - y };
  },

  /**
   * The cards put where they go, as the window's laid out: each one's page,
   * the shade round it and its bar, over its tab's page while that shows
   * (or over the whole split: one of them, the last opened); out of sight
   * while it doesn't (another tab's in front), kept as it is; put away
   * once its tab's gone.
   */
  placePeeks() {
    const cards = [];
    for (const peek of [...(this.peeks?.values() ?? [])]) {
      if (peek.tab.gtab.closing || !peek.tab.gtab.isConnected || !this.tabs.has(peek.host))
        this.closePeek({ peek, refocus: false, place: false });
      else cards.push(peek);
    }
    // (Over the whole split there's one at a time: the last opened of those
    // whose tabs show in it, placed first, so the keyboard of one that goes
    // out of sight has it to go to. The rest wait, each its tab's still.)
    const front = this.peeksOverSplit() ? cards.findLast((peek) => this.peekRectOver(peek.host)) : null;
    for (const peek of front ? [front, ...cards.filter((other) => other !== front)] : cards) {
      const { tab, host, shade, bar } = peek;
      const at = front && peek !== front ? null : this.peekRectOver(host);
      if (!at) {
        this.hidePeek(peek);
        continue;
      }
      peek.up = true;
      peek.whole = at.whole;
      this.showBrowsers([tab.gtab]);
      // (Its page's top corners square, where its bar ends: the page under
      // would show round them. The bottom two are the card's.)
      this.placePage(tab, at.page, 0);
      const panel = tab.gtab.linkedPanel && this.document.getElementById(tab.gtab.linkedPanel);
      if (panel) Object.assign(panel.style, { zIndex: "1", clipPath: `inset(0 round 0 0 ${RADIUS}px ${RADIUS}px)` });
      // (The shade over the whole pane, or split, cut out where the card
      // is: what's pressed there is the card's.)
      const { over, card } = at;
      const x = card.x - over.x;
      const y = card.y - over.y;
      const r = RADIUS;
      const hole = `M${x + r} ${y}H${x + card.width - r}A${r} ${r} 0 0 1 ${x + card.width} ${y + r}V${y + card.height - r}A${r} ${r} 0 0 1 ${x + card.width - r} ${y + card.height}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + card.height - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
      Object.assign(shade.style, {
        left: `${over.x}px`,
        top: `${over.y}px`,
        width: `${over.width}px`,
        height: `${over.height}px`,
        clipPath: `path(evenodd, "M0 0H${over.width}V${over.height}H0Z${hole}")`,
      });
      Object.assign(bar.style, {
        left: `${card.x}px`,
        top: `${card.y}px`,
        width: `${card.width}px`,
        height: `${BAR}px`,
      });
      shade.hidden = false;
      bar.hidden = false;
    }
    // (Under one that's over the whole split, the panes' bars are out of
    // its way; back as they were once there's none: pane-bars.mjs.)
    const whole = Boolean(this.peekOverSplit());
    if (whole || this.barsUnder) this.tuckBars?.(whole);
    this.renderPeeks();
  },

  /**
   * A card out of sight, its tab no longer showing (or another's over the
   * whole split): its page, shade and bar hidden, as they are; what it was
   * playing paused (nothing in the strip would say where the sound's
   * from); the keyboard, if it was in it, to the page in front.
   *
   * @param {MosaicPeek} peek
   */
  hidePeek(peek) {
    if (!peek.up) return;
    const active = this.document.activeElement;
    const hadKeyboard = Boolean(active) && (active === peek.tab.gtab.linkedBrowser || peek.bar.contains(active));
    peek.up = false;
    peek.whole = false;
    peek.shade.hidden = true;
    peek.bar.hidden = true;
    this.hidePage(peek.tab);
    try {
      const controller = peek.tab.gtab.linkedBrowser?.browsingContext?.mediaController;
      if (controller && (controller.isPlaying || peek.tab.gtab.soundPlaying)) controller.pause("user");
    } catch {}
    if (hadKeyboard && !this.window.closed) this.focusPage();
  },

  /**
   * A card's shade and bar, made with it: the window's own, over the pages.
   * The shade pressed puts the card away; the bar has what it's showing and
   * its four buttons.
   *
   * @param {MosaicPeek} peek given its `shade` and `bar`
   */
  makePeekParts(peek) {
    const doc = this.document;
    const shade = doc.createElementNS(HTML, "div");
    shade.className = "pb-peek-shade";
    shade.hidden = true;
    shade.addEventListener("mousedown", (event) => {
      event.preventDefault();
      this.closePeek({ peek });
    });
    const bar = doc.createElementNS(HTML, "div");
    bar.className = "pb-peek-bar";
    bar.hidden = true;
    bar.setAttribute("role", "toolbar");
    const title = doc.createElementNS(HTML, "span");
    title.className = "pb-peek-title";
    const button = (
      /** @type {string} */ id,
      /** @type {keyof typeof ICONS} */ icon,
      /** @type {() => void} */ act,
    ) => {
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
      button("copy", "copy", () => this.copyPeekLink(peek)),
      button("tab", "tab", () => this.promotePeek("tab", peek)),
      button("split", "split", () => this.promotePeek("split", peek)),
      button("close", "close", () => this.closePeek({ peek })),
    );
    this.viewHost.append(shade, bar);
    peek.shade = shade;
    peek.bar = bar;
  },

  /**
   * The bars of the cards that are up, as things are: whose page each shows
   * (its title, or its address while it has none), and its buttons' words
   * in the interface's language. As the window's state is sent.
   */
  renderPeeks() {
    for (const peek of this.peeks?.values() ?? []) {
      if (!peek.up) continue;
      const { tab, bar } = peek;
      const url = this.urlOf(tab);
      const title = this.titleOf(tab);
      const shown =
        (title && title !== "about:blank" ? title : "") ||
        (/^https?:/i.test(url) ? url.replace(/^https?:\/\/(www\.)?/i, "") : "") ||
        tab.torWaiting ||
        "";
      const set = (/** @type {string} */ selector, /** @type {string} */ text, label = text) => {
        const el = bar.querySelector(selector);
        const span = el.matches("span") ? el : el.querySelector("span");
        if (span.textContent !== text) span.textContent = text;
        if (el !== span && el.getAttribute("aria-label") !== label) el.setAttribute("aria-label", label);
      };
      set(".pb-peek-title", shown);
      set(".pb-peek-copy", t(peek.copiedUntil > Date.now() ? "shell-peek-copied" : "shell-peek-copy"));
      set(".pb-peek-tab", t("shell-peek-tab"));
      set(".pb-peek-split", t("shell-peek-split"));
      set(".pb-peek-close", "", t("shell-peek-close"));
    }
  },

  /**
   * A card's address copied: the page it's showing (the link's, while it's
   * yet to load), kept out of Windows' clipboard history from a private
   * tab, as a link's menu copies. "Copied" on the button a moment.
   *
   * @param {MosaicPeek|null} [peek] the card; the one in front if not given
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  copyPeekLink(peek = this.peek) {
    if (!peek) return;
    const url = this.urlOf(peek.tab);
    copyText(/^https?:/i.test(url) ? url : peek.url, this.private || Boolean(this.sandboxOf(peek.tab)?.private));
    peek.copiedUntil = Date.now() + COPIED_SHOWN;
    this.renderPeeks();
    clearTimeout(peek.copiedTimer);
    peek.copiedTimer = setTimeout(() => this.renderPeeks(), COPIED_SHOWN);
  },

  /**
   * A card put away: its tab closed, its shade and bar gone, and the
   * keyboard back in the page it was over (if it was up). One that was
   * over the whole split: the panes' bars are back, or the split's next
   * card is up, if another waited.
   *
   * @param {object} [options]
   * @param {MosaicPeek|null} [options.peek] the card; the one in front if not given
   * @param {boolean} [options.refocus=true] false: the keyboard's left where it is
   * @param {boolean} [options.place=true] false: the cards left are the
   *   caller's to place (placePeeks)
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  closePeek({ peek = this.peek, refocus = true, place = true } = {}) {
    if (!peek) return;
    const wasUp = peek.up;
    const whole = this.dropPeek(peek);
    const { gtab } = peek.tab;
    this.tabOfElement.delete(gtab);
    try {
      if (gtab.isConnected && !gtab.closing) this.gBrowser.removeTab(gtab, { animate: false, skipPermitUnload: true });
    } catch (error) {
      console.error("Mosaic Browser: a peek's tab, closing", error);
    }
    if (whole && place && !this.window.closed) this.placePeeks();
    if (refocus && wasUp && !this.window.closed) this.focusPage();
  },

  /**
   * A card no more: its shade and bar gone, and Esc let go of once there's
   * none left. (Its tab is the caller's to deal with; and, if it was over
   * the whole split, the cards left and the panes' bars: placePeeks.)
   *
   * @param {MosaicPeek} peek
   * @returns {boolean} whether it was up over the whole split
   */
  dropPeek(peek) {
    const whole = peek.up && peek.whole;
    if (this.peeks?.get(peek.host) === peek) this.peeks.delete(peek.host);
    peek.up = false;
    peek.whole = false;
    clearTimeout(peek.copiedTimer);
    peek.shade.remove();
    peek.bar.remove();
    if (!this.peeks?.size && this.peekKeys) this.window.removeEventListener("keydown", this.peekKeys, true);
    return whole;
  },

  /**
   * Firefox closed a card's tab itself (an extension, say): there's no such
   * card any more.
   *
   * @param {FirefoxTab} gtab
   */
  onPeekTabClose(gtab) {
    const peek = this.peekOfPage(this.tabOfElement.get(gtab));
    this.tabOfElement.delete(gtab);
    if (peek && this.dropPeek(peek) && !this.window.closed) this.placePeeks();
  },

  /**
   * A card's page made a tab of the window's, as it is: one of its own
   * after the tab it was opened from, in front (`where` "tab"), or a pane
   * beside that tab's (a tab in its pane, where there's no room for
   * another).
   *
   * @param {string} where "tab" or "split"
   * @param {MosaicPeek|null} [peek] the card; the one in front if not given
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  promotePeek(where, peek = this.peek) {
    if (!peek) return;
    this.dropPeek(peek);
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
   * The pages of the cards that are up, for Firefox to keep active while
   * they are.
   *
   * @returns {FirefoxBrowser[]} theirs
   */
  peekBrowsers() {
    const browsers = [];
    for (const peek of this.peeks?.values() ?? [])
      if (peek.up && peek.tab.gtab.linkedBrowser) browsers.push(peek.tab.gtab.linkedBrowser);
    return browsers;
  },
};
