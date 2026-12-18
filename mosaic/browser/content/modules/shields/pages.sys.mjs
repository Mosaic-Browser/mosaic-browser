// @ts-check
/**
 * @file
 * Shields: pop-ups, and pages not to open. A pop-up the lists say not to open
 * from its page stopped and closed; a page the lists say not to open stopped,
 * the warning in its place, unless the user's chosen to go on to its site; and
 * a page gone to sent where it should really go (a bouncing link straight
 * there, without tracking parameters).
 */

import { webHost } from "./common.sys.mjs";
import { debounce, stripTracking } from "./tracking-links.sys.mjs";

const { Request } = ChromeUtils.importESModule("chrome://mosaic/content/modules/vendor/ghostery.sys.mjs");

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   ExtensionParent: *,
 *   SafeBrowsing: typeof import("chrome://mosaic/content/modules/SafeBrowsing.sys.mjs").SafeBrowsing,
 *   TrackingProtection: typeof import("chrome://mosaic/content/modules/TrackingProtection.sys.mjs").TrackingProtection,
 *   setTimeout: typeof setTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  ExtensionParent: "resource://gre/modules/ExtensionParent.sys.mjs",
  SafeBrowsing: "chrome://mosaic/content/modules/SafeBrowsing.sys.mjs",
  TrackingProtection: "chrome://mosaic/content/modules/TrackingProtection.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
});

/**
 * Pop-ups and pages not to open, a part of ShieldsImpl: its methods, added to
 * ShieldsImpl's own (../Shields.sys.mjs).
 *
 * @satisfies {ThisType<MosaicShields>}
 */
export const part = {
  // ---- Pop-ups, and pages not to open ----

  /**
   * A pop-up's first page (a tab or window a page opened, or a link opened
   * in a new one: still on the blank page it starts with) that the lists
   * say not to open from the page that opened it ($popup): stopped, and the
   * pop-up closed; counted on that page. Whether it was.
   *
   * @param {RequestDetails} details webRequest's, of a page's own request
   * @returns {boolean}
   */
  blockPopup(details) {
    if (!this.popups && !this.minePopups) return false;
    let gtab = null;
    try {
      gtab = lazy.ExtensionParent.apiManager.global.tabTracker.getTab(details.tabId, null);
    } catch {}
    const context = gtab?.linkedBrowser?.browsingContext;
    const opener = (context?.crossGroupOpener ?? context?.opener)?.top;
    if (!opener || context.currentWindowGlobal?.isInitialDocument === false) return false;
    const page = opener.currentURI?.spec ?? "";
    if (!/^https?:/i.test(page) || !this.upFor(page, opener.originAttributes?.userContextId)) return false;
    if (!this.popupVerdict(Request.fromRawDetails({ url: details.url, sourceUrl: page, type: "other" }))) return false;
    const from = opener.embedderElement;
    const openerTab = from?.documentGlobal?.gBrowser?.getTabForBrowser(from);
    if (openerTab) {
      try {
        const id = lazy.ExtensionParent.apiManager.global.tabTracker.getId(openerTab);
        this.countBlocked(id);
      } catch {}
    }
    lazy.setTimeout(() => {
      try {
        if (gtab.isConnected) gtab.documentGlobal.gBrowser.removeTab(gtab, { animate: false, skipPermitUnload: true });
      } catch {}
    }, 0);
    return true;
  },

  /**
   * Whether a pop-up (`request`, for any other request: popupFilter) is
   * to be stopped: the user's filters, then the lists.
   *
   * @param {EngineRequest} request the engine's (Request.fromRawDetails)
   * @returns {boolean}
   */
  popupVerdict(request) {
    const mine = this.minePopups?.match(request);
    if (mine?.match) return true;
    if (mine?.exception) return false;
    return Boolean(this.popups?.match(request).match);
  },

  /**
   * A page stopped for its site: its window shows the warning in its place,
   * once the stopping's done.
   *
   * @param {number} tabId Firefox's, of the page's tab
   * @param {string} url
   * @param {string} threat 'phishing' or 'malware' (Safe Browsing's), or
   *   'listed' (the lists')
   */
  dangerousPage(tabId, url, threat) {
    let gtab = null;
    try {
      gtab = lazy.ExtensionParent.apiManager.global.tabTracker.getTab(tabId, null);
    } catch {}
    const shell = gtab?.documentGlobal?.pbShell;
    if (!shell) return;
    lazy.setTimeout(() => shell.showWarning?.(gtab, url, threat), 0);
  },

  /**
   * A page being navigated to: stopped if the lists (or the user's filters)
   * say not to open it ($document: the warning page in its place, unless
   * the user's chosen to go on to its site); otherwise where it should
   * really go (debounced, without tracking parameters), or nothing to change.
   *
   * @param {RequestDetails} details webRequest's
   * @param {number} [userContextId=0]
   * @returns {{ cancel?: boolean, redirectUrl?: string }|undefined} { cancel:
   *   true } or { redirectUrl }, as webRequest takes them
   */
  checkNavigation(details, userContextId = 0) {
    const url = details.url;
    if (!this.upFor(url, userContextId)) return undefined;
    let u;
    try {
      u = new URL(url);
    } catch {
      return undefined;
    }
    if (
      !this.allowedPages.get(this.choicesOf(details))?.has(u.hostname.toLowerCase()) &&
      this.verdict(Request.fromRawDetails({ url, type: "main_frame" })).block
    ) {
      this.dangerousPage(details.tabId, url, "listed");
      return { cancel: true };
    }
    let changed = false;
    for (let hops = 0; hops < 3; hops++) {
      const next = debounce(u);
      if (!next || !this.upFor(next.href, userContextId)) break;
      u = next;
      changed = true;
    }
    if (lazy.TrackingProtection.on("stripParams") && stripTracking(u)) changed = true;
    const rewrite = this.verdict(Request.fromRawDetails({ url: u.href, type: "main_frame" })).rewrite;
    if (rewrite) {
      u = new URL(rewrite);
      changed = true;
    }
    return changed ? { redirectUrl: u.href } : undefined;
  },

  /**
   * The user chose to go on to a page the lists say not to open (from the
   * warning page): its site's pages aren't stopped again this session,
   * where `context` is (SafeBrowsing's contextKey: a private or Tor tab's
   * choice counts in its sandbox alone).
   *
   * @param {string} url
   * @param {string} [context] by default, everyday tabs'
   */
  allowPage(url, context = lazy.SafeBrowsing.instance.contextKey()) {
    const host = webHost(url);
    if (!host) return;
    if (!this.allowedPages.has(context)) this.allowedPages.set(context, new Set());
    this.allowedPages.get(context).add(host);
  },

  /**
   * Where a request (webRequest's `details`) is, for the user's choices to go on.
   *
   * @param {RequestDetails} details
   * @returns {string} SafeBrowsing's contextKey
   */
  choicesOf(details) {
    return lazy.SafeBrowsing.instance.contextKey(this.contextOf(details), Boolean(details.incognito));
  },
};
