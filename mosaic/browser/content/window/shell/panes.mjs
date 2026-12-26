// @ts-check
/**
 * @file
 * The pages laid out (applyLayout): where they go, under the toolbar or up
 * over it in a split, each pane's page placed, shaped and drawn or not;
 * and their motion: the toolbar folding away, panes sliding in and out
 * (each page takes its new size once, then only moves or is uncovered).
 * Splitting a pane, focusing one, moving a divider. (Part of a window's
 * Shell: ../shell.mjs.)
 */
import {
  Mosaic,
  NEW_TAB_URL,
  STRIP_HEIGHT,
  TOOLBAR_HEIGHT,
  GUTTER,
  TOOLBAR_MOTION,
  SLIDE_FRAMES_LATE,
  PANE_MOTION,
  GAP,
  FRAME,
  RADIUS,
  insetRect,
  notchedClip,
  intersectRect,
  lerpRect,
  MIN_PANE,
  t,
  rtl,
} from "../common.mjs";

/**
 * How far, and which way, a pane at `rect` slides as it comes into sight or
 * goes from it: its whole width or height, away from `point` (the middle of the
 * pane it comes out of, or that takes its place).
 *
 * @param {{ x: number, y: number }} point
 * @param {Rect} rect
 * @returns {{ x: number, y: number }} px; one of them 0
 */
function slideBetween(point, rect) {
  const x = rect.x + rect.width / 2 - point.x;
  const y = rect.y + rect.height / 2 - point.y;
  return Math.abs(x) >= Math.abs(y)
    ? { x: Math.sign(x || 1) * rect.width, y: 0 }
    : { x: 0, y: Math.sign(y || 1) * rect.height };
}

/**
 * This part of a window's Shell: its methods, added to the Shell's own
 * (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Where the pages go: below the toolbar, or up over it in a split. While
   * they slide there they're already this size, drawn slideOffset() px from
   * it.
   * Below the strip and toolbar, inset by the gutter; less what the sidebar
   * takes at its side, beside the pages (its icons, and its panel if that's
   * pinned: ../sidebar/).
   *
   * @returns {Rect} px, in
   *   the window
   */
  pageArea() {
    const width = this.window.innerWidth;
    const height = this.window.innerHeight;
    const top = STRIP_HEIGHT + this.toolbarHeight() * this.toolbarTarget;
    const area = {
      x: GUTTER,
      y: top,
      width: Math.max(0, width - GUTTER * 2),
      height: Math.max(0, height - top - GUTTER),
    };
    const dock = this.sidebarDock?.();
    if (!dock) return area;
    return {
      ...area,
      x: dock.side === "left" ? area.x + dock.width : area.x,
      width: Math.max(0, area.width - dock.width),
    };
  },

  /**
   * The toolbar's height, with the bookmarks bar under it while that's
   * shown (../bookmarks-bar.mjs): what the pages slide over in a split.
   *
   * @returns {number} px
   */
  toolbarHeight() {
    return TOOLBAR_HEIGHT + (this.bookmarksBarHeight?.() ?? 0);
  },

  /**
   * How far below their place the pages are drawn now, in px, while the toolbar
   * folds away (above it, less than 0, while it comes back); 0 once it's still.
   *
   * @returns {number} px
   */
  slideOffset() {
    return Math.round(this.toolbarHeight() * (this.toolbarProgress - this.toolbarTarget));
  },

  /**
   * Slide the pages up over the toolbar (in a split) or back down to uncover
   * it.
   *
   * @param {boolean} shown true: the toolbar uncovered; false: the pages over
   *   it
   */
  foldToolbar(shown) {
    const target = shown ? 1 : 0;
    if (this.toolbarTarget === target) return;
    this.toolbarTarget = target;
    const { duration, ease } = shown ? TOOLBAR_MOTION.show : TOOLBAR_MOTION.hide;
    this.toolbarMotion = { from: this.toolbarProgress, start: Date.now(), duration, ease };
    this.startMotion();
  },

  /**
   * The pages' motions (the toolbar folding, panes coming and going) step
   * together, with the UI's frames ('shell:slide-frame'), so they keep time
   * with the screen; a timer takes over if those stop.
   */
  startMotion() {
    if (this.motionTimer) return;
    this.motionStepped = Date.now();
    this.motionTimer = this.window.setInterval(() => {
      if (Date.now() - this.motionStepped > SLIDE_FRAMES_LATE) this.slideStep();
    }, 16);
    this.shellView.webContents.send("shell:slide-frames", true);
  },

  /**
   * A step of the motions under way (the toolbar folding, panes coming and
   * going, the sidebar's corner bending in): each as far as it's got by now,
   * and everything placed there (slide). Panes that have left close, and the
   * steps stop once nothing's moving.
   *
   * @returns {void}
   */
  slideStep() {
    if (this.window.closed) return;
    // (Nothing moving: what was dropped before it was done, say, by another
    // entry coming to show. The steps stop.)
    if (!this.toolbarMotion && !this.paneMotion && !this.sidebar?.notch.motion) return void this.stopMotion();
    const now = Date.now();
    this.motionStepped = now;
    const fold = this.toolbarMotion;
    if (fold) {
      const t = Math.min(1, (now - fold.start) / fold.duration);
      this.toolbarProgress = fold.from + (this.toolbarTarget - fold.from) * fold.ease(t);
      if (t === 1) this.toolbarMotion = null;
    }
    const panes = this.paneMotion;
    if (panes) {
      const t = Math.min(1, (now - panes.start) / panes.duration);
      panes.progress = panes.ease(t);
      if (t === 1) this.paneMotion = null;
    }
    // (The corner the sidebar's button takes in a split bends in once the
    // rest is still: ../sidebar/.)
    const bent = !this.toolbarMotion && !this.paneMotion && this.stepSidebarNotch?.(now);
    this.slide();
    if (panes && !this.paneMotion) this.endLeaving(panes);
    if (bent) this.sendState();
    if (this.toolbarMotion || this.paneMotion || this.sidebar?.notch.motion) return;
    this.stopMotion();
  },

  /** The motions' steps stop: the timer, and the UI's frames (startMotion). */
  stopMotion() {
    if (!this.motionTimer) return;
    this.window.clearInterval(this.motionTimer);
    this.motionTimer = null;
    this.shellView.webContents.send("shell:slide-frames", false);
  },

  /**
   * One step of the motions: the pages and their bars move, or more of them
   * shows, and the pane outlines in the UI go with them; nothing changes
   * size.
   */
  slide() {
    const group = this.activeGroup();
    if (!group || !this.geometry || this.fullscreenBrowser()) return;
    const split = group.layout.isSplit;
    const inset = split ? FRAME : 0;
    for (const pane of this.geometry.panes) {
      const tab = this.tabs.get(pane.tabId);
      if (!tab) continue;
      this.placePane(tab, pane, inset);
      const bar = split && this.bars.get(pane.id);
      if (bar) this.placeBar?.(bar, pane, inset);
    }
    for (const leaving of this.paneMotion?.leaving ?? []) this.placeLeaving(leaving);
    this.placeSidebar?.();
    this.placeHanging?.();
    this.shellView.webContents.send(
      "shell:slide",
      /** @satisfies {SlideStep} */ ({
        slide: this.slideOffset(),
        pageRadius: this.pageRadius(),
        moving: this.movingPanes(),
        notch: this.sidebarNotch?.() ?? null,
        uncovered: this.sidebarUncovered?.() ?? null,
      }),
    );
  },

  /**
   * Panes coming into the entry showing, or going from it, move, rather
   * than the rest jumping to make room or to fill it. One that's new slides
   * in from the side away from the pane it was split from (its neighbour
   * nearest where it was), fading in; one made bigger by another going is
   * uncovered to its new size; and one closed by the user (leavePane:
   * `this.leavingPane`) slides out the other way, fading out, as the pane
   * taking its place comes in after it. The pages take their new size at
   * once and then only move, or show more of themselves, so sites aren't
   * laid out again on every frame (as with the toolbar). Not when another
   * entry comes to show, nor in full screen, nor before the window's shown.
   * `panes`: the layout's, as it's to be in `this.area`. Answers the
   * motion, or null for none (and one already going goes on, if the same
   * panes are coming).
   *
   * @param {MosaicGroup} group the entry showing
   * @param {ComputedPane[]} panes
   * @param {FirefoxBrowser|null} full the browser in full screen, if one is
   *   (fullscreenBrowser): no motion then
   * @returns {PaneMotion|null}
   */
  paneMotionFor(group, panes, full) {
    const before = this.placed;
    const area = this.area;
    this.placed = { groupId: group.id, area, rects: new Map(panes.map((p) => [p.id, p.rect])) };
    // (The sidebar just put away beside the split: each pane grows into
    // its room, uncovered to its new size from where it was.)
    const gave = this.sidebarGaveRoom?.() ?? false;
    if (!before || before.groupId !== group.id || full || !this.shown || !before.area.width || !before.area.height)
      return null;
    const ids = [...this.placed.rects.keys()];
    if (!gave && ids.length === before.rects.size && ids.every((id) => before.rects.has(id))) return this.paneMotion;
    // Where each pane was, as if it had been in this area (the toolbar folds
    // or unfolds as a split starts or ends: the slide moves the pages for
    // that).
    const from = (/** @type {Rect} */ r) => ({
      x: area.x + ((r.x - before.area.x) / before.area.width) * area.width,
      y: area.y + ((r.y - before.area.y) / before.area.height) * area.height,
      width: (r.width / before.area.width) * area.width,
      height: (r.height / before.area.height) * area.height,
    });
    const centre = (/** @type {Rect} */ r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 });
    /** @type {PaneMotion["panes"]} */
    const moving = new Map();
    for (const pane of panes) {
      const to = pane.rect;
      const was = before.rects.get(pane.id);
      if (was) {
        // (Smaller, or no bigger: it takes its place at once.)
        const shown = intersectRect(gave ? was : from(was), to);
        if (to.width > shown.width + 1 || to.height > shown.height + 1) moving.set(pane.id, { from: shown });
        continue;
      }
      // New: from the side away from the pane it came out of (the one that
      // was where most of it is now).
      let source = null;
      let most = 0;
      for (const p of panes) {
        const old = before.rects.get(p.id);
        const overlap = old && intersectRect(from(old), to);
        if (overlap && overlap.width * overlap.height > most) [source, most] = [p, overlap.width * overlap.height];
      }
      if (!source) continue;
      moving.set(pane.id, { slide: slideBetween(centre(source.rect), to) });
    }
    // Leaving: away from the pane that takes most of its place (from where
    // that one was), as it would have come in from there.
    /** @type {LeavingPane[]} */
    const leaving = [];
    const going = this.leavingPane;
    const was = going && before.rects.get(going.paneId);
    if (was && !this.placed.rects.has(going.paneId)) {
      const place = from(was);
      let heir = null;
      let most = 0;
      for (const p of panes) {
        const overlap = intersectRect(p.rect, place);
        if (overlap.width * overlap.height > most) [heir, most] = [p, overlap.width * overlap.height];
      }
      const heirWas = heir && before.rects.get(heir.id);
      if (heirWas)
        leaving.push({ ...going, slide: slideBetween(centre(from(heirWas)), going.rect), base: this.slideOffset() });
    }
    if (!moving.size && !leaving.length) return null;
    const { duration, ease } = PANE_MOTION;
    return { start: Date.now(), duration, ease, progress: 0, panes: moving, leaving };
  },

  /**
   * Pane `pane` as it shows now: where it is (`at`, moved while it slides
   * in), what of it shows (`shown`; null for all of it), as the layout puts
   * it (pane.rect), and how opaque it is (fading in as it slides).
   *
   * @param {ComputedPane} pane as the layout has it
   * @returns {{ at: Rect, shown: Rect|null, opacity: number }}
   */
  paneShape(pane) {
    const motion = this.paneMotion?.panes.get(pane.id);
    if (!motion) return { at: pane.rect, shown: null, opacity: 1 };
    const e = this.paneMotion.progress;
    if (motion.slide) {
      const at = { ...pane.rect, x: pane.rect.x + motion.slide.x * (1 - e), y: pane.rect.y + motion.slide.y * (1 - e) };
      return { at, shown: intersectRect(at, pane.rect), opacity: e };
    }
    return { at: pane.rect, shown: lerpRect(motion.from, pane.rect, e), opacity: 1 };
  },

  /**
   * A pane leaving (leavePane), as it shows now: `at` and `shown` as for
   * paneShape, from where it was (`rect`), and how far its page has moved
   * (`dx`, `dy`, with the toolbar's slide since it started), fading out.
   *
   * @param {LeavingPane} leaving as leavePane and paneMotionFor made it
   * @returns {{ at: Rect, shown: Rect, dx: number, dy: number, slid:
   *   number, opacity: number }} `slid`: the toolbar's slide alone, of `dy`
   */
  leavingShape(leaving) {
    const e = this.paneMotion?.progress ?? 1;
    const at = { ...leaving.rect, x: leaving.rect.x + leaving.slide.x * e, y: leaving.rect.y + leaving.slide.y * e };
    const dy = this.slideOffset() - leaving.base;
    return {
      at,
      shown: intersectRect(at, leaving.rect),
      dx: at.x - leaving.rect.x,
      dy: at.y - leaving.rect.y + dy,
      slid: dy,
      opacity: 1 - e,
    };
  },

  /**
   * A leaving pane's page and bar, moved and cut to its place (which moves
   * with the toolbar's slide too), fading.
   *
   * @param {LeavingPane} leaving as leavePane and paneMotionFor made it
   */
  placeLeaving(leaving) {
    const { dx, dy, slid, opacity } = this.leavingShape(leaving);
    const page = leaving.page;
    const rect = { ...page, x: page.x + dx, y: page.y + dy };
    const clip =
      this.clipBySidebar?.(rect, intersectRect(rect, { ...page, y: page.y + slid })) ??
      intersectRect(rect, { ...page, y: page.y + slid });
    const panel = leaving.gtab.linkedPanel && this.document.getElementById(leaving.gtab.linkedPanel);
    if (panel) this.placePanel(panel, rect, this.pageRadius(), clip, opacity);
    const bar = leaving.bar?.view;
    if (!bar?.getBounds()) return;
    const was = leaving.barWas ?? (leaving.barWas = bar.getBounds());
    const bounds = { ...was, x: was.x + dx, y: was.y + dy };
    bar.setBounds(bounds);
    bar.setClip(intersectRect(bounds, { ...was, y: was.y + slid }));
    bar.setOpacity(opacity);
  },

  /**
   * What shows of each pane that's moving, and how opaque it is, for the
   * UI's outlines; leaving ones too (`leaving`), from where they were.
   *
   * @returns {MovingPane[]|null} a leaving one's with `leaving: true`; null with nothing in motion
   */
  movingPanes() {
    if (!this.paneMotion) return null;
    /** @type {MovingPane[]} */
    const moving = this.geometry.panes
      .filter((p) => this.paneMotion.panes.has(p.id))
      .map((p) => {
        const { shown, opacity } = this.paneShape(p);
        return { id: p.id, rect: shown, opacity };
      });
    for (const leaving of this.paneMotion.leaving) {
      const { shown, opacity } = this.leavingShape(leaving);
      moving.push({ id: leaving.paneId, rect: shown, opacity, leaving: true });
    }
    return moving;
  },

  /**
   * A pane's page, where it goes now (pageBounds), moved and cut to what
   * shows of the pane while it's in motion.
   *
   * @param {MosaicTab} tab the tab showing in it
   * @param {ComputedPane} pane as the layout has it
   * @param {number} inset px in from the pane's rect on every side (a split's
   *   outline)
   */
  placePane(tab, pane, inset) {
    const page = this.pageBounds(pane, inset);
    const { at, shown, opacity } = this.paneShape(pane);
    const rect = { ...page, x: page.x + at.x - pane.rect.x, y: page.y + at.y - pane.rect.y };
    let clip = null;
    if (shown) {
      const s = insetRect(shown, inset);
      clip = intersectRect(rect, { ...s, y: s.y + this.slideOffset() });
    }
    // (Under the sidebar, it's cut where that is: it keeps its size.)
    clip = this.clipBySidebar?.(rect, clip) ?? clip;
    // (At the split's corner, it bends round the sidebar's button there.)
    this.placePage(tab, rect, this.pageRadius(), clip, opacity, this.sidebarNotchCut?.(pane, at));
  },

  /**
   * How round the pages' corners are, in px: RADIUS, but growing to it from
   * square as the pages slide up over the toolbar (a split begun).
   *
   * @returns {number} px
   */
  pageRadius() {
    return this.toolbarTarget === 0 ? Math.round(RADIUS * (1 - this.toolbarProgress)) : RADIUS;
  },

  /**
   * The page in fullscreen (a video, say), if one is: it covers the window.
   *
   * @returns {FirefoxBrowser|null} null: none
   */
  fullscreenBrowser() {
    return this.document.documentElement.hasAttribute("inDOMFullscreen") ? this.gBrowser.selectedBrowser : null;
  },

  /**
   * Places everything for the entry showing: the toolbar folded away for a
   * split (or back), each pane's page and bar, the dividers, the views over
   * the pages; shows the tabs that should show (waking any that rested) and
   * hides the rest. Called whenever any of that may have changed.
   */
  applyLayout() {
    const group = this.activeGroup();
    if (!group || this.window.closed || this.abandoned) return;
    this.hideSuggestions?.({ instant: true });
    this.foldToolbar(!group.layout.isSplit);
    const split = group.layout.isSplit;
    const pageArea = this.pageArea();
    this.area = split ? insetRect(pageArea, -FRAME) : pageArea;
    // (Firefox's notification bars, a slow page's or a network's sign-in,
    // along the top of where the pages are: window.css.)
    const root = this.document.documentElement.style;
    root.setProperty("--pb-page-x", `${Math.round(pageArea.x)}px`);
    root.setProperty("--pb-page-y", `${Math.round(pageArea.y)}px`);
    root.setProperty("--pb-page-width", `${Math.round(pageArea.width)}px`);
    const { panes, dividers } = group.layout.compute(this.area, GAP, MIN_PANE, rtl());
    this.geometry = { panes, dividers };
    const inset = split ? FRAME : 0;
    const shown = new Set();
    const full = this.fullscreenBrowser();
    const motion = this.paneMotionFor(group, panes, full);
    if (motion !== this.paneMotion) {
      // (Panes still leaving in the one before are gone now.)
      const before = this.paneMotion;
      this.paneMotion = motion;
      this.endLeaving(before);
      if (motion) this.startMotion();
    }
    this.settleSidebarNotch?.();
    // Firefox's selected tab is the focused pane's: what's typed, find in
    // page, devtools and the rest go to it. (A pane leaving still shows
    // meanwhile: shownBrowsers.)
    this.selectFocused();
    this.keepSelectedDrawing();
    if (full) {
      const tab = this.tabOf(this.gBrowser.getTabForBrowser(full));
      if (tab) {
        shown.add(tab);
        this.placePage(tab, { x: 0, y: 0, width: this.window.innerWidth, height: this.window.innerHeight }, 0);
      }
    } else {
      const showing = [];
      for (const pane of panes) {
        const tab = this.tabs.get(pane.tabId);
        if (!tab) continue;
        shown.add(tab);
        showing.push({ tab, pane });
        tab.hiddenAt = 0;
        // (Held resting, it stays so: ../resting.mjs.)
        if (!this.holdsRest?.(tab)) this.wakeTab?.(tab);
      }
      // (Each one's page made first: a tab Firefox hasn't loaded has none yet.)
      this.showBrowsers(showing.map(({ tab }) => tab.gtab));
      for (const { tab, pane } of showing) this.placePane(tab, pane, inset);
    }
    const now = Date.now();
    for (const tab of this.tabs.values()) {
      if (shown.has(tab)) continue;
      this.hidePage(tab);
      tab.hiddenAt ||= now;
    }
    // Each pane of the showing split gets a bar along its top edge.
    const showBars = split && !full;
    this.layoutBars?.(showBars, panes, inset);
    this.placeSidebar?.();
    this.placeFind?.();
    // (Links' peeks, each over the page it was opened from, while that shows: ../peek.mjs.)
    this.placePeeks?.();
    this.sendState();
  },

  /**
   * Firefox's selected tab, as the focused pane's (without telling ourselves).
   *
   * @returns {void}
   */
  selectFocused() {
    const tab = this.focusedTab();
    if (!tab || this.gBrowser.selectedTab === tab.gtab) return;
    // (A sleeping tab held so: without its page loading: ../resting.mjs.)
    if (this.asleep(tab) && this.holdsRest?.(tab)) return void this.quietSelect(tab.gtab);
    this.selecting = true;
    try {
      this.gBrowser.selectedTab = tab.gtab;
    } finally {
      this.selecting = false;
    }
  },

  /**
   * Whether `gtab`'s page draws (`on`: a pane's beside the selected tab's,
   * showing) or not (one out of sight). Through Firefox's tab switcher while
   * it's switching tabs: it keeps track of which pages draw, and a page
   * turned off behind its back it takes for still drawing (or about to), so
   * it never asks it to draw again once it's shown: the page left blank, its
   * "waiting to draw" mark on it (which hides it), reloading it and
   * switching tabs doing nothing for it. (The selected tab's is the
   * switcher's own.)
   *
   * @param {FirefoxTab} gtab Firefox's tab
   * @param {boolean} on
   */
  setPageDrawing(gtab, on) {
    const browser = gtab.linkedBrowser;
    if (!browser) return;
    const switcher = this.gBrowser._switcher;
    if (switcher && !switcher.windowHidden) {
      const state = switcher.getTabState(gtab);
      const drawing = state === switcher.STATE_LOADING || state === switcher.STATE_LOADED;
      if (on && !drawing) switcher.setTabState(gtab, switcher.STATE_LOADING);
      else if (!on && drawing) switcher.setTabState(gtab, switcher.STATE_UNLOADING);
    }
    if (browser.docShellIsActive !== on) browser.docShellIsActive = on;
  },

  /**
   * The selected tab's page drawing while it shows, the window on the
   * screen: if it isn't (its drawing turned off, and the switcher not told),
   * it's asked to draw again, and the switcher, waiting on it, finds it has.
   */
  keepSelectedDrawing() {
    const gtab = this.gBrowser.selectedTab;
    const browser = gtab?.linkedBrowser;
    if (!browser || this.document.hidden || this.asleep(this.tabOf(gtab) ?? { gtab })) return;
    if (browser.docShellIsActive && (!browser.isRemoteBrowser || browser.renderLayers)) return;
    // (Its own switch under way, the switcher's asking it already.)
    const switcher = this.gBrowser._switcher;
    if (switcher?.loadingTab === gtab && browser.renderLayers) return;
    try {
      browser.docShellIsActive = true;
    } catch {}
  },

  /**
   * The tabs whose pages show: each loaded (a resting one comes back), and
   * active, as Firefox's own split view has them.
   *
   * @param {FirefoxTab[]} gtabs Firefox's tabs
   */
  showBrowsers(gtabs) {
    const restoring = gtabs.filter((g) => g !== this.gBrowser.selectedTab);
    // (A sleeping tab held so is given an empty page, not its own: ../resting.mjs.)
    const held = (/** @type {FirefoxTab} */ g) => g.hasAttribute("pending") && this.holdsRest?.(this.tabOf(g));
    for (const gtab of restoring) {
      try {
        if (!gtab.linkedPanel) this.gBrowser.insertBrowser(gtab);
        this.setPageDrawing(gtab, true);
      } catch (error) {
        console.error("Mosaic Browser: showing a pane's page", error);
      }
    }
    // (Firefox loads a tab whose session hasn't been, once it's shown.)
    const waking = restoring.filter((g) => !held(g));
    if (waking.some((g) => g.hasAttribute("pending"))) {
      waking[0].dispatchEvent(
        new this.window.CustomEvent("TabSplitViewActivate", { bubbles: true, detail: { tabs: waking } }),
      );
    }
  },

  /**
   * A tab's page at `rect` in the window, its corners rounded by `radius`;
   * only what's in `clip` showing, if that's given (with its corners
   * rounded the same), less `cut` at a top corner (the sidebar's button in
   * a split: ../sidebar/place.mjs, sidebarNotchCut); at `opacity`.
   *
   * @param {MosaicTab} tab
   * @param {Rect} rect
   * @param {number} radius px
   * @param {Rect|null}
   *   [clip=null]
   * @param {number} [opacity=1] 0 to 1
   * @param {Rect|null}
   *   [cut=null]
   */
  placePage(tab, rect, radius, clip = null, opacity = 1, cut = null) {
    const panel = tab.gtab.linkedPanel && this.document.getElementById(tab.gtab.linkedPanel);
    if (!panel) return;
    this.placePanel(panel, rect, radius, clip, opacity, cut);
    this.coverRest?.(tab, panel);
  },

  /**
   * A page's panel (Firefox's) placed as placePage places a tab's: at `rect`,
   * its corners rounded by `radius`, cut to `clip` (less `cut`), at `opacity`;
   * and marked as showing.
   *
   * @param {HTMLElement} panel
   * @param {Rect} rect
   * @param {number} radius px
   * @param {Rect|null}
   *   [clip=null]
   * @param {number} [opacity=1] 0 to 1
   * @param {Rect|null}
   *   [cut=null]
   * @returns {string|undefined} nothing of use
   */
  placePanel(panel, rect, radius, clip = null, opacity = 1, cut = null) {
    panel.classList.add("pb-shown");
    const s = panel.style;
    if (opacity < 1) s.opacity = String(Math.max(0, opacity));
    else s.removeProperty("opacity");
    const x = Math.round(rect.x);
    const y = Math.round(rect.y);
    const width = Math.max(0, Math.round(rect.width));
    const height = Math.max(0, Math.round(rect.height));
    s.left = `${x}px`;
    s.top = `${y}px`;
    s.width = `${width}px`;
    s.height = `${height}px`;
    s.setProperty("--pb-radius", `${radius}px`);
    const notched = cut && notchedClip({ x, y, width, height }, clip, radius, cut, this.sidebarNotchBend());
    if (notched) {
      s.clipPath = notched;
      return undefined;
    }
    if (!clip) return s.removeProperty("clip-path");
    const top = Math.max(0, Math.round(clip.y) - y);
    const left = Math.max(0, Math.round(clip.x) - x);
    const right = Math.max(0, x + width - Math.round(clip.x + clip.width));
    const bottom = Math.max(0, y + height - Math.round(clip.y + clip.height));
    s.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px round ${radius}px)`;
    return undefined;
  },

  /**
   * `tab`'s page out of sight, and no longer drawing (the selected tab's aside:
   * that's for Firefox's tab switcher).
   *
   * @param {MosaicTab} tab
   */
  hidePage(tab) {
    const panel = tab.gtab.linkedPanel && this.document.getElementById(tab.gtab.linkedPanel);
    if (panel?.classList.contains("pb-shown")) panel.classList.remove("pb-shown");
    if (Mosaic.agents.using(tab)) return this.runBehind(tab);
    panel?.classList.remove("pb-behind");
    if (tab.gtab === this.gBrowser.selectedTab) return;
    try {
      this.setPageDrawing(tab.gtab, false);
    } catch {}
  },

  /**
   * A page out of sight that an AI agent uses, as it'd be if it showed: as
   * big (one that's never shown has no size, and would be laid out as if on
   * the narrowest of screens), and running at full speed, which pages out of
   * sight don't. Until the agent's done with it (slowBehind).
   *
   * @param {MosaicTab} tab
   */
  runBehind(tab) {
    const browser = tab.gtab.linkedBrowser;
    const panel = tab.gtab.linkedPanel && this.document.getElementById(tab.gtab.linkedPanel);
    if (!panel || this.asleep(tab)) return;
    if (!panel.classList.contains("pb-shown")) {
      panel.classList.add("pb-behind");
      if (!panel.style.width) {
        const { width, height } = this.pageArea();
        panel.style.width = `${Math.round(width)}px`;
        panel.style.height = `${Math.round(height)}px`;
      }
    }
    if (browser.docShellIsActive) return;
    try {
      // (The one selected isn't drawing either while the window's minimized.)
      if (tab.gtab === this.gBrowser.selectedTab) browser.docShellIsActive = true;
      else this.setPageDrawing(tab.gtab, true);
    } catch (error) {
      console.error("Mosaic Browser: a page an agent uses", error);
    }
  },

  /**
   * A page an AI agent is done with, as slow again as any out of sight.
   *
   * @param {MosaicTab} tab
   */
  slowBehind(tab) {
    if (!this.isShown(tab)) this.hidePage(tab);
    else if (this.document.hidden && tab.gtab.linkedBrowser) tab.gtab.linkedBrowser.docShellIsActive = false;
  },

  /**
   * Where a pane's page goes: below its bar if the bar is sticky.
   *
   * @param {ComputedPane} pane as the layout has it
   * @param {number} inset px in from the pane's rect on every side
   * @returns {Rect} px, in
   *   the window, with the toolbar's slide (slideOffset)
   */
  pageBounds(pane, inset) {
    const r = insetRect(pane.rect, inset);
    const offset = Math.round(this.bars.get(pane.id)?.offset ?? 0);
    return { x: r.x, y: r.y + offset + this.slideOffset(), width: r.width, height: Math.max(0, r.height - offset) };
  },

  /**
   * Ctrl+\, Ctrl+Shift+\: the focused pane split, if there's room for two
   * (each its MIN_PANE); else a word that there isn't.
   *
   * @param {"row"|"column"} dir 'row': the new pane beside it; 'column': below it
   */
  split(dir) {
    const group = this.activeGroup();
    if (!group) return;
    if (!this.roomToSplit(group, group.layout.focusedPaneId, dir)) {
      this.showNotice?.(t(dir === "row" ? "prompts-split-no-room-row" : "prompts-split-no-room-column"));
      return;
    }
    this.openTab(NEW_TAB_URL, { place: (t) => group.layout.split(group.layout.focusedPaneId, dir, t.id) });
    this.applyLayout();
    this.focusAddress();
  },

  /**
   * Pane `paneId` of the entry showing focused: Firefox's selected tab its tab,
   * the keyboard where arriving there puts it. Nothing for a pane that isn't
   * there.
   *
   * @param {string} paneId
   */
  focusPane(paneId) {
    const layout = this.activeGroup()?.layout;
    if (!layout?.pane(paneId)) return;
    layout.focusedPaneId = paneId;
    this.selectFocused();
    this.sendState();
    this.focusArrived();
  },

  /**
   * The pane next to the focused one in `direction` focused instead; nothing if
   * there's none that way.
   *
   * @param {"left"|"right"|"up"|"down"} direction
   */
  focusDirection(direction) {
    const layout = this.activeGroup()?.layout;
    if (!layout) return;
    const next = layout.neighbor(layout.focusedPaneId, direction, this.geometry.panes);
    if (next) this.focusPane(next);
  },

  /**
   * A divider dragged: kept where both sides have their MIN_PANE, if they can.
   *
   * @param {string} splitId the divider's split's
   * @param {number} ratio the split's ratio, as dragged; not a number: nothing
   *   happens
   */
  setRatio(splitId, ratio) {
    if (!Number.isFinite(ratio) || !this.activeGroup()) return;
    const span = this.geometry.dividers.find((d) => d.splitId === String(splitId))?.span ?? null;
    this.activeGroup().layout.setRatio(String(splitId), ratio, { span, gap: GAP, min: MIN_PANE });
    this.applyLayout();
  },

  /**
   * Whether pane `paneId` of `group` can be split `dir` ('row', 'column')
   * with every pane its MIN_PANE in the window.
   *
   * @param {MosaicGroup} group
   * @param {string} paneId
   * @param {"row"|"column"} dir
   * @returns {boolean}
   */
  roomToSplit(group, paneId, dir) {
    return group.layout.canSplit(paneId, dir, insetRect(this.pageArea(), -FRAME), GAP, MIN_PANE);
  },
};
