// @ts-check
/**
 * @file
 * What the warning page (pages/blocked.html) is given to talk to its window, through the bridge (../bridge/bridge.js).
 */
const safetyApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('safety', {
    /** Back where the user was before the warning (or to a new tab page). */
    goBack: () => ipcRenderer.send('safety', 'back'),
    /**
     * On to the site in spite of the warning; it isn't stopped again this
     * session.
     */
    proceed: () => ipcRenderer.send('safety', 'proceed'),
    /** Google's advisory about what its lists flag, opened in a new tab. */
    advisory: () => ipcRenderer.send('safety', 'advisory'),
  });
})();
