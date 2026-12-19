// @ts-check
/**
 * @file
 * The sidebar's settings and its pinned sites, for every window (each
 * window's sidebar is window/sidebar/). Kept in our store:
 *   sidebar.enabled  whether there's a sidebar at all (as it starts: there
 *                    is); off, no window has it, nor its button, and its
 *                    sites' pages close; the rest is kept for when it's on
 *   sidebar.side     'right' or 'left'
 *   sidebar.width    its panel's width, as last dragged
 *   sidebar.peek     when resting the pointer at the window's side brings
 *                    its icons out: 'always', 'splits' (only beside a split)
 *                    or 'never'
 *   sidebar.splitButton whether its button's in a split's top corner while
 *                    it's put away (the toolbar, and its button, folded away;
 *                    the pane there bending round it)
 *   sidebar.pinned   whether its panel's pinned (the page making room for it)
 *   sidebar.autoHide whether its panel, not pinned, goes once the pointer
 *                    leaves the sidebar (as it starts: it does)
 *   sidebar.shown    whether its icons were out when it was last turned on or
 *                    off (a new window starts as that)
 *   sidebar.panel    the panel it last showed
 *   sidebar.panels   which of its own panels it has: { bookmarks, history,
 *                    downloads, tabs, notes }
 *   sidebar.sites    the sites pinned to it, in order: { id, url, title,
 *                    mobile, sandbox, sleep }; and among them the user's
 *                    custom panels (Panels.sys.mjs): { id, kind: "panel",
 *                    title, icon, sleep (false: kept running), shown (false:
 *                    out of the sidebar, kept in Settings) }
 * A pinned site can have sign-ins of its own (`sandbox`: a container of its
 * own, kept, unlike a sandbox's, until it's turned off or the site's
 * unpinned, when what was kept in it goes), and the phone layout (`mobile`:
 * asked for as Firefox for Android). A site's page is a tab of the window's
 * own, hidden, never in the strip; never in the session either (leaveOut).
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   shownHost: typeof import("chrome://mosaic/content/modules/core/url.sys.mjs").shownHost,
 *   SessionStore: *,
 *   ContextualIdentityService: *,
 *   Panels: typeof import("chrome://mosaic/content/modules/Panels.sys.mjs").Panels,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  shownHost: "chrome://mosaic/content/modules/core/url.sys.mjs",
  SessionStore: "moz-src:///browser/components/sessionstore/SessionStore.sys.mjs",
  ContextualIdentityService: "moz-src:///toolkit/components/contextualidentity/ContextualIdentityService.sys.mjs",
  Panels: "chrome://mosaic/content/modules/Panels.sys.mjs",
});

const SIDES = ["right", "left"];
const PEEKS = ["always", "splits", "never"]; // (when it comes out at the window's edge)
const PANELS = ["bookmarks", "history", "downloads", "tabs", "notes", "gaming"];
const PANELS_OFF = new Set(["gaming"]); // (off till they're turned on)
const WIDTH = 380; // px, as it starts
const MIN_WIDTH = 280;
const MAX_WIDTH = 900;
const SITES = 40; // pinned sites at most
const NAME = "Mosaic Browser site"; // its containers', with the site's host
const SESSION_KEY = "pbSidebarSite"; // a site's tab is marked with this (its id), for leaveOut

/**
 * Our store (Store.sys.mjs), where the sidebar's settings and sites are kept.
 *
 * @returns {typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store.instance}
 *   Store.instance
 */
const store = () => lazy.Store.instance;
/**
 * Whether `url` is a web address (http or https).
 *
 * @param {string|undefined} url
 * @returns {boolean}
 */
const isWeb = (url) => /^https?:\/\//i.test(String(url ?? ""));
/**
 * Whether an entry of the sidebar's sites (`s`) is a custom panel
 * (Panels.sys.mjs), not a site: its kind says so, and its id is as a panel's
 * is.
 *
 * @param {SidebarSite} s
 * @returns {boolean}
 */
const isPanel = (s) => s.kind === "panel" && /^p[a-z0-9]{4,20}$/.test(s.id);
/**
 * Every one, custom panels too (theirs, the address of their page once
 * it's running).
 *
 * @returns {SidebarSite[]} sites { id, url, title, mobile, sandbox, sleep } and
 *   panels { id, kind: "panel", title, icon, sleep, shown, url }, in order;
 *   anything kept that's neither, left out
 */
function readEntries() {
  const sites = store().getSetting("sidebar.sites", []);
  return Array.isArray(sites)
    ? sites
        .filter((s) => s && typeof s.id === "string" && (isPanel(s) || (!s.kind && isWeb(s.url))))
        .map((s) => (isPanel(s) ? { ...s, url: lazy.Panels.url(s.id) ?? "" } : s))
    : [];
}

/**
 * Those in the sidebar.
 *
 * @returns {SidebarSite[]} as readEntries, less the custom panels out of it
 */
function readSites() {
  return readEntries().filter((s) => !(isPanel(s) && s.shown === false));
}

/**
 * `sites` kept as the sidebar's (sidebar.sites), in that order: every entry, as
 * readEntries gives them (a custom panel's without its `url`, which isn't
 * kept).
 *
 * @param {SidebarSite[]} sites
 */
function writeSites(sites) {
  store().setSetting(
    "sidebar.sites",
    sites.map(({ url, ...s }) => (isPanel(s) ? s : { url, ...s })),
  );
}

/**
 * The sidebar's settings, its pinned sites and its custom panels, as kept in
 * our store: read and changed here, for every window.
 */
export const Sidebar = {
  SIDES,
  PANELS,
  MIN_WIDTH,
  MAX_WIDTH,
  SESSION_KEY,

  /**
   * As the browser starts: its sites' tabs kept out of the session, and
   * containers of sites no longer pinned (or no longer kept to themselves:
   * the browser stopped before they went) gone.
   */
  init() {
    this.keepOutOfTheSession();
    try {
      const used = new Set(
        readSites()
          .map((s) => s.sandbox)
          .filter(Boolean),
      );
      for (const identity of lazy.ContextualIdentityService.getPublicIdentities()) {
        const name = identity.name ?? "";
        if (!name.startsWith(NAME)) continue;
        if (!used.has(identity.userContextId)) this.removeContainer(identity.userContextId);
      }
    } catch (error) {
      console.error("Mosaic Browser: the sidebar's sites' sign-ins", error);
    }
  },

  /**
   * What it's set to: { enabled, side, width, peek, splitButton, pinned, autoHide, shown, panel, panels }.
   *
   * @returns {{ side: "left"|"right", [setting: string]: * }} anything kept that
   *   it can't be: as it starts
   */
  settings() {
    const s = store();
    // (Unless it's been chosen: at the window's end, its right, or its left
    // in a right-to-left language.)
    const end = Services.locale.isAppLocaleRTL ? "left" : "right";
    const side = s.getSetting("sidebar.side", end);
    // (Kept as on or off before it could be only beside a split.)
    const peek = s.getSetting("sidebar.peek", "always");
    const width = Number(s.getSetting("sidebar.width", WIDTH));
    const panels = s.getSetting("sidebar.panels", {}) ?? {};
    return {
      enabled: s.getSetting("sidebar.enabled", true) !== false,
      side: SIDES.includes(side) ? side : end,
      width: Number.isFinite(width) ? Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, width)) : WIDTH,
      peek: PEEKS.includes(peek) ? peek : peek === false ? "never" : "always",
      splitButton: s.getSetting("sidebar.splitButton", true) !== false,
      pinned: s.getSetting("sidebar.pinned", false) === true,
      autoHide: s.getSetting("sidebar.autoHide", true) !== false,
      shown: s.getSetting("sidebar.shown", false) === true,
      panel: typeof s.getSetting("sidebar.panel", null) === "string" ? s.getSetting("sidebar.panel", null) : null,
      panels: Object.fromEntries(PANELS.map((p) => [p, PANELS_OFF.has(p) ? panels[p] === true : panels[p] !== false])),
    };
  },

  /**
   * One of its settings kept: `key` as settings has them ('enabled', 'side',
   * 'width', 'peek', 'splitButton', 'pinned', 'autoHide', 'shown', 'panel'), or
   * 'panel.<name>' for whether it has that panel of its own. A `value` it can't
   * be changes nothing; a width is kept within its limits.
   *
   * @param {string} key
   * @param {string|number|boolean} value
   */
  set(key, value) {
    const s = store();
    switch (key) {
      case "side":
        if (SIDES.includes(/** @type {string} */ (value))) s.setSetting("sidebar.side", value);
        return;
      case "width":
        if (Number.isFinite(value))
          s.setSetting(
            "sidebar.width",
            Math.round(Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, /** @type {number} */ (value)))),
          );
        return;
      case "peek":
        if (PEEKS.includes(/** @type {string} */ (value))) s.setSetting("sidebar.peek", value);
        return;
      case "enabled":
      case "splitButton":
      case "pinned":
      case "autoHide":
      case "shown":
        s.setSetting(`sidebar.${key}`, value === true);
        return;
      case "panel":
        if (typeof value === "string" && value.length < 100) s.setSetting("sidebar.panel", value);
        return;
      default:
        if (key.startsWith("panel.") && PANELS.includes(key.slice(6))) {
          const panels = { ...this.settings().panels, [key.slice(6)]: value === true };
          s.setSetting("sidebar.panels", panels);
        }
    }
  },

  /**
   * What's in the sidebar, in order: the sites pinned to it, and the custom
   * panels shown in it (readSites).
   *
   * @returns {SidebarSite[]}
   */
  sites() {
    return readSites();
  },

  /**
   * The one of those with `id` (a site, or a custom panel in the sidebar), or
   * null.
   *
   * @param {string} id
   * @returns {SidebarSite|null}
   */
  site(id) {
    return readSites().find((s) => s.id === id) ?? null;
  },

  /**
   * A site pinned (at the end), or the one already pinned at that address.
   *
   * @param {object} site
   * @param {string} site.url
   * @param {string} site.title none: its host
   * @returns {SidebarSite|null} the site as kept; null: not a web address, or
   *   there's no room
   */
  addSite({ url, title }) {
    if (!isWeb(url)) return null;
    const sites = readEntries();
    const there = sites.find((s) => s.url === url);
    if (there) return there;
    if (sites.length >= SITES) return null;
    const site = {
      id: `s${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`,
      url,
      title: String(title || lazy.shownHost(url) || url).slice(0, 200),
      mobile: false,
      sandbox: 0,
      sleep: true,
    };
    writeSites([...sites, site]);
    return site;
  },

  /**
   * A pinned site changed: what `changes` has of `title`, `url` (a web
   * address), `mobile` and `sleep`, each only if it's of the right kind. The
   * site as it is now, or null if there's none with `id`.
   *
   * @param {string} id
   * @param {{ title?: string, url?: string, mobile?: boolean, sleep?: boolean
   *   }} changes
   * @returns {SidebarSite|null}
   */
  updateSite(id, changes) {
    const sites = readEntries();
    const site = sites.find((s) => s.id === id);
    if (!site) return null;
    if (typeof changes.title === "string") site.title = changes.title.slice(0, 200);
    if (isWeb(changes.url)) site.url = changes.url;
    if (typeof changes.mobile === "boolean") site.mobile = changes.mobile;
    if (typeof changes.sleep === "boolean") site.sleep = changes.sleep;
    writeSites(sites);
    return site;
  },

  /**
   * `id` moved to `index` among those in the sidebar, less it (as its rail
   * has them: custom panels out of it stay where they are).
   *
   * @param {string} id
   * @param {number} index past the last, or not a number: the end
   */
  moveSite(id, index) {
    const sites = readEntries();
    const from = sites.findIndex((s) => s.id === id);
    if (from === -1) return;
    const [site] = sites.splice(from, 1);
    const shown = sites.filter((s) => !(isPanel(s) && s.shown === false));
    const before = Number.isFinite(index) ? shown[Math.max(0, index)] : null;
    const at = before ? sites.indexOf(before) : shown.length ? sites.indexOf(shown.at(-1)) + 1 : sites.length;
    sites.splice(at, 0, site);
    writeSites(sites);
  },

  /**
   * Unpinned: its sign-ins go with it, if it had its own. (A custom panel:
   * deleted, as Panels.remove has it.)
   *
   * @param {string} id
   */
  removeSite(id) {
    const sites = readEntries();
    const site = sites.find((s) => s.id === id);
    if (!site) return;
    writeSites(sites.filter((s) => s !== site));
    if (site.sandbox) this.removeContainer(site.sandbox);
  },

  /**
   * Sign-ins of its own for a site (`on`), or its sign-ins as the browser's
   * again (those it had of its own gone). Its tabs load again in the
   * windows (they're told: the store changed).
   *
   * @param {string} id
   * @param {boolean} on
   * @returns {SidebarSite|undefined} the site as it is now; undefined: none with
   *   `id`
   */
  setSandbox(id, on) {
    const sites = readEntries();
    const site = sites.find((s) => s.id === id);
    if (!site || isPanel(site) || Boolean(site.sandbox) === on) return site;
    if (on) {
      const identity = lazy.ContextualIdentityService.create(
        `${NAME} ${lazy.shownHost(site.url)}`.trim(),
        "briefcase",
        "blue",
      );
      site.sandbox = identity.userContextId;
    } else {
      this.removeContainer(site.sandbox);
      site.sandbox = 0;
    }
    writeSites(sites);
    return site;
  },

  /**
   * A pinned site's own container gone, and what was kept in it. (One Firefox
   * no longer knows: what's kept under its id deleted all the same.)
   *
   * @param {number} userContextId
   */
  removeContainer(userContextId) {
    try {
      if (!lazy.ContextualIdentityService.remove(userContextId)) {
        Services.clearData.deleteDataFromOriginAttributesPattern({ userContextId });
      }
    } catch (error) {
      console.error("Mosaic Browser: a pinned site's sign-ins", error);
    }
  },

  // ---- Custom panels (Panels.sys.mjs) ----

  /**
   * The user's custom panels, those out of the sidebar too (each with `url`,
   * its page's address once it's running, else '').
   *
   * @returns {SidebarSite[]}
   */
  allPanels() {
    return readEntries().filter(isPanel);
  },

  /**
   * The custom panel with `id`, or null.
   *
   * @param {string} id
   * @returns {SidebarSite|null}
   */
  panel(id) {
    return this.allPanels().find((p) => p.id === id) ?? null;
  },

  /**
   * One added at the end (null: there's no room).
   *
   * @param {object} panel
   * @param {string} panel.id
   * @param {string} panel.title
   * @param {string} panel.icon
   * @param {boolean} panel.sleep false: kept running
   * @param {boolean} [panel.pageAccess=false]
   * @returns {SidebarSite|null} the panel as kept; null too if there's an entry with
   *   its id already
   */
  addPanel({ id, title, icon, sleep, pageAccess = false }) {
    const sites = readEntries();
    if (sites.length >= SITES || sites.some((s) => s.id === id)) return null;
    /** @type {SidebarSite} */
    const panel = {
      id,
      kind: "panel",
      title,
      icon,
      sleep: sleep !== false,
      shown: true,
      pageAccess: pageAccess === true,
    };
    writeSites([...sites, panel]);
    return panel;
  },

  /**
   * A custom panel changed: what `changes` has of `title`, `icon`, `sleep`,
   * `shown` and `pageAccess`, each only if it's of the right kind. The panel as
   * it is now, or null if there's none with `id`.
   *
   * @param {string} id
   * @param {{ title?: string, icon?: string, sleep?: boolean, shown?: boolean,
   *   pageAccess?: boolean }} changes
   * @returns {SidebarSite|null}
   */
  updatePanel(id, changes) {
    const sites = readEntries();
    const panel = sites.find((s) => s.id === id && isPanel(s));
    if (!panel) return null;
    if (typeof changes.title === "string") panel.title = changes.title.slice(0, 60);
    if (typeof changes.icon === "string") panel.icon = changes.icon;
    if (typeof changes.sleep === "boolean") panel.sleep = changes.sleep;
    if (typeof changes.shown === "boolean") panel.shown = changes.shown;
    if (typeof changes.pageAccess === "boolean") panel.pageAccess = changes.pageAccess;
    writeSites(sites);
    return panel;
  },

  /**
   * What a site's page says it is, as Firefox for Android does.
   *
   * @type {string}
   */
  get mobileUserAgent() {
    const major = String(Services.appinfo.version).split(".")[0];
    return `Mozilla/5.0 (Android 15; Mobile; rv:${major}.0) Gecko/${major}.0 Firefox/${major}.0`;
  },

  /**
   * The session as Firefox writes it, less the sites' tabs (the windows
   * make their own as their sidebars need them), as Sandboxes leaves its
   * tabs out.
   */
  keepOutOfTheSession() {
    try {
      const sessions = lazy.SessionStore;
      const keepOnly = sessions.keepOnlyWorthSavingTabs;
      if (typeof keepOnly !== "function") throw new Error("no keepOnlyWorthSavingTabs");
      sessions.keepOnlyWorthSavingTabs = (/** @type {{ windows?: *[], _closedWindows?: *[] }} */ state) => {
        keepOnly.call(sessions, state);
        this.leaveOut(state);
      };
    } catch (error) {
      console.error("Mosaic Browser: keeping the sidebar out of the session", error);
    }
  },

  /**
   * The sites' tabs (those marked SESSION_KEY) taken out of `state`, a session
   * as Firefox is about to write it, changed in place: out of its windows (the
   * tab selected there still the same one), out of their closed tabs, and out
   * of its closed windows, those left with no tab dropped.
   *
   * @param {{ windows?: *[], _closedWindows?: *[] }} state
   */
  leaveOut(state) {
    const isSite = (/** @type {*} */ tab) => Boolean(tab?.extData?.[SESSION_KEY]);
    const fromWindow = (/** @type {*} */ win) => {
      const tabs = Array.isArray(win?.tabs) ? win.tabs : [];
      for (let i = tabs.length - 1; i >= 0; i--) {
        if (!isSite(tabs[i])) continue;
        tabs.splice(i, 1);
        if (win.selected > i) win.selected--; // (1 and up)
      }
      if (win && !tabs.length) win.selected = 0;
      if (Array.isArray(win?._closedTabs))
        win._closedTabs = win._closedTabs.filter((/** @type {*} */ closed) => !isSite(closed?.state));
    };
    for (const win of state?.windows ?? []) fromWindow(win);
    for (const win of state?._closedWindows ?? []) fromWindow(win);
    if (Array.isArray(state?._closedWindows))
      state._closedWindows = state._closedWindows.filter((win) => win.tabs?.length);
  },
};
