// @ts-check
/**
 * @file
 * A custom panel's page (Panels.sys.mjs: one of our panels' extensions),
 * in the extensions' process: given, before its own scripts, the one way it
 * has to ask the browser about the page the user's on (window.mosaicAsk,
 * used by its mosaic.js). The browser answers only a panel the user let
 * read pages, reading the page itself (MosaicPanelParent): the panel has no
 * permission of its own to reach any site or tab.
 */

const PANEL_ID = /^panel-p[a-z0-9]{4,20}@panels\.mosaic$/;

/**
 * A custom panel's page's actor: gives the page window.mosaicAsk as its window
 * is made.
 */
export class MosaicPanelChild extends JSWindowActorChild {
  /**
   * The page's window made (DOMWindowCreated): window.mosaicAsk put into it,
   * before its own scripts, if it's one of our panels' pages. mosaicAsk(what)
   * gives a promise of the browser's answer (MosaicPanelParent), or null; it
   * rejects with the browser's reason when the panel isn't answered.
   *
   * @param {Event} event
   */
  handleEvent(event) {
    if (event.type !== "DOMWindowCreated") return;
    const win = this.contentWindow;
    const addonId = this.document?.nodePrincipal?.addonId ?? "";
    if (!win || !PANEL_ID.test(addonId)) return;
    const ask = (/** @type {*} */ what) =>
      new win.Promise((/** @type {(answer: *) => void} */ resolve, /** @type {(error: Error) => void} */ reject) => {
        this.sendQuery("MosaicPanel:Ask", { what: String(what) }).then(
          (answer) => resolve(answer === null || answer === undefined ? null : Cu.cloneInto(answer, win)),
          (error) => reject(new win.Error(String(error?.message ?? error))),
        );
      });
    Object.defineProperty(win.wrappedJSObject, "mosaicAsk", {
      value: Cu.exportFunction(ask, win),
      enumerable: false,
      configurable: false,
      writable: false,
    });
  }
}
