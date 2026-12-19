// @ts-check
/**
 * @file
 * Spell check: whether what's typed into pages is checked (Firefox's
 * layout.spellcheckDefault: text boxes of more than one line, and editable
 * pages), and in which languages. Firefox checks a page in its own language
 * when there's a dictionary for it (one a site's had chosen for it from the
 * page's menu, first), and otherwise in the languages turned on here
 * (spellchecker.dictionary, several at once).
 *
 * The browser comes with English (United States). More are Firefox's
 * dictionaries, from Mozilla's add-ons site (addons.mozilla.org, as
 * Firefox's own "Add dictionaries" has them): its list asked for only as
 * it's shown, each downloaded and installed as it's added (from that site
 * alone, over https, its hash the one the site gives for it: Firefox
 * doesn't ask dictionaries to be signed, as they're word lists, no code),
 * and uninstalled as it's removed. What's typed is checked on this computer
 * only: nothing of it goes anywhere.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   AddonManager: *,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  AddonManager: "resource://gre/modules/AddonManager.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const prefs = Services.prefs;
const ENABLED = "layout.spellcheckDefault"; // 0: off; 1: on (Firefox's default); 2: single-line boxes too
const IN_USE = "spellchecker.dictionary";
const AMO = "https://addons.mozilla.org/";
const LIST = `${AMO}api/v5/addons/language-tools/?app=firefox&type=dictionary`;
/**
 * The address of Mozilla's add-ons site's JSON about the add-on `guid`.
 *
 * @param {string} guid
 * @returns {string}
 */
const ADDON = (guid) => `${AMO}api/v5/addons/addon/${encodeURIComponent(guid)}/?app=firefox`;
const FETCH_TIMEOUT = 20000; // ms

/**
 * Firefox's spell checker, which knows the dictionaries there are.
 *
 * @returns {mozISpellCheckingEngine}
 */
const engine = () => Cc["@mozilla.org/spellchecker/engine;1"].getService(Ci.mozISpellCheckingEngine);
/**
 * The codes in `list` (a preference's, commas between them), without the spaces
 * around them or any that are empty.
 *
 * @param {string} list
 * @returns {string[]}
 */
const split = (list) =>
  String(list ?? "")
    .split(",")
    .map((code) => code.trim())
    .filter(Boolean);

/**
 * "German (Germany)", from "de-DE".
 *
 * @param {string} code
 * @returns {string} in the browser's language; `code` itself if it has no name
 */
export function languageName(code) {
  try {
    return Services.intl.getLocaleDisplayNames(undefined, [code])[0] || code;
  } catch {
    return code;
  }
}

/**
 * Mozilla's add-ons site's JSON at `url` (no cookies sent), or an error
 * saying why in the user's language (not fetch's English).
 *
 * @param {string} url
 * @returns {Promise<*>} what the JSON says
 * @throws {Error} its message in the user's language: too slow, unreachable, or
 *   what the site answered
 */
async function amo(url) {
  const controller = new AbortController();
  const timer = lazy.setTimeout(() => controller.abort(), FETCH_TIMEOUT);
  let response;
  try {
    response = await fetch(url, {
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
    });
    if (response.ok) return await response.json();
  } catch {
    throw new Error(lazy.L10n.t(controller.signal.aborted ? "settings-spell-too-slow" : "settings-spell-unreachable"));
  } finally {
    lazy.clearTimeout(timer);
  }
  throw new Error(lazy.L10n.t("settings-spell-amo-said", { status: String(response.status) }));
}

/**
 * One of Mozilla's dictionaries, as it's offered: its add-on's id, its
 * language's code and name, and its own title.
 *
 * @typedef {{ guid: string, code: string, name: string, title: string }} Offered
 */

/**
 * Spell check as Settings shows and changes it (Settings.sys.mjs): on or off,
 * the languages in use, and Mozilla's dictionaries, added and removed.
 */
export const Spelling = {
  available: /** @type {Promise<Offered[]>|null} */ (null), // Mozilla's list, once asked for (this session)

  /**
   * Whether what's typed into pages is checked.
   *
   * @returns {boolean}
   */
  enabled() {
    return prefs.getIntPref(ENABLED, 1) !== 0;
  },

  /**
   * Spell check turned on or off. (On already, however Firefox has it on: left
   * as it is.)
   *
   * @param {boolean} on
   */
  setEnabled(on) {
    if (on && !this.enabled()) prefs.setIntPref(ENABLED, 1);
    else if (!on) prefs.setIntPref(ENABLED, 0);
  },

  /**
   * The dictionaries there are (their languages' codes: "en-US").
   *
   * @returns {string[]}
   */
  installed() {
    try {
      return engine().getDictionaryList();
    } catch {
      return [];
    }
  },

  /**
   * The languages turned on; none chosen yet, the one Firefox falls back to
   * (the browser's own language's, else the first).
   *
   * @returns {string[]} their codes; none only if there's no dictionary
   */
  inUse() {
    const installed = this.installed();
    const chosen = split(prefs.getCharPref(IN_USE, "")).filter((code) => installed.includes(code));
    if (chosen.length) return chosen;
    const own = Services.locale.appLocaleAsBCP47;
    const fallback =
      installed.find((code) => code === own) ??
      installed.find((code) => code.split("-")[0] === own.split("-")[0]) ??
      installed[0];
    return fallback ? [fallback] : [];
  },

  /**
   * Language `code` on or off (never the last one off).
   *
   * @param {string} code one there's no dictionary for: nothing's changed
   * @param {boolean} on
   */
  use(code, on) {
    const installed = this.installed();
    if (!installed.includes(code)) return;
    const now = this.inUse().filter((c) => c !== code);
    const next = on ? [...now, code] : now;
    if (!next.length) return;
    prefs.setCharPref(IN_USE, next.join(","));
  },

  /**
   * The add-on each downloaded language came in: code -> its add-on.
   *
   * @returns {Promise<Map<string, { id: string, uninstall(): Promise<void> }>>}
   *   the add-on manager's add-ons
   */
  async addonsByLanguage() {
    const byCode = new Map();
    for (const addon of await lazy.AddonManager.getAddonsByTypes(["dictionary"])) {
      try {
        const manifest = /** @type {*} */ (await (await fetch(addon.getResourceURI("manifest.json").spec)).json());
        for (const code of Object.keys(manifest?.dictionaries ?? {})) byCode.set(code, addon);
      } catch {}
    }
    return byCode;
  },

  /**
   * As the settings page shows them: { enabled, languages: [{ code, name,
   * inUse, removable }] }, by name.
   *
   * @returns {Promise<{ enabled: boolean, languages: { code: string, name:
   *   string, inUse: boolean, removable: boolean }[] }>}
   */
  async state() {
    const inUse = new Set(this.inUse());
    const addons = await this.addonsByLanguage().catch(() => new Map());
    const languages = this.installed()
      .map((code) => ({ code, name: languageName(code), inUse: inUse.has(code), removable: addons.has(code) }))
      .sort((a, b) => a.name.localeCompare(b.name));
    return { enabled: this.enabled(), languages };
  },

  /**
   * Mozilla's dictionaries, but those there are already: [{ guid, code,
   * name (its language's), title (its own) }], by name. One a language: its
   * community's (Mozilla's own address for it), else the first made. Asked
   * for once a session.
   *
   * @returns {Promise<Offered[]>}
   * @throws {Error} if Mozilla's list can't be had (amo's, in the user's
   *   language)
   */
  async offered() {
    this.available ??= amo(LIST).then(
      (data) => {
        const byCode = new Map();
        const results = (Array.isArray(data?.results) ? data.results : []).filter(
          (/** @type {*} */ r) =>
            r?.type === "dictionary" && typeof r.guid === "string" && typeof r.target_locale === "string",
        );
        // (Whether it's its community's own: true or false, counted as 1 or 0 where they're put in order.)
        /** @type {(r: *) => *} */
        const own = (r) => r.guid === `${r.target_locale}@dictionaries.addons.mozilla.org`;
        for (const r of results.sort(
          (/** @type {*} */ a, /** @type {*} */ b) => own(b) - own(a) || (Number(a.id) || 0) - (Number(b.id) || 0),
        )) {
          if (byCode.has(r.target_locale)) continue;
          const title = String((r.name && (r.name["en-US"] ?? Object.values(r.name)[0])) ?? "").slice(0, 100);
          byCode.set(r.target_locale, {
            guid: r.guid,
            code: r.target_locale,
            name: languageName(r.target_locale),
            title,
          });
        }
        return [...byCode.values()];
      },
      (error) => {
        this.available = null; // (asked again next time)
        throw error;
      },
    );
    const installed = this.installed();
    const has = (/** @type {string} */ code) => installed.some((c) => c === code || c.split("-")[0] === code);
    const addons = await this.addonsByLanguage().catch(() => new Map());
    const ids = new Set([...addons.values()].map((a) => a.id));
    return (await this.available)
      .filter((d) => !has(d.code) && !ids.has(d.guid))
      .sort((a, b) => a.name.localeCompare(b.name));
  },

  /**
   * Mozilla's dictionary `guid` downloaded, installed and turned on.
   * Answers the languages it brought.
   *
   * @param {string} guid one of those offered (offered must have been asked
   *   first)
   * @returns {Promise<string[]>} their codes
   * @throws {Error} its message in the user's language: not offered, no
   *   download for it, not installed, or not a dictionary
   */
  async add(guid) {
    const offered = (await this.available)?.find((d) => d.guid === guid);
    if (!offered) throw new Error(lazy.L10n.t("settings-spell-not-offered"));
    const file = (await amo(ADDON(guid)))?.current_version?.file;
    const url = String(file?.url ?? "");
    const hash = String(file?.hash ?? "");
    if (!url.startsWith(`${AMO}firefox/downloads/`) || !/^sha256:[0-9a-f]{64}$/.test(hash))
      throw new Error(lazy.L10n.t("settings-spell-no-download"));
    const before = new Set(this.installed());
    let addon;
    try {
      const install = await lazy.AddonManager.getInstallForURL(url, {
        hash,
        telemetryInfo: { source: "mosaic-settings" },
      });
      addon = await install.install();
    } catch {
      throw new Error(lazy.L10n.t("settings-spell-install-failed")); // (the add-on manager's own words: English, and no more use)
    }
    if (addon?.type !== "dictionary") {
      await addon?.uninstall().catch(() => {});
      throw new Error(lazy.L10n.t("settings-spell-not-a-dictionary"));
    }
    const added = this.installed().filter((code) => !before.has(code));
    for (const code of added) this.use(code, true);
    return added;
  },

  /**
   * A downloaded language's dictionary uninstalled (the one the browser
   * comes with stays).
   *
   * @param {string} code one that didn't come in an add-on: nothing's done
   */
  async remove(code) {
    const addon = (await this.addonsByLanguage()).get(code);
    if (!addon) return;
    const rest = this.inUse().filter((c) => c !== code);
    await addon.uninstall();
    if (rest.length) prefs.setCharPref(IN_USE, rest.join(","));
    else prefs.clearUserPref(IN_USE);
  },
};
