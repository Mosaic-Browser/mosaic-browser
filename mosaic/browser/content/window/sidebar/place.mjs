/**
 * @file
 * A window's sidebar: where it is (out or away, docked or over the page, its
 * size and its bounds), and its button in a split, which the pane beside it is
 * cut round.
 */

import {
  GAP,
  FRAME,
  GUTTER,
  NOTCH,
  NOTCH_BEND,
  NOTCH_MOTION,
  STRIP_HEIGHT,
  cubicBezier,
  insetRect,
  intersectRect,
} from "../common.mjs";
import { RAIL, HEADER } from "./common.mjs";

const { Sidebar } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sidebar.sys.mjs");

const MIN_PAGE = 240; // px of the page that shows beside it at least
// Its panel sliding in from beside the icons, fading in; out the same way.
// Its icons the same, from the window's side.
const PANEL_SLIDE = 24; // px
const RAIL_SLIDE = 24; // px
const PANEL_IN = { duration: 200, ease: cubicBezier(0.2, 0.8, 0.2, 1) };
const PANEL_OUT = { duration: 150, ease: cubicBezier(0.4, 0, 1, 1) };

/**
 * The sidebar's place, a part of a window's Shell: its methods, added to the
 * Shell's own (../shell.mjs).
 */
export const part = {
  // ---- Where it is ----

  /**
   * Whether this window has a sidebar: not a pop-up, and not turned off
   * (Settings > Sidebar). Off, nothing brings it out, its button's gone,
   * and nothing's pinned to it or opened in it.
   *
   * @returns {boolean}
   */
  sidebarOn() {
    return Boolean(this.sidebar) && Sidebar.settings().enabled;
  },

  /**
   * Its icons are out (beside the page, or over it).
   *
   * @returns {boolean}
   */
  sidebarOut() {
    return Boolean(this.sidebar) && (this.sidebar.shown || this.sidebar.peeking) && !this.fullscreenBrowser();
  },

  /**
   * Its panel shows (or is sliding in or out).
   *
   * @returns {boolean}
   */
  sidebarIsOpen() {
    return this.sidebarOut() && (this.sidebar.open || this.sidebar.progress > 0);
  },

  /**
   * Its panel's pinned and out, beside its icons: the page makes room.
   *
   * @returns {boolean}
   */
  sidebarDocked() {
    return Boolean(this.sidebar?.shown) && this.sidebar.open && Sidebar.settings().pinned && !this.fullscreenBrowser();
  },

  /**
   * The window below the strip and toolbar, inside the gutter: the pages'
   * and the sidebar's together. (In a split, out to the panes' outlines,
   * round the pages there: ../shell/panes.mjs, applyLayout.) In whole px, as a page
   * is placed (placePanel): with Windows' scaling the window's size can be a
   * fraction of one, and its edges would stand that far off the page's.
   *
   * @returns {{ x: number, y: number, width: number, height: number }}
   */
  windowArea() {
    const width = this.window.innerWidth;
    const height = this.window.innerHeight;
    const top = STRIP_HEIGHT + this.toolbarHeight() * this.toolbarTarget;
    const area = {
      x: GUTTER,
      y: Math.round(top),
      width: Math.max(0, Math.round(width - GUTTER * 2)),
      height: Math.max(0, Math.round(height - top - GUTTER)),
    };
    return this.activeGroup()?.layout.isSplit ? insetRect(area, -FRAME) : area;
  },

  /**
   * What it takes of the window's side from the pages (../shell/panes.mjs:
   * pageArea): its icons, and its panel if it's pinned; null if nothing.
   * (A split's panes keep the gap between them from its icons, too.)
   *
   * @returns {{ side: string, width: number }|null} side: 'left' or 'right';
   *   width in px
   */
  sidebarDock() {
    if (!this.sidebar?.shown || this.fullscreenBrowser()) return null;
    const area = this.windowArea();
    const width =
      RAIL + (this.sidebarDocked() ? this.sidebarPanelWidth(area) + GAP : this.activeGroup()?.layout.isSplit ? GAP : 0);
    return { side: Sidebar.settings().side, width };
  },

  /**
   * Its panel's width: as dragged, leaving the page some room.
   *
   * @param {{ x: number, y: number, width: number, height: number }} area the
   *   window's (windowArea)
   * @returns {number} px
   */
  sidebarPanelWidth(area) {
    const room = Math.max(160, area.width - RAIL - GAP - MIN_PAGE);
    return Math.round(Math.min(this.sidebar.width ?? Sidebar.settings().width, room));
  },

  /**
   * Its parts in the window, while it's out (or sliding away): its icons
   * (`rail`, as far out as they've slid: `railProgress`), its panel (as
   * far out as it's slid: `progress`), the panel's page under its header
   * (`content`), and the gap between the panel and the page, where it's
   * dragged wider or narrower (`handle`). Null while it's away.
   *
   * @returns {object|null} { side, rail, railProgress, panel, content, handle,
   *   progress, open, docked, peeking }; rail, panel, content and handle are
   *   rects in the window
   */
  sidebarGeometry() {
    if (!this.sidebar || this.fullscreenBrowser() || (!this.sidebarOut() && this.sidebar.rail <= 0)) return null;
    const { side } = Sidebar.settings();
    const right = side !== "left";
    const area = this.windowArea();
    const slid = this.slideOffset();
    const y = area.y + slid;
    const height = Math.max(0, area.height - slid);
    const railProgress = this.sidebar.rail;
    const railShift = Math.round((1 - railProgress) * RAIL_SLIDE) * (right ? 1 : -1);
    const rail = { x: (right ? area.x + area.width - RAIL : area.x) + railShift, y, width: RAIL, height };
    const width = this.sidebarPanelWidth(area);
    const progress = this.sidebar.progress;
    const shift = Math.round((1 - progress) * PANEL_SLIDE) * (right ? 1 : -1);
    const panel = { x: (right ? rail.x - width : rail.x + RAIL) + shift, y, width, height };
    const content = { x: panel.x, y: y + HEADER, width, height: Math.max(0, height - HEADER) };
    const handle = { x: right ? panel.x - GAP : panel.x + width, y, width: GAP, height };
    return {
      side,
      rail,
      railProgress,
      panel,
      content,
      handle,
      progress,
      open: progress > 0,
      docked: this.sidebarDocked(),
      peeking: this.sidebar.peeking,
    };
  },

  /**
   * How far in from the window's side it's over the pages, with a gap
   * beside that: its icons, as they peek (as far as they've come in), its
   * panel, unless it's pinned; or as it slides away, where the pages showed
   * from beside it, less as it goes (they're uncovered out to the side).
   * (Beside the page, its icons and a pinned panel make room instead:
   * pageArea.)
   *
   * @param {object|null} [g=this.sidebarGeometry()] its parts (sidebarGeometry)
   * @returns {number} px; 0 if it's over none of them
   */
  sidebarOverReach(g = this.sidebarGeometry()) {
    if (!g) return 0;
    if (!this.sidebarOut()) return Math.round(this.sidebar.reach * g.railProgress);
    const area = this.windowArea();
    const edge = g.side !== "left" ? area.x + area.width : area.x;
    let reach = g.peeking ? (RAIL + GAP) * g.railProgress : 0;
    if (g.open && !g.docked)
      reach = Math.max(reach, (g.side !== "left" ? edge - g.panel.x : g.panel.x + g.panel.width - edge) + GAP);
    return Math.round(reach);
  },

  /**
   * The part of the window the pages show in, past what of it is over them
   * (sidebarOverReach); null if none of it is.
   *
   * @returns {{ x: number, y: number, width: number, height: number }|null}
   */
  sidebarUncovered() {
    const g = this.sidebarGeometry();
    const reach = this.sidebarOverReach(g);
    if (!g || reach <= 0) return null;
    const area = this.windowArea();
    const width = this.window.innerWidth;
    const height = this.window.innerHeight;
    if (g.side !== "left") return { x: 0, y: 0, width: Math.max(0, area.x + area.width - reach), height };
    const from = area.x + reach;
    return { x: from, y: 0, width: Math.max(0, width - from), height };
  },

  /**
   * The whole of it in the window (its icons, and its panel and gap while
   * that's out), or null.
   *
   * @returns {{ x: number, y: number, width: number, height: number }|null}
   */
  sidebarBounds() {
    const g = this.sidebarGeometry();
    if (!g) return null;
    const parts = [g.rail, ...(g.open ? [g.panel, g.handle] : [])];
    const left = Math.min(...parts.map((r) => r.x));
    const right = Math.max(...parts.map((r) => r.x + r.width));
    return { x: left, y: g.rail.y, width: right - left, height: g.rail.height };
  },

  /**
   * Whether the sidebar (or the gap it's dragged by) is at `x`, `y`.
   *
   * @param {number} x px, in the window
   * @param {number} y px, in the window
   * @returns {boolean}
   */
  sidebarCovers(x, y) {
    const b = this.sidebarBounds();
    return Boolean(b) && x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height;
  },

  // ---- Its button in a split ----

  /**
   * In a split the toolbar's folded away, and the sidebar's button with
   * it: the button's atop its icons while they're out (ui/sidebar.js), and
   * with them put away, in the split's top corner on the sidebar's side,
   * the pane there bending round it (its page and bar: sidebarNotchCut;
   * its outline: ui/shell.js). Where the button is then (`button`, in the
   * window, before the toolbar's slide), the side, that pane, and what of
   * the pane's corner it takes (`size` px square, out to the outline,
   * which bends by `bend`); null if it's not there.
   *
   * @returns {{ side: string, paneId: string, button: object, size: number,
   *   bend: number }|null} side: 'left' or 'right'; button: a rect
   */
  sidebarNotchPlace() {
    const group = this.activeGroup();
    if (
      !this.sidebarOn() ||
      this.sidebar.shown ||
      !group?.layout.isSplit ||
      !this.geometry ||
      !this.area ||
      this.fullscreenBrowser()
    )
      return null;
    if (!Sidebar.settings().splitButton) return null; // (set not to be: it comes out at the window's edge, or by Ctrl+B)
    const left = Sidebar.settings().side === "left";
    const area = this.area;
    const near = (a, b) => Math.abs(a - b) < 1;
    const pane = this.geometry.panes.find(
      ({ rect }) =>
        near(rect.y, area.y) && (left ? near(rect.x, area.x) : near(rect.x + rect.width, area.x + area.width)),
    );
    if (!pane) return null;
    const button = { x: left ? area.x : area.x + area.width - NOTCH, y: area.y, width: NOTCH, height: NOTCH };
    return { side: left ? "left" : "right", paneId: pane.id, button, size: NOTCH + GAP, bend: NOTCH_BEND };
  },

  /**
   * The corner as it is now: as far as it's bent in, its button fading in
   * over the last of that (`opacity`); null while it's not there.
   *
   * @returns {object|null} as sidebarNotchPlace's, its `size` and `bend` as far
   *   as it's bent in, with `opacity` (0 to 1)
   */
  sidebarNotch() {
    const place = this.sidebarNotchPlace();
    const progress = this.sidebar?.notch.progress ?? 0;
    if (!place || progress <= 0) return null;
    const opacity = Math.max(0, Math.min(1, (progress - 0.6) / 0.4));
    return { ...place, size: Math.round(place.size * progress), bend: place.bend * progress, opacity };
  },

  /**
   * Called as the entry's laid out (../shell/panes.mjs: applyLayout): the corner
   * bends in once the panes are still, if they're moving (the sidebar put
   * away, a split begun); at once if not (another entry shown, the side
   * changed); and goes at once (its icons out, the split over).
   */
  settleSidebarNotch() {
    const notch = this.sidebar?.notch;
    if (!notch) return;
    if (!this.sidebarNotchPlace()) {
      Object.assign(notch, { progress: 0, motion: null });
      return;
    }
    if (notch.progress === 1 || notch.motion) return;
    if (!this.paneMotion && !this.toolbarMotion) {
      notch.progress = 1;
      return;
    }
    notch.motion = { start: 0, from: notch.progress, ...NOTCH_MOTION };
    this.startMotion();
  },

  /**
   * A step of the corner bending in (../shell/panes.mjs: slideStep, once the panes
   * are still); whether it's done.
   *
   * @param {number} now ms (Date.now())
   * @returns {boolean} false too if it wasn't bending
   */
  stepSidebarNotch(now) {
    const notch = this.sidebar?.notch;
    if (!notch?.motion) return false;
    notch.motion.start ||= now;
    const t = Math.min(1, (now - notch.motion.start) / notch.motion.duration);
    notch.progress = notch.motion.from + (1 - notch.motion.from) * notch.motion.ease(t);
    if (t < 1) return false;
    notch.motion = null;
    return true;
  },

  /**
   * Whether it was just put away beside a split (closeSidebar): the panes
   * grow into its room (../shell/panes.mjs: paneMotionFor). Asked once.
   *
   * @returns {boolean}
   */
  sidebarGaveRoom() {
    const gave = Boolean(this.sidebar?.gave);
    if (this.sidebar) this.sidebar.gave = false;
    return gave;
  },

  /**
   * What the button takes of pane `pane`'s page and bar: its corner, in
   * to the inside of its outline, in the window (where the pane is now,
   * `at`, if it's moving; and slid); null for another pane.
   *
   * @param {object} pane one of the panes as laid out ({ id, rect })
   * @param {{ x: number, y: number, width: number, height: number }}
   *   [at=pane.rect]
   * @returns {{ x: number, y: number, width: number, height: number }|null}
   */
  sidebarNotchCut(pane, at = pane.rect) {
    const notch = this.sidebarNotch();
    if (notch?.paneId !== pane.id) return null;
    const size = notch.size + FRAME;
    return {
      x: notch.side === "left" ? at.x : at.x + at.width - size,
      y: at.y + this.slideOffset(),
      width: size,
      height: size,
    };
  },

  /**
   * The page and bar there bend round it by this much (their outline's
   * inside).
   *
   * @returns {number} px
   */
  sidebarNotchBend() {
    return (this.sidebarNotch()?.bend ?? NOTCH_BEND) + FRAME;
  },

  /**
   * Whether the button (or the gap round it) is at `x`, `y`.
   *
   * @param {number} x px, in the window
   * @param {number} y px, in the window
   * @returns {boolean}
   */
  sidebarNotchCovers(x, y) {
    const notch = this.sidebarNotch();
    if (!notch) return false;
    const { button } = notch;
    const top = button.y + this.slideOffset();
    const from = notch.side === "left" ? button.x : button.x + button.width - notch.size;
    return x >= from && x < from + notch.size && y >= top && y < top + notch.size;
  },

  /**
   * What of a page at `rect` shows (`clip`, or all of it for none), less
   * what the sidebar covers.
   *
   * @param {{ x: number, y: number, width: number, height: number }} rect
   * @param {{ x: number, y: number, width: number, height: number }|null} clip
   * @returns {{ x: number, y: number, width: number, height: number }|null}
   *   `clip` as given if the sidebar covers nothing
   */
  clipBySidebar(rect, clip) {
    const open = this.sidebarUncovered();
    return open ? intersectRect(clip ?? rect, open) : clip;
  },

  /**
   * The view placed over its part of the window (as far as its panel's slid
   * out), and the site whose panel shows put in its place, as faded in as
   * the panel is; the other sites' pages hidden.
   */
  placeSidebar() {
    if (!this.sidebarView) return;
    // (Its own button atop its icons in a split: its view's told.)
    const split = Boolean(this.activeGroup()?.layout.isSplit);
    if (split !== this.sidebar.split) {
      this.sidebar.split = split;
      this.sendSidebarState();
    }
    const g = this.sidebarGeometry();
    const view = this.sidebarView;
    const shown = g?.open ? this.sidebarSiteTab() : null;
    for (const tab of this.sidebarTabs.values()) if (tab !== shown) this.hideSidebarPage(tab);
    if (!g) {
      if (view.getVisible()) {
        view.setVisible(false);
        view.webContents.send("sidebar:geometry", null);
        this.hideTip?.(view); // (the pointer never leaves a hidden view's button)
      }
      return;
    }
    view.setBounds({ x: 0, y: 0, width: this.window.innerWidth, height: this.window.innerHeight });
    view.setClip(this.sidebarBounds());
    if (!view.getVisible()) view.setVisible(true);
    view.webContents.send("sidebar:geometry", g);
    if (shown) this.showSidebarPage(shown, g.content, g.progress);
  },

  /**
   * Its panel sliding in (`open`) or out: the pages make room (or have it
   * back) at once, if it's pinned; the panel, and a site's page in it, move
   * and fade a step at a time (the pages under it cut as it goes: slide).
   *
   * @param {boolean} open
   */
  slideSidebarPanel(open) {
    this.moveSidebar("progress", open);
    this.applyLayout();
  },

  /**
   * Its panel (`progress`) or its icons (`rail`) on their way in (`out`)
   * or away, from as far as they've come; stepped together (stepSidebarPanel).
   *
   * @param {string} key 'progress' or 'rail'
   * @param {boolean} out
   */
  moveSidebar(key, out) {
    const { duration, ease } = out ? PANEL_IN : PANEL_OUT;
    const from = this.sidebar[key];
    const to = out ? 1 : 0;
    const motion = from === to ? null : { from, to, start: Date.now(), duration: duration * Math.abs(to - from), ease };
    this.sidebar[key === "rail" ? "railMotion" : "motion"] = motion;
    if (motion && !this.sidebar.motionTimer) {
      this.sidebar.motionTimer = this.window.setInterval(() => this.stepSidebarPanel(), 16);
    }
  },

  /**
   * A step of its panel and its icons sliding (every 16 ms, from moveSidebar):
   * each as far as it's come, the pages and its view placed to match. Stops
   * once both are still, and the window's laid out as it then is.
   */
  stepSidebarPanel() {
    const now = Date.now();
    let moved = false;
    for (const [key, name] of [
      ["progress", "motion"],
      ["rail", "railMotion"],
    ]) {
      const motion = this.sidebar[name];
      if (!motion || this.window.closed) continue;
      const t = motion.duration > 0 ? Math.min(1, (now - motion.start) / motion.duration) : 1;
      this.sidebar[key] = motion.from + (motion.to - motion.from) * motion.ease(t);
      if (t === 1) this.sidebar[name] = null;
      moved = true;
    }
    if (moved) {
      if (this.geometry && this.activeGroup()) this.slide();
      else this.placeSidebar();
    }
    if (this.sidebar.motion || this.sidebar.railMotion) return;
    this.window.clearInterval(this.sidebar.motionTimer);
    this.sidebar.motionTimer = null;
    // (All the way out: the view's drawn as it is now, and so are the pages.)
    if (!this.window.closed) this.applyLayout();
  },
};
