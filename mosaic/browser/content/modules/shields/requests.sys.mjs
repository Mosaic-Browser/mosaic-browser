// @ts-check
/**
 * @file
 * Shields: requests. Each web request looked at before it's sent (Firefox's
 * webRequest): stopped, answered with a stand-in or let through, as the user's
 * filters, then the lists, say; a local network's http addresses left on http;
 * the lists' content rules added to a page's answer; and what's been blocked
 * counted, tab by tab.
 */

import { BLOCKED_TABS, isLocalHost } from "./common.sys.mjs";
import { withoutRemoved } from "./tracking-links.sys.mjs";

const { Request } = ChromeUtils.importESModule("chrome://mosaic/content/modules/vendor/ghostery.sys.mjs");

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   WebRequest: *,
 *   ExtensionParent: *,
 *   SafeBrowsing: typeof import("chrome://mosaic/content/modules/SafeBrowsing.sys.mjs").SafeBrowsing,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  WebRequest: "resource://gre/modules/WebRequest.sys.mjs",
  ExtensionParent: "resource://gre/modules/ExtensionParent.sys.mjs",
  SafeBrowsing: "chrome://mosaic/content/modules/SafeBrowsing.sys.mjs",
});

// What isn't held while its host's name is looked up (looked up all the
// same, for what comes next from it): what trackers under a site's name
// aren't, and is often answered from the cache, no look-up needed.
const CNAME_UNHELD = new Set(["stylesheet", "font", "media"]);

/**
 * Requests, a part of ShieldsImpl: its methods, added to ShieldsImpl's own
 * (../Shields.sys.mjs).
 *
 * @satisfies {ThisType<MosaicShields>}
 */
export const part = {
  // ---- Requests ----

  /**
   * Requests looked at from now on: each web request before it's sent
   * (checkRequest, through Firefox's webRequest), each answer as it arrives
   * (addListRules), and each request as it's opened (leaveLocalOnHttp).
   */
  listen() {
    try {
      lazy.WebRequest.onBeforeRequest.addListener(
        this.onRequest,
        { urls: new MatchPatternSet(["http://*/*", "https://*/*", "ws://*/*", "wss://*/*"]) },
        ["blocking"],
      );
    } catch (error) {
      console.error("Mosaic Browser: shields can't see requests", error);
    }
    // (Answers as they come, for the lists' content rules: addListRules. Not
    // through webRequest, whose header changes are an extension's.)
    for (const topic of [
      "http-on-examine-response",
      "http-on-examine-cached-response",
      "http-on-examine-merged-response",
    ]) {
      Services.obs.addObserver((subject) => this.addListRules(subject), topic);
    }
    // (Each request as it's opened, before HTTPS-Only would upgrade it.)
    Services.obs.addObserver((subject) => this.leaveLocalOnHttp(subject), "http-on-opening-request");
  },

  /**
   * A request over plain http to this computer or the local network
   * (isLocalHost): left on http, where HTTPS-Only
   * would upgrade it and, it having no https, show the warning. (Secure
   * connections hold where shields are down too: this is for every site.)
   *
   * @param {nsISupports} subject the request (http-on-opening-request's), a
   *   channel
   */
  leaveLocalOnHttp(subject) {
    try {
      const channel = subject.QueryInterface(Ci.nsIHttpChannel);
      if (channel.URI.scheme !== "http" || !isLocalHost(channel.URI.host)) return;
      channel.loadInfo.httpsOnlyStatus |= Ci.nsILoadInfo.HTTPS_ONLY_EXEMPT;
    } catch {}
  },

  /**
   * A page's (or a frame's) answer arriving: the lists' content rules for it
   * ($csp: what it may run or load), and the user's, added to its own.
   * (Added as policies of their own: all are kept to.)
   *
   * @param {nsISupports} subject the answer's channel (http-on-examine-response's and
   *   the like)
   */
  addListRules(subject) {
    try {
      if (!this.engine && !this.mine) return;
      const channel = subject.QueryInterface(Ci.nsIHttpChannel);
      const kind = channel.loadInfo.externalContentPolicyType;
      const type =
        kind === Ci.nsIContentPolicy.TYPE_DOCUMENT
          ? "main_frame"
          : kind === Ci.nsIContentPolicy.TYPE_SUBDOCUMENT
            ? "sub_frame"
            : null;
      if (!type) return;
      const url = channel.URI.spec;
      const page =
        type === "main_frame"
          ? url
          : (/** @type {CanonicalBrowsingContext|null} */ (channel.loadInfo.browsingContext?.top)?.currentURI?.spec ??
            url);
      if (!this.upFor(page, channel.loadInfo.originAttributes.userContextId)) return;
      const request = Request.fromRawDetails({ url, type });
      for (const engine of [this.engine, this.mine]) {
        const csp = engine?.getCSPDirectives(request);
        if (csp) channel.setResponseHeader("Content-Security-Policy", csp, true);
      }
    } catch {}
  },

  /**
   * The page a request is for: the top of its frames.
   *
   * @param {RequestDetails} details webRequest's
   * @returns {string} its address; '' if it can't be told
   */
  pageUrlOf(details) {
    if (details.type === "main_frame") return details.url;
    const ancestors = details.frameAncestors;
    if (Array.isArray(ancestors) && ancestors.length) return ancestors[ancestors.length - 1].url;
    return details.documentUrl ?? details.originUrl ?? "";
  },

  /**
   * What's done with a request before it's sent (webRequest's `details`;
   * answered as webRequest takes it). One to a site Safe Browsing knows is
   * stopped, wherever shields are (a page: the warning in its place). A page's
   * own: as blockPopup and checkNavigation say. Anything else, where shields
   * are up for its page: blocked, or answered with a stand-in, if the user's
   * filters or the lists say so (and counted); sent on without the parameters
   * they take off; or looked at again by its host's canonical name (the answer
   * then a promise, if the name's to be looked up).
   *
   * @param {RequestDetails} details
   * @returns {{ cancel?: boolean, redirectUrl?: string }|Promise<{ cancel?:
   *   boolean, redirectUrl?: string }|undefined>|undefined} { cancel: true } or {
   *   redirectUrl }; undefined: left as it is
   */
  checkRequest(details) {
    try {
      // A site known for phishing or malware (whatever the shields are on
      // it): stopped, and a page of it the warning page instead.
      const threat = lazy.SafeBrowsing.instance.check(details.url, this.choicesOf(details));
      if (threat) {
        if (details.type === "main_frame") this.dangerousPage(details.tabId, details.url, threat);
        return { cancel: true };
      }
      // (The browser's own fetches, of no tab and no page: search
      // suggestions, the lists, the update check. The lists aren't for
      // them; Safe Browsing is, a download saved from a page among them.)
      if (details.tabId === -1 && !details.documentUrl && !details.originUrl && !details.frameAncestors?.length)
        return undefined;
      if (details.type === "main_frame") {
        this.blocked.delete(details.tabId);
        if (this.blockPopup(details)) return { cancel: true };
        return this.checkNavigation(details, this.contextOf(details));
      }
      const pageUrl = this.pageUrlOf(details);
      const context = this.contextOf(details);
      if (!this.upFor(pageUrl, context)) return undefined;
      const sourceUrl = details.documentUrl || pageUrl || "";
      const request = Request.fromRawDetails({ url: details.url, sourceUrl, type: details.type });
      const { block, redirect, rewrite, excepted } = this.verdict(request);
      if (block) {
        if (details.tabId !== -1) this.countBlocked(details.tabId);
        return redirect ? { redirectUrl: redirect.dataUrl } : { cancel: true };
      }
      // (Its address without the parameters the lists take off: only for
      // what's fetched as it is, not what's sent.)
      const passed = rewrite && (details.method ?? "GET") === "GET" ? { redirectUrl: rewrite } : undefined;
      // (Not blocked by its own name, nor let through on purpose: by the
      // name its host really has, if that's another site's.)
      if (excepted) return passed;
      const host = this.uncloaking(details, context, pageUrl);
      if (!host) return passed;
      const scope = this.cnameScope(details, context, pageUrl);
      const key = `${scope.key} ${host}`;
      const known = this.knownCname(key);
      if (known !== undefined) return this.cnameVerdict(details, sourceUrl, known) ?? passed;
      const looking = this.canonicalName(
        host,
        key,
        scope.originAttributes,
        /^https:\/\/[^/?#:@]+(?::443)?(?:[/?#]|$)/i.test(details.url),
      );
      if (CNAME_UNHELD.has(details.type)) return passed;
      return looking.then(
        (cname) => this.cnameVerdict(details, sourceUrl, cname) ?? passed,
        () => passed,
      );
    } catch {
      return undefined;
    }
  },

  /**
   * What the user's filters, then the lists, say of `request`: { block,
   * redirect (a stand-in to answer with), rewrite (its address without
   * parameters a filter takes off: $removeparam) }. The user's own
   * exceptions (@@) let it through, whatever the lists say.
   *
   * @param {EngineRequest} request the engine's (Request.fromRawDetails)
   * @returns {{ block: boolean, redirect?: { dataUrl: string }, rewrite?: string|null,
   *   excepted?: boolean }} `excepted`: an exception, the user's or the lists',
   *   lets it through
   */
  verdict(request) {
    const mine = this.mine?.match(request);
    if (mine?.match) return { block: true, redirect: mine.redirect };
    const rewrite = withoutRemoved(request.url, mine?.rewrite?.url);
    if (mine?.exception || this.excepted(request)) return { block: false, rewrite, excepted: true };
    const lists = this.engine?.match(request);
    if (lists?.match) return { block: true, redirect: lists.redirect };
    return {
      block: false,
      rewrite: rewrite ?? withoutRemoved(request.url, lists?.rewrite?.url),
      excepted: Boolean(lists?.exception),
    };
  },

  /**
   * Whether the user's filters have an exception for `request` (theirs:
   * asked of their engine's exceptions alone, there being no filter of
   * theirs it would be an exception to).
   *
   * @param {EngineRequest} request the engine's (Request.fromRawDetails)
   * @returns {boolean}
   */
  excepted(request) {
    try {
      return Boolean(
        this.mine?.exceptions.match(request, (/** @type {EngineFilter} */ filter) =>
          this.mine.isFilterExcluded(filter),
        ),
      );
    } catch {
      return false;
    }
  },

  // ---- What's been blocked, counted ----

  /**
   * One more blocked on the page in Firefox's tab `tabId`. (Now and then,
   * as there come to be twice as many as last time, the counts of tabs
   * since closed let go.)
   *
   * @param {number} tabId
   */
  countBlocked(tabId) {
    this.blocked.set(tabId, (this.blocked.get(tabId) ?? 0) + 1);
    if (this.blocked.size < this.blockedPruneAt) return;
    try {
      const tabs = lazy.ExtensionParent.apiManager.global.tabTracker;
      for (const id of [...this.blocked.keys()]) if (!tabs.getTab(id, null)) this.blocked.delete(id);
      this.blockedPruneAt = Math.max(BLOCKED_TABS, this.blocked.size * 2);
    } catch {}
  },

  /**
   * How many were blocked on the page in Firefox's tab `gtab`.
   *
   * @param {Element} gtab
   * @returns {number}
   */
  blockedOn(gtab) {
    try {
      const id = lazy.ExtensionParent.apiManager.global.tabTracker.getId(gtab);
      return this.blocked.get(id) ?? 0;
    } catch {
      return 0;
    }
  },
};
