// @ts-check
/**
 * @file
 * What a custom panel's page asks of the page the user's on
 * (MosaicPanelChild): answered only for one of our panels' own pages (its
 * extension the one the browser started for it) that the user let read pages,
 * of the tab in front in its window, and never of a private or Tor tab's, or
 * a page that isn't a site's (the browser's own, say). Read by the browser,
 * with its own code: the panel has no way of its own into any page.
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Panels: typeof import("chrome://mosaic/content/modules/Panels.sys.mjs").Panels,
 *   Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes,
 *   Sidebar: typeof import("chrome://mosaic/content/modules/Sidebar.sys.mjs").Sidebar,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Panels: "chrome://mosaic/content/modules/Panels.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  Sidebar: "chrome://mosaic/content/modules/Sidebar.sys.mjs",
});

const PANEL_ID = /^panel-(p[a-z0-9]{4,20})@panels\.mosaic$/;

/**
 * The browser's end of a custom panel's page: answers what it asks of the page
 * the user's on.
 */
export class MosaicPanelParent extends JSWindowActorParent {
  /**
   * "MosaicPanel:Ask" answered, of the tab in front in the panel's window. For
   * `data.what` "state": { url, title, tab } (the tab's id). For "page": { url,
   * title, text, selection }, the last two null for a page that isn't a site's
   * or a file. Null with no tab, for a private or Tor tab, or for anything else
   * asked.
   *
   * @param {object} message
   * @param {string} message.name
   * @param {{ what: string }} message.data what: "state" or "page"
   * @returns {Promise<object|null>}
   * @throws {Error} if the page isn't one of our panels', or the user hasn't
   *   let the panel read pages (its message is told to the panel)
   */
  async receiveMessage({ name, data }) {
    if (name !== "MosaicPanel:Ask") return null;
    const id = this.panelId();
    if (!id) throw new Error("Not a panel of this browser’s.");
    if (lazy.Sidebar.panel(id)?.pageAccess !== true)
      throw new Error(
        "This panel can’t read pages: turn on “Can read the page you’re on” for it in Settings › Custom panels.",
      );
    const embedder = this.browsingContext.top?.embedderElement;
    const shell = embedder?.documentGlobal?.pbShell;
    const tab = shell?.focusedTab?.();
    if (!tab) return null;
    const browser = tab.gtab.linkedBrowser;
    if (browser?.browsingContext?.usePrivateBrowsing || lazy.Sandboxes.isPrivate(tab.gtab.userContextId)) return null;
    const page = { url: shell.urlOf(tab), title: shell.titleOf(tab) };
    if (data?.what === "state") return { ...page, tab: tab.id };
    if (data?.what !== "page") return null;
    let read = null;
    const global = browser?.browsingContext?.currentWindowGlobal;
    const principal = global?.documentPrincipal;
    if (
      principal?.isContentPrincipal &&
      (principal.schemeIs("https") || principal.schemeIs("http") || principal.schemeIs("file"))
    ) {
      read = await global
        .getActor("MosaicPage")
        .sendQuery("MosaicPage:Read")
        .catch(/** @returns {null} */ () => null);
    }
    return {
      ...page,
      text: typeof read?.text === "string" ? read.text : null,
      selection: typeof read?.selection === "string" ? read.selection : null,
    };
  }

  /**
   * The panel this page is, if it's one of ours as the browser started it:
   * its extension's id, and its page in that extension's own origin.
   *
   * @returns {string|null} the panel's id (the part of its extension's id after
   *   "panel-")
   */
  panelId() {
    const principal = this.manager?.documentPrincipal;
    const id = PANEL_ID.exec(principal?.addonId ?? "")?.[1];
    if (!id) return null;
    const own = lazy.Panels.url(id);
    if (!own) return null;
    try {
      return new URL(own).origin === principal.originNoSuffix ? id : null;
    } catch {
      return null;
    }
  }
}
