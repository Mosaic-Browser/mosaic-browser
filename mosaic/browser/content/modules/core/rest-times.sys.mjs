// @ts-check
/**
 * @file
 * How long a tab out of sight waits before it hibernates, and before it
 * sleeps (Settings > Tabs; window/resting.mjs).
 * Each is kept as the user gave it, a number and a unit, so it's shown as
 * given (90 minutes stays 90 minutes).
 */
/** @typedef {{ value: number, unit: string }} RestTime unit: one of REST_UNITS */
/** @typedef {"hibernateAfter"|"sleepAfter"} RestKey */
/**
 * Our store, as far as this goes into it.
 *
 * @typedef {{ getSetting: (key: string, fallback?: *) => * }} Settings
 */

/** @type {Record<string, number>} ms */
const REST_UNITS = { seconds: 1000, minutes: 60 * 1000, hours: 60 * 60 * 1000 };
/** @type {Record<RestKey, RestTime>} */
const REST_DEFAULTS = {
  hibernateAfter: { value: 10, unit: "minutes" },
  sleepAfter: { value: 2, unit: "hours" },
};
const MAX_VALUE = 9999;
// How often tabs are looked at to rest: often enough for the shorter time
// (four times over it), but not more than once a second, nor less often
// than every half minute.
const CHECK_MIN = 1000; // ms
const CHECK_MAX = 30 * 1000; // ms

/**
 * `raw` as a time, { value, unit } (a whole number from 1 to MAX_VALUE, and
 * one of REST_UNITS); null if it isn't one.
 *
 * @param {*} raw
 * @returns {RestTime|null}
 */
function readRestTime(raw) {
  const value = raw?.value;
  if (!Number.isInteger(value) || value < 1 || value > MAX_VALUE) return null;
  if (typeof raw.unit !== "string" || !Object.hasOwn(REST_UNITS, raw.unit)) return null;
  return { value, unit: raw.unit };
}

/**
 * The time kept in `store` under `key`, as given; the default if there's none (or what's there isn't one).
 *
 * @param {Settings} store
 * @param {RestKey} key
 * @returns {RestTime}
 */
function restTime(store, key) {
  return readRestTime(store.getSetting(key, null)) ?? REST_DEFAULTS[key];
}

/**
 * The same, in ms.
 *
 * @param {Settings} store
 * @param {RestKey} key
 * @returns {number}
 */
function restMs(store, key) {
  const { value, unit } = restTime(store, key);
  return value * REST_UNITS[unit];
}

/**
 * How often to look for tabs to rest (ms), for the times in `store`.
 *
 * @param {Settings} store
 * @returns {number}
 */
function restCheckEvery(store) {
  const shorter = Math.min(restMs(store, "hibernateAfter"), restMs(store, "sleepAfter"));
  return Math.min(CHECK_MAX, Math.max(CHECK_MIN, Math.floor(shorter / 4)));
}

export { REST_UNITS, REST_DEFAULTS, readRestTime, restTime, restMs, restCheckEvery };
