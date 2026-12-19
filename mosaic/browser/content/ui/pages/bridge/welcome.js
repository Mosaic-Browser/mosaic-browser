// @ts-check
/**
 * @file
 * What the welcome page is given (window/welcome.mjs answers it): whether to
 * ask for a security level first ({ ask, levels, chosen }), the other
 * browsers on this computer to import from, importing from one (answered:
 * how each kind went), and what's done (`act`: a security level chosen, a
 * file of exported passwords picked, one of our pages opened, done); told
 * which step to show when it's opened again.
 */
const welcomeApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('welcome', {
    /**
     * Whether to ask for a security level first (`ask`: none chosen yet, and
     * the tour not done), the levels there are with what each sets (`levels`),
     * and the one chosen to start with (`chosen`).
     *
     * @returns {Promise<{ ask: boolean, levels: object, chosen: string }>}
     */
    security: () => ipcRenderer.invoke('welcome:security'),
    /**
     * Every browser on this computer with something to import (each of its
     * profiles, if it has several), the one used last first (Import.sys.mjs:
     * list).
     *
     * @returns {Promise<object[]>}
     */
    sources: () => ipcRenderer.invoke('welcome:sources'),
    /**
     * `kinds` brought over from source `id` (as `sources` last listed it).
     * Passwords that must come from a file the other browser exports come from
     * the one picked (`act`: 'pick-passwords-file').
     *
     * @param {string} id
     * @param {string[]} kinds
     * @param {{ passwordsFile?: string, deleteFile?: boolean }} [options={}]
     *   `passwordsFile`: the picked file's token; `deleteFile`: it's deleted
     *   after
     * @returns {Promise<object>} how each kind went: kind -> { ok, count (if
     *   it's counted), or why not }
     */
    import: (id, kinds, options = {}) => ipcRenderer.invoke('welcome:import', String(id), kinds.map(String), options),
    /**
     * What the page asks done: 'security' (`arg`: the level chosen; null:
     * skipped), 'pick-passwords-file' (a file of exported passwords picked),
     * 'open' (`arg`: 'settings', 'passwords', 'extensions' or 'palette'),
     * 'done' (the tour finished, the new tab page in its place; `arg` { close:
     * true }, importing alone: its tab closed), 'settings' (finished, with
     * Settings in its place).
     *
     * @param {string} type
     * @param {*} [arg=null]
     * @returns {Promise<*>} 'security': whether it was applied;
     *   'pick-passwords-file': { token, name }, or null if none was picked
     */
    act: (type, arg = null) => ipcRenderer.invoke('welcome:act', String(type), arg),
    /**
     * `callback` told which step to show ('import': that step alone; '': the
     * tour) when the page, open already, is opened again.
     *
     * @param {(step: string) => void} callback
     */
    onGo: (callback) => ipcRenderer.on('welcome:go', (_event, step) => callback(String(step ?? ''))),
  });
})();
