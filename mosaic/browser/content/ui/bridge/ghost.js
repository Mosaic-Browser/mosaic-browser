// @ts-check
/**
 * @file
 * What a dragged tab (ui/ghost.*) is given to talk to its window, through the bridge (bridge.js).
 */
const ghostApi = (() => {
  // The API the drag ghost (the copy of a tab that follows the pointer while
  // it's dragged) uses. It only listens.
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('ghost', {
    /**
     * A tab's drag has begun: the copy of it to draw, `info` (the tab as it
     * looks, and the place of its page under it, empty until the pictures come).
     *
     * @param {(info: DrawnTab & { picture: DragPicture|null }) => void} callback
     *   info: the tab as the strip or a pane's bar drew it, and `picture`, the
     *   shape of its page (null for none)
     */
    onShow: (callback) => ipcRenderer.on('ghost:show', (_event, info) => callback(info)),
    /**
     * Pictures of the dragged tab's page (a split's: one for each pane, in
     * order): the last ones taken first, if there are any, then ones taken now.
     *
     * @param {(images: (string|null)[]) => void} callback each a picture's
     *   address (data:), or null for none
     */
    onPictures: (callback) => ipcRenderer.on('ghost:pictures', (_event, images) => callback(images)),
    /**
     * The copy put away: the drag's over, or the tab has landed.
     *
     * @param {() => void} callback
     */
    onHide: (callback) => ipcRenderer.on('ghost:hide', () => callback()),
  });
})();
