// @ts-check
/**
 * @file
 * Saved passwords: a page's sign-in fields. One gone to while the vault's
 * locked offered its window's menu (to unlock it, then its site's sign-ins);
 * the sign-ins kept for a page, listed and filled; whether a site may have any,
 * the vault locked; and the vault unlocked for a site's, the user asked.
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { LoginManagerParent } from "resource://gre/modules/LoginManagerParent.sys.mjs";
import { Vault } from "chrome://mosaic/content/modules/Vault.sys.mjs";
import { loginOriginOf, isPrivate, shellOf, siteOf } from "./common.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  LoginHelper: "resource://gre/modules/LoginHelper.sys.mjs",
  SignInSites: "chrome://mosaic/content/modules/SignInSites.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const DECLINED_FOR = 2 * 60 * 1000; // ms a site's sign-in fields don't ask to unlock again after the user declined

/**
 * A page's sign-in fields, a part of Passwords: its methods, added to
 * Passwords' own (../Passwords.sys.mjs).
 *
 * @satisfies {ThisType<MosaicPasswords>}
 */
export const part = {
  // ---- A page's sign-in fields ----

  /**
   * A sign-in field gone to in the page in `browsingContext` (`field`: its
   * reference there; `rect`: where it is on the screen, in device pixels)
   * while the vault's locked: its window's menu under it, to see the
   * site's sign-ins (unlocking the vault in the menu itself) or manage them
   * (window/passwords.mjs: offerSignIns). Not for a site with none kept, nor
   * in a private tab (nothing's filled in there).
   *
   * @param {CanonicalBrowsingContext} browsingContext
   * @param {object} field as ContentDOMReference gives it
   * @param {{ x: number, y: number, width: number, height: number }} rect
   */
  async offerSignInsFor(browsingContext, field, rect) {
    if (Vault.unlocked || !this.vaultExists || !field) return;
    if (isPrivate(browsingContext)) return;
    const origin = this.signInOrigin(browsingContext);
    if (!origin || !(await this.mayHaveSignInsFor(origin))) return;
    shellOf(browsingContext.top?.embedderElement)?.offerSignIns?.(browsingContext, field, rect, siteOf(origin));
  },

  /**
   * Whether the page in `browsingContext` is private (nothing's filled or
   * kept there).
   *
   * @param {CanonicalBrowsingContext} browsingContext
   * @returns {boolean}
   */
  isPrivate(browsingContext) {
    return isPrivate(browsingContext);
  },

  /**
   * The origin the page in `browsingContext` has sign-ins for (loginOriginOf);
   * "" for one that has none.
   *
   * @param {CanonicalBrowsingContext} browsingContext
   * @returns {string}
   */
  signInOrigin(browsingContext) {
    return loginOriginOf(browsingContext);
  },

  /**
   * The sign-ins kept for the page in `browsingContext`, as Firefox would
   * list them under a field of its (the vault unlocked).
   *
   * @param {CanonicalBrowsingContext} browsingContext
   * @returns {Promise<SavedLogin[]>} none while it's locked, or for a page
   *   that isn't a site's
   */
  async loginsFor(browsingContext) {
    const origin = this.signInOrigin(browsingContext);
    if (!origin || !Vault.unlocked) return [];
    return LoginManagerParent.searchAndDedupeLogins(origin, {
      ignoreActionAndRealm: true,
      acceptDifferentSubdomains: lazy.LoginHelper.includeOtherSubdomainsInLookup,
    });
  },

  /**
   * What the field's menu lists: [{ guid, username, host }], the page's own first.
   *
   * @param {CanonicalBrowsingContext} browsingContext
   * @returns {Promise<{ guid: string, username: string, host: string }[]>}
   *   host: "" for one kept for the page's own origin (those first)
   */
  async signInsFor(browsingContext) {
    // (`host`: one kept for another of the site's addresses, said as such.)
    const origin = this.signInOrigin(browsingContext);
    /** @param {string} o */
    const hostOf = (o) => {
      try {
        return new URL(o).host;
      } catch {
        return "";
      }
    };
    return (await this.loginsFor(browsingContext))
      .map((login) => ({
        guid: login.guid,
        username: login.username,
        host: login.origin === origin ? "" : hostOf(login.origin),
      }))
      .sort((a, b) => Number(Boolean(a.host)) - Number(Boolean(b.host)));
  },

  /**
   * Sign-in `guid` (one kept for the page's own site) filled into the form
   * of `field` in the page in `browsingContext`, as Firefox fills one picked
   * from its list. Whether it was.
   *
   * @param {CanonicalBrowsingContext} browsingContext
   * @param {object} field its reference in the page (ContentDOMReference's)
   * @param {string} guid
   * @returns {Promise<boolean>}
   */
  async fillSignIn(browsingContext, field, guid) {
    const global = browsingContext?.currentWindowGlobal;
    const actor = global?.getActor("LoginManager");
    const login = (await this.loginsFor(browsingContext)).find((l) => l.guid === guid);
    if (!login || !actor || !field) return false;
    actor.sendAsyncMessage("PasswordManager:fillForm", {
      loginFormOrigin: this.signInOrigin(browsingContext),
      logins: [lazy.LoginHelper.loginToVanillaObject(login)],
      recipes: [],
      inputElementIdentifier: field,
      originMatches: false,
    });
    return true;
  },

  /**
   * The vault kept unlocked while a field's menu lists its sign-ins; let
   * go of, locked again at once ("always ask").
   */
  holdForMenu() {
    this.holds++;
    lazy.clearTimeout(this.relockTimer);
  },

  /**
   * A field's menu closed: its hold on the vault let go of (holdForMenu), and
   * the vault locked again at once, if nothing else is using it ("always ask").
   */
  letMenuGo() {
    this.holds = Math.max(0, this.holds - 1);
    this.relockSoon(0);
  },

  /**
   * Whether the site of `origin` (a page's address) may have sign-ins kept,
   * the vault locked: not where the sites' fingerprints say it has none
   * (SignInSites.sys.mjs, by the registrable domain: not siteOf here, a name as
   * it's shown), so its fields don't ask to unlock it. They cover every way
   * Firefox matches a page to a sign-in (its address, http's for https,
   * another subdomain of the same site), but not Firefox's related sites
   * (another site's, said to be the same): with those on, asked.
   *
   * @param {string} origin
   * @returns {Promise<boolean>}
   */
  async mayHaveSignInsFor(origin) {
    if (lazy.LoginHelper.relatedRealmsEnabled) return true;
    return lazy.SignInSites.mayHaveSignIns(origin);
  },

  /**
   * The vault unlocked for `site`'s sign-ins (a field of its clicked, or
   * its sign-ins looked for, as Firefox does as one's typed), asking the
   * user. A site the user declined to unlock for isn't asked for again for
   * a while: a page could otherwise ask over and over, from a new frame
   * each time, or as each key's typed.
   *
   * @param {string} site its name, as the question says it
   * @returns {Promise<boolean>} whether it's unlocked (or there's no vault:
   *   nothing to find)
   */
  async unlockFor(site) {
    if (Vault.unlocked || !this.vaultExists) return this.ready({ ask: "unlock", site });
    if (site && Date.now() - (this.declined.get(site) ?? 0) < DECLINED_FOR) return false;
    const done = await this.ready({ ask: "unlock", site });
    if (!done && site && !Vault.unlocked) this.declined.set(site, Date.now());
    return done;
  },
};
