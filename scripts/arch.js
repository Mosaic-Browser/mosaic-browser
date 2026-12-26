/**
 * @file
 * The browser as a package for Arch Linux and what's made from it (CachyOS...),
 * from the archive mach package makes there (npm run package, on Linux:
 * scripts/build.js): its parts put together in dist/arch (mosaic/installer/linux:
 * its PKGBUILD, command and menu entry), and makepkg run on them.
 */
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { ROOT, CORE } = require('./env');

const PARTS = path.join(CORE, 'installer', 'linux');
const NAME = 'mosaic-browser';
const ICON_SIZES = [16, 22, 24, 32, 48, 64, 128, 256]; // (the branding's; the PKGBUILD's _sizes)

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
  // (A version with a hyphen, 1.2.0-beta, isn't one of pacman's.)
  put('pkgver=0', `pkgver=${version.replace(/-/g, '')}`);
  put('sha256sums=()', `sha256sums=(\n${sums.map((sum) => `  ${sum}`).join('\n')}\n)`);
  return text;
}

/**
 * The package made, if there's makepkg here; its parts are there either way.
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
    return createHash('sha256').update(fs.readFileSync(from)).digest('hex');
  });
  const kept = fs.readFileSync(path.join(PARTS, 'PKGBUILD'), 'utf8');
  fs.writeFileSync(path.join(folder, 'PKGBUILD'), filledIn(kept, version, sums));
  // (Without what it needs to run: it's not run here, only packed.)
  const made = spawnSync('makepkg', ['--force', '--nodeps', '--clean'], {
    cwd: folder,
    stdio: 'inherit',
    env: { ...process.env, PKGDEST: folder, PKGEXT: '.pkg.tar.zst' },
  });
  if (made.error) return null;
  if (made.status !== 0) throw new Error(`makepkg failed (exit ${made.status}): ${folder}`);
  const name = fs.readdirSync(folder).find((file) => file.endsWith('.pkg.tar.zst'));
  if (!name) throw new Error(`makepkg made no package in ${folder}`);
  return path.join(folder, name);
}

module.exports = { archPackage, filledIn, ICON_SIZES };
