// @ts-check
/**
 * @file
 * A window's Shell: the messages from our pages. What the strip and toolbar's
 * view asks for (handleShellMessage), what any other view sends, passed to the
 * part it's for (handleViewMessage), and what the palette asks and waits for.
 */

import { isRect } from "../common.mjs";

// What a pop-up's strip and toolbar ask for (ui/shell.js shows it no more):
// the window's buttons, moving it by its tab, the page's commands (back,
// forward, reload: runCommand has which), its site, pop-ups and zoom, its
// tab's sound, and hints.
const POPUP_CHANNELS = new Set([
  "shell:command",
  "shell:focus-page",
  "shell:slide-frame",
  "shell:activate-group",
  "shell:site-info",
  "shell:blocked-popups",
  "shell:zoom-menu",
  "shell:handle",
  "shell:move-window",
  "shell:window",
  "shell:toggle-mute",
  "shell:step-volume",
  "ui:tip",
  "ui:tip-hide",
]);

/**
 * Messages from our views, a part of a window's Shell: its methods, added to
 * the Shell's own (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Messages from our pages ----------------------------------------------

  /**
   * From the tab strip and toolbar (ui/shell.js, through ui/bridge/shell.js).
   *
   * @param {string} channel
   * @param {Array<*>} args what was sent with it
   * @returns {*} whatever the channel's handler gives back; nothing waits for
   *   it
   */
  handleShellMessage(channel, args) {
    // (The welcome tour in front: only what it leaves of the window's.)
    if (this.touringAllows && !this.touringAllows(channel)) return undefined;
    // (A pop-up's: only what its strip and toolbar have.)
    if (this.popup && !POPUP_CHANNELS.has(channel)) return undefined;
    const [a, b] = args;
    switch (channel) {
      case "shell:command":
        return this.runCommand(String(a));
      // (Esc in the address bar with nothing typed: back to the page.)
      case "shell:focus-page":
        return this.focusPage();
      // (The toolbar's menu button: the palette, under it.)
      case "shell:open-menu":
        return isRect(a) && this.openPalette?.({ anchor: a });
      // The sidebar: its button, and the pointer resting at the window's side.
      case "shell:sidebar":
        return this.toggleSidebar?.();
      case "shell:sidebar-peek":
        return this.peekSidebar?.();
      // The address bar's star (`a`: where it is).
      case "shell:bookmarks-bar":
        return this.handleBookmarksBar?.(String(a), b);
      case "shell:bookmark":
        return this.bookmarkPage?.(
          this.focusedTab(),
          isRect(a) ? { x: a.x + a.width / 2, y: a.y + a.height + 6 } : null,
        );
      case "shell:slide-frame":
        return this.slideStep();
      case "shell:navigate":
        return this.navigate(String(a));
      case "shell:new-top-tab":
        return this.newTopTab();
      case "shell:activate-group":
        return this.activateGroup(String(a));
      case "shell:spring":
        return this.springTo?.(String(a));
      case "shell:close-group":
        return this.closeFromUi(() => this.askToCloseGroup(String(a)));
      case "shell:focus-pane":
        return this.focusPane(String(a));
      case "shell:set-ratio":
        return this.setRatio(String(a), Number(b));
      case "shell:engine-menu":
        return this.openEngineMenu?.(this.shellView, a, String(b ?? ""));
      case "shell:site-info":
        return this.openSiteInfo?.(this.shellView, a);
      case "shell:blocked-popups":
        return this.openBlockedPopups?.(this.shellView, a);
      case "shell:zoom-menu":
        return this.openZoomMenu?.(this.shellView, a);
      case "shell:workspace-menu":
        return this.openWorkspaceMenu?.(this.shellView, a);
      case "shell:profile-menu":
        return this.openProfileMenu?.(this.shellView, a);
      // The media button: every tab with sound, under it (../media.mjs).
      case "shell:media-menu":
        return this.openMediaMenu?.(this.shellView, a);
      case "shell:media-button-menu":
        return this.openMediaButtonMenu?.(this.shellView, a);
      // The AI agents' button, while one's at it: what they did, under it (../agents.mjs).
      case "shell:agents-menu":
        return this.openAgentsMenu?.(this.shellView, a);
      // The gaming button, while gaming mode's on: what it's doing, under it (../gaming.mjs).
      case "shell:gaming-menu":
        return this.openGamingMenu?.(this.shellView, a);
      case "shell:gaming-button-menu":
        return this.openGamingButtonMenu?.(this.shellView, a);
      // The screenshot button (../tools.mjs): a screenshot of the page in front, or its menu.
      case "shell:screenshot": {
        const tab = this.focusedTab();
        return tab && this.takeScreenshot?.(tab);
      }
      case "shell:screenshot-menu":
        return this.openScreenshotButtonMenu?.(this.shellView, a);
      case "shell:reader": {
        const tab = this.focusedTab();
        return tab && this.toggleReaderView?.(tab);
      }
      case "shell:translate-menu":
        return this.openTranslateMenu?.(this.shellView, a);
      case "shell:open-downloads":
        return this.openDownloads?.(this.shellView, a);
      case "shell:downloads-button-menu":
        return this.openDownloadsButtonMenu?.(this.shellView, a);
      // Extensions: the extensions button's list, and a pinned one's button
      // pressed (`b`: where; the middle button: 1) or right-clicked.
      case "shell:open-extensions":
        return this.openExtensions?.(this.shellView, a);
      case "shell:run-extension":
        return this.runExtensionIn?.(this.shellView, a, b, args[2]);
      case "shell:extension-menu":
        return this.openExtensionMenuIn?.(this.shellView, a, b);
      case "shell:button-order":
        return this.setButtonOrder?.("toolbar", a);
      case "shell:suggest":
        return this.suggest?.(this.shellView, String(a ?? ""), b, args[2] === true);
      case "shell:suggest-select":
        return this.selectSuggestion?.(this.shellView, Number(a));
      case "shell:type":
        return this.typeIntoHome(String(a ?? "").slice(0, 100));
      case "shell:snap-picker":
        return this.openSnapPicker?.(a);
      case "shell:preview":
        return this.showPreview?.({ groupId: String(a) }, b);
      case "shell:preview-hide":
        return this.hidePreview?.({ asked: true, instant: a === true });
      case "shell:handle":
        return this.setHandle(a);
      case "shell:move-window":
        return this.moveFromHandle?.();
      case "shell:window":
        return this.windowControl(String(a));
      case "shell:tab-menu":
        return this.openTabMenu?.({ groupId: String(a) }, b);
      case "shell:toggle-mute":
        return this.toggleMute?.({ groupId: String(a) });
      case "shell:step-volume":
        return this.stepVolume?.({ groupId: String(a) }, b, args[2], this.shellView);
      case "ui:tip":
        return this.showTip?.(this.shellView, a, b, args[2]);
      case "ui:tip-hide":
        return this.hideTip?.(this.shellView);
      case "tabs:drag-start":
      case "tabs:drag-end":
      case "tabs:drop":
      case "tabs:landed":
        return this.handleDragMessage?.(this.shellView, channel, args);
      case "tab-groups:toggle":
      case "tab-groups:menu":
      case "tab-groups:edit":
        return this.handleTabGroupMessage?.(this.shellView, channel, args);
    }
    return undefined;
  },

  /**
   * From one of the views over the pages (each through its own part of the bridge).
   *
   * @param {UiView} view the view it's from
   * @param {string} channel
   * @param {Array<*>} args what was sent with it
   * @returns {*} whatever the channel's handler gives back; nothing waits for
   *   it
   */
  handleViewMessage(view, channel, args) {
    const [a, b, c] = args;
    switch (channel) {
      case "ui:tip":
        return this.showTip?.(view, a, b, c);
      case "ui:tip-hide":
        return this.hideTip?.(view);
      case "tip":
        return view === this.tooltipView && a === "size" && this.placeTip?.(b);
      case "suggest":
        return view === this.suggestView && this.handleSuggestMessage?.(String(a), b);
      case "palette:run":
        return view === this.overlay && this.runPaletteItem?.(a);
      case "palette:close":
        return view === this.overlay && this.closePalette?.({ refocus: "back" });
      case "palette:full-screen":
        return view === this.overlay && this.paletteFullScreen?.();
      case "pane":
        return this.handlePaneMessage?.(view, String(a), b);
      case "preview":
        return view === this.previewView && this.handlePreviewMessage?.(String(a), b);
      case "snap":
        return view === this.snapView && this.handleSnapMessage?.(String(a), b);
      case "find":
        return view === this.findView && this.handleFindMessage?.(String(a), b);
      case "prompt":
        return view === this.promptView && this.handlePromptMessage?.(String(a), b);
      case "menu":
        return view === this.menuView && this.handleMenuMessage?.(String(a), b);
      case "tabs:drag-start":
      case "tabs:drag-end":
      case "tabs:drop":
      case "tabs:landed":
        return this.handleDragMessage?.(view, channel, args);
    }
    return undefined;
  },

  /**
   * What the palette asks and waits for: what matches what's typed
   * ('palette:query'; 'palette:find': in the tabs' pages, as the find
   * list), and the zoom after a step in or out ('palette:zoom').
   * Null for anything else.
   *
   * @param {string} channel
   * @param {Array<*>} args what was sent with it
   * @returns {Promise<object[]|object|null>|object[]|number|null} the matches
   *   (the find list's: { items, summary }); or the zoom, in percent
   */
  answerOverlay(channel, args) {
    if (channel === "palette:query") return this.queryPalette?.(String(args[0] ?? "")) ?? [];
    // (As the list of what's found in all open tabs: ../find-all.mjs.)
    if (channel === "palette:find") return this.queryFindAll?.(String(args[0] ?? ""), String(args[1] ?? "")) ?? null;
    if (channel === "palette:zoom") return this.paletteZoom?.(Math.sign(Number(args[0]) || 0)) ?? 100;
    return null;
  },

  /**
   * The lone tab's width, so a window move can tell it was started on the tab.
   *
   * @param {number} width px (kept within 0 and 1000)
   */
  setHandle(width) {
    this.handleWidth = Math.max(0, Math.min(1000, Number(width) || 0));
  },
};
