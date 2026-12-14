/**
 * @file
 * How guessable a password is (Strength.sys.mjs asks): zxcvbn-ts, with its
 * lists of common passwords, English words and names, and keyboard layouts
 * (vendor/zxcvbn-*.js), loaded here once, off the main thread.
 */
/* eslint-env worker */
/* global zxcvbnts */
importScripts(
  "resource://mosaic/modules/vendor/zxcvbn-core.js",
  "resource://mosaic/modules/vendor/zxcvbn-common.js",
  "resource://mosaic/modules/vendor/zxcvbn-en.js",
);

const common = zxcvbnts["language-common"];
const en = zxcvbnts["language-en"];
/**
 * (Its warnings and suggestions answered as their keys, said in the
 * interface's language by Strength.sys.mjs.)
 *
 * @param {Record<string, string>} said zxcvbn's own words for each, by key
 * @returns {Record<string, string>} each key as its own value
 */
const keys = (said) => Object.fromEntries(Object.keys(said).map((key) => [key, key]));
const zxcvbn = new zxcvbnts.core.ZxcvbnFactory({
  translations: {
    ...en.translations,
    warnings: keys(en.translations.warnings),
    suggestions: keys(en.translations.suggestions),
  },
  graphs: common.adjacencyGraphs,
  dictionary: { ...common.dictionary, ...en.dictionary },
  // (Near misses of what's listed too: "passw0rd1". Up to 3 changes off,
  // not zxcvbn's 2: 4.3.0 stopped widening it for longer passwords, which
  // let "Tr0ub4dor&3" through as strong. It only ever finds more, so a
  // password's estimate can only drop.)
  useLevenshteinDistance: true,
  levenshteinThreshold: 3,
});

/**
 * A password to estimate, from Strength.sys.mjs: answered with { id, score,
 * guessesLog10, warning, suggestions } (the warning and suggestions as zxcvbn's
 * keys), or with { id, error } if it couldn't be.
 *
 * @param {MessageEvent} message
 * @param {object} message.data
 * @param {number} message.data.id sent back with the answer
 * @param {string} message.data.password
 * @param {string[]} [message.data.userInputs] words of the user's own,
 *   guessable too
 */
onmessage = ({ data: { id, password, userInputs } }) => {
  try {
    const result = zxcvbn.check(String(password), userInputs ?? []);
    postMessage({
      id,
      score: result.score,
      guessesLog10: result.guessesLog10,
      warning: result.feedback.warning ?? "",
      suggestions: result.feedback.suggestions ?? [],
    });
  } catch (error) {
    postMessage({ id, error: String(error?.message ?? error) });
  }
};
