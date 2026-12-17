// @ts-check
/**
 * @file
 * Hints for buttons (ui/tooltips.js asks for them; ui/tooltip.* draws them),
 * and the full-screen notice. (Part of a window's Shell: shell.mjs.)
 */
import {
  keyLabel,
  isRect,
  TIP_PAD,
  TIP_GAP,
  TIP_ROOM,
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
    keys = keyLabel(keys);
    if (!sender || !isRect(rect) || this.menu || this.paletteOpen || this.fullscreenNoticeHeld()) return;
    const origin = sender.getBounds();
    const anchor = { x: origin.x + rect.x, y: origin.y + rect.y, width: rect.width, height: rect.height };
    const below = anchor.y + anchor.height + TIP_ROOM < this.window.innerHeight;
    this.window.clearTimeout(this.noticeTimer);
    this.tip = { sender, anchor, below };
    this.tooltipView.webContents.send("tip:show", String(text).slice(0, 300), String(keys ?? "").slice(0, 40), below);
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
    const y = t.below ? anchor.y + anchor.height + TIP_GAP - TIP_PAD : anchor.y - TIP_GAP - height + TIP_PAD;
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
    this.tooltipView.webContents.send("tip:hide");
    this.tooltipView.setVisible(false);
  },
};
