// @ts-check
/**
 * @file
 * What the tab strip and toolbar (ui/shell.*) is given to talk to its window, through the bridge (bridge.js).
 */
const shellApi = (() => {
  // The API the shell UI uses to talk to the browser. A Gecko build would
  // provide the same `window.shell` API so the UI can be shared.
  const { contextBridge, ipcRenderer, process } = window.__bridge;
  return contextBridge.exposeInMainWorld('shell', {
    platform: process.platform,
    /** Whether the system carries a dragged tab (Native.sys.mjs: systemDrags; ui/tab-drag.js). */
    systemDrags: ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs').Native.systemDrags,
    /**
     * The window's state, whenever it changes: everything the strip and toolbar
     * show (the strip's entries, the page in front, the panes and their dividers,
     * the buttons).
     *
     * @param {(state: WindowViewState) => void} callback
     *   (window/shell/state.mjs: sendState)
     */
    onState: (callback) => ipcRenderer.on('shell:state', (_event, state) => callback(state)),
    /**
     * Something for screen readers to say (a site's question, say).
     *
     * @param {(text: string) => void} callback
     */
    onAnnounce: (callback) => ipcRenderer.on('shell:announce', (_event, text) => callback(String(text))),
    /**
     * The pages sliding over the toolbar or off it: asked for a step on each
     * frame while it lasts, and told where each step put them ({ slide, pageRadius }).
     *
     * @param {(on: boolean) => void} callback on: steps are wanted, from now
     *   (false: no more)
     */
    onSlideFrames: (callback) => ipcRenderer.on('shell:slide-frames', (_event, on) => callback(on)),
    /**
     * A frame of this page's, while the pages slide: the window moves them a
     * step, and says where it put them (onSlide).
     */
    slideFrame: () => ipcRenderer.send('shell:slide-frame'),
    /**
     * Where a step of the slide put the pages.
     *
     * @param {(step: SlideStep) => void} callback
     */
    onSlide: (callback) => ipcRenderer.on('shell:slide', (_event, step) => callback(step)),
    /**
     * With text typed elsewhere to carry on with there (or ''), or with
     * `replace`, to hold.
     *
     * @param {(typed: string, replace: boolean) => void} callback
     */
    onFocusAddress: (callback) =>
      ipcRenderer.on('shell:focus-address', (_event, typed, replace) =>
        callback(String(typed ?? ''), Boolean(replace)),
      ),
    /**
     * The snap layouts picker asked for from the keyboard (its command): the
     * strip, which knows where the split button is, opens it (openSnapPicker).
     *
     * @param {() => void} callback
     */
    onOpenSnap: (callback) => ipcRenderer.on('shell:open-snap', () => callback()),
    /**
     * The window buttons: 'minimize', 'maximize' (or restore) and 'close'.
     *
     * @param {string} action
     */
    windowControl: (action) => ipcRenderer.send('shell:window', String(action)),
    /**
     * How the window is, as it changes: maximized, in front (`active`), full
     * screen.
     *
     * @param {(state: { maximized: boolean, active: boolean, fullscreen: boolean
     *   }) => void} callback
     */
    onWindowState: (callback) => ipcRenderer.on('shell:window-state', (_event, state) => callback(state)),
    /**
     * Whether a right-click menu is open over the window.
     *
     * @param {(open: boolean) => void} callback
     */
    onMenuOpen: (callback) => ipcRenderer.on('shell:menu-open', (_event, open) => callback(Boolean(open))),
    /**
     * The browser hid the tab preview itself (for a menu, a window move...).
     *
     * @param {() => void} callback
     */
    onPreviewCancel: (callback) => ipcRenderer.on('shell:preview-cancel', () => callback()),
    /**
     * The snap layouts picker opened over the window (only for a tab that isn't
     * split). `anchors`: the buttons it opens from, which stay under it and are
     * passed its presses.
     *
     * @param {{ command: string, rect: { x: number, y: number, width: number,
     *   height: number }, keyboard?: boolean }[]} anchors
     *   command: the button's; rect: where it is in this view ({ x, y, width,
     *   height }); keyboard: opened from the keyboard, which the picker takes
     */
    openSnapPicker: (anchors) => ipcRenderer.send('shell:snap-picker', anchors),
    /**
     * The pointer rests on an entry of the strip: its card (a picture of its
     * page, its memory) shown below it.
     *
     * @param {string} groupId the entry's id
     * @param {{ x: number, y: number, width: number, height: number }} anchor
     *   where the tab is in this view, as far down as it takes the pointer
     */
    showPreview: (groupId, anchor) => ipcRenderer.send('shell:preview', String(groupId), anchor),
    /**
     * The card put away. `instant`: gone at once, not faded out (a tab pressed or
     * dragged).
     *
     * @param {boolean} instant
     */
    hidePreview: (instant) => ipcRenderer.send('shell:preview-hide', Boolean(instant)),
    /**
     * An entry of the strip right-clicked: its menu, there.
     *
     * @param {string} groupId the entry's id
     * @param {{ x: number, y: number }} point where, in this view
     */
    openTabMenu: (groupId, point) => ipcRenderer.send('shell:tab-menu', String(groupId), point),
    /**
     * An entry's sound icon clicked: muted, or heard again.
     *
     * @param {string} groupId the entry's id
     */
    toggleMute: (groupId) => ipcRenderer.send('shell:toggle-mute', String(groupId)),
    /**
     * The wheel over a tab's sound icon: its volume `steps` steps up (+) or down (-).
     *
     * @param {string} groupId the entry's id
     * @param {number} steps
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the icon is in this view (the level is shown in a hint by it)
     */
    stepVolume: (groupId, steps, rect) => ipcRenderer.send('shell:step-volume', String(groupId), Number(steps), rect),
    // Dragging tabs (ui/tab-drag.js; window/moving.mjs runs the drag).
    /**
     * How wide the strip's lone tab is, so a press on it is known to start a move
     * of the window.
     *
     * @param {number} width px: the lone tab's width, by which a window move is
     *   told to have started on it; 0: there's no lone tab
     */
    setHandle: (width) => ipcRenderer.send('shell:handle', Number(width)),
    /**
     * Whether the system carries the lone tab, for another window to take, rather
     * than the window moving with it (window/moving.mjs: carriesLoneTab). Asked of
     * the window there and then: a drag that begins can't wait for an answer.
     *
     * @returns {boolean}
     */
    carriesLoneTab: () => Boolean(window.browsingContext.topChromeWindow?.pbShell?.carriesLoneTab?.()),
    /** The lone tab is being dragged: the window moves (by Windows, from the press). */
    moveWindow: () => ipcRenderer.send('shell:move-window'),
    /**
     * A drag has begun here, of a tab, a split or a tab group: the browser runs
     * it from now, a copy of the tab following the pointer.
     *
     * @param {DrawnTab} ghost what the copy shows
     * @param {DragPayload} payload what's dragged: { groupId, tabId }, a split's
     *   { groupId, split: true } or a tab group's { tabGroupId, groupId }; with
     *   `grab` ({ x, y }): where on it it's held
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
     * A dragged tab is over the strip (from here, or from another window): where,
     * as it moves, and what kind it is, for the space that opens for it.
     *
     * @param {(x: number, y: number, info: DragInfo) => void} callback x, y: the
     *   pointer, in this view
     */
    onDragOver: (callback) => ipcRenderer.on('tabs:drag-over', (_event, x, y, info) => callback(x, y, info)),
    /**
     * The dragged tab is no longer over the strip.
     *
     * @param {() => void} callback
     */
    onDragLeave: (callback) => ipcRenderer.on('tabs:drag-leave', () => callback()),
    /**
     * A dragged tab was let go over the strip: the page says where it goes
     * (dropTab).
     *
     * @param {(payload: DragPayload, from: { x: number, y: number }) => void}
     *   callback from: where its copy was let go, in this view (its top left)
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
     * Where the tab let go here (onDropHere) goes: into the strip, or into a
     * split it was held on.
     *
     * @param {DragPayload|{ link: boolean }} payload as onDropHere gave it; a link
     *   let go there (the browser reads it itself): { link: true }
     * @param {DropAnswer} target { kind: 'strip', beforeGroupId, tabGroup } (before
     *   that entry, or at the end; into that tab group, or none), or { kind:
     *   'split', groupId } (into that split's focused pane)
     */
    dropTab: (payload, target) => ipcRenderer.send('tabs:drop', payload, target),
    /**
     * A dragged tab held on a split's entry: show that split, so the tab can go
     * into one of its panes.
     *
     * @param {string} groupId the split's entry
     */
    springTo: (groupId) => ipcRenderer.send('shell:spring', String(groupId)),
    /**
     * The tab dropped here is in its place (or back where it was): its copy can
     * go.
     */
    landed: () => ipcRenderer.send('tabs:landed'),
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
    /**
     * Enter in the address bar: the tab in front goes to `input`, an address or
     * something to search for.
     *
     * @param {string} input
     */
    navigate: (input) => ipcRenderer.send('shell:navigate', String(input)),
    /**
     * The address bar's engine button (`rect`: where it is; `text`: what's
     * typed, which carries on after), and suggestions as it's typed in: asked
     * for (empty text puts them away), sent back ([] once they're put away),
     * and which is picked.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect
     * @param {string} text
     */
    openEngineMenu: (rect, text) => ipcRenderer.send('shell:engine-menu', rect, String(text ?? '')),
    /**
     * The site button (how safe the connection is), and the blocked pop-ups
     * button, each opening a menu under itself (`rect`).
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openSiteInfo: (rect) => ipcRenderer.send('shell:site-info', rect),
    /**
     * The blocked pop-ups button: its menu (the pop-ups the page wasn't allowed
     * to open, offered), under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openBlockedPopups: (rect) => ipcRenderer.send('shell:blocked-popups', rect),
    /**
     * The zoom chip (there while a page isn't at 100%): its menu, under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the chip is in this view
     */
    openZoomMenu: (rect) => ipcRenderer.send('shell:zoom-menu', rect),
    /**
     * The strip's workspace button: its menu (the window's workspaces, a new one,
     * renaming and deleting), under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openWorkspaceMenu: (rect) => ipcRenderer.send('shell:workspace-menu', rect),
    /**
     * A tab group's label (window/tab-groups.mjs): folded or unfolded, its
     * menu under it (`rect`), and a new one's name asked under it.
     *
     * @param {string} id the tab group's
     */
    toggleTabGroup: (id) => ipcRenderer.send('tab-groups:toggle', String(id)),
    /**
     * A tab group's label right-clicked: its menu, under it.
     *
     * @param {string} id the tab group's
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   its label is in this view
     */
    openTabGroupMenu: (id, rect) => ipcRenderer.send('tab-groups:menu', String(id), rect),
    /**
     * A tab group just made has its label drawn, in its place: its name and
     * colour are asked under it.
     *
     * @param {string} id the tab group's
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   its label is in this view
     */
    editTabGroup: (id, rect) => ipcRenderer.send('tab-groups:edit', String(id), rect),
    /**
     * The profile button's menu, under it (`rect`).
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openProfileMenu: (rect) => ipcRenderer.send('shell:profile-menu', rect),
    /**
     * The media button's list, under it (`rect`): every tab with sound.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openMediaMenu: (rect) => ipcRenderer.send('shell:media-menu', rect),
    /**
     * The media button right-clicked: its menu (to the sidebar, or out of the
     * toolbar), under it (`rect`).
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openMediaButtonMenu: (rect) => ipcRenderer.send('shell:media-button-menu', rect),
    /**
     * The AI agents' button's menu, under it (`rect`): what they did, and
     * pausing them (window/agents.mjs).
     *
     * @param {Rect} rect
     */
    openAgentsMenu: (rect) => ipcRenderer.send('shell:agents-menu', rect),
    /**
     * The gaming button's menu, under it (`rect`): what gaming mode's doing,
     * and the browser's readings.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openGamingMenu: (rect) => ipcRenderer.send('shell:gaming-menu', rect),
    /**
     * The gaming button right-clicked: its menu (to the sidebar, or out of the
     * strip), under it (`rect`).
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openGamingButtonMenu: (rect) => ipcRenderer.send('shell:gaming-button-menu', rect),
    /** Reader view's button (in, or out), and translating's (its menu, under it). */
    toggleReader: () => ipcRenderer.send('shell:reader'),
    /**
     * The translate button: its menu, under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openTranslateMenu: (rect) => ipcRenderer.send('shell:translate-menu', rect),
    /**
     * The address bar's star (where it is), the sidebar's button, and the
     * pointer resting at the window's side the sidebar opens from.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the star is in this view
     */
    bookmark: (rect) => ipcRenderer.send('shell:bookmark', rect),
    /** The screenshot button (in the toolbar, or at the address bar's end): a screenshot of the page in front. */
    takeScreenshot: () => ipcRenderer.send('shell:screenshot'),
    /**
     * The screenshot button right-clicked: its menu (to the other place, or away), under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    screenshotMenu: (rect) => ipcRenderer.send('shell:screenshot-menu', rect),
    /**
     * The bookmarks bar (ui/bookmarks-bar.js): what's on it, as it changes;
     * and what's done there (`type`: 'open', 'folder', 'other', 'more', 'menu',
     * 'bar-menu', 'move'; `arg`: which, and where).
     *
     * @param {(shown: BookmarksBarShown) => void} callback
     */
    onBookmarksBar: (callback) => ipcRenderer.on('shell:bookmarks-bar', (_event, shown) => callback(shown)),
    /**
     * Something done on the bookmarks bar (as onBookmarksBar's comment says):
     * `type` what, `arg` which and where.
     *
     * @param {string} type 'open', 'folder', 'other', 'more', 'menu', 'bar-menu'
     *   or 'move'
     * @param {object} arg by `type`: { guid, where }, { guid, rect }, { rect }, {
     *   guids, rect }, { guid, point }, { point }, { guid, before } or { guid, into
     *   }
     */
    bookmarksBar: (type, arg) => ipcRenderer.send('shell:bookmarks-bar', String(type), arg),
    /**
     * The sidebar's button: its icons out beside the page (and its panel, if
     * that's pinned), or all of it away.
     */
    toggleSidebar: () => ipcRenderer.send('shell:sidebar'),
    /**
     * The pointer rests at the window's side the sidebar opens from: its icons
     * out over the page, until the pointer leaves them.
     */
    peekSidebar: () => ipcRenderer.send('shell:sidebar-peek'),
    /**
     * Downloads: the toolbar's button opens the latest under it (`rect`; a
     * right-click, whether it's always there), and is told how they're doing
     * as they come ({ count, active, progress, attention }).
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openDownloads: (rect) => ipcRenderer.send('shell:open-downloads', rect),
    /**
     * The downloads button right-clicked: its menu (whether it's always there),
     * under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openDownloadsButtonMenu: (rect) => ipcRenderer.send('shell:downloads-button-menu', rect),
    /**
     * How the downloads are doing, as they come, for the button.
     *
     * @param {(summary: DownloadsSummary) => void} callback
     */
    onDownloads: (callback) => ipcRenderer.on('shell:downloads', (_event, summary) => callback(summary)),
    /**
     * Extensions: the extensions button's list, under it (`rect`); a pinned
     * one's button pressed (`button`: 0, or 1 for the middle one) or
     * right-clicked; and told how those pinned look as they change.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openExtensions: (rect) => ipcRenderer.send('shell:open-extensions', rect),
    /**
     * A pinned extension's button pressed, for the tab in front: what the
     * extension does on a click (its popup, hung from the button, say).
     *
     * @param {string} id the extension's
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   its button is in this view
     * @param {number} [button=0] 1: the middle button
     */
    runExtension: (id, rect, button = 0) =>
      ipcRenderer.send('shell:run-extension', String(id), rect, Number(button) || 0),
    /**
     * A pinned extension's button right-clicked: its menu, under it.
     *
     * @param {string} id the extension's
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   its button is in this view
     */
    openExtensionMenu: (id, rect) => ipcRenderer.send('shell:extension-menu', String(id), rect),
    /**
     * The pinned extensions' buttons, as they change: which there are, where each
     * is pinned and how it looks for the tab in front.
     *
     * @param {(state: { pinned: PinnedExtension[] }) => void} callback pinned:
     *   each with how its button looks
     */
    onExtensions: (callback) => ipcRenderer.on('shell:extensions', (_event, state) => callback(state)),
    /**
     * The buttons beside the address bar, dragged into another order (their ids).
     *
     * @param {string[]} order
     */
    setButtonOrder: (order) => ipcRenderer.send('shell:button-order', Array.isArray(order) ? order.map(String) : []),
    /**
     * (`complete`: what's typed is to be completed too, the answer coming to onCompletion: { typed, value, url }.)
     *
     * @param {string} text
     * @param {{ x: number, y: number, width: number, height: number }} [rect]
     *   where the address bar is in this view (not needed to put them away)
     * @param {boolean} [complete=false]
     */
    suggest: (text, rect, complete = false) =>
      ipcRenderer.send('shell:suggest', String(text ?? ''), rect, Boolean(complete)),
    /**
     * What the text typed is completed with (asked with suggest's `complete`).
     *
     * @param {(completion: AddressCompletion) => void} callback
     */
    onCompletion: (callback) => ipcRenderer.on('shell:completion', (_event, completion) => callback(completion)),
    /**
     * The suggestions shown now, for the arrow keys to pick among ([] once
     * they're put away; `instant`: without shrinking back).
     *
     * @param {(items: Suggestion[], instant: boolean) => void} callback
     */
    onSuggestions: (callback) =>
      ipcRenderer.on('shell:suggestions', (_event, items, instant) => callback(items, Boolean(instant))),
    /**
     * Which suggestion the arrow keys picked, to show as picked.
     *
     * @param {number} index from 0 (what was typed)
     */
    suggestSelect: (index) => ipcRenderer.send('shell:suggest-select', Number(index)),
    /**
     * A key typed here with nothing to type it in: the address bar takes it
     * while a new tab page is showing.
     *
     * @param {string} text the key's character
     */
    typeIntoHome: (text) => ipcRenderer.send('shell:type', String(text)),
    /**
     * A command of the browser's run (window/commands.mjs): 'back', 'reload',
     * 'split-right'...
     *
     * @param {string} id the command's
     */
    command: (id) => ipcRenderer.send('shell:command', String(id)),
    /** Esc in the address bar with nothing typed: back to the page. */
    focusPage: () => ipcRenderer.send('shell:focus-page'),
    /**
     * The toolbar's menu button: the command palette, as a menu, under it.
     *
     * @param {{ x: number, y: number, width: number, height: number }} rect where
     *   the button is in this view
     */
    openMenu: (rect) => ipcRenderer.send('shell:open-menu', rect),
    /** The strip's + button: a new tab, at the end of the strip. */
    newTopTab: () => ipcRenderer.send('shell:new-top-tab'),
    /**
     * An entry of the strip clicked: shown, in front.
     *
     * @param {string} id the entry's
     */
    activateGroup: (id) => ipcRenderer.send('shell:activate-group', String(id)),
    /**
     * An entry of the strip closed (its close button, a middle click, Delete),
     * every tab of a split's (a page with unsaved work asks first).
     *
     * @param {string} id the entry's
     */
    closeGroup: (id) => ipcRenderer.send('shell:close-group', String(id)),
    /**
     * A pane's outline pressed: that pane is the focused one, with the keyboard.
     *
     * @param {string} id the pane's
     */
    focusPane: (id) => ipcRenderer.send('shell:focus-pane', String(id)),
    /**
     * A divider dragged (or double-clicked, for halves): how much of the split
     * its first side has.
     *
     * @param {string} splitId the divider's split
     * @param {number} ratio the first side's share, 0 to 1 (kept where both sides
     *   have their least size, if they can)
     */
    setRatio: (splitId, ratio) => ipcRenderer.send('shell:set-ratio', String(splitId), Number(ratio)),
  });
})();
