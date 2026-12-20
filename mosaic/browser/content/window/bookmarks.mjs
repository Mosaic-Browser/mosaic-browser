// @ts-check
/**
 * @file
 * Bookmarks in a window (modules/Bookmarks.sys.mjs: Firefox's own): the
 * star in the address bars (filled for a page that's bookmarked; clicked,
 * or Ctrl+D, it bookmarks the page and asks what it's called and where it
 * goes), and the sidebar's Bookmarks panel's menus, new folders and what's
 * dragged about in it. (Part of a window's Shell: shell.mjs.)
 */
import { isPoint, copyText, t, normalizeInput } from "./common.mjs";

const { Bookmarks } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Bookmarks.sys.mjs");
const { SPLIT_SIDES } = ChromeUtils.importESModule("chrome://mosaic/content/modules/core/context-menu.sys.mjs");

const BOOKMARKABLE = /^(https?|file|ftp):/i;
const BOOKMARKED_KEPT = 200; // addresses whose star is remembered (those looked at least lately forgotten)

/**
 * The Shell's part for bookmarks: the address bars' star and what it asks, and
 * the menus, new folders and moves of the sidebar's Bookmarks panel (the
 * bookmarks bar's entries have the same menu).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Whether the page at `url` is bookmarked, as far as is known (looked up
   * the first time, the state sent again once it's known); null for a page
   * that can't be (ours, a blank one): no star.
   *
   * @param {string} url
   * @returns {boolean|null} false until it's been looked up
   */
  bookmarkedState(url) {
    if (!BOOKMARKABLE.test(url ?? "")) return null;
    this.bookmarked ??= new Map();
    if (this.bookmarked.has(url)) {
      const known = this.bookmarked.get(url);
      this.bookmarked.delete(url); // (to the end: looked at lately)
      this.bookmarked.set(url, known);
      return known;
    }
    this.bookmarked.set(url, false);
    if (this.bookmarked.size > BOOKMARKED_KEPT) this.bookmarked.delete(this.bookmarked.keys().next().value);
    Bookmarks.forUrl(url)
      .then((found) => {
        if (this.window.closed || !this.bookmarked.has(url)) return;
        this.bookmarked.set(url, Boolean(found));
        if (found) this.sendStateSoon();
      })
      .catch(() => {});
    return false;
  },

  /**
   * Bookmarks changed (anywhere): the stars looked up again, and the
   * sidebar's panel told.
   */
  bookmarksChanged() {
    this.bookmarked?.clear();
    this.sendStateSoon();
    this.sidebarChanged?.("bookmarks");
    this.sendBookmarksBar?.();
  },

  /**
   * The star (or Ctrl+D) for `tab`'s page: bookmarked, if it wasn't, and
   * what it's called and where it goes asked, under `point` (the star's).
   *
   * @param {MosaicTab|null} [tab=this.focusedTab()] a tab of the window's; null:
   *   nothing's done
   * @param {{ x: number, y: number }|null} [point=null] in the window; null:
   *   near its top, in the middle
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  async bookmarkPage(tab = this.focusedTab(), point = null) {
    if (!tab) return;
    const url = this.urlOf(tab);
    // (One at a time for a page: Ctrl+D pressed twice quickly makes one.)
    if (!BOOKMARKABLE.test(url) || this.bookmarking?.has(url)) return;
    (this.bookmarking ??= new Set()).add(url);
    let there, bookmark;
    try {
      there = await Bookmarks.forUrl(url);
      bookmark = there ?? (await Bookmarks.add({ url, title: this.titleOf(tab) }));
    } finally {
      this.bookmarking.delete(url);
    }
    if (!bookmark || this.window.closed) return;
    this.bookmarked?.set(url, true);
    this.sendStateSoon();
    const at = isPoint(point) ? point : { x: this.window.innerWidth / 2, y: 96 };
    this.editBookmark({ guid: bookmark.guid, title: bookmark.title, parentGuid: bookmark.parentGuid, url }, at, {
      added: !there,
    });
  },

  /**
   * What a bookmark's called and where it goes, changed (or the bookmark
   * taken away; from the star's, every one of its page's, so it isn't
   * bookmarked any more).
   *
   * @param {{ guid: string, title: string, parentGuid: string, url: string }}
   *   bookmark
   * @param {{ x: number, y: number }} point where it's asked, in the window
   * @param {object} [options]
   * @param {boolean} [options.added=false] the page was bookmarked just now: it
   *   says so
   * @param {boolean} [options.fromSidebar=false] from the panel's menu, not the
   *   star: its address can be changed too, it can be cancelled, and Remove takes
   *   this bookmark alone
   */
  async editBookmark(bookmark, point, { added = false, fromSidebar = false } = {}) {
    const folders = await Bookmarks.folders();
    if (this.window.closed) return;
    const model = {
      title: t(added ? "prompts-bookmark-added" : "prompts-bookmark-edit"),
      fields: [
        { id: "title", label: t("prompts-field-name"), value: bookmark.title ?? "" },
        ...(fromSidebar ? [{ id: "url", label: t("prompts-bookmark-address"), value: bookmark.url ?? "" }] : []),
      ],
      choices: folders.map((f) => ({ id: f.guid, label: f.title, depth: f.depth })),
      chosen: bookmark.parentGuid ?? Bookmarks.root,
      buttons: [
        { id: "save", label: t(added ? "prompts-bookmark-done" : "prompts-button-save"), primary: true },
        { id: "remove", label: t("prompts-bookmark-remove") },
        ...(fromSidebar ? [{ id: "cancel", label: t("prompts-button-cancel") }] : []),
      ],
    };
    const run = (
      /** @type {string} */ choice,
      /** @type {Record<string, string>} */ fields,
      /** @type {string|null} */ folder,
    ) => {
      if (choice === "remove")
        return (fromSidebar ? Bookmarks.remove(bookmark.guid) : Bookmarks.removeUrl(bookmark.url)).catch((error) =>
          console.error("Mosaic Browser: removing a bookmark", error),
        );
      if (choice !== "save") return undefined;
      /** @type {{ title: string, url?: string, parentGuid?: string }} */
      const changes = { title: String(fields.title ?? "").trim() || bookmark.title || bookmark.url };
      // (An address as it's typed in an address bar, "example.com/page"
      // too: with its scheme. Something that isn't one, a search: left as
      // it was.)
      if (fromSidebar && fields.url) {
        const typed = normalizeInput(String(fields.url));
        if (typed && !typed.isSearch) changes.url = typed.url;
      }
      if (folder && folder !== bookmark.parentGuid) changes.parentGuid = folder;
      return Bookmarks.update(bookmark.guid, changes).catch((error) =>
        console.error("Mosaic Browser: changing a bookmark", error),
      );
    };
    this.openMenu({ kind: "own-dialog", sidebar: fromSidebar, run }, { dialog: model }, point);
  },

  /**
   * A bookmark or folder right-clicked in the sidebar's panel (`entry`: as
   * the panel has it), or on the bookmarks bar (not `sidebar`: it stays as
   * the sidebar goes).
   *
   * @param {BookmarkEntry} entry a bookmark or a folder
   * @param {{ x: number, y: number }} point where it opens, in the window
   * @param {object} [options]
   * @param {boolean} [options.sidebar=true]
   */
  openBookmarkMenu(entry, point, { sidebar = true } = {}) {
    if (!entry || typeof entry !== "object" || !isPoint(point)) return;
    this.openMenu({ kind: "bookmark", sidebar, entry, point }, { items: this.bookmarkMenuItems(entry) }, point);
  },

  /**
   * A bookmark's or folder's menu, its items (openBookmarkMenu's; and the one
   * over a folder's menu on the bookmarks bar, bookmarks-bar.mjs).
   *
   * @param {BookmarkEntry} entry as openBookmarkMenu's
   * @returns {MenuEntry[]}
   */
  bookmarkMenuItems(entry) {
    const folder = entry.kind === "folder";
    return folder
      ? [
          { id: "new-folder", label: t("menus-bookmark-new-folder"), icon: "new-folder" },
          ...(entry.root
            ? []
            : /** @satisfies {MenuEntry[]} */ ([
                { id: "rename", label: t("menus-bookmark-rename"), icon: "file" },
                "-",
                { id: "delete", label: t("menus-bookmark-delete-folder"), icon: "trash", danger: true },
              ])),
        ]
      : [
          { id: "open", label: t("menus-bookmark-open"), icon: "globe" },
          { id: "open-tab", label: t("menus-bookmark-open-tab"), icon: "new-tab" },
          { id: "open-background", label: t("menus-bookmark-open-background"), icon: "new-tab" },
          { id: "open-sandbox", label: t("menus-bookmark-open-sandbox"), icon: "sandbox" },
          { id: "open-private", label: t("menus-bookmark-open-private"), icon: "private" },
          ...(/^https?:/i.test(entry.url ?? "")
            ? [{ id: "open-tor", label: t("menus-bookmark-open-tor"), icon: "tor" }]
            : []),
          {
            id: "open-split",
            label: t("menus-bookmark-open-split"),
            icon: "split",
            submenu: SPLIT_SIDES.map(
              /** @returns {MenuEntry} */ (side) => ({
                id: "open-split",
                arg: side,
                label: t(`menus-page-split-${side}`),
                icon: `split-${side}`,
              }),
            ),
          },
          "-",
          { id: "edit", label: t("menus-bookmark-edit"), icon: "file" },
          { id: "copy", label: t("menus-bookmark-copy"), icon: "copy" },
          { id: "new-folder", label: t("menus-bookmark-new-folder"), icon: "new-folder" },
          "-",
          { id: "delete", label: t("menus-bookmark-delete"), icon: "trash", danger: true },
        ];
  },

  /**
   * What's chosen in a bookmark's or folder's menu, done to the entry it was
   * opened on: opened (here, in a new tab, in one behind, in a sandbox, in a
   * private tab, with Tor, or in a split at side `arg`), its address copied,
   * edited, renamed (a folder), a new folder made in it or beside it, or
   * deleted.
   *
   * @param {string} type the item's id; 'close': nothing but the menu closed
   * @param {*} arg open-split's side
   * @returns {*} nothing of use
   */
  runBookmarkAction(type, arg) {
    const { entry, point } = this.menu ?? {};
    this.closeMenu({ refocus: false });
    return this.runBookmarkActionOn(entry, point, type, arg);
  },

  /**
   * What's chosen in a bookmark's or folder's menu done to `entry`, the menu
   * closed already (runBookmarkAction's; and the one over a folder's menu on
   * the bookmarks bar's, bookmarks-bar.mjs).
   *
   * @param {BookmarkEntry|null} entry as openBookmarkMenu's
   * @param {{ x: number, y: number }|null} point where its menu was opened
   * @param {string} type as runBookmarkAction's
   * @param {*} arg as runBookmarkAction's
   * @returns {*} nothing of use
   */
  runBookmarkActionOn(entry, point, type, arg) {
    if (!entry || type === "close") return undefined;
    switch (type) {
      case "open":
        return this.openFromSidebar?.(entry.url, "current");
      case "open-tab":
        return this.openFromSidebar?.(entry.url, "tab");
      case "open-background":
        return this.openFromSidebar?.(entry.url, "background");
      case "open-sandbox":
        return this.openFromSidebar?.(entry.url, "sandbox");
      case "open-private":
        return this.openFromSidebar?.(entry.url, "private");
      case "open-tor":
        return this.openFromSidebar?.(entry.url, "tor");
      case "open-split":
        return this.openFromSidebar?.(entry.url, "split", SPLIT_SIDES.includes(arg) ? arg : "right");
      case "copy":
        return copyText(entry.url ?? "");
      case "edit":
        return this.editBookmark(
          { guid: entry.guid, title: entry.title, url: entry.url, parentGuid: entry.parent },
          point,
          { fromSidebar: true },
        );
      case "rename":
        return this.askForBookmarkFolder(null, entry, point);
      case "new-folder":
        return this.askForBookmarkFolder(entry.kind === "folder" ? entry.guid : (entry.parent ?? null), null, point);
      case "delete":
        return Bookmarks.remove(entry.guid).catch((error) =>
          console.error("Mosaic Browser: deleting a bookmark", error),
        );
    }
    return undefined;
  },

  /**
   * A new folder in `parentGuid` (or ours), or folder `folder` renamed.
   *
   * @param {string|null} parentGuid
   * @param {{ guid: string, title?: string }|null} [folder=null] the folder to
   *   rename
   * @param {{ x: number, y: number }|null} [point=null] where it's asked, in
   *   the window; null: over the sidebar's panel, or near the window's top
   */
  askForBookmarkFolder(parentGuid, folder = null, point = null) {
    const g = this.sidebarGeometry?.();
    const at = isPoint(point)
      ? point
      : g
        ? { x: g.panel.x + g.panel.width / 2, y: g.panel.y + 60 }
        : { x: this.window.innerWidth / 2, y: 120 };
    const model = {
      title: t(folder ? "prompts-folder-rename" : "prompts-folder-new"),
      fields: [{ id: "title", label: t("prompts-field-name"), value: folder?.title ?? "" }],
      buttons: [
        { id: "save", label: t(folder ? "prompts-button-save" : "prompts-button-make"), primary: true },
        { id: "cancel", label: t("prompts-button-cancel") },
      ],
    };
    const run = (/** @type {string} */ choice, /** @type {Record<string, string>} */ fields) => {
      if (choice !== "save") return undefined;
      const title = String(fields.title ?? "").trim();
      if (folder) return Bookmarks.update(folder.guid, { title: title || folder.title }).catch(() => {});
      return Bookmarks.addFolder({ title, parentGuid }).catch((error) =>
        console.error("Mosaic Browser: a new folder", error),
      );
    };
    this.openMenu({ kind: "own-dialog", sidebar: true, run }, { dialog: model }, at);
  },

  /**
   * Dragged in the panel: `guid` into folder `parent`, at `index` (or its
   * end).
   *
   * @param {object} details
   * @param {string} details.guid
   * @param {string} details.parent
   * @param {number|null} details.index
   */
  moveBookmark({ guid, parent, index }) {
    if (typeof guid !== "string" || typeof parent !== "string" || guid === parent) return;
    Bookmarks.update(guid, { parentGuid: parent, index: Number.isInteger(index) ? index : undefined }).catch((error) =>
      console.error("Mosaic Browser: moving a bookmark", error),
    );
  },
};
