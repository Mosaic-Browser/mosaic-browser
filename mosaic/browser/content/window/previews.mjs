// @ts-check
/**
 * @file
 * Tab hover previews: a picture of the page, and how much memory it uses
 * (Part of a window's Shell: shell.mjs.) The pictures are Firefox's (PageThumbs, as for its own
 * tab previews); the memory, its processes' (ChromeUtils.requestProcInfo).
 */
import {
  GUTTER,
  PREVIEW_WIDTH,
  PREVIEW_PAD,
  PREVIEW_PAD_TOP,
  PREVIEW_MAP_HEIGHT,
  PREVIEW_HIDE_ANIMATION,
  PREVIEW_REFRESH,
  THUMBNAIL_WIDTH,
  isRect,
  t,
  rtl,
} from "./common.mjs";

const { PageThumbs } = ChromeUtils.importESModule("resource://gre/modules/PageThumbs.sys.mjs");

const THUMBNAIL_HEIGHT = Math.round(THUMBNAIL_WIDTH * 0.5625);

/**
 * What a window's Shell does for the card shown under a tab that's rested on:
 * these are added to its methods (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Resting on a tab shows a card below it: a picture of the page, its title
   * and site, and how much memory it's using; for a split, its layout drawn
   * with each pane's page. `target` is { groupId } for a tab in the strip or
   * { tabId } for one in a pane's bar; `anchor` is where it is in the view
   * that asked (`view`).
   * (Not while a tab's being dragged: its copy following the pointer is all
   * that shows then. The strip or bar it's dragged from doesn't ask
   * meanwhile, but another can still hear the pointer rest on its tabs as
   * one goes over them, in Firefox.)
   *
   * @param {MenuSubject} target
   * @param {Rect} anchor
   * @param {UiView} [view=this.shellView] the strip's view, or a pane bar's
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  async showPreview(target, anchor, view = this.shellView) {
    if (!this.previewSubject(target) || !isRect(anchor) || this.paletteOpen || this.snap || this.menu || this.drag)
      return;
    if (this.suggestView.getVisible()) return;
    this.warmPreviewed(target);
    const origin = view.getBounds();
    const at = { x: origin.x + anchor.x, y: origin.y + anchor.y, width: anchor.width, height: anchor.height };
    const token = {};
    const previous = this.preview;
    this.window.clearInterval(previous?.timer);
    this.preview = { ...target, anchor: at, token, shown: Boolean(previous?.shown), timer: null };
    const data = await this.previewData(target, true);
    if (this.preview?.token !== token) return;
    if (!data || this.drag) return this.hidePreview();
    this.previewView.webContents.send("preview:show", data);
    this.preview.timer = this.window.setInterval(() => this.refreshPreview(token), PREVIEW_REFRESH);
  },

  /**
   * The card that's up told again what it shows (its memory now; no new
   * picture), every PREVIEW_REFRESH while it's up; hidden if what it's of has
   * gone. `token`: the showing it's for: nothing happens once another has taken
   * its place.
   *
   * @param {object} token showPreview's, for that showing
   */
  async refreshPreview(token) {
    const p = this.preview;
    if (p?.token !== token) return;
    const data = await this.previewData(p, false);
    if (this.preview?.token !== token) return;
    if (!data) return this.hidePreview();
    this.previewView.webContents.send("preview:show", data);
  },

  /**
   * The tab rested on (a split's: the tab in front in each of its panes),
   * warmed: its page drawn ahead, in the background, so going to it shows it
   * at once, as Firefox's own strip does on hover (its tab switcher's
   * warmupTab: let go again after a moment if it isn't chosen). Not one
   * asleep: there's nothing to draw.
   *
   * @param {MenuSubject} target as showPreview's
   */
  warmPreviewed({ groupId, tabId }) {
    const tabs = tabId
      ? [this.tabs.get(tabId)]
      : (this.groups
          .find((g) => g.id === groupId)
          ?.layout.panes()
          .map((p) => this.tabs.get(p.active)) ?? []);
    for (const tab of tabs) {
      if (!tab?.gtab.linkedBrowser || tab.gtab.selected || this.asleep(tab) || tab.hibernating) continue;
      try {
        this.gBrowser.warmupTab(tab.gtab);
      } catch {}
    }
  },

  /**
   * What a card is of: the tab `tabId`, else the strip's entry `groupId`. Null
   * if it's gone.
   *
   * @param {MenuSubject} target as showPreview's
   * @returns {MosaicTab|MosaicGroup|null}
   */
  previewSubject({ groupId, tabId }) {
    if (tabId) return this.tabs.get(tabId) ?? null;
    return this.groups.find((g) => g.id === groupId) ?? null;
  },

  /**
   * The card has laid itself out and reported its height: size and place
   * the view under the tab, and bring it in if it isn't up yet.
   *
   * @param {number} height px
   */
  placePreview(height) {
    const p = this.preview;
    if (!p || !Number.isFinite(height)) return;
    const winWidth = this.window.innerWidth;
    const centred = p.anchor.x + p.anchor.width / 2 - PREVIEW_WIDTH / 2;
    const cardX = Math.round(Math.min(Math.max(GUTTER, centred), winWidth - GUTTER - PREVIEW_WIDTH));
    const y = Math.ceil(p.anchor.y + p.anchor.height);
    this.previewView.setBounds({
      x: cardX - PREVIEW_PAD,
      y,
      width: PREVIEW_WIDTH + PREVIEW_PAD * 2,
      height: Math.ceil(height) + PREVIEW_PAD_TOP + PREVIEW_PAD,
    });
    this.window.clearTimeout(this.previewHideTimer);
    if (!p.shown) {
      p.shown = true;
      this.previewView.setVisible(true);
      this.previewView.webContents.send("preview:reveal");
    }
  },

  /**
   * The card hidden, and the strip and every pane's bar told it has been.
   * `instant`: gone at once, not faded out.
   *
   * @param {object} [options]
   * @param {boolean} [options.instant=false]
   */
  cancelPreviews({ instant = false } = {}) {
    this.hidePreview({ instant });
    this.tellPreviewsCancelled();
  },

  /**
   * The strip and every pane's bar told the card's gone without their asking,
   * so none goes on waiting to show or hide it.
   */
  tellPreviewsCancelled() {
    this.shellView.webContents.send("shell:preview-cancel");
    for (const bar of this.bars.values()) bar.view.webContents.send("pane:preview-cancel");
  },

  /**
   * `asked`: the strip or bar that showed it asked (it knows it's gone).
   * `instant`: gone at once, not faded out (one fading out already, too): a
   * tab pressed or dragged.
   *
   * @param {object} [options]
   * @param {boolean} [options.asked=false]
   * @param {boolean} [options.instant=false]
   */
  hidePreview({ asked = false, instant = false } = {}) {
    const p = this.preview;
    if (p) {
      if (!asked) this.tellPreviewsCancelled();
      this.preview = null;
      this.window.clearInterval(p.timer);
    }
    if (instant) {
      this.window.clearTimeout(this.previewHideTimer);
      if (!this.previewView.getVisible()) return;
      this.previewView.webContents.send("preview:hide");
      this.previewView.setVisible(false);
      return;
    }
    if (!p?.shown) return;
    this.previewView.webContents.send("preview:hide");
    this.window.clearTimeout(this.previewHideTimer);
    this.previewHideTimer = this.window.setTimeout(() => {
      if (!this.preview?.shown) this.previewView.setVisible(false);
    }, PREVIEW_HIDE_ANIMATION);
  },

  /**
   * What the card's own view sends: "size", how tall it's come out (`arg`, px),
   * which places it (placePreview).
   *
   * @param {string} type
   * @param {*} arg
   */
  handlePreviewMessage(type, arg) {
    if (type === "size") this.placePreview(Number(arg));
  },

  /**
   * The id of the process `tab`'s page is in, as the system has it. Null for a
   * tab asleep, and for a page in the browser's own process (one of ours).
   *
   * @param {MosaicTab} tab
   * @returns {number|null}
   */
  pidOf(tab) {
    if (this.asleep(tab)) return null;
    const browser = tab.gtab.linkedBrowser;
    if (!browser?.isRemoteBrowser) return null; // (our own pages: in the browser's own process)
    return browser.browsingContext?.currentWindowGlobal?.osPid ?? null;
  },

  /**
   * What the card shows for `target`. A tab's: its title, address, icon, memory
   * and how many other tabs share its process, with a picture of its page
   * unless it's showing. A split's: each pane's place in its layout, with the
   * same of the tab in front there. `capture`: the pictures taken now, not the
   * last ones kept. Null if it's gone.
   *
   * @param {MenuSubject} target as showPreview's
   * @param {boolean} capture
   * @returns {Promise<PreviewCard|null>}
   */
  async previewData(target, capture) {
    const subject = this.previewSubject(target);
    if (!subject) return null;
    const memory = await this.memoryByProcess();
    const memoryOf = (/** @type {string[]} */ tabIds) =>
      [...new Set(tabIds.map((id) => this.pidOf(this.tabs.get(id))))].reduce(
        (sum, pid) => sum + (memory.get(pid) ?? 0),
        0,
      );
    const shown = new Set(this.geometry.panes.map((p) => p.tabId));
    const describe = async (/** @type {MosaicTab} */ tab, /** @type {boolean} */ withPicture) => ({
      title: this.titleOf(tab) || this.displayUrl(tab) || t("prompts-new-tab-title"),
      url: this.displayUrl(tab),
      favicon: this.faviconOf(tab),
      thumbnail: withPicture ? (capture ? await this.thumbnail(tab) : (tab.thumbnail ?? null)) : null,
    });
    /** @returns {Promise<PreviewCard>} */
    const tabCard = async (/** @type {MosaicTab} */ tab) => {
      const pid = this.pidOf(tab);
      const sharedWith = pid ? [...this.tabs.values()].filter((t) => t !== tab && this.pidOf(t) === pid).length : 0;
      return {
        kind: "tab",
        ...(await describe(tab, !shown.has(tab.id))),
        memory: memoryOf([tab.id]),
        sharedWith,
        asleep: this.asleep(tab),
        hibernating: tab.hibernating,
        inRam: pid ? (memory.get(pid) ?? 0) : 0,
      };
    };
    if (target.tabId) return tabCard(/** @type {MosaicTab} */ (subject));
    const group = /** @type {MosaicGroup} */ (subject);
    if (!group.layout.isSplit) return tabCard(this.tabs.get(/** @type {Pane} */ (group.layout.root).active));
    const restOf = (/** @type {string[]} */ tabIds) => {
      const tabs = tabIds.map((id) => this.tabs.get(id));
      if (tabs.every((t) => this.asleep(t))) return "asleep";
      return tabs.every((t) => this.asleep(t) || t.hibernating) ? "hibernating" : null;
    };
    const area = { x: 0, y: 0, width: PREVIEW_WIDTH, height: PREVIEW_MAP_HEIGHT };
    const rects = group.layout.compute(area, 4, null, rtl()).panes;
    const panes = await Promise.all(
      group.layout.panes().map(async (pane) => ({
        rect: rects.find((r) => r.id === pane.id).rect,
        ...(await describe(this.tabs.get(pane.active), true)),
        tabCount: pane.tabs.length,
        memory: memoryOf(pane.tabs),
        rest: restOf(pane.tabs),
      })),
    );
    return { kind: "split", panes, memory: memoryOf(group.layout.tabs()), rest: restOf(group.layout.tabs()) };
  },

  /**
   * A picture of a tab's page (a data: address), or the last one taken: a
   * resting tab has nothing to see, or is frozen. It's the shape the page
   * has on screen (a pane's tall and narrow, say): what's in sight there.
   *
   * @param {MosaicTab} tab
   * @returns {Promise<string|null>} null if none was ever taken
   */
  async thumbnail(tab) {
    if (this.asleep(tab) || tab.hibernating) return tab.thumbnail ?? null;
    const browser = tab.gtab.linkedBrowser;
    if (!browser) return tab.thumbnail ?? null;
    try {
      const r = browser.getBoundingClientRect();
      const aspect = r.width > 0 && r.height > 0 ? r.height / r.width : THUMBNAIL_HEIGHT / THUMBNAIL_WIDTH;
      const canvas = /** @type {HTMLCanvasElement} */ (
        this.document.createElementNS("http://www.w3.org/1999/xhtml", "canvas")
      );
      canvas.width = THUMBNAIL_WIDTH;
      canvas.height = Math.round(THUMBNAIL_WIDTH * Math.min(Math.max(aspect, 0.25), 3));
      if (await PageThumbs.captureTabPreviewThumbnail(browser, canvas))
        tab.thumbnail = canvas.toDataURL("image/jpeg", 0.85);
    } catch {
      // (Closed meanwhile, or a page that can't be pictured: the last one stays.)
    }
    return tab.thumbnail ?? null;
  },

  /**
   * Memory per process, in bytes.
   *
   * @returns {Promise<Map<number, number>>} by process id; empty if it can't be
   *   told
   */
  async memoryByProcess() {
    const memory = new Map();
    try {
      const info = await ChromeUtils.requestProcInfo();
      for (const child of info.children ?? []) memory.set(child.pid, child.memory ?? 0);
    } catch {}
    return memory;
  },
};
