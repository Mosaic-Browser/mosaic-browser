// @ts-check
/**
 * @file
 * Shields: the user's own filters. As typed in Settings, in little engines of
 * their own, asked before the lists'; their exceptions to what the lists hide
 * and run; an element blocked on a page (the picker); and those blocked in a
 * private tab's sandbox, kept only as long as it is.
 */

import { store, siteOf, webHost } from "./common.sys.mjs";
import { ruleCount, prepare } from "./list-text.sys.mjs";

const { FiltersEngine } = ChromeUtils.importESModule("chrome://mosaic/content/modules/vendor/ghostery.sys.mjs");

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
});

const MOST_MY_FILTERS = 1024 * 1024; // characters of the user's own filters, at most
const MOST_SELECTOR = 1000; // characters of an element's selector, blocked from a page
const MY_FILTERS = "shieldsFilters"; // (our store's) the user's own filters, as typed (and elements blocked, added to them)

/**
 * The user's own filters, a part of ShieldsImpl: its methods, added to
 * ShieldsImpl's own (../Shields.sys.mjs).
 *
 * @satisfies {ThisType<MosaicShields>}
 */
export const part = {
  // ---- The user's own filters ----

  /**
   * The user's own filters, as typed ('' for none).
   *
   * @returns {string}
   */
  myFilters() {
    const text = store().getSetting(MY_FILTERS, "");
    return typeof text === "string" ? text : "";
  },

  /**
   * Their engines (mine, and minePopups) made again: little ones, so here,
   * at once.
   */
  loadMine() {
    const { main, popups } = prepare(this.myFilters(), false);
    try {
      this.mine = ruleCount(main) ? FiltersEngine.parse(main, { loadExtendedSelectors: true }) : null;
      if (this.mine && this.resourcesText)
        this.mine.updateResources(this.resourcesText, String(this.resourcesText.length));
      this.minePopups = ruleCount(popups) ? FiltersEngine.parse(popups, { loadCosmeticFilters: false }) : null;
      const { networkFilters = [], cosmeticFilters = [] } = this.mine?.getFilters() ?? {};
      this.mineCount =
        networkFilters.length + cosmeticFilters.length + (this.minePopups?.getFilters().networkFilters.length ?? 0);
    } catch (error) {
      console.error("Mosaic Browser: the user's filters", error);
      this.mine = null;
      this.minePopups = null;
      this.mineCount = 0;
    }
    this.exceptMine();
    this.cosmeticsChanged();
  },

  /**
   * The user's exceptions to the lists' hiding, scriptlets and content
   * rules (#@#, $generichide and the like, $csp ones) put into the lists'
   * engine as well, where they count (Ghostery's engine asks each engine's
   * own alone): theirs win, as their other filters do. (Into those parts of
   * it alone: they're small, and quick to make again.)
   */
  exceptMine() {
    const engine = this.engine;
    if (!engine) return;
    const was = this.mineExcepted?.engine === engine ? this.mineExcepted : null;
    const { networkFilters = [], cosmeticFilters = [] } = this.mine?.getFilters() ?? {};
    const hides = networkFilters.filter((/** @type {EngineFilter} */ f) => f.isGenericHide() || f.isSpecificHide());
    const csp = networkFilters.filter((/** @type {EngineFilter} */ f) => f.isCSP() && f.isException());
    const unhides = cosmeticFilters.filter((/** @type {EngineFilter} */ f) => f.isUnhide());
    if (!was && !hides.length && !csp.length && !unhides.length) return;
    const ids = (/** @type {EngineFilter[]} */ filters) =>
      /** @type {Set<number>} */ (new Set(filters.map((f) => f.getId())));
    try {
      engine.hideExceptions.update(hides, was?.hides);
      engine.csp.update(csp, was?.csp);
      engine.cosmetics.unhideIndex.update(unhides, was?.unhides);
      // (The generic styles worked out again: some may be unhidden now.)
      engine.cosmetics.baseStylesheet = null;
      engine.cosmetics.extraGenericRules = null;
      this.mineExcepted = { engine, hides: ids(hides), csp: ids(csp), unhides: ids(unhides) };
    } catch (error) {
      console.error("Mosaic Browser: the user's exceptions to the lists", error);
    }
  },

  /**
   * The user's filters, as typed, kept and in use at once; how many were
   * understood. (An answer saying why not, if there's too much.)
   *
   * @param {string} text
   * @returns {{ count: number }|{ error: string }}
   */
  setFilters(text) {
    const value = String(text ?? "").replace(/\r\n?/g, "\n");
    if (value.length > MOST_MY_FILTERS) return { error: lazy.L10n.t("settings-adblock-filters-too-long") };
    store().setSetting(MY_FILTERS, value.trim() ? value : "");
    this.loadMine();
    this.tell();
    return { count: this.mineCount };
  },

  /**
   * An element on the page at `url` blocked (the picker, through
   * MosaicShieldsParent): `selector` hidden on its site from now on, as a
   * filter of the user's ("site##selector"). The filter, or null if
   * `selector` won't do (nothing but a selector: not another kind of filter).
   * (From a private tab, `userContextId` its sandbox: that sandbox's alone,
   * in memory, till it ends, as its other choices for a site are.)
   *
   * @param {string} url
   * @param {string} selector
   * @param {number} [userContextId=0]
   * @returns {string|null}
   */
  blockElement(url, selector, userContextId = 0) {
    const host = webHost(url);
    const css = String(selector ?? "").trim();
    if (
      !host ||
      !css ||
      css.length > MOST_SELECTOR ||
      /[\n\r]/.test(css) ||
      /^\+js\(|#[@?$%]*#|:(style|remove|remove-attr|remove-class|matches-path|watch-attr)\(/i.test(css)
    )
      return null;
    const filter = `${siteOf(host)}##${css}`;
    const id = Number(userContextId) || 0;
    if (lazy.Sandboxes.isPrivate(id)) {
      const filters = this.sandboxElements.get(id)?.filters ?? [];
      return filters.includes(filter) || this.setSandboxElements(id, [...filters, filter]) ? filter : null;
    }
    const filters = this.myFilters();
    if (!filters.split("\n").some((line) => line.trim() === filter))
      this.setFilters(`${filters.trimEnd()}${filters.trim() ? "\n" : ""}${filter}\n`);
    return filter;
  },

  /**
   * The filters of elements blocked on `site` in a private tab's sandbox.
   *
   * @param {string} site
   * @param {number} userContextId
   * @returns {string[]}
   */
  sandboxBlocked(site, userContextId) {
    return (this.sandboxElements.get(Number(userContextId) || 0)?.filters ?? []).filter((filter) =>
      filter.startsWith(`${siteOf(site)}##`),
    );
  },

  /**
   * Those shown again.
   *
   * @param {string} site
   * @param {number} userContextId
   */
  unblockSandboxElements(site, userContextId) {
    const id = Number(userContextId) || 0;
    const gone = this.sandboxBlocked(site, id);
    if (gone.length)
      this.setSandboxElements(
        id,
        this.sandboxElements.get(id).filters.filter((filter) => !gone.includes(filter)),
      );
  },

  /**
   * A sandbox's blocked elements, and its little engine for them; whether they could be.
   *
   * @param {number} id the sandbox's userContextId
   * @param {string[]} filters all of them; none: the sandbox's let go
   * @returns {boolean}
   */
  setSandboxElements(id, filters) {
    if (!filters.length) return this.sandboxElements.delete(id) || true;
    try {
      this.sandboxElements.set(id, {
        filters,
        engine: FiltersEngine.parse(filters.join("\n"), { loadExtendedSelectors: true }),
      });
      return true;
    } catch (error) {
      console.error("Mosaic Browser: a private tab's blocked elements", error);
      return false;
    }
  },
};
