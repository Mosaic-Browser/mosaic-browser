/**
 * @file
 * The passwords' vault: what Passwords.sys.mjs and Autofill.sys.mjs keep
 * (saved sign-ins, addresses, cards), in a file of ours in the profile
 * (passwords.vault), every bit of it encrypted, unreadable without the
 * primary password the user chose.
 *
 * - The primary password is made into a key by Argon2id (64 MB of memory,
 *   3 passes: slow and costly to guess on graphics cards; in a worker,
 *   vault-worker.js), with a random salt.
 * - That key unwraps the vault's own key: 256 random bits. Each record (one
 *   sign-in, say) is encrypted with it on its own (AES-256-GCM, a fresh
 *   nonce each time it's written, its name bound in so records can't be
 *   swapped), its length padded so it says little of what's in it. Not
 *   only passwords: sites, usernames, dates, everything. Even a record's
 *   name in the file is hidden (an HMAC of it under a key derived from the
 *   vault's): the file says how many records there are, nothing of what
 *   kinds. A new primary password brings a new vault key, and every record
 *   is sealed again under it (rotateKey): an old copy of the file with the
 *   old password opens only what it had then.
 * - The vault's key can also be unwrapped by a recovery key (shown once
 *   when it's made, 160 random bits), and by Windows Hello (a face, a
 *   finger, the PIN), each if the user wants: Windows Hello's own key, kept
 *   by Windows in the computer's security chip, which signs the vault's
 *   challenge only once Windows has asked it's the user (hello-worker.js);
 *   what that signature makes seals the vault's key (helloKeyOf), so
 *   nothing on disk or readable by another program opens it, nor can put a
 *   key of its own in its place. A new vault key deletes it (rotateKey), so
 *   an old copy of the file, put back in this one's place, isn't opened by
 *   Windows Hello as if nothing had changed: it's set up again, with a new
 *   key of Windows', for the file as it is now.
 * - Unlocked, the key and what's decrypted are only in this process's
 *   memory (never a page's); locked, they're let go of. Even unlocked, a
 *   sign-in's username and password stay encrypted in memory (ChaCha20,
 *   with a key of their own derived from the vault's: encryptField), opened
 *   one at a time as they're used. And it can be set to lock again as soon
 *   as it's been used ("always ask": Passwords.sys.mjs). It locks by itself
 *   once the computer's been idle a while (Settings: 5 minutes unless
 *   changed), once the browser's gone unused a while, even with the
 *   computer in use (15 minutes), as Windows locks or sleeps, and as the
 *   browser quits.
 */

import { chacha20 } from "chrome://mosaic/content/modules/ChaCha20.sys.mjs";

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Native: "chrome://mosaic/content/modules/Native.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  DeferredTask: "resource://gre/modules/DeferredTask.sys.mjs",
  setInterval: "resource://gre/modules/Timer.sys.mjs",
  clearInterval: "resource://gre/modules/Timer.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const FILE = "passwords.vault";
// The file's format, as it says, and what's bound into each encryption
// beside its key.
const FORMAT = "Mosaic Browser vault";
const BINDING = FORMAT;
// The file's version, as it says: each encryption is bound to BINDING. A
// file of any other version isn't opened (isVaultFile).
const VERSION = 3;
// Argon2id: 64 MB, 3 passes, 4 lanes (as Bitwarden has it); and what a
// file (a backup, say) may ask for at most, so one can't ask for the moon.
const KDF = { name: "argon2id", memory: 64 * 1024, passes: 3, lanes: 4 };
const KDF_BOUNDS = { memory: [8 * 1024, 1024 * 1024], passes: [1, 20], lanes: [1, 32], salt: [8, 64] };
const SALT_BYTES = 16;
const KEY_BYTES = 32;
const IV_BYTES = 12;
const RECOVERY_BYTES = 20; // 160 bits: 32 characters of base32
const PAD_TO = 64; // bytes: each record's length rounded up to this
const SAVE_AFTER = 500; // ms: changes together written once
const SAVE_AGAIN_AFTER = 5000; // ms: a write that failed, tried again
// The settings: minutes the computer's idle before it locks; minutes the
// browser's unused (nothing typed, clicked, scrolled or touched in its
// windows, in front). 0: not for that.
const AUTO_LOCK = "passwords.autoLock";
const AUTO_LOCK_DEFAULT = 5;
const BROWSER_LOCK = "passwords.browserLock";
const BROWSER_LOCK_DEFAULT = 15;
const LOCKED_EVERY = 3000; // ms between looks at whether Windows is locked, while it's unlocked
const ALWAYS_ASK = "passwords.alwaysAsk"; // the setting: locked again as soon as it's been used
const FIELD = "pbf1:"; // a field sealed with the fields' key: FIELD + base64(nonce, ChaCha20 of it)
// What's sealed with it, by name (Firefox's storage's, Passwords' two-factor
// setup): sealed again as the key changes. (Not anything that only starts
// with FIELD: a page's field name, a site's realm.)
const SEALED_FIELDS = new Set(["encryptedUsername", "encryptedPassword", "encryptedUnknownFields", "syncID", "pbTotp"]);
const NONCE_BYTES = 12;
// What's sealed in a record, opened to go to another vault (portable): a
// field, PORTABLE and what was in it; a text (a card's number), PORTABLE_TEXT
// and its base64, where what's sealed with the vault's key would be.
const PORTABLE = "pbp1:";
const PORTABLE_TEXT = "plain.";
const LOCKING_WAITS = 8000; // ms, at most, for what's done as it locks (onLocking)
const BASE32 = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // (no 0/O, 1/I: read off a screen or paper)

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
 * The bytes of base64 `text` (the URL kind, padded or not). Throws if it isn't
 * base64.
 *
 * @param {string} text
 * @returns {Uint8Array}
 */
const unb64 = (text) => new Uint8Array(ChromeUtils.base64URLDecode(String(text), { padding: "ignore" }));
/**
 * `n` random bytes.
 *
 * @param {number} n
 * @returns {Uint8Array}
 */
const random = (n) => crypto.getRandomValues(new Uint8Array(n));
/**
 * What's bound into each encryption beside its key: what it is. (The "1"
 * stays as version 1 bound it: it's a name, not the file's version.)
 *
 * @param {string} what "key password", "record <name>", "fields"...
 * @returns {Uint8Array}
 */
const bound = (what) => encoder.encode(`${BINDING} 1 ${what}`);

/** Why a vault couldn't be opened, as the user is told. */
export class VaultError extends Error {}

/**
 * The passwords' vault, one for the whole browser: its file, its keys, and its
 * records while it's unlocked.
 */
export const Vault = {
  file: null, // the file as last read or written ({ format, version, generation, kdf, keys, records }), still encrypted
  key: null, // the vault's key (a CryptoKey), while unlocked
  fieldKey: null, // the fields' key (32 bytes, derived from it), while unlocked
  idsKey: null, // the key records' names are made with (HMAC, derived from it), while unlocked
  records: null, // id -> what's in it, decrypted, while unlocked
  names: null, // id -> its name in the file, while unlocked
  changed: new Set(), // ids written (or removed) since the last save
  listeners: new Set(),
  resealers: [], // what others keep sealed inside records, sealed again as the key changes (onReseal)
  lockers: [], // what's done as it locks, while it's still unlocked (onLocking)
  unlocking: null, // (an unlock under way)
  rotating: null, // (a new key being made: rotateKey)
  locking: 0, // (locks under way: no new key's started meanwhile)
  pending: null, // id -> what was put while it was (null: removed), sealed again once it's done
  saver: null,
  idle: null, // (the idle observer, while unlocked)
  used: null, // (the observer of the browser's use, while unlocked)
  lastUsed: 0, // when the browser was last used (ms)
  lockedTimer: null,
  recoveryDropped: false, // (the key changed without the recovery key: it no longer works; the user's told)
  notWritten: false, // (the file couldn't be written: what's changed is only in memory; the user's told, till it is)
  windowsRotated: false, // (undone by a new vault key, and not set up again since: the user's told)

  /**
   * The vault's file, in the profile.
   *
   * @type {string}
   */
  get path() {
    return PathUtils.join(PathUtils.profileDir, FILE);
  },

  /**
   * "none" (there's no vault yet), "locked" or "unlocked".
   *
   * @returns {Promise<"none"|"locked"|"unlocked">}
   * @throws {VaultError} if the file is damaged
   */
  async status() {
    if (this.key) return "unlocked";
    return (await this.read()) ? "locked" : "none";
  },

  /**
   * Whether it's unlocked.
   *
   * @type {boolean}
   */
  get unlocked() {
    return Boolean(this.key);
  },

  /**
   * What it allows unlocking it with besides the primary password.
   *
   * @returns {Promise<{ recovery: boolean, windows: boolean }>} recovery: a
   *   recovery key; windows: Windows Hello
   */
  async ways() {
    const file = await this.read();
    return { recovery: Boolean(file?.keys.recovery), windows: Boolean(file?.keys.hello) };
  },

  /**
   * Windows Hello here: whether it can be used (it's set up), and our key's
   * name in it (this account's, this profile's: not kept in the file).
   *
   * @returns {Promise<{ available: boolean, name: string }>} { available:
   *   false, name: "" } if it couldn't be asked
   */
  helloAbout() {
    this.hello ??= profileSuffix().then((suffix) => helloCall("about", { suffix }));
    return this.hello.catch(() => ({ available: false, name: "" }));
  },

  /**
   * `listener(unlocked)` is called as it's unlocked, locked, given a new key or
   * destroyed, and as whether its file could be written changes.
   *
   * @param {(unlocked: boolean) => void} listener
   */
  onChanged(listener) {
    this.listeners.add(listener);
  },

  /**
   * `reseal(value, { openText, sealText })`: a record's value with what it
   * keeps sealed with the vault's key (a card's number, say) opened and
   * sealed again, as the key changes (rotateKey).
   *
   * @param {(value: *, tools: { openText: Function, sealText: Function }) => *}
   *   reseal may be async; openText(sealed, what) opens with the old key,
   *   sealText(text, what) seals with the new
   */
  onReseal(reseal) {
    this.resealers.push(reseal);
  },

  /**
   * `locking()` is called, and waited for (a few seconds at most), as the
   * vault locks, while it's still unlocked: what's to be done with it first
   * (its records taken to the other computers: Sync.sys.mjs).
   *
   * @param {() => Promise<void>|void} locking
   */
  onLocking(locking) {
    this.lockers.push(locking);
  },

  /**
   * Every listener (onChanged) told, with whether it's unlocked. One that
   * throws doesn't stop the rest.
   */
  notify() {
    for (const listener of this.listeners) {
      try {
        listener(this.unlocked);
      } catch (error) {
        console.error("Mosaic Browser: the vault", error);
      }
    }
  },

  /**
   * The file, as it is (null if there's none).
   *
   * @returns {Promise<object|null>} { format, version, generation, kdf, keys,
   *   records }, still encrypted
   * @throws {VaultError} if it's damaged, or not a vault this browser reads
   */
  async read() {
    if (this.file) return this.file;
    let bytes;
    try {
      bytes = await IOUtils.read(this.path);
    } catch (error) {
      // (Another program holding it open, or a drive gone a moment: tried
      // again next time, not called damaged.)
      if (error.name === "NotFoundError") return null;
      throw error;
    }
    let file;
    try {
      file = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    } catch {
      // (Not UTF-8, cut short or zeroed: a power cut as it was written, say.)
      throw new VaultError(lazy.L10n.t("passwords-vault-unreadable"));
    }
    if (!isVaultFile(file)) throw new VaultError(lazy.L10n.t("passwords-vault-unreadable"));
    this.file = file;
    return file;
  },

  /**
   * A new vault, unlocked, locked by `password`: there mustn't be one.
   *
   * @param {string} password
   * @throws {VaultError} if there's a vault already
   */
  async create(password) {
    if (await this.read()) throw new VaultError(lazy.L10n.t("passwords-vault-exists"));
    const raw = random(KEY_BYTES);
    const kdf = { ...KDF, salt: b64(random(SALT_BYTES)) };
    const file = { format: FORMAT, version: VERSION, generation: 1, kdf, keys: {}, records: {} };
    file.keys.password = await this.wrap(raw, await this.passwordKey(password, kdf), "key password");
    this.file = file;
    await this.write();
    await this.opened(raw);
  },

  /**
   * Unlocked by the primary password; a VaultError if it's not the one
   * (unlocked already, it's checked all the same).
   *
   * @param {string} password
   * @throws {VaultError} if there's no vault, or it's not its password
   */
  async unlock(password) {
    if (this.key) {
      if (!(await this.checkPassword(password))) throw new VaultError(lazy.L10n.t("passwords-wrong-primary"));
      return undefined;
    }
    return this.opening(
      async () => {
        const file = await this.read();
        if (!file) throw new VaultError(lazy.L10n.t("passwords-vault-none"));
        const raw = await this.unwrap(file.keys.password, await this.passwordKey(password, file.kdf), "key password");
        if (!raw) throw new VaultError(lazy.L10n.t("passwords-wrong-primary"));
        await this.opened(raw);
      },
      async () => {
        if (!(await this.checkPassword(password))) throw new VaultError(lazy.L10n.t("passwords-wrong-primary"));
      },
    );
  },

  /**
   * Unlocked by its recovery key (as it was shown: spaces and dashes, any
   * case).
   *
   * @param {string} code
   * @throws {VaultError} if the vault has no recovery key, or it's not this one
   */
  async unlockWithRecoveryKey(code) {
    const open = async () => {
      const file = await this.read();
      const recovery = file?.keys.recovery;
      if (!recovery) throw new VaultError(lazy.L10n.t("passwords-vault-no-recovery"));
      const raw = await this.unwrap(recovery, await this.recoveryKey(code, recovery.salt), "key recovery");
      if (!raw) throw new VaultError(lazy.L10n.t("passwords-wrong-recovery"));
      return raw;
    };
    if (this.key) {
      (await open()).fill(0);
      return undefined;
    }
    return this.opening(
      async () => this.opened(await open()),
      async () => (await open()).fill(0),
    );
  },

  /**
   * Unlocked by Windows Hello (asked by Windows itself, over `window`).
   *
   * @param {Window} window the browser window Windows' question is shown over
   * @param {string} message what Windows' question says it's for
   * @returns {Promise<boolean|undefined>} true if it was unlocked already
   *   (checkWithWindows)
   * @throws {VaultError} if Windows Hello isn't set to unlock it, or doesn't
   */
  unlockWithWindows(window, message) {
    if (this.key) return this.checkWithWindows(window, message);
    return this.opening(async () => {
      const file = await this.read();
      if (!file?.keys.hello) throw new VaultError(lazy.L10n.t("passwords-hello-not-set"));
      await this.opened(await this.helloUnwrap(file, window, message));
    });
  },

  /**
   * (One unlocking at a time. Another asked meanwhile waits for it, then
   * makes its own `check` (that the password or recovery key it was given
   * is the vault's: the other's unlocking proves nothing of it), or, if
   * that one didn't unlock it, unlocks in its own turn.)
   *
   * @param {() => Promise<void>} open unlocks it, or throws
   * @param {(() => Promise<void>)|null} [check=null] throws if what was given
   *   isn't the vault's
   */
  async opening(open, check = null) {
    while (this.unlocking) await this.unlocking.catch(() => {});
    if (this.key) {
      if (check) await check();
      return undefined;
    }
    this.unlocking = open().finally(() => {
      this.unlocking = null;
    });
    return this.unlocking;
  },

  /**
   * The vault's key, unwrapped (`raw`): every record decrypted, and it's
   * unlocked.
   *
   * @param {Uint8Array} raw 32 bytes, zeroed here
   * @throws {VaultError} if it isn't the vault's key
   */
  async opened(raw) {
    if (raw.length !== KEY_BYTES) throw new VaultError(lazy.L10n.t("passwords-vault-not-unlocked"));
    const keys = await keysOf(raw);
    raw.fill(0);
    const records = new Map();
    const names = new Map();
    for (const [name, sealed] of Object.entries(this.file.records)) {
      const plain = await this.open(keys.key, sealed, `record ${name}`);
      if (plain === null) {
        console.error("Mosaic Browser: a record of the vault's couldn't be decrypted: left as it is");
        continue;
      }
      const [id, value] = JSON.parse(decoder.decode(plain));
      records.set(String(id), value);
      names.set(String(id), name);
    }
    // (A key none of its records open with isn't its key, whatever opened
    // it: never taken for an empty vault, to save under.)
    if (Object.keys(this.file.records).length && !records.size)
      throw new VaultError(lazy.L10n.t("passwords-vault-not-unlocked"));
    this.key = keys.key;
    this.fieldKey = keys.fieldKey;
    this.idsKey = keys.idsKey;
    this.records = records;
    this.names = names;
    this.changed.clear();
    this.watchForLocking();
    this.notify();
  },

  /**
   * Locked: its key and everything decrypted let go of. (Changes not yet
   * written are written first; a new key being made is waited for.)
   */
  async lock() {
    if (!this.key) return;
    this.locking++;
    try {
      await this.rotating?.catch(() => {});
      if (!this.key) return;
      // (Once, for the lock that began it; and never for long: a folder on a
      // network that doesn't answer mustn't keep the vault unlocked.)
      if (this.locking === 1 && this.lockers.length) {
        let timer;
        await Promise.race([
          Promise.all(this.lockers.map((locking) => Promise.resolve().then(locking))),
          new Promise((resolve) => (timer = lazy.setTimeout(resolve, LOCKING_WAITS))),
        ]).catch((error) => console.error("Mosaic Browser: as the vault locked", error));
        lazy.clearTimeout(timer);
        if (!this.key) return;
      }
      await this.finishSaving();
      // (Not written: once more, a moment after; then let go of, said so
      // on the Passwords page: notWritten.)
      if (this.changed.size) {
        await this.save()
          .catch(() => new Promise((resolve) => lazy.setTimeout(resolve, 1000)).then(() => this.key && this.save()))
          .catch((error) => console.error("Mosaic Browser: the vault's changes, not written as it locked", error));
      }
      if (!this.key) return;
      this.saver?.disarm();
      this.saver = null;
      this.key = null;
      this.fieldKey?.fill(0);
      this.fieldKey = null;
      this.idsKey = null;
      this.records = null;
      this.names = null;
      this.changed.clear();
      this.stopWatchingForLocking();
      this.notify();
    } finally {
      this.locking--;
    }
  },

  // ---- Fields, sealed on their own (synchronously) ----

  /**
   * `text` sealed with the fields' key (a fresh nonce each time); null and
   * undefined as they are. It must be unlocked.
   *
   * @param {string|null|undefined} text
   * @returns {string|null|undefined}
   * @throws {VaultError} if it's locked
   */
  encryptField(text) {
    if (text === null || text === undefined) return text;
    if (!this.fieldKey) throw new VaultError(lazy.L10n.t("passwords-vault-locked"));
    return sealField(this.fieldKey, String(text));
  },

  /**
   * What encryptField sealed, opened; anything else (from before fields
   * were sealed) as it is.
   *
   * @param {*} text
   * @returns {*} a string, for what encryptField sealed
   */
  decryptField(text) {
    if (typeof text !== "string" || !text.startsWith(FIELD)) return text;
    if (!this.fieldKey) throw Components.Exception("The passwords' vault is locked", Cr.NS_ERROR_ABORT);
    return openField(this.fieldKey, text);
  },

  /**
   * "Always ask": locked again as soon as it's been used.
   *
   * @returns {boolean}
   */
  alwaysAsk() {
    return Boolean(lazy.Store.instance.getSetting(ALWAYS_ASK, false));
  },

  /**
   * "Always ask" turned on or off.
   *
   * @param {boolean} on
   */
  setAlwaysAsk(on) {
    lazy.Store.instance.setSetting(ALWAYS_ASK, Boolean(on));
  },

  // ---- Records, while it's unlocked ----

  /**
   * Every record's id (none while it's locked).
   *
   * @returns {string[]}
   */
  ids() {
    return this.records ? [...this.records.keys()] : [];
  },

  /**
   * A copy of what's in record `id`; null if there's none, or it's locked.
   *
   * @param {string} id
   * @returns {*}
   */
  get(id) {
    const value = this.records?.get(String(id));
    return value === undefined ? null : structuredClone(value);
  },

  /**
   * `value` (anything JSON can say) as record `id`; null removes it.
   *
   * @param {string} id
   * @param {*} value copied; null or undefined: removed
   * @throws {VaultError} if it's locked
   */
  put(id, value) {
    if (!this.records) throw new VaultError(lazy.L10n.t("passwords-vault-locked"));
    id = String(id);
    // (A new key being made: kept for when it's done, as it was sealed.)
    if (this.pending) {
      this.pending.set(id, value === null || value === undefined ? null : structuredClone(value));
      return;
    }
    if (value === null || value === undefined) this.records.delete(id);
    else this.records.set(id, structuredClone(value));
    this.changed.add(id);
    this.saveSoon();
  },

  /**
   * What's changed written in a moment (SAVE_AFTER): changes made together are
   * written once.
   */
  saveSoon() {
    this.saver ??= new lazy.DeferredTask(() => this.save(), SAVE_AFTER);
    this.saver.arm();
  },

  /**
   * What's waiting to be written, written now. (Let go of first: a change
   * made meanwhile gets a writer of its own, not this one, finished.)
   */
  async finishSaving() {
    const saver = this.saver;
    this.saver = null;
    await saver?.finalize();
  },

  /**
   * The records changed, encrypted anew (each with a fresh nonce, under its
   * hidden name, its id inside), and the file written. (Not while a new key's
   * being made: it writes them all.)
   */
  async save() {
    if (!this.key || !this.file || this.pending) return;
    const changed = [...this.changed];
    this.changed.clear();
    try {
      for (const id of changed) {
        const value = this.records.get(id);
        const name = await this.nameOf(id);
        if (value === undefined) {
          delete this.file.records[name];
          this.names.delete(id);
        } else
          this.file.records[name] = await this.seal(this.key, padded(JSON.stringify([id, value])), `record ${name}`);
      }
      await this.write();
      if (this.notWritten) {
        this.notWritten = false;
        this.notify();
      }
    } catch (error) {
      // (Not written: another program holding the file, say. Tried again in
      // a while, and as it locks; and said, on the Passwords page, till
      // it's written: what's changed is only in memory meanwhile.)
      if (this.key) for (const id of changed) this.changed.add(id);
      if (!this.notWritten) {
        this.notWritten = true;
        this.notify();
      }
      lazy.setTimeout(() => this.key && this.changed.size && this.saveSoon(), SAVE_AGAIN_AFTER);
      throw error;
    }
  },

  /**
   * A record's name in the file: an HMAC of its id, under the ids' key.
   *
   * @param {string} id
   * @returns {Promise<string>}
   */
  async nameOf(id) {
    let name = this.names.get(id);
    if (!name) {
      name = await nameFor(this.idsKey, id);
      this.names.set(id, name);
    }
    return name;
  },

  /**
   * (Written whole, to a temporary file first, and onto the disk before
   * it's put in place: never half a vault, even after a power cut.)
   *
   * @param {object} [file=this.file] the file's contents, encrypted
   */
  async write(file = this.file) {
    await IOUtils.writeUTF8(this.path, JSON.stringify(file), { tmpPath: `${this.path}.tmp`, flush: true });
  },

  /**
   * `text` encrypted with the vault's key on its own (`what` bound in), as
   * a string, for what's kept apart from its record, sealed again (a card's
   * number: Autofill.sys.mjs). It must be unlocked.
   *
   * @param {string} text
   * @param {string} what what it is: the same must be given to open it
   * @returns {Promise<string>}
   * @throws {VaultError} if it's locked
   */
  async sealText(text, what) {
    if (!this.key) throw new VaultError(lazy.L10n.t("passwords-vault-locked"));
    return sealTextWith(this.key, text, what);
  },

  /**
   * Decrypted (sealText's), or null: locked, or not its.
   *
   * @param {string} sealed
   * @param {string} what as given to sealText
   * @returns {Promise<string|null>}
   */
  async openText(sealed, what) {
    if (!this.key) return null;
    return openTextWith(this.key, sealed, what);
  },

  // ---- Its keys ----

  /**
   * The key Windows Hello's signature of the vault's fixed challenge makes
   * (HKDF, with `salt`): only Windows Hello can make it, asking it's the
   * user (over `window`), never a program that could only write the file.
   *
   * @param {string} name our key's name in Windows Hello
   * @param {string} salt base64
   * @param {Window} window
   * @param {string} message what Windows' question says it's for
   * @returns {Promise<CryptoKey>}
   * @throws {VaultError} if Windows Hello doesn't sign (cancelled, its key
   *   gone)
   */
  async helloKeyOf(name, salt, window, message) {
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bound("hello challenge")));
    const signature = await this.helloSign({ name, hash, hwnd: hwndOf(window), message });
    if (!(signature?.length >= 128)) throw new VaultError(lazy.L10n.t("passwords-hello-not-unlocked"));
    const base = await crypto.subtle.importKey("raw", signature, "HKDF", false, ["deriveKey"]);
    signature.fill(0);
    return crypto.subtle.deriveKey(
      { name: "HKDF", hash: "SHA-256", salt: unb64(salt), info: bound("hello") },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  },

  /**
   * `args.hash` signed with our key in Windows Hello (`args.name`), which asks
   * it's the user first (over the window `args.hwnd`, saying `args.message`).
   *
   * @param {{ name: string, hash: Uint8Array, hwnd: string, message: string }}
   *   args
   * @returns {Promise<Uint8Array>} the signature; rejected with a VaultError if
   *   it isn't made
   */
  helloSign(args) {
    return helloCall("sign", args);
  },

  /**
   * `file`'s vault key, as Windows Hello opens it; a VaultError if it doesn't.
   *
   * @param {object} file a vault file's contents (read)
   * @param {Window} window
   * @param {string} message what Windows' question says it's for
   * @returns {Promise<Uint8Array>} 32 bytes: the caller's to zero
   * @throws {VaultError}
   */
  async helloUnwrap(file, window, message) {
    const kept = file.keys.hello;
    if (!helloSealed(kept)) throw new VaultError(lazy.L10n.t("passwords-hello-not-set"));
    const key = await this.helloKeyOf(await this.helloName(), kept.salt, window, message);
    const raw = await this.unwrap(kept.sealed, key, "key hello");
    if (raw?.length !== KEY_BYTES) throw new VaultError(lazy.L10n.t("passwords-hello-not-unlocked"));
    return raw;
  },

  /**
   * Whether Windows Hello confirms it's the user, where it's set to unlock
   * the vault: asked again before something that matters (a card's number
   * filled). (Its key decrypting the vault's is the proof.)
   *
   * @param {Window} window
   * @param {string} message what Windows' question says it's for
   * @returns {Promise<boolean>} true; otherwise it throws
   * @throws {VaultError} if Windows Hello isn't set to unlock it, or doesn't
   *   confirm
   */
  async checkWithWindows(window, message) {
    const file = await this.read();
    if (!file?.keys.hello) throw new VaultError(lazy.L10n.t("passwords-hello-not-set"));
    (await this.helloUnwrap(file, window, message)).fill(0);
    return true;
  },

  /**
   * Our key deleted from Windows Hello: what it sealed opens no more,
   * whatever copy of the file it's in. (Not deleted: said in the console;
   * setting Windows Hello up again makes a new one in its place.)
   */
  async helloForget() {
    try {
      await helloCall("delete", { name: await this.helloName() });
    } catch (error) {
      console.error("Mosaic Browser: Windows Hello's key, not deleted", error);
    }
  },

  /**
   * Our key's name in Windows Hello; a VaultError if there's none to give
   * (Windows Hello couldn't be asked).
   *
   * @returns {Promise<string>}
   * @throws {VaultError}
   */
  async helloName() {
    const { name } = await this.helloAbout();
    if (!name) throw new VaultError(lazy.L10n.t("passwords-hello-unavailable"));
    return name;
  },

  /**
   * Whether `password` is the primary password (locked or not: what asks
   * for it again, unlocked, to be sure it's the user).
   *
   * @param {string} password
   * @returns {Promise<boolean>} false if there's no vault
   */
  async checkPassword(password) {
    const file = await this.read();
    if (!file) return false;
    const raw = await this.unwrap(file.keys.password, await this.passwordKey(password, file.kdf), "key password");
    raw?.fill(0);
    return Boolean(raw);
  },

  /**
   * A new vault key, every record sealed again under it, and the new key
   * wrapped by `password` (the primary password from now on) and by
   * `recoveryCode` if it's given (the recovery key stays); Windows Hello's
   * unlock is undone, its key deleted from Windows (the user's told:
   * windowsRotated). Without `recoveryCode`, a recovery key
   * there was no longer works (the user's told: recoveryDropped; unless
   * that's what's wanted, `removingRecovery`). An old copy of the file,
   * with the old password or recovery key, opens only what it had then.
   * It must be unlocked. (One at a time; locking waits for it, and none
   * starts while it locks. What's put meanwhile is kept aside, sealed again
   * once it's done.)
   *
   * @param {{ password: string, recoveryCode?: string|null, removingRecovery?:
   *   boolean }} options
   * @throws {VaultError} if it's locked or locking, or no password is given
   */
  rotateKey(options) {
    if (this.locking) return Promise.reject(new VaultError(lazy.L10n.t("passwords-vault-locked")));
    const run = (this.rotating ?? Promise.resolve()).catch(() => {}).then(() => this.rotateKeyNow(options));
    this.rotating = run;
    run
      .finally(() => {
        if (this.rotating === run) this.rotating = null;
      })
      .catch(() => {});
    return run;
  },

  /**
   * rotateKey's work, once its turn has come: the new key made, everything
   * sealed again under it, the file written, then the new key taken up (a write
   * that fails leaves the vault as it was).
   *
   * @param {object} options
   * @param {string} options.password the primary password from now on
   * @param {string|null} [options.recoveryCode=null] the recovery key, to go on
   *   working
   * @param {boolean} [options.removingRecovery=false] the recovery key is meant
   *   to stop working
   * @throws {VaultError} if it's locked, or no password is given
   */
  async rotateKeyNow({ password, recoveryCode = null, removingRecovery = false }) {
    const file = await this.unlockedFile();
    if (!password) throw new VaultError(lazy.L10n.t("passwords-vault-key-needs-primary"));
    await this.finishSaving();
    if (!this.key) throw new VaultError(lazy.L10n.t("passwords-vault-locked"));
    const newRaw = random(KEY_BYTES);
    const old = { key: this.key, fieldKey: this.fieldKey.slice() };
    this.pending = new Map();
    let taken = false;
    try {
      const next = await keysOf(newRaw);
      const resealed = new Map();
      for (const [id, value] of this.records) resealed.set(id, await this.resealValue(value, old, next));
      const records = {};
      const names = new Map();
      for (const [id, value] of resealed) {
        const name = await nameFor(next.idsKey, id);
        names.set(id, name);
        records[name] = await this.seal(next.key, padded(JSON.stringify([id, value])), `record ${name}`);
      }
      const kdf = { ...KDF, salt: b64(random(SALT_BYTES)) };
      const keys = { password: await this.wrap(newRaw, await this.passwordKey(password, kdf), "key password") };
      let dropped = false;
      let undone = false;
      if (recoveryCode) {
        const salt = b64(random(SALT_BYTES));
        keys.recovery = {
          ...(await this.wrap(newRaw, await this.recoveryKey(recoveryCode, salt), "key recovery")),
          salt,
        };
      } else if (file.keys.recovery && !removingRecovery) dropped = true;
      // (Windows Hello's unlock never goes on through it: its key in
      // Windows would open an old copy of the file too, put back in this
      // one's place, with the old password still its own. Its key's
      // deleted below, and it's set up again with a new one.)
      if (file.keys.hello) undone = true;
      // (Written first, then taken up: a write that fails leaves the vault
      // as it was, its old password still the one.)
      const written = { ...file, kdf, keys, records, generation: (file.generation ?? 1) + 1 };
      await this.write(written);
      this.file = written;
      if (dropped) this.recoveryDropped = true;
      if (undone) this.windowsRotated = true;
      taken = true;
      // (Put meanwhile, sealed with the old key, which is still the one
      // fields are sealed with till it's taken up: sealed again with the
      // new, and written after.)
      const later = new Set();
      while (this.pending.size) {
        const pending = [...this.pending];
        this.pending.clear();
        for (const [id, value] of pending) {
          try {
            if (value === null) resealed.delete(id);
            else resealed.set(id, await this.resealValue(value, old, next));
            later.add(id);
          } catch (error) {
            console.error("Mosaic Browser: a change made as the vault's key changed, not kept", error);
          }
        }
      }
      // (Taken up all at once, and told at once: nothing sealed meanwhile
      // with one key is taken for the other's.)
      this.key = next.key;
      this.fieldKey?.fill(0);
      this.fieldKey = next.fieldKey;
      this.idsKey = next.idsKey;
      this.records = resealed;
      this.names = names;
      this.changed = later;
      if (undone) await this.helloForget();
    } finally {
      newRaw.fill(0);
      old.fieldKey.fill(0);
      const pending = this.pending;
      this.pending = null;
      // (Not taken up: what was put meanwhile, as it was, under the old key still.)
      if (!taken) {
        for (const [id, value] of pending) {
          if (value === null) this.records.delete(id);
          else this.records.set(id, value);
          this.changed.add(id);
        }
      }
      if (this.changed.size) this.saveSoon();
    }
    this.notify();
  },

  /**
   * `value` with what's sealed in it (fields: ours; the rest: resealers')
   * opened with the `old` keys and sealed with the `next`.
   *
   * @param {*} value a record's
   * @param {{ key: CryptoKey, fieldKey: Uint8Array }} old
   * @param {{ key: CryptoKey, fieldKey: Uint8Array }} next
   * @returns {Promise<*>}
   */
  async resealValue(value, old, next) {
    return this.resealWith(value, FIELD, {
      field: (text) => {
        let plain;
        try {
          plain = openField(old.fieldKey, text);
        } catch {
          return text;
        }
        return sealField(next.fieldKey, plain);
      },
      openText: (sealed, what) => openTextWith(old.key, sealed, what),
      sealText: (text, what) => sealTextWith(next.key, text, what),
    });
  },

  /**
   * `value` with what's sealed in it made over: each field of ours that
   * starts with `prefix` by `field`, the rest (resealers') with `openText`
   * and `sealText`.
   *
   * @param {*} value a record's
   * @param {string} prefix what a field to make over starts with
   * @param {{ field: (text: string) => string, openText: Function, sealText:
   *   Function }} tools
   * @returns {Promise<*>}
   */
  async resealWith(value, prefix, { field, openText, sealText }) {
    const fields = (v, name = "") => {
      if (typeof v === "string") return SEALED_FIELDS.has(name) && v.startsWith(prefix) ? field(v) : v;
      if (Array.isArray(v)) return v.map((x) => fields(x, name));
      if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fields(x, k)]));
      return v;
    };
    let out = fields(value);
    for (const reseal of this.resealers) out = await reseal(out, { openText, sealText });
    return out;
  },

  /**
   * A record's `value` with everything sealed in it opened, to go to
   * another vault, which seals it with its own keys (fromPortable): only
   * ever kept encrypted some other way (Sync.sys.mjs: with the sync key), and
   * let go of at once. It must be unlocked.
   *
   * @param {*} value a record's
   * @returns {Promise<*>}
   * @throws {VaultError} if it's locked
   */
  async portable(value) {
    if (!this.key) throw new VaultError(lazy.L10n.t("passwords-vault-locked"));
    const { key, fieldKey } = this;
    return this.resealWith(value, FIELD, {
      field: (text) => PORTABLE + openField(fieldKey, text),
      openText: (sealed, what) => openTextWith(key, sealed, what),
      sealText: async (text) => PORTABLE_TEXT + b64(encoder.encode(String(text))),
    });
  },

  /**
   * What another vault's portable gave, sealed with this one's keys: a
   * record's value, to be put. It must be unlocked.
   *
   * @param {*} value
   * @returns {Promise<*>}
   * @throws {VaultError} if it's locked
   */
  async fromPortable(value) {
    if (!this.key) throw new VaultError(lazy.L10n.t("passwords-vault-locked"));
    const { key, fieldKey } = this;
    return this.resealWith(value, PORTABLE, {
      field: (text) => sealField(fieldKey, text.slice(PORTABLE.length)),
      openText: async (sealed) =>
        String(sealed).startsWith(PORTABLE_TEXT) ? decoder.decode(unb64(sealed.slice(PORTABLE_TEXT.length))) : null,
      sealText: (text, what) => sealTextWith(key, text, what),
    });
  },

  /**
   * A new primary password (`current` must be the one now): a new vault key
   * with it (rotateKey).
   *
   * @param {string} current
   * @param {string} next
   * @throws {VaultError} if there's no vault, or `current` isn't its password
   */
  async changePassword(current, next) {
    const file = await this.read();
    if (!file) throw new VaultError(lazy.L10n.t("passwords-vault-none"));
    const raw = await this.unwrap(file.keys.password, await this.passwordKey(current, file.kdf), "key password");
    if (!raw) throw new VaultError(lazy.L10n.t("passwords-wrong-primary"));
    if (!this.key) await this.opened(raw);
    else raw.fill(0);
    await this.rotateKey({ password: next });
  },

  /**
   * A new primary password, without the one there was (it's been unlocked
   * by the recovery key, `recoveryCode`, which goes on working: checked
   * here, whatever unlocked it).
   *
   * @param {string} next
   * @param {string} recoveryCode
   * @throws {VaultError} if the vault has no recovery key, or it's not this one
   */
  async resetPassword(next, recoveryCode) {
    const file = await this.read();
    const recovery = file?.keys.recovery;
    if (!recovery) throw new VaultError(lazy.L10n.t("passwords-vault-no-recovery"));
    const raw = await this.unwrap(recovery, await this.recoveryKey(recoveryCode, recovery.salt), "key recovery");
    if (!raw) throw new VaultError(lazy.L10n.t("passwords-wrong-recovery"));
    raw.fill(0);
    await this.rotateKey({ password: next, recoveryCode });
  },

  /**
   * A recovery key made, to be shown once: "ABCD-EFGH-...". It must be
   * unlocked, and `password` must be the primary password (anyone at an
   * unlocked browser would otherwise get a key that opens it for good). In
   * place of one there was, the vault's key changes first, so the old one
   * stops opening anything.
   *
   * @param {string} password
   * @returns {Promise<string>} 32 characters, in fours
   * @throws {VaultError} if it's locked, or `password` isn't the primary
   *   password
   */
  async makeRecoveryKey(password) {
    let file = await this.unlockedFile();
    await this.provePassword(password);
    if (file.keys.recovery) {
      await this.rotateKey({ password, removingRecovery: true });
      file = this.file;
    }
    const secret = random(RECOVERY_BYTES);
    const code = toBase32(secret);
    const salt = b64(random(SALT_BYTES));
    const raw = new Uint8Array(await crypto.subtle.exportKey("raw", this.key));
    file.keys.recovery = { ...(await this.wrap(raw, await this.recoveryKey(code, salt), "key recovery")), salt };
    raw.fill(0);
    secret.fill(0);
    this.recoveryDropped = false;
    await this.write();
    return code.match(/.{4}/g).join("-");
  },

  /**
   * The recovery key removed: the vault's key changes, so the old one stops
   * opening anything (`password`: the primary, needed for that).
   *
   * @param {string} password
   * @throws {VaultError} if it's locked, or `password` isn't the primary
   *   password
   */
  async removeRecoveryKey(password) {
    await this.unlockedFile();
    await this.provePassword(password);
    await this.rotateKey({ password, removingRecovery: true });
  },

  /**
   * `password` is the primary password, or a VaultError says it isn't. (The
   * vault's key is sealed again with whatever's given after this: anything
   * else would become the primary password.)
   *
   * @param {string} password
   * @throws {VaultError} if it's empty, or not the primary password
   */
  async provePassword(password) {
    if (!password) throw new VaultError(lazy.L10n.t("passwords-recovery-needs-primary"));
    if (!(await this.checkPassword(String(password)))) throw new VaultError(lazy.L10n.t("passwords-wrong-primary"));
  },

  /**
   * Windows Hello to unlock it too, or not: its key made by Windows (which
   * asks it's the user, over `window`), and the vault's sealed by what its
   * signature makes (helloKeyOf: Windows asks again); or both let go of.
   * (Turned on only given the primary password, `password`, as a recovery
   * key is made: it's a lasting way in.)
   *
   * @param {boolean} on
   * @param {Window} window
   * @param {string} message what Windows' question says it's for
   * @param {string|null} [password=null] needed only to turn it on
   * @throws {VaultError} if it's locked, `password` isn't the primary password,
   *   or Windows Hello can't be used or doesn't answer
   */
  async setWindowsUnlock(on, window, message, password = null) {
    if (on) await this.provePassword(password);
    const file = await this.unlockedFile();
    if (!on) {
      if (file.keys.hello) await this.helloForget();
      delete file.keys.hello;
      return this.write();
    }
    const { available, name } = await this.helloAbout();
    if (!available || !name) throw new VaultError(lazy.L10n.t("passwords-hello-missing"));
    await helloCall("create", { name, hwnd: hwndOf(window), message });
    const salt = b64(random(SALT_BYTES));
    const key = await this.helloKeyOf(name, salt, window, message);
    const raw = new Uint8Array(await crypto.subtle.exportKey("raw", this.key));
    try {
      file.keys.hello = { salt, sealed: await this.wrap(raw, key, "key hello") };
    } finally {
      raw.fill(0);
    }
    this.windowsRotated = false;
    return this.write();
  },

  /**
   * What's in another vault file (a backup, at `path`), opened with its
   * own primary password: its records (id -> what's in it), and what opens
   * the fields (`field`) and texts (`text(sealed, what)`) sealed in them. A
   * VaultError if it's not one, or not its password.
   *
   * @param {string} path
   * @param {string} password the backup's own primary password
   * @returns {Promise<{ records: Map<string, *>, field: (text: *) => *, text:
   *   (sealed: string, what: string) => Promise<string|null>, generation: number
   *   }>}
   * @throws {VaultError}
   */
  async readBackup(path, password) {
    let file;
    try {
      file = JSON.parse(await IOUtils.readUTF8(path));
    } catch {
      throw new VaultError(lazy.L10n.t("passwords-backup-not"));
    }
    if (!isVaultFile(file)) throw new VaultError(lazy.L10n.t("passwords-backup-unreadable"));
    const raw = await this.unwrap(file.keys.password, await this.passwordKey(password, file.kdf), "key password");
    if (!raw) throw new VaultError(lazy.L10n.t("passwords-backup-wrong-primary"));
    const keys = await keysOf(raw);
    raw.fill(0);
    const records = new Map();
    for (const [name, sealed] of Object.entries(file.records ?? {})) {
      const plain = await this.open(keys.key, sealed, `record ${name}`);
      if (plain === null) continue;
      const parsed = JSON.parse(decoder.decode(plain));
      if (file.version === 1) records.set(name, parsed);
      else records.set(String(parsed[0]), parsed[1]);
    }
    const field = (text) =>
      typeof text === "string" && text.startsWith(FIELD) ? openField(keys.fieldKey, text) : text;
    const text = (sealed, what) => openTextWith(keys.key, sealed, what);
    return { records, field, text, generation: file.generation ?? 1 };
  },

  /**
   * The vault as it is on disk (encrypted, as it is), copied to `path`.
   *
   * @param {string} path
   * @throws {VaultError} if there's no vault
   */
  async backUp(path) {
    if (!(await this.read())) throw new VaultError(lazy.L10n.t("passwords-vault-none"));
    await this.rotating?.catch(() => {});
    await this.finishSaving();
    await IOUtils.copy(this.path, path);
  },

  /**
   * Gone: locked, and its file deleted, every record in it and every key
   * that opened it (the primary password's, the recovery key's, Windows
   * Hello's, which is deleted from Windows too) with it. (Backups made of
   * it are left as they are.)
   */
  async destroy() {
    const file = this.file ?? (await this.read().catch(() => null));
    await this.lock();
    if (file?.keys?.hello) {
      await this.helloName()
        .then((name) => helloCall("delete", { name }))
        .catch((error) => console.error("Mosaic Browser: Windows Hello's key, not deleted", error));
    }
    this.file = null;
    this.changed.clear();
    this.recoveryDropped = false;
    this.windowsRotated = false;
    await IOUtils.remove(this.path, { ignoreAbsent: true });
    await IOUtils.remove(`${this.path}.tmp`, { ignoreAbsent: true });
    this.notify();
  },

  /**
   * The file (read), given it's unlocked; a VaultError if it's locked.
   *
   * @returns {Promise<object>}
   * @throws {VaultError}
   */
  async unlockedFile() {
    if (!this.key) throw new VaultError(lazy.L10n.t("passwords-vault-locked"));
    return this.read();
  },

  /**
   * The key a primary password makes (Argon2id, in the worker), with the
   * parameters `kdf` says, within reason.
   *
   * @param {string} password
   * @param {{ name: string, memory: number, passes: number, lanes: number,
   *   salt: string }} kdf memory: KiB; salt: base64
   * @returns {Promise<CryptoKey>}
   * @throws {VaultError} if the parameters aren't within reason, or the key
   *   couldn't be made
   */
  async passwordKey(password, kdf) {
    if (!kdfAllowed(kdf)) throw new VaultError(lazy.L10n.t("passwords-vault-kdf"));
    const bytes = encoder.encode(String(password).normalize("NFC"));
    const raw = await stretch(bytes, unb64(kdf.salt), kdf);
    const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt", "decrypt"]);
    raw.fill(0);
    return key;
  },

  /**
   * The key a recovery key makes: it's random enough itself, so HKDF.
   *
   * @param {string} code the recovery key, as shown or typed
   * @param {string} salt base64
   * @returns {Promise<CryptoKey>}
   * @throws {VaultError} if `code` isn't a recovery key
   */
  async recoveryKey(code, salt) {
    const secret = fromBase32(String(code));
    if (secret?.length !== RECOVERY_BYTES) throw new VaultError(lazy.L10n.t("passwords-not-recovery"));
    const base = await crypto.subtle.importKey("raw", secret, "HKDF", false, ["deriveKey"]);
    secret.fill(0);
    return crypto.subtle.deriveKey(
      { name: "HKDF", hash: "SHA-256", salt: unb64(salt), info: bound("recovery") },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    );
  },

  /**
   * The vault's raw key (`raw`) encrypted with `key`, `what` bound in (seal).
   *
   * @param {Uint8Array} raw
   * @param {CryptoKey} key
   * @param {string} what
   * @returns {Promise<{ iv: string, data: string }>} both base64
   */
  async wrap(raw, key, what) {
    return this.seal(key, raw, what);
  },

  /**
   * The vault's key's raw bytes, or null if `key` isn't the one.
   *
   * @param {{ iv: string, data: string }} sealed
   * @param {CryptoKey} key
   * @param {string} what
   * @returns {Promise<Uint8Array|null>}
   */
  async unwrap(sealed, key, what) {
    const plain = await this.open(key, sealed, what);
    return plain && new Uint8Array(plain);
  },

  /**
   * `plain` encrypted with `key` (AES-256-GCM, a fresh nonce, `what` bound in).
   *
   * @param {CryptoKey} key
   * @param {Uint8Array} plain
   * @param {string} what
   * @returns {Promise<{ iv: string, data: string }>} both base64
   */
  async seal(key, plain, what) {
    const iv = random(IV_BYTES);
    const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: bound(what) }, key, plain);
    return { iv: b64(iv), data: b64(new Uint8Array(data)) };
  },

  /**
   * Decrypted, or null (the wrong key, or it's been tampered with).
   *
   * @param {CryptoKey} key
   * @param {{ iv: string, data: string }} sealed
   * @param {string} what as it was sealed with
   * @returns {Promise<ArrayBuffer|null>}
   */
  async open(key, sealed, what) {
    try {
      return await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: unb64(sealed.iv), additionalData: bound(what) },
        key,
        unb64(sealed.data),
      );
    } catch {
      return null;
    }
  },

  // ---- Locking by itself ----

  /**
   * The setting: minutes the computer's idle before it locks (0: not for that).
   *
   * @returns {number}
   */
  autoLockMinutes() {
    return minutesOf(AUTO_LOCK, AUTO_LOCK_DEFAULT);
  },

  /**
   * That setting changed (rounded; nothing below 0): taken up at once if it's
   * unlocked.
   *
   * @param {number} minutes 0: not for that
   */
  setAutoLockMinutes(minutes) {
    lazy.Store.instance.setSetting(AUTO_LOCK, Math.max(0, Math.round(Number(minutes) || 0)));
    if (this.key) this.watchForLocking();
  },

  /**
   * The setting: minutes the browser's unused before it locks (0: not for
   * that).
   *
   * @returns {number}
   */
  browserLockMinutes() {
    return minutesOf(BROWSER_LOCK, BROWSER_LOCK_DEFAULT);
  },

  /**
   * That setting changed (rounded; nothing below 0).
   *
   * @param {number} minutes 0: not for that
   */
  setBrowserLockMinutes(minutes) {
    lazy.Store.instance.setSetting(BROWSER_LOCK, Math.max(0, Math.round(Number(minutes) || 0)));
  },

  /**
   * While unlocked: the computer idle that long, the browser unused that
   * long, Windows locked, the computer going to sleep, or the browser
   * quitting, and it locks.
   */
  watchForLocking() {
    this.stopWatchingForLocking();
    const minutes = this.autoLockMinutes();
    if (minutes > 0) {
      const service = Cc["@mozilla.org/widget/useridleservice;1"].getService(Ci.nsIUserIdleService);
      this.idle = {
        service,
        seconds: minutes * 60,
        observe: (_subject, topic) => topic === "idle" && this.lock(),
      };
      service.addIdleObserver(this.idle, this.idle.seconds);
    }
    // (Used: Firefox's word that what's been typed, clicked... was the
    // user's, every few seconds while it is; with one of its windows in
    // front, so not the pointer passing over one behind.)
    this.lastUsed = Date.now();
    this.used = { observe: () => Services.focus.activeWindow && (this.lastUsed = Date.now()) };
    Services.obs.addObserver(this.used, "user-interaction-active-non-synthesized");
    this.lockedTimer = lazy.setInterval(() => {
      const unused = this.browserLockMinutes();
      if (lazy.Native.sessionLocked() || (unused > 0 && Date.now() - this.lastUsed >= unused * 60 * 1000)) this.lock();
    }, LOCKED_EVERY);
  },

  /** What watchForLocking set watching, stopped. */
  stopWatchingForLocking() {
    if (this.idle) {
      try {
        this.idle.service.removeIdleObserver(this.idle, this.idle.seconds);
      } catch {}
      this.idle = null;
    }
    if (this.used) Services.obs.removeObserver(this.used, "user-interaction-active-non-synthesized");
    this.used = null;
    if (this.lockedTimer) lazy.clearInterval(this.lockedTimer);
    this.lockedTimer = null;
  },

  /**
   * As the browser starts: it locks as the computer sleeps, and as the
   * browser quits (what's changed written first).
   */
  init() {
    Services.obs.addObserver(() => this.lock(), "sleep_notification");
    IOUtils.profileBeforeChange.addBlocker("Mosaic Browser: the passwords' vault, locked", () => this.lock());
  },
};

/**
 * Whether `file` is a vault this browser can read.
 *
 * @param {*} file what the file's JSON said
 * @returns {boolean}
 */
function isVaultFile(file) {
  return (
    file?.format === FORMAT &&
    file.version === VERSION &&
    Boolean(file.keys?.password) &&
    typeof file.records === "object" &&
    file.records !== null
  );
}

/**
 * Whether a file's Argon2 parameters are ones this browser will run (not
 * the moon's memory, nor next to none).
 *
 * @param {object} kdf the file's kdf: { name, memory, passes, lanes, salt }
 * @returns {boolean}
 */
function kdfAllowed(kdf) {
  if (kdf?.name !== "argon2id") return false;
  const within = (value, [low, high]) => Number.isInteger(value) && value >= low && value <= high;
  let salt;
  try {
    salt = unb64(kdf.salt);
  } catch {
    return false;
  }
  return (
    within(kdf.memory, KDF_BOUNDS.memory) &&
    within(kdf.passes, KDF_BOUNDS.passes) &&
    within(kdf.lanes, KDF_BOUNDS.lanes) &&
    within(salt.length, KDF_BOUNDS.salt)
  );
}

// Windows Hello's key's work, in its worker (hello-worker.js): what it
// answers, or a VaultError saying what went wrong.
let helloWorker = null;
let nextHelloAsk = 1;
const helloAsked = new Map();
/**
 * Windows Hello's key's work, asked of its worker (hello-worker.js, started if
 * it isn't running): what `op` answers, or a VaultError saying what went wrong.
 *
 * @param {string} op "about", "create", "sign" or "delete"
 * @param {object} [args={}] what that needs (name, hwnd, message, hash, suffix)
 * @returns {Promise<*>}
 * @throws {VaultError} the promise's: cancelled, the key gone, or Windows Hello
 *   unavailable
 */
function helloCall(op, args = {}) {
  if (!helloWorker) {
    helloWorker = new ChromeWorker("resource://mosaic/modules/hello-worker.js");
    helloWorker.onmessage = ({ data }) => {
      const ask = helloAsked.get(data.id);
      helloAsked.delete(data.id);
      if (!data.error) return ask?.resolve(data.result);
      if (data.cancelled) return ask?.reject(new VaultError(lazy.L10n.t("passwords-hello-cancelled")));
      if (data.noKey) return ask?.reject(new VaultError(lazy.L10n.t("passwords-hello-key-gone")));
      console.error(`Mosaic Browser: Windows Hello (${op})`, data.error);
      return ask?.reject(new VaultError(lazy.L10n.t("passwords-hello-unavailable")));
    };
    helloWorker.onerror = (event) => {
      for (const ask of helloAsked.values())
        ask.reject(new VaultError(lazy.L10n.t("passwords-hello-failed", { error: String(event.message) })));
      helloAsked.clear();
      helloWorker = null;
    };
  }
  const id = nextHelloAsk++;
  return new Promise((resolve, reject) => {
    helloAsked.set(id, { resolve, reject });
    helloWorker.postMessage({ id, op, ...args }, args.data instanceof Uint8Array ? [args.data.buffer] : []);
  });
}

/**
 * Whether `kept` (the file's keys.hello) is sealed as Windows Hello's
 * signature has it (helloKeyOf): a salt, and the vault's key sealed.
 *
 * @param {object|undefined} kept
 * @returns {boolean}
 */
function helloSealed(kept) {
  return Boolean(kept && typeof kept.salt === "string" && kept.sealed && typeof kept.sealed.iv === "string");
}

/**
 * `window`'s handle in Windows, as a string ("0x..."), for Windows Hello's
 * question to be shown over it.
 *
 * @param {Window|null} window
 * @returns {string} "" if it has none
 */
function hwndOf(window) {
  try {
    return window?.docShell.treeOwner.QueryInterface(Ci.nsIBaseWindow).nativeHandle || "";
  } catch {
    return "";
  }
}

/**
 * This profile's part of our key's name in Windows Hello: its folder's,
 * hashed (several profiles, a key each).
 *
 * @returns {Promise<string>} 16 hex digits
 */
async function profileSuffix() {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(PathUtils.profileDir)));
  return [...digest.subarray(0, 8)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * A setting's minutes (0 or more), or its default.
 *
 * @param {string} setting its name
 * @param {number} fallback the default
 * @returns {number}
 */
function minutesOf(setting, fallback) {
  const minutes = Number(lazy.Store.instance.getSetting(setting, fallback));
  return Number.isFinite(minutes) && minutes >= 0 ? minutes : fallback;
}

// Argon2id in the worker: `password`'s bytes (let go of there) and `salt`.
let worker = null;
let nextAsk = 1;
const asked = new Map();
/**
 * Argon2id in the worker (vault-worker.js, started if it isn't running): the
 * key `password`'s bytes (let go of there) and `salt` make, with that memory,
 * those passes and lanes.
 *
 * @param {Uint8Array} password handed over to the worker: unusable here after
 * @param {Uint8Array} salt
 * @param {object} kdf
 * @param {number} kdf.memory KiB
 * @param {number} kdf.passes
 * @param {number} kdf.lanes
 * @returns {Promise<Uint8Array>} 32 bytes; rejected with a VaultError if it
 *   couldn't be made
 */
function stretch(password, salt, { memory, passes, lanes }) {
  if (!worker) {
    worker = new ChromeWorker("resource://mosaic/modules/vault-worker.js");
    worker.onmessage = ({ data }) => {
      const ask = asked.get(data.id);
      asked.delete(data.id);
      if (data.error)
        ask?.reject(new VaultError(lazy.L10n.t("passwords-vault-key-failed", { error: String(data.error) })));
      else ask?.resolve(data.key);
    };
    worker.onerror = (event) => {
      for (const ask of asked.values())
        ask.reject(new VaultError(lazy.L10n.t("passwords-vault-key-failed", { error: String(event.message) })));
      asked.clear();
    };
  }
  const id = nextAsk++;
  return new Promise((resolve, reject) => {
    asked.set(id, { resolve, reject });
    worker.postMessage({ id, password, salt, memory, passes, lanes }, [password.buffer]);
  });
}

/**
 * The vault's keys from its raw key: the key itself (AES-GCM), the fields'
 * (32 bytes, HKDF) and the one records' names are made with (HMAC, HKDF).
 *
 * @param {Uint8Array} raw 32 bytes
 * @returns {Promise<{ key: CryptoKey, fieldKey: Uint8Array, idsKey: CryptoKey
 *   }>}
 */
async function keysOf(raw) {
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", true, ["encrypt", "decrypt"]);
  const base = await crypto.subtle.importKey("raw", raw, "HKDF", false, ["deriveBits"]);
  const derive = async (info) =>
    new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: "HKDF", hash: "SHA-256", salt: new Uint8Array(32), info: bound(info) },
        base,
        256,
      ),
    );
  const fieldKey = await derive("fields");
  const idsRaw = await derive("ids");
  const idsKey = await crypto.subtle.importKey("raw", idsRaw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  idsRaw.fill(0);
  return { key, fieldKey, idsKey };
}

/**
 * A record's name in the file: the HMAC of its id.
 *
 * @param {CryptoKey} idsKey
 * @param {string} id
 * @returns {Promise<string>} base64
 */
async function nameFor(idsKey, id) {
  return b64(new Uint8Array(await crypto.subtle.sign("HMAC", idsKey, encoder.encode(String(id)))));
}

/**
 * `text` encrypted with `key` (`what` bound in), as one string: what sealText
 * gives, with any vault's key.
 *
 * @param {CryptoKey} key
 * @param {string} text
 * @param {string} what
 * @returns {Promise<string>} "iv.data", both base64
 */
async function sealTextWith(key, text, what) {
  const { iv, data } = await Vault.seal(key, encoder.encode(String(text)), what);
  return `${iv}.${data}`;
}

/**
 * What sealTextWith made, decrypted with `key`; null if it isn't one, or not
 * this key's (or `what` isn't what it was sealed as).
 *
 * @param {CryptoKey} key
 * @param {string} sealed
 * @param {string} what
 * @returns {Promise<string|null>}
 */
async function openTextWith(key, sealed, what) {
  const [iv, data] = String(sealed).split(".");
  const plain = iv && data ? await Vault.open(key, { iv, data }, what) : null;
  return plain === null ? null : decoder.decode(plain);
}

/**
 * `text` sealed with `fieldKey` (ChaCha20, a fresh nonce): FIELD, then the
 * nonce and what's sealed, in base64.
 *
 * @param {Uint8Array} fieldKey 32 bytes
 * @param {string} text
 * @returns {string}
 */
function sealField(fieldKey, text) {
  const nonce = random(NONCE_BYTES);
  const sealed = chacha20(fieldKey, nonce, encoder.encode(text));
  const out = new Uint8Array(NONCE_BYTES + sealed.length);
  out.set(nonce);
  out.set(sealed, NONCE_BYTES);
  return FIELD + b64(out);
}

/**
 * What sealField made, opened with `fieldKey`. (Nothing in it says the key's
 * the right one: another's gives nonsense.)
 *
 * @param {Uint8Array} fieldKey 32 bytes
 * @param {string} text starting with FIELD
 * @returns {string}
 */
function openField(fieldKey, text) {
  const bytes = unb64(text.slice(FIELD.length));
  return decoder.decode(chacha20(fieldKey, bytes.subarray(0, NONCE_BYTES), bytes.subarray(NONCE_BYTES)));
}

/**
 * A record's JSON, as bytes, its length rounded up (spaces: JSON reads past them).
 *
 * @param {string} json
 * @returns {Uint8Array}
 */
function padded(json) {
  const bytes = encoder.encode(json);
  const length = Math.ceil((bytes.length + 1) / PAD_TO) * PAD_TO;
  const out = new Uint8Array(length).fill(0x20);
  out.set(bytes);
  return out;
}

/**
 * `bytes` in the recovery key's base32 (BASE32's letters and digits; no
 * padding).
 *
 * @param {Uint8Array} bytes
 * @returns {string}
 */
export function toBase32(bytes) {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of bytes) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += BASE32[(value << (5 - bits)) & 31];
  return out;
}

/**
 * The bytes of a recovery key as typed (spaces and dashes ignored; any case);
 * null if a character isn't one of BASE32's.
 *
 * @param {string} text
 * @returns {Uint8Array|null}
 */
export function fromBase32(text) {
  const clean = text.toUpperCase().replace(/[\s-]/g, "");
  const bytes = [];
  let bits = 0;
  let value = 0;
  for (const char of clean) {
    const at = BASE32.indexOf(char);
    if (at === -1) return null;
    value = (value << 5) | at;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return new Uint8Array(bytes);
}
