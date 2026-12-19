// @ts-check
/**
 * @file
 * The search engines the address bar searches in (core/url.js: Google,
 * Bing, DuckDuckGo, Brave Search), the one chosen kept in settings
 * ('searchEngine') and shared by every window and pane. Firefox's own default engine is kept the same, so what Firefox
 * searches by itself (a keyword typed elsewhere, a page's search link) goes
 * to it too; Brave Search, which Firefox doesn't list, is added to its
 * engines for that.
 *
 * Each engine's logo comes from its site, fetched without anything of the
 * user's (no cookies), decoded only in the decoder's sandboxed process
 * (Decoder.sys.mjs), and the PNG made from it is kept as a data: address in
 * our state so it's there at once next time. The engine's suggestions are fetched the same
 * way, so what's typed goes with nothing that says who's typing it.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   Decoder: typeof import("chrome://mosaic/content/modules/Decoder.sys.mjs").Decoder,
 *   SearchService: *,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  Decoder: "chrome://mosaic/content/modules/Decoder.sys.mjs",
  SearchService: "moz-src:///toolkit/components/search/SearchService.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const url = ChromeUtils.importESModule("chrome://mosaic/content/modules/core/url.sys.mjs");

const ICON_BYTES = 256 * 1024; // the most an engine's logo may be
const ICON_SIZE = 64; // px across and down, at most, as it's kept
const ICONS = "searchIcons"; // (state) the engines' logos, by id
const SUGGEST_TIMEOUT = 2500; // ms to wait for an engine's suggestions
const SUGGEST_BYTES = 64 * 1024; // the most an engine's suggestions may be
// What each of ours is in Firefox's list (Brave's is added as the user's own).
/** @type {Record<string, string>} */
const FIREFOX_NAMES = { google: "Google", bing: "Bing", duckduckgo: "DuckDuckGo", brave: "Brave Search" };

/**
 * Our settings and state (`Store.instance`).
 *
 * @returns {typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store.instance}
 *   the Store's instance
 */
const store = () => lazy.Store.instance;

/**
 * An anonymous fetch from the browser itself: no cookies, no cache shared
 * with pages.
 * (Read whole within `timeout`, its body too, and no more than `most`
 * bytes: { ok, type, bytes }; one bigger is stopped, and not ok.)
 *
 * @param {string} address
 * @param {object} [options]
 * @param {number} [options.timeout=10000] ms
 * @param {number} [options.most=ICON_BYTES] bytes
 * @returns {Promise<{ ok: boolean, type: string, bytes: Uint8Array }>} `type`:
 *   its content type, without parameters; `bytes` empty when not ok. Fails if it
 *   can't be reached, or isn't whole in time
 */
async function anonymousFetch(address, { timeout = 10000, most = ICON_BYTES } = {}) {
  const controller = new AbortController();
  const timer = lazy.setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(address, {
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
    });
    const type = (response.headers.get("content-type") ?? "").split(";")[0].trim();
    if (!response.ok || Number(response.headers.get("content-length")) > most)
      return { ok: false, type, bytes: new Uint8Array() };
    const reader = response.body.getReader();
    const parts = [];
    let size = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > most) return { ok: false, type, bytes: new Uint8Array() };
      parts.push(value);
    }
    const bytes = new Uint8Array(size);
    let at = 0;
    for (const part of parts) {
      bytes.set(part, at);
      at += part.byteLength;
    }
    return { ok: true, type, bytes };
  } finally {
    lazy.clearTimeout(timer);
    controller.abort();
  }
}

let iconsFetching = /** @type {Promise<void>|null} */ (null);

/**
 * The search engines: the one searched in, choosing another, their logos, and
 * their suggestions.
 */
export const Engines = {
  ENGINES: url.ENGINES,

  /**
   * As the browser starts (Mosaic.init): the engine chosen in settings is the
   * one searched in, the logos not kept yet are fetched (not waited for), and
   * Firefox's default engine is made the same.
   */
  async init() {
    url.setSearchEngine(store().getSetting("searchEngine", null));
    this.fetchIcons();
    await this.syncFirefox();
  },

  /**
   * The engine searched in now, as core/url has it.
   *
   * @returns {{ id: string, name: string, search: string, suggest: string,
   *   icon: string }} `icon`: its address on the engine's site (info's is the one
   *   to show)
   */
  current() {
    return url.searchEngine();
  },

  /**
   * As the address bars show it: { id, name, icon } (icon a data: address,
   * or null until it's been fetched).
   *
   * @param {{ id: string, name: string }} [engine=url.searchEngine()] one of
   *   ENGINES; the one searched in if none is given
   * @returns {{ id: string, name: string, icon: string|null }}
   */
  info(engine = url.searchEngine()) {
    const icons = store().getState(ICONS, {});
    return { id: engine.id, name: engine.name, icon: icons[engine.id] ?? null };
  },

  /**
   * Every engine there is to choose from, each as `info` gives it.
   *
   * @returns {{ id: string, name: string, icon: string|null }[]}
   */
  list() {
    return url.ENGINES.map((e) => this.info(e));
  },

  /**
   * Engine `id` chosen: kept in settings, searched in from now on in every
   * window (each is told), and made Firefox's default too. An id that isn't an
   * engine's changes nothing.
   *
   * @param {string} id
   */
  choose(id) {
    if (!url.ENGINES.some((e) => e.id === id)) return;
    store().setSetting("searchEngine", id);
    url.setSearchEngine(id);
    this.syncFirefox().catch((error) => console.error("Mosaic Browser: search engine", error));
    lazy.Mosaic.forEachShell((shell) => shell.sendState());
  },

  /** Firefox's default engine, as ours. */
  async syncFirefox() {
    await lazy.SearchService.init();
    const engine = url.searchEngine();
    const name = FIREFOX_NAMES[engine.id];
    let firefoxEngine = lazy.SearchService.getEngineByName(name);
    // (Brave's as it was added before, its addresses with no place for the
    // words searched for, so every search was for "%s": added again.)
    if (firefoxEngine && engine.id === "brave" && !firefoxEngine.getSubmission("mosaic").uri.spec.includes("mosaic")) {
      await lazy.SearchService.removeEngine(firefoxEngine, lazy.SearchService.CHANGE_REASON.USER);
      firefoxEngine = null;
    }
    if (!firefoxEngine && engine.id === "brave") {
      firefoxEngine = await lazy.SearchService.addUserEngine({
        name,
        url: `${engine.search}{searchTerms}`,
        suggestUrl: `${engine.suggest}{searchTerms}`,
      });
    }
    if (!firefoxEngine) return;
    if ((await lazy.SearchService.getDefault())?.name !== firefoxEngine.name) {
      await lazy.SearchService.setDefault(firefoxEngine, lazy.SearchService.CHANGE_REASON.USER);
    }
  },

  /** The engines' logos, once (each is kept: ICONS in our state). */
  fetchIcons() {
    iconsFetching ??= (async () => {
      const icons = store().getState(ICONS, {});
      let changed = false;
      for (const engine of url.ENGINES) {
        if (icons[engine.id]) continue;
        try {
          const { ok, type, bytes } = await anonymousFetch(engine.icon);
          if (!ok || !bytes.length || !/^image\//.test(type)) continue;
          const icon = await lazy.Decoder.instance.dataUrl(bytes, type, { box: ICON_SIZE });
          if (!icon) continue;
          icons[engine.id] = icon;
          changed = true;
        } catch {
          // (Offline, say: tried again next start.)
        }
      }
      iconsFetching = null;
      if (!changed) return;
      store().setState(ICONS, icons);
      lazy.Mosaic.forEachShell((shell) => shell.sendState());
    })();
    return iconsFetching;
  },

  /**
   * The engine's suggestions for `text` ([] if there are none in time).
   *
   * @param {string} text
   * @returns {Promise<string[]>} each 200 characters at most
   */
  async suggestions(text) {
    try {
      const { ok, bytes } = await anonymousFetch(url.suggestUrl(text), {
        timeout: SUGGEST_TIMEOUT,
        most: SUGGEST_BYTES,
      });
      if (!ok) return [];
      const json = JSON.parse(new TextDecoder().decode(bytes));
      const list = Array.isArray(json) ? json[1] : null;
      return Array.isArray(list)
        ? list.filter((s) => typeof s === "string" && s.trim()).map((s) => s.slice(0, 200))
        : [];
    } catch {
      return [];
    }
  },
};
