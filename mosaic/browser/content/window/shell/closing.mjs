// @ts-check
/**
 * @file
 * Closing what the user asked to close: a tab, a pane or a whole split (a
 * pane sliding away as it goes), several at once (the tab menu, the
 * palette), the window; a page with unsaved work is asked first. And the
 * tab closed last opened again beside the one in front (Ctrl+Shift+T;
 * windows closed and saved sessions: ../sessions.mjs). (Part of a window's
 * Shell: ../shell.mjs.)
 */
import { Mosaic, NEW_TAB_URL } from "../common.mjs";

/**
 * This part of a window's Shell: its methods, added to the Shell's own
 * (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Closing ----

  /**
   * Closing tabs the user asked to close (a tab's ×, a middle click,
   * Ctrl+W, its menu, a whole split or pane). Firefox asks a page with
   * unsaved work first ("Leave page?") and keeps it if the user stays; the
   * others close at once. Each goes from our strip as Firefox closes it
   * (onTabClose).
   *
   * @param {(MosaicTab|undefined)[]} tabs those that aren't there (undefined)
   *   are left out
   */
  askToClose(tabs) {
    tabs = tabs.filter(Boolean);
    if (!tabs.length) return;
    const pane = this.paneClosing(tabs);
    if (pane) {
      this.leavePane(pane, tabs).catch((error) => console.error("Mosaic Browser: closing a pane", error));
      return;
    }
    const gtabs = tabs.map((t) => t.gtab);
    if (gtabs.length === 1) this.gBrowser.removeTab(gtabs[0], { animate: false });
    else this.gBrowser.removeTabs(gtabs, { animate: false });
  },

  /**
   * The pane of the split showing that closing `tabs` closes (they're all
   * of its tabs), if it's there to be seen going; null otherwise.
   *
   * @param {MosaicTab[]} tabs
   * @returns {Pane|null}
   */
  paneClosing(tabs) {
    const group = this.activeGroup();
    if (!tabs.length || !group?.layout.isSplit || !this.shown || this.fullscreenBrowser()) return null;
    const pane = group.layout.paneForTab(tabs[0].id);
    if (!pane || pane.tabs.length !== tabs.length || !tabs.every((t) => pane.tabs.includes(t.id))) return null;
    return pane;
  },

  /**
   * A pane closing (paneClosing) goes in motion: a page with unsaved work is
   * asked first, as Firefox asks, and the pane stays if the user stays. Then
   * it's out of the layout at once, the others uncovered into its place,
   * while its page slides out the way a new one would have come in, fading
   * (paneMotionFor); Firefox closes its tabs once it's gone (endLeaving).
   *
   * @param {Pane} pane
   * @param {MosaicTab[]} tabs all its tabs
   */
  async leavePane(pane, tabs) {
    const gtabs = tabs.map((t) => t.gtab);
    if (gtabs.some((g) => g.linkedBrowser?.isRemoteBrowser && g.linkedBrowser.hasBeforeUnload)) {
      if (await this.gBrowser.runBeforeUnloadForTabs(gtabs)) return;
      // (If anything's changed meanwhile, they just close.)
      if (this.window.closed || this.paneClosing(tabs.filter((t) => this.tabs.get(t.id) === t)) !== pane) {
        const still = gtabs.filter((g) => g.isConnected && !g.closing);
        if (still.length) this.gBrowser.removeTabs(still, { animate: false, skipPermitUnload: true });
        return;
      }
    }
    const shown = this.tabs.get(pane.active);
    const place = this.geometry.panes.find((p) => p.id === pane.id);
    const panel = shown?.gtab.linkedPanel && this.document.getElementById(shown.gtab.linkedPanel);
    const bar = this.bars.get(pane.id) ?? null;
    /** @type {LeavingPane|null} */
    const leaving = place &&
      panel && { gtab: shown.gtab, paneId: pane.id, rect: place.rect, page: this.panelRect(panel), bar };
    const keyboard = bar?.view.isFocused() || this.document.activeElement === shown?.gtab.linkedBrowser;
    if (leaving) {
      // (Its bar goes with it, rather than at once; neither takes clicks as
      // they go.)
      panel.style.pointerEvents = "none";
      if (bar) {
        this.bars.delete(pane.id);
        for (const timer of [bar.hideTimer, bar.animation, bar.hangTimer]) this.window.clearTimeout(timer);
        bar.view.frame.style.pointerEvents = "none";
      }
    }
    for (const tab of tabs) this.forgetTab(tab);
    this.leavingPane = leaving;
    try {
      this.applyLayout();
    } finally {
      this.leavingPane = null;
    }
    if (keyboard) this.focusArrived();
    // Its tabs out of sight close now; the one in sight once it's gone (or
    // now, if it can't be seen going after all).
    const inMotion = Boolean(leaving && this.paneMotion?.leaving.some((l) => l.gtab === leaving.gtab));
    if (leaving?.bar && !inMotion) leaving.bar.view.destroy();
    const going = inMotion ? gtabs.filter((g) => g !== leaving.gtab) : gtabs;
    if (going.length) this.gBrowser.removeTabs(going, { animate: false, skipPermitUnload: true });
  },

  /**
   * Where a page's panel is (placePage put it).
   *
   * @param {HTMLElement} panel
   * @returns {Rect} px, in
   *   the window
   */
  panelRect(panel) {
    const s = panel.style;
    return {
      x: parseFloat(s.left) || 0,
      y: parseFloat(s.top) || 0,
      width: parseFloat(s.width) || 0,
      height: parseFloat(s.height) || 0,
    };
  },

  /**
   * Panes that left in `motion` (leavePane), gone now: Firefox closes their
   * tabs, and their bars go.
   *
   * @param {PaneMotion|null} motion a pane motion (paneMotionFor); none: nothing
   *   happens
   */
  endLeaving(motion) {
    for (const leaving of motion?.leaving ?? []) {
      leaving.bar?.view.destroy();
      if (leaving.gtab.isConnected && !leaving.gtab.closing) {
        this.gBrowser.removeTab(leaving.gtab, { animate: false, skipPermitUnload: true });
      }
    }
  },

  /**
   * Closes what `close` closes, for a press in our UI: if another tab's in
   * front after it, the keyboard goes where arriving there puts it.
   *
   * @param {() => void} close
   */
  closeFromUi(close) {
    const before = this.focusedTab();
    close();
    if (this.window.closed || this.groups.length === 0) return;
    if (this.focusedTab() !== before) this.focusArrived();
  },

  // ---- Closing several at once (the tab menu, the palette) ----
  // Pinned entries are never closed this way, nor the tabs of a pinned split.

  /**
   * "Close all tabs" for the window: without pinned entries, the window
   * closes (as by its ×: a page with unsaved work is asked first), not to
   * come back with the browser; with them, everything else closes and the
   * rightmost pinned one shows. With other workspaces' tabs, only the
   * workspace in front's close (a new tab page left in it).
   */
  closeAllTabs() {
    const strip = this.stripGroups();
    const pinned = strip.filter((g) => g.pinned);
    if (!pinned.length && strip.length === this.groups.length) {
      this.forgetOnClose = true;
      return this.closeWindow();
    }
    if (pinned.length) this.activateGroup(pinned.at(-1).id);
    this.askToClose(strip.filter((g) => !g.pinned).flatMap((g) => g.layout.tabs().map((id) => this.tabs.get(id))));
  },

  /**
   * Whether "Close all tabs" has anything to do: with pinned entries in the
   * strip, some that aren't; with none, more than one tab, or other workspaces'
   * besides.
   *
   * @returns {boolean}
   */
  canCloseAll() {
    const strip = this.stripGroups();
    return strip.some((g) => g.pinned)
      ? strip.some((g) => !g.pinned)
      : strip.length < this.groups.length || this.tabs.size > 1;
  },

  /**
   * What the tab menu for `subject` would close, by what's chosen: { all,
   * others, left, right }, each a list of tabs. For an entry in the strip
   * (`groupId`), the strip's entries; for a tab in a split's pane (`tabId`),
   * that pane's row of tabs.
   *
   * @param {{ groupId?: string, tabId?: string }} subject
   * @returns {Record<string, MosaicTab[]>}
   */
  closableFrom(subject) {
    /** @type {Record<string, MosaicTab[]>} */
    const none = { all: [], others: [], left: [], right: [] };
    const tabsOf = (/** @type {MosaicGroup[]} */ groups) =>
      groups.filter((g) => !g.pinned).flatMap((g) => g.layout.tabs().map((id) => this.tabs.get(id)));
    if (subject.groupId) {
      const strip = this.stripGroups();
      const at = strip.findIndex((g) => g.id === subject.groupId);
      if (at === -1) return none;
      return {
        all: tabsOf(strip),
        others: tabsOf(strip.filter((_g, i) => i !== at)),
        left: tabsOf(strip.slice(0, at)),
        right: tabsOf(strip.slice(at + 1)),
      };
    }
    const group = this.groupForTab(subject.tabId);
    const pane = group?.layout.paneForTab(subject.tabId);
    if (!pane || group.pinned) return none;
    const at = pane.tabs.indexOf(subject.tabId);
    const tabs = (/** @type {string[]} */ ids) => ids.map((id) => this.tabs.get(id));
    return {
      all: tabs(pane.tabs),
      others: tabs(pane.tabs.filter((id) => id !== subject.tabId)),
      left: tabs(pane.tabs.slice(0, at)),
      right: tabs(pane.tabs.slice(at + 1)),
    };
  },

  /**
   * Close other tabs, or those to the left or right of `subject`; or all of
   * a pane's ('all', from one of its tabs). If what's showing goes, the tab
   * the menu was for shows instead.
   *
   * @param {{ groupId?: string, tabId?: string }} subject what the menu was for
   *   (closableFrom)
   * @param {string} which 'others', 'left', 'right' or 'all'
   */
  closeFrom(subject, which) {
    const tabs = this.closableFrom(subject)[which] ?? [];
    if (!tabs.length) return;
    if (subject.groupId) {
      if (which === "others" || tabs.some((t) => this.groupForTab(t.id)?.id === this.activeGroupId))
        this.activateGroup(subject.groupId);
    } else if (which !== "all") {
      const group = this.groupForTab(subject.tabId);
      const pane = group.layout.paneForTab(subject.tabId);
      if (which === "others" || tabs.some((t) => t.id === pane.active))
        this.activateTabInPane(group, pane, subject.tabId);
    }
    this.askToClose(tabs);
  },

  /**
   * Entry `groupId`'s tabs closed, all of them (every pane's, of a split), as
   * askToClose closes.
   *
   * @param {string} groupId
   */
  askToCloseGroup(groupId) {
    const group = this.groups.find((g) => g.id === groupId);
    if (group) this.askToClose(group.layout.tabs().map((id) => this.tabs.get(id)));
  },

  /**
   * Pane `paneId`'s tabs closed, and the pane with them (the focused pane's,
   * left out), as askToClose closes. Only a split's pane.
   *
   * @param {string} [paneId]
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  askToClosePane(paneId = this.activeGroup()?.layout.focusedPaneId) {
    const found = this.findPane(paneId);
    if (found?.group.layout.isSplit) this.askToClose(found.pane.tabs.map((id) => this.tabs.get(id)));
  },

  /**
   * The window closes (Firefox asks pages with unsaved work first). After
   * "Close all tabs", it's not kept for the browser's next start.
   */
  closeWindow() {
    const w = this.window;
    // (Only once Firefox agrees: a page kept by "Stay on page", or the quit
    // held for downloads, leaves the window open and kept as it was.)
    /** @type {nsISupportsPRBool|null} */
    let asked = null; // (the last window's question whether the browser can quit)
    const watch = {
      observe: (/** @type {nsISupports} */ subject) =>
        (asked = subject instanceof Ci.nsISupportsPRBool ? subject : null),
    };
    Services.obs.addObserver(watch, "quit-application-requested");
    let closing = true;
    try {
      if (typeof w.WindowIsClosing === "function") closing = w.WindowIsClosing();
    } finally {
      Services.obs.removeObserver(watch, "quit-application-requested");
    }
    if (!closing) {
      if (this.forgetOnClose && asked?.data) this.forgetIfQuit();
      this.forgetOnClose = false;
      return;
    }
    if (this.forgetOnClose) {
      try {
        w.SessionStore.maybeDontRestoreTabs(w);
      } catch {}
    }
    w.close();
  },

  /**
   * After "Close all tabs" held up by the downloads question: if the browser
   * quits after all ("Quit anyway"), the window's still not kept for its
   * next start; unless it's used again first (a tab opened or shown).
   */
  forgetIfQuit() {
    const w = this.window;
    const strip = this.gBrowser.tabContainer;
    const stop = () => {
      Services.obs.removeObserver(granted, "quit-application-granted");
      for (const event of ["TabOpen", "TabSelect"]) strip.removeEventListener(event, stop);
      w.removeEventListener("unload", stop);
    };
    const granted = {
      observe: () => {
        stop();
        try {
          w.SessionStore.maybeDontRestoreTabs(w);
        } catch {}
      },
    };
    Services.obs.addObserver(granted, "quit-application-granted");
    for (const event of ["TabOpen", "TabSelect"]) strip.addEventListener(event, stop);
    w.addEventListener("unload", stop);
  },

  // ---- Reopening ----

  /**
   * A tab opened again goes next to the one in front: in its pane, in a
   * split; else as an entry of its own after it.
   *
   * @returns {(tab: MosaicTab) => void} places the tab so (for openTab's `place`,
   *   or `this.placing`)
   */
  reopenPlace() {
    const front = this.focusedTab();
    return (tab) => {
      const group = front && this.groupForTab(front.id);
      if (group?.layout.isSplit) group.layout.addTab(group.layout.paneForTab(front.id).id, tab.id, front.id);
      else this.activeGroupId = this.addGroup(tab.id, group?.id ?? null).id;
    };
  },

  /**
   * Ctrl+Shift+T: the tab closed last (Firefox keeps them), next to the one
   * in front; or a window, if one closed since (as Chrome does), as it was.
   * One from a sandbox that's ended since (everything kept in it gone,
   * Firefox's record of the tab too) comes back as its address, in a new
   * sandbox: signed out, as a sandbox starts. (Not a private or Tor tab's:
   * nothing of those is kept once their sandbox ends, Sandboxes.tabClosed.)
   *
   * @param {number} [tries=25] how many sidebar sites' tabs in a row it passes
   *   over for the one closed before
   */
  reopenClosedTab(tries = 25) {
    const place = this.reopenPlace();
    let since = 0;
    try {
      since = this.window.SessionStore.getClosedTabDataForWindow(this.window)[0]?.closedAt ?? 0;
    } catch {}
    // (Not one of new tab pages only: newestClosedWindow.)
    const window = this.newestClosedWindow?.();
    if (window && window.closedAt > since && !Mosaic.sandboxes.closedSince(window.closedAt))
      return this.reopenClosed(window.id);
    const sandboxed = Mosaic.sandboxes.takeClosed(since);
    if (sandboxed) {
      // (As it was: private, or with Tor, its page then once Tor's connected.)
      const { userContextId } = Mosaic.sandboxes.create({ isPrivate: sandboxed.private, tor: sandboxed.tor });
      const tab = this.openTab(sandboxed.tor ? NEW_TAB_URL : sandboxed.url, { userContextId, place });
      if (sandboxed.tor) this.load(tab, sandboxed.url);
      this.showTab(tab);
      return;
    }
    this.placing = place;
    /** @type {FirefoxTab|null} */
    let reopened = null;
    try {
      reopened = this.window.SessionStore.undoCloseTab(this.window, 0);
    } catch {
      // (Nothing to reopen.)
    } finally {
      this.placing = null;
    }
    // (A sidebar site's page that closed itself: not one of the strip's. It
    // goes, and the one closed before it comes back instead.)
    if (reopened && this.isSiteTab(reopened)) {
      try {
        this.gBrowser.removeTab(reopened, { animate: false, skipPermitUnload: true, skipSessionStore: true });
      } catch {}
      if (tries > 1) this.reopenClosedTab(tries - 1);
      return;
    }
    if (reopened) {
      const tab = this.tabOf(reopened);
      if (tab) this.showTab(tab);
    }
  },
};
