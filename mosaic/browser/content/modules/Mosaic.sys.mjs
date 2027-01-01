// @ts-check
/**
 * @file
 * Mosaic Browser in Firefox: what's the same for every window, and what starts
 * it. Firefox calls init() as it starts, and onWindow() for each browser
 * window as it's made (Mosaic.manifest). Each window then runs its own
 * Shell (window/shell.mjs, in the window): what's shared between them (the new tab page's
 * shortcuts, settings, downloads, every window's Shell) is here.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   AboutNewTab: *,
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   Home: typeof import("chrome://mosaic/content/modules/Home.sys.mjs").Home,
 *   Engines: typeof import("chrome://mosaic/content/modules/Engines.sys.mjs").Engines,
 *   DownloadsList: typeof import("chrome://mosaic/content/modules/DownloadsList.sys.mjs").DownloadsList,
 *   Extensions: typeof import("chrome://mosaic/content/modules/Extensions.sys.mjs").Extensions,
 *   Passwords: typeof import("chrome://mosaic/content/modules/Passwords.sys.mjs").Passwords,
 *   Settings: typeof import("chrome://mosaic/content/modules/Settings.sys.mjs").Settings,
 *   Shields: typeof import("resource://mosaic/modules/Shields.sys.mjs").Shields,
 *   TrackingProtection: typeof import("chrome://mosaic/content/modules/TrackingProtection.sys.mjs").TrackingProtection,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   Leftovers: typeof import("chrome://mosaic/content/modules/Leftovers.sys.mjs").Leftovers,
 *   SafeBrowsing: typeof import("chrome://mosaic/content/modules/SafeBrowsing.sys.mjs").SafeBrowsing,
 *   Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes,
 *   History: typeof import("chrome://mosaic/content/modules/History.sys.mjs").History,
 *   Bookmarks: typeof import("chrome://mosaic/content/modules/Bookmarks.sys.mjs").Bookmarks,
 *   Notes: typeof import("chrome://mosaic/content/modules/Notes.sys.mjs").Notes,
 *   Media: typeof import("chrome://mosaic/content/modules/Media.sys.mjs").Media,
 *   Agents: typeof import("chrome://mosaic/content/modules/Agents.sys.mjs").Agents,
 *   Gaming: typeof import("chrome://mosaic/content/modules/Gaming.sys.mjs").Gaming,
 *   Sidebar: typeof import("chrome://mosaic/content/modules/Sidebar.sys.mjs").Sidebar,
 *   Panels: typeof import("chrome://mosaic/content/modules/Panels.sys.mjs").Panels,
 *   Updates: typeof import("chrome://mosaic/content/modules/Updates.sys.mjs").Updates,
 *   SiteFixes: typeof import("chrome://mosaic/content/modules/SiteFixes.sys.mjs").SiteFixes,
 *   Drm: typeof import("chrome://mosaic/content/modules/Drm.sys.mjs").Drm,
 *   Sites: typeof import("chrome://mosaic/content/modules/Sites.sys.mjs").Sites,
 *   Sessions: typeof import("chrome://mosaic/content/modules/Sessions.sys.mjs").Sessions,
 *   Profiles: typeof import("chrome://mosaic/content/modules/Profiles.sys.mjs").Profiles,
 *   PipPlayer: typeof import("chrome://mosaic/content/modules/PipPlayer.sys.mjs").PipPlayer,
 *   PrintLook: typeof import("chrome://mosaic/content/modules/PrintLook.sys.mjs").PrintLook,
 *   TooltipLook: typeof import("chrome://mosaic/content/modules/TooltipLook.sys.mjs").TooltipLook,
 *   SessionStore: *,
 *   setTimeout: typeof setTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  AboutNewTab: "resource:///modules/AboutNewTab.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  Home: "chrome://mosaic/content/modules/Home.sys.mjs",
  Engines: "chrome://mosaic/content/modules/Engines.sys.mjs",
  DownloadsList: "chrome://mosaic/content/modules/DownloadsList.sys.mjs",
  Extensions: "chrome://mosaic/content/modules/Extensions.sys.mjs",
  Passwords: "chrome://mosaic/content/modules/Passwords.sys.mjs",
  Settings: "chrome://mosaic/content/modules/Settings.sys.mjs",
  Shields: "resource://mosaic/modules/Shields.sys.mjs",
  TrackingProtection: "chrome://mosaic/content/modules/TrackingProtection.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Leftovers: "chrome://mosaic/content/modules/Leftovers.sys.mjs",
  SafeBrowsing: "chrome://mosaic/content/modules/SafeBrowsing.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  History: "chrome://mosaic/content/modules/History.sys.mjs",
  Bookmarks: "chrome://mosaic/content/modules/Bookmarks.sys.mjs",
  Notes: "chrome://mosaic/content/modules/Notes.sys.mjs",
  Media: "chrome://mosaic/content/modules/Media.sys.mjs",
  Agents: "chrome://mosaic/content/modules/Agents.sys.mjs",
  Gaming: "chrome://mosaic/content/modules/Gaming.sys.mjs",
  Sidebar: "chrome://mosaic/content/modules/Sidebar.sys.mjs",
  Panels: "chrome://mosaic/content/modules/Panels.sys.mjs",
  Updates: "chrome://mosaic/content/modules/Updates.sys.mjs",
  SiteFixes: "chrome://mosaic/content/modules/SiteFixes.sys.mjs",
  Drm: "chrome://mosaic/content/modules/Drm.sys.mjs",
  Sites: "chrome://mosaic/content/modules/Sites.sys.mjs",
  Sessions: "chrome://mosaic/content/modules/Sessions.sys.mjs",
  Profiles: "chrome://mosaic/content/modules/Profiles.sys.mjs",
  PipPlayer: "chrome://mosaic/content/modules/PipPlayer.sys.mjs",
  PrintLook: "chrome://mosaic/content/modules/PrintLook.sys.mjs",
  TooltipLook: "chrome://mosaic/content/modules/TooltipLook.sys.mjs",
  SessionStore: "moz-src:///browser/components/sessionstore/SessionStore.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const SETTLED_EVERY = 500; // ms: the tabs in front looked at again, till their pages are there
const SETTLED_TRIES = 30; // (then sites to forget are forgotten anyway)
const FAIL_CLOSED = [
  "signon.rememberSignons",
  "signon.autofillForms",
  "extensions.formautofill.addresses.enabled",
  "extensions.formautofill.creditCards.enabled",
];

/**
 * Whether `win`'s tab in front is still on its way to its page (being
 * brought back, or opened from a link): its site isn't open yet as far as
 * its address says.
 *
 * @param {Window} win a browser window
 * @returns {boolean}
 */
function arriving(win) {
  const tab = win.gBrowser?.selectedTab;
  const browser = tab?.linkedBrowser;
  if (win.closed || !browser) return false;
  if (browser.webProgress?.isLoadingDocument) return true;
  if (browser.currentURI?.spec !== "about:blank") return false;
  if (browser.userTypedValue) return true;
  try {
    const state = JSON.parse(lazy.SessionStore.getTabState(tab));
    const entries = Array.isArray(state?.entries) ? state.entries : [];
    const entry = entries[(Number(state.index) || entries.length) - 1];
    return Boolean(entry?.url && entry.url !== "about:blank");
  } catch {
    return false;
  }
}

/**
 * `fn()`, and if it throws, said so (`what`: the part of starting it is). The
 * rest of starting goes on.
 *
 * @param {string} what
 * @param {Function} fn
 */
function step(what, fn) {
  try {
    fn();
  } catch (error) {
    console.error(`Mosaic Browser: ${what}`, error);
  }
}

const UI = "chrome://mosaic/content/ui/";

/**
 * What's the same for every window: our pages' addresses, every window's Shell,
 * the modules they share, and what starts it all (init, as the browser starts;
 * onWindow, for each window).
 */
export const Mosaic = {
  // Our pages in tabs (ui/pages).
  NEW_TAB_URL: `${UI}pages/newtab.html`,
  DOWNLOADS_URL: `${UI}pages/downloads.html`,
  EXTENSIONS_URL: `${UI}pages/extensions.html`,
  PASSWORDS_URL: `${UI}pages/passwords.html`,
  WELCOME_URL: `${UI}pages/welcome.html`,
  HISTORY_URL: `${UI}pages/history.html`,
  SETTINGS_URL: `${UI}pages/settings.html`,
  BLOCKED_URL: `${UI}pages/blocked.html`,
  ERROR_URL: `${UI}pages/error.html`,

  /**
   * Every window's Shell.
   *
   * @type {Set<MosaicShell>}
   */
  shells: new Set(),

  /**
   * Our own pages' icons, by address, as they're first needed; null: none
   * (window/shell/state.mjs: faviconOf).
   *
   * @type {Map<string, string|null>}
   */
  pageIcons: new Map(),

  /**
   * The drag under way, in any window (window/moving.mjs).
   *
   * @type {TabDrag|null}
   */
  drag: null,

  /**
   * The copy of a tab just let go, till its strip says it's landed: its window,
   * and which showing of it (window/moving.mjs: endDrag).
   *
   * @type {{ shell: MosaicShell, turn: number }|null}
   */
  landingGhost: null,

  /**
   * The next id of each kind, in every window (tabs move between them); and the
   * last one given to a window.
   *
   * @type {{ tab: number, group: number, ask: number, dialog: number, window?:
   *   number }}
   */
  ids: { tab: 1, group: 1, ask: 1, dialog: 1 },

  /**
   * Our store (Store.sys.mjs): the settings and state we keep in the profile.
   *
   * @type {typeof import("./Store.sys.mjs").Store.instance}
   */
  get store() {
    return lazy.Store.instance;
  },
  /**
   * The new tab page's data (Home.sys.mjs).
   *
   * @type {typeof import("./Home.sys.mjs").Home.instance}
   */
  get home() {
    return lazy.Home.instance;
  },
  /**
   * The search engines (Engines.sys.mjs).
   *
   * @type {typeof import("./Engines.sys.mjs").Engines}
   */
  get engines() {
    return lazy.Engines;
  },
  /**
   * The downloads, as they're listed (DownloadsList.sys.mjs).
   *
   * @type {typeof import("./DownloadsList.sys.mjs").DownloadsList.instance}
   */
  get downloads() {
    return lazy.DownloadsList.instance;
  },
  /**
   * Every setting, read and changed (Settings.sys.mjs).
   *
   * @type {typeof import("./Settings.sys.mjs").Settings}
   */
  get settings() {
    return lazy.Settings;
  },
  /**
   * Phishing and malware protection (SafeBrowsing.sys.mjs).
   *
   * @type {typeof import("./SafeBrowsing.sys.mjs").SafeBrowsing.instance}
   */
  get safeBrowsing() {
    return lazy.SafeBrowsing.instance;
  },
  /**
   * The shields (Shields.sys.mjs).
   *
   * @type {typeof import("./Shields.sys.mjs").Shields.instance}
   */
  get shields() {
    return lazy.Shields.instance;
  },
  /**
   * The sandboxes (Sandboxes.sys.mjs).
   *
   * @type {typeof import("./Sandboxes.sys.mjs").Sandboxes}
   */
  get sandboxes() {
    return lazy.Sandboxes;
  },
  /**
   * The sidebar's settings and pinned sites (Sidebar.sys.mjs).
   *
   * @type {typeof import("./Sidebar.sys.mjs").Sidebar}
   */
  get sidebar() {
    return lazy.Sidebar;
  },
  /**
   * The bookmarks (Bookmarks.sys.mjs).
   *
   * @type {typeof import("./Bookmarks.sys.mjs").Bookmarks}
   */
  get bookmarks() {
    return lazy.Bookmarks;
  },
  /**
   * The sidebar's notes (Notes.sys.mjs).
   *
   * @type {typeof import("./Notes.sys.mjs").Notes.instance}
   */
  get notes() {
    return lazy.Notes.instance;
  },
  /**
   * Every tab with sound, for the media controls (Media.sys.mjs).
   *
   * @type {typeof import("./Media.sys.mjs").Media}
   */
  get media() {
    return lazy.Media;
  },
  /**
   * AI agents the user lets use the browser (Agents.sys.mjs).
   *
   * @type {typeof import("./Agents.sys.mjs").Agents}
   */
  get agents() {
    return lazy.Agents;
  },
  /**
   * Gaming mode: the browser making way for a game (Gaming.sys.mjs).
   *
   * @type {typeof import("./Gaming.sys.mjs").Gaming}
   */
  get gaming() {
    return lazy.Gaming;
  },
  /**
   * Pages from history (History.sys.mjs).
   *
   * @type {typeof import("./History.sys.mjs").History}
   */
  get history() {
    return lazy.History;
  },
  /**
   * The saved passwords (Passwords.sys.mjs).
   *
   * @type {MosaicPasswords}
   */
  get passwords() {
    return lazy.Passwords;
  },

  /**
   * As the browser starts, before any window: new tabs open our page, and
   * the search engines are ours.
   */
  init() {
    lazy.L10n.start(); // (our text in the user's language, before any of it's shown)
    // (Firefox's developer-only quick restart, Ctrl+Alt+R, built in as our
    // build isn't MOZILLA_OFFICIAL: never added to a window, where it would
    // restart at once, losing private and sandbox tabs.)
    try {
      Services.catMan.deleteCategoryEntry(
        "browser-window-delayed-startup",
        "chrome://browser/content/browser-development-helpers.js",
        false,
      );
    } catch {}
    // (Mozilla's crash handler, compiled into the program an artifact build
    // runs, can't be turned off from here, only by MOZ_CRASHREPORTER_DISABLE
    // where the browser's started. Its dumps of the browser's memory,
    // unencrypted, go to a folder of this profile's in the system's temp
    // folder, emptied as the browser starts, not into the profile, where
    // nothing would ever remove them; any written there before, gone.)
    try {
      const reporter = Services.appinfo.QueryInterface(Ci.nsICrashReporter);
      if (reporter.crashReporterEnabled) {
        const dumps = Services.dirsvc.get("TmpD", Ci.nsIFile);
        dumps.append(`mosaic-minidumps-${PathUtils.filename(PathUtils.profileDir)}`);
        IOUtils.remove(dumps.path, { recursive: true, ignoreAbsent: true })
          .then(() => IOUtils.makeDirectory(dumps.path, { permissions: 0o700 }))
          .then(() => (reporter.minidumpPath = dumps))
          .catch(() => {});
      }
    } catch {}
    for (const name of ["minidumps", "crashes"]) {
      IOUtils.remove(PathUtils.join(PathUtils.profileDir, name), { recursive: true, ignoreAbsent: true }).catch(
        () => {},
      );
    }
    try {
      lazy.AboutNewTab.newTabURL = this.NEW_TAB_URL;
    } catch (error) {
      console.error("Mosaic Browser: new tab page", error);
    }
    // (A profile that hasn't been through its welcome yet: its first window
    // opens with it, nothing before it. For this session only: once it's
    // done, the new tab page again: window/welcome.mjs.)
    if (!Services.prefs.getBoolPref("mosaic.welcomed", false)) {
      Services.prefs.getDefaultBranch("").setStringPref("browser.startup.homepage", this.WELCOME_URL);
    }
    // (Before anything asks Firefox for saved passwords: ours, in our vault,
    // are what it has.)
    try {
      lazy.Passwords.init();
      // (The Passwords pages open show what's so, as it changes.)
      lazy.Passwords.onChanged(() =>
        this.forEachShell((shell) => shell.notifyPages?.(this.PASSWORDS_URL, "passwords:changed")),
      );
    } catch (error) {
      console.error("Mosaic Browser: passwords", error);
      // (Fail closed: without ours, Firefox would keep passwords and cards
      // in its own files, in the clear. Nothing's saved or filled, this
      // session only: locked off, the user's own choice kept for the next.)
      for (const pref of FAIL_CLOSED) {
        Services.prefs.getDefaultBranch("").setBoolPref(pref, false);
        Services.prefs.lockPref(pref);
      }
    }
    // (Before anything reads its settings: what's in the profile of what the browser no longer does.)
    step("leftovers", () => lazy.Leftovers.clear().catch((error) => console.error("Mosaic Browser: leftovers", error)));
    step("settings", () => lazy.Settings.init());
    step("tracking protection", () => lazy.TrackingProtection.instance.init()); // (Firefox's prefs as its options have them, before any page loads)
    // (The pages' actors, the shields and safe browsing first: none of
    // what follows failing leaves them off.)
    this.registerActors();
    this.forgetMozillaHooks();
    step("safe browsing", () =>
      lazy.SafeBrowsing.instance.start().catch((error) => console.error("Mosaic Browser: safe browsing", error)),
    );
    step("shields", () =>
      lazy.Shields.instance.start().catch((error) => console.error("Mosaic Browser: shields", error)),
    );
    step("search engines", () =>
      lazy.Engines.init().catch((error) => console.error("Mosaic Browser: search engines", error)),
    );
    step("updates", () => lazy.Updates.init()); // (a newer release looked for, soon and daily)
    step("sandboxes", () => lazy.Sandboxes.init()); // (before any page loads: what's left in sandboxes from before goes)
    step("sidebar", () => lazy.Sidebar.init()); // (after: its sites' tabs are left out of the session as sandboxes' are)
    lazy.Panels.start().catch((error) => console.error("Mosaic Browser: custom panels", error)); // (the user's own, in the sidebar)
    step("downloads", () => lazy.DownloadsList.instance); // (watching Firefox's downloads from the start)
    step("agents", () => lazy.Agents.init()); // (AI agents let in, if that's on)
    step("gaming mode", () => lazy.setTimeout(() => lazy.Gaming.init(), 5000)); // (a game in front looked for, once the browser's up)
    try {
      lazy.SiteFixes.apply();
      lazy.SiteFixes.watchPictures(); // (before any page loads)
    } catch (error) {
      console.error("Mosaic Browser: site fixes", error);
    }
    step("picture-in-picture", () => lazy.PipPlayer.init()); // (its window in our look, and any size)
    step("print preview", () => lazy.PrintLook.init()); // (its sheets of paper, and what they lie on, in our look)
    step("tooltips", () => lazy.TooltipLook.init()); // (Firefox's, where ours can't be)
    // (A site asking for protected content, DRM, while it's off: our prompt asks.)
    try {
      lazy.Drm.init();
    } catch (error) {
      console.error("Mosaic Browser: protected content", error);
    }
    Services.obs.addObserver(() => lazy.Shields.instance.changed(), "mosaic-shields-changed");
    // (The history pages open show history as it changes.)
    step("history", () =>
      lazy.History.onChanged(() =>
        this.forEachShell((shell) => {
          shell.notifyPages?.(this.HISTORY_URL, "history:changed");
          shell.sidebarChanged?.("history");
        }),
      ),
    );
    // (And what was closed lately, and the sessions saved, as they change.)
    step("sessions", () => {
      lazy.Sessions.init();
      lazy.Sessions.onChanged(() =>
        this.forEachShell((shell) => shell.notifyPages?.(this.HISTORY_URL, "history:sessions-changed")),
      );
    });
    // (The sidebars, and the stars in the address bars, as bookmarks change.)
    step("bookmarks", () => lazy.Bookmarks.onChanged(() => this.forEachShell((shell) => shell.bookmarksChanged?.())));
    // (The profile button, in every window, as profiles change: this browser's, or another running.
    // Read once the first window's up, as Firefox starts its profiles then.)
    step("profiles", () => lazy.Profiles.onChanged(() => this.forEachShell((shell) => shell.profilesChanged?.())));
    // (A link from another app, with two or more profiles open: which opens it asked first.)
    try {
      lazy.Profiles.registerLinkHandler();
    } catch (error) {
      console.error("Mosaic Browser: links from other apps", error);
    }
    const startProfiles = () => {
      Services.obs.removeObserver(startProfiles, "browser-delayed-startup-finished");
      try {
        lazy.Profiles.start();
      } catch (error) {
        console.error("Mosaic Browser: profiles", error);
      }
    };
    Services.obs.addObserver(startProfiles, "browser-delayed-startup-finished");
    // (Extensions' buttons, beside every address bar, as they start and stop
    // and change.)
    try {
      lazy.Extensions.init();
      lazy.Extensions.onChanged((changes) => this.forEachShell((shell) => shell.extensionsChanged?.(changes)));
    } catch (error) {
      console.error("Mosaic Browser: extensions", error);
    }
    // Until the session the browser starts with is back (a window restored
    // after that, one reopened say, is restored as it was). Firefox says so
    // whether there was one or not.
    /** @type {(value?: *) => void} */
    let restoredNow;
    this.startupRestored = new Promise((resolve) => (restoredNow = resolve));
    // (Sites to forget with no tab open, from before: forgotten, once the
    // tabs in front have their pages, so theirs aren't taken as closed.)
    const forgetClosed = (tries = 0) => {
      if (tries < SETTLED_TRIES && [...Services.wm.getEnumerator("navigator:browser")].some(arriving)) {
        lazy.setTimeout(() => forgetClosed(tries + 1), SETTLED_EVERY);
        return;
      }
      lazy.Sites.forgetClosed({ all: true }).catch((error) => console.error("Mosaic Browser: forgetting sites", error));
    };
    const restored = () => {
      this.startupRestoreDone = true;
      Services.obs.removeObserver(restored, "sessionstore-windows-restored");
      step("sandboxes", () => lazy.Sandboxes.formerGone());
      forgetClosed();
      restoredNow();
    };
    Services.obs.addObserver(restored, "sessionstore-windows-restored");
    // (Torrents that hadn't finished as the browser stopped downloading them: where they are now.)
    this.startupRestored
      .then(() => lazy.Leftovers.tell())
      .catch((error) => console.error("Mosaic Browser: unfinished torrents", error));
  },

  // Whether the browser's still bringing back the session it started with,
  // and once it has.
  startupRestoreDone: false,
  startupRestored: Promise.resolve(),
  /**
   * Whether the browser's still bringing back the session it started with.
   *
   * @type {boolean}
   */
  get restoringStartup() {
    return !this.startupRestoreDone;
  },

  /**
   * Firefox lets Mozilla's own sites into the browser: support.mozilla.org's
   * pages read a snapshot of it (its add-ons, settings, hardware), and
   * mozilla.org's and firefox.com's drive its tours (UITour, off by pref:
   * firefox-branding.js). Their permissions taken away as it starts. (Not
   * addons.mozilla.org's, to offer add-ons to install.)
   */
  forgetMozillaHooks() {
    const taken = [
      ["https://support.mozilla.org", "remote-troubleshooting"],
      ...[
        "https://www.mozilla.org",
        "https://support.mozilla.org",
        "https://www.firefox.com",
        "about:home",
        "about:newtab",
      ].map((origin) => [origin, "uitour"]),
    ];
    for (const [origin, type] of taken) {
      try {
        const principal = Services.scriptSecurityManager.createContentPrincipalFromOrigin(origin);
        if (Services.perms.testExactPermissionFromPrincipal(principal, type) !== Services.perms.UNKNOWN_ACTION)
          Services.perms.removeFromPrincipal(principal, type);
      } catch {}
    }
  },

  /**
   * What runs in pages' own processes (actors/), made known to Firefox:
   * MosaicPage and MosaicShields, in every page and its frames, and
   * MosaicPanel, in a custom panel's page. If one can't be, said so.
   * (MosaicAgent is made known only while AI agents are let in:
   * Agents.sys.mjs.)
   */
  registerActors() {
    try {
      ChromeUtils.registerWindowActor("MosaicPage", {
        parent: { esModuleURI: "resource://mosaic/actors/MosaicPageParent.sys.mjs" },
        child: {
          esModuleURI: "resource://mosaic/actors/MosaicPageChild.sys.mjs",
          // (focusin, click: a sign-in or code field gone to. click,
          // auxclick: a magnet link no app here opens. dragover, after the
          // page's own: whether it takes a link dragged over it, for
          // window/link-drops.mjs.)
          events: {
            DOMWindowCreated: {},
            focusin: {},
            click: { capture: true, mozSystemGroup: true },
            auxclick: { capture: true, mozSystemGroup: true },
            dragover: { mozSystemGroup: true },
          },
        },
        allFrames: true,
        messageManagerGroups: ["browsers"],
        safeForUntrustedWebProcess: true,
      });
      // A custom panel's page (in the extensions' process): its one way to
      // the page the user's on, answered by the browser (Panels.sys.mjs).
      ChromeUtils.registerWindowActor("MosaicPanel", {
        parent: { esModuleURI: "resource://mosaic/actors/MosaicPanelParent.sys.mjs" },
        child: { esModuleURI: "resource://mosaic/actors/MosaicPanelChild.sys.mjs", events: { DOMWindowCreated: {} } },
        remoteTypes: ["extension"],
        messageManagerGroups: ["browsers"],
      });
      ChromeUtils.registerWindowActor("MosaicShields", {
        parent: { esModuleURI: "resource://mosaic/actors/MosaicShieldsParent.sys.mjs" },
        child: {
          esModuleURI: "resource://mosaic/actors/MosaicShieldsChild.sys.mjs",
          events: { DOMWindowCreated: {}, DOMContentLoaded: {}, contextmenu: { capture: true, mozSystemGroup: true } },
        },
        // (Not only http and https documents: a frame a page makes with no
        // address, about:blank or about:srcdoc, is the page's own, where
        // its ads' scripts can go too. The child acts on web pages alone.)
        allFrames: true, // (ads in a page's frames too)
        messageManagerGroups: ["browsers"],
        safeForUntrustedWebProcess: true,
      });
    } catch (error) {
      console.error("Mosaic Browser: page actors", error);
    }
  },

  /**
   * A browser window, as it's made (its tabs, gBrowser, are there; none is
   * restored or shown yet): its Shell, a pop-up's too (a page's window.open
   * with features: its one tab, and a toolbar of its page's: Shell.popup).
   * (Every one has its sandboxed tabs watched: Sandboxes.)
   *
   * @param {MosaicWindow} window
   */
  onWindow(window) {
    lazy.Sandboxes.watch(window);
    lazy.Sites.watch(window); // (sites to forget once none of their tabs is open)
    if (window.document.documentElement.hasAttribute("taskbartab")) return;
    Services.scriptloader.loadSubScript("chrome://mosaic/content/window/start.js", window);
  },

  /**
   * Every window in turn, with `fn(shell)`.
   *
   * @param {(shell: MosaicShell) => void} fn one that throws is said so, and the
   *   rest still have theirs
   */
  forEachShell(fn) {
    for (const shell of [...this.shells]) {
      try {
        fn(shell);
      } catch (error) {
        console.error("Mosaic Browser:", error);
      }
    }
  },

  /**
   * The window in front, roughly (the one focused last); not a pop-up.
   *
   * @returns {MosaicShell|null} null if there's none
   */
  frontShell() {
    return [...this.shells].filter((shell) => !shell.popup).sort((a, b) => b.focusedAt - a.focusedAt)[0] ?? null;
  },

  /**
   * Whether `url` is our page `page` (one of the _URL addresses), whatever
   * follows it after a ? or a #.
   *
   * @param {*} url an address; anything but a string is none
   * @param {string} page
   * @returns {boolean}
   */
  isPage(url, page) {
    return typeof url === "string" && (url === page || url.startsWith(`${page}?`) || url.startsWith(`${page}#`));
  },

  /**
   * Whether `url` is one of our pages in tabs (ui/pages).
   *
   * @param {*} url an address; anything but a string is none
   * @returns {boolean}
   */
  isOwnPage(url) {
    return typeof url === "string" && url.startsWith(`${UI}pages/`);
  },
};
