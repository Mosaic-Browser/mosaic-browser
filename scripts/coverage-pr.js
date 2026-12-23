/**
 * @file
 * npm run coverage:pr: what the last npm run coverage says of a change, in
 * Markdown, for its pull request: how much of all our code the checks ran,
 * beside master's, and how much of the lines the change adds or alters, with
 * the ones that never ran listed. GitHub's smoke test
 * (.github/workflows/smoke-test.yml) puts it on the run's page and on the
 * pull request.
 *
 *   npm run coverage:pr                         this branch, since it left master
 *   npm run coverage:pr -- --since HEAD~1       the lines changed since that commit
 *   npm run coverage:pr -- --main <file>        beside this summary.json, kept from a run on master
 *
 * The lines counted are those scripts/coverage.js counts: the ones the
 * engine has code on (a comment, a blank line or a bracket alone isn't one).
 * A file the run never loaded has none of the engine's: there, the lines our
 * own reading finds code on count, as never run, so a new file nothing loads
 * doesn't go unseen.
 *
 * It's a report, not a check: it fails only if it can't be made.
 */
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { ROOT } = require('./env');
const { CONTENT, OUT, readOurs } = require('./coverage');

// Where our code is, as git names it.
const OURS = path.relative(ROOT, CONTENT).split(path.sep).join('/');
// The most files listed with lines that never ran, and runs of lines in one.
const MOST_FILES = 25;
const MOST_RANGES = 20;

/**
 * What follows an option on the command line.
 *
 * @param {string} name
 * @returns {string|null} null: it isn't there
 */
function option(name) {
  const at = process.argv.indexOf(name);
  return at === -1 ? null : (process.argv[at + 1] ?? null);
}

/**
 * git, in this folder.
 *
 * @param {...string} args
 * @returns {string} what it printed
 */
function git(...args) {
  return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
}

/**
 * The lines a diff adds or alters, by file.
 *
 * @param {string} diff git diff's, with no lines around each change (-U0)
 * @returns {Map<string, number[]>} a file, as git names it -> its lines, as
 *   they're numbered after the change
 */
function changedLines(diff) {
  const changed = new Map();
  let lines = null;
  for (const line of diff.split('\n')) {
    if (line.startsWith('diff --git ')) lines = null;
    else if (line.startsWith('+++ b/')) changed.set(line.slice(6).trimEnd(), (lines = []));
    else if (lines && line.startsWith('@@ ')) {
      const [, from, count] = /^@@ -\S+ \+(\d+)(?:,(\d+))? @@/.exec(line);
      for (let i = 0; i < Number(count ?? 1); i++) lines.push(Number(from) + i);
    }
  }
  return changed;
}

/**
 * Each line's count, by file, from an LCOV file.
 *
 * @param {string} text
 * @returns {Map<string, Map<number, number>>}
 */
function readLcov(text) {
  const files = new Map();
  let lines = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('SF:')) files.set(line.slice(3).trimEnd(), (lines = new Map()));
    else if (line.startsWith('DA:')) {
      const [at, hits] = line.slice(3).split(',').map(Number);
      lines.set(at, hits);
    }
  }
  return files;
}

/**
 * Of the lines a change adds or alters, those with code, and whether each ran.
 *
 * @param {Map<string, number[]>} changed changedLines
 * @param {Map<string, Map<number, number>>} counts readLcov
 * @param {(file: string) => Set<number>} codeOf the lines with code in a
 *   file the run never loaded
 * @returns {{ file: string, loaded: boolean, lines: number, never: number[] }[]}
 *   each changed file with code in what changed: how many such lines, and
 *   the ones that never ran
 */
function measureChange(changed, counts, codeOf) {
  const measured = [];
  for (const [file, lines] of changed) {
    const there = counts.get(file);
    const code = there ?? codeOf(file);
    const counted = lines.filter((line) => code.has(line));
    if (!counted.length) continue;
    measured.push({
      file,
      loaded: !!there,
      lines: counted.length,
      never: counted.filter((line) => !there?.get(line)),
    });
  }
  return measured;
}

/**
 * Line numbers as a reader would say them: 12, 15-18.
 *
 * @param {number[]} lines in order
 * @returns {string}
 */
function ranges(lines) {
  const runs = [];
  for (const line of lines) {
    const last = runs.at(-1);
    if (last && line === last[1] + 1) last[1] = line;
    else runs.push([line, line]);
  }
  const said = runs.slice(0, MOST_RANGES).map(([from, to]) => (from === to ? `${from}` : `${from}-${to}`));
  if (runs.length > MOST_RANGES) said.push(`and ${runs.length - MOST_RANGES} more`);
  return said.join(', ');
}

/**
 * "71.4%".
 *
 * @param {number} part
 * @param {number} whole
 * @returns {string}
 */
function percent(part, whole) {
  return whole ? `${((100 * part) / whole).toFixed(1)}%` : 'none';
}

/**
 * A row of the table: how much ran here, on master, and the change.
 *
 * @param {string} name
 * @param {[number, number]} here how many ran, of how many
 * @param {[number, number]|null} main the same; null: not measured
 * @returns {string}
 */
function row(name, here, main) {
  const number = (n) => n.toLocaleString('en-US');
  const cells = [name, `**${percent(...here)}** (${number(here[0])} of ${number(here[1])})`];
  if (main) {
    const points = (100 * here[0]) / here[1] - (100 * main[0]) / main[1];
    const rounded = points.toFixed(1).replace(/^-0\.0$/, '0.0');
    cells.push(percent(...main), `${Number(rounded) > 0 ? '+' : ''}${rounded}`);
  }
  return `| ${cells.join(' | ')} |`;
}

/**
 * The report.
 *
 * @param {object} summary the run's summary.json (scripts/coverage.js)
 * @param {object|null} main the same, of a run on master; null: there's none
 * @param {object[]} change measureChange
 * @returns {string} Markdown
 */
function markdown(summary, main, change) {
  const lines = change.reduce((n, f) => n + f.lines, 0);
  const never = change.reduce((n, f) => n + f.never.length, 0);
  const out = ['### Coverage, by the smoke test', ''];
  out.push(
    lines
      ? `**This change: ${percent(lines - never, lines)}** of the lines it adds or alters ran (${lines - never} of ${lines}).`
      : "**This change** adds or alters no lines of the browser's code.",
    '',
    main ? `| All our code | Here | master (${main.commit.slice(0, 7)}) | Change |` : '| All our code | Here |',
    main ? '|---|---|---|---|' : '|---|---|',
    row('Lines', [summary.linesRan, summary.lines], main && [main.linesRan, main.lines]),
    row('Functions', [summary.ran, summary.functions], main && [main.ran, main.functions]),
    '',
  );
  if (!main)
    out.push("Nothing to compare with yet: master's coverage is kept once the smoke test has passed there.", '');
  if (!summary.ok) out.push("Some checks weren't ok in this run, so less may have run than usually does.", '');
  if (summary.args.some((arg) => arg === '--feature' || arg === '--only'))
    out.push(`Only some checks were run (\`${summary.args.join(' ')}\`).`, '');
  const missed = change.filter((f) => f.never.length).sort((a, b) => b.never.length - a.never.length);
  if (missed.length) {
    out.push(`<details><summary>Changed lines that never ran: ${never}</summary>`, '');
    for (const f of missed.slice(0, MOST_FILES))
      out.push(`- \`${f.file}\`${f.loaded ? '' : ' (never loaded)'}: ${ranges(f.never)}`);
    if (missed.length > MOST_FILES) out.push(`- and ${missed.length - MOST_FILES} more files`);
    out.push('', '</details>', '');
  }
  out.push("A line that ran isn't always one that's checked; one that never ran surely isn't.");
  return `${out.join('\n')}\n`;
}

/** The report, of the last run, printed. */
function main() {
  const made = path.join(OUT, 'summary.json');
  if (!fs.existsSync(made)) throw new Error('No coverage here to report on: npm run coverage first.');
  const kept = option('--main');
  const since = option('--since') ?? git('merge-base', 'origin/master', 'HEAD').trim();
  // (Against the files as they are, which is what the run had.)
  const changed = changedLines(
    git('-c', 'core.quotePath=off', 'diff', '-U0', '--no-color', '--no-ext-diff', '--diff-filter=d', since, '--', OURS),
  );
  for (const file of changed.keys()) if (!/\.(js|mjs)$/.test(file) || file.includes('/vendor/')) changed.delete(file);
  const counts = readLcov(fs.readFileSync(path.join(OUT, 'lcov.info'), 'utf8'));
  const change = measureChange(
    changed,
    counts,
    (file) => readOurs(fs.readFileSync(path.join(ROOT, file), 'utf8')).code,
  );
  process.stdout.write(
    markdown(
      JSON.parse(fs.readFileSync(made, 'utf8')),
      kept && fs.existsSync(kept) ? JSON.parse(fs.readFileSync(kept, 'utf8')) : null,
      change,
    ),
  );
}

main();
