// @ts-check
/**
 * @file
 * What a pane's bar (ui/pane.*) is given to talk to its window, through the bridge (bridge.js).
 */
const paneApi = (() => {
  // The API a pane bar (the per-pane tab bar and address bar in a split) uses.
  const { contextBridge, ipcRenderer } = window.__bridge;
  /**
   * A message to the window from this pane's bar (window/pane-bars.mjs:
   * handlePaneMessage, which knows whose bar it is).
   *
   * @param {string} type 'focus', 'navigate', 'open-menu'...
   * @param {*} [arg=null]
   */
  const send = (type, arg = null) => ipcRenderer.send('pane', type, arg);

  return contextBridge.exposeInMainWorld('pane', {
    /**
     * The pane's state, whenever it changes: everything its bar shows (its tabs,
     * the page of the one in front, its buttons).
     *
     * @param {(state: object) => void} callback state: { tabs, nav, engine, ... }
     *   (window/shell/state.mjs: paneState)
     */
    onState: (callback) => ipcRenderer.on('pane:state', (_event, state) => callback(state)),
    /**
     * The bar brought out: its view is in sight, and it comes in.
     *
     * @param {() => void} callback
     */
    onReveal: (callback) => ipcRenderer.on('pane:reveal', () => callback()),
    /**
     * The bar put away: it goes out, and its view is hidden after.
     *
     * @param {() => void} callback
     */
    onConceal: (callback) => ipcRenderer.on('pane:conceal', () => callback()),
    /**
     * The browser hid the tab preview itself (for a menu, a window move...).
     *
     * @param {() => void} callback
     */
    onPreviewCancel: (callback) => ipcRenderer.on('pane:preview-cancel', () => callback()),
    /**
     * With text typed elsewhere to carry on with there (or ''), or with
     * `replace`, to hold.
     *
     * @param {(typed: string, replace: boolean) => void} callback
     */
    onFocusAddress: (callback) =>
      ipcRenderer.on('pane:focus-address', (_event, typed, replace) => callback(String(typed ?? ''), Boolean(replace))),
    /**
     * A press anywhere on the bar: this pane is the focused one (and the other
     * panes' bars that are out go away).
     */
    focus: () => send('focus'),
    /**
     * Whether the bar's address bar has the keyboard, as it gets it and loses it.
     *
     * @param {boolean} typing
     */
    setTyping: (typing) => send('typing', Boolean(typing)),
    /**
     * The bar's pin: kept out along the top of the pane, its page making room; or
     * back to coming and going.
     */
    toggleSticky: () => send('toggle-sticky'),
    /**
     * Esc in the address bar: the keyboard back to this pane's page, which is the
     * focused one.
     */
    focusPage: () => send('focus-page'),
    /**
     * A tab of the pane clicked: shown, in front of its others.
     *
     * @param {string} id the tab's
     */
    activateTab: (id) => send('activate-tab', String(id)),
    /**
     * A tab of the pane closed (its close button, a middle click, Delete); a page
     * with unsaved work asks first.
     *
     * @param {string} id the tab's
     */
    closeTab: (id) => send('close-tab', String(id)),
    /** The bar's + button: a new tab in this pane. */
    newTab: () => send('new-tab'),
    /**
     * The + button right-clicked: its menu (a new private tab, one with Tor, a
     * sandbox, in this pane), there.
     *
     * @param {{ x: number, y: number }} point where, in this view
     */
    newTabMenu: (point) => send('new-tab-menu', point),
    /**
     * Enter in the address bar: the pane's tab in front goes to `input`, an
     * address or something to search for.
     *
     * @param {string} input
     */
    navigate: (input) => send('navigate', String(input)),
    /**
     * The address bar's engine button and suggestions, as for the window's
     * own address bar (bridge/shell.js).
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     * @param {string} text what's typed, which carries on after
     */
    openEngineMenu: (rect, text) => send('engine-menu', { rect, text: String(text ?? '') }),
    /**
     * The site button (how safe the connection is): what's known of the site, a
     * menu under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openSiteInfo: (rect) => send('site-info', rect),
    /**
     * The blocked pop-ups button: its menu (the pop-ups the page wasn't allowed
     * to open, offered), under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openBlockedPopups: (rect) => send('blocked-popups', rect),
    /**
     * The zoom chip (there while the page isn't at 100%): its menu, under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the chip is in this view
     */
    openZoomMenu: (rect) => send('zoom-menu', rect),
    /** Reader view's button: the pane's page into reader view, or out of it. */
    toggleReader: () => send('reader'),
    /**
     * The translate button: its menu, under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openTranslateMenu: (rect) => send('translate-menu', rect),
    /**
     * The address bar's star: the pane's page bookmarked, if it wasn't, and what
     * it's called and where it goes asked, under the star.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the star is in this view
     */
    bookmark: (rect) => send('bookmark', rect),
    /** The screenshot button (in the bar, or at the address bar's end): a screenshot of the pane's page. */
    takeScreenshot: () => send('screenshot'),
    /**
     * The screenshot button right-clicked: its menu (to the other place, or away), under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    screenshotMenu: (rect) => send('screenshot-menu', rect),
    /**
     * Its downloads button (as the window's toolbar's: bridge/shell.js), and
     * its buttons dragged into another order.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openDownloads: (rect) => send('open-downloads', rect),
    /**
     * The downloads button right-clicked: its menu (whether it's always there),
     * under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openDownloadsButtonMenu: (rect) => send('downloads-button-menu', rect),
    /**
     * How the downloads are doing, as they come, for the button (those of the
     * pane's tab in front: a private tab's are its own).
     *
     * @param {(summary: { count: number, active: number, progress: number|null,
     *   attention: boolean }) => void} callback progress: 0 to 1, null if it isn't
     *   known
     */
    onDownloads: (callback) => ipcRenderer.on('pane:downloads', (_event, summary) => callback(summary)),
    /**
     * The bar's buttons, dragged into another order (their ids): kept, for every
     * pane's bar.
     *
     * @param {string[]} order
     */
    setButtonOrder: (order) => send('button-order', Array.isArray(order) ? order.map(String) : []),
    /**
     * Extensions, as in the window's toolbar (bridge/shell.js).
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the extensions button is in this view: its list opens under it
     */
    openExtensions: (rect) => send('open-extensions', rect),
    /**
     * A pinned extension's button pressed, for this pane's tab: what the
     * extension does on a click (its popup, hung from the button, say).
     *
     * @param {string} id the extension's
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   its button is in this view
     * @param {number} [button=0] 1: the middle button
     */
    runExtension: (id, rect, button = 0) =>
      send('run-extension', { id: String(id), rect, button: Number(button) || 0 }),
    /**
     * A pinned extension's button right-clicked: its menu, under it.
     *
     * @param {string} id the extension's
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   its button is in this view
     */
    openExtensionMenu: (id, rect) => send('extension-menu', { id: String(id), rect }),
    /**
     * The pinned extensions' buttons, as they change: which there are, where each
     * is pinned and how it looks for this pane's tab.
     *
     * @param {(state: { pinned: object[] }) => void} callback pinned: each { id,
     *   place, name, keptOut, keptOutKind, ... } with how its button looks
     */
    onExtensions: (callback) => ipcRenderer.on('pane:extensions', (_event, state) => callback(state)),
    /**
     * Suggestions asked for what's typed in the address bar, shown under it (and
     * sent back: onSuggestions). Empty text puts them away. `complete`: what's
     * typed is to be completed too (the answer comes to onCompletion).
     *
     * @param {string} text
     * @param {{ x: number, y: number, width: number, height: number }|undefined}
     *   rect where the address bar is in this view (not needed to put them away)
     * @param {boolean} [complete=false]
     */
    suggest: (text, rect, complete = false) =>
      send('suggest', { text: String(text ?? ''), rect, complete: Boolean(complete) }),
    /**
     * What the text typed is completed with (asked with suggest's `complete`).
     *
     * @param {(completion: { typed: string, value: string|null, url: string|null
     *   }) => void} callback typed: what it's for; value: the text completed; url:
     *   where that goes; both null for none
     */
    onCompletion: (callback) => ipcRenderer.on('pane:completion', (_event, completion) => callback(completion)),
    /**
     * The suggestions shown now, for the arrow keys to pick among ([] once
     * they're put away; `instant`: without shrinking back).
     *
     * @param {(items: object[], instant: boolean) => void} callback items: each {
     *   kind, title, hint, text, ... }
     */
    onSuggestions: (callback) =>
      ipcRenderer.on('pane:suggestions', (_event, items, instant) => callback(items, Boolean(instant))),
    /**
     * Which suggestion the arrow keys picked, to show as picked.
     *
     * @param {number} index from 0 (what was typed)
     */
    suggestSelect: (index) => send('suggest-select', Number(index)),
    /**
     * A key typed here with nothing to type it in: the address bar takes it while
     * a new tab page is showing.
     *
     * @param {string} text the key's character
     */
    typeIntoHome: (text) => send('type', String(text)),
    /**
     * A command of the browser's run for this pane, which is the focused one from
     * then (only those a pane's bar has: 'back', 'reload', 'split-right'...).
     *
     * @param {string} id the command's
     */
    command: (id) => send('command', String(id)),
    /**
     * The bar's close button: this pane closed, with its tabs (a page with
     * unsaved work asks first).
     */
    closePane: () => send('close-pane'),
    /**
     * (`overflow`: the bar's buttons that didn't fit, for the menu's top.)
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the menu button is in this view: the command palette opens under it, for
     *   this pane
     * @param {string[]} [overflow=[]] their ids
     */
    openMenu: (rect, overflow = []) => send('open-menu', { ...rect, overflow: Array.from(overflow, String) }),
    /**
     * The pointer rests on a tab of the pane: its card (a picture of its page,
     * its memory) shown below it.
     *
     * @param {string} tabId
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the tab is in this view, as far down as it takes the pointer
     */
    showPreview: (tabId, rect) => send('preview', { tabId: String(tabId), rect }),
    /**
     * The card put away. `instant`: gone at once, not faded out (a tab pressed or
     * dragged).
     *
     * @param {boolean} instant
     */
    hidePreview: (instant) => send('preview-hide', Boolean(instant)),
    /**
     * A tab of the pane right-clicked: its menu, there.
     *
     * @param {string} tabId
     * @param {{ x: number, y: number }} point where, in this view
     */
    openTabMenu: (tabId, point) => send('tab-menu', { tabId: String(tabId), point }),
    /**
     * A tab's sound icon clicked: muted, or heard again.
     *
     * @param {string} tabId
     */
    toggleMute: (tabId) => send('toggle-mute', String(tabId)),
    /**
     * The wheel over a tab's sound icon: its volume `steps` steps up (+) or down (-).
     *
     * @param {string} tabId
     * @param {number} steps
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the icon is in this view (the level is shown in a hint by it)
     */
    stepVolume: (tabId, steps, rect) => send('step-volume', { tabId: String(tabId), steps: Number(steps), rect }),
    /**
     * Hints for buttons (ui/tooltips.js).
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
    // Dragging tabs (ui/tab-drag.js; window/moving.mjs runs the drag).
    /**
     * A tab's drag begun: what the copy that follows the pointer shows, and what's
     * dragged.
     *
     * @param {object} ghost what the copy that follows the pointer shows: {
     *   title, favicon, map, height, radius, width, grab }
     * @param {object} payload what's dragged: { tabId }, with `grab` ({ x, y }):
     *   where on it it's held
     */
    dragStarted: (ghost, payload) => ipcRenderer.send('tabs:drag-start', ghost, payload),
    /**
     * The drag begun here is over, as this page saw it: let go (`released`), or
     * its hold on the pointer lost (the browser carries the drag on while the
     * button's still down).
     *
     * @param {boolean} released
     */
    dragEnded: (released) => ipcRenderer.send('tabs:drag-end', Boolean(released)),
    /**
     * A dragged tab is over this bar (from here, or from elsewhere): where, as it
     * moves, and what kind it is, for the space that opens for it.
     *
     * @param {(x: number, y: number, info: { pinned: boolean, sandboxed: boolean,
     *   split: boolean, tabGroup: boolean }) => void} callback x, y: the pointer,
     *   in this view
     */
    onDragOver: (callback) => ipcRenderer.on('tabs:drag-over', (_event, x, y, info) => callback(x, y, info)),
    /**
     * The dragged tab is no longer over this bar.
     *
     * @param {() => void} callback
     */
    onDragLeave: (callback) => ipcRenderer.on('tabs:drag-leave', () => callback()),
    /**
     * A dragged tab was let go over this bar: the page says where it goes
     * (dropTab).
     *
     * @param {(payload: object, from: { x: number, y: number }) => void} callback
     *   payload: { groupId, tabId, split, tabGroupId, grab }; from: where its copy
     *   was let go, in this view (its top left)
     */
    onDropHere: (callback) => ipcRenderer.on('tabs:drop-here', (_event, payload, from) => callback(payload, from)),
    /**
     * The drag begun here is over, as the browser saw it: cancelled, or let go
     * (`released`) where this page didn't hear it.
     *
     * @param {(released: boolean) => void} callback
     */
    onDragCancel: (callback) => ipcRenderer.on('tabs:drag-cancel', (_event, released) => callback(Boolean(released))),
    /**
     * Where the tab let go here (onDropHere) goes, among this pane's tabs.
     *
     * @param {object} payload as onDropHere gave it
     * @param {{ kind: string, beforeTabId: string|null }} target kind: 'pane';
     *   beforeTabId: the tab it goes in front of (null: at the end)
     */
    dropTab: (payload, target) => ipcRenderer.send('tabs:drop', payload, target),
    /**
     * The tab dropped here is in its place (or back where it was): its copy can
     * go.
     */
    landed: () => ipcRenderer.send('tabs:landed'),
  });
})();
