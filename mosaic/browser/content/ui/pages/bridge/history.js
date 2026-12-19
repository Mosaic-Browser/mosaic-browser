// @ts-check
/**
 * @file
 * What the history page is given (window/pages.mjs answers it): its list,
 * taking pages out of history, and clearing browsing data; what was closed
 * lately, and saved sessions (window/sessions.mjs). (Not `history`: that's
 * the page's own window.history.)
 */
const browsingHistoryApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('browsingHistory', {
    /**
     * The pages visited, newest first, a page once a day: those whose address
     * or title has every word of `query`.
     *
     * @param {string} query empty: all of them
     * @param {object} [options]
     * @param {number} [options.limit=0] 0: 200; 20000 at most
     * @param {number} [options.before=0] ms since 1970: only visits before
     *   then; 0: from now
     * @returns {Promise<{ items: { url: string, title: string, at: number }[],
     *   more: boolean }>} `at`: ms; `more`: whether there are more than `limit`
     */
    list: (query, { limit = 0, before = 0 } = {}) =>
      ipcRenderer.invoke('history:list', String(query ?? ''), {
        limit: Number(limit) || 0,
        before: Number(before) || 0,
      }),
    /**
     * Pages taken out of history, every visit of each.
     *
     * @param {string[]} urls their addresses
     */
    remove: (urls) => ipcRenderer.send('history:act', 'remove', Array.from(urls, String)),
    /** Clearing browsing data: the settings page opened, there. */
    clear: () => ipcRenderer.send('history:act', 'clear'),
    /**
     * `url` opened in a new window, in this tab's sandbox (Shift+click on a
     * page). Only an http, https or file address.
     *
     * @param {string} url
     */
    openWindow: (url) => ipcRenderer.send('history:act', 'open-window', String(url)),
    /**
     * `callback` called whenever history changes.
     *
     * @param {() => void} callback
     */
    onChanged: (callback) => ipcRenderer.on('history:changed', () => callback()),
    /**
     * { closed: [{ id, kind, title, url, tabs, closedAt }], saved: [{ id, name, savedAt, tabs, splits }] }
     *
     * @returns {Promise<{ closed: object[], saved: object[] }|null>} what was
     *   closed lately, and the sessions saved
     */
    sessions: () => ipcRenderer.invoke('sessions:list'),
    /**
     * 'reopen', 'forget' (a closed one's id); 'save'; 'open', 'open-here',
     * 'rename', 'remove' (a saved one's).
     *
     * @param {string} type
     * @param {string|number|null} [id] none for 'save'
     */
    sessionsAct: (type, id) => ipcRenderer.send('sessions:act', String(type), id == null ? null : String(id)),
    /**
     * `callback` called whenever what was closed lately, or the sessions saved,
     * change.
     *
     * @param {() => void} callback
     */
    onSessionsChanged: (callback) => ipcRenderer.on('history:sessions-changed', () => callback()),
    /**
     * `callback` told where to go when the page, open already, is opened again:
     * 'closed' (what was closed lately) or 'sessions'.
     *
     * @param {(section: string) => void} callback
     */
    onGo: (callback) => ipcRenderer.on('history:go', (event, section) => callback(String(section ?? ''))),
  });
})();
