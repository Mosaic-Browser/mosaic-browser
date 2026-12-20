// @ts-check
/**
 * @file
 * Our pages in tabs (ui/pages: the new tab page, settings, downloads, the
 * warning page): each reaches what's behind it through its bridge, and
 * only for itself: a page's messages are only taken from that page. And
 * opening them. (Part of a window's Shell: shell.mjs.)
 */
import {
  Mosaic,
  Layout,
  NEW_TAB_URL,
  DOWNLOADS_URL,
  EXTENSIONS_URL,
  PASSWORDS_URL,
  WELCOME_URL,
  HISTORY_URL,
  SETTINGS_URL,
  BLOCKED_URL,
  ERROR_URL,
  CRASHED,
  isPage,
  isOnion,
} from "./common.mjs";
const { History } = ChromeUtils.importESModule("chrome://mosaic/content/modules/History.sys.mjs");

const HISTORY_MOST = 20000; // the history page's list, at most
const DOWNLOAD_ACTS = new Set([
  "open",
  "show",
  "copy",
  "delete",
  "remove",
  "cancel",
  "retry",
  "keep",
  "discard",
  "folder",
  "clear",
  "pause",
  "resume",
  "stop-seeding",
  "choose",
]);

// Why a page couldn't be loaded, as Chromium says it (our error page shows
// its words), from Firefox's error page for it: its kind
// of failure (`e`), and for a certificate, what was wrong with it.
/** @type {Record<string, string>} */
const NET_ERRORS = {
  dnsNotFound: "ERR_NAME_NOT_RESOLVED",
  connectionFailure: "ERR_CONNECTION_REFUSED",
  netTimeout: "ERR_TIMED_OUT",
  netReset: "ERR_CONNECTION_RESET",
  netInterrupt: "ERR_CONNECTION_CLOSED",
  netOffline: "ERR_INTERNET_DISCONNECTED",
  redirectLoop: "ERR_TOO_MANY_REDIRECTS",
  unknownSocketType: "ERR_SSL_PROTOCOL_ERROR",
  nssFailure2: "ERR_SSL_PROTOCOL_ERROR",
  proxyConnectFailure: "ERR_PROXY_CONNECTION_FAILED",
  proxyResolveFailure: "ERR_PROXY_CONNECTION_FAILED",
  unknownProtocolFound: "ERR_UNKNOWN_URL_SCHEME",
  malformedURI: "ERR_INVALID_URL",
  contentEncodingError: "ERR_CONTENT_DECODING_FAILED",
  corruptedContentErrorv2: "ERR_INVALID_RESPONSE",
  blockedByPolicy: "ERR_BLOCKED_BY_ADMINISTRATOR",
  fileNotFound: "ERR_FILE_NOT_FOUND",
  fileAccessDenied: "ERR_ACCESS_DENIED",
  networkProtocolError: "ERR_HTTP2_PROTOCOL_ERROR",
};
// (By NSS's error number, which the failed load's status carries: a
// security module error, its code the number's negation.)
/** @type {Record<number, string>} */
const CERT_ERRORS = {
  [-8179]: "ERR_CERT_AUTHORITY_INVALID", // SEC_ERROR_UNKNOWN_ISSUER
  [-8172]: "ERR_CERT_AUTHORITY_INVALID", // SEC_ERROR_UNTRUSTED_ISSUER
  [-8156]: "ERR_CERT_AUTHORITY_INVALID", // SEC_ERROR_CA_CERT_INVALID
  [-16370]: "ERR_CERT_AUTHORITY_INVALID", // MOZILLA_PKIX_ERROR_SELF_SIGNED_CERT
  [-16367]: "ERR_CERT_AUTHORITY_INVALID", // MOZILLA_PKIX_ERROR_ISSUER_NO_LONGER_TRUSTED
  [-12276]: "ERR_CERT_COMMON_NAME_INVALID", // SSL_ERROR_BAD_CERT_DOMAIN
  [-8181]: "ERR_CERT_DATE_INVALID", // SEC_ERROR_EXPIRED_CERTIFICATE
  [-8162]: "ERR_CERT_DATE_INVALID", // SEC_ERROR_EXPIRED_ISSUER_CERTIFICATE
  [-16379]: "ERR_CERT_DATE_INVALID", // MOZILLA_PKIX_ERROR_NOT_YET_VALID_CERTIFICATE
  [-16378]: "ERR_CERT_DATE_INVALID", // MOZILLA_PKIX_ERROR_NOT_YET_VALID_ISSUER_CERTIFICATE
  [-8180]: "ERR_CERT_REVOKED", // SEC_ERROR_REVOKED_CERTIFICATE
  [-16368]: "ERR_CERTIFICATE_TRANSPARENCY_REQUIRED", // MOZILLA_PKIX_ERROR_INSUFFICIENT_CERTIFICATE_TRANSPARENCY
};
const NS_ERROR_MODULE_SECURITY = 21;
// What Firefox's blocked page (its `e`) stopped a page for, as the warning
// page says it.
/** @type {Record<string, string>} */
const CLASSIFIED = {
  deceptiveBlocked: "phishing",
  malwareBlocked: "malware",
  unwantedBlocked: "unwanted",
  harmfulBlocked: "harmful",
};

/**
 * `status`: how the failed load ended (onNavigated has it).
 *
 * @param {string} doc the address of Firefox's error page
 * @param {number} status an nsresult
 * @returns {string} "ERR_..."
 */
function failureReason(doc, status) {
  if (/^about:certerror/.test(doc)) {
    const s = status >>> 0;
    const fromSecurity = ((s >>> 16) & 0x1fff) - 0x45 === NS_ERROR_MODULE_SECURITY;
    return (fromSecurity && CERT_ERRORS[-(s & 0xffff)]) || "ERR_CERT_INVALID";
  }
  let kind = "";
  try {
    kind = new URL(doc).searchParams.get("e") ?? "";
  } catch {}
  return NET_ERRORS[kind] ?? (kind ? `ERR_${kind}` : "ERR_FAILED");
}

/**
 * A site that can't be had over https, to be had over http anyway this
 * session (Firefox's HTTPS-Only exemption, as its own error page gives it).
 *
 * @param {string} url
 * @param {FirefoxBrowser} browser the tab's <browser>, for the sandbox it's in
 */
function allowInsecure(url, browser) {
  try {
    const uri = Services.io.newURI(url).mutate().setScheme("http").finalize();
    const principal = Services.scriptSecurityManager.createContentPrincipal(
      uri,
      browser?.contentPrincipal?.originAttributes ?? {},
    );
    Services.perms.addFromPrincipal(
      principal,
      "https-only-load-insecure",
      Ci.nsIHttpsOnlyModePermission.LOAD_INSECURE_ALLOW_SESSION,
      Ci.nsIPermissionManager.EXPIRE_SESSION,
    );
  } catch (error) {
    console.error("Mosaic Browser: going on over http", error);
  }
}

/**
 * What a window's Shell does for our pages in tabs: these are added to its
 * methods (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * One of our pages in a tab (its <browser> is `browser`) has loaded and
   * connected: what it may ask, by which page it is. Its `tab` and `shell`
   * are where it is now: moved to another window, it's that window's
   * (shell/firefox-tabs.mjs: handOver).
   *
   * @param {Element} browser
   * @param {Window} pageWindow the page's own window
   * @param {string} href the page's address
   * @param {(channel: string, args: *[]) => void} deliver the page's end:
   *   what's sent to it
   * @returns {MosaicPage|null} null if `browser` isn't a tab's here
   */
  ownPageConnected(browser, pageWindow, href, deliver) {
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    if (!tab) return null;
    /** @type {MosaicPage} */
    const page = {
      href,
      window: pageWindow,
      tab,
      shell: this,
      send: (channel, ...args) => {
        try {
          if (!Cu.isDeadWrapper(pageWindow) && !pageWindow.closed) deliver(channel, Cu.cloneInto(args, pageWindow));
        } catch {}
      },
      receive: (channel, args) =>
        page.tab.page === page ? page.shell.pageMessage(page.tab, page, channel, args) : undefined,
      answer: (channel, args) =>
        page.tab.page === page ? page.shell.pageQuestion(page.tab, page, channel, args) : null,
    };
    tab.page = page;
    pageWindow.addEventListener("unload", () => {
      if (page.tab.page === page) page.tab.page = null;
    });
    if (isPage(href, NEW_TAB_URL)) tab.homeInSplit = Boolean(this.groupForTab(tab.id)?.layout.isSplit);
    // (The welcome tour, up: the window's own controls put away now.)
    if (isPage(href, WELCOME_URL)) pageWindow.setTimeout(() => this.sendState(), 0);
    // (A settings page opened at a section: there it goes.)
    if (isPage(href, SETTINGS_URL) && tab.settingsSection) {
      const section = tab.settingsSection;
      tab.settingsSection = null;
      pageWindow.setTimeout(() => page.send("settings:go", section), 0);
    }
    // (A Passwords page not loaded when it was asked to search or go somewhere: told now.)
    if (isPage(href, PASSWORDS_URL) && tab.passwordsWanted) {
      const { find, section } = tab.passwordsWanted;
      tab.passwordsWanted = null;
      pageWindow.setTimeout(() => (find ? page.send("passwords:find", find) : page.send("passwords:go", section)), 0);
    }
    // (Any other page of ours told something before it was loaded: tellPage.)
    if (tab.pageWanted) {
      const { url, channel, args } = tab.pageWanted;
      tab.pageWanted = null;
      if (isPage(href, url)) pageWindow.setTimeout(() => page.send(channel, ...args), 0);
    }
    return page;
  },

  /**
   * `channel` (with `args`) sent to the page of ours at `url` in `tab`: now, if
   * it's loaded; if not (a tab not loaded yet, restored as the browser
   * started, or asleep), once it is (ownPageConnected), the latest asked.
   *
   * @param {MosaicTab} tab
   * @param {string} url the page's address, without what follows # or ?
   * @param {string} channel
   * @param {...*} args
   */
  tellPage(tab, url, channel, ...args) {
    if (tab.page) tab.page.send(channel, ...args);
    else tab.pageWanted = { url, channel, args };
  },

  /**
   * What one of our pages in a tab sends: taken by which page it is (`page`),
   * and passed on to what it's for. Anything that isn't that page's to say is
   * left.
   *
   * @param {MosaicTab} tab
   * @param {MosaicPage} page ownPageConnected's
   * @param {string} channel
   * @param {*[]} args
   * @returns {*} nothing the page is given
   */
  pageMessage(tab, page, channel, args) {
    const [a, b] = args;
    if (isPage(page.href, NEW_TAB_URL) && channel === "home") return this.homeMessage(tab, String(a), args.slice(1));
    if (isPage(page.href, SETTINGS_URL) && channel === "settings:set") return Mosaic.settings.set(this, String(a), b);
    if (isPage(page.href, DOWNLOADS_URL) && channel === "downloads:act" && DOWNLOAD_ACTS.has(String(a))) {
      return Mosaic.downloads.act(String(a), String(b ?? ""), this, { scope: this.downloadsScope(tab) });
    }
    // (A torrent's files, downloaded or not, from its details.)
    if (isPage(page.href, DOWNLOADS_URL) && channel === "downloads:files" && String(a).startsWith("t:")) {
      return Mosaic.torrents
        .setWanted(String(a), Array.isArray(b) ? b.slice(0, 100000) : [], Boolean(args[2]))
        .catch((error) => console.error("Mosaic Browser: a torrent's files", error));
    }
    if (isPage(page.href, BLOCKED_URL) && channel === "safety") return this.leaveWarning(tab, String(a));
    if (isPage(page.href, ERROR_URL) && channel === "onion" && a === "open") return this.openOnionWithTor(tab);
    if (isPage(page.href, ERROR_URL) && channel === "error" && a === "retry") return this.reloadTab(tab);
    if (isPage(page.href, HISTORY_URL) && channel === "history:act") return this.historyAct(tab, String(a), b);
    if (isPage(page.href, HISTORY_URL) && channel === "sessions:act")
      return this.sessionsAct?.(String(a), b == null ? "" : String(b).slice(0, 40));
    return undefined;
  },

  // ---- The warning page (safe browsing), and the error page ----

  /**
   * A page in `gtab` stopped for being on a site known for phishing or
   * malware (SafeBrowsing.sys.mjs): the warning page in its place, from
   * where the user can go back or, knowing better, on.
   *
   * @param {FirefoxTab} gtab Firefox's tab
   * @param {string} url the address that was stopped
   * @param {string} threat what the site's known for, as the warning page says
   *   it ("phishing", "malware"...)
   */
  showWarning(gtab, url, threat) {
    const tab = this.tabOf(gtab);
    if (!tab) return;
    this.whenStopped(tab, () => {
      tab.failedUrl = url;
      tab.failedThreat = threat;
      this.load(tab, `${BLOCKED_URL}?${new URLSearchParams({ url, threat })}`);
      this.sendStateSoon();
    });
  },

  /**
   * `fn` once Firefox is done with the tab's load that was stopped (or that
   * failed), which would otherwise stop the next as it winds down.
   *
   * @param {MosaicTab} tab
   * @param {Function} fn not called if the tab has gone by then
   * @returns {*} nothing meant
   */
  whenStopped(tab, fn) {
    const browser = tab.gtab.linkedBrowser;
    if (!browser) return;
    const run = () => this.tabs.has(tab.id) && fn();
    if (!browser.webProgress?.isLoadingDocument) return run();
    let done = false;
    const listener = {
      onStateChange: (
        /** @type {*} */ b,
        /** @type {nsIWebProgress} */ webProgress,
        /** @type {nsIRequest} */ request,
        /** @type {number} */ flags,
      ) => {
        if (b !== browser || !webProgress?.isTopLevel || !(flags & Ci.nsIWebProgressListener.STATE_STOP)) return;
        finish();
      },
    };
    const finish = () => {
      if (done) return;
      done = true;
      this.gBrowser.removeTabsProgressListener(listener);
      this.window.setTimeout(run, 0);
    };
    this.gBrowser.addTabsProgressListener(listener);
    this.window.setTimeout(finish, 1000);
    return undefined;
  },

  /**
   * A tab's page couldn't be loaded (Firefox's error page for it, `doc`), or
   * its page's process died (its crashed tab page): our page saying so, in
   * its place in the tab's history. A page Firefox's Safe Browsing stopped:
   * the warning page (showClassified). A site that can't be had over https
   * while the user always wants secure connections: the warning page, which
   * can go on over http. (Called as Firefox's page arrives: onNavigated.)
   *
   * @param {MosaicTab} tab
   * @param {string} doc the address of Firefox's page
   * @returns {Promise<void>|void} nothing meant
   */
  showFailure(tab, doc) {
    const browser = tab.gtab.linkedBrowser;
    let failed = browser?.currentURI?.spec ?? "";
    let page;
    if (/^about:blocked/.test(doc)) return this.showClassified(tab, doc, failed);
    if (/^about:httpsonlyerror/.test(doc)) {
      failed = failed.replace(/^https:/i, "http:");
      tab.failedThreat = "http";
      page = `${BLOCKED_URL}?${new URLSearchParams({ url: failed, threat: "http" })}`;
    } else if (/^about:tabcrashed/.test(doc)) {
      tab.failedThreat = null;
      tab.failedCode = CRASHED;
      page = `${ERROR_URL}?${new URLSearchParams({ kind: "crashed", url: failed, reason: "crashed" })}`;
    } else if (isOnion(failed) && !Mosaic.tor.isTor(tab.gtab.userContextId)) {
      // (An onion site, in a tab without Tor: had only through Tor, so the
      // page says so, offering it in a private tab with Tor.)
      tab.failedThreat = null;
      tab.failedCode = failureReason(doc, tab.failStatus);
      page = `${ERROR_URL}?${new URLSearchParams({ kind: "onion", url: failed, reason: tab.failedCode })}`;
    } else {
      tab.failedThreat = null;
      tab.failedCode = failureReason(doc, tab.failStatus);
      page = `${ERROR_URL}?${new URLSearchParams({ url: failed, reason: tab.failedCode })}`;
    }
    tab.failedUrl = failed;
    return this.putInPlace(tab, page);
  },

  /**
   * A page Firefox's own Safe Browsing stopped (`doc`: its blocked page):
   * the warning page in its place, saying whose lists say so: Google's
   * (SafeBrowsing.sys.mjs), credited as Google asks, and only those.
   *
   * @param {MosaicTab} tab
   * @param {string} doc the address of Firefox's blocked page
   * @param {string} url the address that was stopped
   */
  async showClassified(tab, doc, url) {
    const threat = CLASSIFIED[new URL(doc).searchParams.get("e")];
    if (!threat) return; // (an add-on's site: Firefox's own page stays)
    const browser = tab.gtab.linkedBrowser;
    let provider = "";
    try {
      ({ provider } = await browser.browsingContext.currentWindowGlobal
        .getActor("MosaicPage")
        .sendQuery("MosaicPage:Matched"));
    } catch {}
    if (!this.tabs.has(tab.id) || browser.documentURI?.spec !== doc) return; // (gone on meanwhile)
    tab.failedUrl = url;
    tab.failedThreat = threat;
    const source = String(provider).startsWith("google") ? "google" : "browser";
    this.putInPlace(tab, `${BLOCKED_URL}?${new URLSearchParams({ url, threat, source })}`);
  },

  /**
   * Our `page` in place of Firefox's in `tab`, its history entry and all.
   *
   * @param {MosaicTab} tab
   * @param {string} page its address
   */
  putInPlace(tab, page) {
    this.whenStopped(tab, () => {
      try {
        // (Pages kept ready to go back to, let go of first: Firefox brings
        // one back broken into a tab that went into its own process by
        // taking a page's place, as ours does here, and Back then left the
        // tab with no page at all. They load again instead.)
        tab.gtab.linkedBrowser.browsingContext?.sessionHistory?.evictAllDocumentViewers();
        tab.gtab.linkedBrowser.loadURI(Services.io.newURI(page), {
          triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
          loadFlags: Ci.nsIWebNavigation.LOAD_FLAGS_REPLACE_HISTORY,
        });
      } catch (error) {
        console.error("Mosaic Browser: the error page", error);
      }
      this.sendStateSoon();
    });
  },

  /**
   * The onion site that couldn't be had in `tab` (one without Tor), in a
   * new private tab with Tor; this one back where it was before (the page
   * with the link on it), or gone if it was nowhere.
   *
   * @param {MosaicTab} tab
   */
  openOnionWithTor(tab) {
    const url = this.failedUrlOf(tab);
    if (!isOnion(url) || Mosaic.tor.isTor(tab.gtab.userContextId)) return;
    const browser = tab.gtab.linkedBrowser;
    const back = Boolean(browser?.canGoBack);
    this.openPrivately(url, { tor: true });
    if (back) browser.goBack();
    else this.askToClose([tab]);
  },

  /**
   * The address that failed (or was stopped) in `tab`, shown in its place:
   * as it was noted, or as the page in its place says (a tab brought back).
   *
   * @param {MosaicTab} tab
   * @returns {string} "" if there's none
   */
  failedUrlOf(tab) {
    if (tab.failedUrl) return tab.failedUrl;
    try {
      return new URL(this.urlOf(tab)).searchParams.get("url") ?? "";
    } catch {
      return "";
    }
  },

  /**
   * Reload: a page that failed (or was stopped) is tried again where it was.
   *
   * @param {MosaicTab} tab
   */
  reloadTab(tab) {
    const browser = tab?.gtab.linkedBrowser;
    if (!browser) return;
    const url = this.urlOf(tab);
    const failed = isPage(url, ERROR_URL) || isPage(url, BLOCKED_URL) ? this.failedUrlOf(tab) : "";
    // (The address that failed, which a page may have sent it to: loaded
    // as a page would load it, not as one typed.)
    // (A file on this computer, which no page could have sent it to, and
    // none can load: as the user's own going there.)
    if (failed) this.load(tab, failed, { fromPage: !/^file:/i.test(failed) });
    else browser.reload();
  },

  /**
   * From the warning page: back where the user was (or a new tab page), or
   * on to the site, which isn't stopped again this session (for a site
   * without https: Firefox's HTTPS-Only lets it be had over http, for now).
   * Or, for Google's lists, Google's advisory, in a new tab.
   *
   * @param {MosaicTab} tab
   * @param {string} type "back", "proceed" or "advisory"
   * @returns {*} nothing meant
   */
  leaveWarning(tab, type) {
    const browser = tab.gtab.linkedBrowser;
    if (type === "advisory")
      return this.openFromPage(
        tab,
        Services.prefs.getCharPref("browser.safebrowsing.provider.google5.advisoryURL", ""),
        "foreground",
      );
    if (type === "proceed") {
      // (No warning's showing now: a second click, say.)
      // (Only ever on to a web page: the warning's for one, whatever
      // address the page was opened with says.)
      if (!tab.failedUrl || !/^https?:/i.test(tab.failedUrl) || !isPage(this.urlOf(tab), BLOCKED_URL)) return;
      // (Where the tab is: a choice in a private or Tor tab counts in its
      // sandbox alone, and Google's lists, which Firefox skips for every tab
      // alike, are passed for this load only.)
      const context = Mosaic.safeBrowsing.contextKey(
        tab.gtab.userContextId,
        Boolean(browser.browsingContext?.usePrivateBrowsing),
      );
      const everyday = context === Mosaic.safeBrowsing.contextKey();
      if (tab.failedThreat === "http") allowInsecure(tab.failedUrl, browser);
      else if (tab.failedThreat === "listed") Mosaic.shields.allowPage(tab.failedUrl, context);
      else Mosaic.safeBrowsing.allow(tab.failedUrl, context);
      // (In the warning's place: Back goes to where the user was before it.)
      this.load(tab, tab.failedUrl, {
        replace: true,
        pastClassifier: !everyday && tab.failedThreat !== "http" && tab.failedThreat !== "listed",
      });
      return;
    }
    if (type !== "back") return;
    if (browser.canGoBack) browser.goBack();
    else this.load(tab, NEW_TAB_URL);
  },

  /**
   * What one of our pages in a tab asks, answered by which page it is (`page`):
   * the new tab page's shortcuts and background, the settings, history's and
   * downloads' lists, and what the extensions, Passwords and welcome pages ask.
   * Null for anything that isn't that page's to ask.
   *
   * @param {MosaicTab} tab
   * @param {MosaicPage} page ownPageConnected's
   * @param {string} channel
   * @param {*[]} args
   * @returns {Promise<*>} the answer
   */
  async pageQuestion(tab, page, channel, args) {
    const [a, b] = args;
    if (isPage(page.href, NEW_TAB_URL)) {
      const home = Mosaic.home;
      switch (channel) {
        case "home:get": {
          const inSplit = Boolean(this.groupForTab(tab.id)?.layout.isSplit);
          tab.homeInSplit = inSplit;
          // (A private tab's: its own page instead, which kind; one with
          // Tor's, how Tor's getting on. A tab of Firefox's own private
          // window is a private tab's. Nothing of the shortcuts' and top
          // sites' then, nor their icons fetched, which wouldn't be
          // through Tor.)
          const box = this.sandboxOf(tab);
          const privately = box?.private
            ? { kind: box.tor ? "tor" : "private", color: box.color, number: box.number }
            : !box && this.private
              ? { kind: "private", color: Mosaic.sandboxes.COLORS.private, number: 0 }
              : null;
          if (privately)
            return /** @satisfies {HomePageData} */ ({
              shortcuts: [],
              splits: [],
              inSplit,
              suggestions: [],
              icons: {},
              animated: home.animated(),
              privately,
              tor: box?.tor ? Mosaic.tor.info() : null,
            });
          /** @type {HomePageData} */
          const view = { ...(await home.view(inSplit)), privately, tor: null };
          if (!tab.customizeOnOpen) return view;
          tab.customizeOnOpen = false;
          return { ...view, customize: true };
        }
        case "home:background":
          return home.background.image();
        case "home:background-pick":
        case "home:background-link": {
          const result =
            channel === "home:background-pick"
              ? await home.background.pick(this.window)
              : await home.background.fromLink(String(a ?? "").slice(0, 4000));
          if (result.ok) home.notify();
          return result;
        }
      }
    }
    if (isPage(page.href, SETTINGS_URL)) {
      if (channel === "settings:get") return Mosaic.settings.state();
      if (channel === "settings:act") return Mosaic.settings.act(this, String(a), b);
    }
    if (isPage(page.href, HISTORY_URL) && channel === "sessions:list") return this.sessionsState?.() ?? null;
    if (isPage(page.href, HISTORY_URL) && channel === "history:list") {
      // (As many as asked for, up to HISTORY_MOST: past that, searching
      // finds the rest, and "Show more" goes.)
      const wanted = Math.max(1, Math.min(Number(b?.limit) || 200, HISTORY_MOST));
      const before = Number(b?.before);
      const items = await History.visits({
        text: String(a ?? "").slice(0, 200),
        before: Number.isFinite(before) && before > 0 ? before : null,
        limit: wanted + 1,
      });
      return { items: items.slice(0, wanted), more: items.length > wanted && wanted < HISTORY_MOST };
    }
    if (isPage(page.href, EXTENSIONS_URL)) return this.answerExtensionsPage?.(tab, channel, args) ?? null;
    if (isPage(page.href, PASSWORDS_URL)) return this.answerPasswordsPage?.(tab, channel, args) ?? null;
    if (isPage(page.href, WELCOME_URL)) return this.answerWelcomePage?.(tab, channel, args) ?? null;
    if (isPage(page.href, DOWNLOADS_URL) && channel === "downloads:details") {
      return String(a).startsWith("t:")
        ? Mosaic.torrents.details(String(a)).catch(() => /** @type {*} */ (null))
        : null;
    }
    // (A private tab's own, in a tab of its sandbox: said so.)
    if (isPage(page.href, DOWNLOADS_URL) && channel === "downloads:list") {
      const wanted = Math.max(1, Math.min(Number(b) || 200, 10000));
      const scope = this.downloadsScope(tab);
      const items = await Mosaic.downloads.list({ limit: wanted + 1, query: String(a ?? "").slice(0, 200), scope });
      const sandbox = scope ? this.sandboxOf(tab) : null;
      return {
        items: items.slice(0, wanted),
        more: items.length > wanted,
        private: sandbox ? { number: sandbox.number, tor: Boolean(sandbox.tor) } : null,
      };
    }
    return null;
  },

  /**
   * What the new tab page sends.
   *
   * @param {MosaicTab} tab the tab the page is in
   * @param {string} type "shortcut-save", "split-open", "type"...
   * @param {*[]} args what came with it
   * @returns {*} nothing the page is given
   */
  homeMessage(tab, type, args) {
    const home = Mosaic.home;
    switch (type) {
      case "shortcut-save":
        return home.saveShortcut(args[0]);
      case "shortcut-remove":
        return home.removeShortcut(String(args[0]));
      case "shortcut-move":
        return home.moveShortcut(String(args[0]), args[1] == null ? null : String(args[1]));
      case "split-update":
        return home.updateSplit(args[0]);
      case "split-remove":
        return home.removeSplit(String(args[0]));
      case "shortcut-restore":
        return home.restoreShortcut(args[0], args[1]);
      case "split-restore":
        return home.restoreSplit(args[0], args[1]);
      case "background-remove":
        return home.background.remove().then(() => home.notify());
      case "frosted":
        home.background.setFrosted(args[0] === true);
        return home.notify();
      case "animated":
        home.setAnimated(args[0] === true);
        return home.notify();
      case "blur":
        home.background.setBlur(args[0]);
        return home.notify();
      case "shortcuts-layout":
        home.setShortcutsLayout({ align: String(args[0]?.align ?? ""), perRow: Number(args[0]?.perRow ?? 0) });
        return home.notify();
      case "type":
        return this.typeInAddress(tab, String(args[0] ?? "").slice(0, 4000));
      // A shortcut opened elsewhere: in this tab's sandbox, as its page would.
      case "shortcut-open": {
        const url = String(args[0] ?? "");
        if (!/^https?:/i.test(url)) return undefined;
        if (args[1] === "window")
          return void this.window.openTrustedLinkIn(url, "window", { userContextId: tab.gtab.userContextId || 0 });
        return this.openFromPage(tab, url, "background");
      }
      // A private tab's page: Tor in this tab instead (a new sandbox, with
      // Tor, in its place); Tor started again, if it couldn't be.
      case "use-tor": {
        const box = this.sandboxOf(tab);
        return (
          (box ? box.private && !box.tor : this.private) &&
          this.sandboxTab(tab, { tor: true }).catch((error) =>
            console.error("Mosaic Browser: Tor in a private tab", error),
          )
        );
      }
      case "tor-retry":
        // (Or stopped, with this tab still open: opened as it was stopping.)
        return (
          Mosaic.tor.isTor(tab.gtab.userContextId) &&
          ["failed", "off"].includes(Mosaic.tor.info().status) &&
          Mosaic.tor.start()
        );
      case "split-open": {
        const split = home.findSplit(String(args[0]));
        if (split) this.openSavedSplit(tab.id, split);
        return undefined;
      }
    }
    return undefined;
  },

  /**
   * A saved split opened from the new tab page: it takes that tab's place.
   * Its tabs saved as sandboxed open in new sandboxes, signed out (those
   * that shared one sharing one again: describeSplit).
   *
   * @param {string} homeTabId the tab the new tab page is in
   * @param {SavedSplit} saved the split as the new tab page keeps it (its tree,
   *   its panes and their tabs)
   */
  openSavedSplit(homeTabId, saved) {
    const group = this.groupForTab(homeTabId);
    const home = this.tabs.get(homeTabId);
    if (!group || !home || group.layout.isSplit) return;
    const sandboxes = new Map(); // its number in the split -> a new sandbox's userContextId
    const sandboxFor = (/** @type {SessionTab} */ { sandbox: n, private: isPrivate, tor }) => {
      if (!n) return 0;
      if (!sandboxes.has(n))
        sandboxes.set(n, Mosaic.sandboxes.create({ isPrivate: Boolean(isPrivate), tor: Boolean(tor) }).userContextId);
      return sandboxes.get(n);
    };
    // (A Tor tab's page, once Tor's connected: load.)
    const open = (/** @type {SessionTab} */ t) => {
      const userContextId = sandboxFor(t) || undefined;
      const tor = Mosaic.tor.isTor(userContextId);
      const tab = this.openTab(tor ? NEW_TAB_URL : t.url || NEW_TAB_URL, { place: () => {}, userContextId });
      if (tor && t.url) this.load(tab, t.url);
      return tab;
    };
    const created = saved.panes.map((pane) => pane.tabs.map(open));
    const { layout, zones } = Layout.fromTemplate(saved.tree, (zone) => created[zone][0].id, 0);
    zones.forEach((pane, zone) => {
      pane.tabs = created[zone].map((tab) => tab.id);
      pane.active = pane.tabs[saved.panes[zone].active] ?? pane.tabs[0];
      pane.barSticky = Boolean(saved.panes[zone].sticky);
    });
    group.layout = layout;
    // (Its name, in the strip: one it was given, as "Workspace".)
    group.name = Mosaic.home.splitName(saved);
    this.activeGroupId = group.id;
    this.applyLayout();
    // (The new tab page it was goes: it's not in any entry now.)
    this.gBrowser.removeTab(home.gtab, { animate: false, skipPermitUnload: true });
    this.focusArrived();
  },

  /**
   * Our page `url` brought to the front if it's open in this window
   * (`match(url, tab)`: whether a tab is it), or opened in a new tab beside
   * the one in front (in sandbox `userContextId`, if one's given).
   *
   * @param {string} url
   * @param {(url: string, tab: MosaicTab) => boolean} match
   * @param {object} [options]
   * @param {((tab: MosaicTab, fresh: boolean) => void)|null} [options.onOpen=null]
   *   called with the tab it's in, and whether that was just opened for it
   * @param {number} [options.userContextId=undefined]
   * @returns {*} nothing meant
   */
  openOwnPage(url, match, { onOpen = null, userContextId = undefined } = {}) {
    // (From a pop-up: in the browser's window in front, or a new one.)
    if (this.popup) {
      const main = this.mainShell();
      return main
        ? main.openOwnPage(url, match, { onOpen, userContextId })
        : void this.window.openTrustedLinkIn(url, "window", { userContextId });
    }
    const open = [...this.tabs.values()].find((t) => match(this.urlOf(t), t));
    if (open) {
      onOpen?.(open, false);
      return this.showTab(open);
    }
    const front = this.focusedTab();
    const tab = this.openTab(url, { place: () => {}, userContextId });
    onOpen?.(tab, true);
    if (front && this.groupForTab(front.id)) return this.placeOpenedTab(tab.id, front.id, true);
    this.activeGroupId = this.addGroup(tab.id).id;
    this.applyLayout();
    this.focusPage();
    return undefined;
  },

  /**
   * The downloads page for `scope`'s downloads (downloadsScope: the tab in
   * front's): a private tab's (or a Tor tab's) in a tab of its own sandbox,
   * so it goes with it; everyone else's in one that isn't private.
   *
   * @param {number} [scope=this.downloadsScope()]
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  openDownloadsPage(scope = this.downloadsScope()) {
    this.openOwnPage(DOWNLOADS_URL, (url, tab) => isPage(url, DOWNLOADS_URL) && this.downloadsScope(tab) === scope, {
      userContextId: scope > 0 ? scope : scope === 0 ? 0 : undefined,
    });
  },

  /**
   * `section`: where on it ('closed': what was closed lately; 'sessions').
   *
   * @param {string} [section=""]
   */
  openHistoryPage(section = "") {
    this.openOwnPage(section ? `${HISTORY_URL}#${section}` : HISTORY_URL, (url) => isPage(url, HISTORY_URL), {
      onOpen: (tab, fresh) => {
        if (section && !fresh) this.tellPage(tab, HISTORY_URL, "history:go", section);
      },
    });
  },

  /**
   * What the history page asks: pages out of history ("remove": their
   * addresses), or to clear browsing data (the settings page, there). Or a
   * page from it in a new window ("open-window", Shift+click), in `tab`'s
   * sandbox, as openFromPage.
   *
   * @param {MosaicTab} tab the tab the history page is in
   * @param {string} type "remove", "clear" or "open-window"
   * @param {*} arg the addresses to remove (string[]), or the one to open
   * @returns {Promise<void>|void} for "remove", once they're out
   */
  historyAct(tab, type, arg) {
    if (type === "remove" && Array.isArray(arg))
      return History.remove(arg.map(String)).catch((error) =>
        console.error("Mosaic Browser: removing from history", error),
      );
    if (type === "clear") return this.openSettingsPage("privacy/clear");
    if (type === "open-window" && /^(https?|file):/i.test(String(arg ?? ""))) {
      return void this.window.openTrustedLinkIn(String(arg), "window", { userContextId: tab.gtab.userContextId || 0 });
    }
    return undefined;
  },

  /**
   * `section`: where on it ('privacy/clear', 'sites/example.com').
   *
   * @param {string} [section=""]
   */
  openSettingsPage(section = "") {
    this.openOwnPage(section ? `${SETTINGS_URL}#${section}` : SETTINGS_URL, (url) => isPage(url, SETTINGS_URL), {
      onOpen: (tab, fresh) => {
        if (!section) return;
        if (!fresh && tab.page) tab.page.send("settings:go", section);
        else tab.settingsSection = section;
      },
    });
  },

  /**
   * Told to our pages showing these, in this window.
   *
   * @param {string} page the page's address (DOWNLOADS_URL, SETTINGS_URL...)
   * @param {string} channel
   * @param {...*} args
   */
  notifyPages(page, channel, ...args) {
    for (const tab of this.tabs.values()) if (tab.page && isPage(tab.page.href, page)) tab.page.send(channel, ...args);
  },
};
