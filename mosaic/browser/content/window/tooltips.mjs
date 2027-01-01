// @ts-check
/**
 * @file
 * Hints for buttons (ui/tooltips.js asks for them; ui/tooltip.* draws them),
 * and the full-screen notice. (Part of a window's Shell: shell.mjs.)
 *
 * Firefox's own tooltips are hints of ours too: whatever would have one in the
 * window (a `title` in our menus, questions and pages, in Firefox's print
 * dialog or on a website, a `tooltiptext`) shows ours in its place, when
 * Firefox would have shown its own. Only over a panel, which is above
 * everything in the window, is it Firefox's, in our look (TooltipLook.sys.mjs).
 */
import {
  keyLabel,
  isRect,
  TIP_PAD,
  TIP_GAP,
  TIP_ROOM,
  TIP_LONGEST,
  TIP_WIDE,
  TIP_TALL,
  TIP_POINTER,
  NOTICE_TOP,
  FULLSCREEN_NOTICE,
  webSite,
  NOTICE_FOR,
  t,
} from "./common.mjs";
const { BrowserUtils } = ChromeUtils.importESModule("resource://gre/modules/BrowserUtils.sys.mjs");

const KEY_AT = "\ue000"; // where a sentence's key goes, as it's split around it (aroundKey)

/**
 * A sentence with a key in it ("Press Esc to exit"), as the notice shows it:
 * [what's before the key, what's after]. (Something after, if only a space
 * no wider than nothing: the notice is told from a hint by it.)
 *
 * @param {string} id the message's
 * @param {object} [args] what the message takes, but its key
 * @returns {string[]}
 */
function aroundKey(id, args) {
  const [before, after = ""] = t(id, { ...args, key: KEY_AT }).split(/\u2068?\ue000\u2069?/);
  return [before.trim(), after.trim() || "\u200b"];
}

/**
 * What `node` is in: its parent as it's drawn (out of a shadow tree too), or,
 * at the top of a page, the frame that page is in; null at the top of the
 * window.
 *
 * @param {Node} node
 * @returns {Node|null}
 */
function around(node) {
  const up = /** @type {*} */ (node).flattenedTreeParentNode;
  if (up && up.nodeType !== up.DOCUMENT_NODE) return up;
  return node.ownerDocument?.defaultView?.browsingContext?.embedderElement ?? null;
}

/**
 * The tooltip `node` would have: its text, which way it runs, and what has it
 * (`node`, or the nearest thing it's in with a text for one); null for none.
 *
 * @param {Node} node what's under the pointer
 * @returns {{ text: string, direction: string, of: Element }|null}
 */
function tooltipOf(node) {
  const provider = Cc["@mozilla.org/embedcomp/default-tooltiptextprovider;1"].getService(Ci.nsITooltipTextProvider);
  const text = /** @type {{ value?: string }} */ ({});
  const direction = /** @type {{ value?: string }} */ ({});
  if (!provider.getNodeText(node, text, direction) || !text.value) return null;
  let of = /** @type {*} */ (node);
  while (of && !(of.getAttribute?.("title") || of.getAttribute?.("tooltiptext"))) of = of.flattenedTreeParentNode;
  return { text: text.value, direction: direction.value ?? "", of: of ?? node };
}

/**
 * Where a hint about something at `rect` hangs from: `rect` itself, or, where
 * that's so wide or tall that it would come out far from the pointer (a row
 * of a list, a paragraph), the part of it round the pointer.
 *
 * @param {Rect} rect
 * @param {{ x: number, y: number }} pointer
 * @returns {Rect}
 */
function nearPointer(rect, pointer) {
  const near = { ...rect };
  if (rect.width > TIP_WIDE) {
    near.x = Math.min(Math.max(rect.x, pointer.x - TIP_WIDE / 2), rect.x + rect.width - TIP_WIDE);
    near.width = TIP_WIDE;
  }
  if (rect.height > TIP_TALL) {
    near.y = Math.min(Math.max(rect.y, pointer.y), rect.y + rect.height - TIP_POINTER);
    near.height = TIP_POINTER;
  }
  return near;
}

/**
 * This part of a window's Shell: its methods, added to the Shell's own
 * (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Something in one of our views (`sender`) wants its hint shown; `rect` is
   * where it is in that view.
   *
   * @param {UiView} sender the view (UiView)
   * @param {string} text
   * @param {string} keys its shortcut, shown beside the text; '' for none
   * @param {Rect} rect
   */
  showTip(sender, text, keys, rect) {
    if (!sender || !isRect(rect)) return;
    const origin = sender.getBounds();
    const anchor = { x: origin.x + rect.x, y: origin.y + rect.y, width: rect.width, height: rect.height };
    this.putTip({ sender, anchor }, String(text).slice(0, 300), { keys: keyLabel(keys) });
  },

  /**
   * A hint up, if one can be now: not while a page's full screen notice has
   * to stay, nor, with a menu or the palette open, for anything but it.
   *
   * @param {{ sender: UiView|null, anchor: Rect, of?: Element, site?: boolean }} tip
   *   whose it is, and what it hangs from, in the window (MosaicTip)
   * @param {string} text
   * @param {object} [options]
   * @param {string} [options.keys=""] its shortcut, shown beside the text
   * @param {string} [options.direction=""] which way the text runs, 'ltr' or
   *   'rtl'; '': the interface's
   * @returns {boolean} whether it's up
   */
  putTip(tip, text, { keys = "", direction = "" } = {}) {
    if (this.fullscreenNoticeHeld()) return false;
    if ((this.menu && tip.sender !== this.menuView) || (this.paletteOpen && tip.sender !== this.overlay)) return false;
    this.window.clearTimeout(this.noticeTimer);
    this.letGoOfTip();
    const below = tip.anchor.y + tip.anchor.height + TIP_ROOM < this.window.innerHeight;
    this.tip = { ...tip, below };
    this.tooltipView.webContents.send("tip:show", text, String(keys ?? "").slice(0, 40), below, "", direction);
    return true;
  },

  /**
   * From now on, Firefox's own tooltips in this window are hints of ours (the
   * file's top says which): those of the window and what's in its process as
   * they're about to open, and websites' as their processes ask for them. One
   * that can't be is Firefox's still.
   */
  takeTooltips() {
    const { window } = this;
    window.addEventListener(
      "popupshowing",
      (event) => {
        // (The one a window has by itself isn't in its document: the event's from
        // the document, as its target has it.)
        const tooltip = /** @type {*} */ (event.originalTarget);
        if (tooltip?.localName !== "tooltip" || tooltip.id === "remoteBrowserTooltip") return;
        try {
          if (this.takeTooltip(tooltip.triggerNode)) event.preventDefault();
        } catch (error) {
          console.error("Mosaic Browser: a tooltip", error);
        }
      },
      true,
    );
    const firefox = window.XULBrowserWindow;
    if (!firefox?.showTooltip || !firefox.hideTooltip) return;
    const { showTooltip, hideTooltip } = firefox;
    firefox.showTooltip = (
      /** @type {number} */ x,
      /** @type {number} */ y,
      /** @type {string} */ text,
      /** @type {string} */ direction,
      /** @type {Element|null} */ browser,
    ) => {
      try {
        if (this.takeSiteTooltip(x, y, text, direction, browser)) return;
      } catch (error) {
        console.error("Mosaic Browser: a website's tooltip", error);
      }
      showTooltip.call(firefox, x, y, text, direction, browser);
    };
    firefox.hideTooltip = () => {
      if (this.tip?.site) this.hideTip();
      hideTooltip.call(firefox);
    };
  },

  /**
   * A tooltip Firefox is about to open in the window, for `node`: ours in its
   * place.
   *
   * @param {Node|null} node what's under the pointer
   * @returns {boolean} false: Firefox's is to open (over a panel, or with
   *   nothing known to say)
   */
  takeTooltip(node) {
    if (this.abandoned) return false;
    const found = node && tooltipOf(node);
    if (!found) return false;
    /** @type {UiView|null} */
    let sender = null;
    for (let at = /** @type {*} */ (found.of); at; at = around(at)) {
      if (["panel", "menupopup"].includes(at.localName)) return false;
      sender ??= at.pbView ?? null;
    }
    const { of, direction } = found;
    // (Firefox asks again each time the pointer has moved on it and rested.)
    if (this.tip?.of === of) return true;
    const { window } = this;
    const page = of.ownerDocument.defaultView;
    const r = of.getBoundingClientRect();
    // (On the screen, and back to the window: whatever frames it's in, zoomed or not.)
    const on = page.windowUtils.toScreenRect(r.x, r.y, r.width, r.height);
    const scale = window.devicePixelRatio;
    const rect = {
      x: on.x / scale - window.mozInnerScreenX,
      y: on.y / scale - window.mozInnerScreenY,
      width: on.width / scale,
      height: on.height / scale,
    };
    const x = /** @type {{ value?: number }} */ ({});
    const y = /** @type {{ value?: number }} */ ({});
    window.windowUtils.getLastOverWindowPointerLocationInCSSPixels(x, y);
    const text = found.text.length > TIP_LONGEST ? `${found.text.slice(0, TIP_LONGEST - 1)}…` : found.text;
    if (this.putTip({ sender, of, anchor: nearPointer(rect, { x: x.value, y: y.value }) }, text, { direction }))
      this.holdTip(of);
    return true;
  },

  /**
   * A tooltip a website's page asks for: ours in its place, under the pointer.
   * (Not in the place of a notice of ours: a page could have one gone at will.)
   *
   * @param {number} x where the pointer is, on the screen, in the screen's own px
   * @param {number} y
   * @param {string} text
   * @param {string} direction 'ltr' or 'rtl'
   * @param {Element|null} browser the page's
   * @returns {boolean} false: it's for Firefox to show, or not (over a panel,
   *   as an extension's pop-up is; while something's dragged, or the window
   *   isn't in front)
   */
  takeSiteTooltip(x, y, text, direction, browser) {
    if (this.abandoned) return false;
    const { window } = this;
    if (browser?.closest("panel, menupopup") || !this.document.hasFocus() || window.windowUtils.dragSession)
      return false;
    if (this.tip?.notice) return true;
    const scale = window.devicePixelRatio;
    const anchor = {
      x: x / scale - window.mozInnerScreenX,
      y: y / scale - window.mozInnerScreenY,
      width: 0,
      height: TIP_POINTER,
    };
    const said = text.length > TIP_LONGEST ? `${text.slice(0, TIP_LONGEST - 1)}…` : text;
    this.putTip({ sender: null, site: true, anchor }, said, { direction });
    return true;
  },

  /**
   * The hint about `of`, shown in a tooltip's place, stays while the pointer's
   * on it: gone as it leaves, or as something's pressed, typed or scrolled.
   * (Our own hints' pages say so themselves: ui/tooltips.js.)
   *
   * @param {Element} of
   */
  holdTip(of) {
    const doc = of.ownerDocument;
    const page = doc.defaultView;
    const watch = new page.AbortController();
    this.tipWatch = watch;
    const hide = () => this.tip?.of === of && this.hideTip();
    const options = { capture: true, signal: watch.signal };
    doc.addEventListener(
      "mouseover",
      (event) => {
        let at = /** @type {*} */ (event.composedTarget);
        while (at && at !== of) at = at.flattenedTreeParentNode;
        if (!at) hide();
      },
      options,
    );
    doc.addEventListener("mouseout", (event) => !event.relatedTarget && hide(), options);
    for (const type of ["mousedown", "wheel", "scroll", "keydown", "dragstart"])
      doc.addEventListener(type, hide, options);
    page.addEventListener("pagehide", hide, options);
  },

  /** What holdTip listens for is over: its hint's gone, or another's up. */
  letGoOfTip() {
    this.tipWatch?.abort();
    this.tipWatch = null;
  },

  /**
   * A page gone full screen covers everything, the address bar too, so it
   * could draw a false one: say whose page it is and how to get out.
   * (`pointer`: the page took the pointer, hiding it; how to get it back.
   * `keyboardLock`: the page gets Esc, so it has to be held, as in Firefox.)
   *
   * @param {MosaicTab} tab
   * @param {object} [options]
   * @param {boolean} [options.pointer=false]
   * @param {boolean} [options.keyboardLock=false]
   */
  showFullscreenNotice(tab, { pointer = false, keyboardLock = false } = {}) {
    this.window.clearTimeout(this.noticeTimer);
    const url = this.displayUrl(tab);
    let site = webSite(url);
    // (Only the site's own domain, as Firefox shows it: a page picks its
    // subdomains, and a long one would push the rest out of the notice.)
    try {
      if (site) site = BrowserUtils.formatURIForDisplay(Services.io.newURI(url), { onlyBaseDomain: true }) || site;
    } catch {}
    const held = keyboardLock && !pointer;
    const [text, after] = pointer
      ? aroundKey("prompts-pointer-lock")
      : site
        ? aroundKey(held ? "prompts-fullscreen-hold" : "prompts-fullscreen", { site })
        : aroundKey(held ? "prompts-fullscreen-page-hold" : "prompts-fullscreen-page");
    const timeout = held
      ? Math.max(FULLSCREEN_NOTICE, Services.prefs.getIntPref("full-screen-api.keyboardlock-warning.timeout", 0))
      : FULLSCREEN_NOTICE;
    // (`kind`: which notice it is, Firefox's close() closing only the one
    // it names; `until`: before then, the full-screen one isn't taken down
    // while the page is still full screen: fullscreenNoticeHeld.)
    this.letGoOfTip();
    this.tip = {
      sender: null,
      notice: true,
      kind: /** @type {"pointer"|"fullscreen"} */ (pointer ? "pointer" : "fullscreen"),
      until: Date.now() + timeout,
      below: true,
    };
    this.tooltipView.webContents.send("tip:show", text, keyLabel("Esc"), true, after);
    this.noticeTimer = this.window.setTimeout(() => this.hideFullscreenNotice({ ended: true }), timeout);
  },

  /**
   * A word for a moment, at the top of the window, where a page's full
   * screen notice is: what didn't happen, and why. (Not in that notice's
   * place, while it's up for a page full screen: a page could have its
   * notice replaced by one of these at will, by asking for what's refused.
   * Ended while a page's full screen, that notice is back.)
   *
   * @param {string} text
   */
  showNotice(text) {
    if (this.fullscreenNoticeHeld()) return;
    this.window.clearTimeout(this.noticeTimer);
    this.letGoOfTip();
    this.tip = { sender: null, notice: true, kind: /** @type {"message"} */ ("message"), below: true };
    this.tooltipView.webContents.send("tip:show", String(text).slice(0, 300), "", true);
    this.noticeTimer = this.window.setTimeout(() => {
      this.hideFullscreenNotice({ ended: true });
      this.fullscreenNoticeAgain?.();
    }, NOTICE_FOR);
  },

  /**
   * A notice taken down: `kind`, only that one (Firefox's close() names
   * the one it means); `ended`, its time up. (The full-screen one stays its
   * time while the page is full screen, whatever asks.)
   *
   * @param {object} [options]
   * @param {string|null} [options.kind=null] 'fullscreen', 'pointer' or
   *   'message'; null: whichever is up
   * @param {boolean} [options.ended=false]
   */
  hideFullscreenNotice({ kind = null, ended = false } = {}) {
    if (!this.tip?.notice || (kind && this.tip.kind !== kind)) return;
    if (!ended && this.fullscreenNoticeHeld()) return;
    this.window.clearTimeout(this.noticeTimer);
    this.hideTip(null, { force: true });
  },

  /**
   * Whether the full-screen notice is up, its time not yet up, for a page
   * that's full screen: then nothing else takes its place, or takes it down.
   *
   * @returns {boolean}
   */
  fullscreenNoticeHeld() {
    return this.tip?.kind === "fullscreen" && Date.now() < (this.tip.until ?? 0) && Boolean(this.fullscreenBrowser?.());
  },

  /**
   * The hint has laid itself out: make its view just big enough, centred
   * under the button (over it, near the bottom of the window), and show it.
   *
   * @param {{ width: number, height: number }} size the hint's, px
   */
  placeTip(size) {
    const t = this.tip;
    if (!t || !Number.isFinite(size?.width) || !Number.isFinite(size?.height)) return;
    t.size = size;
    const winWidth = this.window.innerWidth;
    const width = Math.ceil(size.width) + TIP_PAD * 2;
    const height = Math.ceil(size.height) + TIP_PAD * 2;
    const anchor = t.notice ? { x: winWidth / 2, y: NOTICE_TOP, width: 0, height: 0 } : t.anchor;
    const x = Math.min(Math.max(0, anchor.x + anchor.width / 2 - width / 2), winWidth - width);
    const under = anchor.y + anchor.height + TIP_GAP - TIP_PAD;
    const over = anchor.y - TIP_GAP - height + TIP_PAD;
    // (One too tall for the room below it, a site's long one say: over it, if there's room there.)
    const y = t.below && (under + height <= this.window.innerHeight || over < 0) ? under : over;
    this.tooltipView.setBounds({ x: Math.round(x), y: Math.round(y), width, height });
    this.tooltipView.setVisible(true);
    this.tooltipView.webContents.send("tip:reveal");
  },

  /**
   * `sender`: only if it's that view's hint that's up. (Not the full-screen
   * notice in its time, a menu opening say: `force` for that.)
   *
   * @param {UiView|null} [sender=null] null: whoever's hint it
   *   is
   * @param {object} [options]
   * @param {boolean} [options.force=false]
   */
  hideTip(sender = null, { force = false } = {}) {
    if (!this.tip || (sender && this.tip.sender !== sender)) return;
    if (!force && !sender && this.fullscreenNoticeHeld()) return;
    this.tip = null;
    this.letGoOfTip();
    this.tooltipView.webContents.send("tip:hide");
    this.tooltipView.setVisible(false);
  },
};
