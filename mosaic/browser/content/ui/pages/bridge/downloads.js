// @ts-check
/**
 * @file
 * What the downloads page (pages/downloads.html) is given to talk to its window, through the bridge (../bridge/bridge.js).
 */
const downloadsApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('downloads', {
    /**
     * The downloads, newest first (in a private or Tor tab's sandbox: that
     * sandbox's own): those matching `query`, `limit` of them at most.
     *
     * @param {string} query what's searched for; empty: all of them
     * @param {number} limit 0: 200; 10000 at most
     * @returns {Promise<{ items: ListedDownload[], more: boolean, private: { number:
     *   number, tor: boolean }|null }>} `more`: whether there are more than
     *   `limit`; `private`: the sandbox whose own they are, or null
     */
    list: (query, limit) => ipcRenderer.invoke('downloads:list', String(query ?? ''), Number(limit) || 0),
    /**
     * What the user chose for download `id`: 'open', 'show', 'copy', 'delete',
     * 'remove', 'cancel', 'retry', 'keep', 'discard'; a torrent's too: 'pause',
     * 'resume', 'stop-seeding', 'choose'. Or, with no `id`: 'folder' (the
     * downloads folder opened), 'clear' (everything that's done taken off the
     * list). Any other `type` does nothing.
     *
     * @param {string} type
     * @param {string} [id='']
     */
    act: (type, id = '') => ipcRenderer.send('downloads:act', String(type), String(id)),
    /**
     * A torrent's details (Torrents.sys.mjs: details), and which of its files are downloaded.
     *
     * @param {string} id a torrent's id on the list ('t:' and its hash)
     * @returns {Promise<TorrentDetails|null>} null if it isn't a torrent, or there's
     *   none
     */
    details: (id) => ipcRenderer.invoke('downloads:details', String(id)),
    /**
     * Which of torrent `id`'s files are downloaded, changed as it goes: those
     * at `indexes` wanted, or not.
     *
     * @param {string} id
     * @param {number[]} indexes each file's `index` in its details
     * @param {boolean} wanted
     */
    files: (id, indexes, wanted) =>
      ipcRenderer.send(
        'downloads:files',
        String(id),
        (Array.isArray(indexes) ? indexes : []).map(Number),
        Boolean(wanted),
      ),
    /**
     * `callback` called whenever anything about the downloads changes.
     *
     * @param {() => void} callback
     */
    onChanged: (callback) => ipcRenderer.on('downloads:changed', () => callback()),
  });
})();
