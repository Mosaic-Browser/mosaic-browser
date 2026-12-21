// @ts-check
/**
 * @file
 * A window's sidebar: its state, as its view is told it (ui/sidebar.js), and
 * the messages from its view.
 */

import { Mosaic, GAP, RADIUS, copyText, shownHost, webHost, baseDomain } from "../common.mjs";
import { RAIL, HEADER, CHANGED_AFTER, siteOfPanel, keptRunning } from "./common.mjs";

const { Sidebar } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sidebar.sys.mjs");
const { Panels } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Panels.sys.mjs");
const { History } = ChromeUtils.importESModule("chrome://mosaic/content/modules/History.sys.mjs");
const { Icons } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Icons.sys.mjs");

// The count a site puts in its title: "(3) Inbox", "[12] Chat", "Inbox (3)".
const BADGE = /^\s*[([](\d{1,4}\+?)[)\]]|[([](\d{1,4}\+?)[)\]]\s*$/;

/**
 * The sidebar's view told and heard, a part of a window's Shell: its methods,
 * added to the Shell's own (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Its state, for its view ----

  /**
   * Its state to its view a moment from now (sendSidebarState): changes that
   * come together are told of once.
   */
  sendSidebarStateSoon() {
    if (!this.sidebar || this.sidebar.timers.has("state")) return;
    this.sidebar.timers.set(
      "state",
      this.window.setTimeout(() => {
        this.sidebar.timers.delete("state");
        if (!this.window.closed) this.sendSidebarState();
      }, CHANGED_AFTER),
    );
  },

  /**
   * Where a sidebar site's page (`tab`) really is, for its header: its
   * host, and whether that's another site than the one pinned (a link, a
   * redirect or its script took it there: its title and icon are its own
   * to set). { host, pinned (the pinned one's site), elsewhere }.
   *
   * @param {MosaicTab} tab
   * @returns {{ host: string, pinned: string, elsewhere: boolean }}
   */
  sidebarSiteWhere(tab) {
    // (A web page's host as it's shown, its port too, and its site: its host, where it has none.)
    const where = (/** @type {string} */ url) => {
      const host = webHost(url);
      return host === null ? null : { host: new URL(url).host, site: baseDomain(url) ?? host };
    };
    const now = where(this.urlOf(tab));
    const pinned = where(Sidebar.site(siteOfPanel(this.sidebar.panel))?.url ?? "");
    return {
      host: now?.host ?? "",
      pinned: pinned?.site ?? "",
      elsewhere: Boolean(now && pinned && now.site !== pinned.site),
    };
  },

  /**
   * Its state to its view (ui/sidebar.js): whether it's out and its panel open,
   * how it's set, its panels and pinned sites, the site showing (its title,
   * where it is, back and forward), and the page in front (for Notes, and to
   * offer for pinning).
   */
  sendSidebarState() {
    if (!this.sidebarView || this.window.closed) return;
    const settings = Sidebar.settings();
    const site = this.sidebarSiteTab();
    const focused = this.focusedTab();
    const host = focused ? shownHost(this.urlOf(focused)) : "";
    this.sidebarView.webContents.send(
      "sidebar:state",
      /** @satisfies {SidebarViewState} */ ({
        out: this.sidebarOut(),
        shown: Boolean(this.sidebar.shown),
        peeking: Boolean(this.sidebar.peeking),
        split: Boolean(this.sidebar.split), // (its own button atop its icons)
        open: Boolean(this.sidebar.open) && this.sidebarOut(),
        pinned: settings.pinned,
        side: settings.side,
        width: settings.width, // (its panel's, as set: in a narrow window, it's narrower)
        panel: this.sidebar.panel,
        panels: this.ownSidebarPanels(),
        sites: Sidebar.sites().map((s) => this.sidebarSiteSummary(s)),
        site: site
          ? {
              ...this.navState(site),
              title: this.titleOf(site),
              loading: this.showsLoading(site),
              where: this.sidebarSiteWhere(site),
            }
          : null,
        elsewhere: this.sidebarShowsElsewhere(),
        // (Notes for the site of the page in front: its host, if it can have one.)
        host: Mosaic.notes.canKeep(host) ? host : "",
        pageUrl: focused ? this.urlOf(focused) : "",
        pageTitle: focused ? this.titleOf(focused) : "",
        sizes: {
          rail: RAIL,
          header: HEADER,
          radius: RADIUS,
          gap: GAP,
          minWidth: Sidebar.MIN_WIDTH,
          maxWidth: Sidebar.MAX_WIDTH,
        },
      }),
    );
  },

  /**
   * A pinned site, as its icon in the rail shows it (a custom panel's: its
   * emoji or letters).
   *
   * @param {SidebarSite} site a pinned site or custom panel (Sidebar.sys.mjs)
   * @returns {SidebarSiteSummary}
   */
  sidebarSiteSummary(site) {
    const tab =
      this.sidebarTabs.get(site.id) ??
      (keptRunning(site) ? this.panelElsewhere(site.id)?.sidebarTabs.get(site.id) : null);
    const title = tab ? (tab.gtab.label ?? "") : "";
    const count = BADGE.exec(title);
    const panel = site.kind === "panel";
    return {
      id: site.id,
      title: site.title,
      url: site.url,
      panel,
      icon: panel ? Panels.iconUrl(site.icon) : this.sidebarSiteIcon(site, tab),
      badge: count ? (count[1] ?? count[2]) : "",
      loaded: Boolean(tab && !this.asleep(tab)),
      mobile: Boolean(site.mobile),
      sandbox: Boolean(site.sandbox),
      sleep: site.sleep !== false,
    };
  },

  /**
   * A pinned site's icon: its tab's, as Firefox made it (a raster one
   * decoded in the page's own process: FaviconLoader), but not an SVG, the
   * site's own; else the one made of what Firefox kept for the site, in the
   * decoder's process (Icons.keptFor; '' until it's there). Not page-icon:,
   * which is what Firefox kept as it is (an SVG, or one imported from
   * another browser).
   *
   * @param {SidebarSite} site
   * @param {MosaicTab|null} tab ours for its tab, if it has one
   * @returns {string} an address to draw it from, or ''
   */
  sidebarSiteIcon(site, tab) {
    const live = tab && this.faviconOf(tab);
    if (live && !/^data:image\/svg\+xml/i.test(live)) return live;
    return Icons.instance.keptFor(site.url) ?? "";
  },

  // ---- Messages from its view ----

  /**
   * A message from its view (ui/sidebar.js), acted on: `channel` says what was
   * done there (an icon clicked, its panel dragged, a site's menu asked for, a
   * tab, bookmark or download chosen...), `args` what with.
   *
   * @param {string} channel
   * @param {*[]} args
   * @returns {*} nothing callers use
   */
  handleSidebarMessage(channel, args) {
    const [a, b, c] = args;
    switch (channel) {
      case "ui:tip":
        // (Not as it goes: its buttons are going with it.)
        return this.sidebarOut() && this.showTip?.(this.sidebarView, a, b, c);
      case "ui:tip-hide":
        return this.hideTip?.(this.sidebarView);
      case "sidebar:panel":
        return this.showSidebarPanel(String(a), { toggle: true }); // (its icon clicked)
      case "sidebar:hide":
        return this.hideSidebarPanel();
      case "sidebar:panel-here": {
        const id = siteOfPanel(this.sidebar?.panel);
        return id ? this.bringPanelHere(id) : undefined;
      }
      case "sidebar:escape":
        return this.sidebar.open ? this.hideSidebarPanel() : this.sidebar.peeking && this.closeSidebar();
      case "sidebar:toggle":
        return this.toggleSidebar(); // (its own button, in a split)
      case "sidebar:pin":
        return this.pinSidebarPanel(a === true);
      case "sidebar:resize":
        return this.resizeSidebar(Number(a), b === true);
      case "sidebar:site-nav":
        return this.sidebarSiteNav(String(a));
      case "sidebar:site-menu":
        return this.openSidebarSiteMenu(String(a), b);
      case "sidebar:panel-menu":
        return this.openSidebarPanelMenu(String(a), b);
      case "sidebar:add-site":
        return this.askToPinSite(a);
      case "sidebar:move-site":
        return Sidebar.moveSite(String(a), Number(b));
      case "sidebar:open":
        return this.openFromSidebar(String(a ?? ""), String(b ?? "current"));
      case "sidebar:tab":
        return a && typeof a === "object" && this.sidebarTabAct(a);
      case "sidebar:media":
        return this.sidebarMediaAct?.(a);
      case "sidebar:gaming":
        return this.sidebarGamingAct?.(String(a ?? ""));
      case "sidebar:note":
        return Mosaic.notes.set(String(a ?? ""), String(b ?? ""));
      case "sidebar:download":
        return Mosaic.downloads.act(String(a), String(b ?? ""), this, { scope: this.downloadsScope() });
      case "sidebar:history-remove":
        return History.remove([String(a ?? "")]);
      case "sidebar:bookmark-menu":
        return this.openBookmarkMenu?.(a, b);
      case "sidebar:bookmark-move":
        return a && typeof a === "object" && this.moveBookmark?.(a);
      case "sidebar:new-folder":
        return this.askForBookmarkFolder?.(a ? String(a) : null);
      case "sidebar:open-page":
        // (Its panels' "see all": the downloads page, the history page.)
        if (a === "history") return this.openHistoryPage?.();
        if (a === "downloads") return this.openDownloadsPage?.();
        if (a === "settings") return this.openSettingsPage?.("sidebar");
        return undefined;
      case "sidebar:copy":
        return copyText(String(a ?? ""));
    }
    return undefined;
  },
};
