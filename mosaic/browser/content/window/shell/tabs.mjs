// @ts-check
/**
 * @file
 * A window's Shell: its tabs. One opened (openTab); the tab in front; a new
 * tab, in the strip or in a pane; one shown; where a tab a page opens goes, and
 * one put beside another in a split.
 */

import { Mosaic, NEW_TAB_URL } from "../common.mjs";

const { Settings } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Settings.sys.mjs");

/**
 * Tabs opened and shown, a part of a window's Shell: its methods, added to the
 * Shell's own (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Opening tabs ----

  /**
   * A new tab at `url` (Firefox's), placed by `place(tab)` (else at the end
   * of the strip, as its own entry). `background`: not shown.
   * `userContextId`: in that sandbox (Sandboxes), or none (0); left out, as
   * this window's own new tabs are (newTabSandbox). `lazyTitle`: not loaded
   * till it's shown (as a tab Firefox brings back is), with that title.
   * `fromPage`: as a page would open it (pagePrincipal), not as one typed.
   * `triggeringPrincipal` (and `policyContainer`): as a link dropped from a
   * page is opened (../link-drops.mjs): with that page's, as Firefox opens one.
   *
   * @param {string} url
   * @param {object} options
   * @param {((tab: MosaicTab) => void)|null} [options.place=null]
   * @param {boolean} [options.background=true]
   * @param {*} [options.restoreState=null] a tab's state for Firefox's
   *   SessionStore to bring back in it (not loaded from `url` then; in no
   *   sandbox, unless one's given)
   * @param {number} [options.userContextId]
   * @param {string|null} [options.lazyTitle=null]
   * @param {boolean} [options.fromPage=false]
   * @param {nsIPrincipal|null} [options.triggeringPrincipal=null]
   * @param {*} [options.policyContainer=null]
   * @returns {MosaicTab} the new tab
   */
  openTab(
    url,
    {
      place = null,
      background = true,
      restoreState = null,
      userContextId = undefined,
      lazyTitle = null,
      fromPage = false,
      triggeringPrincipal = null,
      policyContainer = null,
    } = {},
  ) {
    userContextId ??= restoreState ? 0 : this.newTabSandbox();
    // (A sandbox that's ended since it was chosen, its last tab closed while
    // this waited (a new window still opening; a page asked whether to
    // leave): a new one of its kind, never a container with no sandbox to
    // it, its pages kept and never wiped. One whose kind isn't known, a
    // private one.)
    if (userContextId && Mosaic.sandboxes.ended.has(userContextId)) {
      const was = Mosaic.sandboxes.was(userContextId);
      userContextId = Mosaic.sandboxes.create(
        was ? { isPrivate: Boolean(was.private) && !was.tor, tor: Boolean(was.tor) } : { isPrivate: true },
      ).userContextId;
    }
    const gBrowser = this.gBrowser;
    /** @type {MosaicTab|null} */
    let opened = null;
    this.placing = (/** @type {MosaicTab} */ tab) => {
      opened = tab;
      if (place) place(tab);
    };
    try {
      // (Our new tab page in a Firefox private window too, as a private
      // tab's: its own, saying so. Firefox's there hands what's typed in
      // it to its own address bar, which isn't there.)
      const target = url;
      const lazy = typeof lazyTitle === "string" && !restoreState;
      const options = {
        inBackground: background,
        skipAnimation: true,
        skipLoad: Boolean(restoreState),
        userContextId,
        ...(lazy ? { createLazyBrowser: true, lazyTabTitle: lazyTitle || target } : {}),
      };
      const gtab = triggeringPrincipal
        ? gBrowser.addTab(target, { ...options, triggeringPrincipal, policyContainer, allowThirdPartyFixup: true })
        : fromPage
          ? gBrowser.addTab(target, { ...options, triggeringPrincipal: this.pagePrincipal(userContextId) })
          : gBrowser.addTrustedTab(target, options);
      opened ??= this.recordTab(gtab);
      // (What it's loading, from the start: showsLoading.)
      if (!restoreState && !lazy) opened.loadingUrl ??= target;
      if (restoreState) this.window.SessionStore.setTabState(gtab, restoreState);
    } finally {
      this.placing = null;
    }
    if (!place && !this.groupForTab(opened.id)) this.groups.push(this.newGroup(opened.id));
    return opened;
  },

  // ---- Tabs -----------------------------------------------------------------

  /**
   * The tab in front: the one showing in the focused pane of the entry in
   * front; null if there's none.
   *
   * @returns {MosaicTab|null}
   */
  focusedTab() {
    return this.tabs.get(this.activeGroup()?.layout.focusedPane?.active) ?? null;
  },

  /**
   * Ctrl+T: in a split the new tab opens in the focused pane, otherwise it
   * gets its own place in the strip.
   */
  newTab() {
    const group = this.activeGroup();
    if (group?.layout.isSplit) this.newTabInPane(group, group.layout.focusedPane);
    else this.newTopTab();
  },

  /**
   * A new tab (the + button, Ctrl+T) goes at the end of the strip.
   * `userContextId`: in that sandbox (a new private or sandbox tab, from the
   * menu); left out, as this window's new tabs are (openTab).
   *
   * @param {object} options
   * @param {number} [options.userContextId]
   * @returns {MosaicTab|undefined} the new tab; from a pop-up, the one in the
   *   browser's window in front, or nothing if a new window was opened for it
   */
  newTopTab({ userContextId = undefined } = {}) {
    if (this.popup) {
      const main = this.mainShell();
      return main ? main.newTopTab({ userContextId }) : void this.window.OpenBrowserWindow?.();
    }
    const tab = this.openTab(NEW_TAB_URL, {
      userContextId,
      place: (t) => {
        this.groups.push(this.newGroup(t.id));
        this.orderGroups();
      },
    });
    this.activeGroupId = this.groupForTab(tab.id).id;
    this.applyLayout();
    this.focusAddress();
    return tab;
  },

  /**
   * A new tab in `pane` of `group`, after the one showing there and in front of
   * it, the pane focused and its address bar ready to type in.
   *
   * @param {MosaicGroup} group
   * @param {Pane} pane
   * @param {object} options
   * @param {number} [options.userContextId] the sandbox it's in; left out, as
   *   this window's new tabs are (openTab)
   */
  newTabInPane(group, pane, { userContextId = undefined } = {}) {
    this.openTab(NEW_TAB_URL, {
      userContextId,
      place: (t) => {
        group.layout.addTab(pane.id, t.id, pane.active);
        group.layout.focusedPaneId = pane.id;
      },
    });
    this.applyLayout();
    this.focusAddress();
  },

  /**
   * Tab `tabId` in front in `pane` of `group`, the pane focused, the keyboard
   * where arriving there puts it. Nothing if it isn't one of the pane's.
   *
   * @param {MosaicGroup} group
   * @param {Pane} pane
   * @param {string} tabId
   */
  activateTabInPane(group, pane, tabId) {
    if (!pane.tabs.includes(tabId)) return;
    pane.active = tabId;
    group.layout.focusedPaneId = pane.id;
    this.applyLayout();
    this.focusArrived();
  },

  /**
   * Brings `tab` to the front, wherever it is in this window.
   *
   * @param {MosaicTab} tab
   */
  showTab(tab) {
    const group = this.groupForTab(tab.id);
    if (!group) return;
    if (!group.layout.isSplit) return this.activateGroup(group.id);
    this.activeGroupId = group.id;
    this.activateTabInPane(group, group.layout.paneForTab(tab.id), tab.id);
  },

  /**
   * A page opened a new tab: in a split it joins the opener's pane (whose
   * bar comes out a moment, to show it), otherwise it gets its own place in
   * the strip right after the opener.
   *
   * @param {string} tabId the new tab's
   * @param {string} openerId the tab's it was opened from
   * @param {boolean} foreground shown, not opened behind
   */
  placeOpenedTab(tabId, openerId, foreground) {
    const group = this.groupForTab(openerId) ?? this.activeGroup();
    // Where it goes, by the user's choice (Settings > Tabs: Tabs opened from
    // a tab): after the tab it's opened from and those opened from it just
    // before, so several come in the order they were opened ('after', as
    // other browsers have it); right after that tab, the newest first
    // ('next'); or at the end of the strip, or of its pane's tabs ('end').
    const where = Settings.openedTabs();
    // (Those opened from it just before: while the same tab's in front as
    // when the last was, and the last is still where it was put.)
    const chain = this.openedChain;
    const last =
      where === "after" && chain && chain.opener === openerId && chain.front === this.focusedTab()?.id
        ? this.tabs.get(chain.last)
        : null;
    let inPane = null;
    if (!group) {
      this.groups.push(this.newGroup(tabId));
    } else if (group.layout.isSplit) {
      const pane = group.layout.paneForTab(openerId) ?? group.layout.focusedPane;
      const previous = pane.active;
      const after = where === "end" ? pane.tabs.at(-1) : last && pane.tabs.includes(last.id) ? last.id : openerId;
      group.layout.addTab(pane.id, tabId, after);
      if (foreground) group.layout.focusedPaneId = pane.id;
      else pane.active = previous;
      inPane = pane.id;
    } else {
      const lastGroup = last ? this.groupForTab(last.id) : null;
      const alike = (/** @type {MosaicGroup|null} */ g) =>
        g && !g.layout.isSplit && g.workspace === group.workspace && Boolean(g.pinned) === Boolean(group.pinned);
      let added;
      if (where === "end") {
        // (Of its workspace's entries; in none of their tab groups, unless it's the opener's own.)
        const end = this.groups.filter((g) => g.workspace === group.workspace).at(-1) ?? group;
        added = this.addGroup(tabId, end.id);
        if (end !== group && added.tabGroup && added.tabGroup !== group.tabGroup) {
          added.tabGroup = null;
          this.orderGroups();
        }
      } else added = this.addGroup(tabId, alike(lastGroup) ? lastGroup.id : group.id);
      if (foreground) this.activeGroupId = added.id;
    }
    this.applyLayout();
    // (In a split's pane, whose bar is out of sight till the pointer's at its
    // top: out a moment, the new tab seen to have opened. ../pane-bars.mjs.)
    if (inPane) this.tabOpenedInPane?.(inPane);
    if (foreground && this.focusedTab()?.id === tabId) this.focusPage();
    this.openedChain = { opener: openerId, last: tabId, front: this.focusedTab()?.id ?? null };
  },

  /**
   * Opens `url` from a tab's page: in a new tab next to it ('background' or
   * 'foreground'), or in a new pane beside its own ('split', at `side`:
   * 'right', 'left', 'top', 'bottom'). In the page's sandbox, if it's in
   * one. From a pop-up: in a new tab in the browser's window in front.
   *
   * @param {MosaicTab} tab
   * @param {string} url
   * @param {string} where 'background', 'foreground' or 'split'
   * @param {string} [side="right"]
   * @param {object} options
   * @param {boolean} [options.fromPage=false] as a page would open it
   *   (pagePrincipal), not as one typed
   * @returns {*} nothing of use
   */
  openFromPage(tab, url, where, side = "right", { fromPage = false } = {}) {
    const group = this.groupForTab(tab.id);
    if (!group) return;
    const userContextId = tab.gtab.userContextId || 0;
    if (this.popup) {
      const foreground = where !== "background";
      const main = this.mainShell({ focus: foreground });
      if (!main) {
        if (fromPage)
          return void this.window.openLinkIn(url, "window", {
            userContextId,
            triggeringPrincipal: this.pagePrincipal(userContextId),
          });
        return void this.window.openTrustedLinkIn(url, "window", { userContextId });
      }
      const opened = main.openTab(url, {
        userContextId,
        fromPage,
        place: (t) => {
          main.groups.push(main.newGroup(t.id));
          main.orderGroups();
        },
      });
      if (foreground) main.activeGroupId = main.groupForTab(opened.id)?.id ?? main.activeGroupId;
      main.applyLayout();
      if (foreground) main.focusPage();
      return;
    }
    if (where === "split") return void this.splitWith(tab, url, side, userContextId, { fromPage });
    const opened = this.openTab(url, { userContextId, place: () => {}, fromPage });
    this.placeOpenedTab(opened.id, tab.id, where === "foreground");
    if (where === "background") this.focusPage();
  },

  /**
   * `t`, a new tab, beside the tab `afterId` where it gets no pane of its
   * own: in that tab's pane, in a split (its bar lists the pane's tabs); in
   * an entry that isn't a split, which shows its one tab and has no bar to
   * show another by, an entry of its own after it. The entry it's in.
   *
   * @param {MosaicGroup} group the entry tab `afterId` is in
   * @param {Pane} pane its pane there
   * @param {MosaicTab} t
   * @param {string} afterId
   * @returns {MosaicGroup}
   */
  tabBeside(group, pane, t, afterId) {
    if (!group.layout.isSplit) return this.addGroup(t.id, group.id);
    group.layout.addTab(pane.id, t.id, afterId);
    return group;
  },

  /**
   * `url` in a new pane beside `tab`'s, at `side` ('right', 'left',
   * 'top', 'bottom'), in sandbox `userContextId` (none given: the window's
   * new tabs', newTabSandbox); where there's no room for another pane, a
   * tab of its own in that one.
   *
   * @param {MosaicTab} tab
   * @param {string} url
   * @param {string} side
   * @param {number} [userContextId]
   * @param {object} options
   * @param {boolean} [options.fromPage=false] as a page would open it
   *   (pagePrincipal), not as one typed
   */
  splitWith(tab, url, side, userContextId = undefined, { fromPage = false } = {}) {
    const group = this.groupForTab(tab.id);
    const pane = group?.layout.paneForTab(tab.id) ?? group?.layout.focusedPane;
    if (!pane) return;
    const dir = side === "top" || side === "bottom" ? "column" : "row";
    const before = side === "left" || side === "top";
    const room = this.roomToSplit(group, pane.id, dir);
    let entry = group;
    this.openTab(url, {
      userContextId,
      fromPage,
      place: (t) =>
        room ? group.layout.split(pane.id, dir, t.id, { before }) : (entry = this.tabBeside(group, pane, t, tab.id)),
    });
    this.activeGroupId = entry.id;
    this.applyLayout();
    this.focusPage();
  },

  /**
   * A pop-up's other tabs' window: the browser's window in front (not a
   * pop-up), brought to the front (`focus`); none if there isn't one.
   *
   * @param {object} options
   * @param {boolean} [options.focus=true]
   * @returns {MosaicShell|null}
   */
  mainShell({ focus = true } = {}) {
    const main = Mosaic.frontShell();
    if (main && focus) main.window.focus();
    return main;
  },
};
