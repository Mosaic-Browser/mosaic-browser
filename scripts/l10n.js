/**
 * @file
 * npm run l10n: the interface's translations checked (Fluent files in
 * mosaic/browser/locales/<locale>/mosaic/*.ftl, L10n.sys.mjs):
 *
 *   - every file of every language parses (nothing Fluent can't read);
 *   - an id is in one file only (the browser asks for ids from all of them
 *     at once), and no message shares a term's name (Fluent takes them for
 *     the same);
 *   - an id starts with its file's name (settings-..., shell-...), and every
 *     one of ours the code asks for (t('...'), data-l10n-id="...") is in
 *     English, and English has none it doesn't (said, not failed); the
 *     code asks for some of Firefox's own too (webrtc-...), not ours;
 *   - every other language has only English's ids, each with the same
 *     variables ({ $name }: one dropped loses what it shows, a site's name
 *     or a button put in its place), shown in every variant of a select
 *     where English's are, the same attributes (.placeholder...) and the
 *     same elements named for the page (data-l10n-name); what it hasn't yet
 *     shows in English, so it's only counted;
 *   - every language has every one of English's files (without one, all of
 *     that language asked for with it shows in English), and those are
 *     L10n.sys.mjs's FILES.
 *
 * Exits with 1 if anything's wrong (what is, said); `--quiet`: the counts
 * only if all's well.
 */
const fs = require('node:fs');
const path = require('node:path');
const { parse } = require('@fluent/syntax');
const { CORE } = require('./env');

const LOCALES_DIR = path.join(CORE, 'browser', 'locales');
const CODE_DIR = path.join(CORE, 'browser', 'content');
const SOURCE = 'en-US';

const problems = [];
/**
 * Something wrong, kept (`problems`) to be said at the end.
 *
 * @param {string} text what's wrong, and where
 * @returns {number} how many are kept now (not used)
 */
const say = (text) => problems.push(text);

/**
 * A language's Fluent files, by name (`<locale>/mosaic/*.ftl`); none if it has
 * no such folder.
 *
 * @param {string} locale its folder's name (en-US, de...)
 * @returns {string[]} file names, not paths
 */
const filesOf = (locale) => {
  const dir = path.join(LOCALES_DIR, locale, 'mosaic');
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.ftl')) : [];
};

/**
 * Each language's entries: id -> { file, kind ('message' or 'term'), vars,
 * displayed, shown (each pattern's: '' the value's, '.name' an attribute's), selectors,
 * names (data-l10n-name), attrs }.
 *
 * @param {string} locale its folder's name (en-US, de...)
 * @returns {Map<string, object>} id (a term's with "-" before it) -> its entry;
 *   what's wrong in its files is said (`say`)
 */
function read(locale) {
  const entries = new Map();
  const dir = path.join(LOCALES_DIR, locale, 'mosaic');
  for (const name of filesOf(locale)) {
    const where = `${locale}/${name}`;
    const resource = parse(fs.readFileSync(path.join(dir, name), 'utf8'), { withSpans: true });
    for (const entry of resource.body) {
      if (entry.type === 'Junk') {
        const reasons = entry.annotations.map((a) => a.message).join('; ');
        say(`${where}: what Fluent can't read (${reasons}): ${entry.content.trim().split('\n')[0].slice(0, 80)}`);
        continue;
      }
      if (entry.type !== 'Message' && entry.type !== 'Term') continue;
      const kind = entry.type === 'Term' ? 'term' : 'message';
      const id = entry.id.name;
      const key = kind === 'term' ? `-${id}` : id;
      if (kind === 'message' && !id.startsWith(`${name.slice(0, -4)}-`))
        say(`${where}: ${id} doesn't start with its file's name`);
      if (entries.has(key)) say(`${where}: ${key} again (it's in ${entries.get(key).file} too)`);
      const shown = new Map([
        ['', shownIn(entry.value)],
        ...entry.attributes.map((a) => [`.${a.id.name}`, shownIn(a.value)]),
      ]);
      entries.set(key, {
        file: name,
        kind,
        vars: variablesOf(entry),
        displayed: displayedOf(entry),
        shown,
        selectors: selectorsOf(entry),
        names: namesOf(entry),
        attrs: new Set(entry.attributes.map((a) => a.id.name)),
      });
    }
  }
  // (A message named as a term is: Fluent keeps them in one place.)
  for (const [key, entry] of entries) {
    if (entry.kind === 'message' && entries.has(`-${key}`))
      say(`${locale}: message ${key} has a term's name (-${key})`);
  }
  return entries;
}

/**
 * Every node under `node`, `visit` called with each (`selectors`: false,
 * leaving out what a select chooses by).
 *
 * @param {object} node a node of Fluent's syntax tree (anything else: nothing's
 *   done)
 * @param {(node: object) => *} visit what it returns isn't used
 * @param {object} [options]
 * @param {boolean} [options.selectors=true]
 */
function walk(node, visit, { selectors = true } = {}) {
  if (!node || typeof node !== 'object') return;
  visit(node);
  for (const [key, value] of Object.entries(node)) {
    if (!selectors && node.type === 'SelectExpression' && key === 'selector') continue;
    if (Array.isArray(value)) for (const v of value) walk(v, visit, { selectors });
    else if (value && typeof value === 'object' && value.type) walk(value, visit, { selectors });
  }
}

/**
 * The variables anywhere under `node` ({ $name }), those a select chooses by
 * too, added to `found`.
 *
 * @param {object} node a node of Fluent's syntax tree
 * @param {Set<string>} [found=new Set()] names found already
 * @returns {Set<string>} `found`, their names
 */
function variablesOf(node, found = new Set()) {
  walk(node, (n) => n.type === 'VariableReference' && found.add(n.id.name));
  return found;
}

/**
 * The variables shown somewhere, not only chosen by (a language without
 * plurals needn't have English's { $count -> ...}).
 *
 * @param {object} node a node of Fluent's syntax tree
 * @param {Set<string>} [found=new Set()] names found already
 * @returns {Set<string>} `found`, their names
 */
function displayedOf(node, found = new Set()) {
  walk(node, (n) => n.type === 'VariableReference' && found.add(n.id.name), { selectors: false });
  return found;
}

/**
 * The variables a select chooses by ({ $count -> ...}).
 *
 * @param {object} node a node of Fluent's syntax tree
 * @param {Set<string>} [found=new Set()] names found already
 * @returns {Set<string>} `found`, their names
 */
function selectorsOf(node, found = new Set()) {
  walk(node, (n) => n.type === 'SelectExpression' && variablesOf(n.selector, found));
  return found;
}

/**
 * The page's elements a translation puts in place (<a data-l10n-name="link">).
 *
 * @param {object} node a node of Fluent's syntax tree
 * @param {Set<string>} [found=new Set()] names found already
 * @returns {Set<string>} `found`, each data-l10n-name
 */
function namesOf(node, found = new Set()) {
  walk(node, (n) => {
    if (n.type === 'TextElement') for (const m of n.value.matchAll(/data-l10n-name="([^"]+)"/g)) found.add(m[1]);
  });
  return found;
}

/**
 * The variables a pattern shows whichever variant its selects pick (a
 * select's own selector aside: it's only shown where the variant shows it).
 *
 * @param {object|null} pattern a Fluent pattern (a message's value, an
 *   attribute's, a variant's); null: none
 * @returns {Set<string>} their names
 */
function shownIn(pattern) {
  const found = new Set();
  const ofExpression = (expression) => {
    if (expression.type === 'Placeable') return ofExpression(expression.expression);
    if (expression.type !== 'SelectExpression') return variablesOf(expression);
    return expression.variants
      .map((variant) => shownIn(variant.value))
      .reduce((a, b) => new Set([...a].filter((v) => b.has(v))));
  };
  for (const element of pattern?.elements ?? []) {
    if (element.type === 'Placeable') for (const v of ofExpression(element.expression)) found.add(v);
  }
  return found;
}

/**
 * The ids our code asks for (`ids`: as t('...'), tNodes('...') or
 * data-l10n-id="..."), and every string in it that could be one
 * (`mentioned`: those in a table of ids, say).
 *
 * @returns {{ ids: Set<string>, mentioned: Set<string> }}
 */
function idsInCode() {
  const ids = new Set();
  const mentioned = new Set();
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (entry.name !== 'vendor') walk(file);
      } else if (/\.(m?js|html|xhtml)$/.test(entry.name)) {
        const text = fs.readFileSync(file, 'utf8');
        for (const m of text.matchAll(/data-l10n-id="([a-z][a-z0-9-]*)"/g)) ids.add(m[1]);
        for (const m of text.matchAll(/\b(?:t|tNodes|L10n\.t)\(\s*['"`]([a-z][a-z0-9-]*)['"`]/g)) ids.add(m[1]);
        for (const m of text.matchAll(/(?:l10nId|setAttributes\([^,]+,)\s*=?\s*['"`]([a-z][a-z0-9-]*)['"`]/g))
          ids.add(m[1]);
        for (const m of text.matchAll(/['"`]([a-z][a-z0-9]*(?:-[a-z0-9]+)+)['"`]/g)) mentioned.add(m[1]);
      }
    }
  };
  walk(CODE_DIR);
  return { ids, mentioned };
}

const locales = fs.readdirSync(LOCALES_DIR).filter((d) => fs.statSync(path.join(LOCALES_DIR, d)).isDirectory());
const source = read(SOURCE);
const messages = [...source].filter(([, e]) => e.kind === 'message');

const OURS = new RegExp(
  `^(${fs
    .readdirSync(path.join(LOCALES_DIR, SOURCE, 'mosaic'))
    .map((f) => f.slice(0, -4))
    .join('|')})-`,
);
const inCode = idsInCode();
const asked = new Set([...inCode.ids].filter((id) => OURS.test(id)));
for (const id of asked) if (!source.has(id)) say(`the code asks for ${id}, which English hasn't`);
const unused = messages.filter(([id]) => !asked.has(id) && !inCode.mentioned.has(id)).map(([id]) => id);

// (The files the browser asks for: L10n.sys.mjs's FILES.)
const englishFiles = filesOf(SOURCE);
const listed = /const FILES = \[([^\]]*)\]/.exec(
  fs.readFileSync(path.join(CODE_DIR, 'modules', 'L10n.sys.mjs'), 'utf8'),
);
if (!listed) say('L10n.sys.mjs: no FILES');
else {
  const files = new Set([...listed[1].matchAll(/["']([\w-]+)["']/g)].map((m) => `${m[1]}.ftl`));
  for (const name of englishFiles)
    if (!files.has(name)) say(`L10n.sys.mjs: FILES hasn't ${name.slice(0, -4)}, which English has`);
  for (const name of files)
    if (!englishFiles.includes(name)) say(`L10n.sys.mjs: FILES has ${name.slice(0, -4)}, which English hasn't`);
}

const counts = [];
for (const locale of locales.filter((l) => l !== SOURCE).sort()) {
  const theirFiles = filesOf(locale);
  for (const name of englishFiles) if (!theirFiles.includes(name)) say(`${locale}: hasn't ${name}, which English has`);
  const entries = read(locale);
  let had = 0;
  for (const [id, entry] of entries) {
    const english = source.get(id);
    if (!english) {
      say(`${locale}/${entry.file}: ${id}, which English hasn't`);
      continue;
    }
    if (entry.kind === 'message') had++;
    for (const v of entry.vars)
      if (!english.vars.has(v)) say(`${locale}/${entry.file}: ${id} has { $${v} }, which English's hasn't`);
    for (const v of english.displayed)
      if (!entry.vars.has(v)) say(`${locale}/${entry.file}: ${id} hasn't { $${v} }, which English's has`);
    for (const [part, vars] of english.shown) {
      const theirs = entry.shown.get(part);
      if (!theirs) continue;
      for (const v of vars) {
        if (entry.vars.has(v) && !theirs.has(v) && !entry.selectors.has(v))
          say(`${locale}/${entry.file}: ${id}${part} shows { $${v} } in some variants only, English's in all`);
      }
    }
    for (const n of english.names)
      if (!entry.names.has(n)) say(`${locale}/${entry.file}: ${id} hasn't data-l10n-name="${n}", which English's has`);
    for (const n of entry.names)
      if (!english.names.has(n))
        say(`${locale}/${entry.file}: ${id} has data-l10n-name="${n}", which English's hasn't`);
    for (const a of entry.attrs)
      if (!english.attrs.has(a)) say(`${locale}/${entry.file}: ${id} has .${a}, which English's hasn't`);
    for (const a of english.attrs)
      if (!entry.attrs.has(a)) say(`${locale}/${entry.file}: ${id} hasn't .${a}, which English's has`);
  }
  counts.push(
    `${locale.padEnd(6)} ${String(had).padStart(5)} of ${messages.length} (${messages.length ? Math.floor((100 * had) / messages.length) : 100}%)`,
  );
}

const quiet = process.argv.includes('--quiet');
if (!quiet || problems.length) {
  console.log(
    `English: ${messages.length} messages in ${new Set(messages.map(([, e]) => e.file)).size} files; the code asks for ${asked.size} ids.`,
  );
  if (unused.length)
    console.log(
      `(English has ${unused.length} the code doesn't ask for: ${unused.slice(0, 10).join(', ')}${unused.length > 10 ? '...' : ''})`,
    );
}
console.log(counts.join('\n'));
if (problems.length) {
  console.error(`\n${problems.length} wrong:\n${problems.map((p) => `  ${p}`).join('\n')}`);
  process.exit(1);
}
