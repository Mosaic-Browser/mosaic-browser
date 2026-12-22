// @ts-check
/**
 * @file
 * Shields: the lists kept up to date. Whether they're checked for new versions
 * on their own, and how often; the check, when it's due; and the engine made
 * again (update): each list's text had, as it's kept or asked for anew, then
 * built into the engines, put to use, and kept in the profile.
 */

import {
  LISTS,
  TRUSTED_LISTS,
  BOT_CHECKS,
  LIST_HEADER,
  MIN_LIST,
  MOST_ADDED_LIST,
  TRACKING_PROTECTION,
  CHECKED_AT,
  store,
  sha256Hex,
} from "./common.sys.mjs";
import {
  withoutCnameAliases,
  looksLikeList,
  notAList,
  ruleCount,
  titleOf,
  versionOf,
  updatedOf,
  prepare,
} from "./list-text.sys.mjs";
import { Said, saidOf, anonymousText, withIncludes } from "./fetching.sys.mjs";
import { buildInWorker, buildHere, popupsFileFor } from "./building.sys.mjs";

const { FiltersEngine } = ChromeUtils.importESModule("chrome://mosaic/content/modules/vendor/ghostery.sys.mjs");

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const REFRESH = 24 * 60 * 60 * 1000; // ms: the longest the next check for new versions is waited for at once (it's looked at again then)
// Minutes between checks for new versions of the lists, updating on their
// own: a day, unless the user chooses otherwise (from 5 minutes to 30 days).
const EVERY = { least: 5, usual: 24 * 60, most: 30 * 24 * 60 };
/** @type {Record<string, number>} */
const EVERY_UNITS = { minutes: 1, hours: 60, days: 24 * 60 }; // (minutes in each)
const RESIZED_AFTER = 3 * 24 * 60 * 60 * 1000; // ms: a list that's come too much smaller (or bigger) to be taken (looksLikeList) ever since is taken: it's what it is now
const RETRY = 60 * 60 * 1000; // ms: after a fetch or build that didn't work

// What goes in with the trackers for uncloaking (lists.sys.mjs:
// CNAME_ORIGINALS): the mail services the mail trackers point to (AdGuard's cname-trackers,
// data/mail_trackers: Mailgun, Salesforce's, Customer.io, Sailthru,
// Cordial's SparkPost, Eyepin), their pictures in mail; and the trackers
// most of the rest point to that aren't on the lists.
const CNAME_TARGETS = [
  "||mailgun.org^$image,third-party",
  "||exacttarget.com^$image,third-party",
  "||sfmc-marketing.com^$image,third-party",
  "||customer.io^$image,third-party",
  "||sailthru.com^$image,third-party",
  "||haproxy-prod-link-nlb-9484743b55d7f6b1.elb.us-east-1.amazonaws.com^$image,third-party",
  "||cordial.et.e.sparkpost.com^$image,third-party",
  "||eyepinnews.com^$image,third-party",
  "||traefik-production.secure-traffic.com^",
  "||capig.stape.ai^",
  "||capig.stape.cloud^",
  "||e.twinedata.com^",
].join("\n");

// (Our store's.)
const AUTO_UPDATE = "shieldsAutoUpdate"; // whether the lists are checked for new versions on their own
const UPDATE_EVERY = "shieldsUpdateEvery"; // how often (minutes: EVERY)

/**
 * The lists kept up to date, a part of ShieldsImpl: its methods, added to
 * ShieldsImpl's own (../Shields.sys.mjs).
 *
 * @satisfies {ThisType<MosaicShields>}
 */
export const part = {
  // ---- Keeping the lists up to date ----

  /**
   * Whether the lists are checked for new versions on their own (they are,
   * unless the user's turned that off).
   *
   * @returns {boolean}
   */
  autoUpdate() {
    return store().getSetting(AUTO_UPDATE, true) !== false;
  },

  /**
   * Checking for new versions on their own turned on or off, and the next check
   * set (or let go) to suit at once (updateDue).
   *
   * @param {boolean} on
   */
  setAutoUpdate(on) {
    store().setSetting(AUTO_UPDATE, on === true);
    this.updateDue();
  },

  /**
   * Minutes between checks, as the user's chosen (anything else kept: the
   * nearest that can be, or a day).
   *
   * @returns {number}
   */
  updateEvery() {
    const minutes = store().getSetting(UPDATE_EVERY, null);
    return typeof minutes === "number" && Number.isFinite(minutes)
      ? Math.min(EVERY.most, Math.max(EVERY.least, Math.round(minutes)))
      : EVERY.usual;
  },

  /**
   * The same as Settings shows it, { value, unit }: in the biggest unit
   * it's a whole number of.
   *
   * @returns {{ value: number, unit: string }} `unit`: 'minutes', 'hours' or
   *   'days'
   */
  updateEveryShown() {
    const minutes = this.updateEvery();
    const unit = minutes % EVERY_UNITS.days === 0 ? "days" : minutes % EVERY_UNITS.hours === 0 ? "hours" : "minutes";
    return { value: minutes / EVERY_UNITS[unit], unit };
  },

  /**
   * `time` ({ value, unit }: minutes, hours or days) kept as how often (the
   * nearest that can be), the next check moved to suit at once.
   *
   * @param {{ value: number, unit: string }} time anything else: nothing's
   *   changed
   */
  setUpdateEvery(time) {
    const minutes = Number(time?.value) * (Object.hasOwn(EVERY_UNITS, time?.unit) ? EVERY_UNITS[time.unit] : NaN);
    if (!Number.isFinite(minutes)) return;
    store().setSetting(UPDATE_EVERY, Math.min(EVERY.most, Math.max(EVERY.least, Math.round(minutes))));
    this.updateDue();
  },

  /**
   * On its own: the lists checked for new versions as often as the user's
   * chosen (unless they've turned that off), and, either way, the engine
   * made for the lists there are now if it isn't (one added, say, or none
   * made yet).
   */
  async updateDue() {
    lazy.clearTimeout(this.timer);
    this.dueAt = 0;
    const every = () => this.updateEvery() * 60 * 1000;
    const due = this.autoUpdate() && Date.now() - Number(store().getSetting(CHECKED_AT, 0)) >= every();
    const current = this.engine && this.popups && this.engineName === (await this.engineNameFor(this.includedLists()));
    let ok = true;
    if (due || !current) ok = (await this.update({ check: due, auto: true })).ok;
    // (As things are now: how often may have changed meanwhile. Not again
    // until RETRY after one that didn't work; and waited for a day at most
    // at once, then looked at again.)
    const next = !ok
      ? RETRY
      : this.autoUpdate()
        ? Number(store().getSetting(CHECKED_AT, 0)) + every() - Date.now()
        : null;
    lazy.clearTimeout(this.timer);
    if (next === null) return;
    this.dueAt = Date.now() + Math.max(60 * 1000, next);
    this.timer = lazy.setTimeout(() => this.updateDue(), Math.min(REFRESH, this.dueAt - Date.now()));
  },

  /**
   * `job` after whatever's fetching or building the lists now.
   *
   * @template T
   * @param {() => Promise<T>} job
   * @returns {Promise<T>} the job's own answer
   */
  enqueue(job) {
    const run = this.queue.catch(() => {}).then(job);
    this.queue = run;
    return run;
  },

  /**
   * The engine made again: with `check`, each list asked for anew (and
   * taken only if it's changed since it last came, and looks right);
   * otherwise only those not kept yet. Then made from them, if any changed
   * or it's for other lists than there are now. Answers how it went:
   * { ok, changed (lists), failed (lists that couldn't be had), error }.
   * (A check already under way, or waiting its turn: its answer, not
   * another. `auto`: one on its own, which leaves a list that couldn't be
   * had as it's kept until RETRY after.)
   *
   * @param {object} [options]
   * @param {boolean} [options.check=true]
   * @param {boolean} [options.auto=false]
   * @returns {Promise<UpdateResult>}
   */
  async update({ check = true, auto = false } = {}) {
    if (check && this.checking) return this.checking;
    this.updating++;
    this.tell();
    const run = this.enqueue(() => this.updateNow(check, auto));
    if (check) this.checking = run;
    try {
      const result = await run;
      if (check) this.lastCheck = { at: Date.now(), ...result };
      return result;
    } finally {
      if (this.checking === run) this.checking = null;
      this.updating--;
      this.tell();
    }
  },

  /**
   * What update does, once it's its turn (enqueue): the lists' text had
   * (listText) and what's noted of them written; then, unless none changed and
   * the engine's theirs already, the engines built from it (in the worker, or
   * here if that fails), put to use, and kept in the profile in place of older
   * ones. One of ours that can't be had yet: the engine made without it, in
   * memory alone, and the answer not ok. Never throws: what went wrong is the
   * answer's `error`.
   *
   * @param {boolean} check
   * @param {boolean} [auto=false]
   * @returns {Promise<UpdateResult>} as update's
   */
  async updateNow(check, auto = false) {
    try {
      const resources = await this.resources();
      if (!resources) return { ok: false, changed: 0, failed: 0, error: lazy.L10n.t("settings-adblock-no-scriptlets") };
      const noted = await this.listsNoted();
      await this.secureAddedLists(noted, check);
      const lists = this.includedLists();
      const name = await this.engineNameFor(lists);
      const got = await Promise.all(lists.map((list) => this.listText(list, noted, check, auto)));
      // (What was noted of lists no longer had let go, and their text: once
      // every list's come with those it brings in.)
      for (const url of got.some((g) => g.unincluded) ? [] : this.notedToLetGo(noted, lists)) {
        delete noted[url];
        IOUtils.remove(await this.listPath(url)).catch(() => {});
      }
      await this.noteLists(noted);
      const failed = got.filter((g) => g.error).length;
      if (check) store().setSetting(CHECKED_AT, Date.now());
      // (One of ours that couldn't be had yet: the engine made without it
      // meanwhile, in memory alone, and made again once it's come: RETRY.)
      // (Not the trackers for uncloaking, CNAME_ORIGINALS: without them, Tracking Protection stays whole.)
      const missing = lists.flatMap((list, i) => (!got[i].text && !list.added && !list.companion ? [i] : []));
      const named = missing.length ? `${name} without ${missing.join(",")}` : name;
      const result = missing.length
        ? {
            ok: false,
            changed: 0,
            failed,
            missing: missing.length,
            error: lazy.L10n.t("settings-adblock-builtin-missing"),
          }
        : { ok: true, changed: 0, failed };
      const changed = got.filter((g) => g.changed).length;
      if (!changed && this.engine && this.popups && this.engineName === named) return result;
      // (A list at a time, the browser let get on between them: there can be
      // dozens, and the biggest are millions of characters.)
      const prepared = [];
      // (Tracking Protection's aliases left out only once the trackers they
      // point to are had: CNAME_ORIGINALS.)
      const uncloaked = lists.some((list, i) => list.companion && got[i].text);
      for (const [i, g] of got.entries()) {
        if (!g.text) continue;
        const text = lists[i].companion
          ? `${g.text}\n${CNAME_TARGETS}`
          : uncloaked && lists[i].key === TRACKING_PROTECTION
            ? withoutCnameAliases(g.text)
            : g.text;
        prepared.push(prepare(text, !lists[i].added && TRUSTED_LISTS.test(lists[i].url)));
        await new Promise((resolve) => Services.tm.dispatchToMainThread(/** @type {*} */ (resolve)));
      }
      const texts = [...prepared.map((p) => p.main), BOT_CHECKS];
      const popups = prepared.map((p) => p.popups);
      const built = await buildInWorker(texts, popups, resources).catch((error) => {
        console.warn("Mosaic Browser: building the shields' engine here", error);
        return buildHere(texts, popups, resources);
      });
      this.engine = FiltersEngine.deserialize(built.serialized);
      this.popups = FiltersEngine.deserialize(built.popups);
      this.engineName = named;
      this.exceptMine();
      this.cosmeticsChanged();
      if (missing.length) return { ...result, changed };
      await IOUtils.makeDirectory(this.dir, { ignoreExisting: true });
      // (The pop-ups' first: an engine kept without them is built again.)
      await IOUtils.write(PathUtils.join(this.dir, popupsFileFor(name)), built.popups);
      await IOUtils.write(PathUtils.join(this.dir, name), built.serialized);
      for (const file of await this.keptEngines()) {
        if (PathUtils.filename(file) === name) continue;
        IOUtils.remove(file).catch(() => {});
        IOUtils.remove(PathUtils.join(this.dir, popupsFileFor(PathUtils.filename(file)))).catch(() => {});
      }
      return { ok: true, changed, failed };
    } catch (error) {
      console.error("Mosaic Browser: shields' lists", error);
      return { ok: false, changed: 0, failed: 0, error: saidOf(error) };
    }
  },

  /**
   * The addresses noted (`noted`: listsNoted) of lists no longer had, to let
   * go of with their text: those that are neither ours (LISTS: one that's off
   * is kept, to be on again at once), nor the user's, nor in use now
   * (`lists`: includedLists, which has what's in neither, the trackers for
   * uncloaking, CNAME_ORIGINALS: let go of, they were fetched whole again at
   * each update, and the engine made again for them).
   *
   * @param {Record<string, ListNote|number>} noted
   * @param {IncludedList[]} lists
   * @returns {string[]}
   */
  notedToLetGo(noted, lists) {
    const had = (/** @type {string} */ url) =>
      LISTS.some((list) => list.url === url) ||
      this.addedLists().some((list) => list.url === url) ||
      lists.some((list) => list.url === url);
    return Object.keys(noted).filter((url) => !had(url));
  },

  /**
   * `list`'s text ({ url, added }): as it's kept, or, with `check` (or none
   * kept), as it comes now, if it's changed and looks right; what's noted
   * of it in `noted`. { text (null: none), changed, error }. (`auto`: one
   * that couldn't be had is left as it's kept until RETRY after.)
   *
   * @param {IncludedList} list
   * @param {Record<string, ListNote|number>} noted as listsNoted gives it;
   *   changed in place
   * @param {boolean} check
   * @param {boolean} [auto=false]
   * @returns {Promise<{ text: string|null, changed: boolean, error?: string,
   *   unincluded?: boolean }>} `unincluded`: kept from before the lists it brings
   *   in were, and they couldn't be fetched
   */
  async listText(list, noted, check, auto = false) {
    const path = await this.listPath(list.url);
    const kept = await IOUtils.readUTF8(path).catch(/** @returns {null} */ () => null);
    const was = /** @type {ListNote} */ (
      noted[list.url] && typeof noted[list.url] === "object" ? noted[list.url] : { size: Number(noted[list.url]) || 0 }
    );
    noted[list.url] = was;
    // (One kept from before its version was noted: as it says.)
    if (kept !== null && was.version === undefined)
      Object.assign(was, { version: versionOf(kept), updatedAt: updatedOf(kept, was.modified) });
    // (One kept from before the lists it brings in were, is fetched again.)
    const unincluded = kept !== null && was.includes === undefined && /^!#include\s/m.test(kept);
    if (kept !== null && !check && !unincluded) return { text: kept, changed: false };
    if (auto && kept !== null && !unincluded && was.error && Date.now() - (was.failedAt ?? 0) < RETRY)
      return { text: kept, changed: false, error: was.error };
    try {
      // (Only if it's changed: unless it brings in others, which change by themselves.)
      const got = await anonymousText(list.url, kept !== null && !unincluded && !was.includes ? was : null);
      was.checkedAt = Date.now();
      delete was.error;
      delete was.failedAt;
      if (got.unchanged) return { text: kept, changed: false };
      let why = list.added
        ? notAList(got.text)
        : looksLikeList(got.text, was.size)
          ? null
          : lazy.L10n.t("settings-adblock-not-as-it-was");
      // (One of ours come much smaller or bigger, but a list still, every
      // time for RESIZED_AFTER: that's what it is now.)
      if (why && !list.added && LIST_HEADER.test(got.text.slice(0, 200)) && got.text.length <= MOST_ADDED_LIST) {
        was.resizedSince ??= Date.now();
        if (Date.now() - was.resizedSince >= RESIZED_AFTER) why = null;
      }
      if (why) throw new Said(why);
      delete was.resizedSince;
      const { text, includes } = await withIncludes(list.url, got.text);
      if (!list.added && text.length < MIN_LIST) throw new Said(lazy.L10n.t("settings-adblock-not-as-it-was"));
      // (Changed if its filters have: not only the date or version in its comments.)
      const sha = (
        await sha256Hex(
          text
            .split("\n")
            .filter((line) => !/^\s*[![]/.test(line))
            .join("\n"),
        )
      ).slice(0, 16);
      Object.assign(was, {
        size: got.text.length,
        includes,
        etag: got.etag,
        modified: got.modified,
        rules: ruleCount(text),
        title: titleOf(got.text),
        version: versionOf(got.text),
        updatedAt: updatedOf(got.text, got.modified),
      });
      if (sha === was.sha && kept !== null && !unincluded) return { text: kept, changed: false };
      was.sha = sha;
      was.changedAt = Date.now();
      await IOUtils.makeDirectory(PathUtils.parent(path), { ignoreExisting: true, createAncestors: true });
      await IOUtils.writeUTF8(path, text);
      return { text, changed: true };
    } catch (error) {
      was.error = saidOf(error);
      was.failedAt = Date.now();
      if (!unincluded) return { text: kept, changed: false, error: was.error };
      // (Kept from before: the lists it brings in as they were kept apart
      // then, if they still are; those kept aren't let go meanwhile.)
      const spliced = await withIncludes(list.url, kept, async (href) => ({
        text: await IOUtils.readUTF8(await this.listPath(href)),
      })).catch(/** @returns {null} */ () => null);
      return { text: spliced?.text ?? kept, changed: false, error: was.error, unincluded: true };
    }
  },
};
