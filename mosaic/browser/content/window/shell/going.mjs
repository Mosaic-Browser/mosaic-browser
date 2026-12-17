// @ts-check
/**
 * @file
 * A window's Shell: going to an address. What's typed made an address and
 * loaded, with whose authority; and a tab's address, as it is and as it's
 * shown, and how secure its page is.
 */

import {
  Mosaic,
  NEW_TAB_URL,
  DOWNLOADS_URL,
  EXTENSIONS_URL,
  PASSWORDS_URL,
  WELCOME_URL,
  HISTORY_URL,
  SETTINGS_URL,
  BLOCKED_URL,
  ERROR_URL,
  isCertificateError,
  isPage,
  isOnion,
  normalizeInput,
  securityOf,
} from "../common.mjs";

/**
 * Going places, a part of a window's Shell: its methods, added to the Shell's
 * own (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Going places ---------------------------------------------------------

  /**
   * What's typed in an address bar gone to in `tab` (the tab in front, left
   * out): an address, or a search for it; a suggestion picked, its own address.
   * A magnet link is offered as a torrent instead; an onion site, from a tab
   * without Tor, opens in a new private tab with Tor; Firefox's add-ons and
   * passwords pages are ours.
   *
   * @param {string} input
   * @param {MosaicTab|null|undefined} [tab] none: nothing happens
   * @returns {*} nothing of use
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  navigate(input, tab = this.focusedTab()) {
    const target = normalizeInput(this.pickedSuggestion?.(input) ?? input);
    this.hideSuggestions?.();
    if (!target || !tab) return;
    // (A magnet link typed: our offer of the torrent, not Firefox's question.)
    if (/^magnet:\?/i.test(target.url))
      return void this.offerTorrent?.(tab.gtab.linkedBrowser, { magnet: target.url, typed: true });
    // (An onion site, from a tab without Tor: in a new private tab with Tor,
    // as it's to be had only through Tor.)
    if (isOnion(target.url) && !Mosaic.tor.isTor(tab.gtab.userContextId)) {
      this.openPrivately(target.url, { tor: true });
      return;
    }
    // (Firefox's add-ons manager, and its passwords page: ours in their place.)
    this.load(
      tab,
      /^about:addons([?#]|$)/i.test(target.url)
        ? EXTENSIONS_URL
        : /^about:logins([?#]|$)/i.test(target.url)
          ? PASSWORDS_URL
          : target.url,
    );
    if (tab === this.focusedTab()) this.focusPage();
  },

  /**
   * What a page's link, or one opened from its menu, loads as: no one in
   * particular (a null principal, in the tab's sandbox), never the browser
   * itself, as a typed address is: no other site's SameSite cookies sent
   * with it as if it were typed, nothing a page couldn't load itself.
   *
   * @param {number} [userContextId=0] the tab's sandbox's; 0: none
   * @returns {nsIPrincipal}
   */
  pagePrincipal(userContextId = 0) {
    const privateBrowsingId = this.private ? 1 : 0;
    return Services.scriptSecurityManager.createNullPrincipal({ userContextId: userContextId || 0, privateBrowsingId });
  },

  /**
   * `url` in `tab`, as the user's own going there (as Firefox's address bar
   * does). A Tor tab's (one of ours aside) once Tor's connected: till then
   * it stays as it is, saying how Tor's getting on (its new tab page).
   * `replace`: in place of the page there, in the tab's history.
   * `pastClassifier`: past Firefox's Safe Browsing lists, this load alone.
   * `fromPage`: as a page would load it (pagePrincipal), not as one typed.
   *
   * @param {MosaicTab} tab
   * @param {string} url
   * @param {object} options
   * @param {boolean} [options.replace=false]
   * @param {boolean} [options.pastClassifier=false]
   * @param {boolean} [options.fromPage=false]
   */
  load(tab, url, { replace = false, pastClassifier = false, fromPage = false } = {}) {
    const browser = tab.gtab.linkedBrowser;
    if (!browser) return;
    const tor = Mosaic.tor;
    if (tor.isTor(tab.gtab.userContextId) && tor.info().status !== "ready" && !/^(chrome|about|resource):/i.test(url)) {
      tab.torWaiting = url;
      // (And how: as a page's link, in place of the page there... whichever
      // of torChanged and this loads it once Tor's connected.)
      tab.torWaitingAs = { replace, pastClassifier, fromPage };
      tor.whenReady().then((ready) => {
        if (!ready || tab.torWaiting !== url || !tab.gtab.isConnected) return;
        tab.torWaiting = null;
        tab.torWaitingAs = null;
        this.load(tab, url, { replace, pastClassifier, fromPage });
      });
      return;
    }
    tab.torWaiting = null;
    tab.torWaitingAs = null;
    const loadFlags =
      (replace ? Ci.nsIWebNavigation.LOAD_FLAGS_REPLACE_HISTORY : 0) |
      (pastClassifier ? Ci.nsIWebNavigation.LOAD_FLAGS_BYPASS_CLASSIFIER : 0);
    try {
      const triggeringPrincipal = fromPage
        ? this.pagePrincipal(tab.gtab.userContextId)
        : Services.scriptSecurityManager.getSystemPrincipal();
      browser.fixupAndLoadURIString(url, { triggeringPrincipal, ...(loadFlags ? { loadFlags } : {}) });
    } catch (error) {
      console.error("Mosaic Browser: loading", url, error);
    }
  },

  /**
   * `tab`'s page's address, as Firefox has it; '' if it has none.
   *
   * @param {MosaicTab} tab
   * @returns {string}
   */
  urlOf(tab) {
    try {
      return tab.gtab.linkedBrowser?.currentURI?.spec ?? "";
    } catch {
      return "";
    }
  },

  /**
   * What the address bar shows for a tab: nothing for our own pages (and a
   * new tab's blank), the page's address otherwise.
   *
   * @param {MosaicTab} tab
   * @returns {string} '': nothing shown; for our page in a failed or stopped
   *   one's place, that one's address
   */
  displayUrl(tab) {
    const url = this.urlOf(tab);
    if (isPage(url, BLOCKED_URL) || isPage(url, ERROR_URL)) return this.failedUrlOf(tab);
    if (url === "about:blank" && !this.blankIsEmpty(tab)) return url;
    if (
      !url ||
      url === "about:blank" ||
      url === "about:newtab" ||
      url === "about:home" ||
      url === "about:privatebrowsing"
    )
      return "";
    if (
      isPage(url, NEW_TAB_URL) ||
      isPage(url, DOWNLOADS_URL) ||
      isPage(url, HISTORY_URL) ||
      isPage(url, SETTINGS_URL) ||
      isPage(url, EXTENSIONS_URL) ||
      isPage(url, PASSWORDS_URL) ||
      isPage(url, WELCOME_URL)
    )
      return "";
    return url;
  },

  /**
   * How safe the tab's connection is (securityOf), with what Firefox knows:
   * a page it stopped (a certificate that didn't check out, a dangerous
   * site), or one that's https with something insecure in it.
   *
   * @param {MosaicTab} tab
   * @returns {string|null} securityOf's ('secure', 'onion', 'insecure',
   *   'local', 'file', 'other'; null: nothing to say), or 'dangerous', or
   *   'unchecked' (https, not yet known to be secure)
   */
  securityOfTab(tab) {
    const browser = tab.gtab.linkedBrowser;
    const doc = browser?.documentURI?.spec ?? "";
    // (Our pages in a failed or stopped one's place: as they say it.)
    if (isPage(doc, BLOCKED_URL) || isPage(doc, ERROR_URL)) {
      if (tab.failedThreat === "http") return "insecure"; // (the warning for a site without https)
      if (tab.failedThreat) return "dangerous";
      return isCertificateError(tab.failedCode) ? "insecure" : "other";
    }
    if (/^about:(blocked)/.test(doc)) return "dangerous";
    if (/^about:(certerror|httpsonlyerror)/.test(doc)) return "insecure";
    if (/^about:(neterror|tabcrashed)/.test(doc)) return "other";
    const shownUrl = this.displayUrl(tab);
    let security = securityOf(shownUrl);
    // (An onion site's mark only in a Tor tab: anywhere else its name went
    // to a proxy, or nowhere, not through Tor.)
    if (security === "onion" && !Mosaic.tor.isTor(tab.gtab.userContextId))
      security = /^https:/i.test(shownUrl) ? "secure" : "insecure";
    if (security === "secure") {
      // (Secure only once Firefox says so: not for a tab brought back or
      // asleep, with no connection yet.)
      const state = browser?.securityUI?.state ?? 0;
      if (state & Ci.nsIWebProgressListener.STATE_IS_BROKEN) return "insecure";
      if (!(state & Ci.nsIWebProgressListener.STATE_IS_SECURE)) return "unchecked";
    }
    return security;
  },
};
