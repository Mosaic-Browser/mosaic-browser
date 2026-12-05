/**
 * @file
 * Mosaic Browser in Firefox: what's the same for every window, and what starts
 * it. Firefox calls init() as it starts, and onWindow() for each browser
 * window as it's made (Mosaic.manifest). Each window then runs its own
 * Shell (window/shell.mjs, in the window): what's shared between them (the new tab page's
 * shortcuts, settings, downloads, every window's Shell) is here.
 */

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  AboutNewTab: "resource:///modules/AboutNewTab.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  Home: "chrome://mosaic/content/modules/Home.sys.mjs",
  Engines: "chrome://mosaic/content/modules/Engines.sys.mjs",
  DownloadsList: "chrome://mosaic/content/modules/DownloadsList.sys.mjs",
  Torrents: "chrome://mosaic/content/modules/Torrents.sys.mjs",
  Extensions: "chrome://mosaic/content/modules/Extensions.sys.mjs",
  Passwords: "chrome://mosaic/content/modules/Passwords.sys.mjs",
  Settings: "chrome://mosaic/content/modules/Settings.sys.mjs",
  Shields: "resource://mosaic/modules/Shields.sys.mjs",
  TrackingProtection: "chrome://mosaic/content/modules/TrackingProtection.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  SafeBrowsing: "chrome://mosaic/content/modules/SafeBrowsing.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  History: "chrome://mosaic/content/modules/History.sys.mjs",
  Bookmarks: "chrome://mosaic/content/modules/Bookmarks.sys.mjs",
  Notes: "chrome://mosaic/content/modules/Notes.sys.mjs",
  Media: "chrome://mosaic/content/modules/Media.sys.mjs",
  Sidebar: "chrome://mosaic/content/modules/Sidebar.sys.mjs",
  Panels: "chrome://mosaic/content/modules/Panels.sys.mjs",
  Tor: "chrome://mosaic/content/modules/Tor.sys.mjs",
  Updates: "chrome://mosaic/content/modules/Updates.sys.mjs",
  SiteFixes: "chrome://mosaic/content/modules/SiteFixes.sys.mjs",
  Drm: "chrome://mosaic/content/modules/Drm.sys.mjs",
  Sites: "chrome://mosaic/content/modules/Sites.sys.mjs",
  Sessions: "chrome://mosaic/content/modules/Sessions.sys.mjs",
  Profiles: "chrome://mosaic/content/modules/Profiles.sys.mjs",
  PipPlayer: "chrome://mosaic/content/modules/PipPlayer.sys.mjs",
  PrintLook: "chrome://mosaic/content/modules/PrintLook.sys.mjs",
  SessionStore: "moz-src:///browser/components/sessionstore/SessionStore.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const FIREFOX_BOOKMARKS_AFTER = 10 * 1000; // ms after starting that Firefox's first bookmarks are looked for (Bookmarks.removeFirefoxDefaults)
const SETTLED_EVERY = 500; // ms: the tabs in front looked at again, till their pages are there
const SETTLED_TRIES = 30; // (then sites to forget are forgotten anyway)
const FAIL_CLOSED = ["signon.rememberSignons", "signon.autofillForms", "extensions.formautofill.addresses.enabled", "extensions.formautofill.creditCards.enabled"];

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

// `fn()`, and if it throws, said so (the rest of starting goes on).
// Our prefs were named projectb.<name> before the browser was named Mosaic
// Browser: each the user has a value for, under mosaic.<name> (unless it
// has one there already), the old one cleared. Once, as the browser starts,
// before anything reads them.
const OLD_PREFS = "projectb.";
const PREFS = "mosaic.";
// Our pages' and modules' addresses were chrome://projectb/ and
// resource://projectb/ before 0.7.12: in the session Firefox restores (as
// it's read, before any window), and in prefs, made today's. (Our store's:
// Store.sys.mjs.)
const OLD_ADDRESSES = [
  ["chrome://projectb/", "chrome://mosaic/"],
  ["resource://projectb/", "resource://mosaic/"],
];
/**
 * `text` with our old addresses in it (chrome://projectb/,
 * resource://projectb/) made today's.
 *
 * @param {string} text
 * @returns {string}
 */
const newAddresses = (text) => OLD_ADDRESSES.reduce((s, [old, now]) => s.split(old).join(now), text);
/**
 * Our old addresses made today's: in the session Firefox restores, as it's
 * read, and in every pref the user has a value for.
 */
function migrateAddresses() {
  const read = (subject) => {
    Services.obs.removeObserver(read, "sessionstore-state-read");
    try {
      const state = subject.QueryInterface(Ci.nsISupportsString);
      if (OLD_ADDRESSES.some(([old]) => state.data.includes(old))) state.data = newAddresses(state.data);
    } catch (error) {
      console.error("Mosaic Browser: the session's addresses not moved", error);
    }
  };
  Services.obs.addObserver(read, "sessionstore-state-read");
  for (const name of Services.prefs.getChildList("")) {
    try {
      if (!Services.prefs.prefHasUserValue(name) || Services.prefs.getPrefType(name) !== Services.prefs.PREF_STRING) continue;
      const value = Services.prefs.getStringPref(name);
      if (OLD_ADDRESSES.some(([old]) => value.includes(old))) Services.prefs.setStringPref(name, newAddresses(value));
    } catch {}
  }
}

/**
 * Our prefs from before the browser was named Mosaic Browser (projectb.<name>),
 * each the user has a value for, moved to mosaic.<name>; and our old addresses
 * made today's (migrateAddresses). Once, as the browser starts, before anything
 * reads them.
 */
function migratePrefs() {
  migrateAddresses();
  const prefs = Services.prefs;
  for (const old of prefs.getChildList(OLD_PREFS)) {
    if (!prefs.prefHasUserValue(old)) continue;
    const name = PREFS + old.slice(OLD_PREFS.length);
    try {
      if (!prefs.prefHasUserValue(name)) {
        const type = prefs.getPrefType(old);
        if (type === prefs.PREF_BOOL) prefs.setBoolPref(name, prefs.getBoolPref(old));
        else if (type === prefs.PREF_INT) prefs.setIntPref(name, prefs.getIntPref(old));
        else if (type === prefs.PREF_STRING) prefs.setStringPref(name, prefs.getStringPref(old));
      }
      prefs.clearUserPref(old);
    } catch (error) {
      console.error("Mosaic Browser: a pref not moved", old, error);
    }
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

  // Every window's Shell.
  shells: new Set(),
  // The next id of each kind, in every window (tabs move between them).
  ids: { tab: 1, group: 1, ask: 1, dialog: 1 },

  /**
   * Our store (Store.sys.mjs): the settings and state we keep in the profile.
   *
   * @type {object}
   */
  get store() {
    return lazy.Store.instance;
  },
  /**
   * The new tab page's data (Home.sys.mjs).
   *
   * @type {object}
   */
  get home() {
    return lazy.Home.instance;
  },
  /**
   * The search engines (Engines.sys.mjs).
   *
   * @type {object}
   */
  get engines() {
    return lazy.Engines;
  },
  /**
   * The downloads, as they're listed (DownloadsList.sys.mjs).
   *
   * @type {object}
   */
  get downloads() {
    return lazy.DownloadsList.instance;
  },
  /**
   * Every setting, read and changed (Settings.sys.mjs).
   *
   * @type {object}
   */
  get settings() {
    return lazy.Settings;
  },
  /**
   * Phishing and malware protection (SafeBrowsing.sys.mjs).
   *
   * @type {object}
   */
  get safeBrowsing() {
    return lazy.SafeBrowsing.instance;
  },
  /**
   * The shields (Shields.sys.mjs).
   *
   * @type {object}
   */
  get shields() {
    return lazy.Shields.instance;
  },
  /**
   * The sandboxes (Sandboxes.sys.mjs).
   *
   * @type {object}
   */
  get sandboxes() {
    return lazy.Sandboxes;
  },
  /**
   * The sidebar's settings and pinned sites (Sidebar.sys.mjs).
   *
   * @type {object}
   */
  get sidebar() {
    return lazy.Sidebar;
  },
  /**
   * Tor, for private tabs with Tor (Tor.sys.mjs).
   *
   * @type {object}
   */
  get tor() {
    return lazy.Tor;
  },

  /**
   * The torrents (Torrents.sys.mjs).
   *
   * @type {object}
   */
  get torrents() {
    return lazy.Torrents.instance;
  },
  /**
   * The bookmarks (Bookmarks.sys.mjs).
   *
   * @type {object}
   */
  get bookmarks() {
    return lazy.Bookmarks;
  },
  /**
   * The sidebar's notes (Notes.sys.mjs).
   *
   * @type {object}
   */
  get notes() {
    return lazy.Notes.instance;
  },
  /**
   * Every tab with sound, for the media controls (Media.sys.mjs).
   *
   * @type {object}
   */
  get media() {
    return lazy.Media;
  },
  /**
   * Pages from history (History.sys.mjs).
   *
   * @type {object}
   */
  get history() {
    return lazy.History;
  },
  /**
   * The saved passwords (Passwords.sys.mjs).
   *
   * @type {object}
   */
  get passwords() {
    return lazy.Passwords;
  },

  /**
   * As the browser starts, before any window: new tabs open our page, and
   * the search engines are ours.
   */
  init() {
    migratePrefs();
    lazy.L10n.start(); // (our text in the user's language, before any of it's shown)
    // (Firefox's developer-only quick restart, Ctrl+Alt+R, built in as our
    // build isn't MOZILLA_OFFICIAL: never added to a window, where it would
    // restart at once, losing private, Tor and sandbox tabs.)
    try {
      Services.catMan.deleteCategoryEntry("browser-window-delayed-startup", "chrome://browser/content/browser-development-helpers.js", false);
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
      IOUtils.remove(PathUtils.join(PathUtils.profileDir, name), { recursive: true, ignoreAbsent: true }).catch(() => {});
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
      lazy.Passwords.onChanged(() => this.forEachShell((shell) => shell.notifyPages?.(this.PASSWORDS_URL, "passwords:changed")));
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
    step("settings", () => lazy.Settings.init());
    step("tracking protection", () => lazy.TrackingProtection.instance.init()); // (Firefox's prefs as its options have them, before any page loads)
    // (The pages' actors, the shields and safe browsing first: none of
    // what follows failing leaves them off.)
    this.registerActors();
    this.forgetMozillaHooks();
    step("safe browsing", () => lazy.SafeBrowsing.instance.start().catch((error) => console.error("Mosaic Browser: safe browsing", error)));
    step("shields", () => lazy.Shields.instance.start().catch((error) => console.error("Mosaic Browser: shields", error)));
    step("search engines", () => lazy.Engines.init().catch((error) => console.error("Mosaic Browser: search engines", error)));
    step("updates", () => lazy.Updates.init()); // (a newer release looked for, soon and daily)
    step("sandboxes", () => lazy.Sandboxes.init()); // (before any page loads: what's left in sandboxes from before goes)
    step("sidebar", () => lazy.Sidebar.init()); // (after: its sites' tabs are left out of the session as sandboxes' are)
    lazy.Panels.start().catch((error) => console.error("Mosaic Browser: custom panels", error)); // (the user's own, in the sidebar)
    step("downloads", () => lazy.DownloadsList.instance); // (watching Firefox's downloads from the start)
    step("torrents", () => lazy.Torrents.instance.init()); // (torrents still going from before, going again)
    try {
      lazy.SiteFixes.apply();
      lazy.SiteFixes.watchPictures(); // (before any page loads)
    } catch (error) {
      console.error("Mosaic Browser: site fixes", error);
    }
    step("picture-in-picture", () => lazy.PipPlayer.init()); // (its window in our look, and any size)
    step("print preview", () => lazy.PrintLook.init()); // (its sheets of paper, and what they lie on, in our look)
    // (A site asking for protected content, DRM, while it's off: our prompt asks.)
    try {
      lazy.Drm.init();
    } catch (error) {
      console.error("Mosaic Browser: protected content", error);
    }
    Services.obs.addObserver(() => lazy.Shields.instance.changed(), "mosaic-shields-changed");
    // (The history pages open show history as it changes.)
    step("history", () =>
      lazy.History.onChanged(() => this.forEachShell((shell) => {
        shell.notifyPages?.(this.HISTORY_URL, "history:changed");
        shell.sidebarChanged?.("history");
      })),
    );
    // (And what was closed lately, and the sessions saved, as they change.)
    step("sessions", () => {
      lazy.Sessions.init();
      lazy.Sessions.onChanged(() => this.forEachShell((shell) => shell.notifyPages?.(this.HISTORY_URL, "history:sessions-changed")));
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
    // (A profile from before: Firefox's "Mozilla Firefox" folder goes, once
    // Places is well up.)
    lazy.setTimeout(() => lazy.Bookmarks.removeFirefoxDefaults(), FIREFOX_BOOKMARKS_AFTER);
    this.removePrivateBrowsingShortcut().catch((error) => console.error("Mosaic Browser: the Private Browsing shortcut", error));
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
  },

  /**
   * The "Private Browsing" shortcut Firefox made in the Start menu before
   * 0.5 (as it started: StartupOSIntegration), for Mozilla's
   * private_browsing.exe, which we don't ship: removed, once a profile.
   * Ours by its name (also as Mosaic Browser, before 0.4.5). Firefox doesn't make
   * it again (firefox-branding.js: browser.privacySegmentation.createdShortcut).
   */
  async removePrivateBrowsingShortcut() {
    if (Services.appinfo.OS !== "WINNT" || Services.prefs.getBoolPref("mosaic.privateShortcutRemoved", false)) return;
    const strings = new Localization(["branding/brand.ftl", "browser/browser.ftl"], true);
    const [name] = await strings.formatValues(["private-browsing-shortcut-text-2"]);
    const programs = Services.dirsvc.get("Progs", Ci.nsIFile).path;
    const shell = Cc["@mozilla.org/browser/shell-service;1"].getService(Ci.nsIWindowsShellService);
    for (const file of new Set([`${name}.lnk`, "Project B Private Browsing.lnk"])) {
      const path = PathUtils.join(programs, file);
      if (!(await IOUtils.exists(path))) continue;
      // (Through Firefox, so its list of shortcuts to remove on uninstalling
      // forgets it too; a build without Firefox's updater has no such list.)
      await shell.deleteShortcut("Programs", file).catch(() => IOUtils.remove(path, { ignoreAbsent: true }));
    }
    Services.prefs.setBoolPref("mosaic.privateShortcutRemoved", true);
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
      ...["https://www.mozilla.org", "https://support.mozilla.org", "https://www.firefox.com", "about:home", "about:newtab"].map((origin) => [origin, "uitour"]),
    ];
    for (const [origin, type] of taken) {
      try {
        const principal = Services.scriptSecurityManager.createContentPrincipalFromOrigin(origin);
        if (Services.perms.testExactPermissionFromPrincipal(principal, type) !== Services.perms.UNKNOWN_ACTION) Services.perms.removeFromPrincipal(principal, type);
      } catch {}
    }
  },

  /**
   * What runs in pages' own processes (actors/), made known to Firefox:
   * MosaicPage and MosaicShields, in every page and its frames, and
   * MosaicPanel, in a custom panel's page. If one can't be, said so.
   */
  registerActors() {
    try {
      ChromeUtils.registerWindowActor("MosaicPage", {
        parent: { esModuleURI: "resource://mosaic/actors/MosaicPageParent.sys.mjs" },
        child: {
          esModuleURI: "resource://mosaic/actors/MosaicPageChild.sys.mjs",
          // (focusin: a sign-in field gone to while the passwords' vault is
          // locked. click, auxclick: a magnet link, for the browser's own
          // downloads. dragover, after the page's own: whether it takes a
          // link dragged over it, for window/link-drops.mjs.)
          events: { DOMWindowCreated: {}, focusin: {}, click: { capture: true, mozSystemGroup: true }, auxclick: { capture: true, mozSystemGroup: true }, dragover: { mozSystemGroup: true } },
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
   * @param {Window} window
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
   * @param {(shell: object) => void} fn one that throws is said so, and the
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
   * @returns {object|null} its Shell; null if there's none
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
