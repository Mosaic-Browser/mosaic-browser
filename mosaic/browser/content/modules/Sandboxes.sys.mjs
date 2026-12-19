// @ts-check
/**
 * @file
 * Sandboxes: tabs with sign-ins of their own (a second Amazon account beside
 * the first, say), wiped once they're done with. Each is one of Firefox's
 * containers (a userContextId: cookies, storage, cache, service workers,
 * permissions and the rest kept apart), made when a tab's sandboxed (its
 * menu: window/menus.mjs) and removed, with everything kept in it, once its
 * last tab has closed, in any window. What its pages open (links, new tabs,
 * pop-ups, a site's sign-in window) stays in it, as Firefox keeps a
 * container's; and what's left of one the browser didn't get to end (it
 * crashed, or was ended) is wiped as it starts, before any page loads, its
 * tabs not brought back.
 *
 * And as private as a private window, while it lasts: its pages aren't kept
 * in history (nor their icons), nor what's typed in their forms (for
 * filling in again: form history); what's downloaded in it isn't written
 * in download history, and comes off the downloads list once it ends; its
 * tabs, open or closed, aren't written in the saved session; nothing it
 * loads is cached on disk (in memory only); and a site's "https only from
 * now on" (HSTS), which Firefox keeps for every container together, is
 * forgotten again as it ends (or the browser quits, or next starts after a
 * crash), for the sites that first said so in it; as are the prefs Firefox
 * keeps by site that its pages set (the folder a download was saved in, the
 * spelling language), put back as they were. (Those sites are noted till
 * then in a small file of their own in the profile, TRACES, gone once
 * they're done with.)
 * (What sites keep in it, cookies and storage, is on disk until it ends,
 * as Firefox keeps a container's; then it's gone.) A private tab ("Open
 * private tab beside it") is a sandbox that starts with the new tab page;
 * a private tab with Tor, one whose every request goes through Tor
 * (Tor.sys.mjs).
 *
 * Each has a number and a colour, shown on its tabs, its pane's outline and
 * the address bar, so it's always plain which sign-ins a page has.
 *
 * A kept sandbox is one the user named, to keep: its sign-ins stay, with
 * no tab of it open and from one day to the next, until the user deletes
 * it (then everything kept in it goes, as a sandbox's does). A sandbox can
 * be made one ("Keep this sandbox"), for the site it's on: offered there
 * whenever a tab on that site is sandboxed (Sites.sys.mjs: keptFor;
 * window/kept-sandboxes.mjs). It's a container of
 * Firefox's too, under another name (KEPT_NAME), and none of the above is
 * done to it: its tabs are as any other's (in history, in the session, on
 * the downloads list), only with sign-ins of their own. It has its name
 * and a colour where a sandbox has its number.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   AsyncShutdown: *,
 *   ContextualIdentityService: *,
 *   DownloadHistory: *,
 *   DownloadIntegration: *,
 *   DownloadLegacyTransfer: *,
 *   DownloadStore: *,
 *   DownloadsList: typeof import("chrome://mosaic/content/modules/DownloadsList.sys.mjs").DownloadsList,
 *   Tor: typeof import("chrome://mosaic/content/modules/Tor.sys.mjs").Tor,
 *   SessionStore: *,
 *   Sites: typeof import("chrome://mosaic/content/modules/Sites.sys.mjs").Sites,
 *   Sqlite: *,
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
const SAVE_NOTED_FOR = 10 * 60 * 1000; // ms a save from a sandbox is waited for (its file picker may be up a while)

ChromeUtils.defineESModuleGetters(lazy, {
  AsyncShutdown: "resource://gre/modules/AsyncShutdown.sys.mjs",
  ContextualIdentityService: "moz-src:///toolkit/components/contextualidentity/ContextualIdentityService.sys.mjs",
  DownloadHistory: "resource://gre/modules/DownloadHistory.sys.mjs",
  DownloadIntegration: "resource://gre/modules/DownloadIntegration.sys.mjs",
  DownloadLegacyTransfer: "resource://gre/modules/DownloadLegacy.sys.mjs",
  DownloadStore: "resource://gre/modules/DownloadStore.sys.mjs",
  DownloadsList: "chrome://mosaic/content/modules/DownloadsList.sys.mjs",
  Tor: "chrome://mosaic/content/modules/Tor.sys.mjs",
  SessionStore: "moz-src:///browser/components/sessionstore/SessionStore.sys.mjs",
  Sites: "chrome://mosaic/content/modules/Sites.sys.mjs",
  Sqlite: "resource://gre/modules/Sqlite.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

// Our containers' names start so (Firefox's own, if any were ever made, are
// left alone).
const NAME = "Mosaic Browser sandbox";
/**
 * Whether a container's name is one of ours' (NAME).
 *
 * @param {string|null|undefined} name
 * @returns {boolean}
 */
const named = (name) => String(name ?? "").startsWith(NAME);
// A kept sandbox's container is named so, then what the user called it
// (not as NAME starts: what's named that is wiped as the browser starts).
const KEPT_NAME = "Mosaic Browser kept: ";
// Their colours, each by the name Firefox keeps for its container: none a
// sandbox's, a private tab's or one with Tor's, nor the accent.
/** @type {Record<string, string>} */
const KEPT_COLORS = { turquoise: "#1fc8b4", green: "#6cc644", pink: "#f76ad0", orange: "#ff8f4c" };
const KEPT_MOST = 12; // kept sandboxes there can be
const KEPT_NAME_MOST = 30; // characters of a kept sandbox's name
/**
 * A kept sandbox's name as it's kept: one line, its ends trimmed, no
 * longer than KEPT_NAME_MOST.
 *
 * @param {string|null|undefined} name
 * @returns {string} "" for none
 */
const tidyName = (name) =>
  String(name ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, KEPT_NAME_MOST)
    .trim();
// Every private tab's (and private window's) colour, every private tab
// with Tor's, and every sandbox's: a warm red, a violet (Tor's purple, lit
// up) and a golden yellow, clear on the light theme and the dark, and none
// the accent (the focused pane's outline) nor the warning red.
export const COLORS = { private: "#f0525f", tor: "#a77bf3", sandbox: "#f2b31b" };
const END_AFTER = 500; // ms after a sandbox's tab closes before it's looked at: one moving to another window opens there first
const FORMER_BY = 20 * 1000; // ms after starting that sandboxes left from before go, if the session hasn't said it's back
const CLOSED_KEPT = 25; // ended sandboxes' tabs "Reopen closed tab" can bring back (their addresses, in memory only; never a private or Tor tab's)
const END_WAITS = 20; // times a sandbox's end waits (END_AFTER each) for a window still opening, or having its tabs brought back
// The state: { ids: those open, and left from before }, for the next start
// to finish them off if this one doesn't (it crashed, or was ended).
const SAVED = "sandboxes";
// And, in the profile, only while there are any: { hsts: { userContextId:
// [{ site, attributes }] }, prefs: { site: { pref: what it was before, null
// for none } } }, what's still to be undone of them.
const TRACES = "mosaic-sandboxes.json";
const TRACES_READS = 5; // times it's read (a second apart) if it's there but can't be
// Firefox's prefs it keeps by site (on disk, for every container) that a
// sandbox's page can set: the folder a download from the site was last
// saved in, the folder a file was last picked from to upload to it, and the
// spelling language picked in its text fields.
const SITE_PREFS = ["browser.download.lastDir", "browser.upload.lastDir", "spellcheck.lang"];
// Of those, the ones Firefox clears by name as history's cleared.
const CLEARED_WITH_HISTORY = ["browser.download.lastDir", "browser.upload.lastDir"];
// ms after a sandbox is wiped before the record Firefox keeps of when each
// site was last used in it (permissions.sqlite, forgetInteractions) is
// deleted: Firefox writes it on its own thread, a little after.
const INTERACTIONS_AFTER = 2000;
const WIPED_AGAIN_AFTER = 10 * 1000; // ms after a sandbox ends that what's kept in it is wiped once more: what its pages' processes wrote as they wound down
const PRIVATE_SHARED = "mosaic:private"; // (Services.ppmm.sharedData: { contexts: [userContextId, ...] } of private tabs' sandboxes)
// The loads a site's noted for them by (its pages, and what's saved from it).
const SITE_LOADS = [
  Ci.nsIContentPolicy.TYPE_DOCUMENT,
  Ci.nsIContentPolicy.TYPE_SUBDOCUMENT,
  Ci.nsIContentPolicy.TYPE_SAVEAS_DOWNLOAD,
];

/**
 * Firefox's site security service: what keeps sites' "https only from now on"
 * (HSTS).
 *
 * @returns {nsISiteSecurityService}
 */
const siteSecurity = () => Cc["@mozilla.org/ssservice;1"].getService(Ci.nsISiteSecurityService);
/**
 * (Firefox 159 has no Services.contentPrefs2.)
 *
 * @returns {nsIContentPrefService2} what keeps Firefox's prefs by site
 */
const contentPrefs = () => Cc["@mozilla.org/content-pref/service;1"].getService(Ci.nsIContentPrefService2);

/**
 * What Firefox keeps a site's "https only" under, from a request (its
 * network state's attributes, StoragePrincipalHelper::GetOriginAttributesForHSTS,
 * as the site security service has them): the request's, with the partition
 * key of the page it's for, that page's site as https and without its port,
 * and in no container.
 *
 * @param {nsIChannel} channel
 * @returns {object} origin attributes
 */
function hstsAttributes(channel) {
  const attributes = { ...channel.loadInfo.originAttributes, userContextId: 0 };
  let key = "";
  try {
    key = channel.loadInfo.cookieJarSettings?.partitionKey ?? "";
  } catch {}
  key ||= attributes.partitionKey ?? "";
  const site = /^\([^,]+,([^,)]+)/.exec(key);
  attributes.partitionKey = site ? `(https,${site[1]})` : key;
  return attributes;
}

/**
 * The sandboxes: those open (`live`), left from before (`former`) and ended
 * this session (`ended`); made (create), ended once their last tab's closed,
 * and everything that keeps what's done in one from being kept. Firefox's
 * observer for all of that too (observe).
 */
export const Sandboxes = {
  live: new Map(), // userContextId -> { userContextId, number, color, private, tor }
  listeners: new Set(), // told at once of each one made or ended (onChanged)
  former: new Set(), // ids of sandboxes left from before the browser started
  // Sandboxes' tabs closed, newest last.
  closed:
    /** @type {{ url: string, closedAt: number, userContextId: number, private: boolean, tor: boolean }[]} */ ([]),
  hsts: new Map(), // userContextId -> Map of the sites that first asked for https only while in it: "<origin> <attributes>" -> { site, attributes }
  ended: new Map(), // userContextId -> the sandbox, of those ended this session (null: one from before)
  // userContextId -> a kept sandbox, as kept() reads them from Firefox's containers; null: to be read again.
  keptById:
    /** @type {Map<number, { userContextId: number, name: string, color: string, colorName: string, kept: boolean }>|null} */ (
      null
    ),
  sitePrefs: new Map(), // site -> { users: Set of userContextIds that loaded it, before: { pref: value, null for none }, changed }
  sitePrefsDone: Promise.resolve(), // (what's read and put back of them, one after another)
  COLORS, // (a private one's, one with Tor's, or a sandbox's: COLORS.private, COLORS.tor, COLORS.sandbox)
  endTimer: /** @type {number|null} */ (null),
  endWaits: 0,
  tracesRead: false, // (not written until what's there's been taken in)
  tracesOnDisk: /** @type {string|null|undefined} */ (undefined), // (what was last written: null for no file)
  tracesWritten: /** @type {Promise<*>} */ (Promise.resolve()),
  // Saves noted (noteSave), each for a while; null: none yet.
  saves: /** @type {{ url: string, userContextId: number, at: number }[]|null} */ (null),

  /**
   * As the browser starts, before any window: what's kept in sandboxes left
   * from before goes at once (a page restored there finds nothing); the
   * containers themselves, and their tabs, once the session's back
   * (formerGone), so the session forgets them as well. (Known by their
   * names, and by the ids written down as they were made: one renamed is
   * still one.) The sites that first asked for https only in them, the last
   * time, are forgotten too, and the sites' prefs they set put back, as
   * soon as what's noted of them is read (readTraces).
   */
  init() {
    this.fromBefore(this.saved());
    // (mosaic.json there but not opened yet: what it has is looked at once
    // it is, and only then written over.)
    const store = lazy.Store.instance;
    if (store.unread) {
      const stop = store.onChange(() => {
        if (store.unread) return;
        stop();
        this.fromBefore(this.saved());
        this.save();
        if (this.former.size) lazy.setTimeout(() => this.formerGone(), FORMER_BY);
      });
    }
    this.save();
    this.readTraces();
    try {
      lazy.AsyncShutdown.profileBeforeChange.addBlocker("Mosaic Browser: sandboxes' traces", () => this.tracesWritten);
    } catch (error) {
      console.error("Mosaic Browser: sandboxes' traces at quitting", error);
    }
    this.watchSitePrefs();
    Services.obs.addObserver(this, "tabbrowser-browser-element-will-be-inserted");
    Services.obs.addObserver(this, "browsing-context-did-set-embedder");
    Services.obs.addObserver(this, "http-on-opening-request");
    Services.obs.addObserver(this, "perm-changed");
    Services.obs.addObserver(this, "http-on-examine-response");
    Services.obs.addObserver(this, "cookie-changed");
    Services.obs.addObserver(this, "browser:purge-session-history");
    Services.obs.addObserver(this, "browser:purge-session-history-for-domain");
    Services.obs.addObserver(this, "quit-application-granted");
    // (A kept sandbox's container renamed or removed by something else, an
    // extension say: read again.)
    Services.obs.addObserver(this, "contextual-identity-updated");
    Services.obs.addObserver(this, "contextual-identity-deleted");
    this.keepOutOfTheSession();
    this.keepOutOfFormHistory();
    this.keepAutofillOutOfPrivate();
    this.keepOutOfDownloadHistory();
    this.keepOutOfDownloadStore();
    this.keepAddressesOffDownloads();
    this.keepSavesInSandboxes();
    this.keepScreenshotsInSandboxes();
    if (this.former.size) lazy.setTimeout(() => this.formerGone(), FORMER_BY);
  },

  /**
   * Sandboxes left from before, and their tabs the session brought back,
   * gone (once it's back: Mosaic.init).
   */
  formerGone() {
    if (!this.former.size) return;
    for (const window of Services.wm.getEnumerator("navigator:browser")) {
      if (window.closed || !window.gBrowser) continue;
      const tabs = window.gBrowser.tabs.filter((/** @type {FirefoxTab} */ t) => this.former.has(t.userContextId));
      for (const tab of tabs)
        window.gBrowser.removeTab(tab, { animate: false, skipPermitUnload: true, skipSessionStore: true });
    }
    for (const userContextId of this.former) {
      this.remove(userContextId);
      this.ended.set(userContextId, null);
    }
    this.former.clear();
    this.save();
  },

  /**
   * What's left of sandboxes from before (`saved`: as written down then):
   * what's kept in them wiped, their sites' "https only" forgotten, and the
   * sites' prefs they set put back.
   *
   * @param {object} saved
   * @param {number[]} [saved.ids=[]] userContextIds of sandboxes open or ended
   *   then
   * @param {Record<string, { site?: string, attributes?: * }[]>}
   *   [saved.hsts={}] by userContextId
   * @param {Record<string, object>} [saved.prefs={}] by site: { pref: what it
   *   was before, null for none }
   */
  fromBefore({ ids = [], hsts = {}, prefs = {} }) {
    try {
      for (const identity of lazy.ContextualIdentityService.getPublicIdentities()) {
        const { userContextId } = identity;
        if (this.live.has(userContextId) || this.former.has(userContextId)) continue;
        // (A kept sandbox is never one left from before: kept.)
        if (String(identity.name ?? "").startsWith(KEPT_NAME)) continue;
        // (Firefox's own have no name of their own, only one to translate.)
        if (!named(identity.name) && !ids.includes(userContextId)) continue;
        this.former.add(userContextId);
        Services.clearData.deleteDataFromOriginAttributesPattern({ userContextId });
      }
    } catch (error) {
      console.error("Mosaic Browser: sandboxes left from before", error);
    }
    const formerIds = [...new Set([...this.former, ...ids.map(Number)])].filter(
      (id) => id && !this.live.has(id) && !this.keptOf(id),
    );
    // (One written down whose container isn't there: ended last time, what
    // came for it after its wipe still kept; or its container never written
    // by Firefox before a crash, its number about to be another's. Wiped too.)
    for (const userContextId of formerIds) {
      if (this.former.has(userContextId)) continue;
      try {
        Services.clearData.deleteDataFromOriginAttributesPattern({ userContextId });
      } catch (error) {
        console.error("Mosaic Browser: a sandbox left from before", error);
      }
    }
    if (formerIds.length) {
      this.forgetInteractions(formerIds);
      this.forgetDevices(formerIds);
    }
    try {
      for (const [userContextId, sites] of Object.entries(hsts)) {
        const id = Number(userContextId);
        if (!Array.isArray(sites)) continue;
        // (One open again under the same id: as it ends.)
        const known = this.hsts.get(id) ?? new Map();
        for (const s of sites) known.set(`${s?.site} ${JSON.stringify(s?.attributes)}`, s);
        this.hsts.set(id, known);
        if (!this.live.has(id)) this.forgetSiteSecurity(id);
      }
    } catch (error) {
      console.error("Mosaic Browser: sandboxes' sites from before", error);
    }
    for (const [site, before] of Object.entries(prefs)) {
      if (!before || typeof before !== "object") continue;
      let entry = this.sitePrefs.get(site);
      if (entry) {
        // (Loaded in a sandbox since: what it read as before is what was
        // left, and one still being read keeps this: noteSite.)
        entry.before = before;
        entry.changed = true;
        if (!entry.users.size) this.putBackSite(site, entry);
        continue;
      }
      entry = { users: new Set(), before, changed: true };
      this.sitePrefs.set(site, entry);
      this.putBackSite(site, entry);
    }
  },

  /**
   * The ids written down (SAVED), as they were.
   *
   * @returns {{ ids: number[] }} none if they can't be read
   */
  saved() {
    try {
      const saved = lazy.Store.instance.getState(SAVED, null);
      return { ids: Array.isArray(saved?.ids) ? saved.ids.map(Number).filter(Boolean) : [] };
    } catch (error) {
      console.error("Mosaic Browser: sandboxes from before", error);
      return { ids: [] };
    }
  },

  /**
   * What's still to be undone from before (TRACES), taken in, then written
   * over as it is now.
   *
   * @param {number} [tries=1] which read this is (TRACES_READS at most)
   */
  async readTraces(tries = 1) {
    const path = PathUtils.join(PathUtils.profileDir, TRACES);
    let traces = null;
    try {
      traces = JSON.parse(await IOUtils.readUTF8(path));
    } catch (error) {
      if (error?.name === "NotFoundError") this.tracesOnDisk = null;
      else {
        console.error("Mosaic Browser: sandboxes' traces couldn't be read", error);
        if (!(error instanceof SyntaxError) && tries < TRACES_READS) {
          lazy.setTimeout(() => this.readTraces(tries + 1), 1000);
          return;
        }
      }
    }
    this.tracesRead = true;
    const object = (/** @type {*} */ o) => (o && typeof o === "object" ? o : {});
    this.fromBefore({ hsts: object(traces?.hsts), prefs: object(traces?.prefs) });
    this.save();
  },

  /**
   * Written down as it is now: the sandboxes open (and left from before),
   * in mosaic.json (not until it's been read: init); the sites each must
   * forget, and the sites' prefs to put back, in TRACES (none: no file).
   */
  save() {
    try {
      const store = lazy.Store.instance;
      // (Those ended this session too: wiped once more as the next starts.)
      const ids = [...new Set([...this.live.keys(), ...this.former, ...this.ended.keys()])];
      if (!store.unread && JSON.stringify(store.getState(SAVED, null)) !== JSON.stringify({ ids }))
        store.setState(SAVED, { ids });
    } catch (error) {
      console.error("Mosaic Browser: writing down the sandboxes", error);
    }
    if (!this.tracesRead) return;
    const hsts = Object.fromEntries(
      [...this.hsts]
        .filter(([, sites]) => sites.size)
        .map(([userContextId, sites]) => [userContextId, [...sites.values()]]),
    );
    const prefs = Object.fromEntries(
      [...this.sitePrefs]
        .filter(([, entry]) => entry.changed && entry.before)
        .map(([site, entry]) => [site, entry.before]),
    );
    const traces = Object.keys(hsts).length || Object.keys(prefs).length ? JSON.stringify({ hsts, prefs }) : null;
    if (traces === this.tracesOnDisk) return;
    this.tracesOnDisk = traces;
    const path = PathUtils.join(PathUtils.profileDir, TRACES);
    this.tracesWritten = this.tracesWritten
      .then(
        /** @returns {Promise<*>} */ () =>
          traces
            ? IOUtils.writeUTF8(path, traces, { tmpPath: path + ".tmp" })
            : IOUtils.remove(path, { ignoreAbsent: true }),
      )
      .catch((error) => {
        if (this.tracesOnDisk === traces) this.tracesOnDisk = undefined;
        console.error("Mosaic Browser: writing down the sandboxes' traces", error);
      });
  },

  /**
   * A new sandbox, with the lowest number none has. `isPrivate`: one opened
   * as a private tab (said so where it's shown; it's no more private).
   * `tor`: a private tab with Tor, everything from it going through Tor
   * (started now, if it isn't, before the tab's made).
   *
   * @param {object} [options={}]
   * @param {boolean} [options.isPrivate=false]
   * @param {boolean} [options.tor=false]
   * @returns {{ userContextId: number, number: number, color: string, private:
   *   boolean, tor: boolean }} `private` is true for one with Tor too
   */
  create({ isPrivate = false, tor = false } = {}) {
    const used = new Set([...this.live.values()].map((s) => s.number));
    let number = 1;
    while (used.has(number)) number++;
    const identity = lazy.ContextualIdentityService.create(`${NAME} ${number}`, "fence", "orange");
    const color = tor ? COLORS.tor : isPrivate ? COLORS.private : COLORS.sandbox;
    const sandbox = { userContextId: identity.userContextId, number, color, private: isPrivate || tor, tor };
    this.live.set(sandbox.userContextId, sandbox);
    this.save();
    if (tor) lazy.Tor.use(sandbox.userContextId);
    this.changed();
    return sandbox;
  },

  /**
   * `listener()` as one's made (before any page loads in it: extensions
   * kept out of it are, from the start) or ended.
   *
   * @param {() => void} listener
   */
  onChanged(listener) {
    this.listeners.add(listener);
  },

  /**
   * One made or ended: pages' processes told which userContextIds are private
   * tabs' (PRIVATE_SHARED), then every listener (onChanged).
   */
  changed() {
    // (Which are private tabs', Tor's among them, for their pages' processes:
    // actors/MosaicPageChild.sys.mjs, privateProof.)
    try {
      Services.ppmm.sharedData.set(PRIVATE_SHARED, {
        contexts: [...this.live.values()].filter((s) => s.private).map((s) => s.userContextId),
      });
      Services.ppmm.sharedData.flush();
    } catch {}
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (error) {
        console.error("Mosaic Browser: sandboxes", error);
      }
    }
  },

  /**
   * The sandbox a tab (or page) is in, by its userContextId; null for none.
   *
   * @param {number|string} userContextId
   * @returns {{ userContextId: number, number: number, color: string, private:
   *   boolean, tor: boolean }|null}
   */
  of(userContextId) {
    return this.live.get(Number(userContextId) || 0) ?? null;
  },

  /**
   * The kept sandboxes, oldest first: each { userContextId, name, color,
   * colorName (Firefox's name for it), kept: true }. Read from Firefox's
   * containers (those named KEPT_NAME), which is where they're kept.
   *
   * @returns {Array<{ userContextId: number, name: string, color: string,
   *   colorName: string, kept: boolean }>}
   */
  kept() {
    if (!this.keptById) {
      this.keptById = new Map();
      try {
        for (const identity of lazy.ContextualIdentityService.getPublicIdentities()) {
          const name = String(identity.name ?? "");
          const { userContextId } = identity;
          if (!name.startsWith(KEPT_NAME) || this.live.has(userContextId)) continue;
          const colorName = identity.color in KEPT_COLORS ? identity.color : "turquoise";
          this.keptById.set(userContextId, {
            userContextId,
            name: name.slice(KEPT_NAME.length),
            color: KEPT_COLORS[colorName],
            colorName,
            kept: true,
          });
        }
      } catch (error) {
        console.error("Mosaic Browser: the kept sandboxes", error);
      }
    }
    return [...this.keptById.values()].sort((a, b) => a.userContextId - b.userContextId);
  },

  /**
   * The kept sandbox a tab (or page) is in, by its userContextId; null for
   * none.
   *
   * @param {number|string} userContextId
   * @returns {{ userContextId: number, name: string, color: string, colorName:
   *   string, kept: boolean }|null}
   */
  keptOf(userContextId) {
    this.kept();
    return this.keptById.get(Number(userContextId) || 0) ?? null;
  },

  /**
   * Whether another sandbox can be kept (there can be KEPT_MOST).
   *
   * @returns {boolean}
   */
  canKeepMore() {
    return this.kept().length < KEPT_MOST;
  },

  /**
   * The colour for the next kept sandbox: the one the fewest have, the
   * first of those.
   *
   * @returns {string} Firefox's name for it (KEPT_COLORS)
   */
  keptColor() {
    const used = this.kept().map((k) => k.colorName);
    const count = (/** @type {string} */ name) => used.filter((u) => u === name).length;
    return Object.keys(KEPT_COLORS).reduce((least, name) => (count(name) < count(least) ? name : least));
  },

  /**
   * A new kept sandbox called `name`, with nothing in it yet.
   *
   * @param {string} name
   * @returns {object|null} it (kept()); null with no name, or KEPT_MOST there
   *   already
   */
  createKept(name) {
    name = tidyName(name);
    if (!name || !this.canKeepMore()) return null;
    const identity = lazy.ContextualIdentityService.create(KEPT_NAME + name, "fence", this.keptColor());
    this.keptById = null;
    this.changed();
    return this.keptOf(identity.userContextId);
  },

  /**
   * A sandbox that's open (not a private tab's, nor one with Tor) kept from
   * now on, as `name`: it's the same container, with what its sites have
   * kept in it, and no longer one that ends. What was to be undone as it
   * ended (its sites' "https only", the sites' prefs its pages set) stays
   * as it is; its tabs' pages are in history from here on, and its tabs in
   * the session.
   *
   * @param {number} userContextId
   * @param {string} name
   * @returns {ReturnType<typeof this.keptOf>} it; null if it can't be kept
   */
  keep(userContextId, name) {
    const sandbox = this.live.get(userContextId);
    name = tidyName(name);
    if (!sandbox || sandbox.private || sandbox.tor || !name || !this.canKeepMore()) return null;
    try {
      if (!lazy.ContextualIdentityService.update(userContextId, KEPT_NAME + name, "fence", this.keptColor()))
        return null;
    } catch (error) {
      console.error("Mosaic Browser: keeping a sandbox", error);
      return null;
    }
    this.live.delete(userContextId);
    this.hsts.delete(userContextId);
    for (const [site, entry] of this.sitePrefs) {
      entry.users.delete(userContextId);
      if (!entry.users.size) this.sitePrefs.delete(site);
    }
    this.closed = this.closed.filter((closed) => closed.userContextId !== userContextId);
    for (const window of Services.wm.getEnumerator("navigator:browser")) {
      if (window.closed || !window.gBrowser) continue;
      for (const tab of window.gBrowser.tabs) {
        if (tab.userContextId !== userContextId) continue;
        try {
          tab.linkedBrowser.removeAttribute("disableglobalhistory");
          if (tab.linkedBrowser.browsingContext) tab.linkedBrowser.browsingContext.useGlobalHistory = true;
        } catch {}
      }
    }
    this.keptById = null;
    this.save();
    this.changed();
    return this.keptOf(userContextId);
  },

  /**
   * A kept sandbox called `name` from now on.
   *
   * @param {number} userContextId
   * @param {string} name
   * @returns {object|null} it (kept()); null if it isn't one, or with no name
   */
  renameKept(userContextId, name) {
    const kept = this.keptOf(userContextId);
    name = tidyName(name);
    if (!kept || !name) return null;
    try {
      lazy.ContextualIdentityService.update(kept.userContextId, KEPT_NAME + name, "fence", kept.colorName);
    } catch (error) {
      console.error("Mosaic Browser: renaming a kept sandbox", error);
    }
    this.keptById = null;
    this.changed();
    return this.keptOf(userContextId);
  },

  /**
   * A kept sandbox deleted: its tabs closed, in every window (a window's
   * Shell closes its own first: window/kept-sandboxes.mjs), everything kept
   * in it gone with its container, as an ended sandbox's is (and wiped once
   * more a while after, and as the browser next starts), and it's for no
   * site any more.
   *
   * @param {number} userContextId
   * @returns {boolean} whether it was one
   */
  removeKept(userContextId) {
    const kept = this.keptOf(userContextId);
    if (!kept) return false;
    for (const window of Services.wm.getEnumerator("navigator:browser")) {
      if (window.closed || !window.gBrowser) continue;
      for (const tab of window.gBrowser.tabs.filter(
        (/** @type {FirefoxTab} */ t) => t.userContextId === kept.userContextId,
      ))
        window.gBrowser.removeTab(tab, { animate: false, skipPermitUnload: true, skipSessionStore: true });
    }
    this.ended.set(kept.userContextId, null);
    this.remove(kept.userContextId);
    lazy.setTimeout(() => this.wipeAgain(kept.userContextId), WIPED_AGAIN_AFTER);
    try {
      lazy.Sites.keptGone(kept.userContextId);
    } catch (error) {
      console.error("Mosaic Browser: a deleted sandbox's sites", error);
    }
    this.keptById = null;
    this.save();
    this.changed();
    return true;
  },

  /**
   * Whether a userContextId is a private tab's (or a private tab with Tor's).
   *
   * @param {number|string} userContextId
   * @returns {boolean}
   */
  isPrivate(userContextId) {
    return Boolean(this.of(userContextId)?.private);
  },

  /**
   * Whether a userContextId is a sandbox's, one open or one left from before.
   *
   * @param {number|string} userContextId
   * @returns {boolean}
   */
  isSandbox(userContextId) {
    const id = Number(userContextId) || 0;
    return Boolean(id) && (this.live.has(id) || this.former.has(id));
  },

  /**
   * Whether a userContextId is, or was, a sandbox's: one open, from before,
   * or ended this session. (For what started in one and may still be going
   * once it's ended: a download.)
   *
   * @param {number|string} userContextId
   * @returns {boolean}
   */
  wasSandbox(userContextId) {
    return this.isSandbox(userContextId) || this.ended.has(Number(userContextId) || 0);
  },

  /**
   * The sandbox a userContextId is in, or was in until it ended this
   * session; null for none (or one from before, whose kind isn't known).
   *
   * @param {number|string} userContextId
   * @returns {{ userContextId: number, number: number, color: string, private:
   *   boolean, tor: boolean }|null}
   */
  was(userContextId) {
    return this.of(userContextId) ?? this.ended.get(Number(userContextId) || 0) ?? null;
  },

  /**
   * Whether a container (its userContextId, and name) is one of ours: a
   * sandbox open or from before, a kept sandbox, or one by its name (as
   * it's made, or once it's gone). What extensions aren't shown, and can't
   * change (Extensions.sys.mjs: guardIdentities).
   *
   * @param {number|string} userContextId
   * @param {string|null|undefined} name
   * @returns {boolean}
   */
  ours(userContextId, name) {
    // (A kept sandbox too: an extension renaming or removing its container
    // would let go of its sign-ins.)
    return (
      this.isSandbox(userContextId) ||
      named(name) ||
      String(name ?? "").startsWith(KEPT_NAME) ||
      Boolean(this.keptOf(userContextId))
    );
  },

  /**
   * Whether a userContextId is one no longer open: a sandbox's from before,
   * or a container that's gone.
   *
   * @param {number|string} userContextId
   * @returns {boolean}
   */
  leftOver(userContextId) {
    const id = Number(userContextId) || 0;
    if (!id || this.live.has(id)) return false;
    if (this.former.has(id)) return true;
    try {
      return !lazy.ContextualIdentityService.getPublicIdentityFromId(id);
    } catch {
      return false;
    }
  },

  /**
   * Firefox writes its session (to open again after a crash, or as it
   * starts) less what it thinks isn't worth keeping, as it's about to write
   * it (SessionSaver: keepOnlyWorthSavingTabs): sandboxes' tabs, open and
   * closed, are left out then too, as a private window's are.
   */
  keepOutOfTheSession() {
    try {
      const store = lazy.SessionStore;
      const keepOnly = Object.getPrototypeOf(store).keepOnlyWorthSavingTabs;
      if (typeof keepOnly !== "function") throw new Error("no keepOnlyWorthSavingTabs");
      store.keepOnlyWorthSavingTabs = (/** @type {*} */ state) => {
        keepOnly.call(store, state);
        this.leaveOut(state);
      };
    } catch (error) {
      console.error("Mosaic Browser: keeping sandboxes out of the session", error);
    }
  },

  /**
   * `state` (a session, as written) less sandboxes' tabs.
   *
   * @param {*} state Firefox's session state, changed in place
   */
  leaveOut(state) {
    const sandboxed = (/** @type {*} */ tab) => this.isSandbox(tab?.userContextId);
    const fromWindow = (/** @type {*} */ win) => {
      const tabs = Array.isArray(win?.tabs) ? win.tabs : [];
      for (let i = tabs.length - 1; i >= 0; i--) {
        if (!sandboxed(tabs[i])) continue;
        tabs.splice(i, 1);
        if (win.selected > i) win.selected--; // (1 and up)
      }
      if (win && !tabs.length) win.selected = 0;
      if (Array.isArray(win?._closedTabs))
        win._closedTabs = win._closedTabs.filter((/** @type {*} */ closed) => !sandboxed(closed?.state));
    };
    for (const win of state?.windows ?? []) fromWindow(win);
    for (const win of state?._closedWindows ?? []) fromWindow(win);
    // (Nor a sandbox's cookies: Firefox keeps its session cookies there,
    // its own for each container.)
    if (Array.isArray(state?.cookies))
      state.cookies = state.cookies.filter(
        (/** @type {*} */ cookie) => !this.wasSandbox(cookie?.originAttributes?.userContextId),
      );
    if (Array.isArray(state?._closedWindows))
      state._closedWindows = state._closedWindows.filter((/** @type {*} */ win) => win.tabs?.length);
  },

  /**
   * What's typed in a sandboxed page's forms isn't kept to fill in again:
   * Firefox's form history takes it from pages (its actor), and is passed by
   * when it's from one, as for a private window's.
   */
  keepOutOfFormHistory() {
    try {
      const { FormHistoryParent } = ChromeUtils.importESModule("resource://gre/actors/FormHistoryParent.sys.mjs");
      const receive = FormHistoryParent.prototype.receiveMessage;
      const sandboxes = this;
      FormHistoryParent.prototype.receiveMessage = function (/** @type {{ name?: string }} */ message) {
        if (
          message?.name === "FormHistory:FormSubmitEntries" &&
          sandboxes.isSandbox(this.browsingContext?.originAttributes?.userContextId)
        )
          return undefined;
        return receive.call(this, message);
      };
    } catch (error) {
      console.error("Mosaic Browser: keeping sandboxes out of form history", error);
    }
  },

  /**
   * Nothing's filled in, or offered to fill in, in a private tab (or one with
   * Tor): Firefox's list under a field finds nothing there, from any of what
   * it looks in (saved sign-ins, addresses and cards, what was typed before,
   * its smart fill). (Sign-ins as a page loads, and the vault unlocked for a
   * sign-in field: Passwords.sys.mjs; saved addresses and cards handed to a
   * page: Autofill.sys.mjs.) Nor is a password, address or card typed there
   * offered for keeping (passwords/prompter.sys.mjs: Prompter; Autofill.sys.mjs:
   * offerToKeep). A sandbox that isn't private fills in, and keeps, as any
   * tab does.
   */
  keepAutofillOutOfPrivate() {
    try {
      const { AutoCompleteParent } = ChromeUtils.importESModule("moz-src:///toolkit/actors/AutoCompleteParent.sys.mjs");
      const receive = AutoCompleteParent.prototype.receiveMessage;
      const sandboxes = this;
      AutoCompleteParent.prototype.receiveMessage = function (/** @type {{ name?: string }} */ message) {
        if (
          message?.name === "AutoComplete:StartSearch" &&
          sandboxes.isPrivate(this.browsingContext?.originAttributes?.userContextId)
        )
          return Promise.resolve([]);
        return receive.call(this, message);
      };
    } catch (error) {
      console.error("Mosaic Browser: keeping autofill out of private tabs", error);
    }
  },

  /**
   * What's downloaded in a sandbox isn't written in Firefox's download
   * history (Places), as a private window's downloads aren't: Firefox
   * writes each as it starts and again as it ends; both are passed by for
   * one from a sandbox. (The downloads list itself: DownloadsList, as the
   * sandbox ends.)
   */
  keepOutOfDownloadHistory() {
    try {
      const history = lazy.DownloadHistory;
      for (const name of ["addDownloadToHistory", "updateMetaData"]) {
        const firefox = history[name];
        if (typeof firefox !== "function") throw new Error(`no ${name}`);
        history[name] = (/** @type {*} */ download, /** @type {*[]} */ ...rest) =>
          this.wasSandbox(download?.source?.userContextId)
            ? Promise.resolve()
            : firefox.call(history, download, ...rest);
      }
    } catch (error) {
      console.error("Mosaic Browser: keeping sandboxes out of download history", error);
    }
  },

  /**
   * Nor in Firefox's list of downloads kept for the next time
   * (downloads.json: those still coming or paused, to start again then), or
   * one would start again with its sandbox gone, outside it (and not through
   * Tor). Any kept there before are dropped as it's read, their partial
   * data too.
   */
  keepOutOfDownloadStore() {
    const sandboxes = this;
    try {
      const integration = lazy.DownloadIntegration;
      const firefox = integration.shouldPersistDownload;
      if (typeof firefox !== "function") throw new Error("no shouldPersistDownload");
      integration.shouldPersistDownload = function (/** @type {*} */ download) {
        return !sandboxes.wasSandbox(download?.source?.userContextId) && firefox.call(this, download);
      };
      if (integration._store) integration._store.onsaveitem = integration.shouldPersistDownload.bind(integration);
      const store = lazy.DownloadStore.prototype;
      const load = store.load;
      if (typeof load !== "function") throw new Error("no DownloadStore.load");
      store.load = async function () {
        await sandboxes.dropLeftOverDownloads(this.path);
        return load.call(this);
      };
    } catch (error) {
      console.error("Mosaic Browser: keeping sandboxes out of the kept downloads", error);
    }
  },

  /**
   * Nor is where it came from written on the file as it's done, as for a
   * private window's: Windows' mark on it (Zone.Identifier) says only that
   * it's from the internet, without its address or the page's; and it isn't
   * put in Windows' recent files. (Firefox does all that by whether the
   * download's private, which a sandbox's, a container's, isn't to it.) One
   * whose sandbox ended while it was still coming too.
   */
  keepAddressesOffDownloads() {
    const sandboxes = this;
    try {
      const integration = lazy.DownloadIntegration;
      const firefox = integration.downloadDone;
      if (typeof firefox !== "function") throw new Error("no downloadDone");
      integration.downloadDone = function (/** @type {*} */ download) {
        if (!sandboxes.wasSandbox(download?.source?.userContextId)) return firefox.call(this, download);
        // (Private to it, but not opened from a temporary file, made read-only: it's where it was saved.)
        const source = Object.create(download.source, { isPrivate: { value: true } });
        return firefox.call(
          this,
          Object.create(download, { source: { value: source }, launchWhenSucceeded: { value: false } }),
        );
      };
    } catch (error) {
      console.error("Mosaic Browser: keeping sandboxes' addresses off their downloads", error);
    }
  },

  /**
   * A save a page's menu starts in a sandbox (Save link, picture or video
   * as): Firefox makes it a download in none (nsITransfer.init, not from
   * a page), so it'd be in the history, kept for the next time, its address
   * written on the file, and tried again outside Tor. Said first
   * (noteSave), it's made the sandbox's, as one the page started is. One
   * nothing said first (Firefox's own Ctrl+S, its PDF viewer's download
   * button, Page Info's Save as) is the tab in front's: saveInFront.
   */
  keepSavesInSandboxes() {
    const sandboxes = this;
    try {
      const transfer = lazy.DownloadLegacyTransfer.prototype;
      const firefox = transfer.init;
      if (typeof firefox !== "function" || typeof transfer._nsITransferInitInternal !== "function")
        throw new Error("no nsITransfer.init");
      transfer.init = function (
        /** @type {nsIURI} */ source,
        /** @type {nsIURI} */ original,
        /** @type {nsIURI} */ target,
        /** @type {string} */ name,
        /** @type {nsIMIMEInfo} */ mime,
        /** @type {number} */ start,
        /** @type {nsIFile} */ temp,
        /** @type {nsICancelable} */ cancelable,
        /** @type {boolean} */ isPrivate,
        /** @type {number} */ classification,
        /** @type {nsIReferrerInfo} */ referrer,
        /** @type {boolean} */ openList,
        /** @type {nsIFile} */ filesFolder,
      ) {
        const userContextId = sandboxes.saveFor(source?.spec, original?.spec) || sandboxes.saveInFront();
        if (!userContextId) return firefox.apply(this, arguments);
        return this._nsITransferInitInternal(
          source,
          original,
          target,
          name,
          mime,
          start,
          temp,
          cancelable,
          isPrivate,
          classification,
          referrer,
          openList,
          filesFolder,
          userContextId,
        );
      };
    } catch (error) {
      console.error("Mosaic Browser: keeping saves in their sandboxes", error);
    }
  },

  /**
   * A screenshot taken in a sandbox's tab (Firefox's, saved as a download)
   * is that sandbox's download: Firefox says only whether the window's
   * private, so a private or Tor tab's would be everyone's, and kept. Its
   * download is known by the picture's address (a blob: one, that
   * screenshot's alone), noted for as long as Firefox takes to save it (its
   * file picker may be up a while): no other download made meanwhile is
   * taken for it, nor one screenshot for another saved at the same time.
   */
  keepScreenshotsInSandboxes() {
    try {
      const { ScreenshotsUtils } = ChromeUtils.importESModule(
        "moz-src:///browser/components/screenshots/ScreenshotsUtils.sys.mjs",
      );
      const { Downloads } = ChromeUtils.importESModule("resource://gre/modules/Downloads.sys.mjs");
      /** @type {{ url: string, userContextId: number }[]} */
      const saving = []; // the screenshots being saved now: each one's picture and its tab's sandbox
      const create = Downloads.createDownload;
      Downloads.createDownload = (/** @type {*} */ properties) => {
        const shot = saving.find((s) => s.url === properties?.source?.url);
        return create.call(
          Downloads,
          shot ? { ...properties, source: { ...properties.source, userContextId: shot.userContextId } } : properties,
        );
      };
      const download = ScreenshotsUtils.downloadScreenshot;
      ScreenshotsUtils.downloadScreenshot = async function (
        /** @type {string} */ title,
        /** @type {string} */ blobURL,
        /** @type {*} */ browser,
        /** @type {*[]} */ ...rest
      ) {
        const userContextId = Number(browser?.browsingContext?.originAttributes?.userContextId) || 0;
        if (!blobURL || !userContextId || !Sandboxes.isSandbox(userContextId))
          return download.call(this, title, blobURL, browser, ...rest);
        const shot = { url: blobURL, userContextId };
        saving.push(shot);
        try {
          return await download.call(this, title, blobURL, browser, ...rest);
        } finally {
          saving.splice(saving.indexOf(shot), 1);
        }
      };
    } catch (error) {
      console.error("Mosaic Browser: screenshots in sandboxes", error);
    }
  },

  /**
   * `url`, about to be saved from a page in sandbox `userContextId` (its menu's
   * Save link, picture or video as): noted for a while (SAVE_NOTED_FOR), so the
   * save Firefox then starts is made that sandbox's (saveFor). Nothing's noted
   * outside a sandbox.
   *
   * @param {string} url
   * @param {number} userContextId
   */
  noteSave(url, userContextId) {
    if (!url || !this.isSandbox(userContextId)) return;
    const now = Date.now();
    this.saves = (this.saves ?? []).filter((s) => now - s.at < SAVE_NOTED_FOR);
    this.saves.push({ url: String(url), userContextId, at: now });
  },

  /**
   * The sandbox a save of `url` (or, redirected, of `original`) was noted
   * for, taken; 0 for none.
   *
   * @param {string|undefined} url
   * @param {string|undefined} original
   * @returns {number} its userContextId
   */
  saveFor(url, original) {
    const now = Date.now();
    const at = (this.saves ?? []).findIndex(
      (s) => now - s.at < SAVE_NOTED_FOR && (s.url === url || s.url === original),
    );
    if (at === -1) return 0;
    return this.saves.splice(at, 1)[0].userContextId;
  },

  /**
   * The sandbox of the tab in front, for a save nothing was noted for:
   * nsITransfer.init is only ever the browser's own saving of what a tab
   * shows (a page's own download comes with its page), and Firefox saves
   * the tab it has selected, so it's that tab's, or the one our window has
   * the keyboard in. 0 for a tab in none. (A save taken for a sandbox's
   * that wasn't is only kept more private than it needed.)
   *
   * @returns {number} its userContextId
   */
  saveInFront() {
    try {
      const window = /** @type {MosaicWindow} */ (Services.wm.getMostRecentWindow("navigator:browser"));
      const tabs = [window?.gBrowser?.selectedTab, window?.pbShell?.focusedTab?.()?.gtab];
      for (const tab of tabs) {
        const userContextId = Number(tab?.userContextId) || 0;
        if (userContextId && this.isSandbox(userContextId)) return userContextId;
      }
    } catch (error) {
      console.error("Mosaic Browser: a save's sandbox", error);
    }
    return 0;
  },

  /**
   * Downloads from sandboxes (open, left from before, or gone) dropped from
   * Firefox's kept list at `path` (downloads.json), their partial files
   * deleted, before Firefox reads it. Nothing's written where there are none.
   *
   * @param {string} path
   */
  async dropLeftOverDownloads(path) {
    try {
      const data = await IOUtils.readJSON(path);
      if (!Array.isArray(data?.list)) return;
      const dropped = data.list.filter(
        (/** @type {*} */ d) => this.isSandbox(d?.source?.userContextId) || this.leftOver(d?.source?.userContextId),
      );
      if (!dropped.length) return;
      data.list = data.list.filter((/** @type {*} */ d) => !dropped.includes(d));
      for (const d of dropped) {
        if (typeof d?.target?.partFilePath === "string")
          await IOUtils.remove(d.target.partFilePath, { ignoreAbsent: true }).catch(() => {});
      }
      await IOUtils.writeJSON(path, data, { tmpPath: path + ".tmp" });
    } catch (error) {
      if (error?.name !== "NotFoundError") console.error("Mosaic Browser: downloads left from sandboxes", error);
    }
  },

  /**
   * A site that first asked, in this sandbox, to be had over https only
   * from now on (HSTS: Firefox keeps that for every container together, on
   * disk) is forgotten again as the sandbox ends: what was visited in it
   * isn't to be read off that. One known from before the sandbox stays.
   * (Firefox keeps it by the request's origin attributes, less its
   * container: the site it was visited under, its partition key, among
   * them. So it's looked up, and forgotten, by those.)
   *
   * @param {number} userContextId
   */
  forgetSiteSecurity(userContextId) {
    const sites = this.hsts.get(userContextId);
    this.hsts.delete(userContextId);
    if (!sites) return;
    const service = siteSecurity();
    for (const [key, { site, attributes }] of sites) {
      // (Not while another sandbox that noted it is still open: it relies on it.)
      if ([...this.hsts.values()].some((other) => other.has(key))) continue;
      try {
        service.resetState(Services.io.newURI(site), attributes);
      } catch (error) {
        console.error("Mosaic Browser: a sandbox's sites' security", error);
      }
    }
  },

  /**
   * Firefox's prefs it keeps by site (SITE_PREFS), set from a sandbox's
   * page, are put back as they were as the sandbox ends: Firefox takes a
   * container for not private, and keeps them on disk, a trace of the visit.
   * (What each was is read as a sandbox first loads the site; one set from
   * it is noted as it's set, and written down, for the next start to put
   * back if this one doesn't.)
   *
   * @param {number} userContextId the sandbox loading it
   * @param {nsIChannel} channel the load: only a page's, a frame's or a save's
   *   over http(s) is noted
   */
  noteSite(userContextId, channel) {
    if (
      !SITE_LOADS.includes(channel.loadInfo?.externalContentPolicyType) ||
      !(channel.URI.schemeIs("https") || channel.URI.schemeIs("http"))
    )
      return;
    const site = contentPrefs().extractDomain(channel.URI.spec);
    let entry = this.sitePrefs.get(site);
    if (!entry) {
      entry = { users: new Set(), before: null, changed: false };
      this.sitePrefs.set(site, entry);
      this.afterSitePrefs(async () => {
        /** @type {Record<string, *>} */
        const before = {};
        for (const name of SITE_PREFS) before[name] = await this.sitePref(site, name);
        entry.before ??= before; // (unless what it was the last time's been taken in since: fromBefore)
        if (entry.changed) this.save();
      });
    }
    entry.users.add(userContextId);
  },

  /**
   * One set or removed for a site a sandbox has loaded (not a private
   * window's, which Firefox doesn't keep): noted, to be put back.
   */
  watchSitePrefs() {
    const changed = (/** @type {string} */ site, /** @type {boolean} */ isPrivate) => {
      const entry = this.sitePrefs.get(site);
      if (isPrivate || !entry?.users.size || entry.changed) return;
      entry.changed = true;
      this.save();
    };
    const observer = {
      onContentPrefSet: (
        /** @type {string} */ site,
        /** @type {string} */ _name,
        /** @type {*} */ _value,
        /** @type {boolean} */ isPrivate,
      ) => changed(site, isPrivate),
      onContentPrefRemoved: (
        /** @type {string} */ site,
        /** @type {string} */ _name,
        /** @type {boolean} */ isPrivate,
      ) => changed(site, isPrivate),
    };
    try {
      for (const name of SITE_PREFS) contentPrefs().addObserverForName(name, observer);
    } catch (error) {
      console.error("Mosaic Browser: watching sites' prefs", error);
    }
  },

  /**
   * The sites a sandbox loaded, done with: those no other sandbox has open
   * put back.
   *
   * @param {number} userContextId
   */
  sitePrefsEnded(userContextId) {
    for (const [site, entry] of this.sitePrefs) {
      if (!entry.users.delete(userContextId) || entry.users.size) continue;
      if (entry.changed) this.putBackSite(site, entry);
      else this.sitePrefs.delete(site);
    }
  },

  /**
   * (Unless another sandbox has loaded it by then: as that one ends.)
   *
   * @param {string} site
   * @param {{ users: Set<number>, before: Record<string, *>|null, changed: boolean }}
   *   entry what's kept of it in `sitePrefs`
   */
  putBackSite(site, entry) {
    this.afterSitePrefs(async () => {
      if (entry.users.size) return;
      for (const name of SITE_PREFS) {
        const value = entry.before?.[name];
        if (value === undefined || (await this.sitePref(site, name)) === value) continue; // (not known, or as it was)
        await new Promise((resolve) => {
          const done = /** @type {*} */ ({ handleCompletion: resolve, handleError: () => {} });
          if (value === null) contentPrefs().removeByDomainAndName(site, name, Cu.createLoadContext(), done);
          else contentPrefs().set(site, name, value, Cu.createLoadContext(), done);
        });
      }
      entry.changed = false;
      if (!entry.users.size) this.sitePrefs.delete(site);
      this.save();
    });
  },

  /**
   * A site's pref (not a private window's), null for none; undefined if it
   * couldn't be read.
   *
   * @param {string} site
   * @param {string} name one of SITE_PREFS
   * @returns {Promise<*>}
   */
  sitePref(site, name) {
    return new Promise((resolve) => {
      /** @type {*} */
      let value = null;
      contentPrefs().getByDomainAndName(site, name, Cu.createLoadContext(), {
        handleResult: (pref) => (value = pref.value),
        handleError: () => (value = undefined),
        handleCompletion: () => resolve(value),
      });
    });
  },

  /**
   * `job()` once what's been asked of the sites' prefs before is done.
   *
   * @param {() => Promise<void>} job
   */
  afterSitePrefs(job) {
    this.sitePrefsDone = this.sitePrefsDone
      .then(job)
      .catch((error) => console.error("Mosaic Browser: sandboxes' sites' prefs", error));
  },

  /**
   * Every browser window's tab closing, pop-ups' too (Mosaic.onWindow).
   *
   * @param {MosaicWindow} window
   */
  watch(window) {
    window.gBrowser?.tabContainer.addEventListener("TabClose", (/** @type {Event} */ event) =>
      this.tabClosed(/** @type {FirefoxTab} */ (event.target)),
    );
    window.addEventListener("unload", () => this.endSoon(), { once: true });
  },

  /**
   * A tab closed (`gtab`: Firefox's). A sandbox's: its address is kept for
   * "Reopen closed tab" (a web page's only, never a private or Tor tab's; the
   * newest CLOSED_KEPT), and its sandbox ends soon if that was its last tab
   * (endSoon). Any other's: nothing.
   *
   * @param {FirefoxTab} gtab
   */
  tabClosed(gtab) {
    const userContextId = gtab.userContextId;
    const sandbox = this.live.get(userContextId);
    if (!sandbox) return;
    const url = gtab.linkedBrowser?.currentURI?.spec;
    // (Not a private or Tor tab's: once its sandbox has ended, nothing of
    // it is left, its address included. While it's open, Firefox's own
    // closed tabs bring it back, into it.)
    if (url && /^https?:/.test(url) && !sandbox.private) {
      // (Its kind too: one with Tor opens again with Tor.)
      this.closed.push({
        url,
        closedAt: Date.now(),
        userContextId,
        private: Boolean(sandbox.private),
        tor: Boolean(sandbox.tor),
      });
      if (this.closed.length > CLOSED_KEPT) this.closed.shift();
    }
    this.endSoon();
  },

  /**
   * Sandboxes with no tab left ended (endUnused) in a moment (END_AFTER),
   * counted from now if that was waiting already.
   */
  endSoon() {
    lazy.clearTimeout(this.endTimer);
    this.endTimer = lazy.setTimeout(() => this.endUnused(), END_AFTER);
  },

  /**
   * Each sandbox with no tab left, in any window, ends. (Not while a window
   * is still opening, or Firefox's session is still bringing tabs back
   * into one: a closed window opened again may have one of its tabs. Looked
   * at again once that's done, or has taken too long.)
   */
  endUnused() {
    this.endTimer = null;
    const inUse = new Set();
    const windows = [];
    let opening = false;
    for (const window of Services.wm.getEnumerator(null)) {
      if (window.closed) continue;
      if (window.document?.readyState !== "complete" || window.location?.href === "about:blank") opening = true;
      if (window.gBrowser) windows.push(window);
    }
    for (const window of windows) {
      for (const tab of window.gBrowser.tabs) if (!tab.closing) inUse.add(tab.userContextId);
    }
    const unused = [...this.live].filter(([userContextId]) => !inUse.has(userContextId));
    if (unused.length && (opening || windows.some((window) => this.restoring(window))) && this.endWaits++ < END_WAITS) {
      this.endSoon();
      return;
    }
    this.endWaits = 0;
    for (const [userContextId, sandbox] of unused) {
      this.live.delete(userContextId);
      this.ended.set(userContextId, sandbox);
      if (sandbox.private) this.closed = this.closed.filter((closed) => closed.userContextId !== userContextId);
      this.remove(userContextId);
      lazy.setTimeout(() => this.wipeAgain(userContextId), WIPED_AGAIN_AFTER);
      this.forgetSiteSecurity(userContextId);
      this.sitePrefsEnded(userContextId);
      this.save();
      lazy.DownloadsList.instance
        .sandboxEnded(userContextId)
        .catch((error) => console.error("Mosaic Browser: a sandbox's downloads", error));
      if (sandbox.tor) lazy.Tor.release(userContextId);
      this.changed();
    }
  },

  /**
   * Whether Firefox's session is bringing tabs back into `window`, or
   * hasn't taken it in yet.
   *
   * @param {Window} window
   * @returns {boolean} true too where it can't be told
   */
  restoring(window) {
    try {
      return Boolean(lazy.SessionStore.getWindowState(window)?.windows?.[0]?.busy);
    } catch {
      return true;
    }
  },

  /**
   * A container gone, and with it everything kept in it (Firefox clears it
   * all as it's removed; and the session forgets its closed tabs then).
   *
   * @param {number} userContextId
   */
  remove(userContextId) {
    try {
      if (!lazy.ContextualIdentityService.remove(userContextId)) {
        Services.clearData.deleteDataFromOriginAttributesPattern({ userContextId });
      }
    } catch (error) {
      console.error("Mosaic Browser: ending a sandbox", error);
    }
    // (What protected content's plugin kept of its sites, on disk: forgotten
    // too; Firefox's clearing of a container leaves it.)
    try {
      const gmp = Cc["@mozilla.org/gecko-media-plugin-service;1"].getService(Ci.mozIGeckoMediaPluginChromeService);
      for (const [site, entry] of this.sitePrefs)
        if (entry.users.has(userContextId)) gmp.forgetThisSite(site, JSON.stringify({ userContextId }));
    } catch (error) {
      console.error("Mosaic Browser: a sandbox's protected content", error);
    }
    this.forgetInteractions([userContextId]);
    this.forgetDevices([userContextId]);
  },

  /**
   * An ended sandbox's container wiped once more, a while after: what its
   * pages' processes, or a service worker, still wrote as they wound down.
   * (Nothing new is asked for in it meanwhile: observe.)
   *
   * @param {number} userContextId nothing done if one's open under it again
   */
  wipeAgain(userContextId) {
    if (this.live.has(userContextId)) return;
    try {
      Services.clearData.deleteDataFromOriginAttributesPattern({ userContextId });
    } catch (error) {
      console.error("Mosaic Browser: an ended sandbox, wiped again", error);
    }
  },

  /**
   * A site that's used a camera or microphone has the key its devices' ids
   * are made from kept by Firefox in enumerate_devices.txt in the profile,
   * with its address and when: a container's sites too (only a private
   * window's aren't), and clearing a container leaves them. Those of
   * sandboxes `ids`: forgotten, by having Firefox forget every site's made
   * since the oldest of them (it has no way to forget one site's: the
   * others' devices get new ids, as after clearing data). Nothing done
   * where none of theirs is kept.
   *
   * @param {number[]} ids userContextIds
   */
  async forgetDevices(ids) {
    try {
      const path = PathUtils.join(PathUtils.profileDir, "enumerate_devices.txt");
      const text = await IOUtils.readUTF8(path).catch(() => "");
      const theirs = new Set(ids.map((id) => String(Number(id) || 0)).filter((n) => n !== "0"));
      let oldest = Infinity;
      for (const line of text.split(/\r?\n/).slice(1)) {
        // (key, when (seconds), origin: the container in the origin's suffix.)
        const [, when, origin = ""] = /^\S+ (\d+) (.*)$/.exec(line) ?? [];
        const id = /[\^&]userContextId=(\d+)(&|$)/.exec(origin)?.[1];
        if (id && theirs.has(id)) oldest = Math.min(oldest, Number(when));
      }
      if (oldest === Infinity) return;
      // (In microseconds, as Firefox's own clearing gives it.)
      Cc["@mozilla.org/mediaManagerService;1"]
        .getService(Ci.nsIMediaManagerService)
        .sanitizeDeviceIds(oldest * 1000000);
    } catch (error) {
      console.error("Mosaic Browser: forgetting sandboxes' sites' devices", error);
    }
  },

  /**
   * When each site was last used in sandboxes `ids`: Firefox writes it to
   * permissions.sqlite (for a container, unlike a private window) as a
   * page's first used, and as a permission's given, and deletes it with the
   * container only where no permission for the site's left anywhere else.
   * Deleted here a little after (INTERACTIONS_AFTER). Answers once it is.
   *
   * @param {number[]} ids userContextIds
   * @param {object} [options={}]
   * @param {number} [options.after=INTERACTIONS_AFTER] ms waited first
   */
  async forgetInteractions(ids, { after = INTERACTIONS_AFTER } = {}) {
    await new Promise((resolve) => lazy.setTimeout(resolve, after));
    const path = PathUtils.join(PathUtils.profileDir, "permissions.sqlite");
    let db = null;
    try {
      if (!(await IOUtils.exists(path))) return;
      db = await lazy.Sqlite.openConnection({ path });
      for (const id of ids) {
        const n = String(Number(id) || 0);
        if (n === "0") continue;
        // (The container's in the origin's suffix: "^userContextId=N", or
        // "&userContextId=N" after another attribute; and maybe more after.)
        await db.execute(
          "DELETE FROM moz_origin_interactions WHERE origin LIKE :a ESCAPE '\\' OR origin LIKE :b ESCAPE '\\' OR origin LIKE :c ESCAPE '\\' OR origin LIKE :d ESCAPE '\\'",
          {
            a: `%^userContextId=${n}`,
            b: `%&userContextId=${n}`,
            c: `%^userContextId=${n}&%`,
            d: `%&userContextId=${n}&%`,
          },
        );
      }
    } catch (error) {
      console.error("Mosaic Browser: forgetting where sandboxes' sites were used", error);
    } finally {
      await db?.close().catch(() => {});
    }
  },

  /**
   * A private or Tor tab's answer's cookies (`channel`'s, before Firefox
   * keeps any) made the session's: each one's Expires and Max-Age taken out,
   * so it's kept in memory only, never in cookies.sqlite. One that deletes a
   * cookie (already expired) is left as it is. (Not Firefox's "cookie"
   * permission for the session: Firefox keeps that one for the site in every
   * container, so the user's own tabs' cookies of it were made the
   * session's too, and wiped with the site and the domains above it as the
   * browser quit, signing them out. And none of a sandbox's in the session's
   * own record: leaveOut.)
   *
   * @param {nsIHttpChannel} channel
   */
  sessionCookieHeaders(channel) {
    let header;
    try {
      header = channel.getResponseHeader("Set-Cookie");
    } catch {
      return;
    }
    const name = (/** @type {string} */ attribute) => attribute.split("=")[0].trim().toLowerCase();
    const value = (/** @type {string} */ attribute) => attribute.slice(attribute.indexOf("=") + 1).trim();
    const now = Date.now();
    const lines = header.split("\n").map((line) => {
      const [pair, ...attributes] = line.split(";");
      const lasting = attributes.filter((attribute) => ["expires", "max-age"].includes(name(attribute)));
      if (!lasting.length) return line;
      // (Max-Age, if a number, over Expires: RFC 6265 5.3.)
      const maxAge = lasting
        .map(value)
        .find((_, i) => name(lasting[i]) === "max-age" && /^-?\d+$/.test(value(lasting[i])));
      const expires = lasting.find((attribute) => name(attribute) === "expires");
      const deletes =
        maxAge !== undefined ? Number(maxAge) <= 0 : Boolean(expires) && Date.parse(value(expires)) <= now;
      if (deletes) return line;
      return [pair, ...attributes.filter((attribute) => !lasting.includes(attribute))].join(";");
    });
    const session = lines.join("\n");
    if (session === header) return;
    try {
      channel.setResponseHeader("Set-Cookie", session, false);
    } catch (error) {
      console.error("Mosaic Browser: a private tab's cookies", error);
    }
  },

  /**
   * A cookie a private or Tor tab's page set itself (by script, not in an
   * answer: sessionCookieHeaders) made the session's in its place. (Firefox
   * has it on disk for a moment.)
   *
   * @param {nsICookie} cookie
   */
  sessionCookie(cookie) {
    if (cookie.isSession || !this.live.get(Number(cookie.originAttributes?.userContextId) || 0)?.private) return;
    try {
      Services.cookies.add(
        cookie.host,
        cookie.path,
        cookie.name,
        cookie.value,
        cookie.isSecure,
        cookie.isHttpOnly,
        true,
        cookie.expiry,
        cookie.originAttributes,
        cookie.sameSite,
        cookie.schemeMap,
        cookie.isPartitioned,
      );
    } catch (error) {
      console.error("Mosaic Browser: a private tab's cookie", error);
    }
  },

  /**
   * The tab of an ended sandbox closed most recently, if after `since` (when
   * what Firefox would bring back was closed), to open again in a new
   * sandbox: taken off the list. (One whose sandbox is still open is
   * Firefox's to bring back, into it.)
   *
   * @param {number} since ms
   * @returns {{ url: string, closedAt: number, userContextId: number, private:
   *   boolean, tor: boolean }|null} null: none after `since`
   */
  takeClosed(since) {
    for (let i = this.closed.length - 1; i >= 0; i--) {
      const closed = this.closed[i];
      if (this.live.has(closed.userContextId)) continue;
      if (closed.closedAt <= since) return null;
      this.closed.splice(i, 1);
      return closed;
    }
    return null;
  },

  /**
   * Whether a tab of an ended sandbox closed after `at` (that's what
   * "Reopen closed tab" brings back first).
   *
   * @param {number} at ms
   * @returns {boolean}
   */
  closedSince(at) {
    return this.closed.some((closed) => !this.live.has(closed.userContextId) && closed.closedAt > at);
  },

  /**
   * A page of a site always opened in a sandbox (Sites.sys.mjs:
   * sandboxRule), opening in a tab outside one: stopped as it opens, before
   * anything's sent (its cookies outside the sandbox among it), and opened
   * in a new sandbox instead, by its window (window/shell/sandboxes.mjs: openInSandbox).
   * Answers whether it was.
   *
   * @param {nsISupports} subject the request (a channel), as
   *   http-on-opening-request gives it
   * @returns {boolean}
   */
  sandboxByRule(subject) {
    try {
      const channel = subject.QueryInterface(Ci.nsIChannel);
      const info = channel.loadInfo;
      if (info.externalContentPolicyType !== Ci.nsIContentPolicy.TYPE_DOCUMENT) return false;
      const { userContextId = 0, privateBrowsingId = 0 } = info.originAttributes ?? {};
      if (userContextId || privateBrowsingId) return false;
      const kind = lazy.Sites.sandboxRuleForUri(channel.URI);
      if (!kind) return false;
      const browser = info.browsingContext?.top?.embedderElement;
      const shell = browser?.documentGlobal?.pbShell;
      if (!shell?.canOpenInSandbox?.(browser)) return false;
      const url = channel.URI.spec;
      channel.cancel(Cr.NS_BINDING_ABORTED);
      Services.tm.dispatchToMainThread(() => shell.openInSandbox(browser, url, kind));
      return true;
    } catch {
      return false;
    }
  },

  /**
   * What Firefox tells of, on the topics init asks for, each seen to: a
   * container changed (the kept sandboxes read again); a private or Tor
   * tab's cookies and permissions kept for the session only; an ended
   * sandbox's requests and answers stopped; a page of a site always sandboxed moved into
   * one (sandboxByRule); a sandbox's requests kept off the disk cache, and its
   * sites noted; closed tabs and sites' prefs forgotten with history; what's
   * still to be undone, undone as the browser quits; a site's "https only"
   * noted; a sandbox's pages kept out of history.
   *
   * @param {*} subject what the topic's about: a channel, a permission, a tab's
   *   <browser>, a browsing context
   * @param {string} topic
   * @param {string|null} data
   */
  observe(subject, topic, data) {
    if (topic === "contextual-identity-updated" || topic === "contextual-identity-deleted") {
      this.keptById = null;
      return;
    }
    if (topic === "cookie-changed") {
      try {
        const { action, cookie } = subject.QueryInterface(Ci.nsICookieNotification);
        if (action === Ci.nsICookieNotification.COOKIE_ADDED || action === Ci.nsICookieNotification.COOKIE_CHANGED)
          this.sessionCookie(cookie);
      } catch {}
      return;
    }
    // (A permission kept for a private or Tor tab's site, by Firefox or a
    // page, is kept for the session only: never on disk.)
    if (topic === "perm-changed") {
      if (data !== "added" && data !== "changed") return;
      try {
        const permission = subject.QueryInterface(Ci.nsIPermission);
        const id = Number(permission.principal?.originAttributes?.userContextId) || 0;
        if (!this.live.get(id)?.private || permission.expireType === Services.perms.EXPIRE_SESSION) return;
        Services.perms.addFromPrincipal(
          permission.principal,
          permission.type,
          permission.capability,
          Services.perms.EXPIRE_SESSION,
        );
      } catch {}
      return;
    }
    // A sandbox that's ended: nothing's asked for in it any more, nor is an
    // answer still on its way taken in (a page's last word as its tab
    // closed, sent to outlive it: its cookies, and "https only from now
    // on", would be kept under the sandbox's number after its wipe, on
    // disk, for good). Stopped before either's read. (A download still
    // coming has had its answer already.)
    if (topic === "http-on-opening-request" || topic === "http-on-examine-response") {
      try {
        const channel = subject.QueryInterface(Ci.nsIChannel);
        const userContextId = channel.loadInfo?.originAttributes?.userContextId ?? 0;
        if (this.ended.has(userContextId)) {
          channel.cancel(Cr.NS_BINDING_ABORTED);
          return;
        }
        if (topic === "http-on-examine-response" && this.live.get(userContextId)?.private)
          this.sessionCookieHeaders(channel.QueryInterface(Ci.nsIHttpChannel));
      } catch {}
    }
    if (topic === "http-on-opening-request" && this.sandboxByRule(subject)) return;
    // Nothing a sandbox loads is cached on disk: in memory only, as for a
    // private window (each request said so as it opens, before the cache
    // is looked in). Nor is a site's "also served over" (Alt-Svc, which
    // Firefox keeps on disk by site, for every container, and has no way to
    // forget for one) taken from its answers, or used.
    if (topic === "http-on-opening-request") {
      try {
        const channel = subject.QueryInterface(Ci.nsIChannel);
        const userContextId = channel.loadInfo?.originAttributes?.userContextId ?? 0;
        if (this.isSandbox(userContextId)) {
          channel.loadFlags |= Ci.nsIRequest.INHIBIT_PERSISTENT_CACHING;
          if (channel instanceof Ci.nsIHttpChannelInternal) channel.allowAltSvc = false;
          if (this.live.has(userContextId)) this.noteSite(userContextId, channel);
        }
      } catch {}
      return;
    }
    // History cleared (all of it, or since a time), or a site forgotten:
    // ended sandboxes' tabs closed then, or of it, aren't to be opened again
    // either, as Firefox's own closed tabs aren't. (Nor are the sites' prefs
    // Firefox clears then put back as a sandbox ends.)
    if (topic === "browser:purge-session-history") {
      const from = Number(data) / 1000 || 0; // (it's in microseconds; none: all of it)
      this.closed = this.closed.filter((closed) => closed.closedAt < from);
      for (const entry of this.sitePrefs.values())
        if (entry.before) for (const name of CLEARED_WITH_HISTORY) entry.before[name] = null;
      this.save();
      return;
    }
    if (topic === "browser:purge-session-history-for-domain") {
      const domain = String(data ?? "").toLowerCase();
      for (const [site, entry] of this.sitePrefs) {
        if (entry.before && domain && (site === domain || site.endsWith(`.${domain}`)))
          entry.before = Object.fromEntries(SITE_PREFS.map(/** @returns {[string, null]} */ (name) => [name, null]));
      }
      this.save();
      this.closed = this.closed.filter((closed) => {
        try {
          const host = new URL(closed.url).hostname;
          return !domain || (host !== domain && !host.endsWith(`.${domain}`));
        } catch {
          return false;
        }
      });
      return;
    }
    // Quitting: the sandboxes open forget their sites' "https only" now,
    // and put back the sites' prefs they set, as they'd have as they ended.
    // (After a crash: as the browser starts.)
    if (topic === "quit-application-granted") {
      for (const userContextId of [...this.hsts.keys()]) this.forgetSiteSecurity(userContextId);
      for (const [site, entry] of this.sitePrefs) {
        entry.users.clear();
        if (entry.changed) this.putBackSite(site, entry);
      }
      this.save();
      return;
    }
    // A site answering a sandbox's request with "https only from now on"
    // (an HSTS header; Firefox takes it in after this), noted for the
    // sandbox's end (forgetSiteSecurity) unless it was known already, or
    // noted by another sandbox still open (then forgotten once neither is).
    // Said outside sandboxes too, it isn't forgotten as they end: browsing
    // outside them relies on it as well (Firefox keeps one for both).
    if (topic === "http-on-examine-response") {
      try {
        const channel = subject.QueryInterface(Ci.nsIHttpChannel);
        const userContextId = channel.loadInfo?.originAttributes?.userContextId ?? 0;
        const inSandbox = this.live.has(userContextId);
        if ((!inSandbox && !this.hsts.size) || this.ended.has(userContextId) || !channel.URI.schemeIs("https")) return;
        let header = "";
        try {
          header = channel.getResponseHeader("Strict-Transport-Security");
        } catch {
          return; // (none)
        }
        if (!header) return;
        const attributes = hstsAttributes(channel);
        const key = `${channel.URI.prePath} ${JSON.stringify(attributes)}`;
        const noted = [...this.hsts.values()].some((sites) => sites.has(key));
        if (!inSandbox) {
          if (!noted) return;
          for (const sites of this.hsts.values()) sites.delete(key);
          this.save();
          return;
        }
        if (this.hsts.get(userContextId)?.has(key) || (!noted && siteSecurity().isSecureURI(channel.URI, attributes)))
          return;
        if (!this.hsts.has(userContextId)) this.hsts.set(userContextId, new Map());
        this.hsts.get(userContextId).set(key, { site: channel.URI.prePath, attributes });
        this.save();
      } catch {}
      return;
    }
    // A sandboxed page's visits aren't kept in history: the tab's <browser>
    // says so as Firefox makes it (before it's in the window), and Firefox
    // takes that for every page the tab ever holds, as it takes each on.
    // (Set on the page's context as well, once it's embedded: belt and
    // braces, as that came too late by itself for the tab's first page.)
    if (topic === "tabbrowser-browser-element-will-be-inserted") {
      try {
        if (this.isSandbox(Number(subject.getAttribute("usercontextid"))))
          subject.setAttribute("disableglobalhistory", "true");
      } catch {}
      return;
    }
    if (topic !== "browsing-context-did-set-embedder") return;
    try {
      if (!subject?.isContent || subject !== subject.top) return;
      const userContextId = subject.originAttributes?.userContextId ?? 0;
      if (this.live.has(userContextId) || this.former.has(userContextId)) subject.useGlobalHistory = false;
    } catch {}
  },

  QueryInterface: ChromeUtils.generateQI(["nsIObserver"]),
};
