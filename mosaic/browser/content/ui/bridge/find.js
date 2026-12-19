// @ts-check
/**
 * @file
 * What the find bar (ui/find.*) is given to talk to its window, through the bridge (bridge.js).
 */
const findBarApi = (() => {
  // The API the find bar uses (ui/find.*; the browser searches:
  // window/find.mjs).
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('findBar', {
    /**
     * Opened; with the last search, to start from, and whether every match
     * is highlighted.
     *
     * @param {(initial: string, highlight: boolean) => void} callback
     */
    onOpen: (callback) =>
      ipcRenderer.on('find:open', (_event, initial, highlight) => callback(String(initial ?? ''), Boolean(highlight))),
    /**
     * Closing: it slides away before it's hidden.
     *
     * @param {() => void} callback
     */
    onClose: (callback) => ipcRenderer.on('find:close', () => callback()),
    /**
     * How a search went: { active, matches }.
     *
     * @param {(result: { active: number, matches: number, limit: number }|null)
     *   => void} callback matches -1: more than `limit`; null: nothing searched for
     */
    onResult: (callback) => ipcRenderer.on('find:result', (_event, result) => callback(result)),
    /**
     * The next (true) or previous match asked for from elsewhere (F3).
     *
     * @param {(forward: boolean) => void} callback
     */
    onStep: (callback) => ipcRenderer.on('find:step', (_event, forward) => callback(Boolean(forward))),
    /**
     * `text` searched for in the tab's page (how it went comes to onResult); ''
     * takes the search away. `again`: on to the next match of the same text (the
     * one before, unless `forward`), rather than starting over.
     *
     * @param {string} text
     * @param {boolean} forward
     * @param {boolean} again
     */
    search: (text, forward, again) =>
      ipcRenderer.send('find', 'search', {
        text: String(text ?? ''),
        forward: Boolean(forward),
        again: Boolean(again),
      }),
    /**
     * Every match highlighted (`on`), or only the one it's at; kept for next
     * time.
     *
     * @param {boolean} on
     */
    highlight: (on) => ipcRenderer.send('find', 'highlight', Boolean(on)),
    /** Every match in the page listed, to choose among (window/find-all.mjs). */
    list: () => ipcRenderer.send('find', 'list'),
    /** The find bar closed (Esc, or its close button). */
    close: () => ipcRenderer.send('find', 'close'),
    /**
     * Hints for its buttons (ui/tooltips.js).
     *
     * @param {string} text
     * @param {string} keys the button's shortcut, shown after the text ('' for
     *   none)
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    showTip: (text, keys, rect) => ipcRenderer.send('ui:tip', String(text), String(keys ?? ''), rect),
    /** The hint put away, if it's one of this view's. */
    hideTip: () => ipcRenderer.send('ui:tip-hide'),
  });
})();
