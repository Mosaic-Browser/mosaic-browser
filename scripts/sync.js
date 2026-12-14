/**
 * @file
 * Firefox at the version in package.json, with ours beside it:
 *
 *   npm run sync
 *
 * 1. src/ is Firefox at exactly that release's tag, fetched shallow (that
 *    one version, not its history), or moved to it if it's at another.
 * 2. Ours: our code (mosaic/, the interface too) linked into Firefox's tree
 *    as src/mosaic, since Firefox builds only what's inside its own tree
 *    (link, below); and our patches (patches.js: the installer's,
 *    mosaic/patches).
 *
 * Run again after changing the version: the same steps take it there.
 */
const fs = require('node:fs');
const path = require('node:path');
const { SRC, CORE, CORE_IN_FIREFOX, TAG, COMMIT, FIREFOX, run } = require('./env');

const FIREFOX_URL = 'https://github.com/mozilla-firefox/firefox';

// Ours, inside Firefox's tree, and the builds: not Firefox's to track.
const OURS_IN_FIREFOX = ['/mosaic/', '/obj-*/'];

/**
 * src/mosaic made a link to mosaic/ (a directory junction, which Windows
 * lets anyone make): a file there is the file here, so nothing is copied and
 * an edit here is what the next build takes. Left as it is if it's already
 * that link.
 *
 * @throws {Error} if something else is at src/mosaic (a folder of its own,
 *   or a link to elsewhere): never replaced, since it may hold work
 */
function link() {
  let there = null;
  try {
    there = fs.lstatSync(CORE_IN_FIREFOX);
  } catch {
    // (Nothing there yet.)
  }
  if (!there) return fs.symlinkSync(CORE, CORE_IN_FIREFOX, 'junction');
  const same =
    there.isSymbolicLink() && fs.realpathSync(CORE_IN_FIREFOX).toLowerCase() === fs.realpathSync(CORE).toLowerCase();
  if (!same) throw new Error("src/mosaic is there, and isn't the link to mosaic/: move it away, and run this again");
}

/**
 * The header's steps: src/ put at package.json's tag (cloned shallow if it
 * isn't there; fetched and moved to it otherwise), and not taken if the tag is
 * no longer the commit package.json names; ours and the builds left out of what
 * Firefox's git tracks; our code linked in as src/mosaic if it isn't; our
 * patches put on.
 */
function main() {
  if (!fs.existsSync(path.join(SRC, '.git'))) {
    run('git', ['clone', '--depth', '1', '--branch', TAG, '--single-branch', FIREFOX_URL, 'src']);
  } else {
    run('git', ['fetch', '--depth', '1', 'origin', 'tag', TAG, '--no-tags'], SRC);
    run('git', ['checkout', '--force', `refs/tags/${TAG}`], SRC);
  }
  // (The tag where it was: Firefox's commit as package.json names it.)
  const head = require('node:child_process')
    .spawnSync('git', ['rev-parse', 'HEAD'], { cwd: SRC, encoding: 'utf8' })
    .stdout.trim();
  if (COMMIT && head !== COMMIT) throw new Error(`${TAG} is ${head}, not ${COMMIT} as package.json has it: not taken`);
  const exclude = path.join(SRC, '.git', 'info', 'exclude');
  const listed = fs.existsSync(exclude) ? fs.readFileSync(exclude, 'utf8').split(/\r?\n/) : [];
  const ours = OURS_IN_FIREFOX.filter((line) => !listed.includes(line));
  if (ours.length) fs.appendFileSync(exclude, `\n# Mosaic Browser's (scripts/sync.js)\n${ours.join('\n')}\n`);
  link();
  require('./patches').apply();
  console.log(`\nFirefox ${FIREFOX}: in src/, with ours.`);
}

try {
  main();
} catch (error) {
  console.error(`\n${error.message}`);
  process.exit(1);
}
