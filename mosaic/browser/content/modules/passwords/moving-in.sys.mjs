// @ts-check
/**
 * @file
 * Saved passwords: moving in. What Firefox's own stores have, moved into the
 * vault, the stores then emptied and their files deleted (once: the vault's own
 * note says so); and a CSV file of sign-ins from another browser taken in.
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { LoginManagerStorage_json } from "resource://gre/modules/storage-json.sys.mjs";
import { Vault } from "chrome://mosaic/content/modules/Vault.sys.mjs";
import { NOT_MOVED, NOT_MOVED_FILES } from "./common.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  LoginHelper: "resource://gre/modules/LoginHelper.sys.mjs",
  LoginManagerRustStorage: "resource://gre/modules/storage-rust.sys.mjs",
});

const MOVED_IN = "moved-in"; // the vault's own note of what's been moved in from Firefox's stores: { logins, autofill, left } (movedIn)
// Firefox's own stores' files: its sign-ins (logins.db, and logins.json from
// before it, kept beside it), and the copies it keeps of them.
const FIREFOX_FILES = ["logins.json", "logins-backup.json", "logins.db", "logins.db-wal", "logins.db-shm"];
// (Firefox's stores moved in once, all of them: from then on a file of
// theirs that turns up isn't taken in at an unlock, only said: guard.)
const MOVED = "mosaic.passwords.movedFromFirefox";

/**
 * Moving in, a part of Passwords: its methods, added to Passwords' own
 * (../Passwords.sys.mjs).
 *
 * @satisfies {ThisType<MosaicPasswords>}
 */
export const part = {
  // ---- Moving in ----

  /**
   * What Firefox's own stores have (from before our vault, or from
   * Firefox: its database, and the file from before it, which it keeps):
   * into the vault. Then, all of it there, out of them, and their files
   * deleted (a database emptied still has what was in it, in its free
   * space). How many came. (One move at a time: it's tried as the vault's
   * made, and again as it's unlocked, until it's done.)
   *
   * @returns {Promise<number>}
   */
  moveFromFirefox() {
    this.moving ??= this.moveFromFirefoxNow().finally(() => (this.moving = null));
    return this.moving;
  },

  /**
   * The move itself (moveFromFirefox makes one at a time): the sign-ins in
   * Firefox's stores into the vault, and, all of them there, the stores emptied
   * and their files deleted. If some couldn't be moved, the stores are left as
   * they are, and how many is noted. How many of them are in the vault (0 while
   * it's locked).
   *
   * @returns {Promise<number>}
   */
  async moveFromFirefoxNow() {
    if (!Vault.unlocked) return 0;
    /** @param {string} name */
    const file = (name) => PathUtils.join(PathUtils.profileDir, name);
    // (Only those there are: opening one would make it.)
    const stores = [];
    let found = 0;
    let kept = 0;
    try {
      if (await IOUtils.exists(file("logins.json"))) {
        const json = new LoginManagerStorage_json();
        await json.initialize();
        stores.push({ store: json, close: () => json._store.finalize() });
      }
      if (await IOUtils.exists(file("logins.db"))) {
        const rust = new lazy.LoginManagerRustStorage();
        await rust.initialize();
        stores.push({ store: rust, close: () => rust.finalize() });
      }
      /** @type {SavedLogin[]} */
      const moving = [];
      // (Those a store has but can't read, their key not the one here: it
      // leaves them out without a word. Counted as not moved, so the store,
      // the only copy of them, isn't emptied and deleted.)
      let unread = 0;
      for (const { store } of stores) {
        /** @type {SavedLogin[]} */
        const logins = await store.getAllLogins();
        const written = store._store?.data?.logins;
        if (Array.isArray(written)) unread += Math.max(0, written.length - logins.length);
        moving.push(...logins);
        if (!logins.length) continue;
        const datas = logins.map((login) => ({
          ...lazy.LoginHelper.loginToVanillaObject(login),
          usernameElement: login.usernameField,
          passwordElement: login.passwordField,
        }));
        await lazy.LoginHelper.maybeImportLogins(datas);
      }
      // (Moved: in the vault now with its site, realm and username, and its
      // password or one changed since. Those Firefox folded into another as
      // it took them in (the same username on another form, or in the
      // browser's own box, say) added as they are: the vault takes them
      // unless they're the same sign-in.)
      /**
       * @param {SavedLogin} l
       * @param {SavedLogin} login
       */
      const same = (l, login) =>
        l.origin === login.origin &&
        (l.httpRealm ?? null) === (login.httpRealm ?? null) &&
        l.username === login.username;
      /** @type {SavedLogin[]} */
      let vault = await Services.logins.getAllLogins();
      const guids = new Set(vault.map((l) => l.guid));
      for (const login of moving) {
        if (vault.some((l) => same(l, login) && l.password === login.password)) continue;
        const copy = /** @type {SavedLogin} */ (login.clone().QueryInterface(Ci.nsILoginMetaInfo));
        if (guids.has(copy.guid)) copy.guid = "";
        const added = await Services.logins.addLoginAsync(copy).catch(() => /** @type {null} */ (null));
        if (added) guids.add(added.guid);
      }
      vault = await Services.logins.getAllLogins();
      found = moving.length + unread;
      kept = moving.filter((login) =>
        vault.some(
          (l) =>
            same(l, login) && (l.password === login.password || l.timePasswordChanged >= login.timePasswordChanged),
        ),
      ).length;
      if (kept === found) {
        for (const { store } of stores) await store.removeAllLoginsAsync();
      }
    } finally {
      for (const { close } of stores) {
        await Promise.resolve()
          .then(close)
          .catch((error) => console.error("Mosaic Browser: Firefox's own sign-ins' store, as it closed", error));
      }
    }
    if (kept < found) {
      console.error(
        `Mosaic Browser: of Firefox's ${found} saved passwords, ${found - kept} couldn't be moved into the vault: its stores are left as they are`,
      );
      Services.prefs.setIntPref(NOT_MOVED, found - kept);
      const files = { "logins.json": await this.stampOf("logins.json"), "logins.db": await this.stampOf("logins.db") };
      Services.prefs.setStringPref(NOT_MOVED_FILES, JSON.stringify(files));
      this.noteMovedIn("logins", { left: files });
      return kept;
    }
    for (const name of FIREFOX_FILES) {
      await IOUtils.remove(file(name), { ignoreAbsent: true }).catch((error) =>
        console.error(`Mosaic Browser: Firefox's ${name}, emptied, couldn't be deleted`, error),
      );
    }
    Services.prefs.clearUserPref(NOT_MOVED);
    Services.prefs.clearUserPref(NOT_MOVED_FILES);
    Services.prefs.setBoolPref(MOVED, true);
    this.noteMovedIn("logins", { left: null });
    return kept;
  },

  /**
   * Whether Firefox's `what` ("logins": its saved passwords; "autofill":
   * its addresses and cards) has been moved in once, by the vault's own
   * note of it (MOVED_IN), which only its key writes. A pref said so
   * before: any program of the user's can change one, and so have sign-ins
   * of its own, put in the profile as Firefox's, taken into the vault as
   * it's next unlocked. For a vault from before the note, what the prefs
   * say now is taken, once. (Locked: it can't be told, and nothing's moved.)
   *
   * @param {string} what
   * @returns {boolean} true while it's locked
   */
  movedIn(what) {
    if (!Vault.unlocked) return true;
    let note = Vault.get(MOVED_IN);
    if (!note) {
      note = {
        logins: Services.prefs.getBoolPref(MOVED, false) && !(Services.prefs.getIntPref(NOT_MOVED, 0) > 0),
        autofill: Services.prefs.getBoolPref("mosaic.autofill.movedFromFirefox", false),
        left: null,
      };
      Vault.put(MOVED_IN, note);
    }
    return Boolean(note[what]);
  },

  /**
   * Firefox's `what` ("logins" or "autofill") noted in the vault as moved in
   * (MOVED_IN), with `more` of the note's ({ left }: the files left, as they
   * were). Nothing while it's locked.
   *
   * @param {string} what
   * @param {object} [more={}]
   */
  noteMovedIn(what, more = {}) {
    if (!Vault.unlocked) return;
    Vault.put(MOVED_IN, { ...(Vault.get(MOVED_IN) ?? {}), [what]: true, ...more });
  },

  /**
   * Whether to move Firefox's stores in as the vault's unlocked: until
   * they've all been moved once (the first unlock after updating, too), or
   * while some couldn't be and their files are as that move left them.
   * Never one put in the profile since: a program of the user's could put
   * sign-ins of its own there, to be taken in.
   *
   * @returns {Promise<boolean>}
   */
  async mayMoveFromFirefox() {
    if (!Vault.unlocked) return false;
    if (!this.movedIn("logins")) return true;
    // (Some left the last time: only its files as that move left them, by
    // the vault's own note of them.)
    const left = Vault.get(MOVED_IN)?.left;
    if (!left) return false;
    const now = { "logins.json": await this.stampOf("logins.json"), "logins.db": await this.stampOf("logins.db") };
    return JSON.stringify(now) === JSON.stringify(left);
  },

  /**
   * A file of the profile's size and when it last changed (null: not there).
   *
   * @param {string} name the file's, in the profile
   * @returns {Promise<number[]|null>} [its size, when it last changed (ms)]
   */
  async stampOf(name) {
    const info = await IOUtils.stat(PathUtils.join(PathUtils.profileDir, name)).catch(() => /** @type {null} */ (null));
    return info && [info.size, info.lastModified];
  },

  /**
   * A CSV file of sign-ins (Chrome's, Edge's, Firefox's export) at `path`:
   * into the vault. How many came, how many were already there, and how
   * many couldn't come.
   *
   * @param {string} path
   * @returns {Promise<{ added: number, modified: number, same: number, errors:
   *   number }>}
   */
  async importCSV(path) {
    const { LoginCSVImport } = ChromeUtils.importESModule("resource://gre/modules/LoginCSVImport.sys.mjs");
    /** @type {{ result: string }[]} */
    const rows = await LoginCSVImport.importFromCSV(path);
    /** @param {string} result */
    const count = (result) => rows.filter((row) => row.result === result).length;
    return {
      added: count("added"),
      modified: count("modified"),
      same: count("no_change"),
      errors: rows.filter((row) => String(row.result).startsWith("error")).length,
    };
  },
};
