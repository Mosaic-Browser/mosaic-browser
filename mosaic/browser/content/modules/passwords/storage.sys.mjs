// @ts-check
/**
 * @file
 * Saved passwords: Firefox's login storage, on our vault. Firefox's own JSON
 * storage (its matching, de-duplicating, recording use), with its file replaced
 * by the vault's records, one per sign-in (VaultStore), and its encryption by
 * the vault's (VaultCrypto). Reading while the vault's locked finds nothing;
 * changing asks to unlock it, or create it (Passwords.sys.mjs, which puts it in
 * Firefox's place as the browser starts).
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { LoginManagerStorage_json } from "resource://gre/modules/storage-json.sys.mjs";
import { Vault } from "chrome://mosaic/content/modules/Vault.sys.mjs";
import { LOGIN, aborted, siteOf } from "./common.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  Passwords: "chrome://mosaic/content/modules/Passwords.sys.mjs",
});

const META = "logins"; // the rest of what Firefox's storage keeps (its next id, and the like)

/**
 * Firefox's storage's data with nothing in it: no sign-ins, the next id 1.
 *
 * @returns {{ nextId: number, logins: object[], potentiallyVulnerablePasswords:
 *   object[], version: number }}
 */
const emptyData = () => ({ nextId: 1, logins: [], potentiallyVulnerablePasswords: [], version: 3 });

/**
 * Firefox's storage's encryption, in our vault's place: a sign-in's username
 * and password sealed on their own with the vault's fields' key
 * (Vault.encryptField), so that even unlocked they're encrypted in memory,
 * each opened only as it's used (as Firefox's own are). It's "logged in"
 * while the vault's unlocked (or while there's no vault yet: nothing to
 * unlock), and "busy" while it's being asked to unlock.
 */
const VaultCrypto = {
  defaultEncType: Ci.nsILoginManagerCrypto.ENCTYPE_BASE64,
  /**
   * `text` sealed with the vault's fields' key (Vault.encryptField); null as it
   * is. The vault must be unlocked.
   *
   * @param {string|null} text
   * @returns {string|null}
   */
  encrypt: (text) => Vault.encryptField(text),
  /**
   * What encrypt sealed, opened (Vault.decryptField); anything else as it is.
   *
   * @param {string|null} text
   * @returns {string|null}
   */
  decrypt: (text) => Vault.decryptField(text),
  /**
   * Each of `texts` sealed, as encrypt does.
   *
   * @param {string[]} texts
   * @returns {Promise<string[]>}
   */
  encryptMany: async (texts) => texts.map((text) => Vault.encryptField(text)),
  /**
   * Each of `texts` opened, as decrypt does.
   *
   * @param {string[]} texts
   * @returns {Promise<string[]>}
   */
  decryptMany: async (texts) => texts.map((text) => Vault.decryptField(text)),
  /**
   * Whether the vault's unlocked, or there's none yet (nothing to unlock).
   *
   * @type {boolean}
   */
  get isLoggedIn() {
    return Vault.unlocked || !lazy.Passwords.vaultExists;
  },
  /**
   * Whether the user's being asked to unlock the vault, or create it.
   *
   * @type {boolean}
   */
  get uiBusy() {
    return Boolean(lazy.Passwords.asking);
  },
};

/**
 * A sign-in as Firefox's storage keeps it: its fields by Firefox's names
 * (hostname, encryptedUsername, guid...), and ours (CODE).
 *
 * @typedef {Record<string, *>} StoredLogin
 */

/**
 * Firefox's storage's file, in our vault's place: its data, from the
 * vault's records while it's unlocked (empty while it's locked), and each
 * sign-in changed written back as its own record.
 */
class VaultStore {
  path = Vault.path;
  dataReady = true;
  /** @type {{ logins: StoredLogin[] } & Record<string, *>} */
  #data = emptyData();
  #written = new Map(); // record id -> its JSON as last written
  _saver = { disarm() {}, finalize: async () => {} };

  /**
   * What Firefox's storage keeps: its sign-ins (none while the vault's locked)
   * and the rest.
   *
   * @type {{ logins: StoredLogin[] } & Record<string, *>}
   */
  get data() {
    return this.#data;
  }

  /**
   * Its data replaced whole. (Nothing's written till saveSoon.)
   *
   * @param {{ logins: StoredLogin[] } & Record<string, *>} data
   */
  set data(data) {
    this.#data = data;
  }

  /**
   * Nothing to do: Firefox's storage calls it before reading, and the data's
   * always there (the vault's records, read in as it's unlocked: reload).
   */
  ensureDataReady() {}

  /**
   * Nothing to do: Firefox's storage calls it to read its file, and ours comes
   * from the vault (reload).
   */
  async load() {}

  /** The vault's records, read in (it's just been unlocked), or let go of. */
  reload() {
    this.#written.clear();
    if (!Vault.unlocked) {
      this.#data = emptyData();
      return;
    }
    const data = { ...emptyData(), ...(Vault.get(META) ?? {}) };
    data.logins = [];
    let unsealed = false;
    for (const id of Vault.ids()) {
      if (!id.startsWith(LOGIN)) continue;
      const login = Vault.get(id);
      this.#written.set(id, JSON.stringify(login));
      // (Kept before fields were sealed on their own: sealed now.)
      for (const field of ["encryptedUsername", "encryptedPassword", "encryptedUnknownFields"]) {
        if (typeof login[field] === "string" && !login[field].startsWith("pbf1:")) {
          login[field] = Vault.encryptField(login[field]);
          unsealed = true;
        }
      }
      data.logins.push(login);
    }
    this.#written.set(META, JSON.stringify(withoutLogins(data)));
    this.#data = data;
    if (unsealed) this.saveSoon();
  }

  /**
   * What's changed since it was last written, written (sign-ins added,
   * changed, removed; the rest).
   */
  saveSoon() {
    if (!Vault.unlocked) {
      console.error("Mosaic Browser: a sign-in changed while the vault's locked: not kept");
      return;
    }
    const now = new Set();
    for (const login of this.#data.logins) {
      const id = LOGIN + login.guid;
      now.add(id);
      const json = JSON.stringify(login);
      if (this.#written.get(id) === json) continue;
      Vault.put(id, login);
      this.#written.set(id, json);
    }
    for (const id of [...this.#written.keys()]) {
      if (!id.startsWith(LOGIN) || now.has(id)) continue;
      Vault.put(id, null);
      this.#written.delete(id);
    }
    const meta = JSON.stringify(withoutLogins(this.#data));
    if (this.#written.get(META) !== meta) {
      Vault.put(META, withoutLogins(this.#data));
      this.#written.set(META, meta);
    }
  }

  /**
   * What's changed written (saveSoon), under the name Firefox's JSONFile has
   * for writing at once.
   */
  async _save() {
    this.saveSoon();
  }
}

/**
 * `data` (Firefox's storage's) but for its sign-ins: the rest of what it keeps,
 * a record of its own in the vault (META).
 *
 * @param {Record<string, *>} data
 * @returns {Record<string, *>}
 */
function withoutLogins(data) {
  const { logins: _logins, ...rest } = data;
  return rest;
}

/**
 * Firefox's JSON storage, on the vault. Reading while it's locked finds
 * nothing: a page's sign-in fields offer to unlock it themselves, in their
 * own menu (window/passwords.mjs: offerSignIns), so Firefox's searches for a
 * form, as a page loads, as its fields are typed into or as it's sent, ask
 * nothing (a site's HTTP sign-in still asks to unlock it first, if its site
 * may have sign-ins kept). Changing asks to unlock it, or create it if
 * there's none yet.
 */
export class VaultLoginStorage extends LoginManagerStorage_json {
  /**
   * Our storage's name, among Firefox's.
   *
   * @type {string}
   */
  get backendName() {
    return "mosaic-vault";
  }

  /**
   * What seals and opens its sign-ins' fields: the vault (VaultCrypto), in
   * place of Firefox's own encryption.
   *
   * @type {object}
   */
  get _crypto() {
    return VaultCrypto;
  }

  /**
   * Its store made (a VaultStore, with the vault's records if it's unlocked),
   * and the storage ready, at once.
   */
  initialize() {
    this._store = new VaultStore();
    this._store.reload();
    this.isActive = true;
    return Promise.resolve();
  }

  /**
   * Nothing to do: Firefox calls it to seal every sign-in anew under its own
   * key, and ours are sealed by the vault.
   */
  async reencryptAllLogins() {}

  /**
   * The sign-ins matching `matchData`, as Firefox's storage finds them, as one
   * use of the vault. Locked, none for a page's form, nor for a site that has
   * none kept; for a site's HTTP sign-in, the user's asked to unlock it first,
   * and Firefox is told so if they don't (VAULT_ERROR).
   *
   * @param {Record<string, *>} matchData what to match, as Firefox gives it
   *   (origin, formActionOrigin, httpRealm, guid...)
   * @param {boolean} includeDeleted
   * @returns {Promise<nsILoginInfo[]>}
   */
  searchLoginsAsync(matchData, includeDeleted) {
    return lazy.Passwords.using(async () => {
      const origin = matchData?.origin || matchData?.formActionOrigin || "";
      // (Locked, for a site with none kept, or for a page's form: nothing
      // to find, nothing asked.)
      if (!Vault.unlocked && matchData?.httpRealm == null) return [];
      if (!Vault.unlocked && !(await lazy.Passwords.mayHaveSignInsFor(origin))) return [];
      if (!(await lazy.Passwords.unlockFor(siteOf(origin)))) throw aborted();
      return super.searchLoginsAsync(matchData, includeDeleted);
    });
  }

  /**
   * Every sign-in kept; none while the vault's locked (nothing's asked).
   *
   * @param {boolean} includeDeleted
   * @returns {Promise<nsILoginInfo[]>}
   */
  async getAllLogins(includeDeleted) {
    return Vault.unlocked ? super.getAllLogins(includeDeleted) : [];
  }

  /**
   * How many sign-ins match, as Firefox's storage counts them; 0 while the
   * vault's locked.
   *
   * @param {string} origin
   * @param {string|null} formActionOrigin
   * @param {string|null} httpRealm
   * @returns {Promise<number>}
   */
  async countLoginsAsync(origin, formActionOrigin, httpRealm) {
    return Vault.unlocked ? super.countLoginsAsync(origin, formActionOrigin, httpRealm) : 0;
  }

  /**
   * `logins` added, as one use of the vault: unlocked first, or created if
   * there's none, the user asked (the question says the first one's site).
   * Firefox is told if they don't (VAULT_ERROR).
   *
   * @param {nsILoginInfo[]} logins
   * @param {boolean} continueOnDuplicates
   * @returns {Promise<nsILoginInfo[]>} those added, as Firefox's storage gives
   *   them
   */
  addLoginsAsync(logins, continueOnDuplicates) {
    return lazy.Passwords.using(async () => {
      if (!(await lazy.Passwords.ready({ ask: "save", site: siteOf(logins?.[0]?.origin) }))) throw aborted();
      return super.addLoginsAsync(logins, continueOnDuplicates);
    });
  }

  /**
   * `oldLogin` changed as `newLoginData` says, as one use of the vault:
   * unlocked first, or created, the user asked. Firefox is told if they don't
   * (VAULT_ERROR).
   *
   * @param {nsILoginInfo} oldLogin
   * @param {nsILoginInfo|nsIPropertyBag} newLoginData
   * @param {boolean} fromSync
   * @returns {Promise<*>} what Firefox's storage gives
   */
  modifyLoginAsync(oldLogin, newLoginData, fromSync) {
    return lazy.Passwords.using(async () => {
      if (!(await lazy.Passwords.ready({ ask: "save", site: siteOf(oldLogin?.origin) }))) throw aborted();
      return super.modifyLoginAsync(oldLogin, newLoginData, fromSync);
    });
  }

  /**
   * `login` removed, as one use of the vault: unlocked first, or created, the
   * user asked. Firefox is told if they don't (VAULT_ERROR).
   *
   * @param {nsILoginInfo} login
   * @param {boolean} fromSync
   * @returns {Promise<*>} what Firefox's storage gives
   */
  removeLoginAsync(login, fromSync) {
    return lazy.Passwords.using(async () => {
      if (!(await lazy.Passwords.ready({ ask: "save", site: siteOf(login?.origin) }))) throw aborted();
      return super.removeLoginAsync(login, fromSync);
    });
  }

  /**
   * `login` noted as used just now, as Firefox's storage does; not while the
   * vault's locked.
   *
   * @param {nsILoginInfo} login
   */
  async recordPasswordUseAsync(login) {
    if (Vault.unlocked) await super.recordPasswordUseAsync(login);
  }

  /** Every sign-in removed; nothing while the vault's locked. */
  async removeAllLoginsAsync() {
    if (Vault.unlocked) await super.removeAllLoginsAsync();
  }

  /**
   * Every sign-in the user sees removed, as Firefox's storage does; nothing
   * while the vault's locked.
   *
   * @param {boolean} fullyRemove as Firefox's storage takes it
   */
  async removeAllUserFacingLoginsAsync(fullyRemove) {
    if (Vault.unlocked) await super.removeAllUserFacingLoginsAsync(fullyRemove);
  }
}
