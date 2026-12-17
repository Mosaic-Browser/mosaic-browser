// @ts-check
/**
 * @file
 * Saved passwords: two-factor codes. A sign-in's setup (the key its site gave:
 * Totp.sys.mjs) kept in its record, sealed as its password is; its code worked
 * out as it's asked for; and a page's code field offered its site's codes, and
 * given one.
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { Vault } from "chrome://mosaic/content/modules/Vault.sys.mjs";
import { CODE, loginOriginOf, isPrivate, shellOf, siteOf } from "./common.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  readSetup: "chrome://mosaic/content/modules/Totp.sys.mjs",
  codeAt: "chrome://mosaic/content/modules/Totp.sys.mjs",
  SetupError: "chrome://mosaic/content/modules/Totp.sys.mjs",
});

// Whether any sign-in has a two-factor setup (not which), kept in our store,
// so that, the vault locked, a page's code field doesn't ask to unlock it
// for nothing.
const HAS_CODES = "passwords.hasCodes";

/**
 * A site as its sign-ins are found for it (its registrable domain:
 * "example.co.uk", for any of its subdomains), from an address; its host
 * where it has none (an IP address, localhost).
 *
 * @param {string} address
 * @returns {string|null} null if it isn't an address
 */
function baseOf(address) {
  try {
    const uri = Services.io.newURI(String(address));
    try {
      return Services.eTLD.getBaseDomain(uri);
    } catch {
      return uri.host || null;
    }
  } catch {
    return null;
  }
}

/** @typedef {import("./storage.sys.mjs").StoredLogin} StoredLogin */

/**
 * Two-factor codes, a part of Passwords: its methods, added to Passwords' own
 * (../Passwords.sys.mjs).
 *
 * @satisfies {ThisType<MosaicPasswords>}
 */
export const part = {
  // ---- Two-factor codes ----

  /**
   * A sign-in's record as Firefox's storage keeps it (in the vault's place),
   * while it's unlocked.
   *
   * @param {string} guid
   * @returns {StoredLogin|null} null if there's none, or it's locked
   */
  recordOf(guid) {
    if (!Vault.unlocked || !guid) return null;
    return this.store?._store?.data?.logins?.find((login) => login.guid === guid && !login.deleted) ?? null;
  },

  /**
   * Its setup (Totp.readSetup), opened; null for none.
   *
   * @param {string} guid
   * @returns {ReturnType<typeof import("../Totp.sys.mjs").readSetup>|null}
   */
  setupOf(guid) {
    const sealed = this.recordOf(guid)?.[CODE];
    if (!sealed) return null;
    try {
      return JSON.parse(Vault.decryptField(sealed));
    } catch {
      return null;
    }
  },

  /**
   * The code now ({ code, remaining, period }: ms), or null.
   *
   * @param {string} guid
   * @returns {Promise<{ code: string, remaining: number, period: number
   *   }|null>}
   */
  async code(guid) {
    const setup = this.setupOf(guid);
    return setup ? lazy.codeAt(setup).catch(() => /** @type {null} */ (null)) : null;
  },

  /**
   * Its two-factor code, from what its site gave (`text`: the setup key,
   * or the otpauth:// link); null to take it off. Answers why not, if it
   * can't be.
   *
   * @param {string} guid
   * @param {string|null} text
   * @returns {Promise<string|null>} null if it's done
   */
  async setCode(guid, text) {
    if (!(await this.ready({ ask: "save" }))) return lazy.L10n.t("passwords-locked");
    const record = this.recordOf(guid);
    if (!record) return lazy.L10n.t("passwords-gone");
    if (text === null) delete record[CODE];
    else {
      let setup;
      try {
        setup = lazy.readSetup(text);
      } catch (error) {
        if (error instanceof lazy.SetupError) return error.message;
        throw error;
      }
      record[CODE] = Vault.encryptField(JSON.stringify(setup));
    }
    this.store._store.saveSoon();
    this.changed();
    return null;
  },

  /** Whether any sign-in has a code, noted for while it's locked (HAS_CODES). */
  noteCodes() {
    if (!Vault.unlocked) return;
    try {
      const has = (this.store?._store?.data?.logins ?? []).some((record) => !record.deleted && record[CODE]);
      if (lazy.Store.instance.getSetting(HAS_CODES, null) !== has) lazy.Store.instance.setSetting(HAS_CODES, has);
    } catch (error) {
      console.error("Mosaic Browser: noting whether there are two-factor codes", error);
    }
  },

  /**
   * The sign-ins with codes for the site of `origin` (a page's: the same
   * site, its subdomains too, as Firefox finds a page's sign-ins; an http
   * page, only an http sign-in's, as Firefox never fills an https one
   * there), unlocked: [{ guid, username, used, host }], the one last used
   * first; `host`, the sign-in's, where it's not the page's origin (nor
   * that origin over http, the page's https), to say whose code it is.
   *
   * @param {string} origin
   * @returns {{ guid: string, username: string, used: number, host: string }[]}
   *   none while it's locked
   */
  codesFor(origin) {
    const site = origin && baseOf(origin);
    if (!Vault.unlocked || !site) return [];
    const insecure = String(origin).startsWith("http:");
    return (this.store?._store?.data?.logins ?? [])
      .filter(
        (record) =>
          !record.deleted &&
          record[CODE] &&
          baseOf(record.hostname) === site &&
          (!insecure || String(record.hostname).startsWith("http:")),
      )
      .map((record) => {
        let username = "";
        try {
          username = Vault.decryptField(record.encryptedUsername);
        } catch {}
        const own = record.hostname === origin || record.hostname === String(origin).replace(/^https:/, "http:");
        let host = "";
        if (!own) {
          try {
            host = new URL(record.hostname).host;
          } catch {
            host = String(record.hostname);
          }
        }
        return { guid: record.guid, username, used: Number(record.timeLastUsed) || 0, host };
      })
      .sort((a, b) => b.used - a.used);
  },

  /**
   * The page in `browsingContext`, if a code's to be filled into it: its
   * sign-ins' origin; null for a private tab, or one with Tor (nothing's
   * filled there), or a page that isn't a site's.
   *
   * @param {CanonicalBrowsingContext|null} browsingContext
   * @returns {string|null}
   */
  codeOrigin(browsingContext) {
    if (!browsingContext || isPrivate(browsingContext)) return null;
    return loginOriginOf(browsingContext) || null;
  },

  /**
   * A page's two-factor code field gone to (MosaicPageChild:
   * codeFieldUsed; `rect`: where it is on the screen): its site's codes
   * offered under it by its window (window/passwords.mjs), the vault
   * unlocked first if the site may have sign-ins, asked as a sign-in
   * field asks.
   *
   * @param {CanonicalBrowsingContext} browsingContext
   * @param {object} field its reference in the page (ContentDOMReference's)
   * @param {{ x: number, y: number, width: number, height: number }} rect
   *   device pixels
   */
  async offerCodes(browsingContext, field, rect) {
    const origin = this.codeOrigin(browsingContext);
    if (!origin || !field || !this.vaultExists) return;
    if (
      !Vault.unlocked &&
      (!lazy.Store.instance.getSetting(HAS_CODES, true) || !(await this.mayHaveSignInsFor(origin)))
    )
      return;
    await this.using(async () => {
      if (!(await this.unlockFor(siteOf(origin)))) return;
      const codes = this.codesFor(origin);
      if (codes.length)
        shellOf(browsingContext.top?.embedderElement)?.offerCodes?.(browsingContext, field, rect, codes);
    });
  },

  /**
   * A code field of a page in `browsingContext` (`field`: its reference)
   * given `guid`'s code now, as typed would (the vault unlocked again
   * first, if it's locked since: "always ask"). Only a sign-in of the
   * page's own site's.
   *
   * @param {CanonicalBrowsingContext} browsingContext
   * @param {object} field
   * @param {string} guid
   * @returns {Promise<boolean>} whether the code was given to the page
   */
  async fillCode(browsingContext, field, guid) {
    const origin = this.codeOrigin(browsingContext);
    // (The page it's for, as it is now: once unlocked, filled only if that's
    // still the page there, not one that's taken its place meanwhile.)
    const page = browsingContext?.currentWindowGlobal;
    if (!origin || !page) return false;
    return this.using(async () => {
      if (!(await this.unlockFor(siteOf(origin)))) return false;
      if (!this.codesFor(origin).some((c) => c.guid === guid)) return false;
      const code = await this.code(guid);
      if (!code || page.isClosed || browsingContext.currentWindowGlobal !== page) return false;
      page.getActor("MosaicPage")?.sendAsyncMessage("MosaicPage:FillCode", { field, code: code.code });
      return true;
    });
  },
};
