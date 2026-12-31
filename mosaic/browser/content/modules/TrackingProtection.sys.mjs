// @ts-check
/**
 * @file
 * Tracking protection (Settings > Ad blocking): what's done against
 * tracking besides the filter lists, each option Firefox's own mechanism
 * where it has one. The options are kept as our prefs (BRANCH: their
 * defaults, Balanced's, in firefox-branding.js), and they're what decides:
 * the Firefox prefs each sets (firefoxPrefs) are set from them as the
 * browser starts and as they change, so a change made to those elsewhere
 * (about:config) doesn't last. Off for all of them at once too (`enabled`),
 * each keeping its own choice for when it's on again.
 *  - Block trackers: Firefox's tracking protection, its lists (trackers,
 *    social, email, cryptominers, fingerprinters).
 *  - Remove tracking parameters: Firefox's query stripping, and ours
 *    (shields/tracking-links.sys.mjs: stripTracking, on every address a page is opened at).
 *  - Hide search queries: a page opened from a search engine's results (on
 *    another site) isn't told where it came from (no Referer, no
 *    document.referrer): hideSearchQuery.
 *  - Ask websites not to track me: Global Privacy Control. (Not Do Not
 *    Track, kept off: few browsers send it any more, so it marked ours out.)
 *  - Delete third-party (or first-party) cookies after so many minutes:
 *    those older are deleted (sweep), every minute or so while either's on;
 *    0 blocks them (Firefox's cookieBehavior: third-party ones refused, or,
 *    first-party, all). Only normal tabs' cookies: never a sandbox's, a
 *    private tab's, a sidebar site's own (they're kept apart, and go
 *    as they end), nor those of a site whose cookies the user keeps (theirs,
 *    keptSites, or Firefox's own exception allowing them) or one pinned to
 *    the sidebar, which is there to stay signed in. While all cookies are
 *    refused, those sites are let keep theirs: Firefox's exception allowing
 *    them is given them, and taken back after (allowKept).
 *  - Prevent IP address leaks through WebRTC: no local addresses offered
 *    (the stricter of Firefox's policies, an extension's
 *    disable_non_proxied_udp); the browser's own (firefox-branding.js) is
 *    kept either way: the default interface only, and only through a proxy
 *    when there is one.
 *  - Hide Referer from third parties: no Referer to another site at all
 *    (Firefox's XOriginPolicy: only to the same site). But a YouTube player
 *    put in a page (EMBEDDED_PLAYER) is sent the page's origin, as every
 *    browser sends it by default (referEmbeddedPlayer): without it YouTube
 *    shows an error in place of the video ("Video player configuration
 *    error", 153), whose page takes the focus, and Firefox scrolls the page
 *    it's in to it. And a site's own servers under another name (OWN_SERVERS:
 *    Facebook's videos on fbcdn.net) are sent its origin too (referOwnServer):
 *    without it they answer with a redirect the page can't read, and the
 *    videos and reels never load. And what a page asks another site for with
 *    CORS is sent its origin (referCors), which its Origin header says anyway:
 *    some services' keys work only for the sites they're for, told by Referer
 *    (Algolia's: SteamDB's search).
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   Sidebar: typeof import("chrome://mosaic/content/modules/Sidebar.sys.mjs").Sidebar,
 *   setInterval: typeof setInterval,
 *   clearInterval: typeof clearInterval,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  Sidebar: "chrome://mosaic/content/modules/Sidebar.sys.mjs",
  setInterval: "resource://gre/modules/Timer.sys.mjs",
  clearInterval: "resource://gre/modules/Timer.sys.mjs",
});

const prefs = Services.prefs;
const BRANCH = "mosaic.tracking.";
const FLAGS = [
  "enabled",
  "blockTrackers",
  "stripParams",
  "hideSearchQueries",
  "askNotToTrack",
  "thirdPartyCookies",
  "firstPartyCookies",
  "webrtc",
  "hideReferrer",
];
const MINUTES = ["thirdPartyMinutes", "firstPartyMinutes"];
/**
 * The options, each by its name: FLAGS' on or off, MINUTES' a number. (And
 * by any name, for what goes through them all.)
 *
 * @typedef {{ enabled: boolean, blockTrackers: boolean, stripParams: boolean,
 *   hideSearchQueries: boolean, askNotToTrack: boolean, thirdPartyCookies:
 *   boolean, firstPartyCookies: boolean, webrtc: boolean, hideReferrer:
 *   boolean, thirdPartyMinutes: number, firstPartyMinutes: number } &
 *   Record<string, boolean|number>} Options
 */
const MOST_MINUTES = 365 * 24 * 60; // a cookie's lifetime, at most (minutes)
const KEPT_SITES = "cookiesKept"; // our store's: sites whose cookies are never deleted by age (the user's choice)
const ALLOWED = "cookiesAllowed"; // our store's: the origins we gave Firefox's exception allowing cookies (allowKept), to take back
const SWEEP_EVERY = 60 * 1000; // ms
// Firefox's cookieBehavior values (nsICookieService).
const REJECT_FOREIGN = 1;
const REJECT_ALL = 2;
// Search engines' results pages (hideSearchQuery).
const SEARCH_ENGINE =
  /(^|\.)(google\.(com|[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})|bing\.com|duckduckgo\.com|search\.brave\.com|search\.yahoo\.com|yandex\.(ru|com|com\.tr|by|kz|ua)|ya\.ru|baidu\.com|ecosia\.org|startpage\.com|qwant\.com|kagi\.com|search\.aol\.com|ask\.com|search\.naver\.com|seznam\.cz|sogou\.com|so\.com|mojeek\.com|metager\.org|swisscows\.com)$/i;

// Players that won't play put in a page that sends them no Referer
// (referEmbeddedPlayer): YouTube's.
const EMBEDDED_PLAYER = /^https:\/\/(?:www\.|m\.)?youtube(?:-nocookie)?\.com\/embed\//i;
// A site's own servers under another name, that answer it only when told it's
// asking (referOwnServer): `sites`, by their registrable domain, and their
// servers' addresses. Meta's: fbcdn.net's videos are sent elsewhere (302,
// with no CORS headers) when there's no Referer (2026-12-02).
const OWN_SERVERS = [
  {
    sites: ["facebook.com", "messenger.com", "instagram.com", "threads.net", "threads.com", "workplace.com"],
    servers: /^https:\/\/[^/?#]+\.(?:fbcdn\.net|cdninstagram\.com|fbsbx\.com)(?::443)?\//i,
  },
];

// Each security level's options (Settings.applySecurityLevel).
/** @type {Record<string, Options>} */
const PRESETS = {
  maximum: {
    enabled: true,
    blockTrackers: true,
    stripParams: true,
    hideSearchQueries: true,
    askNotToTrack: true,
    thirdPartyCookies: true,
    thirdPartyMinutes: 2880,
    firstPartyCookies: false,
    firstPartyMinutes: 4320,
    webrtc: true,
    hideReferrer: true,
  },
  balanced: {
    enabled: true,
    blockTrackers: true,
    stripParams: true,
    hideSearchQueries: true,
    askNotToTrack: true,
    thirdPartyCookies: false,
    thirdPartyMinutes: 2880,
    firstPartyCookies: false,
    firstPartyMinutes: 4320,
    webrtc: false,
    hideReferrer: false,
  },
  minimum: {
    enabled: true,
    blockTrackers: true,
    stripParams: false,
    hideSearchQueries: false,
    askNotToTrack: true,
    thirdPartyCookies: false,
    thirdPartyMinutes: 2880,
    firstPartyCookies: false,
    firstPartyMinutes: 4320,
    webrtc: false,
    hideReferrer: false,
  },
  none: {
    enabled: true,
    blockTrackers: false,
    stripParams: false,
    hideSearchQueries: false,
    askNotToTrack: false,
    thirdPartyCookies: false,
    thirdPartyMinutes: 2880,
    firstPartyCookies: false,
    firstPartyMinutes: 4320,
    webrtc: false,
    hideReferrer: false,
  },
};

/**
 * The Firefox prefs the options (`o`, as they are in effect) set: each
 * value as it's to be, null for the browser's own default. (cookieBehavior
 * is set only to refuse cookies: otherwise only what we set is undone,
 * apply.)
 *
 * @param {Options} o what effective() gives
 * @returns {Record<string, boolean|number|null>} pref name -> value
 */
function firefoxPrefs(o) {
  const trackers = o.blockTrackers;
  return {
    "privacy.trackingprotection.enabled": trackers,
    "privacy.trackingprotection.socialtracking.enabled": trackers,
    "privacy.trackingprotection.emailtracking.enabled": trackers,
    "privacy.trackingprotection.cryptomining.enabled": trackers,
    "privacy.trackingprotection.fingerprinting.enabled": trackers,
    "privacy.query_stripping.enabled": o.stripParams,
    "privacy.query_stripping.enabled.pbmode": o.stripParams,
    "privacy.globalprivacycontrol.enabled": o.askNotToTrack,
    "privacy.donottrackheader.enabled": false,
    "network.cookie.cookieBehavior":
      o.firstPartyCookies && o.firstPartyMinutes === 0
        ? REJECT_ALL
        : o.thirdPartyCookies && o.thirdPartyMinutes === 0
          ? REJECT_FOREIGN
          : null,
    "media.peerconnection.ice.no_host": o.webrtc ? true : null,
    "network.http.referer.XOriginPolicy": o.hideReferrer ? 1 : null,
  };
}

/**
 * Pref `name`'s default (a bool's or an int's); undefined if it has none, or
 * it's of another kind.
 *
 * @param {string} name
 * @returns {boolean|number|undefined}
 */
function defaultOf(name) {
  const defaults = prefs.getDefaultBranch("");
  try {
    switch (defaults.getPrefType(name)) {
      case prefs.PREF_BOOL:
        return defaults.getBoolPref(name);
      case prefs.PREF_INT:
        return defaults.getIntPref(name);
    }
  } catch {}
  return undefined;
}

/**
 * `name` set to `value` (a bool or an int), or to its default (null): as a
 * user value only where that's not its default already.
 *
 * @param {string} name
 * @param {boolean|number|null} value
 */
function setPref(name, value) {
  if (value === null || value === defaultOf(name)) {
    if (prefs.prefHasUserValue(name)) prefs.clearUserPref(name);
  } else if (typeof value === "boolean") prefs.setBoolPref(name, value);
  else prefs.setIntPref(name, value);
}

/**
 * The value pref `name` was given over its default (a bool or an int);
 * undefined if it has none.
 *
 * @param {string} name
 * @returns {boolean|number|undefined}
 */
const userValue = (name) => {
  if (!prefs.prefHasUserValue(name)) return undefined;
  return prefs.getPrefType(name) === prefs.PREF_BOOL ? prefs.getBoolPref(name) : prefs.getIntPref(name);
};

/**
 * A host's site (its registrable domain), as cookies are kept for it.
 *
 * @param {string} host a cookie's too, with its leading dot
 * @returns {string} the host itself (lower case) where it has no registrable
 *   domain
 */
function baseOf(host) {
  const h = String(host ?? "")
    .replace(/^\./, "")
    .toLowerCase();
  try {
    return Services.eTLD.getBaseDomainFromHost(h);
  } catch {
    return h;
  }
}

/**
 * Tracking protection's options, and what carries them out: Firefox's prefs set
 * from them, search queries hidden, cookies deleted by age. One for the whole
 * browser (TrackingProtection.instance).
 */
class TrackingProtectionImpl {
  /** Nothing's set or started yet: init does that. */
  constructor() {
    this.sweeper = null;
    this.holding = false; // (options being set together: applied once, after)
    this.watching = null; // { hideSearchQueries, hideReferrer } as onModifyRequest is listening for them; null: not listening
    this.embeddedPlayers = EMBEDDED_PLAYER; // (the smoke test's own, for its check)
    this.ownServers = OWN_SERVERS; // (the same)
    this.onModifyRequest = (/** @type {nsISupports} */ subject) => {
      if (this.watching?.hideSearchQueries) this.hideSearchQuery(subject);
      if (this.watching?.hideReferrer) {
        this.referEmbeddedPlayer(subject);
        this.referOwnServer(subject);
        this.referCors(subject);
      }
    };
  }

  /**
   * As the browser starts (before any page): Firefox's prefs set as the
   * options have them, and what they need running started. Again whenever
   * one changes.
   */
  init() {
    this.apply();
    prefs.addObserver(BRANCH, () => this.holding || this.apply());
  }

  /**
   * Options set by `change` all at once: applied (and cookies swept) once
   * they all are, not as each is.
   *
   * @param {() => void} change
   */
  together(change) {
    const held = this.holding;
    this.holding = true;
    try {
      change();
    } finally {
      this.holding = held;
    }
    if (!held) this.apply();
  }

  /**
   * The options as chosen: { enabled, blockTrackers, ..., thirdPartyMinutes, firstPartyMinutes }.
   *
   * @returns {Options} FLAGS: booleans; MINUTES: 0 to MOST_MINUTES
   */
  options() {
    const o = /** @type {*} */ ({}); // (filled by name: every one of FLAGS and MINUTES)
    for (const flag of FLAGS) o[flag] = prefs.getBoolPref(`${BRANCH}${flag}`, false);
    for (const minutes of MINUTES)
      o[minutes] = Math.min(MOST_MINUTES, Math.max(0, prefs.getIntPref(`${BRANCH}${minutes}`, 0)));
    return o;
  }

  /**
   * As they're in effect: all off while tracking protection itself is.
   *
   * @returns {Options} as options() gives them
   */
  effective() {
    const o = this.options();
    if (!o.enabled) for (const flag of FLAGS) o[flag] = false;
    return o;
  }

  /**
   * Whether option `name` is in effect.
   *
   * @param {string} name one of FLAGS
   * @returns {boolean}
   */
  on(name) {
    return this.effective()[name] === true;
  }

  /**
   * The options as they're in effect, carried out: Firefox's prefs set
   * (firefoxPrefs), pages opened from search results watched for or not, the
   * sites whose cookies are kept let keep them (allowKept), and cookies swept
   * every minute while either lifetime's on (and once now), or no more.
   */
  apply() {
    const o = this.effective();
    for (const [name, value] of Object.entries(firefoxPrefs(o))) {
      // (cookieBehavior undone only from what we'd set: another choice of the user's, made elsewhere, stays.)
      if (
        name === "network.cookie.cookieBehavior" &&
        value === null &&
        ![REJECT_FOREIGN, REJECT_ALL].includes(/** @type {number} */ (userValue(name)))
      )
        continue;
      setPref(name, value);
    }
    const watch = o.hideSearchQueries || o.hideReferrer;
    if (watch && !this.watching) Services.obs.addObserver(this.onModifyRequest, "http-on-modify-request");
    else if (!watch && this.watching) Services.obs.removeObserver(this.onModifyRequest, "http-on-modify-request");
    this.watching = watch ? { hideSearchQueries: o.hideSearchQueries, hideReferrer: o.hideReferrer } : null;
    // (At 0 too: those kept from before go.)
    const sweeping = o.thirdPartyCookies || o.firstPartyCookies;
    if (sweeping && !this.sweeper) {
      this.sweeper = lazy.setInterval(() => this.sweep(), SWEEP_EVERY);
    } else if (!sweeping && this.sweeper) {
      lazy.clearInterval(this.sweeper);
      this.sweeper = null;
    }
    this.allowKept(o);
    // (Once at once, as they're turned on or changed.)
    if (sweeping) this.sweep();
  }

  /**
   * What Settings shows.
   *
   * @returns {TrackingState} the flags as booleans, thirdPartyCookies and
   *   firstPartyCookies as { on, minutes }, keptSites and mostMinutes
   */
  state() {
    const o = this.options();
    return {
      enabled: o.enabled,
      blockTrackers: o.blockTrackers,
      stripParams: o.stripParams,
      hideSearchQueries: o.hideSearchQueries,
      askNotToTrack: o.askNotToTrack,
      thirdPartyCookies: { on: o.thirdPartyCookies, minutes: o.thirdPartyMinutes },
      firstPartyCookies: { on: o.firstPartyCookies, minutes: o.firstPartyMinutes },
      webrtc: o.webrtc,
      hideReferrer: o.hideReferrer,
      keptSites: this.keptSites(),
      mostMinutes: MOST_MINUTES,
    };
  }

  /**
   * One option set: a flag (FLAGS) to true or false, or a lifetime
   * (MINUTES) to whole minutes, 0 to MOST_MINUTES. Whether it was one.
   *
   * @param {string} name
   * @param {boolean|number} value
   * @returns {boolean}
   */
  set(name, value) {
    if (FLAGS.includes(name)) {
      prefs.setBoolPref(`${BRANCH}${name}`, value === true);
      return true;
    }
    const minutes = Math.round(Number(value));
    if (!MINUTES.includes(name) || !Number.isFinite(minutes) || minutes < 0 || minutes > MOST_MINUTES) return false;
    prefs.setIntPref(`${BRANCH}${name}`, minutes);
    return true;
  }

  /**
   * A security level's options (PRESETS) set together (the lifetimes
   * before the switches). Whether it's one.
   *
   * @param {string} level "maximum", "balanced", "minimum" or "none"
   * @returns {boolean}
   */
  applyPreset(level) {
    const preset = PRESETS[level];
    if (!preset) return false;
    // @ts-expect-error (true and false, taken as 1 and 0: the checker wants numbers)
    const order = Object.keys(preset).sort((a, b) => MINUTES.includes(b) - MINUTES.includes(a));
    this.together(() => {
      for (const name of order) this.set(name, preset[name]);
    });
    return true;
  }

  // ---- Hide search queries ----

  /**
   * A page (a tab's, not a frame's) opened from a search engine's results,
   * on another site: sent no Referer, and its document.referrer empty.
   * (Before the request's sent: http-on-modify-request.)
   *
   * @param {nsISupports} subject the request, as its observer is given it
   */
  hideSearchQuery(subject) {
    try {
      const channel = subject.QueryInterface(Ci.nsIHttpChannel);
      if (channel.loadInfo.externalContentPolicyType !== Ci.nsIContentPolicy.TYPE_DOCUMENT) return;
      const from = channel.referrerInfo?.originalReferrer;
      if (!from || !/^https?$/.test(from.scheme) || !SEARCH_ENGINE.test(from.host)) return;
      if (baseOf(from.host) === baseOf(channel.URI.host)) return;
      channel.referrerInfo = null;
    } catch {}
  }

  // ---- Hide Referer from third parties ----

  /**
   * A player put in a page (EMBEDDED_PLAYER, as a frame) while Referer is
   * hidden from other sites: sent the page's origin (and nothing more of its
   * address), as Firefox sends it when Referer isn't hidden. Not if the page
   * asked for no Referer itself. (Before the request's sent:
   * http-on-modify-request.)
   *
   * @param {nsISupports} subject the request, as its observer is given it
   */
  referEmbeddedPlayer(subject) {
    try {
      const channel = subject.QueryInterface(Ci.nsIHttpChannel);
      const loadInfo = channel.loadInfo;
      if (
        loadInfo.externalContentPolicyType !== Ci.nsIContentPolicy.TYPE_SUBDOCUMENT ||
        !this.embeddedPlayers.test(channel.URI.spec)
      )
        return;
      if (channel.referrerInfo?.referrerPolicy === Ci.nsIReferrerInfo.NO_REFERRER) return;
      const page = loadInfo.loadingPrincipal;
      if (!page?.isContentPrincipal || !/^https?:\/\//.test(page.originNoSuffix)) return;
      channel.setRequestHeader("Referer", `${page.originNoSuffix}/`, false);
    } catch {}
  }

  /**
   * What a site (OWN_SERVERS) asks its own servers under another name for,
   * while Referer is hidden from other sites: sent its origin (and nothing more
   * of its address), as Firefox sends it when Referer isn't hidden. Not if the
   * page asked for no Referer itself. (Before the request's sent:
   * http-on-modify-request.)
   *
   * @param {nsISupports} subject the request, as its observer is given it
   */
  referOwnServer(subject) {
    try {
      const channel = subject.QueryInterface(Ci.nsIHttpChannel);
      const url = channel.URI.spec;
      const own = this.ownServers.filter((o) => o.servers.test(url));
      if (!own.length) return;
      if (channel.referrerInfo?.referrerPolicy === Ci.nsIReferrerInfo.NO_REFERRER) return;
      const loadInfo = channel.loadInfo;
      const page = loadInfo.loadingPrincipal ?? loadInfo.triggeringPrincipal;
      if (!page?.isContentPrincipal || !/^https?:\/\//.test(page.originNoSuffix)) return;
      const site = baseOf(page.host);
      if (!own.some((o) => o.sites.includes(site))) return;
      channel.setRequestHeader("Referer", `${page.originNoSuffix}/`, false);
    } catch {}
  }

  /**
   * What a page asks another site for with CORS (a script's fetch, say) while
   * Referer is hidden from other sites: sent as Referer the origin its Origin
   * header has already, so nothing more is told. Not if it has a Referer (the
   * same site's), the origin's hidden ("null"), the page asked for no Referer
   * itself, or it goes from https to http and the page's policy isn't one that
   * sends it there (as Firefox does it, Referer not hidden). (Before the
   * request's sent: http-on-modify-request.)
   *
   * @param {nsISupports} subject the request, as its observer is given it
   */
  referCors(subject) {
    try {
      const channel = subject.QueryInterface(Ci.nsIHttpChannel);
      if (channel.loadInfo.securityMode !== Ci.nsILoadInfo.SEC_REQUIRE_CORS_INHERITS_SEC_CONTEXT) return;
      const info = channel.referrerInfo;
      if (
        !info?.originalReferrer ||
        [Ci.nsIReferrerInfo.NO_REFERRER, Ci.nsIReferrerInfo.SAME_ORIGIN].includes(info.referrerPolicy)
      )
        return;
      // (Asked for a header there isn't, it throws.)
      const header = (/** @type {string} */ name) => {
        try {
          return channel.getRequestHeader(name);
        } catch {
          return "";
        }
      };
      const origin = header("Origin");
      if (!/^https?:\/\//.test(origin) || header("Referer")) return;
      const { UNSAFE_URL, ORIGIN, ORIGIN_WHEN_CROSS_ORIGIN } = Ci.nsIReferrerInfo;
      if (
        origin.startsWith("https:") &&
        channel.URI.schemeIs("http") &&
        ![UNSAFE_URL, ORIGIN, ORIGIN_WHEN_CROSS_ORIGIN].includes(info.referrerPolicy)
      )
        return;
      channel.setRequestHeader("Referer", `${origin}/`, false);
    } catch {}
  }

  // ---- Cookies' lifetimes ----

  /**
   * The sites whose cookies the user's chosen to keep (never deleted by age).
   *
   * @returns {string[]}
   */
  keptSites() {
    const sites = lazy.Store.instance.getSetting(KEPT_SITES, []);
    return Array.isArray(sites) ? sites.filter((site) => typeof site === "string") : [];
  }

  /**
   * `site` (a host: its registrable domain is what's kept) put among the sites
   * whose cookies are kept, or taken off (`keep`); Firefox's exceptions follow
   * (allowKept). Whether it was a site.
   *
   * @param {string} site
   * @param {boolean} keep
   * @returns {boolean}
   */
  setKept(site, keep) {
    const s = baseOf(site);
    if (!s) return false;
    const rest = this.keptSites().filter((kept) => kept !== s);
    lazy.Store.instance.setSetting(KEPT_SITES, keep ? [...rest, s].sort() : rest);
    this.allowKept();
    return true;
  }

  /**
   * The sites pinned to the sidebar (outside a sandbox), by their site.
   *
   * @returns {Set<string>}
   */
  pinnedSites() {
    try {
      return new Set(
        lazy.Sidebar.sites()
          .filter((s) => !s.kind && !s.sandbox && /^https?:/i.test(s.url ?? ""))
          .map((s) => baseOf(new URL(s.url).hostname)),
      );
    } catch {
      return new Set();
    }
  }

  /**
   * While all cookies are refused (first-party ones at a lifetime of 0),
   * the sites whose cookies are kept (keptSites, and those pinned to the
   * sidebar) let keep them all the same: Firefox's exception allowing their
   * cookies given them, over http and https, where there's none already
   * (the user's or Firefox's own). Those we gave are taken back once
   * they're not needed; one changed since is the user's, and left alone.
   * (Not while only third-party ones are: their own are taken then, and the
   * exception would let them have theirs inside every other site, whole.)
   *
   * @param {Options} [o=this.effective()] the options in effect
   */
  allowKept(o = this.effective()) {
    const refusing = o.firstPartyCookies && o.firstPartyMinutes === 0;
    const wanted = new Set();
    if (refusing) {
      for (const site of new Set([...this.keptSites(), ...this.pinnedSites()]))
        for (const scheme of ["https", "http"]) wanted.add(`${scheme}://${site}`);
    }
    const store = lazy.Store.instance;
    const was = store.getSetting(ALLOWED, []);
    const given = new Set(Array.isArray(was) ? was.filter((origin) => typeof origin === "string") : []);
    const before = [...given].sort().join();
    const principal = (/** @type {string} */ origin) =>
      Services.scriptSecurityManager.createContentPrincipalFromOrigin(origin);
    for (const origin of [...given]) {
      try {
        const p = principal(origin);
        const ours =
          Services.perms.testExactPermissionFromPrincipal(p, "cookie") === Ci.nsICookiePermission.ACCESS_ALLOW;
        if (ours && wanted.has(origin)) continue;
        if (ours) Services.perms.removeFromPrincipal(p, "cookie");
      } catch {}
      given.delete(origin);
    }
    for (const origin of wanted) {
      if (given.has(origin)) continue;
      try {
        const p = principal(origin);
        if (Services.perms.testExactPermissionFromPrincipal(p, "cookie") !== Services.perms.UNKNOWN_ACTION) continue;
        Services.perms.addFromPrincipal(p, "cookie", Ci.nsICookiePermission.ACCESS_ALLOW);
        given.add(origin);
      } catch {}
    }
    if ([...given].sort().join() !== before) store.setSetting(ALLOWED, [...given].sort());
  }

  /**
   * Whether `site`'s cookies are never deleted by age: the user keeps them
   * (keptSites, or Firefox's exception allowing them), or it's pinned to the
   * sidebar (its sign-ins are why it's there).
   *
   * @param {string} site a registrable domain
   * @param {Set<string>} pinned what pinnedSites() gives
   * @returns {boolean}
   */
  keeps(site, pinned) {
    if (this.keptSites().includes(site) || pinned.has(site)) return true;
    try {
      const principal = Services.scriptSecurityManager.createContentPrincipalFromOrigin(`https://${site}`);
      return (
        Services.perms.testExactPermissionFromPrincipal(principal, "cookie") === Ci.nsICookiePermission.ACCESS_ALLOW
      );
    } catch {
      return false;
    }
  }

  /**
   * Cookies older than their lifetime deleted (third-party: kept for one
   * site embedded in another, partitioned; first-party: the rest), normal
   * tabs' alone, as of `at` (ms since 1970). How many were.
   *
   * @param {number} [at=Date.now()] ms
   * @returns {number} 0 if neither lifetime is on
   */
  sweep(at = Date.now()) {
    const o = this.effective();
    const third = o.thirdPartyCookies ? o.thirdPartyMinutes : null;
    const first = o.firstPartyCookies ? o.firstPartyMinutes : null;
    if (third === null && first === null) return 0;
    // (Sites pinned since, or no longer, let keep their cookies or not.)
    this.allowKept(o);
    const pinned = this.pinnedSites();
    const verdicts = new Map(); // site -> keeps
    const keeps = (/** @type {string} */ site) =>
      verdicts.has(site) ? verdicts.get(site) : verdicts.set(site, this.keeps(site, pinned)).get(site);
    const now = at * 1000; // (cookies' times are in microseconds)
    let deleted = 0;
    /** @type {nsICookie[]} */
    let cookies = [];
    try {
      cookies = Services.cookies.cookies;
    } catch {}
    for (const cookie of cookies) {
      try {
        const attrs = cookie.originAttributes;
        if (attrs.userContextId || attrs.privateBrowsingId || attrs.firstPartyDomain || attrs.geckoViewSessionContextId)
          continue;
        const site = baseOf(cookie.rawHost);
        const on = /^\(https?,([^,)]+)/.exec(attrs.partitionKey ?? "")?.[1] ?? "";
        const thirdParty = Boolean(on) && baseOf(on) !== site;
        const limit = thirdParty ? third : first;
        if (limit === null || now - cookie.creationTime < limit * 60 * 1000 * 1000) continue;
        if (keeps(site) || (on && keeps(baseOf(on)))) continue;
        Services.cookies.remove(cookie.host, cookie.name, cookie.path, attrs);
        deleted++;
      } catch {}
    }
    return deleted;
  }
}

let instance = /** @type {TrackingProtectionImpl|null} */ (null);

/**
 * What the rest of the browser reaches tracking protection by: its one
 * instance, the security levels' options (`PRESETS`) and the options' prefs'
 * branch (`BRANCH`).
 */
export const TrackingProtection = {
  PRESETS,
  BRANCH,
  /**
   * The one TrackingProtectionImpl, made as it's first asked for.
   *
   * @type {TrackingProtectionImpl}
   */
  get instance() {
    instance ??= new TrackingProtectionImpl();
    return instance;
  },
  /**
   * (Shields asks this of each page it opens.)
   *
   * @param {string} name one of FLAGS
   * @returns {boolean} whether that option is in effect
   */
  on(name) {
    return this.instance.on(name);
  },
};
