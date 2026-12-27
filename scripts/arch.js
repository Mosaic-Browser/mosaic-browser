/**
 * @file
 * The browser as a package for Arch Linux and what's made from it (CachyOS...),
 * from the archive mach package makes there (npm run package, on Linux:
 * scripts/build.js): its parts put together in dist/arch (mosaic/installer/linux:
 * its PKGBUILD, command and menu entry), and makepkg run on them. On Windows, the
 * one made there found beside the installer, to go in the same release.
 */
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { ROOT, CORE } = require('./env');
const { tracesIn } = require('./traces');

const PARTS = path.join(CORE, 'installer', 'linux');
const NAME = 'mosaic-browser';
const PACKAGER = 'Mosaic Browser <https://github.com/Mosaic-Browser/mosaic-browser>';
const ICON_SIZES = [16, 22, 24, 32, 48, 64, 128, 256]; // (the branding's; the PKGBUILD's _sizes)

/**
 * A version as pacman takes it: with no hyphen (1.2.0-beta isn't one).
 *
 * @param {string} version
 * @returns {string}
 */
const pacmans = (version) => version.replace(/-/g, '');

/**
 * Whether `name` is a package's file's of that version (whichever its release,
 * the number pacman has after it).
 *
 * @param {string} version
 * @param {string} name
 * @returns {boolean}
 */
function isPackageOf(version, name) {
  const start = `${NAME}-${pacmans(version)}-`;
  return name.startsWith(start) && /^\d+-x86_64\.pkg\.tar\.zst$/.test(name.slice(start.length));
}

/**
 * The PKGBUILD's text with its version and its files' sums filled in.
 *
 * @param {string} text the one kept (mosaic/installer/linux/PKGBUILD)
 * @param {string} version
 * @param {string[]} sums SHA-256, in the order it lists its files
 * @returns {string}
 */
function filledIn(text, version, sums) {
  const put = (/** @type {string} */ from, /** @type {string} */ to) => {
    if (!text.includes(`\n${from}\n`)) throw new Error(`The PKGBUILD has no ${from} to fill in`);
    text = text.replace(`\n${from}\n`, `\n${to}\n`);
  };
  put('pkgver=0', `pkgver=${pacmans(version)}`);
  put('sha256sums=()', `sha256sums=(\n${sums.map((sum) => `  ${sum}`).join('\n')}\n)`);
  return text;
}

/**
 * makepkg, run on the parts in `folder`, the package put there too. It writes in
 * the package where it was made, by whom, and every package installed on the
 * computer (.BUILDINFO): so it's run in a folder that says nothing, in the
 * project's name, and told of no packages.
 *
 * @param {string} folder
 * @returns {boolean} false: there's no makepkg here
 */
function makepkg(folder) {
  const where = fs.mkdtempSync('/tmp/mosaic-browser-');
  try {
    for (const name of fs.readdirSync(folder)) fs.symlinkSync(path.join(folder, name), path.join(where, name));
    // (Without what it needs to run: it's not run here, only packed.)
    const made = spawnSync('makepkg', ['--force', '--nodeps', '--clean'], {
      cwd: where,
      stdio: 'inherit',
      env: {
        ...process.env,
        ...{ BUILDDIR: where, SRCDEST: where, PKGDEST: folder },
        ...{ PKGEXT: '.pkg.tar.zst', PACKAGER, PACMAN: 'true' },
      },
    });
    if (made.error) return false;
    if (made.status !== 0) throw new Error(`makepkg failed (exit ${made.status}): ${folder}`);
    return true;
  } finally {
    fs.rmSync(where, { recursive: true, force: true });
  }
}

/**
 * Throws if the package at `file` says whose computer it was made on.
 *
 * @param {string} file
 */
function saysNothing(file) {
  const where = fs.mkdtempSync('/tmp/mosaic-browser-');
  try {
    const out = spawnSync('bsdtar', ['-xf', file, '-C', where], { encoding: 'utf8' });
    if (out.status !== 0) throw new Error(`Couldn't read ${path.basename(file)} (bsdtar: ${out.stderr})`);
    const traces = tracesIn(where);
    if (/^installed = /m.test(fs.readFileSync(path.join(where, '.BUILDINFO'), 'utf8')))
      traces.push('.BUILDINFO (the packages installed here)');
    if (traces.length) throw new Error(`The package says whose computer it's from, in ${traces.join(', ')}`);
  } finally {
    fs.rmSync(where, { recursive: true, force: true });
  }
}

/**
 * What's in this folder's commit, by git's id of the whole of it: the same for the
 * same files, where the commit's own is another once it's rebased into master.
 *
 * @returns {string} the id, and that there are changes since, if there are
 */
function source() {
  const git = (/** @type {string[]} */ ...args) =>
    spawnSync('git', args, { cwd: ROOT, encoding: 'utf8' }).stdout?.trim() ?? '';
  const id = git('rev-parse', 'HEAD^{tree}') || 'unknown';
  return git('status', '--porcelain', '--untracked-files=no') ? `${id}, with changes not committed` : id;
}

const sha256 = (/** @type {string} */ file) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');

/**
 * What goes with a package to the computer the release is signed on (`<its
 * name>.from`): the source it was made from, and its sum.
 *
 * @param {string} file the package
 * @param {string} from the source (source)
 * @returns {string}
 */
const paperOf = (file, from) => `source ${from}\n${sha256(file)}  ${path.basename(file)}\n`;

/**
 * The package for Linux to go in a release with the installer: made on Linux and
 * put in `folder` by hand, with its paper (BUILDING.md: For Linux too).
 *
 * @param {string} folder the build's dist folder
 * @param {string} version Mosaic Browser's
 * @param {string} [from] the source the release is made from
 * @returns {string|null} its path; null if there's none of this version. Throws
 *   if it's from another source, or didn't arrive whole
 */
function linuxPackage(folder, version, from = source()) {
  const name = fs.readdirSync(folder).find((file) => isPackageOf(version, file));
  if (!name) return null;
  const file = path.join(folder, name);
  if (!fs.existsSync(`${file}.from`))
    throw new Error(`${name}.from isn't beside ${name}: it's made with it, and says what from`);
  const paper = fs.readFileSync(`${file}.from`, 'utf8');
  const its = /^source (.*)$/m.exec(paper)?.[1];
  if (its !== from)
    throw new Error(`${name} was made from another source (${its}) than this (${from}): make it again from this`);
  if (paper !== paperOf(file, from)) throw new Error(`${name} isn't the file ${name}.from is for: copy both again`);
  return file;
}

/**
 * The package made, if there's makepkg here; its parts are there either way. Beside
 * it, what's to go with it to the computer the release is signed on (paperOf).
 *
 * @param {string} dist the build's dist folder
 * @param {string} archive the archive's path, mach package's
 * @param {string} version Mosaic Browser's
 * @returns {string|null} the package's path; null if there's no makepkg
 */
function archPackage(dist, archive, version) {
  const folder = path.join(dist, 'arch');
  fs.rmSync(folder, { recursive: true, force: true });
  fs.mkdirSync(folder);
  /** @type {[string, string][]} in the PKGBUILD's order: [its name there, where it's from] */
  const files = [
    [`${NAME}.tar.xz`, archive],
    [NAME, path.join(PARTS, NAME)],
    [`${NAME}.desktop`, path.join(PARTS, `${NAME}.desktop`)],
    ['LICENSE', path.join(ROOT, 'LICENSE')],
    ...ICON_SIZES.map((size) => [`${size}.png`, path.join(CORE, 'branding', `default${size}.png`)]),
  ];
  const sums = files.map(([name, from]) => {
    fs.copyFileSync(from, path.join(folder, name));
    return sha256(from);
  });
  const kept = fs.readFileSync(path.join(PARTS, 'PKGBUILD'), 'utf8');
  fs.writeFileSync(path.join(folder, 'PKGBUILD'), filledIn(kept, version, sums));
  if (!makepkg(folder)) return null;
  const name = fs.readdirSync(folder).find((file) => file.endsWith('.pkg.tar.zst'));
  if (!name) throw new Error(`makepkg made no package in ${folder}`);
  const made = path.join(folder, name);
  saysNothing(made);
  fs.writeFileSync(`${made}.from`, paperOf(made, source()));
  return made;
}

module.exports = { archPackage, filledIn, isPackageOf, linuxPackage, paperOf, ICON_SIZES };
