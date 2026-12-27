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
const os = require('node:os');
const { ICON_SIZES, filledIn, isPackageOf, linuxPackage, paperOf } = require('../arch');
const { leaveOut, tracesIn } = require('../traces');

const CORE = path.join(__dirname, '..', '..', 'mosaic');
const part = (/** @type {string} */ name) => fs.readFileSync(path.join(CORE, 'installer', 'linux', name), 'utf8');

test('the PKGBUILD has its version and its files’ sums filled in', () => {
  const text = filledIn(part('PKGBUILD'), '1.2.3', ['aa', 'bb']);
  assert.match(text, /^pkgver=1\.2\.3$/m);
  assert.match(text, /^sha256sums=\(\n {2}aa\n {2}bb\n\)$/m);
  assert.match(filledIn(part('PKGBUILD'), '1.2.0-beta', []), /^pkgver=1\.2\.0beta$/m, 'pacman takes no hyphen');
  assert.throws(() => filledIn('pkgname=x\n', '1', []), /pkgver=0/);
});

/**
 * A new empty folder, gone after the test.
 *
 * @param {import('node:test').TestContext} t
 * @returns {string}
 */
function folderFor(t) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'mosaic-unit-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

test('the package for Linux goes in a release only if it’s of its version, from its source, and arrived whole', (t) => {
  const folder = folderFor(t);
  const file = path.join(folder, 'mosaic-browser-1.2-1-x86_64.pkg.tar.zst');
  assert.equal(linuxPackage(folder, '1.2', 'abc'), null, 'one that isn’t there');
  fs.writeFileSync(file, 'a package');
  assert.throws(() => linuxPackage(folder, '1.2', 'abc'), /\.from isn't beside/);
  fs.writeFileSync(`${file}.from`, paperOf(file, 'abc'));
  assert.equal(linuxPackage(folder, '1.2', 'abc'), file);
  assert.equal(linuxPackage(folder, '1.2.1', 'abc'), null, 'another version’s');
  assert.throws(() => linuxPackage(folder, '1.2', 'def'), /another source \(abc\) than this \(def\)/);
  fs.writeFileSync(file, 'a pack');
  assert.throws(() => linuxPackage(folder, '1.2', 'abc'), /isn't the file/);
  assert.ok(isPackageOf('1.2-beta', 'mosaic-browser-1.2beta-2-x86_64.pkg.tar.zst'));
  assert.ok(!isPackageOf('1.2', 'mosaic-browser-1.2-1-x86_64.pkg.tar.zst.from'));
});

test('what a release would say of the computer it’s made on is left out, and found if it isn’t', (t) => {
  const folder = folderFor(t);
  const generated = path.join(folder, 'modules', 'RFPTargetConstants.sys.mjs');
  fs.mkdirSync(path.dirname(generated));
  for (const [root, said] of [
    ['/home/me/mosaic', '/home/me/mosaic/src'],
    ['C:\\Users\\me\\mosaic', 'C:/Users/me/mosaic/src'],
    ['C:\\Users\\me\\mosaic', 'C:\\Users\\me\\mosaic\\src'],
  ]) {
    fs.writeFileSync(generated, `// See it.py, ${said}/a.inc, ${said}/b.inc\nexport const A = 1;\n`);
    assert.deepEqual(tracesIn(folder, [root]), [path.join('modules', 'RFPTargetConstants.sys.mjs')], said);
    leaveOut(folder, root);
    assert.equal(fs.readFileSync(generated, 'utf8'), '// See it.py, src/a.inc, src/b.inc\nexport const A = 1;\n', said);
    assert.deepEqual(tracesIn(folder, [root]), [], said);
  }
  fs.writeFileSync(path.join(folder, 'a.exe'), Buffer.from('C:\\Users\\me\\b.pdb', 'utf16le'));
  assert.deepEqual(tracesIn(folder, ['C:\\Users\\me']), ['a.exe'], 'as Windows’ programs have their texts');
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
