// @ts-check
/**
 * @file
 * Shields: the engines built from the lists' text, in a worker
 * (../shields-worker.mjs), so the browser doesn't stall meanwhile; or here, if
 * the worker couldn't.
 */

const { FiltersEngine } = ChromeUtils.importESModule("chrome://mosaic/content/modules/vendor/ghostery.sys.mjs");

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

// How the engines are built (the worker's are too: ../shields-worker.mjs);
// said in their files' names (lists.sys.mjs: ENGINE_BUILD), so those built
// before are built again.
const ENGINE_OPTIONS = { enableCompression: true, loadExtendedSelectors: true };
const POPUP_ENGINE_OPTIONS = { enableCompression: true, loadCosmeticFilters: false };
const WORKER_TIMEOUT = 120 * 1000; // ms for building the engine

/**
 * The engines built from the lists' text (prepare) in a worker, so the
 * browser doesn't stall while they're made; as bytes: { serialized, popups }.
 *
 * @param {string[]} lists each list's `main` (prepare)
 * @param {string[]} popups each list's `popups`
 * @param {string} resources the scriptlets, as engines take them
 * @returns {Promise<{ serialized: Uint8Array, popups: Uint8Array }>} rejected
 *   if the worker fails or takes more than WORKER_TIMEOUT
 */
export function buildInWorker(lists, popups, resources) {
  return new Promise((resolve, reject) => {
    const worker = new ChromeWorker("resource://mosaic/modules/shields-worker.mjs", { type: "module" });
    const timer = lazy.setTimeout(() => {
      worker.terminate();
      reject(new Error("the worker took too long"));
    }, WORKER_TIMEOUT);
    worker.onmessage = (/** @type {MessageEvent} */ { data }) => {
      lazy.clearTimeout(timer);
      worker.terminate();
      if (data?.error || !data?.serialized || !data?.popups) reject(new Error(data?.error ?? "no engine"));
      else resolve({ serialized: data.serialized, popups: data.popups });
    };
    worker.onerror = (/** @type {ErrorEvent} */ event) => {
      lazy.clearTimeout(timer);
      worker.terminate();
      event.preventDefault?.();
      reject(new Error(event.message ?? "worker error"));
    };
    worker.postMessage({ lists, popups, resources });
  });
}

/**
 * The same built here, on the main thread: for when the worker couldn't
 * (updateNow).
 *
 * @param {string[]} lists each list's `main` (prepare)
 * @param {string[]} popups each list's `popups`
 * @param {string} resources the scriptlets, as engines take them
 * @returns {{ serialized: Uint8Array, popups: Uint8Array }}
 */
export function buildHere(lists, popups, resources) {
  const engine = FiltersEngine.parse(lists.join("\n"), ENGINE_OPTIONS);
  engine.updateResources(resources, String(resources.length));
  return {
    serialized: engine.serialize(),
    popups: FiltersEngine.parse(popups.join("\n"), POPUP_ENGINE_OPTIONS).serialize(),
  };
}

/**
 * The pop-ups' engine's file, beside the engine's (`name`).
 *
 * @param {string} name "engine-....bin"
 * @returns {string}
 */
export const popupsFileFor = (name) => name.replace(/^engine-/, "popups-");
