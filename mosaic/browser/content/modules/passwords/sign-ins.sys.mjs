// @ts-check
/**
 * @file
 * Saved passwords: what the Passwords page shows and does, the vault unlocked.
 * Every sign-in listed (with whose password is weak, or another site's too),
 * one revealed, added, changed, removed; one typed into a site kept, or its
 * password updated; a password made up; and a username, password or code copied
 * (a secret taken off the clipboard again a minute later).
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { Vault } from "chrome://mosaic/content/modules/Vault.sys.mjs";
import { CODE, sha256, aborted, readClipboard, siteOf } from "./common.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  LoginHelper: "resource://gre/modules/LoginHelper.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  PasswordGenerator: "resource://gre/modules/shared/PasswordGenerator.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const GENERATED_LENGTH = 20;
const CLIPBOARD_FOR = 60 * 1000; // ms a copied password stays on the clipboard
const WEAK_BELOW = 12; // characters: shorter than this, or of only one or two kinds of character, is weak

/**
 * A site's address as it's kept ("https://example.com"), from one typed
 * ("example.com", "https://example.com/sign-in"); null if it isn't one.
 *
 * @param {string|null} text
 * @returns {string|null}
 */
function originOf(text) {
  const typed = String(text ?? "").trim();
  if (!typed) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`;
  try {
    const url = new URL(withScheme);
    return /^https?:$/.test(url.protocol) && url.hostname ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * Whether `password` is weak: shorter than WEAK_BELOW characters, or of only
 * one or two kinds of character (small letters, capitals, digits, the rest).
 *
 * @param {string} password
 * @returns {boolean}
 */
function isWeak(password) {
  const text = String(password ?? "");
  const kinds = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter((kind) => kind.test(text)).length;
  return text.length < WEAK_BELOW || kinds < 3;
}

/**
 * The sign-ins, for the Passwords page, a part of Passwords: its methods, added
 * to Passwords' own (../Passwords.sys.mjs).
 *
 * @satisfies {ThisType<MosaicPasswords>}
 */
export const part = {
  // ---- What the Passwords page shows and does (unlocked) ----

  /**
   * Every sign-in kept: its site, username, when it was made, last used and
   * last changed; whether its password is weak, and how many other sites
   * have the same one. (Not its password: reveal.)
   *
   * @returns {Promise<object[]>} each { guid, origin, site, username, created,
   *   used, changed, weak, reused, code }; none while it's locked
   */
  async list() {
    if (!Vault.unlocked) return [];
    /** @type {SavedLogin[]} */
    const all = await Services.logins.getAllLogins();
    const logins = all.filter(
      (login) => !lazy.LoginHelper.isUserFacingLogin || lazy.LoginHelper.isUserFacingLogin(login),
    );
    // (Which are the same: by their hashes, not the passwords themselves.)
    const hashes = await Promise.all(logins.map((login) => sha256(login.password)));
    const uses = new Map();
    for (const hash of hashes) uses.set(hash, (uses.get(hash) ?? 0) + 1);
    return logins.map((login, i) => {
      login.QueryInterface(Ci.nsILoginMetaInfo);
      return {
        guid: login.guid,
        origin: login.origin,
        site: siteOf(login.origin),
        username: login.username,
        created: login.timeCreated,
        used: login.timeLastUsed,
        changed: login.timePasswordChanged,
        weak: isWeak(login.password),
        reused: uses.get(hashes[i]) - 1,
        code: Boolean(this.recordOf(login.guid)?.[CODE]),
      };
    });
  },

  /**
   * The sign-in with `guid`, as Firefox has it; null if there's none (or the
   * vault's locked).
   *
   * @param {string} guid
   * @returns {Promise<nsILoginInfo|null>}
   */
  async loginByGuid(guid) {
    const [login] = await Services.logins.searchLoginsAsync({ guid: String(guid), origin: null });
    return login ?? null;
  },

  /**
   * Sign-in `guid`'s password; null if there's no such sign-in (or the vault's
   * locked).
   *
   * @param {string} guid
   * @returns {Promise<string|null>}
   */
  async reveal(guid) {
    return (await this.loginByGuid(guid))?.password ?? null;
  },

  /**
   * A new one (`origin`: its site's address, as typed; `username`,
   * `password`). Answers why not, if it can't be.
   *
   * @param {object} signIn
   * @param {string} signIn.origin
   * @param {string} signIn.username
   * @param {string} signIn.password
   * @returns {Promise<string|null>} null if it was added
   */
  async add({ origin, username, password }) {
    const site = originOf(origin);
    if (!site) return lazy.L10n.t("passwords-not-a-site");
    if (!password) return lazy.L10n.t("passwords-needs-password");
    const login = Cc["@mozilla.org/login-manager/loginInfo;1"].createInstance(Ci.nsILoginInfo);
    login.init(site, "", null, String(username ?? ""), String(password), "", "");
    try {
      await Services.logins.addLoginAsync(login);
    } catch (error) {
      if (/already exists/i.test(String(error?.message))) return lazy.L10n.t("passwords-already-kept");
      throw error;
    }
    return null;
  },

  /**
   * Sign-in `guid`'s username and password made these. Answers why not, if it
   * can't be (it's gone, no password's given, or that username's kept for its
   * site already).
   *
   * @param {string} guid
   * @param {object} changes
   * @param {string} changes.username
   * @param {string} changes.password
   * @returns {Promise<string|null>} null if it was changed
   */
  async edit(guid, { username, password }) {
    const login = await this.loginByGuid(guid);
    if (!login) return lazy.L10n.t("passwords-gone");
    if (!password) return lazy.L10n.t("passwords-needs-password");
    const changes = { username: String(username ?? ""), password: String(password) };
    try {
      await Services.logins.modifyLoginAsync(login, lazy.LoginHelper.newPropertyBag(changes));
    } catch (error) {
      if (/already exists/i.test(String(error?.message))) return lazy.L10n.t("passwords-already-kept");
      throw error;
    }
    return null;
  },

  /**
   * A sign-in typed into a site, kept (`username` and `password` as the
   * user left them in our question); or, there being one for that site and
   * username, its password updated.
   *
   * @param {nsILoginInfo} login as Firefox saw it typed
   * @param {object} fields
   * @param {string} fields.username
   * @param {string} fields.password
   * @returns {Promise<boolean>} true once it's kept
   * @throws {nsIException} (VAULT_ERROR) if the user doesn't unlock the vault,
   *   or create it
   */
  async keep(login, { username, password }) {
    const kept = login.clone();
    kept.username = String(username ?? "");
    kept.password = String(password ?? "");
    return this.using(async () => {
      // (Unlocked first: locked, Firefox finds none kept, and one kept
      // already would look new, and not be kept.)
      if (!(await this.ready({ ask: "save", site: siteOf(kept.origin) }))) throw aborted();
      /** @type {SavedLogin[]} */
      const found = await Services.logins.searchLoginsAsync({ origin: kept.origin, httpRealm: kept.httpRealm });
      const same = found.find((l) => l.username === kept.username);
      if (same) return this.update(same, kept);
      await Services.logins.addLoginAsync(kept);
      return true;
    });
  },

  /**
   * `login`'s password (and username, where it had none) as `typed`'s.
   *
   * @param {nsILoginInfo} login the one kept
   * @param {nsILoginInfo} typed
   * @returns {Promise<boolean>} true once it's done
   */
  async update(login, typed) {
    const now = Date.now();
    /** @type {Record<string, string|number>} */
    const changes = { password: typed.password, timeLastUsed: now, timesUsedIncrement: 1 };
    if (!login.username && typed.username) changes.username = typed.username;
    if (typed.formActionOrigin) changes.formActionOrigin = typed.formActionOrigin;
    await Services.logins.modifyLoginAsync(login, lazy.LoginHelper.newPropertyBag(changes));
    return true;
  },

  /**
   * Never offering to keep sign-ins for `origin` (or again, `on`).
   *
   * @param {string} origin
   * @param {boolean} on true: offered again
   */
  setSavingFor(origin, on) {
    Services.logins.setLoginSavingEnabled(origin, Boolean(on));
    this.changed();
  },

  /**
   * Sign-in `guid` removed (nothing if there's none).
   *
   * @param {string} guid
   */
  async remove(guid) {
    const login = await this.loginByGuid(guid);
    if (login) await Services.logins.removeLoginAsync(login);
  },

  /**
   * A strong password made up (by Firefox's generator), `length` characters
   * long.
   *
   * @param {number} [length=GENERATED_LENGTH]
   * @returns {string}
   */
  generate(length = GENERATED_LENGTH) {
    return lazy.PasswordGenerator.generatePassword({ length });
  },

  /**
   * Its username, password or two-factor code (`what`) copied (a password as a secret:
   * copySecret). A username as sensitive too (out of Windows' clipboard
   * history and cloud), though it stays on the clipboard.
   *
   * @param {string} guid
   * @param {string} what "password", "code" (its two-factor code now, as a
   *   secret too), or anything else: its username
   * @returns {Promise<boolean>} false if there's no such sign-in, or no code to
   *   copy
   */
  async copy(guid, what) {
    const login = await this.loginByGuid(guid);
    if (!login) return false;
    if (what === "code") {
      const code = await this.code(guid);
      if (!code) return false;
      this.copySecret(code.code);
    } else if (what === "password") this.copySecret(login.password);
    else
      Cc["@mozilla.org/widget/clipboardhelper;1"]
        .getService(Ci.nsIClipboardHelper)
        .copyString(login.username, null, Ci.nsIClipboardHelper.Sensitive);
    return true;
  },

  /**
   * `text` copied as sensitive (Windows keeps it out of its clipboard
   * history and cloud), and taken off the clipboard again a minute later,
   * if it's still there.
   *
   * @param {string} text
   */
  copySecret(text) {
    const helper = Cc["@mozilla.org/widget/clipboardhelper;1"].getService(Ci.nsIClipboardHelper);
    helper.copyString(String(text), null, Ci.nsIClipboardHelper.Sensitive);
    const hash = sha256(text);
    hash.then((copied) => (this.copied = copied));
    lazy.setTimeout(async () => {
      const copied = await hash;
      if ((await sha256(readClipboard())) === copied) helper.copyString("", null, Ci.nsIClipboardHelper.Sensitive);
      // (Another copied since: still to be taken off as the browser quits.)
      if (this.copied === copied) this.copied = null;
    }, CLIPBOARD_FOR);
  },
};
