// @ts-check
/**
 * @file
 * Protected content (DRM: Netflix, Disney+, Spotify...), off until the user
 * says so (firefox-branding.js): Firefox would download Google's Widevine
 * for it, and Cisco's OpenH264 for some video calls, on its own, and ask
 * Mozilla's update server for theirs each day. A site asking for it (EME)
 * asks the user, in our prompt, in place of Firefox's bar (EncryptedMedia's,
 * which our window doesn't show): allowed, both are turned on (and so
 * downloaded) for every site, and its page loaded again; not now, it plays
 * without, and asks again when it's loaded again. Settings: Play protected
 * content (set).
 */

import { EncryptedMediaParent } from "resource:///actors/EncryptedMediaParent.sys.mjs";

const { L10n } = ChromeUtils.importESModule("chrome://mosaic/content/modules/L10n.sys.mjs");

const PREFS = [
  "media.eme.enabled",
  "media.gmp-widevinecdm.enabled",
  "media.gmp-gmpopenh264.enabled",
  "media.gmp-manager.updateEnabled",
];
const ASKING = new Set(["api-disabled", "cdm-disabled"]); // (what a page's request says while it's off)

/**
 * A site as it's said: its host, without "www."; null if it has none.
 *
 * @param {nsIURI} uri
 * @returns {string|null} its whole address if its host is empty
 */
function nameOf(uri) {
  try {
    return uri.host.replace(/^www\./, "") || uri.spec;
  } catch {
    return null;
  }
}

/**
 * Protected content (DRM): whether it's on, turning it on and off, and asking
 * the user when a page wants it while it's off.
 */
export const Drm = {
  asked: new WeakSet(), // pages (their window globals) asked for, once each

  /**
   * As the browser starts (Mosaic.init): Firefox's actor's message, a
   * page's request while it's off, ours to ask about.
   */
  init() {
    const receive = EncryptedMediaParent.prototype.receiveMessage;
    /**
     * Firefox's own, in its place: a page's request while protected content
     * is off is ours to ask about; anything else is Firefox's own's.
     *
     * @this {{ browsingContext: CanonicalBrowsingContext }} the page's actor
     * @param {{ data: string }} message what the page's side sent: JSON, its
     *   `status` saying what happened
     * @returns {Promise<*>} what Firefox's own answers, or nothing
     */
    EncryptedMediaParent.prototype.receiveMessage = async function (message) {
      let status = "";
      try {
        ({ status } = JSON.parse(message.data));
      } catch {}
      if (!ASKING.has(status)) return receive.call(this, message);
      return Drm.ask(this.browsingContext).catch((error) =>
        console.error("Mosaic Browser: asking about protected content", error),
      );
    };
  },

  /**
   * Whether protected content is on (Firefox's media.eme.enabled).
   *
   * @returns {boolean}
   */
  enabled() {
    return Services.prefs.getBoolPref("media.eme.enabled", false);
  },

  /**
   * On (`on`), or off again: Widevine, OpenH264, and their updates with them.
   *
   * @param {boolean} on
   */
  set(on) {
    for (const pref of PREFS) Services.prefs.setBoolPref(pref, Boolean(on));
  },

  /**
   * The page in `browsingContext` asked for protected content: asked, once
   * for the page, in its window.
   *
   * @param {CanonicalBrowsingContext} browsingContext the page's, or a frame's in it
   */
  async ask(browsingContext) {
    const global = browsingContext?.top?.currentWindowGlobal;
    const browser = /** @type {FirefoxBrowser|null} */ (/** @type {*} */ (browsingContext?.top?.embedderElement));
    const shell = browser?.documentGlobal?.pbShell;
    if (!global || !shell?.ask || this.asked.has(global) || this.enabled()) return;
    this.asked.add(global);
    const site = nameOf(browser.currentURI);
    const answer = await shell.ask(
      {
        title: site ? L10n.t("prompts-drm-title", { site }) : L10n.t("prompts-drm-title-unknown"),
        text: L10n.t("prompts-drm-text"),
        buttons: [
          { id: "allow", label: L10n.t("prompts-drm-allow"), primary: true },
          { id: "not-now", label: L10n.t("prompts-drm-not-now") },
        ],
      },
      "drm",
    );
    if (answer?.choice !== "allow") return;
    this.set(true);
    if (!global.isClosed) browser.reload();
  },
};
