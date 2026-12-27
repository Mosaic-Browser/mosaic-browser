/**
 * @file
 * What a release would say of the computer it's made on, kept out of it (npm run
 * package: scripts/build.js, scripts/arch.js): the folder it was built in, which
 * has its person's name in it.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { ROOT } = require('./env');

// Firefox's files, in dist/bin, whose first lines say what each was made from by
// its whole path, as the build makes them.
const GENERATED = ['modules/RFPTargetConstants.sys.mjs'];

/**
 * A folder's path, each way a file may have it.
 *
 * @param {string} folder
 * @returns {string[]}
 */
const waysOf = (folder) => [
  ...new Set([folder, folder.replace(/\\/g, '/'), folder.replace(/\\/g, '\\\\'), folder.replace(/\//g, '\\')]),
];

/**
 * The folders that say whose computer it is: this one, and its person's own (not
 * one as short as /root, which other people's programs have in them too).
 *
 * @returns {string[]}
 */
function folders() {
  const home = os.homedir();
  return home.split(/[\\/]/).filter(Boolean).length > 1 ? [ROOT, home] : [ROOT];
}

/**
 * This folder's path taken out of Firefox's generated files: what's left of each
 * path in them begins at src/.
 *
 * @param {string} bin the build's dist/bin
 * @param {string} [root] the folder
 */
function leaveOut(bin, root = ROOT) {
  for (const name of GENERATED) {
    const file = path.join(bin, name);
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, 'utf8');
    let without = text;
    for (const way of waysOf(root)) without = without.replaceAll(`${way}/`, '').replaceAll(`${way}\\`, '');
    if (without !== text) fs.writeFileSync(file, without);
  }
}

/**
 * The files under `folder` that have one of `said` in them. (Firefox's archives,
 * omni.ja, keep their files as they are: they're looked through too.)
 *
 * @param {string} folder
 * @param {string[]} [said] folders' paths
 * @returns {string[]} the files' paths, from `folder`
 */
function tracesIn(folder, said = folders()) {
  const wanted = said.flatMap(waysOf).flatMap((way) => [Buffer.from(way, 'utf8'), Buffer.from(way, 'utf16le')]);
  return fs
    .readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.join(entry.parentPath, entry.name))
    .filter((file) => {
      const held = fs.readFileSync(file);
      return wanted.some((way) => held.includes(way));
    })
    .map((file) => path.relative(folder, file));
}

module.exports = { leaveOut, tracesIn };
