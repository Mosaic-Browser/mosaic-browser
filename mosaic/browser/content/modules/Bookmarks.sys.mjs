/**
 * @file
 * Bookmarks, for the sidebar's Bookmarks panel, the address bar's star (and
 * Ctrl+D), the bookmarks bar under the toolbar, and the address bar's and
 * the palette's suggestions. They're Firefox's own (Places). New ones go
 * into "Bookmarks", Firefox's "Other bookmarks" folder; what's in its
 * toolbar's folder ("Bookmarks bar": what the bookmarks bar shows) and its
 * menu's (bookmarks imported, or made in Firefox before) shows as folders
 * of their own.
 */

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const CHANGES = ["bookmark-added", "bookmark-removed", "bookmark-moved", "bookmark-title-changed", "bookmark-url-changed"];
// Firefox's own first bookmarks, in a "Mozilla Firefox" folder of its
// bookmarks menu (browser/base/content/default-bookmarks.html), which a
// profile made before ours came with. (A new one gets none: our
// default-bookmarks.html, in its place by jar.mn.)
const FIREFOX_FOLDER = "Mozilla Firefox";
const FIREFOX_DEFAULTS = new Set([
  "https://support.mozilla.org/products/firefox",
  "https://support.mozilla.org/kb/customize-firefox-controls-buttons-and-toolbars?utm_source=firefox-browser&utm_medium=default-bookmarks&utm_campaign=customize",
  "https://www.mozilla.org/contribute/",
  "https://www.mozilla.org/about/",
]);
const FIREFOX_DEFAULTS_REMOVED = "mosaic.firefoxBookmarksRemoved"; // (once: a folder like it made since is the user's)
const CHANGED_AFTER = 100; // ms: changes that come together are told of once
const TITLE_LENGTH = 300; // characters of a name kept

/**
 * Firefox's bookmarks (PlacesUtils.bookmarks).
 *
 * @returns {object}
 */
const bookmarks = () => lazy.PlacesUtils.bookmarks;

/**
 * Firefox's own folders, beside ours ("Bookmarks": its unfiled folder), as
 * they're named here.
 *
 * @returns {{ guid: string, title: string }[]} its toolbar's, its menu's and
 *   its mobile one
 */
function rootFolders() {
  const b = bookmarks();
  return [
    { guid: b.toolbarGuid, title: lazy.L10n.t("prompts-bookmarks-toolbar") },
    { guid: b.menuGuid, title: lazy.L10n.t("prompts-bookmarks-menu") },
    { guid: b.mobileGuid, title: lazy.L10n.t("prompts-bookmarks-mobile") },
  ];
}

/**
 * Whether `url` is an address a bookmark here can have: http, https, file or
 * ftp.
 *
 * @param {string} url null or undefined: no
 * @returns {boolean}
 */
const isWeb = (url) => /^(https?|file|ftp):/i.test(String(url ?? ""));
/**
 * A name as it's kept: each run of spaces one space, none at its ends, and no
 * longer than TITLE_LENGTH.
 *
 * @param {string} title null or undefined: ""
 * @returns {string}
 */
const cleanTitle = (title) => String(title ?? "").replace(/\s+/g, " ").trim().slice(0, TITLE_LENGTH);

/**
 * An entry of Firefox's tree (PlacesUtils.promiseBookmarksTree) as ours:
 * { guid, kind: 'bookmark' | 'folder' | 'separator', title, url, children,
 * parent, index } (the folder it's in, and where in it).
 *
 * @param {object} node a node of Firefox's tree
 * @param {string} parent the guid of the folder it's in
 * @param {number} index
 * @returns {object}
 */
function entryOf(node, parent, index) {
  const place = { guid: node.guid, parent, index };
  if (node.type === lazy.PlacesUtils.TYPE_X_MOZ_PLACE_SEPARATOR) return { ...place, kind: "separator" };
  if (node.type === lazy.PlacesUtils.TYPE_X_MOZ_PLACE_CONTAINER) {
    return { ...place, kind: "folder", title: node.title || lazy.L10n.t("prompts-bookmarks-untitled-folder"), children: (node.children ?? []).map((child, i) => entryOf(child, node.guid, i)) };
  }
  return { ...place, kind: "bookmark", title: node.title || "", url: node.uri ?? "" };
}

/**
 * What's in folder `guid`, as ours (entryOf).
 *
 * @param {string} guid
 * @returns {Promise<object[]>} empty if it can't be read
 */
async function read(guid) {
  try {
    return (await lazy.PlacesUtils.promiseBookmarksTree(guid))?.children?.map((child, i) => entryOf(child, guid, i)) ?? [];
  } catch {
    return [];
  }
}

/**
 * Bookmarks, as the browser's own parts use them: read (the bar's, the panel's
 * tree, the folders, the one for an address, a search), added, changed, moved
 * and removed, and a callback once they've changed.
 */
export const Bookmarks = {
  /**
   * Where new bookmarks go (shown as "Bookmarks").
   *
   * @type {string}
   */
  get root() {
    return bookmarks().unfiledGuid;
  },

  /**
   * The bookmarks bar's folder ("Bookmarks bar": Firefox's toolbar's).
   *
   * @type {string}
   */
  get bar() {
    return bookmarks().toolbarGuid;
  },

  /**
   * What the bookmarks bar shows: its folder's entries (`items`), and ours
   * (`other`: "Bookmarks", a folder at its end).
   *
   * @returns {Promise<{ items: object[], other: object[] }>} entries as entryOf
   *   gives them
   */
  async barEntries() {
    return { items: await read(this.bar), other: await read(this.root) };
  },

  /**
   * `guid` moved into folder `parentGuid`, before `beforeGuid` there (or
   * at its end).
   *
   * @param {string} guid
   * @param {string} parentGuid
   * @param {string|null} [beforeGuid=null] null: at its end
   */
  async moveBefore(guid, parentGuid, beforeGuid = null) {
    if (!guid || guid === parentGuid || guid === this.root || rootFolders().some((f) => f.guid === guid)) return;
    const item = await bookmarks().fetch(guid);
    if (!item) return;
    let index = bookmarks().DEFAULT_INDEX;
    const before = beforeGuid && beforeGuid !== guid ? await bookmarks().fetch(beforeGuid) : null;
    if (before && before.parentGuid === parentGuid) {
      index = before.index;
      // (Taken out from before it first, the place moves up one.)
      if (item.parentGuid === parentGuid && item.index < index) index -= 1;
    } else if (beforeGuid === guid) return;
    await bookmarks().update({ guid, parentGuid, index });
  },

  /**
   * Everything, as the panel shows it: ours at the top, then Firefox's own
   * folders that have anything in them.
   *
   * @returns {Promise<object[]>} entries as entryOf gives them; Firefox's own
   *   folders with `root: true`
   */
  async tree() {
    const entries = await read(this.root);
    for (const folder of rootFolders()) {
      const children = await read(folder.guid);
      if (children.length) entries.push({ guid: folder.guid, kind: "folder", title: folder.title, root: true, parent: null, index: 0, children });
    }
    return entries;
  },

  /**
   * Firefox's own first bookmarks gone from a profile made before ours, once
   * (and only while the folder is still just those).
   */
  async removeFirefoxDefaults() {
    if (Services.prefs.getBoolPref(FIREFOX_DEFAULTS_REMOVED, false)) return;
    try {
      const menu = await lazy.PlacesUtils.promiseBookmarksTree(bookmarks().menuGuid);
      for (const folder of menu?.children ?? []) {
        if (folder.type !== lazy.PlacesUtils.TYPE_X_MOZ_PLACE_CONTAINER || folder.title !== FIREFOX_FOLDER) continue;
        const urls = (folder.children ?? []).map((child) => child.uri);
        if (urls.length !== FIREFOX_DEFAULTS.size || !urls.every((url) => FIREFOX_DEFAULTS.has(url))) continue;
        await bookmarks().remove(folder.guid);
      }
      Services.prefs.setBoolPref(FIREFOX_DEFAULTS_REMOVED, true);
    } catch (error) {
      console.error("Mosaic Browser: Firefox's first bookmarks", error);
    }
  },

  /**
   * Every folder a bookmark can go into, in order, each with how deep it is:
   * { guid, title, depth }.
   *
   * @returns {Promise<{ guid: string, title: string, depth: number }[]>}
   */
  async folders() {
    const out = [{ guid: this.root, title: lazy.L10n.t("prompts-bookmarks-root"), depth: 0 }];
    const walk = (entries, depth) => {
      for (const entry of entries) {
        if (entry.kind !== "folder") continue;
        out.push({ guid: entry.guid, title: entry.title, depth });
        walk(entry.children, depth + 1);
      }
    };
    walk(await this.tree(), 1);
    // (The bookmarks bar's, though there's nothing in it yet: to put one there.)
    if (!out.some((f) => f.guid === this.bar)) out.push({ guid: this.bar, title: lazy.L10n.t("prompts-bookmarks-toolbar"), depth: 1 });
    return out;
  },

  /**
   * The bookmark for `url`, if there is one (the latest made, of several):
   * { guid, title, parentGuid }.
   *
   * @param {string} url
   * @returns {Promise<{ guid: string, title: string, parentGuid: string
   *   }|null>}
   */
  async forUrl(url) {
    if (!isWeb(url)) return null;
    let found = null;
    try {
      await bookmarks().fetch({ url }, (b) => {
        if (!found || b.dateAdded > found.dateAdded) found = b;
      });
    } catch {
      return null;
    }
    return found ? { guid: found.guid, title: found.title ?? "", parentGuid: found.parentGuid } : null;
  },

  /**
   * A new bookmark (or the one there is, for `url`), in `parentGuid`.
   *
   * @param {object} bookmark
   * @param {string} bookmark.url
   * @param {string} bookmark.title none: its address
   * @param {string|null} [bookmark.parentGuid=null] null: where new bookmarks
   *   go (root)
   * @returns {Promise<{ guid: string, title: string, parentGuid: string
   *   }|null>} null if `url` isn't one a bookmark can have (http, https, file,
   *   ftp)
   */
  async add({ url, title, parentGuid = null }) {
    if (!isWeb(url)) return null;
    const there = await this.forUrl(url);
    if (there) return there;
    const made = await bookmarks().insert({ url, title: cleanTitle(title) || url, parentGuid: parentGuid ?? this.root });
    return { guid: made.guid, title: made.title, parentGuid: made.parentGuid };
  },

  /**
   * A new folder in `parentGuid`, named `title` (or, with none, as a new folder
   * is in the interface's language). Its guid.
   *
   * @param {object} folder
   * @param {string} folder.title
   * @param {string|null} [folder.parentGuid=null] null: where new bookmarks go
   *   (root)
   * @returns {Promise<string>}
   */
  async addFolder({ title, parentGuid = null }) {
    const made = await bookmarks().insert({ type: bookmarks().TYPE_FOLDER, title: cleanTitle(title) || lazy.L10n.t("prompts-bookmarks-new-folder"), parentGuid: parentGuid ?? this.root });
    return made.guid;
  },

  /**
   * Renamed, given another address, or moved into another folder (at
   * `index`, or at its end).
   *
   * @param {string} guid
   * @param {object} [changes={}] only what's given changes
   * @param {string} [changes.title]
   * @param {string} [changes.url]
   * @param {string} [changes.parentGuid] the folder to move it into
   * @param {number} [changes.index] where in the folder: the one it's moved
   *   into, or (no `parentGuid`) the one it's in
   */
  async update(guid, { title, url, parentGuid, index } = {}) {
    const changes = { guid };
    if (title !== undefined) changes.title = cleanTitle(title);
    if (url !== undefined && isWeb(url)) changes.url = url;
    if (parentGuid) {
      changes.parentGuid = parentGuid;
      changes.index = Number.isInteger(index) && index >= 0 ? index : bookmarks().DEFAULT_INDEX;
    } else if (Number.isInteger(index) && index >= 0) {
      const item = await bookmarks().fetch(guid);
      if (!item) return;
      changes.parentGuid = item.parentGuid;
      changes.index = index;
    }
    await bookmarks().update(changes);
  },

  /**
   * The bookmark or folder `guid` removed (a folder, with what's in it). Not
   * ours ("Bookmarks"), nor Firefox's own folders.
   *
   * @param {string} guid
   */
  async remove(guid) {
    if (rootFolders().some((f) => f.guid === guid) || guid === this.root) return;
    await bookmarks().remove(guid);
  },

  /**
   * Every bookmark for `url` (the star, turned off).
   *
   * @param {string} url
   */
  async removeUrl(url) {
    const guids = [];
    await bookmarks().fetch({ url }, (b) => guids.push(b.guid)).catch(() => {});
    if (guids.length) await bookmarks().remove(guids.map((guid) => ({ guid })));
  },

  /**
   * Bookmarks whose address or name has every word of `text`: { url, title }.
   *
   * @param {string} text
   * @param {number} [limit=20] the most to give
   * @returns {Promise<{ url: string, title: string }[]>}
   */
  async search(text, limit = 20) {
    const words = String(text ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    let found = [];
    try {
      found = await bookmarks().search(words.join(" "));
    } catch {
      return [];
    }
    const out = [];
    for (const b of found) {
      if (b.type !== bookmarks().TYPE_BOOKMARK || !isWeb(b.url?.href)) continue;
      const hay = `${b.url.href} ${b.title ?? ""}`.toLowerCase();
      if (!words.every((w) => hay.includes(w))) continue;
      out.push({ url: b.url.href, title: b.title ?? "" });
      if (out.length >= limit) break;
    }
    return out;
  },

  /**
   * `callback` once bookmarks have changed, a moment after (changes that
   * come together, once).
   *
   * @param {() => void} callback
   */
  onChanged(callback) {
    let timer = null;
    PlacesObservers.addListener(CHANGES, () => {
      lazy.clearTimeout(timer);
      timer = lazy.setTimeout(callback, CHANGED_AFTER);
    });
  },
};
