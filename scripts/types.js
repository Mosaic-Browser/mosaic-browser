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
 * the doc comment says is taken. Only in the files that say // @ts-check as
 * their first line, which every module and every view's script of ours does:
 * one that doesn't (or that takes it back with // @ts-nocheck below it) is
 * said, and nothing's checked until it does (a new one starts with the line;
 * BUILDING.md, Types, says what it may need).
 *
 * Twice over: our modules together, and then each view by itself (ui/: a
 * page with the plain scripts it loads, which share their top-level names;
 * two views may each have a name of their own that's spelt the same, so
 * they can't be read as one).
 *
 * Its settings are tsconfig.json's. Written here, before it runs, to
 * artifacts/types/mosaic.d.ts: which file each of our modules is, for what
 * gets one by its address (ChromeUtils.importESModule, defineESModuleGetters);
 * and MosaicShell, a window's Shell with every part's methods, which are
 * added to it as it runs (window/shell.mjs: PARTS), and what they keep on it
 * (mosaic/types/window.d.ts). And for each view, to
 * artifacts/types/views/<view>/: its own settings (tsconfig.json's, with the
 * view's scripts as its files), bridge.d.ts, the names its bridge gives it
 * (`shell`, `pane`...: what its bridge script hands exposeInMainWorld), and
 * elements.d.ts, what each element its page has by an id is (a button, a
 * text field), as its HTML says.
 */
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn, spawnSync } = require('node:child_process');
const { ROOT, SRC, CORE } = require('./env');

const CONTENT = path.join(CORE, 'browser', 'content');
const OUT = path.join(ROOT, 'artifacts', 'types');
const FIREFOX_TYPES = path.join(SRC, 'tools', '@types');
const CHECKED = /^\/\/ @ts-check\r?\n/; // (the first line: the checker takes no notice of it further down)
const TAKEN_BACK = /^\s*\/\/+\s*@ts-nocheck\b/m; // (a line the checker takes for "not this file", whatever its first says)
const UI = path.join(CONTENT, 'ui');
const VIEWS_OUT = path.join(OUT, 'views');
const UI_ADDRESS = 'chrome://mosaic/content/ui/'; // (a script named by its address: indicator.xhtml's)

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

/**
 * The views: each page of ui/, with the scripts of ours it loads, in the
 * order it loads them (not others' code, vendor/, nor Firefox's own).
 *
 * @returns {{ page: string, scripts: string[] }[]} paths under ui/
 */
function views() {
  return fs
    .readdirSync(UI, { recursive: true })
    .map((file) => file.replaceAll('\\', '/'))
    .filter((file) => /\.x?html$/.test(file))
    .sort()
    .map((page) => {
      const sources = [...fs.readFileSync(path.join(UI, page), 'utf8').matchAll(/<script[^>]*\bsrc="([^"]+)"/g)];
      const scripts = sources
        .map(([, src]) => {
          if (src.startsWith(UI_ADDRESS)) return src.slice(UI_ADDRESS.length);
          return src.includes(':') ? null : path.posix.join(path.posix.dirname(page), src);
        })
        .filter((file) => file && !file.split('/').includes('vendor') && fs.existsSync(path.join(UI, file)));
      return { page, scripts };
    });
}

/**
 * A view's settings and the names its bridge gives it, written to its own
 * folder under artifacts/types/views.
 *
 * @param {{ page: string, scripts: string[] }} view
 * @returns {string} the folder, to check as a project
 */
function writeView(view) {
  const dir = path.join(VIEWS_OUT, view.page.replace(/[/.]/g, '-'));
  const from = (file) => path.relative(dir, file).replaceAll('\\', '/');
  // (A bridge script keeps what it hands exposeInMainWorld under a name,
  // shellApi for `shell`: the page has it by the second.)
  const given = view.scripts.flatMap((file) =>
    [...fs.readFileSync(path.join(UI, file), 'utf8').matchAll(/^const (\w+)Api = /gm)].map(([, name]) => name),
  );
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, 'bridge.d.ts'),
    // (On the window too, said outright: Firefox's types let anything be read
    // of a window, so window.shell would be anything.)
    // (And under one name, ViewBridge, for a script more than one view
    // loads, which is handed the bridge of whichever it's in: window.shell
    // in the window's, window.pane in a pane's bar.)
    `// Written by scripts/types.js: what ${view.page}'s bridge gives it.\n${given.map((name) => `declare const ${name}: typeof ${name}Api;\ninterface Window {\n  ${name}: typeof ${name}Api;\n}\n`).join('')}type ViewBridge = ${given.map((name) => `typeof ${name}Api`).join(' & ') || '{}'};\n`,
  );
  // (Each element the page's HTML gives an id, by what it is there: an
  // <input id="text"> is an input wherever a script looks "text" up.)
  const html = fs.readFileSync(path.join(UI, view.page), 'utf8');
  const ids = new Map(
    [...html.matchAll(/<([a-zA-Z][\w:-]*)\b[^<>]*?\sid="([^"]+)"/g)].map(([, tag, id]) => [
      id,
      tag.replace(/^html:/, ''),
    ]),
  );
  fs.writeFileSync(
    path.join(dir, 'elements.d.ts'),
    `// Written by scripts/types.js: ${view.page}'s elements that have an id, each by its tag.\ninterface ViewElements {\n${[...ids].map(([id, tag]) => `  ${JSON.stringify(id)}: ElementOfTag<${JSON.stringify(tag)}>;\n`).join('')}}\n`,
  );
  const settings = {
    extends: from(path.join(ROOT, 'tsconfig.json')),
    files: [from(path.join(FIREFOX_TYPES, 'index.d.ts')), ...view.scripts.map((file) => from(path.join(UI, file)))],
    include: [
      from(path.join(CORE, 'types')) + '/*.d.ts',
      from(path.join(CORE, 'types', 'views')) + '/*.d.ts',
      from(OUT) + '/*.d.ts',
      './bridge.d.ts',
      './elements.d.ts',
    ],
    exclude: [],
  };
  fs.writeFileSync(path.join(dir, 'tsconfig.json'), JSON.stringify(settings, null, 2) + '\n');
  return dir;
}

/**
 * The views checked, each as a project of its own, a few at a time.
 *
 * @param {string} checker the checker's script
 * @param {{ page: string, scripts: string[] }[]} all
 * @returns {Promise<string[]>} what it says is wrong, each line once (a
 *   script several views load is read in each)
 */
async function checkViews(checker, all) {
  fs.rmSync(VIEWS_OUT, { recursive: true, force: true });
  const waiting = all.map(writeView);
  const said = new Set();
  const one = (dir) =>
    new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [checker, '--project', dir, '--pretty', 'false'], { cwd: ROOT });
      let out = '';
      child.stdout.on('data', (data) => (out += data));
      child.stderr.on('data', (data) => (out += data));
      child.on('error', reject);
      child.on('close', () => resolve(out));
    });
  const worker = async () => {
    while (waiting.length) {
      const out = await one(waiting.shift());
      for (const line of out.split(/\r?\n/)) if (line.trim()) said.add(line);
    }
  };
  await Promise.all(Array.from({ length: Math.min(os.availableParallelism(), 8) }, worker));
  return [...said].sort();
}

/**
 * Those of `list` the checker would only read, not check: the ones that don't
 * say // @ts-check as their first line, or that say // @ts-nocheck anywhere.
 *
 * @param {string} folder what `list`'s paths are under
 * @param {string[]} list
 * @returns {string[]} their paths from the repository's root
 */
function unchecked(folder, list) {
  return list
    .filter((file) => {
      const text = fs.readFileSync(path.join(folder, file), 'utf8');
      return !CHECKED.test(text) || TAKEN_BACK.test(text);
    })
    .map((file) => path.relative(ROOT, path.join(folder, file)).replaceAll('\\', '/'));
}

/**
 * The header's: every module and view's script seen to ask for the check,
 * the declarations written, and the checker run.
 */
async function main() {
  if (!fs.existsSync(FIREFOX_TYPES)) throw new Error("Firefox's types aren't in src/tools/@types: npm run sync first");
  const files = modules();
  const all = views();
  const scripts = [...new Set(all.flatMap((view) => view.scripts))];
  const left = [...unchecked(CONTENT, files), ...unchecked(UI, scripts)];
  if (left.length) {
    const one = left.length === 1;
    console.log(
      `not checked: ${one ? "this doesn't" : "these don't"} say // @ts-check as ${one ? 'its' : 'their'} first line (or ${one ? 'takes' : 'take'} it back with // @ts-nocheck), so nothing in ${one ? 'it' : 'them'} would be held to its types:\n${left.map((file) => `  ${file}`).join('\n')}\nPut the line there, exactly so, with no // @ts-nocheck after it, and run this again (BUILDING.md, Types).`,
    );
    process.exit(1);
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'mosaic.d.ts'), declarations(files));
  const checker = path.join(path.dirname(require.resolve('typescript/package.json')), 'bin', 'tsc');
  const { status } = spawnSync(process.execPath, [checker, '--project', ROOT], { cwd: ROOT, stdio: 'inherit' });
  if (status !== 0) process.exit(1);
  const wrong = await checkViews(checker, all);
  if (wrong.length) {
    console.log(wrong.join('\n'));
    process.exit(1);
  }
  console.log(
    `ok: the types hold in our ${files.length} modules and the ${scripts.length} scripts of our ${all.length} views`,
  );
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
