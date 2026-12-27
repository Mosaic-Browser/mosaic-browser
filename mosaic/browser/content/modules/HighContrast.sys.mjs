// @ts-check
/**
 * @file
 * High contrast on Linux: our window and our pages in the desktop's colours
 * once it asks for high contrast, as they are in Windows' high contrast
 * themes (our stylesheets' (forced-colors)).
 *
 * Firefox has its own window told of it on Windows alone
 * (nsPresContext::UpdateForcedColors). Elsewhere a window only hears that
 * the user prefers contrast, so that's listened for, and colours are forced
 * by the switch its developer tools try them with. Websites aren't touched:
 * they hear of the preference, as in any Firefox on Linux.
 */

/**
 * `window` (a browser window, or one of our pages in a tab) made to follow the
 * desktop's high contrast, till it goes. Nothing to do on Windows, where
 * Firefox does.
 *
 * @param {*} window
 */
export function followHighContrast(window) {
  if (Services.appinfo.OS !== "Linux") return;
  const { browsingContext } = window;
  // (A page of ours that's a part of the window: the window's own covers it.)
  if (!browsingContext || browsingContext !== browsingContext.top) return;
  const wanted = window.matchMedia("(prefers-contrast)");
  const follow = () => {
    try {
      browsingContext.forcedColorsOverride = wanted.matches ? "active" : "none";
    } catch (error) {
      console.error("Mosaic Browser: following the desktop's high contrast", error);
    }
  };
  wanted.addEventListener("change", follow);
  if (wanted.matches) follow();
  // (The tab may go on to a website, which is left as Firefox has it.)
  window.addEventListener("pagehide", (/** @type {Event} */ event) => {
    if (event.target !== window.document) return; // (a page's in the window)
    wanted.removeEventListener("change", follow);
    if (!browsingContext.isDiscarded && wanted.matches) browsingContext.forcedColorsOverride = "none"; // (never set, otherwise)
  });
}
