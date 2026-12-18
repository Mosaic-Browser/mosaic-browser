// @ts-check
/**
 * @file
 * Shields: a filter list's text, read. Whether it looks like a list at all, or
 * why not; what it says of itself (its title, its version, when it was last
 * changed) and how many filters it has; and as it goes into the engines
 * (prepare): without the lines an `!#if` leaves out here, without what could
 * make pages send something somewhere or run uBlock Origin's "trusted"
 * scriptlets (in a list that isn't its own: which scriptlets those are,
 * noteScriptlets), and with its filters naming pop-ups apart, for the engine of
 * their own. What's checked is each line as the engine will read it
 * (linesAsRead), and which scriptlet one runs is asked of the engine's own
 * parser (scriptletOf): nothing here reads a filter another way than it does.
 */

import { LIST_HEADER, MIN_LIST, MOST_ADDED_LIST } from "./common.sys.mjs";

const { parseFilter } = ChromeUtils.importESModule("chrome://mosaic/content/modules/vendor/ghostery.sys.mjs");

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
});

// What uBlock Origin's `!#if` lines ask of the browser, as it'd answer in
// Firefox on a computer (Ghostery's engine can't run :has-text() in HTML,
// cap_html_filtering, nor look names up, cap_ipaddress): the rest are false.
const UBO_ENV = new Set(["ext_ublock", "env_firefox", "cap_user_stylesheet"]);
// "Trusted" scriptlets only from uBlock Origin's own lists (TRUSTED_LISTS:
// common.sys.mjs), as uBlock Origin does.
const TRUSTED_SCRIPTLET = /\+js\(\s*trusted-/i;
// Which scriptlets those are goes by the name the engine looks up, aliases
// too (trusted-replace-node-text is also rpnt and replace-node-text: the
// prefix alone let a list run it), from the pinned resources' own
// requiresTrust (noteScriptlets); and a name they don't have is refused.
// Until they've been read, every scriptlet from other lists is.
/** @type {{ known: Set<string>, trusted: Set<string> }|null} */
let scriptlets = null; // { known: Set, trusted: Set } of names, lower case, without ".js"
/**
 * A scriptlet's name as it's looked up: without the quotes around it or its
 * ".js", lower case ('' for none).
 *
 * @param {string|undefined} name as a list or the resources write it
 * @returns {string}
 */
const scriptletKey = (name) =>
  String(name ?? "")
    .trim()
    .replace(/^(["'])(.*)\1$/, "$2")
    .replace(/\.js$/i, "")
    .toLowerCase();
/**
 * The scriptlets' names noted from the pinned resources (`resourcesText`):
 * every name there is, aliases too, and those that need trust (`scriptlets`).
 * Left as it was if they can't be read or name none.
 *
 * @param {string} resourcesText resources.json, as it came
 */
export function noteScriptlets(resourcesText) {
  try {
    /** @type {Set<string>} */
    const known = new Set();
    /** @type {Set<string>} */
    const trusted = new Set();
    for (const scriptlet of JSON.parse(resourcesText).scriptlets ?? []) {
      for (const name of [scriptlet.name, ...(scriptlet.aliases ?? [])]) {
        const key = scriptletKey(name);
        if (!key) continue;
        known.add(key);
        if (scriptlet.requiresTrust) trusted.add(key);
      }
    }
    if (known.size) scriptlets = { known, trusted };
  } catch {}
}
/**
 * How Ghostery's engine reads `line`, if it takes it for a scriptlet filter:
 * the scriptlet's name (as scriptletKey; '' if it names none, or the engine
 * couldn't say) and whether it's an exception (#@#+js(...), which only stops
 * one). Null for any other line. (Asked of the engine's own parser. Worked
 * out here beside it, a line was read otherwise: "+js(" among a filter's
 * sites hid the scriptlet that followed, and a list ran a trusted one.
 * Security audit of 2026-12-04.)
 *
 * @param {string} line a filter, as the engine has it (linesAsRead)
 * @returns {{ name: string, exception: boolean }|null}
 */
function scriptletOf(line) {
  if (!line.includes("+js(")) return null;
  try {
    const filter = parseFilter(line);
    if (!filter?.isScriptInject?.()) return null;
    return { name: scriptletKey(filter.parseScript()?.name), exception: filter.isUnhide() };
  } catch {
    return { name: "", exception: false };
  }
}
/**
 * Whether a list that isn't uBlock Origin's own may run scriptlet `name`.
 *
 * @param {string} name as scriptletKey gives it
 * @returns {boolean} false until the resources have been read
 */
const scriptletAllowed = (name) => Boolean(scriptlets && scriptlets.known.has(name) && !scriptlets.trusted.has(name));
// And, from other lists (and the user's own filters), nothing that could
// make pages send something somewhere, as uBlock Origin refuses them too:
// styles that load an address (url() and the like) or go outside their own
// rule, and $csp asking for reports. (Ghostery's engine, built in a worker,
// can't check selectors are CSS.)
const STYLE_LOADS = /\b(?:url|image|image-set|cross-fade)\s*\(|@import/i;
const SELECTOR_ESCAPES = /[{};]/;
const STYLE_ESCAPES = /[{}@\\]|\/\*/;
const CSP_REPORTS = /\$.*\bcsp=.*report-(?:uri|to)/i; // (read past a comma too: dropping one too many is safe)
// Request types a network filter's options name (uBlock Origin's names
// and Ghostery's), and a line that's a cosmetic filter, not a network one.
const TYPE_OPTIONS = new Set([
  "all",
  "image",
  "media",
  "object",
  "object-subrequest",
  "other",
  "ping",
  "beacon",
  "script",
  "css",
  "stylesheet",
  "frame",
  "subdocument",
  "xhr",
  "xmlhttprequest",
  "websocket",
  "font",
  "doc",
  "document",
  "popup",
  "popunder",
  "inline-script",
  "inline-font",
]);
const COSMETIC_FILTER = /#@?[$%?]{0,2}#/;
const SHRINK_LIMIT = 0.5;
const GROW_LIMIT = 4; // a list this many times its last size (or more) isn't taken either: not what it was

/**
 * AdGuard Tracking Protection's `text` without its sites' aliases for
 * trackers and its mail trackers (TRACKING_PROTECTION); as it is if it
 * isn't laid out as that expects.
 *
 * @param {string} text
 * @returns {string}
 */
export function withoutCnameAliases(text) {
  const lines = text.split("\n");
  const start = lines.findIndex((l) => l.startsWith("! SECTION: CNAME disguised tracking networks"));
  const end = lines.findIndex((l) => l.startsWith("! !SECTION: CNAME disguised tracking networks"));
  const mailStart = lines.findIndex((l) => l.includes("CNAME mail trackers"));
  const mailEnd = lines.findIndex((l, i) => i > mailStart && l.includes("General (unsorted) url blocking"));
  if (start < 0 || end <= start || mailStart <= end || mailEnd <= mailStart) return text;
  /** @type {string[]} */
  const kept = [];
  let aliases = false;
  lines.forEach((line, i) => {
    const rule = line.trim() && !line.startsWith("!");
    if (i > start && i < end) {
      if (/disguised (trackers|advertising networks)/.test(line)) aliases = false;
      if (line.startsWith("! Company name:")) aliases = true;
      if (aliases && rule) return;
    }
    if (i > mailStart && i < mailEnd && rule) return;
    kept.push(line);
  });
  return kept.join("\n");
}

/**
 * (One that brings in others, `!#include`, can be small by itself, RU
 * AdList's: it's held to MIN_LIST once they're in, listText.)
 *
 * @param {string} text what came for one of our lists
 * @param {number} before its length the last time it was taken; 0 or none: any
 *   size will do
 * @returns {boolean} whether it's a filter list, and about the size it was
 */
export function looksLikeList(text, before) {
  if (
    text.length > MOST_ADDED_LIST ||
    text.length < (/^!#include\s/m.test(text) ? 0 : MIN_LIST) ||
    !LIST_HEADER.test(text.slice(0, 200))
  )
    return false;
  return !(Number(before) > 0) || (text.length >= before * SHRINK_LIMIT && text.length < before * GROW_LIMIT);
}

/**
 * Why a list the user's added isn't one (a web page, say, or nothing in
 * it), or null if it is.
 *
 * @param {string} text what came from its address
 * @returns {string|null} in the interface's language
 */
export function notAList(text) {
  if (text.length > MOST_ADDED_LIST) return lazy.L10n.t("settings-adblock-too-big");
  if (/^\s*</.test(text)) return lazy.L10n.t("settings-adblock-web-page");
  if (!ruleCount(text)) return lazy.L10n.t("settings-adblock-no-filters");
  return null;
}

/**
 * Its filters, not counting blank lines and comments ("! ...", "[Adblock
 * Plus]", a hosts file's "# ..."; not "##.ad", which hides).
 *
 * @param {string} text a list's, or the user's filters
 * @returns {number}
 */
export function ruleCount(text) {
  let count = 0;
  for (const line of text.split("\n")) {
    const t = line.trim();
    if (t && !t.startsWith("!") && !t.startsWith("[") && (!t.startsWith("#") || /^#[@?$%]*#/.test(t))) count++;
  }
  return count;
}

/**
 * A list's name, as it says it ("! Title: ..."), if it does.
 *
 * @param {string} text
 * @returns {string} '' if it doesn't; 120 characters at most
 */
export function titleOf(text) {
  return /^\s*!\s*Title:\s*(.+)$/im.exec(text.slice(0, 4000))?.[1].trim().slice(0, 120) ?? "";
}

/**
 * Its version ("! Version: ..."), if it says.
 *
 * @param {string} text
 * @returns {string} '' if it doesn't; 40 characters at most
 */
export function versionOf(text) {
  return /^\s*!\s*Version:\s*(.+)$/im.exec(text.slice(0, 4000))?.[1].trim().slice(0, 40) ?? "";
}

/**
 * When it says it was last changed ("! Last modified:", "! TimeUpdated:",
 * "! Updated:"), ms since 1970; or 0 (none, or not a date: uBlock Origin's
 * "%timestamp%"). Also a server's Last-Modified (`header`).
 *
 * @param {string} text
 * @param {string} [header=""] used if the list itself doesn't say
 * @returns {number}
 */
export function updatedOf(text, header = "") {
  const said = /^\s*!\s*(?:Last modified|TimeUpdated|Updated):\s*(.+)$/im.exec(text.slice(0, 4000))?.[1].trim() ?? "";
  for (const date of [said, String(header ?? "")]) {
    // (2026-11-06 22:25 UTC, and 07 Nov 2026 17:23 UTC+7, as dates can be read.)
    const form = date
      .replace(/^(\d{4}-\d\d-\d\d) (\d\d:\d\d(?::\d\d)?) UTC$/i, "$1T$2Z")
      .replace(/ UTC([+-])(\d{1,2})$/i, (_, sign, hours) => ` GMT${sign}${hours.padStart(2, "0")}00`);
    const at = Date.parse(form);
    if (Number.isFinite(at) && at > 0 && at < Date.now() + 24 * 60 * 60 * 1000) return at;
  }
  return 0;
}

/**
 * Whether a `!#if` line's condition (env_mobile, !ext_ubol, (a || b) && c)
 * holds here (UBO_ENV).
 *
 * @param {string} condition what follows `!#if`
 * @returns {boolean}
 */
function holds(condition) {
  const tokens = condition.match(/!|&&|\|\||\(|\)|[\w-]+/g) ?? [];
  let at = 0;
  /** @type {() => boolean} */
  const one = () => {
    const token = tokens[at++];
    if (token === "!") return !one();
    if (token === "(") {
      const value = either();
      at++; // (its ")")
      return value;
    }
    return UBO_ENV.has(token);
  };
  /** @type {() => boolean} */
  const both = () => {
    let value = one();
    while (tokens[at] === "&&") {
      at++;
      value = one() && value;
    }
    return value;
  };
  /** @type {() => boolean} */
  const either = () => {
    let value = both();
    while (tokens[at] === "||") {
      at++;
      value = both() || value;
    }
    return value;
  };
  return either();
}

/**
 * `text`'s lines, without those in a `!#if` (or its `!#else`) that doesn't
 * hold here, as uBlock Origin leaves them out; nor the `!#if` lines
 * themselves.
 *
 * @param {string} text
 * @returns {Generator<string>} each line kept, in order
 */
export function* linesHere(text) {
  /** @type {boolean[]} */
  const branches = []; // (whether each `!#if` around the line holds)
  for (const line of text.split("\n")) {
    const directive = /^!#(if|else|endif)\b(.*)$/.exec(line.trim());
    if (directive?.[1] === "if") branches.push(holds(directive[2]));
    else if (directive?.[1] === "else") branches.push(!branches.pop());
    else if (directive?.[1] === "endif") branches.pop();
    else if (!branches.includes(false)) yield line;
  }
}

/**
 * `lines` as Ghostery's engine reads them (its parseFilters, kept to here
 * line for line): one ending " \" goes on with the next, if that begins
 * with exactly four spaces, and so on (uBlock Origin's line continuation);
 * and none begins or ends with a space. What comes back is read by the
 * engine a line at a time, with nothing left for it to join: no line
 * begins with a space, nor ends " \". (Checked a piece at a time, a filter
 * written over several lines passed every check here, and was whole again
 * in the engine. Security audit of 2026-12-04.)
 *
 * @param {string[]} lines
 * @returns {string[]}
 */
export function linesAsRead(lines) {
  const read = [];
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trimStart();
    while (i < lines.length - 1 && line.length > 2 && line.endsWith(" \\")) {
      line = line.slice(0, -2);
      const next = lines[i + 1];
      if (!/^ {4}[^ ]/.test(next)) break;
      line += next.slice(4);
      i++;
    }
    // (One still ending so, the last line's or one with nothing to go on
    // with: the engine would drop the " \" as it read ours.)
    for (let was = null; was !== line;) {
      was = line;
      line = line.trimEnd();
      if (line.endsWith(" \\")) line = line.slice(0, -2);
    }
    read.push(line);
  }
  return read;
}

/**
 * Whether `line` (a filter) is one that could make pages send something
 * somewhere (STYLE_LOADS and the rest): taken out of lists that aren't
 * uBlock Origin's own. (A procedural filter's selector isn't put in styles,
 * but one with a { in it, in a regular expression, goes too: it can't be
 * told apart here.)
 *
 * @param {string} line
 * @returns {boolean}
 */
function leaks(line) {
  // (Its options as the engine reads them: a backslash keeps the character
  // after it, so "report\-uri" is report-uri, and "\," ends nothing. Asked
  // of every line: one that looks like a cosmetic filter here, "##" after
  // its options, is a network one to the engine if it begins as one.)
  if (CSP_REPORTS.test(line.replace(/\\(.)/g, "$1"))) return true;
  const sharp = COSMETIC_FILTER.exec(line);
  if (!sharp) return false;
  const body = line.slice(sharp.index + sharp[0].length);
  // (Exceptions, scriptlets and HTML filters aren't styles.)
  if (sharp[0].includes("@") || body.startsWith("+js(") || body.startsWith("^")) return false;
  if (STYLE_LOADS.test(body)) return true;
  const at = body.indexOf(":style(");
  // (In a selector's quoted values, `;` and the like are only text: [style="a:1;b:2"].)
  const selector = (at === -1 ? body : body.slice(0, at)).replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '""');
  return SELECTOR_ESCAPES.test(selector) || (at !== -1 && STYLE_ESCAPES.test(body.slice(at + 7)));
}

/**
 * A list's text as it goes into the engines (`main`, the lists' own;
 * `popups`, the pop-ups'): uBlock Origin's "trusted" scriptlets taken out,
 * but where uBlock Origin itself would run them (`trusted`: one of its own
 * lists, and then only for named sites), and filters that could leak
 * (leaks) taken out of the rest; scriptlets' arguments kept from ending
 * the string they're put in (withArgumentsKept); its filters naming pop-ups
 * split (popupFilter); and those for other browsers left out (linesHere).
 * Each line is checked as the engine will read it (linesAsRead), and goes
 * to it so.
 *
 * @param {string} text
 * @param {boolean} trusted
 * @returns {{ main: string, popups: string }}
 */
export function prepare(text, trusted) {
  const main = [];
  const popups = [];
  for (let line of linesAsRead([...linesHere(text)])) {
    if (TRUSTED_SCRIPTLET.test(line) && !(trusted && !/^\s*#[@?]?#/.test(line))) continue;
    if (!trusted && leaks(line)) continue;
    const scriptlet = scriptletOf(line);
    if (!trusted && scriptlet && !scriptlet.exception && !scriptletAllowed(scriptlet.name)) continue;
    if (scriptlet) line = withArgumentsKept(line);
    else if (line.includes("popup")) {
      const split = popupFilter(line);
      if (split) {
        if (split.main !== null) main.push(split.main);
        if (split.popup !== null) popups.push(split.popup);
        continue;
      }
    }
    if (line.includes("removeparam")) line = removeparamOnPages(line);
    main.push(line);
  }
  return { main: main.join("\n"), popups: popups.join("\n") };
}

/** @type {Record<string, string>} */
const ARGUMENT_CODES = { "%": "%25", "`": "%60", $: "%24" };

/**
 * A scriptlet filter (`line`) whose arguments can't end the string they're
 * kept in. They go into the injected script inside a template literal, put
 * there by a text replacement, and are decoded in the page: a backtick
 * would end the literal, and a "$" is read by the replacement as a pattern
 * (one stands for the script after it, backticks and all), so both go in
 * encoded, as does "%", to come out as written. (The engine's replacement
 * no longer reads patterns either: scripts/vendor.js, ENGINE_FIX.)
 *
 * @param {string} line as the engine reads it: its sites, "##" or "#@#",
 *   "+js(...)"
 * @returns {string}
 */
function withArgumentsKept(line) {
  const at = line.indexOf("#");
  return line.slice(0, at) + line.slice(at).replace(/[%`$]/g, (character) => ARGUMENT_CODES[character]);
}

/**
 * A $removeparam filter (`line`) that names no request type, for pages
 * alone ($document), as AdGuard's lists mean it: Ghostery's engine would
 * take its parameters off everything a page fetches too, and a site's own
 * signed addresses then fail (Facebook's videos, without _nc_cat). An
 * exception, one naming types, and any other line come back as they are.
 *
 * @param {string} line
 * @returns {string}
 */
function removeparamOnPages(line) {
  if (line.startsWith("@@") || line.startsWith("!") || COSMETIC_FILTER.test(line)) return line;
  for (let at = line.indexOf("$"); at !== -1; at = line.indexOf("$", at + 1)) {
    const options = line.slice(at + 1).split(",");
    if (!/^~?[\w-]+(=|$)/.test(options[0]) || !options.some((option) => /^removeparam(=|$)/.test(option))) continue;
    if (options.some((option) => TYPE_OPTIONS.has(option.replace(/^~/, "").split("=")[0]))) return line;
    return `${line},document`;
  }
  return line;
}

/**
 * A network filter naming pop-ups (`line`: $popup, or ~popup), as
 * Ghostery's engine, which has no such type and would leave it out, can
 * take it: `main`, the filter for whatever else it names (null if it names
 * nothing else; ~popup, everything but pop-ups, is everything there), and
 * `popup`, the filter for pop-ups as one for any other request ($other,
 * whose source page counts for $third-party, where a page's doesn't), for
 * the pop-ups' engine (null if it isn't for them). Null for any other line.
 *
 * @param {string} line
 * @returns {{ main: string|null, popup: string|null }|null}
 */
function popupFilter(line) {
  if (COSMETIC_FILTER.test(line)) return null;
  const at = line.lastIndexOf("$");
  if (at === -1) return null;
  const options = line.slice(at + 1).split(",");
  if (
    !options.every((option) => /^~?[\w-]+(=|$)/.test(option)) ||
    !options.some((option) => option === "popup" || option === "~popup")
  )
    return null;
  const pattern = line.slice(0, at);
  const rest = options.filter((option) => option !== "popup" && option !== "~popup");
  const forPopups = options.includes("popup");
  const main =
    forPopups && !rest.some((option) => TYPE_OPTIONS.has(option))
      ? null
      : rest.length
        ? `${pattern}$${rest.join(",")}`
        : pattern;
  const popup = forPopups
    ? `${pattern}$${[...rest.filter((option) => !TYPE_OPTIONS.has(option.replace(/^~/, ""))), "other"].join(",")}`
    : null;
  return { main, popup };
}
