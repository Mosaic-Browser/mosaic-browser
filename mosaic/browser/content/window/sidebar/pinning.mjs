// @ts-check
/**
 * @file
 * A window's sidebar: pinning a site to it (asked for, or a tab moved there),
 * and a pinned site's and a panel's menus and what they do.
 */

import { Mosaic, isPoint, copyText, normalizeInput, shownHost, t } from "../common.mjs";
import { BUILT_IN } from "./common.mjs";

const { Sidebar } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sidebar.sys.mjs");
const { SPLIT_SIDES } = ChromeUtils.importESModule("chrome://mosaic/content/modules/core/context-menu.sys.mjs");
const { SessionStore } = ChromeUtils.importESModule("moz-src:///browser/components/sessionstore/SessionStore.sys.mjs");

/**
 * Pinning sites to the sidebar, a part of a window's Shell: its methods, added
 * to the Shell's own (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Pinning sites ----

  /**
   * The "+" in its rail: what to pin (the page in front, as it's offered).
   *
   * @param {{ x: number, y: number }} point where to ask, in the window; not a
   *   point: by its panel
   */
  askToPinSite(point) {
    if (!this.sidebarOn()) return;
    const focused = this.focusedTab();
    const url = focused ? this.urlOf(focused) : "";
    // (Not a private or Tor tab's: a sidebar site goes the usual way, not
    // through Tor, with the everyday sign-ins. In such a window, it says so.)
    const kept =
      Boolean(focused && (this.sandboxOf(focused)?.private || this.sandboxOf(focused)?.tor)) ||
      this.kind === "private" ||
      this.kind === "tor";
    const offered = !kept && /^https?:/i.test(url) ? url : "";
    const dialog = {
      model: () => ({
        title: t("sidebar-pin-dialog-title"),
        text: kept
          ? `${t("sidebar-pin-dialog-text")} ${t("sidebar-pin-dialog-not-private")}`
          : t("sidebar-pin-dialog-text"),
        fields: [{ id: "url", label: t("sidebar-pin-dialog-address"), value: offered }],
        buttons: [
          { id: "pin", label: t("sidebar-pin-dialog-pin"), primary: true },
          { id: "cancel", label: t("sidebar-dialog-cancel") },
        ],
      }),
    };
    const g = this.sidebarGeometry();
    const at = isPoint(point)
      ? point
      : g
        ? { x: g.panel.x + g.panel.width / 2, y: g.panel.y + 60 }
        : { x: this.window.innerWidth / 2, y: 120 };
    this.openMenu(
      {
        kind: "own-dialog",
        sidebar: true,
        dialog,
        run: (/** @type {string} */ choice, /** @type {Record<string, string>} */ fields) =>
          choice === "pin" &&
          this.pinSite(fields.url, focused && offered && offered === fields.url ? this.titleOf(focused) : ""),
      },
      { dialog: dialog.model() },
      at,
    );
  },

  /**
   * `input` pinned (its "+", a page's or a link's right-click menu), and
   * shown; or, pinned already, shown.
   *
   * @param {string} input an address, as typed or as a page has it; only the
   *   web's (http, https)
   * @param {string} [title=""] '': its host
   */
  pinSite(input, title = "") {
    if (!this.sidebarOn()) return;
    const target = normalizeInput(String(input ?? "").trim());
    if (!target || target.isSearch || !/^https?:/i.test(target.url)) return;
    const site = Sidebar.addSite({ url: target.url, title: title || shownHost(target.url) });
    if (site) this.showSidebarPanel(`site:${site.id}`);
    else this.showNotice?.(t("sidebar-full"));
  },

  /**
   * A tab's menu: its page into the sidebar, pinned there, and out of the
   * strip. The tab itself goes, hidden, its page as it is (not loaded
   * again), as the site's. Unless the site's page is in this window's
   * sidebar already, or the tab's in a sandbox (whose sign-ins the sidebar
   * doesn't keep): then the tab closes, and the site's page shows as it is
   * there (or loads, signed in as the browser is).
   *
   * @param {MosaicTab} tab
   */
  moveTabToSidebar(tab) {
    if (!this.sidebarOn()) return undefined;
    const url = this.urlOf(tab);
    // (Never a private or Tor tab's: its address kept, its site outside its sandbox.)
    if (!/^https?:/i.test(url) || this.sandboxOf(tab)?.private) return undefined;
    const site = Sidebar.addSite({ url, title: this.titleOf(tab) });
    if (!site) return this.showNotice?.(t("sidebar-full"));
    const panel = `site:${site.id}`;
    const gtab = tab.gtab;
    // (The window's last tab: a new tab page takes its place, closed or not.)
    if (this.tabs.size === 1) this.newTopTab();
    if (this.sidebarTabs.has(site.id) || gtab.userContextId || this.private) {
      this.askToClose([tab]);
      return this.showSidebarPanel(panel);
    }
    this.forgetTab(tab);
    this.applyLayout(); // (another tab is Firefox's selected one now)
    if (gtab.pinned) this.gBrowser.unpinTab(gtab);
    gtab.pbSidebarSite = site.id;
    try {
      SessionStore.setCustomTabValue(gtab, Sidebar.SESSION_KEY, site.id);
    } catch {}
    this.gBrowser.hideTab(gtab);
    Object.assign(tab, { sidebarSite: site.id, userContextId: 0, mobile: false, hiddenAt: Date.now() });
    this.tabOfElement.set(gtab, tab);
    this.sidebarTabs.set(site.id, tab);
    return this.showSidebarPanel(panel);
  },

  /**
   * A site's icon right-clicked: what's set for it, and the rest.
   *
   * @param {string} siteId
   * @param {{ x: number, y: number }} point in the window
   * @returns {boolean|undefined} nothing callers use
   */
  openSidebarSiteMenu(siteId, point) {
    const site = Sidebar.site(siteId);
    if (!site || !isPoint(point)) return;
    const loaded = this.sidebarTabs.has(siteId);
    // (A custom panel's: what it is, and where it's written.)
    if (site.kind === "panel") {
      /** @type {MenuEntry[]} */
      const panelItems = [
        { id: "show", label: t("sidebar-menu-open"), icon: "globe" },
        { id: "reload", label: t("sidebar-menu-reload"), icon: "reload", disabled: !loaded },
        "-",
        { id: "keep-running", label: t("sidebar-menu-keep-running"), icon: "sleep", checked: site.sleep === false },
        { id: "open-tab", label: t("sidebar-menu-open-tab"), icon: "new-tab" },
        { id: "edit", label: t("sidebar-menu-edit"), icon: "settings" },
        { id: "rename", label: t("sidebar-menu-rename"), icon: "file" },
        "-",
        { id: "hide", label: t("sidebar-menu-remove"), icon: "unpin" },
      ];
      return this.openMenu({ kind: "sidebar-site", sidebar: true, siteId }, { items: panelItems }, point);
    }
    /** @type {MenuEntry[]} */
    const items = [
      { id: "show", label: t("sidebar-menu-open"), icon: "globe" },
      { id: "reload", label: t("sidebar-menu-reload"), icon: "reload", disabled: !loaded },
      "-",
      { id: "mobile", label: t("sidebar-menu-mobile"), icon: "phone", checked: Boolean(site.mobile) },
      {
        id: "sandbox",
        label: t(site.sandbox ? "sidebar-menu-own-sign-in-on" : "sidebar-menu-own-sign-in"),
        icon: "sandbox",
        checked: Boolean(site.sandbox),
      },
      { id: "sleep", label: t("sidebar-menu-sleep"), icon: "sleep", checked: site.sleep !== false },
      "-",
      { id: "open-tab", label: t("sidebar-menu-open-tab"), icon: "new-tab" },
      ...(this.popup
        ? []
        : [
            {
              id: "open-split",
              label: t("sidebar-menu-open-split"),
              icon: "split",
              submenu: SPLIT_SIDES.map(
                /** @returns {MenuEntry} */ (side) => ({
                  id: "open-split",
                  arg: side,
                  label: t(`menus-page-split-${side}`),
                  icon: `split-${side}`,
                }),
              ),
            },
          ]),
      { id: "copy", label: t("sidebar-menu-copy"), icon: "copy" },
      { id: "rename", label: t("sidebar-menu-rename"), icon: "file" },
      "-",
      { id: "unpin", label: t("sidebar-menu-remove"), icon: "unpin", danger: true },
    ];
    this.openMenu({ kind: "sidebar-site", sidebar: true, siteId }, { items }, point);
  },

  /**
   * One of its own panels' icons right-clicked: Remove from sidebar (turned
   * off, as in Settings > Sidebar); Media's has Move to toolbar too, and its
   * Remove puts the media controls nowhere (../media.mjs).
   *
   * @param {string} panel 'bookmarks', 'history', 'downloads', 'tabs', 'notes'
   *   or 'media'
   * @param {{ x: number, y: number }} point in the window
   */
  openSidebarPanelMenu(panel, point) {
    if (!this.ownSidebarPanels().includes(panel) || !isPoint(point)) return;
    const items = [
      ...(panel === "media" ? [{ id: "toolbar", label: t("sidebar-menu-to-toolbar"), icon: "toolbar" }] : []),
      { id: "remove", label: t("sidebar-menu-remove"), icon: "unpin" },
    ];
    this.openMenu({ kind: "sidebar-panel", sidebar: true, panel }, { items }, point);
  },

  /**
   * What was chosen in one of its own panels' menus (openSidebarPanelMenu):
   * 'remove', or Media's 'toolbar'.
   *
   * @param {string} type
   */
  runSidebarPanelAction(type) {
    const { panel } = this.menu ?? {};
    this.closeMenu({ refocus: false });
    if (panel === "media") {
      if (type === "toolbar") this.setMediaPlace?.("strip");
      if (type === "remove") this.setMediaPlace?.("off");
      return;
    }
    if (type === "remove" && BUILT_IN.includes(panel)) Sidebar.set(`panel.${panel}`, false);
  },

  /**
   * What was chosen in a site's or a custom panel's menu (openSidebarSiteMenu),
   * done: `type` is the item's id ('show', 'reload', 'mobile', 'sandbox',
   * 'sleep', 'open-tab', 'rename', 'unpin'...).
   *
   * @param {string} type
   * @param {*} arg for 'open-split': the side ('left', 'right', 'top',
   *   'bottom')
   * @returns {*} nothing callers use
   */
  runSidebarSiteAction(type, arg) {
    const { siteId } = this.menu ?? {};
    this.closeMenu({ refocus: false });
    const site = siteId && Sidebar.site(siteId);
    if (!site || type === "close") return;
    switch (type) {
      case "show":
        return this.showSidebarPanel(`site:${site.id}`);
      case "reload":
        return this.sidebarTabs.get(site.id)?.gtab.linkedBrowser?.reload();
      case "mobile":
        Sidebar.updateSite(site.id, { mobile: !site.mobile });
        return this.refreshSidebarSite(site.id);
      case "sandbox":
        Sidebar.setSandbox(site.id, !site.sandbox);
        return this.refreshSidebarSite(site.id);
      case "sleep":
        Sidebar.updateSite(site.id, { sleep: site.sleep === false });
        return undefined;
      case "keep-running":
        Sidebar.updatePanel(site.id, { sleep: site.sleep === false });
        return undefined;
      case "edit":
        return this.openSettingsPage(`panels/${site.id}`);
      case "hide":
        // (Still in Settings, to put back.)
        this.closeSiteTab(site.id);
        return Sidebar.updatePanel(site.id, { shown: false });
      case "open-tab": {
        const tab = this.sidebarTabs.get(site.id);
        const url = (tab && this.urlOf(tab)) || site.url;
        this.openTab(url === "about:blank" ? site.url : url, { background: false, userContextId: site.sandbox || 0 });
        return this.applyLayout();
      }
      case "open-split": {
        const front = this.focusedTab();
        const tab = this.sidebarTabs.get(site.id);
        const url = (tab && this.urlOf(tab)) || site.url;
        return (
          front &&
          this.splitWith(
            front,
            url === "about:blank" ? site.url : url,
            SPLIT_SIDES.includes(arg) ? arg : "right",
            site.sandbox || 0,
          )
        );
      }
      case "copy": {
        // (Where its page is now, not where it was pinned.)
        const tab = this.sidebarTabs.get(site.id);
        const url = (tab && this.urlOf(tab)) || site.url;
        return copyText(url === "about:blank" ? site.url : url);
      }
      case "rename":
        return this.askToRenameSite(site);
      case "unpin":
        // (Showing, its panel goes with it: sidebarSettingsChanged.)
        this.closeSiteTab(site.id);
        return Sidebar.removeSite(site.id);
    }
    return undefined;
  },

  /**
   * Its page made again (its sign-ins or phone layout changed), in every
   * window that has one: those showing it, now.
   *
   * @param {string} siteId
   */
  refreshSidebarSite(siteId) {
    Mosaic.forEachShell((shell) => {
      if (!shell.sidebarTabs?.has(siteId)) return;
      shell.closeSiteTab(siteId);
      shell.placeSidebar();
      shell.sendSidebarState();
    });
  },

  /**
   * Asks for `site`'s new name (a dialog of ours, by its panel), and keeps it;
   * left empty, its name stays.
   *
   * @param {SidebarSite} site a pinned site or custom panel (Sidebar.sys.mjs)
   */
  askToRenameSite(site) {
    const dialog = {
      model: () => ({
        title: t("sidebar-rename-dialog-title"),
        fields: [{ id: "title", label: t("sidebar-rename-dialog-name"), value: site.title }],
        buttons: [
          { id: "save", label: t("sidebar-rename-dialog-save"), primary: true },
          { id: "cancel", label: t("sidebar-dialog-cancel") },
        ],
      }),
    };
    const g = this.sidebarGeometry();
    const at = g ? { x: g.panel.x + g.panel.width / 2, y: g.panel.y + 60 } : { x: this.window.innerWidth / 2, y: 120 };
    this.openMenu(
      {
        kind: "own-dialog",
        sidebar: true,
        dialog,
        run: (/** @type {string} */ choice, /** @type {Record<string, string>} */ fields) =>
          choice === "save" && Sidebar.updateSite(site.id, { title: String(fields.title ?? "").trim() || site.title }),
      },
      { dialog: dialog.model() },
      at,
    );
  },

  /**
   * A dialog of ours answered (the sidebar's, a bookmark's): its `run`,
   * with what was typed (`fields`) and chosen (`choice`), as the menu
   * sends them in `arg`.
   *
   * @param {string} type the button's id; 'close': put away unanswered
   * @param {*} arg JSON of { fields, choice }
   */
  runSidebarDialogAction(type, arg) {
    const menu = this.menu;
    this.closeMenu({ refocus: false });
    if (!menu?.run || type === "close") return;
    /** @type {{ fields?: Record<string, string>, choice?: string }} */
    let answer = {};
    try {
      answer = JSON.parse(String(arg ?? "{}")) ?? {};
    } catch {}
    try {
      menu.run(type, answer.fields ?? {}, answer.choice ?? null);
    } catch (error) {
      console.error("Mosaic Browser: a dialog of ours", error);
    }
  },
};
