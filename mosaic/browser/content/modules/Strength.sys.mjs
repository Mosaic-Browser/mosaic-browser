// @ts-check
/**
 * @file
 * How strong a primary password is, and whether it's strong enough to lock
 * the vault with: zxcvbn-ts's estimate (strength-worker.js) of how many
 * guesses it takes, from what people actually choose (common passwords,
 * words, names, keyboard runs, dates, repeats, l33t), not from how many
 * kinds of character it has. Only the strongest of its scores will do: at
 * least 10^10 guesses, each costing an attacker Argon2id's 64 MB.
 */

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

const MIN_LENGTH = 10; // characters, whatever its score
const GOOD = 4; // zxcvbn's score (0 to 4) a primary password needs
const IDLE_FOR = 30 * 1000; // ms the worker's kept, unasked, before it's let go of (its lists take memory)
// What an attacker would try first, beside the lists: this browser's names,
// and the Windows account's.
const OURS = ["mosaic", "firefox", "mozilla", "password", "primary", "vault"];
// zxcvbn's warnings and suggestions (their keys), as passwords.ftl says
// them; any other, said in general (passwords-strength-guessable, -help).
/** @type {Record<string, string>} */
const WARNINGS = {
  straightRow: "passwords-strength-warn-keyboard",
  keyPattern: "passwords-strength-warn-keyboard",
  simpleRepeat: "passwords-strength-warn-repeat",
  extendedRepeat: "passwords-strength-warn-repeat",
  sequences: "passwords-strength-warn-sequence",
  recentYears: "passwords-strength-warn-dates",
  dates: "passwords-strength-warn-dates",
  topTen: "passwords-strength-warn-common",
  topHundred: "passwords-strength-warn-common",
  common: "passwords-strength-warn-common",
  similarToCommon: "passwords-strength-warn-common",
  pwned: "passwords-strength-warn-common",
  wordByItself: "passwords-strength-warn-word",
  namesByThemselves: "passwords-strength-warn-word",
  commonNames: "passwords-strength-warn-word",
  userInputs: "passwords-strength-warn-personal",
};
/** @type {Record<string, string>} */
const SUGGESTIONS = {
  l33t: "passwords-strength-tip-l33t",
  reverseWords: "passwords-strength-tip-reversed",
  allUppercase: "passwords-strength-tip-capitals",
  capitalization: "passwords-strength-tip-capitals",
  dates: "passwords-strength-tip-dates",
  recentYears: "passwords-strength-tip-dates",
  associatedYears: "passwords-strength-tip-dates",
  sequences: "passwords-strength-tip-repeats",
  repeated: "passwords-strength-tip-repeats",
  longerKeyboardPattern: "passwords-strength-tip-keyboard",
};

let worker = /** @type {ChromeWorker|null} */ (null);
let nextAsk = 1;
let idleTimer = /** @type {number|null} */ (null);
const asked = new Map();

/**
 * zxcvbn's estimate of `password`, asked of the worker (started if it isn't
 * running): its score (0 to 4), its warning and its suggestions (zxcvbn's
 * keys). `userInputs` are tried first, beside its lists.
 *
 * @param {string} password
 * @param {string[]} userInputs words an attacker would try first
 * @returns {Promise<{ id: number, score: number, guessesLog10: number, warning:
 *   string, suggestions: string[] }>} rejected if the worker fails
 */
function estimate(password, userInputs) {
  lazy.clearTimeout(idleTimer);
  if (!worker) {
    worker = new ChromeWorker("resource://mosaic/modules/strength-worker.js");
    worker.onmessage = (/** @type {MessageEvent} */ { data }) => {
      const ask = asked.get(data.id);
      asked.delete(data.id);
      if (data.error) ask?.reject(new Error(data.error));
      else ask?.resolve(data);
      letGoSoon();
    };
    worker.onerror = (event) => {
      for (const ask of asked.values()) ask.reject(new Error(event.message));
      asked.clear();
      worker = null;
    };
  }
  const id = nextAsk++;
  return new Promise((resolve, reject) => {
    asked.set(id, { resolve, reject });
    worker.postMessage({ id, password, userInputs });
  });
}

/** (Nothing asked for a while: the worker and its lists let go of.) */
function letGoSoon() {
  lazy.clearTimeout(idleTimer);
  if (asked.size) return;
  idleTimer = lazy.setTimeout(() => {
    if (asked.size) return;
    worker?.terminate();
    worker = null;
  }, IDLE_FOR);
}

/**
 * A primary password's strength, and the least length it may have
 * (`MIN_LENGTH`): what the window's passwords ask of one typed.
 */
export const Strength = {
  MIN_LENGTH,

  /**
   * `password`'s strength: its score (0 to 4), whether it's good enough,
   * and, if not, what's wrong and what would help, said.
   *
   * @param {string} password
   * @returns {Promise<{ score: number, good: boolean, said: string }>} said: ""
   *   if it's good (or empty)
   */
  async check(password) {
    const text = String(password ?? "");
    if (!text) return { score: 0, good: false, said: "" };
    const userInputs = [...OURS, Services.env.get("USERNAME"), Services.env.get("COMPUTERNAME")].filter(Boolean);
    const result = await estimate(text, userInputs);
    const good = result.score >= GOOD && text.length >= MIN_LENGTH;
    let said = "";
    if (!good) {
      const why =
        text.length < MIN_LENGTH
          ? lazy.L10n.t("passwords-strength-short", { count: MIN_LENGTH })
          : lazy.L10n.t(WARNINGS[result.warning] ?? "passwords-strength-guessable");
      const tip = result.suggestions.map((key) => SUGGESTIONS[key]).find(Boolean);
      const help = lazy.L10n.t(tip ?? "passwords-strength-help");
      said = lazy.L10n.t("passwords-strength-said", { why, help });
    }
    return { score: text.length < MIN_LENGTH ? Math.min(result.score, 1) : result.score, good, said };
  },
};
