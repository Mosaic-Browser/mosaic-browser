// @ts-check
/**
 * @file
 * Site icons for the new tab page's shortcuts, saved splits and suggestions
 * (for sites rather than tabs: a tab's own icon is Firefox's,
 * gBrowser.getIcon). A site's icon is a large one where it has one, so it's
 * sharp on a tile: the large icon Firefox kept from visiting it (its favicons
 * database keeps a site's apple-touch-icon too); or else the largest the
 * site itself offers (its page's apple-touch-icon and sized icons, its web
 * app manifest's icons, /apple-touch-icon.png), as Bonjourr's "Website
 * favicon" finds them; or failing those, its small favicon (Firefox's, or
 * /favicon.ico). Everything's fetched with nothing of the user's (no
 * cookies, no referrer), from the site itself: no icon service. Nothing on
 * this computer or its network (a router, a printer...) is asked, not even
 * by a redirect, unless it's the site itself (mayFetch), nor a site on the
 * safe browsing lists; and a name that's out on the internet when checked
 * and here when connected to is refused as it connects (fetchBytes). Raster
 * pictures only. Decoded only in the decoder's
 * sandboxed process (Decoder.sys.mjs), and kept as the PNG made from it (no
 * larger than WANTED), as a data: address, in memory, and told to whoever's waiting (onChange) once it's there; the new
 * tab page keeps those of its own sites for the next start (Home:
 * home.siteIcons). A site only suggested (keptFor) gets the icon Firefox kept,
 * if any: it isn't asked.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Decoder: typeof import("chrome://mosaic/content/modules/Decoder.sys.mjs").Decoder,
 *   NetUtil: *,
 *   PlacesUtils: *,
 *   SafeBrowsing: typeof import("chrome://mosaic/content/modules/SafeBrowsing.sys.mjs").SafeBrowsing,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Decoder: "chrome://mosaic/content/modules/Decoder.sys.mjs",
  NetUtil: "resource://gre/modules/NetUtil.sys.mjs",
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
  SafeBrowsing: "chrome://mosaic/content/modules/SafeBrowsing.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const MAX_BYTES = 256 * 1024; // the most a site's icon may be
const MAX_PAGE_BYTES = 1024 * 1024; // of a site's page, read for its icons (they're in its head: a longer page's first so much)
const MAX_MANIFEST_BYTES = 128 * 1024;
const FETCH_TIMEOUT = 8000; // ms
const MAX_KEPT = 500; // sites whose icons are kept in memory
const LARGE = 96; // px across: large enough to be sharp on a tile
const WANTED = 192; // px: the size looked for (the smallest at least this, else the largest)
const MOST_TAG = 8192; // characters: a <link> tag longer isn't one of a page's icons
const MAX_TRIED = 6; // of a site's own icons, fetched in turn until a large one
const RASTER = /^image\/(png|jpeg|webp|gif|x-icon|vnd\.microsoft\.icon|bmp)$/;

/**
 * A web address's origin (the site its icons are kept for), or null.
 *
 * @param {string} url
 * @returns {string|null} null for what isn't an http or https address
 */
export function originOf(url) {
  try {
    const { origin, protocol } = new URL(url);
    return protocol === "https:" || protocol === "http:" ? origin : null;
  } catch {
    return null;
  }
}

/**
 * An icon as it's shown: a PNG made from it in the decoder's process, as a
 * data: address; or null if it couldn't be.
 *
 * @param {object} icon
 * @param {string} icon.type its MIME type
 * @param {Uint8Array} icon.bytes
 * @returns {Promise<string|null>}
 */
function safe({ type, bytes }) {
  return lazy.Decoder.instance.dataUrl(bytes, type, { box: WANTED });
}

/**
 * How good a size is (lower first): at least WANTED, the smaller the
 * better; below it, the larger the better; unknown last.
 *
 * @param {number} size px across; 0: unknown
 * @returns {number}
 */
export function rank(size) {
  if (!size) return 1e6;
  return size >= WANTED ? size - WANTED : 1e5 - size;
}

/**
 * The px across a sizes attribute says ("180x180", "16x16 32x32"): its
 * largest; 0 if none.
 * (Each a word at a time, anchored: a page's long run of digits can't make
 * it slow.)
 *
 * @param {string} sizes
 * @returns {number}
 */
export function sizeOf(sizes) {
  let largest = 0;
  for (const word of String(sizes ?? "")
    .slice(0, 200)
    .split(/\s+/)) {
    const m = /^(\d{1,5})x\d{1,5}$/i.exec(word);
    if (m) largest = Math.max(largest, Number(m[1]));
  }
  return largest;
}

/**
 * An attribute's value in an HTML tag, as written ('' if it hasn't it).
 * (Read once through, not by a pattern tried from every place in it: a
 * page's tag can be long, and written to make one slow.)
 *
 * @param {string} tag from its "<" to its ">"
 * @param {string} name the attribute's, in any case
 * @returns {string}
 */
export function attr(tag, name) {
  const s = String(tag ?? "");
  const want = String(name).toLowerCase();
  const space = (/** @type {string} */ c) => c === " " || c === "\t" || c === "\n" || c === "\r" || c === "\f";
  let i = 1;
  while (i < s.length && !space(s[i]) && s[i] !== ">") i++; // (past the tag's name)
  while (i < s.length && s[i] !== ">") {
    if (space(s[i]) || s[i] === "/") {
      i++;
      continue;
    }
    const start = i;
    while (i < s.length && !space(s[i]) && s[i] !== "=" && s[i] !== ">" && s[i] !== "/") i++;
    const key = s.slice(start, i).toLowerCase();
    while (i < s.length && space(s[i])) i++;
    let value = null;
    if (s[i] === "=") {
      i++;
      while (i < s.length && space(s[i])) i++;
      const quote = s[i];
      if (quote === '"' || quote === "'") {
        const end = s.indexOf(quote, i + 1);
        value = s.slice(i + 1, end === -1 ? s.length : end);
        i = end === -1 ? s.length : end + 1;
      } else {
        const from = i;
        while (i < s.length && !space(s[i]) && s[i] !== ">") i++;
        value = s.slice(from, i);
      }
    }
    if (key === want && value !== null) return value.replace(/&amp;/g, "&").trim();
    if (i === start) i++;
  }
  return "";
}

/**
 * The <link> tags in `head`, each as written (one far too long left out),
 * found in one pass through it.
 *
 * @param {string} head HTML
 * @returns {string[]}
 */
function linkTags(head) {
  const tags = [];
  const lower = head.toLowerCase();
  for (let at = lower.indexOf("<link"); at !== -1; at = lower.indexOf("<link", at)) {
    if (/[a-z0-9_-]/.test(lower[at + 5] ?? "")) {
      at += 5;
      continue;
    }
    const close = lower.indexOf(">", at);
    if (close === -1) break;
    if (close - at <= MOST_TAG) tags.push(head.slice(at, close + 1));
    at = close + 1;
  }
  return tags;
}

/**
 * `href` against `base`, if it's a web address (https or http).
 *
 * @param {string} href
 * @param {string} base the address of the page it's in
 * @returns {string|null} null if it isn't one
 */
function absolute(href, base) {
  if (!href) return null;
  try {
    const url = new URL(href, base);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

/**
 * Whether an IP address (as text) is this computer's or its network's:
 * loopback, private, link-local, shared (100.64/10) or unspecified.
 *
 * @param {string} ip IPv4 or IPv6, in brackets or not
 * @returns {boolean}
 */
function localAddress(ip) {
  let address = String(ip)
    .toLowerCase()
    .replace(/^\[|\]$/g, "");
  // (An IPv4 address in IPv6: ::ffff:127.0.0.1, or ::ffff:7f00:1.)
  const mapped = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(address);
  if (mapped) {
    const [high, low] = [parseInt(mapped[1], 16), parseInt(mapped[2], 16)];
    address = `${high >> 8}.${high & 255}.${low >> 8}.${low & 255}`;
  }
  const v4 = /^(?:::ffff:)?(\d+)\.(\d+)\.\d+\.\d+$/.exec(address);
  if (v4) {
    const [a, b] = [Number(v4[1]), Number(v4[2])];
    return (
      a === 0 ||
      a === 10 ||
      a === 127 ||
      (a === 100 && b >= 64 && b < 128) ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b < 32) ||
      (a === 192 && b === 168)
    );
  }
  return address === "::" || address === "::1" || /^f[cd]/.test(address) || /^fe[89ab]/.test(address);
}

/**
 * The addresses a name has ([] if it can't be looked up).
 *
 * @param {string} host
 * @returns {Promise<string[]>} IP addresses, as text
 */
function addressesOf(host) {
  return new Promise((resolve) => {
    const listener = {
      QueryInterface: ChromeUtils.generateQI(["nsIDNSListener"]),
      /**
       * @param {nsICancelable} request
       * @param {nsIDNSAddrRecord} record an address record, once asked to be one
       * @param {nsresult} status
       */
      onLookupComplete(request, record, status) {
        const addresses = [];
        if (Components.isSuccessCode(status)) {
          record.QueryInterface(Ci.nsIDNSAddrRecord);
          while (record.hasMore()) addresses.push(record.getNextAddrAsString());
        }
        resolve(addresses);
      },
    };
    try {
      Services.dns.asyncResolve(
        host,
        Ci.nsIDNSService.RESOLVE_TYPE_DEFAULT,
        0,
        null,
        listener,
        Services.tm.mainThread,
        {},
      );
    } catch {
      resolve([]);
    }
  });
}

/**
 * Whether `url` may be fetched for `site`'s icons: anything on the site
 * itself; elsewhere, nothing on this computer or its network (a site's
 * page can't have the browser ask those for it: Firefox would ask the user
 * before the page itself could).
 *
 * @param {string} url
 * @param {string} site its origin
 * @returns {Promise<boolean>} false too for what isn't an http or https address
 */
export async function mayFetch(url, site) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (!/^https?:$/.test(parsed.protocol)) return false;
  if (parsed.hostname === URL.parse(site)?.hostname) return true;
  const host = parsed.hostname.replace(/^\[|\]$/g, "");
  if (/^[\d.]+$/.test(host) || host.includes(":")) return !localAddress(host);
  if (!host.includes(".") || /(^|\.)(localhost|local|home\.arpa|internal|lan)$/i.test(host)) return false;
  // (Through a proxy, it's the proxy that finds where a name is.)
  if ([1, 2].includes(Services.prefs.getIntPref("network.proxy.type", 0))) return true;
  return !(await addressesOf(host)).some(localAddress);
}

/**
 * Why `url` may not be fetched for `site`: 'unsafe' (it's on the safe
 * browsing lists), 'blocked' (mayFetch), or null.
 *
 * @param {string} url
 * @param {string} site its origin
 * @returns {Promise<string|null>}
 */
async function refused(url, site) {
  if (lazy.SafeBrowsing.instance.check(url)) return "unsafe";
  return (await mayFetch(url, site)) ? null : "blocked";
}

/**
 * What fetchBytes answers: what came, or why nothing did.
 *
 * @typedef {{ bytes?: Uint8Array, url?: string, type?: string, failed?:
 *   string, status?: number }} Fetched
 */

/**
 * A fetch for `site` (its icons; or a background picture: Home) with
 * nothing of the user's (no cookies, no referrer), given up after `timeout`
 * ms: its body (up to `max` bytes; with `partial`, its first `max` bytes if
 * it's longer), its address after any redirects, and its type: { bytes,
 * url, type }. Or why not: { failed: 'unsafe' (on the safe browsing lists),
 * 'blocked' (somewhere not to be asked), 'status' (and `status`, the HTTP
 * status), 'big', 'slow' or 'failed' }. Each redirect is checked as the
 * address was (refused), and one that turns out, as it's connected to, to
 * be on this computer or its network after all isn't asked ('failed').
 *
 * @param {string} url
 * @param {number} max bytes
 * @param {string} site its origin
 * @param {object} [options]
 * @param {boolean} [options.partial=false]
 * @param {number} [options.timeout=FETCH_TIMEOUT] ms
 * @param {boolean} [options.store=true] false: neither taken from Firefox's
 *   cache nor kept in it (a private tab's media artwork: Media.sys.mjs)
 * @returns {Promise<Fetched>} `type`: its content type, lowercase, without
 *   parameters ('' if not said)
 */
export async function fetchBytes(url, max, site, { partial = false, timeout = FETCH_TIMEOUT, store = true } = {}) {
  const no = await refused(url, site);
  if (no) return { failed: no };
  /** @type {string|null} */
  let failed = null;
  let answered = 0; // (its HTTP status, if it failed)
  // (What mayFetch found out on the internet may be this computer's or its
  // network's by the time it's connected to: a name answered differently
  // the second time it's looked up. So each request not to the site itself
  // is marked as asked for from the internet, and Firefox's own check as
  // it connects (local network access) refuses one that ends up here,
  // before anything's sent. No one's principal asks for it: the browser's
  // own would be let through.)
  const marked = (/** @type {nsIChannel} */ request) => {
    request.loadInfo.parentIpAddressSpace =
      URL.parse(request.URI.spec)?.hostname === URL.parse(site)?.hostname
        ? Ci.nsILoadInfo.Unknown
        : Ci.nsILoadInfo.Public;
    return request;
  };
  let channel = marked(
    lazy.NetUtil.newChannel({
      uri: url,
      loadUsingSystemPrincipal: true,
      triggeringPrincipal: Services.scriptSecurityManager.createNullPrincipal({}),
    }),
  );
  channel.loadFlags |= Ci.nsIRequest.LOAD_ANONYMOUS;
  if (!store) channel.loadFlags |= Ci.nsIRequest.INHIBIT_CACHING | Ci.nsIRequest.LOAD_BYPASS_CACHE;
  channel.notificationCallbacks = /** @type {nsIInterfaceRequestor & nsIChannelEventSink} */ ({
    QueryInterface: ChromeUtils.generateQI(["nsIInterfaceRequestor", "nsIChannelEventSink"]),
    /** @param {nsID} iid */
    getInterface(iid) {
      if (iid.equals(Ci.nsIChannelEventSink)) return this;
      throw Components.Exception("", Cr.NS_ERROR_NO_INTERFACE);
    },
    /**
     * @param {nsIChannel} from
     * @param {nsIChannel} to
     * @param {number} flags
     * @param {nsIAsyncVerifyRedirectCallback} callback
     */
    asyncOnChannelRedirect(from, to, flags, callback) {
      refused(to.URI.spec, site).then((why) => {
        if (why) failed = why;
        else channel = marked(to);
        callback.onRedirectVerifyCallback(why ? Cr.NS_ERROR_ABORT : Cr.NS_OK);
      });
    },
  });
  const timer = lazy.setTimeout(() => {
    failed ??= "slow";
    channel.cancel(Cr.NS_BINDING_ABORTED);
  }, timeout);
  try {
    return await new Promise((resolve) => {
      /** @type {Uint8Array[]} */
      const chunks = [];
      let size = 0;
      let type = "";
      let cut = false; // (`partial`: the rest not read)
      channel.asyncOpen({
        QueryInterface: ChromeUtils.generateQI(["nsIStreamListener", "nsIRequestObserver"]),
        /** @param {nsIRequest} request */
        onStartRequest(request) {
          try {
            const http = request.QueryInterface(Ci.nsIHttpChannel);
            if (!http.requestSucceeded) {
              failed = "status";
              answered = http.responseStatus;
              return request.cancel(Cr.NS_BINDING_ABORTED);
            }
            if (http.contentLength > max && !partial) {
              failed = "big";
              return request.cancel(Cr.NS_BINDING_ABORTED);
            }
            type = http.getResponseHeader("content-type");
          } catch {}
          return undefined;
        },
        /**
         * @param {nsIRequest} request
         * @param {nsIInputStream} stream
         * @param {number} offset
         * @param {number} count
         */
        onDataAvailable(request, stream, offset, count) {
          const chunk = new Uint8Array(lazy.NetUtil.readInputStream(stream, count));
          if (cut || failed) return;
          if (size + count <= max) {
            size += count;
            chunks.push(chunk);
            return;
          }
          if (partial) {
            chunks.push(chunk.subarray(0, max - size));
            size = max;
            cut = true;
          } else failed = "big";
          request.cancel(Cr.NS_BINDING_ABORTED);
        },
        /**
         * @param {nsIRequest} request
         * @param {nsresult} status
         */
        onStopRequest(request, status) {
          if (!cut && (failed || !Components.isSuccessCode(status) || !size))
            return resolve({ failed: failed ?? "failed", status: answered });
          const bytes = new Uint8Array(size);
          let at = 0;
          for (const chunk of chunks) {
            bytes.set(chunk, at);
            at += chunk.length;
          }
          return resolve({
            bytes,
            url: request.QueryInterface(Ci.nsIChannel).URI.spec,
            type: type.split(";")[0].trim().toLowerCase(),
          });
        },
      });
    });
  } finally {
    lazy.clearTimeout(timer);
  }
}

/**
 * (`partial`: a page's first `max` bytes, its head, if it's longer.)
 *
 * @param {string} url
 * @param {number} max bytes
 * @param {RegExp} type what its content type must match, if it says one
 * @param {string} site the site it's fetched for (fetchBytes)
 * @param {object} [options]
 * @param {boolean} [options.partial=false]
 * @returns {Promise<{ text: string, url: string }|null>} its text (read as
 *   UTF-8) and its address after any redirects; null if it couldn't be fetched,
 *   or is of another type
 */
async function fetchText(url, max, type, site, { partial = false } = {}) {
  const got = await fetchBytes(url, max, site, { partial });
  if (!got.bytes || (got.type && !type.test(got.type))) return null;
  return { text: new TextDecoder().decode(got.bytes), url: got.url };
}

/**
 * A picture to use as an icon: { type, bytes, width } (width: px across,
 * for a PNG, as its header says; else null), or null.
 *
 * @param {string} url
 * @param {string} site the site it's fetched for (fetchBytes)
 * @returns {Promise<{ type: string, bytes: Uint8Array, width: number|null
 *   }|null>} null if it couldn't be fetched, is over MAX_BYTES, or isn't a raster
 *   picture
 */
async function fetchIcon(url, site) {
  const got = await fetchBytes(url, MAX_BYTES, site);
  if (!got.bytes) return null;
  const b = got.bytes;
  const png = b.length > 24 && b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  const type = png ? "image/png" : got.type || "image/x-icon";
  if (!RASTER.test(type)) return null;
  return { type, bytes: b, width: png ? new DataView(b.buffer, b.byteOffset).getUint32(16) : null };
}

/**
 * A web app manifest's icons, as { url, size }: those for any use (not
 * only masked, or in one colour), raster ones.
 *
 * @param {string} url the manifest's
 * @param {string} site the site it's fetched for (fetchBytes)
 * @returns {Promise<{ url: string, size: number }[]>} [] if it couldn't be
 *   fetched; fails if it isn't JSON
 */
async function manifestIcons(url, site) {
  const got = await fetchText(url, MAX_MANIFEST_BYTES, /json|manifest/, site);
  if (!got) return [];
  const manifest = JSON.parse(got.text);
  /** @type {*[]} */
  const icons = Array.isArray(manifest?.icons) ? manifest.icons : [];
  return icons
    .filter((i) => typeof i?.src === "string" && !/svg/i.test(String(i.type ?? "")) && !/\.svg(\?|$)/i.test(i.src))
    .filter((i) => !i.purpose || String(i.purpose).split(/\s+/).includes("any"))
    .map((i) => ({ url: absolute(i.src, got.url), size: sizeOf(i.sizes) }))
    .filter((i) => i.url);
}

/**
 * The icons a page's head offers, as { url, size } (size 0: not said),
 * with those of the manifest it links (its first, as browsers read: not
 * one fetched after another for as many as it lists).
 *
 * @param {string} html the page, or its start
 * @param {string} base the page's address
 * @param {(href: string) => Promise<{ url: string, size: number }[]>}
 *   readManifest what reads the manifest's icons, given its address
 * @returns {Promise<{ url: string, size: number }[]>} as the page lists them
 */
export async function pageIcons(html, base, readManifest) {
  const end = html.search(/<\/head>/i);
  const head = end > 0 ? html.slice(0, end) : html;
  const found = [];
  let manifest = false;
  for (const tag of linkTags(head)) {
    const rel = attr(tag, "rel").toLowerCase().split(/\s+/);
    const href = absolute(attr(tag, "href"), base);
    if (!href) continue;
    if (rel.includes("manifest")) {
      if (manifest) continue;
      manifest = true;
      found.push(...(await readManifest(href).catch(/** @returns {{ url: string, size: number }[]} */ () => [])));
    } else if (rel.includes("apple-touch-icon") || rel.includes("apple-touch-icon-precomposed")) {
      found.push({ url: href, size: sizeOf(attr(tag, "sizes")) || 180 });
    } else if (rel.includes("icon") && !/svg/i.test(attr(tag, "type")) && !/\.svg(\?|$)/i.test(href)) {
      found.push({ url: href, size: sizeOf(attr(tag, "sizes")) });
    }
  }
  return found;
}

/**
 * Sites' icons, kept in memory by site: found the first time each is asked for,
 * and whoever's listening told as it comes. There's one for the whole browser
 * (`Icons.instance`).
 */
class IconsImpl {
  /** No icons yet, nor anyone listening. */
  constructor() {
    this.icons = new Map(); // site -> data: address, or null (none to be had)
    this.fetching = new Map(); // site -> promise
    this.kept = new Map(); // site -> Firefox's icon for it (keptFor), as a data: address, or null
    this.listeners = new Set();
    this.generation = 0; // (one more each time they're forgotten: what was being looked for before isn't kept)
  }

  /**
   * The icon for `url`'s site, if it's here now (else it's fetched, and
   * whoever's listening is told when it's come).
   *
   * @param {string} url
   * @returns {string|null} a data: address; null until it's here, if the site
   *   has none, or if `url` isn't a web address
   */
  forSite(url) {
    const site = originOf(url);
    if (!site) return null;
    if (this.icons.has(site)) return this.icons.get(site);
    this.fetch(site);
    return null;
  }

  /**
   * The icon Firefox kept for `url`'s site from visiting it, if it's here
   * now (else it's looked up, and whoever's listening is told): for a site
   * only suggested, which isn't asked for one (it's not the user's own).
   *
   * @param {string} url
   * @returns {string|null} a data: address; null until it's here, or if Firefox
   *   kept none
   */
  keptFor(url) {
    const site = originOf(url);
    if (!site) return null;
    if (this.icons.get(site)) return this.icons.get(site);
    if (this.kept.has(site)) return this.kept.get(site);
    if (this.kept.size >= MAX_KEPT) this.kept.delete(this.kept.keys().next().value);
    this.kept.set(site, null);
    const generation = this.generation;
    this.favicon(site).then(async (icon) => {
      const made = icon && (await safe(icon));
      if (!made || !this.kept.has(site) || generation !== this.generation) return;
      this.kept.set(site, made);
      for (const callback of [...this.listeners]) callback(site);
    });
    return null;
  }

  /**
   * History cleared (settings): those kept say where you've been.
   * (Those being looked for aren't kept as they come; the new tab pages
   * are told, so they stop suggesting the sites.)
   */
  forget() {
    this.generation++;
    this.icons.clear();
    this.kept.clear();
    this.fetching.clear();
    for (const callback of [...this.listeners]) callback(null);
  }

  /**
   * `callback(site)` each time a site's icon has come (`site`: its origin), and
   * `callback(null)` when they're all forgotten. Answers what stops it being
   * told.
   *
   * @param {(site: string|null) => void} callback
   * @returns {Function} call it to stop listening
   */
  onChange(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * `site`'s icon found (find) and kept, once for all who ask meanwhile; the
   * listeners are told if it has one. One with none to be had is kept as null,
   * and not looked for again. Nothing's kept if the icons were forgotten
   * meanwhile.
   *
   * @param {string} site its origin
   * @returns {Promise<string|null>} the icon, a data: address; or null
   */
  fetch(site) {
    if (this.fetching.has(site)) return this.fetching.get(site);
    const generation = this.generation;
    const task = this.find(site)
      .catch(/** @returns {null} */ () => null)
      .then((icon) => {
        if (generation !== this.generation) return null;
        this.fetching.delete(site);
        if (this.icons.size >= MAX_KEPT) this.icons.delete(this.icons.keys().next().value);
        this.icons.set(site, icon);
        if (icon) for (const callback of [...this.listeners]) callback(site);
        return icon;
      });
    this.fetching.set(site, task);
    return task;
  }

  /**
   * Firefox's icon for `site`, the largest it kept: { type, bytes, width },
   * or null.
   *
   * @param {string} site its origin
   * @returns {Promise<{ type: string, bytes: Uint8Array, width: number }|null>}
   */
  async favicon(site) {
    try {
      const favicon = await lazy.PlacesUtils.favicons.getFaviconForPage(Services.io.newURI(`${site}/`), WANTED);
      if (favicon?.rawData?.length)
        return { type: favicon.mimeType, bytes: new Uint8Array(favicon.rawData), width: favicon.width };
    } catch {}
    return null;
  }

  /**
   * `site`'s icon, as a data: address of a PNG of ours; null if none can be
   * had. Firefox's, if it kept a large one; else the first large one of those
   * the site offers (offered); else a small one (Firefox's, or the site's, or
   * /favicon.ico); last, an SVG one Firefox kept.
   *
   * @param {string} site its origin
   * @returns {Promise<string|null>}
   */
  async find(site) {
    // Firefox's, if that's large (else fetched below). An SVG one counts as
    // any size (Places gives it the most), but it's drawn small: the last
    // one to use.
    let small = await this.favicon(site);
    const svg = small?.type === "image/svg+xml" ? small : null;
    if (svg) small = null;
    // (One that can't be decoded: the next.)
    if (small?.width >= LARGE) {
      const made = await safe(small);
      if (made) return made;
      small = null;
    }
    // The site's own: the best it offers, tried in turn.
    for (const candidate of await this.offered(site).catch(
      /** @returns {{ url: string, size: number }[]} */ () => [],
    )) {
      const icon = await fetchIcon(candidate.url, site).catch(/** @returns {null} */ () => null);
      if (!icon) continue;
      if ((icon.width ?? candidate.size) < LARGE) {
        small ??= icon;
        continue;
      }
      const made = await safe(icon);
      if (made) return made;
    }
    const made = small && (await safe(small));
    if (made) return made;
    const favicon = await fetchIcon(`${site}/favicon.ico`, site).catch(/** @returns {null} */ () => null);
    return (favicon && (await safe(favicon))) || (svg && (await safe(svg))) || null;
  }

  /**
   * The icons a site offers, best first: from its page's <link>s and its
   * web app manifest, then /apple-touch-icon.png. Each { url, size }.
   *
   * @param {string} site its origin
   * @returns {Promise<{ url: string, size: number }[]>} MAX_TRIED at most; none
   *   for a site on the safe browsing lists
   */
  async offered(site) {
    if (lazy.SafeBrowsing.instance.check(`${site}/`)) return [];
    const found = [];
    const page = await fetchText(`${site}/`, MAX_PAGE_BYTES, /^text\/html/, site, { partial: true }).catch(
      /** @returns {null} */ () => null,
    );
    if (page) found.push(...(await pageIcons(page.text, page.url, (href) => manifestIcons(href, site))));
    found.push({ url: `${site}/apple-touch-icon.png`, size: 180 });
    const seen = new Set();
    return found
      .filter((c) => !seen.has(c.url) && seen.add(c.url))
      .sort((a, b) => rank(a.size) - rank(b.size))
      .slice(0, MAX_TRIED);
  }
}

/** @type {IconsImpl|null} */
let instance = null;

/** The way to the sites' icons: `Icons.instance`. */
export const Icons = {
  /**
   * The sites' icons, made the first time they're asked for.
   *
   * @type {IconsImpl}
   */
  get instance() {
    instance ??= new IconsImpl();
    return instance;
  },
};
