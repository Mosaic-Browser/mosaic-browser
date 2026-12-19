// @ts-check
/**
 * @file
 * In each page's process: an extension's content scripts don't go into a
 * page in a sandbox it isn't allowed in (a private tab, a Tor tab, a
 * sandbox: Extensions.sys.mjs), as Firefox keeps them out of private
 * windows. Firefox's own container isolation keeps the rest out (what the
 * extension sees of tabs and requests), but its content scripts are matched
 * to pages without it: here, Firefox's process script, which puts each in,
 * leaves those out. Loaded once in each page's process, before its first
 * page (MosaicPageChild.sys.mjs).
 */

const { ExtensionProcessScript } = ChromeUtils.importESModule("resource://gre/modules/ExtensionProcessScript.sys.mjs");

/**
 * Whether extension `id` is kept out of container `userContextId`: its
 * list of them (a pref, Extensions.sys.mjs's restrict), and Firefox's own
 * for every extension.
 *
 * @param {string} id
 * @param {number} userContextId 0 (no container): never kept out
 * @returns {boolean}
 */
function keptOut(id, userContextId) {
  if (!userContextId) return false;
  const listed = (/** @type {string} */ name) => {
    try {
      return JSON.parse(Services.prefs.getStringPref(name, "[]")).includes(userContextId);
    } catch {
      return false;
    }
  };
  return (
    listed(`extensions.userContextIsolation.${id}.restricted`) ||
    listed("extensions.userContextIsolation.defaults.restricted")
  );
}

if (!ExtensionProcessScript.pbKeptOut) {
  ExtensionProcessScript.pbKeptOut = true;
  const load = ExtensionProcessScript.loadContentScript;
  /**
   * Firefox's own, with ours in its place: a content script isn't put into
   * `window` if its extension is kept out of the page's container (keptOut);
   * any other is, as Firefox does it.
   *
   * @param {{ extension: { id: string } }} contentScript Firefox's
   *   WebExtensionContentScript
   * @param {Window} window the page's
   * @returns {Promise<*>} what Firefox's own answers; kept at once, with
   *   nothing, for one left out
   */
  ExtensionProcessScript.loadContentScript = function (contentScript, window) {
    let out = false;
    try {
      const userContextId = window?.browsingContext?.originAttributes?.userContextId ?? 0;
      out = keptOut(contentScript.extension.id, userContextId);
    } catch (error) {
      console.error("Mosaic Browser: an extension's content script", error);
    }
    return out ? Promise.resolve() : load.call(this, contentScript, window);
  };
}

export const ExtensionsContent = { keptOut };
