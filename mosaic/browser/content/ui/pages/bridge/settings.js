// @ts-check
/**
 * @file
 * What the settings page (pages/settings.html) is given to talk to its window, through the bridge (../bridge/bridge.js).
 */
const settingsApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('settings', {
    /**
     * Everything the settings page shows, read afresh from where each is kept
     * (Settings.sys.mjs: state).
     *
     * @returns {Promise<SettingsState>}
     */
    get: () => ipcRenderer.invoke('settings:get'),
    /**
     * Setting `key` changed to `value` (Settings.sys.mjs: set).
     *
     * @param {string} key as the page's controls name it ('theme',
     *   'tracking.webrtc', 'newtab.blur')
     * @param {*} value
     */
    set: (key, value) => ipcRenderer.send('settings:set', String(key), value),
    /**
     * Something the page asks to be done (Settings.sys.mjs: act): `type` says
     * what ('clear-data', 'shortcut-set', 'restart'...), `arg` what each needs.
     * Some answer.
     *
     * @param {string} type
     * @param {*} [arg=null]
     * @returns {Promise<*>}
     */
    act: (type, arg = null) => ipcRenderer.invoke('settings:act', String(type), arg),
    /**
     * `callback` called whenever anything the page shows changes, from here or
     * anywhere else.
     *
     * @param {() => void} callback
     */
    onChanged: (callback) => ipcRenderer.on('settings:changed', () => callback()),
    /**
     * `callback` told where to go ('privacy/clear', 'sites/example.com') when
     * the page is opened at a section.
     *
     * @param {(section: string) => void} callback
     */
    onGo: (callback) => ipcRenderer.on('settings:go', (event, section) => callback(String(section))),
  });
})();
