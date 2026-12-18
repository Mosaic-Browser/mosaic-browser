// @ts-check
/**
 * @file
 * Saved passwords: out to a file, and back. Every sign-in exported as CSV; the
 * vault backed up as it is, encrypted, and a backup's sign-ins, addresses and
 * cards restored into it; and everything of the passwords cleared.
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { Vault, VaultError } from "chrome://mosaic/content/modules/Vault.sys.mjs";
import { LOGIN, CODE } from "./common.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  LoginHelper: "resource://gre/modules/LoginHelper.sys.mjs",
  Autofill: "chrome://mosaic/content/modules/Autofill.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  SignInSites: "chrome://mosaic/content/modules/SignInSites.sys.mjs",
});

/**
 * Exporting, backing up, restoring and clearing, a part of Passwords: its
 * methods, added to Passwords' own (../Passwords.sys.mjs).
 *
 * @satisfies {ThisType<MosaicPasswords>}
 */
export const part = {
  // ---- Exported, backed up, restored, cleared ----

  /**
   * Every sign-in, written to a CSV file at `path`, unencrypted, as other
   * browsers and password managers import them (the vault unlocked, and the
   * user asked for its primary password, first: window/passwords.mjs). How
   * many.
   *
   * @param {string} path
   * @returns {Promise<number>}
   * @throws {VaultError} if the vault's locked
   */
  async exportCSV(path) {
    if (!Vault.unlocked) throw new VaultError(lazy.L10n.t("passwords-vault-locked"));
    const logins = await Services.logins.getAllLogins();
    const { LoginExport } = ChromeUtils.importESModule("resource://gre/modules/LoginExport.sys.mjs");
    await LoginExport.exportAsCSV(path, logins);
    return logins.length;
  },

  /**
   * Everything of the passwords cleared: the vault deleted (every sign-in,
   * address and card, and every key that opened it), and the sites never
   * offered for saving offered again. As if there'd never been any.
   */
  async clearAll() {
    try {
      await Vault.destroy();
      for (const origin of Services.logins.getAllDisabledHosts()) Services.logins.setLoginSavingEnabled(origin, true);
      lazy.Autofill.forget();
      await lazy.SignInSites.forget();
    } finally {
      this.vaultExists = Boolean(await Vault.read().catch(() => true));
      this.tellPages();
      this.changed();
    }
  },

  /**
   * The vault, encrypted as it is, copied to `path` (a backup: it opens
   * with the primary password it has now).
   *
   * @param {string} path
   */
  async backUp(path) {
    await Vault.backUp(path);
  },

  /**
   * The sign-ins, addresses and cards in a backup at `path` (opened with
   * its own primary password), into the vault. How many came, and how many
   * were there already; or why not.
   *
   * @param {string} path
   * @param {string} password the backup's own primary password
   * @returns {Promise<{ added: number, modified: number, same: number, errors:
   *   number, addresses: number, cards: number, error?: undefined }|{ error:
   *   string }>} how many sign-ins, addresses and cards came; or `error`: why
   *   the backup couldn't be opened
   */
  async restore(path, password) {
    let records;
    let field;
    let text;
    try {
      ({ records, field, text } = await Vault.readBackup(path, password));
    } catch (error) {
      if (error instanceof VaultError) return { error: error.message };
      throw error;
    }
    const autofill = await lazy.Autofill.restore(records, text).catch((error) => {
      console.error("Mosaic Browser: restoring addresses and cards", error);
      return { addresses: 0, cards: 0 };
    });
    // (A sign-in the vault has whose password changed since the backup, or
    // when it did, stays as it is: Firefox would put the backup's back.)
    const vault = new Map();
    for (const login of await Services.logins.getAllLogins())
      vault.set(login.guid, login.QueryInterface(Ci.nsILoginMetaInfo));
    let newer = 0;
    const datas = [...records]
      .filter(([id, login]) => {
        if (!id.startsWith(LOGIN)) return false;
        const here = vault.get(login.guid);
        if (here && Number(here.timePasswordChanged) >= Number(login.timePasswordChanged || 0)) {
          newer++;
          return false;
        }
        return true;
      })
      .map(([, login]) => ({
        origin: login.hostname,
        formActionOrigin: login.formSubmitURL,
        httpRealm: login.httpRealm,
        username: field(login.encryptedUsername),
        password: field(login.encryptedPassword),
        usernameElement: login.usernameField,
        passwordElement: login.passwordField,
        guid: login.guid,
        timeCreated: login.timeCreated,
        timeLastUsed: login.timeLastUsed,
        timePasswordChanged: login.timePasswordChanged,
        timesUsed: login.timesUsed,
      }));
    /** @type {{ result: string }[]} */
    const rows = datas.length ? await lazy.LoginHelper.maybeImportLogins(datas) : [];
    // (Their two-factor codes, onto those that came, or were there already
    // without one.)
    const coded = [...records].filter(([id, login]) => id.startsWith(LOGIN) && typeof login[CODE] === "string");
    if (coded.length) {
      /** @type {SavedLogin[]} */
      const all = await Services.logins.getAllLogins();
      for (const [, login] of coded) {
        const username = field(login.encryptedUsername);
        const here = all.find(
          (l) =>
            l.origin === login.hostname &&
            l.username === username &&
            (l.httpRealm ?? null) === (login.httpRealm ?? null),
        );
        const record = here && this.recordOf(here.guid);
        if (!record || record[CODE]) continue;
        try {
          record[CODE] = Vault.encryptField(field(login[CODE]));
        } catch {}
      }
      this.store._store.saveSoon();
      this.changed();
    }
    /** @param {string} result */
    const count = (result) => rows.filter((row) => row.result === result).length;
    return {
      added: count("added"),
      modified: count("modified"),
      same: count("no_change") + newer,
      errors: rows.filter((row) => String(row.result).startsWith("error")).length,
      ...autofill,
    };
  },
};
