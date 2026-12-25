/**
 * @file
 * The checks of the browser's own code kept safe: privileged code, messages
 * between processes checked. Run by scripts/test.js (its header has how), in
 * the order scripts/tests/index.js lists the files; each is [title, body] or
 * [title, body, { content }].
 */
const { SIGN_IN, SIGNER_PUBLIC } = require('./support/common');

module.exports = [
  [
    'audit 2026-11-11, updates (S023): a release without a signed checksum for its installer isn’t offered, nor pointed to',
    `const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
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
    'audit 2026-11-11, unconfirmed lows (S086): a file downloaded, named to hide that it runs code, is still held back as one that does; one that doesn’t isn’t',
    `const { DownloadIntegration } = ChromeUtils.importESModule('resource://gre/modules/DownloadIntegration.sys.mjs');
     const held = async (path) => (await DownloadIntegration.shouldBlockForReputationCheck({ target: { path, partFilePath: path + '.part' }, source: { url: 'https://example.com/a' }, pbAskedAt: Promise.resolve(Date.now()) })).shouldBlock;
     for (const name of ['C:\\\\d\\\\a.exe.', 'C:\\\\d\\\\a.exe ', 'C:\\\\d\\\\a.exe:hidden', 'C:\\\\d\\\\a.EXE. . ']) expect(await held(name), 'not taken for one that runs code: ' + JSON.stringify(name));
     expect(!(await held('C:\\\\d\\\\a.pdf.')), 'a pdf taken for one that runs code');`,
  ],
  [
    'security audit 2026-12-04, finding 5: an icon’s address that’s out on the internet when checked and this computer when connected to isn’t asked (a plain request to the same name is; the site’s own still is)',
    `const { fetchBytes, mayFetch } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Icons.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const port = Number(new URL('${SIGN_IN}').port);
     const asked = async () => Number(await (await fetch('${SIGN_IN}/pb-list-inside-asked', { cache: 'no-store' })).text());
     // A name answered as out on the internet when it's checked, and as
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
     }`,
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
