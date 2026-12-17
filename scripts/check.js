/**
 * @file
 * npm run check: our code read, not run. Five things a run only finds when
 * it gets to the line:
 *
 * - every script and module of ours parses (the core's, and these scripts);
 * - Firefox would read every pref of our preference file (branding/pref/:
 *   not JavaScript, and a pref Firefox can't read it leaves at its own
 *   default without a word);
 * - in each module of the core, every name used is one it defines or
 *   imports, or the engine's; and nothing it imports, or defines at its
 *   top without exporting it, goes unused;
 * - what a module takes from another of ours by name (an import, a module
 *   taken apart as it's imported, a lazy getter) is there, and exported by
 *   it;
 * - in each view (ui/, a page of plain scripts that share their top-level
 *   names), every name its scripts use is one of them defines, one its
 *   bridge gives it, or the browser's; and none is declared by two of them
 *   (the second script would stop there).
 *
 * It knows nothing of what a name is for: a method that isn't there, or a
 * misspelt property, is still the smoke test's to find. Seconds; nothing is
 * built or started.
 *
 *   npm run check
 */
const fs = require('node:fs');
const path = require('node:path');
const esbuild = require('esbuild');
const { parser } = require('@lezer/javascript');
const { ROOT, CORE } = require('./env');

// What every module has by name: the language's own, and Firefox's for its
// own code.
const ENGINE = new Set(
  `undefined NaN Infinity globalThis Object Array Map Set WeakMap WeakSet WeakRef Promise Number String Boolean Symbol BigInt Date RegExp Math JSON Intl Reflect Proxy
  Error TypeError RangeError SyntaxError AggregateError DOMException ArrayBuffer DataView Uint8Array Uint8ClampedArray Uint16Array Uint32Array Int32Array Float32Array Float64Array
  isNaN isFinite parseInt parseFloat encodeURIComponent decodeURIComponent encodeURI decodeURI structuredClone queueMicrotask console arguments
  URL URLSearchParams TextEncoder TextDecoder Blob File FileReader Response Request Headers fetch crypto atob btoa AbortController AbortSignal performance
  Event CustomEvent EventTarget DOMParser XMLSerializer XMLHttpRequest MessageChannel ImageData OffscreenCanvas createImageBitmap DOMRect CompressionStream DecompressionStream
  Services ChromeUtils Components Ci Cc Cu Cr IOUtils PathUtils PlacesObservers MatchPattern MatchPatternSet WebExtensionPolicy InspectorUtils SessionStoreUtils
  StructuredCloneHolder JSWindowActorParent JSWindowActorChild JSProcessActorParent JSProcessActorChild ChromeWorker Worker Localization
  L10nRegistry L10nFileSource BrowsingContext
  Node NodeFilter Element HTMLElement HTMLInputElement HTMLMediaElement KeyboardEvent MouseEvent`.split(/\s+/),
);
// What a window's part has besides (window/*.mjs, loaded into the window),
// and a worker.
const IN_WINDOW = new Set(['window', 'document', 'setTimeout', 'clearTimeout']);
const IN_WORKER = new Set(['self', 'postMessage', 'importScripts']);
// What a view's scripts have: the browser's.
const BROWSER = new Set(
  `window document navigator location console performance devicePixelRatio innerWidth innerHeight matchMedia getComputedStyle getSelection addEventListener removeEventListener
  setTimeout clearTimeout setInterval clearInterval requestAnimationFrame cancelAnimationFrame CSS Image Option Localization CodeMirror
  IntersectionObserver MutationObserver ResizeObserver WheelEvent`.split(/\s+/),
);

/**
 * The files under `dir` (but those of others: vendor/, node_modules/).
 *
 * @param {string} dir
 * @param {RegExp} which their names
 * @param {string[]} [found] added to
 * @returns {string[]} their paths
 */
function filesUnder(dir, which, found = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'vendor' && entry.name !== 'node_modules' && entry.name !== '.git')
        filesUnder(file, which, found);
    } else if (which.test(entry.name)) found.push(file);
  }
  return found;
}

/**
 * The line a place in a text is on.
 *
 * @param {string} text
 * @param {number} at
 * @returns {number} from 1
 */
function lineOf(text, at) {
  let line = 1;
  for (let i = 0; i < at; i++) if (text.charCodeAt(i) === 10) line++;
  return line;
}

// What has names of its own (a scope), and which of them a `var` belongs to.
const SCOPES = new Set([
  'Script',
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunction',
  'MethodDeclaration',
  'Property',
  'Block',
  'ForStatement',
  'CatchClause',
  'SwitchBody',
  'ClassBody',
]);
const FUNCTIONS = new Set([
  'Script',
  'FunctionDeclaration',
  'FunctionExpression',
  'ArrowFunction',
  'MethodDeclaration',
  'Property',
]);

/**
 * The names of a script or module: those it defines at its top, with where
 * each is used, and those it uses and never defines.
 *
 * @param {string} text its source
 * @returns {{ top: Map<string, { line: number, kind: string, exported: boolean, uses: number }>, free: Map<string, number> }}
 *   `top`: by name, `kind` 'import', 'lexical' (const, let, class) or 'var'
 *   (function, var); `free`: by name, the line it's first used on
 */
function namesOf(text) {
  const tree = parser.parse(text);
  const scopes = new Map(); // a scope's node, by its place -> the names it defines
  const key = (node) => `${node.from}:${node.to}:${node.name}`;
  const word = (node) => text.slice(node.from, node.to);
  /**
   * The scope a node is in (itself, if it's one).
   *
   * @param {object|null} node
   * @returns {object|null}
   */
  const scopeAt = (node) => {
    while (node && !SCOPES.has(node.name)) node = node.parent;
    return node;
  };

  const defined = [];
  const used = [];
  const cursor = tree.cursor();
  do {
    const node = cursor.node;
    if (node.name === 'VariableDefinition') defined.push(node);
    else if (node.name === 'VariableName') {
      // (Not another module's name for what's imported, nor the name something's exported as.)
      if (
        node.parent?.name === 'ImportGroup' ||
        (node.parent?.name === 'ExportGroup' && node.prevSibling?.name === 'as')
      )
        continue;
      used.push(node);
    } else if (
      node.name === 'PropertyDefinition' &&
      node.parent?.name === 'Property' &&
      node.parent.parent?.name === 'ObjectExpression' &&
      !node.nextSibling &&
      !node.prevSibling
    ) {
      used.push(node); // ({ a }: the variable a.)
    }
  } while (cursor.next());

  for (const node of defined) {
    const parent = node.parent;
    let home;
    if (parent.name === 'FunctionDeclaration' || parent.name === 'ClassDeclaration') home = scopeAt(parent.parent);
    else if (parent.name === 'FunctionExpression' || parent.name === 'ClassExpression') home = scopeAt(parent);
    else {
      home = scopeAt(parent);
      let declaration = parent;
      while (declaration && declaration.name !== 'VariableDeclaration' && !SCOPES.has(declaration.name))
        declaration = declaration.parent;
      // (A var is its function's.)
      if (declaration?.name === 'VariableDeclaration' && declaration.firstChild?.name === 'var')
        while (home && !FUNCTIONS.has(home.name)) home = scopeAt(home.parent);
    }
    if (!scopes.has(key(home))) scopes.set(key(home), new Map());
    if (!scopes.get(key(home)).has(word(node))) scopes.get(key(home)).set(word(node), node);
  }

  const top = new Map();
  for (const [name, node] of scopes.get(key(tree.topNode)) ?? []) {
    let statement = node;
    while (statement.parent && statement.parent.name !== 'Script') statement = statement.parent;
    const exported = statement.name === 'ExportDeclaration';
    const inner = exported ? statement.lastChild : statement;
    const lexical =
      inner.name === 'ClassDeclaration' || (inner.name === 'VariableDeclaration' && inner.firstChild.name !== 'var');
    top.set(name, {
      line: lineOf(text, node.from),
      kind: statement.name === 'ImportDeclaration' ? 'import' : lexical ? 'lexical' : 'var',
      exported,
      uses: 0,
    });
  }

  const free = new Map();
  for (const node of used) {
    const name = word(node);
    let scope = scopeAt(node);
    while (scope && !scopes.get(key(scope))?.has(name)) scope = scopeAt(scope.parent);
    if (!scope) {
      if (!free.has(name)) free.set(name, lineOf(text, node.from));
    } else if (scope.name === 'Script') {
      if (node.parent?.name === 'ExportGroup') top.get(name).exported = true;
      else top.get(name).uses++;
    }
  }
  return { top, free };
}

/**
 * Whether each file parses.
 *
 * @param {string[]} files
 * @returns {string[]} what's wrong: 'file:line: what', one for each that doesn't
 */
function checkParses(files) {
  const wrong = [];
  for (const file of files) {
    try {
      esbuild.transformSync(fs.readFileSync(file, 'utf8'), { loader: 'js', logLevel: 'silent' });
    } catch (error) {
      const first = error.errors?.[0];
      wrong.push(
        `${path.relative(ROOT, file)}:${first?.location?.line ?? 1}: doesn't parse: ${first?.text ?? error.message}`,
      );
    }
  }
  return wrong;
}

// Firefox's preference files (mosaic/branding/pref/): named .js, but read by
// Firefox's own parser (its modules/libpref/parser, whose grammar this
// follows), not as JavaScript. A pref it can't read it skips, up to the next
// `;`, saying so only in the browser's console: the pref is silently left at
// Firefox's default. (A long pref wrapped as JavaScript is, with a comma
// after its value, was one: Safe Browsing's proxy and the fingerprinting
// overrides, once.)
const PREF_KINDS = new Set(['pref', 'user_pref', 'sticky_pref']);
const PREF_ATTRIBUTES = new Set(['sticky', 'locked']);

/**
 * A preference file's text in the pieces Firefox's parser takes it in:
 * comments (`#`, `//`, non-nested C ones) and white space left out.
 *
 * @param {string} text
 * @returns {{ kind: string, text: string, at: number }[]} each piece's kind
 *   ('word', 'string', 'number', a punctuation mark itself, or 'wrong':
 *   something Firefox stops at, `text` saying what), and where it starts
 */
function prefTokens(text) {
  const tokens = [];
  const word = /[A-Za-z_][A-Za-z0-9_]*/y;
  const digits = /[0-9]+/y;
  let i = 0;
  while (i < text.length && text[i] !== '\0') {
    const c = text[i];
    if (' \t\v\f\r\n'.includes(c)) i++;
    else if (c === '#' || text.startsWith('//', i)) while (i < text.length && !'\r\n'.includes(text[i])) i++;
    else if (text.startsWith('/*', i)) {
      const end = text.indexOf('*/', i + 2);
      if (end === -1) {
        tokens.push({ kind: 'wrong', text: 'a /* comment that never ends', at: i });
        break;
      }
      i = end + 2;
    } else if ('(),;+-'.includes(c)) tokens.push({ kind: c, text: c, at: i++ });
    else if (/[A-Za-z_]/.test(c)) {
      word.lastIndex = i;
      const name = word.exec(text)[0];
      tokens.push({ kind: 'word', text: name, at: i });
      i += name.length;
    } else if (/[0-9]/.test(c)) {
      digits.lastIndex = i;
      const number = digits.exec(text)[0];
      const after = i + number.length;
      word.lastIndex = after;
      const run = word.exec(text)?.[0];
      if (run) tokens.push({ kind: 'wrong', text: `a number run into a name (${number}${run})`, at: i });
      else tokens.push({ kind: 'number', text: number, at: i });
      i = after + (run?.length ?? 0);
    } else if (c === '"' || c === "'") {
      // (An escape Firefox doesn't know spoils the string; it still ends at its quote.)
      let bad = null;
      let j = i + 1;
      while (j < text.length && text[j] !== c && text[j] !== '\0') {
        if (text[j] !== '\\') j++;
        else {
          const hex = text[j + 1] === 'x' ? 2 : text[j + 1] === 'u' ? 4 : 0;
          const code = hex && new RegExp(`^[0-9A-Fa-f]{${hex}}`).exec(text.slice(j + 2, j + 2 + hex))?.[0];
          if (hex && (!code || !parseInt(code, 16)))
            bad ??= `a \\${text[j + 1]} escape without ${hex} hex digits, or of zero`;
          else if (!hex && !'"\'\\nr'.includes(text[j + 1] ?? ' '))
            bad ??= `an escape Firefox's prefs don't have (\\${text[j + 1] ?? ''})`;
          j += 2 + (code ? hex : 0);
        }
      }
      if (text[j] !== c) bad = 'a string that never ends';
      tokens.push(bad ? { kind: 'wrong', text: bad, at: i } : { kind: 'string', text: text.slice(i + 1, j), at: i });
      i = j + 1;
    } else tokens.push({ kind: 'wrong', text: `a character no pref has there (${c})`, at: i++ });
  }
  return tokens;
}

/**
 * Whether Firefox would read every pref of each preference file: each is
 * `pref("name", value);` (or user_pref, sticky_pref), its value a string,
 * true, false or a whole number an int holds, and after the value nothing
 * but `, sticky` or `, locked`.
 *
 * @param {string[]} files
 * @returns {string[]} what's wrong: 'file:line: what', one for each pref Firefox would skip
 */
function checkPrefs(files) {
  const wrong = [];
  const said = (t) =>
    !t ? 'the end of the file' : t.kind === 'string' ? 'a string' : t.kind === 'number' ? 'a number' : `"${t.text}"`;
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const tokens = prefTokens(text);
    let i = 0;
    while (i < tokens.length) {
      let failed = null;
      // The next piece, if it's what a pref has there; else why Firefox stops (the first reason is kept).
      const take = (is, expected) => {
        const t = tokens[i];
        if (failed) return null;
        if (t && t.kind !== 'wrong' && is(t)) return tokens[i++];
        const what = t?.kind === 'wrong' ? t.text : `${expected} expected, found ${said(t)}`;
        failed = { at: t ? t.at : text.length, what };
        return null;
      };
      const mark = (kind) => take((t) => t.kind === kind, `"${kind}"`);
      take((t) => t.kind === 'word' && PREF_KINDS.has(t.text), 'pref, user_pref or sticky_pref');
      mark('(');
      const name = take((t) => t.kind === 'string', "the pref's name, a string,");
      mark(',');
      const sign = !failed && '+-'.includes(tokens[i]?.kind ?? ' ') ? tokens[i++].kind : '';
      const value = take(
        (t) => t.kind === 'number' || (!sign && (t.kind === 'string' || ['true', 'false'].includes(t.text))),
        sign ? 'a number after the sign' : 'a value (a string, true, false or a whole number)',
      );
      if (value?.kind === 'number' && Number(value.text) > (sign === '-' ? 2147483648 : 2147483647))
        failed = { at: value.at, what: `a number an int can't hold (${sign}${value.text})` };
      while (!failed && tokens[i]?.kind === ',') {
        i++;
        take((t) => t.kind === 'word' && PREF_ATTRIBUTES.has(t.text), 'after the comma, sticky or locked');
      }
      mark(')');
      mark(';');
      if (!failed) continue;
      const which = name ? `"${name.text}"` : 'a pref';
      wrong.push(
        `${path.relative(ROOT, file)}:${lineOf(text, failed.at)}: Firefox wouldn't read ${which}: ${failed.what} (left at Firefox's default, and nothing says so)`,
      );
      // (As Firefox goes on: from the next `;`.)
      while (i < tokens.length && tokens[i].kind !== ';') i++;
      i++;
    }
  }
  return wrong;
}

/**
 * The core's modules: names used and never defined, and names defined or
 * imported and never used.
 *
 * @param {string[]} files the modules
 * @returns {string[]} what's wrong: 'file:line: what'
 */
function checkModules(files) {
  const wrong = [];
  for (const file of files) {
    const { top, free } = namesOf(fs.readFileSync(file, 'utf8'));
    const where = path.relative(ROOT, file);
    const inWindow = file.includes(`${path.sep}window${path.sep}`);
    const inWorker = /-worker\.mjs$/.test(file);
    for (const [name, line] of free) {
      if (ENGINE.has(name) || (inWindow && IN_WINDOW.has(name)) || (inWorker && IN_WORKER.has(name))) continue;
      wrong.push(`${where}:${line}: ${name} isn't defined`);
    }
    for (const [name, { line, kind, exported, uses }] of top) {
      // (`lazy`: what's got from it is used, lazy.name.)
      if (!exported && !uses && name !== 'lazy')
        wrong.push(`${where}:${line}: ${name} is ${kind === 'import' ? 'imported' : 'defined'} and never used`);
    }
  }
  return [...wrong, ...checkImports(files)];
}

/**
 * The core's modules: what each takes from another of ours by name (an
 * import, ChromeUtils.importESModule taken apart, a lazy getter) that the
 * other doesn't export, or that isn't there.
 *
 * @param {string[]} files the modules
 * @returns {string[]} what's wrong: 'file:line: what'
 */
function checkImports(files) {
  const wrong = [];
  const content = path.join(CORE, 'browser', 'content');
  const exportsOf = new Map(); // a module's file -> the names it exports (null: not ours to read, or it passes another's on)
  /**
   * The names a module of ours exports.
   *
   * @param {string} file
   * @returns {Set<string>|null|undefined} null: not read (vendor/, or `export *`);
   *   undefined: no such file
   */
  const exported = (file) => {
    if (!exportsOf.has(file)) {
      let names;
      if (!fs.existsSync(file)) names = undefined;
      else if (file.split(path.sep).includes('vendor')) names = null;
      else {
        const text = fs.readFileSync(file, 'utf8');
        names = /^export\s*\*/m.test(text)
          ? null
          : new Set([...namesOf(text).top].filter(([, { exported: is }]) => is).map(([name]) => name));
        // (export { a as b }: it's b that's exported.)
        for (const group of names ? text.matchAll(/^export\s*\{([^}]*)\}/gm) : []) {
          for (const one of group[1].split(',')) {
            const [own, as] = one.trim().split(/\s+as\s+/);
            if (!as) continue;
            names.delete(own);
            names.add(as);
          }
        }
      }
      exportsOf.set(file, names);
    }
    return exportsOf.get(file);
  };
  /**
   * The file an address is, if it's one of ours.
   *
   * @param {string} address as written
   * @param {string} from the file it's written in
   * @returns {string|null}
   */
  const fileAt = (address, from) => {
    if (address.startsWith('.')) return path.resolve(path.dirname(from), address);
    const ours = /^(?:chrome:\/\/mosaic\/content|resource:\/\/mosaic)\/(.+)$/.exec(address);
    return ours ? path.join(content, ours[1]) : null;
  };
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    const where = path.relative(ROOT, file);
    const taken = []; // { name, address, at }
    for (const match of text.matchAll(/^import\s*\{([^}]*)\}\s*from\s*["']([^"']+)["']/gm)) {
      for (const one of match[1].split(','))
        if (one.trim()) taken.push({ name: one.trim().split(/\s+as\s+/)[0], address: match[2], at: match.index });
    }
    for (const match of text.matchAll(/\{([^{}]*)\}\s*=\s*ChromeUtils\.importESModule\(\s*["']([^"']+)["']/g)) {
      for (const one of match[1].split(','))
        if (one.trim()) taken.push({ name: one.trim().split(/\s*[:=]\s*/)[0], address: match[2], at: match.index });
    }
    for (const getters of text.matchAll(
      /(?:ChromeUtils\.defineESModuleGetters\(\s*\w+,|XPCOMUtils\.declareLazy\()\s*\{([^}]*)\}/g,
    )) {
      for (const match of getters[1].matchAll(/(\w+):\s*["']([^"']+)["']/g))
        taken.push({ name: match[1], address: match[2], at: getters.index + getters[0].indexOf(match[0]) });
    }
    for (const { name, address, at } of taken) {
      const target = fileAt(address, file);
      if (!target) continue;
      const names = exported(target);
      if (names === undefined) wrong.push(`${where}:${lineOf(text, at)}: ${address} isn't there`);
      else if (names && !names.has(name))
        wrong.push(
          `${where}:${lineOf(text, at)}: ${name} isn't exported by ${path.relative(content, target).split(path.sep).join('/')}`,
        );
    }
  }
  return wrong;
}

/**
 * The views: for each page, the names its scripts use that none of them
 * defines, and those two of them declare.
 *
 * @param {string[]} pages the views' HTML files
 * @returns {string[]} what's wrong: 'file:line: what'
 */
function checkViews(pages) {
  const wrong = [];
  const read = new Map(); // a script, read once: { top, free, given }
  /**
   * A script's names, and those it gives the page (the bridge's, and what
   * it sets on the window).
   *
   * @param {string} file
   * @returns {{ top: Map, free: Map, given: string[] }|null} null: not ours
   *   to read (vendor/), or not there
   */
  const script = (file) => {
    if (!read.has(file)) {
      let text = null;
      if (!file.split(path.sep).includes('vendor') && fs.existsSync(file)) text = fs.readFileSync(file, 'utf8');
      read.set(
        file,
        text === null
          ? null
          : {
              ...namesOf(text),
              given: [...text.matchAll(/exposeInMainWorld\('(\w+)'|\bwindow\.(\w+) = /g)].map((m) => m[1] ?? m[2]),
            },
      );
    }
    return read.get(file);
  };
  for (const page of pages) {
    const where = path.relative(ROOT, page);
    const sources = [...fs.readFileSync(page, 'utf8').matchAll(/<script[^>]*\bsrc="([^"]+)"/g)].map((m) =>
      path.join(path.dirname(page), m[1]),
    );
    const declared = new Map(); // name -> [{ file, kind }]
    const given = new Set();
    for (const file of sources) {
      const names = script(file);
      if (!names) {
        if (!fs.existsSync(file)) wrong.push(`${where}:1: ${path.relative(path.dirname(page), file)} isn't there`);
        continue;
      }
      for (const name of names.given) given.add(name);
      for (const [name, { kind }] of names.top) declared.set(name, [...(declared.get(name) ?? []), { file, kind }]);
    }
    for (const [name, by] of declared) {
      if (by.length > 1 && by.some((d) => d.kind === 'lexical'))
        wrong.push(`${where}:1: ${name} is declared by ${by.map((d) => path.basename(d.file)).join(' and ')}`);
    }
    for (const file of sources) {
      for (const [name, line] of script(file)?.free ?? []) {
        if (declared.has(name) || given.has(name) || ENGINE.has(name) || BROWSER.has(name)) continue;
        wrong.push(`${path.relative(ROOT, file)}:${line}: ${name} isn't defined (in ${path.basename(page)})`);
      }
    }
  }
  return [...new Set(wrong)];
}

/** Everything checked; what's wrong said, and the exit code set by it. */
function main() {
  const content = path.join(CORE, 'browser', 'content');
  const prefs = filesUnder(path.join(CORE, 'branding', 'pref'), /\.js$/);
  const ours = [
    ...filesUnder(CORE, /\.(js|mjs)$/).filter((file) => !prefs.includes(file)),
    ...filesUnder(path.join(ROOT, 'scripts'), /\.js$/),
  ];
  const modules = filesUnder(content, /\.mjs$/);
  const views = filesUnder(path.join(content, 'ui'), /\.html$/);
  const wrong = [...checkParses(ours), ...checkPrefs(prefs), ...checkModules(modules), ...checkViews(views)];
  for (const line of wrong) console.log(line);
  console.log(
    wrong.length
      ? `\n${wrong.length} to fix`
      : `ok: ${ours.length} files parse; ${prefs.length} of Firefox's preference files read as Firefox reads them; ${modules.length} modules' and ${views.length} views' names are all there and all used`,
  );
  process.exitCode = wrong.length ? 1 : 0;
}

module.exports = { filesUnder };

if (require.main === module) main();
