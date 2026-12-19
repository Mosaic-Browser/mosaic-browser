// @ts-check
/**
 * @file
 * What a tab's preview card (ui/preview.*) is given to talk to its window, through the bridge (bridge.js).
 */
const previewApi = (() => {
  // The API of the tab hover preview card.
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('preview', {
    /**
     * What the card shows (window/previews.mjs: previewData): a tab (its title,
     * address, picture and memory) or a split (its layout, and each pane's).
     * Again as it changes while the card's up.
     *
     * @param {(data: PreviewCard) => void} callback data.kind: 'tab' or 'split'
     */
    onShow: (callback) => ipcRenderer.on('preview:show', (_event, data) => callback(data)),
    /**
     * The card's view is in place (sized to it) and in sight: the card comes in.
     *
     * @param {() => void} callback
     */
    onReveal: (callback) => ipcRenderer.on('preview:reveal', () => callback()),
    /**
     * The card put away.
     *
     * @param {() => void} callback
     */
    onHide: (callback) => ipcRenderer.on('preview:hide', () => callback()),
    /**
     * How tall the card came out, for its view to be sized to it and placed under
     * the tab.
     *
     * @param {number} height px
     */
    setSize: (height) => ipcRenderer.send('preview', 'size', Number(height)),
  });
})();
