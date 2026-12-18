// @ts-check
/**
 * @file
 * Shields: the lists. Which go into the engine (ours the user has on, and those
 * they've added); ours turned on and off, one at a time, a category at a time,
 * or as a security level has them; the engine built again a moment after; and
 * where the engine, each list's text and what's noted of each list are kept in
 * the profile.
 */

import {
  LISTS,
  SAFE_BROWSING_HAS,
  UNCLOAK,
  TRACKING_PROTECTION,
  ADDED_LISTS,
  LISTS_ON,
  store,
  sha256Hex,
  secureList,
  sameAddress,
} from "./common.sys.mjs";

const { ENGINE_VERSION } = ChromeUtils.importESModule("chrome://mosaic/content/modules/vendor/ghostery.sys.mjs");
const { CATEGORIES, UBLOCK_CORE, PRESETS } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/ShieldsCatalogue.sys.mjs",
);

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const REBUILD_AFTER = 400; // ms: lists turned on or off one after another are built in once
const RESOURCES_CHANGES = "edit-inbound-ask-first"; // our change to the scriptlets (scriptlets.sys.mjs: quicker), said in the engine's file's name
const ENGINE_BUILD = "procedural,popups,if,include,trust,removeparam-pages,bot-checks-2,as-read"; // how the engines are built, said in their files' names, so those built before are built again
// AdGuard's list of the trackers themselves, for software that uncloaks:
// fetched with its Tracking Protection, while uncloaking's on
// (TRACKING_PROTECTION).
const CNAME_ORIGINALS =
  "https://raw.githubusercontent.com/AdguardTeam/cname-trackers/master/data/combined_original_trackers.txt";
const LEVEL = "securityLevel"; // (our store's) the security level last chosen (Settings.applySecurityLevel)

/**
 * The lists, a part of ShieldsImpl: its methods, added to ShieldsImpl's own
 * (../Shields.sys.mjs).
 *
 * @satisfies {ThisType<MosaicShields>}
 */
export const part = {
  // ---- The lists ----

  /**
   * Those that go into the engine: ours the user has on (but those Safe
   * Browsing has: SAFE_BROWSING_HAS), then those they've added and have on.
   * (And AdGuard's trackers for software that uncloaks, with Tracking
   * Protection, while uncloaking's on: CNAME_ORIGINALS.)
   *
   * @returns {IncludedList[]} the catalogue's own entries for ours, { key, url,
   *   companion: true } for CNAME_ORIGINALS, { url, added: true } for the user's
   */
  includedLists() {
    const on = this.listsOn();
    const originals =
      on[TRACKING_PROTECTION] === true && Services.prefs.getBoolPref(UNCLOAK, true)
        ? [{ key: "cname-originals", url: CNAME_ORIGINALS, companion: true }]
        : [];
    return [
      ...LISTS.filter((list) => on[list.key] === true && !Object.hasOwn(SAFE_BROWSING_HAS, list.key)),
      ...originals,
      ...this.addedLists()
        .filter((list) => list.on !== false && secureList(list.url))
        .map((list) => ({ url: list.url, added: true })),
    ];
  },

  /**
   * The lists the user's added, as they're kept: [{ url, on }] (anything kept
   * that isn't one, left out).
   *
   * @returns {{ url: string, on?: boolean }[]} `on` anything but false: on
   */
  addedLists() {
    const lists = store().getSetting(ADDED_LISTS, []);
    return Array.isArray(lists) ? lists.filter((list) => typeof list?.url === "string") : [];
  },

  /**
   * Which of ours are on: { [key]: true | false }. A profile that's never
   * had them chosen gets its security level's (as the level was chosen
   * last: Settings.applySecurityLevel), kept; with no level kept, Maximum's,
   * the welcome's own choice, till a level's chosen there. (The lists the
   * user's added stay as they were.) A list new to the catalogue since, off.
   * One the user added by the address that's now one of ours becomes ours,
   * on or off as it was (what's kept of it, by its address, stays).
   *
   * @returns {Record<string, boolean>}
   */
  listsOn() {
    const on = store().getSetting(LISTS_ON, null);
    if (on && typeof on === "object" && !Array.isArray(on)) return on;
    const kept = store().getSetting(LEVEL, null);
    const chosen = this.presetLists(Object.hasOwn(PRESETS, kept) ? kept : "maximum");
    const ours = (/** @type {string} */ url) => LISTS.find((list) => sameAddress(list.url, url));
    const added = this.addedLists();
    for (const list of added) if (ours(list.url)) chosen[ours(list.url).key] = list.on !== false;
    if (added.some((list) => ours(list.url)))
      store().setSetting(
        ADDED_LISTS,
        added.filter((list) => !ours(list.url)),
      );
    store().setSetting(LISTS_ON, chosen);
    return chosen;
  },

  /**
   * A security level's lists (PRESETS, and uBlock Origin's core lists),
   * with `also`, as listsOn has them.
   *
   * @param {string} level a level PRESETS doesn't have: the core lists alone
   * @param {string[]} [also=[]] lists' keys
   * @returns {Record<string, boolean>}
   */
  presetLists(level, also = []) {
    const wanted = new Set([...UBLOCK_CORE, ...(PRESETS[level] ?? []), ...also]);
    return Object.fromEntries(LISTS.map((list) => [list.key, wanted.has(list.key)]));
  },

  /**
   * A security level's lists turned on, the rest of ours off (those the
   * user's added as they are), and the engine built for them; whether it's one.
   *
   * @param {string} level
   * @returns {boolean} the engine isn't waited for
   */
  applyPreset(level) {
    if (!Object.hasOwn(PRESETS, level)) return false;
    store().setSetting(LISTS_ON, this.presetLists(level));
    this.rebuildSoon();
    return true;
  },

  /**
   * One of ours (by its key) or one the user's added (its address) turned
   * on or off; the engine built for it (how that went, once it is).
   *
   * @param {string} id
   * @param {boolean} on
   * @returns {Promise<{ ok: boolean, changed: number, failed: number, error?:
   *   string }>|{ error: string }} { error } at once if there's no such list, or
   *   it's one over http turned on
   */
  setListOn(id, on) {
    const ours = LISTS.find((list) => list.key === id);
    if (ours) {
      store().setSetting(LISTS_ON, { ...this.listsOn(), [ours.key]: on === true });
      return this.rebuildSoon();
    }
    if (!this.addedLists().some((list) => list.url === id)) return { error: lazy.L10n.t("settings-adblock-no-list") };
    if (on === true && !secureList(id)) return { error: lazy.L10n.t("settings-adblock-http-refused") };
    store().setSetting(
      ADDED_LISTS,
      this.addedLists().map((list) => (list.url === id ? { url: id, on: on === true } : list)),
    );
    return this.rebuildSoon();
  },

  /**
   * Every list of a category (CATEGORIES; "custom": those the user's added)
   * turned on or off, as setListOn.
   *
   * @param {string} category
   * @param {boolean} on
   * @returns {Promise<{ ok: boolean, changed: number, failed: number, error?:
   *   string }>|{ error: string }} { error } at once if there's no such category
   */
  setCategoryOn(category, on) {
    if (!CATEGORIES.includes(category)) return { error: lazy.L10n.t("settings-adblock-no-list") };
    if (category === "custom")
      store().setSetting(
        ADDED_LISTS,
        this.addedLists().map((list) => ({ url: list.url, on: on === true && secureList(list.url) })),
      );
    else
      store().setSetting(LISTS_ON, {
        ...this.listsOn(),
        ...Object.fromEntries(
          LISTS.filter((list) => list.category === category).map((list) => [list.key, on === true]),
        ),
      });
    return this.rebuildSoon();
  },

  /**
   * The engine built for the lists on now (fetching any not kept yet),
   * shortly: lists turned on and off one after another (a category's, a
   * level's) wait for each other, and are built in once. How it went.
   *
   * @returns {Promise<UpdateResult>} as update's; the same for all that waited
   *   together
   */
  rebuildSoon() {
    lazy.clearTimeout(this.rebuildTimer);
    const waiting = (this.rebuildWaiting ??= Promise.withResolvers());
    this.rebuildTimer = lazy.setTimeout(() => {
      this.rebuildWaiting = null;
      this.update({ check: false }).then(waiting.resolve, waiting.reject);
    }, REBUILD_AFTER);
    this.tell();
    return waiting.promise;
  },

  /**
   * The engine's file for `lists`, named for them (and for our changes to the scriptlets).
   *
   * @param {{ url: string }[]} lists as includedLists gives them
   * @returns {Promise<string>} the file's name, not its path
   */
  async engineNameFor(lists) {
    const made = (
      await sha256Hex(`${lists.map((list) => list.url).join("\n")}\n${RESOURCES_CHANGES}\n${ENGINE_BUILD}`)
    ).slice(0, 8);
    return `engine-${ENGINE_VERSION}-${made}.bin`;
  },

  /**
   * Where a list's text is kept, as it last came.
   *
   * @param {string} url
   * @returns {Promise<string>} the file's path
   */
  async listPath(url) {
    return PathUtils.join(this.dir, "lists", `${(await sha256Hex(url)).slice(0, 16)}.txt`);
  },

  /**
   * What's noted of each list (lists.json): { [url]: { size, sha, etag,
   * modified, rules, title, version, updatedAt, changedAt, checkedAt, error, failedAt } }. (Before, only
   * its size: { [url]: size }.)
   *
   * @returns {Promise<Record<string, ListNote|number>>} {} if nothing's kept
   */
  async listsNoted() {
    try {
      return (await IOUtils.readJSON(PathUtils.join(this.dir, "lists.json"))) ?? {};
    } catch {
      return {};
    }
  },

  /**
   * `noted` (as listsNoted gives it) written to lists.json.
   *
   * @param {Record<string, ListNote|number>} noted
   */
  async noteLists(noted) {
    await IOUtils.makeDirectory(this.dir, { ignoreExisting: true });
    await IOUtils.writeJSON(PathUtils.join(this.dir, "lists.json"), noted);
  },
};
