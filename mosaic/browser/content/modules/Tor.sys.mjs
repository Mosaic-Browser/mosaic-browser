// @ts-check
/**
 * @file
 * Tor, for private tabs with Tor. Tor's own program (tor.exe, shipped beside
 * ours: the build folder's scripts/build.js) starts as the first such tab
 * opens, and stops a little after the last has closed. Each of those tabs
 * is a private sandbox of its own (Sandboxes.sys.mjs), and everything from
 * it goes through Tor: a SOCKS proxy Tor keeps on this computer only, the
 * names of sites looked up by Tor, not here; each sandbox on circuits of its
 * own (Tor keeps them apart by the name each asks with). Nothing from them
 * goes any other way: until Tor's connected (or if it can't be), what they
 * ask for fails, and a page asked for meanwhile loads once it is
 * (window/shell/going.mjs: load).
 *
 * Around that: in their pages WebRTC is gone and names aren't looked up
 * ahead of links (actors/MosaicPageChild.sys.mjs: torProof; told which
 * sandboxes are Tor's by SHARED); WebRTC anywhere goes only through the
 * proxy a page came through, and a request whose proxy fails never goes
 * direct instead (branding/pref); the address bar asks no search
 * engine for suggestions as they type (window/address-bar.mjs); Safe
 * Browsing's look-ups, from any tab, go through Tor while there's a Tor tab
 * and Tor's connected (applyFilter); their links to other apps (mailto:,
 * zoommtg:...) open none (guardApps); and they're translated only with
 * files already on this computer (guardTranslations). While there's a Tor
 * tab, Firefox's features that would have the browser itself connect
 * because of its page are off (holdPrefs), and with a proxy setup script in
 * use (which would see its addresses, and look them up outside Tor) its
 * requests stop (watchProxy).
 *
 * It isn't Tor Browser: a page can still tell this browser from others
 * (its fingerprint), which Tor Browser makes the same for everyone.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Confine: typeof import("chrome://mosaic/content/modules/Confine.sys.mjs").Confine,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   Subprocess: *,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 *   setInterval: typeof setInterval,
 *   clearInterval: typeof clearInterval,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Confine: "chrome://mosaic/content/modules/Confine.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Subprocess: "resource://gre/modules/Subprocess.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
  setInterval: "resource://gre/modules/Timer.sys.mjs",
  clearInterval: "resource://gre/modules/Timer.sys.mjs",
});

const SHARED = "mosaic:tor"; // (Services.ppmm.sharedData: { contexts: [userContextId, ...] })
// (What Firefox's Safe Browsing requests are made as: UrlClassifierHashCompleter.)
const SAFE_BROWSING_PARTY = "safebrowsing.86868755-6b82-4842-b301-72671a0db32e.mozilla";
const SAFE_BROWSING_CIRCUIT = "mosaic-safebrowsing";
const STOP_AFTER = 30_000; // ms after the last Tor tab's sandbox ends before Tor stops (another may open)
// While there's a Tor tab (holdPrefs), on the default branch and locked:
// never written to prefs.js, back as they were after.
const HELD_PREFS = {
  // A redirect to a local address has Firefox check for a captive portal at
  // once (plain http, the computer's own DNS), then its connectivity: a page
  // could have the real address show when it likes.
  "network.captive-portal-service.enabled": false,
  "network.connectivity-service.enabled": false,
  // Developer tools fetch a page's source maps as the browser.
  "devtools.source-map.client-service.enabled": false,
  // No names looked up ahead of links, anywhere (pages' own flag for it can
  // come too late for a new frame's first document; and those look-ups
  // never pass through the proxy filter). (Held here, not set as the
  // user's own: that was written to prefs.js, and stayed after a crash.)
  "network.dns.disablePrefetch": true,
};
const RESTARTS_MOST = 3; // times Tor that ended by itself is started again for the Tor tabs open, until it's connected once more
const PROXY_CHECK_EVERY = 30_000; // ms, while there's a Tor tab: Windows' own proxy settings can't be watched
const BOOTSTRAPPED = /Bootstrapped (\d+)%(?: \(([^)]*)\))?: (.*)$/;
const PROBLEM = /\[(?:err|warn)\] (.*)$/;
// (Its SOCKS port, which it picks itself, "auto", and says as it opens it.)
const LISTENING = /\[notice\] Opened Socks listener connection \(ready\) on 127\.0\.0\.1:(\d+)\s*$/;

/**
 * Tor's program as Firefox's Subprocess started it, as far as it's used
 * here.
 *
 * @typedef {{ pid: number, stdout: { readString(): Promise<string> },
 *   wait(): Promise<{ exitCode: number }>, kill(): Promise<*> }} TorProcess
 */

/**
 * Tor for private tabs with Tor, one for the whole browser: its sandboxes, what
 * guards them, Tor's own program and its state.
 */
export const Tor = {
  contexts: new Set(), // the Tor sandboxes' userContextIds
  circuits: new Map(), // userContextId -> how many new circuits it's asked for (in the name it asks Tor with)
  lookupCircuit: 0, // (Safe Browsing's look-ups' circuit: a new one with each "New circuit")
  process: /** @type {TorProcess|null} */ (null),
  port: 0,
  stopping: false,
  stopTimer: /** @type {number|null} */ (null),
  filtering: false, // (on from the first Tor tab on, for good: see applyFilter)
  appsGuarded: false, // (likewise: guardApps)
  translationsGuarded: false, // (and guardTranslations)
  prefsWere: /** @type {Record<string, *>|null} */ (null), // the HELD_PREFS' defaults as they were, while there's a Tor tab (holdPrefs)
  scripted: false, // a proxy setup script's in use: Tor tabs' requests stopped (watchProxy)
  proxyTimer: /** @type {number|null} */ (null),
  proxyWatched: false,
  ever: new Set(), // every sandbox that was a Tor tab's, this session (ids aren't given out again)
  restarts: 0, // times it's been started again since it last connected (RESTARTS_MOST)
  state: { status: "off", progress: 0, phase: "", tag: "", problem: "" }, // status: off, starting, ready, failed
  listeners: new Set(),
  waiting: /** @type {((ready: boolean) => void)[]} */ ([]), // resolves of whenReady()

  // ---- Its sandboxes ----

  /**
   * Sandbox `userContextId` (a new one: Sandboxes.create) is a Tor tab's:
   * its requests go through Tor from now on, and Tor's started if it isn't.
   *
   * @param {number} userContextId
   */
  use(userContextId) {
    this.contexts.add(userContextId);
    this.ever.add(userContextId);
    lazy.clearTimeout(this.stopTimer);
    this.stopTimer = null;
    this.filter(true);
    this.guardApps();
    this.guardTranslations();
    this.holdPrefs(true);
    this.watchProxy(true);
    this.share();
    this.start();
  },

  /**
   * Sandbox `userContextId` ended (its last tab closed): once none is left,
   * Tor stops a little later.
   *
   * @param {number} userContextId
   */
  release(userContextId) {
    if (!this.contexts.delete(userContextId)) return;
    this.circuits.delete(userContextId);
    this.share();
    if (this.contexts.size) return;
    this.holdPrefs(false);
    this.watchProxy(false);
    lazy.clearTimeout(this.stopTimer);
    this.stopTimer = lazy.setTimeout(() => !this.contexts.size && this.stop(), STOP_AFTER);
  },

  /**
   * HELD_PREFS while there's a Tor tab: on the default branch, locked (so a
   * value the user gave doesn't count either), in memory only.
   *
   * @param {boolean} on false: back as they were
   */
  holdPrefs(on) {
    const defaults = Services.prefs.getDefaultBranch("");
    if (on && !this.prefsWere) {
      this.prefsWere = {};
      for (const [name, value] of Object.entries(HELD_PREFS)) {
        this.prefsWere[name] =
          defaults.getPrefType(name) === Ci.nsIPrefBranch.PREF_BOOL ? defaults.getBoolPref(name) : null;
        defaults.setBoolPref(name, value);
        Services.prefs.lockPref(name);
      }
    } else if (!on && this.prefsWere) {
      for (const [name, was] of Object.entries(this.prefsWere)) {
        Services.prefs.unlockPref(name);
        if (was !== null) defaults.setBoolPref(name, was);
      }
      this.prefsWere = null;
    }
  },

  /**
   * Whether a proxy setup script is in use (Firefox's own setting, WPAD, or
   * Windows' "Use setup script"): it's handed every request's address
   * before Tor's filter is asked (applyFilter), and its look-ups
   * (dnsResolve, isInNet) go to the computer's own DNS.
   *
   * @returns {boolean}
   */
  proxyScript() {
    const type = Services.prefs.getIntPref("network.proxy.type", 5);
    if (type === 2 || type === 4) return true;
    if (type !== 5) return false;
    try {
      const system = Cc["@mozilla.org/system-proxy-settings;1"].getService(Ci.nsISystemProxySettings);
      if (system.PACURI) return true;
      return Services.prefs.getBoolPref("network.proxy.system_wpad", false) && system.systemWPADSetting;
    } catch {
      return false;
    }
  },

  /**
   * While there's a Tor tab: whether a proxy setup script's in use, as the
   * proxy prefs change and every PROXY_CHECK_EVERY (checkProxy).
   *
   * @param {boolean} on false: no longer watched
   */
  watchProxy(on) {
    if (on && !this.proxyWatched) {
      this.proxyWatched = true;
      Services.prefs.addObserver("network.proxy.", this);
      Services.obs.addObserver(this, "http-on-opening-request");
      this.checkProxy();
      this.proxyTimer = lazy.setInterval(() => this.checkProxy(), PROXY_CHECK_EVERY);
    } else if (!on && this.proxyWatched) {
      this.proxyWatched = false;
      Services.prefs.removeObserver("network.proxy.", this);
      Services.obs.removeObserver(this, "http-on-opening-request");
      lazy.clearInterval(this.proxyTimer);
      this.proxyTimer = null;
      this.scripted = false;
    }
  },

  /**
   * With a proxy setup script, Tor stops (or doesn't start), saying why, and
   * Tor tabs' requests are stopped as they're made, before the script is
   * asked (observe). Once there's none, Tor starts again.
   */
  checkProxy() {
    const scripted = this.proxyScript();
    if (scripted === this.scripted) return;
    this.scripted = scripted;
    if (scripted) {
      this.set({ status: "failed", progress: 0, phase: "", tag: "", problem: lazy.L10n.t("prompts-tor-proxy-script") });
      this.process?.kill().catch(() => {});
    } else if (this.contexts.size && !this.process) {
      this.start();
    }
  },

  /**
   * A proxy pref changed: looked at again (checkProxy). A request being opened
   * while a proxy setup script's in use: stopped, if its sandbox is or was a
   * Tor tab's.
   *
   * @param {nsISupports} subject the request (an nsIChannel), for
   *   "http-on-opening-request"
   * @param {string} topic "nsPref:changed" or "http-on-opening-request"
   */
  observe(subject, topic) {
    if (topic === "nsPref:changed") return this.checkProxy();
    if (topic !== "http-on-opening-request" || !this.scripted) return;
    try {
      const channel = subject.QueryInterface(Ci.nsIChannel);
      if (this.ever.has(Number(channel.loadInfo?.originAttributes?.userContextId) || 0))
        channel.cancel(Cr.NS_ERROR_PROXY_CONNECTION_REFUSED);
    } catch {}
  },

  /**
   * Whether sandbox `userContextId` is a Tor tab's (now: not one that's ended).
   *
   * @param {number} userContextId
   * @returns {boolean}
   */
  isTor(userContextId) {
    return this.contexts.has(Number(userContextId) || 0);
  },

  /**
   * A link to another app from a Tor tab (or one that was) opens none, even
   * where Firefox would open it without asking (mailto:, or one always
   * allowed): the app would go online outside Tor. Just a word that it
   * didn't open. (Put in Firefox's way once, at the first Tor tab; those it
   * asks about are turned down in window/permissions.mjs too: askToOpen.)
   */
  guardApps() {
    if (this.appsGuarded) return;
    this.appsGuarded = true;
    const { nsContentDispatchChooser } = ChromeUtils.importESModule(
      "resource://gre/modules/ContentDispatchChooser.sys.mjs",
    );
    const handleURI = nsContentDispatchChooser.prototype.handleURI;
    const tor = this;
    nsContentDispatchChooser.prototype.handleURI = async function (
      /** @type {nsIHandlerInfo} */ handler,
      /** @type {nsIURI} */ uri,
      /** @type {nsIPrincipal} */ principal,
      /** @type {BrowsingContext} */ browsingContext,
      /** @type {*[]} */ ...rest
    ) {
      let ids = [];
      try {
        ids = [browsingContext?.top?.originAttributes?.userContextId, principal?.originAttributes?.userContextId];
      } catch {}
      if (!ids.some((id) => tor.ever.has(Number(id) || 0)))
        return handleURI.call(this, handler, uri, principal, browsingContext, ...rest);
      try {
        const browser = browsingContext.top.embedderElement;
        browser?.documentGlobal?.pbShell?.showNotice?.(lazy.L10n.t("prompts-app-tor", { scheme: uri.scheme }));
      } catch {}
      return undefined;
    };
  },

  /**
   * A Tor tab's page (or one that was) translated only with what's on this
   * computer already: a language's files, and the translator's own, are
   * downloaded from Mozilla by the browser itself, not through Tor, so a
   * page in a language not yet here could have the real address asked of
   * Mozilla as it's translated (by the user, or as Firefox's "Always
   * translate" would). Nothing's downloaded then, and a word says why.
   */
  guardTranslations() {
    if (this.translationsGuarded) return;
    this.translationsGuarded = true;
    const { TranslationsParent } = ChromeUtils.importESModule("resource://gre/actors/TranslationsParent.sys.mjs");
    const translate = TranslationsParent.prototype.translate;
    const tor = this;
    TranslationsParent.prototype.translate = async function (
      /** @type {{ sourceLanguage?: string, targetLanguage?: string }} */ languagePair,
      /** @type {*[]} */ ...rest
    ) {
      let id = 0;
      try {
        id = this.browsingContext?.top?.originAttributes?.userContextId;
      } catch {}
      if (!tor.ever.has(Number(id) || 0)) return translate.call(this, languagePair, ...rest);
      const here = await tor.translationFilesHere(languagePair).catch((error) => {
        console.error("Mosaic Browser: a Tor tab's translation files", error);
        return false;
      });
      if (here) return translate.call(this, languagePair, ...rest);
      try {
        const browser = this.browsingContext.top.embedderElement;
        browser?.documentGlobal?.pbShell?.showNotice?.(lazy.L10n.t("prompts-translate-tor"));
      } catch {}
      return undefined;
    };
  },

  /**
   * Whether translating `languagePair` (as Firefox's TranslationsParent
   * gets its files: getTranslationsEnginePayload) needs nothing downloaded.
   *
   * @param {object} [languagePair={}] as TranslationsParent's translate is
   *   given it
   * @param {string} [languagePair.sourceLanguage]
   * @param {string} [languagePair.targetLanguage]
   * @param {string} [languagePair.sourceVariant]
   * @param {string} [languagePair.targetVariant]
   * @returns {Promise<boolean>} false too if either language is missing
   */
  async translationFilesHere({ sourceLanguage, targetLanguage, sourceVariant, targetVariant } = {}) {
    if (!sourceLanguage || !targetLanguage) return false;
    const { TranslationsParent } = ChromeUtils.importESModule("resource://gre/actors/TranslationsParent.sys.mjs");
    const { TranslationsUtils } = ChromeUtils.importESModule(
      "chrome://global/content/translations/TranslationsUtils.mjs",
    );
    const { RemoteSettings } = ChromeUtils.importESModule("resource://services-settings/remote-settings.sys.mjs");
    const PIVOT = "en";
    const steps =
      sourceLanguage === PIVOT || targetLanguage === PIVOT
        ? [[sourceLanguage, targetLanguage, sourceLanguage === PIVOT ? targetVariant : sourceVariant]]
        : [
            [sourceLanguage, PIVOT, sourceVariant],
            [PIVOT, targetLanguage, targetVariant],
          ];
    const models = RemoteSettings(TranslationsUtils.translationsModelsCollectionName);
    const records = [
      ...(await TranslationsParent.getRecordsForTranslatingToAndFromPair(sourceLanguage, targetLanguage, true)),
    ];
    for (const [from, to, variant] of steps) {
      const needed = records.filter(
        (r) =>
          TranslationsUtils.langTagsMatch(r.sourceLanguage, from) &&
          TranslationsUtils.langTagsMatch(r.targetLanguage, to) &&
          r.variant === variant,
      );
      if (!needed.some((r) => r.fileType === "model")) return false;
      for (const record of needed) if (!(await models.attachments.isDownloaded(record))) return false;
    }
    const wasm = RemoteSettings(TranslationsUtils.translationsWasmCollectionName);
    const major = TranslationsParent.BERGAMOT_MAJOR_VERSION;
    const [engine] = await TranslationsParent.getMaxSupportedVersionRecords(wasm, {
      filters: { name: "bergamot-translator" },
      minSupportedMajorVersion: major,
      maxSupportedMajorVersion: major,
    });
    return Boolean(engine) && (await wasm.attachments.isDownloaded(engine));
  },

  /**
   * A new circuit for sandbox `userContextId`'s requests from now on: it
   * asks Tor by another name, which Tor keeps apart (and so does Firefox,
   * whose open connections are kept by it too). Whether it's a Tor one.
   *
   * @param {number} userContextId
   * @returns {boolean}
   */
  newCircuit(userContextId) {
    const id = Number(userContextId) || 0;
    if (!this.contexts.has(id)) return false;
    this.circuits.set(id, (this.circuits.get(id) ?? 0) + 1);
    this.lookupCircuit++;
    return true;
  },

  /**
   * Pages' processes are told which sandboxes are Tor's before their pages
   * load (sandboxes are made before their tabs).
   */
  share() {
    Services.ppmm.sharedData.set(SHARED, { contexts: [...this.contexts] });
    Services.ppmm.sharedData.flush();
  },

  // ---- Its requests ----

  /**
   * Whether Firefox asks this (applyFilter) of every request: asked from the
   * first Tor tab on, and for good (one from a Tor sandbox goes through Tor's
   * SOCKS port, by the sandbox's own name, so on circuits of its own, Tor
   * looking its site's name up; any other, as it was going to).
   *
   * @param {boolean} on whether Firefox is to ask (applyFilter)
   */
  filter(on) {
    if (on === this.filtering) return;
    const proxies = Cc["@mozilla.org/network/protocol-proxy-service;1"].getService(Ci.nsIProtocolProxyService);
    // (Last of all the filters, so its answer is the one kept: an extension
    // with a proxy of its own, allowed in Tor tabs, is asked first (Firefox
    // puts its filter at 0), and can't take a Tor tab's request off Tor,
    // whenever it began listening.)
    if (on) proxies.registerChannelFilter(this, 0xffffffff);
    else proxies.unregisterChannelFilter(this);
    this.filtering = on;
  },

  /**
   * What Firefox asks of every request, once there's been a Tor tab
   * (nsIProtocolProxyChannelFilter): `callback` is answered Tor's SOCKS port
   * for one from a Tor sandbox (by the sandbox's own name), and for Safe
   * Browsing's look-ups while there's a Tor tab and Tor's connected; a proxy
   * that fails (refuse) for one from a Tor sandbox that's ended, or with Tor
   * not running; `proxy`, as it was going to, for any other.
   *
   * @param {nsIChannel} channel the request
   * @param {nsIProxyInfo} proxy the proxy it was going through (null: none)
   * @param {nsIProxyProtocolFilterResult} callback its onProxyFilterResult is
   *   given the answer
   */
  applyFilter(channel, proxy, callback) {
    let userContextId = 0;
    try {
      userContextId = channel.loadInfo?.originAttributes?.userContextId ?? 0;
    } catch {}
    const proxies = Cc["@mozilla.org/network/protocol-proxy-service;1"].getService(Ci.nsIProtocolProxyService);
    // (Safe Browsing's look-ups, made for no tab in particular but carrying
    // the start of the hash of a page's address, as one of a Tor tab's may:
    // through Tor too while there's a Tor tab, on circuits of their own, so
    // they never go from here at the moment a Tor tab's page loads. Until
    // Tor's connected, as they were: nothing of a Tor tab's gets out
    // meanwhile, and Firefox stops asking, for every tab, for half an hour
    // or more after a couple fail. A slow Tor can still time some out.)
    if (this.contexts.size && this.isSafeBrowsingLookup(channel)) {
      if (this.state.status === "ready" && this.port) {
        return callback.onProxyFilterResult(
          proxies.newProxyInfoWithAuth(
            "socks",
            "127.0.0.1",
            this.port,
            `${SAFE_BROWSING_CIRCUIT}-${this.lookupCircuit}`,
            "tor",
            "",
            "",
            Ci.nsIProxyInfo.TRANSPARENT_PROXY_RESOLVES_HOST,
            0xffffffff,
            null,
          ),
        );
      }
    }
    // (A Tor sandbox that's ended: what's still making requests in it (a
    // service worker winding down, a download) never goes out directly.
    // Port 9 on this computer: nothing's there, so it fails.)
    if (!this.contexts.has(userContextId)) {
      if (!this.ever.has(userContextId)) return callback.onProxyFilterResult(proxy);
      return this.refuse(channel, callback, proxy);
    }
    // (Tor gone, or not started: stopped, as above. Starting, to its port,
    // where Tor holds them till it's connected.)
    if (!this.port) return this.refuse(channel, callback, proxy);
    const name = `mosaic-${userContextId}-${this.circuits.get(userContextId) ?? 0}`;
    const through = proxies.newProxyInfoWithAuth(
      "socks",
      "127.0.0.1",
      this.port,
      name,
      "tor",
      "",
      "",
      Ci.nsIProxyInfo.TRANSPARENT_PROXY_RESOLVES_HOST,
      0xffffffff,
      null,
    );
    return callback.onProxyFilterResult(through);
  },

  /**
   * A request that may go only through Tor, there being none: stopped as it
   * is (the proxy a failure, should it still go on: port 9 on this computer,
   * where nothing's meant to be). Never sent out directly.
   *
   * @param {nsIChannel} channel
   * @param {nsIProxyProtocolFilterResult} callback
   * @param {nsIProxyInfo} proxy answered only if the failing proxy can't be
   *   made
   */
  refuse(channel, callback, proxy) {
    try {
      channel.cancel(Cr.NS_ERROR_PROXY_CONNECTION_REFUSED);
    } catch {}
    const proxies = Cc["@mozilla.org/network/protocol-proxy-service;1"].getService(Ci.nsIProtocolProxyService);
    return callback.onProxyFilterResult(
      proxies.newProxyInfo(
        "socks",
        "127.0.0.1",
        9,
        "",
        "",
        Ci.nsIProxyInfo.TRANSPARENT_PROXY_RESOLVES_HOST,
        0xffffffff,
        null,
      ) ?? proxy,
    );
  },

  /**
   * Whether `channel` is Safe Browsing asking for the full hashes that start
   * as a page's address's does (to a provider's gethashURL), not for its lists.
   *
   * @param {nsIChannel} channel
   * @returns {boolean}
   */
  isSafeBrowsingLookup(channel) {
    try {
      if (channel.loadInfo?.originAttributes?.firstPartyDomain !== SAFE_BROWSING_PARTY) return false;
      const spec = channel.URI?.spec ?? "";
      return Services.prefs
        .getChildList("browser.safebrowsing.provider.")
        .filter((pref) => pref.endsWith(".gethashURL"))
        .some((pref) => {
          const lookups = Services.prefs.getStringPref(pref, "").split("?")[0];
          return Boolean(lookups) && spec.startsWith(lookups);
        });
    } catch {
      return false;
    }
  },

  // ---- Tor itself ----

  /**
   * Where it's kept (the program's folder: tor\tor.exe and its GeoIP
   * files), and where it keeps what it learns of the network (the profile's
   * tor folder: starting again is quicker for it).
   *
   * @returns {{ exe: nsIFile, geoip: nsIFile, geoip6: nsIFile, data: nsIFile }}
   *   data: the profile's tor folder
   */
  files() {
    const folder = Services.dirsvc.get("GreBinD", Ci.nsIFile);
    folder.append("tor");
    const file = (/** @type {string} */ name) => {
      const f = folder.clone();
      f.append(name);
      return f;
    };
    const data = Services.dirsvc.get("ProfD", Ci.nsIFile);
    data.append("tor");
    return { exe: file("tor.exe"), geoip: file("geoip"), geoip6: file("geoip6"), data };
  },

  /**
   * Tor started (tor.exe, confined, its SOCKS on a port of this computer's
   * that it picks itself and says: heard), unless it's running or starting
   * already, or a proxy setup script's in use. Its state says how it goes:
   * "starting", then "ready", or "failed" with the problem (never thrown).
   * If it ends by itself with Tor tabs open, it's started again,
   * RESTARTS_MOST times at most until it's connected once more.
   * (The port isn't picked here and handed to it: between the two, another
   * program could take it, and have what a Tor tab sends.)
   */
  async start() {
    if (this.process || this.state.status === "starting") return;
    if (this.scripted) return; // (checkProxy says why, and starts it once there's no script)
    this.stopping = false;
    this.set({ status: "starting", progress: 0, phase: lazy.L10n.t("prompts-tor-starting"), tag: "", problem: "" });
    try {
      const { exe, geoip, geoip6, data } = this.files();
      if (!exe.exists()) throw new Error(lazy.L10n.t("prompts-tor-missing"));
      if (!data.exists()) data.create(Ci.nsIFile.DIRECTORY_TYPE, 0o700);
      // (Its settings all given here: an empty torrc of its own, so one of
      // the user's own for another Tor isn't read.)
      const torrc = data.clone();
      torrc.append("torrc");
      // (Emptied each time: tor.exe can write its folder, so one it wrote
      // itself would otherwise be read the next time it starts.)
      if (torrc.exists()) torrc.remove(false);
      torrc.create(Ci.nsIFile.NORMAL_FILE_TYPE, 0o600);
      this.port = 0; // (till Tor says which it's opened: nothing of a Tor tab's is sent anywhere meanwhile)
      // (Its torrc and data folder named from where it starts, the data
      // folder, not by their whole paths: tor.exe reads its arguments and
      // opens files in the Windows code page, where a profile under a name
      // like Иван or Łukasz can't be written. Where it starts is given it
      // whole, in Unicode. It still makes the torrc's name whole itself, in
      // the code page, so one it can't open is taken as the empty one it is.)
      const args = [
        "-f",
        torrc.leafName,
        "--defaults-torrc",
        torrc.leafName,
        "--ignore-missing-torrc",
        "--SocksPort",
        "127.0.0.1:auto IsolateSOCKSAuth",
        "--DataDirectory",
        ".",
        "--ClientOnly",
        "1",
        "--AvoidDiskWrites",
        "1",
        "--Log",
        "notice stdout",
        // (It ends itself if the browser does, rather than staying behind.)
        "--__OwningControllerProcess",
        String(Services.appinfo.processID),
      ];
      // (The GeoIP files likewise from where it starts, where that names them in plain letters.)
      const from = (/** @type {nsIFile} */ file) => {
        try {
          const relative = file.getRelativePath(data);
          if (/^[\x20-\x7e]+$/.test(relative) && !relative.includes(":")) return relative;
        } catch {}
        return file.path;
      };
      if (geoip.exists()) args.push("--GeoIPFile", from(geoip));
      if (geoip6.exists()) args.push("--GeoIPv6File", from(geoip6));
      // (Started with less than the browser has: Confine.sys.mjs. Where
      // that can't be made, not started, saying so: never with all the
      // browser has.)
      let confined = null;
      try {
        confined = await lazy.Confine.prepare("tor", { folder: data, programFolder: exe.parent });
        if (!confined && lazy.Confine.enabled) throw new Error("no restricted token"); // (none at all: turned off, mosaic.helpers.confined)
      } catch (error) {
        console.error("Mosaic Browser: Tor not confined, so not started", error);
        // (Kept for the smoke test to read, as `confined` below is: neither is among its fields above.)
        /** @type {*} */ (this).notConfinedBecause = String(error?.message ?? error);
        throw new Error(lazy.L10n.t("prompts-tor-not-confined"));
      }
      /** @type {TorProcess} */
      let proc;
      try {
        proc = await lazy.Subprocess.call({
          command: exe.path,
          arguments: args,
          stderr: "stdout",
          workdir: data.path,
          token: confined?.token,
          environment: confined?.environment,
        });
      } finally {
        confined?.close();
      }
      /** @type {*} */ (this).confined = Boolean(confined);
      this.process = proc;
      // (Stopped while it was being started: ended, now there's something to end.)
      if (this.stopping) proc.kill().catch(() => {});
      this.read(proc);
      proc.wait().then(({ exitCode }) => {
        if (this.process !== proc) return;
        this.process = null;
        this.port = 0; // (its port no more: nothing of a Tor tab's is sent there)
        const asked = this.stopping;
        if (asked) this.set({ status: "off", progress: 0, phase: "", tag: "", problem: "" });
        else
          this.set({
            status: "failed",
            progress: 0,
            phase: "",
            tag: "",
            problem: this.state.problem || lazy.L10n.t("prompts-tor-stopped", { code: String(exitCode) }),
          });
        // (Tor tabs open still: one opened while it was being stopped, which
        // found it there and didn't start it; or it ended by itself under
        // them. Started again, for them: a few times at most, if it keeps
        // ending, until it's connected once more. Their requests are
        // stopped meanwhile, never sent directly: applyFilter.)
        if (this.contexts.size && (asked || this.restarts++ < RESTARTS_MOST)) this.start();
      });
    } catch (error) {
      console.error("Mosaic Browser: starting Tor", error);
      this.process = null;
      this.port = 0; // (its port no more: nothing of a Tor tab's is sent there)
      if (this.stopping && !this.contexts.size)
        this.set({ status: "off", progress: 0, phase: "", tag: "", problem: "" });
      else this.set({ status: "failed", progress: 0, phase: "", tag: "", problem: String(error?.message ?? error) });
    }
  },

  /**
   * What Tor says as it goes: how far it's got connecting (100%: ready),
   * and what's gone wrong, if anything has.
   *
   * @param {TorProcess} proc Tor's process (Subprocess's), its output read till it
   *   ends
   */
  async read(proc) {
    let rest = "";
    try {
      for (;;) {
        const text = await proc.stdout.readString();
        if (!text) break;
        const lines = (rest + text).split(/\r?\n/);
        rest = lines.pop();
        for (const line of lines) this.heard(line, proc);
      }
    } catch {}
  },

  /**
   * One line of what Tor says: the port it's opened for SOCKS (its own
   * process's word for it, while it's the one running: kept as its port);
   * how far it's got connecting, into its state (100%: "ready", its port
   * known); or, until it's ready, a problem (an error's or a warning's
   * words). Any other line is passed over.
   *
   * @param {string} line
   * @param {object} [proc] Tor's process that said it
   */
  heard(line, proc = null) {
    const listening = LISTENING.exec(line);
    if (listening) {
      if (proc && this.process === proc && !this.port) this.port = Number(listening[1]);
      return;
    }
    const boot = BOOTSTRAPPED.exec(line);
    if (boot) {
      const progress = Math.max(0, Math.min(100, Number(boot[1]) || 0));
      if (progress === 100) this.restarts = 0;
      // (Connected, its port never said: not ready, nothing could be sent through it.)
      const ready = progress === 100 && (Boolean(this.port) || !proc);
      if (progress === 100 && !ready)
        console.error("Mosaic Browser: Tor is connected, but never said which port it opened");
      this.set({
        status: ready ? "ready" : "starting",
        progress,
        phase: boot[3].trim(),
        tag: boot[2] ?? "",
        problem: "",
      });
      return;
    }
    const problem = PROBLEM.exec(line);
    if (problem && this.state.status !== "ready") this.set({ problem: problem[1].trim().slice(0, 300) });
  },

  /**
   * Tor stopped: its state is "off" once its program has ended (at once if it
   * wasn't running; while it's being started, once it has been and is ended).
   * Started again by itself if a Tor tab's opened meanwhile.
   */
  stop() {
    lazy.clearTimeout(this.stopTimer);
    this.stopTimer = null;
    const proc = this.process;
    if (!proc && this.state.status === "starting") {
      this.stopping = true; // (start ends it, once there's a program to end)
      return;
    }
    if (!proc) {
      if (this.state.status !== "off") this.set({ status: "off", progress: 0, phase: "", tag: "", problem: "" });
      return;
    }
    this.stopping = true;
    proc.kill().catch(() => {});
  },

  // ---- Its state, for those showing it ----

  /**
   * Its state (a copy): status ("off", "starting", "ready" or "failed"),
   * progress (0 to 100), phase and tag (Tor's words for where it's got), and
   * problem (why it failed, or what's going wrong).
   *
   * @returns {TorInfo}
   */
  info() {
    return { ...this.state };
  },

  /**
   * `listener(info)` on every change; answers how to stop.
   *
   * @param {(info: { status: string, progress: number, phase: string, tag:
   *   string, problem: string }) => void} listener given what info() gives
   * @returns {() => boolean} called, stops it
   */
  onChange(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  },

  /**
   * Its state changed by `changes`: those waiting (whenReady) are answered once
   * it's ready, failed or off, and every listener's told.
   *
   * @param {object} changes the state's fields that change
   */
  set(changes) {
    this.state = { ...this.state, ...changes };
    if (this.state.status === "ready") for (const resolve of this.waiting.splice(0)) resolve(true);
    if (this.state.status === "failed" || this.state.status === "off")
      for (const resolve of this.waiting.splice(0)) resolve(false);
    for (const listener of this.listeners) {
      try {
        listener(this.info());
      } catch (error) {
        console.error("Mosaic Browser: Tor's state", error);
      }
    }
  },

  /**
   * Resolves true once Tor's connected (at once if it is), false if it
   * stops or can't start.
   *
   * @returns {Promise<boolean>} false at once if it isn't starting
   */
  whenReady() {
    if (this.state.status === "ready") return Promise.resolve(true);
    if (this.state.status !== "starting") return Promise.resolve(false);
    return new Promise((resolve) => this.waiting.push(resolve));
  },

  QueryInterface: ChromeUtils.generateQI(["nsIProtocolProxyChannelFilter", "nsIObserver"]),
};
