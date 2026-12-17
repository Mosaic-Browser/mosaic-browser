// @ts-check
/**
 * @file
 * Firefox's print dialog (Ctrl+P: a preview of the pages, its settings
 * beside it) in our look. Most of it is stylesheets alone: the settings and
 * the page buttons over the preview have ours over Firefox's (ui/print/
 * print.css and pagination.css: jar.mn), and the dialog's box is the
 * window's (window/window.css). What's left is here: the preview itself, a
 * page in a page's own process, whose sheets of paper and what they lie on
 * only one of the browser's own stylesheets can name (ui/print/page.css).
 */

const SHEET = "chrome://mosaic/content/ui/print/page.css";

/** The print preview's stylesheet, and what puts it in every process (init). */
export const PrintLook = {
  /**
   * As the browser starts: the preview's stylesheet among the browser's own,
   * in this process and every page's (those running, and those started
   * later), once.
   */
  init() {
    const sheets = Cc["@mozilla.org/content/style-sheet-service;1"].getService(Ci.nsIStyleSheetService);
    const uri = Services.io.newURI(SHEET);
    if (!sheets.sheetRegistered(uri, sheets.AGENT_SHEET)) sheets.loadAndRegisterSheet(uri, sheets.AGENT_SHEET);
  },
};
