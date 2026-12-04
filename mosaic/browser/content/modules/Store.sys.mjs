/**
 * @file
 * What Mosaic Browser keeps of its own: its settings and its state (the new tab
 * page's shortcuts and saved splits, the toolbar's button order...): a
 * JSON file in the profile (mosaic.json), written soon after each change
 * and safely (Firefox's JSONFile: a temporary file, then renamed into
 * place). History is Firefox's own (Places), and so are downloads, its
 * permissions and the like: see the modules that read them.
 *
 * Settings that are Firefox's own preferences (secure DNS, always using
 * https, the theme...) live there, not here: Settings.sys.mjs reads and sets
 * those.
 *
 * Every change is told to whoever's listening (onChange), so the settings
 * page and the windows always show what's so.
 */

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  JSONFile: "resource://gre/modules/JSONFile.sys.mjs",
  FileUtils: "resource://gre/modules/FileUtils.sys.mjs",
  NetUtil: "resource://gre/modules/NetUtil.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const FileInputStream = Components.Constructor("@mozilla.org/network/file-input-stream;1", "nsIFileInputStream", "init");
const READ_AGAIN_AFTER = 1000; // ms: a file there that couldn't be opened, read again (twice as long each time, up to READ_AGAIN_MAX)
const READ_AGAIN_MAX = 60 * 1000;

/**
 * `data` as the store keeps it: { settings, state }, each an object ({} where
 * `data` has none), our pages' old addresses in them made today's
 * (newAddresses).
 *
 * @param {*} data what the file says
 * @returns {{ settings: object, state: object }}
 */
const tidy = (data) => ({
  settings: data?.settings && typeof data.settings === "object" ? newAddresses(data.settings) : {},
  state: data?.state && typeof data.state === "object" ? newAddresses(data.state) : {},
});

// Our pages' addresses as they were before 0.7.12 (chrome://projectb/, in
// saved sessions and splits, say), made today's (chrome://mosaic/).
const OLD_ADDRESS = /(chrome|resource):\/\/projectb\//g;
/**
 * `value` with our pages' addresses as they were before 0.7.12 (OLD_ADDRESS)
 * made today's, in every string of it, however deep in its lists and objects
 * (copies; anything else as it is).
 *
 * @param {*} value
 * @returns {*}
 */
function newAddresses(value) {
  if (typeof value === "string") return value.replace(OLD_ADDRESS, "$1://mosaic/");
  if (Array.isArray(value)) return value.map(newAddresses);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, newAddresses(item)]));
  return value;
}

/**
 * A JSON file at `path`, read at once; throws as it couldn't be.
 *
 * @param {string} path
 * @returns {{ settings: object, state: object }} what it says, tidied (tidy)
 */
function readJSON(path) {
  const stream = new FileInputStream(new lazy.FileUtils.File(path), lazy.FileUtils.MODE_RDONLY, lazy.FileUtils.PERMS_FILE, 0);
  try {
    return tidy(JSON.parse(new TextDecoder().decode(lazy.NetUtil.readInputStream(stream, stream.available()))));
  } finally {
    stream.close();
  }
}

/**
 * The file and its backup were projectb.json and projectb-backup.json
 * before the browser was named Mosaic Browser: renamed, once (not where the
 * new one's there already).
 */
function renameOld() {
  for (const [old, name] of [
    ["projectb.json", "mosaic.json"],
    ["projectb-backup.json", "mosaic-backup.json"],
  ]) {
    try {
      const from = Services.dirsvc.get("ProfD", Ci.nsIFile);
      from.append(old);
      const to = Services.dirsvc.get("ProfD", Ci.nsIFile);
      to.append(name);
      if (from.exists() && !to.exists()) from.moveTo(null, name);
    } catch (error) {
      console.error(`Mosaic Browser: ${old} not renamed`, error);
    }
  }
}

/**
 * The store itself: mosaic.json's settings and state, read as they're first
 * asked for, written soon after each change, and every change told to whoever's
 * listening. One for the whole browser (Store.instance).
 */
class StoreImpl {
  /**
   * Nothing read yet (`data` does that, the first time it's asked for): the
   * file from before the browser's name renamed, and the file set to be written
   * soon after each change, what it was before each write kept as its backup.
   */
  constructor() {
    this.unread = false; // (the file's there, but couldn't be opened yet: not written over)
    this.stuck = false; // (still unread after retries reached READ_AGAIN_MAX)
    // (The file as it was before each write, kept: what's read if the file
    // itself is damaged, a power cut halfway through a write say.)
    renameOld();
    this.backupPath = PathUtils.join(PathUtils.profileDir, "mosaic-backup.json");
    this.file = new lazy.JSONFile({
      path: PathUtils.join(PathUtils.profileDir, "mosaic.json"),
      backupTo: this.backupPath,
      dataPostProcessor: tidy,
      beforeSave: () => {
        if (this.unread) throw new Error("Mosaic Browser: mosaic.json not read yet: not written over");
      },
      saveDelayMs: 500,
    });
    this.listeners = new Set();
  }

  /**
   * What's kept: { settings, state }, read from the file the first time it's
   * asked for (at once). Empty to start with if the file's there but can't be
   * opened yet: it's then read again shortly (readAgain), and not written over
   * meanwhile.
   *
   * @type {{ settings: object, state: object }}
   */
  get data() {
    // (Read at once the first time: it's small, and the windows need it as they start.)
    if (!this.file.dataReady) {
      const data = this.read();
      this.file.data = data ?? tidy({});
      if (!data) this.readAgain(READ_AGAIN_AFTER);
    }
    return this.file.data;
  }

  /**
   * What the file has; if there's none, or it's damaged (kept aside, as
   * mosaic.json.corrupt), its backup's (restore); null if it's there but
   * can't be opened now (another program has it open: an antivirus, a
   * backup or sync tool).
   *
   * @returns {{ settings: object, state: object }|null}
   */
  read() {
    const original = new lazy.FileUtils.File(this.file.path);
    try {
      return readJSON(this.file.path);
    } catch (error) {
      // (None: a new profile, or a write cut off between the file moved to
      // the backup and the new one put in its place.)
      if (error?.result === Cr.NS_ERROR_FILE_NOT_FOUND) return this.restore(original);
      console.error("Mosaic Browser: mosaic.json couldn't be read", error);
      if (!(error instanceof SyntaxError)) return null;
      try {
        const aside = original.clone();
        aside.leafName += ".corrupt";
        aside.createUnique(Ci.nsIFile.NORMAL_FILE_TYPE, lazy.FileUtils.PERMS_FILE);
        aside.remove(false);
        original.copyTo(null, aside.leafName);
      } catch {}
      return this.restore(original);
    }
  }

  /**
   * What the file had before its last write, if that's whole: put back in
   * its place, so the next write doesn't keep a damaged one as the backup,
   * or empty data in place of a good one. Else {}.
   *
   * @param {nsIFile} original the file itself (mosaic.json)
   * @returns {{ settings: object, state: object }}
   */
  restore(original) {
    try {
      const kept = readJSON(this.backupPath);
      try {
        if (original.exists()) original.remove(false);
        new lazy.FileUtils.File(this.backupPath).copyTo(null, original.leafName);
      } catch {}
      return kept;
    } catch {
      return tidy({});
    }
  }

  /**
   * (Until the file can be read: then what it has kept over what's been set
   * meanwhile, which only adds what it doesn't have (a list set meanwhile,
   * of saved sessions say, would be just the new one), everyone told, and
   * it's written again.)
   *
   * @param {number} after ms from now
   */
  readAgain(after) {
    this.unread = true;
    lazy.setTimeout(() => {
      const data = this.read();
      if (!data) {
        if (after >= READ_AGAIN_MAX && !this.stuck) console.error("Mosaic Browser: mosaic.json still can't be read: settings changed meanwhile aren't saved");
        this.stuck = after >= READ_AGAIN_MAX;
        this.readAgain(Math.min(after * 2, READ_AGAIN_MAX));
        return;
      }
      const now = this.file.data;
      let added = false;
      const told = [];
      for (const kind of ["settings", "state"]) {
        added ||= Object.keys(now[kind]).some((key) => !(key in data[kind]));
        for (const [key, value] of Object.entries(data[kind])) {
          if (JSON.stringify(now[kind][key]) === JSON.stringify(value)) continue;
          now[kind][key] = value;
          told.push({ kind: kind === "settings" ? "setting" : "state", key });
        }
      }
      this.unread = false;
      this.stuck = false;
      if (added) this.file.saveSoon();
      for (const change of told) this.notify(change);
    }, after);
  }

  /**
   * The setting `key` (a copy, the caller's own to change), or `fallback` if it
   * isn't set.
   *
   * @param {string} key
   * @param {*} [fallback=null]
   * @returns {*}
   */
  getSetting(key, fallback = null) {
    const value = this.data.settings[key];
    return value === undefined ? fallback : structuredClone(value);
  }

  /**
   * The setting `key` set to `value` (a copy of it kept; null or undefined: no
   * longer set), written soon, and told to whoever's listening ({ kind:
   * 'setting', key }).
   *
   * @param {string} key
   * @param {*} value anything structuredClone takes
   */
  setSetting(key, value) {
    if (value === undefined || value === null) delete this.data.settings[key];
    else this.data.settings[key] = structuredClone(value);
    this.file.saveSoon();
    this.notify({ kind: "setting", key });
  }

  /**
   * The state kept under `key` (a copy, the caller's own to change), or
   * `fallback` if there's none.
   *
   * @param {string} key
   * @param {*} [fallback=null]
   * @returns {*}
   */
  getState(key, fallback = null) {
    const value = this.data.state[key];
    return value === undefined ? fallback : structuredClone(value);
  }

  /**
   * `value` kept as the state under `key` (a copy of it; null or undefined:
   * none kept), written soon, and told to whoever's listening ({ kind: 'state',
   * key }).
   *
   * @param {string} key
   * @param {*} value anything structuredClone takes
   */
  setState(key, value) {
    if (value === undefined || value === null) delete this.data.state[key];
    else this.data.state[key] = structuredClone(value);
    this.file.saveSoon();
    this.notify({ kind: "state", key });
  }

  /**
   * `callback(change)` for every change from now on; returns what stops it.
   *
   * @param {(change: { kind: string, key: string }) => void} callback `kind`:
   *   'setting' or 'state'
   * @returns {() => boolean}
   */
  onChange(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  /**
   * `change` told to everyone listening (onChange); one that throws doesn't
   * keep it from the rest.
   *
   * @param {{ kind: string, key: string }} change `kind`: 'setting' or 'state'
   */
  notify(change) {
    for (const callback of [...this.listeners]) {
      try {
        callback(change);
      } catch (error) {
        console.error("Mosaic Browser: store listener", error);
      }
    }
  }
}

let instance = null;

/** Where the rest of the browser has the store from: `instance`. */
export const Store = {
  /**
   * The browser's one StoreImpl, made when first asked for.
   *
   * @type {StoreImpl}
   */
  get instance() {
    instance ??= new StoreImpl();
    return instance;
  },
};
