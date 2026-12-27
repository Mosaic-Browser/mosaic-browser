// @ts-check
/**
 * @file
 * Each pane's bar in a split (ui/pane.*): made, brought out by the pointer,
 * pinned, and what it asks for. (Part of a window's Shell: shell.mjs.)
 * Pages take the pointer's events, so the pointer is watched (Native) to
 * bring a pane's bar out when it rests at the top of the pane, and to focus
 * the pane it rests on.
 */
import {
  FRAME,
  BAR_HEIGHT,
  DOCK_HEIGHT,
  DOCK_ANIMATION,
  HOT_ZONE,
  REVEAL_DELAY,
  HIDE_DELAY,
  HIDE_ANIMATION,
  HOVER_POLL,
  HOVER_AWAY_POLL,
  HOVER_IDLE_POLL,
  HOVER_NEAR,
  PANE_COMMANDS,
  isRect,
  isPoint,
  insetRect,
  intersectRect,
  notchedClip,
} from "./common.mjs";
import { UiView } from "./views.mjs";

const { Native } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Native.sys.mjs");

const FOCUS_ON_HOVER_DELAY = 150; // ms the pointer stays on another pane before that pane's focused
const TYPING_PAUSE = 1000; // ms after a key is pressed that the pointer doesn't move the keyboard to another pane
const BAR_FLASH = 1500; // ms a pane's bar is out once its page has gone to another site (flashBarOf)
const BAR_NEW_TAB = 2000; // ms it's out once a tab's opened in its pane: long enough to see the tab come in and read its name (tabOpenedInPane)

// A pane bar's buttons its menu can stand in for, when they don't fit (ui/pane.js).
const PANE_ACTIONS = ["extensions", "split-right", "split-down", "sticky", "unstick", "close-pane", "downloads"];

/**
 * What a window's Shell does for the panes' bars in a split: these are added to
 * its methods (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Pane `paneId`'s bar (made now if it hasn't one): a view of its own over
   * the pane's page, with its tabs and address bar.
   *
   * @param {string} paneId
   * @returns {PaneBar} the bar: its view, whether it's out (shown) and pinned
   *   (sticky), how far it pushes its page down (offset)...
   */
  ensureBar(paneId) {
    if (this.bars.has(paneId)) return this.bars.get(paneId);
    const sticky = Boolean(this.findPane(paneId)?.pane.barSticky);
    const view = new UiView(this, "bar", "pane.html", {
      layer: "bar",
      onMessage: (channel, args, v) => this.handleViewMessage(v, channel, args),
    });
    /** @type {PaneBar} */
    const bar = {
      view,
      shown: false,
      sticky,
      offset: sticky ? DOCK_HEIGHT : 0,
      animation: null,
      typing: false,
      hotSince: 0,
      leftAt: 0,
      hideTimer: null,
      hang: 0,
      hangTimer: null,
    };
    this.bars.set(paneId, bar);
    this.watchFieldMenus?.(view);
    this.watchLinkRow?.(view);
    this.watchTabRow?.(view);
    // (Its page hears what it shows once it's there: the state, and that it's out.)
    view.onLoad(() => {
      this.sendStateSoon();
      if (bar.shown) view.webContents.send("pane:reveal");
    });
    return bar;
  },

  /**
   * Pane `paneId`'s bar done away with (its pane has gone), if it has one: its
   * timers stopped and its view destroyed. The keyboard goes to the page if the
   * bar had it.
   *
   * @param {string} paneId
   */
  dropBar(paneId) {
    const bar = this.bars.get(paneId);
    if (!bar) return;
    this.window.clearTimeout(bar.hideTimer);
    this.window.clearInterval(bar.animation);
    this.window.clearInterval(bar.hangTimer);
    this.bars.delete(paneId);
    const hadKeyboard = bar.view.isFocused();
    bar.view.destroy();
    if (hadKeyboard) this.focusPage();
  },

  /**
   * The id of the pane whose bar's view is `view`.
   *
   * @param {UiView} view
   * @returns {string|null} null if it's no pane's bar
   */
  paneIdForBar(view) {
    for (const [paneId, bar] of this.bars) if (bar.view === view) return paneId;
    return null;
  },

  /**
   * Each pane of the showing split gets a bar along its top edge (applyLayout).
   *
   * @param {boolean} showBars false: every bar is put away (no split's showing,
   *   or a page is full screen)
   * @param {ComputedPane[]} panes the panes as laid out
   * @param {number} inset px in from each pane's rect
   */
  layoutBars(showBars, panes, inset) {
    if (showBars) for (const p of panes) this.ensureBar(p.id);
    for (const [paneId, bar] of this.bars) {
      const pane = showBars ? panes.find((p) => p.id === paneId) : null;
      if (!pane) {
        if (this.drag?.source === bar.view && bar.view.getVisible()) {
          bar.parked = true;
          bar.view.setBounds({ x: -8, y: -8, width: 1, height: 1 });
          continue;
        }
        this.concealBar(paneId, { instant: true });
        continue;
      }
      bar.parked = false;
      this.placeBar(bar, pane, inset);
      if (bar.sticky) this.revealBar(paneId);
    }
    this.barsShowing = showBars;
    this.syncHoverWatch(showBars && !this.barsUnder);
  },

  /**
   * A link's peek is up over the whole split (`under`; peek.mjs), or no
   * longer: while it is, the panes' bars are out of its way. Those pinned
   * stay where they are, under its shade as their pages are; the rest go,
   * and none comes out for the pointer, nor a pane takes the focus from
   * one resting over it, until the card's put away.
   *
   * @param {boolean} under
   */
  tuckBars(under) {
    this.barsUnder = under;
    for (const [paneId, bar] of this.bars) {
      bar.view.frame.toggleAttribute("data-under-peek", under && bar.sticky);
      if (!under || bar.sticky || !bar.shown) continue;
      const hadKeyboard = bar.view.isFocused();
      Object.assign(bar, { typing: false, hotSince: 0, until: 0 });
      this.concealBar(paneId, { instant: true });
      if (hadKeyboard) this.focusPage();
    }
    this.syncHoverWatch(!under && Boolean(this.barsShowing));
  },

  /**
   * A pane's bar goes along the top of the pane: moving with it, cut to what
   * shows of it and fading with it, while it's in motion (paneShape).
   *
   * @param {PaneBar} bar ensureBar's
   * @param {ComputedPane} pane its pane as laid out
   * @param {number} inset px in from the pane's rect
   */
  placeBar(bar, pane, inset) {
    const { at, shown, opacity } = this.paneShape(pane);
    bar.view.setOpacity(opacity);
    const r = insetRect(at, inset);
    const height = bar.sticky ? DOCK_HEIGHT : BAR_HEIGHT;
    const bounds = { x: r.x, y: r.y + this.slideOffset(), width: r.width, height: Math.min(height, r.height) };
    bar.view.setBounds(bounds);
    const s = shown && insetRect(shown, inset);
    let clip = s ? intersectRect(bounds, { ...s, y: s.y + this.slideOffset() }) : null;
    clip = this.clipBySidebar?.(bounds, clip) ?? clip; // (cut where the sidebar covers it, as its page is)
    // (At the split's corner, it bends round the sidebar's button, as its page does.)
    const cut = this.sidebarNotchCut?.(pane, at);
    const notched = cut && notchedClip(bar.view.getBounds(), clip, this.pageRadius(), cut, this.sidebarNotchBend());
    if (notched) bar.view.setClipPath(notched);
    else bar.view.setClip(clip);
  },

  /**
   * Pane `paneId`'s bar brought out over its page, and what hangs from the
   * page's top moved down with it. Nothing happens if the pane has no bar, or
   * it's out already.
   *
   * @param {string} paneId
   */
  revealBar(paneId) {
    const bar = this.bars.get(paneId);
    if (!bar || bar.shown) return;
    this.window.clearTimeout(bar.hideTimer);
    bar.shown = true;
    bar.leftAt = 0;
    bar.view.setVisible(true);
    bar.view.webContents.send("pane:reveal");
    this.hangFrom?.(paneId, true);
  },

  /**
   * `tab`'s pane's bar out for BAR_FLASH (its page gone to another site),
   * then as the pointer has it.
   *
   * @param {MosaicTab} tab
   */
  flashBarOf(tab) {
    const pane = this.geometry?.panes.find((p) => p.tabId === tab.id);
    if (pane) this.flashBar(pane.id, BAR_FLASH);
  },

  /**
   * A tab's been opened in pane `paneId` (a link in a new tab, from a page
   * of the pane's): its bar out for BAR_NEW_TAB, so the tab's seen to have
   * opened there, among the pane's own, then as the pointer has it. Nothing
   * for a bar that's out already (one pinned, or under the pointer).
   *
   * @param {string} paneId
   */
  tabOpenedInPane(paneId) {
    this.flashBar(paneId, BAR_NEW_TAB);
  },

  /**
   * Pane `paneId`'s bar out for `ms` at least, then as the pointer has it
   * (checkHover). Only a pane that's showing, while panes have bars at all
   * (not with a page full screen).
   *
   * @param {string} paneId
   * @param {number} ms
   */
  flashBar(paneId, ms) {
    const bar = this.bars.get(paneId);
    if (!bar || !this.hoverTimer || !this.geometry?.panes.some((p) => p.id === paneId)) return;
    bar.until = Math.max(bar.until ?? 0, Date.now() + ms);
    this.revealBar(paneId);
  },

  /**
   * The bar animates out, then its view is hidden so it stops catching clicks.
   *
   * @param {string} paneId
   * @param {object} [options]
   * @param {boolean} [options.instant=false] hidden at once, without waiting
   *   for it to animate out
   */
  concealBar(paneId, { instant = false } = {}) {
    const bar = this.bars.get(paneId);
    if (!bar) return;
    if (this.preview?.tabId && this.findPane(paneId)?.pane.tabs.includes(this.preview.tabId)) this.hidePreview();
    this.hideTip(bar.view);
    this.window.clearTimeout(bar.hideTimer);
    if (bar.shown) bar.view.webContents.send("pane:conceal");
    bar.shown = false;
    this.hangFrom?.(paneId, false);
    if (instant) bar.view.setVisible(false);
    else bar.hideTimer = this.window.setTimeout(() => !bar.shown && bar.view.setVisible(false), HIDE_ANIMATION);
  },

  /**
   * Something was done outside the pane bars that are out: those not pinned
   * go away, even one whose address bar had the keyboard (which goes to the
   * page then). Not while a tab's being dragged.
   *
   * @param {UiView|null} [except=null] a bar's view that stays (the one that
   *   was pressed)
   */
  dismissBars(except = null) {
    if (this.drag?.source) return;
    for (const [paneId, bar] of this.bars) {
      if (!bar.shown || bar.sticky || bar.view === except) continue;
      const hadKeyboard = bar.view.isFocused();
      bar.typing = false;
      bar.hotSince = 0;
      this.concealBar(paneId);
      if (hadKeyboard) this.focusPage();
    }
  },

  /**
   * The keyboard in `bar`'s address bar, the bar staying out while it's typed
   * in. `typed`: text to carry on with there; or, with `replace`, what the
   * address bar is to hold.
   *
   * @param {PaneBar} bar ensureBar's
   * @param {string} [typed=""]
   * @param {boolean} [replace=false]
   */
  focusBarAddress(bar, typed = "", replace = false) {
    bar.typing = true;
    this.giveFocus(bar.view);
    bar.view.webContents.send("pane:focus-address", typed, replace);
  },

  /**
   * The focused pane's bar out, with the keyboard in its address bar.
   *
   * @param {string} paneId
   * @param {string} [typed=""] text to carry on with there
   * @param {boolean} [replace=false] `typed` is what the address bar is to hold
   */
  focusBarAddressOf(paneId, typed = "", replace = false) {
    // (A link's peek over the whole split, peek.mjs, would be over it: put
    // away, as the address bar's own command puts one away.)
    while (this.barsUnder && this.peekOverSplit?.()) this.closePeek({ peek: this.peekOverSplit(), refocus: false });
    const bar = this.ensureBar(paneId);
    this.revealBar(paneId);
    this.focusBarAddress(bar, typed, replace);
  },

  /**
   * Pane `paneId`'s bar pinned, or let go again. Pinned, it stays out, and its
   * page slides down to make room for it (back up when it's let go).
   *
   * @param {string} paneId
   */
  toggleSticky(paneId) {
    const bar = this.bars.get(paneId);
    if (!bar) return;
    bar.sticky = !bar.sticky;
    this.revealBar(paneId);
    this.applyLayout();
    this.animateOffset(paneId, bar.sticky ? DOCK_HEIGHT : 0);
  },

  /**
   * Slides the pane's page down to make room for its pinned bar, or back up.
   *
   * @param {string} paneId a pane that has a bar
   * @param {number} target px the page ends up pushed down by (DOCK_HEIGHT or
   *   0)
   */
  animateOffset(paneId, target) {
    const bar = this.bars.get(paneId);
    this.window.clearInterval(bar.animation);
    const from = bar.offset;
    const start = Date.now();
    bar.animation = this.window.setInterval(() => {
      const t = Math.min(1, (Date.now() - start) / DOCK_ANIMATION);
      const eased = 1 - (1 - t) ** 3;
      bar.offset = from + (target - from) * eased;
      const pane = this.geometry.panes.find((p) => p.id === paneId);
      const tab = pane && this.tabs.get(pane.tabId);
      if (tab && !this.fullscreenBrowser()) this.placePane(tab, pane, FRAME);
      if (tab) this.placeHanging?.();
      if (t === 1) {
        this.window.clearInterval(bar.animation);
        bar.animation = null;
      }
    }, 16);
  },

  /**
   * The watch on the pointer (checkHover) started, if `active` and it isn't
   * going, or stopped. While it goes, it looks again as soon as checkHover
   * says.
   *
   * @param {boolean} active
   */
  syncHoverWatch(active) {
    if (active && !this.hoverTimer) {
      const watch = () => {
        let next = HOVER_IDLE_POLL;
        try {
          next = this.checkHover();
        } finally {
          if (this.hoverTimer) this.hoverTimer = this.window.setTimeout(watch, next);
        }
      };
      this.hoverTimer = this.window.setTimeout(watch, HOVER_POLL);
    } else if (!active && this.hoverTimer) {
      this.window.clearTimeout(this.hoverTimer);
      this.hoverTimer = null;
    }
  },

  /** The watch on the pointer stopped (the window's closing: Shell.stop). */
  stopHoverWatch() {
    this.window.clearTimeout(this.hoverTimer);
    this.hoverTimer = null;
  },

  /**
   * Reveals a pane's bar when the pointer rests at the top of that pane.
   * Answers how soon to look again.
   *
   * @returns {number} ms
   */
  checkHover() {
    if (this.window.closed || this.window.windowState === this.window.STATE_MINIMIZED || this.paletteOpen || this.snap)
      return HOVER_IDLE_POLL;
    const cursor = Native.cursorIn(this.window);
    if (!cursor) return HOVER_IDLE_POLL;
    // (Over the sidebar, or its button in the split's corner, it's over none
    // of the panes.)
    const { x, y } =
      this.sidebarCovers?.(cursor.x, cursor.y) || this.sidebarNotchCovers?.(cursor.x, cursor.y)
        ? { x: -1, y: -1 }
        : cursor;
    const now = Date.now();
    const dragging = Boolean(this.drag?.source);
    const hanging = [
      this.find && this.findView.getVisible() && { tabId: this.find.tabId, rect: this.findView.getBounds() },
      this.prompt?.shown && { tabId: this.prompt.tabId, rect: this.promptView.getBounds() },
    ].filter(Boolean);
    const overHanging = (/** @type {string} */ tabId) =>
      hanging.some(
        ({ tabId: t, rect: r }) => t === tabId && x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height,
      );
    const inWindow = x >= 0 && y >= 0 && x < this.window.innerWidth && y < this.window.innerHeight;
    let near = dragging;
    for (const { id, rect, tabId } of this.geometry.panes) {
      const bar = this.bars.get(id);
      if (!bar) continue;
      const inside = x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height;
      if (bar.shown || bar.hotSince || (inside && y < rect.y + BAR_HEIGHT + HOVER_NEAR)) near = true;
      const overHangingHere = overHanging(tabId);
      const inHotZone = inside && y < rect.y + HOT_ZONE && !overHangingHere;
      const overBar = inside && bar.shown && (y < rect.y + BAR_HEIGHT || overHangingHere);
      const dragTarget = dragging && (inside || bar.view === this.drag?.source);
      bar.hotSince = inHotZone ? bar.hotSince || now : 0;
      // (Kept out while an extension's popup from it is up: extensions.mjs.)
      const hanger = this.extensionPopup?.paneId === id;
      if (
        bar.sticky ||
        bar.typing ||
        hanger ||
        overBar ||
        dragTarget ||
        now < (bar.until ?? 0) ||
        this.keyboardIn(bar) ||
        (inHotZone && now - bar.hotSince >= REVEAL_DELAY)
      ) {
        bar.leftAt = 0;
        this.revealBar(id);
      } else if (bar.shown) {
        bar.leftAt ||= now;
        if (now - bar.leftAt >= HIDE_DELAY) {
          // (A button pressed in it had the keyboard: the page has it now.)
          const hadKeyboard = bar.view.isFocused();
          this.concealBar(id);
          if (hadKeyboard) this.focusPage();
        }
      }
    }
    const focusing = this.focusOnHover(x, y, dragging);
    return near || focusing ? HOVER_POLL : inWindow ? HOVER_AWAY_POLL : HOVER_IDLE_POLL;
  },

  /**
   * A pane's bar being got round with the keyboard (Tab from its address
   * bar, say), which keeps it out; not a button in it just clicked.
   *
   * @param {PaneBar} bar ensureBar's
   * @returns {boolean}
   */
  keyboardIn(bar) {
    if (!bar.view.isFocused()) return false;
    try {
      return Boolean(bar.view.frame.contentDocument?.activeElement?.matches(":focus-visible"));
    } catch {
      return false;
    }
  },

  /**
   * The pointer moved onto another pane of the split focuses it, as a press
   * there would (the keyboard goes to its page, from wherever it was: a new
   * pane's address bar, say), once it's rested there a moment: passing over
   * one on the way elsewhere doesn't. Not while a tab is being dragged, a
   * button's held (selecting text, say), a menu or an extension's popup is
   * open, or the window isn't the one in use; nor for a pane that comes
   * under a pointer that hasn't moved (the split laid out afresh, the
   * keyboard having moved the focus).
   * Answers whether one waits to be focused.
   * Nor while the user's typing (a key pressed in the last TYPING_PAUSE):
   * what's typed stays with the page it's typed into, not a pane the
   * pointer drifted onto (another site).
   *
   * @param {number} x where the pointer is in the window, px (-1: over none of
   *   the panes)
   * @param {number} y
   * @param {boolean} dragging a tab's being dragged
   * @returns {boolean}
   */
  focusOnHover(x, y, dragging) {
    const moved = x !== this.hoverAt?.x || y !== this.hoverAt?.y;
    this.hoverAt = { x, y };
    if (!this.typingWatched) {
      this.typingWatched = true;
      this.window.addEventListener("keydown", () => (this.typedAt = Date.now()), {
        capture: true,
        mozSystemGroup: true,
      });
    }
    const layout = this.activeGroup()?.layout;
    const pane = layout?.isSplit
      ? this.geometry.panes.find(
          ({ rect }) => x >= rect.x && x < rect.x + rect.width && y >= rect.y && y < rect.y + rect.height,
        )
      : null;
    const typing = Date.now() - (this.typedAt ?? 0) < TYPING_PAUSE;
    const paused =
      dragging ||
      typing ||
      Native.buttonHeld() ||
      this.menu ||
      this.extensionPopup ||
      Services.focus.activeWindow !== this.window;
    if (!pane || pane.id === layout.focusedPaneId || paused) {
      this.hoverFocus = null;
      return false;
    }
    if (this.hoverFocus?.paneId !== pane.id) {
      this.hoverFocus = moved ? { paneId: pane.id, since: Date.now() } : null;
      return Boolean(this.hoverFocus);
    }
    if (Date.now() - this.hoverFocus.since < FOCUS_ON_HOVER_DELAY) return true;
    this.hoverFocus = null;
    this.focusPane(pane.id);
    return false;
  },

  /**
   * What a pane's bar asks for: its tabs and address bar's doings, for that
   * pane (which becomes the focused one).
   *
   * @param {UiView} sender the bar's view
   * @param {string} type "focus", "activate-tab", "navigate", "open-menu"...
   * @param {*} arg what came with it
   * @returns {*} nothing the bar is given
   */
  handlePaneMessage(sender, type, arg) {
    const paneId = this.paneIdForBar(sender);
    const found = paneId && this.findPane(paneId);
    if (!found) return undefined;
    const { group, pane } = found;
    const bar = this.bars.get(paneId);
    const focusThisPane = () => {
      group.layout.focusedPaneId = pane.id;
      this.selectFocused();
    };
    // (A press on a bar puts the other bars that are out away.)
    if (type === "focus" || type === "activate-tab" || type === "new-tab") this.dismissBars(sender);
    switch (type) {
      case "focus":
        if (group.layout.focusedPaneId !== pane.id) {
          focusThisPane();
          this.sendState();
        }
        return undefined;
      case "typing":
        bar.typing = Boolean(arg);
        return undefined;
      case "toggle-sticky":
        return this.toggleSticky(pane.id);
      case "focus-page":
        focusThisPane();
        this.sendState();
        return this.focusPage();
      case "activate-tab":
        return this.activateTabInPane(group, pane, String(arg));
      case "close-tab":
        return pane.tabs.includes(String(arg)) && this.closeFromUi(() => this.askToClose([this.tabs.get(String(arg))]));
      case "new-tab":
        return this.newTabInPane(group, pane);
      // Its + button's menu, under the pointer (in the window: where the bar is).
      case "new-tab-menu": {
        if (!isPoint(arg)) return undefined;
        const at = sender.getBounds();
        return this.openNewTabMenu?.({ x: at.x + arg.x, y: at.y + arg.y }, pane.id);
      }
      case "navigate":
        focusThisPane();
        return this.navigate(String(arg), this.tabs.get(pane.active));
      case "engine-menu":
        focusThisPane();
        return this.openEngineMenu(sender, arg?.rect, String(arg?.text ?? ""));
      case "site-info":
        focusThisPane();
        return this.openSiteInfo(sender, arg);
      case "open-downloads":
        return this.openDownloads(sender, arg, this.tabs.get(pane.active));
      case "downloads-button-menu":
        return this.openDownloadsButtonMenu(sender, arg, this.tabs.get(pane.active));
      // The screenshot button (tools.mjs): a screenshot of this pane's page, or its menu.
      case "screenshot": {
        focusThisPane();
        const tab = this.tabs.get(pane.active);
        return tab && this.takeScreenshot(tab);
      }
      case "screenshot-menu":
        return this.openScreenshotButtonMenu(sender, arg);
      case "button-order":
        return this.setButtonOrder("pane", arg);
      // Extensions, as in the window's toolbar, for this pane's tab.
      case "open-extensions":
        focusThisPane();
        return this.openExtensions(sender, arg);
      case "run-extension":
        focusThisPane();
        return this.runExtensionIn(sender, arg?.id, arg?.rect, arg?.button);
      case "extension-menu":
        focusThisPane();
        return this.openExtensionMenuIn(sender, arg?.id, arg?.rect);
      case "blocked-popups":
        focusThisPane();
        return this.openBlockedPopups(sender, arg);
      case "zoom-menu":
        focusThisPane();
        return this.openZoomMenu(sender, arg);
      case "reader": {
        focusThisPane();
        const tab = this.tabForView?.(sender);
        return tab && this.toggleReaderView(tab);
      }
      case "translate-menu":
        focusThisPane();
        return this.openTranslateMenu(sender, arg);
      case "bookmark": {
        // (Under the star, in the window.)
        focusThisPane();
        const origin = sender.getBounds();
        const at =
          arg && Number.isFinite(arg.x)
            ? { x: origin.x + arg.x + arg.width / 2, y: origin.y + arg.y + arg.height + 6 }
            : null;
        return this.bookmarkPage?.(this.tabs.get(pane.active), at);
      }
      case "suggest":
        return this.suggest(sender, String(arg?.text ?? ""), arg?.rect, arg?.complete === true);
      case "suggest-select":
        return this.selectSuggestion(sender, Number(arg));
      case "type":
        return this.typeIntoHome(String(arg ?? "").slice(0, 100));
      case "command":
        if (!PANE_COMMANDS.has(arg)) return undefined;
        focusThisPane();
        return this.runCommand(arg);
      case "close-pane":
        return this.askToClosePane(pane.id);
      // Its menu button: the palette, for this pane, under the button (in the
      // window: the bar is where its view is), its buttons that didn't fit
      // at its top (ui/pane.js: fitBar).
      case "open-menu": {
        if (!isRect(arg)) return undefined;
        focusThisPane();
        const at = bar.view.getBounds();
        const rect = { x: arg.x, y: arg.y, width: arg.width, height: arg.height };
        const actions = (Array.isArray(arg.overflow) ? arg.overflow : [])
          .map(String)
          .filter((/** @type {string} */ id) => PANE_ACTIONS.includes(id));
        return this.openPalette?.({
          anchor: { ...rect, x: rect.x + at.x, y: rect.y + at.y },
          paneActions: actions.length ? { sender, rect, actions } : null,
        });
      }
      case "tab-menu": {
        const tabId = String(arg?.tabId);
        if (!pane.tabs.includes(tabId) || !isPoint(arg?.point)) return undefined;
        return this.openTabMenu({ tabId }, arg.point, sender);
      }
      case "toggle-mute":
        return pane.tabs.includes(String(arg)) && this.toggleMute?.({ tabId: String(arg) });
      case "step-volume": {
        const tabId = String(arg?.tabId);
        if (!pane.tabs.includes(tabId) || !isRect(arg?.rect)) return undefined;
        return this.stepVolume?.({ tabId }, arg.steps, arg.rect, sender);
      }
      case "preview": {
        const tabId = String(arg?.tabId);
        if (!pane.tabs.includes(tabId) || !isRect(arg?.rect)) return undefined;
        return this.showPreview({ tabId }, arg.rect, sender);
      }
      case "preview-hide":
        return this.hidePreview({ asked: true, instant: arg === true });
    }
    return undefined;
  },
};
