// @ts-check
/**
 * @file
 * Which sites have a sign-in kept, and under which usernames, known while
 * the vault's locked: so a sign-in field of a site with none doesn't offer
 * to unlock the vault (passwords/fields.sys.mjs: mayHaveSignInsFor), and a sign-in
 * typed and sent that's kept already isn't offered for keeping again
 * (hasAccount). Nothing of a password is kept here: only the sites and the
 * usernames, each as a fingerprint (HMAC-SHA-256) under a key of its own,
 * which Windows seals for this Windows account (Native.protect; on Linux, the
 * desktop's keyring, while it's open), in the profile's FILE. They're made
 * again each time the vault's unlocked or its sign-ins change. Where the key
 * can't be sealed, nothing's written: they last until the browser closes.
 *
 * The fingerprints are short on purpose (BITS), but that hides little: any
 * program running as the user can have the key unsealed, and asked
 * of a list of sites or usernames it guessed, one in 65,536 matches by
 * chance for each kept, so it can tell almost exactly which of them have
 * sign-ins (as the browser's history, readable as well, says which sites
 * were visited). Shorter, they'd match too often to be of use: a site with
 * none matching offers to unlock, and a new account matching isn't offered
 * for keeping (it can be kept from the Passwords page). Passwords are never
 * here at all.
 */

import { Vault } from "chrome://mosaic/content/modules/Vault.sys.mjs";

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Native: typeof import("chrome://mosaic/content/modules/Native.sys.mjs").Native,
 *   Passwords: typeof import("chrome://mosaic/content/modules/Passwords.sys.mjs").Passwords,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Native: "chrome://mosaic/content/modules/Native.sys.mjs",
  Passwords: "chrome://mosaic/content/modules/Passwords.sys.mjs",
});

const FILE = "sign-in-sites.json";
const VERSION = 2; // the file's, as it says
const PURPOSE = "saved passwords' fingerprints"; // (what Windows' seal is for: the same each time, so a key sealed before opens)
const BITS = 16; // a site's or an account's fingerprint, kept to its first bits
/**
 * `bytes` as base64url text, without padding.
 *
 * @param {Uint8Array<ArrayBuffer>} bytes
 * @returns {string}
 */
const b64 = (bytes) => ChromeUtils.base64URLEncode(bytes, { pad: false });
/**
 * The bytes base64url `text` (without padding) stands for; throws if it isn't
 * that.
 *
 * @param {string} text
 * @returns {Uint8Array<ArrayBuffer>}
 */
const unb64 = (text) => new Uint8Array(ChromeUtils.base64URLDecode(String(text), { padding: "reject" }));

/**
 * The first `bits` of `bytes`, as a number.
 *
 * @param {Uint8Array} bytes four or more
 * @param {number} bits 32 at most
 * @returns {number}
 */
function firstBits(bytes, bits) {
  return (((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0) >>> (32 - bits);
}

/**
 * A site, as fingerprinted: its registrable domain (mail.google.com and
 * accounts.google.com are google.com), or its host where it has none (an
 * IP address, localhost). "" for anything but http(s).
 *
 * @param {string} origin or any address of the site's
 * @returns {string}
 */
export function siteOf(origin) {
  try {
    const uri = Services.io.newURI(String(origin));
    if (!uri.schemeIs("http") && !uri.schemeIs("https")) return "";
    try {
      return Services.eTLD.getBaseDomain(uri);
    } catch {
      return uri.host;
    }
  } catch {
    return "";
  }
}

/**
 * The JSON file at `path`, or null if there's none or it can't be read.
 *
 * @param {string} path
 * @returns {Promise<*>}
 */
async function readJSON(path) {
  try {
    return await IOUtils.readJSON(path);
  } catch {
    return null;
  }
}

/**
 * The fingerprints of the sites and accounts with a sign-in kept, their key and
 * their file: made from the vault's sign-ins while it's unlocked, and asked
 * while it's locked (mayHaveSignIns, hasAccount).
 */
export const SignInSites = {
  key: /** @type {CryptoKey|null} */ (null), // the fingerprints' key (an HMAC key, not extractable)
  sealed: /** @type {string|null} */ (null), // the key as Windows sealed it, written in FILE (null: not written)
  sites: /** @type {Set<number>|null} */ (null), // fingerprints of every site with a sign-in kept (null: not known yet)
  accounts: /** @type {Set<number>|null} */ (null), // fingerprints of every site and username kept (null: not known yet)
  loading: /** @type {Promise<void>|null} */ (null),
  refreshing: /** @type {Promise<void>|null} */ (null),
  again: false,

  /**
   * Where they're kept: FILE, in the profile.
   *
   * @type {string}
   */
  get path() {
    return PathUtils.join(PathUtils.profileDir, FILE);
  },

  /**
   * As the browser starts (Passwords.init): what's kept read in, and made
   * again whenever the vault's unlocked or its sign-ins change.
   */
  init() {
    this.loading = this.load().catch((error) => console.error("Mosaic Browser: the sites with sign-ins", error));
    Vault.onChanged((unlocked) => unlocked && this.refresh());
    Services.obs.addObserver(() => Vault.unlocked && this.refresh(), "passwordmgr-storage-changed");
  },

  /**
   * What FILE keeps, read in: the key, and the sites' and accounts'
   * fingerprints. (A file that isn't as it's written now is left unread:
   * made again once the vault's next unlocked.)
   */
  async load() {
    const kept = await readJSON(this.path);
    if (kept?.version !== VERSION || !kept.key) return;
    await this.adopt(kept.key, kept.sites);
    if (this.key && Array.isArray(kept.accounts)) this.accounts = new Set(kept.accounts);
  },

  /**
   * A key sealed before, and the sites' fingerprints with it. One that
   * doesn't open here (another computer's or account's) is let go of: made
   * again with a new key when the vault's next unlocked.
   *
   * @param {string} sealed base64url, as it's kept
   * @param {number[]|undefined} sites as the file has them
   */
  async adopt(sealed, sites) {
    const raw = await lazy.Native.unprotect(unb64(sealed), PURPOSE);
    if (!raw) return;
    this.key = await importKey(raw);
    this.sealed = sealed;
    if (Array.isArray(sites)) this.sites = new Set(sites);
  },

  /**
   * The sealed key and the fingerprints written to FILE. Nothing's written
   * where the key couldn't be sealed.
   */
  async save() {
    if (!this.sealed) return;
    const kept = {
      version: VERSION,
      key: this.sealed,
      sites: this.sites ? [...this.sites] : undefined,
      accounts: this.accounts ? [...this.accounts] : undefined,
    };
    await IOUtils.writeJSON(this.path, kept, { tmpPath: `${this.path}.tmp` });
  },

  /**
   * A site's fingerprint: a number, its HMAC's first BITS.
   *
   * @param {string} site as siteOf gives it
   * @returns {Promise<number>}
   */
  async fingerprint(site) {
    return this.hmac(`site\0${site}`);
  },

  /**
   * An account's: its site and username (as it's written, give or take
   * case and the spaces around it).
   *
   * @param {string} site as siteOf gives it
   * @param {string} username
   * @returns {Promise<number>}
   */
  async accountFingerprint(site, username) {
    return this.hmac(
      `account\0${site}\0${String(username ?? "")
        .trim()
        .toLowerCase()}`,
    );
  },

  /**
   * `text`'s fingerprint under the key: the first BITS of its HMAC-SHA-256, as
   * a number. (There must be a key.)
   *
   * @param {string} text
   * @returns {Promise<number>}
   */
  async hmac(text) {
    const signed = await crypto.subtle.sign("HMAC", this.key, new TextEncoder().encode(text));
    return firstBits(new Uint8Array(signed), BITS);
  },

  /**
   * The fingerprints made again from the sign-ins kept (the vault's
   * unlocked). Once at a time; one more after, if asked meanwhile.
   */
  async refresh() {
    if (this.refreshing) {
      this.again = true;
      return this.refreshing;
    }
    this.refreshing = (async () => {
      await this.loading;
      do {
        this.again = false;
        await this.refreshNow().catch((error) => console.error("Mosaic Browser: the sites with sign-ins", error));
      } while (this.again);
    })().finally(() => (this.refreshing = null));
    return this.refreshing;
  },

  /**
   * The fingerprints made from the vault's sign-ins as they are now (their
   * sites and usernames, never their passwords), and written; a key made and
   * sealed first if there's none. Nothing's changed if the vault's locked, or
   * locks meanwhile.
   */
  async refreshNow() {
    if (!Vault.unlocked) return;
    if (!this.key) {
      const raw = /** @type {Uint8Array<ArrayBuffer>} */ (crypto.getRandomValues(new Uint8Array(32)));
      const sealed = await lazy.Native.protect(raw, PURPOSE);
      this.key = await importKey(raw);
      this.sealed = sealed ? b64(sealed) : null;
      raw.fill(0);
    }
    // (From the sign-ins' records as they're kept: their sites in the
    // clear, their usernames opened one at a time, their passwords never.)
    const logins = (lazy.Passwords.store?._store?.data?.logins ?? []).filter((login) => !login.deleted);
    // (Locked again as it looked, "always ask" quickly locking: nothing found
    // may not mean there's nothing.)
    if (!Vault.unlocked && !logins.length) return;
    const sites = new Set();
    const accounts = new Set();
    for (const login of logins) {
      const site = siteOf(login.hostname);
      if (!site) continue;
      let username;
      try {
        username = Vault.decryptField(login.encryptedUsername);
      } catch {
        return; // (locked as it looked: made again as it's next unlocked)
      }
      sites.add(await this.fingerprint(site));
      accounts.add(await this.accountFingerprint(site, username));
    }
    this.sites = sites;
    this.accounts = accounts;
    await this.save();
  },

  /**
   * Whether a sign-in for the site of `origin` with `username` is kept, the
   * vault locked: true or false, or null where it isn't known (no
   * fingerprints of the accounts yet).
   *
   * @param {string} origin
   * @param {string} username
   * @returns {Promise<boolean|null>}
   */
  async hasAccount(origin, username) {
    await this.loading;
    const site = siteOf(origin);
    if (!site || !this.key || !this.accounts) return null;
    return this.accounts.has(await this.accountFingerprint(site, username));
  },

  /**
   * Whether the site of `origin` (a page's) may have a sign-in kept, the
   * vault locked: false only where the fingerprints say it has none; true
   * where it has, or where it isn't known (no fingerprints yet).
   *
   * @param {string} origin
   * @returns {Promise<boolean>}
   */
  async mayHaveSignIns(origin) {
    await this.loading;
    const site = siteOf(origin);
    if (!site || !this.key || !this.sites) return true;
    return this.sites.has(await this.fingerprint(site));
  },

  /** Everything of it let go of, and its file deleted (the passwords cleared). */
  async forget() {
    await this.loading;
    this.key = null;
    this.sealed = null;
    this.sites = null;
    this.accounts = null;
    await IOUtils.remove(this.path, { ignoreAbsent: true });
  },
};

/**
 * `raw` as the fingerprints' key: an HMAC-SHA-256 key that signs, and can't be
 * taken out again.
 *
 * @param {Uint8Array<ArrayBuffer>} raw its 32 bytes
 * @returns {Promise<CryptoKey>}
 */
function importKey(raw) {
  return crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
}
