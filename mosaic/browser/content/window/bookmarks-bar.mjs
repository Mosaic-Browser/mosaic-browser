// @ts-check
/**
 * @file
 * The bookmarks bar: under the toolbar (ui/bookmarks-bar.js draws it, in
 * the strip's and toolbar's own view), what's in the "Bookmarks bar" folder
 * (modules/Bookmarks.sys.mjs: Firefox's toolbar folder), each a button; a
 * folder opens a menu of what's in it; those that don't fit, a menu at its
 * end; and "Bookmarks", ours, a folder after them. It takes its height from
 * the pages (shell/panes.mjs: toolbarHeight), and goes with the toolbar where
 * that's folded away, in a split. Shown or not is the user's (Settings >
 * General, its own menu, "Show bookmarks bar"), for every window; never in
 * a page's pop-up. (Part of a window's Shell: shell.mjs.)
 */
import { Mosaic, BOOKMARKS_BAR_HEIGHT, isPoint, isRect, startX, t, withKeyLabels } from "./common.mjs";

const { Bookmarks } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Bookmarks.sys.mjs");

const OPENS = /^(https?|file|ftp):/i; // (what a bookmark opens: not a bookmarklet, say)
const LABEL_LENGTH = 80; // characters of a name in a menu
const WHERE = new Set(["current", "tab", "background"]);

/**
 * What the bar and its menus show of a folder's entries: bookmarks that
 * open, folders, and the separators between them.
 *
 * @param {BookmarkEntry} entry one of a folder's
 * @returns {boolean}
 */
const shows = (entry) => entry.kind !== "bookmark" || OPENS.test(entry.url ?? "");

/**
 * A name as a menu shows it: on one line, and no longer than LABEL_LENGTH
 * characters (cut, with an ellipsis).
 *
 * @param {string} text none: ''
 * @returns {string}
 */
const label = (text) => {
  const flat = String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
  return flat.length > LABEL_LENGTH ? `${flat.slice(0, LABEL_LENGTH - 1)}…` : flat;
};

/**
 * A folder's entries as a menu's items: a bookmark opens, a folder's a
 * submenu; "Empty" for one with nothing in it.
 *
 * @param {BookmarkEntry[]} entries as Bookmarks reads them
 * @returns {MenuEntry[]} '-': a separator
 */
function folderItems(entries) {
  /** @type {MenuEntry[]} */
  const items = [];
  for (const entry of entries.filter(shows)) {
    if (entry.kind === "separator") {
      if (items.length && items.at(-1) !== "-") items.push("-");
    } else if (entry.kind === "folder") {
      items.push({
        id: "folder",
        guid: entry.guid,
        label: label(entry.title),
        isName: true,
        icon: "folder",
        submenu: folderItems(entry.children ?? []),
      });
    } else {
      items.push({
        id: "open",
        guid: entry.guid,
        arg: entry.url,
        label: label(entry.title) || label(entry.url),
        isName: true,
        image: `page-icon:${entry.url}`,
        imageFallback: "globe",
      });
    }
  }
  if (items.at(-1) === "-") items.pop();
  return items.length ? items : [{ id: "empty", label: t("menus-bookmarks-empty-folder"), disabled: true }];
}

/**
 * The entry `guid` among `entries`, or inside their folders.
 *
 * @param {BookmarkEntry[]} entries as Bookmarks reads them
 * @param {string} guid
 * @returns {BookmarkEntry|null}
 */
function findEntry(entries, guid) {
  for (const entry of entries) {
    const found = entry.guid === guid ? entry : findEntry(entry.children ?? [], guid);
    if (found) return found;
  }
  return null;
}

/**
 * The Shell's part for the bookmarks bar: whether it's shown and how tall it
 * is, what's on it sent to be drawn, and what's done there (a bookmark opened,
 * a folder's menu, the bar's own menu, one dragged to another place).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Whether this window shows the bookmarks bar: the setting's on, and it isn't
   * a page's pop-up.
   *
   * @returns {boolean}
   */
  bookmarksBarShown() {
    return !this.popup && this.store.getSetting("bookmarksBar", true) === true;
  },

  /**
   * The height the bookmarks bar takes from the pages: none while it isn't
   * shown.
   *
   * @returns {number} px
   */
  bookmarksBarHeight() {
    return this.bookmarksBarShown() ? BOOKMARKS_BAR_HEIGHT : 0;
  },

  /** The bar set to work: what's on it sent to the strip's page as that loads. */
  startBookmarksBar() {
    this.shellView.onLoad(() => this.sendBookmarksBar());
  },

  /**
   * Shown or put away, for every window (Settings, its menu, the command).
   *
   * @param {boolean} shown anything but true: put away
   */
  setBookmarksBar(shown) {
    this.store.setSetting("bookmarksBar", shown === true);
    Mosaic.forEachShell((shell) => shell.bookmarksBarChanged?.());
  },

  /**
   * The bar was shown or put away (the setting, for every window): this
   * window's filled again, if it shows now, and its pages laid out again to
   * make room or take it back (once the window's been shown).
   */
  bookmarksBarChanged() {
    this.sendBookmarksBar();
    if (this.shown) this.applyLayout();
  },

  /**
   * What's on it, read again (as bookmarks change, and as it's shown) and
   * sent to be drawn: its folder's entries, and whether ours has any.
   */
  async sendBookmarksBar() {
    if (!this.bookmarksBarShown()) return;
    const turn = (this.bookmarksBarTurn = (this.bookmarksBarTurn ?? 0) + 1);
    let read;
    try {
      read = await Bookmarks.barEntries();
    } catch (error) {
      console.error("Mosaic Browser: the bookmarks bar", error);
      return;
    }
    if (this.window.closed || turn !== this.bookmarksBarTurn) return;
    this.bookmarksBar = read;
    this.shellView.webContents.send(
      "shell:bookmarks-bar",
      /** @satisfies {BookmarksBarShown} */ ({
        items: read.items.filter(shows).map(
          /** @returns {BookmarkEntry} */ (e) => ({
            guid: e.guid,
            kind: e.kind,
            title: e.title ?? "",
            url: e.url ?? "",
          }),
        ),
        other: read.other.some(shows),
      }),
    );
  },

  /**
   * A bookmark of the bar's opened: in the tab in front ('current'), or a
   * new one ('tab', shown; 'background').
   *
   * @param {string} url nothing's done unless it's a page's address (http,
   *   https, file or ftp)
   * @param {string} [where="current"]
   */
  openBookmark(url, where = "current") {
    if (!OPENS.test(url)) return;
    const front = this.focusedTab();
    if (where === "current" && front) {
      this.load(front, url);
      this.focusPage();
      return;
    }
    this.openTab(url, { background: where === "background" });
    this.applyLayout();
  },

  /**
   * From the bar (ui/bookmarks-bar.js).
   *
   * @param {string} type 'open', 'folder', 'other', 'more', 'menu', 'bar-menu'
   *   or 'move'
   * @param {{ guid?: string, where?: string, rect?: Rect, point?: Offset,
   *   guids?: string[], into?: string, before?: string }} arg which and where,
   *   as `type` needs; `rect` and `point` in the strip's view
   * @returns {*} nothing of use
   */
  handleBookmarksBar(type, arg) {
    const bar = this.bookmarksBar;
    if (!bar || !this.bookmarksBarShown() || !arg || typeof arg !== "object") return undefined;
    const origin = this.shellView.getBounds();
    const entry = () => bar.items.find((e) => e.guid === String(arg.guid ?? "")) ?? null;
    // (A menu under what was clicked, from its start.)
    const under = (/** @type {Rect|undefined} */ rect) =>
      isRect(rect)
        ? { x: startX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 }
        : null;
    const point = isPoint(arg.point) ? { x: origin.x + arg.point.x, y: origin.y + arg.point.y } : null;
    switch (type) {
      case "open": {
        const e = entry();
        return e?.kind === "bookmark"
          ? this.openBookmark(e.url, WHERE.has(arg.where) ? arg.where : "current")
          : undefined;
      }
      // A folder clicked: what's in it, a menu under it.
      case "folder": {
        const e = entry();
        const at = under(arg.rect);
        return e?.kind === "folder" && at
          ? this.openMenu({ kind: "bookmarks-folder" }, { items: folderItems(e.children ?? []) }, at)
          : undefined;
      }
      // "Bookmarks", ours, at its end.
      case "other": {
        const at = under(arg.rect);
        return at ? this.openMenu({ kind: "bookmarks-folder" }, { items: folderItems(bar.other) }, at) : undefined;
      }
      // Those that didn't fit (`guids`), a menu at its end.
      case "more": {
        const at = under(arg.rect);
        const hidden = new Set(Array.isArray(arg.guids) ? arg.guids.map(String) : []);
        return at && hidden.size
          ? this.openMenu(
              { kind: "bookmarks-folder" },
              { items: folderItems(bar.items.filter((e) => hidden.has(e.guid))) },
              at,
            )
          : undefined;
      }
      // One right-clicked: a bookmark's own menu, or a folder's (bookmarks.mjs).
      case "menu": {
        const e = entry();
        if (!e || !point || e.kind === "separator") return undefined;
        return this.openBookmarkMenu?.(
          { guid: e.guid, kind: e.kind, title: e.title, url: e.url, root: false, parent: e.parent ?? null },
          point,
          { sidebar: false },
        );
      }
      // The bar itself right-clicked.
      case "bar-menu":
        return point ? this.openBookmarksBarMenu(point) : undefined;
      // One dragged: before another of the bar's (or to its end), into a
      // folder of it, or into ours ('other').
      case "move": {
        const guid = String(arg.guid ?? "");
        const into =
          arg.into === "other"
            ? Bookmarks.root
            : bar.items.find((e) => e.kind === "folder" && e.guid === String(arg.into ?? ""))?.guid;
        if (!guid || (arg.into && !into)) return undefined;
        const before = !into && arg.before ? String(arg.before) : null;
        return Bookmarks.moveBefore(guid, into ?? Bookmarks.bar, before).catch((error) =>
          console.error("Mosaic Browser: moving a bookmark", error),
        );
      }
    }
    return undefined;
  },

  /**
   * The bar's own menu: the page in front put on it, a new folder, and the
   * bar put away.
   *
   * @param {{ x: number, y: number }} point where it opens, in the window
   */
  openBookmarksBarMenu(point) {
    const front = this.focusedTab();
    /** @type {MenuEntry[]} */
    const items = [
      {
        id: "add-page",
        label: t("menus-bookmarks-bar-add-page"),
        icon: "star",
        disabled: !front || !OPENS.test(this.urlOf(front)),
      },
      { id: "new-folder", label: t("menus-bookmark-new-folder"), icon: "new-folder" },
      "-",
      { id: "hide", label: t("menus-bookmarks-bar-hide"), icon: "close" },
    ];
    this.openMenu({ kind: "bookmarks-bar", point }, { items }, point);
  },

  /**
   * What's chosen in the bar's own menu: the page in front bookmarked on the
   * bar (`add-page`; one bookmarked elsewhere already is moved there), a new
   * folder on it asked for (`new-folder`), or the bar put away (`hide`).
   *
   * @param {string} type
   * @returns {*} nothing of use
   */
  runBookmarksBarAction(type) {
    const { point } = this.menu ?? {};
    this.closeMenu({ refocus: type === "new-folder" ? false : "back" });
    switch (type) {
      case "add-page": {
        const front = this.focusedTab();
        const url = front ? this.urlOf(front) : "";
        if (!OPENS.test(url)) return undefined;
        // (Bookmarked already, somewhere else: moved here.)
        return Bookmarks.add({ url, title: this.titleOf(front), parentGuid: Bookmarks.bar })
          .then((made) =>
            made && made.parentGuid !== Bookmarks.bar
              ? Bookmarks.update(made.guid, { parentGuid: Bookmarks.bar })
              : undefined,
          )
          .catch((error) => console.error("Mosaic Browser: a bookmark for the bar", error));
      }
      case "new-folder":
        return this.askForBookmarkFolder?.(Bookmarks.bar, null, point);
      case "hide":
        return this.setBookmarksBar(false);
    }
    return undefined;
  },

  /**
   * A bookmark chosen in a folder's menu ('open'), or opened with the middle
   * button ('open-background'); or one of the menu's bookmarks or folders
   * right-clicked ('context'), its own menu over it, the folder's menu staying
   * as it is beneath (ui/menu.js: onLayer). What's chosen in that one
   * ('layer') is done as in it on the bar; put away by itself ('layer-close'),
   * the folder's menu is left as it was.
   *
   * @param {string} type 'open', 'open-background', 'context', 'layer' or
   *   'layer-close'; anything else only closes the menu
   * @param {*} arg the bookmark's address; for 'context', { guid, x, y } as
   *   JSON; for 'layer', { id, arg } (the item's) as JSON
   * @returns {*} nothing of use
   */
  runBookmarksFolderAction(type, arg) {
    const parse = () => {
      try {
        return JSON.parse(String(arg));
      } catch {
        return null;
      }
    };
    if (type === "context") {
      const at = parse();
      const bar = this.bookmarksBar;
      const e = bar && isPoint(at) ? findEntry([...bar.items, ...bar.other], String(at.guid)) : null;
      if (!e || e.kind === "separator") return undefined;
      const entry = { guid: e.guid, kind: e.kind, title: e.title, url: e.url, root: false, parent: e.parent ?? null };
      const point = { x: at.x, y: at.y };
      this.menu.layer = { entry, point };
      this.menuView.webContents.send("menu:layer", withKeyLabels({ items: this.bookmarkMenuItems(entry) }), point);
      return undefined;
    }
    if (type === "layer-close") {
      this.menu.layer = null;
      return undefined;
    }
    if (type === "layer") {
      const { entry, point } = this.menu.layer ?? {};
      const pick = parse();
      if (!entry || typeof pick?.id !== "string") return undefined;
      this.closeMenu({ refocus: false });
      return this.runBookmarkActionOn(entry, point, pick.id, typeof pick.arg === "string" ? pick.arg : null);
    }
    this.closeMenu();
    if ((type === "open" || type === "open-background") && typeof arg === "string")
      this.openBookmark(arg, type === "open" ? "current" : "background");
    return undefined;
  },
};
