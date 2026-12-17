// @ts-check
/**
 * @file
 * Saved passwords: what Passwords.sys.mjs and its parts (this folder's) share.
 * The names things are kept under, the times, and small questions of a site's
 * address, of a page, of a password.
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  LoginHelper: "resource://gre/modules/LoginHelper.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
});

export const LOGIN = "login:"; // a sign-in's record in the vault: LOGIN + its guid
export const CODE = "pbTotp"; // a sign-in's two-factor setup, in its record: a field sealed as its password is
const VAULT_ERROR = Cr.NS_ERROR_ABORT; // what Firefox takes for "the user didn't unlock it"
export const NOT_MOVED = "mosaic.passwords.notMoved"; // (how many of Firefox's sign-ins couldn't be moved into the vault, left in its stores: moveFromFirefox)
export const NOT_MOVED_FILES = "mosaic.passwords.notMovedFiles"; // (its stores' files' size and last change as that move left them: guard)

/**
 * `bytes` as base64url text, without padding.
 *
 * @param {Uint8Array<ArrayBuffer>} bytes
 * @returns {string}
 */
const b64 = (bytes) => ChromeUtils.base64URLEncode(bytes, { pad: false });
/**
 * The SHA-256 of `text`, as base64url: what tells that two secrets are the same
 * without keeping either.
 *
 * @param {string} text
 * @returns {Promise<string>}
 */
export const sha256 = async (text) =>
  b64(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(String(text)))));

/**
 * The error Firefox takes for "the user didn't unlock it" (VAULT_ERROR), to
 * throw.
 *
 * @returns {nsIException}
 */
export const aborted = () => Components.Exception("The passwords' vault wasn't unlocked", VAULT_ERROR);

/**
 * The origin the page in `browsingContext` has sign-ins and codes for: its
 * document's own (its principal's, as Firefox decides it), a site's (http
 * or https); "" for one that has none, though its address is a site's (a
 * sandboxed page's origin is no site's; pdf.js's is its own).
 *
 * @param {CanonicalBrowsingContext|null} browsingContext
 * @returns {string}
 */
export function loginOriginOf(browsingContext) {
  const principal = browsingContext?.currentWindowGlobal?.documentPrincipal;
  if (!principal?.isContentPrincipal || !(principal.schemeIs("http") || principal.schemeIs("https"))) return "";
  return lazy.LoginHelper.getLoginOrigin(principal.originNoSuffix) ?? "";
}

/**
 * Whether `browsingContext` is private: a Firefox private window's, or a
 * private sandbox's (a private tab's, or one with Tor's).
 *
 * @param {CanonicalBrowsingContext|null} browsingContext
 * @returns {boolean}
 */
export function isPrivate(browsingContext) {
  const attributes = browsingContext?.originAttributes;
  return (
    Boolean(browsingContext?.usePrivateBrowsing || attributes?.privateBrowsingId) ||
    lazy.Sandboxes.isPrivate(attributes?.userContextId)
  );
}

/**
 * The Shell of the window `browser` is in; null if it has none.
 *
 * @param {TabBrowser|null} browser
 * @returns {MosaicShell|null}
 */
export const shellOf = (browser) => browser?.documentGlobal?.pbShell ?? null;

/**
 * The text on the clipboard now ("" if there's none, or it can't be read).
 *
 * @returns {string}
 */
export function readClipboard() {
  try {
    const transferable = Cc["@mozilla.org/widget/transferable;1"].createInstance(Ci.nsITransferable);
    transferable.init(null);
    transferable.addDataFlavor("text/plain");
    Services.clipboard.getData(transferable, Ci.nsIClipboard.kGlobalClipboard, null);
    /** @type {{ value?: nsISupports }} */
    const data = {};
    transferable.getTransferData("text/plain", data);
    return data.value?.QueryInterface(Ci.nsISupportsString).data ?? "";
  } catch {
    return "";
  }
}

/**
 * A site's name, as it's shown: its host without "www.".
 *
 * @param {string|null} origin one that isn't an address comes back as it is
 * @returns {string}
 */
export function siteOf(origin) {
  try {
    return new URL(origin).host.replace(/^www\./, "");
  } catch {
    return String(origin ?? "");
  }
}
