// @ts-check
/**
 * @file
 * What the error page (pages/error.html) can ask of its tab: its address tried
 * again (window/pages.mjs: reloadTab).
 */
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
