/**
 * @file
 * Our patches to Firefox (mosaic/patches), put on src/:
 *
 *   npm run patches
 *
 * Firefox is changed from outside wherever it can be (our branding folder
 * brings our code into the build; Firefox's startup categories start it),
 * so a patch is only for what can't be: one per Firefox file, named after
 * its path (browser/base/content/browser.js is
 * browser-base-content-browser.js.patch), kept to a few lines. There are
 * four now, all the installer's (BUILDING.md: Changing Firefox itself). Each
 * is put on unless it's on already; one that no longer fits (Firefox
 * changed there) stops it, saying which, to be redone by hand.
 */
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { SRC, CORE, env } = require('./env');

const PATCHES = path.join(CORE, 'patches');

/**
 * Our patches' files (mosaic/patches/*.patch), in the order of their names;
 * none if there's no such folder.
 *
 * @returns {string[]} their paths
 */
function patches() {
  if (!fs.existsSync(PATCHES)) return [];
  return fs
    .readdirSync(PATCHES)
    .filter((name) => name.endsWith('.patch'))
    .sort()
    .map((name) => path.join(PATCHES, name));
}

/**
 * git, with `args`, run in Firefox's source (src/) with our git settings
 * (env.js); its output kept, not shown. It doesn't throw if git fails: the
 * result's `status` says.
 *
 * @param {string[]} args
 * @returns {import('node:child_process').SpawnSyncReturns<string>}
 */
const git = (args) => spawnSync('git', args, { cwd: SRC, env: env(), encoding: 'utf8' });

/**
 * Every patch put on Firefox's source, unless it's on already; how many were,
 * said. Throws at the first that no longer fits, naming it.
 *
 * @throws {Error} if a patch no longer fits Firefox; git's own words in its
 *   message
 */
function apply() {
  const all = patches();
  let applied = 0;
  for (const file of all) {
    if (git(['apply', '--reverse', '--check', file]).status === 0) continue;
    const result = git(['apply', '--3way', file]);
    if (result.status !== 0)
      throw new Error(`The patch ${path.basename(file)} no longer fits Firefox:\n${result.stderr}`);
    applied++;
  }
  console.log(`Patches: ${all.length} (${applied} put on now, ${all.length - applied} on already).`);
}

/**
 * Every patch on Firefox's source, as packaging needs: one that isn't
 * would ship without it, unsaid (the one confining Tor and the torrent
 * service is checked by what it puts in, too). Throws if one isn't.
 *
 * @throws {Error} if Firefox's source isn't at package.json's commit, a patch
 *   isn't on, or the helpers' confinement isn't in
 */
function check() {
  const { COMMIT, TAG } = require('./env');
  const head = git(['rev-parse', 'HEAD']).stdout.trim();
  if (COMMIT && head !== COMMIT)
    throw new Error(`Firefox's source is at ${head}, not ${TAG}'s ${COMMIT} as package.json has it (npm run sync)`);
  const off = patches().filter((file) => git(['apply', '--reverse', '--check', file]).status !== 0);
  if (off.length)
    throw new Error(
      `Patches not on Firefox's source: ${off.map((file) => path.basename(file)).join(', ')} (npm run sync)`,
    );
  const worker = path.join(SRC, 'toolkit', 'modules', 'subprocess', 'subprocess_win.worker.js');
  if (!fs.existsSync(worker) || !fs.readFileSync(worker, 'utf8').includes('CreateProcessAsUserW')) {
    throw new Error("The helpers' confinement isn't in Firefox's subprocess worker (npm run sync)");
  }
}

module.exports = { apply, check, patches };

if (require.main === module) {
  try {
    apply();
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
