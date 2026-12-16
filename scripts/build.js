/**
 * @file
 * Building Mosaic Browser:
 *
 *   npm run build -- artifact        Firefox's compiled parts as Mozilla built them for
 *                                    this release, with ours: minutes (obj-artifact)
 *   npm run build -- dev             everything, compiled here: hours the first time (obj-dev)
 *   npm run build -- artifact faster only what's ours, again (after changing it): seconds
 *   npm run configure -- <name>      the build folder set up, nothing built
 *   npm run clobber -- <name>        the build folder emptied, for when mach asks
 *                                    (a new Firefox that changed its CLOBBER file)
 *   npm run package -- <name>        a zip of the browser, to run anywhere, and
 *                                    its installer, to give to someone
 *   npm run uninstaller-check        what the uninstaller deletes with "Also delete my
 *                                    data", checked on stand-ins: seconds (a package
 *                                    is made only if it passes)
 *
 * The build runs below normal priority, so the computer stays usable while it does.
 */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { ROOT, SRC, CORE, mach } = require('./env');

// The program's name in the package and the installer (MOZ_APP_NAME: our
// app's basename, Mosaic, in lower case).
const APP = 'mosaic';
// The name people see (the program's details in Windows, the installer's,
// the file they download); APP is the program's file and its packages.
const DISPLAY_NAME = 'Mosaic Browser';
const DOWNLOAD_NAME = 'mosaic-browser';
const ICON = path.join(CORE, 'branding', 'firefox.ico');

/**
 * rcedit (the build folder's node_modules): an exe's icon (its first: the
 * one Explorer shows; `icon: false`, left as it is) and the name its
 * properties give, changed in place.
 *
 * @param {string} exe its path
 * @param {Record<string, string>} strings its version strings to set
 *   (FileDescription, ProductName...)
 * @param {object} [options]
 * @param {boolean} [options.icon=true] false: its icon left as it is
 */
function rcedit(exe, strings, { icon = true } = {}) {
  const tool = path.join(ROOT, 'node_modules', 'rcedit', 'bin', 'rcedit-x64.exe');
  if (!fs.existsSync(tool)) throw new Error('No rcedit: npm install, in this folder');
  const args = icon ? [exe, '--set-icon', ICON] : [exe];
  for (const [key, value] of Object.entries(strings)) args.push('--set-version-string', key, value);
  const result = spawnSync(tool, args, { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`rcedit couldn't change ${path.basename(exe)} (exit ${result.status})`);
}

// Every icon Firefox's program has that Windows shows, ours (branding/): its
// own (1, Explorer's and the shortcuts'), its windows' and so the taskbar's
// (32512: Windows' IDI_APPLICATION, which rcedit doesn't reach), the taskbar
// menu's new window, new tab and private window (3, 4, 5), and the files it
// opens, web pages and PDFs (2, 6). (toolkit/xre/nsNativeAppSupportWin.h;
// browser/app/splash.rc.) By scripts/icons.ps1, with Windows' own resource
// updating.
const ICONS = {
  1: 'firefox.ico',
  2: 'document.ico',
  3: 'newwindow.ico',
  4: 'newtab.ico',
  5: 'pbmode.ico',
  6: 'document_pdf.ico',
  32512: 'firefox.ico',
};
const ICONS_SCRIPT = path.join(__dirname, 'icons.ps1');

/**
 * Every icon ICONS lists put into `exe`, in place (scripts/icons.ps1, run by
 * PowerShell). Throws if it can't be.
 *
 * @param {string} exe its path
 */
function iconsAsOurs(exe) {
  const spec = Object.entries(ICONS)
    .map(([id, file]) => `${id}=${path.join(CORE, 'branding', file)}`)
    .join(';');
  const result = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', ICONS_SCRIPT, '-Exe', exe, '-Icons', spec],
    { encoding: 'utf8' },
  );
  if (result.status !== 0)
    throw new Error(`Couldn't change ${path.basename(exe)}'s icons: ${(result.stderr || result.stdout || '').trim()}`);
  console.log(`${path.basename(exe)}: ${result.stdout.trim()}`);
}

/**
 * An artifact build's program is Mozilla's firefox.exe, with Firefox's icon;
 * the package takes <APP>.exe, and leaves it out if there's none (so the zip
 * and the installer had no program at all). Ours, then: a copy, with our
 * icons (the window's, the taskbar's, the shortcuts': iconsAsOurs) and our
 * name. A build of everything (dev) makes its own. (Made as a temporary
 * file first, so one that's running isn't half changed.)
 *
 * @param {string} dist the build's dist folder (src/obj-<name>/dist)
 */
function programAsOurs(dist) {
  const mozillas = path.join(dist, 'bin', 'firefox.exe');
  if (!fs.existsSync(mozillas)) return;
  const ours = path.join(dist, 'bin', `${APP}.exe`);
  const making = `${ours}.making`;
  fs.copyFileSync(mozillas, making);
  try {
    rcedit(
      making,
      {
        FileDescription: DISPLAY_NAME,
        ProductName: DISPLAY_NAME,
        CompanyName: DISPLAY_NAME,
        InternalName: APP,
        OriginalFilename: `${APP}.exe`,
      },
      { icon: false },
    );
    iconsAsOurs(making);
    buildIdAsOurs(making);
    fs.renameSync(making, ours);
  } finally {
    fs.rmSync(making, { force: true });
  }
}

/**
 * The Start tile's settings: Windows looks for <program>.VisualElementsManifest.xml
 * beside the program, and the package takes ours (patches:
 * browser-installer-package-manifest.in.patch). Firefox's, copied.
 *
 * @param {string} dist the build's dist folder
 */
function visualElementsAsOurs(dist) {
  fs.copyFileSync(
    path.join(dist, 'bin', 'firefox.VisualElementsManifest.xml'),
    path.join(dist, 'bin', `${APP}.VisualElementsManifest.xml`),
  );
}

/**
 * The same for a build run from here (npm run run starts mosaic.exe when
 * there is one), so its window and taskbar button have our icon too: made
 * when there's none yet, or what it's made from is newer (Mozilla's
 * program, the artifacts fetched again; our icons; how they're put in).
 * Without rcedit it's left out, and firefox.exe runs.
 *
 * @param {string} dist the build's dist folder
 */
function devProgramAsOurs(dist) {
  const mozillas = path.join(dist, 'bin', 'firefox.exe');
  const ours = path.join(dist, 'bin', `${APP}.exe`);
  if (!fs.existsSync(mozillas)) return;
  const sources = [
    mozillas,
    ICONS_SCRIPT,
    __filename,
    ...Object.values(ICONS).map((file) => path.join(CORE, 'branding', file)),
  ];
  const newest = Math.max(...sources.map((file) => fs.statSync(file).mtimeMs));
  if (fs.existsSync(ours) && fs.statSync(ours).mtimeMs >= newest) return;
  try {
    programAsOurs(dist);
  } catch (error) {
    console.warn(`No ${APP}.exe for running from here (${error.message}): firefox.exe runs, with Firefox's icon`);
  }
}

/**
 * Firefox keeps a profile's compiled scripts (its startup cache) until the
 * program's build ID changes. An artifact build's is Mozilla's, compiled
 * into firefox.exe and the same for every build of ours, so one installed
 * over an older one ran the scripts the profile had kept from that one (the
 * sidebar and the + button's menu missing). Ours gets an ID of its own: the
 * time it's packaged, in Mozilla's form (14 digits, so the same length), in
 * place of Mozilla's in the program (the end of a longer string there, as
 * the linker shares them). The engine's own (xul.dll's) stays Mozilla's.
 * Only the major version counts as going back to an older one, so these
 * IDs needn't be later than any other (they are, anyway).
 *
 * @param {string} exe the program's path; changed in place
 */
function buildIdAsOurs(exe) {
  const bytes = fs.readFileSync(exe);
  const found = /buildid=(\d{14})\0/.exec(bytes.toString('latin1'));
  if (!found) throw new Error(`No build ID in ${path.basename(exe)} to make ours`);
  const id = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const mozillas = Buffer.from(`${found[1]}\0`, 'latin1');
  let places = 0;
  for (let at = bytes.indexOf(mozillas); at >= 0; at = bytes.indexOf(mozillas, at + mozillas.length)) {
    Buffer.from(id, 'latin1').copy(bytes, at);
    places++;
  }
  fs.writeFileSync(exe, bytes);
  console.log(`Build ID ${id}, in place of Mozilla's ${found[1]} (${places === 1 ? 'one place' : `${places} places`})`);
}

// Tor, for private tabs with Tor (mosaic/: modules/Tor.sys.mjs): the
// Tor Project's Expert Bundle for Windows, fetched once into
// vendor/downloads/tor and checked against the SHA-256 of the one whose
// signature was checked (Tor Browser Developers' key, EF6E 286D DA85 EA2A
// 4BA7 DE68 4E2C 6E87 9329 8290). Its tor.exe, GeoIP files and the licences
// that go with them, into dist/bin/tor: for a build to run, and the package
// to take (patches: browser-installer-package-manifest.in.patch). Not its
// pluggable transports (bridges, for where Tor itself is blocked). This
// tor.exe is under the GPL-3.0 (tor --version says so; Tor's own code is
// BSD): that license's text (Firefox's tree has GNU's, unchanged) and where
// its source is go with it, in docs.
const TOR = {
  version: '16.0.4 (tor 0.4.9.18)',
  url: 'https://dist.torproject.org/torbrowser/16.0.4/tor-expert-bundle-windows-x86_64-16.0.4.tar.gz',
  sha256: 'a604c095282582fb7a466a47c945715f0ea148cbe8bbfe71a070970c702dbbd9',
  gpl: ['third_party', 'python', 'yamllint', 'yamllint-1.37.1.dist-info', 'licenses', 'LICENSE'],
  source: [
    "tor.exe here is the Tor Project's own build of tor 0.4.9.18, from its Tor Expert",
    'Bundle 16.0.4 for Windows (x86_64), unchanged. That build is under the GNU',
    "General Public License, version 3 (gpl-3.0.txt); Tor's own code is under the",
    "3-clause BSD license (tor.txt, with the licenses of what it's built with).",
    '',
    'Its source: https://dist.torproject.org/tor-0.4.9.18.tar.gz',
    "How it's built: https://gitlab.torproject.org/tpo/applications/tor-browser-build",
    '(tag tbb-16.0.4-build1)',
    '',
  ].join('\r\n'),
  files: {
    'tor/tor.exe': 'tor.exe',
    'data/geoip': 'geoip',
    'data/geoip6': 'geoip6',
    'docs/tor.txt': 'docs/tor.txt',
    'docs/libevent.txt': 'docs/libevent.txt',
    'docs/openssl.txt': 'docs/openssl.txt',
    'docs/zlib.txt': 'docs/zlib.txt',
  },
};

/**
 * Tor (TOR: the bundle, its SHA-256 and what's taken from it) put into `dist`'s
 * bin/tor: fetched unless it's in vendor/downloads/tor already, checked,
 * unpacked, with its licences and where its source is. Nothing's done when that
 * version is there already.
 *
 * @param {string} dist the build's dist folder
 */
async function torIntoDist(dist) {
  const into = path.join(dist, 'bin', 'tor');
  const marker = path.join(into, 'version.txt');
  if (fs.existsSync(marker) && fs.readFileSync(marker, 'utf8').trim() === `Tor Expert Bundle ${TOR.version}`) return;
  const downloads = path.join(ROOT, 'vendor', 'downloads', 'tor');
  const bundle = path.join(downloads, path.basename(TOR.url));
  if (!fs.existsSync(bundle)) {
    console.log(`Fetching Tor (${TOR.url})...`);
    const response = await fetch(TOR.url);
    if (!response.ok) throw new Error(`Couldn't fetch Tor: ${response.status} ${response.statusText}`);
    fs.mkdirSync(downloads, { recursive: true });
    fs.writeFileSync(bundle, Buffer.from(await response.arrayBuffer()));
  }
  const sha256 = require('node:crypto').createHash('sha256').update(fs.readFileSync(bundle)).digest('hex');
  if (sha256 !== TOR.sha256) throw new Error(`Tor's bundle isn't the one checked (SHA-256 ${sha256}): ${bundle}`);
  // (Windows' own tar: Git's would take C: for a computer's name.)
  const unpacked = fs.mkdtempSync(path.join(os.tmpdir(), 'mosaic-tor-'));
  const tar = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe');
  const result = spawnSync(tar, ['-xzf', bundle, '-C', unpacked, ...Object.keys(TOR.files)], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Couldn't unpack Tor's bundle (tar exit ${result.status})`);
  fs.rmSync(into, { recursive: true, force: true });
  for (const [from, to] of Object.entries(TOR.files)) {
    fs.mkdirSync(path.dirname(path.join(into, to)), { recursive: true });
    fs.copyFileSync(path.join(unpacked, from), path.join(into, to));
  }
  fs.copyFileSync(path.join(SRC, ...TOR.gpl), path.join(into, 'docs', 'gpl-3.0.txt'));
  fs.writeFileSync(path.join(into, 'docs', 'source.txt'), TOR.source);
  fs.writeFileSync(marker, `Tor Expert Bundle ${TOR.version}\n`);
  fs.rmSync(unpacked, { recursive: true, force: true });
  console.log(`Tor ${TOR.version}: ${path.relative(ROOT, into)}`);
}

// Transmission, for torrents (mosaic/: modules/Torrents.sys.mjs): its
// background service, transmission-daemon, run as its own process and
// driven over a local connection with a password. From Transmission's own
// Windows installer (signed by SignPath Foundation for the project), fetched
// once into vendor/downloads/transmission and checked against the SHA-256
// GitHub gives for it; its files taken out without installing anything
// (msiexec /a), and only the service and the libraries it needs (curl,
// OpenSSL, zlib) copied into dist/bin/transmission, with Microsoft's C++
// runtime from Firefox's own (the installer leaves that to Windows). Not
// its app, web interface or tools. For a build to run, and the package to
// take (patches: browser-installer-package-manifest.in.patch). Transmission
// is under the GPL (2 or 3; GNU's text from Firefox's tree), unchanged, its
// source said where; the libraries' licences from Firefox's tree too.
const TRANSMISSION = {
  version: '4.1.5',
  url: 'https://github.com/transmission/transmission/releases/download/4.1.5/transmission-4.1.5-x64.msi',
  sha256: '207d227441a3a2109b9ab8497465a356aaea24a2dda59774165f30995176ae29',
  files: ['transmission-daemon.exe', 'libcurl.dll', 'libssl-3-x64.dll', 'libcrypto-3-x64.dll', 'z.dll'],
  runtime: ['msvcp140.dll', 'vcruntime140.dll', 'vcruntime140_1.dll'],
  licences: {
    'gpl-3.0.txt': ['third_party', 'python', 'yamllint', 'yamllint-1.37.1.dist-info', 'licenses', 'LICENSE'],
    'curl.txt': ['toolkit', 'crashreporter', 'google-breakpad', 'src', 'third_party', 'curl', 'COPYING'],
    'openssl.txt': ['third_party', 'rust', 'serde', 'LICENSE-APACHE'],
    'zlib.txt': ['modules', 'zlib', 'LICENSE'],
  },
  source: [
    "transmission-daemon.exe here is the Transmission project's own build of",
    'Transmission 4.1.5 for Windows (x64), from its installer',
    '(transmission-4.1.5-x64.msi), unchanged, with the libraries it came with:',
    'curl 8.16.0 (curl.txt), OpenSSL 3.5.4 (Apache License 2.0: openssl.txt) and',
    'zlib 1.3.2 (zlib.txt). Transmission is under the GNU General Public License,',
    'version 2 or 3 (gpl-3.0.txt). msvcp140.dll and vcruntime140*.dll are',
    "Microsoft's Visual C++ runtime, as Firefox ships it.",
    '',
    'Its source: https://github.com/transmission/transmission/releases/tag/4.1.5',
    '(transmission-4.1.5.tar.xz)',
    '',
  ].join('\r\n'),
};

// Firefox's own text in the interface's languages (ours is in mosaic:
// modules/L10n.sys.mjs): Mozilla's language packs for this release, one for
// each language we translate into, fetched once into
// vendor/downloads/langpacks and checked against the SHA-256 Mozilla lists
// for each (archive.mozilla.org/pub/firefox/releases/<version>/SHA256SUMS:
// win64/xpi/<code>.xpi); signed by Mozilla too, which Firefox checks before
// it installs one. Into dist/bin/distribution/extensions, whose add-ons
// Firefox installs into a profile as it starts (and again for a new
// version), and the package takes. A new Firefox: these again, from its
// SHA256SUMS.
const LANGPACKS = {
  firefox: '162.0.1',
  sha256: {
    ar: '08e0c7654b7968a215b053b88a5a027316cc9281601c1da350969dcca140dc95',
    bn: '9dc6cc191b4dbca7c834c6dece07fce2a9e8ddde2933ad8029bfbdfac63a3949',
    cs: '81416f0b7c162964af6980e40077db7829d501e904c600d4fdf0791bfc7a11bd',
    de: 'adeaa1568c79e7e75d7ebd1fe652879e330a091ac5ac15cc4d2c8b6fda5d3400',
    'es-ES': 'f9bd83fe4579e5ac7924762a86c6a1e30134c6f0c8efdfe32117aaba30b907fb',
    fa: '266cf678e1ca06997c6c0c835dc5b220bae6f24e0357e301d2648cb67c853452',
    fr: 'bfe4a8ae39bbe0206753cd2c9b65af91a39edbb0e1fcec4d11ddf19b1d11d978',
    he: 'f0f527110f9421caba7c4e59ab755836d5e1feb29162e92bd861282ee6bbb2eb',
    'hi-IN': 'ccb26969d1213d5650f5609567651a0637a497c1650a8a7595ed9d1b298fe376',
    id: 'f77bb4b31d6746115987304837de3c56d4fffe9308b8f3c4b0f095c65491ca93',
    it: 'cbbdbdc5690ebf26259b7538791a202f9ecf1ce309c49bbfb11ae773f51f8dbc',
    ja: '3abf5f57d7a9e4318612e444e1a6ac109f446f7b0f8563d307bf3d6ba0d36f3b',
    ka: '9c0cc32f0e699cdb5dbd9b35437419c9cd68483e2ac66eac2b5c3961c422b945',
    ko: '8696663ab19b54a8bd90e4de82e9d5b61c9c4637b64bc91dafa7a4184e4f4547',
    nl: 'd7c9178abe7f416f14760361aee44e1cf8c8710936e91cf5269ccf155a92c0ac',
    pl: '4f881d5b1fe8ae2a6a256cfa605143bf38a02afe75a839bbe994f1d077b323ce',
    'pt-BR': '6a9987df9dfeb1f43c7a14306c41f1e51b5de9479d010de81cd9c13d026bc1f1',
    ru: 'ff45b4784d888c910b42ad78b679649ca873b8149cf5dba3e35abb10bdd76595',
    th: '90e9f9724a97bcb6c516af0738a2d3da3cc43576e2678762c6e9d1331a5e4539',
    tr: '881cebb08881bee10f22b51baaeb6ca16e7ca1bfab4cdc8e80bc68ff560bc497',
    uk: '007657dd636b6774c841b915644032ba9ef10f2f058942e60891ed8093ce3c8b',
    ur: '4b7081fa43135b77fdeced6e9c67147973df6d2e7b4a4ec93b39057bc155d52b',
    vi: 'a84ffc9caf2c17b59c9652e2135350086dc75f22d2f05a0ceb42227d7f8c0005',
    'zh-CN': '66c8b8f9047f7970a37774c85672ca934c43c6755930cc5a1a2c2d9d538f671f',
    'zh-TW': '5b0c75523a302acbec7bf74ecc26dc73b4abeed6dfa0e8a618b4ae6d3d6037b1',
  },
};

/**
 * Firefox's language packs (LANGPACKS) put into `dist`'s
 * bin/distribution/extensions: each fetched unless it's in
 * vendor/downloads/langpacks already, checked against its SHA-256 and copied
 * (one there and right already is left). A pack for a language no longer listed
 * is removed.
 *
 * @param {string} dist the build's dist folder
 */
async function langpacksIntoDist(dist) {
  const into = path.join(dist, 'bin', 'distribution', 'extensions');
  const downloads = path.join(ROOT, 'vendor', 'downloads', 'langpacks', LANGPACKS.firefox);
  const hashOf = (file) => require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  fs.mkdirSync(into, { recursive: true });
  for (const [code, sha256] of Object.entries(LANGPACKS.sha256)) {
    const target = path.join(into, `langpack-${code}@firefox.mozilla.org.xpi`);
    if (fs.existsSync(target) && hashOf(target) === sha256) continue;
    const file = path.join(downloads, `${code}.xpi`);
    if (!fs.existsSync(file)) {
      const url = `https://archive.mozilla.org/pub/firefox/releases/${LANGPACKS.firefox}/win64/xpi/${code}.xpi`;
      console.log(`Fetching Firefox's ${code} language pack (${url})...`);
      const response = await fetch(url);
      if (!response.ok)
        throw new Error(`Couldn't fetch Firefox's ${code} language pack: ${response.status} ${response.statusText}`);
      fs.mkdirSync(downloads, { recursive: true });
      fs.writeFileSync(file, Buffer.from(await response.arrayBuffer()));
    }
    const got = hashOf(file);
    if (got !== sha256)
      throw new Error(`Firefox's ${code} language pack isn't the one Mozilla lists (SHA-256 ${got}): ${file}`);
    fs.copyFileSync(file, target);
  }
  // (One for a language no longer listed, gone.)
  for (const name of fs.readdirSync(into)) {
    const pack = /^langpack-(.+)@firefox\.mozilla\.org\.xpi$/.exec(name);
    if (pack && !(pack[1] in LANGPACKS.sha256)) fs.rmSync(path.join(into, name));
  }
}

/**
 * The same language packs, in the package's zip (so in the installer):
 * Firefox's packaging takes distribution/ only for Mozilla's own builds,
 * ours by patches/browser-installer-package-manifest.in.patch. Without
 * them, Firefox's own text (its dialogs, PDF viewer, about: pages) stays in
 * English.
 *
 * @param {string} dist the build's dist folder, the package's zip in it
 */
function langpacksInZip(dist) {
  const zip = path.join(dist, fs.readFileSync(path.join(dist, 'package_name.txt'), 'utf8').trim());
  const tar = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe');
  const listed = spawnSync(tar, ['-tf', zip], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (listed.status !== 0) throw new Error(`Couldn't read ${path.basename(zip)} (tar exit ${listed.status})`);
  const names = new Set(listed.stdout.split(/\r?\n/));
  const missing = Object.keys(LANGPACKS.sha256).filter(
    (code) => !names.has(`${APP}/distribution/extensions/langpack-${code}@firefox.mozilla.org.xpi`),
  );
  if (missing.length)
    throw new Error(
      `${path.basename(zip)} hasn't Firefox's language packs for ${missing.join(', ')} (mosaic/patches/browser-installer-package-manifest.in.patch)`,
    );
}

/**
 * Transmission's service (TRANSMISSION: the installer, its SHA-256 and what's
 * taken from it) put into `dist`'s bin/transmission: the installer fetched
 * unless it's in vendor/downloads/transmission already, checked, its files
 * taken out, with the runtime, the licences and where its source is. Nothing's
 * done when that version is there already.
 *
 * @param {string} dist the build's dist folder
 */
async function transmissionIntoDist(dist) {
  const into = path.join(dist, 'bin', 'transmission');
  const marker = path.join(into, 'version.txt');
  if (fs.existsSync(marker) && fs.readFileSync(marker, 'utf8').trim() === `Transmission ${TRANSMISSION.version}`)
    return;
  const downloads = path.join(ROOT, 'vendor', 'downloads', 'transmission');
  const msi = path.join(downloads, path.basename(TRANSMISSION.url));
  if (!fs.existsSync(msi)) {
    console.log(`Fetching Transmission (${TRANSMISSION.url})...`);
    const response = await fetch(TRANSMISSION.url);
    if (!response.ok) throw new Error(`Couldn't fetch Transmission: ${response.status} ${response.statusText}`);
    fs.mkdirSync(downloads, { recursive: true });
    fs.writeFileSync(msi, Buffer.from(await response.arrayBuffer()));
  }
  const sha256 = require('node:crypto').createHash('sha256').update(fs.readFileSync(msi)).digest('hex');
  if (sha256 !== TRANSMISSION.sha256)
    throw new Error(`Transmission's installer isn't the one checked (SHA-256 ${sha256}): ${msi}`);
  // (Its files, as an administrative "install" lays them out: nothing's
  // installed, registered or changed on the computer.)
  const unpacked = fs.mkdtempSync(path.join(os.tmpdir(), 'mosaic-transmission-'));
  const msiexec = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'msiexec.exe');
  const result = spawnSync(msiexec, ['/a', msi, '/qn', `TARGETDIR=${unpacked}`], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Couldn't unpack Transmission's installer (msiexec exit ${result.status})`);
  const from = path.join(unpacked, 'PFiles', 'Transmission');
  fs.rmSync(into, { recursive: true, force: true });
  fs.mkdirSync(path.join(into, 'docs'), { recursive: true });
  for (const file of TRANSMISSION.files) fs.copyFileSync(path.join(from, file), path.join(into, file));
  for (const file of TRANSMISSION.runtime) fs.copyFileSync(path.join(dist, 'bin', file), path.join(into, file));
  for (const [name, parts] of Object.entries(TRANSMISSION.licences))
    fs.copyFileSync(path.join(SRC, ...parts), path.join(into, 'docs', name));
  fs.writeFileSync(path.join(into, 'docs', 'source.txt'), TRANSMISSION.source);
  fs.writeFileSync(marker, `Transmission ${TRANSMISSION.version}\n`);
  fs.rmSync(unpacked, { recursive: true, force: true });
  console.log(`Transmission ${TRANSMISSION.version}: ${path.relative(ROOT, into)}`);
}

/**
 * The installer people download, beside the package's zip: named for the
 * browser (mosaic-browser-159.0.en-US.win64.installer.exe), as the
 * browser's own update looks for (any *.win64.installer.exe).
 *
 * @param {string} zip the package's zip's path
 * @returns {string} the installer's path
 */
function installerOf(zip) {
  return path.join(
    path.dirname(zip),
    path
      .basename(zip)
      .replace(new RegExp(`^${APP}-`), `${DOWNLOAD_NAME}-`)
      .replace(/\.zip$/, '.installer.exe'),
  );
}

/**
 * The installer is put together from the zip, Firefox's setup (built from our
 * branding: our name, pictures and icon) and a self-extracting stub, whose
 * icon is the one people see on the file they're given: Firefox's box. Made
 * again here as Mozilla's packaging makes it, with that stub carrying ours.
 *
 * @param {string} name the build's (artifact, dev)
 * @param {string} dist the build's dist folder
 */
function installerAsOurs(name, dist) {
  const obj = path.join(SRC, `obj-${name}`);
  const zip = path.join(dist, fs.readFileSync(path.join(dist, 'package_name.txt'), 'utf8').trim());
  const installer = installerOf(zip);
  const stub = path.join(obj, 'browser', 'installer', 'windows', '7zSD.mosaic.sfx');
  fs.copyFileSync(path.join(SRC, 'other-licenses', '7zstub', 'firefox', '7zSD.Win32.sfx'), stub);
  rcedit(stub, { FileDescription: `${DISPLAY_NAME} Setup`, ProductName: DISPLAY_NAME, CompanyName: DISPLAY_NAME });
  const slashed = (p) => p.replace(/\\/g, '/');
  mach(
    [
      'repackage',
      'installer',
      '-o',
      slashed(installer),
      '--package-name',
      APP,
      '--package',
      slashed(zip),
      '--tag',
      slashed(path.join(SRC, 'browser', 'installer', 'windows', 'app.tag')),
      '--setupexe',
      slashed(path.join(obj, 'browser', 'installer', 'windows', 'instgen', 'setup.exe')),
      '--sfx-stub',
      slashed(stub),
    ],
    { mozconfig: name },
  );
  console.log(
    `\nThe installer: ${path.relative(ROOT, installer)} (${Math.round(fs.statSync(installer).size / 1e6)} MB)`,
  );
}

/**
 * The installer people run: ours (mosaic/installer: a window of our
 * own in front of Firefox's installer, which it runs silently), with
 * Firefox's inside it, after its end (Setup.cs: Payload), and a few lines
 * about it: its name, its SHA-256 (checked before it's run) and the
 * installed files' size (for the progress bar). Built with Windows' own C#
 * compiler (.NET Framework 4.8, part of every Windows 10 and 11): nothing
 * to install. It takes the installer's name, which the browser's update
 * looks for; Firefox's is kept beside it as <name>.nsis.exe. Then checked
 * as installing would: its payload taken out again, and its SHA-256.
 *
 * @param {string} name the build's (artifact, dev)
 * @param {string} dist the build's dist folder
 * @param {string} stub our installer's program's path, as compileSetup gives it
 */
function setupAsOurs(name, dist, stub) {
  const zip = path.join(dist, fs.readFileSync(path.join(dist, 'package_name.txt'), 'utf8').trim());
  const installer = installerOf(zip);
  const firefoxs = installer.replace(/\.exe$/, '.nsis.exe');
  fs.renameSync(installer, firefoxs);
  // What's installed: the package's own folder, as it was zipped.
  let bytes = 0;
  const count = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) count(path.join(dir, entry.name));
      else bytes += fs.statSync(path.join(dir, entry.name)).size;
    }
  };
  count(path.join(dist, APP));
  const { version, firefox } = setupVersions();
  const payload = fs.readFileSync(firefoxs);
  const sha256 = require('node:crypto').createHash('sha256').update(payload).digest('hex');
  const lines = Buffer.from(
    `name=${path.basename(firefoxs)}\nsha256=${sha256}\nbytes=${bytes}\nversion=${version}\nfirefox=${firefox}\n`,
    'utf8',
  );
  const footer = Buffer.alloc(24);
  footer.writeBigInt64LE(BigInt(payload.length), 0);
  footer.writeBigInt64LE(BigInt(lines.length), 8);
  footer.write('PBSETUP1', 16, 'ascii');
  // (Ours, with Firefox's inside it, made in a folder of the build's own,
  // and checked there.)
  const work = path.join(SRC, `obj-${name}`, 'setup');
  const wrap = path.join(work, 'wrap');
  fs.rmSync(wrap, { recursive: true, force: true });
  fs.mkdirSync(wrap, { recursive: true });
  const inner = path.join(wrap, 'MosaicSetup.exe');
  fs.writeFileSync(inner, Buffer.concat([fs.readFileSync(stub), payload, lines, footer]));
  const report = path.join(work, 'verify.txt');
  fs.rmSync(report, { force: true });
  const verified = spawnSync(inner, ['--verify', report]);
  const said = fs.existsSync(report) ? fs.readFileSync(report, 'utf8') : `exit ${verified.status}`;
  if (verified.status !== 0 || !said.startsWith('ok '))
    throw new Error(`The installer's payload didn't check out: ${said}`);
  wrapInStub(name, inner, installer);
  fs.rmSync(wrap, { recursive: true, force: true });
  console.log(
    `Our installer: ${path.relative(ROOT, installer)} (${Math.round(fs.statSync(installer).size / 1e6)} MB; Firefox's inside it, checked; in Mozilla's self-extracting stub)`,
  );
}

/**
 * The installer people are given: ours (`inner`, a .NET program) inside
 * Mozilla's self-extracting stub (the one Firefox's own installer comes in,
 * made ours by installerAsOurs), not as it is. .NET reads a settings file
 * named after the program (<name>.exe.config) from beside it before any of
 * its code runs, which can have it load and run a program of its own from
 * there: one put in the downloads folder beside the installer would run in
 * it. The stub isn't .NET, loads DLLs only from Windows' own folders
 * (SetDefaultDllDirectories), unpacks ours into a new folder of its own in
 * Temp, where nothing's beside it, runs it there with what it was given
 * (--update), waits, and deletes the folder.
 *
 * @param {string} name the build's (artifact, dev)
 * @param {string} inner our installer's path
 * @param {string} out the path to write the wrapped installer to
 */
function wrapInStub(name, inner, out) {
  const sevenZip = path.join(SRC, 'other-licenses', '7zstub', 'src', 'bin', 'x64', '7zr.exe');
  if (!fs.existsSync(sevenZip)) throw new Error(`No 7-Zip at ${sevenZip}`);
  const sfx = path.join(SRC, `obj-${name}`, 'browser', 'installer', 'windows', '7zSD.mosaic.sfx');
  if (!fs.existsSync(sfx)) throw new Error(`No self-extracting stub at ${sfx}: made by installerAsOurs`);
  const archive = path.join(path.dirname(inner), '..', 'app.7z');
  fs.rmSync(archive, { force: true });
  // (Stored nearly as it is: what's inside it is compressed already.)
  const packed = spawnSync(sevenZip, ['a', '-t7z', '-mx=1', '-bd', archive, path.basename(inner)], {
    cwd: path.dirname(inner),
    encoding: 'utf8',
  });
  if (packed.status !== 0) throw new Error(`7-Zip couldn't pack the installer: ${packed.stdout}${packed.stderr}`);
  const tag = Buffer.from(
    `;!@Install@!UTF-8!\r\nTitle="${DISPLAY_NAME}"\r\nRunProgram="${path.basename(inner)}"\r\n;!@InstallEnd@!\r\n`,
    'utf8',
  );
  fs.writeFileSync(out, Buffer.concat([fs.readFileSync(sfx), tag, fs.readFileSync(archive)]));
  fs.rmSync(archive, { force: true });
}

/**
 * The versions the source says: ours (the branding's mosaic.version pref; '0'
 * if it has none) and Firefox's (browser/config/version.txt).
 *
 * @returns {{ version: string, firefox: string }}
 */
function setupVersions() {
  const version =
    /pref\("mosaic\.version",\s*"([^"]+)"\)/.exec(
      fs.readFileSync(path.join(CORE, 'branding', 'pref', 'firefox-branding.js'), 'utf8'),
    )?.[1] ?? '0';
  const firefox = fs.readFileSync(path.join(SRC, 'browser', 'config', 'version.txt'), 'utf8').trim();
  return { version, firefox };
}

/**
 * The version the installer, SHA256SUMS and its signature say is the
 * source's: the build being packaged must be of it too. (Raised and packaged
 * without building again, the browser inside was still the old version, and
 * every installed copy would take that "update" again each day.)
 *
 * @param {string} name the build's (artifact, dev): said in the error
 * @param {string} dist the build's dist folder
 * @throws {Error} if the build is of another version, or of none found
 */
function builtVersionIsSources(name, dist) {
  const built = path.join(dist, 'bin', 'browser', 'defaults', 'preferences', 'firefox-branding.js');
  const theirs = fs.existsSync(built)
    ? /pref\("mosaic\.version",\s*"([^"]+)"\)/.exec(fs.readFileSync(built, 'utf8'))?.[1]
    : null;
  const { version } = setupVersions();
  if (theirs !== version)
    throw new Error(
      `The build is of version ${theirs ?? '(none found)'}, the source's ${version}: npm run build -- ${name} first`,
    );
}

/**
 * Our installer's program (mosaic/installer), compiled: the
 * installer, once Firefox's is put after its end (setupAsOurs), and as it is,
 * the installed copy's uninstaller (uninstallerIntoDist).
 *
 * With `check`, the same sources with the uninstaller's checks
 * (scripts/uninstaller-check.cs) as the program instead: one for the command
 * line, run by uninstallerChecked.
 *
 * @param {string} name the build's (artifact, dev)
 * @param {{ check?: boolean }} [options]
 * @returns {string} the compiled program's path
 *   (obj-<name>/setup/MosaicSetup.exe; with `check`, UninstallerCheck.exe)
 */
function compileSetup(name, { check = false } = {}) {
  const framework = path.join(process.env.SystemRoot ?? 'C:\\Windows', 'Microsoft.NET', 'Framework64', 'v4.0.30319');
  const csc = path.join(framework, 'csc.exe');
  if (!fs.existsSync(csc)) throw new Error(`No C# compiler at ${csc} (.NET Framework 4.8, part of Windows)`);
  const source = path.join(CORE, 'installer');
  const work = path.join(SRC, `obj-${name}`, 'setup');
  fs.mkdirSync(work, { recursive: true });
  const { version, firefox } = setupVersions();
  const numeric = [...(version.match(/\d+/g) ?? []), '0', '0', '0', '0'].slice(0, 4).join('.');
  fs.writeFileSync(
    path.join(work, 'AssemblyInfo.cs'),
    [
      'using System.Reflection;',
      `[assembly: AssemblyTitle("${DISPLAY_NAME} Setup")]`,
      `[assembly: AssemblyProduct("${DISPLAY_NAME}")]`,
      `[assembly: AssemblyCompany("${DISPLAY_NAME}")]`,
      `[assembly: AssemblyVersion("${numeric}")]`,
      `[assembly: AssemblyFileVersion("${numeric}")]`,
      `[assembly: AssemblyInformationalVersion("${version}")]`,
      `[assembly: AssemblyMetadata("Firefox", "${firefox}")]`,
      '',
    ].join('\r\n'),
  );
  const stub = path.join(work, check ? 'UninstallerCheck.exe' : 'MosaicSetup.exe');
  const wpf = [
    'WPF\\PresentationFramework.dll',
    'WPF\\PresentationCore.dll',
    'WPF\\WindowsBase.dll',
    'System.Xaml.dll',
  ].map((dll) => `-r:${path.join(framework, dll)}`);
  const compiled = spawnSync(
    csc,
    [
      '-nologo',
      check ? '-target:exe' : '-target:winexe',
      '-platform:x64',
      '-optimize+',
      `-out:${stub}`,
      ...(check ? ['-main:Mosaic.Setup.UninstallerCheck', path.join(__dirname, 'uninstaller-check.cs')] : []),
      `-win32icon:${ICON}`,
      `-win32manifest:${path.join(source, 'app.manifest')}`,
      `-resource:${path.join(source, 'Setup.xaml')},Setup.xaml`,
      `-resource:${path.join(CORE, 'branding', 'default256.png')},logo.png`,
      ...wpf,
      path.join(source, 'Setup.cs'),
      path.join(source, 'Uninstall.cs'),
      path.join(work, 'AssemblyInfo.cs'),
    ],
    { encoding: 'utf8' },
  );
  if (compiled.status !== 0) throw new Error(`The installer didn't compile:\n${compiled.stdout}${compiled.stderr}`);
  return stub;
}

/**
 * What the uninstaller does with "Also delete my data" (Uninstall.cs:
 * UserData's Delete, ByHandle), checked: its sources compiled with
 * scripts/uninstaller-check.cs into a program that deletes stand-ins it makes
 * for itself, in a folder of its own in the build's (obj-<name>/setup), and
 * says of each check whether it's ok. Nothing of the browser's or the
 * user's is read or deleted, and no administrator's rights are needed.
 *
 * @param {string} name the build's (artifact, dev)
 * @throws {Error} if a check isn't ok
 */
function uninstallerChecked(name) {
  const program = compileSetup(name, { check: true });
  const ran = spawnSync(program, [path.dirname(program)], { encoding: 'utf8' });
  process.stdout.write(ran.stdout ?? '');
  if (ran.status !== 0)
    throw new Error(
      `The uninstaller's deleting isn't right (${ran.error?.message ?? `${ran.status} not ok`}; scripts/uninstaller-check.cs)${ran.stderr ? `:\n${ran.stderr}` : ''}`,
    );
}

/**
 * The installed copy's uninstaller: our program, as it is (Uninstall.cs),
 * beside Firefox's (helper.exe, which it runs), put into the package by
 * patches/browser-installer-package-manifest.in.patch; Windows' list of
 * installed apps runs it (patches/browser-installer-windows-nsis-shared.nsh.patch).
 *
 * @param {string} dist the build's dist folder
 * @param {string} stub our installer's program's path, as compileSetup gives it
 */
function uninstallerIntoDist(dist, stub) {
  const into = path.join(dist, 'bin', 'uninstall');
  fs.mkdirSync(into, { recursive: true });
  fs.copyFileSync(stub, path.join(into, 'mosaic-uninstall.exe'));
}

/**
 * Firefox's uninstaller (helper.exe), which ours runs, made from our
 * installer's settings (Firefox's own make step): the one an artifact build
 * brings is Mozilla's, which looks for firefox.exe in the install, doesn't
 * find it (ours is mosaic.exe) and quits at once, removing nothing. Made
 * after the artifacts are in place (each build puts Mozilla's back), and
 * checked: it names our program, never Firefox's. (Since Firefox 159 it's a
 * file browser/installer/windows makes, no longer an `uninstaller` make
 * step that copied it into dist: so copied here.)
 *
 * @param {string} name the build's (artifact, dev)
 * @param {string} dist the build's dist folder
 */
function helperAsOurs(name, dist) {
  mach(['build', 'browser/installer/windows/helper.exe'], { mozconfig: name });
  const made = path.join(SRC, `obj-${name}`, 'browser', 'installer', 'windows', 'helper.exe');
  fs.copyFileSync(made, path.join(dist, 'bin', 'uninstall', 'helper.exe'));
  const helper = fs.readFileSync(path.join(dist, 'bin', 'uninstall', 'helper.exe'));
  const names = (exe) => helper.indexOf(Buffer.from(exe, 'utf16le')) >= 0;
  if (!names(`${APP}.exe`) || names('firefox.exe'))
    throw new Error(`The uninstaller (dist/bin/uninstall/helper.exe) isn't ours: it doesn't look for ${APP}.exe`);
}

/**
 * Firefox's installer and uninstaller send Mozilla a ping (who installed,
 * on what, from where) unless told not to: ours (our patches) return before
 * they do; checked before anything's packaged, so a patch redone by hand
 * that lost it doesn't ship.
 *
 * @throws {Error} if either would send its ping
 */
function noMozillaPings() {
  const nsis = path.join(SRC, 'browser', 'installer', 'windows', 'nsis');
  for (const [file, fn] of [
    ['installer.nsi', 'SendPingIfApplicable'],
    ['uninstaller.nsi', 'un.SendUninstallPing'],
  ]) {
    const text = fs.readFileSync(path.join(nsis, file), 'utf8');
    const lines = text.split(/\r?\n/);
    const at = lines.findIndex((line) => line.trim() === `Function ${fn}`);
    const first = lines.slice(at + 1).find((line) => line.trim() && !line.trim().startsWith(';'));
    if (at === -1 || first?.trim() !== 'Return')
      throw new Error(`Firefox's ${file} would send Mozilla its ping: ${fn} doesn't return at once (mosaic/patches)`);
  }
}

/**
 * The build's linked files, made copies. Where Windows lets the user make
 * symbolic links (an administrator, or anyone with developer mode on), mach
 * links dist/bin's files to the source's; otherwise it copies them. Firefox's
 * sandbox opens no linked file for a page's process, so with links no page
 * can load a script of the browser's (Marionette's actors, Shields', the
 * passwords'): the program is started here as it is (scripts/run.js,
 * scripts/test.js), not by mach run, which lets a page's process read the
 * source for that. (Mach links them again at its next build; so again here.)
 *
 * @param {string} dist the build's dist folder
 */
function linksAsCopies(dist) {
  if (process.platform !== 'win32') return;
  let copied = 0;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const at = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(at);
      if (!entry.isSymbolicLink()) continue;
      const real = fs.realpathSync(at);
      // (The copy made before the link goes: nothing missing if it can't be.)
      fs.cpSync(real, `${at}.copy`, { recursive: true, dereference: true });
      // (A linked folder's link alone: rmdir takes nothing that's in it.)
      if (fs.statSync(real).isDirectory()) fs.rmdirSync(at);
      else fs.rmSync(at);
      fs.renameSync(`${at}.copy`, at);
      copied++;
    }
  };
  walk(path.join(dist, 'bin'));
  if (copied) console.log(`${copied} of dist\\bin's files were links to the source's: copies now`);
}

/**
 * The release's checksums, SHA256SUMS beside the installer (its and the
 * zip's), which the browser checks a downloaded installer against
 * (mosaic/: modules/Updates.sys.mjs), its first line the version
 * they're for ("version 1.0"); to sign (npm run sign) and upload to the
 * release with the installer, under the tag said here (BUILDING.md: Releasing).
 * (A SHA256SUMS signed before is gone: it isn't these.)
 *
 * @param {string} dist the build's dist folder, the zip and the installer in it
 */
function sumsAsOurs(dist) {
  const zip = path.join(dist, fs.readFileSync(path.join(dist, 'package_name.txt'), 'utf8').trim());
  const installer = installerOf(zip);
  const sha256 = (file) => require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex');
  const version =
    /pref\("mosaic\.version",\s*"([^"]+)"\)/.exec(
      fs.readFileSync(path.join(CORE, 'branding', 'pref', 'firefox-branding.js'), 'utf8'),
    )?.[1] ?? '?';
  const lines = [
    `version ${version}`,
    ...[installer, zip].filter((file) => fs.existsSync(file)).map((file) => `${sha256(file)}  ${path.basename(file)}`),
  ];
  const sums = path.join(dist, 'SHA256SUMS');
  fs.writeFileSync(sums, `${lines.join('\n')}\n`);
  fs.rmSync(`${sums}.sig`, { force: true });
  console.log(`Checksums: ${path.relative(ROOT, sums)}`);
  console.log(
    `Sign them (npm run sign), then release it as v${version}, with ${path.basename(installer)}, SHA256SUMS and SHA256SUMS.sig attached (BUILDING.md: Releasing)`,
  );
}

/**
 * What the command line asks for (the header's commands), of the build it names
 * (artifact if none): built, with Tor, Transmission, the language packs and our
 * program put into its dist folder; or with `--configure`, `--clobber` or
 * `--package`, set up, emptied, or checked and packaged with its installer and
 * checksums; or with `--uninstaller-check`, only its uninstaller's deleting
 * checked.
 *
 * @returns {Promise<*>} nothing meant to be used (what mach gave back, with
 *   `--configure` or `--clobber`)
 */
async function main() {
  const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const name = args[0] ?? 'artifact';
  if (!fs.existsSync(path.join(CORE, 'build', `mozconfig.${name}`)))
    throw new Error(`No build called ${name} (mosaic/build/mozconfig.${name})`);
  if (process.argv.includes('--configure')) return mach(['configure'], { mozconfig: name });
  if (process.argv.includes('--clobber')) return mach(['clobber'], { mozconfig: name });
  if (process.argv.includes('--uninstaller-check')) return uninstallerChecked(name);
  os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL);
  const started = Date.now();
  if (process.argv.includes('--package')) {
    noMozillaPings();
    require('./patches').check();
    // (The translations checked too, as npm run l10n does: a variable or a
    // file one dropped breaks that language.)
    const l10n = spawnSync(process.execPath, [path.join(__dirname, 'l10n.js'), '--quiet'], { stdio: 'inherit' });
    if (l10n.status !== 0) throw new Error(`The translations aren't right (npm run l10n: exit ${l10n.status})`);
    const dist = path.join(SRC, `obj-${name}`, 'dist');
    builtVersionIsSources(name, dist);
    programAsOurs(dist);
    visualElementsAsOurs(dist);
    await torIntoDist(dist);
    await transmissionIntoDist(dist);
    await langpacksIntoDist(dist);
    const stub = compileSetup(name);
    uninstallerChecked(name);
    uninstallerIntoDist(dist, stub);
    helperAsOurs(name, dist);
    mach(['package'], { mozconfig: name });
    langpacksInZip(dist);
    installerAsOurs(name, dist);
    setupAsOurs(name, dist, stub);
    sumsAsOurs(dist);
  } else {
    mach(args[1] === 'faster' ? ['build', 'faster'] : ['build'], { mozconfig: name });
    linksAsCopies(path.join(SRC, `obj-${name}`, 'dist'));
    await torIntoDist(path.join(SRC, `obj-${name}`, 'dist'));
    await transmissionIntoDist(path.join(SRC, `obj-${name}`, 'dist'));
    await langpacksIntoDist(path.join(SRC, `obj-${name}`, 'dist'));
    devProgramAsOurs(path.join(SRC, `obj-${name}`, 'dist'));
    // Its next start compiles our scripts afresh, as after Mozilla's own full
    // build (the sentinel 'mach build faster' doesn't leave): the version's
    // the same, so a profile would otherwise keep running the copies it
    // compiled before, from its startup cache. (Firefox removes it then.)
    fs.writeFileSync(path.join(SRC, `obj-${name}`, 'dist', 'bin', 'browser', '.purgecaches'), '\n');
    // That goes to whichever profile starts first: each of ours here is
    // asked as well, in its own compatibility.ini, as Firefox asks itself.
    for (const entry of fs.readdirSync(ROOT)) {
      const ini = path.join(ROOT, entry, 'compatibility.ini');
      if (!entry.startsWith('profile-') || !fs.existsSync(ini)) continue;
      const text = fs.readFileSync(ini, 'utf8');
      const asked = /^InvalidateCaches=/m.test(text)
        ? text.replace(/^InvalidateCaches=.*$/m, 'InvalidateCaches=1')
        : text.replace(
            /^\[Compatibility\]\r?$/m,
            (heading) => `${heading}\nInvalidateCaches=1${heading.endsWith('\r') ? '\r' : ''}`,
          );
      if (asked !== text) fs.writeFileSync(ini, asked);
    }
  }
  const minutes = Math.round((Date.now() - started) / 60000);
  if (process.argv.includes('--package')) console.log(`\nPackaged ${name} in ${minutes} min: src\\obj-${name}\\dist`);
  else
    console.log(`\nBuilt ${name} in ${minutes} min: src\\obj-${name}\\dist\\bin\\firefox.exe (npm run run -- ${name})`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
