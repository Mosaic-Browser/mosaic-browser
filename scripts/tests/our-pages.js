/**
 * @file
 * The checks of our own pages: error, warning, blocked and crashed pages, how
 * our pages are built and bridged, decoding pictures, the name Mosaic Browser
 * and renaming from before. Run by scripts/test.js (its header has how), in
 * the order scripts/tests/index.js lists the files; each is [title, body] or
 * [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'Back from the error page (a site that isn’t there): the page before, as it was',
    `const tab = s.newTopTab();
     s.load(tab, 'https://example.com/');
     await until(() => /example/.test(s.urlOf(tab)) && !tab.gtab.hasAttribute('busy'));
     s.navigate('https://no-such-site-pb-test-12345.com/', tab);
     await until(() => /error.html/.test(s.urlOf(tab)), 15000);
     s.runCommand('back');
     await until(() => {
       try {
         return tab.gtab.linkedBrowser.currentURI.spec === 'https://example.com/' && tab.gtab.linkedBrowser.isRemoteBrowser;
       } catch {
         return false;
       }
     });
     s.askToClose([tab]);`,
  ],
  [
    'its name is Mosaic Browser: Firefox’s brand strings, and Settings’ About',
    `const brand = Services.strings.createBundle('chrome://branding/locale/brand.properties');
     expect(brand.GetStringFromName('brandShortName') === 'Mosaic Browser' && brand.GetStringFromName('brandFullName') === 'Mosaic Browser', 'brand: ' + brand.GetStringFromName('brandShortName'));
     s.openSettingsPage('about');
     const tab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/settings.html') && t.page?.window.document.readyState === 'complete'));
     const about = tab.page.window.document.querySelector('#about h2')?.textContent;
     expect(about === 'About Mosaic Browser', 'About says: ' + about);
     s.askToClose([tab]);`,
  ],
  [
    'our pages: HTML put in with innerHTML is Firefox’s to sanitize; the controls are built',
    `const tab = s.newTopTab();
     await until(() => tab.page, 10000);
     const w = tab.page.window.wrappedJSObject;
     const d = w.document.createElement('div');
     d.innerHTML = '<img src="x" onerror="window.__pwn = 1"><a id="j" href="javascript:1">x</a>';
     expect(!d.querySelector('img')?.hasAttribute('onerror'), 'an onerror handler stayed');
     expect(!d.querySelector('#j')?.getAttribute('href'), 'a javascript: link stayed');
     const strip = s.shellView.frame.contentWindow.document;
     expect(strip.querySelector('.tab button.close') && strip.querySelector('.tab button.audio'), 'the strip’s tab buttons are missing');
     s.openTabMenu({ groupId: s.activeGroup().id }, { x: 200, y: 30 });
     await until(() => s.menuView?.frame?.contentDocument?.querySelector('.volume input[type="range"]'), 5000);
     expect(s.menuView.frame.contentDocument.querySelector('.volume button.mute'), 'the volume row’s mute button is missing');
     s.closeMenu();
     s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });`,
  ],
  [
    'audit: a warning page gone back to says what it\'s about',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const tab = s.newTopTab();
     try {
     const page = (site, threat) => Mosaic.BLOCKED_URL + '?' + new URLSearchParams({ url: site, threat });
     const a = '' + '` + SIGN_IN + `' + '/done?warned-a';
     const b = '' + '` + SIGN_IN + `' + '/done?warned-b';
     s.load(tab, page(a, 'phishing'));
     await until(() => tab.failedUrl === a, 15000);
     expect(tab.failedThreat === 'phishing' && s.securityOfTab(tab) === 'dangerous', 'the warning isn’t about its site: ' + tab.failedThreat + ' ' + s.securityOfTab(tab));
     s.load(tab, page(b, 'malware'));
     await until(() => tab.failedUrl === b && tab.failedThreat === 'malware', 15000);
     tab.gtab.linkedBrowser.goBack();
     await until(() => tab.failedUrl === a, 15000).catch(() => expect(false, 'back at the first warning, still about ' + tab.failedUrl));
     expect(tab.failedThreat === 'phishing' && s.displayUrl(tab) === a, 'back at the first warning: ' + tab.failedThreat + ' ' + s.displayUrl(tab));
     } finally {
     s.askToClose([tab]);
     }`,
  ],
  [
    'audit: our page moved to another window answers to that window',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const isSettings = (t) => t.page && Mosaic.isPage(t.page.href, Mosaic.SETTINGS_URL);
     const before = new Set(Mosaic.shells);
     let other = null;
     try {
     s.openSettingsPage();
     const tab = await until(() => [...s.tabs.values()].find(isSettings), 15000);
     tab.volume = 0.5;
     const page = tab.page;
     s.window.OpenBrowserWindow();
     await until(() => (other = [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.groups.length)), 20000);
     const gtab = other.gBrowser.adoptTab(tab.gtab, { selectTab: true });
     expect(gtab, 'not moved');
     const moved = other.tabOf(gtab);
     expect(moved && moved.page === page && page.shell === other && page.tab === moved, 'the page still answers to the window it left');
     expect(moved.volume === 0.5, 'its volume didn’t go with it: ' + moved.volume);
     const state = await page.answer('settings:get', []);
     expect(state, 'the moved page got no answer');
     } finally {
     if (other && Mosaic.shells.has(other)) other.window.close();
     for (const t of [...s.tabs.values()]) if (isSettings(t)) s.askToClose([t]);
     }`,
  ],
  [
    'renamed: a pref named as before the browser was Mosaic Browser (projectb.*) is moved to mosaic.* as it starts, the old one cleared',
    `expect(Services.prefs.getStringPref('mosaic.migrationCheck', '') === 'kept', 'not moved: ' + Services.prefs.getStringPref('mosaic.migrationCheck', ''));
     expect(!Services.prefs.prefHasUserValue('projectb.migrationCheck'), 'the old one left');
     expect(!Services.prefs.getChildList('projectb.').some((name) => Services.prefs.prefHasUserValue(name)), 'others left: ' + Services.prefs.getChildList('projectb.').join(', '));
     // Its store's file, projectb.json, renamed mosaic.json, what was in it kept.
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     expect(Store.instance.getSetting('migrationCheck') === 'kept', 'the old file’s settings not kept: ' + Store.instance.getSetting('migrationCheck'));
     expect(!(await IOUtils.exists(PathUtils.join(PathUtils.profileDir, 'projectb.json'))) && (await IOUtils.exists(PathUtils.join(PathUtils.profileDir, 'mosaic.json'))), 'not renamed');
     // Its notes' file, projectb-notes.json, renamed, its notes kept.
     const { Notes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Notes.sys.mjs');
     expect(Notes.instance.get('pb-migrated.example') === 'kept', 'a note from before not kept: ' + Notes.instance.get('pb-migrated.example'));
     expect(!(await IOUtils.exists(PathUtils.join(PathUtils.profileDir, 'projectb-notes.json'))), 'the old notes file left');
     // A site always opened in a private tab, by its permission named as before: kept, under the new name, the old gone.
     const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const principal = Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI('https://pb-migrated.example/'), {});
     Services.perms.addFromPrincipal(principal, 'projectb-always-private', Services.perms.ALLOW_ACTION);
     Sites.reconciled = false;
     Sites.reconcile();
     try {
       expect(Services.perms.testExactPermissionFromPrincipal(principal, 'mosaic-always-private') === Services.perms.ALLOW_ACTION, 'not under its new name');
       expect(!Services.perms.getAllByTypes(['projectb-always-private']).length, 'the old one left');
     } finally {
       Sites.setSandboxRule('pb-migrated.example', null);
       Services.perms.removeFromPrincipal(principal, 'mosaic-always-private');
       Services.perms.removeFromPrincipal(principal, 'projectb-always-private');
     }`,
  ],
  [
    'text: no button’s label spills out of it (wrapped out of its height, or past its sides) on our pages: Settings (each section), Passwords, Downloads, the welcome’s import',
    `const opened = [];
     // (A tab of its own kept open, not a new tab page our pages would open in: closing one never closes the window.)
     const anchor = s.newTopTab();
     s.load(anchor, 'about:blank');
     await wait(500);
     const check = async (open, url, label) => {
       try {
         await checkOne(open, url, label);
       } catch (error) {
         expect(false, label + ': ' + (error?.message ?? error));
       }
     };
     const checkOne = async (open, url, label) => {
       open();
       await wait(1500);
       const page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes(url) && t.page?.window.document.readyState === 'complete'), 15000);
       opened.push(page);
       const doc = page.page.window.document;
       await doc.l10n?.ready;
       await wait(800);
       const spilled = [...doc.querySelectorAll('button')]
         .filter((b) => b.getClientRects().length && b.offsetWidth > 0 && b.textContent.trim())
         .filter((b) => b.scrollHeight > b.clientHeight + 2 || b.scrollWidth > b.clientWidth + 2)
         .map((b) => '"' + b.textContent.trim().replace(/\\s+/g, ' ').slice(0, 40) + '" ' + b.scrollWidth + 'x' + b.scrollHeight + ' in ' + b.clientWidth + 'x' + b.clientHeight);
       expect(!spilled.length, label + ': ' + spilled.join('; '));
       s.askToClose([page]);
       await wait(300);
     };
     try {
       for (const section of ['', 'adblock', 'privacy', 'passwords', 'languages', 'shortcuts', 'about']) await check(() => s.openSettingsPage(section || undefined), '/settings.html', 'Settings ' + (section || 'top'));
       await check(() => s.openPasswordsPage(), '/passwords.html', 'Passwords');
       await check(() => s.openDownloadsPage(), '/downloads.html', 'Downloads');
       await check(() => s.openWelcomePage('import'), '/welcome.html', 'Welcome');
     } finally {
       s.askToClose(opened.filter((t) => s.tabs.has(t.id)));
     }
     if (s.tabs.size > 1 && s.tabs.has(anchor.id)) s.askToClose([anchor]);`,
  ],
  [
    'audit: branding: Firefox\'s own text in German names Mosaic Browser, not the language pack\'s Firefox',
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     await until(async () => (await AddonManager.getAddonByID('langpack-de@firefox.mozilla.org'))?.isActive, 20000).catch(() => expect(false, 'the German language pack is not installed'));
     const de = new Localization(['branding/brand.ftl', 'browser/browser.ftl'], true, L10nRegistry.getInstance(), ['de']);
     const text = de.formatValueSync('quickactions-restart');
     expect(text === 'Mosaic Browser neu starten', 'Firefox text in German says: ' + text);`,
  ],
  [
    'audit: error page: a failed load says what\'s wrong in words, the code under it',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const tab = s.newTopTab();
     try {
     s.load(tab, Mosaic.ERROR_URL + '?' + new URLSearchParams({ url: 'https://no-such-site.pb-test/', reason: 'ERR_NAME_NOT_RESOLVED' }));
     const doc = () => tab.gtab.linkedBrowser.contentDocument;
     await until(() => doc()?.getElementById('reason')?.textContent === 'ERR_NAME_NOT_RESOLVED', 15000);
     const words = doc().getElementById('why').previousElementSibling;
     expect(words?.localName === 'p' && words.textContent.trim() && !words.textContent.startsWith('warnings-'), 'no words for the error: ' + words?.textContent);
     } finally {
     s.askToClose([tab]);
     }`,
  ],
  [
    'decode: a background picture from a file is decoded only in the decoder’s own content process (not the browser’s), and the new tab page shows the picture made of it (a JPEG of ours, no larger than 4K), never the original',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Decoder } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Decoder.sys.mjs');
     const home = Mosaic.home;
     const c = new OffscreenCanvas(5000, 100);
     const x = c.getContext('2d');
     x.fillStyle = '#c8285a';
     x.fillRect(0, 0, 5000, 100);
     x.fillStyle = '#123456';
     x.fillRect(0, 0, 2500, 50);
     const original = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer());
     const path = PathUtils.join(PathUtils.tempDir, 'pb-decode-bg.png');
     await IOUtils.write(path, original);
     const tab = s.newTopTab();
     try {
       Decoder.instance.last = null;
       const result = await home.background.use(await IOUtils.read(path), 'image/png', { source: 'file', name: 'pb-decode-bg.png' });
       expect(result.ok, 'not kept: ' + JSON.stringify(result));
       const last = Decoder.instance.last;
       expect(last && /^webIsolated=moz-nullprincipal:/.test(last.remoteType) && last.pid > 0 && last.pid !== Services.appinfo.processID, 'not decoded in the decoder’s own content process: ' + JSON.stringify(last));
       const kept = home.store.getSetting('home.background', null);
       expect(kept?.made === true && kept.type === 'image/jpeg', 'not the picture made of it: ' + JSON.stringify(kept));
       const stored = await IOUtils.read(PathUtils.join(PathUtils.profileDir, 'backgrounds', kept.file));
       expect(stored[0] === 0xff && stored[1] === 0xd8 && stored.length !== original.length, 'the original kept');
       home.notify();
       const doc = await until(() => s.urlOf(tab)?.endsWith('/newtab.html') && tab.page?.window.document, 15000);
       const wallpaper = doc.getElementById('wallpaper');
       const url = await until(() => /^url\\("(blob:[^"]+)"\\)$/.exec(wallpaper.style.backgroundImage)?.[1], 15000).catch(() => expect(false, 'no background shown: ' + wallpaper.style.backgroundImage));
       const handed = await home.background.image();
       expect(handed?.type === 'image/jpeg' && handed.bytes.length === stored.length && handed.bytes.every((b, i) => b === stored[i]), 'the page not handed the picture made of it');
       const img = new doc.defaultView.Image();
       img.src = url;
       await img.decode();
       expect(img.naturalWidth === 3840 && img.naturalHeight === 77, 'not made no larger than it’s shown: ' + img.naturalWidth + 'x' + img.naturalHeight);
     } finally {
       await home.background.remove();
       home.notify();
       await IOUtils.remove(path, { ignoreAbsent: true });
       s.askToClose([tab]);
     }`,
  ],
  [
    'decode: a shortcut’s icon from a site (the test’s server) is decoded only in the decoder’s own content process, and the new tab page shows the PNG made of it, never the site’s own bytes or address',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Icons } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Icons.sys.mjs');
     const { Decoder } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Decoder.sys.mjs');
     const site = '` + SIGN_IN + `';
     Icons.instance.icons.delete(site);
     Decoder.instance.last = null;
     const icon = await Icons.instance.fetch(site);
     expect(typeof icon === 'string' && icon.startsWith('data:image/png;base64,'), 'no icon: ' + String(icon).slice(0, 40));
     const last = Decoder.instance.last;
     expect(last && /^webIsolated=moz-nullprincipal:/.test(last.remoteType) && last.pid > 0 && last.pid !== Services.appinfo.processID, 'not decoded in the decoder’s own content process: ' + JSON.stringify(last));
     const own = new Uint8Array(await (await fetch(site + '/touch-192.png', { cache: 'no-store' })).arrayBuffer());
     const made = Uint8Array.from(atob(icon.split(',')[1]), (ch) => ch.charCodeAt(0));
     expect(!(made.length === own.length && made.every((b, i) => b === own[i])), 'the site’s own bytes kept');
     expect(new DataView(made.buffer).getUint32(16) === 192, 'not as large as it was: ' + new DataView(made.buffer).getUint32(16));
     Mosaic.home.saveShortcut({ url: site + '/', name: 'Decoded icon' });
     const shortcut = Mosaic.home.shortcuts().find((x) => x.url.startsWith(site));
     const front = s.newTopTab();
     try {
       const doc = await until(() => s.urlOf(front)?.endsWith('/newtab.html') && front.page?.window.document.querySelector('.shortcut[data-id="' + shortcut.id + '"] img') && front.page.window.document, 15000);
       const img = doc.querySelector('.shortcut[data-id="' + shortcut.id + '"] img');
       expect(img.src === icon, 'not the icon made of it: ' + img.src.slice(0, 60));
       const pictures = [...doc.querySelectorAll('img')].map((i) => i.src).filter((src) => src && !src.startsWith('data:image/png;base64,') && !src.startsWith('chrome:'));
       expect(!pictures.length, 'a picture not ours shown: ' + pictures.join(' ').slice(0, 200));
     } finally {
       Mosaic.home.removeShortcut(shortcut.id);
       s.askToClose([front]);
     }`,
  ],
  [
    'decode: a broken picture (garbage bytes, one too large, a PNG that says it is 30000 px square) gives no picture and no crash, nothing decoded here; an SVG is rasterised there; the decoder still works after',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Decoder } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Decoder.sys.mjs');
     const d = Decoder.instance;
     const garbage = new Uint8Array(4096).map((_, i) => (i * 7919 + 13) & 255);
     expect((await d.dataUrl(garbage, 'image/png', { box: 64 })) === null, 'garbage made a picture');
     const crc = (bytes) => {
       let c = ~0;
       for (const b of bytes) {
         c ^= b;
         for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
       }
       return ~c >>> 0;
     };
     const chunk = (type, data) => {
       const out = new Uint8Array(12 + data.length);
       const v = new DataView(out.buffer);
       v.setUint32(0, data.length);
       for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
       out.set(data, 8);
       v.setUint32(8 + data.length, crc(out.subarray(4, 8 + data.length)));
       return [...out];
     };
     const header = new Uint8Array(13);
     new DataView(header.buffer).setUint32(0, 30000);
     new DataView(header.buffer).setUint32(4, 30000);
     header[8] = 8;
     header[9] = 6;
     const huge = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, ...chunk('IHDR', header), ...chunk('IDAT', new Uint8Array([0x78, 0x9c, 0x03, 0x00, 0x00, 0x00, 0x00, 0x01])), ...chunk('IEND', new Uint8Array(0))]);
     const big = await d.pixels(huge, 'image/png', { box: 64, maxPixels: 4096 * 4096 });
     expect(!big?.pixels, 'a 30000 px picture decoded');
     const c = new OffscreenCanvas(300, 300);
     c.getContext('2d').fillRect(0, 0, 300, 300);
     const real = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer());
     expect((await d.pixels(real, 'image/png', { box: 64, maxPixels: 1000 }))?.failed === 'big', 'one larger than it may be not refused');
     const before = Mosaic.home.store.getSetting('home.background', null);
     const refused = await Mosaic.home.background.use(garbage, 'image/jpeg', { source: 'file', name: 'pb-garbage.jpg' });
     const tooBig = await Mosaic.home.background.use(huge, 'image/png', { source: 'file', name: 'pb-huge.png' });
     expect(refused.error && tooBig.error && !refused.ok && !tooBig.ok, 'a broken background taken: ' + JSON.stringify([refused, tooBig]));
     expect(JSON.stringify(Mosaic.home.store.getSetting('home.background', null)) === JSON.stringify(before), 'a broken background kept');
     const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg" width="10" height="20"><rect width="10" height="20" fill="red"/></svg>');
     const raster = await d.dataUrl(svg, 'image/svg+xml', { box: 64 });
     expect(raster?.startsWith('data:image/png;base64,'), 'an SVG not rasterised: ' + String(raster).slice(0, 40));
     const bytes = Uint8Array.from(atob(raster.split(',')[1]), (ch) => ch.charCodeAt(0));
     expect(new DataView(bytes.buffer).getUint32(16) === 10 && new DataView(bytes.buffer).getUint32(20) === 20, 'not its size');
     expect((await d.dataUrl(real, 'image/png', { box: 16 }))?.startsWith('data:image/png;base64,'), 'the decoder not working after a broken picture');
     expect(d.last?.pid !== Services.appinfo.processID, 'decoded in the browser’s own process');`,
  ],
];
