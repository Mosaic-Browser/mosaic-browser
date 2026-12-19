// @ts-check
/**
 * @file
 * Extensions (Firefox's add-ons of the "extension" kind), as our windows
 * show them (window/extensions.mjs): listed under the extensions button
 * beside the address bar, each one's button (its browser action: an icon,
 * a badge, a popup or a click) pinned to the toolbar or inside the address
 * bar, where the user wants it; and the extensions page (ours, in place of
 * Firefox's add-ons manager), with every one installed, its settings, its
 * permissions and its keyboard shortcuts. What's here is the same for every
 * window: which extensions there are, how a button looks for a tab, where
 * each is pinned (with our settings), what the page shows and changes, and
 * Firefox's own buttons for them told to open in ours (its toolbar, with
 * their buttons, is hidden: window.css). And where each may run: private
 * tabs, Tor tabs and sandboxes are each one's choice (as Firefox's private
 * windows are), and it's kept out of those it isn't allowed in.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   AddonManager: *,
 *   AddonManagerPrivate: *,
 *   ContextualIdentityService: *,
 *   Decoder: typeof import("chrome://mosaic/content/modules/Decoder.sys.mjs").Decoder,
 *   ExtensionData: *,
 *   ExtensionDNR: *,
 *   ExtensionParent: *,
 *   ExtensionPermissions: *,
 *   ExtensionShortcutKeyMap: *,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   Panels: typeof import("chrome://mosaic/content/modules/Panels.sys.mjs").Panels,
 *   QuarantinedDomains: *,
 *   ShortcutUtils: *,
 *   Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes,
 *   Sites: typeof import("chrome://mosaic/content/modules/Sites.sys.mjs").Sites,
 *   SessionStore: *,
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  AddonManager: "resource://gre/modules/AddonManager.sys.mjs",
  AddonManagerPrivate: "resource://gre/modules/AddonManager.sys.mjs",
  ContextualIdentityService: "moz-src:///toolkit/components/contextualidentity/ContextualIdentityService.sys.mjs",
  Decoder: "chrome://mosaic/content/modules/Decoder.sys.mjs",
  ExtensionData: "resource://gre/modules/Extension.sys.mjs",
  ExtensionDNR: "resource://gre/modules/ExtensionDNR.sys.mjs",
  ExtensionParent: "resource://gre/modules/ExtensionParent.sys.mjs",
  ExtensionPermissions: "resource://gre/modules/ExtensionPermissions.sys.mjs",
  ExtensionShortcutKeyMap: "resource://gre/modules/ExtensionShortcuts.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Panels: "chrome://mosaic/content/modules/Panels.sys.mjs",
  QuarantinedDomains: "resource://gre/modules/ExtensionPermissions.sys.mjs",
  ShortcutUtils: "resource://gre/modules/ShortcutUtils.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  Sites: "chrome://mosaic/content/modules/Sites.sys.mjs",
  SessionStore: "moz-src:///browser/components/sessionstore/SessionStore.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const PINNED = "extensionsPinned"; // the setting: { [id]: "toolbar" | "address" }, in the order they were pinned
const ACCESS = "extensionsAccess"; // the setting: { [id]: { tor, sandbox } }, where each may run besides
// Where one may run, unless the user's said: not in Tor tabs (an extension
// can give away who's behind them); in sandboxes, which are only sign-ins
// of their own. (Private tabs: as private windows, Firefox's say, which is
// no unless the user allows it.)
const ACCESS_DEFAULTS = { tor: false, sandbox: true };
const PROMPTED_FOR = 10 * 60 * 1000; // ms an install's question is matched to the extension it's about
const PLACES = new Set(["toolbar", "address"]);
const ICON_SIZE = 32; // px asked for (shown at 16 or 20, sharp on a screen at 2x)
const PAGE_ICON_SIZE = 64; // px, on the extensions page (shown at 32)

/**
 * Whether an add-on is one that's kept off restricted sites unless the user
 * lets it on them: any extension but Firefox's own built-in ones (which
 * nothing keeps off), those Firefox recommends too (holdToRestricted).
 *
 * @param {*} addon AddonManager's
 * @returns {boolean}
 */
const mayRunRestricted = (addon) =>
  Boolean(addon && addon.type === "extension" && !addon.isPrivileged && WebExtensionPolicy.quarantinedDomainsEnabled);
const CHANGED_AFTER = 100; // ms: changes that come together (a badge counting up) are told of once
const GENERIC_ICON = "chrome://mozapps/skin/extensions/extensionGeneric.svg";
const ICON_BOX = 64; // px: an icon decoded no larger (safeIcon)
const ICONS_KEPT = 300; // decoded icons kept, the oldest let go
/** @type {{ permissions: string[], origins: string[] }} */
const PRIVATE_BROWSING = { permissions: ["internal:privateBrowsingAllowed"], origins: [] };
// Automatic updates, as the page says them, and as Firefox has them.
/** @type {Record<string, string>} */
const UPDATES = { default: "AUTOUPDATE_DEFAULT", on: "AUTOUPDATE_ENABLE", off: "AUTOUPDATE_DISABLE" };
// What the commands Firefox gives every extension with a button (or a
// sidebar) do, where the extension doesn't say (extensions.ftl).
/** @type {Record<string, string>} */
const OWN_COMMANDS = {
  _execute_browser_action: "extensions-command-button",
  _execute_action: "extensions-command-button",
  _execute_page_action: "extensions-command-page-action",
  _execute_sidebar_action: "extensions-command-sidebar",
};
// What each kind of sandbox is called, where an extension isn't allowed
// (kindOf).
/** @type {Record<string, string>} */
const KIND_NAMES = {
  tor: "extensions-kind-tor",
  private: "extensions-kind-private",
  sandbox: "extensions-kind-sandbox",
};

/**
 * "rgba(...)" of Firefox's [r, g, b, a] (a out of 255).
 *
 * @param {number[]|null} color
 * @returns {string|null} null if there's no colour
 */
const cssColor = (color) =>
  Array.isArray(color) ? `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${color[3] / 255})` : null;
/**
 * Which of two comes first by name, as the user's language orders them: for
 * sorting.
 *
 * @param {{ name: string }} a
 * @param {{ name: string }} b
 * @returns {number} below 0: `a` first
 */
const byName = (a, b) => a.name.localeCompare(b.name);
/**
 * Whether extension `id` is one of the sidebar's custom panels, run as an
 * extension (Panels.sys.mjs).
 *
 * @param {string} id
 * @returns {boolean}
 */
const isPanel = (id) => String(id).endsWith("@panels.mosaic") && lazy.Panels.isOwn(id); // (a custom panel's, started by Panels.sys.mjs)
/**
 * Whether Firefox lets `addon` be changed in the way `mask` names (one of
 * AddonManager's: "PERM_CAN_UNINSTALL", "PERM_CAN_UPGRADE"...).
 *
 * @param {*} addon Firefox's add-on
 * @param {string} mask
 * @returns {boolean}
 */
const allowed = (addon, mask) => Boolean(addon.permissions & lazy.AddonManager[mask]);
/**
 * One of Firefox's API objects (`api`, called `name`) with only `kept` of
 * its functions: the rest refuse, and its events tell nothing.
 *
 * @param {Record<string, *>} api
 * @param {string} name said in what the others refuse with
 * @param {Record<string, Function>} kept the functions it has, each in place of
 *   Firefox's
 * @returns {Record<string, *>}
 */
function onlyThese(api, name, kept) {
  /** @type {Record<string, *>} */
  const only = {};
  for (const [key, value] of Object.entries(api)) {
    if (Object.hasOwn(kept, key)) only[key] = kept[key];
    else if (typeof value === "function")
      only[key] = () => Promise.reject({ message: `${name}.${key} isn't available to a custom panel` });
    else if (value && typeof value.addListener === "function")
      only[key] = { addListener() {}, removeListener() {}, hasListener: () => false };
    else only[key] = value;
  }
  return only;
}

/**
 * The extensions, for every window: which run and where each may, how their
 * buttons look and where they're pinned, what the extensions page shows and
 * changes, and what keeps each out of the sandboxes it isn't allowed in.
 */
export const Extensions = {
  listeners: new Set(),
  changedTimer: /** @type {number|null} */ (null),
  changes: new Set(), // what's changed since they were last told: "buttons", "addons"
  hooked: new WeakSet(), // Firefox's classes for buttons we've told about our windows
  restricting: new Set(), // the prefs of extensions kept out of sandboxes (restrict)
  prompted: /** @type {*[]} */ ([]), // { browser, id, name, never, at }: extensions Firefox is asking to add (watchPrompts)
  icons: /** @type {Map<string, string>|null} */ (null), // url -> its data: address ("" while it's decoded): safeIcon
  guarded: new Set(), // the parts of guard that are in place

  /**
   * As the browser starts: told of each extension that starts and stops,
   * is installed, removed (its pin with it), turned on or off, or has its
   * settings or permissions changed.
   */
  init() {
    this.hookRunning();
    const api = lazy.ExtensionParent.apiManager;
    if (WebExtensionPolicy.getActiveExtensions().length) this.guard();
    // (Kept out of sandboxes from the start: before Firefox tells pages'
    // processes about it, which put its content scripts in pages open.)
    // (And what container isolation doesn't keep out, before the extension's
    // listeners are set up, those Firefox primes for a background asleep
    // too: guard.)
    api.on("startup", (/** @type {*} */ _event, /** @type {*} */ extension) => {
      this.holdToRestricted(extension);
      this.guard();
      this.restrict();
    });
    // (Restricted sites, the sites kept off extensions among them: their
    // hosts as they're opened, and those started before this.)
    lazy.Sites.watchExtensionsOff();
    for (const policy of WebExtensionPolicy.getActiveExtensions())
      this.holdToRestricted(policy.extension, { running: true });
    api.on("ready", (/** @type {*} */ _event, /** @type {*} */ extension) => {
      this.hook(extension);
      this.guard();
      this.restrict();
      this.changed();
    });
    api.on("shutdown", () => {
      this.restrict();
      this.changed();
    });
    api.on("change-permissions", () => {
      this.restrict();
      this.changed();
    });
    lazy.Sandboxes.onChanged(() => this.restrict());
    this.watchPrompts();
    const changed = (/** @type {*} */ addon) => addon.type === "extension" && this.changed();
    lazy.AddonManager.addAddonListener({
      onInstalled: changed,
      onEnabled: changed,
      onDisabled: changed,
      onPropertyChanged: changed,
      onOperationCancelled: changed,
      onUninstalled: (/** @type {*} */ addon) => {
        if (addon.type !== "extension") return;
        this.pin(addon.id, null);
        this.forgetAccess(addon.id);
        this.changed();
      },
    });
  },

  /**
   * `listener(changes)`: a Set of what's changed, "buttons" (only how
   * extensions' buttons look: an icon, a badge) or "addons" (anything else).
   *
   * @param {(changes: Set<string>) => void} listener
   */
  onChanged(listener) {
    this.listeners.add(listener);
  },

  /**
   * Something's changed (`what`: "buttons" or "addons"): the listeners are
   * told, soon, once for all that changes together.
   *
   * @param {string} [what="addons"]
   */
  changed(what = "addons") {
    this.changes.add(what);
    this.changedTimer ??= lazy.setTimeout(() => {
      this.changedTimer = null;
      const changes = new Set(this.changes);
      this.changes.clear();
      for (const listener of this.listeners) {
        try {
          listener(changes);
        } catch (error) {
          console.error("Mosaic Browser: extensions", error);
        }
      }
    }, CHANGED_AFTER);
  },

  /**
   * The running extensions `window` can show, by name (none that hide
   * themselves, nor in a private window ones that aren't allowed there, nor
   * the sidebar's custom panels, run as extensions: Panels.sys.mjs):
   * Firefox's Extension objects.
   *
   * @param {Window} window a browser window
   * @returns {FirefoxExtension[]}
   */
  list(window) {
    return this.running()
      .filter((extension) => !isPanel(extension.id) && extension.policy.canAccessWindow(window))
      .sort(byName);
  },

  /**
   * Every running extension, whatever window.
   *
   * @returns {FirefoxExtension[]} Firefox's Extension objects (none that hide
   *   themselves)
   */
  running() {
    return WebExtensionPolicy.getActiveExtensions()
      .map((policy) => policy.extension)
      .filter((extension) => extension?.type === "extension" && !extension.isHidden);
  },

  /**
   * The running extension `id` (Firefox's Extension object); null if it isn't
   * running, or isn't an extension.
   *
   * @param {string} id
   * @returns {FirefoxExtension|null}
   */
  get(id) {
    const extension = WebExtensionPolicy.getByID(String(id))?.extension;
    return extension?.type === "extension" ? extension : null;
  },

  /**
   * Firefox's object for its button (ext-browserAction.js), if it has one:
   * its `action` has the icon, badge and popup for each tab.
   *
   * @param {FirefoxExtension} extension Firefox's Extension
   * @returns {ExtensionAction|null}
   */
  browserAction(extension) {
    try {
      return lazy.ExtensionParent.apiManager.global?.browserActionFor?.(extension) ?? null;
    } catch {
      return null;
    }
  },

  /**
   * Its own icon (its manifest's), for where it has no button.
   *
   * @param {FirefoxExtension} extension Firefox's Extension
   * @returns {string} as safeIcon gives it; the generic one if it has none
   */
  icon(extension) {
    try {
      return this.safeIcon(extension.baseURI.resolve(extension.getPreferredIcon(ICON_SIZE)));
    } catch {
      return GENERIC_ICON;
    }
  },

  /**
   * An extension's icon (`url`: in its package, or a data: one it set) as
   * we show it: decoded in the decoder's sandboxed process
   * (Decoder.sys.mjs) and made again here, a PNG of ours, never decoded in
   * the browser's own (our pages and toolbar are in it). Until it is, the
   * generic one; then whoever shows it is told (changed).
   *
   * @param {string|null} url none: the generic one; one of the browser's own
   *   (chrome:, resource:) as it is
   * @returns {string} an address to show: a data: one of ours, or the generic
   *   one
   */
  safeIcon(url) {
    if (!url || /^(chrome|resource):/i.test(url)) return url || GENERIC_ICON;
    this.icons ??= new Map();
    if (this.icons.has(url)) return this.icons.get(url) || GENERIC_ICON;
    this.icons.set(url, "");
    if (this.icons.size > ICONS_KEPT) this.icons.delete(this.icons.keys().next().value);
    this.decodeIcon(url);
    return GENERIC_ICON;
  },

  /**
   * `url`'s icon decoded (decodedIcon) and kept for safeIcon, and whoever shows
   * it told (changed). Not kept if it's been let go of meanwhile.
   *
   * @param {string} url
   */
  async decodeIcon(url) {
    const made = await this.decodedIcon(url);
    if (this.icons?.get(url) !== "") return;
    this.icons.set(url, made);
    this.changed("buttons");
    this.changed("addons");
  },

  /**
   * `url`'s icon decoded as safeIcon does it, once it is (for a question
   * asked once: switchExtension's).
   *
   * @param {string|null} url
   * @returns {Promise<string>} the generic one if it can't be decoded
   */
  async decodedIcon(url) {
    if (!url || /^(chrome|resource):/i.test(url)) return url || GENERIC_ICON;
    try {
      const response = await fetch(url);
      const bytes = new Uint8Array(await response.arrayBuffer());
      return (
        (await lazy.Decoder.instance.dataUrl(bytes, response.headers.get("content-type") ?? "", { box: ICON_BOX })) ??
        GENERIC_ICON
      );
    } catch {
      return GENERIC_ICON;
    }
  },

  /**
   * How its button looks in tab `gtab` (one of Firefox's): its icon (one
   * for a light toolbar and one for a dark), what it's called, its badge,
   * and whether it can be pressed; null if it has none.
   *
   * @param {FirefoxExtension} extension Firefox's Extension
   * @param {FirefoxTab|null|undefined} gtab none: as it looks where no tab says
   *   otherwise
   * @returns {ExtensionButton|null} the icons as safeIcon gives them, the
   *   colours CSS ones or null, `popup` whether it has one
   */
  button(extension, gtab) {
    const action = this.browserAction(extension)?.action;
    if (!action) return null;
    try {
      const data = action.getContextData(gtab ?? null);
      const icon = lazy.ExtensionParent.IconDetails.getPreferredIcon(data.icon ?? {}, extension, ICON_SIZE).icon;
      const light = typeof icon === "object" ? icon?.light : icon;
      const dark = typeof icon === "object" ? icon?.dark : icon;
      return {
        title: String(data.title || extension.name),
        icon: light ? this.safeIcon(light) : this.icon(extension),
        iconDark: dark || light ? this.safeIcon(dark || light) : this.icon(extension),
        badge: String(data.badgeText ?? ""),
        badgeColor: cssColor(data.badgeBackgroundColor),
        badgeTextColor: cssColor(action.getTextColor(data)),
        enabled: Boolean(data.enabled),
        popup: Boolean(data.popup),
      };
    } catch (error) {
      console.error("Mosaic Browser: an extension's button", error);
      return null;
    }
  },

  /**
   * Where each is pinned: { [id]: "toolbar" | "address" }.
   *
   * @returns {Record<string, string>}
   */
  pins() {
    const pins = lazy.Store.instance.getSetting(PINNED, {});
    return pins && typeof pins === "object" ? pins : {};
  },

  /**
   * `place`: "toolbar", "address", or null for the extensions button's
   * list only. (Pinned again, it goes last.)
   *
   * @param {string} id the extension's
   * @param {string|null} place
   */
  pin(id, place) {
    const pins = this.pins();
    delete pins[id];
    if (PLACES.has(place)) pins[id] = place;
    lazy.Store.instance.setSetting(PINNED, pins);
    this.changed();
  },

  // ---- The extensions page ----

  /**
   * Every extension installed, running or not, by name (but those that
   * hide themselves: Firefox's own), as the page lists them.
   *
   * @returns {Promise<ExtensionSummary[]>} each as `summary` gives it
   */
  async installed() {
    const addons = await lazy.AddonManager.getAddonsByTypes(["extension"]);
    return addons
      .filter((/** @type {*} */ addon) => !addon.hidden)
      .sort(byName)
      .map((/** @type {*} */ addon) => this.summary(addon));
  },

  /**
   * One, as the page's list has it: its switch (on as the user has it:
   * one Firefox has turned off, blocked say, stays off), and whether it
   * can be switched or removed; its button, where pinned; what's wrong
   * with it, if anything.
   *
   * @param {*} addon Firefox's add-on
   * @returns {ExtensionSummary}
   */
  summary(addon) {
    const running = this.get(addon.id);
    return {
      id: addon.id,
      name: addon.name,
      version: addon.version ?? "",
      description: addon.description ?? "",
      // (One without an icon of its own: its button's, if it has one.)
      icon:
        this.safeIcon(lazy.AddonManager.getPreferredIconURL(addon, PAGE_ICON_SIZE)) ||
        (running && this.button(running, null)?.icon) ||
        GENERIC_ICON,
      on: !addon.userDisabled,
      running: Boolean(addon.isActive),
      canSwitch: allowed(addon, addon.userDisabled ? "PERM_CAN_ENABLE" : "PERM_CAN_DISABLE"),
      canRemove: allowed(addon, "PERM_CAN_UNINSTALL"),
      hasButton: Boolean(running && this.button(running, null)),
      place: this.pins()[addon.id] ?? null,
      options: Boolean(addon.optionsURL && addon.isActive),
      notice: this.notice(addon),
    };
  },

  /**
   * What's wrong with it, or worth knowing, as the page says it: { level:
   * "error" | "warning" | "info", text }, or null.
   *
   * @param {*} addon Firefox's add-on
   * @returns {{ level: string, text: string }|null}
   */
  notice(addon) {
    const { STATE_BLOCKED, STATE_SOFTBLOCKED } = Ci.nsIBlocklistService;
    if (addon.blocklistState === STATE_BLOCKED)
      return { level: "error", text: lazy.L10n.t("extensions-notice-blocked") };
    if (addon.isCorrectlySigned === false && !addon.temporarilyInstalled) {
      return addon.appDisabled
        ? { level: "error", text: lazy.L10n.t("extensions-notice-unverified-off") }
        : { level: "warning", text: lazy.L10n.t("extensions-notice-unverified") };
    }
    if (!addon.isCompatible) return { level: "error", text: lazy.L10n.t("extensions-notice-incompatible") };
    if (addon.blocklistState === STATE_SOFTBLOCKED)
      return { level: "warning", text: lazy.L10n.t("extensions-notice-softblocked") };
    if (addon.temporarilyInstalled) return { level: "info", text: lazy.L10n.t("extensions-notice-temporary") };
    return null;
  },

  /**
   * One, with everything its page shows: who made it, when it was last
   * updated, its full description; whether it runs in private windows
   * ("allowed", "denied", or "never" and "always", when that isn't the
   * user's to say), on sites Mozilla restricts (null when that isn't the
   * user's either), how it's updated ("default", "on", "off"; null if it
   * can't be); and its permissions.
   *
   * @param {string} id
   * @returns {Promise<ExtensionDetails|null>} `summary`'s, and more; null if
   *   there's no such extension, or it hides itself
   */
  async details(id) {
    const addon = await lazy.AddonManager.getAddonByID(String(id));
    if (!addon || addon.type !== "extension" || addon.hidden) return null;
    const granted = await lazy.ExtensionPermissions.get(addon.id);
    let privately = granted.permissions.includes(PRIVATE_BROWSING.permissions[0]) ? "allowed" : "denied";
    if (addon.incognito === "not_allowed") privately = "never";
    else if (!allowed(addon, "PERM_CAN_CHANGE_PRIVATEBROWSING_ACCESS")) privately = "always";
    const updates =
      allowed(addon, "PERM_CAN_UPGRADE") && !addon.isApplyBackgroundUpdatesControlledByPolicies
        ? (Object.keys(UPDATES).find((name) => lazy.AddonManager[UPDATES[name]] === addon.applyBackgroundUpdates) ??
          "default")
        : null;
    return {
      ...this.summary(addon),
      author: addon.creator?.name ?? "",
      homepage: /^https?:/i.test(addon.homepageURL ?? "") ? addon.homepageURL : "",
      updated: addon.updateDate ? addon.updateDate.getTime() : null,
      fullDescription: addon.fullDescription ?? "",
      privately,
      // (Tor tabs: never, for one that's never in private windows.)
      tor: addon.incognito === "not_allowed" ? null : (this.allAccess()[addon.id]?.tor ?? ACCESS_DEFAULTS.tor),
      sandbox: this.allAccess()[addon.id]?.sandbox ?? ACCESS_DEFAULTS.sandbox,
      restricted: mayRunRestricted(addon) ? Boolean(addon.quarantineIgnoredByUser) : null,
      updates,
      permissions: this.permissionsOf(addon, granted),
    };
  },

  /**
   * What it may do, as Firefox says it: what it always may (`required`,
   * and `dataCollection`: what it says it collects), and what it may only
   * once allowed (`optional`: each { key, type, label, granted }, which the
   * user can allow or not).
   *
   * @param {*} addon Firefox's add-on
   * @param {{ origins: string[], permissions: string[], data_collection?:
   *   string[] }} granted what it's been allowed so far
   *   (ExtensionPermissions.get)
   * @returns {ExtensionDetails["permissions"]} all empty if Firefox can't say
   *   them
   */
  permissionsOf(addon, granted) {
    /** @type {{ origins: string[], permissions: string[], data_collection: string[] }} */
    const empty = { origins: [], permissions: [], data_collection: [] };
    const required = { ...(addon.userPermissions ?? empty) };
    const optional = { ...(addon.optionalPermissions ?? empty) };
    // (Optional all sites: any site it's been allowed is listed too.)
    optional.origins = [
      ...new Set([
        ...(addon.optionalOriginsNormalized ?? []),
        ...granted.origins.filter((o) => !required.origins.includes(o)),
      ]),
    ];
    try {
      const strings = lazy.ExtensionData.formatPermissionStrings(
        { permissions: required, optionalPermissions: optional },
        { buildOptionalOrigins: true },
      );
      const allSites = granted.origins.some((o) => lazy.ExtensionData.isAllSitesPermission(o));
      const has = (/** @type {string} */ key) =>
        granted.permissions.includes(key) ||
        granted.origins.includes(key) ||
        (granted.data_collection ?? []).includes(key);
      const kinds = [
        ["permission", strings.optionalPermissions],
        ["origin", strings.optionalOrigins],
        ["data_collection", strings.optionalDataCollectionPermissions],
      ];
      const choices = [];
      for (const [type, labels] of kinds) {
        for (const [key, label] of Object.entries(labels ?? {})) {
          const all = type === "origin" && lazy.ExtensionData.isAllSitesPermission(key);
          choices.push({ key, type, label: String(label), granted: all ? allSites : has(key) });
        }
      }
      const collects = strings.dataCollectionPermissions;
      return {
        required: strings.msgs.map(String),
        dataCollection: collects?.msg && !collects.hasNone ? String(collects.msg) : null,
        optional: choices,
      };
    } catch (error) {
      console.error("Mosaic Browser: an extension's permissions", error);
      return { required: [], dataCollection: null, optional: [] };
    }
  },

  /**
   * An optional permission (`type`: "permission", "origin" or
   * "data_collection") allowed (`on`) or taken back.
   *
   * @param {string} id the extension's
   * @param {string} key the permission, as permissionsOf's `optional` names it
   * @param {string} type
   * @param {boolean} on
   */
  async setPermission(id, key, type, on) {
    const addon = await lazy.AddonManager.getAddonByID(String(id));
    if (!addon) return;
    /** @type {{ origins: string[], permissions: string[], data_collection?: string[] }} */
    let perms = { origins: [], permissions: [] };
    if (type === "permission") perms.permissions = [String(key)];
    else if (type === "origin") perms.origins = [String(key)];
    else if (type === "data_collection") perms.data_collection = [String(key)];
    else return;
    perms = lazy.ExtensionPermissions.normalizeOptional(perms, addon.optionalPermissions);
    await lazy.ExtensionPermissions[on ? "add" : "remove"](
      addon.id,
      perms,
      WebExtensionPolicy.getByID(addon.id)?.extension,
    );
  },

  /**
   * Running in private windows, or not: it starts again for it to count.
   *
   * @param {string} id the extension's
   * @param {boolean} on
   */
  async setPrivate(id, on) {
    const addon = await lazy.AddonManager.getAddonByID(String(id));
    if (!addon || !allowed(addon, "PERM_CAN_CHANGE_PRIVATEBROWSING_ACCESS")) return;
    await lazy.ExtensionPermissions[on ? "add" : "remove"](
      addon.id,
      PRIVATE_BROWSING,
      WebExtensionPolicy.getByID(addon.id)?.extension,
    );
    if (addon.isActive) await addon.reload();
    this.restrict();
    this.changed();
  },

  /**
   * Running on restricted sites (those Mozilla keeps extensions off, to
   * keep them safe, and those the user keeps them off: the site menu), or
   * not. (Firefox's own built-in extensions aren't kept off any.)
   *
   * @param {string} id the extension's
   * @param {boolean} on
   */
  async setRestricted(id, on) {
    const addon = await lazy.AddonManager.getAddonByID(String(id));
    if (mayRunRestricted(addon)) addon.quarantineIgnoredByUser = Boolean(on);
  },

  /**
   * `extension` kept off restricted sites unless the user lets it on them
   * ("Run on restricted sites"). Firefox lets the extensions it recommends
   * on them whatever's chosen: here, they're held to them as any other is,
   * so a site the user keeps extensions off has none. Before the pages'
   * processes are told of it (its "startup"); one `running` already, told
   * now. (Firefox's own built-in ones, privileged, are never kept off.)
   *
   * @param {*} extension Firefox's Extension
   * @param {object} [options]
   * @param {boolean} [options.running=false]
   */
  holdToRestricted(extension, { running = false } = {}) {
    try {
      if (!extension?.policy || extension.isPrivileged) return;
      const allowed = lazy.QuarantinedDomains.isUserAllowedAddonId(extension.id);
      if (extension.ignoreQuarantine === allowed && extension.policy.ignoreQuarantine === allowed) return;
      extension.ignoreQuarantine = allowed;
      extension.policy.ignoreQuarantine = allowed;
      extension.setSharedData("", extension.serialize());
      if (!running) return;
      Services.ppmm.sharedData.flush();
      extension.broadcast("Extension:UpdateIgnoreQuarantine", { id: extension.id, ignoreQuarantine: allowed });
    } catch (error) {
      console.error("Mosaic Browser: an extension and restricted sites", error);
    }
  },

  /**
   * How it's updated: "default" (as the browser does), "on" or "off".
   *
   * @param {string} id the extension's
   * @param {string} value anything else changes nothing
   */
  async setUpdates(id, value) {
    const addon = await lazy.AddonManager.getAddonByID(String(id));
    if (addon && UPDATES[value] && allowed(addon, "PERM_CAN_UPGRADE"))
      addon.applyBackgroundUpdates = lazy.AddonManager[UPDATES[value]];
  },

  /**
   * Updates for one (`id`), or every extension that can have them: each
   * found is installed, asking first if it wants more permissions (as
   * Firefox's own updates do). Answers how many were found.
   *
   * @param {string|null} [id=null]
   * @returns {Promise<number>}
   */
  async checkUpdates(id = null) {
    const addons = id
      ? [await lazy.AddonManager.getAddonByID(String(id))]
      : await lazy.AddonManager.getAddonsByTypes(["extension"]);
    const found = await Promise.all(
      addons
        .filter((/** @type {*} */ addon) => addon && !addon.hidden && allowed(addon, "PERM_CAN_UPGRADE"))
        .map(
          (/** @type {*} */ addon) =>
            new Promise((resolve) => {
              addon.findUpdates(
                {
                  onUpdateAvailable(/** @type {*} */ _addon, /** @type {*} */ install) {
                    install.promptHandler = (/** @type {*} */ info) =>
                      lazy.AddonManagerPrivate.updatePromptHandler(info);
                    Promise.resolve(install.install()).catch(() => {}); // (turned down: it stays as it is)
                    resolve(true);
                  },
                  onNoUpdateAvailable: () => resolve(false),
                  onUpdateFinished: () => resolve(false),
                },
                lazy.AddonManager.UPDATE_WHEN_USER_REQUESTED,
              );
            }),
        ),
    );
    return found.filter(Boolean).length;
  },

  /**
   * Every running extension's keyboard shortcuts (its commands), by name:
   * { id, name, icon, commands: [{ name, description, shortcut, taken }] },
   * `taken`: another command (any extension's) has the same one.
   *
   * @returns {Promise<ExtensionCommands[]>} only those with commands
   */
  async shortcuts() {
    const extensions = this.running().sort(byName);
    const keys = new lazy.ExtensionShortcutKeyMap();
    await keys.buildForAddonIds(extensions.map((e) => e.id));
    /** @type {ExtensionCommands[]} */
    const list = [];
    for (const extension of extensions) {
      if (!extension.shortcuts) continue;
      const commands = await extension.shortcuts.allCommands();
      if (!commands.length) continue;
      list.push({
        id: extension.id,
        name: extension.name,
        icon: this.icon(extension),
        // (Said, as Firefox's commands have no types: what it makes of each is checked.)
        commands: commands.map(
          /** @returns {ExtensionCommands["commands"][number]} */ (/** @type {*} */ command) => ({
            name: command.name,
            description: String(
              command.description ||
                (OWN_COMMANDS[command.name] ? lazy.L10n.t(OWN_COMMANDS[command.name]) : command.name),
            ),
            shortcut: command.shortcut ?? "",
            taken: Boolean(command.shortcut) && keys.get(command.shortcut).size > 1,
          }),
        ),
      });
    }
    return list;
  },

  /**
   * A command's shortcut changed to `shortcut` ("Ctrl+Shift+U"; "" for
   * none), or (`shortcut` null) back to the extension's own. Answers why
   * not, if it can't be: a combination that can't be had, or one the
   * browser (in `window`) or another extension has.
   *
   * @param {Window} window a browser window
   * @param {string} id the extension's
   * @param {string} name the command's
   * @param {string|null} shortcut
   * @returns {Promise<string|null>} what to tell the user; null: changed
   */
  async setShortcut(window, id, name, shortcut) {
    const extension = this.get(id);
    if (!extension?.shortcuts) return lazy.L10n.t("extensions-shortcut-not-running");
    const command = (await extension.shortcuts.allCommands()).find((/** @type {*} */ c) => c.name === name);
    if (!command) return lazy.L10n.t("extensions-shortcut-no-command");
    if (shortcut === null) {
      await extension.shortcuts.resetCommand(name);
      this.changed();
      return null;
    }
    if (shortcut) {
      const { ShortcutUtils } = lazy;
      switch (ShortcutUtils.validate(shortcut)) {
        case ShortcutUtils.IS_VALID:
          break;
        case ShortcutUtils.MODIFIER_REQUIRED:
          return lazy.L10n.t("extensions-shortcut-modifier");
        case ShortcutUtils.INVALID_COMBINATION:
          return lazy.L10n.t("extensions-shortcut-combination");
        default:
          return lazy.L10n.t("extensions-shortcut-invalid");
      }
      if (ShortcutUtils.isSystem(window, shortcut)) return lazy.L10n.t("extensions-shortcut-browser");
      const keys = new lazy.ExtensionShortcutKeyMap();
      await keys.buildForAddonIds(this.running().map((e) => e.id));
      const others = [...(keys.has(shortcut) ? keys.get(shortcut) : [])].filter(
        (user) => !(user.addonName === extension.name && user.commandName === name),
      );
      if (others.length) return lazy.L10n.t("extensions-shortcut-other", { name: others[0].addonName });
    }
    await extension.shortcuts.updateCommand({ name, shortcut });
    this.changed();
    return null;
  },

  // ---- Where each may run ----

  /**
   * Where extension `id` may run: { private (private tabs, and private
   * windows: Firefox's own say, which our private tabs follow), tor (Tor
   * tabs), sandbox (sandboxes) }. One that says it's never in private
   * windows is in neither private nor Tor tabs.
   *
   * @param {string} id
   * @returns {{ private: boolean, tor: boolean, sandbox: boolean }}
   */
  access(id) {
    // (A custom panel's, Panels.sys.mjs: never in private or Tor tabs, so
    // one that may read the page you're on never reads theirs.)
    if (isPanel(id)) return { private: false, tor: false, sandbox: true };
    const stored = this.allAccess()[id] ?? {};
    const never = this.get(id)?.manifest?.incognito === "not_allowed";
    return {
      private: Boolean(WebExtensionPolicy.getByID(String(id))?.privateBrowsingAllowed),
      tor: !never && (stored.tor ?? ACCESS_DEFAULTS.tor),
      sandbox: stored.sandbox ?? ACCESS_DEFAULTS.sandbox,
    };
  },

  /**
   * Where each may run besides, as far as the user's said (the setting): {
   * [id]: { tor, sandbox } }, each with only what's been said for it.
   *
   * @returns {Record<string, { tor?: boolean, sandbox?: boolean }>}
   */
  allAccess() {
    const all = lazy.Store.instance.getSetting(ACCESS, {});
    return all && typeof all === "object" ? all : {};
  },

  /**
   * `kind` ("private", "tor" or "sandbox") allowed, or not.
   *
   * @param {string} id the extension's
   * @param {string} kind
   * @param {boolean} on
   */
  async setAccess(id, kind, on) {
    if (kind === "private") return this.setPrivate(id, on);
    if (kind === "tor" || kind === "sandbox") this.storeAccess(id, { [kind]: Boolean(on) });
    return undefined;
  },

  /**
   * `choices`: { tor, sandbox }, kept (for one still being installed too).
   *
   * @param {string} id the extension's
   * @param {{ tor?: boolean, sandbox?: boolean }} choices what isn't said stays
   *   as it was
   */
  storeAccess(id, choices) {
    const all = this.allAccess();
    all[id] = { ...all[id], ...choices };
    lazy.Store.instance.setSetting(ACCESS, all);
    this.restrict();
    this.changed();
  },

  /**
   * What was kept of where extension `id` may run, let go of (it's been
   * removed).
   *
   * @param {string} id
   */
  forgetAccess(id) {
    const all = this.allAccess();
    if (!(id in all)) return;
    delete all[id];
    lazy.Store.instance.setSetting(ACCESS, all);
  },

  /**
   * Whether extension `id` may run in container `userContextId`: a
   * sandbox's as it allows; any other, yes.
   *
   * @param {string} id
   * @param {number} userContextId
   * @returns {boolean}
   */
  allowedIn(id, userContextId) {
    return this.allows(id, lazy.Sandboxes.of(userContextId));
  },

  /**
   * Whether extension `id` may run in `sandbox` (as Sandboxes has it); in
   * none, yes.
   *
   * @param {string} id
   * @param {{ tor?: boolean, private?: boolean }|null} sandbox its `tor` and
   *   `private` say which kind it is
   * @returns {boolean}
   */
  allows(id, sandbox) {
    if (!sandbox) return true;
    const access = this.access(id);
    return sandbox.tor ? access.tor : sandbox.private ? access.private : access.sandbox;
  },

  /**
   * What a sandbox is called, for where one isn't allowed ("private tabs").
   *
   * @param {number} userContextId
   * @returns {string|null} in the user's language; null if it isn't a sandbox
   */
  kindOf(userContextId) {
    const kind = this.sandboxKind(userContextId);
    return kind && lazy.L10n.t(KIND_NAMES[kind]);
  },

  /**
   * Which kind of sandbox one is: "tor", "private" or "sandbox"; null for
   * none.
   *
   * @param {number} userContextId
   * @returns {string|null}
   */
  sandboxKind(userContextId) {
    const sandbox = lazy.Sandboxes.of(userContextId);
    if (!sandbox) return null;
    return sandbox.tor ? "tor" : sandbox.private ? "private" : "sandbox";
  },

  /**
   * Each running extension kept out of the sandboxes it isn't allowed in,
   * by Firefox's own container isolation: its list of them for each one, a
   * pref, on the default branch so it isn't kept past this session (a
   * sandbox's number is another's after a restart) and it reaches every
   * page's process (where ExtensionsContent.sys.mjs keeps its content
   * scripts out as well). Again as each sandbox is made (before a page
   * loads in it) or ends, as extensions start and stop, and as where they
   * may run changes.
   */
  restrict() {
    try {
      const branch = Services.prefs.getDefaultBranch("");
      const sandboxes = [...lazy.Sandboxes.live.keys()];
      const named = new Set();
      for (const extension of this.running()) {
        const name = `extensions.userContextIsolation.${extension.id}.restricted`;
        const kept = JSON.stringify(sandboxes.filter((userContextId) => !this.allowedIn(extension.id, userContextId)));
        named.add(name);
        if (branch.getStringPref(name, "") !== kept) branch.setStringPref(name, kept);
      }
      for (const name of this.restricting) if (!named.has(name)) branch.setStringPref(name, "[]");
      this.restricting = named;
    } catch (error) {
      console.error("Mosaic Browser: keeping extensions out of sandboxes", error);
    }
  },

  /**
   * Firefox asking whether to add an extension (or to switch on one another
   * program put in): which one, for its question (askedAbout), where the
   * user's choice of where it runs goes.
   */
  watchPrompts() {
    Services.obs.addObserver((/** @type {*} */ subject) => {
      const { target, info } = subject?.wrappedJSObject ?? {};
      if (!info?.addon || (info.type && info.type !== "sideload")) return;
      const now = Date.now();
      this.prompted = this.prompted.filter((p) => now - p.at < PROMPTED_FOR);
      // (`never`: it says it's never in private windows, nor so in Tor tabs.)
      this.prompted.push({
        browser: target,
        id: info.addon.id,
        name: info.addon.name,
        never: info.addon.incognito === "not_allowed",
        at: now,
      });
    }, "webextension-permission-prompt");
  },

  /**
   * The extension Firefox's question in `browser`, about `name`, is for.
   *
   * @param {Element} browser the `<browser>` the question is asked for
   * @param {string} name the extension's, as the question says it
   * @returns {{ browser: Element, id: string, name: string, never: boolean, at:
   *   number }|null} taken off those asked about (watchPrompts'); null if none
   *   matches
   */
  askedAbout(browser, name) {
    let at = this.prompted.findLastIndex((p) => p.browser === browser && p.name === name);
    if (at === -1) at = this.prompted.findLastIndex((p) => p.name === name);
    return at === -1 ? null : this.prompted.splice(at, 1)[0];
  },

  /**
   * What Firefox's container isolation doesn't keep out of a sandbox: an
   * extension's blocking rules (declarativeNetRequest) acting on its
   * requests, and the extension asking for its cookies (or told as they
   * change), its downloads, or its tabs closed; searching its pages' text
   * (find); opening a tab in it as one of its tabs' (tabs.create's
   * openerTabId); and the sandboxes themselves, as containers it could
   * rename or remove. Once extensions run (Firefox's code for them is there
   * then).
   */
  guard() {
    const parts = {
      guardRules: "keeping extensions' rules out of sandboxes",
      guardCookies: "keeping extensions out of sandboxes' cookies",
      guardDownloads: "keeping extensions out of sandboxes' downloads",
      guardSessions: "keeping extensions out of sandboxes' closed tabs",
      guardIdentities: "keeping extensions off sandboxes' containers",
      guardFind: "keeping extensions from searching sandboxes' pages",
      guardTabs: "keeping extensions from sandboxes' tabs",
      guardWindows: "keeping extensions from moving sandboxes' tabs",
    };
    for (const [part, doing] of Object.entries(parts)) {
      if (this.guarded.has(part)) continue;
      try {
        // (false: Firefox's class for it isn't there yet; tried again as the
        // next extension starts.)
        if (/** @type {*} */ (this)[part]() !== false) this.guarded.add(part);
      } catch (error) {
        this.guarded.add(part);
        console.error(`Mosaic Browser: ${doing}`, error);
      }
    }
  },

  /**
   * Whether `extension` mayn't reach the tab Firefox's own tab API takes
   * `tabId` for (none: the tab in front, as find does): one in a sandbox it
   * mayn't run in. (A tab that isn't there: Firefox's own error says so.)
   *
   * @param {*} extension Firefox's Extension
   * @param {number|null} tabId
   * @param {object} [options]
   * @param {boolean} [options.front=false] with no `tabId`, the tab in front is
   *   meant
   * @returns {boolean}
   */
  keptFromTab(extension, tabId, { front = false } = {}) {
    const tracker = lazy.ExtensionParent.apiManager.global?.tabTracker;
    if (!tracker || !extension) return false;
    let tab = null;
    try {
      tab = tabId != null ? tracker.getTab(tabId, null) : front ? tracker.activeTab : null;
    } catch {
      return false;
    }
    const userContextId = tab?.userContextId;
    return Boolean(userContextId) && !this.allowedIn(extension.id, userContextId);
  },

  /**
   * Firefox's find API (find, highlightResults, removeHighlighting) looks
   * the tab up itself and only refuses Firefox's own private windows: a
   * private or Tor tab's text could be read a letter at a time.
   *
   * @returns {boolean|undefined} false: Firefox's class for it isn't there yet
   *   (guard tries again)
   */
  guardFind() {
    const Find = this.apiClass("find");
    if (!Find?.prototype) return false;
    const extensions = this;
    const getAPI = Find.prototype.getAPI;
    Find.prototype.getAPI = function (/** @type {*} */ context) {
      const result = getAPI.call(this, context);
      const find = result?.find;
      const extension = this.extension ?? context?.extension;
      const tabIdOf = {
        find: (/** @type {*} */ args) => args[1]?.tabId,
        highlightResults: (/** @type {*} */ args) => args[0]?.tabId,
        removeHighlighting: (/** @type {*} */ args) => args[0],
      };
      for (const [name, tabId] of Object.entries(tabIdOf)) {
        const asked = find?.[name];
        if (typeof asked !== "function") continue;
        find[name] = function (/** @type {*[]} */ ...args) {
          const id = tabId(args);
          if (extensions.keptFromTab(extension, id, { front: true }))
            return Promise.reject({ message: `Unable to search: ${id ?? ""}`.trim() });
          return asked.apply(this, args);
        };
      }
      return result;
    };
  },

  /**
   * tabs.create with an openerTabId gives the new tab its opener's
   * container, whether the extension may run there or not; tabs.update's
   * the same, as its opener. And its events: Firefox tells of a page
   * loading in a tab (onUpdated: its address and title) after asking only
   * whether the extension may see the tab's window, not its container, so
   * a private or Tor tab's every page would be told; of the tab that was
   * in front before (onActivated), and of those picked (onHighlighted), the
   * same. A custom panel (an extension of ours: Panels.sys.mjs) has only
   * what its API needs, opening a tab: Firefox gives every extension's page
   * the rest (tabs sent elsewhere, closed, moved) without any permission.
   *
   * @returns {boolean} false: Firefox's class for it isn't there yet (guard
   *   tries again)
   */
  guardTabs() {
    const Tabs = this.apiClass("tabs");
    if (!Tabs?.prototype) return false;
    const extensions = this;
    const getAPI = Tabs.prototype.getAPI;
    Tabs.prototype.getAPI = function (/** @type {*} */ context) {
      const result = getAPI.call(this, context);
      const tabs = result?.tabs;
      const extension = this.extension ?? context?.extension;
      if (tabs && isPanel(extension?.id)) {
        const open = tabs.create;
        // (Its address, and whether in front: the rest as if not said, null, as Firefox has what isn't.)
        const plain = (/** @type {*} */ properties) =>
          Object.fromEntries(
            Object.entries(properties ?? {}).map(([key, value]) => [
              key,
              key === "url" || key === "active" ? value : null,
            ]),
          );
        result.tabs = onlyThese(tabs, "tabs", {
          create: (/** @type {*} */ properties) => open.call(tabs, plain(properties)),
        });
        return result;
      }
      const create = tabs?.create;
      if (typeof create === "function") {
        tabs.create = function (/** @type {*} */ properties, /** @type {*[]} */ ...rest) {
          const opener = properties?.openerTabId;
          if (opener != null && extensions.keptFromTab(extension, opener))
            return Promise.reject({ message: `Invalid tab ID: ${opener}` });
          return create.call(this, properties, ...rest);
        };
      }
      const update = tabs?.update;
      if (typeof update === "function") {
        tabs.update = function (/** @type {*} */ tabId, /** @type {*} */ properties, /** @type {*[]} */ ...rest) {
          const opener = (properties ?? tabId)?.openerTabId;
          if (opener != null && extensions.keptFromTab(extension, opener))
            return Promise.reject({ message: `Invalid tab ID: ${opener}` });
          return update.call(this, tabId, properties, ...rest);
        };
      }
      return result;
    };
    // (What each tells first: a tab's id (onUpdated, onMoved...), or
    // { tabId, previousTabId } (onActivated), or { tabIds } (onHighlighted).)
    this.guardEvents(Tabs, (extension, event) => {
      if (isPanel(extension?.id)) return true;
      if (typeof event === "number") return extensions.keptFromTab(extension, event);
      if (!event || typeof event !== "object") return false;
      if (typeof event.tabId === "number" && extensions.keptFromTab(extension, event.tabId)) return true;
      if (typeof event.previousTabId === "number" && extensions.keptFromTab(extension, event.previousTabId))
        event.previousTabId = undefined;
      if (Array.isArray(event.tabIds))
        event.tabIds = event.tabIds.filter((/** @type {*} */ id) => !extensions.keptFromTab(extension, id));
      return false;
    });
    return true;
  },

  /**
   * windows.create with a tabId moves that tab to a new window, Firefox
   * asking only whether the extension may see the tab's window: a private
   * or Tor tab could be pulled out by one kept from it (and the error for
   * a wrong cookieStoreId would say which container it's in). A custom
   * panel has none of it.
   *
   * @returns {boolean} false: Firefox's class for it isn't there yet (guard
   *   tries again)
   */
  guardWindows() {
    const Windows = this.apiClass("windows");
    if (!Windows?.prototype) return false;
    const extensions = this;
    const getAPI = Windows.prototype.getAPI;
    Windows.prototype.getAPI = function (/** @type {*} */ context) {
      const result = getAPI.call(this, context);
      const windows = result?.windows;
      const extension = this.extension ?? context?.extension;
      if (windows && isPanel(extension?.id)) {
        result.windows = onlyThese(windows, "windows", {});
        return result;
      }
      const create = windows?.create;
      if (typeof create === "function") {
        windows.create = function (/** @type {*} */ createData, /** @type {*[]} */ ...rest) {
          const tabId = createData?.tabId;
          if (tabId != null && extensions.keptFromTab(extension, tabId))
            return Promise.reject({ message: `Invalid tab ID: ${tabId}` });
          return create.call(this, createData, ...rest);
        };
      }
      return result;
    };
    this.guardEvents(Windows, (extension) => isPanel(extension?.id));
    return true;
  },

  /**
   * Matching a request's rules (once, as it starts: what's done to it
   * later is what matched then), those of extensions that mayn't act where
   * it's from are out of sight.
   */
  guardRules() {
    const { ExtensionDNR } = lazy;
    const before = ExtensionDNR.beforeWebRequestEvent;
    const extensions = this;
    ExtensionDNR.beforeWebRequestEvent = function (/** @type {*} */ channel, /** @type {*} */ kind) {
      const userContextId = kind === "onBeforeRequest" ? channel?.loadInfo?.originAttributes?.userContextId : 0;
      const hidden = userContextId ? extensions.hideRules(userContextId) : [];
      try {
        return before.call(this, channel, kind);
      } finally {
        for (const putBack of hidden) putBack();
      }
    };
  },

  /**
   * The rules of each running extension that mayn't act in container
   * `userContextId`, emptied: how to put each back.
   *
   * @param {number} userContextId
   * @returns {(() => void)[]} none if it isn't a sandbox
   */
  hideRules(userContextId) {
    if (!lazy.Sandboxes.of(userContextId)) return [];
    const hidden = [];
    for (const extension of this.running()) {
      if (this.allowedIn(extension.id, userContextId)) continue;
      const rules = lazy.ExtensionDNR.getRuleManager(extension, false);
      if (!rules) continue;
      const kept = {
        sessionRules: rules.sessionRules,
        dynamicRules: rules.dynamicRules,
        enabledStaticRules: rules.enabledStaticRules,
        hasRulesWithAllowAllRequests: rules.hasRulesWithAllowAllRequests,
      };
      const none = rules.makeRuleset("_none", 0);
      Object.assign(rules, {
        sessionRules: none,
        dynamicRules: none,
        enabledStaticRules: [],
        hasRulesWithAllowAllRequests: false,
      });
      hidden.push(() => Object.assign(rules, kept));
    }
    return hidden;
  },

  /**
   * An extension's cookies API: a sandbox's cookie store it mayn't run in
   * isn't there for it (asked for, it's no store; its cookies changing,
   * it isn't told). (Which stores there are comes from the tabs it can
   * see, which Firefox's container isolation already keeps it from.)
   *
   * @returns {boolean|undefined} false: Firefox's class for it isn't there yet
   *   (guard tries again)
   */
  guardCookies() {
    const api = lazy.ExtensionParent.apiManager;
    const Cookies = api.global?.cookies ?? (api.getModule("cookies") ? api.loadModule("cookies") : null);
    if (!Cookies?.prototype) return false;
    const extensions = this;
    const keptOut = (/** @type {*} */ extension, /** @type {*} */ storeId) => {
      if (!storeId || !extension) return false;
      let userContextId = null;
      try {
        userContextId = api.global.getContainerForCookieStoreId(String(storeId));
      } catch {}
      return Boolean(userContextId) && !extensions.allowedIn(extension.id, userContextId);
    };
    const getAPI = Cookies.prototype.getAPI;
    Cookies.prototype.getAPI = function (/** @type {*} */ context) {
      const result = getAPI.call(this, context);
      const cookies = result?.cookies;
      const { extension } = this;
      for (const name of ["get", "getAll", "set", "remove"]) {
        const asked = cookies?.[name];
        if (typeof asked !== "function") continue;
        cookies[name] = function (/** @type {*} */ details, /** @type {*[]} */ ...rest) {
          if (keptOut(extension, details?.storeId))
            return Promise.reject({ message: `Invalid cookie store id: "${details.storeId}"` });
          return asked.call(this, details, ...rest);
        };
      }
      return result;
    };
    // (Its events, through getEventRegistrar: a listener added as it runs,
    // and one Firefox primes for a background that's gone to sleep, which
    // registerEventListener never sees.)
    this.guardEvents(Cookies, (extension, event) => keptOut(extension, event?.cookie?.storeId));
  },

  /**
   * Firefox's class for an extension API (`name`), loaded if it isn't yet.
   *
   * @param {string} name "tabs", "find", "downloads"...
   * @returns {Function|null} null if Firefox has no such API
   */
  apiClass(name) {
    const api = lazy.ExtensionParent.apiManager;
    return api.global?.[name] ?? (api.getModule(name) ? api.loadModule(name) : null);
  },

  /**
   * An API's events (`Class`: its class) aren't passed on to an extension
   * when `hidden(extension, what's told)` says so: as it's listening, and as
   * it's woken for one.
   *
   * @param {Function} Class
   * @param {(extension: *, event: *) => boolean} hidden `event`: the first
   *   thing the event tells (it may change it, to tell less)
   */
  guardEvents(Class, hidden) {
    const registrar = Class.prototype.getEventRegistrar;
    if (typeof registrar !== "function") return;
    Class.prototype.getEventRegistrar = function (/** @type {*} */ event) {
      const register = registrar.call(this, event);
      if (typeof register !== "function") return register;
      const { extension } = this;
      const guarded = (/** @type {*} */ fire) =>
        fire &&
        new Proxy(fire, {
          get(target, key) {
            const value = target[key];
            if (typeof value !== "function") return value;
            if (key !== "async" && key !== "sync" && key !== "raw") return value.bind(target);
            return (/** @type {*} */ event, /** @type {*[]} */ ...rest) =>
              hidden(extension, event) ? undefined : value.call(target, event, ...rest);
          },
        });
      return (/** @type {*} */ options, /** @type {*} */ params) => {
        const listener = register({ ...options, fire: guarded(options?.fire) }, params);
        if (typeof listener?.convert === "function") {
          const convert = listener.convert;
          listener.convert = (/** @type {*} */ fire, /** @type {*[]} */ ...rest) =>
            convert.call(listener, guarded(fire), ...rest);
        }
        return listener;
      };
    };
  },

  /**
   * An extension's downloads API: a sandbox's downloads, where it mayn't
   * run, aren't there for it (looked for, they're not found; touched, it's
   * no download; it isn't told as they come, change or go). (Firefox keeps
   * out only private windows', which a sandbox's aren't to it.)
   *
   * @returns {boolean|undefined} false: Firefox's class for it isn't there yet
   *   (guard tries again)
   */
  guardDownloads() {
    const api = lazy.ExtensionParent.apiManager;
    const Downloads = this.apiClass("downloads");
    if (!Downloads?.prototype) return false;
    // (Firefox's list of them, by the ids extensions know them by. The
    // script's named: the parent process won't run one named "[System Principal]".)
    const map = Cu.evalInSandbox(
      "DownloadMap",
      api.global,
      null,
      "chrome://mosaic/content/modules/Extensions.sys.mjs",
      1,
    );
    if (!map?.byId) throw new Error("no DownloadMap");
    const extensions = this;
    // (By the sandbox it started in, ended since or not; one from before
    // this start, whose kind isn't known, kept out.)
    const keptOut = (/** @type {*} */ extension, /** @type {*} */ id) => {
      const userContextId = map.byId.get(id)?.download?.source?.userContextId;
      if (!userContextId || !extension) return false;
      const sandbox = lazy.Sandboxes.was(userContextId);
      return sandbox ? !extensions.allows(extension.id, sandbox) : lazy.Sandboxes.wasSandbox(userContextId);
    };
    const getAPI = Downloads.prototype.getAPI;
    Downloads.prototype.getAPI = function (/** @type {*} */ context) {
      const result = getAPI.call(this, context);
      const downloads = result?.downloads;
      const { extension } = this;
      if (!downloads) return result;
      for (const name of ["pause", "resume", "cancel", "removeFile", "open", "show", "getFileIcon"]) {
        const asked = downloads[name];
        if (typeof asked !== "function") continue;
        downloads[name] = function (/** @type {*} */ id, /** @type {*[]} */ ...rest) {
          if (keptOut(extension, id)) return Promise.reject({ message: `Invalid download id ${id}` });
          return asked.call(this, id, ...rest);
        };
      }
      const { search, erase } = downloads;
      if (typeof search === "function") {
        downloads.search = async function (/** @type {*} */ query) {
          const found = await search.call(this, { ...query, limit: 0 });
          const shown = found.filter((/** @type {*} */ item) => !keptOut(extension, item?.id));
          return query?.limit ? shown.slice(0, query.limit) : shown;
        };
      }
      if (typeof erase === "function") {
        // (Those it may see, one by one: each by its id, with the rest of the query, whose unset terms Firefox needs null.)
        downloads.erase = async function (/** @type {*} */ query) {
          const erased = [];
          for (const item of await downloads.search.call(this, query))
            erased.push(...(await erase.call(this, { ...query, id: item.id })));
          return erased;
        };
      }
      return result;
    };
    this.guardEvents(Downloads, (extension, event) =>
      keptOut(extension, typeof event === "number" ? event : event?.id),
    );
  },

  /**
   * An extension's sessions API: tabs closed in a sandbox where it mayn't
   * run (and windows closed with only those) aren't there for it, to list,
   * open again or forget. (Firefox keeps out only private windows'.)
   *
   * @returns {boolean|undefined} false: Firefox's class for it isn't there yet
   *   (guard tries again)
   */
  guardSessions() {
    const Sessions = this.apiClass("sessions");
    if (!Sessions?.prototype) return false;
    const extensions = this;
    const store = lazy.SessionStore;
    const allowed = (/** @type {*} */ extension, /** @type {*} */ state) =>
      !state?.userContextId || extensions.allowedIn(extension.id, state.userContextId);
    // Each closed tab's and window's id: whether the extension may see each of its tabs.
    const closed = (/** @type {*} */ extension) => {
      const seen = new Map();
      for (const win of store.getClosedWindowData())
        seen.set(
          win.closedId,
          (win.tabs ?? []).map((/** @type {*} */ tab) => allowed(extension, tab)),
        );
      for (const window of Services.wm.getEnumerator("navigator:browser")) {
        try {
          for (const tab of store.getClosedTabDataForWindow(window))
            seen.set(tab.closedId, [allowed(extension, tab.state)]);
        } catch {}
      }
      return seen;
    };
    const hidden = (/** @type {*} */ extension, /** @type {*} */ sessionId) => {
      const tabs = closed(extension).get(parseInt(sessionId, 10));
      return Boolean(tabs?.length) && !tabs.some(Boolean);
    };
    const getAPI = Sessions.prototype.getAPI;
    Sessions.prototype.getAPI = function (/** @type {*} */ context) {
      const result = getAPI.call(this, context);
      const sessions = result?.sessions;
      const { extension } = this;
      if (!sessions || !extension) return result;
      const { getRecentlyClosed, restore, forgetClosedTab, forgetClosedWindow } = sessions;
      if (typeof getRecentlyClosed === "function") {
        sessions.getRecentlyClosed = async function (/** @type {*} */ filter) {
          const all = await getRecentlyClosed.call(this, { ...filter, maxResults: null });
          const seen = closed(extension);
          const shown = [];
          for (const item of all) {
            const tabs = seen.get(parseInt((item?.tab ?? item?.window)?.sessionId, 10));
            if (tabs?.length && !tabs.some(Boolean)) continue;
            if (tabs && Array.isArray(item.window?.tabs))
              item.window.tabs = item.window.tabs.filter((/** @type {*} */ _, /** @type {*} */ i) => tabs[i] !== false);
            shown.push(item);
          }
          return filter?.maxResults ? shown.slice(0, filter.maxResults) : shown;
        };
      }
      if (typeof restore === "function") {
        // (None said, or "": the newest it may see, as if the others weren't there.)
        sessions.restore = async function (/** @type {*} */ sessionId) {
          if (!sessionId) {
            const [newest] = await sessions.getRecentlyClosed.call(this, { maxResults: 1 });
            sessionId = (newest?.tab ?? newest?.window)?.sessionId;
            if (sessionId == null)
              return Promise.reject({ message: "Could not restore object using sessionId undefined." });
          } else if (hidden(extension, sessionId)) {
            return Promise.reject({ message: `Could not restore object using sessionId ${sessionId}.` });
          }
          return restore.call(this, sessionId);
        };
      }
      if (typeof forgetClosedTab === "function") {
        sessions.forgetClosedTab = function (/** @type {*} */ windowId, /** @type {*} */ sessionId) {
          if (hidden(extension, sessionId))
            return Promise.reject({ message: `Could not find closed tab using sessionId ${sessionId}.` });
          return forgetClosedTab.call(this, windowId, sessionId);
        };
      }
      if (typeof forgetClosedWindow === "function") {
        sessions.forgetClosedWindow = function (/** @type {*} */ sessionId) {
          if (hidden(extension, sessionId))
            return Promise.reject({ message: `Could not find closed window using sessionId ${sessionId}.` });
          return forgetClosedWindow.call(this, sessionId);
        };
      }
      return result;
    };
  },

  /**
   * An extension's contextualIdentities API: our sandboxes aren't
   * containers for it to list, look up, rename, move or remove (one renamed
   * or removed under its tabs would sign them out, or be kept past its end),
   * nor is it told of them as they're made, changed or gone. (Their tabs
   * still say which they're in, where it may see those.)
   *
   * @returns {boolean|undefined} false: Firefox's class for it isn't there yet
   *   (guard tries again)
   */
  guardIdentities() {
    const api = lazy.ExtensionParent.apiManager;
    const Identities = this.apiClass("contextualIdentities");
    if (!Identities?.prototype) return false;
    const ours = (/** @type {*} */ storeId) => {
      let userContextId = null;
      try {
        userContextId = api.global.getContainerForCookieStoreId(String(storeId));
      } catch {}
      if (!userContextId) return false;
      let name = "";
      try {
        name = lazy.ContextualIdentityService.getPublicIdentityFromId(userContextId)?.name ?? "";
      } catch {}
      return lazy.Sandboxes.ours(userContextId, name);
    };
    const invalid = (/** @type {*} */ storeId) =>
      Promise.reject({ message: `Invalid contextual identity: ${storeId}` });
    const getAPI = Identities.prototype.getAPI;
    Identities.prototype.getAPI = function (/** @type {*} */ context) {
      const result = getAPI.call(this, context);
      const identities = result?.contextualIdentities;
      if (!identities) return result;
      for (const name of ["get", "update", "remove"]) {
        const asked = identities[name];
        if (typeof asked !== "function") continue;
        identities[name] = function (/** @type {*} */ storeId, /** @type {*[]} */ ...rest) {
          return ours(storeId) ? invalid(storeId) : asked.call(this, storeId, ...rest);
        };
      }
      const { query, move, setSiteAssociation } = identities;
      if (typeof query === "function") {
        identities.query = async function (/** @type {*} */ details) {
          return (await query.call(this, details)).filter(
            (/** @type {*} */ identity) => !ours(identity?.cookieStoreId),
          );
        };
      }
      if (typeof move === "function") {
        identities.move = function (/** @type {*} */ storeIds, /** @type {*[]} */ ...rest) {
          const theirs = (Array.isArray(storeIds) ? storeIds : [storeIds]).find(ours);
          return theirs ? invalid(theirs) : move.call(this, storeIds, ...rest);
        };
      }
      if (typeof setSiteAssociation === "function") {
        identities.setSiteAssociation = function (/** @type {*} */ details, /** @type {*[]} */ ...rest) {
          return ours(details?.cookieStoreId)
            ? invalid(details.cookieStoreId)
            : setSiteAssociation.call(this, details, ...rest);
        };
      }
      return result;
    };
    // (Told of one, it's by its name too: one just made isn't open yet, and
    // one gone isn't a container any more.)
    this.guardEvents(Identities, (_extension, event) => {
      const identity = event?.contextualIdentity;
      if (!identity) return Boolean(event?.cookieStoreId) && ours(event.cookieStoreId);
      const userContextId = Number(String(identity.cookieStoreId ?? "").replace(/^firefox-container-/, "")) || 0;
      return lazy.Sandboxes.ours(userContextId, identity.name);
    });
  },

  // ---- Firefox's own buttons for them ----

  /**
   * Firefox's button for an extension expects to be in its toolbar: its
   * popup opened from there (a keyboard shortcut, or the extension asking:
   * action.openPopup), and the toolbar's button changed when its icon or
   * badge does. Each is told about ours, once for all extensions (they
   * share the classes): the popup opens from our window's button for it
   * (pbShell.openExtensionPopupFor), and our windows show the change.
   *
   * @param {*} extension Firefox's Extension, running
   */
  hook(extension) {
    const browserAction = this.browserAction(extension);
    if (!browserAction?.action) return;
    const buttons = Object.getPrototypeOf(browserAction);
    if (!this.hooked.has(buttons)) {
      this.hooked.add(buttons);
      const openPopup = buttons.openPopup;
      buttons.openPopup = function (/** @type {*} */ window, withoutUserInteraction = false) {
        if (window?.pbShell?.openExtensionPopupFor)
          return window.pbShell.openExtensionPopupFor(this.extension, { withoutUserInteraction });
        return openPopup.call(this, window, withoutUserInteraction);
      };
    }
    const action = Object.getPrototypeOf(browserAction.action);
    if (!this.hooked.has(action)) {
      this.hooked.add(action);
      const updateOnChange = action.updateOnChange;
      const extensions = this;
      action.updateOnChange = function (/** @type {*} */ target) {
        try {
          return updateOnChange.call(this, target);
        } finally {
          extensions.changed("buttons");
        }
      };
    }
  },

  /** Those running as the browser starts (before init: none, usually). */
  hookRunning() {
    for (const policy of WebExtensionPolicy.getActiveExtensions()) {
      if (policy.extension) this.hook(policy.extension);
    }
  },
};
