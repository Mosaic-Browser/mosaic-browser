/**
 * @file
 * The checks of the new tab page: its shortcuts, background, site icons,
 * opening animation. Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is [title, body] or [title,
 * body, { content }].
 */
const { SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    "the new tab page's shortcut icons are the site's large one (its touch icon), shown large and filling the tile; and its shortcuts line up as Customize says, at most so many in a row",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Icons } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Icons.sys.mjs');
     const site = '` +
      SIGN_IN +
      `';
     const icon = await Icons.instance.fetch(site);
     expect(typeof icon === 'string' && icon.startsWith('data:image/png;base64,'), 'no icon: ' + String(icon).slice(0, 40));
     const bytes = Uint8Array.from(atob(icon.split(',')[1]), (c) => c.charCodeAt(0));
     const width = new DataView(bytes.buffer).getUint32(16);
     expect(width >= 180, 'a small icon: ' + width + ' px');
     Mosaic.home.saveShortcut({ url: site + '/', name: 'Icon site' });
     const shortcut = Mosaic.home.shortcuts().find((x) => x.url.startsWith(site));
     const front = s.newTopTab();
     try {
       const doc = await until(() => s.urlOf(front)?.endsWith('/newtab.html') && front.page?.window.document.querySelector('.shortcut[data-id="' + shortcut.id + '"] img') && front.page.window.document, 15000);
       const img = await until(() => {
         const found = doc.querySelector('.shortcut[data-id="' + shortcut.id + '"] img');
         return found?.classList.contains('large') && found;
       }, 10000);
       // (Its size as laid out: the page's opening may still be scaling the tiles.)
       expect(img.classList.contains('full') && img.offsetWidth === 52, 'not filling its tile: ' + img.className + ' ' + img.offsetWidth);
       const grid = doc.getElementById('shortcuts');
       expect(grid.dataset.align === 'center' && !grid.hasAttribute('data-per-row'), 'not centred by default: ' + grid.dataset.align);
       Mosaic.home.setShortcutsLayout({ align: 'left', perRow: 3 });
       Mosaic.home.notify();
       await until(() => grid.dataset.align === 'left' && grid.hasAttribute('data-per-row'));
       const style = doc.defaultView.getComputedStyle(grid);
       expect(style.justifyContent === 'left' && style.maxWidth === '328px', 'laid out: ' + style.justifyContent + ' ' + style.maxWidth);
       Mosaic.home.setShortcutsLayout({ align: 'nowhere', perRow: 40 });
       expect(Mosaic.home.shortcutsLayout().align === 'left' && Mosaic.home.shortcutsLayout().perRow === 0, 'took a layout it should not: ' + JSON.stringify(Mosaic.home.shortcutsLayout()));
     } finally {
       Mosaic.home.setShortcutsLayout({ align: 'center', perRow: 0 });
       Mosaic.home.removeShortcut(shortcut.id);
       s.askToClose([front]);
     }`,
  ],
  [
    'audit 2026-11-11, unconfirmed lows, icons and panels (S091, S076): a page’s icons read as before, and one written to make that slow read at once; an add-on named like a custom panel isn’t taken for one',
    `const { pageIcons, attr, sizeOf } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Icons.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     // S091: as before
     const icons = await pageIcons('<html><head><link rel="icon" href="/a.png" sizes="16x16 32x32"><LINK REL=apple-touch-icon HREF=/t.png><link rel=\\'icon\\' type="image/svg+xml" href="/s.svg"><link rel="stylesheet" href="/x.css"></head><body><link rel="icon" href="/late.png"></body>', 'https://pb-site.example/', async () => []);
     expect(JSON.stringify(icons) === JSON.stringify([{ url: 'https://pb-site.example/a.png', size: 32 }, { url: 'https://pb-site.example/t.png', size: 180 }]), 'a page’s icons not as before: ' + JSON.stringify(icons));
     expect(attr('<link rel = "a b" href=\\'x&amp;y\\' data-href="no">', 'href') === 'x&y' && attr('<link relx="1" rel=icon>', 'rel') === 'icon' && attr('<link href>', 'href') === '' && sizeOf('180x180 any 512X512') === 512, 'attributes not read as before');
     // S091: written to be slow
     const started = Date.now();
     await pageIcons('<head>' + '<link'.repeat(200000) + '</head>', 'https://pb-site.example/', async () => []);
     await pageIcons('<head><link' + ' rel="'.repeat(100000) + '></head>', 'https://pb-site.example/', async () => []);
     sizeOf('1'.repeat(100000));
     await pageIcons('<head>' + ('<link rel="icon" sizes="' + '9'.repeat(5000) + '" href="/a.png">').repeat(100) + '</head>', 'https://pb-site.example/', async () => []);
     expect(Date.now() - started < 3000, 'a page written to be slow took ' + (Date.now() - started) + ' ms');
     // S076
     const { Panels } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Panels.sys.mjs');
     expect(!Panels.isOwn('evil@panels.mosaic') && !Panels.isOwn('panel-nothere@panels.mosaic'), 'an add-on named like a custom panel taken for one');`,
  ],
  [
    'the new tab page’s opening animation: on to start with (it fades and rises in); turned off in Customize, kept, and the next one opened is there at once, its switch showing so; on again from Settings > New tab page, animated again',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const home = Mosaic.home;
     const was = Store.instance.getSetting('home.animated', null);
     const opened = [];
     const page = async () => {
       const tab = s.newTopTab({ userContextId: 0 });
       opened.push(tab);
       const doc = await until(() => s.urlOf(tab)?.endsWith('/newtab.html') && tab.page?.window.document.body?.classList.contains('ready') && tab.page.window.document, 15000);
       return { tab, doc, win: doc.defaultView };
     };
     try {
       Store.instance.setSetting('home.animated', null);
       expect(home.animated() === true && (await home.view(false)).animated === true, 'not on to start with');
       const first = await page();
       expect(!first.doc.body.classList.contains('still'), 'not animated, to start with');
       expect(first.win.getComputedStyle(first.doc.querySelector('.clock')).transitionDuration !== '0s', 'the clock has nothing to fade with');
       // Turned off from its Customize.
       first.win.fillCustomize();
       const toggle = first.doc.getElementById('animated');
       expect(toggle && toggle.checked === true, 'its switch not on: ' + toggle?.checked);
       expect(first.win.t('newtab-animated') !== 'newtab-animated' && first.win.t('newtab-animated-about') !== 'newtab-animated-about', 'no words for it');
       toggle.checked = false;
       toggle.dispatchEvent(new first.win.Event('change', { bubbles: true }));
       await until(() => home.animated() === false, 5000).catch(() => expect(false, 'not kept: ' + Store.instance.getSetting('home.animated', null)));
       const second = await page();
       expect(second.doc.body.classList.contains('still'), 'the next one opened still animated');
       const style = second.win.getComputedStyle(second.doc.querySelector('.clock'));
       expect(style.transitionDuration === '0s' && style.opacity === '1', 'not there at once: ' + style.transitionDuration + ', ' + style.opacity);
       second.win.fillCustomize();
       expect(second.doc.getElementById('animated').checked === false, 'its switch not off');
       // A private tab's page too.
       const box = Mosaic.sandboxes.create({ isPrivate: true });
       const secret = s.newTopTab({ userContextId: box.userContextId });
       opened.push(secret);
       const privately = await until(() => s.urlOf(secret)?.endsWith('/newtab.html') && secret.page?.window.document.body?.classList.contains('ready') && secret.page.window.document, 15000);
       expect(privately.body.classList.contains('private') && privately.body.classList.contains('still'), 'a private tab’s page still animated: ' + privately.body.className);
       // On again, from Settings > New tab page, which shows it too.
       expect((await Mosaic.settings.state()).newtab.animated === false, 'Settings not told it is off');
       await Mosaic.settings.set(s, 'newtab.animated', true);
       expect(home.animated() === true && (await Mosaic.settings.state()).newtab.animated === true, 'not turned on from Settings');
       const third = await page();
       expect(!third.doc.body.classList.contains('still'), 'not animated once it’s on again');
     } finally {
       Store.instance.setSetting('home.animated', was);
       const left = opened.filter((tab) => s.tabs.has(tab.id));
       if (left.length) s.askToClose(left);
     }`,
  ],
  [
    'medium: New tab page dialogs: Save is the only submit button (Enter saves), Esc and Cancel change nothing after an earlier Save',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const front = s.newTopTab();
     let id = null;
     try {
     const doc = await until(() => s.urlOf(front)?.endsWith('/newtab.html') && front.page?.window.document.getElementById('shortcut-dialog') && front.page.window.document, 15000);
     const win = doc.defaultView;
     for (const which of ['shortcut-dialog', 'split-dialog']) {
     const submits = [...doc.getElementById(which).querySelector('form').elements].filter((e) => e.type === 'submit');
     expect(submits.length === 1 && submits[0].value === 'save', which + ': Enter would press ' + submits.map((b) => b.value).join(','));
     }
     const dialog = doc.getElementById('shortcut-dialog');
     const form = dialog.querySelector('form');
     win.editShortcut(null);
     form.elements.url.value = 'https://pb-esc.example/';
     dialog.querySelector('button[value="save"]').click();
     const made = await until(() => Mosaic.home.shortcuts().find((x) => x.url === 'https://pb-esc.example/'), 5000);
     id = made.id;
     win.editShortcut(made);
     expect(dialog.returnValue === '', 'the last choice kept: ' + dialog.returnValue);
     form.elements.url.value = 'https://pb-changed.example/';
     dialog.close();
     await wait(400);
     expect(Mosaic.home.shortcuts().find((x) => x.id === id)?.url === 'https://pb-esc.example/', 'closing it as Esc does saved the change');
     win.editShortcut(made);
     form.elements.url.value = 'https://pb-changed.example/';
     dialog.querySelector('button[value="cancel"]').click();
     expect(!dialog.open, 'Cancel did not close it');
     await wait(400);
     expect(Mosaic.home.shortcuts().find((x) => x.id === id)?.url === 'https://pb-esc.example/', 'Cancel saved the change');
     } finally {
     if (id) Mosaic.home.removeShortcut(id);
     if (s.tabs.has(front.id)) s.gBrowser.removeTab(front.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    "medium: Site icons: LAN and localhost addresses are refused unless they're the site itself, only the first manifest is read, and a suggestion isn't fetched",
    `const { Icons, mayFetch, pageIcons } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Icons.sys.mjs');
     const site = 'https://pb-site.example';
     for (const url of ['http://192.168.1.1/apply.cgi', 'http://10.0.0.5/', 'http://172.20.1.1/', 'http://169.254.1.1/', 'http://127.0.0.1:8080/', 'http://[::1]/', 'http://[::ffff:7f00:1]/', 'http://[fe80::1]/', 'http://printer.local/', 'http://localhost:3000/', 'http://router/']) {
     expect(!(await mayFetch(url, site)), 'allowed: ' + url);
     }
     expect(await mayFetch('https://pb-site.example/icon.png', site), 'the site itself refused');
     expect(await mayFetch('' + '` +
      SIGN_IN +
      `' + '/x.png', '' + '` +
      SIGN_IN +
      `'), 'a local site refused its own icon');
     expect(await mayFetch('https://93.184.215.14/x.png', site), 'a public address refused');
     expect(!(await mayFetch('file:///C:/x.png', site)), 'a file address allowed');
     let reads = 0;
     const link = '<link rel="manifest" href="/m.json"><link rel="manifest" href="http://127.0.0.1:1/">';
     await pageIcons('<head>' + link.repeat(50) + '</head>', 'https://pb-site.example/', async () => {
     reads++;
     return [];
     });
     expect(reads === 1, 'manifests read: ' + reads);
     const suggested = 'https://pb-never-visited.example';
     try {
     expect(Icons.instance.keptFor(suggested + '/') === null, 'an icon for a site never visited');
     expect(!Icons.instance.fetching.has(suggested), 'a suggested site fetched');
     } finally {
     Icons.instance.kept.delete(suggested);
     }`,
  ],
  [
    'site icons: a private tab’s page has none fetched for it; a normal new tab page does, for a shortcut that has none yet',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Icons } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Icons.sys.mjs');
     const icons = Icons.instance;
     const own = Object.hasOwn(icons, 'fetch');
     const fetching = icons.fetch;
     const asked = [];
     const url = 'https://pb-private-icons.example/';
     const opened = [];
     icons.fetch = async (site) => {
       asked.push(String(site));
       return null;
     };
     Mosaic.home.saveShortcut({ url, name: 'Private icons' });
     const shortcut = Mosaic.home.shortcuts().find((x) => x.url === url);
     try {
       s.runCommand('new-private-tab');
       const priv = await until(() => s.sandboxOf(s.focusedTab())?.private && s.focusedTab());
       opened.push(priv);
       await until(() => priv.page && priv.gtab.linkedBrowser.contentDocument?.title === 'Private tab', 10000);
       // (Asked as its page asks: nothing else in between.)
       asked.length = 0;
       const view = await s.pageQuestion(priv, priv.page, 'home:get', []);
       expect(view?.privately && !asked.length, 'icons fetched for a private tab’s page: ' + asked.join(' '));
       const plain = s.newTopTab();
       opened.push(plain);
       await until(() => plain.page, 10000);
       asked.length = 0;
       await s.pageQuestion(plain, plain.page, 'home:get', []);
       expect(asked.some((x) => x.includes('pb-private-icons')), 'none fetched for a normal new tab page (this proves nothing): ' + asked.join(' '));
     } finally {
       if (own) icons.fetch = fetching;
       else delete icons.fetch;
       if (shortcut) Mosaic.home.removeShortcut(shortcut.id);
       for (const tab of opened) if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    "audit: a private tab's new tab page asks for no top sites or icons",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { userContextId } = Mosaic.sandboxes.create({ isPrivate: true });
     const tab = s.newTopTab({ userContextId });
     try {
     await until(() => tab.page, 15000);
     const view = await tab.page.answer('home:get', []);
     expect(view && view.privately && !view.shortcuts.length && !view.suggestions.length && !Object.keys(view.icons || {}).length, 'a private tab’s page got the shortcuts or top sites: ' + JSON.stringify(view && { s: view.shortcuts.length, t: view.suggestions.length }));
     } finally {
     s.askToClose([tab]);
     }`,
  ],
  [
    "audit: home: the new tab page is given the footer's keys and the shortcuts' limit",
    `const { Home } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Home.sys.mjs');
     const view = await Home.instance.view(false);
     expect(typeof view.keys?.palette === 'string' && /K/.test(view.keys.palette) && typeof view.keys.split === 'string', 'the footer’s keys: ' + JSON.stringify(view.keys));
     expect(view.maxShortcuts === 30, 'no shortcuts’ limit: ' + view.maxShortcuts);`,
  ],
  [
    "audit: icons: an icon looked for before history is cleared isn't kept",
    `const { Icons } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Icons.sys.mjs');
     const icons = Icons.instance;
     const site = '' + '` +
      SIGN_IN +
      `' + '';
     icons.icons.delete(site);
     const generation = icons.generation;
     const task = icons.fetch(site);
     icons.forget();
     await task;
     expect(icons.generation === generation + 1 && !icons.icons.has(site) && icons.fetching.size === 0, 'an icon fetched before history was cleared was kept');`,
  ],
  [
    'audit: icons: fetches read a long page in part, refuse a too-long body, and say an HTTP error',
    `const { fetchBytes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Icons.sys.mjs');
     const site = '' + '` +
      SIGN_IN +
      `' + '';
     const page = '' + '` +
      SIGN_IN +
      `' + '/article?pb-partial';
     const part = await fetchBytes(page, 64, site, { partial: true });
     expect(part.bytes?.length === 64, 'a long page not read in part: ' + JSON.stringify(part.failed));
     const whole = await fetchBytes(page, 64, site);
     expect(!whole.bytes && whole.failed === 'big', 'a page too long was taken: ' + JSON.stringify(whole));
     const down = await fetchBytes('' + '` +
      SIGN_IN +
      `' + '/releases-list-down', 1000, site);
     expect(down.failed === 'status' && down.status === 503, 'an HTTP error not said: ' + JSON.stringify(down));`,
  ],
  [
    'home: the background picture is decoded once for every new tab page, not once for each',
    `const { Home } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Home.sys.mjs');
     const home = Home.instance;
     const c = new OffscreenCanvas(1600, 1000);
     const x = c.getContext('2d');
     x.fillStyle = '#2a6f97';
     x.fillRect(0, 0, 1600, 1000);
     const bytes = new Uint8Array(await (await c.convertToBlob({ type: 'image/jpeg' })).arrayBuffer());
     await home.background.keep(bytes, 'image/jpeg', { source: 'file', name: 'pb-shared.jpeg' });
     home.notify();
     const tabs = [];
     try {
       const shown = [];
       for (let i = 0; i < 3; i++) {
         const tab = s.newTopTab();
         tabs.push(tab);
         const wallpaper = await until(() => s.urlOf(tab)?.endsWith('/newtab.html') && tab.page?.window.document.getElementById('wallpaper'), 15000);
         await until(() => wallpaper.classList.contains('shown'), 15000).catch(() => expect(false, 'no background shown in page ' + (i + 1)));
         shown.push(wallpaper.style.backgroundImage);
       }
       expect(new Set(shown).size === 1, 'not one address for them all: ' + shown.join(' '));
       // The copies at the picture's own size, in this process: Firefox's memory report has each.
       const { file } = home.store.getSetting('home.background', null);
       let copies = 0;
       const mgr = Cc['@mozilla.org/memory-reporter-manager;1'].getService(Ci.nsIMemoryReporterManager);
       await new Promise((resolve) =>
         mgr.getReports((who, path, kind, units, amount) => {
           if (path.startsWith('explicit/images/') && path.includes(file) && path.includes('surface(1600x1000') && path.includes('/decoded-')) copies += amount;
         }, null, resolve, null, false));
       copies /= 1600 * 1000 * 4;
       expect(copies > 0.9 && copies < 1.5, copies.toFixed(1) + ' copies held decoded, for ' + tabs.length + ' pages');
     } finally {
       await home.background.remove();
       home.notify();
       s.askToClose(tabs);
     }`,
  ],
  [
    'home: a background picture kept by 1.2 (backgrounds/) is moved to where they’re kept now, and shown',
    `const { Home } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Home.sys.mjs');
     const { background, store } = Home.instance;
     const c = new OffscreenCanvas(40, 30);
     c.getContext('2d').fillRect(0, 0, 40, 30);
     const bytes = new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer());
     const file = 'background-pbtest.png';
     const old = PathUtils.join(PathUtils.profileDir, 'backgrounds');
     await IOUtils.makeDirectory(old, { ignoreExisting: true });
     await IOUtils.write(PathUtils.join(old, file), bytes);
     store.setSetting('home.background', { file, type: 'image/png', source: 'file', name: 'old.png', updatedAt: 1 });
     background.moved = null; // (as at a start)
     try {
       const asked = await Promise.all([background.image(), background.image(), background.image()]);
       expect(asked.every((url) => url === 'moz-newtab-wallpaper://mosaic/' + file), 'not found: ' + JSON.stringify(asked));
       expect(!(await IOUtils.exists(old)), 'the old folder left behind');
       const img = new Image();
       img.src = asked[0];
       await img.decode().catch((e) => expect(false, 'it doesn’t load: ' + e));
       expect(img.naturalWidth === 40, 'another picture: ' + img.naturalWidth);
     } finally {
       await background.remove();
       await IOUtils.remove(old, { recursive: true, ignoreAbsent: true });
     }
     expect(!(await IOUtils.exists(PathUtils.join(background.dir, file))), 'its file kept once it’s removed');`,
  ],
  [
    'home: a website can’t load the background picture, by its address',
    `const { Home } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Home.sys.mjs');
     const { background } = Home.instance;
     const c = new OffscreenCanvas(40, 30);
     c.getContext('2d').fillRect(0, 0, 40, 30);
     await background.keep(new Uint8Array(await (await c.convertToBlob({ type: 'image/png' })).arrayBuffer()), 'image/png', { source: 'file', name: 'mine.png' });
     const tab = s.newTopTab();
     try {
       const url = await background.image();
       s.load(tab, '` +
      SIGN_IN +
      `/');
       await until(() => s.urlOf(tab)?.startsWith('` +
      SIGN_IN +
      `') && !tab.gtab.hasAttribute('busy'), 15000);
       const mm = tab.gtab.linkedBrowser.messageManager;
       const load = (address) => new Promise((resolve) => {
         const heard = (m) => { mm.removeMessageListener('pb-test:picture', heard); resolve(m.data); };
         mm.addMessageListener('pb-test:picture', heard);
         mm.loadFrameScript('data:,' + encodeURIComponent('{ const s = content.document.createElement("script"); s.textContent = ' + JSON.stringify('{ const i = new Image(); const say = (how) => { document.documentElement.dataset.picture = how; }; i.onload = () => say("loaded"); i.onerror = () => say("refused"); i.src = ' + JSON.stringify(address) + '; }') + '; content.document.documentElement.append(s); const look = () => { const how = content.document.documentElement.dataset.picture; if (!how) return content.setTimeout(look, 50); delete content.document.documentElement.dataset.picture; sendAsyncMessage("pb-test:picture", how); }; look(); }'), false);
         setTimeout(() => resolve('no answer'), 5000);
       });
       const plain = await load('data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==');
       expect(plain === 'loaded', 'the test’s own picture doesn’t load: ' + plain);
       const ours = await load(url);
       expect(ours === 'refused', 'the background: ' + ours);
     } finally {
       await background.remove();
       s.askToClose([tab]);
     }`,
  ],
  [
    "audit: home: a background picture that can't be read isn't kept",
    `const { Home } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Home.sys.mjs');
     const bg = Home.instance.background;
     const before = Home.instance.store.getSetting('home.background', null);
     const result = await bg.use(new Uint8Array([1, 2, 3]), 'image/png', { source: 'file', name: 'pb-test.png' });
     expect(result.error && !result.ok, 'not refused: ' + JSON.stringify(result));
     expect(JSON.stringify(Home.instance.store.getSetting('home.background', null)) === JSON.stringify(before), 'kept anyway');`,
  ],
  [
    'names: on the new tab page, a shortcut’s or a saved split’s too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start',
    `${NAMES}
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const store = Mosaic.home.store;
     const was = { shortcuts: store.getSetting('home.shortcuts', null), splits: store.getSetting('home.splits', null) };
     let tab = null;
     try {
       const panes = ['https://example.com/', 'https://example.org/'].map((url) => ({ active: 0, sticky: false, tabs: [{ url, title: 'A page' }] }));
       store.setSetting('home.shortcuts', FOUR.map((name, i) => ({ id: 'pb-names-' + i, name: name.slice(0, 80), url: 'https://example.com/' + i })));
       store.setSetting('home.splits', []);
       for (const name of FOUR) Mosaic.home.saveSplit({ tree: { dir: 'row', ratio: 0.5, a: 0, b: 1 }, name: name.slice(0, 80), panes });
       tab = s.newTopTab();
       await until(() => s.urlOf(tab)?.endsWith('/newtab.html') && tab.page?.window.document.querySelectorAll('.split-card').length === 4);
       const doc = tab.page.window.document;
       await bothWays(doc, async () => {
         await keepsNames('the shortcuts', doc, '.shortcut .name');
         await keepsNames('the saved splits', doc, '.split-card .name');
       });
     } finally {
       store.setSetting('home.shortcuts', was.shortcuts);
       store.setSetting('home.splits', was.splits);
       if (tab) s.askToClose([tab]);
     }`,
  ],
];
