// @ts-check
/**
 * @file
 * Saved passwords: Firefox's questions after a sign-in's typed into a site
 * (keep it? update it? which account's?), asked as ours, in the window the page
 * is in (window/passwords.mjs). (Passwords.sys.mjs puts it in Firefox's place
 * as the browser starts.)
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { Vault } from "chrome://mosaic/content/modules/Vault.sys.mjs";
import { isPrivate, shellOf } from "./common.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  SignInSites: "chrome://mosaic/content/modules/SignInSites.sys.mjs",
  Passwords: "chrome://mosaic/content/modules/Passwords.sys.mjs",
});

/**
 * Firefox's questions after a sign-in's typed (keep it? update it? which
 * account's?), as ours, in the window the page is in (window/passwords.mjs).
 * Those Firefox would show folded away (a password still being typed; one
 * it made up, kept already), not at all. With the vault locked, Firefox
 * sees no sign-ins kept, so every one sent looks new: one whose site and
 * username are kept already (SignInSites.sys.mjs: hasAccount) isn't asked
 * about. (A new password for it isn't either, then: changed from the
 * Passwords page, or sent while the vault's unlocked.)
 * (Never in a private tab, or one with Tor: nothing typed there is kept.)
 */
export const Prompter = {
  /**
   * Firefox's "keep this sign-in?", asked as ours by the window `browser` is
   * in. Not if Firefox would show it folded away (`dismissed`), nor in a
   * private tab, nor, the vault locked, for a site and username kept already.
   *
   * @param {TabBrowser} browser the page's
   * @param {nsILoginInfo} login as typed
   * @param {boolean} dismissed
   * @returns {{ dismiss: Function }} what Firefox takes a question away by
   *   (ours stays: it does nothing)
   */
  promptToSavePassword(browser, login, dismissed) {
    if (dismissed || inPrivateTab(browser)) return { dismiss() {} };
    (async () => {
      if (
        !Vault.unlocked &&
        lazy.Passwords.vaultExists &&
        (await lazy.SignInSites.hasAccount(login?.origin, login?.username))
      )
        return;
      shellOf(browser)?.askToSaveLogin(browser, login);
    })().catch((error) => console.error("Mosaic Browser: asking to keep a sign-in", error));
    return { dismiss() {} };
  },
  /**
   * Firefox's "update this password?" (`oldLogin`'s, to `newLogin`'s), asked as
   * ours by the window `browser` is in. Not if Firefox would show it folded
   * away (`dismissed`), nor in a private tab.
   *
   * @param {TabBrowser} browser the page's
   * @param {nsILoginInfo} oldLogin
   * @param {nsILoginInfo} newLogin
   * @param {boolean} dismissed
   * @returns {{ dismiss: Function }} as promptToSavePassword's
   */
  promptToChangePassword(browser, oldLogin, newLogin, dismissed) {
    if (!dismissed && !inPrivateTab(browser)) shellOf(browser)?.askToUpdateLogin(browser, oldLogin, newLogin);
    return { dismiss() {} };
  },
  /**
   * Firefox's "which account's password is this?" (one of `logins`, to have
   * `newLogin`'s), asked as ours by the window `browser` is in. Not in a
   * private tab.
   *
   * @param {TabBrowser} browser the page's
   * @param {nsILoginInfo[]} logins
   * @param {nsILoginInfo} newLogin
   * @returns {{ dismiss: Function }} as promptToSavePassword's
   */
  promptToChangePasswordWithUsernames(browser, logins, newLogin) {
    if (!inPrivateTab(browser)) shellOf(browser)?.askWhichLoginToUpdate(browser, logins, newLogin);
    return { dismiss() {} };
  },
};

/**
 * Whether the page in `browser` is a private tab's (or one with Tor's, or
 * in a Firefox private window).
 *
 * @param {TabBrowser|null} browser
 * @returns {boolean}
 */
function inPrivateTab(browser) {
  return isPrivate(browser?.browsingContext);
}
