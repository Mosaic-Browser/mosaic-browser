// @ts-check
/**
 * @file
 * What tooltips (ui/tooltip.*) is given to talk to its window, through the bridge (bridge.js).
 */
const hintApi = (() => {
  // The API of the view that draws a button's hint (ui/tooltip.*).
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('hint', {
    /**
     * `after`: text after the keys, for a notice (the full-screen one) rather
     * than a button's hint.
     *
     * @param {(text: string, keys: string, below: boolean, after: string,
     *   direction: string) => void} callback keys: a shortcut, shown after the
     *   text ('' for none); below: it goes under what it's for (false: over it);
     *   direction: which way the text runs ('': the interface's)
     */
    onShow: (callback) =>
      ipcRenderer.on('tip:show', (_event, text, keys, below, after, direction) =>
        callback(text, keys, below, String(after ?? ''), String(direction ?? '')),
      ),
    /**
     * The hint's view is in place (sized to it) and in sight: the hint comes in.
     *
     * @param {() => void} callback
     */
    onReveal: (callback) => ipcRenderer.on('tip:reveal', () => callback()),
    /**
     * The hint put away.
     *
     * @param {() => void} callback
     */
    onHide: (callback) => ipcRenderer.on('tip:hide', () => callback()),
    /**
     * How big the hint came out, for its view to be made just big enough, placed
     * and shown.
     *
     * @param {number} width px
     * @param {number} height px
     */
    setSize: (width, height) => ipcRenderer.send('tip', 'size', { width: Number(width), height: Number(height) }),
  });
})();
