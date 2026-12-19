// @ts-check
/**
 * @file
 * What the Passwords page is given (window/passwords.mjs answers it): the
 * vault's state and settings, every sign-in kept (not their passwords), the
 * addresses and cards (not their numbers), one's
 * password when it's shown, a made-up one, and what's done (`act`,
 * answered: why not, or what came of it); told when anything changes, and
 * what to search for (or where to go) when it's opened again.
 */
const passwordsApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('passwords', {
    /**
     * What the page shows of the vault and its settings (Passwords.sys.mjs:
     * state): whether there is one and it's locked (`status`: 'none', 'locked',
     * 'unlocked' or 'unreadable'), what else unlocks it, when it locks by
     * itself, whether sign-ins are offered for keeping and filled in, and the
     * sites they're never offered for.
     *
     * @returns {Promise<object>}
     */
    state: () => ipcRenderer.invoke('passwords:state'),
    /**
     * Every sign-in kept, without its password: its site, username and dates,
     * whether its password is weak or used elsewhere too, and whether it has a
     * two-factor code. None while the vault's locked.
     *
     * @returns {Promise<object[]>}
     */
    list: () => ipcRenderer.invoke('passwords:list'),
    /**
     * The addresses and payment cards kept (of a card's number, its last four
     * digits only). None while the vault's locked.
     *
     * @returns {Promise<{ addresses: object[], cards: object[] }>}
     */
    autofill: () => ipcRenderer.invoke('passwords:autofill'),
    /**
     * Sign-in `guid`'s password, to show.
     *
     * @param {string} guid
     * @returns {Promise<string|null>} null if it can't be had
     */
    reveal: (guid) => ipcRenderer.invoke('passwords:reveal', String(guid)),
    /**
     * A strong password, made up.
     *
     * @returns {Promise<string>}
     */
    generate: () => ipcRenderer.invoke('passwords:generate'),
    /**
     * `type` done from the page (`arg`: to what, with what): the vault unlocked
     * (or made), locked; a sign-in copied, added, changed, removed (asked
     * first), its site opened, its two-factor code had, set or taken off; an
     * address or a card kept, removed, a card's number shown; the vault's
     * settings; backing it up, restoring, importing, exporting, clearing
     * (window/passwords.mjs: passwordsPageAct).
     *
     * @param {string} type
     * @param {*} [arg=null]
     * @returns {Promise<*>} what the page shows of it: why not (a sentence), or
     *   what came of it
     */
    act: (type, arg = null) => ipcRenderer.invoke('passwords:act', String(type), arg),
    /**
     * `callback` called whenever anything about the vault, or what's kept in
     * it, changes.
     *
     * @param {() => void} callback
     */
    onChanged: (callback) => ipcRenderer.on('passwords:changed', () => callback()),
    /**
     * `callback` told what to search the list for (a site) when the page, open
     * already, is opened again for it.
     *
     * @param {(text: string) => void} callback
     */
    onFind: (callback) => ipcRenderer.on('passwords:find', (_event, text) => callback(String(text ?? ''))),
    /**
     * `callback` told where to go ('addresses', 'cards'...) when the page, open
     * already, is opened again there.
     *
     * @param {(section: string) => void} callback
     */
    onGo: (callback) => ipcRenderer.on('passwords:go', (_event, section) => callback(String(section ?? ''))),
  });
})();
