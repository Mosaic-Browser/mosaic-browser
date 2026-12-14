/**
 * @file
 * The checks of torrents (in order: the first's seeding torrent and web seed
 * setting are used after it). Run by scripts/test.js (its header has how), in
 * the order scripts/tests/index.js lists the files; each is [title, body] or
 * [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'torrents: the service runs confined (Confine.sys.mjs): a restricted token at the browser’s integrity, which Windows (AccessCheck) refuses the browser’s memory, the profile’s files and the user’s own, and allows the downloads folder (granted it) and its own',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { ctypes } = ChromeUtils.importESModule('resource://gre/modules/ctypes.sys.mjs');
     const torrents = Torrents.instance;
     await torrents.start();
     try {
     expect(torrents.process?.pid && torrents.confined === true, 'not started confined: ' + torrents.notConfinedBecause);
     const kernel32 = ctypes.open('kernel32.dll');
     const advapi32 = ctypes.open('advapi32.dll');
     const HANDLE = ctypes.voidptr_t;
     const DWORD = ctypes.uint32_t;
     const OpenProcess = kernel32.declare('OpenProcess', ctypes.winapi_abi, HANDLE, DWORD, ctypes.int, DWORD);
     const GetCurrentProcess = kernel32.declare('GetCurrentProcess', ctypes.winapi_abi, HANDLE);
     const CloseHandle = kernel32.declare('CloseHandle', ctypes.winapi_abi, ctypes.int, HANDLE);
     const LocalFree = kernel32.declare('LocalFree', ctypes.winapi_abi, ctypes.voidptr_t, ctypes.voidptr_t);
     const OpenProcessToken = advapi32.declare('OpenProcessToken', ctypes.winapi_abi, ctypes.int, HANDLE, DWORD, HANDLE.ptr);
     const DuplicateToken = advapi32.declare('DuplicateToken', ctypes.winapi_abi, ctypes.int, HANDLE, ctypes.int, HANDLE.ptr);
     const IsTokenRestricted = advapi32.declare('IsTokenRestricted', ctypes.winapi_abi, ctypes.int, HANDLE);
     const GetSecurityInfo = advapi32.declare('GetSecurityInfo', ctypes.winapi_abi, DWORD, HANDLE, ctypes.int, DWORD, ctypes.voidptr_t, ctypes.voidptr_t, ctypes.voidptr_t, ctypes.voidptr_t, ctypes.voidptr_t.ptr);
     const GetNamedSecurityInfoW = advapi32.declare('GetNamedSecurityInfoW', ctypes.winapi_abi, DWORD, ctypes.char16_t.ptr, ctypes.int, DWORD, ctypes.voidptr_t, ctypes.voidptr_t, ctypes.voidptr_t, ctypes.voidptr_t, ctypes.voidptr_t.ptr);
     const MAPPING = new ctypes.StructType('GENERIC_MAPPING', [{ r: DWORD }, { w: DWORD }, { x: DWORD }, { a: DWORD }]);
     const AccessCheck = advapi32.declare('AccessCheck', ctypes.winapi_abi, ctypes.int, ctypes.voidptr_t, HANDLE, DWORD, MAPPING.ptr, ctypes.voidptr_t, DWORD.ptr, DWORD.ptr, ctypes.int.ptr);
     const proc = OpenProcess(0x1000, 0, torrents.process.pid);
     const token = HANDLE();
     expect(OpenProcessToken(proc, 0x0008 | 0x0002, token.address()), 'its token not opened: ' + ctypes.winLastError);
     expect(IsTokenRestricted(token), 'its token isn’t restricted');
     const as = HANDLE();
     expect(DuplicateToken(token, 2, as.address()), 'its token not duplicated: ' + ctypes.winLastError);
     const WHAT = 0x1 | 0x2 | 0x4 | 0x10; // owner, group, DACL, label
     const allowed = (sd, rights, mapping) => {
       const privileges = ctypes.uint8_t.array(256)();
       const length = DWORD(256);
       const granted = DWORD();
       const status = ctypes.int();
       const ok = AccessCheck(sd, as, rights, mapping.address(), privileges.address(), length.address(), granted.address(), status.address());
       if (!ok) throw new Error('AccessCheck: ' + ctypes.winLastError);
       return Boolean(status.value);
     };
     const FILES = new MAPPING();
     [FILES.r, FILES.w, FILES.x, FILES.a] = [0x120089, 0x120116, 0x1200a0, 0x1f01ff];
     const file = (path, rights) => {
       const sd = ctypes.voidptr_t();
       const error = GetNamedSecurityInfoW(path, 1, WHAT, null, null, null, null, sd.address());
       if (error) throw new Error('no security of ' + path + ': ' + error);
       try {
         return allowed(sd, rights, FILES);
       } finally {
         LocalFree(sd);
       }
     };
     // The browser's memory: refused.
     const PROCESSES = new MAPPING();
     [PROCESSES.r, PROCESSES.w, PROCESSES.x, PROCESSES.a] = [0x20410, 0x20bea, 0x121001, 0x1fffff];
     const sd = ctypes.voidptr_t();
     expect(!GetSecurityInfo(GetCurrentProcess(), 6, WHAT, null, null, null, null, sd.address()), 'the browser’s security unread');
     expect(!allowed(sd, 0x0010, PROCESSES), 'it may read the browser’s memory');
     LocalFree(sd);
     const profile = Services.dirsvc.get('ProfD', Ci.nsIFile).path;
     expect(!file(PathUtils.join(profile, 'prefs.js'), 0x1), 'it may read the profile’s prefs.js');
     expect(!file(profile, 0x2), 'it may write in the profile');
     expect(!file(Services.dirsvc.get('Home', Ci.nsIFile).path, 0x1), 'it may list the user’s folder');
     const downloads = await torrents.folder();
     expect(file(downloads, 0x2) && file(downloads, 0x1), 'it may not write or read the downloads folder ' + downloads);
     expect(file(torrents.files().config.path, 0x2), 'it may not write its own folder');
     CloseHandle(as);
     CloseHandle(token);
     CloseHandle(proc);
     } finally {
     await torrents.stopNow();
     }`,
  ],
  [
    'torrents: a .torrent file downloaded asks first, though it has one file (a page can have one downloaded without a click), nothing of it downloaded meanwhile; then it’s downloaded as a torrent, among the downloads, its own row gone: from its web seed (the test’s server), into the downloads folder, its file marked as from the internet; then seeding (until as much is shared, as it starts: no one here to share with)',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const torrents = Torrents.instance;
     // (These checks' web seed is this computer's, which a .torrent file's mayn't be: let, for them. The check of that puts it back for itself.)
     torrents.localSeedsAllowed = true;
     expect(torrents.available(), 'no torrent engine in this build');
     expect(torrents.seeding() === 'even', 'seeding as it starts: ' + torrents.seeding());
     const list = () => DownloadsList.instance.list();
     const tab = s.newTopTab();
     const wasRunning = Boolean(torrents.process);
     s.load(tab, '` +
      SIGN_IN +
      `/test.torrent');
     const file = PathUtils.join(PathUtils.profileDir, 'downloads', 'pb-web-seeded.bin');
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrent-file', 20000).catch(() => expect(false, 'not asked whether to hand it over: ' + s.menu?.about));
     await wait(500);
     expect(wasRunning || !torrents.process, 'the service started before it was said to (S085)');
     expect(/test[.]?[0-9]*/.test(s.menuView.frame.contentDocument.querySelector('.dialog-text').textContent), 'it says: ' + s.menuView.frame.contentDocument.querySelector('.dialog-text').textContent);
     [...s.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Download').click();
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrent-files', 20000).catch(() => expect(false, 'not asked first: ' + s.menu?.about + ' ' + torrents.problem));
     const dialog = s.menuView.frame.contentDocument;
     expect(/^Download it[?] 1 file/.test(dialog.querySelector('.dialog-text').textContent), 'it says: ' + dialog.querySelector('.dialog-text').textContent);
     await wait(1000);
     expect(!(await IOUtils.exists(file)) && !(await IOUtils.exists(file + '.part')), 'downloaded before it was said to');
     [...dialog.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Download').click();
     const item = await until(async () => (await list()).find((d) => d.torrent && d.name === 'pb-web-seeded.bin' && d.torrent.phase === 'seeding'), 30000).catch(() => null);
     const all = await list();
     expect(item, 'not downloaded as a torrent: ' + JSON.stringify(all.slice(0, 3).map((d) => [d.name, d.state, d.torrent?.phase, d.torrent?.problem])) + ' ' + torrents.problem);
     expect(!all.some((d) => !d.torrent && /pb-test.*[.]torrent$/.test(d.name)), 'the .torrent file’s own row is left');
     expect((await IOUtils.stat(file)).size === 100000, 'not all there');
     const zone = await until(() => IOUtils.readUTF8(file + ':Zone.Identifier').catch(() => ''), 5000).catch(() => '');
     expect(/ZoneId=3/.test(zone), 'not marked as from the internet: ' + zone);
     const settings = await torrents.rpc('session_get', { fields: ['seed_ratio_limited', 'seed_ratio_limit', 'lpd_enabled', 'port_forwarding_enabled'] });
     expect(settings.seed_ratio_limited && settings.seed_ratio_limit === 1 && !settings.lpd_enabled && !settings.port_forwarding_enabled, 'its settings: ' + JSON.stringify(settings));
     const details = await torrents.details(item.id);
     expect(details.files.length === 1 && details.files[0].done === 100000 && details.pieces.count === 7 && details.selected === 100000 && details.peers.webseeds >= 0, 'its details: ' + JSON.stringify({ files: details.files, pieces: details.pieces, selected: details.selected }));
     s.askToClose([tab]);
     s.openDownloadsPage();
     const page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/downloads.html') && t.page?.window.document.readyState === 'complete'));
     const doc = page.page.window.document;
     const toggle = await until(() => doc.querySelector('[data-key="details:' + item.id + '"]'));
     toggle.click();
     const facts = await until(() => doc.querySelector('.torrent-details dl.facts'), 5000).catch(() => null);
     expect(facts && /Pieces/.test(facts.textContent) && /Upload speed/.test(facts.textContent) && doc.querySelectorAll('.torrent-details .file').length === 1, 'its details on the downloads page: ' + (facts?.textContent ?? 'none'));
     // Drawn again as it updates: its lists stay where they were scrolled to, and a file's box keeps the keyboard.
     const w = page.page.window.wrappedJSObject;
     const many = Cu.cloneInto({
       phase: 'downloading', have: 10, selected: 100, size: 100, down: 1, up: 0, left: 90, uploaded: 0, ratio: 0, available: 100, folder: 'Downloads', addedAt: 0, doneAt: 0, createdAt: 0, creator: '', comment: '', private: false, hash: '', problem: '', wasted: 0, pieces: null, peers: null,
       files: Array.from({ length: 60 }, (_, i) => ({ index: i, name: 'file ' + i + '.bin', size: 100, done: 10, wanted: true })),
       trackers: Array.from({ length: 30 }, (_, i) => ({ host: 'tracker' + i + '.example', seeders: 1, leechers: 1, result: '' })),
     }, w);
     const box = doc.createElement('div');
     box.className = 'torrent-details';
     doc.body.append(box);
     try {
       w.drawDetails('test', many, box);
       const files = () => box.querySelector(':scope > .files');
       const trackers = () => box.querySelector(':scope > .trackers');
       expect(files().scrollHeight > files().clientHeight && trackers().scrollHeight > trackers().clientHeight, 'its lists don’t scroll');
       files().scrollTop = files().scrollHeight;
       trackers().scrollTop = 120;
       const [atFiles, atTrackers] = [files().scrollTop, trackers().scrollTop];
       box.querySelector('input[data-file="7"]').focus({ preventScroll: true });
       const [filesWere, trackersWere, rowWas] = [files(), trackers(), box.querySelector('.files > .file:nth-child(30)')];
       many.files[29].done = 50;
       w.drawDetails('test', many, box);
       // (Changed where they are, not drawn anew: their scrollbars don't flicker.)
       expect(files() === filesWere && trackers() === trackersWere && box.querySelector('.files > .file:nth-child(30)') === rowWas && /50/.test(rowWas.querySelector('.how').textContent), 'its lists or rows drawn anew as it updated');
       expect(files().scrollTop === atFiles && trackers().scrollTop === atTrackers, 'scrolled back: ' + files().scrollTop + '/' + atFiles + ', ' + trackers().scrollTop + '/' + atTrackers);
       expect(doc.activeElement?.dataset?.file === '7', 'the file’s box lost the keyboard');
     } finally {
       box.remove();
     }
     s.askToClose([page]);`,
  ],
  [
    'torrents: one seeding, stopped from its row, is let go of by the service (which closes: none left), and listed as done; removed from the list, its file is kept',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const torrents = Torrents.instance;
     const find = async () => (await DownloadsList.instance.list()).find((d) => d.torrent && d.name === 'pb-web-seeded.bin');
     const item = await find();
     expect(item?.torrent.phase === 'seeding', 'not seeding: ' + item?.torrent.phase);
     await DownloadsList.instance.act('stop-seeding', item.id);
     await until(async () => (await find())?.torrent.phase === 'done' && !torrents.process, 10000).catch(async () => expect(false, 'not done: ' + (await find())?.torrent.phase + ', the service ' + (torrents.process ? 'still running' : 'closed')));
     await DownloadsList.instance.act('remove', item.id);
     await until(async () => !(await find()), 3000).catch(() => expect(false, 'still listed'));
     expect(await IOUtils.exists(PathUtils.join(PathUtils.profileDir, 'downloads', 'pb-web-seeded.bin')), 'its file went too');`,
  ],
  [
    'torrents: one done with, its files deleted: only those it downloaded, not the rest of a folder of the user’s it downloaded into ("Photos"); a record without its folder and paths deletes nothing; one named to lead elsewhere (".") deletes nothing',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const downloads = PathUtils.join(PathUtils.profileDir, 'downloads');
     const folder = PathUtils.join(downloads, 'pb-photos');
     const was = Mosaic.store.getSetting('torrentsFinished', []);
     const record = (hash, extra) => ({ hash, name: 'pb-photos', path: folder, single: false, size: 4, uploaded: 0, magnet: '', addedAt: 1, doneAt: 2, files: [{ name: 'got.bin', size: 4 }], ...extra });
     try {
       for (const [hash, extra] of [['a'.repeat(40), { dir: downloads, root: 'pb-photos/' }], ['b'.repeat(40), {}]]) {
         await IOUtils.makeDirectory(folder, { ignoreExisting: true });
         await IOUtils.writeUTF8(PathUtils.join(folder, 'mine.jpg'), 'the user’s own');
         await IOUtils.writeUTF8(PathUtils.join(folder, 'got.bin'), 'torn');
         Mosaic.store.setSetting('torrentsFinished', [record(hash, extra), ...was]);
         await Torrents.instance.act('delete', 't:' + hash);
         if (extra.dir) expect(!(await IOUtils.exists(PathUtils.join(folder, 'got.bin'))), 'its file kept');
         else expect(await IOUtils.exists(PathUtils.join(folder, 'got.bin')), 'a record without its folder and paths deleted a file');
         expect(await IOUtils.exists(PathUtils.join(folder, 'mine.jpg')), 'the user’s own file deleted with it (' + (extra.dir ? 'its folder and paths kept' : 'none kept') + ')');
       }
       await IOUtils.writeUTF8(PathUtils.join(downloads, 'pb-keep.bin'), 'the user’s own');
       Mosaic.store.setSetting('torrentsFinished', [record('c'.repeat(40), { name: '.', path: downloads, dir: downloads, root: '', files: [{ name: '.', size: 0 }, { name: '..', size: 0 }, { name: ' ', size: 0 }] }), ...was]);
       await Torrents.instance.act('delete', 't:' + 'c'.repeat(40));
       expect((await IOUtils.exists(PathUtils.join(downloads, 'pb-keep.bin'))) && (await IOUtils.exists(PathUtils.join(folder, 'mine.jpg'))), 'one named "." deleted something');
     } finally {
       Mosaic.store.setSetting('torrentsFinished', was);
       await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
       await IOUtils.remove(PathUtils.join(downloads, 'pb-keep.bin'), { ignoreAbsent: true });
     }`,
  ],
  [
    'torrents: a magnet link clicked in a page asks first (nothing added or contacted until then), then is added among the downloads (finding peers; the network not asked here), the page staying; cancelled, it’s gone',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const torrents = Torrents.instance;
     await torrents.start();
     await torrents.rpc('session_set', { dht_enabled: false, pex_enabled: false });
     const tab = s.newTopTab();
     s.load(tab, '` +
      SIGN_IN +
      `/magnet');
     await until(() => !tab.gtab.hasAttribute('busy') && s.urlOf(tab).endsWith('/magnet'), 15000);
     await wait(500);
     const pane = s.geometry.panes.find((p) => p.id === s.activeGroup().layout.focusedPaneId) ?? s.geometry.panes[0];
     for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, pane.rect.x + 40, pane.rect.y + 20, { button: 0, clickCount: 1 });
     const find = async () => (await DownloadsList.instance.list()).find((d) => d.torrent && d.name === 'pb-magnet');
     // (Asked first: nothing added, no one contacted, until Download.)
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrent-magnet', 10000).catch(() => expect(false, 'not asked: ' + s.menu?.about));
     expect(!(await find()), 'added before it was asked');
     await wait(700);
     [...s.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Download').click();
     const item = await until(find, 10000).catch(() => null);
     expect(item?.torrent.phase === 'finding' && item.state === 'progressing', 'not added: ' + JSON.stringify(item?.torrent));
     await until(() => !s.menu, 3000).catch(() => {});
     expect(s.urlOf(tab).endsWith('/magnet') && !s.menu, 'the page went, or still asked: ' + s.urlOf(tab) + ' ' + s.menu?.about);
     // (Quitting meanwhile: asked first; kept on.)
     const cancel = Cc['@mozilla.org/supports-PRBool;1'].createInstance(Ci.nsISupportsPRBool);
     Services.obs.notifyObservers(cancel, 'quit-application-requested');
     expect(cancel.data, 'the quit not held for the question');
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'quit-downloads', 5000).catch(() => expect(false, 'not asked: ' + s.menu?.about));
     const question = s.menuView.frame.contentDocument;
     expect(/pb-magnet/.test(question.querySelector('.dialog-title').textContent), 'it asks: ' + question.querySelector('.dialog-title').textContent);
     [...question.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Keep downloading').click();
     await wait(300);
     await DownloadsList.instance.act('cancel', item.id);
     await until(async () => !(await find()), 5000).catch(() => expect(false, 'not cancelled'));
     s.askToClose([tab]);`,
  ],
  [
    'torrents: a .torrent file with several files asks which to download first (its files, their sizes, where it goes); only those ticked come, the others not even begun',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const torrents = Torrents.instance;
     const tab = s.newTopTab();
     s.load(tab, '` +
      SIGN_IN +
      `/multi.torrent');
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrent-file', 20000).catch(() => expect(false, 'not asked whether to hand it over: ' + s.menu?.about));
     [...s.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Download').click();
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrent-files', 20000).catch(() => expect(false, 'not asked which files: ' + s.menu?.about + ' ' + torrents.problem));
     const dialog = s.menuView.frame.contentDocument;
     const rows = [...dialog.querySelectorAll('.dialog-file')];
     expect(rows.map((r) => r.querySelector('.name').textContent).join(',') === 'first.bin,second.bin', 'its files: ' + rows.map((r) => r.textContent).join(' | '));
     expect(/80[.]0 KB of 80[.]0 KB/.test(dialog.querySelector('.dialog-files-head .total').textContent) && /Downloads|downloads/.test(dialog.querySelector('.dialog-folder').textContent), 'its total or folder: ' + dialog.querySelector('.dialog-files').textContent);
     const second = rows[1].querySelector('input');
     second.checked = false;
     second.dispatchEvent(new Event('change'));
     expect(/32[.]0 KB of 80[.]0 KB/.test(dialog.querySelector('.dialog-files-head .total').textContent), 'the total as one is unticked: ' + dialog.querySelector('.dialog-files-head .total').textContent);
     [...dialog.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Download').click();
     const find = async () => (await DownloadsList.instance.list()).find((d) => d.torrent && d.name === 'pb-multi');
     await until(async () => (await find())?.torrent.phase === 'seeding', 20000).catch(async () => expect(false, 'not done: ' + JSON.stringify((await find())?.torrent)));
     const folder = PathUtils.join(PathUtils.profileDir, 'downloads', 'pb-multi');
     expect((await IOUtils.stat(PathUtils.join(folder, 'first.bin'))).size === 32768, 'the one ticked not all there');
     expect(!(await IOUtils.exists(PathUtils.join(folder, 'second.bin'))), 'the one unticked came too');
     const item = await find();
     const details = await torrents.details(item.id);
     expect(details.selected === 32768 && details.files[1].wanted === false, 'its details: ' + JSON.stringify(details.files));
     await DownloadsList.instance.act('delete', item.id);
     await until(async () => !(await find()), 5000).catch(() => expect(false, 'not deleted'));
     s.askToClose([tab]);`,
  ],
  [
    'torrents: download only (Settings > Downloads): the service is told to upload nothing and seed nothing, in its settings file before it starts and as the setting changes; a torrent downloaded with it on is done as soon as it’s all there, never seeding, nothing of it uploaded; the settings it overrides leave the page',
    `const { Torrents, DOWNLOAD_ONLY } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const torrents = Torrents.instance;
     const find = async () => (await DownloadsList.instance.list()).find((d) => d.torrent && d.name === 'pb-multi');
     const limits = () => torrents.rpc('session_get', { fields: ['speed_limit_up_enabled', 'speed_limit_up', 'seed_ratio_limited', 'seed_ratio_limit'] });
     const none = (l) => l.speed_limit_up_enabled === true && l.speed_limit_up === 0 && l.seed_ratio_limited === true && l.seed_ratio_limit === 0;
     const folder = PathUtils.join(PathUtils.tempDir, 'pb-torrents-download-only');
     const file = PathUtils.join(folder, 'settings.json');
     const tabs = [];
     expect(!torrents.downloadOnly() && (await Mosaic.settings.state(s)).downloads.torrentDownloadOnly === false, 'download only is on as it starts');
     await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
     await IOUtils.makeDirectory(folder);
     try {
       // 1. Its settings file, before it starts: left as it is with download only off; with it on, no upload and no seeding, under the one spelling, the rest left.
       const was = JSON.stringify({ 'speed-limit-up': 50, speed_limit_up: 100, 'speed-limit-up-enabled': false, 'ratio-limit': 2, ratio_limit_enabled: false, 'peer-port': 51413 });
       await IOUtils.writeUTF8(file, was);
       await torrents.keepDownloadOnly({ path: folder });
       expect((await IOUtils.readUTF8(file)) === was, 'its settings file changed with download only off');
       Mosaic.settings.set(s, 'torrentDownloadOnly', true);
       expect(Services.prefs.getBoolPref(DOWNLOAD_ONLY, false) && torrents.downloadOnly() && (await Mosaic.settings.state(s)).downloads.torrentDownloadOnly === true, 'download only not turned on from Settings');
       await torrents.keepDownloadOnly({ path: folder });
       const kept = JSON.parse(await IOUtils.readUTF8(file));
       expect(kept['speed-limit-up-enabled'] === true && kept['speed-limit-up'] === 0 && kept['ratio-limit-enabled'] === true && kept['ratio-limit'] === 0, 'its settings file with download only on: ' + JSON.stringify(kept));
       expect(!('speed_limit_up' in kept) && !('ratio_limit_enabled' in kept) && kept['peer-port'] === 51413, 'its settings file: the other spelling left, or the rest not: ' + Object.keys(kept).join());
       // 2. The service, running: told so as it starts, and as the setting changes.
       await until(() => !torrents.process, 10000).catch(() => expect(false, 'the service still running, with no torrent'));
       await torrents.start();
       expect(none(await limits()), 'the service’s limits as it starts with download only on: ' + JSON.stringify(await limits()));
       Mosaic.settings.set(s, 'torrentDownloadOnly', false);
       await until(async () => !none(await limits()), 5000).catch(() => {});
       const shared = await limits();
       expect(shared.speed_limit_up_enabled === false && shared.seed_ratio_limited === true && shared.seed_ratio_limit === 1, 'the service’s limits with download only off again: ' + JSON.stringify(shared));
       Mosaic.settings.set(s, 'torrentDownloadOnly', true);
       await until(async () => none(await limits()), 5000).catch(async () => expect(false, 'the service’s limits with download only on again: ' + JSON.stringify(await limits())));
       // 3. Settings: its switch on, and how long and how fast to share gone from the page; the download speed stays.
       s.openSettingsPage('downloads');
       const page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/settings.html') && t.page?.window.document.readyState === 'complete'));
       tabs.push(page);
       const doc = page.page.window.document;
       const toggle = await until(() => doc.querySelector('[data-setting="torrentDownloadOnly"]'));
       await until(() => toggle.checked && doc.getElementById('torrent-up-row').hidden && toggle.closest('.row').querySelector('.name').textContent, 5000).catch(() => {});
       expect(toggle.checked && doc.getElementById('torrent-seeding-row').hidden && doc.getElementById('torrent-up-row').hidden, 'Settings with download only on: its switch ' + toggle.checked + ', the sharing rows hidden ' + doc.getElementById('torrent-seeding-row').hidden + '/' + doc.getElementById('torrent-up-row').hidden);
       expect(!doc.querySelector('[data-setting="torrentDown"]').closest('.row').hidden && toggle.closest('.row').querySelector('.name').textContent === 'Download only', 'Settings: the download speed hidden too, or its switch’s name: ' + toggle.closest('.row').querySelector('.name').textContent);
       // 4. A torrent downloaded with it on: done as soon as it's all there, never seeding, nothing uploaded; the service closes (none left).
       const tab = s.newTopTab();
       tabs.push(tab);
       s.load(tab, '` +
      SIGN_IN +
      `/multi.torrent');
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrent-file', 20000).catch(() => expect(false, 'not asked whether to hand it over: ' + s.menu?.about));
       [...s.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Download').click();
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrent-files', 20000).catch(() => expect(false, 'not asked which files: ' + s.menu?.about + ' ' + torrents.problem));
       [...s.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Download').click();
       const phases = new Set();
       await until(async () => {
         const phase = (await find())?.torrent.phase;
         if (phase) phases.add(phase);
         return phase === 'done';
       }, 30000).catch(async () => expect(false, 'not done: ' + JSON.stringify((await find())?.torrent)));
       expect(!phases.has('seeding'), 'it was seeding, with download only on: ' + [...phases].join());
       const item = await find();
       expect(item?.torrent.uploaded === 0, 'uploaded with download only on: ' + item?.torrent.uploaded);
       const got = PathUtils.join(PathUtils.profileDir, 'downloads', 'pb-multi');
       expect((await IOUtils.stat(PathUtils.join(got, 'first.bin'))).size === 32768 && (await IOUtils.exists(PathUtils.join(got, 'second.bin'))), 'not all there');
       await until(() => !torrents.process, 10000).catch(() => expect(false, 'the service still running, its one torrent done'));
     } finally {
       Services.prefs.clearUserPref(DOWNLOAD_ONLY);
       const item = await find();
       if (item) await DownloadsList.instance.act('delete', item.id).catch(() => {});
       await until(async () => !(await find()), 5000).catch(() => expect(false, 'not deleted'));
       if (tabs.length) s.askToClose(tabs);
       await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
     }
     expect(!torrents.downloadOnly(), 'download only left on');`,
  ],
  [
    'torrents: a magnet link clicked in a private tab isn’t added: the page says why',
    `const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const url = '` +
      SIGN_IN +
      `/magnet?private';
     const tab = s.openPrivately(url, {});
     await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
     await until(() => s.focusedTab() === tab, 5000);
     await wait(500);
     const pane = s.geometry.panes.find((p) => p.id === s.activeGroup().layout.focusedPaneId) ?? s.geometry.panes[0];
     for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, pane.rect.x + 40, pane.rect.y + 20, { button: 0, clickCount: 1 });
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrent', 5000).catch(() => expect(false, 'not told: ' + s.menu?.about));
     const title = s.menuView.frame.contentDocument.querySelector('.dialog-title').textContent;
     expect(title === 'Torrents don’t download in private tabs', 'it says: ' + title);
     s.closeMenu({ refocus: false });
     await wait(500);
     expect(!(await DownloadsList.instance.list()).some((d) => d.torrent && d.name === 'pb-magnet'), 'added from a private tab');
     s.askToClose([tab]);`,
  ],
  [
    'medium: settings: clearing download history takes finished torrents in the range off the list, not older ones',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const store = Store.instance;
     const before = store.getSetting('torrentsFinished', []);
     const now = Date.now();
     try {
     store.setSetting('torrentsFinished', [
     { hash: 'pbcheckold', name: 'old', path: PathUtils.join(PathUtils.tempDir, 'old'), addedAt: now - 86400000, doneAt: now - 86000000, files: [] },
     { hash: 'pbchecknew', name: 'new', path: PathUtils.join(PathUtils.tempDir, 'new'), addedAt: now - 1000, doneAt: now, files: [] },
     ]);
     await Mosaic.settings.act(s, 'clear-data', { since: now - 60000, downloads: true });
     const left = Torrents.instance.finished().map((f) => f.hash).join();
     expect(left === 'pbcheckold', 'finished torrents left: ' + left);
     } finally {
     store.setSetting('torrentsFinished', before);
     }`,
  ],
  [
    "medium: Torrents open: files that can run code use the downloads' list",
    `const { runsCode } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     for (const name of ['install.pyw', 'run.ahk', 'tool.msc', 'help.chm', 'report.docm', 'link.url', 'conn.rdp', 'addin.xll', 'setup.EXE']) expect(runsCode('C:/Downloads/' + name), name + ' not counted as running code');
     for (const name of ['film.mkv', 'notes.txt', 'photo.jpg', 'noextension']) expect(!runsCode('C:/Downloads/' + name), name + ' counted as running code');`,
  ],
  [
    "medium: A .torrent from an ended private sandbox or a private window isn't handed over",
    `const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const list = DownloadsList.instance;
     const torrents = Torrents.instance;
     let added = 0;
     torrents.add = async () => { added++; return { name: '', duplicate: false }; };
     torrents.available = () => true;
     try {
     const ended = { source: { userContextId: 987654, url: 'https://example.com/a.torrent' }, target: { path: PathUtils.join(PathUtils.tempDir, 'pb-scope-test.torrent') }, pbScope: 987654 };
     await list.torrentFile(ended);
     expect(added === 0, 'handed to Transmission though it came from a private tab whose sandbox has ended');
     const windowed = { source: { userContextId: 0, isPrivate: true, url: 'https://example.com/b.torrent' }, target: { path: PathUtils.join(PathUtils.tempDir, 'pb-scope-test2.torrent') } };
     await list.torrentFile(windowed);
     expect(added === 0, 'handed to Transmission from a Firefox private window');
     } finally {
     delete torrents.add;
     delete torrents.available;
     }`,
  ],
  [
    "medium: A magnet link asks first, with the keyboard off its answers; cancelled, nothing's added",
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const torrents = Torrents.instance;
     expect(torrents.available(), 'no torrent engine in this build');
     const tab = s.newTopTab();
     const hash = 'ab'.repeat(20);
     try {
     s.load(tab, '' + '` +
      SIGN_IN +
      `' + '/magnet');
     await until(() => !tab.gtab.hasAttribute('busy') && s.urlOf(tab).endsWith('/magnet'), 15000);
     const asked = s.offerTorrent(tab.gtab.linkedBrowser, { magnet: 'magnet:?xt=urn:btih:' + hash + '&dn=pb-ask-first', from: '' + '` +
      SIGN_IN +
      `' + '/magnet' });
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrent-magnet', 5000).catch(() => expect(false, 'not asked first: ' + s.menu?.about));
     const doc = s.menuView.frame.contentDocument;
     await until(() => /pb-ask-first/.test(doc.querySelector('.dialog-text')?.textContent ?? ''), 2000).catch(() => expect(false, 'it says: ' + doc.querySelector('.dialog-text')?.textContent));
     expect(!torrents.torrents.has(hash) && !torrents.choosing.has(hash), 'added before it was asked');
     expect(!doc.activeElement?.closest?.('.dialog-button'), 'an answer has the keyboard: ' + doc.activeElement?.textContent);
     await wait(600);
     [...doc.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Cancel').click();
     await asked;
     await wait(300);
     expect(!torrents.torrents.has(hash) && !torrents.choosing.has(hash), 'added though cancelled');
     } finally {
     if (s.menu) s.closeMenu({ refocus: false });
     s.askToClose([tab]);
     }`,
  ],
  [
    'medium: A magnet link from a Firefox private window is refused',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const tab = s.newTopTab();
     const was = s.private;
     const hash = 'ef'.repeat(20);
     try {
     s.private = true;
     const told = s.offerTorrent(tab.gtab.linkedBrowser, { magnet: 'magnet:?xt=urn:btih:' + hash + '&dn=pb-private-window', from: '' });
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrent', 5000).catch(() => expect(false, 'not told: ' + s.menu?.about));
     const doc = s.menuView.frame.contentDocument;
     const title = await until(() => doc.querySelector('.dialog-title')?.textContent, 2000).catch(() => '');
     expect(title === 'Torrents don’t download in private tabs', 'it says: ' + title);
     s.closeMenu({ refocus: false });
     await told;
     expect(!Torrents.instance.torrents.has(hash) && !Torrents.instance.choosing.has(hash), 'added from a private window');
     } finally {
     s.private = was;
     if (s.menu) s.closeMenu({ refocus: false });
     s.askToClose([tab]);
     }`,
  ],
  [
    'medium: Torrents waiting for their files to be chosen are kept in the store',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const torrents = Torrents.instance;
     const hash = 'cd'.repeat(20);
     try {
     torrents.choosing.set(hash, { magnet: true, asked: true });
     torrents.keepChoosing();
     const kept = Store.instance.getSetting('torrentsChoosing', {});
     expect(kept?.[hash]?.magnet === true && kept?.[hash]?.asked === true, 'not kept: ' + JSON.stringify(kept));
     } finally {
     torrents.choosing.delete(hash);
     torrents.keepChoosing();
     }`,
  ],
  [
    "audit: low: torrents: a tracker warning doesn't fail a torrent, only a local error does; active torrents can't be removed; with the service stopped they're listed as failed, with why",
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const torrents = Torrents.instance;
     const was = { map: torrents.torrents, process: torrents.process, problem: torrents.problem };
     const base = { status: 4, percent_done: 0.5, size_when_done: 100, have_valid: 50, rate_download: 1, rate_upload: 0, peers_connected: 1, uploaded_ever: 0, metadata_percent_complete: 1, download_dir: PathUtils.tempDir, added_date: 1, files: [{ name: 'x', length: 100 }], error_string: 'Unregistered torrent' };
     const fake = (hash, name, error) => [hash, Object.assign({}, base, { hash_string: hash, name, error })];
     let live, dead;
     try {
     torrents.torrents = new Map([fake('a'.repeat(40), 'pb-warned', 2), fake('b'.repeat(40), 'pb-local', 3)]);
     torrents.process = was.process || {};
     live = torrents.items();
     torrents.process = null;
     torrents.problem = 'pb-stopped';
     dead = torrents.items();
     } finally {
     torrents.torrents = was.map;
     torrents.process = was.process;
     torrents.problem = was.problem;
     }
     const find = (items, name) => items.find((x) => x.name === name);
     const warned = find(live, 'pb-warned');
     const local = find(live, 'pb-local');
     expect(warned && warned.torrent.phase === 'downloading' && warned.state === 'progressing' && !warned.removable, 'a tracker error fails it, or it can be removed while it downloads: ' + JSON.stringify(warned));
     expect(local && local.torrent.phase === 'failed' && local.state === 'interrupted' && local.removable, 'a local error: ' + JSON.stringify(local));
     expect(['pb-warned', 'pb-local'].every((name) => find(dead, name)?.torrent.phase === 'failed' && find(dead, name).torrent.problem === 'pb-stopped'), 'with the service stopped, still listed as going: ' + JSON.stringify(dead.filter((x) => x.name.startsWith('pb-')).map((x) => x.torrent)));`,
  ],
  [
    'audit: torrents: Resume on one whose files are still to be chosen asks which, rather than starting all of them',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const torrents = Torrents.instance;
     const hash = 'd'.repeat(40);
     const was = { map: torrents.torrents, process: torrents.process };
     const calls = [];
     let asked = 0;
     try {
     torrents.torrents = new Map([[hash, { id: 99, hash_string: hash, name: 'pb-choosing', status: 0, percent_done: 0, metadata_percent_complete: 1, download_dir: PathUtils.tempDir, files: [{ name: 'a', length: 1 }] }]]);
     torrents.process = was.process || {};
     torrents.choosing.set(hash, { magnet: true, asked: true });
     torrents.rpc = async (method) => { calls.push(method); return {}; };
     torrents.askToChoose = () => { asked++; };
     await torrents.act('resume', 't:' + hash);
     } finally {
     delete torrents.rpc;
     delete torrents.askToChoose;
     torrents.torrents = was.map;
     torrents.process = was.process;
     torrents.choosing.delete(hash);
     torrents.keepChoosing();
     }
     expect(asked === 1 && !calls.includes('torrent_start'), 'Resume on one whose files are still to be chosen: asked ' + asked + ', called ' + calls.join());`,
  ],
  [
    "audit: torrents: the finished list is read once, not on every update; whether one's files are gone is found off the main thread; a record keeps its files' names once (root) and deletes only those",
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const torrents = Torrents.instance;
     const store = Store.instance;
     const before = store.getSetting('torrentsFinished', []);
     const downloads = PathUtils.join(PathUtils.profileDir, 'downloads');
     const folder = PathUtils.join(downloads, 'pb-rooted');
     try {
     expect(torrents.finished() === torrents.finished(), 'the finished list read again each time it is listed');
     const pending = torrents.pending({ name: 'pb', hash_string: 'x', download_dir: PathUtils.tempDir, files: [{ name: 'pb/a', length: 1 }, { name: 'pb/b', length: 1 }] });
     expect(pending.root === 'pb/' && pending.files[0].name === 'a', 'its root: ' + JSON.stringify(pending));
     const missing = { hash: 'pbcheckmissing', name: 'missing', path: PathUtils.join(PathUtils.tempDir, 'pb-not-here-at-all'), single: true, size: 1, uploaded: 0, magnet: '', addedAt: Date.now(), doneAt: Date.now(), files: [] };
     const rooted = { hash: 'e'.repeat(40), name: 'pb-rooted', path: folder, single: false, size: 4, uploaded: 0, magnet: '', addedAt: 1, doneAt: 2, files: [{ name: 'got.bin', size: 4 }], dir: downloads, root: 'pb-rooted/' };
     store.setSetting('torrentsFinished', [missing, rooted, ...before]);
     expect(torrents.finished()[0]?.hash === 'pbcheckmissing', 'not read again once changed');
     const gone = await until(async () => {
     torrents.goneAt = 0;
     await torrents.checkGone();
     return torrents.items().find((x) => x.id === 't:pbcheckmissing')?.state === 'gone';
     }, 5000).catch(() => false);
     expect(gone, 'one whose files are gone not found gone');
     await IOUtils.makeDirectory(folder, { ignoreExisting: true });
     await IOUtils.writeUTF8(PathUtils.join(folder, 'mine.jpg'), 'the user own');
     await IOUtils.writeUTF8(PathUtils.join(folder, 'got.bin'), 'torn');
     await torrents.act('delete', 't:' + 'e'.repeat(40));
     expect(!(await IOUtils.exists(PathUtils.join(folder, 'got.bin'))), 'its file kept (its path from root and name)');
     expect(await IOUtils.exists(PathUtils.join(folder, 'mine.jpg')), 'the user own file deleted with it');
     } finally {
     store.setSetting('torrentsFinished', before);
     await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
     }`,
  ],
  [
    'audit: low: torrents: one failed look at the service keeps the list and looks again later, rather than emptying it and closing the service',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const Timer = ChromeUtils.importESModule('resource://gre/modules/Timer.sys.mjs');
     const torrents = Torrents.instance;
     const hash = 'f'.repeat(40);
     const was = { map: torrents.torrents, process: torrents.process, stopping: torrents.stopping, problem: torrents.problem };
     let kept = false;
     let again = false;
     try {
     torrents.torrents = new Map([[hash, { id: 1, hash_string: hash, name: 'pb-polled', status: 4 }]]);
     torrents.process = was.process || {};
     torrents.stopping = false;
     torrents.rpc = async () => { throw new Error('busy'); };
     await torrents.refreshNow();
     kept = torrents.torrents.has(hash);
     again = Boolean(torrents.pollTimer);
     } finally {
     Timer.clearTimeout(torrents.pollTimer);
     delete torrents.rpc;
     Object.assign(torrents, { torrents: was.map, process: was.process, stopping: was.stopping, problem: was.problem, failedPolls: 0 });
     if (was.process) torrents.refresh();
     }
     expect(kept, 'one failed look at the torrents emptied the list');
     expect(again, 'not looked at again after it failed');`,
  ],
  [
    "audit: low: torrents: each profile's service has its own peer port, kept",
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const torrents = Torrents.instance;
     const port = torrents.peerPort();
     expect(port >= 20000 && port < 49152 && port !== 51413 && torrents.peerPort() === port && Store.instance.getSetting('torrentsPeerPort') === port, 'this profile peer port: ' + port);
     if (torrents.process) {
     const settings = await torrents.rpc('session_get', { fields: ['peer_port'] });
     expect(settings.peer_port === port, 'the service listens for peers on ' + settings.peer_port + ', not ' + port);
     }`,
  ],
  [
    'audit: torrents: the service is in a job that ends it with the browser, and asked to close as quitting is confirmed it closes by itself (not killed)',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const torrents = Torrents.instance;
     expect(torrents.available(), 'no torrent engine in this build');
     const had = torrents.torrents.size;
     await torrents.start();
     const proc = torrents.process;
     expect(proc, 'not started');
     try {
     const { ctypes } = ChromeUtils.importESModule('resource://gre/modules/ctypes.sys.mjs');
     const kernel32 = ctypes.open('kernel32.dll');
     try {
     const OpenProcess = kernel32.declare('OpenProcess', ctypes.winapi_abi, ctypes.voidptr_t, ctypes.uint32_t, ctypes.int32_t, ctypes.uint32_t);
     const IsProcessInJob = kernel32.declare('IsProcessInJob', ctypes.winapi_abi, ctypes.int32_t, ctypes.voidptr_t, ctypes.voidptr_t, ctypes.int32_t.ptr);
     const CloseHandle = kernel32.declare('CloseHandle', ctypes.winapi_abi, ctypes.int32_t, ctypes.voidptr_t);
     const handle = OpenProcess(0x1000, 0, proc.pid);
     const inJob = new ctypes.int32_t(0);
     // (Confined, in the job Subprocess made it, which ends it with the browser: the patch's.)
     if (torrents.job || torrents.confined) IsProcessInJob(handle, torrents.job?.handle ?? null, inJob.address());
     CloseHandle(handle);
     expect((torrents.job || torrents.confined) && inJob.value === 1, 'the service is not ended with the browser (not in its job): ' + torrents.notTiedBecause);
     } finally {
     kernel32.close();
     }
     const exited = proc.wait().then(() => true);
     await torrents.askToClose();
     const closed = await Promise.race([exited, wait(4500).then(() => false)]);
     expect(closed, 'asked to close as quitting is confirmed, the service did not close by itself');
     await torrents.stop();
     expect(!torrents.process, 'still running');
     } finally {
     if (torrents.process === proc) await torrents.stop();
     if (had) await torrents.start().catch(() => {});
     }`,
  ],
  [
    'audit: typed magnet link goes to offerTorrent',
    `const tab = s.focusedTab();
     const offer = s.offerTorrent;
     const loads = s.load;
     let offered = null;
     let loaded = null;
     try {
     s.offerTorrent = (browser, args) => { offered = args; };
     s.load = (t, url) => { loaded = url; };
     s.navigate('magnet:?xt=urn:btih:0123456789abcdef0123456789abcdef01234567&dn=test', tab);
     expect(offered && offered.magnet.startsWith('magnet:?'), 'typed magnet link not offered as a torrent');
     expect(loaded === null, 'typed magnet link loaded in the tab: ' + loaded);
     } finally {
     s.offerTorrent = offer;
     s.load = loads;
     }`,
  ],
  [
    'audit: torrents: with the service closed (every torrent paused a while), a paused torrent is listed as paused, not failed; a downloading one as failed',
    `const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const torrents = Torrents.instance;
     const saved = new Map(torrents.torrents);
     const proc = torrents.process;
     try {
     torrents.torrents.clear();
     const base = { name: 'pb-paused', percent_done: 0.5, metadata_percent_complete: 1, files: [], download_dir: PathUtils.profileDir, error: 0, peers_connected: 0, uploaded_ever: 0, rate_upload: 0, rate_download: 0, eta: -1, size_when_done: 10, left_until_done: 5 };
     torrents.torrents.set('pbpaused', { ...base, hash_string: 'pbpaused', status: 0 });
     torrents.torrents.set('pbgoing', { ...base, hash_string: 'pbgoing', name: 'pb-going', status: 4 });
     torrents.process = null;
     const items = torrents.items();
     const paused = items.find((i) => i.id === 't:pbpaused');
     const going = items.find((i) => i.id === 't:pbgoing');
     expect(paused?.state === 'paused', 'a paused one listed as ' + paused?.state);
     expect(going?.state === 'interrupted', 'a downloading one, the service gone, listed as ' + going?.state);
     } finally {
     torrents.process = proc;
     torrents.torrents.clear();
     for (const [k, v] of saved) torrents.torrents.set(k, v);
     }`,
  ],
];
