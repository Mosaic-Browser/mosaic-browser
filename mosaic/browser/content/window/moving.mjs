// @ts-check
/**
 * @file
 * Dragging tabs and splits: within a window's strip, into a pane's tabs,
 * into another window, or out of every window into a new one. (Part of a
 * window's Shell: shell.mjs.)
 *
 * The drag holds on to the pointer in the view it started in (ui/tab-drag.js)
 * rather than being an OS drag; this follows the pointer (Native) and tells
 * whichever tab strip or pane bar is under it where it is, so that row can
 * open a space for the tab; let go, and that row takes it. A copy of the tab
 * (ui/ghost.*) follows the pointer in a popup of its own, which can leave
 * the window. (On Linux it is one, the system's: Wayland lets nothing of ours
 * out of the window otherwise, and tells no other window of the pointer. The
 * copy is its picture, and the rest goes as it does here: startSystemDrag.)
 * Moving a tab to another window is Firefox's (adoptTab: the
 * page goes with it, as it is), and so is tearing one off into a new window
 * (replaceTabWithWindow).
 */
import { Mosaic, Layout, STRIP_HEIGHT, GUTTER, FRAME, rtl } from "./common.mjs";
import { UiView } from "./views.mjs";

const { Native } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Native.sys.mjs");

const ROUTE_INTERVAL = 16; // ms between looks at where the pointer is, besides each frame's (dragFrame)
const GHOST_PAD = 20; // room round the ghost's tab for its shadow; keep in sync with --pad in ui/ghost.css
const GHOST_CARD_INSET = 6;
const GHOST_FOOT = 8;
const PICTURE_WIDTH = 300;
const LANDING_WAIT = 400;
const TAB_TYPE = "application/x-mosaic-tab"; // what a tab the system carries is described under; keep in sync with ui/tab-drag.js
const MOVING_WINDOW_OPACITY = 0.5;
const SEE_THROUGH_FADE = 180; // ms the window takes to fade there, or back
const TAB_WIDTH = 220; // a tab's width with room for it (.tab in ui/shell.css)
// A tab dragged over a page splits its pane towards the edge it's nearest
// (dropZoneAt). Not within ZONE_START px of the page's top, where a tab let
// go just under the strip was only ever being put back; and in a split,
// where the middle of a pane takes the tab among its own, only within
// ZONE_EDGE of an edge (of the way across), below the pane's bar (ZONE_BAR px).
const ZONE_START = 24;
const ZONE_BAR = 84;
const ZONE_EDGE = 0.28;

/**
 * A drag whose window closed mid-drag (its timer went with it): over, so it
 * holds up nothing in the other windows.
 *
 * @param {TabDrag} drag the drag, as beginDrag makes it
 */
function abandonDrag(drag) {
  if (Mosaic.drag === drag) Mosaic.drag = null;
  try {
    drag.over?.view.webContents.send("tabs:drag-leave");
  } catch {}
  for (const shell of Mosaic.shells) shell.unparkBars?.();
}

/**
 * The drag under way, if its window's still open.
 *
 * @returns {TabDrag|null} null: none
 */
function liveDrag() {
  const drag = Mosaic.drag ?? null;
  if (drag && !Mosaic.shells.has(drag.sourceShell)) {
    abandonDrag(drag);
    return null;
  }
  return drag;
}

/**
 * What's being dragged, as the UI describes it.
 *
 * @param {*} raw what the UI sent
 * @returns {DragPayload|null} null if it names nothing that can be dragged
 */
function readPayload(raw) {
  const offset = (/** @type {*} */ v) => Math.max(0, Math.min(400, Math.round(Number(v) || 0)));
  const payload = {
    groupId: typeof raw?.groupId === "string" ? raw.groupId : null,
    tabId: typeof raw?.tabId === "string" ? raw.tabId : null,
    split: raw?.split === true,
    // (A tab group's label: the whole group, `groupId` its first entry.)
    tabGroupId: typeof raw?.tabGroupId === "string" ? raw.tabGroupId : null,
    grab: { x: offset(raw?.grab?.x), y: offset(raw?.grab?.y) },
  };
  if (payload.tabGroupId) return payload.groupId ? payload : null;
  return payload.tabId || (payload.split && payload.groupId) ? payload : null;
}

/**
 * The window that has what `payload` names: the entry, for a split or a whole
 * tab group, else the tab.
 *
 * @param {DragPayload} payload readPayload's
 * @returns {MosaicShell|null} null if no window has it
 */
function ownerOf(payload) {
  for (const shell of Mosaic.shells) {
    if (
      payload.split || payload.tabGroupId
        ? shell.groups.some((g) => g.id === payload.groupId)
        : shell.tabs.has(payload.tabId)
    )
      return shell;
  }
  return null;
}

/**
 * What a window's Shell does of dragging tabs and splits: these are added to
 * its methods (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * The drag under way, shared by every window (Mosaic.drag).
   *
   * @type {TabDrag|null}
   */
  get drag() {
    return liveDrag();
  },

  /** This window closing (Shell.stop): a drag from it ends with it. */
  stopDragging() {
    const drag = Mosaic.drag;
    if (drag?.sourceShell !== this) return;
    this.window.clearInterval(drag.timer);
    abandonDrag(drag);
  },

  /**
   * What a tab strip or a pane's bar (`view`) says of a drag: that it started
   * there, that it ended, that the tab was dropped on it, or that the dropped
   * tab's copy has landed.
   *
   * @param {UiView} view the strip's view or the pane bar's
   * @param {string} channel "tabs:drag-start", "tabs:drag-end", "tabs:drop" or
   *   "tabs:landed"
   * @param {*[]} args what came with it
   */
  handleDragMessage(view, channel, args) {
    switch (channel) {
      case "tabs:drag-start":
        return this.startTabDrag(view, args[0], args[1]);
      case "tabs:drag-end": {
        const drag = Mosaic.drag;
        if (drag?.source !== view) return undefined;
        // It lost its hold on the pointer, but the button's still down: the
        // drag goes on, and ends when the button comes up (dragTick).
        if (!args[0] && Native.mainButtonHeld() === true) return undefined;
        return this.endDrag(Boolean(args[0]));
      }
      case "tabs:drop":
        return this.dropDragged(view, args[0], args[1]);
      case "tabs:landed": {
        // (The copy of the tab dropped, not one of a drag started since.)
        const landing = Mosaic.landingGhost;
        Mosaic.landingGhost = null;
        if (landing) return landing.shell.window.closed ? undefined : landing.shell.hideGhost(landing.turn);
        return liveDrag() ? undefined : this.hideGhost();
      }
    }
    return undefined;
  },

  /**
   * A drag started in `view`: the tab's copy shown at the pointer, with the
   * shape of its page, and the drag under way. Nothing happens if no window has
   * what `rawPayload` names.
   *
   * @param {UiView} view the strip's view or the pane bar's
   * @param {DrawnTab|null} info the tab as the UI drew it (its width, where it was
   *   grabbed...), for its copy
   * @param {*} rawPayload what's dragged, as the UI describes it
   * @param {DataTransfer|null} [carried=null] the system's drag, if it's that
   *   which carries it
   * @returns {boolean}
   */
  startTabDrag(view, info, rawPayload, carried = null) {
    const payload = readPayload(rawPayload);
    const owner = payload && ownerOf(payload);
    if (!owner) return false;
    this.showGhost(info, owner.dragPicture(payload, PICTURE_WIDTH), carried);
    this.beginDrag(view, payload, { system: Boolean(carried) });
    return true;
  },

  /**
   * A row of tabs (the strip's view, or a pane's bar) whose tabs the system
   * carries (Native.systemDrags): each drag of one that starts or ends there
   * seen to, once the row itself has (ui/tab-drag.js).
   *
   * @param {UiView} view
   */
  watchTabRow(view) {
    if (!Native.systemDrags) return;
    view.onLoad(() => {
      view.window?.addEventListener("dragstart", (event) => this.startSystemDrag(view, event));
      view.window?.addEventListener("dragend", (event) => this.endSystemDrag(view, event));
    });
  },

  /**
   * A drag of the system's begins in `view`: if the row says it's a tab, it's
   * a tab drag, with the tab's copy for its picture. Another app is to find
   * nothing of the tab in it.
   *
   * @param {UiView} view
   * @param {DragEvent} event
   */
  startSystemDrag(view, event) {
    const said = event.defaultPrevented ? "" : event.dataTransfer.getData(TAB_TYPE);
    if (!said) return; // (a bookmark, say)
    event.dataTransfer.setData(TAB_TYPE, "tab");
    Native.systemDragBegins();
    const { ghost, payload } = JSON.parse(said);
    if (this.startTabDrag(view, ghost, payload, event.dataTransfer)) return;
    event.preventDefault();
    view.webContents.send("tabs:drag-cancel", false);
  },

  /**
   * ...and is over, with none of our windows having taken it (takeSystemDrag):
   * let go outside them, or cancelled.
   *
   * @param {UiView} view
   * @param {DragEvent} event
   */
  endSystemDrag(view, event) {
    const drag = Mosaic.drag;
    if (!drag?.system || drag.source !== view) return;
    // (Over one of ours, it would have been taken as it was let go.)
    const letGo = Native.systemDragLetGo() ?? !drag.over;
    this.endDrag(letGo && !event.dataTransfer.mozUserCancelled, { sourceKnows: false });
  },

  /**
   * A tab the system carries, over this window or let go on it: taken, wherever
   * on it that is, and no page told of it. (Once, as the window starts.) Where
   * it goes is told by the pointer, as ever (routeDrag).
   */
  watchTabDrops() {
    if (!Native.systemDrags) return;
    for (const type of /** @type {const} */ (["dragenter", "dragover", "drop"]))
      this.window.addEventListener(type, (event) => this.takeSystemDrag(event), true);
  },

  /** @param {DragEvent} event */
  takeSystemDrag(event) {
    const drag = Mosaic.drag;
    if (!drag?.system) return;
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = "move";
    // (Now, while the pointer's known to be here: its end's told next.)
    if (event.type === "drop") drag.sourceShell.endDrag(true, { sourceKnows: false });
  },

  /**
   * `moving`: the drag is this window being moved by its lone tab
   * (moveFromHandle), which follows the pointer itself: no ghost. `system`:
   * the system carries it, and the ghost with it.
   *
   * @param {UiView} source the view the drag started in
   * @param {DragPayload} payload readPayload's
   * @param {object} [options]
   * @param {boolean} [options.moving=false]
   * @param {boolean} [options.system=false]
   */
  beginDrag(source, payload, { moving = false, system = false } = {}) {
    if (liveDrag()) this.endDrag(false);
    const owner = ownerOf(payload);
    const pinned = Boolean(payload.groupId && owner?.groups.find((g) => g.id === payload.groupId)?.pinned);
    // (A pinned one in a sandbox is wider, with its mark: the space opened for it too.)
    const sandboxed = pinned && Boolean(payload.tabId && owner?.sandboxOf?.(owner.tabs.get(payload.tabId)));
    /** @type {TabDrag} */
    const drag = {
      source,
      sourceShell: this,
      ghostShell: moving || system ? null : this,
      system,
      moving: moving ? this : null,
      opacity: 1,
      payload,
      info: { pinned, sandboxed, split: payload.split, tabGroup: Boolean(payload.tabGroupId) },
      over: null,
      timer: null,
      followed: null, // where the pointer was at the last frame that followed it (dragFrame)
    };
    drag.timer = this.window.setInterval(() => this.dragTick(), ROUTE_INTERVAL);
    Mosaic.drag = drag;
    // (No tab's card while it goes, in any window: gone at once.)
    Mosaic.forEachShell((shell) => shell.cancelPreviews?.({ instant: true }));
    this.routeDrag();
    if (!moving) this.window.requestAnimationFrame(() => this.dragFrame(drag));
  },

  /**
   * The drag followed frame by frame, whenever the pointer's moved. A timer
   * waits behind all a page loading gives the window to do (up to 200 ms,
   * measured), which frames go ahead of; it's still there for a window out of
   * sight, whose frames stop, and for what changes under a pointer that's still.
   *
   * @param {TabDrag} drag the drag, as beginDrag makes it
   */
  dragFrame(drag) {
    if (Mosaic.drag !== drag || this.window.closed) return;
    const at = Native.cursor();
    const moved = at && `${at.x} ${at.y}`;
    if (moved !== drag.followed) {
      drag.followed = moved;
      this.dragTick();
    }
    if (Mosaic.drag === drag) this.window.requestAnimationFrame(() => this.dragFrame(drag));
  },

  /** (A window being moved ends with the move: when the button comes up.) */
  dragTick() {
    const drag = Mosaic.drag;
    if (!drag || drag.sourceShell !== this) return;
    // (The system's says when it's over, whichever window the button's let go
    // in: endSystemDrag. Gone with no word of it, its tab gone too, say: cancelled.)
    if (drag.system) {
      if (!Native.systemDragOn()) return this.endDrag(false, { sourceKnows: false });
      return this.routeDrag();
    }
    if (Native.mainButtonHeld() === false) return this.endDrag(true, { sourceKnows: false });
    this.routeDrag();
    return undefined;
  },

  /**
   * The window in front under the pointer (not the one being moved), and
   * what in it the tab would be dropped on. A window being moved goes
   * see-through over another window's tabs, so the space opening for it
   * there shows.
   */
  routeDrag() {
    const drag = Mosaic.drag;
    if (!drag) return;
    const moving = drag.moving?.window ?? null;
    const shell = [...Mosaic.shells]
      .filter((s) => s !== drag.moving && !s.popup && s.containsCursor(moving))
      .sort((a, b) => b.focusedAt - a.focusedAt)[0];
    const target = shell?.dropTargetAt(drag.payload) ?? null;
    const { over } = drag;
    if (over?.view && over.view !== target?.view) over.view.webContents.send("tabs:drag-leave");
    if (target?.view && (over?.view !== target.view || over.x !== target.x || over.y !== target.y)) {
      target.view.webContents.send("tabs:drag-over", target.x, target.y, drag.info);
    }
    // (Over a page: where letting go would put it, shown there, and nowhere else.)
    if (over?.zone && (over.shell !== target?.shell || !target?.zone)) over.shell.showDropZone(null);
    if (target?.zone) target.shell.showDropZone(target.zone);
    drag.over = target;
    drag.ghostShell?.moveGhost();
    const opacity = target ? MOVING_WINDOW_OPACITY : 1;
    if (drag.moving && drag.opacity !== opacity) drag.moving.setSeeThrough((drag.opacity = opacity));
  },

  /**
   * The window faded whole by Windows, acrylic and all
   * (Native.setOpacity); if it can't be, only
   * what's in it fades (its acrylic staying). It fades to `opacity` over a
   * moment (SEE_THROUGH_FADE), from wherever it is.
   *
   * @param {number} opacity 0 to 1
   */
  setSeeThrough(opacity) {
    if (this.window.closed) return;
    this.window.clearInterval(this.seeThroughTimer);
    const from = this.seeThrough ?? 1;
    const start = Date.now();
    const step = () => {
      if (this.window.closed) return;
      const t = Math.min(1, (Date.now() - start) / SEE_THROUGH_FADE);
      const now = t === 1 ? opacity : from + (opacity - from) * (1 - (1 - t) ** 3);
      this.seeThrough = now;
      const whole = Native.setOpacity(this.window, now);
      this.document.documentElement.style.opacity = whole || now >= 1 ? "" : String(now);
      if (t === 1) this.window.clearInterval(this.seeThroughTimer);
    };
    this.seeThroughTimer = this.window.setInterval(step, 16);
    step();
  },

  /**
   * `released`: let go (false: cancelled, with Esc say).
   *
   * @param {boolean} released
   * @param {object} [options]
   * @param {boolean} [options.sourceKnows=true] false: the view it started in
   *   hasn't seen it end, and is told
   */
  endDrag(released, { sourceKnows = true } = {}) {
    const drag = Mosaic.drag;
    if (!drag) return;
    this.routeDrag();
    const { source, payload, over, timer } = drag;
    drag.sourceShell.window.clearInterval(timer);
    Mosaic.drag = null;
    for (const shell of Mosaic.shells) shell.unparkBars?.();
    drag.moving?.setSeeThrough(1);
    if (over?.zone && !over.shell.window.closed) over.shell.showDropZone(null);
    // (A window moved by its lone tab, let go anywhere but on tabs: it's
    // just been moved.)
    if (drag.moving && !(released && over)) {
      over?.view?.webContents.send("tabs:drag-leave");
      return;
    }
    const ghost = drag.ghostShell;
    if (!released) {
      over?.view?.webContents.send("tabs:drag-leave");
      source.webContents.send("tabs:drag-cancel", false);
      ghost?.hideGhost();
      return;
    }
    if (!sourceKnows) source.webContents.send("tabs:drag-cancel", true);
    if (over) return this.dropOver(drag, over);
    ghost?.hideGhost();
    this.dragEndedOutside(payload);
    return undefined;
  },

  /**
   * What's dragged let go over `over`: a page, whose pane it splits, or a row
   * of tabs, which it goes among.
   *
   * @param {TabDrag} drag the drag, over
   * @param {DropTarget} over
   */
  dropOver(drag, over) {
    const { payload } = drag;
    const ghost = drag.ghostShell;
    // (Let go over a page: its pane split, the tab in the new one.)
    if (over.zone) {
      ghost?.hideGhost();
      if (!over.shell.window.closed) over.shell.splitWithDragged(payload, over.zone);
      return;
    }
    if (over.view) {
      // (The grab's in the source window's px: the ghost keeps its size on a
      // screen scaled otherwise.)
      const ratio = (drag.sourceShell.window.devicePixelRatio || 1) / (over.scale || 1);
      over.view.webContents.send("tabs:drop-here", payload, {
        x: over.x - payload.grab.x * ratio,
        y: over.y - payload.grab.y * ratio,
      });
      if (ghost) {
        const turn = ghost.ghostTurn;
        Mosaic.landingGhost = { shell: ghost, turn };
        ghost.window.setTimeout(() => ghost.hideGhost(turn), LANDING_WAIT);
      }
    }
  },

  /**
   * After a drag: the window laid out again if one of its pane bars was parked
   * (kept, out of sight, for the drag that started in it: layoutBars).
   */
  unparkBars() {
    if ([...this.bars.values()].some((bar) => bar.parked)) this.applyLayout();
  },

  /**
   * A dragged tab held on a split's entry: that split shows, so the tab can
   * go into one of its panes.
   *
   * @param {string} groupId
   */
  springTo(groupId) {
    if (!liveDrag()) return;
    const group = this.groups.find((g) => g.id === groupId);
    if (!group?.layout.isSplit || group.id === this.activeGroupId) return;
    this.closeSnap({ refocus: false });
    this.activeGroupId = group.id;
    this.applyLayout();
  },

  // ---- Where the pointer is ----

  /**
   * (`passing`: a window being moved, over the one asked about.)
   *
   * @param {Window|null} [passing=null]
   * @returns {boolean} whether the pointer is over this window, with nothing
   *   else in front of it there
   */
  containsCursor(passing = null) {
    if (this.window.closed || this.window.windowState === this.window.STATE_MINIMIZED) return false;
    const at = Native.cursorIn(this.window);
    if (!at || at.x < 0 || at.y < 0 || at.x >= this.window.innerWidth || at.y >= this.window.innerHeight) return false;
    // (Not where another app's window is in front of it, or it's on another
    // of Windows' desktops: the tab would go where it can't be seen.)
    return Native.inFrontAtCursor?.(this.window, passing) !== false;
  },

  /**
   * What a tab dragged to the pointer would be dropped on: the tab strip or
   * a pane's bar, as { view, x, y, scale } with x, y in that view.
   *
   * @param {DragPayload} payload readPayload's
   * @returns {DropTarget|null} over a page it would split, { zone, shell, x,
   *   y, scale } instead (x, y in the window); null if the pointer can't be found
   */
  dropTargetAt(payload) {
    const at = Native.cursorIn(this.window);
    if (!at) return null;
    const { x, y } = at;
    const scale = this.window.devicePixelRatio || 1;
    const strip = { view: this.shellView, x, y, scale };
    // (A split, or a whole tab group, only goes in the strip.)
    if (y < STRIP_HEIGHT || payload.split || payload.tabGroupId) return strip;
    const pane = this.geometry.panes.find(
      ({ rect: r }) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height,
    );
    const zone = pane && this.dropZoneAt(payload, pane, x, y);
    if (zone) return { zone, shell: this, x, y, scale };
    const bar = pane && this.bars.get(pane.id);
    if (!bar) return strip;
    this.revealBar(pane.id);
    const b = bar.view.getBounds();
    return { view: bar.view, x: x - b.x, y: y - b.y, scale };
  },

  /**
   * Where a tab dragged to (x, y), over `pane`'s page, would split it:
   * { paneId, side } ('left', 'right', 'top' or 'bottom': the edge it's
   * nearest, by how far across the page it is, so each edge has the
   * triangle up to the page's middle, a corner going to whichever it's
   * nearer); null where it wouldn't. In a pane that's the whole entry, all
   * of its page but a strip at its top (ZONE_START); in a split's pane,
   * only near an edge and below its bar, the rest taking the tab among the
   * pane's own tabs, as ever. Not the pane's only tab onto itself, nor
   * where there's no room for two panes, nor in a pop-up.
   *
   * @param {DragPayload} payload readPayload's
   * @param {ComputedPane} pane the pane as laid out
   * @param {number} x px, in the window
   * @param {number} y px, in the window
   * @returns {PageZone|null}
   */
  dropZoneAt(payload, pane, x, y) {
    const found = !this.popup && payload.tabId ? this.findPane(pane.id) : null;
    if (!found) return null;
    const { group, pane: its } = found;
    if (its.tabs.length === 1 && its.tabs[0] === payload.tabId) return null;
    const split = group.layout.isSplit;
    const page = this.pageBounds(pane, split ? FRAME : 0);
    const top = page.y + (split ? ZONE_BAR : ZONE_START);
    const height = page.y + page.height - top;
    if (page.width <= 0 || height <= 0 || x < page.x || x >= page.x + page.width || y < top || y >= top + height)
      return null;
    const across = (x - page.x) / page.width;
    const down = (y - top) / height;
    const far = { left: across, right: 1 - across, top: down, bottom: 1 - down };
    const side = /** @type {(keyof typeof far)[]} */ (Object.keys(far)).sort((a, b) => far[a] - far[b])[0];
    if (split && far[side] > ZONE_EDGE) return null;
    if (!this.roomToSplit(group, pane.id, side === "left" || side === "right" ? "row" : "column")) return null;
    return { paneId: pane.id, side };
  },

  /**
   * Where a tab let go in `zone` would be, shown over the page (half its
   * pane, at that side; all of it, "middle": a link let go in a split's pane
   * goes among its tabs, link-drops.mjs), or taken away (null). An element of the
   * window's own, over the pages, that takes no pointer (window.css).
   *
   * @param {PageZone|null} zone
   */
  showDropZone(zone) {
    const pane = zone && this.geometry.panes.find((p) => p.id === zone.paneId);
    if (!pane) {
      if (this.dropZone) this.dropZone.hidden = true;
      this.dropZoneShown = null;
      return;
    }
    if (!this.dropZone) {
      this.dropZone = this.document.createElementNS("http://www.w3.org/1999/xhtml", "div");
      this.dropZone.id = "pb-drop-zone";
      this.dropZone.hidden = true;
      this.viewHost.appendChild(this.dropZone);
    }
    const key = zone.paneId + " " + zone.side;
    if (this.dropZoneShown === key && !this.dropZone.hidden) return;
    this.dropZoneShown = key;
    const r = this.pageBounds(pane, this.findPane(pane.id)?.group.layout.isSplit ? FRAME : 0);
    const half = { width: Math.round(r.width / 2), height: Math.round(r.height / 2) };
    const rect =
      zone.side === "middle"
        ? r
        : zone.side === "left"
          ? { x: r.x, y: r.y, width: half.width, height: r.height }
          : zone.side === "right"
            ? { x: r.x + r.width - half.width, y: r.y, width: half.width, height: r.height }
            : zone.side === "top"
              ? { x: r.x, y: r.y, width: r.width, height: half.height }
              : { x: r.x, y: r.y + r.height - half.height, width: r.width, height: half.height };
    // (Showing already: it slides to the new side. Not from wherever it last was.)
    const fresh = this.dropZone.hidden;
    if (fresh) this.dropZone.style.transition = "none";
    Object.assign(this.dropZone.style, {
      left: rect.x + "px",
      top: rect.y + "px",
      width: rect.width + "px",
      height: rect.height + "px",
    });
    if (fresh) {
      this.dropZone.hidden = false;
      void this.dropZone.offsetWidth;
      this.dropZone.style.transition = "";
    }
  },

  /**
   * A dragged tab let go over a page (`zone`: dropZoneAt's): that pane
   * split, the tab in a new pane at that side of it (from this window, or
   * another: Firefox moves it, page and all), which has the keyboard.
   *
   * @param {DragPayload} payload readPayload's
   * @param {PageZone} zone
   */
  splitWithDragged(payload, zone) {
    const source = ownerOf(payload);
    if (!source || payload.split || !payload.tabId || !this.findPane(zone.paneId)) return undefined;
    const dir = zone.side === "left" || zone.side === "right" ? "row" : "column";
    // (The first of the two: the one above, or at the left; at the right,
    // where panes run from the right.)
    const before = dir === "column" ? zone.side === "top" : (zone.side === "left") !== rtl();
    const place = (/** @type {MosaicTab} */ tab) => {
      const found = this.findPane(zone.paneId);
      if (!found || !this.roomToSplit(found.group, found.pane.id, dir)) return false;
      found.group.layout.split(found.pane.id, dir, tab.id, { before });
      this.activeGroupId = found.group.id;
      return true;
    };
    if (source === this) {
      const tab = this.tabs.get(payload.tabId);
      const { group, pane } = this.findPane(zone.paneId);
      if (!tab || (pane.tabs.length === 1 && pane.tabs[0] === tab.id) || !this.roomToSplit(group, pane.id, dir))
        return undefined;
      if (!this.detachFromLayout(tab.id)) return undefined;
      // (No pane to split after all: an entry of its own, at the strip's end.)
      if (!place(tab)) this.placeTab(tab, { kind: "strip", beforeGroupId: null });
      return this.showAfterMove();
    }
    const tab = source.tabs.get(payload.tabId);
    if (!tab) return undefined;
    /** @type {MosaicTab|null} */
    let adopted = null;
    this.placing = (/** @type {MosaicTab} */ t) => {
      this.keepTabId(t, tab.id);
      adopted = t;
      if (!place(t)) this.placeTab(t, { kind: "strip", beforeGroupId: null });
    };
    source.wakeToMove(tab);
    try {
      this.gBrowser.adoptTab(tab.gtab, { selectTab: true });
    } finally {
      this.placing = null;
    }
    if (adopted) {
      adopted.volume = tab.volume;
      this.showAfterMove();
    }
    return undefined;
  },

  // ---- Letting go ----

  /**
   * Dropped on a tab strip, on a split's entry in it (into that split's
   * focused pane), or on a pane's row of tabs (`view` is that pane's bar).
   *
   * @param {UiView} view the strip's view or the pane bar's it was dropped on
   * @param {*} rawPayload what's dragged, as the UI describes it
   * @param {*} rawTarget where in the view, as the UI says: { kind: "pane",
   *   beforeTabId }, { kind: "split", groupId }, else the strip's {
   *   beforeGroupId, tabGroup }
   */
  dropDragged(view, rawPayload, rawTarget) {
    // (A link let go on the row, not a tab: link-drops.mjs.)
    if (rawPayload?.link === true) return this.dropLinkOn?.(view, rawTarget);
    const payload = readPayload(rawPayload);
    const source = payload && ownerOf(payload);
    if (!source) return;
    /** @type {DropPlace} */
    let where;
    if (rawTarget?.kind === "pane") {
      where = {
        kind: "pane",
        paneId: this.paneIdForBar(view),
        beforeTabId: String(rawTarget.beforeTabId ?? "") || null,
      };
    } else if (rawTarget?.kind === "split") {
      const split = this.groups.find((g) => g.id === String(rawTarget.groupId) && g.layout.isSplit);
      if (!split || payload.split) return;
      where = { kind: "pane", paneId: split.layout.focusedPaneId, beforeTabId: null };
    } else {
      // (`tabGroup`: the tab group it goes into there, or none.)
      where = {
        kind: "strip",
        beforeGroupId: String(rawTarget?.beforeGroupId ?? "") || null,
        tabGroup: typeof rawTarget?.tabGroup === "string" ? rawTarget.tabGroup : null,
      };
    }
    if (where.kind === "pane" && !where.paneId) return;
    this.moveDragged(source, payload, where);
  },

  /**
   * A dragged tab (or split) let go over this window's strip or a pane bar
   * (`where`): moved here, from wherever it was.
   *
   * @param {MosaicShell} source the Shell of the window it's in
   * @param {DragPayload} payload readPayload's
   * @param {DropPlace} where { kind: "strip", beforeGroupId, tabGroup } or { kind:
   *   "pane", paneId, beforeTabId }
   */
  moveDragged(source, payload, where) {
    if (payload.split && where.kind !== "strip") return;
    // (A whole tab group: within its own strip only.)
    if (payload.tabGroupId)
      return source === this && where.kind === "strip"
        ? this.moveTabGroupBefore?.(payload.tabGroupId, where.beforeGroupId)
        : undefined;
    if (source === this) return this.moveWithin(payload, where);
    if (payload.split) {
      const group = source.groups.find((g) => g.id === payload.groupId);
      if (!group) return;
      return this.adoptGroupFrom(source, group, where.beforeGroupId, where.tabGroup);
    }
    const pinned = Boolean(source.groups.find((g) => g.id === payload.groupId)?.pinned);
    const tab = source.tabs.get(payload.tabId);
    if (!tab) return;
    return this.adoptTabFrom(source, tab, { ...where, pinned });
  },

  /**
   * A tab from another window (Firefox moves it, page and all), put where it
   * was dropped.
   *
   * @param {MosaicShell} source the other window's Shell
   * @param {MosaicTab} tab the tab, as `source` has it
   * @param {DropPlace} where as placeTab's
   */
  adoptTabFrom(source, tab, where) {
    /** @type {MosaicTab|null} */
    let adopted = null;
    this.placing = (/** @type {MosaicTab} */ t) => {
      this.keepTabId(t, tab.id);
      adopted = t;
      this.placeTab(t, where);
    };
    source.wakeToMove(tab);
    try {
      this.gBrowser.adoptTab(tab.gtab, { selectTab: true });
    } finally {
      this.placing = null;
    }
    if (adopted) {
      adopted.volume = tab.volume;
      this.showAfterMove();
    }
  },

  /**
   * A whole split from another window: each of its tabs moved here, and the
   * split made again here as it was.
   *
   * @param {MosaicShell} source the other window's Shell
   * @param {MosaicGroup} group the split's entry there
   * @param {string|null} beforeGroupId the entry it goes in front of; null: at
   *   the strip's end
   * @param {string|null} [tabGroup=null] the id of the tab group it goes into,
   *   if any
   */
  adoptGroupFrom(source, group, beforeGroupId, tabGroup = null) {
    const { tree, zones } = group.layout.toTemplate();
    // (Taken down first: the source's panes lose each tab as it goes, and
    // its split comes apart as they empty.)
    const plan = zones.map((pane) => ({
      tabs: [...pane.tabs],
      active: pane.active,
      sticky: Boolean(source.bars.get(pane.id)?.sticky ?? pane.barSticky),
    }));
    const focusZone = Math.max(
      0,
      zones.findIndex((pane) => pane.id === group.layout.focusedPaneId),
    );
    const { name = null, pinned } = group;
    const moved = new Map(); // old id -> new tab
    const volumes = new Map(); // old id -> its volume
    this.placing = (/** @type {MosaicTab} */ t) => {
      if (!this.adoptingFrom) return;
      this.keepTabId(t, this.adoptingFrom);
      moved.set(this.adoptingFrom, t);
    };
    try {
      for (const pane of plan) {
        for (const id of pane.tabs) {
          const tab = source.tabs.get(id);
          if (!tab) continue;
          volumes.set(id, tab.volume);
          source.wakeToMove(tab);
          this.adoptingFrom = id;
          this.gBrowser.adoptTab(tab.gtab, { selectTab: false });
        }
      }
    } finally {
      this.placing = null;
      this.adoptingFrom = null;
    }
    for (const [id, t] of moved) t.volume = volumes.get(id) ?? t.volume;
    const zoneTabs = plan.map((pane) => pane.tabs.map((id) => moved.get(id)).filter(Boolean));
    if (zoneTabs.some((tabs) => !tabs.length)) {
      // (Not all of it came: each that did gets its own entry.)
      for (const tab of moved.values()) this.insertGroup(this.newGroup(tab.id), beforeGroupId);
      return this.showAfterMove();
    }
    const { layout, zones: panes } = Layout.fromTemplate(tree, (zone) => zoneTabs[zone][0].id, focusZone);
    panes.forEach((pane, zone) => {
      pane.tabs = zoneTabs[zone].map((t) => t.id);
      pane.active = moved.get(plan[zone].active)?.id ?? pane.tabs[0];
      pane.barSticky = plan[zone].sticky;
    });
    // (Its entry keeps its id too, if no window has it now: see keepTabId.)
    const taken = [...Mosaic.shells].some((shell) => shell.groups.some((g) => g.id === group.id));
    const id = taken ? `g${Mosaic.ids.group++}` : group.id;
    const adopted = {
      id,
      layout,
      workspace: this.activeWorkspace,
      pinned: Boolean(pinned),
      tabGroup: !pinned && this.tabGroupOf?.(tabGroup) ? tabGroup : null,
      name,
    };
    this.insertGroup(adopted, beforeGroupId);
    this.activeGroupId = adopted.id;
    return this.showAfterMove();
  },

  /**
   * A tab of this window about to go to another: woken, if it's hibernating
   * (frozen, as its page goes with it, by a window that doesn't know it is),
   * and kept from hibernating again as it goes.
   *
   * @param {MosaicTab} tab
   */
  wakeToMove(tab) {
    this.wakeTab?.(tab);
    if (tab.hiddenAt) tab.hiddenAt = Date.now();
  },

  /**
   * A tab come from another window keeps the id it had there (ids are
   * given out across every window), as it's the same tab: so the strip or pane bar it was dropped on sees it arrive
   * where it was let go, and puts it straight into the space it held open
   * (ui/tab-drag.js).
   *
   * @param {MosaicTab} record the tab, as this window recorded it
   * @param {string} id its id in the window it came from
   */
  keepTabId(record, id) {
    if (record.id === id || this.tabs.has(id)) return;
    this.tabs.delete(record.id);
    record.id = id;
    this.tabs.set(id, record);
  },

  /**
   * A tab (of this window: just recorded) put at `where`.
   *
   * @param {MosaicTab} tab
   * @param {DropPlace} where { kind: "pane", paneId, beforeTabId } or { kind:
   *   "strip", beforeGroupId, pinned, tabGroup }
   */
  placeTab(tab, where) {
    const found = where.kind === "pane" ? this.findPane(where.paneId) : null;
    if (found?.group.layout.isSplit) {
      const { group, pane } = found;
      const at = pane.tabs.indexOf(where.beforeTabId);
      pane.tabs.splice(at === -1 ? pane.tabs.length : at, 0, tab.id);
      pane.active = tab.id;
      group.layout.focusedPaneId = pane.id;
      this.activeGroupId = group.id;
    } else {
      const before = found ? (this.groups[this.groups.indexOf(found.group) + 1]?.id ?? null) : where.beforeGroupId;
      const group = this.newGroup(tab.id);
      group.pinned = !found && Boolean(where.pinned);
      if (!found && !group.pinned && this.tabGroupOf?.(where.tabGroup)) group.tabGroup = where.tabGroup;
      this.insertGroup(group, before);
      this.activeGroupId = group.id;
    }
  },

  /**
   * A move within this window. Reordering a pane's own tabs or the strip's
   * entries just shuffles them; anything else is taken out and put back in.
   *
   * @param {DragPayload} payload readPayload's
   * @param {DropPlace} where { kind: "strip", beforeGroupId, tabGroup } or { kind:
   *   "pane", paneId, beforeTabId }
   */
  moveWithin(payload, where) {
    if (payload.split || (where.kind === "strip" && !this.groupForTab(payload.tabId)?.layout.isSplit)) {
      return this.moveGroupBefore(
        payload.groupId ?? this.groupForTab(payload.tabId)?.id,
        where.beforeGroupId,
        where.tabGroup,
      );
    }
    if (where.kind === "pane") {
      const found = this.findPane(where.paneId);
      if (found?.pane.tabs.includes(payload.tabId)) {
        const { group, pane } = found;
        if (payload.tabId === where.beforeTabId) return undefined;
        pane.tabs.splice(pane.tabs.indexOf(payload.tabId), 1);
        const at = pane.tabs.indexOf(where.beforeTabId);
        pane.tabs.splice(at === -1 ? pane.tabs.length : at, 0, payload.tabId);
        pane.active = payload.tabId;
        group.layout.focusedPaneId = pane.id;
        return this.showAfterMove();
      }
    }
    const tab = this.tabs.get(payload.tabId);
    if (!tab || !this.detachFromLayout(tab.id)) return undefined;
    this.placeTab(tab, where);
    return this.showAfterMove();
  },

  /**
   * Takes a tab out of this window's layout without closing it: its pane or
   * its entry closes up behind it.
   *
   * @param {string} tabId
   * @returns {boolean} false if it's in no entry here
   */
  detachFromLayout(tabId) {
    const group = this.groupForTab(tabId);
    if (!group) return false;
    if (this.preview?.tabId === tabId || this.preview?.groupId === group.id) this.hidePreview();
    const pane = group.layout.removeTab(tabId);
    if (pane.tabs.length === 0) {
      if (group.layout.isSplit) {
        group.layout.remove(pane.id);
        this.dropBar(pane.id);
        this.unsplitIfSingle(group);
      } else {
        this.removeGroup(group);
      }
    }
    return true;
  },

  /**
   * (`tabGroup`: the tab group it's in there, or none; undefined: as it was.)
   *
   * @param {string} groupId
   * @param {string|null} beforeGroupId the entry it goes in front of; null: at
   *   the strip's end
   * @param {string|null} [tabGroup=undefined] a tab group's id
   */
  moveGroupBefore(groupId, beforeGroupId, tabGroup = undefined) {
    const group = this.groups.find((g) => g.id === groupId);
    if (!group) return;
    if (tabGroup !== undefined) {
      const into = !group.pinned && this.tabGroupOf?.(tabGroup) ? tabGroup : null;
      // (In front of its own tab group's label: out of the group, where it is.)
      if (groupId === beforeGroupId && (group.tabGroup ?? null) !== into) {
        group.tabGroup = into;
        this.orderGroups();
        this.activeGroupId = group.id;
        return this.showAfterMove();
      }
      group.tabGroup = into;
    }
    if (groupId === beforeGroupId) return;
    this.groups.splice(this.groups.indexOf(group), 1);
    this.insertGroup(group, beforeGroupId);
    this.activeGroupId = group.id;
    this.showAfterMove();
  },

  /**
   * `group` put in the strip in front of the entry `beforeGroupId` (at its end
   * if there's none), pinned entries kept first and Firefox's order of the tabs
   * made to follow.
   *
   * @param {MosaicGroup} group
   * @param {string|null} beforeGroupId
   */
  insertGroup(group, beforeGroupId) {
    const at = this.groups.findIndex((g) => g.id === beforeGroupId);
    this.groups.splice(at === -1 ? this.groups.length : at, 0, group);
    this.orderGroups();
    this.syncTabOrderSoon();
  },

  /**
   * Firefox's order of the tabs follows the strip's, so extensions see the
   * tabs where they are (a tab's index, "close tabs to the right"...).
   * (Once Firefox is done with whatever moved them: a tab being adopted, say.)
   */
  syncTabOrderSoon() {
    if (this.tabOrderTimer) return;
    this.tabOrderTimer = this.window.setTimeout(() => {
      this.tabOrderTimer = null;
      if (!this.window.closed) this.syncTabOrder();
    }, 0);
  },

  /**
   * Firefox's tabs put in the strip's order now: each one out of place moved
   * after the one before it. The session is saved again if any moved.
   */
  syncTabOrder() {
    const gtabs = this.groups
      .flatMap((g) => g.layout.tabs())
      .map((id) => this.tabs.get(id)?.gtab)
      .filter((gtab) => gtab?.isConnected);
    let moved = false;
    this.syncingTabOrder = true;
    try {
      // (Each after the one before it: only those out of place move. Not
      // past Firefox's own pinned tabs, which it keeps first.)
      for (let i = 1; i < gtabs.length; i++) {
        if (gtabs[i].index > gtabs[i - 1].index || gtabs[i].pinned !== gtabs[i - 1].pinned) continue;
        this.gBrowser.moveTabAfter(gtabs[i], gtabs[i - 1]);
        moved = true;
      }
    } catch (error) {
      console.error("Mosaic Browser: Firefox's order of the tabs", error);
    } finally {
      this.syncingTabOrder = false;
    }
    // (The session keeps each tab by its place in Firefox's order.)
    if (moved) this.saveSessionSoon?.();
  },

  /**
   * Firefox's order changed by something else (an extension's tabs.move): a
   * tab that's an entry of its own goes there in the strip too (before the
   * next tab that's another entry's); anything else goes back as it was.
   *
   * @param {FirefoxTab} gtab Firefox's tab that moved
   */
  followTabMove(gtab) {
    if (this.syncingTabOrder || this.placing) return;
    const tab = this.tabOf?.(gtab);
    const group = tab && this.groupForTab(tab.id);
    if (!group || group.layout.isSplit) return this.syncTabOrderSoon();
    let before = null;
    for (const next of this.gBrowser.tabs) {
      if (next.index <= gtab.index) continue;
      const entry = this.tabOf?.(next) && this.groupForTab(this.tabOf(next).id);
      if (entry && entry !== group) {
        before = entry;
        break;
      }
    }
    this.groups.splice(this.groups.indexOf(group), 1);
    this.insertGroup(group, before?.id ?? null);
    this.applyLayout();
  },

  /**
   * After something's been moved here: the snap layouts' picker closed, the
   * window laid out again, the keyboard where arriving at the tab in front puts
   * it, and the window given the focus if it hasn't it.
   */
  showAfterMove() {
    this.closeSnap({ refocus: false });
    this.applyLayout();
    this.focusArrived();
    if (!this.document.hasFocus()) this.window.focus();
  },

  /**
   * A drag ended outside all our windows: the tab (or split) torn off into a
   * new window there, like Chrome; if it was a window's only entry, the
   * window just moves there.
   *
   * @param {DragPayload} payload readPayload's
   */
  dragEndedOutside(payload) {
    const source = ownerOf(payload);
    if (!source || payload.tabGroupId) return; // (a tab group stays in its window)
    const cursor = Native.cursor();
    if (!cursor) return;
    const scale = source.window.devicePixelRatio || 1;
    const wholeWindow =
      source.groups.length === 1 && (payload.split || !source.groupForTab(payload.tabId)?.layout.isSplit);
    // (Its tab where it was let go: at the window's start, the right in a
    // right-to-left language, where a new window's as wide as this one.)
    const start = rtl()
      ? source.window.innerWidth - GUTTER - (wholeWindow ? source.handleWidth || TAB_WIDTH : TAB_WIDTH)
      : GUTTER;
    const x = Math.round(cursor.x / scale - payload.grab.x - start);
    const y = Math.round(cursor.y / scale - payload.grab.y - GUTTER);
    if (wholeWindow) {
      source.window.moveTo(x, y);
      return;
    }
    if (!payload.split) {
      const tab = source.tabs.get(payload.tabId);
      if (!tab) return;
      source.wakeToMove(tab);
      try {
        const win = source.gBrowser.replaceTabWithWindow(tab.gtab, { screenX: x, screenY: y });
        // (Its volume goes with it: its page keeps it.)
        const volume = tab.volume;
        if (win && volume !== undefined && volume !== 1) {
          win.pbArrival = (/** @type {MosaicShell} */ shell) => {
            Promise.resolve(shell.window.delayedStartupPromise).then(() => {
              const moved = !shell.window.closed && shell.tabOf(shell.gBrowser.selectedTab);
              if (!moved) return;
              moved.volume = volume;
              shell.sendStateSoon();
            });
          };
        }
      } catch (error) {
        console.error("Mosaic Browser: tearing off a tab", error);
      }
      return;
    }
    // A whole split: a new window there, which takes it as it is (and lets
    // its own first, blank tab go).
    const group = source.groups.find((g) => g.id === payload.groupId);
    if (!group) return;
    const win = source.window.OpenBrowserWindow?.();
    if (!win) return;
    win.pbArrival = (/** @type {MosaicShell} */ shell) => {
      shell.window.moveTo(x, y);
      // (Once Firefox has loaded the window's first page into the tab in
      // front: before, that would be one of the split's. It's kept out of
      // sight till then: showWhenReady.)
      return Promise.resolve(shell.window.delayedStartupPromise).then(() => {
        const split = !source.window.closed && source.groups.find((g) => g.id === group.id);
        if (shell.window.closed || !split) return;
        const blank = [...shell.tabs.values()];
        shell.adoptGroupFrom(source, split, null);
        for (const tab of blank) shell.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
      });
    };
  },

  // ---- The lone tab moves the window ----

  /**
   * Whether the lone tab, dragged, is carried by the system as any other tab is
   * (startSystemDrag), rather than the window moving with it: on Linux, while
   * there's another window it could go into. The window's moved by the rest of
   * its strip then. (A pop-up's tab goes into no other, nor another's into it.)
   *
   * @returns {boolean}
   */
  carriesLoneTab() {
    if (!Native.systemDrags || this.popup) return false;
    return [...Mosaic.shells].some(
      (s) => s !== this && !s.popup && !s.window.closed && s.window.windowState !== s.window.STATE_MINIMIZED,
    );
  },

  /**
   * The lone tab is being dragged (the strip saw the pointer go far enough
   * with the button held): the window moves, as when the title bar is
   * dragged (Windows does the moving, from the press still held, so Snap and
   * the rest work as they do there). It's a tab drag too, which another
   * window's tabs can take. (Not on Linux, where no window hears of the pointer
   * while the desktop moves one: carriesLoneTab.)
   */
  moveFromHandle() {
    if (this.groups.length !== 1 || liveDrag()) return;
    const cursor = Native.cursorIn(this.window);
    if (!cursor || !Native.moveWithPress(this.window)) return;
    // (A pop-up's only moved: its page never goes into another window.)
    if (this.popup) return;
    // (Held where the pointer is, on the tab: it may have gone a little past
    // its edge before the move began. It's at the strip's start: the right,
    // in a right-to-left language.)
    const width = this.handleWidth || 1;
    const start = rtl() ? this.window.innerWidth - GUTTER - width : GUTTER;
    const grab = {
      x: Math.round(Math.max(0, Math.min(width - 1, cursor.x - start))),
      y: Math.round(Math.max(0, Math.min(STRIP_HEIGHT - GUTTER - 1, cursor.y - GUTTER))),
    };
    const [group] = this.groups;
    const payload = group.layout.isSplit
      ? { groupId: group.id, tabId: null, split: true, grab }
      : { groupId: group.id, tabId: group.layout.tabs()[0], split: false, grab };
    this.cancelPreviews?.();
    this.beginDrag(this.shellView, payload, { moving: true });
  },

  // ---- The ghost: a copy of the tab following the pointer ----

  /**
   * The copy of the dragged tab shown at the pointer (its popup made the first
   * time), sized for the tab as `rawInfo` has it and for `picture` under it.
   * The pictures of its pages are sent to it as they come: those kept at once,
   * then fresh ones.
   *
   * @param {DrawnTab|null} rawInfo the tab as the UI drew it: its width and height,
   *   where it was grabbed (grab), and what ui/ghost.js draws of it
   * @param {DragPicture|null} picture
   *   dragPicture's
   * @param {DataTransfer|null} [carried=null] the system's drag, to have it for
   *   its picture
   */
  showGhost(rawInfo, picture, carried = null) {
    const info = rawInfo ?? {};
    if (!this.ghostPanel) this.makeGhost();
    this.ghostTurn = (this.ghostTurn ?? 0) + 1;
    const width = Math.max(Number(info.width) || 200, 40) + GHOST_FOOT;
    const card = picture
      ? { width: picture.width + GHOST_CARD_INSET * 2, height: picture.height + GHOST_CARD_INSET * 2 }
      : { width: 0, height: 0 };
    const w = Math.max(width, card.width) + GHOST_PAD * 2;
    const h = (Number(info.height) || 32) + card.height + GHOST_PAD * 2;
    this.ghostGrab = { x: Number(info.grab?.x) || 0, y: Number(info.grab?.y) || 0 };
    this.ghostFrame.style.width = `${w}px`;
    this.ghostFrame.style.height = `${h}px`;
    this.ghostView.webContents.send("ghost:show", { ...info, picture });
    const at = this.ghostPoint();
    if (carried) carried.setDragImage(this.ghostPanel, this.ghostGrab.x + GHOST_PAD, this.ghostGrab.y + GHOST_PAD);
    else if (this.ghostPanel.state !== "open") this.ghostPanel.openPopupAtScreen(at.x, at.y, false);
    else this.ghostPanel.moveTo(at.x, at.y);
    if (picture) {
      const kept = this.keptPictures(picture);
      if (kept.some(Boolean)) this.ghostView.webContents.send("ghost:pictures", kept);
      this.capturePicture(picture).then((images) => this.ghostView.webContents.send("ghost:pictures", images));
    }
  },

  /**
   * Where the ghost's popup goes on the screen (CSS px), for the tab to be
   * under the pointer where it was grabbed. The window's corner if the pointer
   * can't be found.
   *
   * @returns {{ x: number, y: number }}
   */
  ghostPoint() {
    const cursor = Native.cursor();
    const scale = this.window.devicePixelRatio || 1;
    if (!cursor) return { x: this.window.mozInnerScreenX, y: this.window.mozInnerScreenY };
    return {
      x: Math.round(cursor.x / scale - this.ghostGrab.x - GHOST_PAD),
      y: Math.round(cursor.y / scale - this.ghostGrab.y - GHOST_PAD),
    };
  },

  /** The ghost moved to where the pointer is now, if it's showing. */
  moveGhost() {
    if (this.ghostPanel?.state !== "open") return;
    const at = this.ghostPoint();
    this.ghostPanel.moveTo(at.x, at.y);
  },

  /**
   * `turn`: the showing it's for (showGhost counts them); one shown since,
   * for another drag, stays.
   *
   * @param {number} [turn=this.ghostTurn]
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  hideGhost(turn = this.ghostTurn) {
    if (!this.ghostPanel || turn !== this.ghostTurn) return;
    this.ghostView.webContents.send("ghost:hide");
    this.window.setTimeout(() => {
      if (this.ghostTurn === turn) this.ghostPanel?.hidePopup();
    }, 80);
  },

  /**
   * A popup of its own (it can go outside the window), showing ui/ghost.html,
   * never taking the pointer or the keyboard.
   */
  makeGhost() {
    const doc = this.document;
    const panel = doc.createXULElement("panel");
    panel.id = "pb-ghost";
    panel.setAttribute("noautohide", "true");
    panel.setAttribute("consumeoutsideclicks", "false");
    panel.setAttribute("level", "top");
    panel.setAttribute("noautofocus", "true");
    panel.setAttribute("mousethrough", "always");
    panel.setAttribute("tabspecific", "false");
    // (Exactly where it's put, across screens too: not flipped above its
    // place near a screen's bottom, nor kept on one screen.)
    panel.setAttribute("flip", "none");
    if (Native.systemDrags) panel.setAttribute("type", "drag"); // (one the system can carry)
    const view = new UiView(this, "ghost", "ghost.html", { layer: "ghost", full: true, onMessage: () => {} });
    view.frame.classList.remove("pb-full");
    view.frame.style.position = "static";
    view.frame.style.pointerEvents = "none";
    panel.appendChild(view.frame);
    (doc.getElementById("mainPopupSet") ?? doc.documentElement).appendChild(panel);
    this.ghostPanel = panel;
    this.ghostView = view;
    this.ghostFrame = view.frame;
  },

  /**
   * For the copy of a dragged tab (or split): the shape of its page, `width`
   * px across, with the rects of its panes...
   *
   * @param {DragPayload} payload readPayload's
   * @param {number} width px
   * @returns {DragPicture|null} each of
   *   panes: { x, y, width, height, tabId }; null if this window hasn't what's
   *   dragged
   */
  dragPicture(payload, width) {
    const group = payload.split ? this.groups.find((g) => g.id === payload.groupId) : null;
    const tab = group ? null : this.tabs.get(payload.tabId);
    if (!group && !tab) return null;
    const area = this.pageArea();
    const height = Math.round(Math.min(width * (area.height / Math.max(1, area.width)), width * 0.75));
    const panes = group
      ? group.layout
          .compute({ x: 0, y: 0, width, height }, 4, null, rtl())
          .panes.map((p) => ({ ...p.rect, tabId: p.tabId }))
      : [{ x: 0, y: 0, width, height, tabId: tab.id }];
    return { width, height, panes };
  },

  /**
   * ...the last pictures taken of those pages (a tab's card took one), to
   * show at once...
   *
   * @param {DragPicture} picture
   *   dragPicture's
   * @returns {(string|null)[]} a picture (a data: URL) for each pane, null
   *   where there's none
   */
  keptPictures(picture) {
    return picture.panes.map(
      (p) => (ownerOf({ tabId: p.tabId, grab: {} }) ?? this).tabs.get(p.tabId)?.thumbnail ?? null,
    );
  },

  /**
   * ...and pictures of them now.
   *
   * @param {DragPicture} picture
   *   dragPicture's
   * @returns {Promise<(string|null)[]>} a picture (a data: URL) for each pane,
   *   null where there's none
   */
  capturePicture(picture) {
    return Promise.all(
      picture.panes.map(async (p) => {
        const owner = ownerOf({ tabId: p.tabId, grab: {} }) ?? this;
        const tab = owner.tabs.get(p.tabId);
        return tab ? owner.thumbnail(tab) : null;
      }),
    );
  },
};
