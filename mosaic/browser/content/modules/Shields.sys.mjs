// @ts-check
/**
 * @file
 * Shields, after Brave's: what the
 * browser does on every site for the user's privacy, unless they've put
 * them down for that site (the site menu in the address bar):
 *  - Ads and trackers are blocked: requests for them are stopped (or, for a
 *    tracker a page can't do without, answered with a harmless stand-in), and
 *    what's left of ads on the page is hidden, and defused by scriptlets. The
 *    lists are those the user has on in Settings > Ad blocking, from its
 *    catalogue (ShieldsCatalogue.sys.mjs: uBlock Origin's, AdGuard's,
 *    EasyList's and others', by category; which are on to start with, the
 *    security level's), each turned on or off, or a whole category. From
 *    their makers, read by Ghostery's
 *    engine (vendor/ghostery.sys.mjs). They're fetched in
 *    the background, built into the engine off the main thread
 *    (shields-worker.mjs), kept in the profile (shields/: the engine, and
 *    each list as it came), and checked for new versions once a day (or as
 *    often as the user chooses), or only when the user asks (Settings > Ad
 *    blocking: update).
 *  - Lists the user adds (any filter list's address) go into the engine
 *    with ours; and their own filters (typed in Settings, or an element on a
 *    page they've blocked: blockElement) into a little engine of their own
 *    (mine), asked first: theirs win, blocking or letting through.
 *  - A page the lists say not to open at all ($document: badware, say) is
 *    stopped, the warning page in its place, from which the user can go on.
 *  - Tracking parameters are taken off addresses (fbclid, gclid...: unless
 *    the user's turned that off, TrackingProtection.sys.mjs; and the
 *    lists' $removeparam), and links that bounce through a tracker on their
 *    way somewhere ("debouncing": google.com/url?q=...,
 *    l.facebook.com/l.php?u=...) go straight there.
 *  - The lists' content rules ($csp) are added to pages'.
 *  - What's hidden on a page includes what the lists' procedural filters
 *    pick out (by an element's text, :has-text(); from it, its ancestor,
 *    :upward(); XPath...), found by the page's actor as the page changes.
 *  - A pop-up (a tab or window a page opens) the lists say not to open from
 *    that page ($popup) is stopped and closed: those filters in an engine
 *    of their own (popups), Ghostery's engine having no such type.
 * And on every site, shields down or not, a local network's http addresses
 * stay on http (leaveLocalOnHttp). Firefox does the rest of what shields
 * do: http upgraded (HTTPS-Only), fingerprinting (its
 * protection), Global Privacy Control, trackers (its own lists, as well as
 * ours), and tracking parameters on the way in from another site (its query
 * stripping, as well as ours).
 *
 * Requests are looked at through Firefox's own webRequest (the one its
 * extensions use); a page's cosmetics go in through its actor
 * (actors/MosaicShieldsChild.sys.mjs).
 *
 * It's in this file and in the folder beside it (shields/). Here: the shields
 * themselves (ShieldsImpl), made and started, what Settings shows of them, and
 * where they're up. There, the rest of ShieldsImpl, each file a part whose
 * methods are added to its own (below): lists.sys.mjs (which lists are on),
 * updates.sys.mjs (kept up to date, and the engine made again),
 * added-lists.sys.mjs (those the user adds), scriptlets.sys.mjs,
 * my-filters.sys.mjs (the user's own filters), requests.sys.mjs,
 * uncloaking.sys.mjs (CNAME uncloaking), pages.sys.mjs (pop-ups, and pages
 * not to open) and cosmetics.sys.mjs; and with them list-text.sys.mjs (a
 * list's text, read), fetching.sys.mjs (a list fetched), building.sys.mjs
 * (the engines built), tracking-links.sys.mjs (addresses cleaned) and
 * common.sys.mjs (what they share).
 */

import {
  LISTS,
  SAFE_BROWSING_HAS,
  BOT_CHECKS,
  BLOCKED_TABS,
  UNCLOAK,
  SHARED_KEY,
  BASE_KEY,
  CHECKED_AT,
  store,
  siteOf,
  webHost,
  secureList,
} from "./shields/common.sys.mjs";
import { withoutCnameAliases, ruleCount, prepare } from "./shields/list-text.sys.mjs";
import { popupsFileFor } from "./shields/building.sys.mjs";
import { part as lists } from "./shields/lists.sys.mjs";
import { part as updates } from "./shields/updates.sys.mjs";
import { part as addedLists } from "./shields/added-lists.sys.mjs";
import { part as scriptlets } from "./shields/scriptlets.sys.mjs";
import { part as myFilters } from "./shields/my-filters.sys.mjs";
import { part as requests } from "./shields/requests.sys.mjs";
import { part as uncloaking } from "./shields/uncloaking.sys.mjs";
import { part as pages } from "./shields/pages.sys.mjs";
import { part as cosmetics } from "./shields/cosmetics.sys.mjs";

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   ExtensionParent: *,
 *   Sites: typeof import("chrome://mosaic/content/modules/Sites.sys.mjs").Sites,
 *   Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes,
 *   SafeBrowsing: typeof import("chrome://mosaic/content/modules/SafeBrowsing.sys.mjs").SafeBrowsing,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  ExtensionParent: "resource://gre/modules/ExtensionParent.sys.mjs",
  Sites: "chrome://mosaic/content/modules/Sites.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  SafeBrowsing: "chrome://mosaic/content/modules/SafeBrowsing.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
});

const { FiltersEngine, ENGINE_VERSION } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/vendor/ghostery.sys.mjs",
);
const { CATEGORIES } = ChromeUtils.importESModule("chrome://mosaic/content/modules/ShieldsCatalogue.sys.mjs");

const PROXY_TYPE = "network.proxy.type"; // (1, 2, 4: through a proxy, which looks names up itself)
const PARTITION_NETWORK = "privacy.partition.network_state"; // (Firefox's DNS cache kept apart for each site, unless turned off)

const FARBLING_KEY = "mosaic:farbling"; // (and the session's key for what pages measure: shareFarbling)
const CHANGED_TOPIC = "mosaic-adblock-changed"; // (told: the lists, the user's filters, or an update under way, changed)

/**
 * A list as Settings > Ad blocking shows it (state): one of the catalogue's, or
 * one the user added (`custom`, its `key` its address; `insecure`: not over
 * https, so not used); with what's noted of it.
 *
 * @typedef {object} ShownList
 * @property {string} key
 * @property {string} name
 * @property {string} category
 * @property {string} about
 * @property {string} homepage
 * @property {{ id: string, name: string }[]} tags
 * @property {string[]} languages
 * @property {string} includedIn
 * @property {boolean} on
 * @property {boolean} custom
 * @property {boolean} [insecure]
 * @property {string} url
 * @property {number} rules
 * @property {string} version
 * @property {number} updatedAt
 * @property {number} changedAt
 * @property {number} checkedAt
 * @property {string} error
 */

/**
 * The shields themselves: the lists' engines and the user's own, their
 * fetching, building and keeping up to date, and what looks at every request
 * and page with them. One for the whole browser (Shields.instance).
 */
class ShieldsImpl {
  /**
   * Nothing read yet (start does that). The session's key for what pages
   * measure is made and shared; and from now on a sandbox's, or Firefox's
   * private windows', choices are forgotten as it ends, and the engine made
   * again when uncloaking's turned on or off.
   */
  constructor() {
    this.dir = PathUtils.join(PathUtils.profileDir, "shields");
    /** @type {FiltersEngine|null} */
    this.engine = null; // the lists' (ours, and those the user's added and has on)
    this.engineName = ""; // its file's name, which says which lists it's of (engineNameFor)
    /** @type {FiltersEngine|null} */
    this.popups = null; // the lists' filters for pop-ups' (popupFilter)
    /** @type {FiltersEngine|null} */
    this.mine = null; // the user's own filters' (loadMine)
    /** @type {FiltersEngine|null} */
    this.minePopups = null; // and those of theirs for pop-ups
    this.mineCount = 0; // how many of the user's filters it understood
    /** @type {string|null} */
    this.resourcesText = null; // the scriptlets (RESOURCES), as engines take them
    /** @type {number|null} */
    this.timer = null;
    /** @type {number|null} */
    this.rebuildTimer = null; // (rebuildSoon)
    /** @type {PromiseWithResolvers<UpdateResult>|null} */
    this.rebuildWaiting = null;
    this.dueAt = 0; // when the next check on its own is (ms since 1970; 0: none)
    /** @type {Promise<UpdateResult>|null} */
    this.checking = null; // a check for new versions under way, or waiting its turn (update)
    /** @type {Promise<*>} */
    this.queue = Promise.resolve(); // the lists' fetching and building, one at a time (enqueue)
    this.updating = 0; // updates asked for and not yet done
    /** @type {(UpdateResult & { at: number })|null} */
    this.lastCheck = null; // { at, ok, changed, failed, error }: how the last check for new versions went
    /** @type {Map<string, Set<string>>} */
    this.allowedPages = new Map(); // where (SafeBrowsing's contextKey) → hosts whose pages the user chose to go on to there, the lists saying not to (this session)
    /** @type {Map<number, number>} */
    this.blocked = new Map(); // tab id (Firefox's) -> how many were blocked on its page
    this.blockedPruneAt = BLOCKED_TABS;
    /** @type {Map<string, { styles: string, scripts: string[], extended: object[] }>} */
    this.cosmeticsKept = new Map(); // hostname -> { styles, scripts, extended }, the last used last
    /** @type {Set<string>} */
    this.cosmeticsVary = new Set(); // hostnames whose pages don't all get the same (cosmetics)
    /** @type {Set<string>} */
    this.sharedHosts = new Set(); // those of cosmeticsKept shared with pages' processes
    /** @type {string|null} */
    this.baseShared = null; // the lists' generic styles as they were last shared (BASE_KEY)
    /** @type {{ engine: FiltersEngine, hides: Set<number>, csp: Set<number>, unhides: Set<number> }|null} */
    this.mineExcepted = null; // { engine, hides, csp, unhides }: the user's exceptions put into the lists' engine (exceptMine)
    /** @type {Map<number, { filters: string[], engine: FiltersEngine }>} */
    this.sandboxElements = new Map(); // a private tab's sandbox (userContextId) -> { filters, engine }: elements blocked there, its alone (blockElement)
    this.onRequest = (/** @type {RequestDetails} */ details) =>
      /** @type {MosaicShields} */ (/** @type {*} */ (this)).checkRequest(details);
    /** @type {Map<string, { cname?: string, at?: number, failed?: boolean, pending?: Promise<string> }>} */
    this.cnames = new Map(); // "<private> <sandbox> <partition> <host>" (cnameScope) -> { cname ('' for none), at, failed } or { pending }: canonicalName
    /** @type {Map<string, { host: string, partitionKey: string }>} */
    this.pages = new Map(); // a page's address -> { host, partitionKey }: pageFacts
    const readPrefs = () => {
      this.uncloakOn = Services.prefs.getBoolPref(UNCLOAK, true);
      this.proxied = [1, 2, 4].includes(Services.prefs.getIntPref(PROXY_TYPE, 5));
      this.partitionNetwork = Services.prefs.getBoolPref(PARTITION_NETWORK, true);
    };
    readPrefs();
    for (const pref of [UNCLOAK, PROXY_TYPE, PARTITION_NETWORK]) Services.prefs.addObserver(pref, readPrefs);
    // The session's key for what pages measure, varied per site, where
    // Firefox has no key of its own for the site
    // (actors/MosaicPageChild.sys.mjs).
    this.farblingKey = [.../** @type {Uint8Array} */ (crypto.getRandomValues(new Uint8Array(32)))]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    this.shareFarbling();
    // (A private tab's own choices go with its sandbox.)
    lazy.Sandboxes.onChanged(() => {
      this.shareFarbling();
      for (const id of [...this.sandboxElements.keys()]) if (!lazy.Sandboxes.of(id)) this.sandboxElements.delete(id);
      this.forgetChoices((key) => lazy.Sandboxes.ended.has(parseInt(key, 10)));
      /** @type {MosaicShields} */ (/** @type {*} */ (this)).forgetCnames((key) =>
        lazy.Sandboxes.ended.has(parseInt(key.split(" ")[1], 10)),
      );
    });
    // (And those in Firefox's own private windows, with the last of them.)
    Services.obs.addObserver(() => {
      this.forgetChoices((key) => key.endsWith("p"));
      /** @type {MosaicShields} */ (/** @type {*} */ (this)).forgetCnames((key) => key.startsWith("1 "));
    }, "last-pb-context-exited");
    // (Uncloaking turned on or off: Tracking Protection whole again, or not.)
    Services.prefs.addObserver(UNCLOAK, () =>
      /** @type {MosaicShields} */ (/** @type {*} */ (this))
        .update({ check: false })
        .catch((error) => console.error("Mosaic Browser: shields", error)),
    );
  }

  /**
   * The user's choices to go on to a site (allowPage, and Safe Browsing's)
   * where `ended(contextKey)` says that's gone.
   *
   * @param {(contextKey: string) => boolean} ended
   */
  forgetChoices(ended) {
    for (const key of [...this.allowedPages.keys()]) if (ended(key)) this.allowedPages.delete(key);
    const safeBrowsing = lazy.SafeBrowsing.instance;
    for (const key of [...safeBrowsing.allowed.keys()]) if (ended(key)) safeBrowsing.forget(key);
  }

  /**
   * What pages' processes need to vary what pages measure, as they start
   * (no waiting on the browser): the session's key, the sites where
   * shields are down (there, nothing's varied), and those put up or down
   * in a private tab's sandbox alone (`own`: userContextId -> { site: up }).
   */
  shareFarbling() {
    try {
      /** @type {Record<number, Record<string, boolean>>} */
      const own = {};
      for (const [id, sandbox] of lazy.Sandboxes.live) {
        const sites = sandbox.private ? Object.entries(lazy.Sites.ownShields(id)) : [];
        if (sites.length) own[id] = Object.fromEntries(sites.map(([site, up]) => [siteOf(site), up]));
      }
      Services.ppmm.sharedData.set(FARBLING_KEY, {
        key: this.farblingKey,
        down: [...store().getSetting("shieldsDown", [])].map((site) => siteOf(site)),
        own,
      });
      Services.ppmm.sharedData.flush();
    } catch {}
  }

  /**
   * Shields put up or down somewhere: what pages' processes have is redone.
   *
   * @this {MosaicShields}
   */
  changed() {
    this.cosmeticsChanged();
    this.shareFarbling();
  }

  /**
   * Started, with the browser (Mosaic.sys.mjs): the engines kept in the profile
   * read (those for the lists on now, or older ones meanwhile), the scriptlets
   * and the user's filters with them; requests looked at from then on; and the
   * lists checked, or the engine made, if that's due (updateDue: not waited
   * for).
   *
   * @this {MosaicShields}
   */
  async start() {
    const wanted = await this.engineNameFor(this.includedLists());
    const kept = await this.keptEngines();
    const older = kept.filter((file) => PathUtils.filename(file) !== wanted);
    for (const file of kept.length > older.length ? [PathUtils.join(this.dir, wanted), ...older] : older) {
      try {
        this.engine = FiltersEngine.deserialize(await IOUtils.read(file));
        this.engineName = PathUtils.filename(file);
        this.popups = await IOUtils.read(PathUtils.join(this.dir, popupsFileFor(this.engineName)))
          .then((bytes) => FiltersEngine.deserialize(bytes))
          .catch(/** @returns {null} */ () => null);
        break;
      } catch {}
    }
    this.resourcesText = await this.keptResources();
    this.loadMine();
    this.listen();
    this.updateDue();
  }

  /**
   * The engines' files kept in the profile that this version of Ghostery's
   * engine reads (ENGINE_VERSION); none if the folder can't be read.
   *
   * @returns {Promise<string[]>} their paths
   */
  async keptEngines() {
    try {
      const children = await IOUtils.getChildren(this.dir);
      const ours = new RegExp(`engine-${ENGINE_VERSION}(-[0-9a-f]+)?\\.bin$`);
      return children.filter((file) => ours.test(PathUtils.filename(file)));
    } catch {
      return [];
    }
  }

  // ---- Settings > Ad blocking ----

  /**
   * What Settings shows: how the lists are kept up to date; every list, ours
   * and the user's (`lists`: category "custom"), and each category, with
   * how many of its lists are on (`on` of `total`); the filters of those on
   * (`rules`, the user's own among them); the user's own filters. (Names,
   * descriptions and tags in the interface's language already: `about`,
   * `name`; a list's tags as its keys too, `id`.) `builtin` and `added`:
   * the same, as the page had them before the catalogue.
   *
   * @this {MosaicShields}
   * @returns {Promise<Record<string, *>>} { enabled, autoUpdate, updateEvery,
   *   updating, checkedAt, lastCheck, rules, categories, lists, builtin, added,
   *   filters, filterCount, filterLines }: the page's to read (ui/pages/settings)
   */
  async state() {
    const noted = await this.listsNoted();
    const of = (/** @type {string} */ url) =>
      /** @type {ListNote} */ (noted[url] && typeof noted[url] === "object" ? noted[url] : {});
    const on = this.listsOn();
    const t = (/** @type {string} */ id) => lazy.L10n.t(id);
    /** @type {Map<string, { id: string, name: string }>} */
    const tagNames = new Map();
    const tag = (/** @type {string} */ id) =>
      tagNames.has(id) ? tagNames.get(id) : tagNames.set(id, { id, name: t(`settings-adblock-tag-${id}`) }).get(id);
    const about = (/** @type {{ url: string }} */ list, /** @type {ListNote} */ n) => ({
      url: list.url,
      rules: n.rules ?? 0,
      version: n.version ?? "",
      updatedAt: n.updatedAt || n.changedAt || 0,
      changedAt: n.changedAt ?? 0,
      checkedAt: n.checkedAt ?? 0,
      error: n.error ?? "",
    });
    // (One Safe Browsing has: as it has it.)
    const ofList = (/** @type {CatalogueList} */ list) =>
      Object.hasOwn(SAFE_BROWSING_HAS, list.key)
        ? lazy.SafeBrowsing.instance.listInfo(SAFE_BROWSING_HAS[list.key])
        : of(list.url);
    /** @type {ShownList[]} */
    const lists = [
      ...LISTS.map((list) => ({
        key: list.key,
        name: list.name,
        category: list.category,
        about: t(`settings-adblock-about-${list.key}`),
        homepage: list.homepage,
        tags: list.tags.map(tag),
        languages: list.languages ?? [],
        includedIn: list.includedIn ?? "",
        on: on[list.key] === true,
        custom: false,
        ...about(list, ofList(list)),
      })),
      ...this.addedLists().map(
        /** @returns {ShownList} */ (list) => {
          const n = of(list.url);
          let homepage = "";
          try {
            homepage = new URL(list.url).origin;
          } catch {}
          const insecure = !secureList(list.url);
          return {
            key: list.url,
            name: n.title || webHost(list.url) || list.url,
            category: "custom",
            about: "",
            homepage,
            tags: [],
            languages: [],
            includedIn: "",
            on: list.on !== false && !insecure,
            custom: true,
            insecure,
            ...about(list, n),
          };
        },
      ),
    ];
    const filters = this.myFilters();
    return {
      enabled: store().getSetting("shieldsEnabled", true) !== false,
      autoUpdate: this.autoUpdate(),
      updateEvery: this.updateEveryShown(),
      updating: this.updating > 0,
      checkedAt: Number(store().getSetting(CHECKED_AT, 0)),
      lastCheck: this.lastCheck,
      rules: lists.reduce((sum, list) => sum + (list.on ? list.rules : 0), 0) + this.mineCount,
      categories: CATEGORIES.map((id) => {
        const its = lists.filter((list) => list.category === id);
        return {
          id,
          name: t(`settings-adblock-category-${id}`),
          about: t(`settings-adblock-category-${id}-about`),
          on: its.filter((list) => list.on).length,
          total: its.length,
        };
      }),
      lists,
      builtin: lists
        .filter((list) => !list.custom && list.on)
        .map((list) => ({
          name: list.name,
          lists: 1,
          rules: list.rules,
          changedAt: list.changedAt,
          error: list.error,
        })),
      added: lists
        .filter((list) => list.custom)
        .map((list) => ({
          url: list.url,
          on: list.on,
          title: of(list.url).title ?? "",
          rules: list.rules,
          changedAt: list.changedAt,
          error: list.error,
        })),
      filters,
      filterCount: this.mineCount,
      filterLines: ruleCount(filters),
    };
  }

  /** The settings page told: the lists, the user's filters, or an update under way, changed. */
  tell() {
    Services.obs.notifyObservers(null, CHANGED_TOPIC);
  }

  // ---- Sites ----

  /**
   * (`userContextId`: the tab's, a private tab's own choice counting there.)
   *
   * @param {string} url the page's
   * @param {number} [userContextId=0]
   * @returns {boolean} whether shields are up on `url`'s site (an address that
   *   isn't the web's: yes, unless they're off everywhere)
   */
  upFor(url, userContextId = 0) {
    if (store().getSetting("shieldsEnabled", true) === false) return false;
    const host = webHost(url);
    return host === null || lazy.Sites.shieldsUp(siteOf(host), { userContextId });
  }

  /**
   * The userContextId of the tab a request (webRequest's `details`) is in.
   *
   * @param {RequestDetails} details
   * @returns {number} 0: everyday's, or not known
   */
  contextOf(details) {
    const container = /^firefox-container-(\d+)$/.exec(details.cookieStoreId ?? "");
    if (container) return Number(container[1]);
    if (details.cookieStoreId === "firefox-default" || details.tabId === -1) return 0;
    try {
      return lazy.ExtensionParent.apiManager.global.tabTracker.getTab(details.tabId, null)?.userContextId ?? 0;
    } catch {
      return 0;
    }
  }
}

/**
 * ShieldsImpl as the type checker's told of it (mosaic/types/shields.d.ts): its
 * own fields and methods, before its parts' are added.
 *
 * @typedef {ShieldsImpl} ShieldsOwn
 */

// The rest of it (shields/): each part's methods added to its own.
for (const part of [lists, updates, addedLists, scriptlets, myFilters, requests, uncloaking, pages, cosmetics])
  Object.defineProperties(ShieldsImpl.prototype, Object.getOwnPropertyDescriptors(part));

/** @type {MosaicShields|null} */
let instance = null;

/**
 * What the rest of the browser has of the shields: the one ShieldsImpl
 * (`instance`), the keys pages' processes read their cosmetics under
 * (SHARED_KEY, BASE_KEY), and the topic told when something Settings shows
 * changes (CHANGED_TOPIC).
 */
export const Shields = {
  SHARED_KEY,
  BASE_KEY,
  CHANGED_TOPIC,
  BOT_CHECKS,
  withoutCnameAliases,
  prepare,
  /**
   * The browser's one ShieldsImpl, made when first asked for: with its
   * parts' methods (shields/).
   *
   * @type {MosaicShields}
   */
  get instance() {
    instance ??= /** @type {*} */ (new ShieldsImpl());
    return instance;
  },
};
