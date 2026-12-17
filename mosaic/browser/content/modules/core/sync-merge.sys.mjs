/**
 * @file
 * How several computers' copies of the same records become one (Sync.sys.mjs):
 * which of two versions of a record is kept, a computer's records merged with
 * the others', a change made here noted, and records that are the same thing
 * under two ids found. One of the core modules: nothing of the browser's in
 * it, only the rules.
 *
 * Each record has an entry: how many times it's been changed (`n`), by which
 * computer last (`by`), when (`at`), a hash of what's in it (`hash`, "" once
 * it's deleted) and what's in it (`value`, null once it's deleted). A computer
 * that changes a record counts one up from the count it has, which is the
 * highest it has seen: so the higher count is the change made knowing of the
 * other, and it's kept, whatever either computer's clock says. Clocks only
 * choose between two changes made the same number of changes in, neither
 * computer having seen the other's; and there a record still there is kept
 * over its deletion.
 *
 * A deleted record's entry stays, so that it isn't brought back by a computer
 * that hasn't heard.
 */

/**
 * @typedef {object} Entry what's known of one record
 * @property {number} n how many times it's been changed (1 or more)
 * @property {string} by the computer that changed it last
 * @property {number} at when (ms): only to choose between two changes neither
 *   computer had seen the other's
 * @property {string} hash of what's in it; "": it's deleted
 * @property {*} [value] what's in it; null: it's deleted
 */

const MOST = 2 ** 40; // (a count or a time past this isn't one)

/**
 * Whether `entry` is one: a count, a computer, a time and a hash, each what
 * it should be. (What another computer wrote is read before it's believed.)
 *
 * @param {*} entry
 * @returns {boolean}
 */
export function isEntry(entry) {
  return (
    Boolean(entry) &&
    typeof entry === "object" &&
    Number.isInteger(entry.n) &&
    entry.n >= 1 &&
    entry.n < MOST &&
    typeof entry.by === "string" &&
    entry.by.length > 0 &&
    entry.by.length <= 64 &&
    Number.isFinite(entry.at) &&
    entry.at >= 0 &&
    typeof entry.hash === "string"
  );
}

/**
 * Whether two entries are the same version of a record: the same count, by
 * the same computer, of the same contents.
 *
 * @param {Entry|undefined} a
 * @param {Entry|undefined} b
 * @returns {boolean}
 */
export function same(a, b) {
  if (!a || !b) return !a && !b;
  return a.n === b.n && a.by === b.by && a.hash === b.hash;
}

/**
 * Whether `a` is kept over `b`: the one changed more times; of two changed
 * as many times, with the same in them, the first computer's by name (either
 * would do: every computer must choose the same); with different things in
 * them, the one that's still there over a deletion, then the later by the
 * clock, then the first computer's by name.
 *
 * @param {Entry|undefined} a
 * @param {Entry|undefined} b
 * @returns {boolean} false if they're the same version
 */
export function wins(a, b) {
  if (!a) return false;
  if (!b) return true;
  if (a.n !== b.n) return a.n > b.n;
  if (a.hash === b.hash) return a.by < b.by;
  if (!a.hash !== !b.hash) return Boolean(a.hash);
  if (a.at !== b.at) return a.at > b.at;
  if (a.by !== b.by) return a.by < b.by;
  return a.hash < b.hash;
}

/**
 * This computer's records with the others' merged in: for each record, the
 * version that's kept (wins), wherever it is.
 *
 * @param {Map<string, Entry>} local this computer's entries, by record id
 * @param {Iterable<Map<string, Entry>>} others each other computer's
 * @returns {{ state: Map<string, Entry>, taken: Map<string, Entry> }} state:
 *   every record's entry now; taken: those that are another computer's
 *   version, to be put in place here
 */
export function merge(local, others) {
  const state = new Map(local);
  const taken = new Map();
  for (const other of others) {
    for (const [id, entry] of other) {
      if (!isEntry(entry) || !wins(entry, state.get(id))) continue;
      state.set(id, entry);
      taken.set(id, entry);
    }
  }
  return { state, taken };
}

/**
 * A record as it is here now, noted: its entry, counted one up if what's in
 * it isn't what its entry says (it's been changed here, or deleted, or it's
 * new), or as it was.
 *
 * @param {Entry|undefined} entry what was known of it
 * @param {string} hash of what's in it now; "": it isn't here
 * @param {string} device this computer
 * @param {number} now ms
 * @returns {Entry|undefined} without a value; undefined: never here, and not now
 */
export function noted(entry, hash, device, now) {
  if (!entry) return hash ? { n: 1, by: device, at: now, hash } : undefined;
  if (entry.hash === hash) return entry;
  return { n: entry.n + 1, by: device, at: now, hash };
}

/**
 * Records that are the same thing under two ids (a sign-in for the same site
 * and username, saved on each computer before they were synced): for each
 * such set, the one to keep, and the rest.
 *
 * @param {Iterable<[string, *]>} records each one's id and what's in it
 * @param {(id: string, value: *) => string|null} keyOf what makes two the same
 *   thing; null: nothing does
 * @param {(value: *) => number} rank the higher is kept (the password changed
 *   last); of the same rank, the first id
 * @returns {Map<string, string>} each one not kept -> the one kept in its place
 */
export function duplicates(records, keyOf, rank) {
  const sets = new Map();
  for (const [id, value] of records) {
    const key = keyOf(id, value);
    if (key === null || key === undefined) continue;
    if (!sets.has(key)) sets.set(key, []);
    sets.get(key).push([id, rank(value)]);
  }
  const out = new Map();
  for (const set of sets.values()) {
    if (set.length < 2) continue;
    set.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
    for (const [id] of set.slice(1)) out.set(id, set[0][0]);
  }
  return out;
}

/**
 * `value` as JSON that's the same however its keys were ordered, without the
 * keys in `leaveOut` (at its top): what a record's hash is made of.
 *
 * @param {*} value anything JSON can say
 * @param {Iterable<string>} [leaveOut=[]]
 * @returns {string}
 */
export function canonical(value, leaveOut = []) {
  const out = new Set(leaveOut);
  const write = (v, top) => {
    if (Array.isArray(v)) return `[${v.map((x) => write(x, false)).join(",")}]`;
    if (v && typeof v === "object") {
      const keys = Object.keys(v)
        .filter((key) => v[key] !== undefined && !(top && out.has(key)))
        .sort();
      return `{${keys.map((key) => `${JSON.stringify(key)}:${write(v[key], false)}`).join(",")}}`;
    }
    return JSON.stringify(v ?? null);
  };
  return write(value, true);
}
