// @ts-check
/**
 * @file
 * What menus and dialogs (ui/menu.*) is given to talk to its window, through the bridge (bridge.js).
 */
const menuApi = (() => {
  // The API the right-click menus use.
  const { contextBridge, ipcRenderer } = window.__bridge;
  /**
   * A message to the window about the menu that's open (window/menus.mjs:
   * handleMenuMessage).
   *
   * @param {string} type what was chosen, or 'volume' or 'close'
   * @param {*} [arg=null]
   */
  const send = (type, arg = null) => ipcRenderer.send('menu', type, arg);

  return contextBridge.exposeInMainWorld('menu', {
    /**
     * A menu or a question to show: `model` (what's in it), at `point` in the
     * window.
     *
     * @param {(model: MenuModel, point: { x: number, y: number, area: { x: number,
     *   y: number, width: number, height: number } }) => void} callback model: a
     *   tab menu's state, { items } or { dialog }; point.area: what of the window
     *   is on its screen
     */
    onOpen: (callback) => ipcRenderer.on('menu:open', (_event, model, point) => callback(model, point)),
    /**
     * The menu that's open has changed (a tab's sound, the downloads as they
     * come, what a question has to choose among): its `model` again.
     *
     * @param {(model: MenuModel) => void} callback
     */
    onUpdate: (callback) => ipcRenderer.on('menu:update', (_event, model) => callback(model)),
    /**
     * A menu to show over the one that's open, that one staying as it is
     * beneath (a bookmark's own, right-clicked in a folder's menu on the
     * bookmarks bar; an extension's, in the extensions list): `model`
     * ({ items }), at `point` in the window.
     *
     * @param {(model: { items: MenuEntry[] }, point: { x: number, y: number }) => void} callback
     */
    onLayer: (callback) => ipcRenderer.on('menu:layer', (_event, model, point) => callback(model, point)),
    /**
     * The menu closed by the window (answered, or put away).
     *
     * @param {() => void} callback
     */
    onClose: (callback) => ipcRenderer.on('menu:close', () => callback()),
    /**
     * A question that stays was pressed beside, and is still to be answered.
     *
     * @param {() => void} callback
     */
    onNudge: (callback) => ipcRenderer.on('menu:nudge', () => callback()),
    /**
     * An item chosen, or a question answered. `arg` goes with it: an item's own,
     * or what was filled in and chosen in a question (as JSON); anything but text
     * goes as none.
     *
     * @param {string} id the item's, or the answer's
     * @param {string|null} [arg=null]
     */
    choose: (id, arg = null) => send(String(id), typeof arg === 'string' ? arg : null),
    /**
     * A tab menu's volume slider moved: the tab's volume, `value`.
     *
     * @param {number} value 0 to 1
     */
    volume: (value) => send('volume', Number(value)),
    /**
     * How strong a new primary password typed into a dialog is.
     *
     * @param {string} text
     * @returns {Promise<{ score: number, good: boolean, said: string }|null>}
     *   score: 0 to 4; said: what's wrong and what would help; null if no question
     *   of ours is up
     */
    strength: (text) => ipcRenderer.invoke('menu:strength', String(text)),
    /**
     * `at`: the press outside the menu that closed it, if that's what did (a
     * question that stays: it isn't closed by one).
     *
     * @param {{ x: number, y: number, button: number }|null} [at=null] where in
     *   the view, and with which mouse button
     */
    close: (at = null) => send('close', at && { x: Number(at.x), y: Number(at.y), button: Number(at.button) }),
  });
})();
