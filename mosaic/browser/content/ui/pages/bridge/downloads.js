// @ts-check
/**
 * @file
 * What the downloads page (pages/downloads.html) is given to talk to its window, through the bridge (../bridge/bridge.js).
 */
const downloadsApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('downloads', {
    /**
     * The downloads, newest first (in a private tab's sandbox: that
     * sandbox's own): those matching `query`, `limit` of them at most.
     *
     * @param {string} query what's searched for; empty: all of them
     * @param {number} limit 0: 200; 10000 at most
     * @returns {Promise<{ items: ListedDownload[], more: boolean, private: { number:
     *   number }|null }>} `more`: whether there are more than
     *   `limit`; `private`: the sandbox whose own they are, or null
     */
    list: (query, limit) => ipcRenderer.invoke('downloads:list', String(query ?? ''), Number(limit) || 0),
    /**
     * What the user chose for download `id`: 'open', 'show', 'copy', 'delete',
     * 'remove', 'cancel', 'retry', 'keep', 'discard'. Or, with no `id`: 'folder'
     * (the downloads folder opened), 'clear' (everything that's done taken off
     * the list). Any other `type` does nothing.
     *
     * @param {string} type
     * @param {string} [id='']
     */
    act: (type, id = '') => ipcRenderer.send('downloads:act', String(type), String(id)),
    /**
     * `callback` called whenever anything about the downloads changes.
     *
     * @param {() => void} callback
     */
    onChanged: (callback) => ipcRenderer.on('downloads:changed', () => callback()),
  });
})();
