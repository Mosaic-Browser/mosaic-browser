// @ts-check
/**
 * @file
 * Right-click menus (tabs, pages, our address fields, the tab strip) and what
 * they do, drawn by our menu view (ui/menu.*). A page's menu is Firefox's own context menu's
 * subject (what's under the pointer: a link, a picture, text...), worked
 * out by Firefox as ever (nsContextMenu), shown as ours instead of its XUL
 * menu; what's chosen in it is done by that same nsContextMenu.
 */
import {
  withKeyLabels,
  STRIP_HEIGHT,
  isPoint,
  openable,
  copyText,
  emailAddress,
  readClipboardText,
  searchUrl,
  t,
  Mosaic,
} from "./common.mjs";

const { pageMenuItems, fieldMenuItems, stripMenuItems, newTabMenuItems, SPLIT_SIDES } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/core/context-menu.sys.mjs",
);
const { Native } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Native.sys.mjs");
const { PictureInPicture } = ChromeUtils.importESModule(
  "moz-src:///toolkit/components/pictureinpicture/PictureInPicture.sys.mjs",
);

const { languageName } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Spelling.sys.mjs");

const PIP_PREF = "media.videocontrols.picture-in-picture.enabled";

/**
 * Spell check in a page's text box (Firefox's spellInfo for it), as its
 * menu offers it: on or off there, its languages by name, each ticked if
 * it's checked in; `choose`: whether they can be chosen for the site.
 *
 * @param {{ currentDictionaries?: string[], dictionaryList?: string[],
 *   enableRealTimeSpell?: boolean }} spell Firefox's spellInfo
 * @param {boolean} choose
 * @returns {import("../modules/core/context-menu.sys.mjs").Spelling} its
 *   languages by name
 */
function spellChoices(spell, choose) {
  const current = new Set(Array.isArray(spell.currentDictionaries) ? spell.currentDictionaries : []);
  const languages = (Array.isArray(spell.dictionaryList) ? spell.dictionaryList : [])
    .map((code) => ({ code, name: languageName(code), checked: current.has(code) }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { enabled: Boolean(spell.enableRealTimeSpell), languages, choose };
}

const PRESS_FOLLOW_INTERVAL = 8; // ms between looks at the pointer, for a press handed on (handPress)
const MOZ_SOURCE_MOUSE = 1;

// Whether an element moves the window when pressed: 'drag', 'no-drag', or ''
// (as its parent). Firefox doesn't say what an element's
// -moz-window-dragging is, so it's read from its document's rules (each
// document's once, in order: the last that matches it).
const draggingRules = new WeakMap();
/**
 * Whether `el` moves the window when pressed, as its document's rules say of
 * it: 'drag', 'no-drag', or '' (nothing said: as its parent).
 *
 * @param {Element} el
 * @returns {string}
 */
function draggingOf(el) {
  const doc = el.ownerDocument;
  let rules = draggingRules.get(doc);
  if (!rules) {
    rules = [];
    for (const sheet of doc.styleSheets) {
      let list;
      try {
        list = sheet.cssRules;
      } catch {
        continue;
      }
      for (const rule of /** @type {Iterable<CSSStyleRule>} */ (list)) {
        const found = rule.selectorText && /-moz-window-dragging:\s*(no-drag|drag)/.exec(rule.cssText);
        if (found) rules.push([rule.selectorText, found[1]]);
      }
    }
    draggingRules.set(doc, rules);
  }
  let region = "";
  for (const [selector, value] of rules) if (el.matches(selector)) region = value;
  return region;
}

/**
 * What's at (x, y) in the tab strip's or a pane bar's document, for a press
 * passed on from a menu it closed (pressThrough), or from beside a question
 * that stays (pressBeside): 'tab', 'title bar' (part of the strip that moves
 * the window), 'window button' (minimize, maximize, close), or null.
 *
 * @param {Document} doc
 * @param {number} x in the document
 * @param {number} y
 * @returns {string|null}
 */
function pressTarget(doc, x, y) {
  // While a menu is open none of the strip moves the window (shell.css); this
  // asks what it is otherwise.
  const body = doc.body;
  const hadMenu = body.classList.contains("menu-open");
  body.classList.remove("menu-open");
  try {
    if (doc.querySelector("#bar.concealed")) return null; // a pane bar that's hidden
    const hit = doc.elementFromPoint(x, y);
    if (hit?.closest("#win-minimize, #win-maximize, #win-close")) return "window button";
    for (let el = hit; el; el = el.parentElement) {
      const region = draggingOf(el);
      if (region === "drag") return "title bar";
      if (region === "no-drag") break;
    }
    return hit?.closest(".tab") && !hit.closest("button") ? "tab" : null;
  } finally {
    body.classList.toggle("menu-open", hadMenu);
  }
}

// Each kind of menu: what's done with what's chosen in it (`run`), and how
// it goes away: by itself ('own': a dialog's Esc is its answer, say);
// 'quiet' (a press outside it isn't passed on); or, by default, the press
// outside it going on to what's under it.
/** @type {Record<string, { run: string, close?: string }>} */
const MENUS = {
  dialog: { run: "runDialogAction", close: "own" },
  engine: { run: "runEngineAction", close: "own" },
  site: { run: "runSiteAction", close: "quiet" },
  popups: { run: "runPopupsAction", close: "quiet" },
  "downloads-button": { run: "runDownloadsButtonAction", close: "quiet" },
  downloads: { run: "runDownloadsAction" },
  // Extensions' (extensions.mjs): the extensions button's list, and one's own.
  extensions: { run: "runExtensionsAction" },
  extension: { run: "runExtensionAction", close: "quiet" },
  // The passwords' vault's questions (passwords.mjs).
  ask: { run: "runAskAction", close: "own" },
  login: { run: "runLoginDialogAction", close: "own" },
  workspaces: { run: "runWorkspacesAction" },
  profiles: { run: "runProfilesAction" },
  // The media button's list (media.mjs), and its own menu.
  media: { run: "runMediaAction" },
  "media-button": { run: "runMediaButtonAction", close: "quiet" },
  // The gaming button's menu (gaming.mjs), and its own.
  gaming: { run: "runGamingAction" },
  "gaming-button": { run: "runGamingButtonAction", close: "quiet" },
  // The screenshot button's own (tools.mjs).
  "screenshot-button": { run: "runScreenshotButtonAction", close: "quiet" },
  "tab-group": { run: "runTabGroupAction" },
  codes: { run: "runCodesAction" },
  signins: { run: "runSignInsAction" },
  zoom: { run: "runZoomAction" },
  translate: { run: "runTranslateAction" },
  page: { run: "runContextAction" },
  field: { run: "runContextAction" },
  strip: { run: "runStripAction" },
  "new-tab": { run: "runNewTabAction" },
  tab: { run: "runTabAction" },
  // The sidebar's (sidebar/) and bookmarks' (bookmarks.mjs).
  "sidebar-site": { run: "runSidebarSiteAction", close: "quiet" },
  "sidebar-panel": { run: "runSidebarPanelAction", close: "quiet" },
  bookmark: { run: "runBookmarkAction", close: "quiet" },
  // The bookmarks bar's (bookmarks-bar.mjs): a folder's bookmarks, and its own.
  "bookmarks-folder": { run: "runBookmarksFolderAction" },
  "bookmarks-bar": { run: "runBookmarksBarAction" },
  "own-dialog": { run: "runSidebarDialogAction", close: "own" },
};

/**
 * Whether the focused page's edit command `command` can be done now.
 *
 * @param {Window} window the browser's
 * @param {string} command as Firefox names it ("cmd_copy")
 * @returns {boolean}
 */
function canDo(window, command) {
  try {
    const controller = window.document.commandDispatcher.getControllerForCommand(command);
    return Boolean(controller?.isCommandEnabled(command));
  } catch {
    return false;
  }
}

/**
 * The Shell's part for menus: the menu view opened and closed, the keyboard put
 * back after it, and the menus of tabs, pages, our address fields, the tab
 * strip and the + button, with what's chosen in them done.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Shows a menu at `point` in the window. `menu` is what it's for (see
   * this.menu; `onClose()`: told if it goes unanswered, closed or another
   * shown in its place; `stays`: a press beside it doesn't close it, and
   * the model's dialog has it too); `model` what ui/menu.js draws: a tab menu's state,
   * or { items } (context-menu.js).
   * (`focus`: false for one that's to leave the keyboard where it is.)
   *
   * @param {OpenMenu|AskMenu} menu kept as this.menu while it's open
   * @param {object} model
   * @param {{ x: number, y: number }} point
   * @param {object} [options]
   * @param {boolean} [options.focus=true]
   * @returns {boolean} false: not shown (the palette's open, the welcome tour's
   *   in front, or `point` isn't a point)
   */
  openMenu(menu, model, point, { focus = true } = {}) {
    if (this.paletteOpen || !isPoint(point)) return false;
    // (The welcome tour in front: no menus, but our questions, its own.)
    if (this.touringNow?.() && menu.kind !== "ask" && menu.kind !== "login") return false;
    this.cancelPreviews?.();
    this.hideTip?.();
    this.hideSuggestions?.();
    this.closeSnap?.({ refocus: false });
    this.closePageContext();
    const before = this.menu;
    // (Where the keyboard was, to go back to if it's put away unanswered;
    // the first one's, if one takes another's place.)
    if (!before) this.menuBack = this.keyboardPlace();
    this.menu = menu;
    if (before && before !== menu) before.onClose?.();
    this.menuView.setBounds({ x: 0, y: 0, width: this.window.innerWidth, height: this.window.innerHeight });
    this.menuView.setVisible(true);
    if (focus) this.giveFocus(this.menuView);
    this.menuView.webContents.send("menu:open", withKeyLabels(model), {
      x: point.x,
      y: point.y,
      area: this.screenArea(point),
    });
    this.shellView.webContents.send("shell:menu-open", true);
    return true;
  },

  /**
   * Right-clicking a tab: `subject` is { groupId } for an entry in the strip
   * or { tabId } for a tab in a pane's bar; `point` is where, in the window
   * (in the view that asked: the strip's is the window's own).
   *
   * @param {MenuSubject} subject
   * @param {{ x: number, y: number }} point
   * @param {UiView} [view=this.shellView] the view that asked
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  openTabMenu(subject, point, view = this.shellView) {
    const model = this.tabMenuModel(subject);
    const origin = view.getBounds();
    if (model && isPoint(point))
      this.openMenu({ kind: "tab", subject }, model, { x: origin.x + point.x, y: origin.y + point.y });
  },

  /**
   * (`refocus`: the keyboard to the page; "back", back where it was.)
   *
   * @param {object} [options]
   * @param {boolean|string} [options.refocus=true] false: the keyboard's left
   *   alone
   */
  closeMenu({ refocus = true } = {}) {
    if (!this.menu) return;
    const menu = this.menu;
    const back = this.menuBack;
    this.menu = null;
    this.menuBack = null;
    this.menuView.webContents.send("menu:close");
    this.menuView.setVisible(false);
    this.shellView.webContents.send("shell:menu-open", false);
    if (menu.kind === "page") this.closePageContext();
    menu.onClose?.();
    // (A page's dialog over its full screen gone: whose page it is, said again.)
    if (this.fullscreenBrowser?.()) this.fullscreenNoticeAgain?.();
    if (refocus === "back") this.focusBack(back);
    else if (refocus) this.focusPage();
  },

  /**
   * Where the keyboard is now (a toolbar's button, an address field, a page,
   * the sidebar's...), for focusBack.
   *
   * @returns {KeyboardPlace} the element with the keyboard in the window, what has it inside that
   *   (a view of ours), and the view it was given to
   */
  keyboardPlace() {
    const doc = this.document;
    const back = /** @type {*} */ (doc.hasFocus() ? doc.activeElement : null);
    // (And what in it: Firefox forgets that of a view of ours as another's focused.)
    const inner = back?.localName === "iframe" ? back.contentDocument?.activeElement : null;
    return { back, inner, backTarget: this.focusTarget };
  },

  /**
   * The keyboard back where it was (keyboardPlace), as a menu or the palette
   * is put away unanswered (Esc, a click outside it); to the page in front
   * if that's gone, or out of sight.
   *
   * @param {KeyboardPlace|null} place as keyboardPlace gave it
   */
  focusBack(place) {
    const back = place?.back;
    const page = back?.localName === "browser";
    const there =
      back?.isConnected &&
      (page
        ? (this.shownBrowsers?.() ?? []).includes(back)
        : back.localName === "iframe" &&
          !back.hasAttribute("data-out") &&
          back !== this.menuView.frame &&
          back !== this.overlay?.frame);
    if (!there) return this.focusPage();
    this.focusTarget = place.backTarget ?? null;
    back.focus();
    if (!page) back.contentWindow?.focus();
    if (!page && place.inner?.isConnected && place.inner.ownerDocument === back.contentDocument) place.inner.focus();
    return undefined;
  },

  /**
   * The part of the window that's on its screen, in the window's own
   * pixels: the work area of the monitor `point` (in the window) is on, so
   * a window that runs past its edge, or under the taskbar, has its menus
   * kept where they can be seen; the whole window, where that can't be said.
   *
   * @param {{ x: number, y: number }} point
   * @returns {Rect}
   */
  screenArea(point) {
    const win = this.window;
    const whole = { x: 0, y: 0, width: win.innerWidth, height: win.innerHeight };
    try {
      const scale = win.devicePixelRatio / win.desktopToDeviceScale; // (the window's pixels to the desktop's)
      /** @type {(x: number, y: number) => [number, number]} */
      const at = (x, y) => [
        Math.round((win.mozInnerScreenX + x) * scale),
        Math.round((win.mozInnerScreenY + y) * scale),
      ];
      const screen = Cc["@mozilla.org/gfx/screenmanager;1"]
        .getService(Ci.nsIScreenManager)
        .screenForRect(...at(point.x, point.y), 1, 1);
      /** @type {{ value?: number }[]} */
      const [l, t, w, h] = [{}, {}, {}, {}];
      // (Full screen, over the taskbar: all of the monitor.)
      if (win.fullScreen) screen.GetRectDisplayPix(l, t, w, h);
      else screen.GetAvailRectDisplayPix(l, t, w, h);
      const left = Math.max(0, l.value / scale - win.mozInnerScreenX);
      const top = Math.max(0, t.value / scale - win.mozInnerScreenY);
      const right = Math.min(whole.width, (l.value + w.value) / scale - win.mozInnerScreenX);
      const bottom = Math.min(whole.height, (t.value + h.value) / scale - win.mozInnerScreenY);
      // (Too little of it to hold a menu: the window's, as ever.)
      if (right - left < 200 || bottom - top < 200) return whole;
      return { x: left, y: top, width: right - left, height: bottom - top };
    } catch {
      return whole;
    }
  },

  // ---- Pages' menus ----

  /**
   * Firefox's context menu for a page is about to open: ours opens in its
   * place, from what it's for (gContextMenu), and Firefox's doesn't.
   */
  watchPageMenus() {
    const popup = this.document.getElementById("contentAreaContextMenu");
    if (!popup) return;
    popup.addEventListener("popupshowing", (event) => {
      if (event.target !== popup || event.defaultPrevented) return;
      const context = this.window.gContextMenu;
      if (!context || this.window.closed) return;
      // (Not a page of our tabs', an extension's pop-up say: Firefox's own.)
      if (!this.tabOf(this.gBrowser.getTabForBrowser(context.browser))) return;
      event.preventDefault();
      this.openPageMenu(context, popup);
    });
  },

  /**
   * Our menu for a page in place of Firefox's (`popup`), from what Firefox
   * worked out it's for (`context`: its nsContextMenu): the page's items for
   * what's under the pointer, extensions' after them, where the pointer was.
   * Not a page of one of our tabs: Firefox's context is let go of, and
   * nothing's shown.
   *
   * @param {FirefoxPageMenu} context the window's gContextMenu
   * @param {Element} popup Firefox's context menu, which isn't shown
   */
  openPageMenu(context, popup) {
    const browser = context.browser;
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    if (!tab) {
      return this.window.setTimeout(() => {
        context.hiding?.(popup);
        this.endExtensionMenu?.(popup);
      }, 0);
    }
    const spell = context.contentData?.spellInfo ?? null;
    const params = {
      isEditable: Boolean(context.onEditable || context.onTextInput),
      editFlags: {
        canUndo: canDo(this.window, "cmd_undo"),
        canRedo: canDo(this.window, "cmd_redo"),
        canCut: canDo(this.window, "cmd_cut"),
        canCopy: canDo(this.window, "cmd_copy"),
        canPaste: canDo(this.window, "cmd_paste"),
        canSelectAll: true,
        canEditRichly: Boolean(context.onEditable && !context.onTextInput),
      },
      misspelledWord: spell?.misspelling ?? "",
      // (A text box in a site's page: its site's two-factor codes, the vault unlocked: passwords.mjs.)
      codes:
        context.onTextInput && !context.onPassword
          ? Mosaic.passwords.codesFor(Mosaic.passwords.codeOrigin(context.frameBrowsingContext))
          : [],
      // (A site's languages aren't chosen from a sandbox's tab: Firefox keeps them for the site, on disk.)
      spell: spell?.canSpellCheck ? spellChoices(spell, !this.sandboxOf(tab)) : null,
      dictionarySuggestions: Array.isArray(context.spellSuggestions ?? spell?.spellSuggestions)
        ? (context.spellSuggestions ?? spell.spellSuggestions)
        : [],
      linkURL: context.onLink ? (context.linkURL ?? "") : "",
      srcURL: context.mediaURL ?? "",
      mediaType: context.onImage ? "image" : context.onVideo ? "video" : context.onAudio ? "audio" : "none",
      hasImageContents: Boolean(context.onLoadedImage || context.onCompletedImage),
      mediaFlags: {
        isPaused: Boolean(context.target?.paused),
        isMuted: Boolean(context.target?.muted),
        hasAudio: true,
        canLoop: true,
        isLooping: Boolean(context.target?.loop),
        canToggleControls: true,
        isControlsVisible: Boolean(context.target?.controls),
        canSave: !context.onDRMMedia,
        // (As Firefox offers it: a video that's loaded something.)
        canPictureInPicture: Services.prefs.getBoolPref(PIP_PREF, true) && (context.target?.readyState ?? 1) > 0,
        inPictureInPicture: Boolean(context.onPiPVideo),
      },
      selectionText: context.isContentSelected
        ? String(context.selectionInfo?.fullText ?? context.selectedText ?? "")
        : "",
    };
    const browserAt = this.boundsOfPage(tab);
    const screenX = (context.contentData?.context?.screenXDevPx ?? 0) / this.window.devicePixelRatio;
    const screenY = (context.contentData?.context?.screenYDevPx ?? 0) / this.window.devicePixelRatio;
    const point = { x: screenX - this.window.mozInnerScreenX, y: screenY - this.window.mozInnerScreenY };
    if (!isPoint(point) || point.x < 0 || point.y < 0)
      Object.assign(point, { x: browserAt.x + 40, y: browserAt.y + 40 });
    const items = pageMenuItems(params, {
      canGoBack: Boolean(browser.canGoBack),
      canGoForward: Boolean(browser.canGoForward),
      mediaControls: true,
      // (Not from a Tor tab: in the sidebar, a site goes the usual way, not
      // through Tor. Nor from a pop-up, which has no sidebar or splits, nor
      // with the sidebar turned off; nor a split from the sidebar's site,
      // which isn't in one.)
      // (Nor from a private tab: its address would be kept, and the site
      // shown in the sidebar outside its sandbox.)
      pinPage:
        Boolean(this.sidebarOn?.()) &&
        !tab.sidebarSite &&
        !this.sandboxOf(tab)?.private &&
        /^https?:/i.test(this.urlOf(tab)),
      pinLink: Boolean(this.sidebarOn?.()) && !this.sandboxOf(tab)?.private,
      split: !this.popup && !tab.sidebarSite,
      // (A link in a card over the page, to look at: peek.mjs.)
      peek: !this.popup && !tab.sidebarSite,
      // (A Tor tab's links, pictures and videos open with Tor: not in a new
      // sandbox, nor a private tab without it.)
      tor: Boolean(this.sandboxOf(tab)?.tor),
      // (Only what opens in a tab of ours: not a magnet: or tel: link, nor a page's blob: picture.)
      openLink: openable(params.linkURL, this.urlOf(tab)),
      openMedia: openable(params.srcURL, this.urlOf(tab)),
      blockElement: this.canBlockElement?.(tab) ?? false,
      // (Firefox's devtools open on its selected tab, which the sidebar's never is.)
      inspect: !tab.sidebarSite,
    });
    // (Extensions' items at the bottom, after a divider: extensions.mjs.)
    /** @type {XULElement[]} */
    const extensionElements = [];
    const extensionItems = this.extensionMenuItems?.(popup, tab, extensionElements) ?? [];
    const shown = this.pageMenuWithExtensions?.(items, extensionItems) ?? items;
    // (Kept once the menu's open: opening it lets go of the last one's.)
    const opened = this.openMenu({ kind: "page", tabId: tab.id, params, items }, { items: shown }, point);
    this.pageContext = { context, popup, extensionElements };
    if (!opened) this.closePageContext();
  },

  /** Firefox's context menu object for the page menu that was open, let go of. */
  closePageContext() {
    const page = this.pageContext;
    if (!page) return;
    this.pageContext = null;
    try {
      page.context.hiding?.(page.popup);
    } catch {}
    this.endExtensionMenu?.(page.popup);
    if (this.window.gContextMenu === page.context) this.window.gContextMenu = null;
  },

  /**
   * Where `tab`'s page is in the window (its panel's box); no size if it has
   * none.
   *
   * @param {MosaicTab} tab
   * @returns {Rect}
   */
  boundsOfPage(tab) {
    const panel = tab.gtab.linkedPanel && this.document.getElementById(tab.gtab.linkedPanel);
    const r = panel?.getBoundingClientRect();
    return r ? { x: r.left, y: r.top, width: r.width, height: r.height } : { x: 0, y: 0, width: 0, height: 0 };
  },

  /**
   * Right-clicking one of our address fields (the window's, or a pane bar's).
   *
   * @param {UiView} view the view the fields are in: the strip and toolbar's,
   *   or a pane bar's
   */
  watchFieldMenus(view) {
    view.onLoad(() => {
      const win = view.frame.contentWindow;
      win?.addEventListener("contextmenu", (event) => {
        const field = /** @type {*} */ (event.target)?.closest?.("input, textarea");
        if (!field) return;
        event.preventDefault();
        const text = readClipboardText();
        const selected = field.selectionEnd > field.selectionStart;
        const params = {
          isEditable: true,
          editFlags: {
            canUndo: true,
            canRedo: true,
            canCut: selected,
            canCopy: selected,
            canPaste: Boolean(text),
            canSelectAll: Boolean(field.value),
            canEditRichly: false,
          },
          misspelledWord: "",
          dictionarySuggestions: /** @type {string[]} */ ([]),
        };
        const origin = view.getBounds();
        this.openMenu(
          { kind: "field", view, field },
          { items: fieldMenuItems(params, text) },
          { x: origin.x + event.clientX, y: origin.y + event.clientY },
        );
      });
    });
  },

  /**
   * The tabs a menu acts on.
   *
   * @param {MenuSubject} subject an entry in the strip
   *   (all its tabs), or a tab in a pane's bar
   * @returns {MosaicTab[]} none, if it's gone
   */
  menuTabs(subject) {
    if (subject.tabId) return this.groupForTab(subject.tabId) ? [this.tabs.get(subject.tabId)] : [];
    const group = this.groups.find((g) => g.id === subject.groupId);
    return group ? group.layout.tabs().map((id) => this.tabs.get(id)) : [];
  },

  /**
   * What a tab's menu shows (`subject`: an entry in the strip, or a tab in a
   * pane's bar): pinning, sandboxing (a tab, not a split), resting, its
   * volume, and the ways to close.
   *
   * @param {MenuSubject} subject
   * @returns {object|null} null: it has no tabs any more
   */
  tabMenuModel(subject) {
    const tabs = this.menuTabs(subject);
    if (!tabs.length) return null;
    const group = subject.groupId ? this.groups.find((g) => g.id === subject.groupId) : null;
    const shown = new Set(this.geometry.panes.map((p) => p.tabId));
    return {
      split: Boolean(group?.layout.isSplit),
      pinned: group ? Boolean(group.pinned) : null, // null: a tab in a pane, which can't be
      // (`kept`: the saved sandbox it's in; `saved`: its page's site's, to open
      // it in as it's sandboxed; `any`: whether there are any at all, to
      // manage: kept-sandboxes.mjs.)
      sandbox:
        tabs.length === 1 && !group?.layout.isSplit
          ? {
              in: this.sandboxOf(tabs[0]),
              kept: this.keptOf?.(tabs[0]) ?? null,
              saved: this.keptForTab?.(tabs[0]) ?? [],
              any: Mosaic.sandboxes.kept().length > 0,
              offered: !this.private && !this.popup,
            }
          : null,
      // (A tab, not a split, of a site's page: into the sidebar.)
      sidebar:
        Boolean(this.sidebarOn?.()) &&
        tabs.length === 1 &&
        !group?.layout.isSplit &&
        !this.sandboxOf(tabs[0])?.private &&
        /^https?:/i.test(this.urlOf(tabs[0])),
      // (An entry in the strip: the other workspaces it can go to: workspaces.mjs.)
      workspaces: group ? (this.workspaceChoices?.(group.id) ?? null) : null,
      // (An entry in the strip, not pinned: its tab group, and the others it can go into: tab-groups.mjs.)
      tabGroups: group && this.canGroup?.(group) ? this.tabGroupChoices(group) : null,
      // (Showing, a tab rests where it is, held so: resting.mjs, restHere.)
      rest: {
        hibernate: tabs.some((t) => !this.asleep(t) && !t.hibernating && !this.keptAwake(t)),
        sleep: tabs.some(
          (t) => !this.asleep(t) && !this.keptAwake(t) && (shown.has(t.id) ? this.canSleepHere(t) : this.canSleep(t)),
        ),
        wake: tabs.some((t) => this.asleep(t) || t.hibernating),
      },
      muted: tabs.every((t) => t.gtab.muted),
      volume: tabs[0].volume,
      // (A tab, not a split, with a video to pop out, or one out already.)
      pip: tabs.length === 1 && !group?.layout.isSplit ? this.pictureInPictureOf(tabs[0]) : null,
      // (A tab, not a split: video sandboxing, its page's full screen kept in its place. A pane's, from its bar.)
      videoInPane: tabs.length === 1 && !group?.layout.isSplit ? { on: Boolean(this.videoInPane?.(tabs[0])) } : null,
      close: this.closeChoices(subject),
    };
  },

  /**
   * An entry's tab group for its menu: { in: its group ({ name, color }) or
   * null, others: the groups of its workspace it can go into }.
   *
   * @param {MosaicGroup} group the entry
   * @returns {{ in: object|null, others: object[] }} each of the others { id,
   *   name, color }
   */
  tabGroupChoices(group) {
    const state = this.tabGroupsState?.() ?? [];
    const own = state.find((g) => g.id === group.tabGroup);
    const others = (this.tabGroups ?? [])
      .filter((g) => g.workspace === group.workspace && g.id !== group.tabGroup)
      .map((g) => state.find((s) => s.id === g.id))
      .filter(Boolean)
      .map((g) => ({ id: g.id, name: g.name || t("shell-tab-group-unnamed", { count: g.count }), color: g.color }));
    return { in: own ? { name: own.name, color: own.color } : null, others };
  },

  /**
   * A tab's picture-in-picture, for its menu: { on } if its page has a video
   * that can go into a window of its own (Firefox counts them as its address
   * bar's button would: long enough, big enough, with sound), or has one
   * there now; null if neither.
   *
   * @param {MosaicTab} tab
   * @returns {{ on: boolean }|null}
   */
  pictureInPictureOf(tab) {
    const browser = tab.gtab.linkedBrowser;
    if (!browser || this.asleep(tab) || !Services.prefs.getBoolPref(PIP_PREF, true)) return null;
    try {
      const on = PictureInPicture.isOriginatingBrowser(browser);
      return on || PictureInPicture.getEligiblePipVideoCount(browser).totalPipCount > 0 ? { on } : null;
    } catch {
      return null;
    }
  },

  /**
   * `tab`'s video into picture-in-picture, or back: asked of the page (or
   * the frame of it) with one, which picks it as Firefox's own shortcut
   * (Ctrl+Shift+]) does: one in picture-in-picture, or playing, or else
   * the longest.
   *
   * @param {MosaicTab} tab
   */
  togglePictureInPicture(tab) {
    const browser = tab.gtab.linkedBrowser;
    let page = browser?.browsingContext?.currentWindowGlobal;
    if (!page) return;
    try {
      for (const { windowGlobal, pipCount } of PictureInPicture.windowGlobalPipCountGenerator(browser)) {
        if (pipCount > 0) {
          page = windowGlobal;
          break;
        }
      }
      page.getActor("PictureInPictureLauncher").sendAsyncMessage("PictureInPicture:KeyToggle");
    } catch (error) {
      console.error("Mosaic Browser: picture-in-picture", error);
    }
  },

  /**
   * Which of the ways to close a tab's menu offers for `subject`
   * (closableFrom): { all, others, left, right }, each whether it would close
   * anything.
   *
   * @param {MenuSubject} subject
   * @returns {{ all: boolean, others: boolean, left: boolean, right: boolean }}
   */
  closeChoices(subject) {
    const closable = this.closableFrom(subject);
    return {
      all: subject.tabId ? closable.all.length > 1 : this.canCloseAll(),
      others: closable.others.length > 0,
      left: closable.left.length > 0,
      right: closable.right.length > 0,
    };
  },

  /**
   * What was chosen in the menu that's open, by the kind of menu it is
   * (MENUS); or 'close': it went away (a click outside it, Esc), and a press
   * outside it, at `arg`, goes on to what's under it (pressThrough).
   *
   * @param {string} type
   * @param {*} arg what goes with it; for 'close', { x, y, button } of the
   *   press outside, if there was one
   * @returns {*} what the menu's own run gives back; undefined if none is open
   */
  handleMenuMessage(type, arg) {
    const menu = MENUS[this.menu?.kind];
    if (!menu) return undefined;
    if (type === "close" && this.menu.stays && isPoint(arg)) return this.pressBeside(arg);
    if (type === "close" && menu.close !== "own") {
      this.closeMenu({ refocus: "back" });
      if (menu.close !== "quiet" && isPoint(arg)) this.pressThrough?.(arg);
      return undefined;
    }
    return /** @type {*} */ (this)[menu.run]?.(type, arg);
  },

  /**
   * A press outside the menu closed it; like Edge, it then goes on to what's
   * underneath, where that's a tab or the title bar: holding it and moving
   * drags the tab (the tab strip's or a pane bar's), or the window (the
   * strip's empty space, or the lone tab), with no second press needed.
   * Elsewhere (a page, say) the press only closes the menu.
   *
   * @param {object} press
   * @param {number} press.x in the window
   * @param {number} press.y
   * @param {number} press.button 0: the main one; no other is passed on
   */
  pressThrough({ x, y, button }) {
    if (button !== 0 || this.window.closed) return;
    const target = this.tabsAt(x, y);
    const doc = target?.view.frame.contentDocument;
    if (!doc?.body) return;
    const at = { x: Math.round(x - target.origin.x), y: Math.round(y - target.origin.y) };
    const what = pressTarget(doc, at.x, at.y);
    if (what === "tab") this.handPress(target, at);
    else if (what === "title bar") Native.moveWithPress(this.window);
  },

  /**
   * A press beside a question that stays (the menu's `stays`): the window's
   * own buttons take it, and the title bar moves the window; anywhere else,
   * the question shows it's still to be answered.
   *
   * @param {{ x: number, y: number, button: number }} press as pressThrough's
   */
  pressBeside({ x, y, button }) {
    const target = button === 0 ? this.tabsAt(x, y) : null;
    const doc = target?.view === this.shellView ? target.view.frame.contentDocument : null;
    const what = doc?.body ? pressTarget(doc, Math.round(x), Math.round(y)) : null;
    if (what === "window button") this.handPress(target, { x: Math.round(x), y: Math.round(y) }, { click: true });
    else if (what === "title bar") Native.moveWithPress(this.window);
    else this.menuView.webContents.send("menu:nudge");
  },

  /**
   * The view under a press (`target`, from tabsAt) never had it, so it's
   * handed one, and with it the pointer until the button is let go, as a
   * real press would have: the press went to the menu's view (gone now), as
   * would the rest of it. While the button is held it's sent the moves (a
   * tab drag), then the release (the drop, or a click), wherever the pointer is.
   *
   * @param {object} target
   * @param {UiView} target.view
   * @param {{ x: number, y: number }} target.origin the view's top left, in the
   *   window
   * @param {{ x: number, y: number }} at where the press was, in the view
   * @param {object} [options]
   * @param {boolean} [options.click=false] let go already, it's a click all
   *   the same
   */
  handPress({ view, origin }, at, { click = false } = {}) {
    if (Native.mainButtonHeld() === false && !click) return; // let go already: the press only closed the menu
    const send = (/** @type {string} */ type, /** @type {Offset} */ { x, y }, /** @type {number} */ buttons) => {
      try {
        view.frame.contentWindow?.synthesizeMouseEvent(
          type,
          x,
          y,
          { button: 0, buttons, inputSource: MOZ_SOURCE_MOUSE },
          { toWindow: true, isDOMEventSynthesized: false },
        );
        return true;
      } catch {
        return false;
      }
    };
    if (!send("mousedown", at, 1)) return;
    this.window.clearInterval(this.handedPress);
    const where = () => {
      const cursor = Native.cursorIn(this.window);
      return cursor ? { x: Math.round(cursor.x - origin.x), y: Math.round(cursor.y - origin.y) } : last;
    };
    let last = at;
    this.handedPress = this.window.setInterval(() => {
      if (this.window.closed || !view.frame.contentWindow) return this.window.clearInterval(this.handedPress);
      const now = where();
      if (Native.mainButtonHeld()) {
        if (now.x !== last.x || now.y !== last.y) send("mousemove", now, 1);
        last = now;
        return;
      }
      this.window.clearInterval(this.handedPress);
      send("mouseup", now, 0);
    }, PRESS_FOLLOW_INTERVAL);
  },

  /**
   * What has tabs at window point (x, y), if anything: a pane bar that's
   * showing, or the tab strip. { view, origin }.
   *
   * @param {number} x
   * @param {number} y
   * @returns {TabsView|null} origin: the view's top left, in the window
   */
  tabsAt(x, y) {
    for (const bar of this.bars.values()) {
      if (!bar.view.getVisible()) continue;
      const b = bar.view.getBounds();
      if (x >= b.x && x < b.x + b.width && y >= b.y && y < b.y + b.height) return { view: bar.view, origin: b };
    }
    return y < STRIP_HEIGHT ? { view: this.shellView, origin: { x: 0, y: 0 } } : null;
  },

  /**
   * What was chosen in a tab's menu (or a pane bar's tab's: `subject`).
   *
   * @param {string} type 'pin', 'mute', 'sleep', 'close-others'...
   * @param {*} arg 'volume': how loud; 'to-workspace', 'to-tab-group': which
   */
  runTabAction(type, arg) {
    const subject = this.menu?.subject;
    if (!subject) return undefined;
    const tabs = this.menuTabs(subject);
    const group = subject.groupId ? this.groups.find((g) => g.id === subject.groupId) : null;
    if (!tabs.length) return this.closeMenu();
    // Sound changes keep the menu open, showing the new state.
    const refresh = () =>
      this.menu && this.menuView.webContents.send("menu:update", withKeyLabels(this.tabMenuModel(subject)));
    switch (type) {
      case "volume":
        if (!Number.isFinite(Number(arg))) return undefined;
        this.setVolume?.(tabs, Number(arg));
        if (tabs.some((t) => t.gtab.muted) && Number(arg) > 0) this.setMuted?.(tabs, false);
        return refresh();
      case "mute":
        this.setMuted?.(tabs, !tabs.every((t) => t.gtab.muted));
        return refresh();
    }
    this.closeMenu();
    const shown = new Set(this.geometry.panes.map((p) => p.tabId));
    switch (type) {
      case "pin":
      case "unpin":
        return group && this.pinGroup(group.id, type === "pin");
      case "hibernate":
      case "sleep":
        for (const tab of tabs) {
          if (shown.has(tab.id)) this.restHere?.(tab, type);
          else if (type === "hibernate") this.hibernateTab?.(tab);
          else this.sleepTab?.(tab);
        }
        if (type === "sleep") this.dropSleepingBars?.();
        return this.sendState();
      case "wake":
        for (const tab of tabs) {
          if (shown.has(tab.id)) this.wakeHeld?.(tab);
          else this.wakeTab?.(tab, { load: true });
          if (tab.hiddenAt) tab.hiddenAt = Date.now();
        }
        return this.sendState();
      case "sandbox":
        return (
          tabs.length === 1 &&
          !this.sandboxOf(tabs[0]) &&
          this.sandboxTab(tabs[0]).catch((error) => console.error("Mosaic Browser: sandboxing a tab", error))
        );
      case "private":
        return (
          tabs.length === 1 &&
          !this.sandboxOf(tabs[0]) &&
          this.sandboxTab(tabs[0], { isPrivate: true }).catch((error) =>
            console.error("Mosaic Browser: making a tab private", error),
          )
        );
      case "to-normal":
        return (
          tabs.length === 1 &&
          this.unsandboxTab(tabs[0]).catch((error) => console.error("Mosaic Browser: a tab into a normal one", error))
        );
      // (Saved sandboxes: kept-sandboxes.mjs.)
      case "keep-sandbox":
        return tabs.length === 1 && this.askToKeepSandbox?.(tabs[0]);
      case "rename-kept-sandbox":
        return tabs.length === 1 && this.askToRenameKept?.(tabs[0].gtab.userContextId);
      case "delete-kept-sandbox":
        return tabs.length === 1 && this.askToDeleteKept?.(tabs[0].gtab.userContextId);
      case "to-kept-sandbox":
        return (
          tabs.length === 1 &&
          this.moveToKept?.(tabs[0], Number(arg)).catch((error) =>
            console.error("Mosaic Browser: a tab into a kept sandbox", error),
          )
        );
      case "kept-beside":
        return tabs.length === 1 && this.keptBeside?.(tabs[0], Number(arg));
      case "manage-kept-sandboxes":
        return this.openSettingsPage("sites");
      case "sandbox-beside":
        return tabs.length === 1 && this.sandboxBeside(tabs[0]);
      case "private-beside":
        return tabs.length === 1 && this.sandboxBeside(tabs[0], { isPrivate: true });
      case "tor-beside":
        return tabs.length === 1 && this.sandboxBeside(tabs[0], { tor: true });
      case "tor-circuit":
        return tabs.length === 1 && this.newTorCircuit(tabs[0]);
      case "save-split": {
        if (!group?.layout.isSplit) return undefined;
        // (If it can't be, with 30 saved already, say: told why.)
        const result = Mosaic.home.saveSplit(this.describeSplit(group));
        if (result?.error) this.showNotice?.(result.error);
        return undefined;
      }
      case "to-sidebar":
        return tabs.length === 1 && this.moveTabToSidebar?.(tabs[0]);
      case "to-workspace":
        return group && this.moveToWorkspace?.(group.id, String(arg ?? ""));
      case "to-new-tab-group":
        return group && this.newTabGroup?.(group.id);
      case "to-tab-group":
        return group && this.setEntryTabGroup?.(group.id, String(arg ?? ""));
      case "from-tab-group":
        return group && this.setEntryTabGroup?.(group.id, null);
      case "to-new-workspace":
        return (
          group &&
          this.askForNewWorkspace?.({ moving: group.id }).catch((error) =>
            console.error("Mosaic Browser: a new workspace", error),
          )
        );
      case "pip":
        return tabs.length === 1 && this.togglePictureInPicture(tabs[0]);
      case "video-in-pane":
        return tabs.length === 1 && this.setVideoInPane(tabs[0], !this.videoInPane(tabs[0]));
      case "close-tab":
        return group ? this.askToCloseGroup(group.id) : this.askToClose([tabs[0]]);
      case "close-all":
        if (!this.closeChoices(subject).all) return undefined;
        return subject.tabId ? this.closeFrom(subject, "all") : this.closeAllTabs();
      case "close-others":
        return this.closeFrom(subject, "others");
      case "close-left":
        return this.closeFrom(subject, "left");
      case "close-right":
        return this.closeFrom(subject, "right");
    }
    return undefined;
  },

  /**
   * A split as the new tab page saves it: its layout, and each pane's tabs.
   * A tab in a sandbox is saved as being in one (numbered for the split, so
   * tabs that shared one share one again: openSavedSplit), not with what was
   * kept in it: it opens signed out. (`sandboxes`: their numbers, shared
   * with the window's other entries, for a saved session; `keep(tab)`:
   * whether a tab's saved.)
   *
   * @param {MosaicGroup} group the split's entry
   * @param {Map<number, number>} [sandboxes=new Map()] a sandbox's
   *   userContextId to its number; added to
   * @param {(tab: MosaicTab) => boolean} [keep] by default, every tab
   * @returns {{ tree: import("../modules/core/layout.sys.mjs").Template, name:
   *   string, panes: SessionPane[] }} each pane {
   *   tabs: [{ url, title, sandbox, private, tor }], active, sticky }
   */
  describeSplit(group, sandboxes = new Map(), keep = () => true) {
    const { tree, zones } = group.layout.toTemplate();
    const sandboxOf = (/** @type {MosaicTab} */ tab) => {
      const id = this.sandboxOf(tab) ? tab.gtab.userContextId : 0;
      if (id && !sandboxes.has(id)) sandboxes.set(id, sandboxes.size + 1);
      return id ? sandboxes.get(id) : 0;
    };
    return {
      tree,
      name: group.name ?? "",
      panes: zones.map((pane) => {
        const tabs = pane.tabs.map((id) => this.tabs.get(id)).filter((tab) => tab && keep(tab));
        return {
          tabs: tabs.map((tab) => {
            const url = this.displayUrl(tab);
            return {
              url: /^https?:/i.test(url) ? url : "",
              title: url ? this.titleOf(tab) : "",
              sandbox: sandboxOf(tab),
              private: Boolean(this.sandboxOf(tab)?.private),
              tor: Boolean(this.sandboxOf(tab)?.tor),
            };
          }),
          active: Math.max(
            0,
            tabs.findIndex((tab) => tab.id === pane.active),
          ),
          // (A pane whose bar isn't made yet, or was let go of asleep: as it was kept.)
          sticky: Boolean(this.bars.get(pane.id)?.sticky ?? pane.barSticky),
        };
      }),
    };
  },

  /**
   * What was chosen in a page's menu, or an address field's.
   *
   * @param {string} type
   * @param {*} arg
   */
  runContextAction(type, arg) {
    const menu = this.menu;
    const page = this.pageContext;
    const tab = menu.kind === "page" ? (this.anyTab?.(menu.tabId) ?? this.tabs.get(menu.tabId)) : null;
    // (The page's context is kept until what's chosen is done.)
    this.pageContext = null;
    this.closeMenu({ refocus: false });
    try {
      if (menu.kind === "field") return this.runFieldAction(menu, type);
      if (!tab || !page) return this.focusPage();
      // (An extension's: extensions.mjs.)
      if (type.startsWith("ext:")) return this.runExtensionMenuItem?.(page, type);
      return this.runPageAction(tab, page.context, menu.params, type, arg);
    } finally {
      if (page) {
        this.pageContext = page;
        this.closePageContext();
      }
    }
  },

  /**
   * What was chosen in an address field's menu, done in `field`: undo, redo,
   * cut, copy, paste, select all; or 'paste-go': what's on the clipboard gone
   * to, in the window, or the pane whose bar `view` is.
   *
   * @param {object} menu the field's menu, as it was opened
   * @param {UiView} menu.view the view the field's in
   * @param {HTMLInputElement|HTMLTextAreaElement} menu.field an input or a textarea
   * @param {string} type
   */
  runFieldAction({ view, field }, type) {
    const doc = field.ownerDocument;
    field.focus();
    const exec = (/** @type {string} */ command) => {
      try {
        doc.execCommand(command);
      } catch {}
    };
    switch (type) {
      case "undo":
        return exec("undo");
      case "redo":
        return exec("redo");
      case "cut":
        return exec("cut");
      case "copy":
        return exec("copy");
      case "paste":
      case "paste-plain": {
        const text = readClipboardText();
        if (text) doc.execCommand("insertText", false, text);
        return undefined;
      }
      case "select-all":
        return field.select();
      case "paste-go": {
        const text = readClipboardText().trim();
        if (!text) return undefined;
        if (view === this.shellView) return this.navigate(text);
        return this.handlePaneMessage?.(view, "navigate", text);
      }
    }
    return undefined;
  },

  /**
   * What was chosen in a page's menu (`type`), done for `tab`'s page: an edit
   * command or the spell check's, by Firefox's own; a link, picture or video
   * opened (a new tab, a sandbox, a private or Tor tab, a split's pane at side
   * `arg`), copied or saved; back, forward, reload, print, inspect; a video's
   * controls; a search for what's selected; the page or a link pinned to the
   * sidebar.
   *
   * @param {MosaicTab} tab
   * @param {FirefoxPageMenu} context Firefox's nsContextMenu for the menu
   * @param {import("../modules/core/context-menu.sys.mjs").PageParams} params what the menu was for, as openPageMenu made it
   *   (linkURL, srcURL, selectionText...)
   * @param {string} type
   * @param {*} arg a word, a language, a code, a side or an address, by `type`
   */
  runPageAction(tab, context, params, type, arg) {
    const browser = tab.gtab.linkedBrowser;
    const command = (/** @type {string} */ name) => {
      browser.focus();
      this.window.goDoCommand?.(name);
    };
    switch (type) {
      case "undo":
        return command("cmd_undo");
      case "redo":
        return command("cmd_redo");
      case "cut":
        return command("cmd_cut");
      case "copy":
        return command("cmd_copy");
      case "paste":
        return command("cmd_paste");
      case "paste-plain":
        return command("cmd_pasteNoFormatting");
      case "select-all":
        return command("cmd_selectAll");
      case "replace-word": {
        // (Firefox's replaceMisspelling takes the word itself.)
        if (params.dictionarySuggestions.includes(arg)) this.window.InlineSpellCheckerUI?.replaceMisspelling(arg);
        return undefined;
      }
      case "add-word":
        return this.window.InlineSpellCheckerUI?.addToDictionary();
      case "spell-toggle":
        return this.window.InlineSpellCheckerUI?.toggleEnabled();
      case "spell-language": {
        // (One more, or one fewer: never none.)
        const now = new Set(params.spell?.languages.filter((l) => l.checked).map((l) => l.code));
        if (now.has(arg)) now.delete(arg);
        else now.add(arg);
        if (now.size) this.window.InlineSpellCheckerUI?.selectDictionaries([...now]);
        return undefined;
      }
      case "spell-settings":
        return this.openSettingsPage("languages");
      case "fill-code":
        return Mosaic.passwords
          .fillCode(context.frameBrowsingContext, context.targetIdentifier, String(arg ?? ""))
          .catch((error) => console.error("Mosaic Browser: filling a two-factor code", error));
    }
    // (The keyboard back in its page: the sidebar's site's, if it's that.)
    if (tab.sidebarSite) browser.focus();
    else this.focusPage();
    // (Kept out of the clipboard history from a private or Tor tab.)
    const sensitive = this.private || Boolean(this.sandboxOf(tab)?.private);
    // A link, picture or video opened (`open-link-tab`, `open-image-split`...):
    // a new tab, a new sandbox's, a private one, one with Tor, or a split's
    // pane at the side chosen (`arg`).
    const opening = /^open-(link|image|media)-(tab|sandbox|private|tor|split)$/.exec(type);
    if (opening) {
      const url = opening[1] === "link" ? params.linkURL : params.srcURL;
      if (!openable(url, this.urlOf(tab))) return undefined;
      switch (opening[2]) {
        // (As the page would open it, not as the browser itself: pagePrincipal.)
        case "tab":
          return this.openFromMenu(tab, url, "background");
        case "sandbox":
          return this.openPrivately(url, { kept: true, fromPage: true });
        case "private":
          return this.openPrivately(url, { fromPage: true });
        case "tor":
          return /^https?:/i.test(url) && this.openPrivately(url, { tor: true, fromPage: true });
        case "split":
          return (
            !tab.sidebarSite &&
            this.openFromPage(tab, url, "split", SPLIT_SIDES.includes(arg) ? arg : "right", { fromPage: true })
          );
      }
    }
    switch (type) {
      case "back":
        return browser.canGoBack && browser.goBack();
      case "forward":
        return browser.canGoForward && browser.goForward();
      case "reload":
        return this.reloadTab(tab);
      case "print":
        return this.window.PrintUtils?.startPrintWindow(browser.browsingContext);
      case "inspect":
        return !tab.sidebarSite && context.inspectNode();
      case "block-element":
        return this.blockElement(tab, { frame: context.frameBrowsingContext ?? null, fromMenu: true });
      // (In a sandbox, a window of its kind, the link in that same sandbox:
      // Firefox's own opens it in none, outside Tor.)
      case "peek-link":
        return openable(params.linkURL, this.urlOf(tab)) && this.peekFrom?.(browser, params.linkURL);
      case "open-link-window":
        if (!tab.sidebarSite && this.sandboxOf(tab))
          return (
            openable(params.linkURL, this.urlOf(tab)) && this.openInKindWindow(params.linkURL, tab.gtab.userContextId)
          );
        return context.openLink();
      case "copy-link":
        return copyText(params.linkURL, sensitive);
      case "copy-email":
        return copyText(emailAddress(params.linkURL), sensitive);
      // (From a sandbox, said first, so it's the sandbox's download:
      // Sandboxes.sys.mjs, keepSavesInSandboxes.)
      case "save-link":
        Mosaic.sandboxes.noteSave(params.linkURL, tab.gtab.userContextId);
        return context.saveLink();
      case "save-image":
      case "save-media":
        Mosaic.sandboxes.noteSave(params.srcURL, tab.gtab.userContextId);
        return context.saveMedia();
      case "copy-image":
        return context.copyMediaLocation && this.window.goDoCommand?.("cmd_copyImage");
      case "copy-image-address":
      case "copy-media-address":
        return copyText(params.srcURL, sensitive);
      case "media-play":
        return context.mediaCommand(params.mediaFlags.isPaused ? "play" : "pause");
      case "media-mute":
        return context.mediaCommand(params.mediaFlags.isMuted ? "unmute" : "mute");
      case "media-loop":
        return context.mediaCommand("loop");
      case "media-controls":
        return context.mediaCommand(params.mediaFlags.isControlsVisible ? "hidecontrols" : "showcontrols");
      case "media-pip":
        return context.mediaCommand("pictureinpicture");
      case "search":
        return this.openFromMenu(tab, searchUrl(params.selectionText.trim()), "foreground");
      case "go-to":
        // (A web address alone: the page chose it. context-menu.sys.mjs: addressIn.)
        return typeof arg === "string" && /^https?:\/\//i.test(arg) && this.openFromMenu(tab, arg, "foreground");
      // Pinned to the sidebar (sidebar/): the page, or a link on it.
      case "pin-page":
        return this.pinSite?.(this.urlOf(tab), this.titleOf(tab));
      case "pin-link":
        return (
          /^https?:/i.test(params.linkURL) &&
          this.pinSite?.(
            params.linkURL,
            String(context.linkTextStr ?? "")
              .trim()
              .slice(0, 200),
          )
        );
    }
    return undefined;
  },

  /**
   * Opens `url` from a page's menu, as its page would (openFromPage); from
   * the sidebar's site, which has no place in the strip, next to the tab in
   * front, with the site's own sign-ins, the keyboard staying in the
   * sidebar unless it's shown.
   *
   * @param {MosaicTab} tab the page's
   * @param {string} url
   * @param {string} where 'background' or 'foreground'
   */
  openFromMenu(tab, url, where) {
    if (!tab.sidebarSite) return this.openFromPage(tab, url, where, "right", { fromPage: true });
    const foreground = where === "foreground";
    const opened = this.openTab(url, { userContextId: tab.gtab.userContextId || 0, place: () => {}, fromPage: true });
    this.placeOpenedTab(opened.id, this.focusedTab()?.id ?? null, foreground);
    if (!foreground) tab.gtab.linkedBrowser?.focus();
    return undefined;
  },

  // ---- The tab strip's own menu (right-clicking its empty space) ----

  /**
   * The tab strip's own menu, at `point` in the window: new tabs and windows,
   * and the window minimized, maximized (or restored) or closed.
   *
   * @param {{ x: number, y: number }} point
   */
  openStripMenu(point) {
    const maximized = this.window.windowState === this.window.STATE_MAXIMIZED;
    this.openMenu({ kind: "strip" }, { items: stripMenuItems({ maximized }) }, point);
  },

  /**
   * The + button's menu (the strip's, or a pane bar's: `paneId`, its new
   * tabs going there): a new tab, a private one, one with Tor, a sandbox.
   *
   * @param {{ x: number, y: number }} point in the window
   * @param {string|null} [paneId=null]
   */
  openNewTabMenu(point, paneId = null) {
    this.openMenu({ kind: "new-tab", paneId }, { items: newTabMenuItems() }, point);
  },

  /**
   * What was chosen in the + button's menu: a new tab, a private one, one with
   * Tor or one in a new sandbox, in the pane the menu was opened for, or at the
   * end of the strip.
   *
   * @param {string} type 'new-tab', 'new-private-tab', 'new-tor-tab' or
   *   'new-sandbox-tab'
   */
  runNewTabAction(type) {
    const paneId = this.menu?.paneId ?? null;
    this.closeMenu({ refocus: false });
    const sandboxes = Mosaic.sandboxes;
    const into = {
      "new-tab": () => /** @type {number|undefined} */ (undefined),
      "new-private-tab": () => sandboxes.create({ isPrivate: true }).userContextId,
      "new-tor-tab": () => sandboxes.create({ tor: true }).userContextId,
      "new-sandbox-tab": () => sandboxes.create().userContextId,
    }[type];
    if (!into) return undefined;
    const found = paneId && this.findPane(paneId);
    if (found) return this.newTabInPane(found.group, found.pane, { userContextId: into() });
    return this.newTopTab({ userContextId: into() });
  },

  /**
   * Right-clicking the tab strip: on the + button, its menu (openNewTabMenu);
   * on its empty space, the strip's own (openStripMenu). Not on a tab, a button
   * or a field, which have theirs.
   */
  watchStripMenu() {
    this.shellView.onLoad(() => {
      const win = this.shellView.frame.contentWindow;
      win?.addEventListener("contextmenu", (event) => {
        if (event.defaultPrevented || event.clientY >= STRIP_HEIGHT) return;
        if (/** @type {*} */ (event.target)?.closest?.("#new-tab")) {
          event.preventDefault();
          this.openNewTabMenu({ x: event.clientX, y: event.clientY });
          return;
        }
        if (/** @type {*} */ (event.target)?.closest?.(".tab, button, input")) return;
        event.preventDefault();
        this.openStripMenu({ x: event.clientX, y: event.clientY });
      });
    });
  },

  /**
   * What was chosen in the tab strip's own menu: a new tab (or a private one,
   * one with Tor, one in a sandbox), a new window, or the window minimized,
   * maximized, restored or closed.
   *
   * @param {string} type
   */
  runStripAction(type) {
    this.closeMenu();
    switch (type) {
      case "new-tab":
        return this.newTopTab();
      case "new-private-tab":
      case "new-tor-tab":
      case "new-sandbox-tab":
        return this.runCommand(type);
      case "new-window":
        return this.window.OpenBrowserWindow?.();
      case "minimize":
      case "maximize":
      case "restore":
        return this.windowControl(type === "restore" ? "maximize" : type);
      case "close-window":
        return this.windowControl("close");
    }
    return undefined;
  },
};
