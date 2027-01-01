// @ts-check
/**
 * @file
 * Firefox's own tooltips in the look of our hints, where a hint of ours can't
 * be shown in their place (window/tooltips.mjs): in a window of its own, and
 * over an extension's pop-up. By a stylesheet of the browser's own
 * (ui/firefox-tooltip.css), the only kind that reaches the tooltip a window
 * has by itself.
 */

const SHEET = "chrome://mosaic/content/ui/firefox-tooltip.css";

/** The tooltips' stylesheet, and what puts it in place (init). */
export const TooltipLook = {
  /** As the browser starts: the stylesheet among the browser's own, once. */
  init() {
    const sheets = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
    const uri = Services.io.newURI(SHEET);
    if (!sheets.sheetRegistered(uri, sheets.AGENT_SHEET)) sheets.loadAndRegisterSheet(uri, sheets.AGENT_SHEET);
  },
};
