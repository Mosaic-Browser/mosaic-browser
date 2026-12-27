/**
 * @file
 * Loaded into each browser window as it's made (Mosaic.onWindow): the
 * window's Shell, in the window itself, as Firefox's own tab strip is
 * (browser-main.js loads tabs.mjs the same way). If it fails, the window
 * stays Firefox's own, usable: whatever of ours it had by then goes.
 */
{
  try {
    const { startShell } = ChromeUtils.importESModule("chrome://mosaic/content/window/shell.mjs", {
      global: "current",
    });
    startShell(window);
    ChromeUtils.importESModule("chrome://mosaic/content/modules/HighContrast.sys.mjs").followHighContrast(window);
  } catch (error) {
    console.error("Mosaic Browser: the window's Shell didn't start", error);
    try {
      window.pbShell?.abandon();
    } catch (abandonError) {
      console.error("Mosaic Browser: giving the window back to Firefox", abandonError);
    }
    document.documentElement.removeAttribute("mosaic");
    document.getElementById("pb-views")?.remove();
  }
}
