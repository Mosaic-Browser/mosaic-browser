// @ts-check
/**
 * @file
 * Find in page, and what hangs from the top of a page (the find bar, a
 * site's question). (Part of a window's Shell: shell.mjs.) Firefox does the searching (its finder,
 * browser.finder) and says how it went.
 */
import {
  HANG_OVERLAP,
  HANG_MOTION,
  FIND_BAR_WIDTH,
  FIND_BAR_HEIGHT,
  FIND_SIDES,
  FIND_BELOW,
  FIND_RIGHT,
  FIND_HIDE_ANIMATION,
  DOCK_HEIGHT,
  FRAME,
  rtl,
} from "./common.mjs";

// (Firefox's own: every match highlighted, not only the one picked;
// remembered.)
const HIGHLIGHT_PREF = "findbar.highlightAll";
/**
 * Whether every match is highlighted, not only the one picked (Firefox's own
 * setting for it).
 *
 * @returns {boolean}
 */
const highlightAll = () => Services.prefs.getBoolPref(HIGHLIGHT_PREF, false);

/**
 * The Shell's part for find in page: the find bar for the focused tab and its
 * searches (Firefox's finder), and where what hangs from the top of a page
 * goes.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Ctrl+F: the find bar (ui/find.*), hanging from the toolbar over the top
   * right of the page it searches, with the keyboard. It belongs to that
   * tab: another tab shown closes it (placeFind).
   */
  openFind() {
    const tab = this.focusedTab();
    if (!tab || this.asleep(tab)) return;
    if (this.find && this.find.tabId !== tab.id) this.closeFind({ refocus: false, instant: true });
    const pane = this.geometry?.panes.find((p) => p.tabId === tab.id);
    const bar = pane && this.bars.get(pane.id);
    if (!this.find) {
      this.find = { tabId: tab.id, text: this.lastFind ?? "", listener: null };
      this.listenToFinder(tab);
    }
    if (bar?.shown && !bar.sticky && !bar.typing) this.concealBar(pane.id);
    this.window.clearTimeout(this.findHideTimer);
    this.placeFind();
    this.findView.setVisible(true);
    this.giveFocus(this.findView);
    this.findView.webContents.send("find:open", this.find.text, highlightAll());
  },

  /**
   * How the searches go, from Firefox's finder for the tab's page.
   *
   * @param {MosaicTab} tab the tab the find bar is open for
   */
  listenToFinder(tab) {
    const finder = tab.gtab.linkedBrowser?.finder;
    if (!finder) return;
    // (A result for what was searched before, come late: not this one's.)
    const current = (/** @type {*} */ result) =>
      this.find?.tabId === tab.id &&
      Boolean(this.find.text) &&
      (result?.searchString ?? this.find.text) === this.find.text;
    /** @type {Record<string, (result?: *) => void>} */
    const listener = {
      // Found or not, as the search's done: not found, none; found, counted
      // now, which one it is known.
      onFindResult: (result) => {
        if (!current(result)) return;
        if (result?.result === Ci.nsITypeAheadFind.FIND_NOTFOUND)
          return void this.findView.webContents.send("find:result", { active: 0, matches: 0, limit: 0 });
        try {
          finder.requestMatchesCount(this.find.text, { linksOnly: false });
        } catch {}
      },
      onMatchesCountResult: (result) => {
        // (None counted is left out, as Firefox's own find bar does: one
        // count crossing another, Firefox's as it finds and ours, can say
        // none on the way. Whether there are none is the search's own
        // result: onFindResult.)
        if (!current(result) || !Number(result?.total)) return;
        // (Firefox stops counting at its limit, 1000: -1, or, a page with
        // frames, theirs added up to past it.)
        const total = Number(result?.total) || 0;
        const limit = Number(result?.limit) || 0;
        this.findView.webContents.send("find:result", {
          active: Number(result?.current) || 0,
          matches: total < 0 || (limit && total >= limit) ? -1 : total,
          limit,
        });
      },
      onHighlightFinished: () => {},
      onCurrentSelection: () => {},
    };
    finder.addResultListener(listener);
    this.find.listener = { finder, listener };
    try {
      finder.onHighlightAllChange(highlightAll());
    } catch {}
  },

  /**
   * The find bar put away, and its search let go of (Firefox's finder told).
   * Nothing's done if it isn't open. (`refocus`: the keyboard to the page;
   * `instant`: hidden at once, not animated away.)
   *
   * @param {object} [options]
   * @param {boolean} [options.refocus=true]
   * @param {boolean} [options.instant=false]
   */
  closeFind({ refocus = true, instant = false } = {}) {
    if (!this.find) return;
    const { finder, listener } = this.find.listener ?? {};
    try {
      finder?.removeResultListener(listener);
      finder?.onFindbarClose?.();
    } catch {}
    this.find = null;
    this.window.clearTimeout(this.findHideTimer);
    if (instant) this.findView.setVisible(false);
    else {
      this.findView.webContents.send("find:close");
      this.findHideTimer = this.window.setTimeout(
        () => !this.find && this.findView.setVisible(false),
        FIND_HIDE_ANIMATION,
      );
    }
    if (refocus) this.focusPage();
  },

  /**
   * Where the bar goes: hanging from the top of its tab's page, at the
   * right. Not there (another tab shown, or full screen): it closes.
   */
  placeFind() {
    if (!this.find) return;
    const tab = this.tabs.get(this.find.tabId);
    const pane = this.geometry?.panes.find((p) => p.tabId === this.find.tabId);
    if (!tab || !pane || this.fullscreenBrowser()) return this.closeFind({ refocus: false, instant: true });
    // (At the end of what shows of the page, its right, or its left in a
    // right-to-left language: the sidebar may cover some.)
    const whole = this.pageBounds(pane, this.activeGroup()?.layout.isSplit ? FRAME : 0);
    const page = this.clipBySidebar?.(whole, null) ?? whole;
    const { y, overlap } = this.hangPoint(pane, whole);
    // (Clear of the sidebar's button, at a split's top corner on that side.)
    const notch = this.paneNotch?.(pane);
    const side = rtl() ? "left" : "right";
    const inset = FIND_RIGHT + (notch?.side === side ? notch.size : 0);
    const bar = Math.max(0, Math.min(FIND_BAR_WIDTH, page.width - inset - FIND_SIDES));
    this.findView.setBounds({
      x: Math.round(rtl() ? page.x + inset - FIND_SIDES : page.x + page.width - inset - bar - FIND_SIDES),
      y: Math.round(y),
      width: bar + FIND_SIDES * 2,
      height: overlap + FIND_BAR_HEIGHT + FIND_BELOW,
    });
    return undefined;
  },

  /**
   * Where what hangs from the top of a pane's page goes: under the toolbar,
   * reaching up into it; in a split, below the pane's bar while that's out.
   *
   * @param {ComputedPane} pane as the layout placed it
   * @param {Rect} page the
   *   page's bounds, in the window
   * @returns {{ y: number, overlap: number }} its top in the window, and how
   *   many px of that reach up into the toolbar
   */
  hangPoint(pane, page) {
    const split = this.activeGroup()?.layout.isSplit;
    const bar = split && this.bars.get(pane.id);
    const overlap = split ? 0 : HANG_OVERLAP;
    return { y: page.y - overlap + (bar ? Math.max(0, bar.hang - bar.offset) : 0), overlap };
  },

  /**
   * A pane's bar coming out over its page or going: what hangs from the top
   * of the page there moves with it.
   *
   * @param {string} paneId
   * @param {boolean} shown the bar's coming out; false: going
   */
  hangFrom(paneId, shown) {
    const bar = this.bars.get(paneId);
    if (!bar) return;
    const from = bar.hang;
    const target = shown ? DOCK_HEIGHT : 0;
    this.window.clearInterval(bar.hangTimer);
    if (from === target) return;
    const { duration, ease } = shown ? HANG_MOTION.show : HANG_MOTION.hide;
    const start = Date.now();
    bar.hangTimer = this.window.setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / duration);
      bar.hang = from + (target - from) * ease(t);
      this.placeHanging();
      if (t === 1) this.window.clearInterval(bar.hangTimer);
    }, 16);
  },

  /**
   * What hangs from the top of a page put where it goes now: the find bar, and
   * a site's question.
   */
  placeHanging() {
    this.placeFind();
    this.placePrompt?.();
  },

  /**
   * Whether the find bar is open for the focused tab.
   *
   * @returns {boolean}
   */
  findIsOpen() {
    return Boolean(this.find) && this.find.tabId === this.focusedTab()?.id;
  },

  /**
   * The next match (`forward`) or the one before: the find bar told to step, if
   * it's open for the focused tab.
   *
   * @param {boolean} forward
   */
  findStep(forward) {
    if (this.findIsOpen()) this.findView.webContents.send("find:step", forward);
  },

  /**
   * From the bar: `search` ({ text, forward, again }), `highlight` (every
   * match highlighted, or not), `list` (every match listed), or `close`.
   *
   * @param {string} type
   * @param {*} arg search's { text, forward, again }; highlight's on or off
   */
  handleFindMessage(type, arg) {
    if (type === "close") return this.closeFind();
    // (Every match in the page, listed: find-all.mjs.)
    if (type === "list") return this.openFindAll?.("page");
    if (type === "highlight") return this.highlightAllFound(Boolean(arg));
    if (type !== "search" || !this.find) return undefined;
    const tab = this.tabs.get(this.find.tabId);
    const finder = tab?.gtab.linkedBrowser?.finder;
    if (!finder) return this.closeFind({ refocus: false });
    // (The tab's finder is another once its page has moved to another
    // process, from a site to one of our pages or back: listened to anew,
    // or its results would never be told.)
    if (this.find.listener?.finder !== finder) {
      try {
        this.find.listener?.finder?.removeResultListener(this.find.listener.listener);
      } catch {}
      this.find.listener = null;
      this.listenToFinder(tab);
    }
    const text = String(arg?.text ?? "").slice(0, 1000);
    const again = Boolean(arg?.again) && text === this.find.text && this.find.searched;
    this.find.text = text;
    this.lastFind = text;
    if (!text) {
      this.find.searched = false;
      try {
        finder.removeSelection();
      } catch {}
      this.findView.webContents.send("find:result", null);
      return undefined;
    }
    this.find.searched = true;
    try {
      if (again) finder.findAgain(text, arg?.forward === false, false, true);
      else finder.fastFind(text, false, true);
    } catch (error) {
      console.error("Mosaic Browser: find", error);
    }
    return undefined;
  },

  /**
   * Every match highlighted (`on`), the one picked still standing out, or
   * only that one; kept for next time.
   *
   * @param {boolean} on
   */
  highlightAllFound(on) {
    Services.prefs.setBoolPref(HIGHLIGHT_PREF, on);
    const finder = this.find && this.tabs.get(this.find.tabId)?.gtab.linkedBrowser?.finder;
    if (!finder) return;
    try {
      finder.onHighlightAllChange(on);
      if (this.find.text && this.find.searched) finder.highlight(on, this.find.text, false);
    } catch (error) {
      console.error("Mosaic Browser: highlighting what's found", error);
    }
  },
};
