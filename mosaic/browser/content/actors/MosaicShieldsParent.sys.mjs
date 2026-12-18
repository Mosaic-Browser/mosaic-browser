// @ts-check
/**
 * @file
 * The browser's end of MosaicShieldsChild: what goes into a page, from the
 * shields (Shields.sys.mjs); and blocking an element on it (the picker,
 * started from the window: startPicking).
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Shields: typeof import("resource://mosaic/modules/Shields.sys.mjs").Shields,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Shields: "resource://mosaic/modules/Shields.sys.mjs",
});

/**
 * The browser's end of the shields' actor: answers what a page asks of the
 * shields (Shields.sys.mjs), and starts the picker over it.
 */
export class MosaicShieldsParent extends JSWindowActorParent {
  /**
   * The picker over this page (the top of its tab's frames): `frameId`, a
   * frame in it (a browsing context's id) chosen to start with; `fromMenu`,
   * the element its right-click menu was for. Only an element chosen in
   * the picker the browser started is blocked (receiveMessage).
   *
   * @param {object} [options={}]
   * @param {number|null} [options.frameId=null]
   * @param {boolean} [options.fromMenu=false]
   */
  startPicking({ frameId = null, fromMenu = false } = {}) {
    this.picking = true;
    this.sendAsyncMessage("MosaicShields:Pick", { frameId, fromMenu });
  }

  /**
   * What the page's actor asks, answered only for the page this actor is
   * (`data.url`: its address) and only for a web page.
   * "MosaicShields:Cosmetics": whether shields are up for it and what goes in,
   * { up, styles, scripts, extended, base }; or, its site's kept in it already
   * (`data.kept`), { up, base, varies }. "MosaicShields:Dom": the styles for
   * the classes, ids and links seen in it (`data.dom`). "MosaicShields:Picked":
   * the picker's over; with `data.selector`, that's blocked (block), if the
   * browser started the picker. Null for anything else.
   *
   * @param {{ name: string, data: * }} message
   * @returns {object|string|null} Cosmetics' answer; Dom's styles (CSS);
   *   Picked's filter, or null
   */
  receiveMessage(message) {
    const shields = lazy.Shields.instance;
    const url = String(message.data?.url ?? "");
    // (Only for the page this actor is: not what another page says it is.)
    if (url !== this.browsingContext.currentWindowGlobal?.documentURI?.spec) return null;
    // (The page's address as Shields has it: a frame with none of its own,
    // about:blank or about:srcdoc, the page's that made it, whose it is.)
    const principal = this.manager.documentPrincipal;
    const web = principal?.isContentPrincipal && (principal.URI.schemeIs("http") || principal.URI.schemeIs("https"));
    const site = web ? (/^https?:/i.test(url) ? url : principal.URI.spec) : null;
    if (message.name === "MosaicShields:Picked") {
      const selector = message.data?.selector;
      // (Over, with nothing chosen. With something: over only once it's
      // blocked; one the browser won't have leaves the picker there, to
      // choose another.)
      if (typeof selector !== "string") {
        this.picking = false;
        return null;
      }
      if (!this.picking || !site) return null;
      const filter = this.block(site, selector);
      if (filter) this.picking = false;
      return filter;
    }
    if (!site) return null;
    const userContextId = this.browsingContext.originAttributes?.userContextId ?? 0;
    // (A frame's shields are its tab's page's, as its requests' are: down on
    // that page's site, down in its frames too.)
    const top = this.browsingContext.top?.currentWindowGlobal?.documentURI?.spec ?? "";
    const page = /^https?:/i.test(top) ? top : site;
    if (message.name === "MosaicShields:Cosmetics") {
      if (!shields.upFor(page, userContextId)) return { up: false };
      // (Its site's kept already in it: only whether the lists' generic
      // styles go in, and whether what's kept is its own after all.)
      if (message.data?.kept) return { up: true, ...shields.baseFor(site, { userContextId, page }) };
      // (Not kept for a private window's page, nor a sandbox's (private and
      // Tor tabs are sandboxes): what's kept is shared with every page's
      // process, so it would show a site was visited there.)
      const keep = !this.browsingContext.usePrivateBrowsing && !userContextId;
      return { up: true, ...shields.cosmetics(site, null, { keep, userContextId, page }) };
    }
    if (message.name === "MosaicShields:Dom") {
      const list = (/** @type {*} */ value) =>
        Array.isArray(value) ? value.filter((v) => typeof v === "string" && v.length <= 300).slice(0, 5000) : [];
      const dom = message.data?.dom;
      return shields.cosmetics(
        site,
        { classes: list(dom?.classes), ids: list(dom?.ids), hrefs: list(dom?.hrefs) },
        { userContextId, page },
      ).styles;
    }
    return null;
  }

  /**
   * `selector` (one CSS selector, as the window's own document reads them)
   * hidden on the page's site from now on; the window says so.
   *
   * @param {string} url the page's address
   * @param {string} selector
   * @returns {string|null} the filter made ("site##selector"); null if
   *   `selector` won't do
   */
  block(url, selector) {
    const browser = this.browsingContext.top?.embedderElement;
    try {
      browser.ownerDocument.createDocumentFragment().querySelector(selector);
    } catch {
      return null;
    }
    const filter = lazy.Shields.instance.blockElement(
      url,
      selector,
      this.browsingContext.originAttributes?.userContextId ?? 0,
    );
    if (filter) browser?.documentGlobal?.pbShell?.elementBlocked?.(browser, filter);
    return filter;
  }
}
