/**
 * @file
 * What the address bar's suggestions (ui/suggest.*) is given to talk to its window, through the bridge (bridge.js).
 */
{
  // The API the address bar's suggestions use.
  const { contextBridge, ipcRenderer, process } = window.__bridge;
  contextBridge.exposeInMainWorld('suggest', {
    /**
     * { items, typed, selected, panel: { left, top, width, height } }
     *
     * @param {(list: { items: object[], typed: string, selected: number, panel:
     *   object }) => void} callback items: each { kind, title, hint, text, ... };
     *   selected: the one picked (from 0)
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
}
