/**
 * @file
 * Texts of the interface put into, changed in or taken out of the languages'
 * Fluent files (mosaic/browser/locales/<locale>/mosaic/*.ftl) in one go, for
 * the interface-text skill:
 *
 *   node .claude/skills/interface-text/put-text.js --show <id>...    entries as every language has them, whole
 *   node .claude/skills/interface-text/put-text.js <changes.json>
 *
 * The file is a list of changes, made in order:
 *   { file, id, after, texts }   added after the entry `after`: texts by locale, every one
 *   { file, id, texts }          replaced, in the locales given
 *   { file, id, remove: true }   taken out of every locale
 *
 * A text is its whole Fluent entry (`id = ...`, its attributes; a comment
 * above it, if any). Everything is checked before anything is written: all
 * the files change, or none. What the translations need beyond that is
 * npm run l10n's to check.
 */
const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("@fluent/syntax");

const LOCALES = path.join(__dirname, "..", "..", "..", "mosaic", "browser", "locales");
const locales = fs.readdirSync(LOCALES).sort();

/** The files as changed so far: path -> text. @type {Map<string, string>} */
const changed = new Map();

/**
 * A language's file, as it is or as changed so far.
 *
 * @param {string} locale
 * @param {string} file its name, without .ftl
 * @returns {{ at: string, text: string }}
 */
function read(locale, file) {
  const at = path.join(LOCALES, locale, "mosaic", `${file}.ftl`);
  if (!changed.has(at) && !fs.existsSync(at)) throw new Error(`${locale}: no ${file}.ftl`);
  return { at, text: changed.get(at) ?? fs.readFileSync(at, "utf8") };
}

/**
 * The message `id` in a Fluent text.
 *
 * @param {string} text
 * @param {string} id
 * @returns {any} its entry, with its place in the text (`span`); undefined if it isn't there
 */
const entryOf = (text, id) =>
  parse(text, { withSpans: true }).body.find((e) => e.type === "Message" && e.id.name === id);

/**
 * A text given, checked: one entry, `id`'s, that Fluent can read.
 *
 * @param {string} given
 * @param {string} id
 * @param {string} locale
 * @returns {{ text: string, commented: boolean }}
 */
function checked(given, id, locale) {
  const text = given.replaceAll("\r\n", "\n").trim();
  const { body } = parse(text, { withSpans: true });
  if (body.length !== 1 || body[0].type !== "Message" || body[0].id.name !== id)
    throw new Error(`${locale}: not one entry named ${id} that Fluent can read:\n${text}`);
  return { text, commented: Boolean(body[0].comment) };
}

/**
 * One change made, in `changed`.
 *
 * @param {{ file: string, id: string, after?: string, texts?: Record<string, string>, remove?: boolean }} change
 * @returns {string} what was done
 */
function make({ file, id, after, texts = {}, remove = false }) {
  const given = Object.keys(texts);
  const unknown = given.filter((l) => !locales.includes(l));
  if (unknown.length) throw new Error(`${id}: no such language: ${unknown.join(", ")}`);
  if (remove) {
    if (after || given.length) throw new Error(`${id}: remove, with nothing else`);
    for (const locale of locales) {
      const { at, text } = read(locale, file);
      const entry = entryOf(text, id);
      if (!entry) throw new Error(`${locale}: no ${id} in ${file}.ftl`);
      changed.set(at, text.slice(0, entry.span.start) + text.slice(entry.span.end).replace(/^\n/, ""));
    }
    return `${id}: taken out of ${locales.length} languages`;
  }
  if (!given.length) throw new Error(`${id}: no texts`);
  if (after) {
    const missing = locales.filter((l) => !given.includes(l));
    if (missing.length) throw new Error(`${id}: no text for ${missing.join(", ")}`);
  }
  for (const locale of given) {
    const { at, text } = read(locale, file);
    const fresh = checked(texts[locale], id, locale);
    const there = entryOf(text, id);
    if (after) {
      if (there) throw new Error(`${locale}: ${id} is there already`);
      const anchor = entryOf(text, after);
      if (!anchor) throw new Error(`${locale}: no ${after} in ${file}.ftl to put ${id} after`);
      changed.set(at, `${text.slice(0, anchor.span.end)}\n${fresh.text}${text.slice(anchor.span.end)}`);
    } else {
      if (!there) throw new Error(`${locale}: no ${id} in ${file}.ftl (to add it, say what it's after)`);
      const from = fresh.commented ? there.span.start : there.id.span.start;
      changed.set(at, text.slice(0, from) + fresh.text + text.slice(there.span.end));
    }
  }
  return `${id}: ${after ? "added to" : "replaced in"} ${given.length} languages`;
}

/**
 * Entries printed as every language has them, whole (a count's forms, the
 * attributes): what a new text's words and shape are taken from.
 *
 * @param {string[]} ids each in the file its name starts with
 */
function show(ids) {
  if (!ids.length) throw new Error("Which entries? put-text.js --show <id>...");
  for (const id of ids) {
    for (const locale of locales) {
      const { text } = read(locale, id.split("-")[0]);
      const entry = entryOf(text, id);
      console.log(`${locale}: ${entry ? text.slice(entry.span.start, entry.span.end) : `(no ${id})`}`);
    }
    console.log();
  }
}

try {
  if (process.argv[2] === "--show") {
    show(process.argv.slice(3));
    process.exit(0);
  }
  if (!process.argv[2]) throw new Error("Which file of changes? put-text.js <changes.json>");
  const changes = [JSON.parse(fs.readFileSync(process.argv[2], "utf8"))].flat();
  const done = changes.map(make);
  for (const [at, text] of changed) fs.writeFileSync(at, text);
  console.log(`${done.join("\n")}\n${changed.size} files written. Now: npm run l10n`);
} catch (error) {
  console.error(`${error.message}\nNothing was changed.`);
  process.exit(1);
}
