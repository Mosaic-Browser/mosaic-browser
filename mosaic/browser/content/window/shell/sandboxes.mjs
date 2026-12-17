// @ts-check
/**
 * @file
 * Tabs in sandboxes (modules/Sandboxes.sys.mjs): which one a tab's in; its
 * page opened again in a new one, privately or with Tor, in the tab's
 * place or beside it, or back in a normal tab; Tor's state shown, and a new
 * circuit asked for. And private, Tor and sandbox windows: windows like any
 * other, whose own new tabs are in sandboxes; one opened, a link opened in
 * one, and what Firefox or another app opens there taken into the window's
 * own. (Saved sandboxes: ../kept-sandboxes.mjs. Part of a window's Shell:
 * ../shell.mjs.)
 */
import { Mosaic, NEW_TAB_URL, isPage } from "../common.mjs";

const { Extensions } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Extensions.sys.mjs");

const FIRST_TAB_WAIT = 2000; // ms a new window opened for a link waits for its own first tab and page, to give way to it (openInKindWindow)

/**
 * This part of a window's Shell: its methods, added to the Shell's own
 * (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Sandboxes (modules/Sandboxes.sys.mjs) ----

  /**
   * The sandbox `tab` is in, as the UI shows it ({ number, color, private,
   * tor }); null for none.
   *
   * @param {MosaicTab|null|undefined} tab
   * @returns {{ number: number, color: string, private: boolean, tor: boolean
   *   }|null}
   */
  sandboxOf(tab) {
    const sandbox = tab && Mosaic.sandboxes.of(tab.gtab.userContextId);
    return sandbox
      ? { number: sandbox.number, color: sandbox.color, private: Boolean(sandbox.private), tor: Boolean(sandbox.tor) }
      : null;
  },

  /**
   * What a sandboxed copy of `tab` opens: its page's address (one that
   * failed, the address that did), or the new tab page.
   *
   * @param {MosaicTab} tab
   * @returns {string}
   */
  sandboxAddress(tab) {
    const url = this.urlOf(tab);
    return /^https?:|^file:/.test(url) || url === NEW_TAB_URL ? url : NEW_TAB_URL;
  },

  /**
   * "Sandbox this tab": its page again in a new sandbox, signed out of
   * everything, in the tab's own place; the tab itself closes (a page with
   * unsaved work asked first, as Firefox asks, and kept if the user stays).
   * Its address goes, not its history: that stays with its sign-ins.
   * `isPrivate` ("Make this tab private"): a private tab there instead;
   * `tor` (a private tab's page: "Use Tor in this tab"), one with Tor, its
   * page once Tor's connected; `into`: in that sandbox (a private or
   * sandbox window's: onTabOpen).
   *
   * @param {MosaicTab} tab
   * @param {object} options
   * @param {boolean} [options.isPrivate=false]
   * @param {boolean} [options.tor=false]
   * @param {number} [options.into=0] a sandbox's userContextId; 0: a new one
   */
  async sandboxTab(tab, { isPrivate = false, tor = false, into = 0 } = {}) {
    if (await this.gBrowser.runBeforeUnloadForTabs([tab.gtab])) return;
    const group = this.tabs.get(tab.id) === tab && this.groupForTab(tab.id);
    const pane = group && group.layout.paneForTab(tab.id);
    if (!pane) return;
    const userContextId = into || Mosaic.sandboxes.create({ isPrivate, tor }).userContextId;
    // (One just opened hasn't an address yet: what it's loading.)
    const loading = into ? String(tab.gtab.linkedBrowser?.userTypedValue ?? "") : "";
    const address = /^https?:|^file:/.test(loading) ? loading : this.sandboxAddress(tab);
    const fresh = this.openTab(tor ? NEW_TAB_URL : address, { userContextId, place: () => {} });
    if (tor && address !== NEW_TAB_URL) this.load(fresh, address);
    pane.tabs.splice(pane.tabs.indexOf(tab.id), 1, fresh.id);
    if (pane.active === tab.id) pane.active = fresh.id;
    const keyboard = this.focusedTab() === fresh;
    this.forgetTab(tab);
    this.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
    this.applyLayout();
    if (keyboard) this.focusArrived();
  },

  /**
   * A site always opened in a sandbox (Sandboxes.sys.mjs: sandboxByRule):
   * whether `browser` is a tab of ours, outside one, that it can open in.
   *
   * @param {Element} browser a tab's browser (Firefox's)
   * @returns {boolean}
   */
  canOpenInSandbox(browser) {
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    return Boolean(tab && !tab.sidebarSite && !this.sandboxOf(tab) && this.groupForTab(tab.id));
  },

  /**
   * `url` (its page stopped in `browser`'s tab) in a new sandbox (`kind`:
   * 'sandbox', or 'private' for a private tab): in the tab's place if it
   * had nothing yet (a new tab, its first page), else beside it, the page
   * it had staying: in its pane, in a split; an entry of its own after it
   * otherwise (tabBeside).
   *
   * @param {Element} browser the tab's browser (Firefox's)
   * @param {string} url
   * @param {string} kind
   */
  openInSandbox(browser, url, kind) {
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    const group = tab && this.groupForTab(tab.id);
    const pane = group?.layout.paneForTab(tab.id);
    if (!pane) return;
    const { userContextId } = Mosaic.sandboxes.create({ isPrivate: kind === "private" });
    const current = this.urlOf(tab);
    const blank = !current || current === "about:blank" || this.isNewTabPage?.(tab);
    let entry = group;
    const fresh = this.openTab(url, {
      userContextId,
      background: false,
      place: (t) => {
        if (blank) pane.tabs.splice(pane.tabs.indexOf(tab.id), 1, t.id);
        else entry = this.tabBeside(group, pane, t, pane.active);
      },
    });
    if (entry === group) {
      pane.active = fresh.id;
      group.layout.focusedPaneId = pane.id;
    }
    this.activeGroupId = entry.id;
    if (blank) {
      this.forgetTab(tab);
      this.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
    }
    this.applyLayout();
    this.focusArrived();
  },

  /**
   * "Open sandboxed copy beside it": `tab`'s page in a new sandbox, in a
   * new pane beside the tab's own (which shows the tab): the same site
   * twice, side by side, each with its own sign-ins. `isPrivate` ("Open
   * private tab beside it"): a private tab there instead, the new tab page
   * in a new sandbox, its address bar ready to type in; `tor` ("Open
   * private tab with Tor beside it"), the same with Tor. `into`: in that
   * sandbox, not a new one (a saved sandbox of the page's site:
   * ../kept-sandboxes.mjs).
   *
   * @param {MosaicTab} tab
   * @param {object} options
   * @param {boolean} [options.isPrivate=false]
   * @param {boolean} [options.tor=false]
   * @param {number} [options.into=0] a sandbox's userContextId; 0: a new one
   */
  sandboxBeside(tab, { isPrivate = false, tor = false, into = 0 } = {}) {
    const group = this.groupForTab(tab.id);
    const pane = group?.layout.paneForTab(tab.id);
    if (!pane) return;
    pane.active = tab.id;
    const userContextId = into || Mosaic.sandboxes.create({ isPrivate, tor }).userContextId;
    const fresh = isPrivate || tor;
    const url = fresh ? NEW_TAB_URL : this.sandboxAddress(tab);
    // (No room for another pane: a tab beside it in this one.)
    const room = this.roomToSplit(group, pane.id, "row");
    let entry = group;
    this.openTab(url, {
      userContextId,
      place: (t) =>
        room ? group.layout.split(pane.id, "row", t.id) : (entry = this.tabBeside(group, pane, t, tab.id)),
    });
    this.activeGroupId = entry.id;
    this.applyLayout();
    if (fresh) this.focusAddress();
    else this.focusArrived();
  },

  /**
   * `url` in a new tab of its own, in front, in a new private sandbox
   * (`tor`: one with Tor, the page loading once Tor's connected; `kept`:
   * a sandbox that isn't private): a link's menu.
   *
   * @param {string} url
   * @param {object} options
   * @param {boolean} [options.tor=false]
   * @param {boolean} [options.kept=false]
   * @param {boolean} [options.fromPage=false] loaded as a page would load it
   *   (pagePrincipal), not as one typed
   * @returns {MosaicTab|undefined} the new tab; from a pop-up, the one in the
   *   browser's window in front, or nothing with no such window
   */
  openPrivately(url, { tor = false, kept = false, fromPage = false } = {}) {
    if (this.popup) return this.mainShell()?.openPrivately(url, { tor, kept, fromPage });
    const { userContextId } = Mosaic.sandboxes.create(kept ? {} : { isPrivate: true, tor });
    const tab = this.newTopTab({ userContextId });
    this.load(tab, url, { fromPage });
    this.focusPage();
    return tab;
  },

  /**
   * A new Tor circuit for `tab` (a Tor tab's: its sandbox's, so the tabs
   * it opened too), and its page loaded again over it: a site that turned
   * away the last one's exit, say.
   *
   * @param {MosaicTab|null|undefined} tab none, or not a Tor tab: nothing happens
   */
  newTorCircuit(tab) {
    if (!tab || !Mosaic.tor.newCircuit(tab.gtab.userContextId)) return;
    this.reloadTab(tab);
  },

  /**
   * Tor's state changed (modules/Tor.sys.mjs): the new tab pages of Tor
   * tabs here show it; connected, the pages waiting for it load (those
   * whose wait ended when it couldn't start, and it's been tried again).
   *
   * @param {{ status: string, [field: string]: * }} info Tor's state now; `status` 'ready':
   *   connected
   */
  torChanged(info) {
    for (const tab of [...this.tabs.values()]) {
      if (!Mosaic.tor.isTor(tab.gtab.userContextId)) continue;
      if (tab.page && isPage(tab.page.href, NEW_TAB_URL)) tab.page.send("home:tor", info);
      if (info?.status === "ready" && tab.torWaiting && tab.gtab.isConnected)
        this.load(tab, tab.torWaiting, tab.torWaitingAs ?? {});
    }
  },

  // ---- Private windows, sandbox windows ----
  //
  // Windows like any other (tabs move in and out of them as between any
  // two), whose own new tabs are in sandboxes: a private window's all in one
  // private sandbox (signed in once, for every tab of it, and wiped once
  // they've closed, as Firefox's private windows are, but in a window that
  // can take tabs and give them), a sandbox window's each in one of its own.
  // A tab moved in keeps what it is; what a page opens stays in its sandbox,
  // as anywhere.

  /**
   * A new window of `kind` ("private", "tor", "sandbox"), from the palette.
   *
   * @param {"private"|"tor"|"sandbox"} kind
   */
  openKindWindow(kind) {
    const win = this.window.OpenBrowserWindow?.();
    if (win) win.pbArrival = (shell) => shell.becomeKind(kind);
  },

  /**
   * `url` in a new window, in sandbox `userContextId` (a page's link
   * there: "Open link in new window"), the window of its kind: a private
   * window's or a Tor window's new tabs in that same sandbox, a sandbox
   * window's each in its own.
   *
   * @param {string} url
   * @param {number} userContextId a sandbox's; not one: nothing happens
   */
  openInKindWindow(url, userContextId) {
    const sandbox = Mosaic.sandboxes.of(userContextId);
    if (!sandbox) return;
    const kind = sandbox.tor ? "tor" : sandbox.private ? "private" : "sandbox";
    const win = this.window.OpenBrowserWindow?.();
    if (!win) return;
    win.pbArrival = async (shell) => {
      // (Its own first tab, and its first page in it, to give way to the
      // link: Firefox loads that page into the tab in front, which would
      // be the link's, put in its place before.)
      const starting = () =>
        !shell.tabs.size ||
        [...shell.tabs.values()].some(
          (t) => !t.gtab.userContextId && (!shell.urlOf(t) || shell.urlOf(t) === "about:blank"),
        );
      for (let waited = 0; starting() && waited < FIRST_TAB_WAIT && !shell.window.closed; waited += 20)
        await new Promise((done) => shell.window.setTimeout(done, 20));
      if (kind !== "sandbox") shell.windowSandbox = userContextId;
      shell.becomeKind(kind, { url, userContextId });
    };
  },

  /**
   * As it's opened (before it's shown): its kind, and its first tab, the new
   * tab page, in what its new tabs are in.
   * (`first`: { url, userContextId }, what its first tab opens instead,
   * and in what: a link in a new window: openInKindWindow.)
   *
   * @param {"private"|"tor"|"sandbox"} kind
   * @param {{ url: string, userContextId: number }|null} [first=null]
   */
  becomeKind(kind, first = null) {
    this.kind = kind;
    for (const tab of [...this.tabs.values()]) {
      if (tab.gtab.userContextId) continue;
      const pane = this.groupForTab(tab.id)?.layout.paneForTab(tab.id);
      if (!pane) continue;
      const fresh = first
        ? this.openTab(first.url, { place: () => {}, userContextId: first.userContextId })
        : this.openTab(NEW_TAB_URL, { place: () => {} });
      first = null;
      pane.tabs.splice(pane.tabs.indexOf(tab.id), 1, fresh.id);
      if (pane.active === tab.id) pane.active = fresh.id;
      this.forgetTab(tab);
      this.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
    }
    this.applyLayout();
    try {
      this.takeExternalLinks();
      this.takeOwnTabs();
    } catch (error) {
      console.error("Mosaic Browser: links from other apps into a private or sandbox window", error);
    }
  },

  /**
   * Tabs Firefox opens in it in no sandbox, from no page (an extension's
   * tabs.create, say): in what the window's new tabs are in from the start,
   * before anything of them loads, rather than moved there after
   * (onTabOpen). Not one moved in from another window, which keeps what it
   * is, one Firefox brings back (its session's, loaded by it), one opened
   * from a tab here (in that tab's, as Firefox has it), nor one whose
   * sandbox (or none) was asked for.
   */
  takeOwnTabs() {
    const gBrowser = this.gBrowser;
    if (gBrowser.pbOwnTabs) return;
    const addTab = gBrowser.addTab.bind(gBrowser);
    gBrowser.addTab = (uri, params = /** @type {*} */ ({})) => {
      if (
        !this.kind ||
        this.window.closed ||
        !params ||
        params.userContextId != null ||
        params.skipLoad ||
        params.eventDetail?.adoptedTab ||
        params.openerBrowser ||
        params.relatedToCurrent
      ) {
        return addTab(uri, params);
      }
      const userContextId = this.newTabSandbox();
      let { triggeringPrincipal } = params;
      // (An extension that mayn't run in the window's sandbox: its tab's an
      // ordinary one, not one of the sandbox's.)
      const addon = triggeringPrincipal?.addonId;
      if (addon && !Extensions.allowedIn(addon, userContextId))
        return addTab(uri, { ...params, eventDetail: { ...(params.eventDetail ?? {}), pbKeptOrdinary: true } });
      // (What asked for it, as of that sandbox: an extension's page, say.)
      if (triggeringPrincipal?.isContentPrincipal)
        triggeringPrincipal = Services.scriptSecurityManager.principalWithOA(triggeringPrincipal, {
          ...triggeringPrincipal.originAttributes,
          userContextId,
        });
      return addTab(uri, { ...params, userContextId, triggeringPrincipal });
    };
    gBrowser.pbOwnTabs = true;
  },

  /**
   * Links from other apps into this window (BrowserDOMWindow.openURI with
   * OPEN_EXTERNAL), which Firefox opens in no sandbox (as the pref
   * browser.link.force_default_user_context_id_for_external_opens has it,
   * not in one it guesses from the open tabs): in a private or sandbox
   * window, opened by us in the window's own (newTabSandbox) from the start,
   * before anything of them loads; in any other, where links from other apps
   * are set to open (../links.mjs: a sandbox, a private tab, Tor, or asked),
   * Firefox's way for a normal tab. (Firefox's own object, not what the window
   * hands out for it: that's read-only.)
   *
   * @returns {boolean} whether they're ours now (false: the window hasn't
   *   Firefox's yet)
   */
  takeExternalLinks() {
    const own = this.window.browserDOMWindow?.wrappedJSObject ?? this.window.browserDOMWindow;
    if (!own) return false;
    if (own.pbExternalLinks) return true;
    const openURI = own.openURI.bind(own);
    const W = Ci.nsIBrowserDOMWindow;
    const newTab = [
      W.OPEN_DEFAULTWINDOW,
      W.OPEN_NEWTAB,
      W.OPEN_NEWTAB_FOREGROUND,
      W.OPEN_NEWTAB_BACKGROUND,
      W.OPEN_NEWTAB_AFTER_CURRENT,
    ];
    /** @type {LinkOpener["openURI"]} */
    own.openURI = (uri, info, where, flags, ...rest) => {
      if (info || !uri || !(flags & W.OPEN_EXTERNAL) || !newTab.includes(where) || this.window.closed)
        return openURI(uri, info, where, flags, ...rest);
      const background = where === W.OPEN_NEWTAB_BACKGROUND;
      if (!this.kind) {
        const opened = this.openExternalLink?.(uri.spec, { background });
        return opened === undefined
          ? openURI(uri, info, where, flags, ...rest)
          : (opened?.gtab.linkedBrowser.browsingContext ?? null);
      }
      const tab = this.openTab(uri.spec, { userContextId: this.newTabSandbox(), background });
      if (!background) this.showTab(tab);
      return tab.gtab.linkedBrowser.browsingContext;
    };
    own.pbExternalLinks = true;
    return true;
  },

  /**
   * Links from other apps taken (takeExternalLinks) as the window starts, or,
   * if Firefox hasn't made its part for them yet, once it's done starting.
   */
  watchExternalLinks() {
    if (this.popup || this.takeExternalLinks()) return;
    const started = (/** @type {nsISupports} */ win) => {
      if (win !== this.window) return;
      Services.obs.removeObserver(started, "browser-delayed-startup-finished");
      if (!this.window.closed && !this.abandoned) this.takeExternalLinks();
    };
    Services.obs.addObserver(started, "browser-delayed-startup-finished");
  },

  /**
   * "Open in a normal tab" (a sandbox's tab, a private tab's or a Tor tab's
   * menu): its page again in a normal tab, with the user's own sign-ins, in
   * the tab's place; the tab itself closes (a page with unsaved work asked
   * first, and kept if the user stays). Its history stays with its sandbox.
   * A link from another app opened signed out, trusted after all.
   *
   * @param {MosaicTab} tab
   */
  async unsandboxTab(tab) {
    if (!this.sandboxOf(tab) && !this.keptOf?.(tab)) return;
    if (await this.gBrowser.runBeforeUnloadForTabs([tab.gtab])) return;
    const group = this.tabs.get(tab.id) === tab && this.groupForTab(tab.id);
    const pane = group && group.layout.paneForTab(tab.id);
    if (!pane) return;
    const fresh = this.openTab(this.sandboxAddress(tab), { place: () => {} });
    pane.tabs.splice(pane.tabs.indexOf(tab.id), 1, fresh.id);
    if (pane.active === tab.id) pane.active = fresh.id;
    const keyboard = this.focusedTab() === fresh;
    this.forgetTab(tab);
    this.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
    this.applyLayout();
    if (keyboard) this.focusArrived();
  },

  /**
   * What a new tab of this window's own is in (openTab): a private window's
   * sandbox (a new one if that's ended), a Tor window's the same with Tor,
   * a sandbox of its own in a sandbox window, or none.
   *
   * @returns {number} the sandbox's userContextId; 0: none
   */
  newTabSandbox() {
    if (this.kind === "private" || this.kind === "tor") {
      if (!Mosaic.sandboxes.of(this.windowSandbox))
        this.windowSandbox = Mosaic.sandboxes.create(
          this.kind === "tor" ? { tor: true } : { isPrivate: true },
        ).userContextId;
      return this.windowSandbox;
    }
    return this.kind === "sandbox" ? Mosaic.sandboxes.create().userContextId : 0;
  },

  /**
   * The window's kind, for its mark in the tab strip; null for an ordinary one.
   *
   * @returns {{ kind: string, color: string }|null}
   */
  windowKindState() {
    if (!this.kind) return null;
    return { kind: this.kind, color: Mosaic.sandboxes.COLORS[this.kind] ?? Mosaic.sandboxes.COLORS.sandbox };
  },
};
