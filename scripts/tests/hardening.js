/**
 * @file
 * The checks of the browser's own code kept safe: privileged code, messages
 * between processes checked, helper programs confined. Run by scripts/test.js
 * (its header has how), in the order scripts/tests/index.js lists the files;
 * each is [title, body] or [title, body, { content }].
 */
const { SIGN_IN, SIGNER_PUBLIC } = require('./support/common');

module.exports = [
  [
    'Tor: what a confined program can reach, tried with cmd.exe started as one (Confine.sys.mjs): not the profile’s files, read or written, nor another program’s folder; its own folder, written; nothing more started',
    `const { Confine } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Confine.sys.mjs');
     const { Subprocess } = ChromeUtils.importESModule('resource://gre/modules/Subprocess.sys.mjs');
     const profile = Services.dirsvc.get('ProfD', Ci.nsIFile);
     const own = profile.clone();
     own.append('pb-confine-probe');
     const other = profile.clone();
     other.append('pb-confine-other');
     const system = Services.dirsvc.get('SysD', Ci.nsIFile);
     const cmd = system.clone();
     cmd.append('cmd.exe');
     const secret = PathUtils.join(profile.path, 'pb-confine-secret.txt');
     await IOUtils.writeUTF8(secret, 'secret');
     const run = async (line) => {
       const confined = await Confine.prepare('probe', { folder: own, programFolder: system });
       try {
         const proc = await Subprocess.call({ command: cmd.path, arguments: ['/C', line], stderr: 'stdout', token: confined.token });
         let out = '';
         for (let text; (text = await proc.stdout.readString()); ) out += text;
         const { exitCode } = await proc.wait();
         return { out, exitCode };
       } finally {
         confined.close();
       }
     };
     try {
     Confine.own(other, Confine.sidFor('another'));
     const read = await run('type "' + secret + '"');
     expect(!read.out.includes('secret'), 'it read the profile’s file: ' + read.out);
     expect(!Confine.reaches(profile.path, Confine.sidFor('probe')), 'the profile’s permissions let it in');
     const wrote = await run('echo x>"' + PathUtils.join(profile.path, 'pb-confine-written.txt') + '"');
     expect(!(await IOUtils.exists(PathUtils.join(profile.path, 'pb-confine-written.txt'))), 'it wrote in the profile: ' + wrote.out);
     await run('echo x>"' + PathUtils.join(other.path, 'w.txt') + '"');
     expect(!(await IOUtils.exists(PathUtils.join(other.path, 'w.txt'))), 'it wrote in another program’s folder');
     await run('echo x>"' + PathUtils.join(own.path, 'w.txt') + '"');
     expect(await IOUtils.exists(PathUtils.join(own.path, 'w.txt')), 'it couldn’t write its own folder');
     const started = await run('cmd /C echo started');
     expect(!started.out.includes('started'), 'it started another program: ' + started.out);
     } finally {
     await IOUtils.remove(secret).catch(() => {});
     await IOUtils.remove(PathUtils.join(profile.path, 'pb-confine-written.txt')).catch(() => {});
     await IOUtils.remove(own.path, { recursive: true }).catch(() => {});
     await IOUtils.remove(other.path, { recursive: true }).catch(() => {});
     }`,
  ],
  [
    'a profile kept where any program may read (a folder of another drive, not the user’s own) is made to deny a confined program: tried with cmd.exe started as one, at low integrity and at the browser’s, it reads and writes nothing there after, the browser as before; a folder in it of the program’s own, or granted it, is still written; a folder that can’t be made to deny it is said not kept',
    `const { Confine } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Confine.sys.mjs');
     const { Subprocess } = ChromeUtils.importESModule('resource://gre/modules/Subprocess.sys.mjs');
     const profile = Services.dirsvc.get('ProfD', Ci.nsIFile);
     const system = Services.dirsvc.get('SysD', Ci.nsIFile);
     const cmd = system.clone();
     cmd.append('cmd.exe');
     const sid = Confine.sidFor('probe-elsewhere');
     // (A stand-in for such a profile: a folder with permissions all its own, and Users let read it.)
     const open = profile.clone();
     open.append('pb-confine-elsewhere');
     const own = open.clone();
     own.append('own');
     const granted = PathUtils.join(open.path, 'granted');
     const secret = PathUtils.join(open.path, 'secret.txt');
     const written = PathUtils.join(open.path, 'written.txt');
     const run = async (line, low) => {
       const confined = Confine.token(sid, { low });
       try {
         const proc = await Subprocess.call({ command: cmd.path, arguments: ['/C', line], stderr: 'stdout', token: confined.token });
         let out = '';
         for (let text; (text = await proc.stdout.readString()); ) out += text;
         await proc.wait();
         return out;
       } finally {
         confined.close();
       }
     };
     try {
       Confine.own(open, Confine.sidFor('another'), { low: false });
       expect(Confine.readable(open), 'the stand-in not made readable by Users');
       await IOUtils.writeUTF8(secret, 'secret');
       expect(Confine.reaches(open.path, sid), 'a folder Users may read isn’t seen as one it reaches');
       for (const low of [true, false]) {
         const before = await run('type "' + secret + '"', low);
         expect(before.includes('secret'), 'the stand-in isn’t read by a confined program (low: ' + low + '), so this check proves nothing: ' + before);
       }
       expect(await Confine.keepOut(open.path, sid), 'not kept from it');
       expect(!Confine.reaches(open.path, sid), 'kept from it, and still seen as one it reaches');
       for (const low of [true, false]) {
         const after = await run('type "' + secret + '"', low);
         expect(!after.includes('secret'), 'it still read the file (low: ' + low + '): ' + after);
         await run('echo x>"' + written + '"', low);
         expect(!(await IOUtils.exists(written)), 'it wrote there (low: ' + low + ')');
       }
       expect((await IOUtils.readUTF8(secret)) === 'secret', 'the browser no longer reads it');
       expect(await Confine.keepOut(open.path, sid), 'kept already, and said not kept');
       // (Its own folder in it, and one granted it after: theirs to write still.)
       Confine.own(own, sid);
       await run('echo x>"' + PathUtils.join(own.path, 'w.txt') + '"', true);
       expect(await IOUtils.exists(PathUtils.join(own.path, 'w.txt')), 'it couldn’t write its own folder there');
       expect(await Confine.allow(granted, sid), 'a folder there not granted it');
       await run('echo x>"' + PathUtils.join(granted, 'w.txt') + '"', false);
       expect(await IOUtils.exists(PathUtils.join(granted, 'w.txt')), 'it couldn’t write a folder granted it there');
       expect(!(await Confine.keepOut(PathUtils.join(open.path, 'not-there'), sid)), 'a folder that isn’t there, said kept from it');
       expect(!Confine.reaches(profile.path, sid), 'the profile’s permissions let it in');
     } finally {
       await IOUtils.remove(open.path, { recursive: true }).catch(() => {});
     }`,
  ],
  [
    'audit 2026-11-11, helpers and updates (S080, S079, S023): the torrent service is granted only folders the user chose (kept by the browser, not read from its own files), refuses one it can’t be granted, and neither it nor Tor starts unconfined; a release without a signed checksum for its installer isn’t offered, nor pointed to',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Confine } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Confine.sys.mjs');
     const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { Tor } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Tor.sys.mjs');
     const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const torrents = Torrents.instance ?? Torrents;
     const store = Store.instance;
     const FOLDERS = 'torrentsFolders';
     const foldersWas = store.getSetting(FOLDERS, null);
     const allowWas = Confine.allow;
     const prepareWas = Confine.prepare;
     const resumeDir = PathUtils.join(torrents.files().config.path, 'resume');
     const planted = PathUtils.join(resumeDir, 'zz-audit-check.resume');
     const elsewhere = PathUtils.join(PathUtils.tempDir, 'audit-planted');
     const encode = (text) => new TextEncoder().encode(text);
     let step = 'folders';
     try {
       // S079: a folder named in the service's own files isn't granted, once the list's kept.
       await IOUtils.makeDirectory(resumeDir, { ignoreExisting: true });
       await IOUtils.write(planted, encode('d11:destination' + encode(elsewhere).length + ':' + elsewhere + 'e'));
       store.setSetting(FOLDERS, []);
       const kept = [...(await torrents.foldersInUse())];
       expect(!kept.includes(elsewhere), 'a folder from its own files granted: ' + kept.join(', '));
       // (Before there was a list: those of its torrents then, once.)
       store.setSetting(FOLDERS, null);
       const before = [...(await torrents.foldersInUse())];
       expect(before.includes(elsewhere) && Array.isArray(store.getSetting(FOLDERS, null)), 'the folders from before not taken in once: ' + before.join(', '));
       // A folder the user chose: kept; one that can't be granted: refused, saying so.
       step = 'reach';
       store.setSetting(FOLDERS, []);
       Confine.allow = async () => true;
       await torrents.reach('C:\\\\audit-chosen');
       expect(store.getSetting(FOLDERS, []).includes('C:\\\\audit-chosen'), 'a folder chosen not kept');
       Confine.allow = async () => false;
       const refused = await torrents.reach('C:\\\\audit-refused').then(() => 'reached', (e) => e.message);
       expect(refused === L10n.t('downloads-torrent-folder-refused', { folder: 'audit-refused' }), 'not refused: ' + refused);
       expect(!store.getSetting(FOLDERS, []).includes('C:\\\\audit-refused'), 'a refused folder kept');
       // S080: confinement that can't be made: not started, saying why.
       step = 'confine';
       Confine.prepare = () => { throw new Error('audit: no token'); };
       if (!torrents.process) {
         const portWas = torrents.port;
         const problemWas = torrents.problem;
         const why = await torrents.startNow().then(() => 'started', (e) => e.message);
         expect(why !== 'started' && !torrents.process && torrents.problem === L10n.t('downloads-torrent-not-confined'), 'the torrent service: ' + why);
         torrents.port = portWas;
         torrents.problem = problemWas;
       }
       if (!Tor.process) {
         const stateWas = Tor.state;
         await Tor.start();
         expect(!Tor.process && Tor.state.status === 'failed' && Tor.state.problem === L10n.t('prompts-tor-not-confined'), 'Tor: ' + JSON.stringify(Tor.state));
         Tor.state = stateWas;
       }
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       Confine.allow = allowWas;
       Confine.prepare = prepareWas;
       store.setSetting(FOLDERS, foldersWas);
       await IOUtils.remove(planted, { ignoreAbsent: true });
     }
     // S023: a release without a signed checksum for its installer, as one not signed.
     const latestWas = Updates.latest;
     const stateWas = Updates.state;
     try {
       Updates.latest = async () => ({ version: '999.0', installer: { name: 'mosaic-browser-999.0.en-US.win64.installer.exe', size: 1 }, page: 'https://github.com/x/y/releases/tag/v999.0' });
       await Updates.check();
       expect(Updates.state.state === 'error' && Updates.state.why === 'unsigned' && !Updates.state.release, 'offered or pointed to: ' + JSON.stringify(Updates.state));
     } finally {
       Updates.latest = latestWas;
       Updates.set(stateWas);
     }`,
  ],
  [
    'audit 2026-11-11, lows (S219, S062, S071, S005, S045, S025): clearing a site from a private tab clears its sandbox alone, from an everyday one none private; developer tools locked off; a panel’s files made anew as it starts; a list bigger than a list may be refused as it comes; Windows Hello’s key from its signature alone, one from before undone, a key none of the records open refused; updates found from the signed SHA256SUMS once GitHub’s API says no',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const { Panels } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Panels.sys.mjs');
     const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     let step = 'clear site data';
     const box = 990091;
     const clearWas = Sites.clearData;
     let panel = null;
     try {
       // S219
       const cleared = [];
       Sites.clearData = async (site, pattern) => { cleared.push(pattern.userContextId); return { cleared: true }; };
       Mosaic.sandboxes.live.set(box, { userContextId: box, number: 96, private: true });
       s.ask = async () => ({ choice: 'clear' });
       await s.clearSiteData('example.com', { userContextId: box });
       expect(cleared.join() === String(box), 'from a private tab, cleared in: ' + cleared.join());
       cleared.length = 0;
       await s.clearSiteData('example.com', { userContextId: 0 });
       expect(cleared.includes(0) && !cleared.includes(box), 'from an everyday tab, cleared in: ' + cleared.join());
       delete s.ask;
       Sites.clearData = clearWas;
       // S062
       step = 'devtools';
       expect(Services.prefs.prefIsLocked('devtools.chrome.enabled') && !Services.prefs.getBoolPref('devtools.chrome.enabled') && Services.prefs.prefIsLocked('devtools.debugger.remote-enabled'), 'developer tools on the browser’s own pages not locked off');
       // S071: a panel's folder changed, then started: as the browser makes it.
       step = 'panel';
       const made = await Mosaic.settings.act(s, 'panel-save', { title: 'Planted', icon: 'P', html: '<p>p</p>', css: '', js: '', keepRunning: false });
       panel = made?.id;
       expect(panel, 'no panel made: ' + JSON.stringify(made));
       await Panels.stop(panel);
       const dir = PathUtils.join(PathUtils.profileDir, 'sidebar-panels', panel);
       const manifestPath = PathUtils.join(dir, 'manifest.json');
       const planted = JSON.parse(await IOUtils.readUTF8(manifestPath));
       planted.permissions = ['notifications', 'cookies', 'nativeMessaging', '<all_urls>'];
       planted.background = { scripts: ['evil.js'] };
       await IOUtils.writeUTF8(manifestPath, JSON.stringify(planted));
       await IOUtils.writeUTF8(PathUtils.join(dir, 'evil.js'), 'void 0;');
       await Panels.run(panel);
       const now = JSON.parse(await IOUtils.readUTF8(manifestPath));
       expect(now.permissions.join() === 'notifications' && !now.background, 'a manifest put in its place started: ' + JSON.stringify(now));
       expect(!(await IOUtils.exists(PathUtils.join(dir, 'evil.js'))), 'a file put in its folder left there');
       // S005
       step = 'list';
       const bomb = await Mosaic.shields.addList('${SIGN_IN}/bomb-list');
       expect(bomb?.error === L10n.t('settings-adblock-too-big'), 'a list unpacking to more than a list may be: ' + JSON.stringify(bomb));
       // S045: Windows Hello's key, from its signature (a stand-in for Windows'), alone.
       step = 'hello';
       const signature = new Uint8Array(256).fill(7);
       const hello = Object.assign(Object.create(Vault), { helloSign: async () => signature.slice() });
       const salt = 'AAAAAAAAAAAAAAAAAAAAAA==';
       const raw = crypto.getRandomValues(new Uint8Array(32));
       const sealed = await hello.wrap(raw, await hello.helloKeyOf('n', salt, null, ''), 'key hello');
       const again = await hello.unwrap(sealed, await hello.helloKeyOf('n', salt, null, ''), 'key hello');
       expect(again && again.every((b, i) => b === raw[i]), 'not the same key from the same signature');
       const other = Object.assign(Object.create(Vault), { helloSign: async () => new Uint8Array(256).fill(8) });
       expect(!(await other.unwrap(sealed, await other.helloKeyOf('n', salt, null, ''), 'key hello')), 'opened with another signature');
       const before = Object.assign(Object.create(Vault), { helloName: async () => 'n' });
       const refused = await before.helloUnwrap({ keys: { hello: { data: 'AAAA' } } }, null, '').then(() => 'opened', (e) => e.message);
       expect(refused === L10n.t('passwords-hello-not-set'), 'a Windows Hello entry not sealed by its signature taken: ' + refused);
       const stand = (file) => Object.assign(Object.create(Vault), { file, key: null, records: null, changed: new Set(), write: async () => {}, save: async () => {}, notify() {}, watchForLocking() {} });
       const wrong = stand({ version: 3, generation: 1, records: { r: { iv: 'AAAAAAAAAAAAAAAA', data: 'AAAAAAAAAAAAAAAAAAAAAA==' } }, keys: {} });
       const opened = await wrong.opened(new Uint8Array(32)).then(() => 'opened', (e) => e.message);
       expect(opened !== 'opened' && !wrong.key, 'a key none of its records open taken: ' + opened);
       // S025
       step = 'updates';
       const was = { LATEST: Updates.LATEST, LATEST_DOWNLOADS: Updates.LATEST_DOWNLOADS, DOWNLOADS: Updates.DOWNLOADS, SIGNERS: Updates.SIGNERS, fetch: Updates.fetch };
       try {
         Updates.SIGNERS = ['` +
      SIGNER_PUBLIC +
      `'];
         Updates.LATEST_DOWNLOADS = '${SIGN_IN}/';
         Updates.DOWNLOADS = 'https://github.com/x/y/releases/download/';
         const real = Updates.fetch;
         Updates.fetch = (url, options) => (url === Updates.LATEST ? Promise.resolve({ status: 403, ok: false }) : real.call(Updates, url, options));
         const release = await Updates.latest();
         expect(release && release.version === '999.0' && release.sha256 && release.installer?.url === 'https://github.com/x/y/releases/download/v999.0/mosaic-browser-999.0.0.en-US.win64.installer.exe', 'not found from its SHA256SUMS: ' + JSON.stringify(release));
       } finally {
         Object.assign(Updates, was);
       }
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       Sites.clearData = clearWas;
       delete s.ask;
       Mosaic.sandboxes.live.delete(box);
       if (panel) await Mosaic.settings.act(s, 'panel-delete', { id: panel }).catch(() => {});
     }`,
  ],
  [
    'audit 2026-11-11, unconfirmed lows, helpers (S081, S089, S247, S086, S090): a confined helper’s job lets nothing break away; it gets Windows’ own environment, not the browser’s; a magnet’s trackers, web seeds and peers on this computer or its network dropped; a file named to hide that it runs code still taken for one; a torrent’s name shown without marks that turn it around',
    `const { Confine } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Confine.sys.mjs');
     const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { runsCode } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     // S081
     const worker = await (await fetch('resource://gre/modules/subprocess/subprocess_win.worker.js')).text();
     expect(/LimitFlags =\\s*0x00000008/.test(worker), 'a confined helper’s job still lets one break away');
     // S089
     const folder = PathUtils.join(PathUtils.tempDir, 'helper-own');
     const env = Confine.environment(folder);
     expect(env.SystemRoot && env.TEMP === folder && env.TMP === folder, 'not Windows’ own, or its temporary files not its own: ' + JSON.stringify(env));
     expect(!('USERPROFILE' in env) && !('APPDATA' in env) && !('LOCALAPPDATA' in env) && !('HOMEPATH' in env) && Object.keys(env).length <= 8, 'the browser’s environment given it: ' + Object.keys(env).join(' '));
     // S247
     const magnet = await Torrents.instance.publicOnly('magnet:?xt=urn:btih:0123456789abcdef0123456789abcdef01234567&dn=a%20b&tr=http%3A%2F%2F192.168.1.1%2Fannounce&tr=udp://127.0.0.1:6969&ws=http://localhost/seed&x.pe=10.0.0.1:6881&tr.1=http://[::1]/a&tr=http://printer/a&tr=http://93.184.215.14/announce');
     expect(magnet === 'magnet:?xt=urn:btih:0123456789abcdef0123456789abcdef01234567&dn=a%20b&tr=http://93.184.215.14/announce', 'what’s left of it: ' + magnet);
     // S086
     for (const name of ['C:\\\\d\\\\a.exe.', 'C:\\\\d\\\\a.exe ', 'C:\\\\d\\\\a.exe:hidden', 'C:\\\\d\\\\a.EXE. . ']) expect(runsCode(name), 'not taken for one that runs code: ' + JSON.stringify(name));
     expect(!runsCode('C:\\\\d\\\\a.pdf.'), 'a pdf taken for one that runs code');
     // S090
     const was = Mosaic.store.getSetting('torrentsFinished', []);
     try {
       Mosaic.store.setSetting('torrentsFinished', [{ hash: 'f'.repeat(40), name: 'pb-\u202Efdp.exe', path: PathUtils.join(PathUtils.tempDir, 'pb-x'), single: true, size: 1, uploaded: 0, magnet: '', addedAt: 1, doneAt: 2, files: [{ name: 'pb-\u202Efdp.exe', size: 1 }] }, ...was]);
       const item = Torrents.instance.items().find((x) => x.id === 't:' + 'f'.repeat(40));
       expect(item && item.name === 'pb-fdp.exe', 'its name: ' + JSON.stringify(item?.name));
       const details = await Torrents.instance.details('t:' + 'f'.repeat(40));
       expect(details.name === 'pb-fdp.exe' && details.files[0].name === 'pb-fdp.exe', 'its details’ names: ' + JSON.stringify([details.name, details.files[0].name]));
     } finally {
       Mosaic.store.setSetting('torrentsFinished', was);
     }`,
  ],
  [
    'security audit 2026-12-04, findings 5 and 6: an icon’s address that’s out on the internet when checked and this computer when connected to isn’t asked (a plain request to the same name is; the site’s own still is); Tor’s port is the one its own process says it opened, no other’s word taken, and none is picked ahead for it; the torrents’ service’s password goes in its settings file salted and hashed, not as it is, and a port counts as the service’s only if its process alone listens on it',
    `const { fetchBytes, mayFetch } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Icons.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const { Tor } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Tor.sys.mjs');
     const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const port = Number(new URL('${SIGN_IN}').port);
     const asked = async () => Number(await (await fetch('${SIGN_IN}/pb-list-inside-asked', { cache: 'no-store' })).text());
     // 5. A name answered as out on the internet when it's checked, and as
     // this computer once its request opens (Firefox's own stand-in for the
     // system's look-up, changed in between; plain http, not upgraded here).
     const names = Cc['@mozilla.org/network/native-dns-override;1'].getService(Ci.nsINativeDNSResolverOverride);
     const host = 'pb-rebind.example';
     const url = 'http://' + host + ':' + port + '/pb-list-inside';
     const prefs = { 'network.trr.mode': 5, 'dom.security.https_only_mode': false, 'dom.security.https_only_mode_pbm': false, 'dom.security.https_first': false, 'dom.security.https_first_schemeless': false };
     const had = {};
     for (const [name, value] of Object.entries(prefs)) {
       had[name] = !Services.prefs.prefHasUserValue(name) ? null : typeof value === 'number' ? Services.prefs.getIntPref(name) : Services.prefs.getBoolPref(name);
       if (typeof value === 'number') Services.prefs.setIntPref(name, value);
       else Services.prefs.setBoolPref(name, value);
     }
     let switched = 0;
     const observer = (subject) => {
       if (subject.QueryInterface(Ci.nsIChannel).URI.host !== host) return;
       names.clearOverrides();
       names.addIPOverride(host, '127.0.0.1');
       Services.dns.clearCache(true);
       switched++;
     };
     let watching = false;
     try {
       names.addIPOverride(host, '192.0.2.1');
       Services.dns.clearCache(true);
       expect(await mayFetch(url, 'https://pb-other.example'), 'the name isn’t taken as out on the internet to begin with');
       Services.obs.addObserver(observer, 'http-on-opening-request');
       watching = true;
       const before = await asked();
       const got = await fetchBytes(url, 100000, 'https://pb-other.example', { timeout: 10000 });
       Services.obs.removeObserver(observer, 'http-on-opening-request');
       watching = false;
       expect(switched === 1, 'the name’s answer not changed as its request opened: ' + switched);
       expect(got.failed && (await asked()) === before, 'this computer was asked for it: ' + JSON.stringify({ failed: got.failed ?? null, asked: (await asked()) - before }));
       const plain = await new Promise((resolve) => {
         NetUtil.newChannel({ uri: url, loadUsingSystemPrincipal: true }).asyncOpen({
           QueryInterface: ChromeUtils.generateQI(['nsIStreamListener', 'nsIRequestObserver']),
           onStartRequest() {},
           onDataAvailable(request, stream, offset, count) {
             NetUtil.readInputStream(stream, count);
           },
           onStopRequest(request, status) {
             resolve(status);
           },
         });
       });
       expect(Components.isSuccessCode(plain) && (await asked()) === before + 1, 'a plain request to the same name didn’t reach this computer, so the check shows nothing: ' + plain);
       const own = await fetchBytes(url, 100000, 'http://' + host + ':' + port, { timeout: 10000 });
       expect(!own.failed && (await asked()) === before + 2, 'the site’s own, on this computer, not fetched: ' + JSON.stringify(own.failed ?? null));
     } finally {
       if (watching) Services.obs.removeObserver(observer, 'http-on-opening-request');
       names.clearOverrides();
       Services.dns.clearCache(true);
       for (const [name, value] of Object.entries(had)) {
         if (value === null) Services.prefs.clearUserPref(name);
         else if (typeof value === 'number') Services.prefs.setIntPref(name, value);
         else Services.prefs.setBoolPref(name, value);
       }
     }
     // 6. Tor's port: what its own process says it opened, once. (Tor may be
     // running still, from a check before: what it has is put back, with
     // nothing awaited in between.)
     expect(Tor.freePort === undefined, 'a port is still picked ahead for Tor');
     const torWas = { process: Tor.process, port: Tor.port };
     const mine = {};
     try {
       Tor.process = mine;
       Tor.port = 0;
       const line = 'Dec 04 20:01:10.959 [notice] Opened Socks listener connection (ready) on 127.0.0.1:';
       Tor.heard(line + '50001', {});
       Tor.heard(line + '50002');
       expect(Tor.port === 0, 'a port taken on another’s word: ' + Tor.port);
       Tor.heard(line + '50003', mine);
       expect(Tor.port === 50003, 'its own port not taken: ' + Tor.port);
       Tor.heard(line + '50004', mine);
       expect(Tor.port === 50003, 'its port changed afterwards: ' + Tor.port);
     } finally {
       Tor.process = torWas.process;
       Tor.port = torWas.port;
     }
     // 6. The torrents' service's password: in its settings file as the
     // service keeps one itself ("{", the SHA-1 of the password and a salt,
     // the salt), the rest of the file left.
     const torrents = Torrents.instance;
     const folder = PathUtils.join(PathUtils.tempDir, 'pb-torrents-sign-in');
     await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
     await IOUtils.makeDirectory(folder);
     try {
       const file = PathUtils.join(folder, 'settings.json');
       await IOUtils.writeUTF8(file, JSON.stringify({ 'rpc-password': 'old', rpc_password: 'older', 'rpc-username': 'old', 'peer-port': 51413 }));
       await torrents.keepSignIn({ path: folder }, 'pb-user', 'pb-password');
       const text = await IOUtils.readUTF8(file);
       const kept = JSON.parse(text);
       const salted = String(kept['rpc-password']);
       expect(kept['rpc-authentication-required'] === true && kept['rpc-username'] === 'pb-user' && kept['peer-port'] === 51413 && !('rpc_password' in kept), 'its settings: ' + Object.keys(kept).join());
       expect(!text.includes('pb-password') && salted.startsWith('{') && salted.length === 49, 'its password not hashed: ' + salted.length);
       const salt = salted.slice(41);
       const digest = new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode('pb-password' + salt)));
       expect(salted === '{' + Array.from(digest, (b) => b.toString(16).padStart(2, '0')).join('') + salt, 'not hashed as the service hashes one');
     } finally {
       await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
     }
     // 6. Whose a port is: the browser's own socket here; the test's server's, another's.
     const socket = Cc['@mozilla.org/network/server-socket;1'].createInstance(Ci.nsIServerSocket);
     socket.init(-1, true, -1);
     const taken = socket.port;
     try {
       expect(torrents.listenerOn(taken, Services.appinfo.processID) === 'ours', 'the browser’s own port: ' + torrents.listenerOn(taken, Services.appinfo.processID));
       expect(torrents.listenerOn(taken, Services.appinfo.processID + 4) === 'another', 'a port another process listens on taken for the service’s');
       expect(torrents.listenerOn(port, Services.appinfo.processID) === 'another', 'the test server’s port taken for the browser’s');
     } finally {
       socket.close();
     }
     await until(() => torrents.listenerOn(taken, Services.appinfo.processID) === 'none', 5000).catch(() => expect(false, 'a port nothing listens on: ' + torrents.listenerOn(taken, Services.appinfo.processID)));`,
  ],
  [
    'audit 2026-11-11, unconfirmed lows, UI (S001, S065, S092, S100, S102): a saved session’s addresses only web ones, whatever the file says; an engine’s suggestion searched for, not gone to; the error page’s Retry and a page menu’s links loaded as a page would, not as typed; a link’s address shown at the bottom of the pages',
    `const { Sessions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sessions.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     // S001
     const evil = { id: 'pb-evil', name: 'evil', savedAt: 1, active: 0, entries: [{ tree: 0, panes: [{ tabs: [{ url: 'file:///C:/Windows/win.ini', title: 'x' }, { url: 'javascript:alert(1)', title: 'y' }, { url: 'https://example.com/', title: 'z' }], active: 0 }] }] };
     const SAVED_KEY = 'sessions.saved';
     const before = Store.instance.getSetting(SAVED_KEY, []);
     try {
       Store.instance.setSetting(SAVED_KEY, [evil, ...(Array.isArray(before) ? before : [])]);
       const read = Sessions.find('pb-evil');
       const urls = read?.entries[0]?.panes[0]?.tabs.map((t) => t.url);
       expect(urls && urls[0] === '' && /^https:/.test(urls[1]) && urls[2] === 'https://example.com/', 'a saved session’s addresses as the file has them (only web ones: a javascript: one at most searched for): ' + JSON.stringify(urls));
     } finally {
       Store.instance.setSetting(SAVED_KEY, before);
     }
     // S065
     let went = null;
     const navigate = s.navigate;
     s.navigate = (text) => (went = text);
     try {
       s.suggestions = { items: [{ kind: 'search', text: 'evil.example', title: 'evil.example', remote: true }], view: s.shellView, hidden: false };
       s.handleSuggestMessage('choose', 0);
       expect(went && !/^evil[.]example/.test(went) && went.includes('evil.example') && /^https:/.test(went), 'an engine’s suggestion gone to as an address: ' + went);
     } finally {
       s.navigate = navigate;
       s.suggestions = null;
     }
     // S092, S100
     const p = s.pagePrincipal(7);
     expect(p.isNullPrincipal && p.originAttributes.userContextId === 7, 'a page’s loads not as no one in particular');
     const tab = s.focusedTab();
     const load = s.load;
     let how = null;
     const failedWas = tab.failedUrl;
     const urlOf = s.urlOf;
     try {
       s.load = (t, url, options) => (how = { url, options });
       tab.failedUrl = 'https://retry.example/';
       s.urlOf = () => 'chrome://mosaic/content/ui/pages/error.html?url=https%3A%2F%2Fretry.example%2F';
       s.pageMessage(tab, { href: 'chrome://mosaic/content/ui/pages/error.html?url=https%3A%2F%2Fretry.example%2F' }, 'error', ['retry']);
       expect(how?.options?.fromPage === true, 'Retry loaded as typed: ' + JSON.stringify(how));
     } finally {
       s.load = load;
       s.urlOf = urlOf;
       tab.failedUrl = failedWas;
     }
     // S102
     const panel = document.getElementById('statuspanel');
     window.XULBrowserWindow.setOverLink('https://where-it-leads.example/page');
     await until(() => panel && !panel.hidden && document.getElementById('statuspanel-label').value.includes('where-it-leads'), 3000).catch(() => {});
     const r = panel?.getBoundingClientRect();
     expect(r && r.width > 0 && r.bottom <= window.innerHeight && r.bottom > window.innerHeight - 60 && getComputedStyle(panel).display !== 'none', 'a link’s address not shown at the bottom: ' + JSON.stringify(r) + ' ' + window.innerHeight);
     window.XULBrowserWindow.setOverLink('');`,
  ],
  [
    "Mozilla's crash reporter is off in driven runs",
    `let enabled = false;
     try {
       enabled = Services.appinfo.QueryInterface(Ci.nsICrashReporter).crashReporterEnabled;
     } catch (e) {
       enabled = false;
     }
     expect(!enabled, 'Mozilla crash reporter is on (MOZ_CRASHREPORTER_DISABLE not passed to the browser)');
     expect(Services.env.get('MOZ_CRASHREPORTER_DISABLE') === '1', 'MOZ_CRASHREPORTER_DISABLE is not set for the test run');`,
  ],
  [
    'privileged code: a downloaded file’s icon is its type’s (the file itself not read by Windows in the browser’s process); an extension’s icon is decoded in the sandboxed decoder, ours shown; the welcome page’s import takes the passwords’ file picked, by its token, never a path from the page',
    `const { DownloadsList, fileIcon } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     const { Decoder } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Decoder.sys.mjs');
     const { Import } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Import.sys.mjs');
     const { Downloads } = ChromeUtils.importESModule('resource://gre/modules/Downloads.sys.mjs');
     // File icons.
     expect(fileIcon('C:\\\\Users\\\\me\\\\Downloads\\\\setup.EXE') === 'moz-icon://.exe?size=32' && fileIcon('C:\\\\a\\\\README') === 'moz-icon://file?size=32' && fileIcon('C:\\\\a\\\\x.p"df') === 'moz-icon://file?size=32', 'by type: ' + fileIcon('C:\\\\Users\\\\me\\\\Downloads\\\\setup.EXE'));
     const target = PathUtils.join(PathUtils.tempDir, 'pb-icon-check.pdf');
     let d = null;
     try {
     d = await Downloads.createDownload({ source: 'data:application/pdf,x', target });
     await (await Downloads.getList(Downloads.PUBLIC)).add(d);
     await d.start();
     const item = await until(async () => (await DownloadsList.instance.list()).find((x) => x.name === 'pb-icon-check.pdf' && x.icon), 5000).catch(() => null);
     expect(item?.icon === 'moz-icon://.pdf?size=32', 'a finished download’s icon: ' + item?.icon);
     } finally {
     if (d) await (await Downloads.getList(Downloads.ALL)).remove(d).catch(() => {});
     await IOUtils.remove(target).catch(() => {});
     }
     // Extension icons, from the decoder.
     const svg = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16"><rect width="16" height="16" fill="red"/></svg>');
     expect(/extensionGeneric/.test(Extensions.safeIcon(svg)), 'shown before it was decoded');
     const made = await until(() => (Extensions.safeIcon(svg).startsWith('data:image/png') ? Extensions.safeIcon(svg) : null), 10000).catch(() => null);
     expect(made, 'never decoded: ' + Extensions.safeIcon(svg));
     expect(/^webIsolated=/.test(Decoder.instance.last?.remoteType ?? ''), 'not decoded in the sandbox: ' + Decoder.instance.last?.remoteType);
     const running = WebExtensionPolicy.getActiveExtensions().find((p) => !p.isPrivileged && p.extension?.manifest?.icons);
     if (running) {
       const icon = await until(() => (Extensions.icon(running.extension).startsWith('data:image/png') ? Extensions.icon(running.extension) : null), 10000).catch(() => null);
       expect(icon, 'an extension’s own icon (' + running.id + ') not decoded: ' + Extensions.icon(running.extension));
     }
     // The welcome page's import: its file by token only.
     const real = Import.run;
     let seen = null;
     Import.run = (id, kinds, options) => ((seen = options), Promise.resolve({}));
     try {
       const tab = {};
       await s.answerWelcomePage(tab, 'welcome:import', ['x', ['PASSWORDS'], { passwordsFile: 'C:\\\\Users\\\\me\\\\Documents\\\\keep.csv', deleteFile: true }]);
       expect(seen && seen.passwordsFile === '', 'a path from the page taken: ' + seen?.passwordsFile);
       tab.pickedPasswordsFile = { token: 'picked-token', path: 'C:\\\\picked.csv' };
       await s.answerWelcomePage(tab, 'welcome:import', ['x', ['PASSWORDS'], { passwordsFile: 'another-token', deleteFile: true }]);
       expect(seen.passwordsFile === '', 'another token taken');
       await s.answerWelcomePage(tab, 'welcome:import', ['x', ['PASSWORDS'], { passwordsFile: 'picked-token', deleteFile: true }]);
       expect(seen.passwordsFile === 'C:\\\\picked.csv', 'the picked file not taken by its token: ' + seen.passwordsFile);
     } finally {
       Import.run = real;
     }`,
  ],
  [
    "audit: Nimbus: Mozilla's rollouts and studies can't apply",
    `const { ExperimentAPI } = ChromeUtils.importESModule('resource://nimbus/ExperimentAPI.sys.mjs');
     expect(!Services.prefs.getBoolPref('nimbus.rollouts.enabled', true), 'Nimbus rollouts on');
     expect(!ExperimentAPI.rolloutsEnabled && !ExperimentAPI.studiesEnabled, 'Mozilla rollouts or studies can still apply');`,
  ],
  [
    'audit: no developer quick restart (Ctrl+Alt+R) in the window (after the Mosaic.sys.mjs change)',
    `const key = document.getElementById('key_quickRestart');
     expect(!key || key.getAttribute('disabled') === 'true', 'Ctrl+Alt+R restarts the browser');`,
  ],
  [
    "audit: Mozilla's crash handler off: no dumps written into the profile (after the Mosaic.sys.mjs change)",
    `let enabled = false;
     try { enabled = Services.appinfo.QueryInterface(Ci.nsICrashReporter).crashReporterEnabled; } catch {}
     expect(!enabled, 'the crash handler still writes dumps into the profile');
     expect(!(await IOUtils.exists(PathUtils.join(PathUtils.profileDir, 'minidumps'))), 'old crash dumps left in the profile');`,
  ],
  [
    'audit: store: mosaic.json is written with a backup kept',
    `const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const store = Store.instance;
     expect(store.backupPath === PathUtils.join(PathUtils.profileDir, 'mosaic-backup.json'), 'no backup path: ' + store.backupPath);
     expect(store.file._options.backupFile === store.backupPath, 'mosaic.json written without a backup');`,
  ],
  [
    "audit: Mozilla's crash reporter is off in driven runs",
    `let enabled = false;
     try {
     enabled = Services.appinfo.QueryInterface(Ci.nsICrashReporter).crashReporterEnabled;
     } catch (e) {
     enabled = false;
     }
     expect(!enabled, 'Mozilla crash reporter is on (MOZ_CRASHREPORTER_DISABLE not passed to the browser)');
     expect(Services.env.get('MOZ_CRASHREPORTER_DISABLE') === '1', 'MOZ_CRASHREPORTER_DISABLE is not set for the test run');`,
  ],
  [
    "audit: Firefox's developer quick restart (Ctrl+Alt+R) is not registered for windows",
    `let found = false;
     for (const e of Services.catMan.enumerateCategory('browser-window-delayed-startup')) if (e.entry === 'chrome://browser/content/browser-development-helpers.js') found = true;
     expect(!found, 'browser-development-helpers.js is still in browser-window-delayed-startup');
     expect(!document.getElementById('key_quickRestart'), 'the quick restart key is in the window');`,
  ],
  [
    "audit: Mozilla's crash handler is off and no minidumps are kept in the profile",
    `let enabled = false;
     try { enabled = Services.appinfo.QueryInterface(Ci.nsICrashReporter).crashReporterEnabled; } catch {}
     expect(!enabled, 'the crash reporter is still enabled');
     await until(async () => !(await IOUtils.exists(PathUtils.join(PathUtils.profileDir, 'minidumps'))), 10000).catch(() => expect(false, 'the profile still has a minidumps folder'));`,
  ],
];
