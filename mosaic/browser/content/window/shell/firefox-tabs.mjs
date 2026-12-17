// @ts-check
/**
 * @file
 * A window's Shell and Firefox's tabs: every tab of ours is one of Firefox's
 * (gBrowser's). Its events hooked, the tabs there taken as ours, and what
 * happens to one (opened, closed, handed to another window, selected, pinned,
 * its page focused or gone somewhere) made what happens to ours.
 */

import {
  Mosaic,
  NEW_TAB_URL,
  PASSWORDS_URL,
  BLOCKED_URL,
  ERROR_URL,
  CRASHED,
  isPage,
  PAGE_INPUTS,
  MODIFIER_KEYS,
  baseDomain,
  webHost,
} from "../common.mjs";

const { TabCrashHandler } = ChromeUtils.importESModule("resource:///modules/ContentCrashHandlers.sys.mjs");
const { Sidebar } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sidebar.sys.mjs");

/**
 * Firefox's tabs made ours, a part of a window's Shell: its methods, added to
 * the Shell's own (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Firefox's tabs -------------------------------------------------------

  /**
   * What we need of Firefox's tab browser:
   *  - the pages that show (every pane's, not only its selected tab's) stay
   *    active, as its own split view's do (splitViewBrowsers);
   *  - where the keyboard goes after a tab is shown is ours to say;
   *  - tabs it opens or closes by itself (a link to a new tab, a page
   *    closing itself, its session coming back) come into our strip or go.
   */
  hookTabbrowser() {
    const gBrowser = this.gBrowser;
    const shell = this;
    const nativeSplit = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(gBrowser), "splitViewBrowsers")?.get;
    Object.defineProperty(gBrowser, "splitViewBrowsers", {
      configurable: true,
      get() {
        const own = nativeSplit ? nativeSplit.call(this) : [];
        return [...own, ...shell.shownBrowsers()];
      },
    });
    // (Where the keyboard goes is ours: focusArrived, focusPage, focusAddress.
    // Only a tab's own dialog is Firefox's to give it to.)
    const adjustFocus = gBrowser._adjustFocusAfterTabSwitch.bind(gBrowser);
    gBrowser._adjustFocusAfterTabSwitch = (/** @type {FirefoxTab} */ newTab) => {
      if (newTab.linkedBrowser?.hasAttribute("tabDialogShowing")) return adjustFocus(newTab);
      return undefined;
    };
    // (Not a page that shows, in a pane or the sidebar: Firefox would leave
    // it blank there. An extension's tabs.discard, or Firefox short of memory.
    // Unless it was put to sleep there, held so under its card: ../resting.mjs.
    // Nor a link's peek, out of sight with its tab: it's to come back as it
    // was, ../peek.mjs.)
    const discard = gBrowser.discardBrowser.bind(gBrowser);
    gBrowser.discardBrowser = (/** @type {FirefoxTab} */ gtab, /** @type {*[]} */ ...rest) =>
      gtab?.linkedBrowser &&
      (gtab.pbPeek || this.shownBrowsers().includes(gtab.linkedBrowser)) &&
      !this.tabOf(gtab)?.held
        ? false
        : discard(gtab, ...rest);
    // (Nothing more of it, if the window's given back to Firefox: abandon.)
    const live = (/** @type {(e: *) => void} */ fn) => (/** @type {Event} */ e) => (this.abandoned ? undefined : fn(e));
    const container = gBrowser.tabContainer;
    container.addEventListener(
      "TabOpen",
      live((e) => this.onTabOpen(e.target, e.detail)),
    );
    container.addEventListener(
      "TabClose",
      live((e) => this.onTabClose(e.target, e.detail)),
    );
    container.addEventListener(
      "TabMove",
      live((e) => this.followTabMove?.(e.target)),
    );
    container.addEventListener(
      "TabSelect",
      live((e) => this.onTabSelect(e.target, e.detail?.previousTab ?? null)),
    );
    container.addEventListener(
      "TabAttrModified",
      live(() => this.sendStateSoon()),
    );
    container.addEventListener(
      "TabPinned",
      live((e) => this.onTabPinned(e.target, true)),
    );
    container.addEventListener(
      "TabUnpinned",
      live((e) => this.onTabPinned(e.target, false)),
    );
    // (Tabs an extension hides, or shows again, leave the strip or come back: stripGroups.)
    for (const type of ["TabHide", "TabShow"])
      container.addEventListener(
        type,
        live(() => this.sendStateSoon()),
      );
    /** @type {TabsListener} */
    this.tabsListener = {
      onLocationChange: (browser, webProgress, request, location, flags) => {
        if (webProgress?.isTopLevel)
          this.onNavigated(browser, !(flags & Ci.nsIWebProgressListener.LOCATION_CHANGE_SAME_DOCUMENT));
      },
      onStateChange: (browser, webProgress, request, flags, status) => {
        const { STATE_START, STATE_STOP, STATE_IS_NETWORK } = Ci.nsIWebProgressListener;
        const tab = webProgress?.isTopLevel ? this.tabOf(this.gBrowser.getTabForBrowser(browser)) : null;
        // What a page loading is (showsLoading): the page still there until
        // it's in (a new tab's blank, say) isn't it. (Its address as asked
        // for: one of ours is loaded from a file of the build's.)
        if (tab && flags & STATE_START && flags & STATE_IS_NETWORK) {
          try {
            tab.loadingUrl = request.QueryInterface(Ci.nsIChannel).originalURI.spec;
          } catch {}
        }
        // (How a page's load ended, for one that failed: ../pages.mjs says why.)
        if (tab && flags & STATE_STOP) tab.failStatus = status;
        this.sendStateSoon();
      },
      onSecurityChange: () => this.sendStateSoon(),
    };
    gBrowser.addTabsProgressListener(this.tabsListener);
    // Firefox restoring the window (its session, as the browser starts, or
    // a closed window opened again): its tabs are placed once it's done.
    // (Firefox says it's busy and ready for each tab it brings back too,
    // which is nothing to us.)
    this.window.addEventListener("SSWindowRestoring", (e) => {
      if (e.target === this.window) this.restoring = true;
    });
    this.window.addEventListener("SSWindowStateReady", (e) => {
      if (e.target !== this.window || !this.restoring) return;
      this.restoring = false;
      this.restoreGroups();
    });
    // A page in a pane given the keyboard (clicked, say): its pane is the
    // focused one now.
    gBrowser.tabpanels.addEventListener("focus", (e) => this.onPageFocus(e), true);
    // A page's zoom changed, however it was (../zoom.mjs); a sandbox's tabs'
    // zoom their own, none kept for the site.
    for (const type of ["FullZoomChange", "TextZoomChange"])
      this.window.addEventListener(type, (e) => this.onZoomChange?.(e));
    this.isolateZoom?.();
    // (Reader view and translating: the address bar told as they change, ../tools.mjs.)
    this.watchTools?.();
    // A press, a scroll or a key on a page puts away the pane bars that are
    // out; not a page given the
    // keyboard by itself (its pane focused by pointing at it, whose bar may
    // just be coming out under the pointer). Nor a key that's only held (Ctrl
    // to turn a tab's volume over its bar, say): Ctrl and the like alone, or
    // a key's repeats as it's held, which would put a bar under the pointer
    // away and bring it out again over and over.
    for (const type of PAGE_INPUTS) {
      gBrowser.tabpanels.addEventListener(
        type,
        (/** @type {KeyboardEvent} */ e) => {
          if (type === "keydown" && (e.repeat || MODIFIER_KEYS.has(e.key))) return;
          this.dismissBars?.(null);
        },
        { capture: true, passive: true },
      );
    }
    // A page that crashed behind another (or in a pane beside it): Firefox
    // would leave its tab blank, to load again once it's in front. It gets
    // the crashed page instead, as the tab in front does.
    this.window.addEventListener(
      "oop-browser-crashed",
      (/** @type {CrashEvent} */ event) => {
        const browser = event.originalTarget;
        if (!event.isTrusted || !event.isTopFrame || browser === gBrowser.selectedBrowser) return;
        if (!gBrowser.getTabForBrowser(browser)) return;
        // (Past SessionStore, on the browser itself; not on to tabbrowser.)
        browser.addEventListener("oop-browser-crashed", (e) => e.stopPropagation(), { once: true });
        TabCrashHandler.onSelectedBrowserCrash(browser, false);
      },
      true,
    );
    // A tab whose page crashed: Firefox's page for that, as it comes up,
    // becomes ours (../pages.mjs: showFailure).
    this.window.addEventListener(
      "AboutTabCrashedReady",
      () => {
        for (const tab of this.tabs.values()) {
          const doc = tab.gtab.linkedBrowser?.documentURI?.spec ?? "";
          if (/^about:tabcrashed/.test(doc) && tab.failedCode !== CRASHED) this.showFailure?.(tab, doc);
        }
      },
      true,
      // @ts-expect-error (addEventListener's fourth, Firefox's own: its types leave it out)
      true, // the page's own event
    );
  },

  /** Firefox's tabs that are there already (the window's first, as it's made). */
  adoptTabs() {
    for (const gtab of this.gBrowser.tabs) {
      if (gtab.pbSidebarSite) continue;
      const tab = this.recordTab(gtab);
      this.groups.push(this.newGroup(tab.id));
    }
    const selected = this.tabOf(this.gBrowser.selectedTab);
    this.activeGroupId = (selected && this.groupForTab(selected.id)?.id) ?? this.groups[0]?.id ?? null;
  },

  /**
   * Ours for Firefox's tab `gtab` (made, the first time).
   *
   * @param {FirefoxTab} gtab
   * @returns {MosaicTab}
   */
  recordTab(gtab) {
    let tab = this.tabOfElement.get(gtab);
    if (tab) return tab;
    tab = {
      id: `t${Mosaic.ids.tab++}`,
      gtab,
      owner: this,
      hibernating: false,
      hiddenAt: Date.now(),
      volume: 1,
      homeInSplit: null,
      blockedPopups: [],
      asks: [], // its site's questions waiting for the prompt (../permissions.mjs)
      page: null, // our page in it, connected (ownPageConnected)
    };
    this.tabs.set(tab.id, tab);
    this.tabOfElement.set(gtab, tab);
    return tab;
  },

  /**
   * Ours for Firefox's tab `gtab`; null if it has none (a sidebar site's, say),
   * or for none.
   *
   * @param {FirefoxTab|null|undefined} gtab
   * @returns {MosaicTab|null}
   */
  tabOf(gtab) {
    return gtab ? (this.tabOfElement.get(gtab) ?? null) : null;
  },

  /**
   * Whether `gtab` is a sidebar site's (../sidebar/), or was: one Firefox
   * brought back has only the mark it was kept with.
   *
   * @param {FirefoxTab} gtab Firefox's tab
   * @returns {boolean}
   */
  isSiteTab(gtab) {
    if (gtab.pbSidebarSite) return true;
    try {
      return Boolean(this.window.SessionStore.getCustomTabValue(gtab, Sidebar.SESSION_KEY));
    } catch {
      return false;
    }
  },

  /**
   * The pages showing now: every pane's of the entry in front.
   *
   * @returns {FirefoxBrowser[]} their browsers (Firefox's); a pane's that's leaving
   *   and the sidebar's showing too
   */
  shownBrowsers() {
    const group = this.activeGroup();
    if (!group) return [];
    const leaving = (this.paneMotion?.leaving ?? []).map((l) => l.gtab.linkedBrowser);
    return [
      ...group.layout
        .panes()
        .map((p) => this.tabs.get(p.active)?.gtab.linkedBrowser)
        .filter(Boolean),
      ...leaving.filter(Boolean),
      ...(this.sidebarShownBrowsers?.() ?? []),
      ...(this.peekBrowsers?.() ?? []),
    ];
  },

  /**
   * A tab Firefox opened (a link to a new tab, a page's window.open, one
   * from another app, its session coming back...). One we opened ourselves
   * is placed by what opened it (openTab's `place`).
   *
   * @param {FirefoxTab} gtab Firefox's tab
   * @param {TabOpenDetail|undefined} detail the TabOpen event's ({ adoptedTab }, for
   *   one moved in from another window)
   */
  onTabOpen(gtab, detail) {
    if (this.tabOfElement.has(gtab) || this.sidebarOpening) return; // (a sidebar site's: ../sidebar/)
    const tab = this.recordTab(gtab);
    if (this.placing) return this.placing(tab);
    if (this.restoring) return; // (placed once it's all back: restoreGroups)
    const opener = this.tabOf(gtab.openerTab ?? gtab.owner ?? null) ?? (detail?.adoptedTab ? null : null);
    const foreground = false; // (Firefox selects it next if it's to show: onTabSelect)
    if (opener && this.groupForTab(opener.id)) this.placeOpenedTab(tab.id, opener.id, foreground);
    else {
      this.groups.push(this.newGroup(tab.id));
      this.orderGroups();
      this.applyLayout();
    }
    // In a private or sandbox window, a tab Firefox opened by itself, from no
    // page here (an extension's, say), goes into what the window's new tabs
    // are in (one moved in from another window keeps what it is). Only a
    // page's own opener counts: Firefox makes the selected tab the "owner"
    // of any foreground tab. (Links from other apps don't come this way:
    // takeExternalLinks opens them in the sandbox from the start.)
    const fromPage = gtab.openerTab ? this.tabOf(gtab.openerTab) : null;
    // (Nor one left ordinary on purpose: an extension's that mayn't run in
    // the window's sandbox, takeOwnTabs.)
    if (this.kind && !gtab.userContextId && !fromPage && !detail?.adoptedTab && !detail?.pbKeptOrdinary) {
      this.sandboxTab(tab, { into: this.newTabSandbox() }).catch((error) =>
        console.error("Mosaic Browser: a tab into a private or sandbox window", error),
      );
    }
  },

  /**
   * A tab Firefox closed (its page closed itself, our own closing, another
   * window adopting it...): out of the strip, its pane or entry going with
   * it if it was the last there.
   *
   * @param {FirefoxTab} gtab Firefox's tab
   * @param {{ adoptedBy?: FirefoxTab }|null} [detail=null] the TabClose event's ({ adoptedBy }:
   *   Firefox's tab taking it in another window)
   * @returns {*} nothing of use
   */
  onTabClose(gtab, detail = null) {
    if (gtab.pbSidebarSite) return this.onSiteTabClose?.(gtab);
    if (gtab.pbPeek) return this.onPeekTabClose?.(gtab); // (a link's peek: ../peek.mjs)
    const tab = this.tabOf(gtab);
    if (!tab) return undefined;
    if (detail?.adoptedBy) this.handOver(tab, detail.adoptedBy);
    this.forgetTab(tab);
    if (!this.groups.length) return undefined; // (the window's going: Firefox closes it)
    this.window.setTimeout(
      /** @returns {void} */ () => {
        if (this.window.closed || !this.groups.length) return;
        // (The workspace in front emptied, with others' tabs left: it has a new tab page.)
        if (!this.activeGroup()) return void this.newTopTab();
        this.applyLayout();
      },
      0,
    );
    return undefined;
  },

  /**
   * `from` taken by `gtab` in another window (moved, or torn off into a new
   * one: Firefox moves its page, which stays as it was): what's ours of its
   * page goes with it, so the page goes on as it was there. Our own page
   * in it answers to that window from now on (../pages.mjs); one resting
   * wakes once it shows there; one waiting for Tor loads there once Tor's
   * connected.
   *
   * @param {MosaicTab} from our tab here, that's going
   * @param {FirefoxTab} gtab Firefox's tab taking it, in the other window
   */
  handOver(from, gtab) {
    const shell = gtab.documentGlobal?.pbShell;
    const to = shell?.tabOf(gtab);
    if (!to || to === from || shell.abandoned) return;
    for (const key of /** @type {const} */ ([
      "volume",
      "hibernating",
      "lastUrl",
      "failedUrl",
      "failedThreat",
      "failedCode",
      "popupsLetThrough",
      "homeInSplit",
    ])) {
      if (from[key] !== undefined) /** @type {*} */ (to)[key] = from[key];
    }
    from.hibernating = false;
    const page = from.page;
    if (page) {
      from.page = null;
      page.tab = to;
      page.shell = shell;
      to.page = page;
    }
    const waiting = from.torWaiting;
    const waitingAs = from.torWaitingAs ?? {};
    from.torWaiting = null;
    from.torWaitingAs = null;
    if (waiting) {
      to.torWaiting = waiting;
      to.torWaitingAs = waitingAs;
      // (Once it's there: Firefox moves the page after this.)
      shell.window.setTimeout(() => {
        if (to.torWaiting === waiting && shell.tabs.get(to.id) === to) shell.load(to, waiting, waitingAs);
      }, 0);
    }
  },

  /**
   * `tab` out of the strip and the layout: closed, or about to be (a pane
   * leaving: leavePane).
   *
   * @param {MosaicTab} tab
   */
  forgetTab(tab) {
    tab.page = null; // (its page, if it's ours, answered no more: it's going)
    this.tabOfElement.delete(tab.gtab);
    const group = this.groupForTab(tab.id);
    this.tabs.delete(tab.id);
    if (this.preview?.groupId === group?.id) this.hidePreview?.();
    // (A menu about it, its page's or its own, goes with it; and whatever it
    // was asking is answered.)
    if (this.menu && (this.menu.tabId === tab.id || this.menu.subject?.tabId === tab.id))
      this.closeMenu({ refocus: false });
    this.dropDialogs?.(tab);
    if (!group) return;
    const pane = group.layout.removeTab(tab.id);
    if (pane.tabs.length === 0) {
      if (group.layout.isSplit) {
        group.layout.remove(pane.id);
        this.dropBar?.(pane.id);
        this.unsplitIfSingle(group);
      } else {
        this.removeGroup(group);
      }
    }
  },

  /**
   * Firefox chose a tab to show by itself (a link switching to a tab, its
   * own Ctrl+1...): it shows, wherever it is. Not when it's moving off a tab
   * it's closing, which it does before saying so (TabClose): what shows next
   * is ours to say then, once the tab's gone (onTabClose).
   *
   * @param {FirefoxTab} gtab Firefox's tab, selected now
   * @param {FirefoxTab|null} [previousTab=null] Firefox's tab selected before
   */
  onTabSelect(gtab, previousTab = null) {
    if (this.selecting) return;
    if (!previousTab) return this.showSelected(gtab);
    Promise.resolve().then(() => {
      if (!previousTab.closing && this.gBrowser.selectedTab === gtab) this.showSelected(gtab);
    });
    return undefined;
  },

  /**
   * `gtab`, chosen by Firefox, shows: its entry in front, it in front in its
   * pane, its pane the focused one, and the keyboard where arriving there puts
   * it. Nothing if it shows so already. A sidebar site's isn't shown: Firefox's
   * selected tab goes back to the focused pane's.
   *
   * @param {FirefoxTab} gtab Firefox's tab
   * @returns {void}
   */
  showSelected(gtab) {
    // (A sidebar site's, chosen by an extension: Firefox's selected tab goes
    // back to the focused pane's, the page the user's looking at.)
    if (gtab.pbSidebarSite) return void this.selectFocused();
    const tab = this.tabOf(gtab);
    if (!tab) return;
    const group = this.groupForTab(tab.id);
    if (!group) return;
    const pane = group.layout.paneForTab(tab.id);
    if (group.id === this.activeGroupId && group.layout.focusedPane === pane && pane.active === tab.id) return;
    this.activeGroupId = group.id;
    pane.active = tab.id;
    group.layout.focusedPaneId = pane.id;
    this.applyLayout();
    this.focusArrived();
  },

  /**
   * A tab pinned or unpinned in Firefox by something of its own (an extension,
   * say): its entry follows, unless it's a split.
   *
   * @param {FirefoxTab} gtab Firefox's tab
   * @param {boolean} pinned
   */
  onTabPinned(gtab, pinned) {
    // (Pinned in Firefox by something of its own: its entry follows.)
    const tab = this.tabOf(gtab);
    const group = tab && this.groupForTab(tab.id);
    if (group && !group.layout.isSplit && Boolean(group.pinned) !== pinned) {
      group.pinned = pinned;
      this.orderGroups();
      this.sendState();
    }
  },

  /**
   * A page given the keyboard (clicked, say): in a split, its pane is the
   * focused one now, and Firefox's selected tab its tab.
   *
   * @param {FocusEvent} event a focus, among Firefox's pages (heard as it goes
   *   down to them)
   */
  onPageFocus(event) {
    // (A site's page: its tab's browser takes it. One of ours, which runs in
    // the browser's own process: what in it took it, inside the browser.)
    const target = /** @type {*} */ (event.target);
    const browser =
      target?.localName === "browser"
        ? target
        : (target?.documentGlobal ?? target)?.browsingContext?.top?.embedderElement;
    if (browser?.localName !== "browser") return;
    let tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    // (A link's peek's page, ../peek.mjs: the pane of the page it's over.
    // One over the whole split is over them all: the focus stays where it is.)
    if (tab?.peek) {
      const peek = this.peekOfPage?.(tab);
      if (peek?.whole) return;
      tab = this.tabs.get(peek?.host) ?? null;
    }
    const group = this.activeGroup();
    if (!tab || !group?.layout.isSplit) return;
    const pane = group.layout.paneForTab(tab.id);
    if (pane && pane.active === tab.id && group.layout.focusedPaneId !== pane.id) {
      group.layout.focusedPaneId = pane.id;
      this.selectFocused();
      this.sendState();
    }
  },

  /**
   * A tab's page moved on: what's shown for it changes, and our pages know
   * where they are. `newDocument`: another page (not the same one changing
   * its own address), whose dialogs are counted afresh, and the last one's
   * that were waiting answered.
   *
   * @param {FirefoxBrowser} browser the tab's browser (Firefox's)
   * @param {boolean} [newDocument=true]
   */
  onNavigated(browser, newDocument = true) {
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    if (tab && newDocument) {
      tab.dialogCount = 0;
      tab.dialogsBlocked = false;
      this.dropDialogs?.(tab);
      for (const ask of tab.asks.filter((a) => a.app)) this.dropAsk?.(tab, ask); // (a link of the page that's gone: not opened)
      // (Its pop-ups blocked are the page's own, as Firefox keeps them: not
      // offered again as the same page changes its address.)
      tab.blockedPopups = [];
      tab.popupsLetThrough = null;
    }
    if (tab) {
      const url = browser.currentURI?.spec ?? "";
      // (A split's pane gone to another site: its bar out a moment, with its
      // address, as the page's own pixels are all there is of it otherwise:
      // one could draw a bar of its own there. ../pane-bars.mjs: flashBarOf.)
      // (An address with no site of that kind, a number or a name on the
      // local network: by its host.)
      const site = baseDomain(url) || webHost(url) || "";
      if (newDocument && site && tab.lastSite !== site) {
        const had = tab.lastSite;
        tab.lastSite = site;
        if (had) this.flashBarOf?.(tab);
      }
      if (tab.lastUrl !== url) {
        tab.lastUrl = url;
        if (!isPage(url, NEW_TAB_URL)) tab.homeInSplit = null;
        // (The warning page shows for the page that was stopped, the error
        // page for one that failed: anywhere else, that's over. Back or
        // Forward to one, or one brought back, is about what it says.)
        if (!isPage(url, BLOCKED_URL) && !isPage(url, ERROR_URL)) {
          tab.failedUrl = null;
          tab.failedThreat = null;
          tab.failedCode = null;
        } else {
          let params = null;
          try {
            params = new URL(url).searchParams;
          } catch {}
          tab.failedUrl = params?.get("url") || null;
          tab.failedThreat = isPage(url, BLOCKED_URL) ? params?.get("threat") || "phishing" : null;
          tab.failedCode = isPage(url, ERROR_URL) ? params?.get("reason") || null : null;
        }
      }
      // Firefox's page for one that couldn't be loaded, or crashed: ours in
      // its place (../pages.mjs).
      const doc = browser.documentURI?.spec ?? "";
      if (newDocument && /^about:(neterror|certerror|httpsonlyerror|tabcrashed|blocked)/.test(doc))
        this.showFailure?.(tab, doc);
      // Firefox's own passwords page, come to some other way than typing it
      // (a link from another app, a bookmark, the session brought back):
      // ours in its place. Its page works on the vault while it's unlocked,
      // without what ours asks first (the primary password, to export).
      if (newDocument && /^about:logins([?#]|$)/i.test(doc)) this.load(tab, PASSWORDS_URL, { replace: true });
    }
    this.sendStateSoon();
  },
};
