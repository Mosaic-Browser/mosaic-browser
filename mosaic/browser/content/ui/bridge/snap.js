// @ts-check
/**
 * @file
 * What the snap layouts picker (ui/snap.*) is given to talk to its window, through the bridge (bridge.js).
 */
const snapApi = (() => {
  // The API of the snap layer: the layouts picker and the tab chooser that
  // fills the new spaces afterwards.
  const { contextBridge, ipcRenderer } = window.__bridge;
  /**
   * A message to the window about the snap layer (window/snap.mjs:
   * handleSnapMessage).
   *
   * @param {string} type 'close', 'anchor', 'apply', 'choose' or 'keep'
   * @param {*} [arg=null]
   */
  const send = (type, arg = null) => ipcRenderer.send('snap', type, arg);

  return contextBridge.exposeInMainWorld('snap', {
    /**
     * The layouts picker opened: the layouts to choose from (`data.layouts`), the
     * buttons it was opened from, which are under it (`data.anchors`), and
     * whether it takes the keyboard (`data.focus`: opened with it).
     *
     * @param {(data: { anchors: object[], focus: boolean, layouts: object[] }) =>
     *   void} callback anchors: each { command, rect }; layouts: each { id, title,
     *   zones } (zones: each space's { x, y, width, height } in its picture)
     */
    onPicker: (callback) => ipcRenderer.on('snap:picker', (_event, data) => callback(data)),
    /**
     * The new spaces still to fill (`data.zones`), and the other tabs to pick
     * from for them (`data.candidates`); again as each is filled or kept.
     *
     * @param {(data: { zones: object[], candidates: object[] }) => void} callback
     *   zones: each { paneId, rect }; candidates: each { groupId, title, url,
     *   favicon, thumbnail }
     */
    onAssist: (callback) => ipcRenderer.on('snap:assist', (_event, data) => callback(data)),
    /**
     * The layer closed by the window: the picker, or the tabs to pick from.
     *
     * @param {() => void} callback
     */
    onClose: (callback) => ipcRenderer.on('snap:close', () => callback()),
    /**
     * Hints for buttons (ui/tooltips.js).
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
    /**
     * The picker closed with nothing chosen, or the tabs to pick from put away
     * (the spaces left keep their new tabs).
     */
    close: () => send('close'),
    /**
     * A press on one of the buttons under the picker, passed on: the picker
     * closes, and the button's command runs.
     *
     * @param {string} command the anchor's (as onPicker gave it)
     */
    anchor: (command) => send('anchor', String(command)),
    /**
     * A layout chosen in the picker: the tab in front goes into its space `zone`,
     * and each other space gets a new tab.
     *
     * @param {string} layoutId
     * @param {number} zone which of the layout's spaces, from 0
     */
    apply: (layoutId, zone) => send('apply', { layoutId: String(layoutId), zone: Number(zone) }),
    /**
     * A tab picked for a new space: the strip's entry `groupId` goes into pane
     * `paneId`, in place of its new tab.
     *
     * @param {string} paneId
     * @param {string} groupId
     */
    choose: (paneId, groupId) => send('choose', { paneId: String(paneId), groupId: String(groupId) }),
    /**
     * A new space kept as it is, with its new tab: no tabs are offered for pane
     * `paneId` any more.
     *
     * @param {string} paneId
     */
    keep: (paneId) => send('keep', String(paneId)),
  });
})();
