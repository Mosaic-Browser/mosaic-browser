// @ts-check
/**
 * @file
 * What a profile still has of what the browser no longer does: private tabs
 * with Tor, and torrents, both in it up to 1.1.3. Cleared as the browser
 * starts, before anything reads it: their folders in the profile, their
 * settings and preferences.
 *
 * Three settings aren't only cleared, but made what's nearest to what the
 * user asked for, never what would show who they are: a page kept as a Tor
 * tab in a saved split is an empty private tab (never opened from the
 * user's own address), and links from other apps set to open with Tor are
 * asked about each time (not opened in a normal tab, signed in).
 *
 * The torrents' downloaded files aren't in the profile, and stay where they
 * are. One that wasn't finished doesn't go on here: what another program
 * needs to go on with it is put in the downloads folder first (its .torrent
 * file, or its magnet link: keepTorrents), and the user's told (tell).
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   readPanes: typeof import("chrome://mosaic/content/modules/Home.sys.mjs").readPanes,
 *   DownloadsList: typeof import("chrome://mosaic/content/modules/DownloadsList.sys.mjs").DownloadsList,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   unfinishedTorrent: typeof import("chrome://mosaic/content/modules/core/old-torrents.sys.mjs").unfinishedTorrent,
 *   DownloadPaths: *,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  readPanes: "chrome://mosaic/content/modules/Home.sys.mjs",
  DownloadsList: "chrome://mosaic/content/modules/DownloadsList.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  unfinishedTorrent: "chrome://mosaic/content/modules/core/old-torrents.sys.mjs",
  DownloadPaths: "resource://gre/modules/DownloadPaths.sys.mjs",
});

const TORRENTS = "torrents"; // Transmission's folder in the profile
const FOLDERS = ["tor", TORRENTS]; // in the profile
const TORRENTS_KEPT = "leftovers.torrents"; // the store's state: unfinished torrents put in the downloads folder, till the user's told
const FILE_NAME_LONGEST = 100; // characters of a torrent's name in its file's
const PREFS = ["mosaic.torrents.", "mosaic.helpers."]; // every one that starts with these
const SETTINGS = ["torrentsFinished", "torrentsChoosing", "torrentsPeerPort", "torrentsFolders"]; // the store's
const COMMANDS = ["new-tor-tab", "new-tor-window", "tor-beside", "new-tor-circuit"]; // whose shortcuts are kept

/**
 * What each of the store's settings that had something of Tor's is now, by
 * its key: given its value, what it should be; the same value back (the
 * very one) if nothing in it was Tor's.
 *
 * @type {Record<string, (value: *) => *>}
 */
const CONVERTED = {
  /** Where links from other apps open: asked, in place of with Tor. */
  externalLinks: (value) => (value === "tor" ? "ask" : value),

  /** The shortcuts the user's changed: not for commands that are gone. */
  shortcuts: (value) => {
    if (!value || typeof value !== "object" || !COMMANDS.some((id) => id in value)) return value;
    return Object.fromEntries(Object.entries(value).filter(([id]) => !COMMANDS.includes(id)));
  },

  /** Where each extension may run: without its say on Tor tabs. */
  extensionsAccess: (value) => {
    if (!value || typeof value !== "object" || !Object.values(value).some((a) => a && "tor" in Object(a))) return value;
    return Object.fromEntries(
      Object.entries(value).map(([id, access]) => {
        const { tor: _tor, ...rest } = Object(access);
        return [id, rest];
      }),
    );
  },

  /**
   * The saved splits: a Tor tab's page is an empty private tab
   * (Home.sys.mjs: readPanes, which reads one so in any case), its address
   * and title no longer kept.
   */
  "home.splits": (value) => {
    const tors = (/** @type {*} */ split) =>
      Array.isArray(split?.panes) &&
      split.panes.some(
        (/** @type {*} */ p) => Array.isArray(p?.tabs) && p.tabs.some((/** @type {*} */ t) => t && "tor" in Object(t)),
      );
    if (!Array.isArray(value) || !value.some(tors)) return value;
    return value.map((split) => {
      if (!tors(split)) return split;
      const panes = lazy.readPanes(split.panes, split.panes.length);
      // (One not named by the user is called by its pages' titles as it's read.)
      return { ...split, ...(split.named === false && { name: "" }), panes };
    });
  },
};

/** What's left of what's gone, cleared (clear, as the browser starts), and said (tell). */
export const Leftovers = {
  clearing: /** @type {Promise<void>} */ (Promise.resolve()), // (as the browser starts, under way: tell waits for it)
  cleaned: /** @type {Promise<void>|null} */ (null), // (the store about to be written, backup and all: writeStore)

  /**
   * Everything left, cleared: the settings and preferences at once, the
   * folders soon after (one that can't be deleted now is tried again the
   * next time the browser starts). The unfinished torrents' files are put in
   * the downloads folder first: if they can't be, theirs stays, for then.
   *
   * @returns {Promise<void>} once the folders are gone
   */
  clear() {
    this.clearing = this.clearAll();
    return this.clearing;
  },

  /**
   * What clear does.
   *
   * @returns {Promise<void>}
   */
  async clearAll() {
    for (const branch of PREFS) {
      for (const name of Services.prefs.getChildList(branch)) Services.prefs.clearUserPref(name);
    }
    const store = lazy.Store.instance;
    const writing = this.clearSettings() ? this.writeStore() : null;
    // (The file couldn't be opened yet: once it has been, its settings are
    // told of as changes: Store.sys.mjs, readAgain.)
    if (store.unread)
      store.onChange((change) => {
        if (change.kind === "setting" && this.clearSetting(change.key)) this.writeStore();
      });
    await Promise.all([
      writing,
      ...FOLDERS.map(async (name) => {
        const folder = PathUtils.join(PathUtils.profileDir, name);
        try {
          if (name === TORRENTS) await this.keepTorrents(folder);
          await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
        } catch (error) {
          console.error(`Mosaic Browser: ${name}/ in the profile couldn't be cleared`, error);
        }
      }),
    ]);
  },

  /**
   * The store's settings, each as clearSetting has it.
   *
   * @returns {boolean} whether any was changed
   */
  clearSettings() {
    return [...SETTINGS, ...Object.keys(CONVERTED)].map((key) => this.clearSetting(key)).includes(true);
  },

  /**
   * The setting `key` cleared if it was only for what's gone, or made what it
   * should be now (CONVERTED); any other, and one with nothing of theirs in
   * it, left as it is.
   *
   * @param {string} key
   * @returns {boolean} whether it was changed
   */
  clearSetting(key) {
    const store = lazy.Store.instance;
    const value = store.getSetting(key);
    if (value === null) return false;
    if (SETTINGS.includes(key)) {
      store.setSetting(key, null);
      return true;
    }
    const now = Object.hasOwn(CONVERTED, key) ? CONVERTED[key](value) : value;
    if (now === value) return false;
    store.setSetting(key, now);
    return true;
  },

  /**
   * The store written at once, and its backup, which would have what was just
   * cleared (a Tor tab's address) until the next setting's changed. Several
   * cleared one after another are written together.
   *
   * @returns {Promise<void>}
   */
  writeStore() {
    this.cleaned ??= Promise.resolve().then(() => {
      this.cleaned = null;
      return lazy.Store.instance
        .saveWithBackup()
        .catch((error) => console.error("Mosaic Browser: the settings' backup", error));
    });
    return this.cleaned;
  },

  // ---- Torrents that hadn't finished ----

  /**
   * The torrents in `folder` (Transmission's, in the profile) that hadn't
   * finished, put where the user and another program find them: a new folder
   * in the downloads folder, with each one's .torrent file, and a list of
   * what they're called, where each was going to, and what to open (its
   * file, or its magnet link where that's all there was). Kept in the store
   * till the user's told of it. Throws if it couldn't be made: nothing's
   * half there then.
   *
   * @param {string} folder
   * @returns {Promise<void>}
   */
  async keepTorrents(folder) {
    const store = lazy.Store.instance;
    // (Done already, and the browser ended before `folder` was deleted.)
    if (store.getState(TORRENTS_KEPT)) return;
    const unfinished = await this.unfinishedTorrents(folder);
    if (!unfinished.length) return;
    const name = lazy.L10n.t("downloads-unfinished-folder");
    // (Windows' own downloads folder, if the one chosen can't be written to:
    // a drive that isn't there now.)
    const chosen = await lazy.DownloadsList.instance.folder();
    const made = await IOUtils.createUniqueDirectory(chosen, name).catch(() =>
      IOUtils.createUniqueDirectory(Services.dirsvc.get("DfltDwnld", Ci.nsIFile).path, name),
    );
    try {
      const list = [];
      for (const torrent of unfinished) {
        let open = torrent.magnet;
        if (torrent.file) {
          const file = await IOUtils.createUniqueFile(
            made,
            lazy.DownloadPaths.sanitize(`${[...torrent.name].slice(0, FILE_NAME_LONGEST).join("")}.torrent`),
          );
          await IOUtils.copy(torrent.file, file);
          open = PathUtils.filename(file);
        }
        list.push([torrent.name, torrent.folder, open].filter(Boolean).join("\r\n"));
      }
      // (Its beginning says it's UTF-8, to any program.)
      await IOUtils.writeUTF8(PathUtils.join(made, `${name}.txt`), `\ufeff${list.join("\r\n\r\n")}\r\n`);
    } catch (error) {
      await IOUtils.remove(made, { recursive: true, ignoreAbsent: true }).catch(() => {});
      throw error;
    }
    store.setState(TORRENTS_KEPT, { folder: made, count: unfinished.length });
    // (Written before the torrents are deleted, or they'd never be told of.)
    if (!store.unread) await store.saveWithBackup();
  },

  /**
   * The torrents Transmission kept in `folder` that hadn't finished, by name.
   *
   * @param {string} folder
   * @returns {Promise<{ name: string, folder: string, magnet: string, file:
   *   string|null }[]>} as core/old-torrents.sys.mjs has each, with its
   *   .torrent file's path (null: it has its magnet link alone)
   */
  async unfinishedTorrents(folder) {
    const kept = PathUtils.join(folder, "torrents");
    const found = [];
    for (const path of (await IOUtils.exists(kept)) ? await IOUtils.getChildren(kept) : []) {
      const [, id, kind] = /^(.+)\.(torrent|magnet)$/i.exec(PathUtils.filename(path)) ?? [];
      if (!id) continue;
      const isFile = kind.toLowerCase() === "torrent";
      const torrent = lazy.unfinishedTorrent({
        id,
        torrent: isFile ? await IOUtils.read(path) : null,
        magnet: isFile ? "" : await IOUtils.readUTF8(path),
        resume: await IOUtils.read(PathUtils.join(folder, "resume", `${id}.resume`)).catch(
          () => /** @type {null} */ (null),
        ),
      });
      if (torrent && (isFile || torrent.magnet)) found.push({ ...torrent, file: isFile ? path : null });
    }
    return found.sort((a, b) => a.name.localeCompare(b.name));
  },

  /**
   * The user told of the unfinished torrents put in the downloads folder
   * (keepTorrents), over the window in front, once: again the next time the
   * browser starts only if it's closed before they've answered.
   *
   * @returns {Promise<void>} once they've answered, or there's nothing to tell
   */
  async tell() {
    await this.clearing;
    const store = lazy.Store.instance;
    const kept = store.getState(TORRENTS_KEPT);
    if (!kept) return;
    const there = typeof kept.folder === "string" && (await IOUtils.exists(kept.folder).catch(() => false));
    const shell = lazy.Mosaic.frontShell();
    if (there && !(await shell?.tellTorrentsKept({ folder: kept.folder, count: Number(kept.count) || 1 }))) return;
    store.setState(TORRENTS_KEPT, null);
  },
};
