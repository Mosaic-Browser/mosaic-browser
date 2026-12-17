// @ts-check
/**
 * @file
 * Saved passwords: "always ask". Set so, the vault's locked again a moment
 * after each use of it, but for a Passwords page in front, which keeps it
 * unlocked; and the vault made ready for a use: unlocked, or created, the user
 * asked in the window in front.
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { Vault } from "chrome://mosaic/content/modules/Vault.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
  setInterval: "resource://gre/modules/Timer.sys.mjs",
  clearInterval: "resource://gre/modules/Timer.sys.mjs",
});

const AFTER_USE = 1000; // ms, "always ask": how soon after it's last used it locks again
const PAGE_LOOK_EVERY = 500; // ms between looks at whether the Passwords page keeping it unlocked is still in front

/**
 * "Always ask", and the vault made ready, a part of Passwords: its methods,
 * added to Passwords' own (../Passwords.sys.mjs).
 *
 * @satisfies {ThisType<MosaicPasswords>}
 */
export const part = {
  // ---- "Always ask" ----

  holds: 0, // uses under way,
  /** @type {*} */
  relockTimer: null,
  pageHolds: new Map(), // (the Passwords pages keeping it unlocked, each: whether it's still in front),
  /** @type {*} */
  pageWatch: null,

  /**
   * `fn` run as one use of the vault: set to "always ask", it's locked
   * again a moment after the last use ends (nothing of it left in memory:
   * Vault.lock, then a garbage collection for what was decrypted, and the
   * primary password as it was typed).
   *
   * @param {Function} fn may be async
   * @returns {Promise<*>} what `fn` gave
   */
  async using(fn) {
    this.holds++;
    lazy.clearTimeout(this.relockTimer);
    try {
      return await fn();
    } finally {
      this.holds--;
      this.relockSoon();
    }
  },

  /**
   * Set to "always ask", the vault locked again `after` ms from now, unless
   * it's in use then (a use under way, or a Passwords page keeping it
   * unlocked). Nothing otherwise.
   *
   * @param {number} [after=AFTER_USE] ms
   */
  relockSoon(after = AFTER_USE) {
    lazy.clearTimeout(this.relockTimer);
    if (!Vault.alwaysAsk() || !Vault.unlocked || this.holds || this.pageHolds.size) return;
    this.relockTimer = lazy.setTimeout(() => {
      if (this.holds || this.pageHolds.size || !Vault.alwaysAsk()) return;
      Vault.lock().then(() => {
        Cu.forceGC();
        Cu.forceCC();
      });
    }, after);
  },

  /**
   * A Passwords page (`page`), in front (`stillThere`: whether it still
   * is), keeping it unlocked, "always ask" or not; locked as soon as none
   * is. (One behind, in another window, doesn't let go of the one in
   * front's.)
   *
   * @param {() => boolean} stillThere
   * @param {*} [page=stillThere] what tells its hold from another page's (its
   *   tab)
   */
  holdForPage(stillThere, page = stillThere) {
    if (!Vault.alwaysAsk() || !Vault.unlocked) return;
    this.pageHolds.set(page, stillThere);
    this.pageWatch ??= lazy.setInterval(() => {
      if (Vault.unlocked && [...this.pageHolds.values()].some((held) => held())) return;
      this.letPageGo();
    }, PAGE_LOOK_EVERY);
  },

  /**
   * The Passwords pages' holds on the vault let go of (none's in front any
   * more): it's locked again at once, if nothing else is using it ("always
   * ask").
   */
  letPageGo() {
    lazy.clearInterval(this.pageWatch);
    this.pageWatch = null;
    this.pageHolds.clear();
    this.relockSoon(0);
  },

  /**
   * "Always ask" turned on or off (the vault locked again as soon as it's been
   * used). Off, the Passwords pages' holds on it are let go of, with nothing to
   * lock it after them.
   *
   * @param {boolean} on
   */
  setAlwaysAsk(on) {
    Vault.setAlwaysAsk(on);
    if (!on) {
      lazy.clearInterval(this.pageWatch);
      this.pageWatch = null;
      this.pageHolds.clear();
    }
    this.changed();
  },

  /**
   * Whether the vault's unlocked, or there's none and nothing needs one:
   * asking the user, in the window in front, to unlock it (`ask`:
   * "unlock"), or to unlock or create it so a sign-in can be kept
   * ("save"); the question says which site it's for (`site`), or what for
   * (`why`), so the user knows what's asking. False if they don't.
   *
   * @param {object} options
   * @param {string} options.ask "unlock" or "save"
   * @param {string} [options.site=""]
   * @param {string} [options.why=""]
   * @returns {Promise<boolean>}
   */
  async ready({ ask, site = "", why = "" }) {
    if (Vault.unlocked) return true;
    if (!this.vaultExists && ask === "unlock") return true; // (nothing kept yet: nothing to find)
    if (this.asking) return this.asking;
    const shell = Services.wm.getMostRecentWindow("navigator:browser")?.pbShell;
    if (!shell?.askAboutVault) return false;
    this.asking = shell
      .askAboutVault(this.vaultExists ? "unlock" : "create", { ask, site, why })
      .catch((error) => {
        console.error("Mosaic Browser: unlocking the passwords' vault", error);
        return false;
      })
      .finally(() => (this.asking = null));
    const done = await this.asking;
    if (!done) Services.obs.notifyObservers(null, "passwordmgr-crypto-loginCanceled");
    // ("Always ask": for the use that asked, then locked again.)
    if (done) this.relockSoon();
    return done;
  },
};
