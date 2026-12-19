// @ts-check
/**
 * @file
 * What the error page (pages/error.html) can ask of its tab: an onion site,
 * which couldn't be had in a tab without Tor, in a private tab with Tor
 * (window/pages.mjs: openOnionWithTor).
 */
const onionApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('onion', {
    /**
     * The onion site that couldn't be had in this tab, opened in a new private
     * tab with Tor; this tab goes back where it was before, or closes if it was
     * nowhere. (Nothing, if it isn't an onion site's address that failed, or
     * this tab has Tor.)
     */
    openWithTor: () => ipcRenderer.send('onion', 'open'),
  });
})();
// Its address tried again (window/pages.mjs: reloadTab).
const errorPageApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('errorPage', {
    /**
     * The address that failed (or the page that crashed), loaded again in this
     * tab.
     */
    retry: () => ipcRenderer.send('error', 'retry'),
  });
})();
