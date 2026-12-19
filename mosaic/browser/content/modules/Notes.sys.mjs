// @ts-check
/**
 * @file
 * The sidebar's notes: one general note, and one for each site there's a
 * note for, plain text, kept in the profile (mosaic-notes.json), written
 * soon after each change, safely (Firefox's JSONFile, as the Store's).
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   JSONFile: *,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  JSONFile: "resource://gre/modules/JSONFile.sys.mjs",
});

const LENGTH = 200_000; // characters a note keeps at most
// "" (the general note), or a site's host as the address has it (an IPv6
// one in its brackets; one with "_", as an intranet's can have).
const KEY = /^(|[a-z0-9][a-z0-9._-]{0,252}|\[[0-9a-f:.]{2,45}\])$/;

/**
 * The notes and their file in the profile: read as a note's first asked for,
 * written soon after each change.
 */
class NotesImpl {
  /**
   * The notes' file in the profile (mosaic-notes.json). Nothing's read till a
   * note's asked for.
   */
  constructor() {
    this.file = new lazy.JSONFile({
      path: PathUtils.join(PathUtils.profileDir, "mosaic-notes.json"),
      dataPostProcessor: (/** @type {*} */ data) => ({
        notes: data?.notes && typeof data.notes === "object" ? data.notes : {},
      }),
      saveDelayMs: 500,
    });
    this.listeners = new Set();
  }

  /**
   * Every note there is, by its key (the file read first, if it hasn't been).
   *
   * @type {Record<string, { text?: string, changed?: number }>}
   */
  get notes() {
    this.file.ensureDataReady();
    return this.file.data.notes;
  }

  /**
   * The note for `key` ("" for the general one, or a site's host): its text.
   *
   * @param {string} key
   * @returns {string} "" if there's none
   */
  get(key) {
    if (!KEY.test(key) || !Object.hasOwn(this.notes, key)) return "";
    return String(this.notes[key]?.text ?? "");
  }

  /**
   * Whether there can be a note for `key` (the sidebar offers only those).
   *
   * @param {string|null} key
   * @returns {boolean}
   */
  canKeep(key) {
    return KEY.test(String(key ?? ""));
  }

  /**
   * Whether it was kept.
   *
   * @param {string} key "" for the general note, or a site's host
   * @param {string} text "": the note's removed
   * @returns {boolean}
   */
  set(key, text) {
    if (!KEY.test(key)) return false;
    const value = String(text ?? "").slice(0, LENGTH);
    if (value) this.notes[key] = { text: value, changed: Date.now() };
    else delete this.notes[key];
    this.file.saveSoon();
    for (const callback of [...this.listeners]) {
      try {
        callback(key);
      } catch (error) {
        console.error("Mosaic Browser: notes listener", error);
      }
    }
    return true;
  }

  /**
   * The sites there are notes for, most recently changed first.
   *
   * @returns {string[]} their hosts
   */
  sites() {
    return Object.entries(this.notes)
      .filter(([key]) => key)
      .sort((a, b) => (b[1].changed ?? 0) - (a[1].changed ?? 0))
      .map(([key]) => key);
  }

  /**
   * `callback(key)` called from now on whenever a note's set (`key`: whose).
   * Gives back a function that stops it.
   *
   * @param {(key: string) => void} callback
   * @returns {Function}
   */
  onChange(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }
}

let instance = /** @type {NotesImpl|null} */ (null);

/** The sidebar's notes, the same for every window (`instance`). */
export const Notes = {
  /**
   * The notes, made the first time they're asked for.
   *
   * @type {NotesImpl}
   */
  get instance() {
    instance ??= new NotesImpl();
    return instance;
  },
};
