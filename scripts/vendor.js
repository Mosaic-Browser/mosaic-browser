/**
 * @file
 * What's vendored into our code (mosaic/browser/content/modules/vendor),
 * which is kept in our repository:
 *
 *   npm run vendor              Ghostery's ad-blocking engine (and its procedural filters' matcher)
 *   npm run vendor -- argon2    hash-wasm's Argon2
 *   npm run vendor -- zxcvbn    zxcvbn-ts, the passwords' strength estimator
 *   npm run vendor -- codemirror  CodeMirror, Settings' code editor (its custom panels')
 *
 * Ghostery's ad-blocking engine (@ghostery/adblocker, MPL-2.0), as one
 * module Firefox can load, for our shields (modules/Shields.sys.mjs):
 *
 * The engine at the versions in our package.json (@ghostery/adblocker and
 * tldts-experimental as it pins them, and tldts-core as its overrides
 * do), bundled from this folder's
 * node_modules (npm install) with esbuild into
 * mosaic/browser/content/modules/vendor/ghostery.sys.mjs, which is
 * kept in our repository (the browser is built without node_modules). Run
 * again after changing those versions. One line of the engine's is changed
 * as it's bundled (ENGINE_FIX); if the engine no longer has that line, the
 * run stops and says so.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { ROOT, CORE } = require('./env');

const VENDOR = path.join(CORE, 'browser', 'content', 'modules', 'vendor');

// Files kept as they're published on npm, fetched from unpkg.com, each
// checked against its published SHA-256 before it's kept: file -> where it's
// from (package@version/path) and its SHA-256.
const PUBLISHED = {
  // hash-wasm's Argon2 (MIT, github.com/Daninet/hash-wasm), for the
  // passwords' vault (modules/Vault.sys.mjs, its worker vault-worker.js).
  argon2: {
    'argon2.umd.min.js': {
      from: 'hash-wasm@4.13.0/dist/argon2.umd.min.js',
      sha256: 'rP4RsBWFL1k6rdxREW9x3HhQ5FUeazTULB+IzzljXwM=',
    },
    'hash-wasm-LICENSE': { from: 'hash-wasm@4.13.0/LICENSE', sha256: 'wU3qFy9y8nFChKCsKrGwC1NSoBQJ1YJVpGIn/8VB3r0=' },
  },
  // zxcvbn-ts (MIT, github.com/zxcvbn-ts/zxcvbn): how guessable a password
  // is, from common passwords, English words and names, keyboard runs,
  // dates and the like, for the vault's primary password (strength-worker.js).
  // (Its licence from 4.2.0's package: the packages since ship none, and the
  // project's LICENSE.txt is the same text. The word lists' sources, whose
  // notices are to go with them wherever they're passed on, beside it.)
  zxcvbn: {
    'zxcvbn-core.js': {
      from: '@zxcvbn-ts/core@4.3.0/dist/zxcvbn-ts.js',
      sha256: '1vHSn36bidW4qgGV0Bpd3syetWGAqHSO/ZBCZRSOGao=',
    },
    'zxcvbn-common.js': {
      from: '@zxcvbn-ts/language-common@4.2.0/dist/zxcvbn-ts.js',
      sha256: 'RUEknKLmZiMLmlynKRYs5/6wiRJV7JKRSn8XPcUHhDo=',
    },
    'zxcvbn-en.js': {
      from: '@zxcvbn-ts/language-en@4.1.2/dist/zxcvbn-ts.js',
      sha256: 'gJfr707cLs06UBZYuWrT9SuSSD3XM/zuuMmvHH/ycGg=',
    },
    'zxcvbn-LICENSE': {
      from: '@zxcvbn-ts/core@4.2.0/LICENSE.txt',
      sha256: 'w3b0V7lWmyqIUG94/kIFEaPKO+WBm2ndpAW5iLeEc18=',
    },
    'zxcvbn-common-NOTICE.md': {
      from: '@zxcvbn-ts/language-common@4.2.0/NOTICE.md',
      sha256: '6iLMMSsHyrG7DhZJWU5KpFW7Vnl20XTfQe+XTUFHAY4=',
    },
    'zxcvbn-en-NOTICE.md': {
      from: '@zxcvbn-ts/language-en@4.1.2/NOTICE.md',
      sha256: 'fg03y7TONUHMREerP6HINs+HcpVySQ9CG8BZmIWzEfA=',
    },
  },
};

/**
 * A set of PUBLISHED's files, fetched from unpkg.com into the vendor folder:
 * each is kept only if its SHA-256 is the one listed. Throws at the first that
 * isn't, or can't be fetched.
 *
 * @param {string} set one of PUBLISHED's: "argon2" or "zxcvbn"
 */
async function published(set) {
  for (const [name, { from, sha256 }] of Object.entries(PUBLISHED[set])) {
    const url = `https://unpkg.com/${from}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${url}: ${response.status} ${response.statusText}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    const got = crypto.createHash('sha256').update(bytes).digest('base64');
    if (got !== sha256)
      throw new Error(`${url} isn't what was published (its SHA-256 is ${got}, not ${sha256}): not kept`);
    fs.writeFileSync(path.join(VENDOR, name), bytes);
    console.log(`${name}: ${from} (${bytes.length} bytes), checked`);
  }
}

/**
 * CodeMirror (MIT, codemirror.net), at the versions in our package.json, for
 * Settings' code editor (ui/pages/settings/panels.js): what it uses of it, bundled
 * (minified) into mosaic/browser/content/ui/vendor/codemirror.js as
 * the page's window.CodeMirror; its license beside it.
 */
async function codeEditor() {
  const modules = path.join(ROOT, 'node_modules');
  const version = (name) => JSON.parse(fs.readFileSync(path.join(modules, name, 'package.json'), 'utf8')).version;
  const esbuild = require('esbuild');
  const dir = path.join(CORE, 'browser', 'content', 'ui', 'vendor');
  fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, 'codemirror.js');
  const packages = [
    'codemirror',
    '@codemirror/view',
    '@codemirror/state',
    '@codemirror/commands',
    '@codemirror/language',
    '@codemirror/lang-html',
    '@codemirror/lang-css',
    '@codemirror/lang-javascript',
    '@lezer/highlight',
  ];
  await esbuild.build({
    stdin: {
      contents: [
        "export { basicSetup } from 'codemirror';",
        "export { EditorView, keymap, placeholder } from '@codemirror/view';",
        "export { EditorState } from '@codemirror/state';",
        "export { indentWithTab } from '@codemirror/commands';",
        "export { HighlightStyle, syntaxHighlighting } from '@codemirror/language';",
        "export { html } from '@codemirror/lang-html';",
        "export { css } from '@codemirror/lang-css';",
        "export { javascript } from '@codemirror/lang-javascript';",
        "export { tags } from '@lezer/highlight';",
      ].join('\n'),
      resolveDir: ROOT,
    },
    nodePaths: [modules],
    bundle: true,
    format: 'iife',
    globalName: 'CodeMirror',
    platform: 'browser',
    target: 'firefox128',
    minify: true,
    legalComments: 'inline',
    banner: {
      js: `// ${packages.map((name) => `${name} ${version(name)}`).join(', ')} (MIT, codemirror.net: codemirror-LICENSE),\n// bundled by scripts/vendor.js. Not to be edited here.`,
    },
    outfile: out,
    logLevel: 'warning',
  });
  fs.copyFileSync(path.join(modules, 'codemirror', 'LICENSE'), path.join(dir, 'codemirror-LICENSE'));
  console.log(`The code editor: ${path.relative(CORE, out)} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
}

// The engine's one line changed as it's bundled: a scriptlet's argument is
// put into its script as it is. (As published, the argument is handed to
// String.replace as the replacement, which reads "$" patterns in it: one
// standing for the script after it brings that in, and ends the string the
// argument is kept in. The security audit of 2026-12-04; the lists' text is
// also kept from having a "$" there, list-text.sys.mjs: prepare.)
const ENGINE_FIX = {
  from: 'script = script.replace(`{{${i + 1}}}`, arg);',
  to: 'script = script.replace(`{{${i + 1}}}`, () => arg);',
};

/**
 * The bundled engine's text with ENGINE_FIX made. Throws if the line to
 * change isn't there exactly once (the engine's changed: look at its
 * getScript again).
 *
 * @param {string} text ghostery.sys.mjs's, as esbuild wrote it
 * @returns {string}
 */
function fixedEngine(text) {
  if (text.split(ENGINE_FIX.from).length !== 2) {
    throw new Error(
      "The engine's line that puts a scriptlet's argument into its script isn't there once: ENGINE_FIX can't be made. Has the engine's getScript changed?",
    );
  }
  return text.replace(ENGINE_FIX.from, () => ENGINE_FIX.to);
}

/**
 * What the command line names, vendored (the header's commands): `argon2` or
 * `zxcvbn`, that set of published files; `codemirror`, the code editor. With
 * none named, Ghostery's engine bundled into ghostery.sys.mjs (tldts's license
 * beside it), and its procedural filters' matcher into
 * ghostery-selectors.sys.mjs.
 */
async function main() {
  const set = Object.keys(PUBLISHED).find((name) => process.argv.includes(name));
  if (set) return published(set);
  if (process.argv.includes('codemirror')) return codeEditor();
  const from = ROOT;
  const modules = path.join(from, 'node_modules');
  const version = (name) => JSON.parse(fs.readFileSync(path.join(modules, name, 'package.json'), 'utf8')).version;
  const esbuild = require('esbuild');
  const out = path.join(VENDOR, 'ghostery.sys.mjs');
  const banner = [
    `// @ghostery/adblocker ${version('@ghostery/adblocker')} and tldts-experimental ${version('tldts-experimental')}, with what they use,`,
    "// bundled by scripts/vendor.js (the build folder's, from its node_modules). Not to be edited here.",
    "// One line is ours, changed as it was bundled (vendor.js: ENGINE_FIX): a scriptlet's argument, in getScript.",
    '// @ghostery/adblocker is MPL-2.0 (github.com/ghostery/adblocker); tldts is MIT (github.com/remusao/tldts).',
  ].join('\n');
  await esbuild.build({
    stdin: {
      // (parseFilter: how the engine itself reads one line, for the lists' text as it's made ready, list-text.sys.mjs.)
      contents:
        "export { FiltersEngine, Request, ENGINE_VERSION, parseFilter } from '@ghostery/adblocker';\nexport { parse as parseDomain } from 'tldts-experimental';\n",
      resolveDir: from,
    },
    nodePaths: [modules],
    bundle: true,
    format: 'esm',
    platform: 'neutral',
    mainFields: ['module', 'main'],
    target: 'firefox128',
    minify: false,
    legalComments: 'inline',
    banner: { js: banner },
    outfile: out,
    logLevel: 'warning',
  });
  // (Where each part came from, said from node_modules: not this computer's folders.)
  const text = fixedEngine(fs.readFileSync(out, 'utf8')).replace(/^\/\/ [^\n]*?node_modules\//gm, '// node_modules/');
  fs.writeFileSync(out, text);
  // (tldts's license, MIT, beside it, as it asks to go wherever its code
  // does; the rest is MPL-2.0, as our code is: its LICENSE.)
  fs.copyFileSync(path.join(ROOT, 'node_modules', 'tldts-experimental', 'LICENSE'), path.join(VENDOR, 'tldts-LICENSE'));
  console.log(`The engine: ${path.relative(CORE, out)} (${Math.round(fs.statSync(out).size / 1024)} KB)`);
  // And what finds the elements a procedural filter picks out (:has-text(),
  // :upward(), :xpath()...) in a page, for the shields in pages
  // (actors/MosaicShieldsChild.sys.mjs): Ghostery's, at the engine's
  // version of it, as a function of the page's window, whose document,
  // Node and XPathResult it takes for globals.
  const selectors = path.join(VENDOR, 'ghostery-selectors.sys.mjs');
  const built = await esbuild.build({
    stdin: {
      contents: "export { querySelectorAll, handlePseudoDirective } from '@ghostery/adblocker-extended-selectors';\n",
      resolveDir: from,
    },
    nodePaths: [modules],
    bundle: true,
    format: 'iife',
    globalName: 'selectors',
    platform: 'neutral',
    mainFields: ['module', 'main'],
    target: 'firefox128',
    minify: false,
    legalComments: 'inline',
    write: false,
    logLevel: 'warning',
  });
  const body = built.outputFiles[0].text.replace(/^\/\/ [^\n]*?node_modules\//gm, '// node_modules/');
  fs.writeFileSync(
    selectors,
    [
      `// @ghostery/adblocker-extended-selectors ${version('@ghostery/adblocker-extended-selectors')} (MPL-2.0, github.com/ghostery/adblocker),`,
      "// bundled by scripts/vendor.js as a function of a page's window. Not to be edited here.",
      'export function extendedSelectors(window) {',
      '  const { document, Node, XPathResult } = window;',
      body.trimEnd(),
      '  return selectors;',
      '}',
      '',
    ].join('\n'),
  );
  console.log(
    `Its procedural filters' matcher: ${path.relative(CORE, selectors)} (${Math.round(fs.statSync(selectors).size / 1024)} KB)`,
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
