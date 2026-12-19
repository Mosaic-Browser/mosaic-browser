// @ts-check
/**
 * @file
 * What the command palette (ui/overlay.*) is given to talk to its window, through the bridge (bridge.js).
 */
const paletteApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('palette', {
    /**
     * The palette opened: under a menu button (`options.anchor`: the button's
     * place in the window; `options.bottom`: where the pages end), or with no
     * anchor, in the middle of the window.
     *
     * @param {(options: { anchor?: Rect|null, bottom?: number, find?: { scope:
     *   string, text: string, keys: { next?: string, previous?: string } }|null
     *   }) => void} callback find: opened as the list of what's found in the
     *   tabs (window/palette.mjs: openPalette)
     */
    onOpen: (callback) => ipcRenderer.on('palette:open', (_event, options) => callback(options ?? {})),
    /**
     * The tab in front zoomed a step in or out (or back to 100%), the palette
     * staying open.
     *
     * @param {number} step 1: in; -1: out; 0: back to 100%
     * @returns {Promise<number>} its zoom now, in percent
     */
    zoom: (step) => ipcRenderer.invoke('palette:zoom', Number(step) || 0),
    /** The window full screen (or back), the palette closed. */
    fullScreen: () => ipcRenderer.send('palette:full-screen'),
    /**
     * What the palette lists for `text` (window/palette.mjs: queryPalette): going
     * there, and the commands, workspaces, sessions, closed tabs, bookmarks and
     * pages that match; with nothing typed, the commands as a menu, then recent
     * pages.
     *
     * @param {string} text
     * @returns {Promise<PaletteItem[]>} each { kind, title, hint, value, icon? }; a
     *   separator, just its kind; the zoom row, its kind and `zoom`
     */
    query: (text) => ipcRenderer.invoke('palette:query', String(text)),
    /**
     * What the find list shows for `text`: where it's found in the page in
     * front, or in every open tab (window/find-all.mjs: queryFindAll).
     *
     * @param {string} text what's typed
     * @param {string} scope 'tabs' or 'page'
     * @returns {Promise<{ items: PaletteItem[], summary: string }|null>}
     */
    find: (text, scope) => ipcRenderer.invoke('palette:find', String(text), String(scope)),
    /**
     * One of the list chosen: its command run, its page gone to, its workspace,
     * session or closed tab opened. The palette closes.
     *
     * @param {PaletteItem} item one of those query gave (its `kind` and `value`)
     */
    run: (item) => ipcRenderer.send('palette:run', { kind: item.kind, value: item.value }),
    /**
     * The palette closed (Esc, or a press outside it), the keyboard back where it
     * was.
     */
    close: () => ipcRenderer.send('palette:close'),
  });
})();
