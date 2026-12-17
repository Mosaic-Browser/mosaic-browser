/**
 * @file
 * npm run coverage: the smoke test run with the engine counting what it
 * runs, and a report of which of our functions and lines the checks ran,
 * and which they never did.
 *
 * The test is run as npm test runs it (its options passed on; headless the
 * same way, MOZ_HEADLESS=1) with JS_CODE_COVERAGE_OUTPUT_DIR set: Firefox's
 * JavaScript engine then counts every function and line it runs, in any
 * build, and scripts/test.js has what's counted written to
 * artifacts/coverage/raw/ (how: scripts/tests/support/coverage.js). The
 * report is made of those files and of our code itself:
 *
 * - our code is every script and module under the core's browser/content
 *   but vendor/;
 * - its functions are listed by reading it (the parser npm run check
 *   reads it with), so a file the run never loaded counts in full, as
 *   never run;
 * - a function ran if the engine says so (it lists a file's functions,
 *   then, by name alone, those that ran: where several have one name and
 *   not all ran, the ones whose own lines ran are taken, then the first;
 *   how many ran is exact either way);
 * - lines are those the engine has code on, in the files the run loaded.
 *
 * Not in it: code of ours put into a page as text (the engine files it
 * under the script that put it there, at lines that aren't its own: such
 * records are told by that and left out), and what the recording can't
 * get (scripts/tests/support/coverage.js).
 *
 *   npm run coverage                       the whole test, then the report
 *   npm run coverage -- --feature find     npm test's options
 *   npm run coverage -- --report           the report again, of the last run
 *
 * Printed: how much ran, in all and by folder, the files never loaded,
 * those with the most that never ran, and any that one process had two of
 * (a module imported by two addresses). Written to artifacts/coverage/:
 * never-ran.txt (every function that never ran, by file), lcov.info (each
 * line's count, in LCOV's format, for an editor to show) and summary.json
 * (the totals). The exit code is the test's.
 *
 * What a run says of one change, for its pull request: npm run coverage:pr
 * (scripts/coverage-pr.js), from lcov.info and summary.json.
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { parser } = require('@lezer/javascript');
const { ROOT, CORE } = require('./env');
const { filesUnder } = require('./check');

const CONTENT = path.join(CORE, 'browser', 'content');
const OUT = path.join(ROOT, 'artifacts', 'coverage');
const RAW = path.join(OUT, 'raw');

const FUNCTIONS = new Set(['FunctionDeclaration', 'FunctionExpression', 'ArrowFunction', 'MethodDeclaration']);
// What the engine makes a function of and we don't count as one: a class
// (its constructor, where it has none written) and what a class sets up as
// it's made (a field's value, a static block).
const CLASS_PARTS = new Set(['ClassDeclaration', 'ClassExpression', 'PropertyDeclaration', 'StaticBlock']);
// How far a record may be from its file and still be the file's own: a
// tenth of its functions not where the file's start, or of its lines not
// on the file's code.
const APART = 0.1;

/**
 * A script or module of ours, read: its functions, and where the engine
 * can have something.
 *
 * @param {string} text its source
 * @returns {{ functions: { name: string|null, label: string, line: number, end: number }[], byLine: Map<number, object[]>, starts: Set<number>, code: Set<number> }}
 *   `functions`: each with its `name` (null: it has none), its `label` (the
 *   name, or the function it's in), and the lines it's on, from 1;
 *   `byLine`: those by the line they start on; `starts`: the lines a
 *   function, a class or a class's field starts on, and the first; `code`:
 *   the lines with code on them
 */
function readOurs(text) {
  const lineStarts = [0];
  for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) lineStarts.push(i + 1);
  /**
   * The line a place in the text is on.
   *
   * @param {number} at
   * @returns {number} from 1
   */
  const lineOf = (at) => {
    let low = 0;
    let high = lineStarts.length - 1;
    while (low < high) {
      const middle = (low + high + 1) >> 1;
      if (lineStarts[middle] <= at) low = middle;
      else high = middle - 1;
    }
    return low + 1;
  };
  const word = (node) => text.slice(node.from, node.to);
  const isFunction = (node) => FUNCTIONS.has(node.name) || (node.name === 'Property' && !!node.getChild('ParamList'));
  /**
   * The name a function without one is put under: the variable, property
   * or field it's the value of.
   *
   * @param {object} node the function's
   * @returns {string|null}
   */
  const putAs = (node) => {
    const parent = node.parent;
    const before = node.prevSibling?.name === 'Equals' ? node.prevSibling.prevSibling : null;
    if (parent.name === 'VariableDeclaration' && before?.name === 'VariableDefinition') return word(before);
    if (parent.name === 'Property' || parent.name === 'PropertyDeclaration') {
      const key = parent.getChild('PropertyDefinition') ?? parent.getChild('PrivatePropertyDefinition');
      if (key) return word(key);
    }
    if (parent.name === 'AssignmentExpression' && before?.name === 'VariableName') return word(before);
    if (
      parent.name === 'AssignmentExpression' &&
      before?.name === 'MemberExpression' &&
      before.lastChild?.name === 'PropertyName'
    )
      return word(before.lastChild);
    return null;
  };
  /**
   * A function's name: its own, or the one it's put under.
   *
   * @param {object} node
   * @returns {string|null}
   */
  const nameOf = (node) => {
    if (node.name === 'MethodDeclaration' || node.name === 'Property') {
      const key = node.getChild('PropertyDefinition') ?? node.getChild('PrivatePropertyDefinition');
      // (One worked out, [Symbol.iterator]: as it's written.)
      return key ? word(key) : text.slice(node.from, node.getChild('ParamList').from).trim();
    }
    const own = node.name === 'ArrowFunction' ? null : node.getChild('VariableDefinition');
    return own ? word(own) : putAs(node);
  };

  const functions = [];
  const starts = new Set([1]);
  const code = new Set();
  const cursor = parser.parse(text).cursor();
  do {
    const node = cursor.node;
    // (Not the whole script: it's from the file's first line, a comment's or not.)
    if (node.name !== 'Script' && node.name !== 'LineComment' && node.name !== 'BlockComment' && node.to > node.from) {
      const last = lineOf(node.to - 1);
      // (Its first and last line; and all of them, if it's one piece: a string.)
      for (let line = lineOf(node.from); line <= last; line = node.firstChild && line < last ? last : line + 1)
        code.add(line);
    }
    if (CLASS_PARTS.has(node.name)) starts.add(lineOf(node.from));
    let from = node.from;
    let to = node.to;
    let name;
    if (isFunction(node)) name = nameOf(node);
    else if (node.type.isError && word(node) === '=>' && node.prevSibling?.name === 'ParenthesizedExpression') {
      // (An arrow function the parser can't shape, its parameter a pattern
      // with a value of its own, ({ a = 1 } = {}) => ...: from the bracket
      // to the end of what follows the arrow.)
      from = node.prevSibling.from;
      to = (node.nextSibling ?? node.parent.nextSibling)?.to ?? node.to;
      name = putAs(node.prevSibling);
    } else continue;
    let label = name;
    if (!label) {
      let outer = node.parent;
      while (outer && !(isFunction(outer) && nameOf(outer))) outer = outer.parent;
      label = outer ? `(in ${nameOf(outer)})` : '(at the top)';
    }
    functions.push({ name, label, line: lineOf(from), end: lineOf(to - 1) });
  } while (cursor.next());

  const byLine = new Map();
  for (const one of functions) {
    starts.add(one.line);
    if (!byLine.has(one.line)) byLine.set(one.line, []);
    byLine.get(one.line).push(one);
  }
  return { functions, byLine, starts, code };
}

/**
 * Our code, read: every script and module under browser/content but
 * vendor/.
 *
 * @returns {Map<string, object>} each file's readOurs, by its path under
 *   browser/content (with /)
 */
function readAllOurs() {
  const ours = new Map();
  for (const file of filesUnder(CONTENT, /\.(js|mjs)$/).sort())
    ours.set(path.relative(CONTENT, file).split(path.sep).join('/'), readOurs(fs.readFileSync(file, 'utf8')));
  return ours;
}

/**
 * Which of a record's functions ran. The engine lists them all, then the
 * names of those that ran; of several with one name, not all of which ran,
 * the ones with lines of their own that ran are taken first, the ones with
 * lines of their own that didn't last, the rest as listed.
 *
 * @param {{ fns: { line: number, name: string }[], ran: string[], lines: Map<number, number> }} record
 * @param {Map<number, object[]>} byLine the file's functions (readOurs)
 * @returns {boolean[]} for each of `record.fns`
 */
function ranOf(record, byLine) {
  const named = new Map(); // a name -> where in fns it is
  record.fns.forEach((one, i) => named.set(one.name, [...(named.get(one.name) ?? []), i]));
  const count = new Map(); // a name -> how many of it ran
  for (const name of record.ran) count.set(name, (count.get(name) ?? 0) + 1);
  /**
   * What a function's own lines say of it: the lines between its first and
   * last, which only it runs (its first and last line may have the code
   * around it on them too).
   *
   * @param {number} i where in fns
   * @returns {number} 1: it ran; -1: it didn't; 0: they don't say
   */
  const linesSay = (i) => {
    const there = byLine.get(record.fns[i].line);
    if (there?.length !== 1) return 0;
    let any = false;
    for (let line = there[0].line + 1; line < there[0].end; line++) {
      const hits = record.lines.get(line);
      if (hits > 0) return 1;
      if (hits === 0) any = true;
    }
    return any ? -1 : 0;
  };
  const ran = new Array(record.fns.length).fill(false);
  for (const [name, howMany] of count) {
    let which = named.get(name) ?? [];
    if (howMany < which.length) {
      const say = new Map(which.map((i) => [i, linesSay(i)]));
      which = [...which].sort((a, b) => say.get(b) - say.get(a) || a - b);
    }
    for (const i of which.slice(0, howMany)) ran[i] = true;
  }
  return ran;
}

/**
 * What the run recorded of our code: every record of every file in
 * artifacts/coverage/raw/ that's one of our files' own, put together.
 *
 * @param {Map<string, object>} ours readAllOurs
 * @returns {{ files: number, recorded: Map<string, { lines: Map<number, number>, starts: Map<number, Map<string, { name: string, ran: boolean }>> }>, unknown: Set<string>, twice: Set<string> }}
 *   `files`: how many files were read; `recorded`: by our file, each
 *   line's count and, by the line it starts on, each function the engine
 *   lists and whether it ran; `unknown`: functions the engine lists that
 *   the reading of our code has nothing for ('file:line name'); `twice`:
 *   our files that one process had two of at once
 */
function readRecorded(ours) {
  const recorded = new Map();
  const unknown = new Set();
  const twice = new Set();
  /**
   * A record put with the rest of its file's, if it's the file's own.
   *
   * @param {{ file: string, fns: object[], ran: string[], lines: Map<number, number> }} record
   */
  const add = (record) => {
    const our = ours.get(record.file);
    // (Code put into a page as text is filed under our script's name, at
    // lines counted from where it was put: not this file's.)
    const strays = record.fns.filter((one) => !our.starts.has(one.line));
    let offCode = 0;
    for (const line of record.lines.keys()) if (!our.code.has(line)) offCode++;
    if (strays.length > record.fns.length * APART || offCode > record.lines.size * APART) return;
    for (const one of strays) unknown.add(`${record.file}:${one.line} ${one.name}`);
    // (The whole script listed twice: a module imported by two addresses,
    // chrome://mosaic/content/ and resource://mosaic/, is two modules.)
    if (record.fns.filter((one) => one.line === 1 && one.name === 'top-level').length > 1) twice.add(record.file);

    if (!recorded.has(record.file)) recorded.set(record.file, { lines: new Map(), starts: new Map() });
    const into = recorded.get(record.file);
    for (const [line, hits] of record.lines) into.lines.set(line, (into.lines.get(line) ?? 0) + hits);
    const ran = ranOf(record, our.byLine);
    const seen = new Map(); // (two of one name on one line: the first, the second)
    record.fns.forEach((one, i) => {
      const key = `${one.line} ${one.name}`;
      seen.set(key, (seen.get(key) ?? 0) + 1);
      if (!into.starts.has(one.line)) into.starts.set(one.line, new Map());
      const there = into.starts.get(one.line);
      const which = `${one.name} ${seen.get(key)}`;
      if (!there.has(which)) there.set(which, { name: one.name, ran: false });
      if (ran[i]) there.get(which).ran = true;
    });
  };

  let files = 0;
  for (const name of fs.existsSync(RAW) ? fs.readdirSync(RAW) : []) {
    if (!name.endsWith('.info')) continue;
    files++;
    let record = null;
    for (const line of fs.readFileSync(path.join(RAW, name), 'utf8').split(/\r?\n/)) {
      const comma = line.indexOf(',');
      if (line.startsWith('SF:')) {
        // (chrome://mosaic/content/ and resource://mosaic/ are both browser/content: the core's browser/jar.mn.)
        const ourFile = /^(?:chrome:\/\/mosaic\/content|resource:\/\/mosaic)\/([^?#]+)/.exec(
          line.slice(3).split(' -> ').pop(),
        )?.[1];
        record = ours.has(ourFile) ? { file: ourFile, fns: [], ran: [], lines: new Map() } : null;
      } else if (!record) continue;
      else if (line.startsWith('FN:'))
        record.fns.push({ line: Number(line.slice(3, comma)), name: line.slice(comma + 1) });
      else if (line.startsWith('FNDA:')) record.ran.push(line.slice(comma + 1));
      else if (line.startsWith('DA:')) record.lines.set(Number(line.slice(3, comma)), Number(line.slice(comma + 1)));
      else if (line === 'end_of_record') {
        add(record);
        record = null;
      }
    }
  }
  return { files, recorded, unknown, twice };
}

/**
 * Which of the functions that start on one line ran: each given one the
 * engine lists there, by name where the names tell, the rest those that
 * ran first.
 *
 * @param {{ name: string|null }[]} functions ours that start on the line
 * @param {{ name: string, ran: boolean }[]} listed the engine's there
 * @returns {boolean[]} for each of `functions`
 */
function ranOnLine(functions, listed) {
  const left = [...listed];
  /**
   * One of those left taken: one that ran, if any did.
   *
   * @param {(one: object) => boolean} [which] of those
   * @returns {boolean|null} whether it ran; null: there's none
   */
  const take = (which = () => true) => {
    const fitting = left.filter(which);
    if (!fitting.length) return null;
    const one = fitting.find((f) => f.ran) ?? fitting[0];
    left.splice(left.indexOf(one), 1);
    return one.ran;
  };
  // (The engine's name: the function's own, or one it works out from where
  // the function is, save/this.written<.)
  const named = functions.map(({ name }) =>
    name ? take((one) => one.name.replace(/<+$/, '').split(/[/.]/).pop() === name) : null,
  );
  return named.map((ran) => ran ?? take() ?? false);
}

/**
 * How much of our code ran, file by file.
 *
 * @param {Map<string, object>} ours readAllOurs
 * @param {Map<string, object>} recorded readRecorded's
 * @returns {{ file: string, loaded: boolean, functions: { label: string, line: number, ran: boolean }[], lines: [number, number][] }[]}
 *   each file: whether the run loaded it, its functions and whether each
 *   ran, and its lines with code and each one's count
 */
function measure(ours, recorded) {
  const measured = [];
  for (const [file, our] of ours) {
    const there = recorded.get(file);
    const functions = [];
    for (const [line, onLine] of our.byLine) {
      const ran = ranOnLine(onLine, [...(there?.starts.get(line)?.values() ?? [])]);
      onLine.forEach((one, i) => functions.push({ label: one.label, line, ran: ran[i] }));
    }
    functions.sort((a, b) => a.line - b.line);
    measured.push({ file, loaded: !!there, functions, lines: [...(there?.lines ?? [])].sort((a, b) => a[0] - b[0]) });
  }
  return measured;
}

/**
 * "12 of 40   30.0%", in columns.
 *
 * @param {number} part
 * @param {number} whole
 * @returns {string}
 */
function share(part, whole) {
  const percent = whole ? `${((100 * part) / whole).toFixed(1)}%` : '';
  return `${part.toLocaleString('en-US').padStart(7)} of ${whole.toLocaleString('en-US').padStart(6)}  ${percent.padStart(6)}`;
}

/**
 * The report, of what's in artifacts/coverage/raw/: printed, and
 * never-ran.txt, lcov.info and summary.json written beside it.
 *
 * @returns {boolean} whether there was anything to report
 */
function report() {
  const ours = readAllOurs();
  const { files, recorded, unknown, twice } = readRecorded(ours);
  if (!recorded.size) {
    console.log(
      `\nNo coverage recorded in ${path.relative(ROOT, RAW)} (${files} files): npm run coverage, with the test getting as far as its first check.`,
    );
    return false;
  }
  const measured = measure(ours, recorded);
  const run = fs.existsSync(path.join(OUT, 'run.json'))
    ? JSON.parse(fs.readFileSync(path.join(OUT, 'run.json'), 'utf8'))
    : { args: [] };
  const what = `npm test${run.args.length ? ` -- ${run.args.join(' ')}` : ''}`;

  /**
   * The counts of some of the files.
   *
   * @param {object[]} some of `measured`
   * @returns {{ functions: number, ran: number, lines: number, linesRan: number }}
   */
  const total = (some) => ({
    functions: some.reduce((n, f) => n + f.functions.length, 0),
    ran: some.reduce((n, f) => n + f.functions.filter((one) => one.ran).length, 0),
    lines: some.reduce((n, f) => n + f.lines.length, 0),
    linesRan: some.reduce((n, f) => n + f.lines.filter(([, hits]) => hits > 0).length, 0),
  });
  const row = (name, t) => `  ${name.padEnd(10)} ${share(t.ran, t.functions)}    ${share(t.linesRan, t.lines)}`;
  const folders = [...new Set(measured.map((f) => f.file.split('/')[0]))];
  const unloaded = measured.filter((f) => !f.loaded);
  const most = measured
    .filter((f) => f.loaded)
    .map((f) => ({ file: f.file, never: f.functions.filter((one) => !one.ran).length, of: f.functions.length }))
    .filter((f) => f.never)
    .sort((a, b) => b.never - a.never);

  const lines = [
    '',
    `Coverage of our code by the checks (${what}; ${files} files recorded)`,
    '',
    `  ${''.padEnd(10)} ${'functions that ran'.padEnd(25)}    lines that ran`,
    ...folders.map((folder) => row(`${folder}/`, total(measured.filter((f) => f.file.startsWith(`${folder}/`))))),
    row('all', total(measured)),
    '',
    `  Lines: those the engine has code on, in the ${measured.length - unloaded.length} of our ${measured.length} files the run loaded.`,
  ];
  if (unloaded.length)
    lines.push(
      `  Never loaded: ${unloaded.length} files, ${total(unloaded).functions} functions:`,
      ...unloaded.map((f) => `    ${f.file}`),
    );
  if (most.length)
    lines.push(
      '',
      '  The most functions that never ran:',
      ...most.slice(0, 15).map((f) => `    ${String(f.never).padStart(4)} of ${String(f.of).padStart(4)}  ${f.file}`),
    );
  if (twice.size)
    lines.push(
      '',
      '  Loaded twice in one process (imported by two addresses? Each is a module of its own; counted together here):',
      ...[...twice].map((file) => `    ${file}`),
    );
  if (unknown.size)
    lines.push(
      '',
      `  Not counted: ${unknown.size} functions the engine lists that the reading of our code has nothing for:`,
      ...[...unknown].slice(0, 10).map((one) => `    ${one}`),
    );
  lines.push(
    '',
    `  Every function that never ran: ${path.relative(ROOT, path.join(OUT, 'never-ran.txt'))}`,
    `  Each line's count (LCOV): ${path.relative(ROOT, path.join(OUT, 'lcov.info'))}`,
  );
  console.log(lines.join('\n'));

  const never = [
    `Functions of ours the checks never ran (${what}).`,
    'file: how many of its functions; then each, by the line it starts on.',
    '',
  ];
  for (const f of measured) {
    const those = f.functions.filter((one) => !one.ran);
    if (!f.loaded) never.push(`${f.file}: never loaded, all ${f.functions.length}`, '');
    else if (those.length)
      never.push(
        `${f.file}: ${those.length} of ${f.functions.length}`,
        ...those.map((one) => `  ${String(one.line).padStart(5)}  ${one.label}`),
        '',
      );
  }
  fs.writeFileSync(path.join(OUT, 'never-ran.txt'), never.join('\n'));

  const lcov = [];
  for (const f of measured) {
    if (!f.loaded) continue;
    lcov.push(
      `SF:${path.relative(ROOT, path.join(CONTENT, f.file)).split(path.sep).join('/')}`,
      ...f.lines.map(([line, hits]) => `DA:${line},${hits}`),
      `LF:${f.lines.length}`,
      `LH:${f.lines.filter(([, hits]) => hits > 0).length}`,
      'end_of_record',
    );
  }
  fs.writeFileSync(path.join(OUT, 'lcov.info'), `${lcov.join('\n')}\n`);
  const head = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' });
  fs.writeFileSync(
    path.join(OUT, 'summary.json'),
    `${JSON.stringify({ commit: head.stdout?.trim() ?? '', ok: run.ok ?? false, args: run.args, ...total(measured) }, null, 2)}\n`,
  );
  return true;
}

/**
 * The test run with coverage recorded (unless --report: the last run's
 * used), then the report; the exit code is the test's.
 */
function main() {
  const args = process.argv.slice(2);
  let status = 0;
  if (!args.includes('--report')) {
    fs.rmSync(RAW, { recursive: true, force: true });
    fs.mkdirSync(RAW, { recursive: true });
    fs.writeFileSync(path.join(OUT, 'run.json'), JSON.stringify({ args }));
    status =
      spawnSync(process.execPath, [path.join(__dirname, 'test.js'), ...args], {
        stdio: 'inherit',
        env: { ...process.env, JS_CODE_COVERAGE_OUTPUT_DIR: RAW },
      }).status ?? 1;
    fs.writeFileSync(path.join(OUT, 'run.json'), JSON.stringify({ args, ok: status === 0 }));
  }
  if (!report()) status ||= 1;
  process.exitCode = status;
}

module.exports = { CONTENT, OUT, readOurs };

if (require.main === module) main();
