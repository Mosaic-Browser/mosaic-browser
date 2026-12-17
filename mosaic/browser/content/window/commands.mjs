// @ts-check
/**
 * @file
 * What each command (core/commands.js: the command palette, keyboard
 * shortcuts, menus) does in a window: runCommand(id). Each entry is given the window and
 * the tab in front ({ tab, browser }). And the shortcuts themselves, as
 * Firefox's own are, in place of Firefox's that do something else with the
 * same keys: a few reserved for the browser (a page can't have them:
 * RESERVED), the rest the page's first, as in any browser.
 */
import { BLOCKED_URL, COMMANDS, ERROR_URL, MAC, Mosaic, isPage } from "./common.mjs";

/**
 * Setting `key` switched: on if it was off, off if it was on (`fallback`: what
 * it is while it's never been set).
 *
 * @param {MosaicShell} shell a window's, for its store
 * @param {string} key
 * @param {boolean} fallback
 */
const toggle = (shell, key, fallback) => shell.store.setSetting(key, !shell.store.getSetting(key, fallback));
/**
 * What a command that sets secure DNS to `choice` does (an entry of RUN).
 *
 * @param {string} choice a provider's id (DnsProviders.sys.mjs), or 'off'
 * @returns {() => *}
 */
const secureDns = (choice) => () => Mosaic.settings.setSecureDns(choice);

/**
 * What each command does, by its id (core/commands.sys.mjs has them). Each
 * entry is given the window's Shell and the tab in front ({ tab, browser }:
 * null if there's none).
 *
 * @type {Record<string, (shell: MosaicShell, front: { tab: MosaicTab|null, browser: FirefoxBrowser|null }) => *>}
 */
const RUN = {
  // Tabs
  "new-tab": (shell) => shell.newTab(),
  "close-tab": (shell, { tab }) => tab && shell.askToClose([tab]),
  "close-all-tabs": (shell) => shell.canCloseAll() && shell.closeAllTabs(),
  "reopen-closed-tab": (shell) => shell.reopenClosedTab(),
  // What was closed lately, and saved sessions (sessions.mjs): on the history page.
  "recently-closed": (shell) => shell.openHistoryPage?.("closed"),
  "save-session": (shell) =>
    shell.askToSaveSession().catch((error) => console.error("Mosaic Browser: saving a session", error)),
  sessions: (shell) => shell.openHistoryPage?.("sessions"),
  // Workspaces (workspaces.mjs)
  "new-workspace": (shell) =>
    shell.askForNewWorkspace().catch((error) => console.error("Mosaic Browser: a new workspace", error)),
  "next-workspace": (shell) => shell.cycleWorkspace(1),
  "previous-workspace": (shell) => shell.cycleWorkspace(-1),
  "rename-workspace": (shell) =>
    shell.askToRenameWorkspace().catch((error) => console.error("Mosaic Browser: renaming a workspace", error)),
  "delete-workspace": (shell) =>
    shell.askToDeleteWorkspace().catch((error) => console.error("Mosaic Browser: deleting a workspace", error)),
  "next-tab": (shell) => shell.cycleGroup(1),
  "previous-tab": (shell) => shell.cycleGroup(-1),
  // Ctrl+1 to 8: the strip's first eight entries (a tab, or a split); Ctrl+9
  // its last, as in Chrome.
  ...Object.fromEntries(
    Array.from({ length: 8 }, (_, i) => [`select-tab-${i + 1}`, (shell) => shell.selectStripEntry(i)]),
  ),
  "select-last-tab": (shell) => shell.selectStripEntry(-1),
  // Tools (tools.mjs): a screenshot, reader view, translating, the page's
  // source, the task manager; and bookmarks to and from a file.
  screenshot: (shell, { tab }) => tab && shell.takeScreenshot(tab),
  "reader-view": (shell, { tab }) => tab && shell.toggleReaderView(tab),
  "translate-page": (shell, { tab }) => tab && shell.translatePage(tab),
  "view-source": (shell, { tab }) => tab && shell.viewSource(tab),
  "task-manager": (shell) => shell.openTaskManager(),
  "block-element": (shell, { tab }) => tab && shell.blockElement(tab),
  "video-in-pane": (shell, { tab }) => tab && shell.setVideoInPane(tab, !shell.videoInPane(tab)),
  "export-bookmarks": (shell) => shell.exportBookmarks(),
  "import-bookmarks-file": (shell) => shell.importBookmarksFile(),
  // The page
  back: (_shell, { browser }) => browser?.canGoBack && browser.goBack(),
  forward: (_shell, { browser }) => browser?.canGoForward && browser.goForward(),
  reload: (shell, { tab }) => shell.reloadTab(tab), // (a failed page: tried again where it was)
  // (Past the cache, and any proxy's: all of the page from its site again.)
  "hard-reload": (shell, { tab, browser }) => {
    if (!browser) return undefined;
    const url = shell.urlOf(tab);
    if (isPage(url, ERROR_URL) || isPage(url, BLOCKED_URL)) return shell.reloadTab(tab);
    return browser.reloadWithFlags(
      Ci.nsIWebNavigation.LOAD_FLAGS_BYPASS_PROXY | Ci.nsIWebNavigation.LOAD_FLAGS_BYPASS_CACHE,
    );
  },
  stop: (_shell, { browser }) => browser?.stop(),
  find: (shell) => shell.openFind?.(),
  "find-next": (shell) => shell.findStep?.(true),
  "find-previous": (shell) => shell.findStep?.(false),
  // (In every tab's page, listed: find-all.mjs.)
  "find-in-tabs": (shell) => shell.openFindAll?.("tabs"),
  "find-in-tabs-next": (shell) => shell.stepFound?.(true),
  "find-in-tabs-previous": (shell) => shell.stepFound?.(false),
  "zoom-in": (shell, { tab }) => tab && shell.zoomBy?.(tab, 1),
  "zoom-out": (shell, { tab }) => tab && shell.zoomBy?.(tab, -1),
  "zoom-reset": (shell, { tab }) => tab && shell.zoomTo?.(tab, 1),
  devtools: (shell) => shell.toggleDevTools(),
  print: (shell, { browser }) => browser && shell.window.PrintUtils?.startPrintWindow(browser.browsingContext),
  // (Asked first, as closing the last window is: what's still downloading,
  // say. Firefox's quit alone doesn't ask.)
  quit: () => {
    const cancelled = Cc["@mozilla.org/supports-PRBool;1"].createInstance(Ci.nsISupportsPRBool);
    Services.obs.notifyObservers(cancelled, "quit-application-requested");
    if (!cancelled.data) Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit);
  },
  // The window
  "focus-address": (shell) => shell.focusAddress(),
  "command-palette": (shell) => shell.openPalette?.(),
  "focus-prompt": (shell) => shell.focusPrompt?.(),
  history: (shell) => shell.openHistoryPage?.(),
  downloads: (shell) => shell.openDownloadsPage?.(),
  extensions: (shell) => shell.openExtensionsPage?.(),
  passwords: (shell) => shell.openPasswordsPage?.(),
  addresses: (shell) => shell.openPasswordsPage?.("", "addresses"),
  "payment-methods": (shell) => shell.openPasswordsPage?.("", "cards"),
  import: (shell) => shell.openWelcomePage?.("import"),
  welcome: (shell) => shell.openWelcomePage?.(),
  // The sidebar (sidebar/) and bookmarks (bookmarks.mjs)
  "toggle-sidebar": (shell) => shell.toggleSidebar?.({ focus: true }),
  "bookmark-page": (shell, { tab }) => tab && shell.bookmarkPage?.(tab),
  bookmarks: (shell) => shell.showSidebarPanel?.("bookmarks", { focus: true }),
  settings: (shell) => shell.openSettingsPage?.(),
  "clear-browsing-data": (shell) => shell.openSettingsPage?.("privacy/clear"),
  "toggle-downloads-button": (shell) => shell.pinDownloads?.(!shell.downloadsPinned()),
  // Gaming mode (Gaming.sys.mjs) on by hand, or off.
  "toggle-gaming-mode": () => (Mosaic.gaming.state().on ? Mosaic.gaming.turnOff() : Mosaic.gaming.turnOn()),
  "install-update": () => {},
  // Splits
  "split-right": (shell) => shell.split("row"),
  "split-down": (shell) => shell.split("column"),
  "close-pane": (shell) => shell.askToClosePane(),
  // Sandboxes (modules/Sandboxes.sys.mjs), for the tab in front, as its menu
  // has them.
  "sandbox-tab": (shell, { tab }) =>
    tab &&
    !shell.sandboxOf(tab) &&
    shell.sandboxTab(tab).catch((error) => console.error("Mosaic Browser: sandboxing a tab", error)),
  "private-tab": (shell, { tab }) =>
    tab &&
    !shell.sandboxOf(tab) &&
    shell
      .sandboxTab(tab, { isPrivate: true })
      .catch((error) => console.error("Mosaic Browser: making a tab private", error)),
  "sandbox-beside": (shell, { tab }) => tab && shell.sandboxBeside(tab),
  "private-beside": (shell, { tab }) => tab && shell.sandboxBeside(tab, { isPrivate: true }),
  "tor-beside": (shell, { tab }) => tab && shell.sandboxBeside(tab, { tor: true }),
  "new-tor-circuit": (shell, { tab }) => tab && shell.newTorCircuit(tab),
  // Saved sandboxes (kept-sandboxes.mjs): the tab in front's sandbox saved,
  // or the one it's in renamed or deleted.
  "keep-sandbox": (shell, { tab }) => tab && shell.askToKeepSandbox?.(tab),
  "rename-kept-sandbox": (shell, { tab }) => tab && shell.askToRenameKept?.(tab.gtab.userContextId),
  "delete-kept-sandbox": (shell, { tab }) => tab && shell.askToDeleteKept?.(tab.gtab.userContextId),
  // A new tab (at the end of the strip) in a sandbox of its own: private,
  // private with Tor (modules/Tor.sys.mjs), or not.
  "new-private-tab": (shell) =>
    shell.newTopTab({ userContextId: Mosaic.sandboxes.create({ isPrivate: true }).userContextId }),
  "new-tor-tab": (shell) => shell.newTopTab({ userContextId: Mosaic.sandboxes.create({ tor: true }).userContextId }),
  "new-sandbox-tab": (shell) => shell.newTopTab({ userContextId: Mosaic.sandboxes.create().userContextId }),
  "new-window": (shell) => shell.window.OpenBrowserWindow?.(),
  "new-private-window": (shell) => shell.openKindWindow("private"),
  "new-tor-window": (shell) => shell.openKindWindow("tor"),
  "new-sandbox-window": (shell) => shell.openKindWindow("sandbox"),
  "focus-left": (shell) => shell.focusDirection("left"),
  "focus-right": (shell) => shell.focusDirection("right"),
  "focus-up": (shell) => shell.focusDirection("up"),
  "focus-down": (shell) => shell.focusDirection("down"),
  "equalize-panes": (shell) => {
    const group = shell.activeGroup();
    if (!group) return;
    group.layout.equalize();
    shell.applyLayout();
  },
  "toggle-pane-bar": (shell) => {
    const group = shell.activeGroup();
    return group?.layout.isSplit && shell.toggleSticky?.(group.layout.focusedPaneId);
  },
  // (The strip knows where the split button is, so it opens the picker.)
  "snap-layouts": (shell) =>
    shell.activeGroup() && !shell.activeGroup().layout.isSplit && shell.shellView.webContents.send("shell:open-snap"),
  // Settings, from the palette
  "toggle-scrollable-tabs": (shell) => {
    toggle(shell, "scrollableTabs", false);
    shell.sendState();
  },
  "toggle-bookmarks-bar": (shell) => shell.setBookmarksBar?.(!shell.store.getSetting("bookmarksBar", true)),
  "toggle-search-suggestions": (shell) => toggle(shell, "searchSuggestions", true),
  "toggle-rest-tabs": (shell) => toggle(shell, "restTabs", true),
  "dns-cloudflare-security": secureDns("cloudflare-security"),
  "dns-cloudflare-family": secureDns("cloudflare-family"),
  "dns-adguard": secureDns("adguard"),
  "dns-quad9": secureDns("quad9"),
  "dns-cloudflare": secureDns("cloudflare"),
  "dns-google": secureDns("google"),
  "dns-off": secureDns("off"),
};

// Firefox's own keys that are ours now (each does what our command does,
// or nothing that fits here): turned off, so ours have them.
const FIREFOX_KEYS_OFF = [
  "key_newNavigator",
  "key_newNavigatorTab",
  "printKb",
  "key_undoCloseWindow",
  "key_quitApplication",
  "key_close",
  "key_closeWindow",
  "key_undoCloseTab",
  "focusURLBar",
  "focusURLBar2",
  "key_search",
  "key_search2",
  "key_find",
  "key_findAgain",
  "key_findPrevious",
  "key_findAgain2",
  "key_findPrevious2",
  "key_reload",
  "key_reload2",
  "key_reload_skip_cache",
  "key_reload_skip_cache2",
  "goBackKb",
  "goForwardKb",
  "goBackKb2",
  "goForwardKb2",
  "key_fullZoomEnlarge",
  "key_fullZoomEnlarge2",
  "key_fullZoomEnlarge3",
  "key_fullZoomReduce",
  "key_fullZoomReduce2",
  "key_fullZoomReset",
  "key_fullZoomReset2",
  "key_openDownloads",
  "key_openAddons",
  "key_toggleToolbar",
  "key_privatebrowsing",
  "key_sanitize",
  "key_sanitize_mac",
  "key_selectTab1",
  "key_selectTab2",
  "key_selectTab3",
  "key_selectTab4",
  "key_selectTab5",
  "key_selectTab6",
  "key_selectTab7",
  "key_selectTab8",
  "key_selectLastTab",
  "key_preferencesCmdMac",
  "key_gotoHistory",
  "showAllHistoryKb",
  "viewBookmarksSidebarKb",
  "viewBookmarksSidebarWinKb",
  "key_toggleSidebar",
  "key_stop",
  "key_stop_mac",
  "key_restoreLastClosedTabOrWindowOrSession",
  "key_showAllTabs",
  // (No bookmarks, sidebar or Firefox's own split view here.)
  "addBookmarkAsKb",
  "manBookmarkKb",
  "bookmarkAllTabsKb",
  "viewBookmarksToolbarKb",
  "viewGenaiChatSidebarKb",
  "viewOpenTabsSidebarKb",
  "toggleSidebarKb",
  "key_addTabSplitView",
  "key_separateTabSplitView",
];
// In a pop-up (shell.popup): its page's commands, and new windows, are done
// there; those opening a tab or one of our pages, in the browser's window in
// front (as Chrome does); the rest (its strip's, splits, the sidebar, its
// tab's sandbox) aren't for it.
const POPUP_HERE = new Set([
  "close-tab",
  "back",
  "forward",
  "reload",
  "hard-reload",
  "stop",
  "find",
  "find-next",
  "find-previous",
  "zoom-in",
  "zoom-out",
  "zoom-reset",
  "devtools",
  "print",
  "quit",
  "new-window",
  "new-private-window",
  "new-tor-window",
  "new-sandbox-window",
]);
const POPUP_ELSEWHERE = new Set([
  "new-tab",
  "new-private-tab",
  "new-tor-tab",
  "new-sandbox-tab",
  "reopen-closed-tab",
  "recently-closed",
  "sessions",
  "command-palette",
  "history",
  "downloads",
  "extensions",
  "passwords",
  "addresses",
  "payment-methods",
  "import",
  "welcome",
  "settings",
  "clear-browsing-data",
  "bookmarks",
  "toggle-sidebar",
  "toggle-gaming-mode",
]);
// Those of them for a tab in a sandbox: with no browser's window to open it
// in, done in a new one (never an ordinary tab in its place).
const POPUP_SANDBOX_TABS = new Set(["new-private-tab", "new-tor-tab", "new-sandbox-tab"]);
// Ours that Firefox's devtools have already (F12, Ctrl+Shift+I): left to it.
const LEFT_TO_FIREFOX = new Set(["devtools"]);
// Our keys that are the browser's before the page's (reserved, as Firefox's
// and Chrome's own for these are): those for getting away from a page
// whatever it does with the keyboard (a new tab or window, closing a tab
// and opening it again, the next tab and the one before, quitting),
// answering a site's question, and our own for panes. The rest are the
// page's first: one that takes Ctrl+B for bold, Ctrl+K for a link, Ctrl+F
// for its own search or Ctrl+P for its own printing has them, and ours do
// their thing wherever the page doesn't.
const RESERVED = new Set([
  "new-tab",
  "new-window",
  "new-private-window",
  "close-tab",
  "reopen-closed-tab",
  "next-tab",
  "previous-tab",
  "quit",
  "focus-prompt",
  "split-right",
  "split-down",
  "close-pane",
  "toggle-pane-bar",
  "focus-left",
  "focus-right",
  "focus-up",
  "focus-down",
]);
// ...and a key of a command that isn't: the palette's second, for a site
// that has Ctrl+K itself; and F6, which Firefox moves the keyboard between
// frames with before any key of ours is looked at, unless it's reserved.
const RESERVED_KEYS = new Set(["Ctrl+Shift+P", "F6"]);
// What a page in the sidebar has done to it, with the keyboard in it.
const SIDEBAR_PAGE_COMMANDS = new Set([
  "back",
  "forward",
  "reload",
  "hard-reload",
  "stop",
  "zoom-in",
  "zoom-out",
  "zoom-reset",
  "print",
  "bookmark-page",
]);
// Those for the page a link's peek is over, or for its tab as it is
// (peek.mjs): done with the card up they'd be done unseen under it, so it's
// put away first. Any other (another tab or window, one of our pages, a
// setting) leaves the card with its tab.
const UNDER_PEEK_COMMANDS = new Set([
  "focus-address",
  "find",
  "find-next",
  "find-previous",
  "devtools",
  "screenshot",
  "reader-view",
  "translate-page",
  "block-element",
  "video-in-pane",
  "focus-prompt",
  "new-tor-circuit",
  "sandbox-tab",
  "private-tab",
]);
// How core/commands.js names keys that aren't letters or digits, as XUL keys name them.
/** @type {Record<string, string>} */
const KEYCODES = {
  ArrowLeft: "VK_LEFT",
  ArrowRight: "VK_RIGHT",
  ArrowUp: "VK_UP",
  ArrowDown: "VK_DOWN",
  Tab: "VK_TAB",
  PageUp: "VK_PAGE_UP",
  PageDown: "VK_PAGE_DOWN",
  Delete: "VK_DELETE",
  Home: "VK_HOME",
  End: "VK_END",
  Insert: "VK_INSERT",
  Enter: "VK_RETURN",
  Backspace: "VK_BACK",
  Space: "VK_SPACE",
  F3: "VK_F3",
  F4: "VK_F4",
  F5: "VK_F5",
  F6: "VK_F6",
  NumpadAdd: "VK_ADD",
  NumpadSubtract: "VK_SUBTRACT",
  Numpad0: "VK_NUMPAD0",
};
/** @type {Record<string, string>} */
const CHARS = { Backslash: "\\", Equal: "=", Minus: "-", Comma: ",", BracketLeft: "[", BracketRight: "]" };

/**
 * A shortcut as core/commands.js writes it ("Ctrl+Shift+T"), as a XUL key's
 * attributes: { key | keycode, modifiers }.
 *
 * @param {string} combo
 * @returns {{ key?: string, keycode?: string, modifiers: string }|null} null
 *   for a key that can't be written as one
 */
function xulKey(combo) {
  const parts = combo.split("+");
  let key = parts.pop();
  if (key === "") key = "+"; // ("Ctrl++")
  const modifiers = parts
    .map(
      (m) => /** @type {Record<string, string>} */ ({ Ctrl: "control", Shift: "shift", Alt: "alt", Cmd: "accel" })[m],
    )
    .filter(Boolean)
    .join(",");
  const name =
    /** @type {Record<string, string>} */ ({
      Left: "ArrowLeft",
      Right: "ArrowRight",
      Up: "ArrowUp",
      Down: "ArrowDown",
    })[key] ?? key;
  if (KEYCODES[name]) return { keycode: KEYCODES[name], modifiers };
  if (/^F\d+$/.test(name)) return { keycode: `VK_${name}`, modifiers };
  if (CHARS[name] || name.length === 1) return { key: CHARS[name] ?? name, modifiers };
  if (name === "\\" || name === "=" || name === "-" || name === ",") return { key: name, modifiers };
  return null;
}

/**
 * A XUL key's keys, the same however they're written ("accel" is Ctrl
 * here; a letter in either case): "K|control,shift", "VK_F5|".
 *
 * @param {Element} key a XUL key
 * @returns {string}
 */
function keyIdentity(key) {
  const modifiers = (key.getAttribute("modifiers") ?? "")
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((m) => (m === "accel" ? (MAC ? "meta" : "control") : m))
    .sort()
    .join(",");
  const which = key.getAttribute("keycode") || (key.getAttribute("key") ?? "").toUpperCase();
  return `${which}|${modifiers}`;
}

/**
 * One of Firefox's keys off, as one of ours has its keys (buildKeys puts it
 * back on once none does).
 *
 * @param {*} key a XUL key (an Element); nothing's done for null, or one that's
 *   off already
 */
function clashOff(key) {
  if (!key || key.hasAttribute("disabled")) return;
  key.setAttribute("disabled", "true");
  key.dataset.pbClash = "off";
}

/**
 * The Shell's part for commands and the keyboard: doing a command by its id
 * (runCommand), and the window's shortcuts, ours put in and Firefox's that
 * clash turned off.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Does command `id` in this window, for its focused tab (a page command with
   * the keyboard in the sidebar's site: for that page). In a pop-up, only its
   * page's commands and new windows are done here: one that opens a tab or one
   * of our pages is done in the browser's window in front, or, with none, a new
   * window is opened (a new private, Tor or sandbox tab made in it); the rest
   * do nothing.
   *
   * @param {string} id a command's, as core/commands.sys.mjs has them
   * @returns {*} what the command gave back (from a pop-up with no browser's
   *   window, the window opened); undefined if nothing was done
   */
  runCommand(id) {
    if (this.popup && !POPUP_HERE.has(id)) {
      if (!POPUP_ELSEWHERE.has(id)) return undefined;
      const main = this.mainShell();
      if (main) return main.runCommand(id);
      // (Once Firefox has loaded the window's first page into the tab in
      // front, which would otherwise be the new one; then its own first,
      // blank tab let go: as a window taking a split does, moving.mjs.)
      const win = this.window.OpenBrowserWindow?.();
      if (win && POPUP_SANDBOX_TABS.has(id)) {
        win.pbArrival = (shell) =>
          Promise.resolve(shell.window.delayedStartupPromise).then(() => {
            if (shell.window.closed) return;
            const blank = [...shell.tabs.values()];
            shell.runCommand(id);
            for (const tab of blank) shell.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
          });
      }
      return win;
    }
    // (A page command with the keyboard in the sidebar's site: its page.)
    let tab = (SIDEBAR_PAGE_COMMANDS.has(id) && this.sidebarFocusedTab?.()) || this.focusedTab();
    // (A link's peek up over the tab, peek.mjs: Close tab puts it away; a
    // page command is its page's; one for the page under it puts it away
    // first; any other leaves it with its tab.)
    const peek = this.peek;
    if (peek) {
      if (id === "close-tab") return void this.closePeek({ peek });
      if (SIDEBAR_PAGE_COMMANDS.has(id)) tab = peek.tab;
      else if (UNDER_PEEK_COMMANDS.has(id)) this.closePeek({ peek, refocus: false });
    }
    return RUN[id]?.(this, { tab, browser: tab?.gtab.linkedBrowser ?? null });
  },

  /** As F12 does: Firefox's own key for it (its devtools make it). */
  toggleDevTools() {
    const doc = this.document;
    /** @type {*} */ (
      doc.getElementById("key_toggleToolboxF12") ?? doc.getElementById("key_toggleToolbox")
    )?.doCommand();
  },

  /**
   * Whether the keyboard's in an address bar: the window's, or a pane bar's.
   *
   * @returns {boolean}
   */
  addressHasKeyboard() {
    const views = [this.shellView, ...[...(this.bars?.values() ?? [])].map((bar) => bar.view)];
    return views.some((view) => view?.isFocused() && view.frame.contentDocument?.activeElement?.id === "address");
  },

  /** Our keys (some reserved, a page can't have them: RESERVED), and Firefox's that clash off. */
  installKeys() {
    const doc = this.document;
    for (const id of FIREFOX_KEYS_OFF) doc.getElementById(id)?.setAttribute("disabled", "true");
    this.buildKeys();
    // (Again once Firefox's keys have their letters, which some get from
    // its translations: to find those that clash with ours.)
    doc.l10n?.ready?.then(() => this.buildKeys()).catch(() => {});
    // (Firefox's own Ctrl+Tab switcher: ours cycles the strip instead.)
    try {
      this.window.ctrlTab?.uninit?.();
    } catch {}
    // (Nor does Ctrl+Shift+PageUp/Down move Firefox's tabs: the strip's
    // order is ours. Ctrl+F4 is ours too: close-tab, asking first.)
    const { ShortcutUtils } = ChromeUtils.importESModule("resource://gre/modules/ShortcutUtils.sys.mjs");
    const gBrowser = this.gBrowser;
    const keydown = gBrowser.on_keydown;
    gBrowser.on_keydown = function (/** @type {KeyboardEvent} */ event) {
      const action = ShortcutUtils.getSystemActionForEvent(event);
      if (
        action === ShortcutUtils.MOVE_TAB_BACKWARD ||
        action === ShortcutUtils.MOVE_TAB_FORWARD ||
        action === ShortcutUtils.CLOSE_TAB
      )
        return;
      keydown.call(this, event);
    };
    // (Nor does Firefox's tab box take Ctrl+Tab and Ctrl+PageUp/Down first,
    // stepping through its own tabs, every workspace's: they're our keys'.)
    const tabbox = gBrowser.tabbox;
    if (tabbox) {
      tabbox.handleCtrlTab = false;
      const handle = tabbox.handleEvent;
      tabbox.handleEvent = function (/** @type {Event} */ event) {
        const action = ShortcutUtils.getSystemActionForEvent(event);
        if (
          action === ShortcutUtils.CYCLE_TABS ||
          action === ShortcutUtils.NEXT_TAB ||
          action === ShortcutUtils.PREVIOUS_TAB
        )
          return;
        handle.call(this, event);
      };
    }
  },

  /** The window given back to Firefox (Shell.abandon): its keys as they were. */
  uninstallKeys() {
    const doc = this.document;
    this.window.clearTimeout(this.keysHeldTimer);
    this.keysHeld = false;
    doc.getElementById("pb-keys")?.remove();
    for (const key of /** @type {NodeListOf<HTMLElement>} */ (
      doc.querySelectorAll("key[data-pb-clash], key[data-pb-hold], key[data-pb-tour]")
    )) {
      key.removeAttribute("disabled");
      for (const name of ["pbClash", "pbHold", "pbTour"]) delete key.dataset[name];
    }
    for (const id of FIREFOX_KEYS_OFF) doc.getElementById(id)?.removeAttribute("disabled");
    const gBrowser = this.gBrowser;
    if (Object.hasOwn(gBrowser, "on_keydown")) delete gBrowser.on_keydown;
    const tabbox = gBrowser.tabbox;
    if (tabbox && Object.hasOwn(tabbox, "handleEvent")) {
      delete tabbox.handleEvent;
      tabbox.handleCtrlTab = true;
    }
    try {
      this.window.ctrlTab?.readPref?.();
    } catch {}
  },

  /**
   * Our keys (#pb-keys), as the commands have them now (the user's own,
   * or theirs: core/commands.sys.mjs), made again as they change: Firefox
   * takes a keyset's keys as it's put in the window, so it's put in anew.
   * Firefox's own keys with the same keys are switched off (and on again
   * once they aren't ours). Devtools' keys are Firefox's, unless the user's
   * changed them.
   */
  buildKeys() {
    if (this.abandoned) return;
    const doc = this.document;
    doc.getElementById("pb-keys")?.remove();
    for (const key of /** @type {NodeListOf<HTMLElement>} */ (doc.querySelectorAll("key[data-pb-clash]"))) {
      key.removeAttribute("disabled");
      delete key.dataset.pbClash;
    }
    const keyset = doc.createXULElement("keyset");
    keyset.id = "pb-keys";
    const ours = [];
    for (const command of COMMANDS) {
      const changed = command.keys.join() !== command.defaultKeys.join();
      if (LEFT_TO_FIREFOX.has(command.id) && !changed) continue;
      for (const combo of command.keys) {
        const attrs = xulKey(MAC ? combo : combo);
        if (!attrs) continue;
        const key = doc.createXULElement("key");
        if (attrs.key) key.setAttribute("key", attrs.key);
        if (attrs.keycode) key.setAttribute("keycode", attrs.keycode);
        if (attrs.modifiers) key.setAttribute("modifiers", attrs.modifiers);
        // (Reserved: the browser's, before the page's.)
        if (RESERVED.has(command.id) || RESERVED_KEYS.has(combo)) key.setAttribute("reserved", "true");
        key.dataset.command = command.id;
        key.addEventListener("command", () => this.keyCommand(command, combo));
        keyset.appendChild(key);
        ours.push(keyIdentity(key));
      }
      if (LEFT_TO_FIREFOX.has(command.id)) {
        for (const id of ["key_toggleToolbox", "key_toggleToolboxF12"]) clashOff(doc.getElementById(id));
      }
    }
    for (const key of doc.querySelectorAll("keyset:not(#pb-keys) key")) {
      if (ours.includes(keyIdentity(key))) clashOff(key);
    }
    (doc.getElementById("mainKeyset") ?? doc.documentElement).after(keyset);
    // (Held off, or the welcome tour in front: so are the new ones.)
    if (this.keysHeld) this.holdKeys(true);
    if (this.keysOffForTour) {
      for (const key of /** @type {Iterable<HTMLElement>} */ (/** @type {*} */ (keyset.children))) {
        key.setAttribute("disabled", "true");
        key.dataset.pbTour = "off";
      }
    }
  },

  /**
   * Every key in the window held off (`on`), while the settings page takes
   * the keys pressed for a shortcut, so none of them does anything; at
   * most `longest` ms.
   *
   * @param {boolean} on false: those held off are back on
   * @param {number} [longest=2 * 60 * 1000] ms
   * @returns {{ ok: boolean }} always { ok: true }
   */
  holdKeys(on, longest = 2 * 60 * 1000) {
    this.window.clearTimeout(this.keysHeldTimer);
    this.keysHeld = on;
    for (const key of /** @type {NodeListOf<HTMLElement>} */ (this.document.querySelectorAll("key"))) {
      if (on && !key.hasAttribute("disabled")) {
        key.setAttribute("disabled", "true");
        key.dataset.pbHold = "off";
      } else if (!on && key.dataset.pbHold) {
        key.removeAttribute("disabled");
        delete key.dataset.pbHold;
      }
    }
    if (on) this.keysHeldTimer = this.window.setTimeout(() => this.holdKeys(false), longest);
    return { ok: true };
  },

  /**
   * One of our keys pressed (`combo`, of `command`'s): the command done. Not
   * while the welcome tour's in front; nor a find step while the find bar's
   * closed, or one through what's found in the tabs with nothing found (the
   * key's the page's then); and F6 in an address bar puts the
   * keyboard back in the page.
   *
   * @param {(typeof COMMANDS)[number]} command
   * @param {string} [combo=""] as core/commands.sys.mjs writes it ("Ctrl+L")
   */
  keyCommand(command, combo = "") {
    // (None while the welcome tour's in front.)
    if (this.touringNow?.()) return;
    // F3 and Ctrl+G step through matches only while the find bar is open;
    // otherwise they're the page's.
    if ((command.id === "find-next" || command.id === "find-previous") && !this.findIsOpen?.()) return;
    // (And F4, Shift+F4 only once something's been found in the tabs.)
    if ((command.id === "find-in-tabs-next" || command.id === "find-in-tabs-previous") && !this.hasFound?.()) return;
    // F6 (a key with no Ctrl or Alt) in an address bar: back to the page, as
    // in other browsers and apps, so pressed again and again it goes between
    // the two. (Ctrl+L there selects the address again.)
    if (command.id === "focus-address" && !/(^|\+)(Ctrl|Alt|Cmd)\+/.test(combo) && this.addressHasKeyboard())
      return this.focusPage();
    // Esc first cancels a tab drag (moving.mjs) and the like.
    this.runCommand(command.id);
  },
};
