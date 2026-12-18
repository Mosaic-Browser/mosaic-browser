// @ts-check
/**
 * @file
 * Shields: CNAME uncloaking. A request the lists let through looked at again by
 * the name its host has in DNS (its canonical name), when that's another
 * site's: the name looked up as the request's own will be, kept a while, and
 * what the lists say of it.
 */

import { isLocalHost } from "./common.sys.mjs";

const { Request, parseDomain } = ChromeUtils.importESModule("chrome://mosaic/content/modules/vendor/ghostery.sys.mjs");

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Tor: typeof import("chrome://mosaic/content/modules/Tor.sys.mjs").Tor,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Tor: "chrome://mosaic/content/modules/Tor.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const CNAME_WAIT = 2000; // ms a request waits for its host's name to be looked up, at most
const CNAME_KEPT = 24 * 60 * 60 * 1000; // ms a host's canonical name (or that it has none) is kept
const CNAME_FAILED_KEPT = 60 * 1000; // ms a look-up that failed is kept
const CNAMES_MOST = 16384; // hosts whose names are kept (for each site and sandbox they're looked up in), at most
const PAGES_KEPT = 64; // pages' addresses whose host and partition are kept worked out (pageFacts)

/**
 * `url`'s host name ('' if it isn't an address).
 *
 * @param {string} url
 * @returns {string}
 */
function hostOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

/**
 * CNAME uncloaking, a part of ShieldsImpl: its methods, added to ShieldsImpl's
 * own (../Shields.sys.mjs).
 *
 * @satisfies {ThisType<MosaicShields>}
 */
export const part = {
  // ---- CNAME uncloaking ----
  //
  // A tracker can be given a site's own name ("metrics.example.com", its
  // DNS saying it's really "example.tracker.net"), so no list naming the
  // tracker sees it. As uBlock Origin does on Firefox, and Brave: a
  // request the lists let through is looked at again by the name its host
  // has in DNS (its canonical name), when that's another site's, and
  // blocked if that's on them. Not a page's own address, nor what it loads
  // from that same host; not one an exception lets through (theirs or the user's); not
  // in a Tor tab, nor through a proxy (the name's looked up by Tor, or the
  // proxy, never here); not for an address (no name to uncloak).

  /**
   * The host of `details`'s request (in container `context`, from page
   * `pageUrl`) if it's looked at again by its canonical name; '' if not.
   *
   * @param {RequestDetails} details webRequest's
   * @param {number} context userContextId
   * @param {string} [pageUrl] its page's address (pageUrlOf)
   * @returns {string}
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  uncloaking(details, context, pageUrl = this.pageUrlOf(details)) {
    if (!this.uncloakOn || this.proxied) return "";
    if (lazy.Tor.contexts.has(context) || lazy.Tor.ever?.has(context)) return "";
    const host = hostOf(details.url);
    if (!host.includes(".") || host.startsWith("[") || /^[\d.]+$/.test(host) || isLocalHost(host)) return "";
    // (Nor what's on the very host its page, or its frame's document, came
    // from: that host's other name is where the site itself is kept (GitHub
    // Pages, a CDN), not a tracker under its name, and taken by that name
    // the page's own files would be another site's to it: a list's rule for
    // what a page loads from elsewhere stopped them, and the page with
    // them. As uBlock Origin leaves them.)
    if (host === this.pageFacts(pageUrl).host) return "";
    const documentUrl = details.documentUrl ?? "";
    return documentUrl && documentUrl !== pageUrl && host === this.pageFacts(documentUrl).host ? "" : host;
  },

  /**
   * Where `details`'s request (in container `context`, from page `pageUrl`)
   * has its host looked up: as Firefox looks it up for the request itself,
   * in its sandbox, private or not, and (unless turned off) apart for the
   * site of its page, so the request finds the answer in Firefox's DNS cache
   * and isn't looked up a second time. Kept so too: a site can't tell by
   * how long a request takes what was looked up for another.
   *
   * @param {RequestDetails} details webRequest's
   * @param {number} context userContextId
   * @param {string} pageUrl
   * @returns {{ key: string, originAttributes: object }} `key`: what its
   *   kept names are kept under (before the host)
   */
  cnameScope(details, context, pageUrl) {
    const privateBrowsingId = details.incognito ? 1 : 0;
    const userContextId = context || 0;
    const partitionKey = this.partitionNetwork ? this.pageFacts(pageUrl).partitionKey : "";
    const originAttributes = partitionKey
      ? { userContextId, privateBrowsingId, partitionKey }
      : { userContextId, privateBrowsingId };
    return { key: `${privateBrowsingId} ${userContextId} ${partitionKey}`, originAttributes };
  },

  /**
   * A page's host and the partition its requests' network state is kept in
   * (Firefox's partitionKey for its site: '' if it has none), kept for the
   * last PAGES_KEPT pages.
   *
   * @param {string} pageUrl
   * @returns {{ host: string, partitionKey: string }}
   */
  pageFacts(pageUrl) {
    let facts = this.pages.get(pageUrl);
    if (!facts) {
      let partitionKey = "";
      try {
        partitionKey = ChromeUtils.getPartitionKeyFromURL(pageUrl, "");
      } catch {}
      facts = { host: hostOf(pageUrl), partitionKey };
      if (this.pages.size >= PAGES_KEPT) this.pages.delete(this.pages.keys().next().value);
      this.pages.set(pageUrl, facts);
    }
    return facts;
  },

  /**
   * What's kept under `key` (cnameScope's, and the host) of a host's
   * canonical name: the name ('' for none), or undefined if it's to be
   * looked up (not known, or kept too long: CNAME_KEPT, CNAME_FAILED_KEPT).
   *
   * @param {string} key
   * @returns {string|undefined}
   */
  knownCname(key) {
    const kept = this.cnames.get(key);
    if (!kept || kept.pending) return undefined;
    return Date.now() - kept.at < (kept.failed ? CNAME_FAILED_KEPT : CNAME_KEPT) ? kept.cname : undefined;
  },

  /**
   * The kept names whose key `ended` says goes: those of a sandbox that's
   * ended, or of private windows once the last has closed.
   *
   * @param {(key: string) => boolean} ended
   */
  forgetCnames(ended) {
    for (const key of [...this.cnames.keys()]) if (ended(key)) this.cnames.delete(key);
  },

  /**
   * `host`'s canonical name, looked up as its request will be (Firefox's
   * DNS, secure DNS too, with the request's `originAttributes`: cnameScope):
   * '' if it has none, or none in CNAME_WAIT. One look-up at a time for each
   * key; kept under `key` (CNAME_KEPT, or CNAME_FAILED_KEPT for one that
   * failed or took too long). For an https address on its usual port, its
   * HTTPS record asked for too, as the request asks for it before it
   * connects: at once, so it doesn't wait for that after this.
   *
   * @param {string} host
   * @param {string} key cnameScope's key and the host
   * @param {object} originAttributes
   * @param {boolean} [httpsRecord]
   * @returns {Promise<string>} lower case; never rejected
   */
  canonicalName(host, key, originAttributes, httpsRecord = false) {
    const kept = this.cnames.get(key);
    if (kept?.pending) return kept.pending;
    if (httpsRecord) {
      try {
        const ignored = { QueryInterface: ChromeUtils.generateQI(["nsIDNSListener"]), onLookupComplete() {} };
        Services.dns.asyncResolve(
          host,
          Ci.nsIDNSService.RESOLVE_TYPE_HTTPSSVC,
          0,
          null,
          ignored,
          Services.tm.mainThread,
          originAttributes,
        );
      } catch {}
    }
    const pending = new Promise((resolve) => {
      const timer = lazy.setTimeout(() => resolve(null), CNAME_WAIT);
      const listener = {
        QueryInterface: ChromeUtils.generateQI(["nsIDNSListener"]),
        onLookupComplete(
          /** @type {nsICancelable} */ request,
          /** @type {nsIDNSRecord} */ record,
          /** @type {number} */ status,
        ) {
          lazy.clearTimeout(timer);
          if (!Components.isSuccessCode(status)) return resolve(null);
          let name = "";
          try {
            name = record.QueryInterface(Ci.nsIDNSAddrRecord).canonicalName ?? "";
          } catch {}
          resolve(String(name).toLowerCase().replace(/\.$/, ""));
        },
      };
      try {
        Services.dns.asyncResolve(
          host,
          Ci.nsIDNSService.RESOLVE_TYPE_DEFAULT,
          Ci.nsIDNSService.RESOLVE_CANONICAL_NAME,
          null,
          listener,
          Services.tm.mainThread,
          originAttributes,
        );
      } catch {
        lazy.clearTimeout(timer);
        resolve(null);
      }
    }).then((found) => {
      const cname = found && found !== host ? found : "";
      // (Not if it's been forgotten meanwhile: forgetCnames.)
      if (this.cnames.get(key)?.pending === pending) {
        this.cnames.delete(key);
        if (this.cnames.size >= CNAMES_MOST) this.cnames.delete(this.cnames.keys().next().value);
        this.cnames.set(key, { cname, at: Date.now(), failed: found === null });
      }
      return cname;
    });
    this.cnames.set(key, { pending });
    return pending;
  },

  /**
   * What `details`'s request is answered by its host's canonical name
   * (`cname`): blocked, if that's another site's and the lists (or the
   * user's filters) say so; else null.
   *
   * @param {RequestDetails} details webRequest's
   * @param {string} sourceUrl the document the request is from
   * @param {string} cname '' for none
   * @returns {{ cancel?: boolean, redirectUrl?: string }|null} { cancel: true
   *   }, or { redirectUrl } for a stand-in
   */
  cnameVerdict(details, sourceUrl, cname) {
    if (!cname) return null;
    try {
      const url = new URL(details.url);
      if (cname === url.hostname || parseDomain(`https://${cname}/`).domain === parseDomain(url.href).domain)
        return null;
      url.hostname = cname;
      const { block, redirect } = this.verdict(
        Request.fromRawDetails({ url: url.href, sourceUrl, type: details.type }),
      );
      if (!block) return null;
      if (details.tabId !== -1) this.countBlocked(details.tabId);
      return redirect ? { redirectUrl: redirect.dataUrl } : { cancel: true };
    } catch {
      return null;
    }
  },
};
