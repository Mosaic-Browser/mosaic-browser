// @ts-check
/**
 * @file
 * Extensions beside the address bar (Extensions.sys.mjs): the extensions
 * button, whose list (our menu, under it, as the downloads button's) has
 * every extension running in the window, and "Manage extensions" last; and
 * the buttons of those pinned, to the toolbar or inside the address bar at
 * its end, as each extension's own button in Firefox's toolbar would be: its
 * icon and badge for the tab in front, its popup (Firefox's, hung from the
 * button) or its click. And the extensions page (ui/pages/extensions.*),
 * ours in place of Firefox's add-ons manager, wherever Firefox would open
 * that. (Part of a window's Shell: shell.mjs.)
 */
import { isRect, isPoint, isPage, EXTENSIONS_URL, withKeyLabels, t, startX, endX } from "./common.mjs";

const { Extensions } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Extensions.sys.mjs");
const { PanelPopup } = ChromeUtils.importESModule("resource:///modules/ExtensionPopups.sys.mjs");
const { AddonManager } = ChromeUtils.importESModule("resource://gre/modules/AddonManager.sys.mjs");
const { AddonRepository } = ChromeUtils.importESModule("resource://gre/modules/addons/AddonRepository.sys.mjs");
const { ExtensionParent } = ChromeUtils.importESModule("resource://gre/modules/ExtensionParent.sys.mjs");

const EXTENSIONS_PAGE_READY_EVERY = 50; // ms between looks at a page just opened, for whether it's ready
const EXTENSIONS_PAGE_READY_TRIES = 200; // (10 s)
const REOPEN_AFTER = 300; // ms: a press on an extension's button that closed its popup doesn't open it again
const BELOW = 4; // px between a button and the list under it

/**
 * An extension's id as Firefox names its things in a window after it (its
 * menu items' ids start so: ext-browser.js's makeWidgetId).
 *
 * @param {string} id
 * @returns {string}
 */
const widgetIdOf = (id) =>
  String(id)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "_");

/**
 * A menu's items without a divider at either end, or two together.
 *
 * @param {MenuEntry[]} entries "-": a divider
 * @returns {MenuEntry[]}
 */
function tidy(entries) {
  /** @type {MenuEntry[]} */
  const kept = [];
  for (const entry of entries) {
    if (entry === "-" && (!kept.length || kept.at(-1) === "-")) continue;
    kept.push(entry);
  }
  if (kept.at(-1) === "-") kept.pop();
  return kept;
}

/**
 * The rect of `rect` in `view` in the window.
 *
 * @param {UiView} view
 * @param {Rect} rect
 * @returns {Rect}
 */
function inWindow(view, rect) {
  const origin = view.getBounds();
  return { x: origin.x + rect.x, y: origin.y + rect.y, width: rect.width, height: rect.height };
}

/**
 * The Shell's part for extensions: the extensions button and its list, the
 * pinned buttons and their popups and menus, extensions' items in a page's
 * menu, where one may run (asked as it's added), and the extensions page.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * What the toolbar (for the focused tab) or a pane's bar (for its tab)
   * shows of extensions: the buttons pinned, in the order they were, each
   * with where it's pinned and how it looks for `tab`; and, for one that
   * isn't allowed in its sandbox, which kind that is (`keptOut`: "Tor tabs";
   * `keptOutKind`: "tor").
   *
   * @param {MosaicTab|null} tab
   * @returns {{ pinned: PinnedExtension[] }} each with how its button looks
   *   (Extensions.button)
   */
  extensionsState(tab) {
    const running = new Map(Extensions.list(this.window).map((e) => [e.id, e]));
    const userContextId = tab?.gtab.userContextId ?? 0;
    /** @type {PinnedExtension[]} */
    const pinned = [];
    for (const [id, place] of Object.entries(Extensions.pins())) {
      const extension = running.get(id);
      const button = extension && Extensions.button(extension, tab?.gtab);
      if (!button) continue;
      const allowed = Extensions.allowedIn(id, userContextId);
      pinned.push({
        id,
        place,
        name: extension.name,
        ...button,
        keptOut: allowed ? null : Extensions.kindOf(userContextId),
        keptOutKind: allowed ? null : Extensions.sandboxKind(userContextId),
      });
    }
    return { pinned };
  },

  /**
   * An extension started or stopped, was pinned, or its button changed (its
   * icon, badge...): the toolbar, the pane bars, and the list if it's open;
   * and the extensions pages, unless only a button changed (`changes`:
   * Extensions.onChanged's).
   *
   * @param {Set<string>} [changes=new Set(["addons"])] with "addons": more than
   *   a button changed
   */
  extensionsChanged(changes = new Set(["addons"])) {
    if (changes.has("addons")) this.notifyPages(EXTENSIONS_URL, "extensions:changed");
    if (!this.shown || this.window.closed) return;
    this.shellView.webContents.send("shell:extensions", this.extensionsState(this.focusedTab()));
    const group = this.activeGroup();
    if (group?.layout.isSplit) {
      for (const pane of group.layout.panes()) {
        this.bars
          .get(pane.id)
          ?.view.webContents.send("pane:extensions", this.extensionsState(this.tabs.get(pane.active)));
      }
    }
    if (this.menu?.kind === "extensions")
      this.menuView.webContents.send("menu:update", withKeyLabels(this.extensionsModel()));
  },

  // ---- The extensions button and its list ----

  /**
   * The list, under the button, lined up with its right edge. (What's
   * chosen in it acts on the tab in front: opened from a pane's bar, that
   * pane's, which pane-bars.mjs has focused.)
   *
   * @param {UiView} view the view the button's in
   * @param {Rect} rect the button's, in its view
   */
  openExtensions(view, rect) {
    if (!isRect(rect)) return;
    const at = inWindow(view, rect);
    // (An extension's popup, opened from the list, hangs from it: from a
    // pane's bar, which stays out meanwhile.)
    this.extensionsButton = { rect: at, paneId: this.paneOfBar(view) };
    this.openMenu({ kind: "extensions" }, this.extensionsModel(), { x: endX(at), y: at.y + at.height + BELOW });
  },

  /**
   * Each running extension (its icon, name, and where it's pinned: two
   * buttons, the toolbar and the address bar), and "Manage extensions".
   *
   * @returns {{ items: MenuEntry[], wide: boolean }} the menu's model
   */
  extensionsModel() {
    const pins = Extensions.pins();
    const gtab = this.focusedTab()?.gtab;
    const userContextId = gtab?.userContextId ?? 0;
    /** @type {MenuEntry[]} */
    const items = Extensions.list(this.window).map(
      /** @returns {MenuEntry} */ (extension) => {
        const button = Extensions.button(extension, gtab);
        const icon = Extensions.icon(extension);
        const allowed = Extensions.allowedIn(extension.id, userContextId);
        return {
          kind: "extension",
          id: extension.id,
          name: extension.name,
          icon: button?.icon ?? icon,
          iconDark: button?.iconDark ?? icon,
          badge: button?.badge ?? "",
          hasButton: Boolean(button),
          enabled: allowed && (button ? button.enabled : true),
          place: pins[extension.id] ?? null,
          // (Not allowed in the tab in front: says so.)
          keptOut: allowed ? null : Extensions.kindOf(userContextId),
          keptOutKind: allowed ? null : Extensions.sandboxKind(userContextId),
        };
      },
    );
    if (!items.length) items.push({ id: "none", label: t("extensions-menu-none"), icon: "puzzle", disabled: true });
    items.push("-", { id: "manage", label: t("extensions-menu-manage"), icon: "puzzle" });
    return { items, wide: true };
  },

  /**
   * From the list: an extension (its button pressed, or its card on the
   * extensions page for one without), pinned or unpinned, or the extensions
   * page. Or one right-clicked ('context'): its own menu over the list, which
   * stays as it is beneath (ui/menu.js: onLayer); what's chosen in that one
   * ('layer') is done as in it under its button; put away by itself
   * ('layer-close'), the list is left as it was.
   *
   * @param {string} type 'run', 'pin-toolbar', 'pin-address', 'context',
   *   'layer', 'layer-close' or 'manage'
   * @param {*} arg the extension's id; for 'context', { id, x, y } as JSON;
   *   for 'layer', { id, arg } (the item's) as JSON
   * @returns {*} nothing of use
   */
  runExtensionsAction(type, arg) {
    const parse = () => {
      try {
        return JSON.parse(String(arg));
      } catch {
        return null;
      }
    };
    switch (type) {
      case "run":
        this.closeMenu({ refocus: false });
        return this.runExtension(String(arg), this.extensionsButton?.rect, { paneId: this.extensionsButton?.paneId });
      case "pin-toolbar":
      case "pin-address": {
        const place = type === "pin-toolbar" ? "toolbar" : "address";
        const id = String(arg);
        const extension = Extensions.get(id);
        if (!extension || !Extensions.button(extension, null)) return undefined;
        return Extensions.pin(id, Extensions.pins()[id] === place ? null : place);
      }
      case "context": {
        const at = parse();
        if (!at || !isPoint(at)) return undefined;
        const menu = this.menu;
        const id = String(at.id);
        // (Right-clicked again meanwhile: the last one's.)
        const asked = (menu.asked = (menu.asked ?? 0) + 1);
        return this.extensionOwnMenu(id).then((own) => {
          if (!own || this.menu !== menu || menu.asked !== asked) return;
          menu.layer = { id, name: own.name };
          this.menuView.webContents.send("menu:layer", withKeyLabels({ items: own.items }), { x: at.x, y: at.y });
        });
      }
      case "layer": {
        const pick = parse();
        const layer = this.menu.layer;
        return layer && typeof pick?.id === "string" ? this.runExtensionActionOn(layer, pick.id) : undefined;
      }
      case "layer-close":
        this.menu.layer = null;
        return undefined;
      case "manage":
        this.closeMenu({ refocus: false });
        return this.manageExtensions();
    }
    return undefined;
  },

  // ---- An extension's button ----

  /**
   * Pressed (`button`: 0, or 1 for the middle button): its popup, hung from
   * `rect` (in the window), if it has one for the tab in front; otherwise
   * it's told it was clicked (and may act on the tab: activeTab). One
   * without a button: its card on the extensions page.
   *
   * @param {string} id the extension's
   * @param {Rect|null|undefined} rect its button's; not known: near the
   *   window's top right
   * @param {object} [options]
   * @param {number} [options.button=0]
   * @param {string|null} [options.paneId=null] the pane whose bar it was
   *   pressed in
   */
  runExtension(id, rect, { button = 0, paneId = null } = {}) {
    const extension = Extensions.get(id);
    if (!extension) return undefined;
    const browserAction = Extensions.browserAction(extension);
    if (!browserAction?.action) return this.manageExtensions(id);
    this.selectFocused();
    const gtab = this.gBrowser.selectedTab;
    // (Not allowed in the tab's sandbox: it isn't told, nor its popup opened.)
    if (!Extensions.allowedIn(id, gtab.userContextId)) return undefined;
    const { action } = browserAction;
    // (Its popup open, or closed by this very press: it stays closed.)
    if (this.extensionPopup?.id === id) return this.closeExtensionPopup();
    if (this.extensionPopupClosed?.id === id && Date.now() - this.extensionPopupClosed.at < REOPEN_AFTER)
      return undefined;
    if (button === 1) {
      if (!action.getProperty(gtab, "enabled")) return undefined;
      action.setActiveTabForPreload(null);
      extension.tabManager.addActiveTabPermission(gtab);
      return action.dispatchClick(gtab, { button: 1, modifiers: [] });
    }
    const url = action.triggerClickOrPopup(gtab, { button: 0, modifiers: [] });
    return url ? this.showExtensionPopup(extension, url, rect, { paneId }) : undefined;
  },

  /**
   * Pressed in the toolbar or a pane's bar (`view`; `rect` there).
   *
   * @param {UiView} view
   * @param {string} id the extension's
   * @param {Rect} rect its button's, in `view`
   * @param {number} [button=0] 1: the middle button
   */
  runExtensionIn(view, id, rect, button = 0) {
    if (isRect(rect))
      this.runExtension(String(id), inWindow(view, rect), {
        button: button === 1 ? 1 : 0,
        paneId: this.paneOfBar(view),
      });
  },

  /**
   * The pane whose bar `view` is, if it's one.
   *
   * @param {UiView} view
   * @returns {string|null} the pane's id
   */
  paneOfBar(view) {
    for (const [paneId, bar] of this.bars) if (bar.view === view) return paneId;
    return null;
  },

  /**
   * Firefox opening an extension's popup itself (its keyboard shortcut, or
   * the extension asking): from its button here, where it's pinned, else
   * from the extensions button (Extensions.hook).
   *
   * @param {FirefoxExtension} extension Firefox's Extension
   * @param {object} [options]
   * @param {boolean} [options.withoutUserInteraction=false] the extension
   *   asked, not the user: the keyboard stays where it is
   * @returns {Promise<void>|undefined} undefined: not opened (open already, not
   *   allowed in the tab in front, or it has none there)
   */
  openExtensionPopupFor(extension, { withoutUserInteraction = false } = {}) {
    if (this.window.closed || this.extensionPopup?.id === extension.id) return undefined;
    if (!Extensions.allowedIn(extension.id, this.gBrowser.selectedTab.userContextId)) return undefined;
    const url = Extensions.browserAction(extension)?.action.getPopupUrl(this.gBrowser.selectedTab);
    if (!url) return undefined;
    // (In a split, from the focused pane's bar if it's out. One the
    // extension asked for, unasked by the user, doesn't take the keyboard
    // from what has it.)
    const group = this.activeGroup();
    const paneId =
      group?.layout.isSplit && this.bars.get(group.layout.focusedPaneId)?.view.visible
        ? group.layout.focusedPaneId
        : null;
    return this.showExtensionPopup(extension, url, this.extensionButtonRect(extension.id), {
      focus: !withoutUserInteraction,
      paneId,
    });
  },

  /**
   * Its popup, Firefox's own panel for it (as its page actions have),
   * shown once its page has said how big it is, its top right under the
   * right of `rect`. One at a time. (`paneId`: from that pane's bar.)
   *
   * @param {FirefoxExtension} extension Firefox's Extension
   * @param {string} url the popup's page
   * @param {Rect|null|undefined} rect in the window; not known: near its top
   *   right
   * @param {object} [options]
   * @param {boolean} [options.focus=true] false: it doesn't take the keyboard
   * @param {string|null} [options.paneId=null]
   */
  async showExtensionPopup(extension, url, rect, { focus = true, paneId = null } = {}) {
    this.closeExtensionPopup();
    if (this.menu) this.closeMenu({ refocus: false });
    const browserStyle = Extensions.browserAction(extension)?.browserStyle;
    const popup = new PanelPopup(extension, this.document, url, browserStyle);
    const shown = { id: extension.id, popup, paneId };
    this.extensionPopup = shown;
    const panel = popup.panel;
    if (!focus) panel.setAttribute("noautofocus", "true");
    let hadKeyboard = false;
    panel.addEventListener(
      "popuphiding",
      () => {
        hadKeyboard = this.document.activeElement === panel || panel.contains(this.document.activeElement);
      },
      { once: true },
    );
    panel.addEventListener(
      "popuphidden",
      () => {
        if (this.extensionPopup === shown) this.extensionPopup = null;
        this.extensionPopupClosed = { id: extension.id, at: Date.now() };
        // (The keyboard back to the page, if the popup had it.)
        if (hadKeyboard && !this.menu && !this.window.closed) this.focusPage();
      },
      { once: true },
    );
    await popup.contentReady;
    if (popup.destroyed || this.extensionPopup !== shown || this.window.closed) {
      if (!popup.destroyed) popup.destroy();
      return;
    }
    try {
      panel.openPopup(this.extensionAnchor(rect), { position: "bottomright topright" });
    } catch (error) {
      popup.destroy();
      if (this.extensionPopup === shown) this.extensionPopup = null;
      console.error("Mosaic Browser: an extension's popup", error);
    }
  },

  /** The extension's popup that's open, if one is, closed. */
  closeExtensionPopup() {
    const shown = this.extensionPopup;
    this.extensionPopup = null;
    try {
      shown?.popup.closePopup();
    } catch {}
  },

  /**
   * What a popup hangs from: a spot of ours in the window's document, where
   * the button is (`rect`, in the window). (`id`: another spot, for another
   * panel, so moving one doesn't move the other's.)
   *
   * @param {Rect|null|undefined} rect not a rect: near the window's top right
   * @param {string} [id="pb-extension-anchor"] the spot's, as an element
   * @returns {HTMLElement}
   */
  extensionAnchor(rect, id = "pb-extension-anchor") {
    let anchor = this.document.getElementById(id);
    if (!anchor) {
      anchor = this.document.createElementNS("http://www.w3.org/1999/xhtml", "div");
      anchor.id = id;
      anchor.style.cssText = "position: fixed; pointer-events: none; left: 0; top: 0; width: 0; height: 0;";
      this.document.body.appendChild(anchor);
    }
    const at = isRect(rect) ? rect : { x: this.window.innerWidth - 48, y: 48, width: 32, height: 32 };
    anchor.style.left = `${Math.round(at.x)}px`;
    anchor.style.top = `${Math.round(at.y)}px`;
    anchor.style.width = `${Math.round(at.width)}px`;
    anchor.style.height = `${Math.round(at.height)}px`;
    return anchor;
  },

  /**
   * Where extension `id`'s button is, in the window: pinned in the toolbar
   * or address bar showing (the window's, or in a split the focused pane's
   * bar, if it's out), else the extensions button there; else the top
   * right of the focused page.
   *
   * @param {string|null} id null: the extensions button
   * @returns {Rect|null} null: no button showing, and no page
   */
  extensionButtonRect(id) {
    const group = this.activeGroup();
    const view = group?.layout.isSplit ? this.bars.get(group.layout.focusedPaneId)?.view : this.shellView;
    const doc = view?.visible ? view.frame.contentDocument : null;
    if (doc) {
      const pinned = [...doc.querySelectorAll(".ext-pin")].find(
        (/** @type {HTMLElement} */ el) => el.dataset.id === id,
      );
      for (const el of [pinned, doc.getElementById("extensions")]) {
        const r = el?.getClientRects().length ? el.getBoundingClientRect() : null;
        if (r?.width) return inWindow(view, r);
      }
    }
    const tab = this.focusedTab();
    const pane = tab && this.geometry.panes.find((p) => p.tabId === tab.id);
    return pane ? { x: pane.rect.x + pane.rect.width - 40, y: pane.rect.y, width: 32, height: 4 } : null;
  },

  /**
   * Firefox's own panels about extensions that hang from its toolbar's
   * buttons (hidden: window.css) hang from our extensions button instead:
   * its menu button's notices (an extension just added, with "Pin to
   * toolbar"; one updated that wants more permissions; one another program
   * put in). That "Pin to toolbar" pins it to ours; and its add-ons manager
   * is our extensions page.
   */
  hookExtensionPanels() {
    const hook = () => {
      try {
        const { PanelUI, gUnifiedExtensions } = this.window;
        if (PanelUI?._getPanelAnchor && !PanelUI.pbHooked) {
          PanelUI.pbHooked = true;
          const getPanelAnchor = PanelUI._getPanelAnchor.bind(PanelUI);
          PanelUI._getPanelAnchor = (/** @type {Element|null} */ node) =>
            node && node === PanelUI.menuButton
              ? this.extensionAnchor(this.extensionButtonRect(null), "pb-notice-anchor")
              : getPanelAnchor(node);
        }
        const { BrowserAddonUI } = this.window;
        if (BrowserAddonUI?.openAddonsMgr && !BrowserAddonUI.pbHooked) {
          BrowserAddonUI.pbHooked = true;
          BrowserAddonUI.openAddonsMgr = (/** @type {string|undefined} */ view) => this.openAddonsView(view);
        }
        if (gUnifiedExtensions?.pinToToolbar && !gUnifiedExtensions.pbHooked) {
          gUnifiedExtensions.pbHooked = true;
          const pinToToolbar = gUnifiedExtensions.pinToToolbar.bind(gUnifiedExtensions);
          gUnifiedExtensions.pinToToolbar = (/** @type {string} */ widgetId, /** @type {boolean} */ pin) => {
            const extension = Extensions.list(this.window).find((e) => Extensions.browserAction(e)?.id === widgetId);
            if (!extension) return pinToToolbar(widgetId, pin);
            return Extensions.pin(extension.id, pin ? "toolbar" : null);
          };
        }
      } catch (error) {
        console.error("Mosaic Browser: extensions' panels", error);
      }
    };
    if (this.document.readyState === "complete") return hook();
    const onLoad = (/** @type {Event} */ event) => {
      if (event.target !== this.document) return;
      this.window.removeEventListener("load", onLoad);
      this.window.setTimeout(hook, 0);
    };
    this.window.addEventListener("load", onLoad);
    return undefined;
  },

  /**
   * Right-clicking a pinned button (or one in the list): where it's
   * pinned, where it may run, its card on the extensions page, removing it.
   * Under `rect`.
   *
   * @param {string} id the extension's
   * @param {Rect} rect in the window
   */
  async openExtensionMenu(id, rect) {
    if (!isRect(rect)) return;
    const own = await this.extensionOwnMenu(id);
    if (own)
      this.openMenu(
        { kind: "extension", id, name: own.name },
        { items: own.items },
        { x: startX(rect), y: rect.y + rect.height + BELOW },
      );
  },

  /**
   * An extension's own menu (openExtensionMenu's; and the one over the list,
   * one of its extensions right-clicked there): its name, and its items.
   *
   * @param {string} id the extension's
   * @returns {Promise<{ name: string, items: MenuEntry[] }|null>}
   *   null: there's no such extension running
   */
  async extensionOwnMenu(id) {
    const extension = Extensions.get(id);
    if (!extension) return null;
    const addon = await AddonManager.getAddonByID(id).catch(/** @returns {*} */ () => null);
    const hasButton = Boolean(Extensions.button(extension, null));
    const place = Extensions.pins()[id] ?? null;
    const access = Extensions.access(id);
    const never = extension.manifest?.incognito === "not_allowed";
    const canPrivate = Boolean(addon && addon.permissions & AddonManager.PERM_CAN_CHANGE_PRIVATEBROWSING_ACCESS);
    /** @type {MenuEntry[]} */
    const items = [
      {
        id: "pin-toolbar",
        label: t("extensions-menu-pin-toolbar"),
        icon: "pin",
        checked: place === "toolbar",
        disabled: !hasButton,
      },
      {
        id: "pin-address",
        label: t("extensions-menu-pin-address"),
        icon: "pin-address",
        checked: place === "address",
        disabled: !hasButton,
      },
      "-",
      {
        id: "access-private",
        label: t("extensions-allow-private"),
        icon: "private",
        checked: access.private,
        disabled: never || !canPrivate,
      },
      { id: "access-tor", label: t("extensions-allow-tor"), icon: "tor", checked: access.tor, disabled: never },
      { id: "access-sandbox", label: t("extensions-allow-sandbox"), icon: "sandbox", checked: access.sandbox },
      "-",
      { id: "manage", label: t("extensions-menu-manage-one"), icon: "settings" },
      {
        id: "remove",
        label: t("extensions-menu-remove"),
        icon: "trash",
        danger: true,
        disabled: !(addon && addon.permissions & AddonManager.PERM_CAN_UNINSTALL),
      },
    ];
    return { name: extension.name, items };
  },

  /**
   * From a pinned button's own menu (opened from a view: `rect` there).
   *
   * @param {UiView} view
   * @param {string} id the extension's
   * @param {Rect} rect
   */
  openExtensionMenuIn(view, id, rect) {
    if (isRect(rect)) this.openExtensionMenu(String(id), inWindow(view, rect));
  },

  /**
   * What was chosen in an extension's own menu (openExtensionMenu), for the
   * extension it's open for: pinned to the toolbar or the address bar
   * (unpinned, if it's there already), allowed in private, Tor or sandbox tabs
   * or no longer, its card on the extensions page, or removed (asked first).
   * Nothing's done if that menu isn't the one open.
   *
   * @param {string} type 'pin-toolbar', 'pin-address', 'access-private',
   *   'access-tor', 'access-sandbox', 'manage' or 'remove'
   */
  runExtensionAction(type) {
    const menu = this.menu;
    if (menu?.kind !== "extension") return undefined;
    return this.runExtensionActionOn(menu, type);
  },

  /**
   * What was chosen in an extension's own menu done to it, the menu closed
   * first (runExtensionAction's; and the one over the list's,
   * runExtensionsAction).
   *
   * @param {{ id: string, name: string }} menu the extension's id and name
   * @param {string} type as runExtensionAction's
   * @returns {*} nothing of use
   */
  runExtensionActionOn(menu, type) {
    switch (type) {
      case "pin-toolbar":
      case "pin-address": {
        this.closeMenu({ refocus: false });
        const place = type === "pin-toolbar" ? "toolbar" : "address";
        return Extensions.pin(menu.id, Extensions.pins()[menu.id] === place ? null : place);
      }
      case "access-private":
      case "access-tor":
      case "access-sandbox": {
        this.closeMenu({ refocus: false });
        const kind = /** @type {"private"|"tor"|"sandbox"} */ (type.slice("access-".length));
        return Extensions.setAccess(menu.id, kind, !Extensions.access(menu.id)[kind]);
      }
      case "manage":
        this.closeMenu({ refocus: false });
        return this.manageExtensions(menu.id);
      case "remove":
        this.closeMenu({ refocus: false });
        return this.askToRemoveExtension(menu.id, menu.name);
    }
    return undefined;
  },

  // ---- Extensions' items in a page's menu ----

  /**
   * What extensions add to a page's right-click menu (their menus API), as
   * our menu has items: Firefox puts them in its own menu as it's made
   * (ext-menus.js's gMenuBuilder, before ours stands in for it), and they're
   * read from there: each one's label, icon, check, and its submenu (an
   * extension's several, under its name, as Firefox has them). Only those
   * of extensions allowed in the page's tab (Extensions.allowedIn).
   * Firefox's elements for them go in `elements`, by index, for one to be
   * chosen (runExtensionMenuItem).
   *
   * @param {Element} popup Firefox's context menu for the page
   * @param {MosaicTab} tab
   * @param {XULElement[]} elements filled in
   * @returns {MenuEntry[]} each's id "ext:<index>"; "-": a divider
   */
  extensionMenuItems(popup, tab, elements) {
    const builder = this.extensionMenuBuilder();
    if (!builder || builder.xulMenu !== popup) return [];
    const userContextId = tab.gtab.userContextId;
    const allowed = Extensions.running()
      .filter((extension) => Extensions.allowedIn(extension.id, userContextId))
      .map((extension) => `${widgetIdOf(extension.id)}-menuitem-`);
    /** @type {(el: XULElement & { menupopup?: Element }) => MenuEntry} */
    const entryOf = (el) => {
      if (el.localName === "menuseparator") return "-";
      const type = el.getAttribute("type");
      /** @type {MenuItem & { image: string|null, imageFallback: string|null, isName: boolean }} */
      const entry = {
        id: `ext:${elements.push(el) - 1}`,
        label: el.getAttribute("label") || "",
        isName: true,
        icon: null,
        image: el.getAttribute("image") || null,
        imageFallback: null,
        disabled: el.getAttribute("disabled") === "true",
        checked: type === "checkbox" || type === "radio" ? el.getAttribute("checked") === "true" : null,
      };
      if (el.localName === "menu") {
        const children = [...((el.menupopup ?? el.querySelector("menupopup"))?.children ?? [])];
        entry.submenu = tidy(children.filter((/** @type {XULElement} */ child) => !child.hidden).map(entryOf));
      }
      return entry;
    };
    const top = [...popup.children].filter(
      (/** @type {XULElement} */ el) =>
        el.classList.contains("webextension-menuitem") &&
        !el.hidden &&
        allowed.some((prefix) => el.id.startsWith(prefix)),
    );
    return tidy(top.map(entryOf));
  },

  /**
   * Firefox's maker of extensions' menu items, if an extension has any
   * (its code's there then); told, as it makes them again for the menu
   * that's open (an extension's menus.refresh), to tell ours too.
   *
   * @returns {ExtensionMenuBuilder|null}
   */
  extensionMenuBuilder() {
    const builder = ExtensionParent.apiManager.global?.gMenuBuilder ?? null;
    if (builder && !builder.pbWatched) {
      builder.pbWatched = true;
      const rebuildMenu = builder.rebuildMenu;
      builder.rebuildMenu = function (/** @type {*[]} */ ...args) {
        const made = rebuildMenu.apply(this, args);
        try {
          this.xulMenu?.documentGlobal?.pbShell?.extensionMenuChanged?.();
        } catch (error) {
          console.error("Mosaic Browser: extensions' menu items", error);
        }
        return made;
      };
    }
    return builder;
  },

  /**
   * A page's menu with its own items on top, and extensions' at the bottom,
   * after a divider.
   *
   * @param {MenuEntry[]} items
   * @param {MenuEntry[]} extensionItems
   * @returns {MenuEntry[]}
   */
  pageMenuWithExtensions(items, extensionItems) {
    if (!extensionItems.length) return items;
    return [...items, ...(items.at(-1) === "-" ? [] : /** @satisfies {MenuEntry[]} */ (["-"])), ...extensionItems];
  },

  /**
   * One chosen (`type`: "ext:<index>"): Firefox's element for it does what
   * it does when it's chosen from Firefox's menu (tells the extension, with
   * what the menu was for; checks or unchecks it).
   *
   * @param {ShellFields["pageContext"]} page the page menu's context, with its
   *   `extensionElements`
   * @param {string} type
   */
  runExtensionMenuItem(page, type) {
    const el = page?.extensionElements?.[Number(type.slice("ext:".length))];
    try {
      el?.doCommand();
    } catch (error) {
      console.error("Mosaic Browser: an extension's menu item", error);
    }
    this.focusPage();
  },

  /**
   * Firefox's menu for a page let go of: its extensions' items with it (as
   * Firefox does once its menu's hidden, which, ours shown in its place,
   * never is), and the extensions told the menu's gone.
   *
   * @param {Element} popup Firefox's context menu
   */
  endExtensionMenu(popup) {
    const builder = ExtensionParent.apiManager.global?.gMenuBuilder;
    if (builder?.xulMenu !== popup) return;
    try {
      builder.handleEvent({ type: "popuphidden", target: popup });
    } catch (error) {
      console.error("Mosaic Browser: extensions' menu items", error);
    }
  },

  /**
   * An extension made its items again (menus.refresh) while a page's menu
   * is open: it shows them.
   */
  extensionMenuChanged() {
    const page = this.pageContext;
    const menu = this.menu;
    if (menu?.kind !== "page" || !page || !menu.items) return;
    const tab = this.anyTab?.(menu.tabId) ?? this.tabs.get(menu.tabId);
    if (!tab) return;
    page.extensionElements = [];
    const extensionItems = this.extensionMenuItems(page.popup, tab, page.extensionElements);
    this.menuView.webContents.send(
      "menu:update",
      withKeyLabels({ items: this.pageMenuWithExtensions(menu.items, extensionItems) }),
    );
  },

  // ---- Where an extension may run, asked as it's added ----

  /**
   * Firefox asking whether to add an extension (what it may do, and
   * whether it may run in private windows): where it may run asked as
   * well, beside that, as checkboxes of the same kind: private tabs (in
   * place of Firefox's own, private windows, which go with it), Tor tabs
   * and sandbox tabs; kept for it once it's added. (Its other questions,
   * more permissions for one added already, as they are.)
   *
   * @param {Function} show Firefox's, that shows the question
   * @param {Array<*>} args what it was called with: [browser, id, message,
   *   anchorId, mainAction, secondaryActions, options]
   * @returns {*} what `show` gives back
   */
  askExtensionAccess(show, args) {
    const [browser, id, message, anchorId, mainAction, secondaryActions, options] = args;
    const ui = options.customElementOptions;
    const asked = Extensions.askedAbout(browser, options.name ?? ui.strings?.addonName);
    if (!asked) return show(...args);
    const stored = Extensions.allAccess()[asked.id];
    const choice = {
      private: Boolean(ui.grantPrivateBrowsingAllowed),
      tor: stored?.tor ?? false,
      sandbox: stored?.sandbox ?? true,
    };
    const shell = this;
    const eventCallback = options.eventCallback;
    const ourOptions = {
      ...options,
      eventCallback(/** @type {string} */ topic, /** @type {*[]} */ ...rest) {
        if (topic === "shown") shell.showAccessChoices(ui, choice, asked);
        if (topic === "removed") shell.hideAccessChoices();
        return eventCallback?.call(this, topic, ...rest);
      },
    };
    const ourAction = {
      ...mainAction,
      callback: (/** @type {*[]} */ ...rest) => {
        Extensions.storeAccess(asked.id, { tor: choice.tor && !asked.never, sandbox: choice.sandbox });
        return mainAction.callback?.(...rest);
      },
    };
    return show(browser, id, message, anchorId, ourAction, secondaryActions, ourOptions);
  },

  /**
   * Ours, in its list of what the user may allow (Firefox's own "private
   * windows" one hidden: "private tabs" is it). Those that aren't the
   * user's to say left out: private tabs where Firefox doesn't ask about
   * private windows, and both those and Tor tabs for one that's never in
   * private windows.
   *
   * @param {{ showIncognitoCheckbox?: boolean, onPrivateBrowsingAllowedChanged?:
   *   (allowed: boolean) => void }} ui the question's customElementOptions
   * @param {{ private: boolean, tor: boolean, sandbox: boolean }} choice what's
   *   ticked to begin with; changed as the user ticks
   * @param {{ never: boolean }} asked the extension asked about
   *   (Extensions.askedAbout); `never`: it's never in private windows
   */
  showAccessChoices(ui, choice, asked) {
    const doc = this.document;
    const notice = doc.getElementById("addon-webext-permissions-notification");
    const list = /** @type {HTMLElement|null} */ (notice?.querySelector("#addon-webext-perm-list-optional"));
    if (!list) return;
    this.hideAccessChoices();
    notice.querySelector(".webext-perm-privatebrowsing")?.setAttribute("hidden", "true");
    const add = (/** @type {"private"|"tor"|"sandbox"} */ kind, /** @type {string} */ label) => {
      const item = doc.createElementNS("http://www.w3.org/1999/xhtml", "li");
      item.className = "webext-perm-optional pb-access";
      const box = /** @type {HTMLElement & { label: string, checked: boolean }} */ (doc.createElement("moz-checkbox"));
      box.label = label;
      box.checked = choice[kind];
      box.dataset.access = kind;
      box.addEventListener("change", () => {
        choice[kind] = box.checked;
        if (kind === "private") ui.onPrivateBrowsingAllowedChanged?.(box.checked);
      });
      item.append(box);
      list.append(item);
    };
    if (ui.showIncognitoCheckbox && !asked.never) add("private", t("extensions-allow-private"));
    if (!asked.never) add("tor", t("extensions-allow-tor"));
    add("sandbox", t("extensions-allow-sandbox"));
    list.hidden = false;
    const title = /** @type {HTMLElement|null} */ (notice.querySelector("#addon-webext-perm-title-optional"));
    if (title) title.hidden = false;
  },

  /** (Its panel's reused for later questions, ours left off them.) */
  hideAccessChoices() {
    const notice = this.document.getElementById("addon-webext-permissions-notification");
    for (const item of notice?.querySelectorAll(".pb-access") ?? []) item.remove();
    notice?.querySelector(".webext-perm-privatebrowsing")?.removeAttribute("hidden");
  },

  /**
   * Removing an extension: asked first, in our dialog.
   *
   * @param {string} id
   * @param {string} name the extension's, for the question
   */
  askToRemoveExtension(id, name) {
    const dialog = {
      model: () => ({
        title: t("extensions-remove-title", { name }),
        text: t("extensions-remove-text"),
        buttons: [
          { id: "remove", label: t("extensions-remove"), primary: true },
          { id: "cancel", label: t("extensions-remove-cancel") },
        ],
      }),
    };
    const run = async (/** @type {string} */ choice) => {
      if (choice !== "remove") return;
      const addon = await AddonManager.getAddonByID(id);
      if (addon && addon.permissions & AddonManager.PERM_CAN_UNINSTALL) await addon.uninstall();
    };
    const at = { x: this.window.innerWidth / 2, y: 120 };
    this.openMenu(
      {
        kind: "own-dialog",
        dialog,
        run: (/** @type {string} */ choice) =>
          run(choice).catch((error) => console.error("Mosaic Browser: removing an extension", error)),
      },
      { dialog: dialog.model() },
      at,
    );
  },

  // ---- The extensions page (ours, in place of Firefox's add-ons manager) ----

  /**
   * Brought to the front if it's open in this window, or opened beside the
   * tab in front; at `section`: an extension's card (its id), "shortcuts",
   * or the list. Answers its window once it's ready (Firefox's questions
   * about an extension can then be asked from its tab), or null.
   *
   * @param {string} [section=""]
   * @returns {Promise<Window|null>}
   */
  openExtensionsPage(section = "") {
    let pageTab = null;
    const url = section ? `${EXTENSIONS_URL}#${encodeURIComponent(section)}` : EXTENSIONS_URL;
    this.openOwnPage(url, (shown) => isPage(shown, EXTENSIONS_URL), {
      onOpen: (tab, fresh) => {
        pageTab = tab;
        // (A new one goes there itself, from its address.)
        if (!fresh) this.tellPage(tab, EXTENSIONS_URL, "extensions:go", section);
      },
    });
    return this.extensionsPageReady(pageTab);
  },

  /**
   * The window of the extensions page in `tab`, once it's loaded: looked for
   * every 50 ms, for 10 s at most. Null if it never is, or there's no tab.
   *
   * @param {MosaicTab|null} tab
   * @returns {Promise<Window|null>}
   */
  async extensionsPageReady(tab) {
    for (let tries = 0; tab && tries < EXTENSIONS_PAGE_READY_TRIES && !this.window.closed; tries++) {
      const page = tab.page;
      if (page && isPage(page.href, EXTENSIONS_URL) && page.window.document?.readyState === "complete")
        return page.window;
      await new Promise((resolve) => this.window.setTimeout(resolve, EXTENSIONS_PAGE_READY_EVERY));
    }
    return null;
  },

  /**
   * An extension's page (its card, opened): from its menu, or a click on
   * one without a button.
   *
   * @param {string|null} [id=null] null: the list
   * @returns {Promise<Window|null>} as openExtensionsPage's
   */
  manageExtensions(id = null) {
    return this.openExtensionsPage(id ?? "");
  },

  /**
   * Firefox asking for its add-ons manager at `view` ("addons://detail/<id>",
   * with "/preferences" for the extension's options, "addons://list/...",
   * "addons://shortcuts/..."): our page, there, with Firefox's ways
   * (themes, plugins...) left out; the extension's options in a tab of
   * their own. Answers as Firefox's does: the page's window.
   *
   * @param {string|undefined} view
   * @returns {Promise<Window|null>} null: the extension's options were opened
   *   instead
   * @throws {Error} if the extensions page didn't open
   */
  async openAddonsView(view) {
    const detail = /^addons:\/\/detail\/([^/]+)(\/preferences)?$/.exec(String(view ?? ""));
    const id = detail ? decodeURIComponent(detail[1]) : null;
    if (detail?.[2] && (await this.openExtensionOptions(id))) return null;
    const shown = await this.openExtensionsPage(id ?? (/^addons:\/\/shortcuts\//.test(view) ? "shortcuts" : ""));
    if (!shown) throw new Error("The extensions page didn't open");
    return shown;
  },

  /**
   * Its options page, in a tab of its own (brought to the front if it's
   * open in this window), beside `opener`, outside any sandbox (its
   * storage is its own). Answers whether it has one.
   *
   * @param {string} id
   * @param {MosaicTab|null} [opener=this.focusedTab()]
   * @returns {Promise<boolean>}
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  async openExtensionOptions(id, opener = this.focusedTab()) {
    const addon = await AddonManager.getAddonByID(String(id)).catch(/** @returns {*} */ () => null);
    const url = addon?.isActive ? addon.optionsURL : null;
    if (!url || this.window.closed) return false;
    const open = [...this.tabs.values()].find((t) => this.urlOf(t) === url);
    if (open) {
      this.showTab(open);
      return true;
    }
    const tab = this.openTab(url, { userContextId: 0, place: () => {} });
    this.placeOpenedTab(tab.id, opener?.id ?? tab.id, true);
    return true;
  },

  /**
   * What the page asks for (`tab`: its tab): every extension; one's
   * details; the keyboard shortcuts; or something done (extensionsPageAct).
   *
   * @param {MosaicTab} tab
   * @param {string} channel 'extensions:list', 'extensions:details',
   *   'extensions:shortcuts' or 'extensions:act'
   * @param {Array<*>} args what the page sent with it: an id for details; type,
   *   id and arg for act
   * @returns {Promise<*>} null for anything else
   */
  async answerExtensionsPage(tab, channel, [a, b, c]) {
    switch (channel) {
      case "extensions:list":
        return Extensions.installed();
      case "extensions:details":
        return Extensions.details(String(a));
      case "extensions:shortcuts":
        return Extensions.shortcuts();
      case "extensions:act":
        return this.extensionsPageAct(tab, String(a), String(b ?? ""), c ?? null);
    }
    return null;
  },

  /**
   * `type` done to extension `id` (`arg`: what to): switched on or off,
   * removed (asked first), its options opened, pinned, allowed in private
   * windows or on restricted sites, updated as it says, an optional
   * permission allowed or taken back ({ key, type, on }), updates looked
   * for (all, without `id`), a command's shortcut changed ({ name,
   * shortcut }: null for the extension's own); or, for none, the page's
   * own: finding more (`arg`: what to search for), installing from a file,
   * our settings, Mozilla's help. Answers what the page shows of it: an
   * update count, why a shortcut can't be had.
   *
   * @param {MosaicTab} tab the page's
   * @param {string} type
   * @param {string} id "": none
   * @param {*} arg
   * @returns {Promise<*>}
   */
  async extensionsPageAct(tab, type, id, arg) {
    switch (type) {
      case "switch":
        return this.switchExtension(tab, id, Boolean(arg));
      case "remove": {
        const addon = await AddonManager.getAddonByID(id).catch(/** @returns {*} */ () => null);
        return addon ? this.askToRemoveExtension(id, addon.name) : undefined;
      }
      case "options":
        return this.openExtensionOptions(id, tab);
      case "pin": {
        const extension = Extensions.get(id);
        return extension && Extensions.button(extension, null) ? Extensions.pin(id, arg) : undefined;
      }
      case "private":
        return Extensions.setPrivate(id, Boolean(arg));
      case "access":
        return Extensions.setAccess(id, String(arg?.kind ?? ""), Boolean(arg?.on));
      case "restricted":
        return Extensions.setRestricted(id, Boolean(arg));
      case "updates":
        return Extensions.setUpdates(id, String(arg));
      case "permission":
        return Extensions.setPermission(id, String(arg?.key ?? ""), String(arg?.type ?? ""), Boolean(arg?.on));
      case "check-updates":
        return Extensions.checkUpdates(id || null);
      case "shortcut":
        return Extensions.setShortcut(
          this.window,
          id,
          String(arg?.name ?? ""),
          arg?.shortcut === null ? null : String(arg?.shortcut ?? ""),
        );
      case "homepage": {
        const details = await Extensions.details(id);
        return details?.homepage ? this.openFromPage(tab, details.homepage, "foreground") : undefined;
      }
      case "find": {
        const query = String(arg ?? "")
          .trim()
          .slice(0, 200);
        return this.openFromPage(
          tab,
          query
            ? AddonRepository.getSearchURL(query)
            : Services.urlFormatter.formatURLPref("extensions.getAddons.link.url"),
          "foreground",
        );
      }
      case "install-file":
        return this.installExtensionsFromFile(tab);
      case "settings":
        return this.openSettingsPage();
      case "support":
        return this.openFromPage(
          tab,
          `${Services.urlFormatter.formatURLPref("app.support.baseURL")}addons-help`,
          "foreground",
        );
    }
    return undefined;
  },

  /**
   * Switched on, or off. One another program put in, never switched on
   * here, asks first (from the page, as Firefox's manager asks it), with
   * what it may do.
   *
   * @param {MosaicTab} tab the extensions page's, where it's asked
   * @param {string} id
   * @param {boolean} on
   */
  async switchExtension(tab, id, on) {
    const addon = await AddonManager.getAddonByID(id).catch(/** @returns {*} */ () => null);
    if (!addon) return undefined;
    if (!on) return addon.disable();
    const permissions = addon.installPermissions;
    if (!addon.isWebExtension || addon.seen || !(permissions?.origins.length || permissions?.permissions.length))
      return addon.enable();
    const icon = await Extensions.decodedIcon(addon.iconURL);
    return new Promise((/** @type {(value?: *) => void} */ resolve) => {
      const info = {
        type: "sideload",
        addon,
        icon,
        permissions,
        resolve() {
          addon.markAsSeen();
          addon.enable().then(resolve, resolve);
        },
        reject: () => resolve(),
      };
      Services.obs.notifyObservers(
        { wrappedJSObject: { target: tab.gtab.linkedBrowser, info } },
        "webextension-permission-prompt",
      );
    });
  },

  /**
   * Extensions from files (.xpi) the user picks, installed as Firefox's
   * manager installs them: what each may do asked first.
   *
   * @param {MosaicTab} tab the extensions page's, where what each may do is asked
   */
  installExtensionsFromFile(tab) {
    const picker = Cc["@mozilla.org/filepicker;1"].createInstance(Ci.nsIFilePicker);
    picker.init(this.window.browsingContext, t("extensions-install-title"), Ci.nsIFilePicker.modeOpenMultiple);
    try {
      picker.appendFilter(t("extensions-install-filter"), "*.xpi;*.jar;*.zip");
      picker.appendFilters(Ci.nsIFilePicker.filterAll);
    } catch {}
    picker.open(async (result) => {
      if (result !== Ci.nsIFilePicker.returnOK) return;
      const browser = tab.gtab.linkedBrowser;
      for (const file of picker.files) {
        try {
          const install = await AddonManager.getInstallForFile(file, null, {
            source: "about:addons",
            method: "install-from-file",
          });
          AddonManager.installAddonFromAOM(browser, browser.documentURI ?? Services.io.newURI(EXTENSIONS_URL), install);
        } catch (error) {
          console.error("Mosaic Browser: installing an extension from a file", error);
        }
      }
    });
  },
};
