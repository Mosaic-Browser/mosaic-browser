// @ts-check
/**
 * @file
 * A window's sidebar: pinned sites' pages. Each a tab of the window's own,
 * hidden, made when its site's first shown, shown where its panel is, put to
 * sleep unused; a custom panel that keeps running moved to the window that
 * shows it.
 */

import { Mosaic, RADIUS } from "../common.mjs";
import { siteOfPanel, keptRunning } from "./common.mjs";

const { Sidebar } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sidebar.sys.mjs");
const { Panels } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Panels.sys.mjs");
const { restMs } = ChromeUtils.importESModule("chrome://mosaic/content/modules/core/rest-times.sys.mjs");
const { SessionStore } = ChromeUtils.importESModule("moz-src:///browser/components/sessionstore/SessionStore.sys.mjs");

/**
 * The sidebar's sites' pages, a part of a window's Shell: its methods, added to
 * the Shell's own (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Pinned sites' pages ----

  /**
   * Ours for the site whose panel shows, its tab made if it hasn't been
   * (not a custom panel kept running whose page is in another window).
   *
   * @returns {MosaicTab|null} null if no site's panel shows
   */
  sidebarSiteTab() {
    const id = siteOfPanel(this.sidebar?.panel);
    if (!id || !this.sidebarIsOpen()) return null;
    const site = Sidebar.site(id);
    if (!site || (keptRunning(site) && this.panelElsewhere(site.id))) return null;
    return this.siteTab(site);
  },

  /**
   * The window whose sidebar has custom panel `id`'s page, if it's another.
   *
   * @param {string} id
   * @returns {MosaicShell|null} null if it's here, or nowhere
   */
  panelElsewhere(id) {
    if (this.sidebarTabs?.has(id)) return null;
    /** @type {MosaicShell|null} */
    let other = null;
    Mosaic.forEachShell((shell) => {
      if (shell !== this && !shell.window.closed && shell.sidebarTabs?.has(id)) other = shell;
    });
    return other;
  },

  /**
   * Whether the custom panel showing here has its page in another window.
   *
   * @returns {boolean}
   */
  sidebarShowsElsewhere() {
    const id = siteOfPanel(this.sidebar?.panel);
    return Boolean(id && this.sidebarIsOpen() && keptRunning(Sidebar.site(id)) && this.panelElsewhere(id));
  },

  /**
   * A custom panel kept running, its page moved here from the window that
   * has it, running still (Firefox's adoptTab, as for a tab dragged to
   * another window); that window's sidebar says it's here now. Whether it
   * was (Firefox won't, between a private window and another).
   *
   * @param {string} id
   * @returns {boolean}
   */
  bringPanelHere(id) {
    const other = this.panelElsewhere(id);
    const from = other?.sidebarTabs.get(id);
    const site = Sidebar.site(id);
    if (!from || !keptRunning(site) || this.popup || this.window.closed) return false;
    let gtab = null;
    this.sidebarOpening = true;
    try {
      gtab = this.gBrowser.adoptTab(from.gtab, { tabIndex: this.gBrowser.tabs.length });
    } catch (error) {
      console.error("Mosaic Browser: a custom panel to another window", error);
    } finally {
      this.sidebarOpening = false;
    }
    if (!gtab) return false;
    other.dropSiteTab(id);
    this.addSiteTab(site, gtab);
    if (!other.window.closed) {
      other.applyLayout();
      other.sendSidebarStateSoon();
    }
    this.applyLayout();
    this.sendSidebarStateSoon();
    return true;
  },

  /**
   * Its custom panels kept running, to another window (not a pop-up), as
   * this one closes.
   */
  handPanelsOn() {
    if (Services.startup.shuttingDown || !this.sidebarTabs) return;
    for (const id of [...this.sidebarTabs.keys()]) {
      if (!keptRunning(Sidebar.site(id))) continue;
      /** @type {MosaicShell|null} */
      let to = null;
      Mosaic.forEachShell((shell) => {
        if (!to && shell !== this && !shell.popup && !shell.window.closed && shell.sidebarTabs) to = shell;
      });
      to?.bringPanelHere(id);
    }
  },

  /**
   * Ours for `site`'s tab in this window, made if it hasn't been; and made
   * again if Firefox closed it, or the site's sign-ins or phone layout changed
   * since.
   *
   * @param {SidebarSite} site a pinned site or custom panel (Sidebar.sys.mjs)
   * @returns {MosaicTab}
   */
  siteTab(site) {
    let tab = this.sidebarTabs.get(site.id);
    if (tab && (tab.gtab.closing || !tab.gtab.isConnected)) {
      this.dropSiteTab(site.id);
      tab = null;
    }
    if (tab && (tab.userContextId !== (site.sandbox || 0) || tab.mobile !== Boolean(site.mobile))) {
      // (Its sign-ins or its phone layout changed: made again, as it now is.)
      this.closeSiteTab(site.id);
      tab = null;
    }
    return tab ?? this.makeSiteTab(site);
  },

  /**
   * A hidden tab of the window's own for `site`: never in the strip
   * (onTabOpen leaves it be), nor in the session (marked for leaveOut).
   *
   * @param {SidebarSite} site
   * @returns {MosaicTab} ours for the tab
   */
  makeSiteTab(site) {
    const gBrowser = this.gBrowser;
    let gtab;
    this.sidebarOpening = true;
    try {
      gtab = gBrowser.addTrustedTab("about:blank", {
        inBackground: true,
        skipAnimation: true,
        userContextId: site.sandbox || 0,
      });
    } finally {
      this.sidebarOpening = false;
    }
    const tab = this.addSiteTab(site, gtab);
    try {
      if (site.mobile) gtab.linkedBrowser.browsingContext.customUserAgent = Sidebar.mobileUserAgent;
    } catch {}
    // (A custom panel's, once its extension's running: Panels.sys.mjs.)
    if (site.kind === "panel") {
      Panels.whenReady(site.id).then(
        (url) => url && this.sidebarTabs.get(site.id) === tab && this.load(tab, url),
        (error) => console.error("Mosaic Browser: a custom panel", error),
      );
    } else {
      this.load(tab, site.url);
    }
    return tab;
  },

  /**
   * `gtab` ours as `site`'s page: hidden, and left out of the session.
   *
   * @param {SidebarSite} site
   * @param {FirefoxTab} gtab Firefox's tab
   * @returns {MosaicTab} ours for the tab
   */
  addSiteTab(site, gtab) {
    gtab.pbSidebarSite = site.id;
    try {
      SessionStore.setCustomTabValue(gtab, Sidebar.SESSION_KEY, site.id);
    } catch {}
    this.gBrowser.hideTab(gtab);
    /** @type {MosaicTab} */
    const tab = {
      id: `t${Mosaic.ids.tab++}`,
      gtab,
      owner: this,
      sidebarSite: site.id,
      userContextId: site.sandbox || 0,
      mobile: Boolean(site.mobile),
      hibernating: false,
      hiddenAt: Date.now(),
      volume: 1,
      homeInSplit: null,
      blockedPopups: [],
      asks: [],
      page: null,
    };
    this.tabOfElement.set(gtab, tab);
    this.sidebarTabs.set(site.id, tab);
    return tab;
  },

  /**
   * Custom panels set to keep running: each one's page made here (hidden,
   * running) if no window has it; none while the sidebar's turned off.
   */
  keepPanelsRunning() {
    if (this.popup || this.window.closed || !this.sidebarTabs || !this.sidebarOn()) return;
    for (const panel of Sidebar.sites()) {
      if (panel.kind !== "panel" || panel.sleep !== false) continue;
      let anywhere = false;
      Mosaic.forEachShell((shell) => {
        if (shell.sidebarTabs?.has(panel.id)) anywhere = true;
      });
      if (!anywhere) this.siteTab(panel);
    }
  },

  /**
   * A custom panel's page, if it's open here, loaded again (saved in
   * Settings), none of it as it was kept.
   *
   * @param {string} id
   */
  reloadPanel(id) {
    const tab = this.sidebarTabs?.get(id);
    if (!tab || this.asleep(tab)) return;
    Panels.whenReady(id).then((url) => {
      const browser = tab.gtab.linkedBrowser;
      if (!url || this.sidebarTabs.get(id) !== tab || !browser) return;
      if (browser.currentURI?.spec === url) browser.reloadWithFlags(Ci.nsIWebNavigation.LOAD_FLAGS_BYPASS_CACHE);
      else this.load(tab, url);
    });
  },

  /**
   * The tab of site `siteId` here closed (its page isn't asked, and it isn't
   * kept to reopen), and ours no more. Nothing if it has none.
   *
   * @param {string} siteId
   */
  closeSiteTab(siteId) {
    const tab = this.sidebarTabs.get(siteId);
    if (!tab) return;
    this.dropSiteTab(siteId);
    try {
      this.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true, skipSessionStore: true });
    } catch {}
  },

  /**
   * The tab of site `siteId` ours no more (its dialogs dropped); Firefox's tab
   * itself is left as it is.
   *
   * @param {string} siteId
   */
  dropSiteTab(siteId) {
    const tab = this.sidebarTabs.get(siteId);
    if (!tab) return;
    this.sidebarTabs.delete(siteId);
    this.tabOfElement.delete(tab.gtab);
    this.dropDialogs?.(tab);
  },

  /**
   * The sites changed (pinned, unpinned, changed in another window): the
   * pages of those gone close.
   */
  syncSidebarSites() {
    const ids = new Set(Sidebar.sites().map((s) => s.id));
    for (const siteId of [...this.sidebarTabs.keys()]) if (!ids.has(siteId)) this.closeSiteTab(siteId);
  },

  /**
   * A site's tab closed by Firefox (its page closed itself, say).
   *
   * @param {FirefoxTab} gtab Firefox's tab
   */
  onSiteTabClose(gtab) {
    const siteId = gtab.pbSidebarSite;
    if (this.sidebarTabs.get(siteId)?.gtab === gtab) this.dropSiteTab(siteId);
    this.sendSidebarStateSoon();
  },

  /**
   * The tab in the sidebar shows (woken if it slept: its page made again,
   * and in the phone layout, if it's set to be, before it loads), placed at
   * `rect`, as faded in as its panel is (`opacity`).
   *
   * @param {MosaicTab} tab
   * @param {Rect} rect
   * @param {number} [opacity=1] 0 to 1
   */
  showSidebarPage(tab, rect, opacity = 1) {
    if (!tab.gtab.linkedPanel) {
      try {
        this.gBrowser.insertBrowser(tab.gtab);
        if (tab.mobile) tab.gtab.linkedBrowser.browsingContext.customUserAgent = Sidebar.mobileUserAgent;
      } catch (error) {
        console.error("Mosaic Browser: waking a site in the sidebar", error);
      }
    }
    this.showBrowsers([tab.gtab]);
    tab.hiddenAt = 0;
    this.placePage(tab, rect, RADIUS, null, opacity);
  },

  /**
   * A site's page (`tab`) out of sight; when it went is kept, for putting it to
   * sleep (restSidebarSites).
   *
   * @param {MosaicTab} tab
   */
  hideSidebarPage(tab) {
    this.hidePage(tab);
    tab.hiddenAt ||= Date.now();
  },

  /**
   * Ours for the site's page that shows, if it's been made (never made here).
   *
   * @returns {MosaicTab|null}
   */
  sidebarShownTab() {
    return this.sidebarIsOpen() ? (this.sidebarTabs.get(siteOfPanel(this.sidebar.panel)) ?? null) : null;
  },

  /**
   * Its page that shows, for Firefox to keep active (splitViewBrowsers).
   *
   * @returns {FirefoxBrowser[]} its, or none
   */
  sidebarShownBrowsers() {
    const tab = this.sidebarShownTab();
    return tab?.gtab.linkedBrowser ? [tab.gtab.linkedBrowser] : [];
  },

  /**
   * Whether `tab` (a site's) shows in the sidebar now.
   *
   * @param {MosaicTab|null} tab
   * @returns {boolean}
   */
  sidebarShows(tab) {
    return Boolean(tab?.sidebarSite) && this.sidebarIsOpen() && siteOfPanel(this.sidebar.panel) === tab.sidebarSite;
  },

  /**
   * Ours for a tab's id: the strip's, or a site's.
   *
   * @param {string} id
   * @returns {MosaicTab|null}
   */
  anyTab(id) {
    return this.tabs.get(id) ?? [...(this.sidebarTabs?.values() ?? [])].find((t) => t.id === id) ?? null;
  },

  /**
   * Sites unused for as long as a background tab sleeps after go to sleep
   * (those set to), unless they're playing sound, or tabs are set not to rest.
   */
  restSidebarSites() {
    if (this.window.closed || !this.store.getSetting("restTabs", true)) return;
    const after = restMs(this.store, "sleepAfter");
    const now = Date.now();
    let slept = false;
    for (const [siteId, tab] of this.sidebarTabs) {
      const site = Sidebar.site(siteId);
      if (
        !site ||
        site.sleep === false ||
        !tab.hiddenAt ||
        now - tab.hiddenAt < after ||
        this.asleep(tab) ||
        tab.gtab.soundPlaying
      )
        continue;
      try {
        this.gBrowser.discardBrowser(tab.gtab);
        slept = true;
      } catch {}
    }
    if (slept) this.sendSidebarStateSoon();
  },

  /**
   * The header's buttons, for the site showing.
   *
   * @param {string} action 'back', 'forward', 'reload' (stop, while it's
   *   loading), 'home' or 'open-tab'
   */
  sidebarSiteNav(action) {
    const tab = this.sidebarSiteTab();
    const site = tab && Sidebar.site(tab.sidebarSite);
    const browser = tab?.gtab.linkedBrowser;
    if (!site || !browser) return;
    switch (action) {
      case "back":
        if (browser.canGoBack) browser.goBack();
        break;
      case "forward":
        if (browser.canGoForward) browser.goForward();
        break;
      case "reload":
        if (this.showsLoading(tab)) browser.stop();
        else browser.reload();
        break;
      case "home":
        this.load(tab, site.url);
        break;
      case "open-tab": {
        // (Its page in a tab of the strip, at its address; the sidebar's stays.)
        const url = this.urlOf(tab);
        if (url && url !== "about:blank") this.openTab(url, { background: false, userContextId: site.sandbox || 0 });
        this.applyLayout();
        break;
      }
    }
    this.sendSidebarStateSoon();
  },
};
