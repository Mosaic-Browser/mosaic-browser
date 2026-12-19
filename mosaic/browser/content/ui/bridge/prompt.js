// @ts-check
/**
 * @file
 * What a site's question (ui/prompt.*) is given to talk to its window, through the bridge (bridge.js).
 */
const promptBarApi = (() => {
  // The API a site's question uses (ui/prompt.*; asked and answered in
  // window/permissions.mjs). (Not window.prompt: that's taken.)
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('promptBar', {
    /**
     * A question to lay out (and say how tall it came out: size), then to
     * bring into sight (reveal), or put away (hide).
     *
     * @param {(model: object) => void} callback model: { id, title, text?,
     *   lines?, choices?, checkbox?, wide?, close?, buttons }
     */
    onShow: (callback) => ipcRenderer.on('prompt:show', (_event, model) => callback(model)),
    /**
     * The question brought into sight (its view sized to it); again when the
     * window comes to the front, or the question moves.
     *
     * @param {() => void} callback
     */
    onReveal: (callback) => ipcRenderer.on('prompt:reveal', () => callback()),
    /**
     * The question put away.
     *
     * @param {() => void} callback
     */
    onHide: (callback) => ipcRenderer.on('prompt:hide', () => callback()),
    /**
     * Given the keyboard (Alt+Shift+A), to answer from there.
     *
     * @param {() => void} callback
     */
    onFocus: (callback) => ipcRenderer.on('prompt:focus', () => callback()),
    /**
     * How tall the question `id` came out, for its view to be sized to it (and
     * brought into sight, the first time).
     *
     * @param {number} id the question's (its model's)
     * @param {number} height px
     */
    size: (id, height) => ipcRenderer.send('prompt', 'size', { id: Number(id), height: Number(height) }),
    /**
     * The answer; `picks`: which camera, microphone, screen or speakers
     * ({ [kind]: value }), where there's a choice.
     *
     * @param {number} id the question's (its model's)
     * @param {string} choice the id of the button pressed, or 'dismiss' (not now)
     * @param {boolean} always its checkbox ticked
     * @param {Record<string, string>} picks
     */
    choose: (id, choice, always, picks) =>
      ipcRenderer.send('prompt', 'choose', {
        id: Number(id),
        choice: String(choice),
        always: Boolean(always),
        picks: Object.fromEntries(Object.entries(picks ?? {}).map(([kind, value]) => [String(kind), String(value)])),
      }),
  });
})();
