/**
 * @file
 * Sync between the user's own computers, with no account and no server of
 * ours: what's in the vault (sign-ins with their two-factor codes, addresses,
 * cards) kept the same on each, through a folder the user chooses, one a
 * cloud drive, a network share or a USB stick carries between them.
 *
 * - Each computer writes one file of its own in the folder
 *   (<its id>.mosaic-sync) and only reads the others': no two ever write the
 *   same file, so a cloud drive has nothing to make a "conflicted copy" of.
 *   Its file is all it has: every record, and every one it knows deleted.
 * - Every record in a file is encrypted on its own (AES-256-GCM, its name
 *   bound in, its length padded, under a name that's an HMAC of its id, as
 *   the vault's are) with the sync key, which a sync code makes: 160 random
 *   bits, shown as a recovery key is, made on the first computer and typed
 *   once on each other. Whoever holds the folder sees how many records there
 *   are, and when each computer last wrote; nothing of what they are.
 * - The code is kept in the vault and nowhere else, so it syncs only while
 *   the vault's unlocked: as it's unlocked, a moment after something in it
 *   changes, every few minutes while it stays unlocked, and as it locks.
 *   Each computer keeps its own primary password.
 * - Which version of a record is kept is by count, not by clock
 *   (core/sync-merge.sys.mjs): each record's entry (how many times it's been
 *   changed, by which computer) is kept in the vault beside it. What's
 *   changed here is found by looking (scan): a record whose contents'
 *   hash isn't its entry's has been changed, one that's gone has been
 *   deleted. So nothing that changes the vault has to tell us.
 * - A computer that's just joined has counted nothing: until it has once
 *   read every other computer's file, a record it has that another has
 *   differently is chosen by when each says it was last changed (settle),
 *   the only thing two computers that never met can go by.
 * - A record goes between vaults with what's sealed in it opened
 *   (Vault.portable), encrypted by the sync key alone, and is sealed with
 *   the other vault's own keys as it arrives. What a computer keeps for
 *   itself isn't carried (LOCAL), and how often a sign-in's been used isn't a
 *   change (VOLATILE).
 * - What arrives is put straight into Firefox's storages' data (ours, on the
 *   vault: passwords/storage.sys.mjs, Autofill.sys.mjs), which write it to
 *   the vault as their own.
 *
 * Both computers are taken to run the same Firefox: a record is carried as
 * its storage keeps it.
 */

import { Vault, VaultError, toBase32, fromBase32 } from "chrome://mosaic/content/modules/Vault.sys.mjs";
import {
  canonical,
  duplicates,
  isEntry,
  merge,
  noted,
  same,
  wins,
} from "chrome://mosaic/content/modules/core/sync-merge.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  Autofill: "chrome://mosaic/content/modules/Autofill.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Native: "chrome://mosaic/content/modules/Native.sys.mjs",
  Passwords: "chrome://mosaic/content/modules/Passwords.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  DeferredTask: "resource://gre/modules/DeferredTask.sys.mjs",
  setInterval: "resource://gre/modules/Timer.sys.mjs",
  clearInterval: "resource://gre/modules/Timer.sys.mjs",
});

// A file's format, as it says, and its version: one of a later version isn't
// read (a newer browser's: this one would lose what it doesn't know).
const FORMAT = "Mosaic Browser sync";
const VERSION = 1;
const EXTENSION = ".mosaic-sync";
const FILE_NAME = /^([0-9a-f]{16})\.mosaic-sync$/;
const MAX_FILE = 64 * 1024 * 1024; // bytes: a file past this isn't one of ours
// In the vault: this computer's part in it ({ code, device, home }), and what's
// known of each record ({ entries: id -> [n, by, at, hash], written, settled }).
const RECORD = "sync";
const ENTRIES = "sync:entries";
const FOLDER = "sync.folder"; // the setting: the folder (known while the vault's locked, to say so)
const LOGIN = "login:";
const ADDRESS = "address:";
const CARD = "card:";
const KINDS = [LOGIN, ADDRESS, CARD]; // what's synced: the vault's records whose ids start so
// What a computer keeps of a record for itself: not carried, nor part of what's
// in it. (Firefox's number for a sign-in, its own sync's marks.)
const LOCAL = ["id", "syncCounter", "everSynced", "_sync"];
// What changes as a record is used: carried, but not a change.
const VOLATILE = ["timeLastUsed", "timesUsed"];
const CODE = "pbTotp"; // a sign-in's two-factor setup key, in its record (Passwords)
const CARD_NUMBER = "cc-number-encrypted";
const CODE_BYTES = 20; // 160 bits: 32 characters of base32, as a recovery key
const PAD_TO = 64;
const SOON = 3000; // ms after something changes
const LOOK_EVERY = 2 * 60 * 1000; // ms between looks at the folder, while unlocked

const encoder = new TextEncoder();
const decoder = new TextDecoder();
/**
 * `bytes` as base64 (the URL kind, unpadded).
 *
 * @param {Uint8Array} bytes
 * @returns {string}
 */
const b64 = (bytes) => ChromeUtils.base64URLEncode(bytes, { pad: false });
/**
 * `bytes` as hex.
 *
 * @param {Uint8Array} bytes
 * @returns {string}
 */
const hex = (bytes) => [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");

/**
 * Sync: turned on (a new code, or another computer's), run, and turned off;
 * what the Passwords page shows of it.
 */
export const Sync = {
  hashes: new Map(), // record id -> { json: its record as the vault has it, hash }: not worked out twice
  sealed: new Map(), // record id -> { stamp, name, blob }: as last written to our file, not sealed twice
  seen: new Map(), // another computer's file -> its size and date as last read
  unread: new Map(), // one of those that couldn't be read -> why ("file", "code", "newer")
  keysFor: null, // { code, keys }: the sync key, made once
  running: null, // (a run under way: one at a time)
  soon: null,
  timer: null,
  last: 0, // when it last ran through (ms)
  others: 0, // how many other computers' files there were, then
  problem: null, // what went wrong last time, if anything: "folder", "file", "code", "newer", "write"
  listeners: new Set(),

  /**
   * As the browser starts: it runs as the vault's unlocked, a moment after
   * what's in it changes, now and then, and as it locks.
   */
  init() {
    Vault.onChanged((unlocked) => {
      this.hashes.clear();
      this.sealed.clear();
      if (this.timer) lazy.clearInterval(this.timer);
      this.timer = null;
      if (!unlocked) {
        this.keysFor = null;
        this.soon?.disarm();
        return;
      }
      if (!this.on()) return;
      this.timer = lazy.setInterval(() => this.runQuietly(), LOOK_EVERY);
      this.runSoon();
    });
    Vault.onLocking(() => this.runQuietly());
    for (const topic of ["passwordmgr-storage-changed", "formautofill-storage-changed"])
      Services.obs.addObserver((_subject, _topic, data) => data !== "mosaic-sync" && this.runSoon(), topic);
    lazy.Passwords.onChanged(() => this.runSoon());
  },

  /**
   * `listener()` called from now on as what state() says changes.
   *
   * @param {() => void} listener
   */
  onChanged(listener) {
    this.listeners.add(listener);
  },

  /** Every listener (onChanged) told. */
  changed() {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (error) {
        console.error("Mosaic Browser: sync", error);
      }
    }
  },

  /**
   * The folder it syncs through; "" if it's off.
   *
   * @returns {string}
   */
  folder() {
    return String(lazy.Store.instance.getSetting(FOLDER, "") || "");
  },

  /**
   * Whether it's on: a folder chosen, and (as far as can be known, unlocked)
   * this vault's part in it.
   *
   * @returns {boolean}
   */
  on() {
    return Boolean(this.folder()) && (!Vault.unlocked || Boolean(Vault.get(RECORD)?.code));
  },

  /**
   * What the Passwords page shows of it.
   *
   * @returns {{ on: boolean, folder: string, last: number, others: number,
   *   problem: string|null }} last: when it last ran through (ms; 0: not
   *   since the browser started); others: how many other computers' files
   *   were in the folder; problem: what went wrong, said
   */
  state() {
    const said = {
      folder: "passwords-sync-problem-folder",
      file: "passwords-sync-problem-file",
      code: "passwords-sync-problem-code",
      newer: "passwords-sync-problem-newer",
      write: "passwords-sync-problem-write",
    }[this.problem];
    return {
      on: this.on(),
      folder: this.folder(),
      last: this.last,
      others: this.others,
      problem: said ? lazy.L10n.t(said) : null,
    };
  },

  // ---- Turning it on and off ----

  /**
   * Whether other computers sync through `folder` already (it has their
   * files): then it's joined, with their code (join), not started.
   *
   * @param {string} folder
   * @returns {Promise<boolean>}
   * @throws {VaultError} if the folder can't be read
   */
  async inUse(folder) {
    return (await this.filesIn(folder)).length > 0;
  },

  /**
   * Sync started through `folder`, which no computer syncs through yet: a new
   * code, this computer's file written. The vault must be unlocked, and
   * `password` its primary password: everything in it goes to the folder,
   * under a code whoever's at the browser is shown (as exporting asks).
   *
   * @param {string} folder
   * @param {string} password
   * @returns {Promise<string>} the code, to be typed on the other computers:
   *   32 characters, in fours
   * @throws {VaultError} if the vault's locked, `password` isn't the primary
   *   password, or the folder can't be written
   */
  async start(folder, password) {
    await Vault.provePassword(password);
    if (await this.inUse(folder)) throw new VaultError(lazy.L10n.t("passwords-sync-in-use"));
    const code = toBase32(crypto.getRandomValues(new Uint8Array(CODE_BYTES)));
    await this.begin(folder, code);
    return shown(code);
  },

  /**
   * This computer joined to those that sync through `folder`, with their
   * `code`: what they have comes here, and what's here goes to them. The
   * vault must be unlocked, and `password` its primary password (as start).
   *
   * @param {string} folder
   * @param {string} code as it was shown or typed (spaces and dashes, any case)
   * @param {string} password
   * @throws {VaultError} if `password` isn't the primary password, or `code`
   *   isn't a code, or not this folder's
   */
  async join(folder, code, password) {
    await Vault.provePassword(password);
    const secret = fromBase32(String(code));
    if (secret?.length !== CODE_BYTES) throw new VaultError(lazy.L10n.t("passwords-sync-not-code"));
    const clean = toBase32(secret);
    const keys = await keysOf(clean);
    // (The code is this folder's if it opens a file there: any one.)
    let opened = false;
    for (const path of await this.filesIn(folder)) {
      if (
        await this.readFile(path, keys).then(
          () => true,
          () => false,
        )
      ) {
        opened = true;
        break;
      }
    }
    if (!opened) throw new VaultError(lazy.L10n.t("passwords-sync-wrong-code"));
    await this.begin(folder, clean);
  },

  /**
   * (start's and join's: this vault's part in it kept, the folder noted, and
   * a first run, which must write our file.)
   *
   * @param {string} folder
   * @param {string} code the sync code, clean
   * @throws {VaultError} if the vault's locked, or the folder can't be written
   */
  async begin(folder, code) {
    if (!Vault.unlocked) throw new VaultError(lazy.L10n.t("passwords-vault-locked"));
    const device = hex(crypto.getRandomValues(new Uint8Array(8)));
    Vault.put(RECORD, { code, device, home: homeOf(device) });
    Vault.put(ENTRIES, null);
    lazy.Store.instance.setSetting(FOLDER, String(folder));
    this.forgetRun();
    await this.run({ all: true });
    // (Not for a file of the folder's it couldn't read, another's: that's
    // said, and looked at again.)
    if (this.problem === "folder" || this.problem === "write") {
      const problem = this.state().problem;
      await this.stop();
      throw new VaultError(problem);
    }
    if (!this.timer) this.timer = lazy.setInterval(() => this.runQuietly(), LOOK_EVERY);
    this.changed();
  },

  /**
   * The sync code, to type on another computer. The vault must be unlocked,
   * and `password` its primary password (anyone at an unlocked browser would
   * otherwise get a code that reads the folder for good).
   *
   * @param {string} password
   * @returns {Promise<string>} 32 characters, in fours
   * @throws {VaultError} if it's locked, sync is off, or `password` isn't the
   *   primary password
   */
  async code(password) {
    await Vault.provePassword(password);
    const kept = Vault.get(RECORD);
    if (!kept?.code) throw new VaultError(lazy.L10n.t("passwords-sync-off"));
    return shown(kept.code);
  },

  /**
   * Sync turned off here: this computer's file taken out of the folder (the
   * others keep what they have, and go on between them), its part forgotten.
   * What's in the vault stays.
   */
  async stop() {
    const folder = this.folder();
    const device = Vault.unlocked ? Vault.get(RECORD)?.device : null;
    await this.running?.catch(() => {});
    if (folder && device) {
      const path = PathUtils.join(folder, device + EXTENSION);
      await IOUtils.remove(path, { ignoreAbsent: true }).catch((error) =>
        console.error("Mosaic Browser: sync, taking this computer's file out of the folder", error),
      );
      await IOUtils.remove(`${path}.tmp`, { ignoreAbsent: true }).catch(() => {});
    }
    if (Vault.unlocked) {
      Vault.put(RECORD, null);
      Vault.put(ENTRIES, null);
    }
    lazy.Store.instance.setSetting(FOLDER, "");
    if (this.timer) lazy.clearInterval(this.timer);
    this.timer = null;
    this.forgetRun();
    this.changed();
  },

  /** (What's remembered between runs, let go of.) */
  forgetRun() {
    this.soon?.disarm();
    this.hashes.clear();
    this.sealed.clear();
    this.seen.clear();
    this.unread.clear();
    this.keysFor = null;
    this.last = 0;
    this.others = 0;
    this.problem = null;
  },

  // ---- Running ----

  /** A run in a moment (SOON): changes made together go in one. */
  runSoon() {
    if (!Vault.unlocked || !this.folder()) return;
    this.soon ??= new lazy.DeferredTask(() => this.runQuietly(), SOON);
    this.soon.arm();
  },

  /**
   * A run, whatever comes of it said in the Browser Console, not thrown.
   *
   * @returns {Promise<void>}
   */
  runQuietly() {
    return this.run().catch((error) => {
      if (!(error instanceof VaultError)) console.error("Mosaic Browser: sync", error);
    });
  },

  /**
   * A run: what's changed here noted, the other computers' files that have
   * changed read and merged in, what's theirs put in place here, and our own
   * file written if it isn't what we have. Nothing, if it's off or the vault's
   * locked. (One at a time: asked for meanwhile, it follows.)
   *
   * @param {object} [options]
   * @param {boolean} [options.all=false] every file read, changed or not, and
   *   ours written
   * @returns {Promise<void>}
   */
  run(options = {}) {
    const next = (this.running ?? Promise.resolve()).catch(() => {}).then(() => this.runNow(options));
    this.running = next;
    next
      .finally(() => {
        if (this.running === next) this.running = null;
      })
      .catch(() => {});
    return next;
  },

  /**
   * run's work, once its turn has come.
   *
   * @param {object} options
   * @param {boolean} [options.all=false]
   */
  async runNow({ all = false } = {}) {
    if (!Vault.unlocked) return;
    const folder = this.folder();
    let kept = Vault.get(RECORD);
    if (!folder || !kept?.code) return;
    this.soon?.disarm();
    // (A vault copied here from another computer, or to another profile: it's
    // not that computer. A new name, and a file of its own.)
    if (kept.home && kept.home !== homeOf(kept.device, kept.home)) {
      const device = hex(crypto.getRandomValues(new Uint8Array(8)));
      kept = { ...kept, device, home: homeOf(device) };
      Vault.put(RECORD, kept);
      this.sealed.clear();
      all = true;
    }
    const { device } = kept;
    const keys = await this.keys(kept.code);
    const book = Vault.get(ENTRIES) ?? {};
    const entries = new Map(
      Object.entries(book.entries ?? {}).map(([id, [n, by, at, hash]]) => [id, { n, by, at, hash }]),
    );
    const before = stampOf(entries);
    let problem = null;
    // (Not yet read every other computer's file once: all of them read, till
    // it has. Ours isn't written again for that alone.)
    const readAll = all || !book.settled;

    await this.scan(entries, device);

    // The others' files: those changed since they were last read.
    let files = [];
    try {
      files = (await this.filesIn(folder)).filter((path) => PathUtils.filename(path) !== device + EXTENSION);
    } catch {
      problem = "folder";
    }
    const states = [];
    const read = [];
    for (const path of files) {
      let mark = null;
      try {
        const info = await IOUtils.stat(path);
        mark = `${info.size} ${info.lastModified}`;
        if (!readAll && this.seen.get(path) === mark) {
          problem ??= this.unread.get(path) ?? null;
          continue;
        }
        states.push((await this.readFile(path, keys)).state);
        read.push([path, mark]);
        this.unread.delete(path);
      } catch (error) {
        // (Not ours to read: another code's, a newer browser's, half
        // written by a cloud drive. Left, said, and read again once it's
        // changed.)
        const kind = error instanceof SyncFileError ? error.kind : "file";
        problem ??= kind;
        if (mark) {
          this.seen.set(path, mark);
          this.unread.set(path, kind);
        }
      }
    }

    if (!book.settled) this.settle(entries, states, device);
    const { taken } = merge(entries, states);
    let applied = true;
    if (taken.size) {
      const failed = await this.apply(taken, entries);
      applied = !failed;
    }
    if (taken.size || readAll) await this.joinDuplicates();
    await this.scan(entries, device);
    if (!Vault.unlocked) return;
    if (applied) for (const [path, mark] of read) this.seen.set(path, mark);

    // Our own file, if it isn't what we have now (or isn't there).
    const stamp = stampOf(entries);
    const now = b64(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(stamp))).subarray(0, 16));
    const own = PathUtils.join(folder, device + EXTENSION);
    let written = book.written;
    if (problem !== "folder" && (all || written !== now || !(await IOUtils.exists(own).catch(() => false)))) {
      try {
        await this.writeFile(own, device, keys, await this.stateHere(entries, this.sealed), this.sealed);
        written = now;
      } catch (error) {
        if (error instanceof VaultError) throw error;
        console.error("Mosaic Browser: sync, writing this computer's file", error);
        problem = "write";
      }
    }
    if (!Vault.unlocked) return;
    const settled = Boolean(book.settled) || (!problem && applied);
    if (stamp !== before || written !== book.written || settled !== Boolean(book.settled))
      Vault.put(ENTRIES, {
        entries: Object.fromEntries([...entries].map(([id, e]) => [id, [e.n, e.by, e.at, e.hash]])),
        written,
        settled,
      });
    const told = this.problem !== problem || this.others !== files.length || !this.last;
    this.problem = problem;
    this.others = files.length;
    this.last = Date.now();
    if (told || taken.size) this.changed();
  },

  /**
   * A computer that's just joined, with records the others have too, kept
   * differently: its counts say nothing yet of which is the later (it has
   * counted none; theirs count only what's happened since they began). So
   * for each such record, the one changed last by its own word: where that's
   * this computer's, it's counted past theirs, and so kept; theirs is kept
   * otherwise, as merging has it. (A record they've deleted stays deleted.)
   *
   * @param {Map<string, object>} entries this computer's, changed in place
   * @param {Map<string, object>[]} states the others'
   * @param {string} device this computer
   */
  settle(entries, states, device) {
    for (const [id, mine] of entries) {
      if (!mine.hash || mine.by !== device) continue;
      let theirs;
      for (const state of states) {
        const entry = state.get(id);
        if (wins(entry, theirs)) theirs = entry;
      }
      if (!theirs || theirs.value === null || theirs.hash === mine.hash || theirs.n < mine.n) continue;
      if (changedAt(Vault.get(id)) > changedAt(theirs.value)) entries.set(id, { ...mine, n: theirs.n + 1 });
    }
  },

  /**
   * The sync key `code` makes (made once, while the vault's unlocked).
   *
   * @param {string} code
   * @returns {Promise<{ key: CryptoKey, idsKey: CryptoKey }>}
   */
  async keys(code) {
    if (this.keysFor?.code !== code) this.keysFor = { code, keys: await keysOf(code) };
    return this.keysFor.keys;
  },

  /**
   * What's here now, noted in `entries`: each synced record of the vault's
   * whose contents aren't what its entry says counted one up (changed here,
   * or new), and each entry whose record's gone, as deleted. One noted for
   * the first time is as old as its record says it is, not as new as now: two
   * computers that each had it before they were synced have nothing but that
   * to choose by, and the one that joined last mustn't win for that alone.
   *
   * @param {Map<string, object>} entries changed in place
   * @param {string} device this computer
   */
  async scan(entries, device) {
    if (!Vault.unlocked) return;
    const now = Date.now();
    const here = new Set();
    for (const id of Vault.ids()) {
      if (!KINDS.some((kind) => id.startsWith(kind))) continue;
      const hash = await this.hashHere(id);
      if (!hash) continue;
      here.add(id);
      const was = entries.get(id);
      entries.set(id, noted(was, hash, device, was ? now : changedAt(Vault.get(id)) || now));
    }
    for (const [id, entry] of entries) {
      if (entry.hash && !here.has(id)) entries.set(id, noted(entry, "", device, now));
    }
  },

  /**
   * The hash of what's in the vault's record `id` (not worked out again while
   * the record's as it was); "" if there's none, it's one Firefox's storage
   * keeps as deleted, or it can't be carried.
   *
   * @param {string} id
   * @returns {Promise<string>}
   */
  async hashHere(id) {
    const record = Vault.get(id);
    if (!record || record.deleted) return "";
    const json = JSON.stringify(record);
    const known = this.hashes.get(id);
    if (known?.json === json) return known.hash;
    const value = await this.portableOf(id, record);
    const hash = value ? await hashOf(value) : "";
    this.hashes.set(id, { json, hash });
    return hash;
  },

  /**
   * The vault's record `id` as it's carried: what's sealed in it opened, and
   * without what this computer keeps for itself. Null if it can't be (a card
   * whose number didn't open).
   *
   * @param {string} id
   * @param {object} record the vault's
   * @returns {Promise<object|null>}
   */
  async portableOf(id, record) {
    const value = await Vault.portable(record);
    for (const key of LOCAL) delete value[key];
    const number = value[CARD_NUMBER];
    if (id.startsWith(CARD) && typeof number === "string" && number && !/^pbv1:plain\./.test(number)) {
      console.error("Mosaic Browser: sync, a card whose number can't be opened: not synced");
      return null;
    }
    return value;
  },

  /**
   * Everything this computer has, as its file says it: each entry with what's
   * in its record now (null: deleted). One that's as it was last written
   * (`cache` has it sealed) comes without its value: nothing's opened that
   * needn't be.
   *
   * @param {Map<string, object>} entries
   * @param {Map<string, object>|null} [cache=null] what writeFile sealed last time
   * @returns {Promise<Map<string, object>>}
   */
  async stateHere(entries, cache = null) {
    const state = new Map();
    for (const [id, entry] of entries) {
      if (cache?.get(id)?.stamp === stampFor(entry)) {
        state.set(id, { ...entry });
        continue;
      }
      let value = null;
      if (entry.hash) {
        const record = Vault.get(id);
        value = record && !record.deleted ? await this.portableOf(id, record) : null;
        if (!value) continue; // (gone since it was noted: the next run says so)
      }
      state.set(id, { ...entry, value });
    }
    return state;
  },

  /**
   * Other computers' versions of records put in place here: each into the
   * data of the storage that keeps its kind (sealed with this vault's keys,
   * a sign-in under this storage's own number), or taken out of it; `entries`
   * says so from then on.
   *
   * @param {Map<string, object>} taken record id -> its entry, with its value
   * @param {Map<string, object>} entries changed in place
   * @returns {Promise<boolean>} whether any couldn't be
   */
  async apply(taken, entries) {
    const logins = lazy.Passwords.store._store;
    const autofill = lazy.Autofill.store;
    const touched = new Set();
    let failed = false;
    for (const [id, entry] of taken) {
      const kind = KINDS.find((prefix) => id.startsWith(prefix));
      try {
        const guid = id.slice(kind.length);
        const collection = kind === LOGIN ? "logins" : kind === ADDRESS ? "addresses" : "creditCards";
        const data = kind === LOGIN ? logins.data : autofill.data;
        const list = data[collection];
        const at = list.findIndex((record) => record.guid === guid);
        const was = at === -1 ? null : list[at];
        if (entry.value === null) {
          if (at !== -1) list.splice(at, 1);
        } else if (entries.get(id)?.hash === entry.hash && was) {
          // (The same in it already: only its entry is the other's.)
        } else {
          if (entry.value?.guid !== guid) throw new Error("not the record its name says");
          const record = await Vault.fromPortable(entry.value);
          for (const key of LOCAL) {
            if (was && key in was) record[key] = was[key];
            else delete record[key];
          }
          if (kind === LOGIN && !was) {
            record.id = data.nextId++;
            record.syncCounter = 0;
            record.everSynced = false;
          }
          // (Used on both: the most either says.)
          for (const key of VOLATILE) if (was && Number(was[key]) > Number(record[key] ?? 0)) record[key] = was[key];
          if (at === -1) list.push(record);
          else list[at] = record;
        }
        touched.add(kind === LOGIN ? "logins" : "autofill");
        entries.set(id, { n: entry.n, by: entry.by, at: entry.at, hash: entry.hash });
      } catch (error) {
        failed = true;
        console.error("Mosaic Browser: sync, a record from another computer not put in place", error);
      }
    }
    this.wrote(touched);
    // (Each must be here what it was there, or every run would send it back
    // changed: said, if not.)
    for (const [id, entry] of taken) {
      if (!same(entries.get(id), entry)) continue;
      this.hashes.delete(id);
      const hash = await this.hashHere(id);
      if (hash !== entry.hash)
        console.error(
          "Mosaic Browser: sync, a record isn't here what it was on the computer it came from",
          id.split(":")[0],
        );
    }
    return failed;
  },

  /**
   * The storages whose data was changed here (`touched`: "logins",
   * "autofill") told to write it to the vault, and Firefox and the Passwords
   * page that what's saved has changed.
   *
   * @param {Set<string>} touched
   */
  wrote(touched) {
    if (touched.has("logins")) {
      lazy.Passwords.store._store.saveSoon();
      Services.obs.notifyObservers(null, "passwordmgr-storage-changed", "mosaic-sync");
    }
    if (touched.has("autofill")) {
      lazy.Autofill.store.saveSoon();
      lazy.Autofill.notify();
    }
  },

  /**
   * Records that are the same thing under two ids, made one: a sign-in for
   * the same site and username saved on each computer before they were
   * synced (the one whose password changed last kept, with the other's
   * two-factor code if it has none), an address the same in every field, a
   * card of the same number. Each computer chooses the same one, so they
   * agree without asking. (The next scan notes what's gone.)
   */
  async joinDuplicates() {
    if (!Vault.unlocked) return;
    const logins = lazy.Passwords.store._store;
    const autofill = lazy.Autofill.store;
    const records = [];
    for (const id of Vault.ids()) {
      if (!KINDS.some((kind) => id.startsWith(kind))) continue;
      const record = Vault.get(id);
      if (!record || record.deleted) continue;
      records.push([id, await this.portableOf(id, record)]);
    }
    const mine = new Set(["guid", "version", "timeCreated", "timeLastModified", ...LOCAL, ...VOLATILE]);
    const keyOf = (id, value) => {
      if (!value) return null;
      if (id.startsWith(LOGIN))
        return canonical([LOGIN, value.hostname, value.httpRealm ?? null, value.encryptedUsername ?? ""]);
      if (id.startsWith(CARD)) return value[CARD_NUMBER] ? canonical([CARD, value[CARD_NUMBER]]) : null;
      return canonical([ADDRESS, canonical(value, mine)]);
    };
    const rank = (value) => Number(value?.timePasswordChanged ?? value?.timeLastModified ?? 0) || 0;
    const gone = duplicates(records, keyOf, rank);
    if (!gone.size) return;
    const touched = new Set();
    for (const [id, keptId] of gone) {
      const kind = KINDS.find((prefix) => id.startsWith(prefix));
      const data = kind === LOGIN ? logins.data : autofill.data;
      const list = data[kind === LOGIN ? "logins" : kind === ADDRESS ? "addresses" : "creditCards"];
      const at = list.findIndex((record) => record.guid === id.slice(kind.length));
      if (at === -1) continue;
      const [lost] = list.splice(at, 1);
      const kept = list.find((record) => record.guid === keptId.slice(kind.length));
      if (kind === LOGIN && kept && lost[CODE] && !kept[CODE]) kept[CODE] = lost[CODE];
      touched.add(kind === LOGIN ? "logins" : "autofill");
    }
    this.wrote(touched);
  },

  // ---- Files ----

  /**
   * The computers' files in `folder` (ours among them).
   *
   * @param {string} folder
   * @returns {Promise<string[]>} their paths
   * @throws {VaultError} if the folder can't be read
   */
  async filesIn(folder) {
    let children;
    try {
      children = await IOUtils.getChildren(String(folder));
    } catch {
      throw new VaultError(lazy.L10n.t("passwords-sync-problem-folder"));
    }
    return children.filter((path) => FILE_NAME.test(PathUtils.filename(path))).sort();
  },

  /**
   * A computer's file written at `path`: every entry of `state`, encrypted on
   * its own. (Whole, to a temporary file first: never half a file.)
   *
   * @param {string} path
   * @param {string} device the computer it's of
   * @param {{ key: CryptoKey, idsKey: CryptoKey }} keys the sync key's
   * @param {Map<string, object>} state record id -> its entry, with its value
   * @param {Map<string, object>|null} [cache=null] what was sealed last time,
   *   used again for an entry that's as it was
   */
  async writeFile(path, device, keys, state, cache = null) {
    const records = {};
    for (const [id, entry] of state) {
      const stamp = stampFor(entry);
      let sealed = cache?.get(id);
      if (sealed?.stamp !== stamp) {
        if (!("value" in entry)) throw new Error("sync: an entry without its value, and not sealed before");
        const name = await nameFor(keys.idsKey, id);
        const plain = padded(JSON.stringify([id, entry.n, entry.by, entry.at, entry.value ?? null]));
        sealed = { stamp, name, blob: await Vault.seal(keys.key, plain, `sync record ${name}`) };
        cache?.set(id, sealed);
      }
      records[sealed.name] = sealed.blob;
    }
    if (cache) for (const id of [...cache.keys()]) if (!state.has(id)) cache.delete(id);
    const file = {
      format: FORMAT,
      version: VERSION,
      device,
      check: await Vault.seal(keys.key, encoder.encode(FORMAT), "sync check"),
      records,
    };
    await IOUtils.writeUTF8(path, JSON.stringify(file), { tmpPath: `${path}.tmp`, flush: true });
  },

  /**
   * A computer's file read: every record in it of a kind that's synced, as
   * an entry with its value and its hash (worked out here, not taken from
   * the file).
   *
   * @param {string} path
   * @param {{ key: CryptoKey, idsKey: CryptoKey }} keys the sync key's
   * @returns {Promise<{ device: string, state: Map<string, object> }>}
   * @throws {SyncFileError} "file": it can't be read, or isn't a file of
   *   ours; "newer": a later version's; "code": not this code's
   */
  async readFile(path, keys) {
    let file;
    try {
      const info = await IOUtils.stat(path);
      if (info.size > MAX_FILE) throw new Error("too large");
      file = JSON.parse(await IOUtils.readUTF8(path));
    } catch {
      throw new SyncFileError("file");
    }
    if (file?.format !== FORMAT || !Number.isInteger(file.version) || typeof file.records !== "object" || !file.records)
      throw new SyncFileError("file");
    if (file.version > VERSION) throw new SyncFileError("newer");
    if (!file.check || (await Vault.open(keys.key, file.check, "sync check")) === null) throw new SyncFileError("code");
    const state = new Map();
    for (const [name, sealed] of Object.entries(file.records)) {
      const plain = await Vault.open(keys.key, sealed, `sync record ${name}`);
      if (plain === null) continue;
      let parsed;
      try {
        parsed = JSON.parse(decoder.decode(plain));
      } catch {
        continue;
      }
      if (!Array.isArray(parsed)) continue;
      const [id, n, by, at, value] = parsed;
      if (typeof id !== "string" || !KINDS.some((kind) => id.startsWith(kind))) continue;
      if (value !== null && (typeof value !== "object" || Array.isArray(value))) continue;
      const entry = { n, by, at, hash: value === null ? "" : await hashOf(value), value };
      if (isEntry(entry)) state.set(id, entry);
    }
    return { device: String(file.device ?? ""), state };
  },
};

/** Why a computer's file wasn't read: its `kind` ("file", "newer", "code"). */
export class SyncFileError extends Error {
  /**
   * @param {string} kind
   */
  constructor(kind) {
    super(`sync file: ${kind}`);
    this.kind = kind;
  }
}

/**
 * The sync key a code makes: the key records are encrypted with, and the one
 * their names are made with. (The code's random enough itself: HKDF.)
 *
 * @param {string} code clean base32
 * @returns {Promise<{ key: CryptoKey, idsKey: CryptoKey }>}
 */
async function keysOf(code) {
  const secret = fromBase32(code);
  const base = await crypto.subtle.importKey("raw", secret, "HKDF", false, ["deriveBits"]);
  secret.fill(0);
  const derive = async (info) =>
    new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: encoder.encode(`${FORMAT} 1 ${info}`) },
        base,
        256,
      ),
    );
  const raw = await derive("key");
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
  raw.fill(0);
  const idsRaw = await derive("ids");
  const idsKey = await crypto.subtle.importKey("raw", idsRaw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  idsRaw.fill(0);
  return { key, idsKey };
}

/**
 * A record's name in a file: the HMAC of its id.
 *
 * @param {CryptoKey} idsKey
 * @param {string} id
 * @returns {Promise<string>} base64
 */
async function nameFor(idsKey, id) {
  return b64(new Uint8Array(await crypto.subtle.sign("HMAC", idsKey, encoder.encode(id))));
}

/**
 * The hash of what's in a record, as it's carried: SHA-256 of it written the
 * same however its keys are ordered, without what changes as it's used; its
 * first 16 bytes.
 *
 * @param {object} value
 * @returns {Promise<string>} base64
 */
async function hashOf(value) {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(canonical(value, VOLATILE)));
  return b64(new Uint8Array(digest).subarray(0, 16));
}

/**
 * What says an entry is the one last sealed: its count, computer, time and
 * hash.
 *
 * @param {object} entry
 * @returns {string}
 */
function stampFor(entry) {
  return `${entry.n} ${entry.by} ${entry.at} ${entry.hash}`;
}

/**
 * When a record was last changed, by its own word: a sign-in's password, an
 * address or a card.
 *
 * @param {object|null} record the vault's
 * @returns {number} ms; 0 if it doesn't say
 */
function changedAt(record) {
  const at = Number(record?.timePasswordChanged ?? record?.timeLastModified ?? record?.timeCreated);
  return Number.isFinite(at) && at > 0 ? at : 0;
}

/**
 * Every entry of `entries` in one string: the same for the same entries.
 *
 * @param {Map<string, object>} entries
 * @returns {string}
 */
function stampOf(entries) {
  return [...entries]
    .map(([id, e]) => `${id} ${e.n} ${e.by} ${e.hash}`)
    .sort()
    .join("\n");
}

/**
 * A mark that `device` is this Windows account's, on this computer, in this
 * profile: Windows' seal of it (DPAPI), which opens nowhere else.
 *
 * @param {string} device
 * @param {string|null} [sealed=null] a mark made before: `device` again if
 *   it opens here to it (what a mark made now is compared with)
 * @returns {string} "": Windows can't seal here (then nothing's checked)
 */
function homeOf(device, sealed = null) {
  const purpose = `sync ${PathUtils.profileDir}`;
  try {
    if (sealed === null) {
      const made = lazy.Native.protect(encoder.encode(device), purpose);
      return made ? `${device}.${b64(made)}` : "";
    }
    const [, blob] = sealed.split(".");
    const bytes = new Uint8Array(ChromeUtils.base64URLDecode(blob, { padding: "ignore" }));
    const opened = lazy.Native.unprotect(bytes, purpose);
    return opened && decoder.decode(opened) === device ? sealed : "";
  } catch {
    return "";
  }
}

/**
 * A record's JSON, as bytes, its length rounded up (spaces: JSON reads past
 * them), as the vault's are.
 *
 * @param {string} json
 * @returns {Uint8Array}
 */
function padded(json) {
  const bytes = encoder.encode(json);
  const out = new Uint8Array(Math.ceil((bytes.length + 1) / PAD_TO) * PAD_TO).fill(0x20);
  out.set(bytes);
  return out;
}

/**
 * A code as it's shown: in fours.
 *
 * @param {string} code clean base32
 * @returns {string}
 */
function shown(code) {
  return code.match(/.{1,4}/g).join("-");
}
