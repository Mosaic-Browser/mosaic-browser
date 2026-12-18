// @ts-check
/**
 * @file
 * Shields: a list fetched. As no one in particular (no cookies, no referrer),
 * within a time and a size, and only if it's changed since it was kept; from
 * where its server sends on, only if a list may come from there, checked
 * before that place is asked at all; and the lists its `!#include` lines name
 * brought in, in their place. What went wrong is said in our own words (Said).
 */

import { TRUSTED_LISTS, MOST_ADDED_LIST } from "./common.sys.mjs";
import { linesHere } from "./list-text.sys.mjs";

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   mayFetch: typeof import("chrome://mosaic/content/modules/Icons.sys.mjs").mayFetch,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   NetUtil: *,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  mayFetch: "chrome://mosaic/content/modules/Icons.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  NetUtil: "resource://gre/modules/NetUtil.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const INCLUDE = /^!#include\s+(\S+)\s*$/;
const MOST_INCLUDES = 30; // lists one list brings in, at most
const FETCH_TIMEOUT = 60 * 1000; // ms for each list

/** Why a list couldn't be had or used, in the interface's language already. */
export class Said extends Error {}

/**
 * What Settings shows of `error`: its own words if they're ours (Said),
 * otherwise ours for anything that went wrong (a file that couldn't be
 * written, say: Firefox's own words for it are English).
 *
 * @param {*} error what was thrown
 * @returns {string}
 */
export const saidOf = (error) => (error instanceof Said ? error.message : lazy.L10n.t("settings-adblock-went-wrong"));

/**
 * Whether a list asked for at `from` may be taken from `to`, where its server
 * sent on: not from https to anything else, not from uBlock Origin's own lists
 * to anywhere but them, and not from the internet to this computer or its
 * network (mayFetch).
 *
 * @param {string} from the address asked for
 * @param {string} to the address it's sent on to
 * @returns {Promise<boolean>}
 */
async function redirectAllowed(from, to) {
  try {
    if (new URL(from).protocol === "https:" && new URL(to).protocol !== "https:") return false;
    // (uBlock Origin's own, trusted as theirs: only from there.)
    if (TRUSTED_LISTS.test(from) && !TRUSTED_LISTS.test(to)) return false;
  } catch {
    return false;
  }
  // (A list on the user's own network may send them anywhere on it.)
  if (!(await lazy.mayFetch(from, ""))) return true;
  return lazy.mayFetch(to, "");
}

/**
 * What came of asking for a list's text (anonymousText): `unchanged`, since it
 * was last had; or its `text`, and what its server says of it (`etag`,
 * `modified`), to ask with next time.
 *
 * @typedef {{ unchanged?: boolean, text?: string, etag?: string, modified?:
 *   string }} Fetched
 */
/**
 * `url` fetched as no one in particular (no cookies, no referrer), within
 * FETCH_TIMEOUT. With `kept` ({ etag, modified } from the last time), only
 * if it's changed since: { unchanged: true } if it hasn't. Otherwise
 * { text, etag, modified }; throws if it can't be had.
 * (Read as it comes, and stopped past `most` bytes, as they come out of
 * whatever the server compressed them with: one far bigger than it says
 * never filling the memory first.)
 * (Over a channel of our own, not fetch(): where its server sends on to is
 * checked, redirectAllowed, before anything's asked of that place. fetch()
 * says where it was sent only once it's been there, and a list's server could
 * have the browser ask something on this computer or its network that way.)
 *
 * @param {string} url
 * @param {{ etag?: string, modified?: string }|null} [kept=null]
 * @param {object} [options]
 * @param {number} [options.most=MOST_ADDED_LIST] bytes
 * @returns {Promise<Fetched>} `etag` and `modified` '' where the server gives
 *   none
 * @throws {Said} if it can't be reached, is sent on where it may not be, isn't
 *   answered with it, or is too big or too slow
 */
export async function anonymousText(url, kept = null, { most = MOST_ADDED_LIST } = {}) {
  let said = ""; // (why it was stopped, by us: a key of the interface's words)
  /** @type {nsIChannel} */
  let channel;
  try {
    channel = lazy.NetUtil.newChannel({ uri: url, loadUsingSystemPrincipal: true });
  } catch {
    throw new Said(lazy.L10n.t("settings-adblock-unreachable"));
  }
  channel.loadFlags |= Ci.nsIRequest.LOAD_ANONYMOUS | Ci.nsIRequest.INHIBIT_CACHING | Ci.nsIRequest.LOAD_BYPASS_CACHE;
  if (channel instanceof Ci.nsIHttpChannel) {
    if (kept?.etag) channel.setRequestHeader("If-None-Match", kept.etag, false);
    if (kept?.modified) channel.setRequestHeader("If-Modified-Since", kept.modified, false);
  }
  channel.notificationCallbacks = /** @type {nsIInterfaceRequestor & nsIChannelEventSink} */ ({
    QueryInterface: ChromeUtils.generateQI(["nsIInterfaceRequestor", "nsIChannelEventSink"]),
    getInterface(/** @type {nsID} */ iid) {
      if (iid.equals(Ci.nsIChannelEventSink)) return /** @type {*} */ (this);
      throw Components.Exception("", Cr.NS_ERROR_NO_INTERFACE);
    },
    // (Sent on elsewhere: not from https to http, nor from the internet to
    // this computer or its network. Refused, that place is never asked.)
    asyncOnChannelRedirect(
      /** @type {nsIChannel} */ old,
      /** @type {nsIChannel} */ next,
      /** @type {number} */ flags,
      /** @type {nsIAsyncVerifyRedirectCallback} */ callback,
    ) {
      redirectAllowed(url, next.URI.spec).then(
        (allowed) => {
          if (allowed) channel = next;
          else said ||= "settings-adblock-unreachable";
          callback.onRedirectVerifyCallback(allowed ? Cr.NS_OK : Cr.NS_ERROR_ABORT);
        },
        () => {
          said ||= "settings-adblock-unreachable";
          callback.onRedirectVerifyCallback(Cr.NS_ERROR_ABORT);
        },
      );
    },
  });
  const timer = lazy.setTimeout(() => {
    said ||= "settings-adblock-too-slow";
    channel.cancel(Cr.NS_BINDING_ABORTED);
  }, FETCH_TIMEOUT);
  try {
    return await new Promise((resolve, reject) => {
      const decoder = new TextDecoder();
      /** @type {string[]} */
      const parts = [];
      let size = 0;
      let status = 0; // (its HTTP status, if it's not one a list comes with)
      let unchanged = false;
      let etag = "";
      let modified = "";
      channel.asyncOpen({
        QueryInterface: ChromeUtils.generateQI(["nsIStreamListener", "nsIRequestObserver"]),
        onStartRequest(/** @type {nsIRequest} */ request) {
          if (!(request instanceof Ci.nsIHttpChannel)) return;
          try {
            if (request.responseStatus === 304 && kept) unchanged = true;
            else if (!request.requestSucceeded) status = request.responseStatus;
            for (const [name, set] of /** @type {[string, (value: string) => string][]} */ ([
              ["ETag", (value) => (etag = value)],
              ["Last-Modified", (value) => (modified = value)],
            ])) {
              try {
                set(request.getResponseHeader(name));
              } catch {}
            }
          } catch {}
          if (unchanged || status) request.cancel(Cr.NS_BINDING_ABORTED);
        },
        onDataAvailable(
          /** @type {nsIRequest} */ request,
          /** @type {nsIInputStream} */ stream,
          /** @type {number} */ offset,
          /** @type {number} */ count,
        ) {
          const chunk = new Uint8Array(lazy.NetUtil.readInputStream(stream, count));
          if (said || unchanged || status) return;
          size += count;
          if (size > most) {
            said = "settings-adblock-too-big";
            request.cancel(Cr.NS_BINDING_ABORTED);
            return;
          }
          parts.push(decoder.decode(chunk, { stream: true }));
        },
        onStopRequest(/** @type {nsIRequest} */ request, /** @type {number} */ result) {
          if (said) return reject(new Said(lazy.L10n.t(said)));
          if (unchanged) return resolve({ unchanged: true });
          if (status)
            return reject(new Said(lazy.L10n.t("settings-adblock-server-answered", { status: String(status) })));
          // (Said in the interface's language: Firefox's own words for a
          // request that failed are English.)
          if (!Components.isSuccessCode(result)) return reject(new Said(lazy.L10n.t("settings-adblock-unreachable")));
          parts.push(decoder.decode());
          return resolve({ text: parts.join(""), etag, modified });
        },
      });
    });
  } catch (error) {
    if (error instanceof Said) throw error;
    throw new Said(lazy.L10n.t("settings-adblock-unreachable"));
  } finally {
    lazy.clearTimeout(timer);
  }
}

/**
 * `text` (the list at `url`) with the lists its `!#include` lines name in
 * their place, as uBlock Origin brings them in: only from beside it (its
 * site, in its folder or under), and not those for other browsers
 * (linesHere). Throws if one can't be had. { text, includes: how many }.
 *
 * @param {string} url
 * @param {string} text
 * @param {(url: string, kept: null, options: { most: number }) =>
 *   Promise<Fetched>} [get=anonymousText] what has each of them
 * @returns {Promise<{ text: string, includes: number }>}
 * @throws {Said} if they're too big together, or one is a web page
 */
export async function withIncludes(url, text, get = anonymousText) {
  const base = new URL(url);
  const folder = base.pathname.slice(0, base.pathname.lastIndexOf("/") + 1);
  const where = (/** @type {string} */ line) => {
    const include = INCLUDE.exec(line.trim());
    try {
      const sub = include && new URL(include[1], base);
      return sub && sub.origin === base.origin && sub.pathname.startsWith(folder) ? sub.href : null;
    } catch {
      return null;
    }
  };
  const named = [...new Set([...linesHere(text)].map(where).filter(Boolean))].slice(0, MOST_INCLUDES);
  if (!named.length) return { text, includes: 0 };
  // (One after another, out of one allowance for them all with the list:
  // together no bigger than a list may be.)
  const texts = new Map();
  let left = MOST_ADDED_LIST - text.length;
  for (const href of named) {
    if (left <= 0) throw new Said(lazy.L10n.t("settings-adblock-too-big"));
    const got = await get(href, null, { most: left });
    if (got.text.length > left || /^\s*</.test(got.text)) throw new Said(lazy.L10n.t("settings-adblock-not-as-it-was"));
    left -= got.text.length;
    texts.set(href, got.text);
  }
  return {
    text: text
      .split("\n")
      .map((line) => texts.get(where(line)) ?? line)
      .join("\n"),
    includes: texts.size,
  };
}
