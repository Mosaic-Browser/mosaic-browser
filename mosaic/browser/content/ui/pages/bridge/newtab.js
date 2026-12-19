// @ts-check
/**
 * @file
 * What the new tab page (pages/newtab.html) is given to talk to its window, through the bridge (../bridge/bridge.js).
 */
const homeApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  /**
   * Something the page does, told to its window on the page's one channel
   * ('home'): `type` says what, `args` with what (window/pages.mjs:
   * homeMessage).
   *
   * @param {string} type
   * @param {...*} args
   */
  const send = (type, ...args) => ipcRenderer.send('home', type, ...args);
  return contextBridge.exposeInMainWorld('home', {
    /**
     * What the page shows (Home.sys.mjs: view): the shortcuts, the saved splits
     * (none in a pane of a split), sites suggested, their icons, the shortcuts'
     * layout, the hints' keys, and what's known of the background. In a private
     * tab, none of those: which kind it is (`privately`), and one with Tor's,
     * how Tor's getting on (`tor`).
     *
     * @returns {Promise<object>}
     */
    get: () => ipcRenderer.invoke('home:get'),
    /**
     * `callback` called whenever what the page shows changes, in this tab or
     * any other.
     *
     * @param {() => void} callback
     */
    onChanged: (callback) => ipcRenderer.on('home:changed', () => callback()),
    /**
     * In a private tab with Tor: how Tor's getting on ({ status, progress, phase, problem }).
     *
     * @param {(info: object) => void} callback called each time Tor's state
     *   changes
     */
    onTor: (callback) => ipcRenderer.on('home:tor', (_event, info) => callback(info)),
    /**
     * A shortcut kept: the one with `shortcut.id` changed, or (no id, or none
     * with it) a new one added last, if there's room. Only a web address is
     * kept; one without a name is named by its site.
     *
     * @param {{ id?: string, name?: string, url: string }} shortcut
     */
    saveShortcut: (shortcut) => send('shortcut-save', shortcut),
    /**
     * Shortcut `id` removed, in every new tab page.
     *
     * @param {string} id
     */
    removeShortcut: (id) => send('shortcut-remove', String(id)),
    /**
     * Shortcut `id` moved to before shortcut `beforeId`.
     *
     * @param {string} id
     * @param {string|null} beforeId null: last
     */
    moveShortcut: (id, beforeId) => send('shortcut-move', String(id), beforeId == null ? null : String(beforeId)),
    /**
     * Saved split `id` opened: it takes this tab's place. (Not from a pane of a
     * split.)
     *
     * @param {string} id
     */
    openSplit: (id) => send('split-open', String(id)),
    /**
     * A shortcut opened elsewhere (Shift: a new window; Ctrl or the middle button: a tab behind), in this tab's sandbox.
     *
     * @param {string} url http or https only
     * @param {string} where 'window', or 'tab' (as is anything else)
     */
    openShortcut: (url, where) => send('shortcut-open', String(url), where === 'window' ? 'window' : 'tab'),
    /**
     * Saved split `split.id` renamed or edited: its name, and (if `panes` is
     * given) the pages in each pane and whether its bar is pinned. Its layout
     * stays as it was.
     *
     * @param {{ id: string, name: string, panes?: object[] }} split each pane {
     *   tabs, active, sticky }
     */
    updateSplit: (split) => send('split-update', split),
    /**
     * Saved split `id` removed, in every new tab page.
     *
     * @param {string} id
     */
    removeSplit: (id) => send('split-remove', String(id)),
    /**
     * Undoing a removal: the item as it was, and where.
     *
     * @param {{ id: string, name: string, url: string }} shortcut
     * @param {number} index its place in the list
     */
    restoreShortcut: (shortcut, index) => send('shortcut-restore', shortcut, Number(index)),
    /**
     * Undoing a saved split's removal: `split` as it was, back at `index`.
     *
     * @param {object} split a saved split, as `get` gave it
     * @param {number} index its place in the list
     */
    restoreSplit: (split, index) => send('split-restore', split, Number(index)),
    /**
     * Its background picture ({ bytes, type } or null), and setting it ({ ok } or { error }).
     *
     * @returns {Promise<{ bytes: Uint8Array, type: string }|null>} null: none,
     *   or its file is gone
     */
    backgroundImage: () => ipcRenderer.invoke('home:background'),
    /**
     * A picture on this computer asked for (a file picker) and made the
     * background.
     *
     * @returns {Promise<{ ok: true }|{ error: string }|{ cancelled: true }>}
     *   `error`: why not, to show; `cancelled`: none was picked
     */
    pickBackground: () => ipcRenderer.invoke('home:background-pick'),
    /**
     * The picture at `link` (http or https) fetched and made the background.
     *
     * @param {string} link
     * @returns {Promise<{ ok: true }|{ error: string }>} `error`: why not, to
     *   show
     */
    backgroundFromLink: (link) => ipcRenderer.invoke('home:background-link', String(link)),
    /** No background picture any more (what was kept of it deleted). */
    removeBackground: () => send('background-remove'),
    /**
     * Whether there are frosted panels behind the text, over the background
     * picture.
     *
     * @param {boolean} on
     */
    setFrosted: (on) => send('frosted', Boolean(on)),
    /**
     * Whether the page fades and rises in as it opens, or is there at once
     * (Customize): kept, for every new tab page from now on.
     *
     * @param {boolean} on
     */
    setAnimated: (on) => send('animated', Boolean(on)),
    /**
     * How blurred the background picture is.
     *
     * @param {number} value 0 (not at all) to 100
     */
    setBlur: (value) => send('blur', Number(value)),
    /**
     * How the shortcuts are laid out: { align: 'left' | 'center' | 'right', perRow: 0 (as many as fit) or 2 to 12 }.
     *
     * @param {{ align: string, perRow: number }} layout
     */
    setShortcutsLayout: (layout) =>
      send('shortcuts-layout', { align: String(layout?.align ?? ''), perRow: Number(layout?.perRow ?? 0) }),
    /**
     * Text typed or pasted on the page, to carry on with in the address bar.
     *
     * @param {string} text
     */
    typeInAddress: (text) => send('type', String(text)),
    /** A private tab's page: Tor in this tab instead; Tor tried again. */
    useTor: () => send('use-tor'),
    /**
     * On a private tab with Tor's page: Tor started again, if it couldn't be
     * (or was stopped).
     */
    retryTor: () => send('tor-retry'),
  });
})();
