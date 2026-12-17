// @ts-check
/**
 * @file
 * A promise given a time limit (withTimeout). One of the core modules, for what
 * the browser fetches for itself. Nothing imports it at present.
 */

import { setTimeout, clearTimeout } from "resource://gre/modules/Timer.sys.mjs";
/**
 * What a promise gives, or (after `ms`) an error saying it took too long: for
 * what the browser fetches for itself (lists, signatures), which mustn't
 * wait for ever on a server that never answers.
 *
 * @param {Promise<*>} promise
 * @param {number} ms
 * @returns {Promise<*>} rejects with an Error ("timed out") after `ms`
 */
function withTimeout(promise, ms) {
  /** @type {*} */
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error("timed out")), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

export { withTimeout };
