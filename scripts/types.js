/**
 * @file
 * The types of our code checked, without running it:
 *
 *   npm run types
 *
 * Our code is JavaScript, and stays so: TypeScript's checker reads it as it
 * is, taking the types from its doc comments, and what Firefox has from
 * Firefox's own types (src/tools/@types). It says where a name isn't there on
 * what it's asked of, a call is missing something, or what's given isn't what
 * the doc comment says is taken. Only in the files that say // @ts-check at
 * their top: a file joins once it's clean.
 *
 * Its settings are tsconfig.json's. Written here, before it runs, to
 * artifacts/types/mosaic.d.ts: which file each of our modules is, for what
 * gets one by its address (ChromeUtils.importESModule, defineESModuleGetters);
 * and MosaicShell, a window's Shell with every part's methods, which are
 * added to it as it runs (window/shell.mjs: PARTS), and what they keep on it
 * (mosaic/types/window.d.ts).
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ROOT, SRC, CORE } = require('./env');

const CONTENT = path.join(CORE, 'browser', 'content');
const OUT = path.join(ROOT, 'artifacts', 'types');
const FIREFOX_TYPES = path.join(SRC, 'tools', '@types');
const CHECKED = /^\/\/ @ts-check$/m;

/**
 * Our modules, by their paths under mosaic/browser/content; not others' code
 * (vendor/).
 *
 * @returns {string[]}
 */
function modules() {
  return fs
    .readdirSync(CONTENT, { recursive: true })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => file.endsWith('.mjs') && !file.split('/').includes('vendor'))
    .sort();
}

/**
 * The window's parts, as its Shell lists them (window/shell.mjs).
 *
 * @returns {string[]} "shell/groups", "menus"...
 * @throws {Error} if the list isn't found there
 */
function shellParts() {
  const list = /^const PARTS = \[([^\]]+)\];$/m.exec(
    fs.readFileSync(path.join(CONTENT, 'window', 'shell.mjs'), 'utf8'),
  );
  if (!list) throw new Error("window/shell.mjs: its PARTS aren't where scripts/types.js looks for them");
  return [...list[1].matchAll(/"([^"]+)"/g)].map(([, part]) => part);
}

/**
 * artifacts/types/mosaic.d.ts, as the header says.
 *
 * @param {string[]} files modules'
 * @returns {string} its text
 */
function declarations(files) {
  const typeOf = (file) => `typeof import("chrome://mosaic/content/${file}")`;
  return `// Written by scripts/types.js.
import type {} from "../../src/tools/@types/generated/lib.gecko.modules";

declare module "../../src/tools/@types/generated/lib.gecko.modules" {
  interface Modules {
${files.map((file) => ['chrome://mosaic/content', 'resource://mosaic'].map((at) => `    "${at}/${file}": ${typeOf(file)};`).join('\n')).join('\n')}
  }
}

// The window's Shell, with its parts' methods and what they keep on it.
// (Interfaces, not types joined by &: a part's methods ask it what's on this,
// and it asks the part for its methods. An interface can wait.)
interface ShellParts {
${shellParts()
  .map((part) => `  "${part}": (${typeOf(`window/${part}.mjs`)})["part"];`)
  .join('\n')}
}
type ShellPart<Name extends keyof ShellParts> = ShellParts[Name];
declare module "chrome://mosaic/content/window/shell.mjs" {
  interface Shell
    extends
      ShellFields,
${shellParts()
  .map((part) => `      ShellPart<"${part}">`)
  .join(',\n')} {}
}
declare global {
  type MosaicShell = import("chrome://mosaic/content/window/shell.mjs").Shell;
}
`;
}

/** The header's: the declarations written, and the checker run. */
function main() {
  if (!fs.existsSync(FIREFOX_TYPES)) throw new Error("Firefox's types aren't in src/tools/@types: npm run sync first");
  const files = modules();
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'mosaic.d.ts'), declarations(files));
  const checker = path.join(path.dirname(require.resolve('typescript/package.json')), 'bin', 'tsc');
  const { status } = spawnSync(process.execPath, [checker, '--project', ROOT], { cwd: ROOT, stdio: 'inherit' });
  if (status !== 0) process.exit(1);
  const checked = files.filter((file) => CHECKED.test(fs.readFileSync(path.join(CONTENT, file), 'utf8')));
  console.log(`ok: the types hold in ${checked.length} of our ${files.length} modules, the ones that say // @ts-check`);
}

try {
  main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
