// @ts-check
/**
 * @file
 * A link dragged out of a page (or anything else that carries one: a
 * bookmark, a shortcut on the new tab page, another program's link) and let
 * go: near the edge of a page, a
 * new pane on that side of it, as a tab dragged there makes (the same
 * preview: moving.mjs, showDropZone); on the tab strip or a pane's row of
 * tabs, a new tab there, where it's let go (the row shows the space, as for
 * a tab: ui/tab-drag.js). Elsewhere on a page, it does what it did: the
 * page takes it (a field, its own drag and drop), or Firefox opens it there.
 *
 * Each opens in the sandbox of the page it was dragged out of (one from
 * outside a page: the sandbox of the page beside it, or the window's new
 * tabs'), loaded as Firefox's own tab strip loads a dropped link: with the
 * drag's triggering principal and policy container. Where the page under
 * the pointer takes the drag itself (its process says so: MosaicPageChild,
 * dragOver), nothing's offered: at an edge, only where something of its own
 * there takes it (a field, a list), not the page as a whole, as a page
 * taking a picture let go anywhere on it does. Where an edge is offered,
 * the window takes the drag there (an unseen band over the page:
 * placeLinkCatcher), since a page can refuse a link dropped on it, its own
 * always, and then nothing would be let go at all. (Part of a window's
 * Shell: shell.mjs.)
 */
import { FRAME, STRIP_HEIGHT } from "./common.mjs";

const { Native } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Native.sys.mjs");

/** @type {{ dragService: nsIDragService }} */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineLazyGetter(lazy, "dragService", () =>
  Cc["@mozilla.org/widget/dragservice;1"].getService(Ci.nsIDragService),
);

// Near which edges of a page a link splits it: within EDGE of the way
// across (or down), and not within TOP px of its top (in a split, BAR: its
// pane's bar comes down there), where it would only ever be let go on the
// way to the strip. The middle stays the page's.
const EDGE = 0.22;
const TOP = 24;
const BAR = 84;
const HIDE_AFTER = 250; // ms with no drag over a page before its preview goes (the drag left, or was let go elsewhere)
const KEPT = 3000; // ms a drop's link is kept for the row it was let go on to ask for it
const LINK_TYPES = ["text/x-moz-url", "text/uri-list"];

/**
 * Whether a drag carries a link to open (not files, which Firefox opens its
 * own way, nor our own tabs).
 *
 * @param {DataTransfer|null} transfer
 * @returns {boolean}
 */
function carriesLink(transfer) {
  const types = transfer ? [...transfer.types] : [];
  return (
    LINK_TYPES.some((type) => types.includes(type)) &&
    !types.includes("Files") &&
    !types.includes("application/x-moz-tabbrowser-tab")
  );
}

/**
 * What a window's Shell does of links dragged into it: these are added to its
 * methods (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Watching ----

  /**
   * Links dragged over this window's pages watched: their edges offered,
   * and a drop there taken. (Once, as the window starts.) The page's own
   * listeners come first: a drop it takes is its own.
   */
  watchLinkDrops() {
    if (this.linkDrops) return;
    this.linkDrops = { zone: null, takes: null, hideTimer: null, taken: null, dropped: null };
    this.window.addEventListener("dragover", (event) => this.linkDragOver(event));
    this.window.addEventListener("drop", (event) => this.linkDropOnPage(event));
    // A page's process handing a link dropped on it back to be opened there:
    // not one just opened beside it (that page's process sees the drop too).
    const Browser = this.window.customElements.get("browser");
    if (Browser && !Browser.prototype.pbDropLinks) {
      const dropLinks = Browser.prototype.dropLinks;
      Browser.prototype.pbDropLinks = true;
      Browser.prototype.dropLinks = function (/** @type {*[]} */ ...args) {
        const shell = this.documentGlobal?.pbShell;
        const taken = shell?.linkDrops?.taken;
        if (taken && taken.browser === this && Date.now() - taken.at < KEPT) return true;
        // (In a split's pane: a new tab in it, not the page replaced.)
        if (shell?.openDroppedInPane?.(this, args[0], args[1])) return true;
        return dropLinks.apply(this, args);
      };
    }
  },

  /**
   * A row of tabs (the strip's view, or a pane's bar) watched for links let
   * go on it: the link, its principal and its sandbox kept for a moment, for
   * the row's own drop (ui/tab-drag.js) to ask for (dropLinkOn). The row
   * says where; this alone can read the drag.
   *
   * @param {UiView} view the UiView
   */
  watchLinkRow(view) {
    view.onLoad(() => {
      view.frame.contentDocument?.addEventListener(
        "drop",
        (event) => {
          if (!event.isTrusted || !carriesLink(event.dataTransfer)) return;
          const link = this.readDroppedLink(event);
          if (link) this.linkDrops.dropped = { ...link, view, at: Date.now() };
        },
        true,
      );
    });
  },

  /**
   * Whether the page under a drag takes it itself, as its process last said
   * (MosaicPageParent): a field, or the page's own drag and drop. The edge
   * offered goes where something of the page's own there takes it (`own`);
   * a split's middle, where the page takes it at all.
   *
   * @param {FirefoxBrowser} browser the page's <browser>
   * @param {boolean} takes the page takes it, anywhere on it as well
   * @param {boolean} [own=takes] something there of the page's own takes it
   */
  noteDragTakes(browser, takes, own = takes) {
    if (!this.linkDrops) return;
    this.linkDrops.takes = { browser, takes: Boolean(takes), own: Boolean(own), at: Date.now() };
    const zone = this.linkDrops.zone;
    if (zone?.browser === browser && (zone.side === "middle" ? takes : own)) this.hideLinkZone();
  },

  // ---- Over a page ----

  /**
   * A drag over the window: over a page with a link, the edge it's near
   * offered (or not, in the middle, or where the page takes it).
   *
   * @param {DragEvent} event
   */
  linkDragOver(event) {
    if (!event.isTrusted || !carriesLink(event.dataTransfer)) return;
    // (Over the edge's catcher, the page sees nothing: what it said last, just
    // before, stands. Said late, after the edge was offered, it's heard there.)
    const catching = Boolean(this.linkDrops.catcher) && event.target === this.linkDrops.catcher;
    const found = this.linkPageAt(event);
    const open = found && !event.defaultPrevented;
    const edge =
      open && !this.pageTakesDrag(found.browser, event) ? this.linkZoneAt(found.pane, found.x, found.y) : null;
    const zone =
      edge ??
      (open && !catching && !this.pageTakesDrag(found.browser, event, { anywhere: true })
        ? this.linkMiddleAt(found)
        : null);
    if (!zone) return this.hideLinkZone();
    this.linkDrops.zone = { ...zone, browser: found.browser };
    this.showDropZone(zone);
    // (The middle stays the page's: it hands the link back, dropLinks.)
    if (zone.side === "middle") {
      if (this.linkDrops.catcher) this.linkDrops.catcher.hidden = true;
      this.hideLinkZoneSoon();
      return undefined;
    }
    this.placeLinkCatcher(found.pane, zone);
    // (Over the catcher, or a page of ours, in the browser's own process: let
    // go here, it's ours to take. Over another page, it's the page's say until
    // the catcher's under the pointer, a moment later.)
    if (catching || !found.browser.isRemoteBrowser) {
      event.preventDefault();
      event.dataTransfer.dropEffect = "link";
    }
    this.hideLinkZoneSoon();
  },

  /**
   * The band along `zone`'s edge of `pane`'s page (where linkZoneAt offers
   * that side) taken by the window while the preview shows: an unseen
   * element over the page, so a drag there is the window's (a page can
   * refuse a link dropped on it, and then nothing would be let go at all:
   * its own link, always).
   *
   * @param {ComputedPane} pane the pane as laid out
   * @param {{ side: PageSide }} zone
   */
  placeLinkCatcher(pane, zone) {
    const found = this.findPane(pane.id);
    if (!found) return;
    if (!this.linkDrops.catcher) {
      const catcher = this.document.createElementNS("http://www.w3.org/1999/xhtml", "div");
      catcher.id = "pb-link-catcher";
      catcher.hidden = true;
      this.viewHost.appendChild(catcher);
      this.linkDrops.catcher = catcher;
    }
    const split = found.group.layout.isSplit;
    const page = this.pageBounds(pane, split ? FRAME : 0);
    const top = page.y + (split ? BAR : TOP);
    const height = page.y + page.height - top;
    const across = Math.round(page.width * EDGE);
    const down = Math.round(height * EDGE);
    const band = /** @type {Partial<Record<PageSide, Rect>>} */ ({
      left: { x: page.x, y: top, width: across, height },
      right: { x: page.x + page.width - across, y: top, width: across, height },
      top: { x: page.x, y: top, width: page.width, height: down },
      bottom: { x: page.x, y: top + height - down, width: page.width, height: down },
    })[zone.side];
    if (!band) return;
    Object.assign(this.linkDrops.catcher.style, {
      left: band.x + "px",
      top: band.y + "px",
      width: band.width + "px",
      height: band.height + "px",
    });
    this.linkDrops.catcher.hidden = false;
  },

  /**
   * A drop on a page: at an edge it offered, a new pane there with the link.
   *
   * @param {DragEvent} event
   */
  linkDropOnPage(event) {
    const zone = this.linkDrops?.zone;
    const catching = Boolean(this.linkDrops?.catcher) && event.target === this.linkDrops.catcher;
    this.hideLinkZone();
    if (!zone || !event.isTrusted || event.defaultPrevented || !carriesLink(event.dataTransfer)) return;
    const found = this.linkPageAt(event);
    if (
      !found ||
      found.browser !== zone.browser ||
      (!catching && this.pageTakesDrag(found.browser, event, { anywhere: zone.side === "middle" }))
    )
      return;
    const link = this.readDroppedLink(event);
    if (!link) return;
    // In a split pane's middle, the page's to hand back (dropLinks): which
    // sandbox it came from kept for that, which the page can't say.
    if (zone.side === "middle") {
      this.linkDrops.middle = { browser: found.browser, userContextId: link.userContextId, at: Date.now() };
      return;
    }
    // (Not opened in the page as well: neither by the <browser> itself, for
    // a page of ours, nor by the page's process handing it back: dropLinks.)
    event.preventDefault();
    this.linkDrops.taken = { browser: found.browser, at: Date.now() };
    this.splitWithLink(zone, link);
  },

  /**
   * The pane and page under a drag, and where in the window (px).
   *
   * @param {DragEvent} event
   * @returns {{ pane: ComputedPane, browser: FirefoxBrowser, x: number, y: number }|null}
   */
  linkPageAt(event) {
    if (this.popup) return null;
    const x = event.screenX - this.window.mozInnerScreenX;
    const y = event.screenY - this.window.mozInnerScreenY;
    if (y < STRIP_HEIGHT) return null;
    const pane = this.geometry?.panes.find(
      ({ rect: r }) => x >= r.x && x < r.x + r.width && y >= r.y && y < r.y + r.height,
    );
    const tab = pane && this.tabs.get(pane.tabId);
    const browser = tab?.gtab.linkedBrowser;
    if (!browser) return null;
    return { pane, browser, x, y };
  },

  /**
   * Whether the page takes this drag itself, as its process last said (a
   * page of ours: as it stands, from the event): a field under it, or
   * something of the page's own there with its own drag and drop
   * (`anywhere`: the page as a whole too, as one taking a picture let go
   * anywhere on it does).
   *
   * @param {FirefoxBrowser} browser
   * @param {DragEvent} event
   * @param {object} [options]
   * @param {boolean} [options.anywhere=false]
   * @returns {boolean}
   */
  pageTakesDrag(browser, event, { anywhere = false } = {}) {
    if (!browser.isRemoteBrowser) {
      let el = /** @type {*} */ (event.originalTarget);
      if (el?.nodeType === 3) el = el.parentElement;
      return Boolean(el?.closest?.("input, textarea, select") || el?.isContentEditable);
    }
    const said = this.linkDrops.takes;
    return Boolean(
      said && said.browser === browser && (anywhere ? said.takes : said.own) && Date.now() - said.at < 1000,
    );
  },

  /**
   * Where a link dragged to (x, y), over `pane`'s page, would split it:
   * { paneId, side }, the edge it's within EDGE of (the nearest, at a
   * corner); null in the middle, at the page's top, or where there's no
   * room for another pane.
   *
   * @param {ComputedPane} pane the pane as laid out
   * @param {number} x px, in the window
   * @param {number} y px, in the window
   * @returns {PageZone|null}
   */
  linkZoneAt(pane, x, y) {
    const found = this.findPane(pane.id);
    if (!found) return null;
    const split = found.group.layout.isSplit;
    const page = this.pageBounds(pane, split ? FRAME : 0);
    const top = page.y + (split ? BAR : TOP);
    const height = page.y + page.height - top;
    if (page.width <= 0 || height <= 0 || x < page.x || x >= page.x + page.width || y < top || y >= top + height)
      return null;
    const across = (x - page.x) / page.width;
    const down = (y - top) / height;
    const far = { left: across, right: 1 - across, top: down, bottom: 1 - down };
    const side = /** @type {(keyof typeof far)[]} */ (Object.keys(far)).sort((a, b) => far[a] - far[b])[0];
    if (far[side] > EDGE) return null;
    if (!this.roomToSplit(found.group, pane.id, side === "left" || side === "right" ? "row" : "column")) return null;
    return { paneId: pane.id, side };
  },

  /**
   * In a split, the middle of a pane's page (below its bar, away from the
   * edges linkZoneAt offers): a link let go there is a new tab in that pane
   * (the page hands it back: openDroppedInPane), so the whole page is shown
   * as where it goes. Not a link dragged out of that same page, which it
   * won't take.
   *
   * @param {{ pane: ComputedPane, browser: FirefoxBrowser, x: number, y: number }} found
   *   linkPageAt's
   * @returns {PageZone|null} side 'middle'
   */
  linkMiddleAt(found) {
    const there = this.findPane(found.pane.id);
    if (!there?.group.layout.isSplit) return null;
    const page = this.pageBounds(found.pane, FRAME);
    if (found.x < page.x || found.x >= page.x + page.width || found.y < page.y + BAR || found.y >= page.y + page.height)
      return null;
    const source = lazy.dragService.getCurrentSession(/** @type {*} */ (this.window))?.sourceWindowContext
      ?.browsingContext?.top?.embedderElement;
    if (source === found.browser) return null;
    return { paneId: found.pane.id, side: "middle" };
  },

  /**
   * Links a page hands back to be opened in it (dropped in its middle, and it
   * didn't take them): in a split's pane, the first a new tab in that pane,
   * right after the page, in the sandbox it was dragged out of if the drop
   * said (else the page's). Not in a split: false, and the page opens it, as
   * Firefox does.
   *
   * @param {FirefoxBrowser} browser the page's <browser>
   * @param {string[]} raw Firefox's: url, name and type of each in turn
   * @param {nsIPrincipal} principal
   * @returns {boolean} whether it was opened here
   */
  openDroppedInPane(browser, raw, principal) {
    try {
      const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
      const group = tab && this.groupForTab(tab.id);
      if (!group?.layout.isSplit) return false;
      const pane = group.layout.paneForTab(tab.id);
      const url = Array.isArray(raw) ? String(raw[0] ?? "") : "";
      if (!pane || !url) return false;
      const from = this.linkDrops?.middle;
      this.linkDrops.middle = null;
      const userContextId =
        from && from.browser === browser && Date.now() - from.at < KEPT && from.userContextId !== null
          ? from.userContextId
          : Number(tab.gtab.getAttribute("usercontextid")) || 0;
      const next = pane.tabs[pane.tabs.indexOf(tab.id) + 1] ?? null;
      this.openTab(url, {
        userContextId,
        triggeringPrincipal: principal ?? Services.scriptSecurityManager.createNullPrincipal({ userContextId }),
        policyContainer: null,
        place: (t) => this.placeTab(t, { kind: "pane", paneId: pane.id, beforeTabId: next }),
      });
      this.showAfterMove();
      return true;
    } catch (error) {
      console.error("Mosaic Browser: a link dropped in a pane", error);
      return false;
    }
  },

  /** The preview gone in a moment, unless there's another drag over a page (or it rests there). */
  hideLinkZoneSoon() {
    clearTimeout(this.linkDrops.hideTimer);
    this.linkDrops.hideTimer = setTimeout(
      () => (Native.dragRestsOver(this.window) ? this.hideLinkZoneSoon() : this.hideLinkZone()),
      HIDE_AFTER,
    );
  },

  /** The preview taken away, and the edge's catcher, if they're there. */
  hideLinkZone() {
    if (this.linkDrops?.catcher) this.linkDrops.catcher.hidden = true;
    if (!this.linkDrops?.zone) return;
    clearTimeout(this.linkDrops.hideTimer);
    this.linkDrops.zone = null;
    this.showDropZone(null);
  },

  // ---- Opening ----

  /**
   * A dropped link, as Firefox's own strip reads one: its address (the first,
   * if there are several; never javascript: or data:), the drag's principal
   * and policy container, and the sandbox it was dragged out of (none: 0).
   *
   * @param {DragEvent} event
   * @returns {DroppedLink|null}
   */
  readDroppedLink(event) {
    try {
      const handler = Services.droppedLinkHandler;
      const [link] = handler.dropLinks(event, true);
      if (!link?.url) return null;
      const principal = handler.getTriggeringPrincipal(event);
      const policyContainer = handler.getPolicyContainer(event);
      // (The page it came from, if it was one of this browser's: its sandbox.)
      const source = lazy.dragService.getCurrentSession(/** @type {*} */ (this.window))?.sourceWindowContext
        ?.browsingContext?.top?.embedderElement;
      const userContextId = source?.localName === "browser" ? Number(source.getAttribute("usercontextid")) || 0 : null;
      // (From a page of ours, the new tab page's shortcuts, its principal
      // the browser's own: a web address alone, as a shortcut opens.)
      if (
        source?.localName === "browser" &&
        !(/** @type {FirefoxBrowser} */ (source).isRemoteBrowser) &&
        !/^https?:/i.test(String(link.url))
      )
        return null;
      return { url: String(link.url), principal, policyContainer, userContextId };
    } catch (error) {
      console.error("Mosaic Browser: a dropped link", error);
      return null;
    }
  },

  /**
   * The link in a new pane at `zone`'s side of its pane (none dragged from a
   * page: in the sandbox of the page beside it).
   *
   * @param {PageZone} zone
   * @param {DroppedLink} link
   */
  splitWithLink(zone, link) {
    const found = this.findPane(zone.paneId);
    if (!found) return;
    const { group, pane } = found;
    const beside = this.tabs.get(pane.active);
    const dir = zone.side === "left" || zone.side === "right" ? "row" : "column";
    const before = zone.side === "left" || zone.side === "top";
    const room = this.roomToSplit(group, pane.id, dir);
    let entry = group;
    this.openTab(link.url, {
      userContextId:
        link.userContextId ?? (beside ? Number(beside.gtab.getAttribute("usercontextid")) || 0 : undefined),
      triggeringPrincipal: link.principal,
      policyContainer: link.policyContainer,
      place: (t) =>
        room
          ? group.layout.split(pane.id, dir, t.id, { before })
          : (entry = this.tabBeside(group, pane, t, beside?.id)),
    });
    this.activeGroupId = entry.id;
    this.showAfterMove();
  },

  /**
   * A link let go on a row of tabs (`view`: the strip's, or a pane's bar),
   * at `rawTarget` as the row says (as for a tab: moving.mjs, dropDragged):
   * a new tab there, in front, in the sandbox it was dragged out of (none:
   * the pane's, or the window's new tabs').
   *
   * @param {UiView} view
   * @param {*} rawTarget
   */
  dropLinkOn(view, rawTarget) {
    const link = this.linkDrops?.dropped;
    this.linkDrops.dropped = null;
    if (!link || link.view !== view || Date.now() - link.at > KEPT) return;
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
      if (!split) return;
      where = { kind: "pane", paneId: split.layout.focusedPaneId, beforeTabId: null };
    } else {
      where = {
        kind: "strip",
        beforeGroupId: String(rawTarget?.beforeGroupId ?? "") || null,
        tabGroup: typeof rawTarget?.tabGroup === "string" ? rawTarget.tabGroup : null,
      };
    }
    if (where.kind === "pane" && !this.findPane(where.paneId)) return;
    const paneTab = where.kind === "pane" ? this.tabs.get(this.findPane(where.paneId).pane.active) : null;
    this.openTab(link.url, {
      userContextId:
        link.userContextId ?? (paneTab ? Number(paneTab.gtab.getAttribute("usercontextid")) || 0 : undefined),
      triggeringPrincipal: link.principal,
      policyContainer: link.policyContainer,
      place: (t) => this.placeTab(t, where),
    });
    this.showAfterMove();
  },
};
