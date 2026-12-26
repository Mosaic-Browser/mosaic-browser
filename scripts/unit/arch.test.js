/**
 * @file
 * The package for Arch Linux (scripts/arch.js, mosaic/installer/linux): its
 * PKGBUILD filled in, and its parts agreeing with each other.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ICON_SIZES, filledIn } = require('../arch');

const CORE = path.join(__dirname, '..', '..', 'mosaic');
const part = (/** @type {string} */ name) => fs.readFileSync(path.join(CORE, 'installer', 'linux', name), 'utf8');

test('the PKGBUILD has its version and its files’ sums filled in', () => {
  const text = filledIn(part('PKGBUILD'), '1.2.3', ['aa', 'bb']);
  assert.match(text, /^pkgver=1\.2\.3$/m);
  assert.match(text, /^sha256sums=\(\n {2}aa\n {2}bb\n\)$/m);
  assert.match(filledIn(part('PKGBUILD'), '1.2.0-beta', []), /^pkgver=1\.2\.0beta$/m, 'pacman takes no hyphen');
  assert.throws(() => filledIn('pkgname=x\n', '1', []), /pkgver=0/);
});

test('every icon the PKGBUILD installs is given to it, and is the branding’s', () => {
  const sizes = /^_sizes=\((.+)\)$/m.exec(part('PKGBUILD'))?.[1].split(' ').map(Number);
  assert.deepEqual(sizes, ICON_SIZES);
  for (const size of ICON_SIZES) assert.ok(fs.existsSync(path.join(CORE, 'branding', `default${size}.png`)), `${size}`);
});

test('one link or file alone is said to be from another app, as Windows says it; anything else is as given', (t) => {
  if (process.platform === 'win32') return t.skip('a shell script');
  const script = part('mosaic-browser').replace(/^exec .*$/m, 'printf "%s\\n" "$@"');
  const given = (/** @type {string[]} */ ...args) =>
    spawnSync('sh', ['-c', script, 'sh', ...args], { encoding: 'utf8' }).stdout;
  assert.equal(given('https://a.example/?q=a b'), '-osint\n-url\nhttps://a.example/?q=a b\n');
  assert.equal(given('/home/a b.html'), '-osint\n-url\n/home/a b.html\n');
  assert.equal(given('--private-window'), '--private-window\n');
  assert.equal(given('--new-tab', 'https://a.example/'), '--new-tab\nhttps://a.example/\n');
  assert.equal(given(...Array(10).fill('x')), 'x\n'.repeat(10));
  assert.equal(given(''), '\n');
  assert.equal(given().trim(), '');
});

test('the desktop finds the browser by one name: its menu entry, its command and who it says it is', () => {
  const entry = part('mosaic-browser.desktop');
  const command = part('mosaic-browser');
  assert.match(entry, /^StartupWMClass=mosaic-browser$/m);
  assert.match(entry, /^Exec=\/usr\/bin\/mosaic-browser %u$/m);
  assert.match(command, /^export MOZ_APP_LAUNCHER=\/usr\/bin\/mosaic-browser$/m, 'not to be made the default browser');
  assert.match(command, /^export MOZ_LEGACY_HOME=1$/m, 'its profiles’ folder isn’t always the same one');
  assert.match(command, /mosaic -app \/opt\/mosaic-browser\/browser\/mosaic\.ini "\$@"$/m, '-app isn’t first');
});
