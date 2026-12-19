// @ts-check
/**
 * @file
 * What the address bar's suggestions (ui/suggest.*) is given to talk to its window, through the bridge (bridge.js).
 */
const suggestApi = (() => {
  // The API the address bar's suggestions use.
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('suggest', {
    /**
     * { items, typed, selected, panel: { left, top, width, height } }
     *
     * @param {(list: { items: Suggestion[], typed: string, selected: number,
     *   panel: { left: number, top: number, width: number, height: number } }) =>
     *   void} callback selected: the one picked (from 0)
     */
    onShow: (callback) => ipcRenderer.on('suggest:show', (_event, list) => callback(list)),
    /**
     * Put away; `instant`: without shrinking back.
     *
     * @param {(instant: boolean) => void} callback
     */
    onHide: (callback) => ipcRenderer.on('suggest:hide', (_event, instant) => callback(Boolean(instant))),
    /**
     * Which suggestion is picked now (the address bar moves the pick, with its
     * arrow keys).
     *
     * @param {(index: number) => void} callback index: from 0
     */
    onSelect: (callback) => ipcRenderer.on('suggest:select', (_event, index) => callback(Number(index))),
    /**
     * A suggestion clicked: gone to, the suggestions put away.
     *
     * @param {number} index which of those shown, from 0
     */
    choose: (index) => ipcRenderer.send('suggest', 'choose', Number(index)),
  });
})();
