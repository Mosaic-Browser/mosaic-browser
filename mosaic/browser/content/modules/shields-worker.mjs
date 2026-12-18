// @ts-check
/**
 * @file
 * Building the shields' engines from the lists (shields/list-text.sys.mjs: prepare,
 * and the options its ENGINE_OPTIONS and POPUP_ENGINE_OPTIONS say), off the
 * browser's main thread.
 */
import { FiltersEngine } from "./vendor/ghostery.sys.mjs";

/**
 * What the main thread sends (shields/building.sys.mjs: buildInWorker) made into the two
 * engines, and sent back as bytes, handed over rather than copied: {
 * serialized, popups }; or { error } if they couldn't be built.
 *
 * @param {MessageEvent} event
 * @param {{ lists: string[], popups: string[], resources: string }} event.data
 *   each list's text, the pop-up lists' texts, and the scriptlets
 *   (resources.json's text)
 */
self.onmessage = ({ data }) => {
  try {
    const { lists, popups, resources } = data;
    const engine = FiltersEngine.parse(lists.join("\n"), { enableCompression: true, loadExtendedSelectors: true });
    engine.updateResources(resources, String(resources.length));
    const serialized = engine.serialize();
    const popupsSerialized = FiltersEngine.parse(popups.join("\n"), {
      enableCompression: true,
      loadCosmeticFilters: false,
    }).serialize();
    // (To the checker, `self` is a window, which posts otherwise: anything, here.)
    /** @type {*} */ (self).postMessage({ serialized, popups: popupsSerialized }, [
      serialized.buffer,
      popupsSerialized.buffer,
    ]);
  } catch (error) {
    self.postMessage({ error: String(error?.message ?? error) });
  }
};
