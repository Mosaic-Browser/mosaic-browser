// @ts-check
/**
 * @file
 * Importing from another browser on this computer (Chrome, Edge, Brave,
 * Opera, Vivaldi...): its bookmarks, history, saved passwords, payment cards
 * and form entries, by Firefox's own importers (MigrationUtils), for the
 * welcome page's import step (window/welcome.mjs). Passwords and cards go
 * where ours do here, into our vault (Passwords.sys.mjs, Autofill.sys.mjs):
 * unlocked, or made, first.
 * Chrome on Windows keeps its passwords where no other program can read
 * them: those come from the file Chrome exports them to, which the user
 * picks (and which can be deleted once they're in: it isn't encrypted).
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   LoginHelper: *,
 *   MigrationUtils: *,
 *   Passwords: typeof import("chrome://mosaic/content/modules/Passwords.sys.mjs").Passwords,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  LoginHelper: "resource://gre/modules/LoginHelper.sys.mjs",
  MigrationUtils: "moz-src:///browser/components/migration/MigrationUtils.sys.mjs",
  Passwords: "chrome://mosaic/content/modules/Passwords.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
});

// What can be brought over (Firefox's resource types), as the page lists
// them; and what Firefox counts of each as it comes. (Not what was typed
// into forms: its history's off here, unencrypted, and Firefox refuses to
// add to it, so it never came.)
const KINDS = ["BOOKMARKS", "HISTORY", "PASSWORDS", "PAYMENT_METHODS"];
/** @type {Record<string, string>} */
const COUNTED = { BOOKMARKS: "bookmarks", HISTORY: "history", PASSWORDS: "logins", PAYMENT_METHODS: "cards" };
const IN_VAULT = ["PASSWORDS", "PAYMENT_METHODS"]; // (what needs the vault unlocked, or made)

// The browsers' names, as they call themselves.
/** @type {Record<string, string>} */
const NAMES = {
  chrome: "Google Chrome",
  "chrome-beta": "Google Chrome Beta",
  "chrome-dev": "Google Chrome Dev",
  canary: "Google Chrome Canary",
  chromium: "Chromium",
  "chromium-edge": "Microsoft Edge",
  "chromium-edge-beta": "Microsoft Edge Beta",
  "chromium-360se": "360 Secure Browser",
  edge: "Microsoft Edge Legacy",
  brave: "Brave",
  opera: "Opera",
  "opera-gx": "Opera GX",
  vivaldi: "Vivaldi",
  safari: "Safari",
};

/**
 * What a browser's passwords come to as they're imported: how many rows it
 * has, how many were handed to Firefox's importing, how each of those went
 * (`result`: "added", "modified", "no_change", or an error), and `done`,
 * which puts Firefox's own back as it was.
 *
 * @typedef {{ rows: number, handed: number, results: { result: string }[],
 *   done: () => void }} Tally
 */

/**
 * What the other browsers on this computer have to bring over, and the bringing
 * of it, for the welcome page's import step.
 */
export const Import = {
  sources: new Map(), // a source's id -> { migrator, profile }, as last listed

  /**
   * Every browser on this computer with something to import (each of its
   * profiles, if it has several), the one used last first: its name, its
   * profile's, its icon, what it has (KINDS), and whether its passwords
   * must come from a file it exports them to.
   *
   * @returns {Promise<object[]>} each { id, name, profile, icon, kinds,
   *   passwordsFromFile, used }
   */
  async list() {
    const { MigrationUtils } = lazy;
    const found = [];
    // (Made anew, and put in place once it's done: an import started
    // meanwhile, in another window, still finds its source.)
    const sources = new Map();
    for (const key of MigrationUtils.availableMigratorKeys) {
      try {
        const migrator = await MigrationUtils.getMigrator(key);
        // (Not Firefox's own, which only bring a profile in as one starts.)
        if (!migrator?.enabled || migrator.startupOnlyMigrator || !(await migrator.hasPermissions())) continue;
        const profiles = await migrator.getSourceProfiles();
        if (Array.isArray(profiles) && !profiles.length) continue;
        const used = (await migrator.getLastUsedDate().catch(() => new Date(0))).getTime();
        for (const profile of Array.isArray(profiles) ? profiles : [profiles]) {
          const has = await migrator.getMigrateData(profile);
          const kinds = KINDS.filter(
            (kind) =>
              has & MigrationUtils.resourceTypes[kind] || (kind === "PASSWORDS" && migrator.showsManualPasswordImport),
          );
          if (!kinds.length) continue;
          const id = `${key}/${profile?.id ?? ""}`;
          const name = NAMES[key] ?? migrator.constructor.displayNameL10nID;
          sources.set(id, { migrator, profile, name });
          found.push({
            id,
            name,
            profile: Array.isArray(profiles) && profiles.length > 1 ? String(profile?.name ?? "") : "",
            icon: migrator.constructor.brandImage ?? "",
            kinds,
            passwordsFromFile: Boolean(migrator.showsManualPasswordImport),
            used,
          });
        }
      } catch (error) {
        console.error(`Mosaic Browser: looking for ${key} to import from`, error);
      }
    }
    this.sources = sources;
    return found.sort((a, b) => b.used - a.used);
  },

  /**
   * `kinds` (of KINDS) brought over from source `id` (as last listed).
   * Passwords need the vault unlocked, or made, first (the user's asked);
   * from a browser that keeps them from other programs, they come from
   * `passwordsFile` (deleted after, `deleteFile`). Answers how each went:
   * kind -> { ok, count (if it's counted), or why not }.
   *
   * @param {string} id a source's, as list() gave it
   * @param {string[]} kinds
   * @param {object} [options={}]
   * @param {string} [options.passwordsFile=""] its path
   * @param {boolean} [options.deleteFile=false]
   * @returns {Promise<Record<string, object>|null>} null if `id` isn't a source
   *   last listed
   */
  run(id, kinds, options = {}) {
    return lazy.Passwords.using(() => this.runNow(id, kinds, options));
  },

  /**
   * What run() does, once it counts as a use of the vault: `kinds` brought over
   * from source `id`, and how each went. Null if `id` isn't a source last
   * listed.
   *
   * @param {string} id
   * @param {string[]} kinds
   * @param {object} [options={}]
   * @param {string} [options.passwordsFile=""] its path
   * @param {boolean} [options.deleteFile=false]
   * @returns {Promise<Record<string, object>|null>} kind -> { ok, count or why
   *   }
   */
  async runNow(id, kinds, { passwordsFile = "", deleteFile = false } = {}) {
    const { MigrationUtils } = lazy;
    const source = this.sources.get(id);
    if (!source) return null;
    /** @type {Record<string, object>} */
    const results = {};
    let wanted = KINDS.filter((kind) => kinds.includes(kind));
    const fromFile = wanted.includes("PASSWORDS") && source.migrator.showsManualPasswordImport;
    if (fromFile) wanted = wanted.filter((kind) => kind !== "PASSWORDS");
    if (wanted.some((kind) => IN_VAULT.includes(kind)) || fromFile) {
      if (!(await lazy.Passwords.ready({ ask: "save", why: lazy.L10n.t("welcome-import-vault-why") }))) {
        for (const kind of IN_VAULT.filter((k) => kinds.includes(k)))
          results[kind] = { ok: false, why: lazy.L10n.t("welcome-why-vault") };
        wanted = wanted.filter((kind) => !IN_VAULT.includes(kind));
      } else if (fromFile) {
        results.PASSWORDS = passwordsFile
          ? await this.fromFile(passwordsFile, deleteFile)
          : { ok: false, why: lazy.L10n.t("welcome-why-no-file") };
      }
    }
    let types = 0;
    for (const kind of wanted) types |= MigrationUtils.resourceTypes[kind];
    if (types) {
      const tally = wanted.includes("PASSWORDS") ? this.tallyPasswords() : null;
      try {
        await source.migrator.migrate(
          types,
          false,
          source.profile,
          (/** @type {number} */ type, /** @type {boolean} */ ok) => {
            const kind = wanted.find((k) => MigrationUtils.resourceTypes[k] === type);
            if (kind === "PASSWORDS" && tally) results[kind] = ok ? this.passwordsResult(tally, source) : { ok: false };
            else if (kind)
              results[kind] = {
                ok: Boolean(ok),
                count: COUNTED[kind] ? MigrationUtils.getImportedCount(COUNTED[kind]) : null,
              };
          },
        );
      } catch (error) {
        console.error("Mosaic Browser: importing from another browser", error);
      } finally {
        tally?.done();
      }
      for (const kind of wanted) results[kind] ??= { ok: false, why: lazy.L10n.t("welcome-why-unreadable") };
    }
    return results;
  },

  /**
   * What the browser's passwords come to as it's imported from (its
   * importer reads them, then hands those it could decrypt to Firefox's
   * importing, which says how each went): { rows, handed, results }, kept
   * till done().
   *
   * @returns {Tally}
   */
  tallyPasswords() {
    const { LoginHelper, MigrationUtils } = lazy;
    const tally = /** @type {Tally} */ ({ rows: 0, handed: 0, results: [] }); // (its `done` below)
    const getRows = MigrationUtils.getRowsFromDBWithoutLocks;
    const ownRows = Object.hasOwn(MigrationUtils, "getRowsFromDBWithoutLocks");
    const importLogins = LoginHelper.maybeImportLogins;
    /**
     * Firefox's own reading of a browser's rows, in its place: its answer
     * the same, the sign-ins' rows counted on the way.
     *
     * @this {*} whatever Firefox's own is called on
     * @param {string} path the browser's database
     * @param {string} description what's read, for Firefox's log
     * @param {string} query its SQL
     * @param {*[]} rest what else Firefox's own takes
     * @returns {Promise<*>} the rows, as Firefox's own gives them
     */
    const readRows = async function (path, description, query, ...rest) {
      const rows = await getRows.call(this, path, description, query, ...rest);
      // (Its sign-ins' rows, but for those of apps, which aren't brought over.)
      if (/^\s*SELECT\s+origin_url\b/i.test(String(query)) && Array.isArray(rows)) {
        tally.rows += rows.filter((/** @type {mozIStorageRow} */ row) =>
          /^(https?|ftp):/i.test(String(row.getResultByName("origin_url"))),
        ).length;
      }
      return rows;
    };
    /**
     * Firefox's own importing of sign-ins, in its place: its answer the
     * same, how many it was handed and how each went noted on the way.
     *
     * @this {*} whatever Firefox's own is called on
     * @param {object[]} logins the sign-ins the browser's importer could read
     * @param {*[]} rest what else Firefox's own takes
     * @returns {Promise<*>} how each went, as Firefox's own says
     */
    const importing = async function (logins, ...rest) {
      tally.handed += logins?.length ?? 0;
      const results = await importLogins.call(this, logins, ...rest);
      if (Array.isArray(results)) tally.results.push(...results);
      return results;
    };
    MigrationUtils.getRowsFromDBWithoutLocks = readRows;
    LoginHelper.maybeImportLogins = importing;
    tally.done = () => {
      if (MigrationUtils.getRowsFromDBWithoutLocks === readRows) {
        if (ownRows) MigrationUtils.getRowsFromDBWithoutLocks = getRows;
        else delete MigrationUtils.getRowsFromDBWithoutLocks;
      }
      if (LoginHelper.maybeImportLogins === importing) LoginHelper.maybeImportLogins = importLogins;
    };
    return tally;
  },

  /**
   * How the passwords went, from the tally: how many came (or were there
   * already); or, some not read (another browser's newer encryption) or
   * not taken, how many, and the way to have them.
   *
   * @param {Tally} tally tallyPasswords()'s
   * @param {{ name: string }} source the one imported from (its `name` is the
   *   browser's)
   * @returns {object} { ok: true, count, same } or { ok: false, why }
   */
  passwordsResult(tally, source) {
    const count = (/** @type {string} */ result) => tally.results.filter((row) => row.result === result).length;
    const came = count("added") + count("modified");
    const same = count("no_change");
    const failed =
      Math.max(0, tally.rows - tally.handed) +
      tally.results.filter((row) => String(row.result).startsWith("error")).length;
    if (failed)
      return { ok: false, why: lazy.L10n.t("welcome-why-some-unread", { failed, count: came, browser: source.name }) };
    return { ok: true, count: came, same };
  },

  /**
   * The passwords in a file another browser exported them to (CSV), into
   * the vault; the file deleted after, if `deleteFile` (and all of it came:
   * it's the only copy of any that didn't).
   *
   * @param {string} path
   * @param {boolean} deleteFile
   * @returns {Promise<object>} { ok: true, count, same, deleted } or { ok:
   *   false, why }
   */
  async fromFile(path, deleteFile) {
    try {
      const { added, modified, same, errors } = await lazy.Passwords.importCSV(path);
      if (errors)
        return { ok: false, why: lazy.L10n.t("welcome-why-some-failed", { count: added + modified, failed: errors }) };
      let deleted = false;
      if (deleteFile)
        deleted = await IOUtils.remove(path).then(
          () => true,
          (error) => (console.error("Mosaic Browser: deleting the passwords' file imported", error), false),
        );
      return { ok: true, count: added + modified, same, deleted };
    } catch (error) {
      console.error("Mosaic Browser: importing passwords from a file", error);
      return { ok: false, why: lazy.L10n.t("welcome-why-bad-file") };
    }
  },
};
