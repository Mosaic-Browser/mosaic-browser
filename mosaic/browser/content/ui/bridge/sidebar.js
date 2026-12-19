// @ts-check
/**
 * @file
 * What the sidebar's page (ui/sidebar.*) is given to talk to its window
 * (window/sidebar/, bookmarks.mjs): the window's state and where the
 * sidebar is, what its panels show (asked), and what it does.
 */
const sidebarApi = (() => {
  const { contextBridge, ipcRenderer } = window.__bridge;
  return contextBridge.exposeInMainWorld('sidebar', {
    /**
     * Its state: { side, panel, panels, sites, site, host, pageUrl, out, shown, open, pinned, ... }.
     *
     * @param {(state: object) => void} callback
     */
    onState: (callback) => ipcRenderer.on('sidebar:state', (_event, state) => callback(state)),
    /**
     * Where it is in the window (null: closed): { side, rail, panel, content, handle, progress, open, docked, peeking }.
     *
     * @param {(geometry: object|null) => void} callback
     */
    onGeometry: (callback) => ipcRenderer.on('sidebar:geometry', (_event, geometry) => callback(geometry)),
    /**
     * What a panel of its own shows changed: 'bookmarks', 'history', 'downloads', 'tabs', 'notes', 'media', 'gaming'.
     *
     * @param {(kind: string) => void} callback
     */
    onChanged: (callback) => ipcRenderer.on('sidebar:changed', (_event, kind) => callback(String(kind))),
    /**
     * Given the keyboard (opened by Ctrl+B, say).
     *
     * @param {() => void} callback
     */
    onFocus: (callback) => ipcRenderer.on('sidebar:focus', () => callback()),
    /**
     * What its panels show.
     *
     * @returns {Promise<object[]>} the Bookmarks panel's: ours at the top, then
     *   Firefox's own folders that have anything; each { guid, kind, title, parent,
     *   index, ... }, a folder's with its `children`
     */
    bookmarks: () => ipcRenderer.invoke('sidebar:bookmarks'),
    /**
     * The History panel's list: visits, newest first, a page once a day, whose
     * address or title has every word of `text`. All of it each time: as long as
     * the last time for the same text, or with `before` said ("Show more"), a
     * page longer.
     *
     * @param {string} text '': all of history
     * @param {number|null} before a number (the last one listed's time): a page
     *   more than last time; null: no more than last time
     * @returns {Promise<{ url: string, title: string, at: number }[]>} at: ms
     *   since 1970
     */
    history: (text, before) =>
      ipcRenderer.invoke('sidebar:history', {
        text: String(text ?? ''),
        before: Number.isFinite(before) ? before : null,
      }),
    /**
     * The Downloads panel's list: the latest (100 at most) of those the tab in
     * front has (a private tab's are its own), newest first; those that match
     * `query`, if it's said.
     *
     * @param {string} query
     * @returns {Promise<object[]>} each { id, name, state, ... }, as the
     *   downloads menu and page have them
     */
    downloads: (query) => ipcRenderer.invoke('sidebar:downloads', String(query ?? '')),
    /**
     * Every window's tabs, as the Tabs panel lists them: this window first, each
     * with its strip's entries (a tab, or a split with each pane's tabs).
     *
     * @returns {Promise<object[]>} each window's { id, title, kind, count,
     *   entries }
     */
    tabs: () => ipcRenderer.invoke('sidebar:tabs'),
    /**
     * The Media panel's list: every tab with sound, in every window, newest
     * first (window/media.mjs: mediaSessions).
     *
     * @returns {Promise<object[]>} each { key, title, artist, site, artwork,
     *   icon, state, keys, volume, muted, elsewhere }
     */
    media: () => ipcRenderer.invoke('sidebar:media'),
    /**
     * Something done in the Media panel to tab `key`: 'show', 'play', 'pause',
     * 'previous', 'next', 'mute', or 'volume' (`value`: 0 to 1).
     *
     * @param {string} key
     * @param {string} action
     * @param {number|null} [value=null]
     */
    mediaAct: (key, action, value = null) =>
      ipcRenderer.send('sidebar:media', {
        key: String(key),
        action: String(action),
        value: value === null ? null : Number(value),
      }),
    /**
     * The Gaming mode panel's: what it's doing (status, detail), whether it's
     * on and making way, the game it's on for, the browser's readings (each
     * { id, label, value, limit }) and how many tabs it's put to rest
     * (window/gaming.mjs: gamingPanel). Asking keeps the readings measured a
     * while.
     *
     * @returns {Promise<object|null>}
     */
    gaming: () => ipcRenderer.invoke('sidebar:gaming'),
    /**
     * Something done in the Gaming mode panel: 'on', 'off', 'leave-out' (never
     * for this game) or 'settings'.
     *
     * @param {string} action
     */
    gamingAct: (action) => ipcRenderer.send('sidebar:gaming', String(action)),
    /**
     * The note for `key`, and the sites there are notes for (most recently
     * changed first).
     *
     * @param {string} key '': the general one; or a site's host
     * @returns {Promise<{ text: string, sites: string[] }>} text: '' if there's
     *   none
     */
    note: (key) => ipcRenderer.invoke('sidebar:note', String(key ?? '')),
    /**
     * What it does. (An icon clicked: its panel out, or away if it's out.)
     *
     * @param {string} panel 'bookmarks', 'history', 'downloads', 'tabs', 'notes',
     *   or a pinned site's: 'site:' and its id
     */
    showPanel: (panel) => ipcRenderer.send('sidebar:panel', String(panel)),
    /** The custom panel showing, its page brought here from another window. */
    panelHere: () => ipcRenderer.send('sidebar:panel-here'),
    /** Its own button, atop its icons in a split: put away, or out to stay. */
    toggle: () => ipcRenderer.send('sidebar:toggle'),
    /** Its panel put away (its hide button); Esc in it. */
    hide: () => ipcRenderer.send('sidebar:hide'),
    /**
     * Esc in the sidebar: its panel put away, if it's out; if not, its icons,
     * where they're only out over the page for a moment (a peek).
     */
    escape: () => ipcRenderer.send('sidebar:escape'),
    /**
     * Its pin: the panel pinned out, the page making room (kept, for every
     * window), or out over the page again.
     *
     * @param {boolean} pinned
     */
    pin: (pinned) => ipcRenderer.send('sidebar:pin', Boolean(pinned)),
    /**
     * Its panel dragged wider or narrower.
     *
     * @param {number} width px
     * @param {boolean} done let go: kept, for every window
     */
    resize: (width, done) => ipcRenderer.send('sidebar:resize', Number(width), Boolean(done)),
    /**
     * The header's buttons, for the site showing in the panel: back, forward,
     * reload (which stops it while it's loading).
     *
     * @param {string} action 'back', 'forward' or 'reload'
     */
    siteNav: (action) => ipcRenderer.send('sidebar:site-nav', String(action)),
    /**
     * A pinned site's menu (its icon right-clicked, or its panel's own button):
     * what's set for it, and the rest.
     *
     * @param {string} siteId
     * @param {{ x: number, y: number }} point where it opens, in this view
     */
    siteMenu: (siteId, point) => ipcRenderer.send('sidebar:site-menu', String(siteId), point),
    /**
     * One of its own panels' icons right-clicked: its menu (out of the sidebar;
     * Media's to the toolbar too).
     *
     * @param {string} panel 'bookmarks', 'history', 'downloads', 'tabs', 'notes'
     *   or 'media'
     * @param {{ x: number, y: number }} point where it opens, in this view
     */
    panelMenu: (panel, point) => ipcRenderer.send('sidebar:panel-menu', String(panel), point),
    /**
     * The "+" in its rail: what to pin is asked (the page in front, as it's
     * offered).
     *
     * @param {{ x: number, y: number }} point where it's asked, in this view
     *   (under the button)
     */
    addSite: (point) => ipcRenderer.send('sidebar:add-site', point),
    /**
     * A pinned site's icon moved to another place in the rail (dragged, or with
     * Alt+Up and Alt+Down).
     *
     * @param {string} siteId
     * @param {number} index its place among the others (those in the rail, less
     *   it), from 0
     */
    moveSite: (siteId, index) => ipcRenderer.send('sidebar:move-site', String(siteId), Number(index)),
    /**
     * A page from a panel (a bookmark, a visit) opened: in the tab in front, or
     * in a new one. Only an http, https, file or ftp address.
     *
     * @param {string} url
     * @param {string} where 'current' (if it's not said), 'tab' (a new one,
     *   shown) or 'background'; also 'sandbox', 'private', 'tor' and 'split'
     */
    open: (url, where) => ipcRenderer.send('sidebar:open', String(url ?? ''), String(where ?? 'current')),
    /**
     * A tab from the Tabs panel shown (its window brought forward) or closed; or
     * a split, as a whole.
     *
     * @param {number} windowId its window's id, as tabs() gave it
     * @param {string} tabId for a split, its entry's id
     * @param {string} action 'show' (if it's not said), 'close', 'show-group' or
     *   'close-group'
     */
    tab: (windowId, tabId, action) =>
      ipcRenderer.send('sidebar:tab', {
        windowId: Number(windowId),
        tabId: String(tabId),
        action: String(action ?? 'show'),
      }),
    /**
     * The note for `key`, as it's typed: kept.
     *
     * @param {string} key '': the general one; or a site's host
     * @param {string} text
     */
    setNote: (key, text) => ipcRenderer.send('sidebar:note', String(key ?? ''), String(text ?? '')),
    /**
     * Something done to download `id` from the Downloads panel
     * (DownloadsList.sys.mjs: act).
     *
     * @param {string} type 'open', 'show', 'retry', 'pause', 'resume', 'cancel',
     *   'choose', 'stop-seeding', 'remove', 'keep' or 'discard'
     * @param {string} id
     */
    download: (type, id) => ipcRenderer.send('sidebar:download', String(type), String(id ?? '')),
    /**
     * A page taken out of history, from the History panel.
     *
     * @param {string} url its address
     */
    removeHistory: (url) => ipcRenderer.send('sidebar:history-remove', String(url ?? '')),
    /**
     * A bookmark or a folder right-clicked in the Bookmarks panel: its menu,
     * there.
     *
     * @param {object} entry { guid, kind: 'bookmark' or 'folder', title, parent }
     *   with a bookmark's `url`, or a folder's `root` (one of Firefox's own)
     * @param {{ x: number, y: number }} point where, in this view
     */
    bookmarkMenu: (entry, point) => ipcRenderer.send('sidebar:bookmark-menu', entry, point),
    /**
     * A bookmark or a folder dragged in the Bookmarks panel: into folder
     * `parent`, at `index`.
     *
     * @param {string} guid
     * @param {string} parent the folder's guid
     * @param {number|null} index null (or not a whole number): at its end
     */
    moveBookmark: (guid, parent, index) =>
      ipcRenderer.send('sidebar:bookmark-move', {
        guid: String(guid),
        parent: String(parent),
        index: Number.isInteger(index) ? index : null,
      }),
    /**
     * A new folder of bookmarks: its name is asked.
     *
     * @param {string|null} parent the guid of the folder it goes in; null: ours
     *   ("Bookmarks")
     */
    newFolder: (parent) => ipcRenderer.send('sidebar:new-folder', parent ? String(parent) : null),
    /**
     * One of the browser's own pages opened in a tab: a panel's "see all" (the
     * history page, the downloads page), or the sidebar's settings.
     *
     * @param {string} page 'history', 'downloads' or 'settings'
     */
    openPage: (page) => ipcRenderer.send('sidebar:open-page', String(page)),
    /**
     * Hints for its buttons (ui/tooltips.js).
     *
     * @param {string} text
     * @param {string} keys the button's shortcut, shown after the text ('' for
     *   none)
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    showTip: (text, keys, rect) => ipcRenderer.send('ui:tip', String(text), String(keys ?? ''), rect),
    /** The hint put away, if it's one of this view's. */
    hideTip: () => ipcRenderer.send('ui:tip-hide'),
  });
})();
