// @ts-check
/**
 * @file
 * Addresses and payment cards for filling forms, kept in our vault
 * (Vault.sys.mjs) beside the passwords, every bit of them encrypted, and
 * nowhere else: Firefox's own store (autofill-profiles.json, its card
 * numbers under a key Windows holds without a password) isn't used, and
 * what was in it is moved into the vault, then deleted.
 *
 * Firefox still does what it does best: recognising address and card
 * fields, filling them, noticing one typed in. All of that asks its autofill
 * storage, and that storage is ours here: Firefox's own records (their
 * checks, merging, de-duplicating), with its file replaced by the vault's
 * records (one per address or card: VaultAutofillStore below). A card's
 * number is sealed again on its own with the vault's key, so what the page's
 * process ever sees of it is that; and it's opened to be filled only once
 * the user's given the primary password (or Windows Hello) again, which
 * holds for a few minutes.
 *
 * While the vault's locked, nothing's filled; an address or card field
 * clicked asks to unlock it. One typed into a site is offered for keeping
 * by our question (window/passwords.mjs), in place of Firefox's panel. And
 * the Passwords page lists, adds, changes and removes them.
 */

import { XPCOMUtils } from "resource://gre/modules/XPCOMUtils.sys.mjs";
import { formAutofillStorage } from "resource://autofill/FormAutofillStorage.sys.mjs";
import { AddressesBase, CreditCardsBase } from "resource://autofill/FormAutofillStorageBase.sys.mjs";
import { FormAutofillParent } from "resource://autofill/FormAutofillParent.sys.mjs";
import { FormAutofillPrompter } from "resource://autofill/FormAutofillPrompter.sys.mjs";
import { FormAutofillPreferences } from "resource://autofill/FormAutofillPreferences.sys.mjs";
import { FormAutofillCreditCardSection } from "resource://gre/modules/shared/FormAutofillSection.sys.mjs";
import { Vault, VaultError } from "chrome://mosaic/content/modules/Vault.sys.mjs";

const lazy = XPCOMUtils.declareLazy({
  CreditCard: "resource://gre/modules/CreditCard.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  OSKeyStore: "resource://gre/modules/OSKeyStore.sys.mjs",
  Passwords: "chrome://mosaic/content/modules/Passwords.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
});

const ADDRESS = "address:"; // an address's record in the vault: ADDRESS + its guid
const CARD = "card:"; // a card's
const META = "autofill"; // the rest of what Firefox's storage keeps
/** @type {Record<string, string>} */
const COLLECTIONS = { addresses: ADDRESS, creditCards: CARD };
const NUMBER = "pbv1:"; // a card's number, sealed with the vault's key: NUMBER + Vault.sealText's
const NUMBER_BOUND = "card number"; // (what's bound into that)
const RECHECK_FOR = 5 * 60 * 1000; // ms a card's re-check holds (one checkout, one question)
// What's saved (field names, not what's in them: "tel", "cc-number"), kept
// in our store, so that, the vault locked, a page still knows there's
// something to offer, and a click asks to unlock it.
const SAVED_FIELDS = "autofill.savedFields";
const FIREFOX_FILE = "autofill-profiles.json";

/**
 * An address or a card as Firefox's storage keeps it: its fields by Firefox's
 * names ("street-address", "cc-number", guid...).
 *
 * @typedef {Record<string, *>} AutofillRecord
 */
/**
 * What Firefox's autofill storage keeps.
 *
 * @typedef {{ addresses: AutofillRecord[], creditCards: AutofillRecord[] } &
 *   Record<string, *>} AutofillData
 */

/**
 * Firefox's autofill storage's data with nothing in it: its version, no
 * addresses, no cards.
 *
 * @returns {AutofillData}
 */
const emptyData = () => ({ version: formAutofillStorage.version, addresses: [], creditCards: [] });

/**
 * Firefox's autofill storage's file, in our vault's place: its data, from
 * the vault's records while it's unlocked (empty while it's locked), each
 * record changed written back as its own.
 */
class VaultAutofillStore {
  path = Vault.path;
  dataReady = true;
  /** @type {AutofillData} */
  #data = emptyData();
  #written = new Map(); // record id -> its JSON as last written
  _saver = { disarm() {}, finalize: async () => {} };

  /**
   * The storage's data, as Firefox's storage reads and changes it: its
   * addresses and cards (`addresses`, `creditCards`) and the rest it keeps.
   *
   * @type {AutofillData}
   */
  get data() {
    return this.#data;
  }

  /**
   * The storage's data put in whole (Firefox's storage does so). Not written
   * till saveSoon.
   *
   * @param {AutofillData} data
   */
  set data(data) {
    this.#data = data;
  }

  /**
   * Nothing to do: the data's always ready. (Firefox's storage calls it before
   * it reads.)
   */
  ensureDataReady() {}

  /**
   * The vault's records read in (reload): what Firefox's storage calls to read
   * its file.
   */
  async load() {
    this.reload();
  }

  /**
   * Nothing to do here. (Firefox's storage calls it to finish writing its
   * file.)
   */
  async finalize() {}

  /** The vault's records, read in (it's just been unlocked), or let go of. */
  reload() {
    this.#written.clear();
    const data = emptyData();
    if (Vault.unlocked) {
      Object.assign(data, Vault.get(META) ?? {}, { version: formAutofillStorage.version });
      data.addresses = [];
      data.creditCards = [];
      for (const id of Vault.ids()) {
        const collection = Object.keys(COLLECTIONS).find((name) => id.startsWith(COLLECTIONS[name]));
        if (!collection) continue;
        const record = Vault.get(id);
        data[collection].push(record);
        this.#written.set(id, JSON.stringify(record));
      }
      this.#written.set(META, JSON.stringify(withoutRecords(data)));
    }
    this.#data = data;
  }

  /** What's changed since it was last written, written. */
  saveSoon() {
    if (!Vault.unlocked) {
      console.error("Mosaic Browser: an address or card changed while the vault's locked: not kept");
      return;
    }
    const now = new Set();
    for (const [collection, prefix] of Object.entries(COLLECTIONS)) {
      for (const record of this.#data[collection] ?? []) {
        const id = prefix + record.guid;
        now.add(id);
        const json = JSON.stringify(record);
        if (this.#written.get(id) === json) continue;
        Vault.put(id, record);
        this.#written.set(id, json);
      }
    }
    for (const id of [...this.#written.keys()]) {
      if (id === META || now.has(id)) continue;
      Vault.put(id, null);
      this.#written.delete(id);
    }
    const meta = JSON.stringify(withoutRecords(this.#data));
    if (this.#written.get(META) !== meta) {
      Vault.put(META, withoutRecords(this.#data));
      this.#written.set(META, meta);
    }
  }

  /**
   * What's changed written (saveSoon): what Firefox's storage calls to write
   * its file.
   */
  async _save() {
    this.saveSoon();
  }
}

/**
 * The storage's data without its addresses and cards: the rest of what
 * Firefox's storage keeps, which is one record of the vault's (META).
 *
 * @param {Record<string, *>} data
 * @returns {Record<string, *>}
 */
function withoutRecords(data) {
  const { addresses: _a, creditCards: _c, ...rest } = data;
  return rest;
}

/**
 * Each collection's saved field names: what's there, unlocked (and kept
 * for when it's locked); what was, locked.
 *
 * @param {string} collection "addresses" or "creditCards"
 * @returns {(Base: new (...args: *[]) => *) => new (...args: *[]) => *} handed Firefox's storage class for
 *   the collection, gives one that answers so
 */
const savedFieldsOf = (collection) => (Base) =>
  class extends Base {
    async getSavedFieldNames() {
      if (!Vault.unlocked) return new Set(lazy.Store.instance.getSetting(SAVED_FIELDS, {})?.[collection] ?? []);
      const names = await super.getSavedFieldNames();
      const kept = lazy.Store.instance.getSetting(SAVED_FIELDS, {}) ?? {};
      if (JSON.stringify(kept[collection] ?? []) !== JSON.stringify([...names]))
        lazy.Store.instance.setSetting(SAVED_FIELDS, { ...kept, [collection]: [...names] });
      return names;
    }
  };

/**
 * Firefox's storage of addresses, on the vault: its saved field names known
 * while the vault's locked too (savedFieldsOf).
 */
class VaultAddresses extends savedFieldsOf("addresses")(AddressesBase) {}

/**
 * Firefox's storage of cards, on the vault: its saved field names known while
 * the vault's locked too (savedFieldsOf), and a card's number sealed with the
 * vault's key.
 */
class VaultCreditCards extends savedFieldsOf("creditCards")(CreditCardsBase) {
  /**
   * Its number masked in the record, and kept sealed with the vault's key.
   *
   * @param {AutofillRecord} card a card's, changed in place
   */
  async _encryptNumber(card) {
    if ("cc-number-encrypted" in card) return;
    if (!("cc-number" in card)) {
      card["cc-number-encrypted"] = "";
      return;
    }
    const number = String(card["cc-number"]);
    card["cc-number"] = lazy.CreditCard.isValidNumber(number)
      ? lazy.CreditCard.getLongMaskedNumber(number)
      : "*".repeat(number.length);
    card["cc-number-encrypted"] = NUMBER + (await Vault.sealText(number, NUMBER_BOUND));
  }
}

/**
 * Whether `cipher` is a card's number sealed with the vault's key (it starts
 * with NUMBER), not one of Firefox's own.
 *
 * @param {*} cipher
 * @returns {boolean}
 */
const isOurs = (cipher) => typeof cipher === "string" && cipher.startsWith(NUMBER);
// A card being filled (the profile Firefox fills with, as a page's process
// sent it) -> { site }: where it's filled, as the parent knows it (init:
// autofillFields).
const filling = new WeakMap();
/**
 * The Shell of the browser window last used; null with none.
 *
 * @returns {MosaicShell|null}
 */
const shellNow = () => Services.wm.getMostRecentWindow("navigator:browser")?.pbShell ?? null;
/**
 * The Shell of the window `browser` is in; null if it has none.
 *
 * @param {TabBrowser} browser a tab's
 * @returns {MosaicShell|null}
 */
const shellOf = (browser) => browser?.documentGlobal?.pbShell ?? null;
/**
 * A site's name, as a question names it: its host without "www.".
 *
 * @param {string} url
 * @returns {string} "" if it isn't an address
 */
const siteOf = (url) => {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return "";
  }
};

/**
 * Addresses and cards in the vault: Firefox's autofill put on it (init), a
 * card's number to fill or to show, keeping one typed into a site, and what the
 * Passwords page and Settings show and do.
 */
export const Autofill = {
  /** @type {VaultAutofillStore|null} */
  store: null,
  /** @type {VaultAddresses|null} */
  addresses: null,
  /** @type {VaultCreditCards|null} */
  cards: null,
  /** @type {Record<string, Function>|null} */
  patched: null, // what we put in Firefox's place, to check it's still there (guard)
  checkedAt: 0, // when the user last gave the primary password (or Windows) to see a card
  cardChecks: new Map(), // "<card's guid> <site>" -> when the user last said to fill that card there
  saving: false, // (keeping one already answered: Firefox's merge asking again)

  /**
   * As the browser starts, before any page: Firefox's autofill storage on
   * the vault, our questions in place of its panels, a card's number filled
   * only once the user's been asked.
   */
  init() {
    this.store = new VaultAutofillStore();
    this.store.reload();
    this.addresses = new VaultAddresses(this.store);
    this.cards = new VaultCreditCards(this.store);
    formAutofillStorage._initializeStore = () => this.store;
    formAutofillStorage.getAddresses = () => this.addresses;
    formAutofillStorage.getCreditCards = () => this.cards;
    // (Not Firefox's own setting up, which would move what's kept into its
    // database: only the base's.)
    formAutofillStorage.initialize = function () {
      this._initializePromise ??= Promise.resolve().then(() => {
        this._store = Autofill.store;
        return Promise.all([this.addresses.initialize(), this.creditCards.initialize()]);
      });
      return this._initializePromise;
    };

    // A card's number, sealed with the vault's key: opened by it (Firefox
    // asking for it as it saves, or compares, a card), the vault unlocked.
    const decrypt = lazy.OSKeyStore.decrypt.bind(lazy.OSKeyStore);
    /** @type {(cipher: string, ...rest: *[]) => Promise<string>} */
    lazy.OSKeyStore.decrypt = async (cipher, ...rest) => {
      if (!isOurs(cipher)) return decrypt(cipher, ...rest);
      const number = await Vault.openText(cipher.slice(NUMBER.length), NUMBER_BOUND);
      if (number === null) throw Components.Exception("The passwords' vault is locked", Cr.NS_ERROR_ABORT);
      return number;
    };
    // ...and to fill it: asking the user first, naming the site
    // (cardNumberToFill). Its number from the card the browser keeps under
    // its id, never from what a page's process sent: Firefox (162) hands this
    // the profile to fill (as the page's process sent it) and the secret
    // fields it wants, the number and the security code. We keep no security
    // code (nor does Firefox's own store, which answers null for it), so it's
    // null here too; nothing the page sent is opened.
    /** @type {(this: *, record: AutofillRecord, fields: string[]) => Promise<Record<string, string|null>>} */
    FormAutofillCreditCardSection.prototype.getDecryptedFields = async function (record, fields) {
      /** @type {Record<string, string|null>} */
      const secrets = Object.fromEntries(
        (Array.isArray(fields) ? fields : []).map((field) => /** @type {[string, null]} */ ([field, null])),
      );
      if ("cc-number" in secrets) {
        const site = filling.get(record)?.site ?? "";
        secrets["cc-number"] = await lazy.Passwords.using(() => Autofill.cardNumberToFill(record?.guid, site));
      }
      return secrets;
    };
    // (Where it's filled: the top page's own site, as the parent knows it.
    // Never into a private tab's, or one with Tor's.)
    const autofillFields = FormAutofillParent.prototype.autofillFields;
    /** @type {(this: *, elementId: *, profile: AutofillRecord) => *} */
    FormAutofillParent.prototype.autofillFields = function (elementId, profile) {
      if (lazy.Passwords.isPrivate(this.browsingContext)) return Promise.resolve();
      if (profile && typeof profile === "object") {
        let site = "";
        try {
          site = siteOf(this.browsingContext?.top?.currentWindowGlobal?.documentPrincipal?.URI?.spec ?? "");
        } catch {}
        filling.set(profile, { site });
      }
      return autofillFields.call(this, elementId, profile);
    };

    // A page asking for what's saved, the vault locked: unlocked first
    // (asking the user, who's just clicked an address or card field; not
    // again for a while for a site they said no for, as they type on). A
    // private tab's, or one with Tor's, gets none (nothing's filled in there:
    // Sandboxes.sys.mjs).
    const getRecords = FormAutofillParent.prototype.getRecords;
    /** @type {(this: *, options: *) => *} */
    FormAutofillParent.prototype.getRecords = function (options) {
      if (lazy.Passwords.isPrivate(this.browsingContext)) return Promise.resolve([]);
      return lazy.Passwords.using(async () => {
        const site = siteOf(this.browsingContext?.currentWindowGlobal?.documentURI?.spec ?? "");
        if (!Vault.unlocked && Autofill.anySaved() && !(await lazy.Passwords.unlockFor(site))) return [];
        return getRecords.call(this, options);
      });
    };

    // An address or card typed into a site: our question.
    const promptToSave = FormAutofillPrompter.promptToSave.bind(FormAutofillPrompter);
    /** @type {(type: string, browser: TabBrowser, storage: *, flowId: string, options: *) => *} */
    FormAutofillPrompter.promptToSave = (type, browser, storage, flowId, options) => {
      if (type !== "address" && type !== "creditCard") return promptToSave(type, browser, storage, flowId, options);
      return lazy.Passwords.using(() => this.offerToKeep(type, browser, storage, flowId, options));
    };
    this.patched = {
      decrypt: lazy.OSKeyStore.decrypt,
      getDecryptedFields: FormAutofillCreditCardSection.prototype.getDecryptedFields,
      autofillFields: FormAutofillParent.prototype.autofillFields,
      getRecords: FormAutofillParent.prototype.getRecords,
      promptToSave: FormAutofillPrompter.promptToSave,
    };

    // (A card's number, sealed with the vault's key: sealed again as the
    // key changes.)
    Vault.onReseal(async (value, { openText, sealText }) => {
      if (!value || typeof value !== "object" || !isOurs(value["cc-number-encrypted"])) return value;
      const number = await openText(value["cc-number-encrypted"].slice(NUMBER.length), NUMBER_BOUND);
      if (number === null) return value;
      return { ...value, "cc-number-encrypted": NUMBER + (await sealText(number, NUMBER_BOUND)) };
    });

    // (The dropdown's "Manage addresses...", "Manage payment methods...":
    // ours.)
    FormAutofillPreferences.openAddressPreference = () => shellNow()?.openPasswordsPage?.("", "addresses");
    FormAutofillPreferences.openPaymentPreference = () => shellNow()?.openPasswordsPage?.("", "cards");

    Vault.onChanged(() => {
      this.store.reload();
      this.checkedAt = 0;
      this.cardChecks.clear();
      this.notify();
      if (Vault.unlocked && !lazy.Passwords.movedIn("autofill"))
        lazy.Passwords.using(() => this.moveFromFirefox()).catch((error) =>
          console.error("Mosaic Browser: moving Firefox's addresses and cards in", error),
        );
    });
  },

  /**
   * Whether Firefox's autofill is still on the vault (Passwords.guard):
   * what's wrong, if anything.
   *
   * @returns {Promise<string[]>} each thing wrong, in the interface's language;
   *   empty: nothing is
   */
  async guard() {
    const problems = [];
    try {
      await formAutofillStorage.initialize();
      if (
        formAutofillStorage._store !== this.store ||
        formAutofillStorage.addresses !== this.addresses ||
        formAutofillStorage.creditCards !== this.cards
      )
        problems.push(lazy.L10n.t("passwords-guard-autofill-storage"));
    } catch (error) {
      console.error("Mosaic Browser: checking the addresses' and cards' storage", error);
      problems.push(lazy.L10n.t("passwords-guard-autofill-not-checked"));
    }
    if (
      lazy.OSKeyStore.decrypt !== this.patched.decrypt ||
      FormAutofillCreditCardSection.prototype.getDecryptedFields !== this.patched.getDecryptedFields ||
      FormAutofillParent.prototype.autofillFields !== this.patched.autofillFields ||
      FormAutofillParent.prototype.getRecords !== this.patched.getRecords ||
      FormAutofillPrompter.promptToSave !== this.patched.promptToSave
    ) {
      problems.push(lazy.L10n.t("passwords-guard-autofill"));
    }
    return problems;
  },

  /**
   * Firefox told what's saved has changed (pages learn what they can
   * offer); and the Passwords page.
   */
  notify() {
    for (const collectionName of Object.keys(COLLECTIONS)) {
      Services.obs.notifyObservers(
        { wrappedJSObject: { sourceSync: false, collectionName, guid: null } },
        "formautofill-storage-changed",
        "reload",
      );
    }
  },

  /**
   * Whether any address or card is saved, as our store has it (their field
   * names: SAVED_FIELDS), so known while the vault's locked too.
   *
   * @returns {boolean}
   */
  anySaved() {
    const kept = lazy.Store.instance.getSetting(SAVED_FIELDS, {}) ?? {};
    return Object.values(kept).some((names) => names?.length);
  },

  // ---- Filling a card ----

  /**
   * The number of the card kept under `guid`, to fill on `site`: the vault
   * unlocked (asking), and the user asked for the primary password (or
   * Windows Hello) again, naming the site, unless they said so for that card
   * there in the last few minutes, or unlocked it just now. "" if they don't,
   * or there's no such card of ours.
   *
   * @param {string} guid
   * @param {string} [site=""] its name, as siteOf gives it
   * @returns {Promise<string>}
   */
  async cardNumberToFill(guid, site = "") {
    const wasLocked = !Vault.unlocked;
    // (Unlocked just now for this, the site named in the question: that's
    // the asking. Not by a question that was up already, which is for
    // something else, some other site's maybe, nor one that named no site:
    // then the card's own question follows.)
    const asked = wasLocked && Boolean(site) && !lazy.Passwords.asking;
    if (!(await lazy.Passwords.ready({ ask: "unlock", site }))) return "";
    const card =
      typeof guid === "string" && guid
        ? (this.cards._findByGUID?.(guid) ??
          (await this.cards.get(guid, { rawData: true }).catch(() => /** @type {null} */ (null))))
        : null;
    const cipher = card?.["cc-number-encrypted"];
    if (!isOurs(cipher)) return "";
    const number = await Vault.openText(cipher.slice(NUMBER.length), NUMBER_BOUND);
    if (!number) return "";
    const key = `${guid} ${site}`;
    if (!asked && Date.now() - (this.cardChecks.get(key) ?? 0) > RECHECK_FOR) {
      const shell = shellNow();
      if (!shell?.askToUseCard || !(await shell.askToUseCard(number.slice(-4), "fill", site))) return "";
    }
    this.cardChecks.set(key, Date.now());
    return number;
  },

  /**
   * A card's whole number, for the Passwords page to show: asked as to fill it.
   *
   * @param {string} guid
   * @returns {Promise<string|null>} null if the user doesn't say so, or there's
   *   no such card of ours
   */
  async revealCard(guid) {
    const card = this.cards._findByGUID?.(guid) ?? (await this.cards.get(guid, { rawData: true }));
    const cipher = card?.["cc-number-encrypted"];
    if (!isOurs(cipher)) return null;
    const number = await Vault.openText(cipher.slice(NUMBER.length), NUMBER_BOUND);
    if (!number) return null;
    if (Date.now() - this.checkedAt > RECHECK_FOR) {
      const shell = shellNow();
      if (!shell?.askToUseCard || !(await shell.askToUseCard(number.slice(-4), "show"))) return null;
    }
    this.checkedAt = Date.now();
    return number;
  },

  // ---- Keeping one typed into a site ----

  /**
   * Our question (window/passwords.mjs); kept, the vault unlocked (or made)
   * first. Locked when it was typed, it couldn't be compared with what's
   * kept: it's compared now (Firefox's own way), and kept, merged into one
   * it adds to, or only marked used if it's there already.
   *
   * @param {string} type "address" or "creditCard"
   * @param {TabBrowser} browser the tab's
   * @param {VaultAddresses|VaultCreditCards} storage our storage of that kind (VaultAddresses or
   *   VaultCreditCards), as Firefox hands it
   * @param {string} flowId Firefox's, for the form filled in
   * @param {object} options
   * @param {Record<string, *>} [options.oldRecord={}] the one kept that it would change,
   *   if any
   * @param {Record<string, *>} options.newRecord what was typed
   * @returns {Promise<*>} nothing a caller uses
   */
  async offerToKeep(type, browser, storage, flowId, { oldRecord = {}, newRecord }) {
    // (Never from a private tab, or one with Tor: nothing typed there is kept.)
    if (lazy.Passwords.isPrivate(browser?.browsingContext)) return undefined;
    if (this.saving) return this.keep(storage, oldRecord, newRecord);
    const shell = shellOf(browser);
    if (!shell?.askToKeepAutofill) return undefined;
    const wasLocked = !Vault.unlocked;
    const answer = await shell.askToKeepAutofill(browser, type, { update: Boolean(oldRecord.guid), record: newRecord });
    if (answer === "never") {
      Services.prefs.setBoolPref(
        type === "address"
          ? "extensions.formautofill.addresses.capture.enabled"
          : "extensions.formautofill.creditCards.enabled",
        false,
      );
      return undefined;
    }
    if (
      answer !== "save" ||
      !(await lazy.Passwords.ready({ ask: "save", site: siteOf(browser?.currentURI?.spec ?? "") }))
    )
      return undefined;
    if (!wasLocked) return this.keep(storage, oldRecord, newRecord);
    if (type === "creditCard") {
      const match = (await storage.getMatchRecords(newRecord).next()).value;
      if (match) return storage.notifyUsed(match.guid);
      const duplicate = (await storage.getDuplicateRecords(newRecord).next()).value ?? {};
      return this.keep(storage, duplicate, newRecord);
    }
    // (Firefox's comparing, which asks to keep it again if it's to be:
    // answered already.)
    const parent = Object.create(FormAutofillParent.prototype);
    const then = await parent._onAddressSubmit({ record: newRecord, flowId }, browser);
    if (typeof then !== "function") return undefined;
    this.saving = true;
    try {
      return await then();
    } finally {
      this.saving = false;
    }
  },

  /**
   * `newRecord` kept in `storage`: in place of `oldRecord`, if that's one kept
   * (it has a guid), or added; and marked used.
   *
   * @param {VaultAddresses|VaultCreditCards} storage our addresses or cards
   * @param {Record<string, *>} oldRecord
   * @param {Record<string, *>} newRecord
   */
  async keep(storage, oldRecord, newRecord) {
    let guid;
    if (oldRecord?.guid) {
      guid = oldRecord.guid;
      await storage.update(guid, newRecord, true);
    } else {
      guid = await storage.add(newRecord);
    }
    await storage.notifyUsed(guid);
  },

  // ---- What the Passwords page shows and does (unlocked) ----

  /**
   * The addresses and cards kept, as the Passwords page lists them: {
   * addresses, cards }, a card with the last four digits of its number only.
   * Both empty while the vault's locked.
   *
   * @returns {Promise<{ addresses: object[], cards: object[] }>} an address: {
   *   guid, name, organization, street, city, region, postal, country, tel,
   *   email, used }; a card: { guid, name, last4, network, month, year, used }
   */
  async list() {
    if (!Vault.unlocked) return { addresses: [], cards: [] };
    const addresses = (await this.addresses.getAll()).map((/** @type {AutofillRecord} */ a) => ({
      guid: a.guid,
      name: a.name ?? "",
      organization: a.organization ?? "",
      street: a["street-address"] ?? "",
      city: a["address-level2"] ?? "",
      region: a["address-level1"] ?? "",
      postal: a["postal-code"] ?? "",
      country: a.country ?? "",
      tel: a.tel ?? "",
      email: a.email ?? "",
      used: a.timeLastUsed,
    }));
    const cards = (await this.cards.getAll()).map((/** @type {AutofillRecord} */ c) => ({
      guid: c.guid,
      name: c["cc-name"] ?? "",
      last4: String(c["cc-number"] ?? "").slice(-4),
      network: c["cc-type"] ?? "",
      month: c["cc-exp-month"] ?? "",
      year: c["cc-exp-year"] ?? "",
      used: c.timeLastUsed,
    }));
    return { addresses, cards };
  },

  /**
   * An address added, or changed (`guid`), from the page's fields. Why not,
   * if it can't be.
   *
   * @param {string|null} guid null: a new one
   * @param {Record<string, *>} fields { name, organization, street, city,
   *   region, postal, country, tel, email }
   * @returns {Promise<string|null>} why not, in the interface's language; null:
   *   it's kept
   */
  async saveAddress(guid, fields) {
    /** @type {AutofillRecord} */
    const record = {
      name: fields.name,
      organization: fields.organization,
      "street-address": fields.street,
      "address-level2": fields.city,
      "address-level1": fields.region,
      "postal-code": fields.postal,
      country: fields.country,
      tel: fields.tel,
      email: fields.email,
    };
    for (const [key, value] of Object.entries(record)) record[key] = String(value ?? "").trim();
    if (!Object.values(record).some(Boolean)) return lazy.L10n.t("passwords-address-empty");
    return this.save(this.addresses, guid, record);
  },

  /**
   * A card added, or changed (`guid`; its number left as it was unless a
   * new one's typed).
   *
   * @param {string|null} guid null: a new one
   * @param {Record<string, *>} fields { name, number, month, year }
   * @returns {Promise<string|null>} why not, in the interface's language; null:
   *   it's kept
   */
  async saveCard(guid, fields) {
    const number = String(fields.number ?? "").replace(/[\s-]/g, "");
    if (!guid && !number) return lazy.L10n.t("passwords-card-needs-number");
    if (number && !lazy.CreditCard.isValidNumber(number)) return lazy.L10n.t("passwords-card-not-number");
    /** @type {AutofillRecord} */
    const record = {
      "cc-name": String(fields.name ?? "").trim(),
      "cc-exp-month": Number(fields.month) || "",
      "cc-exp-year": Number(fields.year) || "",
    };
    if (number) record["cc-number"] = number;
    return this.save(this.cards, guid, record);
  },

  /**
   * `record` kept in `collection`: changed (`guid`), or added. Why not, if it
   * can't be (the vault's locked, or won't take it); null if it's kept.
   *
   * @param {VaultAddresses|VaultCreditCards} collection our addresses or cards
   * @param {string|null} guid null: a new one
   * @param {object} record its fields, named as Firefox names them
   * @returns {Promise<string|null>}
   */
  async save(collection, guid, record) {
    if (!Vault.unlocked) return lazy.L10n.t("passwords-vault-locked");
    try {
      if (guid) await collection.update(guid, record, true);
      else await collection.add(record);
    } catch (error) {
      if (error instanceof VaultError) return error.message;
      console.error("Mosaic Browser: keeping an address or card", error);
      return lazy.L10n.t("passwords-record-not-kept");
    }
    return null;
  },

  /**
   * The address or card kept under `guid` removed. Nothing while the vault's
   * locked.
   *
   * @param {string} kind "card"; anything else: an address
   * @param {string} guid
   */
  async remove(kind, guid) {
    if (!Vault.unlocked) return;
    await (kind === "card" ? this.cards : this.addresses).remove(guid);
  },

  /**
   * Settings: offering to keep addresses typed; filling addresses; cards.
   *
   * @returns {{ addressCapture: boolean, addresses: boolean, cards: boolean }}
   */
  settings() {
    return {
      addressCapture: Services.prefs.getBoolPref("extensions.formautofill.addresses.capture.enabled", true),
      addresses: Services.prefs.getBoolPref("extensions.formautofill.addresses.enabled", true),
      cards: Services.prefs.getBoolPref("extensions.formautofill.creditCards.enabled", true),
    };
  },

  /**
   * One of those settings turned on or off. Filling (addresses, cards) isn't
   * turned back on while the passwords' guard has it off.
   *
   * @param {string} setting "addressCapture", "addresses" or "cards"
   * @param {boolean} on
   */
  set(setting, on) {
    const pref = {
      addressCapture: "extensions.formautofill.addresses.capture.enabled",
      addresses: "extensions.formautofill.addresses.enabled",
      cards: "extensions.formautofill.creditCards.enabled",
    }[setting];
    // (Filling not back on while the passwords' guard has it off.)
    if (on && lazy.Passwords.broken && setting !== "addressCapture") return;
    if (pref) Services.prefs.setBoolPref(pref, Boolean(on));
  },

  /**
   * A backup's addresses and cards (its records, and `text` opening what
   * was sealed in them with its key), into the vault, those not here
   * already. How many came.
   *
   * @param {Map<string, *>} records the backup's, as Vault.readBackup
   *   gives them
   * @param {(sealed: string, what: string) => Promise<string|null>} text
   * @returns {Promise<{ addresses: number, cards: number }>}
   */
  async restore(records, text) {
    const counts = { addresses: 0, cards: 0 };
    if (!Vault.unlocked) return counts;
    /**
     * @param {VaultAddresses|VaultCreditCards} collection
     * @param {AutofillRecord} record
     * @param {string[]} [leaveOut=[]]
     */
    const fieldsOf = (collection, record, leaveOut = []) =>
      Object.fromEntries(
        Object.entries(record).filter(
          ([key, value]) =>
            collection.VALID_FIELDS.includes(key) &&
            !leaveOut.includes(key) &&
            value !== undefined &&
            value !== null &&
            value !== "",
        ),
      );
    const kept = (await this.addresses.getAll()).map((/** @type {AutofillRecord} */ a) =>
      JSON.stringify(fieldsOf(this.addresses, a)),
    );
    for (const [id, record] of records) {
      if (!id.startsWith(ADDRESS) || !record || record.deleted) continue;
      const fields = fieldsOf(this.addresses, record);
      if (!Object.keys(fields).length || kept.includes(JSON.stringify(fields))) continue;
      await this.addresses.add(fields);
      kept.push(JSON.stringify(fields));
      counts.addresses++;
    }
    for (const [id, record] of records) {
      if (!id.startsWith(CARD) || !record || record.deleted || !isOurs(record["cc-number-encrypted"])) continue;
      const number = await text(record["cc-number-encrypted"].slice(NUMBER.length), NUMBER_BOUND);
      if (!number) continue;
      const fields = { ...fieldsOf(this.cards, record, ["cc-number"]), "cc-number": number };
      if ((await this.cards.getDuplicateRecords(fields).next()).value) continue;
      await this.cards.add(fields);
      counts.cards++;
    }
    return counts;
  },

  /** Cleared with the vault: what was saved forgotten too. */
  forget() {
    lazy.Store.instance.setSetting(SAVED_FIELDS, {});
    this.store.reload();
    this.notify();
  },

  // ---- Moving in ----

  /**
   * What Firefox kept in its own file (from before our vault, or from
   * Firefox): into the vault, a card's number sealed anew; then the file
   * deleted. How many came.
   *
   * @returns {Promise<number>}
   */
  async moveFromFirefox() {
    const path = PathUtils.join(PathUtils.profileDir, FIREFOX_FILE);
    if (!Vault.unlocked) return 0;
    if (!(await IOUtils.exists(path))) {
      Services.prefs.setBoolPref("mosaic.autofill.movedFromFirefox", true); // (nothing to move: done)
      lazy.Passwords.noteMovedIn("autofill");
      return 0;
    }
    const data = await IOUtils.readJSON(path).catch((error) => {
      console.error("Mosaic Browser: Firefox's addresses and cards, unreadable", error);
      return /** @type {null} */ (null);
    });
    let moved = 0;
    // (Not read, or not what it should be: set aside, as one not all moved is.)
    let failed = data && typeof data === "object" ? 0 : 1;
    for (const address of data?.addresses ?? []) {
      if (address.deleted) continue;
      const record = Object.fromEntries(
        Object.entries(address).filter(([key]) => this.addresses.VALID_FIELDS.includes(key)),
      );
      try {
        await this.addresses.add(record);
        moved++;
      } catch (error) {
        failed++;
        console.error("Mosaic Browser: moving an address in", error);
      }
    }
    for (const card of data?.creditCards ?? []) {
      if (card.deleted) continue;
      const record = Object.fromEntries(
        Object.entries(card).filter(([key]) => this.cards.VALID_FIELDS.includes(key) && key !== "cc-number"),
      );
      try {
        if (card["cc-number-encrypted"])
          record["cc-number"] = await lazy.OSKeyStore.decrypt(card["cc-number-encrypted"], "formautofill_cc");
        await this.cards.add(record);
        moved++;
      } catch (error) {
        failed++;
        console.error("Mosaic Browser: moving a card in", error);
      }
    }
    // (Moved: the file's deleted. Some not: it's set aside, as it is, and
    // not tried again, so the rest aren't moved in twice.)
    if (failed) {
      console.error(
        `Mosaic Browser: of Firefox's addresses and cards, ${failed} couldn't be moved into the vault: its file is set aside as autofill-profiles.unmoved.json`,
      );
      await IOUtils.move(path, path.replace(/\.json$/, ".unmoved.json")).catch((error) =>
        console.error("Mosaic Browser: setting Firefox's addresses and cards aside", error),
      );
    } else
      await IOUtils.remove(path).catch((error) =>
        console.error("Mosaic Browser: deleting Firefox's addresses and cards", error),
      );
    // (Moved once: a file of Firefox's that turns up after isn't taken in
    // at an unlock, only said (Passwords.guard).)
    Services.prefs.setBoolPref("mosaic.autofill.movedFromFirefox", true);
    lazy.Passwords.noteMovedIn("autofill");
    return moved;
  },
};
