/**
 * @file
 * The checks of updates: checking for them, release signatures, installing,
 * version notes. Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is [title, body] or [title,
 * body, { content }].
 */
const { SIGN_IN, SIGNER_PUBLIC } = require('./support/common');

module.exports = [
  [
    'updates: two signing keys built in; a release is read and compared, offered only signed by one of them, for the version it’s tagged (not one signed by another key, tagged newer than signed, or unsigned), its installer downloaded and checked against its checksum',
    `const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const order = ['0.1b', '0.1b2', '0.1rc', '0.1', '0.1.1', '0.2b', '1.0'];
     for (let i = 1; i < order.length; i++) expect(Updates.compareVersions(order[i], order[i - 1]) > 0 && Updates.compareVersions(order[i - 1], order[i]) < 0, 'versions compare wrong: ' + order[i - 1] + ' / ' + order[i]);
     expect(Updates.compareVersions('v0.1b', '0.1b') === 0 && Updates.compareVersions('0.1', '0.1.0') === 0, 'the same versions compare as different');
     expect(Updates.version() === Services.prefs.getStringPref('mosaic.version') && /^[0-9]/.test(Updates.version()), 'our version: ' + Updates.version());
     // (A build run from the build folder (dist\\bin), mosaic.exe or not, or another program
     // than mosaic.exe: it looks for nothing. A package's program, from anywhere else
     // (--exe, its staged copy under src too), looks as an installed copy does: as Updates decides.)
     const exe = Services.dirsvc.get('XREExeF', Ci.nsIFile);
     const fromBuildFolder = !/^(mosaic|mosaic)\\.exe$/i.test(exe.leafName) || /[\\\\/]dist[\\\\/]bin$/i.test(exe.parent.path);
     if (fromBuildFolder) expect(!Updates.installable() && Updates.state.state === 'unsupported', 'a build run from the build folder looks for updates: ' + JSON.stringify(Updates.state));
     else expect(Updates.installable() && Updates.state.state !== 'unsupported', 'a package’s program doesn’t look for updates: ' + JSON.stringify(Updates.state));
     // (Built in: the key releases are signed with, and the spare.)
     expect(Updates.SIGNERS.length === 2, 'no signing keys built in (npm run signing-keys): ' + Updates.SIGNERS.length);
     const was = Updates.LATEST;
     const signers = Updates.SIGNERS;
     const from = Updates.FROM;
     // (Security audit 2026-12-04, finding 9.) As built, a release's files come only from https: not from this computer.
     const local = Updates.read({ tag_name: 'v999.0', assets: [{ name: 'mosaic-browser-999.0.0.en-US.win64.installer.exe', browser_download_url: '` +
      SIGN_IN +
      `/installer.exe' }, { name: 'SHA256SUMS', browser_download_url: 'http://127.0.0.1:1/SHA256SUMS' }] });
     expect(local && local.installer === null && local.sums === null, 'a release’s files taken from this computer, as built: ' + JSON.stringify(local));
     Updates.SIGNERS = ['` +
      SIGNER_PUBLIC +
      `'];
     Updates.FROM = { test: (url) => url.startsWith('` +
      SIGN_IN +
      `/') };
     try {
       for (const [kind, what] of [['forged', 'signed by a key it doesn’t take'], ['relabeled', 'tagged newer than the version signed'], ['unsigned', 'not signed']]) {
         Updates.LATEST = '` +
      SIGN_IN +
      `/release-' + kind + '.json';
         await Updates.check();
         expect(Updates.state.state === 'error' && Updates.state.why === 'unsigned' && !Updates.state.release, 'a release ' + what + ' offered: ' + JSON.stringify(Updates.state));
         await Updates.reset();
       }
       Updates.LATEST = '` +
      SIGN_IN +
      `/release.json';
       await Updates.check();
       expect(Updates.state.state === 'available' && Updates.state.version === '999.0', 'not offered: ' + JSON.stringify(Updates.state));
       await Updates.download();
       expect(Updates.state.state === 'ready' && (await IOUtils.exists(Updates.state.path)), 'not downloaded and checked: ' + JSON.stringify(Updates.state));
       expect(Updates.state.path.startsWith(PathUtils.join(PathUtils.profileDir, 'updates')) && PathUtils.parent(PathUtils.parent(Updates.state.path)) === PathUtils.join(PathUtils.profileDir, 'updates'), 'not in a folder of its own in the profile: ' + Updates.state.path);
       // (Something put beside it: not run.)
       expect(await Updates.alone(Updates.state.path), 'not alone in its folder');
       await IOUtils.writeUTF8(Updates.state.path + '.config', '<configuration/>');
       expect(!(await Updates.alone(Updates.state.path)), 'a .config beside it not seen');
       await Updates.reset();
       Updates.LATEST = '` +
      SIGN_IN +
      `/release-bad.json';
       await Updates.check();
       await Updates.download();
       expect(Updates.state.state === 'error' && Updates.state.why === 'unverified', 'a wrong checksum was taken: ' + JSON.stringify(Updates.state));
       const left = [];
       for (const folder of await IOUtils.getChildren(PathUtils.join(PathUtils.profileDir, 'updates')).catch(() => [])) left.push(...(await IOUtils.getChildren(folder).catch(() => [folder])));
       expect(!left.length, 'the unverified file was kept: ' + left.join(', '));
     } finally {
       Updates.LATEST = was;
       Updates.SIGNERS = signers;
       Updates.FROM = from;
       await Updates.reset();
     }`,
  ],
  [
    'about: what’s new in each version, looked up from GitHub once it’s in sight, and again on Check for updates (GitHub unreachable said so, Try again looking again): newest first, no drafts or pre-releases, this copy’s and newer open and marked; the notes drawn as text (no HTML, https links only, opened in a tab beside it), what every release repeats left out',
    `const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const { SETTINGS_URL } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     const was = Updates.CHANGELOG;
     const mine = Updates.version();
     const tab = s.newTopTab();
     const opened = [];
     const page = () => tab.gtab.linkedBrowser.contentDocument;
     try {
       Updates.CHANGELOG = '${SIGN_IN}/releases-list-down';
       Updates.changelogKept = null;
       s.load(tab, SETTINGS_URL + '#about');
       await until(() => page()?.getElementById('changelog'), 10000);
       page().getElementById('changelog').scrollIntoView();
       await until(() => !page().getElementById('changelog-retry').hidden, 10000).catch(() => expect(false, 'GitHub not answering not said: ' + page().getElementById('changelog-status').textContent));
       expect(page().getElementById('changelog-status').textContent.includes('GitHub'), 'what it says: ' + page().getElementById('changelog-status').textContent);

       // Try again, GitHub answering.
       Updates.CHANGELOG = '${SIGN_IN}/releases-list?mine=' + encodeURIComponent(mine);
       page().getElementById('changelog-retry').click();
       await until(() => page().querySelectorAll('#changelog-list .release').length, 10000).catch(() => expect(false, 'no releases drawn: ' + page().getElementById('changelog-status').textContent));
       const releases = [...page().querySelectorAll('#changelog-list .release')];
       const versions = releases.map((r) => r.querySelector('.version').textContent).join(',');
       expect(versions === ['999.1', '999.0', mine, '0.0.1'].join(','), 'not newest first, or a draft, pre-release or non-version in: ' + versions);
       // (Newer ones not found signed by the update check: neither open, marked nor linked to.)
       expect(releases.map((r) => r.open).join(',') === 'false,false,true,false', 'not this copy’s open, or a newer one not found signed open: ' + releases.map((r) => r.open));
       expect(!releases[0].querySelector('.tag') && !releases[0].querySelector('.on-github') && releases[2].querySelector('.tag:not(.newer)')?.textContent === 'This version' && !releases[3].querySelector('.tag'), 'not marked, or a newer one not found signed marked or linked');
       // Found signed: marked, open, linked; the other newer one still not.
       const updateWas = Updates.state;
       Updates.set({ state: 'available', version: '999.1', size: 1, release: { version: '999.1' } });
       await until(() => page().querySelector('#changelog-list .release .tag.newer'), 10000).catch(() => expect(false, 'one found signed not marked'));
       const signed = [...page().querySelectorAll('#changelog-list .release')];
       expect(signed[0].open && signed[0].querySelector('.tag.newer')?.textContent === 'Newer' && signed[0].querySelector('.on-github') && !signed[1].open && !signed[1].querySelector('.tag'), 'one found signed: ' + signed.map((r) => r.open));
       Updates.set(updateWas);

       // The notes: as text; https links only; what's repeated left out.
       const list = page().getElementById('changelog-list');
       expect(!list.querySelector('img, script, iframe, [onerror]') && page().title !== '1' && page().title !== '3', 'HTML in the notes taken as HTML');
       expect(releases[1].querySelector('.notes').textContent.includes('<img src=x onerror='), 'the HTML not shown as text');
       expect([...list.querySelectorAll('a[href]')].every((a) => a.href.startsWith('https://')) && releases[1].querySelector('.notes').textContent.includes('run'), 'a javascript: link made a link');
       expect(!releases[1].querySelector('.on-github'), 'a release page elsewhere linked: ' + releases[1].querySelector('.on-github')?.href);
       const notes = releases[2].querySelector('.notes');
       const headings = [...notes.querySelectorAll('h4')].map((h) => h.textContent).join('|');
       expect(headings === 'New in ' + mine, 'its sections: ' + headings);
       expect(!notes.textContent.includes('every release says first') && !notes.textContent.includes('Run the installer') && !notes.textContent.includes('some limits'), 'what every release says drawn');
       expect(notes.querySelector('blockquote strong')?.textContent === 'Experimental', 'its quoted note not drawn');
       expect(notes.querySelector('li strong')?.textContent === 'Bold' && notes.querySelector('li code')?.textContent === 'code' && notes.querySelector('ul ul li')?.textContent === 'a point under it', 'its list not drawn as it is: ' + notes.innerHTML);
       expect(releases[2].querySelector('.date').textContent.includes('2026'), 'no date');

       // A link to the releases' own pages: opened in a new tab beside it. One elsewhere: its words only.
       expect(![...notes.querySelectorAll('a')].some((a) => a.href.includes('example.org')) && notes.textContent.includes('another'), 'a link elsewhere kept as a link');
       s.openFromPage = (from, url, where) => opened.push([url, where]);
       notes.querySelector('a[href]').click();
       await until(() => opened.length, 5000).catch(() => expect(false, 'the link not opened'));
       expect(opened[0][0] === 'https://github.com/Mosaic-Browser/mosaic-browser/releases' && opened[0][1] === 'foreground', 'opened: ' + JSON.stringify(opened));

       // Check for updates: the releases looked up again too, not kept (here
       // GitHub's gone by then, so it says so).
       const check = Updates.check;
       Updates.check = async () => true;
       try {
         Updates.CHANGELOG = '${SIGN_IN}/releases-list-down';
         page().getElementById('update-check').click();
         await until(() => !page().getElementById('changelog-retry').hidden, 10000).catch(() => expect(false, 'Check for updates didn’t look the releases up again'));
       } finally {
         Updates.check = check;
       }
     } finally {
       delete s.openFromPage;
       Updates.CHANGELOG = was;
       Updates.changelogKept = null;
       if (s.tabs.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    'updates: check for updates on every launch, on by default, turned on and off in Settings > About; on, the launch check finds a newer release and tells of it in a popup (once), “Go to the update” opening Settings at About; off, nothing looked up or shown',
    `const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { SETTINGS_URL } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     const pref = 'mosaic.update.checkOnLaunch';
     const was = Updates.LATEST;
     const signers = Updates.SIGNERS;
     const from = Updates.FROM;
     const front = Mosaic.frontShell();
     const before = new Set(front.tabs.keys());
     const tab = s.newTopTab();
     const page = () => tab.gtab.linkedBrowser.contentDocument;
     const toggle = () => page()?.querySelector('#about [data-setting="updateCheckOnLaunch"]');
     const asked = () => front.menu?.kind === 'ask' && front.menu.about === 'update-available';
     const dialog = () => front.menuView.frame.contentDocument;
     try {
       expect(Services.prefs.getDefaultBranch('').getBoolPref(pref, false) && Services.prefs.getBoolPref(pref), 'not on by default');
       s.load(tab, SETTINGS_URL + '#about');
       await until(() => toggle()?.checked, 10000).catch(() => expect(false, 'not in About, or not shown on'));
       const name = toggle().closest('.row').querySelector('.name').textContent;
       expect(name === 'Check for updates on every launch', 'its name: ' + name);
       toggle().click();
       await until(() => !Services.prefs.getBoolPref(pref), 5000).catch(() => expect(false, 'not turned off'));

       // Off: nothing looked up, nothing shown.
       await Updates.reset();
       Updates.SIGNERS = ['` +
      SIGNER_PUBLIC +
      `'];
       Updates.FROM = { test: (url) => url.startsWith('` +
      SIGN_IN +
      `/') };
       Updates.LATEST = '` +
      SIGN_IN +
      `/release.json';
       expect((await Updates.checkOnLaunch()) === null && Updates.state.state === 'idle', 'looked up, turned off: ' + JSON.stringify(Updates.state));
       await wait(500);
       expect(!asked(), 'told of, turned off');

       // On: told of, once.
       toggle().click();
       await until(() => Services.prefs.getBoolPref(pref), 5000).catch(() => expect(false, 'not turned on'));
       s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
       expect((await Updates.checkOnLaunch()) === true && Updates.state.state === 'available', 'not offered: ' + JSON.stringify(Updates.state));
       await until(asked, 10000).catch(() => expect(false, 'not told of: ' + (front.menu?.about ?? 'nothing')));
       const title = dialog().querySelector('.dialog-title')?.textContent;
       expect(title === 'Mosaic Browser 999.0 is available', 'it says: ' + title);
       [...dialog().querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Go to the update').click();
       const opened = () => [...front.tabs.values()].find((t) => !before.has(t.id) && front.urlOf(t) === SETTINGS_URL + '#about');
       await until(opened, 10000).catch(() => expect(false, 'Settings not opened at About: ' + [...front.tabs.values()].map((t) => front.urlOf(t)).join(', ')));
       await Updates.offer();
       await wait(300);
       expect(!asked(), 'told of twice');
     } finally {
       if (asked()) front.closeMenu({ refocus: false });
       Services.prefs.clearUserPref(pref);
       Updates.LATEST = was;
       Updates.SIGNERS = signers;
       Updates.FROM = from;
       await Updates.reset();
       if (s.tabs.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
       for (const t of [...front.tabs.values()]) if (!before.has(t.id)) front.gBrowser.removeTab(t.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    'updates: a hotfix (this copy’s first two numbers, or the skipped version’s) told of by the toolbar’s button alone, which opens Settings at About; any other newer version by the popup, whose “Skip this version”, ticked, keeps it from being told of again, but not the next one',
    `const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { SETTINGS_URL } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     const front = Mosaic.frontShell();
     const before = new Set(front.tabs.keys());
     const button = () => front.shellView.frame.contentDocument.getElementById('update');
     const asked = () => front.menu?.kind === 'ask' && front.menu.about === 'update-available';
     const dialog = () => front.menuView.frame.contentDocument;
     // (As if found on a new launch; done once the popup's answered, or at once if there's none.)
     const found = (version) => {
       Updates.offered = false;
       Updates.set({ state: 'available', version, size: 1, release: { version } });
       return Updates.offer();
     };
     const quietly = async (version) => {
       const told = found(version).then(() => true);
       expect((await Promise.race([told, until(asked, 3000).then(() => false, () => true)])) && !asked(), version + ' told of in the popup');
     };
     const buttonSays = (version) => until(() => !button().hidden && button().dataset.tip === 'Version ' + version + ' is available', 5000).catch(() => expect(false, 'the button for ' + version + ': ' + (button().hidden ? 'hidden' : button().dataset.tip)));
     const noButton = (version) => until(() => button().hidden, 5000).catch(() => expect(false, 'the button there for ' + version));
     const answer = async (version, skip) => {
       const told = found(version);
       await until(asked, 5000).catch(() => expect(false, version + ' not told of in the popup'));
       const box = dialog().querySelector('.dialog-check');
       expect(box?.textContent === 'Skip this version' && !box.querySelector('input').checked, 'its box: ' + box?.textContent);
       if (skip) box.querySelector('input').click();
       [...dialog().querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Not now').click();
       await told;
     };
     try {
       await Updates.reset(); // (no check of its own coming in between)
       const hotfix = Updates.version().split('.').slice(0, 2).join('.') + '.999';
       expect(button().hidden, 'the button there before anything’s found');
       await quietly(hotfix);
       await buttonSays(hotfix);
       expect(button().getAttribute('aria-label') === button().dataset.tip, 'its name: ' + button().getAttribute('aria-label'));
       button().click();
       await until(() => [...front.tabs.values()].some((t) => !before.has(t.id) && front.urlOf(t) === SETTINGS_URL + '#about'), 10000).catch(() => expect(false, 'the button didn’t open Settings at About'));

       // Not skipped: told of again, the next launch. Skipped: not.
       await answer('999.0', false);
       await noButton('999.0');
       await answer('999.0', true);
       await quietly('999.0');
       await noButton('999.0');
       // The skipped version's hotfix: the button. The next version: the popup.
       await quietly('999.0.1');
       await buttonSays('999.0.1');
       await answer('999.1', false);
       await noButton('999.1');
       // (“Not now” alone: the one after is told of too.)
       await answer('999.2', false);
     } finally {
       if (asked()) front.closeMenu({ refocus: false });
       Store.instance.setState('updateSkipped', null);
       Updates.set({ release: null });
       await Updates.reset();
       for (const t of [...front.tabs.values()]) if (!before.has(t.id)) front.gBrowser.removeTab(t.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    'audit 2026-11-11, unconfirmed lows, updates (S031, S030, S028): a release file read only so far; this copy’s version as built, whatever the profile says; the installer checked again, alone and the same, right before it’s run',
    `const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const { FileUtils } = ChromeUtils.importESModule('resource://gre/modules/FileUtils.sys.mjs');
     // S031
     const big = await Updates.readText(new Response('x'.repeat(5000)), 1000).then(() => 'read', (e) => e.message);
     expect(big !== 'read', 'a release file read past its limit');
     expect((await Updates.readText(new Response('version 1.0'), 1000)) === 'version 1.0', 'a small one not read');
     // S030
     const had = Services.prefs.prefHasUserValue('mosaic.version');
     try {
       Services.prefs.setStringPref('mosaic.version', '0.0.1');
       expect(Updates.version() === Services.prefs.getDefaultBranch('').getStringPref('mosaic.version'), 'this copy’s version taken from the profile: ' + Updates.version());
     } finally {
       if (!had) Services.prefs.clearUserPref('mosaic.version');
     }
     // S028
     const dir = PathUtils.join(PathUtils.tempDir, 'update-alone-check');
     await IOUtils.remove(dir, { recursive: true, ignoreAbsent: true });
     await IOUtils.makeDirectory(dir);
     try {
       const path = PathUtils.join(dir, 'installer.exe');
       await IOUtils.writeUTF8(path, 'an installer');
       const file = new FileUtils.File(path);
       const sha = (await IOUtils.computeHexDigest(path, 'sha256')).toLowerCase();
       expect(Updates.aloneNow(file) && Updates.sha256Now(file) === sha, 'the installer as it is not taken: ' + Updates.sha256Now(file));
       await IOUtils.writeUTF8(PathUtils.join(dir, 'installer.exe.config'), '<configuration/>');
       expect(!Updates.aloneNow(file), 'something beside it not seen');
       await IOUtils.writeUTF8(path, 'another installer');
       expect(Updates.sha256Now(file) !== sha, 'a changed installer not seen');
     } finally {
       await IOUtils.remove(dir, { recursive: true, ignoreAbsent: true });
     }`,
  ],
  [
    "medium: About: links in release notes go only to the project's own release pages",
    `const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const { SETTINGS_URL } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     const was = Updates.CHANGELOG;
     const tab = s.newTopTab();
     const page = () => tab.gtab.linkedBrowser.contentDocument;
     try {
     Updates.CHANGELOG = '' + '` +
      SIGN_IN +
      `' + '/releases-list?mine=' + encodeURIComponent(Updates.version());
     Updates.changelogKept = null;
     s.load(tab, SETTINGS_URL + '#about');
     await until(() => page()?.getElementById('changelog'), 10000);
     page().getElementById('changelog').scrollIntoView();
     await until(() => page().querySelectorAll('#changelog-list .release').length, 10000);
     const links = [...page().querySelectorAll('#changelog-list .notes a')];
     expect(links.every((a) => a.href.startsWith('https://github.com/Mosaic-Browser/mosaic-browser/')), 'a link elsewhere in the notes: ' + links.map((a) => a.href).join(' '));
     expect(page().querySelector('#changelog-list .notes').textContent.includes('link'), 'the link words are gone');
     expect(page().querySelector('#changelog-list .on-github')?.href.startsWith('https://github.com/'), 'the release page link gone');
     } finally {
     Updates.CHANGELOG = was;
     Updates.changelogKept = null;
     if (s.tabs.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    'audit: updates: a failed check keeps a downloaded update ready to install',
    `const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const was = Updates.state;
     const latest = Updates.LATEST;
     const path = PathUtils.join(PathUtils.tempDir, 'pb-update-ready-' + Date.now() + '.exe');
     try {
     await IOUtils.writeUTF8(path, 'x');
     Updates.state = { state: 'ready', checkedAt: 0, version: '999.0', release: { version: '999.0', sha256: '0' }, path };
     Updates.LATEST = 'http://127.0.0.1:1/latest';
     const made = await Updates.check();
     expect(!made && Updates.state.state === 'ready' && Updates.state.path === path, 'a failed check dropped the update ready to install: ' + JSON.stringify(Updates.state));
     } finally {
     Updates.LATEST = latest;
     Updates.state = was;
     await IOUtils.remove(path, { ignoreAbsent: true });
     }`,
  ],
  [
    'audit: updates: a release whose SHA256SUMS or .sig answers 503 is tried again (offline), not called unsigned',
    `const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const was = Updates.state;
     const latest = Updates.LATEST;
     const down = '' + '` +
      SIGN_IN +
      `' + '/releases-list-down';
     const release = { tag_name: 'v999.0', html_url: 'https://example.com/', assets: [{ name: 'mosaic.win64.installer.exe', size: 1, browser_download_url: '' + '` +
      SIGN_IN +
      `' + '/installer.exe' }, { name: 'SHA256SUMS', browser_download_url: down }, { name: 'SHA256SUMS.sig', browser_download_url: down }] };
     const from = Updates.FROM;
     try {
     Updates.state = { state: 'idle', checkedAt: 0 };
     Updates.FROM = { test: (url) => url.startsWith('` +
      SIGN_IN +
      `/') };
     Updates.LATEST = 'data:application/json,' + encodeURIComponent(JSON.stringify(release));
     const made = await Updates.check();
     expect(!made && Updates.state.state === 'error' && Updates.state.why === 'offline', 'a release file that didn’t come wasn’t taken as offline: ' + JSON.stringify(Updates.state));
     } finally {
     Updates.FROM = from;
     Updates.LATEST = latest;
     Updates.state = was;
     }`,
  ],
  [
    'updates on Linux: an installed package looks for a release with a package for Linux, and tells of it without downloading it; one for Windows alone is none; one unsigned isn’t offered',
    `const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const names = ['byPackage', 'version', 'latest'];
     const own = Object.fromEntries(names.map((name) => [name, Updates[name]]));
     const release = (file, more = {}) => ({ version: '999.0', page: Updates.RELEASES, installer: file && { name: file, url: 'https://example.com/' + file, size: 5e6 }, sums: null, signature: null, sha256: file && 'a'.repeat(64), ...more });
     const asset = (name) => ({ name, browser_download_url: 'https://example.com/' + name });
     const LINUX = 'mosaic-browser-999.0-1-x86_64.pkg.tar.zst';
     try {
       expect(!Updates.byPackage(), 'a build run from the build folder taken for a package');
       Updates.byPackage = () => true;
       const both = { tag_name: 'v999.0', assets: [asset('mosaic-browser-999.0.0.en-US.win64.installer.exe'), asset(LINUX)] };
       expect(Updates.read(both).installer.name === LINUX, 'not the package for Linux: ' + JSON.stringify(Updates.read(both)));
       expect(Updates.read({ ...both, assets: both.assets.slice(0, 1) }).installer === null, 'an installer for Windows taken on Linux');
       Updates.latest = async () => release(null);
       await Updates.check();
       expect(Updates.state.state === 'latest', 'a release for Windows alone: ' + JSON.stringify(Updates.state));
       Updates.latest = async () => release(LINUX, { sha256: null, unsigned: true });
       await Updates.check();
       expect(Updates.state.state === 'error' && Updates.state.why === 'unsigned', 'one unsigned: ' + JSON.stringify(Updates.state));
       Updates.latest = async () => release(LINUX);
       await Updates.check();
       expect(Updates.state.state === 'available' && Updates.state.version === '999.0', 'not told of: ' + JSON.stringify(Updates.state));
       await Updates.download();
       expect(Updates.state.state === 'available' && !Updates.state.path, 'downloaded: ' + JSON.stringify(Updates.state));
     } finally {
       Object.assign(Updates, own);
       await Updates.reset();
     }`,
  ],
];
