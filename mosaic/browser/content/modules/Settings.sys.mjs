// @ts-check
/**
 * @file
 * The settings page (ui/pages/settings.*): every setting there is, read and
 * changed from one place. The
 * page asks for the lot (state), changes one (set), or asks for something to
 * be done (act); and it's told whenever any of it changes, from wherever
 * (notify: our store, Firefox's preferences and permissions call it), so it
 * always shows what's so.
 *
 * What Firefox has a setting of its own for is kept there (its
 * preferences): secure DNS, always using https, the theme, how it starts,
 * where downloads go. Site settings are Firefox's permissions and its zoom
 * per site; ours (ad blocking put down for a site) are in our store.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   Home: typeof import("chrome://mosaic/content/modules/Home.sys.mjs").Home,
 *   Sites: typeof import("chrome://mosaic/content/modules/Sites.sys.mjs").Sites,
 *   Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes,
 *   Engines: typeof import("chrome://mosaic/content/modules/Engines.sys.mjs").Engines,
 *   DownloadsList: typeof import("chrome://mosaic/content/modules/DownloadsList.sys.mjs").DownloadsList,
 *   Icons: typeof import("chrome://mosaic/content/modules/Icons.sys.mjs").Icons,
 *   Sidebar: typeof import("chrome://mosaic/content/modules/Sidebar.sys.mjs").Sidebar,
 *   Drm: typeof import("chrome://mosaic/content/modules/Drm.sys.mjs").Drm,
 *   Gaming: typeof import("chrome://mosaic/content/modules/Gaming.sys.mjs").Gaming,
 *   SafeBrowsing: typeof import("chrome://mosaic/content/modules/SafeBrowsing.sys.mjs").SafeBrowsing,
 *   Accent: typeof import("chrome://mosaic/content/modules/Accent.sys.mjs").Accent,
 *   Updates: typeof import("chrome://mosaic/content/modules/Updates.sys.mjs").Updates,
 *   Torrents: typeof import("chrome://mosaic/content/modules/Torrents.sys.mjs").Torrents,
 *   Spelling: typeof import("chrome://mosaic/content/modules/Spelling.sys.mjs").Spelling,
 *   Shields: typeof import("resource://mosaic/modules/Shields.sys.mjs").Shields,
 *   TrackingProtection: typeof import("chrome://mosaic/content/modules/TrackingProtection.sys.mjs").TrackingProtection,
 *   Panels: typeof import("chrome://mosaic/content/modules/Panels.sys.mjs").Panels,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   Sanitizer: *,
 *   AddonManager: *,
 *   ShellService: *,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  Home: "chrome://mosaic/content/modules/Home.sys.mjs",
  Sites: "chrome://mosaic/content/modules/Sites.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  Engines: "chrome://mosaic/content/modules/Engines.sys.mjs",
  DownloadsList: "chrome://mosaic/content/modules/DownloadsList.sys.mjs",
  Icons: "chrome://mosaic/content/modules/Icons.sys.mjs",
  Sidebar: "chrome://mosaic/content/modules/Sidebar.sys.mjs",
  Drm: "chrome://mosaic/content/modules/Drm.sys.mjs",
  Gaming: "chrome://mosaic/content/modules/Gaming.sys.mjs",
  SafeBrowsing: "chrome://mosaic/content/modules/SafeBrowsing.sys.mjs",
  Accent: "chrome://mosaic/content/modules/Accent.sys.mjs",
  Updates: "chrome://mosaic/content/modules/Updates.sys.mjs",
  Torrents: "chrome://mosaic/content/modules/Torrents.sys.mjs",
  Spelling: "chrome://mosaic/content/modules/Spelling.sys.mjs",
  Shields: "resource://mosaic/modules/Shields.sys.mjs",
  TrackingProtection: "chrome://mosaic/content/modules/TrackingProtection.sys.mjs",
  Panels: "chrome://mosaic/content/modules/Panels.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Sanitizer: "resource:///modules/Sanitizer.sys.mjs",
  AddonManager: "resource://gre/modules/AddonManager.sys.mjs",
  ShellService: "moz-src:///browser/components/shell/ShellService.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const { readRestTime, restTime } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/core/rest-times.sys.mjs",
);
const { DEFAULT_DNS, DNS_GROUPS, DNS_PROVIDERS, dnsAddress, dnsProvider, dnsProviderAt } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/DnsProviders.sys.mjs",
);
const { checksDnssec, computersChecksDnssec, pingComputersDns, pingDns } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/DnsPing.sys.mjs",
);
const { COMMANDS, setCustomKeys, whyNot } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/core/commands.sys.mjs",
);

// Keyboard shortcuts the user's changed: { [command id]: [combo, ...] },
// only those changed (core/commands.sys.mjs: setCustomKeys). And how the
// settings page groups the commands (each group's name: its id, in
// settings.ftl); any not named here, under More.
const SHORTCUTS = "shortcuts";
/** @type {[string, string[]][]} */
const SHORTCUT_GROUPS = [
  [
    "settings-shortcuts-tabs",
    [
      "new-tab",
      "new-window",
      "close-tab",
      "close-all-tabs",
      "reopen-closed-tab",
      "recently-closed",
      "save-session",
      "sessions",
      "new-workspace",
      "next-workspace",
      "previous-workspace",
      "rename-workspace",
      "delete-workspace",
      "next-tab",
      "previous-tab",
    ],
  ],
  [
    "settings-shortcuts-splits",
    [
      "split-right",
      "split-down",
      "snap-layouts",
      "close-pane",
      "toggle-pane-bar",
      "equalize-panes",
      "focus-left",
      "focus-right",
      "focus-up",
      "focus-down",
      "toggle-scrollable-tabs",
    ],
  ],
  [
    "settings-shortcuts-private",
    [
      "new-private-tab",
      "new-tor-tab",
      "new-sandbox-tab",
      "new-private-window",
      "new-tor-window",
      "new-sandbox-window",
      "sandbox-tab",
      "private-tab",
      "sandbox-beside",
      "private-beside",
      "tor-beside",
      "new-tor-circuit",
      "keep-sandbox",
      "rename-kept-sandbox",
      "delete-kept-sandbox",
    ],
  ],
  [
    "settings-shortcuts-page",
    [
      "focus-address",
      "back",
      "forward",
      "reload",
      "hard-reload",
      "stop",
      "find",
      "find-next",
      "find-previous",
      "find-in-tabs",
      "find-in-tabs-next",
      "find-in-tabs-previous",
      "zoom-in",
      "zoom-out",
      "zoom-reset",
      "bookmark-page",
      "focus-prompt",
      "print",
      "devtools",
    ],
  ],
  [
    "settings-shortcuts-browser",
    [
      "command-palette",
      "history",
      "downloads",
      "toggle-sidebar",
      "bookmarks",
      "toggle-bookmarks-bar",
      "extensions",
      "passwords",
      "addresses",
      "payment-methods",
      "import",
      "welcome",
      "settings",
      "clear-browsing-data",
      "toggle-gaming-mode",
      "quit",
    ],
  ],
];
const HOLD_KEYS_FOR = 2 * 60 * 1000; // ms at most that shortcuts are held off while the page takes new keys

// The theme: Firefox's own built-in themes (the browser's look; sites are
// asked for the same: layout.css.prefers-color-scheme.content-override 2).
/** @type {Record<string, string>} */
const THEMES = {
  system: "default-theme@mozilla.org",
  light: "firefox-compact-light@mozilla.org",
  dark: "firefox-compact-dark@mozilla.org",
};
const STARTUP = ["restore", "newtab"];
// The mouse wheel over a tab's sound icon: how far each notch turns its
// volume (percent), and the key held for it over a pane's tabs that scroll.
const VOLUME_STEPS = [1, 2, 5, 10, 20, 25];
const VOLUME_STEP = 5;
/** @type {('ctrl'|'shift'|'alt')[]} */
const VOLUME_KEYS = ["ctrl", "shift", "alt"];
/** @type {('after'|'next'|'end')[]} */
const OPENED_TABS = ["after", "next", "end"]; // where a tab opened from another goes (openedTabs): the first, to start with
/** @type {('pane'|'split')[]} */
const PEEK_IN_SPLIT = ["pane", "split"]; // what a link's peek is over in a split (peekInSplit: window/peek.mjs): the first, to start with
const EXTERNAL_LINKS = ["normal", "sandbox", "private", "tor", "ask"]; // where links from other apps open (externalLinks: window/links.mjs): the first, to start with
const MEDIA_PLACES = ["strip", "sidebar", "off"];
const SCREENSHOT_PLACES = ["off", "toolbar", "address"]; // where the screenshot button is (screenshotButton: window/tools.mjs): the first, to start with // where the media controls are (mediaControls: window/media.mjs): the first, to start with
const NOTIFY_AFTER = 50; // ms: changes that come together are told of once
// Torrents' settings (Torrents.sys.mjs: DOWNLOAD_ONLY, SEEDING, DOWN_LIMIT, UP_LIMIT).
const TORRENT_DOWNLOAD_ONLY = "mosaic.torrents.downloadOnly";
const TORRENT_SEEDING = "mosaic.torrents.seeding";
const TORRENT_DOWN = "mosaic.torrents.downLimit";
const TORRENT_UP = "mosaic.torrents.upLimit";

// Secure DNS: over HTTPS with a provider (DnsProviders.sys.mjs: DEFAULT_DNS
// unless another's chosen, one of the user's own ('custom') by its address),
// the computer's own DNS only when the provider can't be reached
// (TRR_FIRST), or never (strict: TRR_ONLY, nothing loads then, a public
// Wi-Fi's sign-in page included); or 'off' (the computer's own DNS).
// ('automatic', an older page's choice: the default provider.)
const DNS = [...DNS_PROVIDERS.map((provider) => provider.id), "automatic", "custom", "off"];
const DNS_OWN = "dnsOwn"; // (our store: the address of the user's own provider, kept while another's chosen)
// The provider's plain address, so its own name is looked up without the
// computer's DNS (firefox-branding.js has the default's). Only for its own
// name: another provider's taken to it would fail its certificate, every
// look-up then going to the computer's DNS (or, strict, none at all).
const DNS_BOOTSTRAP = "network.trr.bootstrapAddr";
/**
 * The plain address kept for looking up a provider's own name (DNS_BOOTSTRAP):
 * that of the one at `uri`, or none if it has none to go by.
 *
 * @param {string} uri the provider's address (network.trr.uri)
 */
function setDnsBootstrap(uri) {
  const provider = uri.trim() ? dnsProviderAt(uri.trim()) : dnsProvider(DEFAULT_DNS);
  prefs.setStringPref(DNS_BOOTSTRAP, provider?.bootstrap ? provider.at : "");
}
const TRR_ONLY = 3;
const TRR_FIRST = 2;
const TRR_OFF_BY_CHOICE = 5;

// Fingerprinting protection: Firefox's, standard (its own choice of what's
// varied or hidden, and more: WebGL's
// pixels, the graphics card's maker only, what audio can measure; and a
// canvas's or WebGL's pixels varied as a page reads them, not only as it
// saves them as a picture, which is all Firefox's quicker variation does) or
// strict (all of it, but what breaks sites most; new windows at a rounded
// size, which would open the browser at that size every time, not as it was
// left; and what makes a canvas's or WebGL's pictures different on every
// read, rather than per site: random until a prompt our window never shows
// is answered, and the graphics card's maker made up each time, so a site
// sees through it, and canvas-based tools never work). Nor, in strict, the
// fixed answers Tor Browser gives, which hide a browser only among the many
// that give them, and mark ours out from ordinary Firefox instead: WebGL's
// maker and renderer both "Mozilla" (they're named as standard names them,
// the renderer as a family, "ANGLE (AMD, Radeon R9 200 Series ...), or
// similar"), and a desktop with ten touch points and touch events but no
// touch screen (the real count, collapsed to 0, 1 or 5, as Firefox's
// MaxTouchPointsCollapse has it; touch events only where there's touch).
// Nor what neither Firefox nor Tor Browser does, and breaks sites: WebGL's
// limits cut to the least any graphics card has (while the card's named as
// it is), and WebCodecs gone. Nor what makes a real window look like a
// headless browser's, which bot checks look for and challenge: the screen
// the window's size (and in CSS), the window's outside its inside, at the
// screen's corner, a pointer's place on the screen its place in the page,
// the pixel ratio 1, timers coarser than Firefox's, and no voices to speak
// with. (Standard is the default, with no value of the user's: the branding
// prefs, firefox-branding.js, have it.) Either varies canvas, WebGL and audio
// per site and session (processor cores are Firefox's 4 or 8). Off varies
// nothing, ours included (MosaicPageChild reads FINGERPRINTING_ON), nor what
// Firefox varies with its protection off, nor in a private window (ALSO_OFF).
const STRICT_FINGERPRINTING =
  "+AllTargets,-CSSPrefersColorScheme,-JSDateTimeUTC,-FrameRate,-RoundWindowSize," +
  "-CanvasImageExtractionPrompt,-CanvasExtractionBeforeUserInputIsBlocked,-CanvasExtractionFromThirdPartiesIsBlocked,-WebGLVendorRandomize," +
  "-WebGLRenderInfo,-WebGLVendorConstant,-WebGLRendererConstant,-MaxTouchPoints,-PointerEvents," +
  "-EfficientCanvasRandomization,-WebGLRenderCapability,-WebCodecs," +
  "-ScreenRect,-ScreenAvailRect,-CSSDeviceSize,-CSSResolution,-WindowOuterSize,-WindowScreenXY,-WindowInnerScreenXY," +
  "-MouseEventScreenPoint,-WindowDevicePixelRatio,-ReduceTimerPrecision,-SpeechSynthesis";
// Off: none of it (Firefox's protection itself off; its default's on).
const FINGERPRINTING_ON = "privacy.fingerprintingProtection";
const ALSO_OFF = ["privacy.baselineFingerprintingProtection", "privacy.fingerprintingProtection.pbmode"];

// The security levels offered the first time the browser starts (the
// welcome page), each as the settings it sets: Settings' own, so any can be
// changed after. Balanced is the defaults: all but what Settings says can
// break things (strict fingerprinting, secure DNS with no fallback). What
// has no setting (sandboxes, the vault's encryption, the community lists of
// dangerous sites, downloads held back, cookies kept apart) is the same in
// every one.
/** @type {Record<string, { shieldsEnabled: boolean, httpsOnly: boolean, googleSafeBrowsing: boolean, fingerprinting: string, secureDns: string, dnsStrict: boolean }>} */
const SECURITY_LEVELS = {
  maximum: {
    shieldsEnabled: true,
    httpsOnly: true,
    googleSafeBrowsing: true,
    fingerprinting: "strict",
    secureDns: DEFAULT_DNS,
    dnsStrict: true,
  },
  balanced: {
    shieldsEnabled: true,
    httpsOnly: true,
    googleSafeBrowsing: true,
    fingerprinting: "standard",
    secureDns: DEFAULT_DNS,
    dnsStrict: false,
  },
  minimum: {
    shieldsEnabled: false,
    httpsOnly: false,
    googleSafeBrowsing: true,
    fingerprinting: "standard",
    secureDns: DEFAULT_DNS,
    dnsStrict: false,
  },
  none: {
    shieldsEnabled: false,
    httpsOnly: false,
    googleSafeBrowsing: false,
    fingerprinting: "off",
    secureDns: "off",
    dnsStrict: false,
  },
};

/**
 * Our store (Store.instance), where the settings of ours are kept.
 *
 * @returns {typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store.instance}
 */
const store = () => lazy.Store.instance;
const prefs = Services.prefs;

/**
 * Fingerprinting protection as it's set now: 'off', 'strict'
 * (STRICT_FINGERPRINTING), or 'standard' (anything else).
 *
 * @returns {'off'|'strict'|'standard'}
 */
function fingerprintingChoice() {
  if (!prefs.getBoolPref(FINGERPRINTING_ON, true)) return "off";
  return prefs.getStringPref("privacy.fingerprintingProtection.overrides", "") === STRICT_FINGERPRINTING
    ? "strict"
    : "standard";
}

/**
 * The security level last chosen, while its settings are all still as it
 * set them: null once one's been changed (no level shown as in force that
 * isn't).
 *
 * @returns {string|null} one of SECURITY_LEVELS' names
 */
function levelInForce() {
  const level = store().getSetting("securityLevel", null);
  const chosen = Object.hasOwn(SECURITY_LEVELS, level) ? SECURITY_LEVELS[level] : null;
  if (!chosen) return null;
  /** @type {Record<string, *>} */
  const now = {
    shieldsEnabled: store().getSetting("shieldsEnabled", true) !== false,
    httpsOnly: prefs.getBoolPref("dom.security.https_only_mode", true),
    googleSafeBrowsing: lazy.SafeBrowsing.instance.google(),
    fingerprinting: fingerprintingChoice(),
    secureDns: secureDnsChoice(),
  };
  if (Object.keys(now).some((key) => now[key] !== /** @type {Record<string, *>} */ (chosen)[key])) return null;
  if (chosen.secureDns !== "off" && dnsStrict() !== chosen.dnsStrict) return null;
  return level;
}

/** @type {number|null} */
let notifyTimer = null;

/**
 * Secure DNS as it's set now. ('custom': a provider of the user's own, chosen
 * here or in Firefox's own settings, about:preferences; none, or " ", is its
 * default: ours.)
 *
 * @returns {string} 'off', one of DNS_PROVIDERS' ids, or 'custom'
 */
function secureDnsChoice() {
  const mode = prefs.getIntPref("network.trr.mode", 0);
  if (mode !== TRR_FIRST && mode !== TRR_ONLY) return "off";
  const uri = prefs.getStringPref("network.trr.uri", "").trim();
  if (!uri) return DEFAULT_DNS;
  return dnsProviderAt(uri)?.id ?? "custom";
}

/**
 * Whether the windows and tabs that were open can't come back, whatever
 * "On startup" says: Firefox's own settings (about:preferences) set to
 * never remember history, or to clear it as the browser closes.
 *
 * @returns {boolean}
 */
function sessionNotKept() {
  if (prefs.getBoolPref("browser.privatebrowsing.autostart", false)) return true;
  return (
    prefs.getBoolPref("privacy.sanitize.sanitizeOnShutdown", false) &&
    prefs.getBoolPref("privacy.clearOnShutdown_v2.browsingHistoryAndDownloads", true)
  );
}

// A shortcut's keys as the interface's language names them ("Strg" for
// Ctrl in German), as menus have them (core/commands.sys.mjs: keyNames),
// for the Keyboard shortcuts page: { Ctrl: "Strg", ... }.
const KEY_NAMES = {
  Ctrl: "menus-key-ctrl",
  Alt: "menus-key-alt",
  Shift: "menus-key-shift",
  Left: "menus-key-left",
  Right: "menus-key-right",
  Up: "menus-key-up",
  Down: "menus-key-down",
  Home: "menus-key-home",
  End: "menus-key-end",
  PageUp: "menus-key-page-up",
  PageDown: "menus-key-page-down",
  Insert: "menus-key-insert",
  Delete: "menus-key-delete",
  Backspace: "menus-key-backspace",
  Enter: "menus-key-enter",
  Space: "menus-key-space",
  Tab: "menus-key-tab",
  Esc: "menus-key-esc",
  NumpadAdd: "menus-key-numpad-add",
  NumpadSubtract: "menus-key-numpad-subtract",
  Numpad0: "menus-key-numpad-0",
};
/**
 * Each key's name in the interface's language, by the name shortcuts have it
 * under (KEY_NAMES): { Ctrl: "Strg", ... }.
 *
 * @returns {Record<string, string>}
 */
const keyNames = () => Object.fromEntries(Object.entries(KEY_NAMES).map(([key, id]) => [key, lazy.L10n.t(id)]));

/**
 * Whether secure DNS is strict now: never the computer's own DNS (TRR_ONLY).
 *
 * @returns {boolean}
 */
const dnsStrict = () => prefs.getIntPref("network.trr.mode", 0) === TRR_ONLY;

/**
 * Whether Windows knows this browser (its installer registers it), so it can
 * be made the default; a build run from where it was built can't be.
 *
 * @returns {boolean} always true off Windows
 */
function registeredWithWindows() {
  if (Services.appinfo.OS !== "WINNT") return true;
  const exe = Services.dirsvc.get("XREExeF", Ci.nsIFile).path.toLowerCase();
  for (const root of [Ci.nsIWindowsRegKey.ROOT_KEY_CURRENT_USER, Ci.nsIWindowsRegKey.ROOT_KEY_LOCAL_MACHINE]) {
    const browsers = Cc["@mozilla.org/windows-registry-key;1"].createInstance(Ci.nsIWindowsRegKey);
    try {
      browsers.open(root, "Software\\Clients\\StartMenuInternet", Ci.nsIWindowsRegKey.ACCESS_READ);
      for (let i = 0; i < browsers.childCount; i++) {
        try {
          const command = browsers.openChild(
            `${browsers.getChildName(i)}\\shell\\open\\command`,
            Ci.nsIWindowsRegKey.ACCESS_READ,
          );
          try {
            if (command.readStringValue("").toLowerCase().includes(exe)) return true;
          } finally {
            command.close();
          }
        } catch {}
      }
    } catch {
    } finally {
      try {
        browsers.close();
      } catch {}
    }
  }
  return false;
}

/**
 * The theme in use, as the page names it: 'system', 'light' or 'dark' ('system'
 * too for one that's none of THEMES).
 *
 * @returns {string}
 */
function themeChoice() {
  const id = prefs.getStringPref("extensions.activeThemeID", THEMES.system);
  return Object.entries(THEMES).find(([, v]) => v === id)?.[0] ?? "system";
}

/**
 * Every setting the settings page shows: read (state), changed (set), what the
 * page asks to be done (act), and the page told as any of it changes (notify).
 * And what the windows read of a few (volumeStep, volumeKey, openedTabs,
 * peekInSplit), and
 * the welcome page's security levels (applySecurityLevel).
 */
export const Settings = {
  DEFAULT_DNS,

  /**
   * The wheel's step for a tab's volume, in percent; and the key held for it
   * over a pane's tabs that scroll (what's kept, if it's one of those offered).
   *
   * @returns {number} one of VOLUME_STEPS
   */
  volumeStep() {
    const step = Number(store().getSetting("volumeStep", VOLUME_STEP));
    return VOLUME_STEPS.includes(step) ? step : VOLUME_STEP;
  },
  /**
   * Where a tab opened from another goes (window/shell/tabs.mjs: placeOpenedTab):
   * 'after' it and those it opened just before, in the order opened;
   * 'next', right after it; or at the 'end'.
   *
   * @returns {'after'|'next'|'end'}
   */
  openedTabs() {
    const where = store().getSetting("openedTabs", OPENED_TABS[0]);
    return OPENED_TABS.includes(where) ? where : OPENED_TABS[0];
  },

  /**
   * What a link's peek is over in a split (window/peek.mjs): the 'pane' its
   * link is in, each pane with its own; or the whole 'split', one at a time.
   *
   * @returns {'pane'|'split'}
   */
  peekInSplit() {
    const over = store().getSetting("peekInSplit", PEEK_IN_SPLIT[0]);
    return PEEK_IN_SPLIT.includes(over) ? over : PEEK_IN_SPLIT[0];
  },

  /**
   * The key held for the wheel to turn a tab's volume over a pane's tabs that
   * scroll: 'ctrl', 'shift' or 'alt' (what's kept, if it's one of those; else
   * 'ctrl').
   *
   * @returns {'ctrl'|'shift'|'alt'}
   */
  volumeKey() {
    const key = store().getSetting("volumeKey", VOLUME_KEYS[0]);
    return VOLUME_KEYS.includes(key) ? key : VOLUME_KEYS[0];
  },

  /**
   * As the browser starts (before its first window): secure DNS's bootstrap
   * address made its provider's, and everything the page shows watched, to
   * tell it.
   */
  init() {
    // (The provider's own plain address, whatever chose it: as it should be now.)
    setDnsBootstrap(prefs.getStringPref("network.trr.uri", ""));
    // (And as it changes anywhere else: about:config, a policy. One's
    // address never used for another provider's name.)
    prefs.addObserver("network.trr.uri", () => setDnsBootstrap(prefs.getStringPref("network.trr.uri", "")));
    // Firefox counts its offer to import passwords down as a user's value,
    // which would keep it going past our default of none: only ever its own
    // count, never a choice, so it goes.
    if (prefs.prefHasUserValue("signon.suggestImportCount")) prefs.clearUserPref("signon.suggestImportCount");
    // Firefox Relay's offer, as a profile had it from Firefox's default
    // (offered, turned down...): gone, as ours has it (unavailable).
    if (prefs.prefHasUserValue("signon.firefoxRelay.feature")) prefs.clearUserPref("signon.firefoxRelay.feature");
    lazy.Accent.init(); // (our pages' accent colour, as chosen, before any's shown)
    // The user's own shortcuts, from the start; and again in every window
    // (and the new tab pages' hints) as they change.
    setCustomKeys(store().getSetting(SHORTCUTS, {}));
    store().onChange((change) => {
      if (change?.key !== SHORTCUTS) return;
      setCustomKeys(store().getSetting(SHORTCUTS, {}));
      lazy.Mosaic.forEachShell((shell) => shell.buildKeys?.());
      lazy.Home.instance.notify();
    });
    store().onChange(() => this.notify());
    lazy.Sandboxes.onChanged(() => this.notify()); // (a saved sandbox made, renamed or deleted: listed under Sites)
    for (const branch of [
      "network.trr.",
      "intl.locale.requested",
      "dom.security.https_only_mode",
      "extensions.activeThemeID",
      "browser.startup.page",
      "browser.privatebrowsing.autostart",
      "privacy.sanitize.sanitizeOnShutdown",
      "privacy.clearOnShutdown_v2.browsingHistoryAndDownloads",
      "browser.download.",
      "privacy.fingerprintingProtection",
      "browser.safebrowsing.phishing.enabled",
      "browser.safebrowsing.malware.enabled",
      "mosaic.torrents.",
      "mosaic.update.checkOnLaunch",
      "mosaic.tracking.",
      "layout.spellcheckDefault",
      "spellchecker.dictionary",
    ]) {
      prefs.addObserver(branch, () => this.notify());
    }
    Services.obs.addObserver(() => this.notify(), "perm-changed");
    Services.obs.addObserver(() => this.notify(), lazy.Shields.CHANGED_TOPIC);
  },

  /** Every settings page that's open, in every window, is told. */
  notify() {
    lazy.clearTimeout(notifyTimer);
    notifyTimer = lazy.setTimeout(() => {
      lazy.Mosaic.forEachShell((shell) => shell.notifyPages(lazy.Mosaic.SETTINGS_URL, "settings:changed"));
    }, NOTIFY_AFTER);
  },

  /**
   * Everything the settings page shows, read afresh from where each is kept.
   *
   * @returns {Promise<SettingsState>} by section: general, tabs, privacy,
   *   sidebar, gaming, shortcuts, keyNames, sites, languages, adblock,
   *   tracking, panels, downloads, newtab, about
   */
  async state() {
    const s = store();
    const newtab = lazy.Home.instance.background.info();
    let isDefault = "unavailable";
    try {
      if (registeredWithWindows()) isDefault = lazy.ShellService.isDefaultBrowser(false, false);
    } catch {}
    return {
      general: {
        engine: lazy.Engines.current().id,
        engines: lazy.Engines.list().map((e) => ({ id: e.id, name: e.name, icon: e.icon })),
        suggestions: s.getSetting("searchSuggestions", true),
        completion: s.getSetting("addressCompletion", true), // (an address filled in as it's typed: window/address-bar.mjs, completeAddress)
        theme: themeChoice(),
        accent: lazy.Accent.choice(),
        accents: lazy.Accent.presets(),
        downloadsPinned: Boolean(s.getSetting("downloadsPinned", false)),
        bookmarksBar: s.getSetting("bookmarksBar", true) === true,
        screenshotButton: SCREENSHOT_PLACES.includes(s.getSetting("screenshotButton", "off"))
          ? s.getSetting("screenshotButton", "off")
          : "off", // (where: window/tools.mjs)
        mediaControls: MEDIA_PLACES.includes(s.getSetting("mediaControls", "strip"))
          ? s.getSetting("mediaControls", "strip")
          : "strip", // (where: window/media.mjs)
        buttonOrderChanged: Boolean(
          s.getSetting("buttonOrder.toolbar", null) || s.getSetting("buttonOrder.pane", null),
        ),
        startup: prefs.getIntPref("browser.startup.page", 3) === 3 ? "restore" : "newtab",
        sessionNotKept: sessionNotKept(),
        defaultBrowser: isDefault,
        externalLinks: EXTERNAL_LINKS.includes(s.getSetting("externalLinks", "normal"))
          ? s.getSetting("externalLinks", "normal")
          : "normal", // (where links from other apps open: window/links.mjs)
      },
      tabs: {
        restTabs: s.getSetting("restTabs", true),
        keepAsleep: s.getSetting("keepAsleep", false) === true,
        hibernateAfter: restTime(s, "hibernateAfter"),
        sleepAfter: restTime(s, "sleepAfter"),
        scrollableTabs: s.getSetting("scrollableTabs", false),
        videoInPaneInSplits: s.getSetting("videoInPaneInSplits", false) === true,
        volumeStep: Settings.volumeStep(),
        volumeKey: Settings.volumeKey(),
        openedTabs: Settings.openedTabs(),
        peekInSplit: Settings.peekInSplit(),
      },
      privacy: {
        shieldsEnabled: s.getSetting("shieldsEnabled", true) !== false,
        secureDns: secureDnsChoice(),
        secureDnsUri: prefs.getStringPref("network.trr.uri", "").trim(),
        secureDnsOwn: String(store().getSetting(DNS_OWN, "") ?? ""),
        dnsProviders: DNS_PROVIDERS,
        dnsGroups: DNS_GROUPS,
        dnsDefault: DEFAULT_DNS,
        dnsStrict: dnsStrict(),
        httpsOnly: prefs.getBoolPref("dom.security.https_only_mode", true),
        fingerprinting: fingerprintingChoice(),
        protectedContent: lazy.Drm.enabled(),
        googleSafeBrowsing: lazy.SafeBrowsing.instance.google(),
        securityLevel: levelInForce(),
      },
      sidebar: lazy.Sidebar.settings(),
      gaming: {
        ...lazy.Gaming.settings(),
        windows: Services.appinfo.OS === "WINNT",
        on: lazy.Gaming.state().on,
        active: lazy.Gaming.state().active,
        why: lazy.Gaming.state().why,
        program: lazy.Gaming.state().program,
      }, // (Gaming.sys.mjs)
      shortcuts: this.shortcuts(),
      keyNames: keyNames(),
      sites: await lazy.Sites.siteSettings(),
      keptSandboxes: lazy.Sites.keptSandboxes(), // (listed under Site settings, each with the sites it's for)
      languages: {
        ...(await lazy.Spelling.state()),
        display: {
          chosen: lazy.L10n.chosen(),
          current: lazy.L10n.current(),
          windows: lazy.L10n.windows(),
          locales: lazy.L10n.LOCALES,
        },
      },
      adblock: await lazy.Shields.instance.state(),
      tracking: lazy.TrackingProtection.instance.state(),
      panels: { list: lazy.Panels.list(), templates: lazy.Panels.TEMPLATES },
      downloads: {
        folder: await lazy.DownloadsList.instance.folder(),
        chosen: prefs.getIntPref("browser.download.folderList", 1) === 2,
        ask: !prefs.getBoolPref("browser.download.useDownloadDir", true),
        // (Torrents: whether they're shared at all, how long, and how fast: Torrents.sys.mjs.)
        torrentDownloadOnly: lazy.Torrents.instance.downloadOnly(),
        torrentSeeding: lazy.Torrents.instance.seeding(),
        torrentDown: String(prefs.getIntPref(TORRENT_DOWN, 0)),
        torrentUp: String(prefs.getIntPref(TORRENT_UP, 0)),
      },
      newtab: {
        frosted: newtab.frosted,
        animated: lazy.Home.instance.animated(),
        blur: newtab.blur,
        background: newtab.background ? { name: newtab.background.name, source: newtab.background.source } : null,
      },
      about: {
        version: lazy.Updates.version(),
        chromium: Services.appinfo.platformVersion,
        update: lazy.Updates.state,
        checkOnLaunch: prefs.getBoolPref("mosaic.update.checkOnLaunch", true),
      },
    };
  },

  /**
   * A setting changed on the page. `shell`: the window the page is in.
   *
   * @param {MosaicShell|null} shell the window's Shell; null: none (only a setting
   *   that's a window's own needs it)
   * @param {string} key the setting's name; one unknown: nothing's done
   * @param {*} value one that can't be its value: nothing's done
   * @returns {*} nothing the page uses (for some, what setting it gave back)
   */
  set(shell, key, value) {
    const s = store();
    // (The sidebar's: Sidebar.sys.mjs; every window's follows, told by the store.)
    if (key.startsWith("sidebar.")) return lazy.Sidebar.set(key.slice("sidebar.".length), value);
    // (Tracking protection's options: TrackingProtection.sys.mjs, "tracking.blockTrackers" and the like.)
    if (key.startsWith("tracking.")) return lazy.TrackingProtection.instance.set(key.slice("tracking.".length), value);
    // (Gaming mode's: Gaming.sys.mjs, "gaming.cpuLimit" and the like.)
    if (key.startsWith("gaming.")) return lazy.Gaming.set(key.slice("gaming.".length), value);
    switch (key) {
      case "searchEngine":
        return lazy.Engines.choose(String(value));
      case "searchSuggestions":
      case "addressCompletion":
      case "restTabs":
      case "keepAsleep":
        return s.setSetting(key, value === true);
      case "downloadsAsk":
        return prefs.setBoolPref("browser.download.useDownloadDir", value !== true);
      case "torrentDownloadOnly":
        return prefs.setBoolPref(TORRENT_DOWNLOAD_ONLY, value === true);
      case "torrentSeeding":
        return ["even", "done", "always"].includes(value) ? prefs.setStringPref(TORRENT_SEEDING, value) : undefined;
      case "torrentDown":
      case "torrentUp": {
        const speed = Math.round(Number(value));
        if (!Number.isFinite(speed) || speed < 0 || speed > 1024 * 1024) return undefined;
        return prefs.setIntPref(key === "torrentDown" ? TORRENT_DOWN : TORRENT_UP, speed);
      }
      case "httpsOnly":
        return prefs.setBoolPref("dom.security.https_only_mode", value === true);
      case "updateCheckOnLaunch":
        return prefs.setBoolPref("mosaic.update.checkOnLaunch", value === true);
      case "displayLanguage":
        return lazy.L10n.choose(String(value ?? ""));
      case "spellcheck":
        return lazy.Spelling.setEnabled(value === true);
      case "protectedContent":
        return lazy.Drm.set(value === true);
      case "googleSafeBrowsing":
        return lazy.SafeBrowsing.instance.setGoogle(value === true);
      case "fingerprinting":
        for (const pref of ALSO_OFF) {
          if (value === "off") prefs.setBoolPref(pref, false);
          else prefs.clearUserPref(pref);
        }
        if (value === "off") return prefs.setBoolPref(FINGERPRINTING_ON, false);
        prefs.clearUserPref(FINGERPRINTING_ON); // (on: the default)
        if (value === "strict")
          return prefs.setStringPref("privacy.fingerprintingProtection.overrides", STRICT_FINGERPRINTING);
        return prefs.clearUserPref("privacy.fingerprintingProtection.overrides"); // (standard: the default)
      case "hibernateAfter":
      case "sleepAfter": {
        const time = readRestTime(value);
        if (!time) return undefined;
        s.setSetting(key, time);
        lazy.Mosaic.forEachShell((each) => each.scheduleRest?.());
        return undefined;
      }
      case "startup":
        if (!STARTUP.includes(value)) return undefined;
        if (value === "newtab") prefs.setStringPref("browser.startup.homepage", lazy.Mosaic.NEW_TAB_URL);
        return prefs.setIntPref("browser.startup.page", value === "restore" ? 3 : 1);
      case "theme":
        if (!Object.hasOwn(THEMES, value)) return undefined;
        prefs.setIntPref("layout.css.prefers-color-scheme.content-override", 2);
        return lazy.AddonManager.getAddonByID(THEMES[value])
          .then((/** @type {*} */ theme) => theme?.enable())
          .catch((/** @type {*} */ error) => console.error("Mosaic Browser: theme", error));
      case "accent":
        return lazy.Accent.set(value);
      case "downloadsPinned":
        return shell.pinDownloads?.(value === true);
      case "bookmarksBar":
        return shell.setBookmarksBar?.(value === true);
      case "externalLinks":
        if (!EXTERNAL_LINKS.includes(value)) return undefined;
        return s.setSetting("externalLinks", value);
      case "screenshotButton": {
        if (!SCREENSHOT_PLACES.includes(value)) return undefined;
        // (Kept, and every window's bars told.)
        const any = shell ?? lazy.Mosaic.frontShell();
        if (any?.setScreenshotPlace) return any.setScreenshotPlace(value);
        return s.setSetting("screenshotButton", value);
      }
      case "mediaControls": {
        if (!MEDIA_PLACES.includes(value)) return undefined;
        // (Kept, and every window told: its button, its sidebar's icons.)
        const any = shell ?? lazy.Mosaic.frontShell();
        if (any?.setMediaPlace) return any.setMediaPlace(value);
        return s.setSetting("mediaControls", value);
      }
      case "videoInPaneInSplits":
        return s.setSetting("videoInPaneInSplits", value === true);
      case "scrollableTabs":
        s.setSetting("scrollableTabs", value === true);
        lazy.Mosaic.forEachShell((each) => each.sendState());
        return undefined;
      case "volumeStep":
        return VOLUME_STEPS.includes(Number(value)) ? s.setSetting("volumeStep", Number(value)) : undefined;
      case "openedTabs":
        if (!OPENED_TABS.includes(value)) return undefined;
        s.setSetting("openedTabs", value);
        return undefined;
      case "peekInSplit":
        if (!PEEK_IN_SPLIT.includes(value)) return undefined;
        s.setSetting("peekInSplit", value);
        lazy.Mosaic.forEachShell((each) => each.placePeeks?.()); // (those that are up: where they go now)
        return undefined;
      case "volumeKey":
        if (!VOLUME_KEYS.includes(value)) return undefined;
        s.setSetting("volumeKey", value);
        lazy.Mosaic.forEachShell((each) => each.sendState()); // (the pane bars have it)
        return undefined;
      case "shieldsEnabled":
        s.setSetting("shieldsEnabled", value === true);
        // (What pages' processes have of the shields is redone: Shields.changed.)
        Services.obs.notifyObservers(null, "mosaic-shields-changed");
        return undefined;
      case "adblockAutoUpdate":
        return lazy.Shields.instance.setAutoUpdate(value === true);
      case "adblockUpdateEvery":
        return lazy.Shields.instance.setUpdateEvery(value);
      case "secureDns":
        return DNS.includes(value) && this.setSecureDns(value);
      case "dnsStrict":
        return this.setDnsStrict(value === true);
      case "newtab.frosted":
        lazy.Home.instance.background.setFrosted(value === true);
        return lazy.Home.instance.notify();
      case "newtab.animated":
        lazy.Home.instance.setAnimated(value === true);
        return lazy.Home.instance.notify();
      case "newtab.blur":
        if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
        lazy.Home.instance.background.setBlur(value);
        return lazy.Home.instance.notify();
    }
    return undefined;
  },

  /**
   * Every command and its keys, by group, as the Keyboard shortcuts page
   * shows them: [{ name, commands: [{ id, title, keys, defaults }] }].
   *
   * @returns {{ name: string, commands: { id: string, title: string, keys:
   *   string[], defaults: string[] }[] }[]}
   */
  shortcuts() {
    const named = new Set(SHORTCUT_GROUPS.flatMap(([, ids]) => ids));
    const shown = (/** @type {typeof COMMANDS[number]} */ c) => ({
      id: c.id,
      title: c.title,
      keys: [...c.keys],
      defaults: [...c.defaultKeys],
    });
    const byId = new Map(COMMANDS.map((c) => [c.id, c]));
    const groups = SHORTCUT_GROUPS.map(([name, ids]) => ({
      name: lazy.L10n.t(name),
      commands: ids
        .map((id) => byId.get(id))
        .filter(Boolean)
        .map(shown),
    }));
    const more = COMMANDS.filter((c) => !named.has(c.id)).map(shown);
    if (more.length) groups.push({ name: lazy.L10n.t("settings-shortcuts-more"), commands: more });
    return groups.filter((g) => g.commands.length);
  },

  /**
   * Command `id`'s keys set to `keys` (its own, if they're its defaults).
   * A key another command has: { conflicts: [{ combo, id, title }] }, unless
   * `take`, when it's taken from that one. A key that can't be one: { error }.
   *
   * @param {string} id
   * @param {string[]} keys combos, as core/commands.sys.mjs has them ("Ctrl+T")
   * @param {object} [options={}]
   * @param {boolean} [options.take=false]
   * @returns {{ ok: true }|{ conflicts: object[] }|{ error: string }}
   */
  setShortcut(id, keys, { take = false } = {}) {
    const command = COMMANDS.find((c) => c.id === id);
    if (!command || !Array.isArray(keys)) return { error: lazy.L10n.t("settings-shortcut-no-command") };
    const wanted = [...new Set(keys.map(String))];
    for (const combo of wanted) {
      const why = whyNot(combo);
      if (why) return { error: why };
    }
    const conflicts = [];
    for (const other of COMMANDS) {
      if (other === command) continue;
      for (const combo of wanted)
        if (other.keys.includes(combo)) conflicts.push({ combo, id: other.id, title: other.title });
    }
    if (conflicts.length && !take) return { conflicts };
    /** @type {Record<string, string[]>} */
    const custom = { ...store().getSetting(SHORTCUTS, {}) };
    for (const { combo, id: otherId } of conflicts) {
      const other = COMMANDS.find((c) => c.id === otherId);
      const left = (custom[otherId] ?? other.keys).filter((/** @type {string} */ k) => k !== combo);
      custom[otherId] = left;
      if (left.join() === other.defaultKeys.join()) delete custom[otherId];
    }
    if (wanted.join() === command.defaultKeys.join()) delete custom[id];
    else custom[id] = wanted;
    store().setSetting(SHORTCUTS, Object.keys(custom).length ? custom : null);
    return { ok: true };
  },

  SECURITY_LEVELS: Object.keys(SECURITY_LEVELS),

  /**
   * A security level (SECURITY_LEVELS), its settings set: with the filter
   * lists it has on (Shields.applyPreset: ShieldsCatalogue's PRESETS) and
   * tracking protection's options (TrackingProtection's PRESETS). The level's
   * kept, as the one last chosen. Whether it's one.
   *
   * @param {string} level
   * @returns {boolean}
   */
  applySecurityLevel(level) {
    // (One of ours by name: not "constructor", which every object has.)
    const chosen = Object.hasOwn(SECURITY_LEVELS, level) ? SECURITY_LEVELS[level] : null;
    if (!chosen) return false;
    for (const key of ["shieldsEnabled", "httpsOnly", "googleSafeBrowsing", "fingerprinting", "secureDns"])
      this.set(null, key, /** @type {Record<string, *>} */ (chosen)[key]);
    if (chosen.secureDns !== "off") this.setDnsStrict(chosen.dnsStrict);
    lazy.Shields.instance.applyPreset(level);
    lazy.TrackingProtection.instance.applyPreset(level);
    store().setSetting("securityLevel", level);
    return true;
  },

  /**
   * Secure DNS with the provider `choice` names (one of DNS_PROVIDERS; anything
   * else, 'automatic' too: the default), strict or not as it was; 'custom',
   * the user's own, at the address last given (nothing's changed if none was:
   * the page told again, so it shows what's so); or 'off': the computer's own
   * DNS.
   *
   * @param {string} choice
   */
  setSecureDns(choice) {
    if (choice === "off") return prefs.setIntPref("network.trr.mode", TRR_OFF_BY_CHOICE);
    const own = choice === "custom" ? dnsAddress(store().getSetting(DNS_OWN, "")) : null;
    if (choice === "custom" && !own) return this.notify();
    const uri = own ?? (dnsProvider(choice) ?? dnsProvider(DEFAULT_DNS)).url;
    setDnsBootstrap(uri);
    prefs.setStringPref("network.trr.uri", uri);
    prefs.setStringPref("network.trr.custom_uri", uri);
    return prefs.setIntPref("network.trr.mode", dnsStrict() ? TRR_ONLY : TRR_FIRST);
  },

  /**
   * Secure DNS with a provider of the user's own, by its address (kept, to go
   * back to; the address of one of ours is ours).
   *
   * @param {string} typed
   * @returns {{ok: boolean}} ok: false if it isn't an https address
   */
  setOwnDns(typed) {
    const address = dnsAddress(typed);
    if (!address) return { ok: false };
    const ours = dnsProviderAt(address);
    if (!ours) store().setSetting(DNS_OWN, address);
    this.setSecureDns(ours?.id ?? "custom");
    return { ok: true };
  },

  /**
   * How long a secure DNS provider takes to answer, chosen or not (DnsPing.sys.mjs).
   *
   * @param {string} id one of DNS_PROVIDERS' ids, 'custom' (at `typed`), or
   *   'off' (the computer's own)
   * @param {string} [typed] the address of one of the user's own
   * @returns {Promise<{ms: ?number, wrong: boolean}>} ms: null if it doesn't
   *   answer; wrong: `typed` isn't an https address, nothing's asked
   */
  async pingDns(id, typed) {
    if (id === "off") return { ms: await pingComputersDns(), wrong: false };
    const url = id === "custom" ? dnsAddress(typed) : dnsProvider(id)?.url;
    return { ms: url ? await pingDns(url) : null, wrong: !url };
  },

  /**
   * Whether a secure DNS provider checks DNSSEC, chosen or not (DnsPing.sys.mjs).
   *
   * @param {string} id as pingDns's
   * @param {string} [typed] the same
   * @returns {Promise<{checks: ?string, wrong: boolean}>} checks: 'yes',
   *   'sometimes', 'no', 'unclear', or null if it doesn't answer; wrong: as pingDns's
   */
  async dnsChecksDnssec(id, typed) {
    if (id === "off") return { checks: await computersChecksDnssec(), wrong: false };
    const url = id === "custom" ? dnsAddress(typed) : dnsProvider(id)?.url;
    return { checks: url ? await checksDnssec(url) : null, wrong: !url };
  },

  /**
   * Strict: never the computer's own DNS, even when the provider can't be
   * reached. (Nothing to set while secure DNS is off: the page told again,
   * so its switch shows what's so.)
   *
   * @param {boolean} strict
   */
  setDnsStrict(strict) {
    const mode = prefs.getIntPref("network.trr.mode", 0);
    if (mode !== TRR_FIRST && mode !== TRR_ONLY) return this.notify();
    return prefs.setIntPref("network.trr.mode", strict ? TRR_ONLY : TRR_FIRST);
  },

  /**
   * What the page asks to be done: `arg` as each needs. Some answer.
   *
   * @param {MosaicShell} shell the Shell of the window the page is in
   * @param {string} type what to do ("clear-data", "shortcut-set"...); one
   *   unknown: nothing's done
   * @param {*} arg an object, for those that take one
   * @returns {Promise<*>} for those that answer: { ok }, { error } and the
   *   like, as each has it
   */
  async act(shell, type, arg) {
    const a = arg && typeof arg === "object" ? arg : {};
    switch (type) {
      case "site-shields":
      case "site-popups":
      case "site-leave":
      case "site-permission":
      case "site-zoom":
      case "site-cookies":
      case "site-forget":
      case "site-sandbox":
      case "site-extensions":
      case "site-cookie-list":
      case "site-cookie-delete":
      case "site-cookies-delete":
      case "site-clear-data":
      case "site-reset":
        return lazy.Sites.act(type, a);
      // A saved sandbox renamed or deleted, from its list (the window asks: kept-sandboxes.mjs).
      case "kept-rename":
        return shell.askToRenameKept?.(Number(a.id));
      case "kept-delete":
        return shell.askToDeleteKept?.(Number(a.id));
      case "make-default":
        try {
          await lazy.ShellService.setDefaultBrowser(false);
        } catch {}
        return undefined;
      case "dns-own":
        return this.setOwnDns(a.address);
      case "dns-ping":
        return this.pingDns(a.id, a.address);
      case "dns-dnssec":
        return this.dnsChecksDnssec(a.id, a.address);
      // Gaming mode turned on or off by hand, and a program it's left out for brought back (Gaming.sys.mjs).
      case "gaming-on":
        return lazy.Gaming.turnOn();
      case "gaming-off":
        return lazy.Gaming.turnOff();
      case "gaming-bring-back":
        return lazy.Gaming.removeProgram("left", a.program);
      // A program put in one of its lists by hand (`list`: "games", those it
      // always turns on for, or "left", those it never does): typed, or its
      // file picked; and one taken out of its games.
      case "gaming-add-program":
      case "gaming-pick-program": {
        let program = String(a.program ?? "");
        if (type === "gaming-pick-program") {
          program = await shell.pickFile(Ci.nsIFilePicker.modeOpen, lazy.L10n.t("settings-gaming-pick-title"), {
            filter: [lazy.L10n.t("settings-gaming-programs"), "*.exe"],
          });
          if (!program) return { cancelled: true };
        }
        const name = a.list === "left" ? lazy.Gaming.leaveOut(program) : lazy.Gaming.addGame(program);
        return name ? { ok: true, program: name } : { error: lazy.L10n.t("settings-gaming-not-a-program") };
      }
      case "gaming-remove-game":
        return lazy.Gaming.removeProgram("games", a.program);
      case "reset-button-order":
        store().setSetting("buttonOrder.toolbar", null);
        store().setSetting("buttonOrder.pane", null);
        lazy.Mosaic.forEachShell((each) => each.sendState());
        return undefined;
      case "downloads-folder-choose": {
        const picked = await this.pickFolderOrShare(shell.window, lazy.L10n.t("settings-downloads-folder-title"));
        if (picked?.share) return { error: lazy.L10n.t("settings-downloads-folder-share") };
        if (!picked) return undefined;
        prefs.setStringPref("browser.download.dir", picked.path);
        prefs.setIntPref("browser.download.folderList", 2);
        return { ok: true };
      }
      case "downloads-folder-reset":
        return prefs.setIntPref("browser.download.folderList", 1);
      case "downloads-folder-open":
        return lazy.DownloadsList.instance.openFolder();
      case "open-downloads":
        return shell.openDownloadsPage?.();
      case "clear-data":
        return this.clearData(a);
      case "newtab-remove-background":
        await lazy.Home.instance.background.remove();
        return lazy.Home.instance.notify();
      case "open-newtab": {
        const tab = shell.newTopTab();
        tab.customizeOnOpen = true;
        return undefined;
      }
      // Keyboard shortcuts: one set (a.take: taken from the commands that
      // had them), one back to its own (taking them back, if another had
      // been given them), all back to their own; and every shortcut held
      // off in this window while the page takes the keys pressed.
      case "shortcut-set":
        return this.setShortcut(String(a.id ?? ""), a.keys, { take: a.take === true });
      case "shortcut-reset": {
        const command = COMMANDS.find((c) => c.id === String(a.id ?? ""));
        return command
          ? this.setShortcut(command.id, command.defaultKeys, { take: true })
          : { error: lazy.L10n.t("settings-shortcut-no-command") };
      }
      case "shortcuts-reset-all":
        store().setSetting(SHORTCUTS, null);
        return { ok: true };
      case "shortcuts-hold":
        return shell.holdKeys?.(a.on === true, HOLD_KEYS_FOR);
      case "check-updates":
        // (The releases' notes looked up again too: About shows a new one's.)
        lazy.Updates.changelogKept = null;
        return lazy.Updates.check();
      // (The About section's changelog: every release's notes, from GitHub.)
      case "changelog":
        return lazy.Updates.changelog({ fresh: a?.fresh === true }).then(
          (releases) => ({ releases }),
          (error) => {
            console.error("Mosaic Browser: the changelog", error);
            return { error: true };
          },
        );
      case "download-update":
        return lazy.Updates.download();
      // (Asked first if something's downloading: the quit Updates makes for
      // the installer is Firefox's alone, which doesn't ask.)
      case "install-update": {
        const going = lazy.DownloadsList.instance.stillGoing();
        if (going.length && !(await lazy.DownloadsList.instance.askToQuit(going, "restart"))) return undefined;
        return lazy.Updates.install();
      }
      // (Another display language chosen: the browser started again, to
      // show it everywhere; asked first if something's downloading, as any
      // quitting is: DownloadsList's guardQuit, which quits itself on yes.)
      case "restart": {
        const cancelled = Cc["@mozilla.org/supports-PRBool;1"].createInstance(Ci.nsISupportsPRBool);
        Services.obs.notifyObservers(cancelled, "quit-application-requested", "restart");
        if (cancelled.data) return undefined;
        return Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit | Ci.nsIAppStartup.eRestart);
      }
      // Spell check's languages (Spelling.sys.mjs): one on or off; Mozilla's
      // dictionaries offered (an error: why not); one added; one removed.
      case "spell-use":
        return lazy.Spelling.use(String(a.code ?? ""), a.on === true);
      case "spell-offered":
        return lazy.Spelling.offered().catch((error) => ({ error: String(error?.message ?? error) }));
      case "spell-add":
        return lazy.Spelling.add(String(a.guid ?? "")).then(
          (added) => (this.notify(), { added }),
          (error) => ({ error: String(error?.message ?? error) }),
        );
      case "spell-remove":
        return lazy.Spelling.remove(String(a.code ?? "")).then(() => this.notify());
      // Ad blocking (Shields.sys.mjs): the lists checked for new versions
      // now; a list added (an error: why not), removed, turned on or off;
      // the user's own filters kept.
      // Custom panels (Panels.sys.mjs): one's code, to edit; one made
      // (from a ready-made one) or saved, deleted, put in or taken out of
      // the sidebar, or shown in this window's; exported to a file, or
      // made from one.
      case "panel-get": {
        const panel = lazy.Sidebar.panel(String(a.id ?? ""));
        return panel
          ? {
              id: panel.id,
              title: panel.title,
              icon: panel.icon,
              keepRunning: panel.sleep === false,
              shown: panel.shown !== false,
              pageAccess: panel.pageAccess === true,
              ...(await lazy.Panels.source(panel.id)),
            }
          : null;
      }
      case "panel-save":
        return lazy.Panels.save({
          id: a.id ? String(a.id) : null,
          title: a.title,
          icon: a.icon,
          html: a.html,
          css: a.css,
          js: a.js,
          sleep: a.keepRunning === true ? false : true,
          pageAccess: typeof a.pageAccess === "boolean" ? a.pageAccess : undefined,
          template: a.template ? String(a.template) : null,
        });
      case "panel-export": {
        const id = String(a.id ?? "");
        const panel = lazy.Sidebar.panel(id);
        if (!panel) return { error: lazy.L10n.t("settings-panel-missing") };
        const name = `${panel.title.replace(/[\\/:*?"<>|]+/g, " ").trim() || lazy.L10n.t("settings-panel-file-name")}.${lazy.Panels.FILE_EXTENSION}`;
        const path = await shell.pickFile(Ci.nsIFilePicker.modeSave, lazy.L10n.t("settings-panel-export-title"), {
          name,
          filter: [lazy.L10n.t("settings-panel-file-type"), `*.${lazy.Panels.FILE_EXTENSION}`],
        });
        return path ? lazy.Panels.exportTo(id, path) : { cancelled: true };
      }
      case "panel-import": {
        const path = await shell.pickFile(Ci.nsIFilePicker.modeOpen, lazy.L10n.t("settings-panel-import-title"), {
          filter: [lazy.L10n.t("settings-panel-file-type"), `*.${lazy.Panels.FILE_EXTENSION}`],
        });
        return path ? lazy.Panels.importFrom(path) : { cancelled: true };
      }
      case "panel-delete":
        return lazy.Panels.remove(String(a.id ?? ""));
      case "panel-shown":
        return lazy.Sidebar.updatePanel(String(a.id ?? ""), { shown: a.shown === true })
          ? { ok: true }
          : { error: lazy.L10n.t("settings-panel-missing") };
      case "panel-open": {
        const id = String(a.id ?? "");
        if (!lazy.Sidebar.panel(id)) return { error: lazy.L10n.t("settings-panel-missing") };
        lazy.Sidebar.updatePanel(id, { shown: true });
        if (!shell.sidebar?.shown) shell.toggleSidebar?.();
        return shell.showSidebarPanel?.(`site:${id}`);
      }
      case "adblock-update":
        return lazy.Shields.instance.update({ check: true });
      case "adblock-add-list":
        return lazy.Shields.instance.addList(String(a.url ?? ""));
      case "adblock-remove-list":
        return lazy.Shields.instance.removeList(String(a.url ?? ""));
      // (A list: one of ours by its key, or one added by its address, a.key
      // or a.url; a category: a.category, CATEGORIES' id.)
      case "adblock-list-on":
        return lazy.Shields.instance.setListOn(String(a.key ?? a.url ?? ""), a.on === true);
      case "adblock-category-on":
        return lazy.Shields.instance.setCategoryOn(String(a.category ?? ""), a.on === true);
      // A security level's settings, chosen in Settings (a.level): asked
      // first, as they replace the user's own choices. { ok, asked: whether
      // they said yes }.
      case "security-level": {
        const level = String(a.level ?? "");
        if (!Object.hasOwn(SECURITY_LEVELS, level) || !shell?.ask) return { ok: false };
        const name = lazy.L10n.t(`settings-security-level-${level}`);
        const answer = await shell.ask(
          {
            title: lazy.L10n.t("settings-security-level-ask-title", { level: name }),
            text: lazy.L10n.t("settings-security-level-ask-text", { level: name }),
            buttons: [
              { id: "apply", label: lazy.L10n.t("settings-security-level-ask-apply", { level: name }), primary: true },
              { id: "cancel", label: lazy.L10n.t("settings-security-level-ask-cancel") },
            ],
          },
          "security-level",
        );
        if (answer?.choice !== "apply") return { ok: false, asked: false };
        return { ok: this.applySecurityLevel(level), asked: true };
      }
      // A site whose cookies are kept, or not, whatever their age (tracking protection: a.site, a.keep).
      case "tracking-keep-site":
        return { ok: lazy.TrackingProtection.instance.setKept(String(a.site ?? ""), a.keep === true) };
      case "adblock-filters":
        return lazy.Shields.instance.setFilters(String(a.text ?? ""));
      case "open-releases": {
        const tab = shell.focusedTab();
        if (tab) shell.openFromPage(tab, lazy.Updates.state.release?.page ?? lazy.Updates.RELEASES, "foreground");
        return undefined;
      }
      // (A link in a release's notes, or its page: in a new tab beside this one. Only https.)
      case "open-link": {
        const tab = shell.focusedTab();
        const url = String(a?.url ?? "");
        if (tab && /^https:\/\//i.test(url)) shell.openFromPage(tab, url, "foreground");
        return undefined;
      }
    }
    return undefined;
  },

  /**
   * A folder chosen: its path, or null (none chosen, or one on a network share).
   *
   * @param {Window} window the browser window the picker's over
   * @param {string} title the picker's
   * @returns {Promise<string|null>}
   */
  async pickFolder(window, title) {
    return (await this.pickFolderOrShare(window, title))?.path ?? null;
  },

  /**
   * The same as { path }, or { share: true } for a folder on another
   * computer (\\server\share), which Firefox won't open
   * (network.file.disable_unc_paths: firefox-branding.js), or null.
   *
   * @param {Window} window the browser window the picker's over
   * @param {string} title the picker's
   * @returns {Promise<{ path?: string, share?: boolean }|null>} { path }, or
   *   { share }
   */
  pickFolderOrShare(window, title) {
    const picker = Cc["@mozilla.org/filepicker;1"].createInstance(Ci.nsIFilePicker);
    picker.init(window.browsingContext, title, Ci.nsIFilePicker.modeGetFolder);
    return new Promise((resolve) =>
      picker.open((result) => {
        if (result !== Ci.nsIFilePicker.returnOK) return resolve(null);
        try {
          const path = picker.file?.path;
          resolve(path ? { path } : null);
        } catch {
          resolve({ share: true }); // (picker.file throws for one)
        }
      }),
    );
  },

  /**
   * Clear browsing data: from `since` (ms since 1970; 0 for all of it),
   * history and the downloads list; cookies and site data, and the cache,
   * all of them, whatever the range, as the page says; with sign-ins given
   * to sites and the DNS cache.
   * (Firefox's Sanitizer, as its own "Clear browsing data" has it: each
   * thing on its own, so one that fails doesn't keep the rest; whether all
   * of it was cleared.) (The closed tabs of sandboxes that have ended go with
   * history: Sandboxes.sys.mjs.)
   *
   * @param {object} options
   * @param {number} [options.since=0]
   * @param {boolean} [options.history=false] what's typed in forms, and sites'
   *   icons, go with it
   * @param {boolean} [options.downloads=false] finished torrents' entries too
   *   (their files stay)
   * @param {boolean} [options.cookies=false]
   * @param {boolean} [options.cache=false]
   * @returns {Promise<{ cleared: boolean }>}
   */
  async clearData({ since = 0, history = false, downloads = false, cookies = false, cache = false }) {
    const from = Math.max(0, Number(since) || 0);
    const ranged = [];
    if (history) ranged.push("history", "formdata");
    if (downloads) ranged.push("downloads");
    const whole = [];
    if (cookies) whole.push("cookiesAndStorage");
    if (cache) whole.push("cache");
    const range = from ? [from * 1000, Date.now() * 1000] : null;
    let failed = false;
    for (const [items, options] of [
      [ranged, { range, ignoreTimespan: !range }],
      [whole, { ignoreTimespan: true }],
    ]) {
      if (!items.length) continue;
      try {
        await lazy.Sanitizer.sanitize(items, options);
      } catch (error) {
        failed = true;
        console.error("Mosaic Browser: clearing data", items, error);
      }
    }
    // (Torrents done with are on the downloads list too, kept by ours: those
    // started in the range off it, their files kept.)
    if (downloads) {
      try {
        const torrents = lazy.Torrents.instance;
        if (!from) torrents.clearFinished();
        else for (const f of torrents.finished()) if ((f.addedAt || f.doneAt) >= from) torrents.forget(f.hash);
      } catch (error) {
        failed = true;
        console.error("Mosaic Browser: clearing finished torrents", error);
      }
    }
    if (cache) {
      try {
        Services.dns.clearCache(true);
      } catch {}
    }
    if (history) lazy.Icons.instance.forget();
    if (cookies) {
      try {
        Services.obs.notifyObservers(null, "net:clear-active-logins");
      } catch {}
    }
    return { cleared: !failed };
  },
};
