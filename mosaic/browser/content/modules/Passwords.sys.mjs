// @ts-check
/**
 * @file
 * Saved passwords (sign-ins), kept in our vault (Vault.sys.mjs: every bit
 * of them encrypted, unlocked by the user's primary password) and nowhere
 * else: Firefox's own stores (logins.db, logins.json) aren't used, and what
 * was in them is moved into the vault, then they're emptied and deleted.
 *
 * Firefox still does what it does best: recognising sign-in forms, filling
 * them, offering what's saved for a site, noticing a new or changed
 * password, making strong ones up. All of that asks its login storage for
 * sign-ins, and that storage is ours here: Firefox's own JSON storage (its
 * matching, de-duplicating, recording use), with its file replaced by the
 * vault's records (one per sign-in) and its encryption by the vault's
 * (VaultStore, VaultCrypto: passwords/storage.sys.mjs). Firefox never writes a
 * sign-in anywhere.
 *
 * While the vault's locked, nothing's filled by itself; a sign-in field
 * clicked (or one saved) asks to unlock it, in the window in front
 * (window/passwords.mjs). A sign-in typed into a site is offered for keeping
 * (or a changed password for updating) by our question there, in place of
 * Firefox's panel (Prompter: passwords/prompter.sys.mjs). And the Passwords page
 * (ui/pages/passwords.*) lists them, finds weak and reused ones, adds,
 * changes and removes them.
 *
 * A sign-in can keep a two-factor code too: the setup key its site gave
 * (Totp.sys.mjs), sealed in its record as its password is (pbTotp), and
 * worked out here as it's asked for. Only the code goes to the Passwords
 * page, or into a site's code field (filled from our menu under it, or the
 * page's right-click menu); the key never leaves this process.
 *
 * It's in this file and in the folder beside it (passwords/). Here: Passwords
 * itself, started as the browser starts (our storage in Firefox's place, and
 * looked at from then on to still be there), and the vault made, with its
 * settings. There, the rest of it, each file a part whose methods are added to
 * Passwords' own (below): fields.sys.mjs (a page's sign-in fields),
 * always-ask.sys.mjs (the vault locked again after each use, and made ready
 * for one), sign-ins.sys.mjs (what the Passwords page shows and does),
 * codes.sys.mjs (two-factor codes), backup.sys.mjs (exported, backed up,
 * restored, cleared) and moving-in.sys.mjs (what Firefox had kept); and with
 * them storage.sys.mjs (Firefox's storage on the vault), prompter.sys.mjs (its
 * questions as ours) and common.sys.mjs (what they share).
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { LoginManagerParent } from "resource://gre/modules/LoginManagerParent.sys.mjs";
import { LoginManagerAuthPrompter } from "resource://gre/modules/LoginManagerAuthPrompter.sys.mjs";
import { LoginManagerStorage } from "resource://passwordmgr/passwordstorage.sys.mjs";
import { Vault, VaultError } from "chrome://mosaic/content/modules/Vault.sys.mjs";
import { NOT_MOVED, NOT_MOVED_FILES, sha256, isPrivate, readClipboard, siteOf } from "./passwords/common.sys.mjs";
import { VaultLoginStorage } from "./passwords/storage.sys.mjs";
import { Prompter } from "./passwords/prompter.sys.mjs";
import { part as fields } from "./passwords/fields.sys.mjs";
import { part as alwaysAsk } from "./passwords/always-ask.sys.mjs";
import { part as signIns } from "./passwords/sign-ins.sys.mjs";
import { part as codes } from "./passwords/codes.sys.mjs";
import { part as backup } from "./passwords/backup.sys.mjs";
import { part as movingIn } from "./passwords/moving-in.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  LoginHelper: "resource://gre/modules/LoginHelper.sys.mjs",
  Autofill: "chrome://mosaic/content/modules/Autofill.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  SignInSites: "chrome://mosaic/content/modules/SignInSites.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  setInterval: "resource://gre/modules/Timer.sys.mjs",
});

const VAULT_KEY = "mosaic:vault"; // what pages' processes know of the vault (MosaicPageChild): "none", "locked", "unlocked"
const SAVING = "signon.rememberSignons"; // Firefox's: offering to keep sign-ins typed into sites
const FILLING = "signon.autofillForms"; // Firefox's: filling them in as a page loads (not only when asked)
const FOOTER = "signon.showAutoCompleteFooter"; // (Firefox's list under a field ending in "Manage passwords": footerFor)
const AUTOFILL_PREFS = [
  "extensions.formautofill.addresses.capture.enabled",
  "extensions.formautofill.addresses.enabled",
  "extensions.formautofill.creditCards.enabled",
];

// What's switched off if Firefox's own storage is found in our place
// (guard): saving and filling, of passwords and of addresses and cards.
const FAIL_CLOSED_PREFS = [
  SAVING,
  FILLING,
  "extensions.formautofill.addresses.enabled",
  "extensions.formautofill.creditCards.enabled",
];
const GUARD_AFTER = 5000; // ms after the browser starts
const GUARD_EVERY = 10 * 60 * 1000;

/**
 * The saved passwords: Firefox's storage put on our vault as the browser
 * starts, the vault unlocked or created as it's needed (and locked again after,
 * set to "always ask"), and what the Passwords page and a page's fields ask of
 * them: sign-ins listed, added, changed, filled; their two-factor codes;
 * exporting, backing up, and moving in what Firefox had.
 *
 * @satisfies {ThisType<MosaicPasswords>}
 */
export const own = {
  /** @type {VaultLoginStorage|null} */
  store: null, // our storage, Firefox's in its place
  vaultExists: false,
  /** @type {Promise<boolean>|null} */
  asking: null, // (the user being asked to unlock, or create, the vault)
  declined: new Map(), // site -> when the user last declined to unlock for its sign-ins (unlockFor)
  listeners: new Set(),
  /** @type {Record<string, Function>|null} */
  patched: null, // what we put in Firefox's place, to check it's still there (guard)
  /** @type {string|null} */
  broken: null, // why saving and filling are switched off, if they are (guard)
  /** @type {Map<string, { was: boolean, locked: boolean }>|null} */
  lockedOff: null, // pref -> { was: its default, locked: whether it already was }, while guard has them off
  /** @type {string|null} */
  copied: null, // (a hash of the secret last copied, to clear the clipboard of it as the browser quits)
  /** @type {Promise<number>|null} */
  moving: null, // (Firefox's sign-ins being moved into the vault: moveFromFirefox)

  /**
   * As the browser starts, before any page: our storage in Firefox's place
   * (before Firefox's password manager starts, which it does as the first
   * page with a form needs it).
   */
  init() {
    this.store = new VaultLoginStorage();
    this.store.initialize();
    LoginManagerStorage.create = () => Promise.resolve(this.store);
    LoginManagerStorage.getActiveStore = () => this.store;
    LoginManagerParent.prototype._getPrompter = () => Prompter;
    this.patched = {
      create: LoginManagerStorage.create,
      getActiveStore: LoginManagerStorage.getActiveStore,
      prompter: LoginManagerParent.prototype._getPrompter,
    };
    // (Firefox asks for its own primary password as soon as a page with a
    // sign-in form loads; ours is asked only once a sign-in field's clicked,
    // for its suggestions. A page loading while the vault's locked gets
    // nothing. Nor does a private tab's, or one with Tor's: nothing's filled
    // in there, Sandboxes.sys.mjs.)
    // (What each of Firefox's is given is Firefox's to say, and it's handed on
    // as it came.)
    const sendLoginData = LoginManagerParent.prototype.sendLoginDataToChild;
    /** @type {(this: *, ...args: *[]) => *} */
    LoginManagerParent.prototype.sendLoginDataToChild = function (formOrigin, actionOrigin, options = {}) {
      if (isPrivate(this.browsingContext)) return Promise.resolve({ logins: [], recipes: [] });
      return sendLoginData.call(
        this,
        formOrigin,
        actionOrigin,
        Vault.unlocked ? options : { ...options, showPrimaryPassword: false },
      );
    };
    this.patched.sendLoginData = LoginManagerParent.prototype.sendLoginDataToChild;
    // (Nor the other ways a private or Tor tab's page could be handed sign-ins,
    // or have one saved: the list under a field asked for straight
    // (PasswordManager:autoCompleteLogins), a password edited or made there,
    // the save question after a sign-in; and Firefox's HTTP sign-in
    // dialog, which would come filled in, and offer to save what's typed:
    // asked plainly instead.)
    const search = LoginManagerParent.prototype.doAutocompleteSearch;
    /** @type {(this: *, ...args: *[]) => *} */
    LoginManagerParent.prototype.doAutocompleteSearch = function (...args) {
      if (isPrivate(this.browsingContext)) return Promise.resolve({ logins: [] });
      return search.apply(this, args);
    };
    const edited = LoginManagerParent.prototype._onPasswordEditedOrGenerated;
    /** @type {(this: *, ...args: *[]) => *} */
    LoginManagerParent.prototype._onPasswordEditedOrGenerated = function (browser, ...args) {
      if (isPrivate(this.browsingContext) || isPrivate(browser?.browsingContext)) return Promise.resolve();
      return edited.call(this, browser, ...args);
    };
    const doorhanger = LoginManagerParent.prototype.showDoorhanger;
    /** @type {(this: *, ...args: *[]) => *} */
    LoginManagerParent.prototype.showDoorhanger = function (browser, ...args) {
      if (isPrivate(this.browsingContext) || isPrivate(browser?.browsingContext)) return Promise.resolve();
      return doorhanger.call(this, browser, ...args);
    };
    const auth = LoginManagerAuthPrompter.prototype.promptAuthInternal;
    /** @type {(this: *, ...args: *[]) => *} */
    LoginManagerAuthPrompter.prototype.promptAuthInternal = function (channel, level, authInfo) {
      const browsingContext = this._browser?.browsingContext;
      if (!isPrivate(browsingContext)) return auth.call(this, channel, level, authInfo);
      return Services.prompt.asyncPromptAuth(browsingContext, Ci.nsIPrompt.MODAL_TYPE_TAB, channel, level, authInfo);
    };
    Object.assign(this.patched, {
      search: LoginManagerParent.prototype.doAutocompleteSearch,
      edited: LoginManagerParent.prototype._onPasswordEditedOrGenerated,
      doorhanger: LoginManagerParent.prototype.showDoorhanger,
      auth: LoginManagerAuthPrompter.prototype.promptAuthInternal,
    });
    Vault.init();
    // (A password copied, still on the clipboard as the browser quits: taken off.)
    IOUtils.profileBeforeChange.addBlocker("Mosaic Browser: a copied password off the clipboard", async () => {
      if (this.copied && (await sha256(readClipboard())) === this.copied)
        Cc["@mozilla.org/widget/clipboardhelper;1"]
          .getService(Ci.nsIClipboardHelper)
          .copyString("", null, Ci.nsIClipboardHelper.Sensitive);
    });
    // (Unlocked, Firefox is told as when its own primary password's given:
    // forms waiting for it go on.)
    Vault.onChanged((unlocked) => {
      this.store._store.reload(); // (locked: what was decrypted let go of)
      if (unlocked) Services.obs.notifyObservers(null, "passwordmgr-crypto-login");
      this.footerFor(unlocked);
      this.tellPages();
      this.changed();
      // (Firefox's sign-ins that couldn't all be moved in as the vault was
      // made: tried again each time it's unlocked.)
      if (unlocked && this.vaultExists) {
        this.mayMoveFromFirefox()
          .then((may) => may && this.using(() => this.moveFromFirefox()).then(() => this.changed()))
          .catch((error) => console.error("Mosaic Browser: moving Firefox's saved passwords in", error));
      }
    });
    this.footerFor(Vault.unlocked);
    // (One that can't be read is there all the same: unlocking it says so,
    // and no new one's offered over it.)
    Vault.read()
      .catch((error) => {
        console.error("Mosaic Browser: the passwords' vault", error);
        return true;
      })
      .then((file) => {
        this.vaultExists = Boolean(file);
        this.tellPages();
      });
    // (Sign-ins kept, changed or removed anywhere, addresses and cards too:
    // the Passwords page shows it.)
    Services.obs.addObserver(() => this.changed(), "passwordmgr-storage-changed");
    Services.obs.addObserver(() => this.changed(), "formautofill-storage-changed");
    for (const pref of [SAVING, FILLING, ...AUTOFILL_PREFS]) Services.prefs.addObserver(pref, () => this.changed());
    // Addresses and cards, in the vault too.
    try {
      lazy.Autofill.init();
    } catch (error) {
      console.error("Mosaic Browser: addresses and cards", error);
    }
    // Which sites have sign-ins, known while the vault's locked.
    try {
      lazy.SignInSites.init();
    } catch (error) {
      console.error("Mosaic Browser: the sites with sign-ins", error);
    }
    // (Firefox's ways to its own passwords page, about:logins: ours.)
    /** @type {(window: Window, options?: { filterString?: string }) => void} */
    lazy.LoginHelper.openPasswordManager = (_window, { filterString = "" } = {}) => {
      Services.wm.getMostRecentWindow("navigator:browser")?.pbShell?.openPasswordsPage?.(filterString);
    };
    lazy.setTimeout(() => this.guard(), GUARD_AFTER);
    lazy.setInterval(() => this.guard(), GUARD_EVERY);
  },

  /**
   * Whether Firefox's storage is still ours, and nothing of its own is
   * back (a Firefox update could put its own storage back in place, which
   * keeps passwords in the clear, and cards under a key any program can
   * use): checked soon after the browser starts, and now and then after.
   * If not, saving and filling are switched off (fail closed), and the
   * Passwords page says so.
   *
   * @returns {Promise<string|null>} what's wrong, as the Passwords page says
   *   it; null if nothing is
   */
  async guard() {
    const problems = [];
    try {
      if (
        LoginManagerStorage.create !== this.patched.create ||
        LoginManagerStorage.getActiveStore !== this.patched.getActiveStore
      )
        problems.push(lazy.L10n.t("passwords-guard-storage"));
      if (
        LoginManagerParent.prototype._getPrompter !== this.patched.prompter ||
        LoginManagerParent.prototype.sendLoginDataToChild !== this.patched.sendLoginData ||
        LoginManagerParent.prototype.doAutocompleteSearch !== this.patched.search ||
        LoginManagerParent.prototype._onPasswordEditedOrGenerated !== this.patched.edited ||
        LoginManagerParent.prototype.showDoorhanger !== this.patched.doorhanger ||
        LoginManagerAuthPrompter.prototype.promptAuthInternal !== this.patched.auth
      )
        problems.push(lazy.L10n.t("passwords-guard-prompts"));
      if (this.vaultExists && !Vault.unlocked && Services.logins.isLoggedIn)
        problems.push(lazy.L10n.t("passwords-guard-manager"));
      problems.push(...(await lazy.Autofill.guard()));
      if (this.vaultExists) {
        // (Not Firefox's sign-ins we couldn't move in, left in its stores,
        // while their files are as the move left them: the Passwords page
        // says so, and they're tried again as it's unlocked.)
        const left =
          Services.prefs.getIntPref(NOT_MOVED, 0) > 0
            ? JSON.parse(Services.prefs.getStringPref(NOT_MOVED_FILES, "{}"))
            : {};
        for (const name of ["logins.json", "logins.db", "autofill-profiles.json"]) {
          if (name in left && JSON.stringify(left[name]) === JSON.stringify(await this.stampOf(name))) continue;
          if (await IOUtils.exists(PathUtils.join(PathUtils.profileDir, name)))
            problems.push(lazy.L10n.t("passwords-guard-file", { file: name }));
        }
      }
    } catch (error) {
      console.error("Mosaic Browser: checking the passwords' storage", error);
      problems.push(lazy.L10n.t("passwords-guard-check-failed"));
    }
    const broken = problems.length
      ? new Intl.ListFormat(Services.locale.appLocaleAsBCP47, { type: "unit", style: "long" }).format(problems)
      : null;
    if (broken) {
      console.error(`Mosaic Browser: passwords' storage: ${broken}: saving and filling switched off`);
      // (For as long as it's so: locked off, as Mosaic.init does, the
      // user's own choice kept.)
      const defaults = Services.prefs.getDefaultBranch("");
      this.lockedOff ??= new Map();
      for (const pref of FAIL_CLOSED_PREFS) {
        if (this.lockedOff.has(pref)) continue;
        const was = defaults.getPrefType(pref) === Ci.nsIPrefBranch.PREF_BOOL ? defaults.getBoolPref(pref) : null;
        this.lockedOff.set(pref, { was, locked: Services.prefs.prefIsLocked(pref) });
        defaults.setBoolPref(pref, false);
        Services.prefs.lockPref(pref);
      }
    } else if (this.lockedOff) {
      const defaults = Services.prefs.getDefaultBranch("");
      for (const [pref, { was, locked }] of this.lockedOff) {
        if (was !== null) defaults.setBoolPref(pref, was);
        if (!locked) Services.prefs.unlockPref(pref);
      }
      this.lockedOff = null;
    }
    if (broken !== this.broken) {
      this.broken = broken;
      this.changed();
    }
    return broken;
  },

  /**
   * Firefox's list under a sign-in field ends in "Manage passwords": not
   * while the vault's locked, so with nothing else in it, it isn't shown, and
   * the field's own menu is (offerSignIns). On Firefox's defaults, so it's
   * never written to the profile.
   *
   * @param {boolean} unlocked
   */
  footerFor(unlocked) {
    Services.prefs.getDefaultBranch("").setBoolPref(FOOTER, Boolean(unlocked));
  },

  /**
   * Pages' processes told whether there's a vault, and whether it's locked
   * (a sign-in field gone to offers to unlock it).
   */
  tellPages() {
    Services.ppmm.sharedData.set(VAULT_KEY, Vault.unlocked ? "unlocked" : this.vaultExists ? "locked" : "none");
    Services.ppmm.sharedData.flush();
  },

  // ---- Changes ----

  /**
   * `listener()` called from now on whenever anything the Passwords page shows
   * changes: the sign-ins, addresses and cards, the vault's state, its
   * settings.
   *
   * @param {() => void} listener
   */
  onChanged(listener) {
    this.listeners.add(listener);
  },

  /**
   * Something the Passwords page shows has changed: every listener told (and
   * whether any sign-in has a code noted: noteCodes).
   */
  changed() {
    this.noteCodes();
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (error) {
        console.error("Mosaic Browser: passwords", error);
      }
    }
  },

  // ---- The vault ----

  /**
   * A new vault, locked by `password`, with what Firefox had kept moved in.
   *
   * @param {string} password
   */
  async createVault(password) {
    await Vault.create(password);
    this.vaultExists = true;
    this.tellPages();
    await this.moveFromFirefox().catch((error) =>
      console.error("Mosaic Browser: moving Firefox's saved passwords in", error),
    );
    this.changed();
  },

  /**
   * What the Passwords page shows of the vault and its settings: whether
   * there is one, and it's locked; what else unlocks it; how long the
   * computer's idle, or the browser's unused, before it locks; whether sign-ins typed are offered for keeping, and
   * filled in as pages load; the sites they're never offered for.
   *
   * @returns {Promise<{ status: "none"|"locked"|"unlocked"|"unreadable", ways: {
   *   recovery: boolean, windows: boolean }, hello: boolean, windowsRotated:
   *   boolean, recoveryDropped: boolean, broken: string|null, notMoved: number,
   *   notWritten: boolean, alwaysAsk: boolean, autoLock: number, browserLock:
   *   number, saving: boolean, filling: boolean, neverFor: { origin: string,
   *   site: string }[], autofill: { addressCapture: boolean, addresses: boolean,
   *   cards: boolean } }>}
   */
  async state() {
    const status = await Vault.status().catch((error) =>
      error instanceof VaultError ? "unreadable" : Promise.reject(error),
    );
    const ways = status === "unreadable" ? { recovery: false, windows: false } : await Vault.ways();
    const hello = await Vault.helloAbout();
    return {
      status,
      ways,
      hello: hello.available,
      windowsRotated: Boolean(Vault.windowsRotated),
      recoveryDropped: Boolean(Vault.recoveryDropped),
      broken: this.broken,
      notMoved: Services.prefs.getIntPref(NOT_MOVED, 0),
      notWritten: Boolean(Vault.notWritten), // (the vault's file couldn't be written: Vault.save)
      alwaysAsk: Vault.alwaysAsk(),
      autoLock: Vault.autoLockMinutes(),
      browserLock: Vault.browserLockMinutes(),
      saving: Services.prefs.getBoolPref(SAVING, true),
      filling: Services.prefs.getBoolPref(FILLING, false),
      neverFor: Services.logins.getAllDisabledHosts().map((origin) => ({ origin, site: siteOf(origin) })),
      autofill: lazy.Autofill.settings(),
    };
  },

  /**
   * (Not back on while the guard has them off.)
   *
   * @param {boolean} on whether sign-ins typed into sites are offered for
   *   keeping
   */
  setSaving(on) {
    if (on && this.broken) return;
    Services.prefs.setBoolPref(SAVING, Boolean(on));
  },

  /**
   * Whether sign-ins are filled in as a page loads, not only when asked
   * (Firefox's pref). Not turned back on while the guard has it off.
   *
   * @param {boolean} on
   */
  setFilling(on) {
    if (on && this.broken) return;
    Services.prefs.setBoolPref(FILLING, Boolean(on));
  },
};

// The rest of it (passwords/): each part's methods added to its own.
for (const part of [fields, alwaysAsk, signIns, codes, backup, movingIn])
  Object.defineProperties(own, Object.getOwnPropertyDescriptors(part));

/** The whole of it: its own, and its parts. */
export const Passwords = /** @type {MosaicPasswords} */ (own);
