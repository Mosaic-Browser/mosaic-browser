// @ts-check
/**
 * @file
 * What sites are allowed: their permissions (camera, location...), pop-ups,
 * zoom and shields, as the site menu and the settings page show and change
 * them; and what they keep: their cookies (each to see and delete), their
 * data cleared, cookies blocked or kept only till the browser closes, and a
 * site forgotten once none of its tabs is open. They're Firefox's own: its
 * permission manager (what its prompts decide too), its zoom per site
 * (content prefs), its cookies and its clearing of a site's data; and ours
 * (shields put down for a site, sites to forget) in our store.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes,
 *   Sidebar: typeof import("chrome://mosaic/content/modules/Sidebar.sys.mjs").Sidebar,
 *   SessionStore: *,
 *   AsyncShutdown: *,
 *   ContextualIdentityService: *,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  Sidebar: "chrome://mosaic/content/modules/Sidebar.sys.mjs",
  SessionStore: "moz-src:///browser/components/sessionstore/SessionStore.sys.mjs",
  AsyncShutdown: "resource://gre/modules/AsyncShutdown.sys.mjs",
  ContextualIdentityService: "moz-src:///toolkit/components/contextualidentity/ContextualIdentityService.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

// The kinds of permission, as the prompt and the site menu say them (their
// text's ids, in settings.ftl: describe; `icon` is drawn by ui/prompt.js
// and ui/menu.js), and Firefox's name for each. (`blockOnly`: one Firefox
// only ever refuses for good, never allows: a site asking to handle links,
// navigator.registerProtocolHandler, its bar's "Never allow". Undone, it's
// asked again.)
/** @type {Record<string, { label: string, ask: string, icon: string, type: string, blockOnly?: boolean }>} */
export const KINDS = {
  camera: {
    label: "settings-permission-camera",
    ask: "settings-permission-camera-ask",
    icon: "camera",
    type: "camera",
  },
  microphone: {
    label: "settings-permission-microphone",
    ask: "settings-permission-microphone-ask",
    icon: "microphone",
    type: "microphone",
  },
  location: {
    label: "settings-permission-location",
    ask: "settings-permission-location-ask",
    icon: "location",
    type: "geo",
  },
  notifications: {
    label: "settings-permission-notifications",
    ask: "settings-permission-notifications-ask",
    icon: "bell",
    type: "desktop-notification",
  },
  midi: { label: "settings-permission-midi", ask: "settings-permission-midi-ask", icon: "midi", type: "midi" },
  xr: { label: "settings-permission-xr", ask: "settings-permission-xr-ask", icon: "window", type: "xr" },
  autoplay: {
    label: "settings-permission-autoplay",
    ask: "settings-permission-autoplay-ask",
    icon: "play",
    type: "autoplay-media",
  },
  storage: {
    label: "settings-permission-storage",
    ask: "settings-permission-storage-ask",
    icon: "download",
    type: "persistent-storage",
  },
  appLinks: {
    label: "settings-permission-app-links",
    ask: "settings-permission-app-links-ask",
    icon: "open-app",
    type: "register-protocol-handler",
    blockOnly: true,
  },
};
/**
 * Whether `kind` is one Firefox only ever refuses for good, never allows
 * (KINDS' `blockOnly`).
 *
 * @param {string} kind
 * @returns {boolean}
 */
export const isBlockOnly = (kind) => Boolean(KINDS[kind]?.blockOnly);
// Asked about, but not kept as a permission of their own: a screen or window
// to share is chosen each time, and speakers are allowed one by one.
/** @type {Record<string, { label: string, ask: string, icon: string }>} */
const ASKED = {
  screen: { label: "settings-permission-screen", ask: "settings-permission-screen-ask", icon: "screen" },
  speaker: { label: "settings-permission-speaker", ask: "settings-permission-speaker-ask", icon: "speaker" },
};
// Opening a link in another app (mailto:, zoommtg:), as Firefox keeps it.
const APP = "app:";
const APP_TYPE = "open-protocol-handler^";
/**
 * Whether `kind` is opening a link in another app: "app:" and the link's scheme
 * ("app:mailto").
 *
 * @param {string} kind
 * @returns {boolean}
 */
export const isAppKind = (kind) => typeof kind === "string" && kind.startsWith(APP);

/**
 * A kind of permission as it's said: { label, ask, icon }, in the
 * interface's language; null if it isn't one.
 *
 * @param {string} kind
 * @returns {{ label: string, ask: string, icon: string }|null}
 */
export function describe(kind) {
  if (isAppKind(kind)) {
    const scheme = kind.slice(APP.length);
    return {
      label: lazy.L10n.t("settings-permission-app", { scheme }),
      ask: lazy.L10n.t("settings-permission-app-ask", { scheme }),
      icon: "open-app",
    };
  }
  const known = KINDS[kind] ?? ASKED[kind];
  return known ? { ...known, label: lazy.L10n.t(known.label), ask: lazy.L10n.t(known.ask) } : null;
}

/**
 * Our kind for Firefox's permission `type` ("geo": 'location'; an app's links:
 * "app:" and their scheme), or null if it isn't one of ours.
 *
 * @param {string} type
 * @returns {string|null}
 */
const kindOfType = (type) => {
  if (type.startsWith(APP_TYPE)) return APP + type.slice(APP_TYPE.length);
  return Object.entries(KINDS).find(([, k]) => k.type === type)?.[0] ?? null;
};
/**
 * Firefox's name for the permission `kind`; undefined if it isn't a kind that's
 * kept.
 *
 * @param {string} kind
 * @returns {string|undefined}
 */
const typeOfKind = (kind) => (isAppKind(kind) ? APP_TYPE + kind.slice(APP.length) : KINDS[kind]?.type);

/**
 * The origin of a web address (https or http), or null.
 *
 * @param {string} url
 * @returns {string|null}
 */
export function originOf(url) {
  try {
    const u = new URL(url);
    if (u.protocol === "https:" || u.protocol === "http:") return u.origin;
  } catch {}
  return null;
}

/**
 * (`attrs`: the origin attributes of the tab it's for, a sandbox's or a
 * private window's, where Firefox keeps that tab's permissions apart; none:
 * outside them, or as `origin` says.)
 *
 * @param {string} origin
 * @param {OriginAttributesDictionary|null} [attrs=null]
 * @returns {nsIPrincipal} `origin`'s; throws if it isn't one
 */
function principal(origin, attrs = null) {
  if (attrs) return Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI(origin), attrs);
  return Services.scriptSecurityManager.createContentPrincipalFromOrigin(origin);
}

/**
 * A site as the settings page shows it: its host without "www.".
 *
 * @param {string} where an address, an origin, or a host already
 * @returns {string|null} null: an address that can't be read
 */
function shown(where) {
  const text = String(where ?? "");
  try {
    const host = /^[a-z][a-z0-9+.-]*:\/\//i.test(text) ? new URL(text).host : text;
    return host.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/**
 * Our store (Store.sys.mjs), where what's ours of a site's settings is kept.
 *
 * @returns {typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store.instance}
 */
const store = () => lazy.Store.instance;
const ZOOM = "browser.content.full-zoom";
/**
 * A load context to ask Firefox's zoom per site with (not a private window's).
 *
 * @returns {nsILoadContext}
 */
const loadContext = () => Cu.createLoadContext();
/**
 * (Firefox 159 has no Services.contentPrefs2.)
 *
 * @returns {nsIContentPrefService2} Firefox's settings per site (its zoom)
 */
const contentPrefs = () => Cc["@mozilla.org/content-pref/service;1"].getService(Ci.nsIContentPrefService2);
const FORGET = "forgetSites"; // our store's: sites forgotten once none of their tabs is open
const SANDBOXED = "sandboxedSites"; // our store's: { site: 'sandbox' | 'private' }, always opened so
// Our store's: the sites each saved sandbox (Sandboxes.sys.mjs: kept) is for,
// { site: { ids: [a saved sandbox's userContextId, ...] } }: where it's offered,
// as a tab on the site is sandboxed.
const KEPT_SITES = "keptSandboxSites";
const EXTENSIONS_OFF = "extensionsOffSites"; // our store's: sites no extension runs on (setExtensionsOff)
// Firefox's list of the hosts extensions are kept off (its "quarantined
// domains"), each host as it is (a site's hosts are put on it as they're
// opened: watchExtensionsOff); whatever was on it but ours is kept.
const QUARANTINED = "extensions.quarantinedDomains.list";
const COOKIE = "cookie"; // Firefox's permission: allowed, blocked, or kept till the browser closes (ACCESS_SESSION)
/** @type {Record<string, number>} */
const POLICIES = {
  allow: Ci.nsICookiePermission.ACCESS_ALLOW,
  block: Ci.nsICookiePermission.ACCESS_DENY,
  session: Ci.nsICookiePermission.ACCESS_SESSION,
};
const NORMAL = JSON.stringify({ userContextId: 0, privateBrowsingId: 0 }); // (cookies outside sandboxes and private tabs)
const FORGET_AFTER = 1500; // ms after a tab closes or moves on that the sites none's open for are forgotten
const FORGET_MOST = 5000; // ms, at most, that tabs closing or moving on one after another put that off
// The sites always opened in a sandbox or a private tab, kept as Firefox's
// permissions too (as well as in our store, SANDBOXED): a store that had
// to start again empty (its file damaged) doesn't lose them (reconcile).
const SANDBOX_RULES = { sandbox: "mosaic-always-sandbox", private: "mosaic-always-private" };

// What's chosen for a site in a private tab (or one with Tor): kept for its
// sandbox alone, in memory, and gone as it ends (not in our store, where
// it'd outlast it and be every tab's). userContextId -> { id, shields,
// leave, forget, sandbox: Map(site -> what's chosen), seen: the sites to
// forget that have had a tab of it open }.
/**
 * What's chosen for sites in one private tab's sandbox (`id`): of each kind,
 * by site; and `seen`, the sites to forget that have had a tab of it open.
 *
 * @typedef {{ id: number, shields: Map<string, *>, leave: Map<string, *>,
 *   forget: Map<string, *>, sandbox: Map<string, *>, seen: Set<string> }} OwnChoices
 */
/** @typedef {'shields'|'leave'|'forget'|'sandbox'} OwnKind */
/** @type {Map<number, OwnChoices>} */
const privateChoices = new Map();
let watchingSandboxes = false;

/**
 * The private sandbox `attrs` (a tab's) are of, or 0.
 *
 * @param {OriginAttributesDictionary|null} attrs origin attributes
 * @returns {number} its userContextId
 */
function privateSandbox(attrs) {
  const id = Number(attrs?.userContextId) || 0;
  return id && lazy.Sandboxes.of(id)?.private ? id : 0;
}

/**
 * What's chosen of `kind` for `site` in that sandbox; undefined if nothing
 * (or it isn't one).
 *
 * @param {OriginAttributesDictionary|null} attrs a tab's origin attributes
 * @param {OwnKind} kind
 * @param {string} site
 * @returns {boolean|string|null|undefined} a boolean, but for 'sandbox':
 *   'sandbox', 'private' or null
 */
const ownChoice = (attrs, kind, site) => privateChoices.get(privateSandbox(attrs))?.[kind].get(site);

/**
 * `value` chosen of `kind` for `site` in that sandbox alone: its choices,
 * or null if it isn't one (then it's every tab's, as before).
 *
 * @param {OriginAttributesDictionary|null} attrs a tab's origin attributes
 * @param {OwnKind} kind
 * @param {string} site
 * @param {boolean|string|null} value
 * @returns {OwnChoices|null} the sandbox's, as privateChoices has them
 */
function chooseOwn(attrs, kind, site, value) {
  const id = privateSandbox(attrs);
  if (!id) return null;
  if (!watchingSandboxes) {
    watchingSandboxes = true;
    lazy.Sandboxes.onChanged(() => {
      for (const ended of [...privateChoices.keys()].filter((i) => !lazy.Sandboxes.of(i))) privateChoices.delete(ended);
    });
  }
  if (!privateChoices.has(id))
    privateChoices.set(id, {
      id,
      shields: new Map(),
      leave: new Map(),
      forget: new Map(),
      sandbox: new Map(),
      seen: new Set(),
    });
  const own = privateChoices.get(id);
  own[kind].set(site, value);
  return own;
}

/**
 * Firefox's permission putting its tracker blocking down for a site: its
 * own for a private window's.
 *
 * @param {OriginAttributesDictionary|null} attrs a tab's origin attributes
 * @returns {string}
 */
const trackingType = (attrs) => (attrs?.privateBrowsingId ? "trackingprotection-pb" : "trackingprotection");

/**
 * (A private tab's permissions: Firefox's for the session only, never on
 * disk, as the rest of its sandbox.)
 *
 * @param {OriginAttributesDictionary|null} attrs a tab's origin attributes
 * @returns {number} how long a permission set there is kept: Firefox's
 *   EXPIRE_SESSION in a private tab's sandbox, else EXPIRE_NEVER
 */
const expiry = (attrs) => (privateSandbox(attrs) ? Services.perms.EXPIRE_SESSION : Services.perms.EXPIRE_NEVER);

/**
 * Whether a cookie's host (".example.com", "mail.example.com") is `site`'s.
 *
 * @param {string} host
 * @param {string} site a registrable domain, lower case
 * @returns {boolean}
 */
const ofSite = (host, site) => {
  const h = String(host ?? "")
    .replace(/^\./, "")
    .toLowerCase();
  return h === site || h.endsWith(`.${site}`);
};

/**
 * A site as cookies and data are kept for it: the registrable domain of a
 * host as the site menu and the settings page name it ("mail.google.com":
 * "google.com"; an address like 127.0.0.1, itself).
 *
 * @param {string} site
 * @returns {string}
 */
function baseOf(site) {
  try {
    return Services.eTLD.getBaseDomainFromHost(String(site));
  } catch {
    return String(site);
  }
}

/**
 * A web page's site (its registrable domain), as sites are kept; null for
 * anything else.
 *
 * @param {nsIURI|null} uri
 * @returns {string|null}
 */
function siteOfUri(uri) {
  try {
    if (!uri?.schemeIs("https") && !uri?.schemeIs("http")) return null;
    try {
      return Services.eTLD.getBaseDomain(uri);
    } catch {
      return uri.host || null;
    }
  } catch {
    return null;
  }
}

/**
 * What sites are allowed and what they keep, read and changed: for the site
 * menu (window/sites.mjs), the settings page (siteSettings, act), and whatever
 * else asks of a site (the shields, the sandboxes).
 */
export const Sites = {
  /**
   * What's been decided for `origin`: { kind: 'allow' | 'block' }.
   * (`attrs`, here and below: a tab's, for what's kept in its sandbox.)
   *
   * @param {string} origin
   * @param {OriginAttributesDictionary|null} [attrs=null]
   * @returns {Record<string, string>} {} if nothing has, or `origin` isn't one
   */
  of(origin, attrs = null) {
    /** @type {Record<string, string>} */
    const decided = {};
    try {
      for (const perm of Services.perms.getAllForPrincipal(principal(origin, attrs))) {
        const kind = kindOfType(perm.type);
        if (!kind) continue;
        if (perm.capability === Services.perms.ALLOW_ACTION) decided[kind] = "allow";
        else if (perm.capability === Services.perms.DENY_ACTION) decided[kind] = "block";
      }
    } catch {}
    return decided;
  },

  /**
   * What's been decided of `kind` for `origin`: 'allow', 'block', or null
   * (nothing: it's asked).
   *
   * @param {string} origin
   * @param {string} kind
   * @param {OriginAttributesDictionary|null} [attrs=null]
   * @returns {string|null}
   */
  decision(origin, kind, attrs = null) {
    return this.of(origin, attrs)[kind] ?? null;
  },

  /**
   * 'allow' or 'block' from now on, or null: asked again.
   *
   * @param {string} origin
   * @param {string} kind one that isn't kept: nothing's done
   * @param {string|null} decision
   * @param {OriginAttributesDictionary|null} [attrs=null]
   */
  set(origin, kind, decision, attrs = null) {
    const type = typeOfKind(kind);
    if (!type) return;
    const p = principal(origin, attrs);
    if (decision === "allow" || decision === "block") {
      Services.perms.addFromPrincipal(
        p,
        type,
        decision === "allow" ? Services.perms.ALLOW_ACTION : Services.perms.DENY_ACTION,
        expiry(attrs),
      );
    } else {
      Services.perms.removeFromPrincipal(p, type);
    }
    if (kind === "camera" || kind === "microphone") Services.perms.removeFromPrincipal(p, "screen");
  },

  /**
   * Everything decided for `origin` undone: each permission asked again.
   *
   * @param {string} origin
   * @param {OriginAttributesDictionary|null} [attrs=null]
   */
  reset(origin, attrs = null) {
    for (const kind of Object.keys(this.of(origin, attrs))) this.set(origin, kind, null, attrs);
  },

  // ---- Pop-ups (Firefox's popup permission, for the site over https and http) ----

  /**
   * Whether `site` may open pop-ups (as its https address is allowed).
   *
   * @param {string} site its host, as shown
   * @param {OriginAttributesDictionary|null} [attrs=null]
   * @returns {boolean}
   */
  popupsAllowed(site, attrs = null) {
    if (!site) return false;
    try {
      return (
        Services.perms.testPermissionFromPrincipal(principal(`https://${site}`, attrs), "popup") ===
        Services.perms.ALLOW_ACTION
      );
    } catch {
      return false;
    }
  },

  /**
   * `site` allowed to open pop-ups, or no longer (over https and http, with
   * "www." and without); every window's state sent again.
   *
   * @param {string} site its host, as shown
   * @param {boolean} allowed
   * @param {OriginAttributesDictionary|null} [attrs=null]
   */
  allowPopups(site, allowed, attrs = null) {
    for (const origin of [`https://${site}`, `http://${site}`, `https://www.${site}`, `http://www.${site}`]) {
      try {
        if (allowed)
          Services.perms.addFromPrincipal(
            principal(origin, attrs),
            "popup",
            Services.perms.ALLOW_ACTION,
            expiry(attrs),
          );
        else Services.perms.removeFromPrincipal(principal(origin, attrs), "popup");
      } catch {}
    }
    lazy.Mosaic.forEachShell((shell) => shell.sendState());
  },

  // ---- Shields (ours: put down for a site) ----

  /**
   * (`attrs`, here and below: a tab's, as for permissions; in a private
   * tab, what's chosen in its sandbox, else what's chosen for every tab.)
   *
   * @param {string} site
   * @param {OriginAttributesDictionary|null} [attrs=null]
   * @returns {boolean} whether shields are up for `site` (never, where they're
   *   off for every site)
   */
  shieldsUp(site, attrs = null) {
    if (!this.reconciled) this.reconcile();
    if (store().getSetting("shieldsEnabled", true) === false) return false;
    return (
      /** @type {boolean|undefined} */ (ownChoice(attrs, "shields", site)) ??
      !store().getSetting("shieldsDown", []).includes(site)
    );
  },

  /**
   * The sites shields are put up or down for in a private tab's sandbox
   * alone: { site: up }.
   *
   * @param {number} userContextId
   * @returns {Record<string, boolean>}
   */
  ownShields(userContextId) {
    return Object.fromEntries(privateChoices.get(Number(userContextId) || 0)?.shields ?? []);
  },

  /**
   * Shields put up or down for `site`, and Firefox's own tracker blocking with
   * them. In a private tab (`attrs`): for its sandbox alone, till it ends.
   * Otherwise for every tab, kept in our store, and in every container
   * (trackingFollows). Told either way: mosaic-shields-changed.
   *
   * @param {string} site
   * @param {boolean} up
   * @param {OriginAttributesDictionary|null} [attrs=null]
   */
  setShields(site, up, attrs = null) {
    const origins = [`https://${site}`, `http://${site}`];
    const type = trackingType(attrs);
    // (In a private tab: for its sandbox alone, Firefox's tracker blocking
    // too, till it ends.)
    if (chooseOwn(attrs, "shields", site, up)) {
      for (const origin of origins) {
        try {
          if (up) Services.perms.removeFromPrincipal(principal(origin, attrs), type);
          else
            Services.perms.addFromPrincipal(
              principal(origin, attrs),
              type,
              Services.perms.ALLOW_ACTION,
              Services.perms.EXPIRE_SESSION,
            );
        } catch {}
      }
      Services.obs.notifyObservers(null, "mosaic-shields-changed", site);
      return;
    }
    const sites = store()
      .getSetting("shieldsDown", [])
      .filter((/** @type {string} */ s) => s !== site);
    store().setSetting("shieldsDown", up ? sites : [...sites, site]);
    // (Firefox's tracker blocking, put down for the site too: outside
    // sandboxes, in the tab's own if it's in one, and in every container
    // (trackingFollows); put back up in all.)
    if (up) {
      try {
        for (const perm of Services.perms.getAllByTypes(["trackingprotection", "trackingprotection-pb"])) {
          // (Not a private tab's sandbox's, where they're down of its own.)
          if (
            origins.includes(perm.principal?.originNoSuffix) &&
            ownChoice(perm.principal.originAttributes, "shields", site) !== false
          )
            Services.perms.removePermission(perm);
        }
      } catch {}
    }
    for (const origin of up ? [] : origins) {
      try {
        Services.perms.addFromPrincipal(principal(origin), "trackingprotection", Services.perms.ALLOW_ACTION);
        if (attrs?.userContextId || attrs?.privateBrowsingId)
          Services.perms.addFromPrincipal(principal(origin, attrs), type, Services.perms.ALLOW_ACTION);
      } catch {}
    }
    if (!up) this.trackingFollows([site]);
    Services.obs.notifyObservers(null, "mosaic-shields-changed", site);
  },

  /**
   * Firefox's tracker blocking put down for `sites` (shields down for every
   * tab) in each container, a sandbox's or any other, but a private tab's
   * sandbox that's chosen otherwise for one of its own (Firefox keeps a
   * container's permissions apart: permissions.isolateBy.userContext);
   * `ids`: only those containers. For the session: put down again in each
   * as the next starts (reconcile), and in each made meanwhile.
   *
   * @param {string[]} [sites] by default, every site shields are down for
   * @param {Iterable<number>|null} [ids=null] userContextIds; null: every
   *   container there is
   */
  trackingFollows(sites = store().getSetting("shieldsDown", []), ids = null) {
    if (!ids) {
      ids = new Set(lazy.Sandboxes.live.keys());
      try {
        for (const identity of lazy.ContextualIdentityService.getPublicIdentities())
          /** @type {Set<number>} */ (ids).add(identity.userContextId);
      } catch {}
    }
    for (const id of ids) {
      for (const site of sites) {
        if (!id || ownChoice({ userContextId: id }, "shields", site) !== undefined) continue;
        for (const origin of [`https://${site}`, `http://${site}`]) {
          try {
            Services.perms.addFromPrincipal(
              principal(origin, { userContextId: id }),
              "trackingprotection",
              Services.perms.ALLOW_ACTION,
              Services.perms.EXPIRE_SESSION,
            );
          } catch {}
        }
      }
    }
  },

  // ---- Leaving (ours: sites whose "Leave site?" was told not to ask again) ----

  /**
   * Whether `site`'s "Leave site?" was told not to ask again (in a private tab,
   * as chosen in its sandbox, if it was).
   *
   * @param {string} site
   * @param {OriginAttributesDictionary|null} [attrs=null]
   * @returns {boolean}
   */
  leavesQuietly(site, attrs = null) {
    return (
      Boolean(site) && (ownChoice(attrs, "leave", site) ?? store().getSetting("leaveQuietlySites", []).includes(site))
    );
  },

  /**
   * `site`'s "Leave site?" no longer asked (`quiet`), or asked again: kept
   * (chosen in a private tab, for its sandbox alone).
   *
   * @param {string} site
   * @param {boolean} quiet
   * @param {OriginAttributesDictionary|null} [attrs=null]
   */
  setLeavesQuietly(site, quiet, attrs = null) {
    if (chooseOwn(attrs, "leave", site, quiet)) return;
    const sites = store()
      .getSetting("leaveQuietlySites", [])
      .filter((/** @type {string} */ s) => s !== site);
    store().setSetting("leaveQuietlySites", quiet ? [...sites, site] : sites);
  },

  // ---- Zoom (Firefox's, per site) ----

  /**
   * Every site's zoom, as Firefox keeps them: [{ domain, value }] (`value`: 1
   * for 100%). What was found, if they can't all be read.
   *
   * @returns {Promise<{ domain: string|null, value: * }[]>} as Firefox's
   *   content prefs have them; a site's `value` is a number
   */
  zooms() {
    return new Promise((resolve) => {
      /** @type {{ domain: string|null, value: * }[]} */
      const found = [];
      try {
        contentPrefs().getByName(ZOOM, loadContext(), {
          handleResult: (pref) => found.push({ domain: pref.domain, value: pref.value }),
          handleCompletion: () => resolve(found),
          handleError: () => resolve(found),
        });
      } catch {
        resolve(found);
      }
    });
  },

  /**
   * `domain`'s zoom as every site's again (what Firefox kept for it removed).
   * Done whether or not it could be.
   *
   * @param {string} domain
   * @returns {Promise<*>} once it's done
   */
  resetZoom(domain) {
    return new Promise((/** @type {(value?: *) => void} */ resolve) => {
      try {
        contentPrefs().removeByDomainAndName(
          domain,
          ZOOM,
          loadContext(),
          /** @type {*} */ ({
            handleCompletion: resolve,
            handleError: resolve,
          }),
        );
      } catch {
        resolve();
      }
    });
  },

  // ---- Cookies and site data (Firefox's; forgetting when closed: ours) ----

  /**
   * The cookies `site` (a registrable domain) keeps, outside sandboxes and
   * private tabs (theirs go as they end; `attrs`: a tab's, its sandbox's):
   * what's shown of each, and its key, to delete it. `partitionedOn`: the
   * site it was kept for, as an embedded site's cookie is (partitioned),
   * else "".
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @param {OriginAttributesDictionary|null} [attrs=null]
   * @returns {{ key: string, name: string, host: string, path: string,
   *   expires: number, size: number, secure: boolean, httpOnly: boolean,
   *   partitionedOn: string }[]} by host then name (`expires` 0: till the
   *   browser closes)
   */
  cookiesOf(shownSite, attrs = null) {
    const site = baseOf(shownSite);
    const pattern = attrs
      ? JSON.stringify({ userContextId: attrs.userContextId ?? 0, privateBrowsingId: attrs.privateBrowsingId ?? 0 })
      : NORMAL;
    /** @type {nsICookie[]} */
    let cookies = [];
    try {
      cookies = Services.cookies.getCookiesWithOriginAttributes(pattern, site);
    } catch {}
    return cookies
      .filter((c) => ofSite(c.rawHost, site))
      .map((c) => ({
        key: JSON.stringify([c.host, c.name, c.path, c.originAttributes]),
        name: c.name,
        host: c.rawHost,
        path: c.path,
        expires: c.isSession ? 0 : c.expiry,
        size: c.name.length + c.value.length,
        secure: c.isSecure,
        httpOnly: c.isHttpOnly,
        partitionedOn: /^\(https?,([^,)]+)/.exec(c.originAttributes?.partitionKey ?? "")?.[1] ?? "",
      }))
      .sort((a, b) => a.host.localeCompare(b.host) || a.name.localeCompare(b.name));
  },

  /**
   * The cookie with `key` (as cookiesOf gives it) deleted.
   *
   * @param {string} key
   */
  deleteCookie(key) {
    try {
      const [host, name, path, attributes] = JSON.parse(String(key));
      Services.cookies.remove(host, name, path, attributes);
    } catch (error) {
      console.error("Mosaic Browser: deleting a cookie", error);
    }
  },

  /**
   * Every cookie `site` keeps outside sandboxes and private tabs deleted.
   *
   * @param {string} site
   */
  deleteCookies(site) {
    for (const cookie of this.cookiesOf(site)) this.deleteCookie(cookie.key);
  },

  /**
   * Everything `site` keeps cleared: cookies, storage, its cache, and the
   * like (every container's: a sandbox's tabs on it are signed out too;
   * `pattern`: only those it matches, { userContextId }). Its settings
   * (permissions, zoom) stay. { cleared: false } if any of it couldn't be.
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @param {object} [pattern={}] origin attributes
   * @returns {Promise<{ cleared: boolean }>}
   */
  clearData(shownSite, pattern = {}) {
    const site = baseOf(shownSite);
    const flags = Ci.nsIClearDataService.CLEAR_COOKIES_AND_SITE_DATA | Ci.nsIClearDataService.CLEAR_ALL_CACHES;
    return new Promise((resolve) => {
      try {
        Services.clearData.deleteDataFromSite(site, pattern, true, flags, (failed) => resolve({ cleared: !failed }));
      } catch (error) {
        console.error("Mosaic Browser: clearing a site's data", error);
        resolve({ cleared: false });
      }
    });
  },

  /**
   * Cookies for `site`: 'allow' (as every site), 'session' (kept only till
   * the browser closes), 'block' (none kept), or null for as every site is.
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @returns {string|null}
   */
  cookiePolicy(shownSite) {
    const site = baseOf(shownSite);
    try {
      const value = Services.perms.testExactPermissionFromPrincipal(principal(`https://${site}`), COOKIE);
      return Object.entries(POLICIES).find(([, v]) => v === value)?.[0] ?? null;
    } catch {
      return null;
    }
  },

  /**
   * Cookies for `site` from now on: 'session' (kept only till the browser
   * closes) or 'block' (none kept); 'allow', or anything else: as every site's
   * again.
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @param {string} policy
   */
  setCookiePolicy(shownSite, policy) {
    const site = baseOf(shownSite);
    for (const origin of [`https://${site}`, `http://${site}`]) {
      try {
        if (POLICIES[policy] && policy !== "allow")
          Services.perms.addFromPrincipal(principal(origin), COOKIE, POLICIES[policy]);
        else Services.perms.removeFromPrincipal(principal(origin), COOKIE);
      } catch {}
    }
  },

  /**
   * Forgotten once none of its tabs is open (in any window): its data
   * cleared, as with clearData, though its settings stay.
   * (In a private tab: its data in that sandbox alone, once none of the
   * sandbox's tabs is open on it.)
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @param {OriginAttributesDictionary|null} [attrs=null]
   * @returns {boolean} whether it's one that is
   */
  forgets(shownSite, attrs = null) {
    if (!shownSite) return false;
    const site = baseOf(shownSite);
    return ownChoice(attrs, "forget", site) ?? store().getSetting(FORGET, []).includes(site);
  },

  /**
   * Whether the site is forgotten once none of its tabs is open (`forget`),
   * kept: chosen in a private tab, for its sandbox alone. (One a tab's open on
   * now is noted as seen open, so it's forgotten when that closes.)
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @param {boolean} forget
   * @param {OriginAttributesDictionary|null} [attrs=null]
   */
  setForgets(shownSite, forget, attrs = null) {
    const site = baseOf(shownSite);
    const own = chooseOwn(attrs, "forget", site, forget);
    if (own) {
      if (forget && this.openSites(own.id).has(site)) own.seen.add(site);
      return;
    }
    const sites = store()
      .getSetting(FORGET, [])
      .filter((/** @type {string} */ s) => s !== site);
    store().setSetting(FORGET, forget ? [...sites, site] : sites);
    if (forget && this.openSites().has(site)) this.seenOpen.add(site);
  },

  /**
   * Always opened in a sandbox ('sandbox': sign-ins of its own, wiped as it
   * closes) or a private tab ('private'), or null: as any site. A page of it
   * opened outside one is opened in one instead (Sandboxes.sys.mjs). (One
   * chosen in a private tab is its sandbox's alone, and goes with it.)
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @param {OriginAttributesDictionary|null} [attrs=null]
   * @returns {string|null}
   */
  sandboxRule(shownSite, attrs = null) {
    if (!this.reconciled) this.reconcile();
    const own = ownChoice(attrs, "sandbox", baseOf(shownSite));
    const kind = own !== undefined ? own : store().getSetting(SANDBOXED, {})?.[baseOf(shownSite)];
    return kind === "sandbox" || kind === "private" ? kind : null;
  },

  /**
   * The site always opened in a sandbox ('sandbox') or a private tab
   * ('private') from now on, or (anything else) as any site again: kept in our
   * store, and as Firefox's permission too (keepSandboxRule). Chosen in a
   * private tab: its sandbox's alone.
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @param {string|null} kind
   * @param {OriginAttributesDictionary|null} [attrs=null]
   */
  setSandboxRule(shownSite, kind, attrs = null) {
    if (chooseOwn(attrs, "sandbox", baseOf(shownSite), kind === "sandbox" || kind === "private" ? kind : null)) return;
    const rules = { ...store().getSetting(SANDBOXED, {}) };
    if (kind === "sandbox" || kind === "private") rules[baseOf(shownSite)] = kind;
    else delete rules[baseOf(shownSite)];
    store().setSetting(SANDBOXED, rules);
    this.keepSandboxRule(baseOf(shownSite), rules[baseOf(shownSite)] ?? null);
  },

  // ---- Extensions kept off a site ----

  /**
   * Whether no extension runs on the site (its pages and frames, any of its
   * hosts), but those let run on restricted sites (Extensions.sys.mjs).
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @returns {boolean}
   */
  extensionsOff(shownSite) {
    if (!shownSite) return false;
    return store().getSetting(EXTENSIONS_OFF, []).includes(baseOf(shownSite));
  },

  /**
   * Extensions kept off the site (`off`), or let on it again: kept in our
   * store, and Firefox's list of hosts made to match (syncExtensionsOff).
   * For every tab, private or not. Its pages already open keep what's in
   * them till they load again.
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @param {boolean} off
   */
  setExtensionsOff(shownSite, off) {
    const site = baseOf(shownSite);
    const sites = store()
      .getSetting(EXTENSIONS_OFF, [])
      .filter((/** @type {string} */ s) => s !== site);
    store().setSetting(EXTENSIONS_OFF, off ? [...sites, site] : sites);
    this.syncExtensionsOff([shownSite]);
  },

  /**
   * Firefox's list of hosts extensions are kept off, made to match the sites
   * kept off: for each, its own host and its www, `more` hosts of it (one
   * just opened), and those of it on the list already; none of a site that
   * isn't (any more). Hosts on it that aren't of a site of ours (Firefox's
   * own list, or a policy's) are left as they are.
   *
   * @param {string[]} [more=[]] hosts to put on it, if they're of a site kept
   *   off
   * @returns {boolean} whether the list changed
   */
  syncExtensionsOff(more = []) {
    const sites = new Set(store().getSetting(EXTENSIONS_OFF, []));
    const kept = this.keptOffHosts ?? new Set();
    const listed = Services.prefs
      .getStringPref(QUARANTINED, "")
      .split(",")
      .map((h) => h.trim().toLowerCase())
      .filter(Boolean);
    const theirs = listed.filter((h) => !kept.has(h));
    const ours = new Set();
    const keep = (/** @type {string} */ host) => {
      const h = String(host ?? "")
        .toLowerCase()
        .replace(/\.$/, "");
      if (h && sites.has(baseOf(h))) ours.add(h);
    };
    for (const site of sites) {
      keep(site);
      keep(`www.${site}`);
    }
    for (const h of [...kept, ...more]) keep(h);
    this.keptOffHosts = ours;
    const next = [...new Set([...theirs.filter((h) => !ours.has(h)), ...ours])].join(",");
    if (next === listed.join(",")) return false;
    // (Recorded first: its own observer, Firefox's lists in every process,
    // reads the pref as it's set.)
    store().setSetting("extensionsOffHosts", [...ours]);
    Services.prefs.setStringPref(QUARANTINED, next);
    return true;
  },

  /**
   * As the browser starts: the hosts of the sites kept off that were put on
   * Firefox's list before (ours, not anyone else's: from our store), and
   * every page or frame about to load, a redirect's too, watched for a host of
   * one that isn't on it yet, which is put there before the page gets to its
   * process (where extensions' content scripts would go into it).
   */
  watchExtensionsOff() {
    if (this.watchingExtensionsOff) return;
    this.watchingExtensionsOff = true;
    this.keptOffHosts = new Set(store().getSetting("extensionsOffHosts", []));
    this.syncExtensionsOff();
    const { TYPE_DOCUMENT, TYPE_SUBDOCUMENT } = Ci.nsIContentPolicy;
    Services.obs.addObserver((subject) => {
      if (!this.keptOffHosts?.size && !store().getSetting(EXTENSIONS_OFF, []).length) return;
      try {
        const channel = subject.QueryInterface(Ci.nsIChannel);
        const type = channel.loadInfo?.externalContentPolicyType;
        if (type !== TYPE_DOCUMENT && type !== TYPE_SUBDOCUMENT) return;
        const host = channel.URI?.host?.toLowerCase();
        if (!host || this.keptOffHosts.has(host) || !this.extensionsOff(host)) return;
        this.syncExtensionsOff([host]);
      } catch {}
    }, "http-on-opening-request");
  },

  /**
   * The saved sandboxes, for Settings: each with the sites it's for.
   *
   * @returns {Array<{ id: number, name: string, color: string, sites:
   *   string[] }>} `id`: its userContextId
   */
  keptSandboxes() {
    return lazy.Sandboxes.kept().map((k) => ({
      id: k.userContextId,
      name: k.name,
      color: k.color,
      sites: this.keptSitesOf(k.userContextId),
    }));
  },

  /**
   * What our store keeps of the saved sandboxes' sites (KEPT_SITES), each
   * site's ids as numbers.
   *
   * @returns {Record<string, { ids: number[] }>}
   */
  keptSites() {
    const all = store().getSetting(KEPT_SITES, {}) ?? {};
    return Object.fromEntries(
      Object.entries(all).map(([site, entry]) => [
        site,
        { ids: Array.isArray(entry?.ids) ? entry.ids.map(Number).filter(Boolean) : [] },
      ]),
    );
  },

  /**
   * The saved sandboxes that are for a site (those there still are).
   *
   * @param {string} shownSite the site, or a host of it as shown
   * @returns {ReturnType<typeof import("./Sandboxes.sys.mjs").Sandboxes.kept>}
   */
  keptFor(shownSite) {
    const ids = this.keptSites()[baseOf(shownSite)]?.ids ?? [];
    return ids.length ? lazy.Sandboxes.kept().filter((k) => ids.includes(k.userContextId)) : [];
  },

  /**
   * The sites a saved sandbox is for, by name.
   *
   * @param {number} userContextId the sandbox's
   * @returns {string[]}
   */
  keptSitesOf(userContextId) {
    const id = Number(userContextId);
    return Object.entries(this.keptSites())
      .filter(([, entry]) => entry.ids.includes(id))
      .map(([site]) => site)
      .sort();
  },

  /**
   * A saved sandbox is for a site from now on: offered as a tab on the site
   * is sandboxed.
   *
   * @param {number} userContextId the sandbox's
   * @param {string} shownSite the site, or a host of it as shown
   */
  addKeptSite(userContextId, shownSite) {
    const site = baseOf(shownSite);
    const id = Number(userContextId);
    if (!site || !lazy.Sandboxes.keptOf(id)) return;
    const all = this.keptSites();
    if (all[site]?.ids.includes(id)) return;
    all[site] = { ids: [...(all[site]?.ids ?? []), id] };
    store().setSetting(KEPT_SITES, all);
  },

  /**
   * A saved sandbox is gone (deleted): it's for no site any more.
   *
   * @param {number} userContextId the sandbox's
   */
  keptGone(userContextId) {
    const id = Number(userContextId);
    const all = this.keptSites();
    let changed = false;
    for (const [site, entry] of Object.entries(all)) {
      if (!entry.ids.includes(id)) continue;
      entry.ids = entry.ids.filter((other) => other !== id);
      if (!entry.ids.length) delete all[site];
      changed = true;
    }
    if (changed) store().setSetting(KEPT_SITES, all);
  },

  /**
   * `site`'s rule ('sandbox' or 'private', or null) kept as Firefox's
   * permission as well (SANDBOX_RULES).
   *
   * @param {string} site
   * @param {string|null} kind
   */
  keepSandboxRule(site, kind) {
    try {
      const p = principal(`https://${site}`);
      for (const [k, type] of Object.entries(SANDBOX_RULES)) {
        if (k !== kind) Services.perms.removeFromPrincipal(p, type);
        else if (Services.perms.testExactPermissionFromPrincipal(p, type) !== Services.perms.ALLOW_ACTION)
          Services.perms.addFromPrincipal(p, type, Services.perms.ALLOW_ACTION);
      }
    } catch {}
  },

  // Once a session, as it's first asked (our store read): what Firefox's
  // permissions keep and what our store does made to agree again, where a
  // store that had to start again empty (its file damaged) would have them
  // differ. The sites always opened in a sandbox or a private tab put back
  // in the store from their permissions (SANDBOX_RULES), and those not kept
  // so yet made permissions too; and Firefox's tracker blocking, left down
  // for a site our shields are up on, put back up: as the site menu and
  // Settings say it is.
  reconciled: false,
  /**
   * What our store keeps and what Firefox's permissions do made to agree again
   * (what, and why: said above `reconciled`). Once a session: nothing a second
   * time, nor while our store's file can't be read yet (then it's tried when
   * next asked).
   */
  reconcile() {
    // (Not while our store can't be read yet: it'd look empty.)
    if (this.reconciled || (store().data && store().unread)) return;
    this.reconciled = true;
    try {
      const rules = { ...store().getSetting(SANDBOXED, {}) };
      let restored = false;
      for (const [kind, type] of Object.entries(SANDBOX_RULES)) {
        for (const perm of Services.perms.getAllByTypes([type])) {
          const site = perm.principal?.host;
          if (!site || perm.principal.originSuffix || rules[site]) continue;
          rules[site] = kind;
          restored = true;
        }
      }
      if (restored) store().setSetting(SANDBOXED, rules);
      for (const [site, kind] of Object.entries(rules)) this.keepSandboxRule(site, kind);
    } catch (error) {
      console.error("Mosaic Browser: sites always opened in a sandbox", error);
    }
    try {
      const down = store().getSetting("shieldsDown", []);
      for (const perm of Services.perms.getAllByTypes(["trackingprotection", "trackingprotection-pb"])) {
        // (Not a private tab's sandbox's own, for the session: Sites.setShields.)
        if (perm.expireType === Services.perms.EXPIRE_SESSION || down.includes(perm.principal?.host)) continue;
        Services.perms.removePermission(perm);
      }
      this.trackingFollows(down);
      Services.obs.addObserver((/** @type {*} */ subject) => {
        const id = subject?.wrappedJSObject?.userContextId;
        if (id) this.trackingFollows(undefined, [id]);
      }, "contextual-identity-created");
    } catch (error) {
      console.error("Mosaic Browser: Firefox's tracker blocking", error);
    }
  },

  /**
   * The rule for a page at `uri` (an nsIURI), if its site has one.
   *
   * @param {nsIURI} uri
   * @returns {string|null} 'sandbox', 'private', or null
   */
  sandboxRuleForUri(uri) {
    const site = siteOfUri(uri);
    return site ? this.sandboxRule(site) : null;
  },

  seenOpen: new Set(), // sites to forget that have had a tab open, this session
  forgetTimer: /** @type {number|null} */ (null),
  forgetBy: /** @type {number|null} */ (null), // when the forgetting put off must be done by (FORGET_MOST)
  quitWatched: false,
  // The hosts of ours on Firefox's list of those extensions are kept off (syncExtensionsOff); null: not read yet.
  keptOffHosts: /** @type {Set<string>|null} */ (null),
  watchingExtensionsOff: false,

  /**
   * Each browser window's tabs watched (Mosaic.onWindow): one closing, or
   * its page moving on to another site, may leave a site to forget with
   * none open. (A page arriving is noted at once, however soon it's gone
   * again; one only changing its address within itself, pushState or its
   * #, is the same page.) And the browser quitting: forgetOnQuit.
   *
   * @param {MosaicWindow} window a browser window
   */
  watch(window) {
    window.gBrowser?.addTabsProgressListener({
      onLocationChange: (browser, progress, _request, location, flags) => {
        if (!progress?.isTopLevel || flags & Ci.nsIWebProgressListener.LOCATION_CHANGE_SAME_DOCUMENT) return;
        this.noteOpen(location, Number(browser?.getAttribute("usercontextid")) || 0);
        this.forgetSoon();
      },
    });
    window.gBrowser?.tabContainer.addEventListener("TabClose", () => this.forgetSoon());
    window.addEventListener("unload", () => this.forgetSoon(), { once: true });
    if (!this.quitWatched) {
      this.quitWatched = true;
      Services.obs.addObserver(() => this.forgetOnQuit(), "quit-application-granted");
      // (A tab's page passed through on its way, a redirect: its cookies
      // set as it answered, so it's seen open too, though it never showed.)
      Services.obs.addObserver((subject) => {
        if (!store().getSetting(FORGET, []).length && !privateChoices.size) return;
        try {
          const channel = subject.QueryInterface(Ci.nsIHttpChannel);
          if (channel.loadInfo?.externalContentPolicyType !== Ci.nsIContentPolicy.TYPE_DOCUMENT) return;
          if (channel.responseStatus < 300 || channel.responseStatus >= 400) return;
          this.noteOpen(channel.URI, channel.loadInfo.originAttributes?.userContextId ?? 0);
        } catch {}
      }, "http-on-examine-response");
    }
  },

  /**
   * A page at `uri` opened in a tab (in container `userContextId`): its
   * site seen open, if it's one to forget there.
   *
   * @param {nsIURI} uri
   * @param {number} [userContextId=0]
   */
  noteOpen(uri, userContextId = 0) {
    const site = siteOfUri(uri);
    if (!site) return;
    const own = privateChoices.get(privateSandbox({ userContextId }));
    if (own?.forget.get(site)) own.seen.add(site);
    if (!own?.forget.has(site) && store().getSetting(FORGET, []).includes(site)) this.seenOpen.add(site);
  },

  /**
   * The sites to forget that have no tab open now, forgotten shortly
   * (forgetClosed, FORGET_AFTER from now): tabs closing or moving on one after
   * another put it off, FORGET_MOST at most. Nothing where there's no site to
   * forget.
   */
  forgetSoon() {
    if (
      !store().getSetting(FORGET, []).length &&
      ![...privateChoices.values()].some((own) => [...own.forget.values()].includes(true))
    )
      return;
    lazy.clearTimeout(this.forgetTimer);
    this.forgetBy ??= Date.now() + FORGET_MOST;
    this.forgetTimer = lazy.setTimeout(
      () => {
        this.forgetBy = null;
        this.forgetClosed().catch((error) => console.error("Mosaic Browser: forgetting sites", error));
      },
      Math.max(0, Math.min(FORGET_AFTER, this.forgetBy - Date.now())),
    );
  },

  /**
   * Quitting, its tabs not to be brought back as it next starts: the sites
   * to forget forgotten before the profile's closed, not left on disk till
   * then. (Brought back, those its tabs will be open on stay, as the
   * session's kept says, the last window closed already maybe; the rest
   * seen this session go now, any from before as it starts.)
   */
  forgetOnQuit() {
    let restoring = true;
    try {
      restoring = lazy.SessionStore.willAutoRestore;
    } catch {}
    const forget = store().getSetting(FORGET, []);
    // (Brought back: those seen open this session that no tab brought back
    // is open on, gone now, not left on disk till it starts again.)
    const restored = restoring ? this.restoredSites() : null;
    const sites = !restoring
      ? forget
      : restored
        ? [...this.seenOpen].filter((site) => forget.includes(site) && !restored.has(site))
        : [];
    if (!sites.length) return;
    const jars = [...this.jars()];
    try {
      lazy.AsyncShutdown.profileChangeTeardown.addBlocker(
        "Mosaic Browser: sites forgotten as the browser closes",
        async () => {
          for (const site of sites) for (const id of jars) await this.clearData(site, { userContextId: id });
        },
      );
    } catch (error) {
      console.error("Mosaic Browser: forgetting sites", error);
    }
  },

  /**
   * The sites the tabs to be brought back are on (each one's page as it
   * was left), as the session's kept to be; null if that can't be told.
   *
   * @returns {Set<string>|null}
   */
  restoredSites() {
    try {
      const state = JSON.parse(lazy.SessionStore.getBrowserState());
      const sites = new Set();
      for (const window of state.windows ?? []) {
        for (const tab of window.tabs ?? []) {
          const entries = tab.entries ?? [];
          const entry = entries[Math.min(entries.length, tab.index ?? entries.length) - 1];
          for (const url of [entry?.url, tab.userTypedValue]) {
            try {
              const site = url && siteOfUri(Services.io.newURI(url));
              if (site) sites.add(site);
            } catch {}
          }
        }
      }
      return sites;
    } catch (error) {
      console.error("Mosaic Browser: the session to be brought back", error);
      return null;
    }
  },

  /**
   * The containers a site's data is cleared in: outside them (0), and each
   * container (sandboxes among them), but a pinned site's own sign-ins
   * (Sidebar.sys.mjs), which the user keeps apart on purpose.
   *
   * @returns {Set<number>} userContextIds
   */
  jars() {
    const ids = new Set([0, ...lazy.Sandboxes.live.keys()]);
    try {
      for (const identity of lazy.ContextualIdentityService.getPublicIdentities()) ids.add(identity.userContextId);
    } catch {}
    try {
      for (const site of lazy.Sidebar.sites()) if (site.sandbox) ids.delete(site.sandbox);
    } catch {}
    return ids;
  },

  /**
   * The sites a tab's open for, in every window, each with the containers
   * it's open in (0: outside them); `userContextId`: only a tab in that one.
   *
   * @param {number|null} [userContextId=null]
   * @returns {Map<string, Set<number>>} site -> userContextIds
   */
  openSites(userContextId = null) {
    const open = new Map();
    const ours = [lazy.Mosaic.ERROR_URL, lazy.Mosaic.BLOCKED_URL];
    for (const window of Services.wm.getEnumerator("navigator:browser")) {
      for (const browser of window.gBrowser?.browsers ?? []) {
        if (userContextId !== null && (Number(browser.getAttribute("usercontextid")) || 0) !== userContextId) continue;
        let uri = browser.currentURI;
        // (A page that failed, was stopped or crashed, ours saying so in its
        // place, or one in reader view: still open for the site it's of.)
        const spec = uri?.spec ?? "";
        if (spec.startsWith("about:reader?") || ours.includes(spec.split(/[?#]/)[0])) {
          try {
            uri = Services.io.newURI(new URL(spec).searchParams.get("url"));
          } catch {}
        }
        const site = siteOfUri(uri);
        if (!site) continue;
        if (!open.has(site)) open.set(site, new Set());
        open.get(site).add(Number(browser.getAttribute("usercontextid")) || 0);
      }
    }
    return open;
  },

  /**
   * The sites to forget that had a tab open, and have none now, forgotten.
   * `all`: every one with none open (as the browser starts: from before).
   * (Outside sandboxes; and in each container (jars), but where a tab's
   * still open on it, a sandbox's say, which keeps its own, and in a
   * private tab's sandbox that's said to keep it.)
   *
   * @param {object} [options]
   * @param {boolean} [options.all=false]
   */
  async forgetClosed({ all = false } = {}) {
    const open = this.openSites();
    for (const site of store().getSetting(FORGET, [])) {
      const openIn = open.get(site) ?? new Set();
      if (openIn.has(0)) {
        this.seenOpen.add(site);
        continue;
      }
      if (!all && !this.seenOpen.has(site)) continue;
      this.seenOpen.delete(site);
      const keeping = [...privateChoices.values()].filter((own) => own.forget.get(site) === false).map((own) => own.id);
      for (const id of this.jars()) {
        if (!openIn.has(id) && !keeping.includes(id)) await this.clearData(site, { userContextId: id });
      }
    }
    // A private tab's sandbox's own, once none of its tabs is open on it.
    for (const own of [...privateChoices.values()]) {
      const openThere = this.openSites(own.id);
      for (const [site, forget] of own.forget) {
        if (!forget) continue;
        if (openThere.has(site)) own.seen.add(site);
        else if (own.seen.delete(site)) await this.clearData(site, { userContextId: own.id });
      }
    }
  },

  // ---- The settings page's site settings ----

  /**
   * Something decided for a site, as the settings page lists it: what it's
   * kept under (`key`), its label and value; a permission's also has `kind`,
   * `icon`, `app` and `blockOnly`.
   *
   * @typedef {{ type: string, key: string, [field: string]: * }} SiteItem
   */

  /**
   * Every site something's been decided for, grouped by the site as it's
   * shown, each item with what it's kept under (`key`), to change it there.
   *
   * @returns {Promise<{ site: string, items: SiteItem[] }[]>} by site
   */
  async siteSettings() {
    if (!this.reconciled) this.reconcile();
    /** @type {Map<string, SiteItem[]>} */
    const sites = new Map();
    const add = (/** @type {*} */ where, /** @type {SiteItem} */ item) => {
      const site = shown(where);
      if (!site) return;
      if (!sites.has(site)) sites.set(site, []);
      if (!sites.get(site).some((i) => i.type === item.type && i.kind === item.kind)) sites.get(site).push(item);
    };
    // (In this order: shields, pop-ups, leaving, then permissions and
    // zoom.)
    for (const site of store().getSetting("shieldsDown", []))
      add(site, {
        type: "shields",
        key: site,
        label: lazy.L10n.t("settings-site-shields-label"),
        value: false,
        rank: -3,
      });
    for (const site of store().getSetting("leaveQuietlySites", []))
      add(site, { type: "leave", key: site, label: lazy.L10n.t("settings-site-leave-name"), value: false, rank: -1 });
    for (const site of store().getSetting(FORGET, []))
      add(site, {
        type: "forget",
        key: site,
        label: lazy.L10n.t("settings-site-forget-summary"),
        value: true,
        rank: -0.5,
      });
    for (const [site, kind] of Object.entries(store().getSetting(SANDBOXED, {}) ?? {}))
      add(site, {
        type: "sandbox",
        key: site,
        label: lazy.L10n.t("settings-site-sandbox-summary"),
        value: kind,
        rank: -0.9,
      });
    for (const site of store().getSetting(EXTENSIONS_OFF, []))
      add(site, {
        type: "extensions",
        key: site,
        label: lazy.L10n.t("settings-site-extensions-summary"),
        value: true,
        rank: -0.8,
      });
    const order = Object.keys(KINDS);
    const rank = (/** @type {string} */ kind) => (order.includes(kind) ? order.indexOf(kind) : order.length);
    try {
      for (const perm of Services.perms.all) {
        const origin = perm.principal?.origin;
        if (!originOf(origin)) continue;
        if (perm.type === "popup" && perm.capability === Services.perms.ALLOW_ACTION) {
          add(origin, {
            type: "popups",
            key: shown(origin),
            label: lazy.L10n.t("settings-site-popups-name"),
            value: true,
            rank: -2,
          });
          continue;
        }
        if (perm.type === COOKIE) {
          const policy = Object.entries(POLICIES).find(([, v]) => v === perm.capability)?.[0];
          if (policy && policy !== "allow")
            add(origin, {
              type: "cookies",
              key: shown(origin),
              label: lazy.L10n.t("settings-site-cookies-name"),
              value: policy,
              rank: -0.7,
            });
          continue;
        }
        const kind = kindOfType(perm.type);
        const d = kind && describe(kind);
        if (!d || (perm.capability !== Services.perms.ALLOW_ACTION && perm.capability !== Services.perms.DENY_ACTION))
          continue;
        add(origin, {
          type: "permission",
          key: origin,
          kind,
          label: d.label,
          icon: d.icon,
          app: isAppKind(kind),
          blockOnly: isBlockOnly(kind),
          value: perm.capability === Services.perms.ALLOW_ACTION ? "allow" : "block",
          rank: rank(kind),
        });
      }
    } catch {}
    for (const { domain, value } of await this.zooms()) {
      if (domain && typeof value === "number")
        add(domain, {
          type: "zoom",
          key: domain,
          label: lazy.L10n.t("settings-site-zoom-name"),
          value: Math.round(value * 100),
          rank: order.length + 1,
        });
    }
    return [...sites.entries()]
      .map(([site, items]) => ({
        site,
        items: items.sort((a, b) => (a.rank ?? 0) - (b.rank ?? 0)).map(({ rank, ...item }) => item),
      }))
      .sort((a, b) => a.site.localeCompare(b.site));
  },

  /**
   * What the settings page asks to be done for a site.
   *
   * @param {string} type 'site-shields', 'site-cookie-list' and the like; any
   *   other: nothing's done
   * @param {{ key?: string, value?: *, kind?: string, site?: string }} a what
   *   it's for: { key, value }, with `kind` for a permission; or { site }
   * @returns {Promise<*>} a site's cookies for 'site-cookie-list', { cleared }
   *   for 'site-clear-data'; else nothing
   */
  async act(type, a) {
    switch (type) {
      case "site-shields":
        return this.setShields(String(a.key), a.value === true);
      case "site-popups":
        return this.allowPopups(String(a.key), a.value === true);
      case "site-leave":
        return this.setLeavesQuietly(String(a.key), a.value !== true);
      case "site-permission":
        return this.set(String(a.key), String(a.kind), a.value === "allow" || a.value === "block" ? a.value : null);
      case "site-zoom":
        return this.resetZoom(String(a.key));
      case "site-cookies":
        return this.setCookiePolicy(String(a.key), String(a.value));
      case "site-forget":
        return this.setForgets(String(a.key), a.value === true);
      case "site-sandbox":
        return this.setSandboxRule(String(a.key), String(a.value));
      case "site-extensions":
        return this.setExtensionsOff(String(a.key), a.value === true);
      // A site's cookies, listed; one deleted, or all; everything it keeps cleared.
      case "site-cookie-list":
        return this.cookiesOf(String(a.site));
      case "site-cookie-delete":
        return this.deleteCookie(String(a.key));
      case "site-cookies-delete":
        return this.deleteCookies(String(a.site));
      case "site-clear-data":
        return this.clearData(String(a.site));
      case "site-reset": {
        const group = (await this.siteSettings()).find((g) => g.site === a.site);
        for (const item of group?.items ?? []) {
          if (item.type === "shields") this.setShields(item.key, true);
          if (item.type === "popups") this.allowPopups(item.key, false);
          if (item.type === "leave") this.setLeavesQuietly(item.key, false);
          if (item.type === "cookies") this.setCookiePolicy(item.key, "allow");
          if (item.type === "forget") this.setForgets(item.key, false);
          if (item.type === "sandbox") this.setSandboxRule(item.key, null);
          if (item.type === "extensions") this.setExtensionsOff(item.key, false);
          if (item.type === "permission") this.set(item.key, item.kind, null);
          if (item.type === "zoom") await this.resetZoom(item.key);
        }
        return undefined;
      }
    }
    return undefined;
  },
};
