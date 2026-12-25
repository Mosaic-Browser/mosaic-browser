// @ts-check
/**
 * @file
 * The browser's end of MosaicPageChild: what a frame starting asks (its
 * tab's volume, whether it's to be frozen), answered from the tab's state in
 * its window's Shell; a sign-in field gone to while the passwords' vault
 * is locked (Passwords.sys.mjs: its menu offered under it); a two-factor
 * code field gone to (Passwords.sys.mjs: its site's codes offered under it);
 * and a magnet link clicked, for where no app opens them
 * (window/permissions.mjs: tellNoMagnetApp).
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Passwords: typeof import("chrome://mosaic/content/modules/Passwords.sys.mjs").Passwords,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Passwords: "chrome://mosaic/content/modules/Passwords.sys.mjs",
});

/**
 * The browser's end of a page's or frame's actor: answers what a frame starting
 * asks, and passes on a sign-in field, a code field or a magnet link the user's
 * gone to.
 */
export class MosaicPageParent extends JSWindowActorParent {
  /**
   * Whether something opens magnet links, an app on this computer or a site
   * set to: what Firefox itself goes by, as it drops a link nothing opens.
   *
   * @returns {boolean}
   */
  static hasMagnetApp() {
    return Cc["@mozilla.org/uriloader/external-protocol-service;1"]
      .getService(Ci.nsIExternalProtocolService)
      .externalProtocolHandlerExists("magnet");
  }

  /**
   * What a frame says or asks. "MosaicPage:State": its tab's volume and whether
   * it's hibernating, or null if the tab can't be told. A sign-in field or a
   * code field gone to: Passwords offers its menu under it. A magnet link
   * clicked: with an app for them, Firefox asks and opens it; with none, that's
   * said. (Null for all but State.)
   *
   * @param {{ name: string, data: * }} message
   * @returns {{ volume: number, frozen: boolean }|null}
   */
  receiveMessage(message) {
    if (message.name === "MosaicPage:SignInField") {
      lazy.Passwords.offerSignInsFor(this.browsingContext, message.data?.field, message.data?.rect).catch(
        (/** @type {*} */ error) => console.error("Mosaic Browser: a sign-in field's menu", error),
      );
      return null;
    }
    if (message.name === "MosaicPage:CodeField") {
      lazy.Passwords.offerCodes(this.browsingContext, message.data?.field, message.data?.rect).catch(
        (/** @type {*} */ error) => console.error("Mosaic Browser: a two-factor code field", error),
      );
      return null;
    }
    if (message.name === "MosaicPage:MagnetLink") {
      const browser = /** @type {FirefoxBrowser|null} */ (/** @type {*} */ (this.browsingContext.top.embedderElement));
      if (!MosaicPageParent.hasMagnetApp()) browser?.documentGlobal?.pbShell?.tellNoMagnetApp(browser);
      return null;
    }
    if (message.name === "MosaicPage:DragTakes") {
      const browser = /** @type {FirefoxBrowser|null} */ (/** @type {*} */ (this.browsingContext.top.embedderElement));
      browser?.documentGlobal?.pbShell?.noteDragTakes?.(
        browser,
        message.data?.takes === true,
        message.data?.own === true,
      );
      return null;
    }
    if (message.name !== "MosaicPage:State") return null;
    try {
      const browser = this.browsingContext.top.embedderElement;
      const window = browser?.documentGlobal;
      const shell = window?.pbShell;
      const tab = shell?.tabOf(window.gBrowser.getTabForBrowser(browser));
      if (!tab) return null;
      return { volume: tab.volume, frozen: Boolean(tab.hibernating) };
    } catch {
      return null;
    }
  }
}
