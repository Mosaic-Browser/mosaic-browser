// @ts-check
/**
 * @file
 * What the extensions page is given (window/extensions.mjs answers it):
 * every extension installed, one's details, their keyboard shortcuts, and
 * what's done to them (`act`, answered: an update count, or why a shortcut
 * can't be had); told when anything about them changes, and where to go
 * (an extension's card, or the shortcuts) when it's opened again.
 */
const extensionsApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('extensions', {
    /**
     * Every extension installed, running or not, by name, as the page lists
     * them (Extensions.sys.mjs: summary).
     *
     * @returns {Promise<object[]>}
     */
    list: () => ipcRenderer.invoke('extensions:list'),
    /**
     * Extension `id` with everything its card shows once opened
     * (Extensions.sys.mjs: details).
     *
     * @param {string} id
     * @returns {Promise<object|null>} null if there's none
     */
    details: (id) => ipcRenderer.invoke('extensions:details', String(id)),
    /**
     * Every running extension's keyboard shortcuts (its commands), by name.
     *
     * @returns {Promise<object[]>} each { id, name, icon, commands: [{ name,
     *   description, shortcut, taken }] }
     */
    shortcuts: () => ipcRenderer.invoke('extensions:shortcuts'),
    /**
     * `type` done to extension `id` (`arg`: what to): 'switch' (on or off),
     * 'remove', 'options', 'pin' (where its button shows), 'private', 'access'
     * ({ kind, on }), 'restricted', 'updates', 'permission' ({ key, type, on
     * }), 'check-updates' (every extension's, without `id`), 'shortcut' ({
     * name, shortcut }), 'homepage'. Or, for none, the page's own: 'find'
     * (`arg`: what to search for), 'install-file', 'settings', 'support'.
     *
     * @param {string} type
     * @param {string} [id='']
     * @param {*} [arg=null]
     * @returns {Promise<*>} what the page shows of it: how many updates were
     *   found ('check-updates'), why a shortcut can't be had ('shortcut': null if
     *   it can)
     */
    act: (type, id = '', arg = null) => ipcRenderer.invoke('extensions:act', String(type), String(id ?? ''), arg),
    /**
     * `callback` called whenever anything about the extensions changes.
     *
     * @param {() => void} callback
     */
    onChanged: (callback) => ipcRenderer.on('extensions:changed', () => callback()),
    /**
     * `callback` told where to go when the page, open already, is opened again:
     * an extension's id (its card), 'shortcuts', or '' (the list).
     *
     * @param {(section: string) => void} callback
     */
    onGo: (callback) => ipcRenderer.on('extensions:go', (_event, section) => callback(String(section ?? ''))),
  });
})();
