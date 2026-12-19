// @ts-check
/**
 * @file
 * Phishing and malware protection, like Chrome's Safe Browsing: pages from
 * sites known for
 * phishing (pretending to be a bank, a mail sign-in...) or for spreading
 * malware are stopped before they load, and a warning page comes up instead
 * (pages/blocked.html), from where the user can go back or, knowing better,
 * go on to that site anyway (for this session). Anything else from those
 * addresses (frames, scripts, downloads) is just stopped.
 *
 * The lists are malware-filter's (gitlab.com/malware-filter), built from
 * OpenPhish, PhishTank and IPThreat (phishing-filter, CC BY-SA 4.0) and
 * abuse.ch's URLhaus (urlhaus-filter, the "online" one: what's still up, CC0).
 * They're fetched in the background, kept in the profile, and fetched again
 * every 12 hours, as they're updated. Nothing about the pages visited is sent
 * anywhere: they're checked here, against the lists.
 *
 * Each list is in uBlock Origin's form: a site per line (it and everything
 * under it), or "||host/path^$all" for pages under a site that's otherwise
 * fine (a form on a free host, a file on a file-sharing site).
 *
 * And Google Safe Browsing's lists too, unless turned off (Settings >
 * Privacy and security): Firefox's own Safe Browsing, its lists of hashes
 * kept in the profile and fetched through our proxy
 * (mosaic-browser/proxy/safebrowsing), which adds the API key and is
 * all Google sees of who's asking. A page whose address matches the start
 * of a hash is checked with that start alone. Firefox checks only the pages
 * that go in the address bar (and where they redirect), as Google asks
 * (Google's lists for downloads aren't given to a key like ours:
 * firefox-branding.js); its blocked page becomes our warning page
 * (pages.mjs: showClassified).
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

/**
 * One of the lists: what it warns of and its file's name; and, once it's
 * been read or fetched, its text (null once the maps are made of it: it's
 * on disk), when it was fetched (ms; 0: never) and how many entries it has.
 *
 * @typedef {{ threat: string, file: string, text?: string|null,
 *   fetchedAt?: number, entries?: number }} ThreatList
 */

/** @type {ThreatList[]} */
const LISTS = [
  { threat: "phishing", file: "phishing-filter.txt" },
  { threat: "malware", file: "urlhaus-filter-online.txt" },
];
const MIRRORS = [
  "https://malware-filter.gitlab.io/malware-filter/",
  "https://malware-filter.pages.dev/",
  "https://curbengh.github.io/malware-filter/",
];
const REFRESH = 12 * 60 * 60 * 1000; // ms: as often as the lists are updated
const RETRY = 30 * 60 * 1000; // ms: after a fetch that didn't work
const FETCH_TIMEOUT = 30 * 1000; // ms
const MAX_LIST = 32 * 1024 * 1024; // bytes: more than a list could be
// A list as fetched must have a fair number of sites in it, and no fewer
// than half as many as last time (unless two mirrors have it so): a mirror
// answering with an emptied list (by mistake, or to turn the protection off)
// leaves the last good one in place.
const MIN_ENTRIES = 100;
const SHRINK_LIMIT = 0.5;
const SHRUNK_ALIKE = 0.05; // (two mirrors' smaller lists this near in size are the same list: fetchFromMirrors)
// In a "||host/path^" rule, what "^" stands for: the end, or any character
// that isn't part of a word in an address.
const SEPARATOR = /[^\w\-.%]/;
const IP = /^(\d+\.){3}\d+$|:/; // (no sites under an address)
// Firefox's Safe Browsing (Google's lists), each part: pages, and
// downloads' addresses.
const GOOGLE_PREFS = [
  "browser.safebrowsing.phishing.enabled",
  "browser.safebrowsing.malware.enabled",
  "browser.safebrowsing.downloads.enabled",
];
// Sites Firefox's Safe Browsing doesn't check (allow): kept as Firefox's
// default, never written to the profile, so they're for this session alone.
const SKIPPED = "urlclassifier.skipHostnames";

/**
 * The text at `url`, fetched as nobody in particular (no cookies or the
 * like): null if it isn't there, or is MAX_LIST or more. Stopped, not just
 * given up on, past FETCH_TIMEOUT or MAX_LIST.
 *
 * @param {string} url
 * @returns {Promise<string|null>}
 */
async function fetchList(url) {
  const controller = new AbortController();
  const timer = lazy.setTimeout(() => controller.abort(), FETCH_TIMEOUT);
  try {
    const response = await fetch(url, {
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
    });
    if (!response.ok || Number(response.headers.get("content-length")) >= MAX_LIST) return null;
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    const parts = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size >= MAX_LIST) return null;
      parts.push(decoder.decode(value, { stream: true }));
    }
    parts.push(decoder.decode());
    return parts.join("");
  } finally {
    lazy.clearTimeout(timer);
    controller.abort();
  }
}

const EVERYDAY = "0"; // (contextKey: an everyday tab's)

/**
 * The lists as they're kept, fetched and looked up, and the sites the user
 * chose to go on to anyway. There's one for the browser
 * (SafeBrowsing.instance).
 */
class SafeBrowsingImpl {
  /**
   * Nothing loaded yet (start does that): its folder in the profile, the lists'
   * maps empty, nothing chosen to go on to.
   */
  constructor() {
    this.dir = PathUtils.join(PathUtils.profileDir, "safe-browsing");
    this.sites = new Map(); // host → threat: the site and everything under it
    this.pages = new Map(); // host → Map(address → threat): addresses on it ("host/path...")
    // Where (contextKey) → hosts the user chose to go on to there (this
    // session): one chosen in a private or Tor tab counts in its sandbox
    // alone, and goes with it (forget).
    this.allowed = new Map();
    this.timer = null;
  }

  /** Loads what's kept, then keeps it up to date. */
  async start() {
    await Promise.all(LISTS.map((list) => this.loadKept(list)));
    await this.rebuild();
    this.refreshDue();
  }

  /**
   * Where `list`'s copy is kept in the profile.
   *
   * @param {ThreatList} list one of LISTS
   * @returns {string} the file's path
   */
  keptPath(list) {
    return PathUtils.join(this.dir, list.file);
  }

  /**
   * `list`'s kept copy read: its text, when it was fetched (the file's date)
   * and how many sites and pages it has, put on `list`. Empty, and due at once,
   * if there's none.
   *
   * @param {ThreatList} list one of LISTS
   */
  async loadKept(list) {
    try {
      list.text = await IOUtils.readUTF8(this.keptPath(list));
      list.fetchedAt = (await IOUtils.stat(this.keptPath(list))).lastModified;
      list.entries = entriesIn(list.text);
    } catch {
      list.text = "";
      list.fetchedAt = 0;
      list.entries = 0;
    }
  }

  /**
   * Fetches the lists that are older than REFRESH, then comes back when the
   * next one will be.
   */
  async refreshDue() {
    lazy.clearTimeout(this.timer);
    let failed = false;
    let changed = false;
    for (const list of LISTS) {
      if (Date.now() - list.fetchedAt < REFRESH) continue;
      const text = await this.fetchFromMirrors(list.file, list.entries);
      if (text === null) {
        failed = true;
        continue;
      }
      list.text = text;
      list.entries = entriesIn(text);
      list.fetchedAt = Date.now();
      changed = true;
      try {
        await IOUtils.makeDirectory(this.dir, { ignoreExisting: true });
        await IOUtils.writeUTF8(this.keptPath(list), text);
      } catch {}
    }
    if (changed) await this.rebuild();
    const next = Math.min(...LISTS.map((list) => list.fetchedAt + REFRESH)) - Date.now();
    this.timer = lazy.setTimeout(() => this.refreshDue(), Math.max(failed ? RETRY : 60 * 1000, next));
  }

  /**
   * `before`: how many sites it had last time. (One much smaller than that
   * is taken only if another mirror has it as small too: the list really
   * has shrunk, as one does when a takedown empties much of it, and isn't
   * one mirror's mistake.)
   *
   * @param {string} file the list's file name, the same on every mirror
   * @param {number} [before=0]
   * @returns {Promise<string|null>} the list's text; null: no mirror gave one
   *   that can be taken
   */
  async fetchFromMirrors(file, before = 0) {
    let shrunk = 0; // how many sites a much smaller one had, from a mirror before
    for (const mirror of MIRRORS) {
      try {
        const text = await fetchList(mirror + file);
        // (A list starts with its title; anything else is an error page.)
        if (typeof text !== "string" || text.length >= MAX_LIST || !/^! Title:/m.test(text.slice(0, 500))) continue;
        const entries = entriesIn(text);
        if (entries < MIN_ENTRIES) continue;
        if (entries >= before * SHRINK_LIMIT) return text;
        if (shrunk && Math.abs(entries - shrunk) <= shrunk * SHRUNK_ALIKE) return text;
        shrunk ||= entries;
      } catch {}
    }
    return null;
  }

  /**
   * The lists as they're looked up: the sites (every page on them) and the
   * pages, from every list's text: one not fetched just now (not due yet,
   * or its fetch failed or was refused) read again from its kept copy, the
   * last good one, as each list's text is let go once it's in the maps.
   */
  async rebuild() {
    for (const list of LISTS) {
      if (list.text != null) continue;
      try {
        list.text = await IOUtils.readUTF8(this.keptPath(list));
      } catch {
        list.text = "";
      }
    }
    const sites = new Map();
    const pages = new Map();
    for (const list of LISTS) {
      for (let line of (list.text ?? "").split("\n")) {
        line = line.trim();
        if (!line || line[0] === "!" || line[0] === "#") continue;
        if (!line.startsWith("||")) {
          if (/^[a-z0-9.\-:[\]]+$/i.test(line)) sites.set(line.toLowerCase(), list.threat);
          continue;
        }
        const rule = line
          .slice(2)
          .replace(/\$all$/, "")
          .replace(/\^$/, "")
          .replace(/&amp;/g, "&");
        const slash = rule.indexOf("/");
        const host = (slash === -1 ? rule : rule.slice(0, slash)).toLowerCase();
        if (!host) continue;
        if (slash === -1) {
          sites.set(host, list.threat);
          continue;
        }
        if (!pages.has(host)) pages.set(host, new Map());
        pages.get(host).set(host + normalPath(rule.slice(slash)), list.threat);
      }
      list.text = null; // (it's on disk; the maps are what's used)
    }
    this.sites = sites;
    this.pages = pages;
  }

  /**
   * What's known about `url`: 'phishing', 'malware', or null (nothing, or the
   * user chose to go on to its site, where `context` is: contextKey).
   *
   * @param {string} url
   * @param {string} [context=EVERYDAY]
   * @returns {'phishing'|'malware'|null}
   */
  check(url, context = EVERYDAY) {
    let u;
    try {
      u = new URL(url);
    } catch {
      return null;
    }
    if (!WEB_SCHEMES.has(u.protocol)) return null;
    const host = normalHost(u.hostname);
    if (this.allowed.get(context)?.has(host)) return null;
    // The host, then each site it's under ("a.b.example.com", "b.example.com",
    // "example.com"; not the top-level domain alone).
    const rest = normalPath(u.pathname + u.search);
    for (let at = host; at;) {
      const threat = this.sites.get(at);
      if (threat) return threat;
      const rules = this.pages.get(at);
      if (rules) {
        // Each beginning of the address that a rule could be: up to a "^"
        // (see SEPARATOR) or just after a "/".
        const address = at + rest;
        for (let i = at.length + 1; i <= address.length; i++) {
          if (i < address.length && address[i - 1] !== "/" && !SEPARATOR.test(address[i])) continue;
          const t = rules.get(address.slice(0, i));
          if (t) return t;
        }
      }
      const dot = at.indexOf(".");
      if (dot === -1 || at.indexOf(".", dot + 1) === -1 || IP.test(at)) break;
      at = at.slice(dot + 1);
    }
    return null;
  }

  /**
   * Where a request or tab is, for the user's choices to go on: the
   * userContextId of its container (everyday's 0, or a sandbox's), and
   * whether it's in one of Firefox's own private windows.
   *
   * @param {number} [userContextId=0]
   * @param {boolean} [isPrivate=false]
   * @returns {string}
   */
  contextKey(userContextId = 0, isPrivate = false) {
    return `${Number(userContextId) || 0}${isPrivate ? "p" : ""}`;
  }

  /**
   * The user chose to go on to `url`'s site anyway, where `context` is: past
   * Google's lists too, which Firefox skips for every tab alike, so only for
   * an everyday tab (elsewhere the page is loaded past them once:
   * window/pages.mjs, leaveWarning).
   *
   * @param {string} url
   * @param {string} [context=EVERYDAY] as contextKey gives it
   */
  allow(url, context = EVERYDAY) {
    let host;
    try {
      host = normalHost(new URL(url).hostname);
    } catch {
      return;
    }
    if (!this.allowed.has(context)) this.allowed.set(context, new Set());
    this.allowed.get(context).add(host);
    if (context !== EVERYDAY) return;
    const skipped = Services.prefs.getCharPref(SKIPPED, "").split(",").filter(Boolean);
    if (!skipped.includes(host)) Services.prefs.getDefaultBranch("").setCharPref(SKIPPED, [...skipped, host].join(","));
  }

  /**
   * A sandbox (or the last of Firefox's private windows) ended: what was
   * chosen there goes.
   *
   * @param {string} context as contextKey gives it
   */
  forget(context) {
    this.allowed.delete(context);
  }

  /**
   * What's known of its list in `file`, for Settings (Shields.state): how
   * many sites and pages it has, and when it was fetched.
   *
   * @param {string} file the list's file name
   * @returns {{ rules?: number, updatedAt?: number, checkedAt?: number }} times
   *   in ms (0: never fetched); empty if there's no such list
   */
  listInfo(file) {
    const list = LISTS.find((l) => l.file === file);
    return list ? { rules: list.entries ?? 0, updatedAt: list.fetchedAt ?? 0, checkedAt: list.fetchedAt ?? 0 } : {};
  }

  /**
   * Whether Google's lists are checked too.
   *
   * @returns {boolean}
   */
  google() {
    return Services.prefs.getBoolPref(GOOGLE_PREFS[0], true) && Services.prefs.getBoolPref(GOOGLE_PREFS[1], true);
  }

  /**
   * Google's lists checked too, or not: every part of Firefox's Safe Browsing
   * (pages, and downloads' addresses) turned on or off.
   *
   * @param {boolean} on
   */
  setGoogle(on) {
    for (const pref of GOOGLE_PREFS) Services.prefs.setBoolPref(pref, on);
  }
}

/**
 * How many sites and pages a list has: each once, and only what one could
 * be (a name with a dot in it, or an address), not lines of anything else.
 *
 * @param {string} text the list as fetched
 * @returns {number}
 */
function entriesIn(text) {
  const seen = new Set();
  for (let line of String(text ?? "").split("\n")) {
    line = line.trim().toLowerCase();
    if (!line || line[0] === "!" || line[0] === "#") continue;
    const host = line.startsWith("||") ? line.slice(2).split(/[/^$]/)[0] : line;
    if (/^([a-z0-9-]+\.)+[a-z0-9-]+$/.test(host) || /^\[?[0-9a-f:.]+\]?$/.test(host)) seen.add(line);
  }
  return seen.size;
}

// Addresses are compared as a server would take them, so that writing one
// differently doesn't get it past the lists: WebSocket addresses as the web
// addresses they are; a host without the dot it may end in ("evil.example."
// is "evil.example"); a path with its doubled slashes made single, its
// harmless escapes ("%2E" for ".") undone, and its case ignored (many
// servers ignore it too). Rules are put the same way.
const WEB_SCHEMES = new Set(["https:", "http:", "wss:", "ws:"]);
/**
 * A host as it's compared: in lower case, without the dot it may end in.
 *
 * @param {string} hostname
 * @returns {string}
 */
const normalHost = (hostname) => hostname.toLowerCase().replace(/\.+$/, "");
/**
 * A path (with what follows it) as it's compared: its harmless escapes undone,
 * its doubled slashes made single, in lower case.
 *
 * @param {string} path
 * @returns {string}
 */
function normalPath(path) {
  return path
    .replace(/%([0-9a-f]{2})/gi, (escape, hex) => {
      const c = String.fromCharCode(parseInt(hex, 16));
      return /[A-Za-z0-9\-._~]/.test(c) ? c : escape.toUpperCase();
    })
    .replace(/\/{2,}/g, "/")
    .toLowerCase();
}

let instance = /** @type {SafeBrowsingImpl|null} */ (null);

/**
 * What the rest of the browser reaches the protection through: `instance`, the
 * one SafeBrowsingImpl.
 */
export const SafeBrowsing = {
  /**
   * The one there is, made the first time it's asked for.
   *
   * @type {SafeBrowsingImpl}
   */
  get instance() {
    instance ??= new SafeBrowsingImpl();
    return instance;
  },
};
