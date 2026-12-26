// @ts-check
/**
 * @file
 * What the window tells its views: everything the strip and toolbar show
 * (ui/shell.js) and each pane's bar (ui/pane.js), put together from the
 * tabs (a tab's title, icon, whether it's loading or asleep, what its
 * address bar shows) and sent a moment after something changes, once for
 * however many changes. And the new tab pages told what changed for them.
 * (Part of a window's Shell: ../shell.mjs.)
 */
import {
  Mosaic,
  NEW_TAB_URL,
  isPage,
  isOwnPage,
  GAP,
  STATE_EVERY,
  MAP_AREA,
  MAP_GAP,
  t,
  rtl,
  baseDomain,
} from "../common.mjs";

const { Settings } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Settings.sys.mjs");
const { Updates } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Updates.sys.mjs");

/**
 * This part of a window's Shell: its methods, added to the Shell's own
 * (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Whether the UI shows a tab as loading. Our own pages are there at once,
   * so they never do.
   *
   * @param {MosaicTab|undefined} tab none: false
   * @returns {boolean}
   */
  showsLoading(tab) {
    if (!tab?.gtab.hasAttribute("busy")) return false;
    return !isOwnPage(tab.loadingUrl ?? this.urlOf(tab));
  },

  /**
   * Whether `tab` is asleep: Firefox has no page loaded in it (discarded, or
   * brought back and not yet shown).
   *
   * @param {{ gtab: FirefoxTab }} tab
   * @returns {boolean}
   */
  asleep(tab) {
    return tab.gtab.hasAttribute("pending");
  },

  /**
   * (A new tab page is "New tab", whatever Firefox calls it while it loads:
   * its address, or its own name for an empty tab.)
   *
   * @param {MosaicTab} tab
   * @returns {string} its title; its address, if it has none
   */
  titleOf(tab) {
    const url = this.urlOf(tab);
    const label = tab.gtab.label;
    if (this.isNewTabPage(tab) && (!label || /^(about:|chrome:)/.test(label) || label === this.emptyTabTitle()))
      return t("prompts-new-tab-title");
    return label || url;
  },

  /**
   * Firefox's own name for an empty tab ("New Tab", in its language), read
   * once; null if it can't be had.
   *
   * @returns {string|null}
   */
  emptyTabTitle() {
    if (this.firefoxEmptyTitle === undefined) {
      try {
        this.firefoxEmptyTitle = this.gBrowser.tabContainer.emptyTabTitle;
      } catch {
        this.firefoxEmptyTitle = null;
      }
    }
    return this.firefoxEmptyTitle;
  },

  /**
   * (Our own pages say theirs, a picture in the page: they're in this
   * process, so it's read from them; or, asleep, from the page's file.)
   *
   * @param {MosaicTab} tab
   * @returns {string|null} its icon's address; null: none
   */
  faviconOf(tab) {
    const url = this.urlOf(tab);
    if (isOwnPage(url)) {
      const page = url.replace(/[?#].*$/, "");
      const icons = Mosaic.pageIcons;
      try {
        const href = /** @type {*} */ (tab.gtab.linkedBrowser)?.contentDocument?.querySelector(
          'link[rel="icon"]',
        )?.href;
        if (href !== undefined) icons.set(page, href?.startsWith("data:image/") ? href : null);
      } catch {}
      if (!icons.has(page)) {
        icons.set(page, null);
        this.window
          .fetch(page)
          .then((r) => r.text())
          .then((html) => {
            const href = /<link rel="icon" href="([^"]+)"/.exec(html)?.[1] ?? null;
            icons.set(page, href?.startsWith("data:image/") ? href.replace(/&amp;/g, "&") : null);
            if (href && !this.window.closed) this.sendStateSoon();
          })
          .catch(() => {});
      }
      return icons.get(page);
    }
    const icon = this.gBrowser.getIcon(tab.gtab);
    if (!icon || /^chrome:\/\/global\/skin\/icons\/defaultFavicon/.test(icon)) return null;
    // (A site's SVG icon, as its bytes: drawn in its tab's own process, as
    // Firefox's strip has it drawn, never here in the browser's; a tab with
    // no page process now, asleep, shows none.)
    if (/^data:image\/svg\+xml/i.test(icon)) {
      const contentParentId = tab.gtab.linkedBrowser?.browsingContext?.currentWindowGlobal?.contentParentId;
      if (contentParentId === undefined) return null;
      const { FaviconUtils } = ChromeUtils.importESModule("moz-src:///toolkit/modules/FaviconUtils.sys.mjs");
      const colorScheme = this.window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      return FaviconUtils.getMozRemoteImageURL(icon, {
        size: Math.floor(16 * this.window.devicePixelRatio),
        colorScheme,
        contentParentId,
      });
    }
    return icon;
  },

  /**
   * What an address bar shows for `tab`: its address and site, how safe it is,
   * whether it can go back and forward, its zoom, whether it's loading, its
   * sandbox, and its buttons' state (pop-ups blocked, the bookmark star, reader
   * view, translation).
   *
   * @param {MosaicTab} tab
   * @returns {NavState}
   */
  navState(tab) {
    const browser = tab.gtab.linkedBrowser;
    let zoom = 100;
    try {
      zoom = Math.round((this.window.ZoomManager?.getZoomForBrowser(browser) ?? 1) * 100);
    } catch {}
    const url = this.displayUrl(tab);
    return {
      url,
      site: baseDomain(url) ?? "", // (what the address bar never cuts into, shortening it)
      security: this.securityOfTab(tab)?.replace(/^unchecked$/, "other"), // (not yet known: no lock)
      blockedPopups: this.blockedPopupsOf?.(tab).length ?? 0,
      canGoBack: Boolean(browser?.canGoBack),
      canGoForward: Boolean(browser?.canGoForward),
      zoom,
      loading: this.showsLoading(tab),
      sandbox: this.markOf(tab), // (its sandbox, or its kept sandbox: ../kept-sandboxes.mjs)
      bookmarked: this.bookmarkedState?.(this.urlOf(tab)) ?? null,
      reader: this.readerState?.(tab) ?? null,
      translate: this.translateState?.(tab) ?? null,
    };
  },

  /**
   * One entry in the tab strip.
   *
   * @param {MosaicGroup} group
   * @returns {StripEntry} `split`: a split's map and titles, null for a lone
   *   tab
   */
  groupSummary(group) {
    const layout = group.layout;
    const lead = this.tabs.get(layout.focusedPane.active);
    const tabs = layout.tabs().map((id) => this.tabs.get(id));
    /** @type {StripEntry} */
    const summary = {
      id: group.id,
      tabId: layout.isSplit ? null : lead.id,
      active: group.id === this.activeGroupId,
      pinned: Boolean(group.pinned),
      tabGroup: group.tabGroup ?? null,
      hibernating: tabs.every((t) => t.hibernating || this.asleep(t)) && tabs.some((t) => t.hibernating),
      // (A split's name, if it has one: opened from a saved split named so.)
      title: (layout.isSplit && group.name) || this.titleOf(lead),
      url: this.displayUrl(lead),
      favicon: this.faviconOf(lead),
      loading: this.showsLoading(lead),
      asleep: tabs.every((t) => this.asleep(t)),
      audible: tabs.some((t) => t.gtab.soundPlaying && !t.gtab.muted),
      // (Its camera, microphone or screen in use: Firefox marks the tab so, its own sign of it hidden with its strip.)
      capturing: tabs.some((t) => t.gtab.hasAttribute("sharing")),
      agent: tabs.some((t) => Mosaic.agents.using(t)), // (an AI agent's using it: ../agents.mjs)
      muted: tabs.every((t) => t.gtab.muted),
      sandbox: layout.isSplit ? null : this.markOf(lead),
      split: null,
    };
    if (layout.isSplit) {
      const panes = layout.panes();
      summary.loading = panes.some((p) => this.showsLoading(this.tabs.get(p.active)));
      summary.split = {
        map: layout.compute(MAP_AREA, MAP_GAP, null, rtl()).panes.map((p) => ({
          ...p.rect,
          focused: p.id === layout.focusedPaneId,
          sandbox: this.markOf(this.tabs.get(p.tabId))?.color ?? null,
        })),
        titles: panes.map((p) => this.titleOf(this.tabs.get(p.active)) || t("prompts-new-tab-title")),
      };
    }
    return summary;
  },

  /**
   * What a pane's bar shows: its tabs, which is showing and whether the
   * bar's pinned, and the address bar's state for the tab in front.
   *
   * @param {MosaicGroup} group
   * @param {Pane} pane
   * @returns {PaneViewState}
   */
  paneState(group, pane) {
    return {
      focused: pane.id === group.layout.focusedPaneId,
      sticky: Boolean(this.bars.get(pane.id)?.sticky),
      scrollableTabs: this.store.getSetting("scrollableTabs", false),
      volumeKey: Settings.volumeKey(), // (held, the wheel over a sound icon turns the volume, not the row)
      tabs: pane.tabs.map(
        /** @returns {ShownTab} */ (id) => {
          const t = this.tabs.get(id);
          return {
            id,
            title: this.titleOf(t),
            url: this.displayUrl(t),
            favicon: this.faviconOf(t),
            loading: this.showsLoading(t),
            active: id === pane.active,
            asleep: this.asleep(t),
            hibernating: t.hibernating,
            audible: t.gtab.soundPlaying && !t.gtab.muted,
            capturing: t.gtab.hasAttribute("sharing"),
            agent: Mosaic.agents.using(t),
            muted: t.gtab.muted,
            sandbox: this.markOf(t),
          };
        },
      ),
      nav: this.navState(this.tabs.get(pane.active)),
      engine: Mosaic.engines.info(),
      downloads: Mosaic.downloads?.summary(this.downloadsScope?.(this.tabs.get(pane.active)) ?? 0) ?? null,
      downloadsPinned: this.downloadsPinned?.() ?? false,
      extensions: this.extensionsState?.(this.tabs.get(pane.active)) ?? null,
      buttonOrder: this.buttonOrder?.("pane") ?? null,
      screenshotButton: this.screenshotPlace?.() ?? "off", // (../tools.mjs: in the bar, at the address bar's end, or off)
      notch: this.paneNotch(pane),
    };
  },

  /**
   * The sidebar's button at pane `pane`'s top corner (in a split), its bar
   * cut round it: on which side, and how far it reaches in; else null.
   *
   * @param {{ id: string }} pane
   * @returns {{ side: string, size: number }|null} `side`: 'left' or 'right';
   *   `size`: px
   */
  paneNotch(pane) {
    const notch = this.sidebarNotch?.();
    return notch?.paneId === pane.id ? { side: notch.side, size: notch.size } : null;
  },

  /**
   * sendState in a moment (STATE_EVERY ms), once for however many ask
   * meanwhile.
   */
  sendStateSoon() {
    this.stateTimer ??= this.window.setTimeout(() => {
      this.stateTimer = null;
      this.sendState();
    }, STATE_EVERY);
  },

  /** Tells the window's UI (and each pane bar) everything it shows. */
  sendState() {
    this.window.clearTimeout(this.stateTimer);
    this.stateTimer = null;
    const group = this.activeGroup();
    if (!group || this.window.closed || !this.shown) return;
    const focused = this.focusedTab();
    const tabGroups = this.tabGroupsState?.() ?? []; // (first: it keeps their entries together)
    this.shellView.webContents.send(
      "shell:state",
      /** @satisfies {WindowViewState} */ ({
        gap: GAP,
        split: group.layout.isSplit,
        groups: this.stripGroups().map((g) => this.groupSummary(g)),
        tabGroups,
        workspace: this.workspaceState?.() ?? null,
        panes: this.geometry.panes.map((p) => ({
          id: p.id,
          rect: p.rect,
          focused: p.id === group.layout.focusedPaneId,
          loading: this.showsLoading(this.tabs.get(p.tabId)),
          sandbox: this.markOf(this.tabs.get(p.tabId))?.color ?? null,
        })),
        dividers: this.geometry.dividers,
        moving: this.movingPanes(),
        popup: this.popup,
        windowKind: this.windowKindState(),
        bookmarksBar: this.bookmarksBarShown?.() ?? false,
        slide: this.slideOffset(),
        pageRadius: this.pageRadius(),
        nav: focused && this.navState(focused),
        engine: Mosaic.engines.info(),
        update: this.popup ? null : Updates.hotfix(), // (the update button: not in a page's pop-up, as with the next four)
        profile: this.profileState?.() ?? null,
        media: this.mediaState?.() ?? null, // (the media button, beside the profile's: ../media.mjs)
        agents: this.agentsState?.() ?? null, // (the AI agents' button, left of the gaming button's, while one's at it: ../agents.mjs)
        gaming: this.gamingState?.() ?? null, // (the gaming button, left of the media button's, while gaming mode's on: ../gaming.mjs)
        downloads: Mosaic.downloads?.summary(this.downloadsScope?.(focused) ?? 0) ?? null,
        downloadsPinned: this.downloadsPinned?.() ?? false,
        extensions: this.extensionsState?.(focused) ?? null,
        buttonOrder: this.buttonOrder?.("toolbar") ?? null,
        screenshotButton: this.screenshotPlace?.() ?? "off", // (../tools.mjs: in the toolbar, at the address bar's end, or off)
        sidebar: this.sidebarOn?.()
          ? {
              side: Mosaic.sidebar.settings().side,
              peek: this.sidebarPeeks(),
              shown: Boolean(this.sidebar.shown),
              out: this.sidebarOut(),
            }
          : null, // (null: none here, nor its button)
        notch: this.sidebarNotch?.() ?? null, // (its button in a split, the pane there bending round it)
        uncovered: this.sidebarUncovered?.() ?? null, // (what of the window the sidebar isn't over: the panes' outlines cut to it)
        touring: this.touringNow?.() ?? false, // (the welcome tour in front: the window's own controls put away)
      }),
    );
    // (Another tab's downloads in front now, a private tab's or the rest:
    // the sidebar's list is theirs.)
    const scope = this.downloadsScope?.(focused) ?? 0;
    if (scope !== this.downloadsShownScope) {
      this.downloadsShownScope = scope;
      this.sidebarChanged?.("downloads");
    }
    this.syncTouring?.();
    this.updatePrompt?.();
    this.updateDialogs?.();
    this.renderPeeks?.();
    this.syncHomePages();
    this.saveSessionSoon();
    // (Every window's sidebar lists every window's tabs.)
    Mosaic.forEachShell((shell) => shell.sidebarChanged?.("tabs"));
    if (!group.layout.isSplit) return;
    for (const pane of group.layout.panes()) {
      const bar = this.bars.get(pane.id);
      if (bar) bar.view.webContents.send("pane:state", this.paneState(group, pane));
    }
  },

  /**
   * A new tab page in a pane of a split doesn't offer saved splits (opening
   * one there would nest splits), so it's told when it goes into a split or
   * comes out of one.
   */
  syncHomePages() {
    for (const tab of this.tabs.values()) {
      if (!tab.page || tab.homeInSplit === null || !isPage(tab.page.href, NEW_TAB_URL)) continue;
      const inSplit = Boolean(this.groupForTab(tab.id)?.layout.isSplit);
      if (inSplit === tab.homeInSplit) continue;
      tab.homeInSplit = inSplit;
      tab.page.send("home:changed");
    }
  },

  /**
   * Every new tab page in this window told that what it shows has changed
   * ('home:changed'), to read it again.
   */
  notifyHomePages() {
    for (const tab of this.tabs.values())
      if (tab.page && isPage(tab.page.href, NEW_TAB_URL)) tab.page.send("home:changed");
  },
};
