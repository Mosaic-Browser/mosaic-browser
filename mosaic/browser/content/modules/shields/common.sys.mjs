// @ts-check
/**
 * @file
 * Shields: what Shields.sys.mjs and its parts (this folder's) share. Our lists,
 * the names things are kept under, the limits, and small questions of an
 * address and its host.
 */

const { LISTS: CATALOGUE } = ChromeUtils.importESModule("chrome://mosaic/content/modules/ShieldsCatalogue.sys.mjs");

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
});

// Ours: the catalogue's, over https only. (uBlock Origin's filters.txt
// brings in the yearly lists and the rest as uBlock Origin does, by
// `!#include`, and privacy.txt resource-abuse.txt: withIncludes.)
export const LISTS = CATALOGUE.filter((list) => list.url.startsWith("https://"));
// Ours that Safe Browsing has already (SafeBrowsing.sys.mjs: the same
// malware-filter lists, fetched and kept by it, always on, and asked of
// every request before the shields are: checkRequest), by its file's name.
// Shown in the catalogue as they are, and on as they're chosen, but never
// fetched again or put into the engine, where they'd be checked a second
// time: hundreds of thousands of addresses, the slowest of its look-ups.
/** @type {Record<string, string>} */
export const SAFE_BROWSING_HAS = {
  "urlhaus-online": "urlhaus-filter-online.txt",
  "phishing-filter": "phishing-filter.txt",
};
// "Trusted" scriptlets only from uBlock Origin's own lists, as uBlock Origin does.
export const TRUSTED_LISTS = /^https:\/\/raw\.githubusercontent\.com\/uBlockOrigin\/uAssets\//;
// What sites run to tell a person from a bot, let through whatever the lists
// say: blocked, the site can't tell, and challenges or turns the user away
// ("Access denied", "Press & Hold" again and again). Akamai's sensor, on the
// site's own address; DataDome's; PerimeterX's (HUMAN's), its collector on the
// site's own address too (Skyscanner's, which a list blocks). Not the fraud
// checks that only fingerprint (ThreatMetrix, Sift, Forter, FingerprintJS).
export const BOT_CHECKS = [
  "@@/akam/$1p",
  "@@||datadome.co^$script,xhr",
  "@@||px-cloud.net^$script,xhr,image,ping",
  "@@||px-cdn.net^$script,xhr",
  "@@||perimeterx.net^$script,xhr",
  "@@/xhr/api/v2/collector$1p",
].join("\n");
export const LIST_HEADER = /^\s*(!|\[(Adblock|uBlock))/i; // ("[uBlock Origin]" too: Block Outsider Intrusion into LAN's)
export const MIN_LIST = 1000; // bytes
export const MOST_ADDED_LIST = 30 * 1024 * 1024; // bytes: a list the user adds, at most
export const BLOCKED_TABS = 200; // tabs' counts kept before closed tabs' are let go (countBlocked)
// A request's host's canonical name (CNAME uncloaking: canonicalName).
export const UNCLOAK = "mosaic.shields.uncloak"; // (a pref: on unless turned off)
// AdGuard Tracking Protection, while uncloaking's on: the sites' own
// aliases for trackers it lists (its "CNAME disguised tracking networks",
// about 106,000, each company's tracker kept) and its mail trackers (about
// 309,000), left out, as uncloaking finds them by where they point: the
// trackers themselves, from AdGuard's list of them for software that
// uncloaks (CNAME_ORIGINALS, fetched with it: lists.sys.mjs), and
// CNAME_TARGETS (updates.sys.mjs). (Of
// those left out, 97% of the aliases and 99.8% of the mail trackers are
// still blocked so, by AdGuard's own map of where each points; half the
// engine's memory, and its slowest look-ups, gone.)
export const TRACKING_PROTECTION = "adguard-tracking-protection";
// (Pages' processes read a site's kept cosmetics at once, each site's under its
// own key, SHARED_KEY:hostname, and the lists' generic styles, which are
// every site's, once, under BASE_KEY: sharedData.)
export const SHARED_KEY = "mosaic:cosmetics";
export const BASE_KEY = "mosaic:cosmetics-base";
// (Our store's.)
export const CHECKED_AT = "shieldsCheckedAt"; // when the lists were last checked for new versions (ms since 1970)
export const ADDED_LISTS = "shieldsLists"; // lists the user's added: [{ url, on }]
export const LISTS_ON = "shieldsListsOn"; // which of ours are on: { [key]: true | false } (listsOn)
// Hosts left on http, never upgraded to https: this computer and the local network (names that
// only mean something there, and private addresses: a router's page, a
// printer's), where what's sent doesn't cross the internet. (Firefox's
// HTTPS-Only knows the addresses, but not names like nas or printer.local.)
const LOCAL_NAME = /^(localhost|[^.]+|.+\.(localhost|local|test|internal|lan|home\.arpa|intranet|corp))$/i;

/**
 * Whether `hostname` is this computer or on the local network: a name that only
 * means something there (LOCAL_NAME), or a loopback, private or link-local
 * address (IPv4 or IPv6, in brackets or not).
 *
 * @param {string} hostname
 * @returns {boolean}
 */
export function isLocalHost(hostname) {
  const host = String(hostname ?? "")
    .toLowerCase()
    .replace(/^\[(.*)\]$/, "$1");
  const v4 = /^(\d+)\.(\d+)\.\d+\.\d+$/.exec(host);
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
  if (host.includes(":")) {
    // (An IPv4 address written as IPv6: ::ffff:7f00:1.)
    const mapped = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(host);
    if (mapped) {
      const [hi, lo] = [Number.parseInt(mapped[1], 16), Number.parseInt(mapped[2], 16)];
      return isLocalHost(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
    }
    return host === "::1" || /^f[cd]/.test(host) || /^fe[89ab]/.test(host);
  }
  return LOCAL_NAME.test(host);
}

/**
 * Our store (Store.sys.mjs), where the settings are kept.
 *
 * @returns {typeof import("../Store.sys.mjs").Store.instance}
 */
export const store = () => lazy.Store.instance;
/**
 * `hostname` as a site is named: lower case, without a "www." in front.
 *
 * @param {string} hostname
 * @returns {string}
 */
export const siteOf = (hostname) =>
  String(hostname ?? "")
    .toLowerCase()
    .replace(/^www\./, "");

/**
 * `url`'s host, lower case, if it's a web address (http or https); null if it
 * isn't, or isn't an address.
 *
 * @param {string} url
 * @returns {string|null}
 */
export function webHost(url) {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" || protocol === "http:" ? hostname.toLowerCase() : null;
  } catch {
    return null;
  }
}

/**
 * `text`'s SHA-256 (of it as UTF-8), in hex.
 *
 * @param {string} text
 * @returns {Promise<string>}
 */
export async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Whether a list the user adds can come from `url`: over https, or http on
 * this computer alone (over a network, a list on http can be changed on the
 * way: content hidden, or rules added).
 *
 * @param {string} url
 * @returns {boolean}
 */
export function secureList(url) {
  try {
    const { protocol, hostname } = new URL(url);
    return (
      protocol === "https:" ||
      (protocol === "http:" && /^(localhost|.+\.localhost|127\.\d+\.\d+\.\d+|\[::1\])$/i.test(hostname))
    );
  } catch {
    return false;
  }
}

/**
 * Whether two lists' addresses are the same, however they're written.
 *
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function sameAddress(a, b) {
  try {
    return new URL(a).href === new URL(b).href;
  } catch {
    return a === b;
  }
}
