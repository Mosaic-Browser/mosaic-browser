/**
 * @file
 * The checks of downloads: the button and its list, the downloads page,
 * held-back downloads, saving files. Run by scripts/test.js (its header has
 * how), in the order scripts/tests/index.js lists the files; each is [title,
 * body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    'audit 2026-11-11: a save from a sandbox (Save link, picture or video as) is that sandbox’s download, so it isn’t kept in history or tried again outside it (S078)',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { DownloadLegacyTransfer } = ChromeUtils.importESModule('resource://gre/modules/DownloadLegacy.sys.mjs');
     const box = Mosaic.sandboxes.create({ isPrivate: true });
     // (Firefox's save makes its download through nsITransfer.init: what that
     // hands on to make it, its container last.)
     const made = (url) => {
       let got = null;
       const transfer = Object.create(DownloadLegacyTransfer.prototype);
       transfer._nsITransferInitInternal = (...args) => (got = args);
       const target = Services.io.newFileURI(new FileUtils.File(PathUtils.join(PathUtils.tempDir, 'pb-save.txt')));
       transfer.init(Services.io.newURI(url), null, target, '', null, 0, null, { cancel() {} }, false, Ci.nsITransfer.DOWNLOAD_ACCEPTABLE, null, false, null);
       return got;
     };
     const { FileUtils } = ChromeUtils.importESModule('resource://gre/modules/FileUtils.sys.mjs');
     const url = '${SIGN_IN}/done?saved-from-a-sandbox';
     Mosaic.sandboxes.noteSave(url, box.userContextId);
     const saved = made(url);
     expect(saved && saved[13] === box.userContextId, 'not the sandbox’s download: ' + (saved && saved[13]));
     const again = made(url);
     expect(again && !again[13], 'noted for one save, it was used for another: ' + (again && again[13]));
     const plain = made('${SIGN_IN}/done?saved-plainly');
     expect(plain && !plain[13], 'one not from a sandbox put in one: ' + (plain && plain[13]));`,
  ],
  [
    'downloads: nothing about one is sent to Google to ask about it (Firefox does, for a program it has no verdict on)',
    `expect(!Services.prefs.getBoolPref('browser.safebrowsing.downloads.remote.enabled'), 'downloads asked about');`,
  ],
  [
    'downloads: a private tab’s are its own: its downloads button and the downloads page opened from it (in a tab of its sandbox, saying so) list only them; everyone else’s lists don’t have them, nor its theirs',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const downloads = Mosaic.downloads;
     const stamp = Date.now();
     const plainly = '` +
      SIGN_IN +
      `/file.bin?plain-' + stamp;
     const privately = '` +
      SIGN_IN +
      `/file.bin?private-' + stamp;
     const normal = s.openTab(plainly, {});
     const done = async (url, scope) => (await downloads.list({ scope })).find((d) => d.url === url && d.state === 'completed');
     await until(() => done(plainly, 0), 20000).catch(() => expect(false, 'the normal tab’s download didn’t come'));
     const tab = s.openPrivately(privately, {});
     const scope = tab.gtab.userContextId;
     await until(() => done(privately, scope), 20000).catch(() => expect(false, 'the private tab’s download didn’t come'));
     const urls = async (scope) => (await downloads.list({ scope })).map((d) => d.url);
     expect((await urls(0)).includes(plainly) && !(await urls(0)).includes(privately), 'everyone else’s list has the private tab’s');
     expect((await urls(scope)).includes(privately) && !(await urls(scope)).includes(plainly), 'the private tab’s list has the others’');
     expect(downloads.summary(scope).count === 1 && downloads.summary(0).count >= 1, 'its button’s count: ' + JSON.stringify(downloads.summary(scope)));
     s.showTab(tab);
     await until(() => s.focusedTab() === tab, 5000);
     const menuUrls = async () => (await s.downloadsModel()).items.map((i) => i.url).filter(Boolean);
     expect((await menuUrls()).includes(privately) && !(await menuUrls()).includes(plainly), 'its downloads menu: ' + JSON.stringify(await menuUrls()));
     s.openDownloadsPage();
     const page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/downloads.html') && t.gtab.userContextId === scope && t.page?.window.document.readyState === 'complete'), 10000).catch(() => null);
     expect(page, 'the downloads page opened from it isn’t in its sandbox');
     const doc = page.page.window.document;
     const onPage = () => [...doc.querySelectorAll('.detail')].map((e) => e.title);
     await until(() => onPage().includes(privately), 5000).catch(() => expect(false, 'its downloads page doesn’t list its download: ' + onPage().join(' ')));
     expect(!onPage().includes(plainly) && /^Downloads in Private /.test(doc.getElementById('title').textContent) && !doc.getElementById('private-note').hidden, 'its downloads page: ' + doc.getElementById('title').textContent + ' | ' + onPage().join(' '));
     s.showTab(normal);
     await until(() => s.focusedTab() === normal, 5000);
     expect((await menuUrls()).includes(plainly) && !(await menuUrls()).includes(privately), 'everyone else’s downloads menu: ' + JSON.stringify(await menuUrls()));
     s.gBrowser.removeTab(page.gtab, { animate: false, skipPermitUnload: true });
     s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     const plain = (await downloads.list()).find((d) => d.url === plainly);
     if (plain) await downloads.act('remove', plain.id);
     s.askToClose([normal]);`,
  ],
  [
    "medium: A Firefox private window's downloads are listed in its own scope only",
    `const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const { Downloads } = ChromeUtils.importESModule('resource://gre/modules/Downloads.sys.mjs');
     const list = DownloadsList.instance;
     await list.ready;
     expect(list.scopeOf(0, true) === -1 && list.scopeOf(0, false) === 0, 'scopes: ' + list.scopeOf(0, true) + ' ' + list.scopeOf(0, false));
     const target = PathUtils.join(PathUtils.tempDir, 'pb-private-window-' + Date.now() + '.bin');
     const download = await Downloads.createDownload({ source: { url: 'https://example.com/pb-private-window.bin', isPrivate: true }, target });
     const privateList = await Downloads.getList(Downloads.PRIVATE);
     await privateList.add(download);
     try {
     const name = PathUtils.filename(target);
     await until(async () => (await list.list({ scope: -1 })).some((d) => d.name === name), 3000).catch(() => expect(false, 'not listed for its private window'));
     expect(!(await list.list({ scope: 0 })).some((d) => d.name === name), 'listed among the normal downloads');
     } finally {
     await privateList.remove(download).catch(() => {});
     await download.finalize(true).catch(() => {});
     await IOUtils.remove(target, { ignoreAbsent: true }).catch(() => {});
     }`,
  ],
  [
    "medium: downloads page: the private-window scope (-1) doesn't become a tab's userContextId",
    `let tab = null;
     const before = new Set(s.tabs.keys());
     try {
     s.openDownloadsPage(-1);
     tab = await until(() => [...s.tabs.values()].find((t) => !before.has(t.id) && s.urlOf(t).includes('downloads')), 10000).catch(() => null);
     expect(tab, 'the downloads page didn’t open');
     expect(tab && tab.gtab.userContextId === 0, 'opened with userContextId ' + (tab && tab.gtab.userContextId));
     } finally {
     if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'medium: downloads: a profile being deleted is let through the downloads question (it asks itself); a plain quit while downloading is still held and asked',
    `const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const list = DownloadsList.instance;
     const warned = Services.prefs.getBoolPref('browser.warnOnQuit', true);
     let asked = 0;
     list.stillGoing = () => [{ name: 'pb-going.bin', private: false }];
     list.askToQuit = async () => { asked++; return false; };
     try {
     Services.prefs.setBoolPref('browser.warnOnQuit', false);
     const pass = Cc['@mozilla.org/supports-PRBool;1'].createInstance(Ci.nsISupportsPRBool);
     Services.obs.notifyObservers(pass, 'quit-application-requested', 'delete-profile');
     expect(!pass.data && asked === 0, 'a profile being deleted was held or asked again: ' + pass.data + ' ' + asked);
     const held = Cc['@mozilla.org/supports-PRBool;1'].createInstance(Ci.nsISupportsPRBool);
     Services.obs.notifyObservers(held, 'quit-application-requested');
     expect(held.data, 'a plain quit not held while downloading');
     await until(() => asked === 1, 3000).catch(() => expect(false, 'not asked: ' + asked));
     } finally {
     delete list.stillGoing;
     delete list.askToQuit;
     Services.prefs.setBoolPref('browser.warnOnQuit', warned);
     }`,
  ],
  [
    'quitting while a file’s coming asks first, by its name, and what happens to it; Keep downloading leaves it coming; one in a private tab isn’t named, and two are counted',
    `const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const { Downloads } = ChromeUtils.importESModule('resource://gre/modules/Downloads.sys.mjs');
     const all = await Downloads.getList(Downloads.PUBLIC);
     const target = PathUtils.join(PathUtils.tempDir, 'pb-quit-asks.bin');
     const d = await Downloads.createDownload({ source: '` +
      SIGN_IN +
      `/pb-slow-download.bin', target });
     const mine = DownloadsList.instance;
     try {
       await all.add(d);
       d.start().catch(() => {});
       await until(() => d.currentBytes > 0 && mine.stillGoing().length === 1, 15000).catch(() => expect(false, 'not coming: ' + JSON.stringify(mine.stillGoing())));
       const cancel = Cc['@mozilla.org/supports-PRBool;1'].createInstance(Ci.nsISupportsPRBool);
       Services.obs.notifyObservers(cancel, 'quit-application-requested');
       expect(cancel.data, 'the quit not held for the question');
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'quit-downloads', 5000).catch(() => expect(false, 'not asked: ' + s.menu?.about));
       const said = () => [s.menuView.frame.contentDocument.querySelector('.dialog-title').textContent, s.menuView.frame.contentDocument.querySelector('.dialog-text').textContent];
       await until(() => /pb-quit-asks[.]bin/.test(said()[0]), 3000).catch(() => expect(false, 'it asks: ' + said()[0]));
       expect(/It stops, and can be tried again/.test(said()[1]), 'it says: ' + said()[1]);
       [...s.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'Keep downloading').click();
       await until(() => !s.menu && !mine.askingToQuit, 5000);
       expect(!d.stopped, 'not coming any more');
       // Several, one a private tab's: counted, and none of them named.
       const asked = mine.askToQuit([{ name: 'pb-quit-asks.bin', private: false }, { name: '', private: true }]);
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'quit-downloads', 5000).catch(() => expect(false, 'not asked again: ' + s.menu?.about));
       await until(() => /2 downloads/.test(said()[0]), 3000).catch(() => expect(false, 'two of them: ' + said()[0]));
       expect(/They stop, and can be tried again.*Private tabs’ downloads stop/.test(said()[1]), 'two of them, it says: ' + said()[1]);
       s.closeMenu({ refocus: false });
       expect((await asked) !== true, 'quits, with nothing answered');
     } finally {
       if (s.menu) s.closeMenu({ refocus: false });
       await all.remove(d);
       await d.finalize(true).catch(() => {});
       await IOUtils.remove(target, { ignoreAbsent: true });
       await IOUtils.remove(target + '.part', { ignoreAbsent: true });
     }`,
  ],
  [
    "medium: Native.recycle puts a file in the Recycle Bin, and says false for one that isn't there or no path",
    // (In the profile: Linux has no Trash for what's in /tmp.)
    `const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const path = PathUtils.join(PathUtils.profileDir, 'pb-recycle-check.txt');
     try {
     await IOUtils.writeUTF8(path, 'Mosaic recycle check');
     expect(Native.recycle(path) === true, 'not recycled');
     expect(!(await IOUtils.exists(path)), 'still there after recycling');
     expect(Native.recycle(path) === false, 'a missing file said recycled');
     expect(Native.recycle('') === false, 'no path said recycled');
     } finally {
     await IOUtils.remove(path).catch(() => {});
     }`,
  ],
  [
    'medium: downloads: deleting a finished download sends its file away and takes it off the list',
    `const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const { Downloads } = ChromeUtils.importESModule('resource://gre/modules/Downloads.sys.mjs');
     const list = DownloadsList.instance;
     const target = PathUtils.join(PathUtils.profileDir, 'pb-delete-check.txt');
     const find = async () => (await list.list()).find((x) => x.name === 'pb-delete-check.txt');
     let d = null;
     try {
     d = await Downloads.createDownload({ source: 'data:text/plain,Mosaic', target });
     await (await Downloads.getList(Downloads.PUBLIC)).add(d);
     await d.start();
     const item = await until(find, 5000).catch(() => null);
     expect(item && d.succeeded, 'not listed or not finished');
     await list.act('delete', item.id);
     expect(!(await IOUtils.exists(target)), 'its file still there');
     await until(async () => !(await find()), 3000).catch(() => expect(false, 'still on the list'));
     } finally {
     if (d) await (await Downloads.getList(Downloads.ALL)).remove(d).catch(() => {});
     await IOUtils.remove(target).catch(() => {});
     }`,
  ],
  [
    "audit: downloads: a web page or picture file asked for (a click, its site slow to answer; or saved through the save dialog) isn't held back; one from a page without MosaicPage (an extension's popup) doesn't fail",
    `const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     const { DownloadIntegration } = ChromeUtils.importESModule('resource://gre/modules/DownloadIntegration.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     await DownloadsList.instance.ready;
     const pref = 'browser.download.useDownloadDir';
     const hadPref = Services.prefs.prefHasUserValue(pref);
     const old = Services.prefs.getBoolPref(pref, true);
     Services.prefs.setBoolPref(pref, true);
     const fake = (extra) => Object.assign({ source: { url: 'https://example.com/export.html', browsingContextId: 0 }, target: { path: PathUtils.join(PathUtils.tempDir, 'pb-export.html'), partFilePath: PathUtils.join(PathUtils.tempDir, 'pb-export.html.part') }, startTime: new Date(), pbAskedAt: Promise.resolve(Date.now() - 60000) }, extra);
     try {
     const rejected = Promise.reject(new Error('no MosaicPage here'));
     rejected.catch(() => {});
     const failing = await DownloadIntegration.shouldBlockForReputationCheck(fake({ target: { path: PathUtils.join(PathUtils.tempDir, 'pb-a.txt') }, pbAskedAt: rejected }));
     expect(failing && failing.shouldBlock === false, 'a download from a page without MosaicPage: ' + JSON.stringify(failing));
     const unasked = await DownloadIntegration.shouldBlockForReputationCheck(fake({}));
     expect(unasked.shouldBlock === true, 'an .html file downloaded long after any click not held back');
     const channel = NetUtil.newChannel({ uri: 'https://example.com/export.html', loadUsingSystemPrincipal: true });
     channel.loadInfo.hasValidUserGestureActivation = true;
     const clicked = await DownloadIntegration.shouldBlockForReputationCheck(fake({ saver: { request: channel } }));
     expect(clicked.shouldBlock === false, 'an .html file asked for with a click, its site slow to answer, held back');
     Services.prefs.setBoolPref(pref, false);
     const saved = await DownloadIntegration.shouldBlockForReputationCheck(fake({}));
     expect(saved.shouldBlock === false, 'an .html file saved through the save dialog held back');
     } finally {
     if (hadPref) Services.prefs.setBoolPref(pref, old);
     else Services.prefs.clearUserPref(pref);
     }`,
  ],
  [
    "audit: downloads page: a row that hasn't changed isn't drawn again on a refresh (its buttons stay under the pointer); a row with the keyboard has an outline (kept in forced colors)",
    `s.openDownloadsPage();
     const page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/downloads.html') && t.page?.window.document.readyState === 'complete'));
     try {
     const doc = page.page.window.document;
     const w = page.page.window.wrappedJSObject;
     const row = await until(() => doc.querySelector('.download.completed, .download.gone, .download.cancelled, .download.interrupted'), 5000).catch(() => null);
     if (row) {
     const key = row.dataset.key;
     await w.refresh();
     await wait(100);
     expect(doc.querySelector('[data-key="' + key + '"]') === row, 'a row that did not change was drawn again');
     row.focus({ focusVisible: true });
     const style = page.page.window.getComputedStyle(row);
     expect(style.outlineStyle === 'solid', 'a row with the keyboard has no outline: ' + style.outlineStyle);
     }
     } finally {
     s.askToClose([page]);
     }`,
  ],
  [
    'downloads page: a download coming is changed in place as it comes (its Cancel button, under the pointer, stays the same one: it flickered, and a click was lost); Cancel takes its partial file too',
    `const { Downloads } = ChromeUtils.importESModule('resource://gre/modules/Downloads.sys.mjs');
     const target = PathUtils.join(PathUtils.tempDir, 'pb-slow-download.bin');
     await IOUtils.remove(target).catch(() => {});
     await IOUtils.remove(target + '.part').catch(() => {});
     const d = await Downloads.createDownload({ source: '` +
      SIGN_IN +
      `/pb-slow-download.bin', target, tryToKeepPartialData: true });
     await (await Downloads.getList(Downloads.PUBLIC)).add(d);
     d.start().catch(() => {});
     s.openDownloadsPage();
     const page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/downloads.html') && t.page?.window.document.readyState === 'complete'));
     try {
     const doc = page.page.window.document;
     const row = () => [...doc.querySelectorAll('.download')].find((el) => el.querySelector('.name')?.textContent === 'pb-slow-download.bin');
     const cancel = await until(() => row()?.querySelector('.download.progressing [data-key^="cancel:"]'), 8000).catch(() => null);
     expect(cancel, 'no Cancel on its row');
     const detail = row().querySelector('.detail');
     const fill = row().querySelector('.bar span');
     const first = detail.textContent;
     const firstWidth = fill?.style.width;
     await until(() => detail.textContent !== first && d.currentBytes > 512 * 1024, 15000).catch(() => expect(false, 'its row not changed as it came: ' + detail.textContent));
     expect(cancel.isConnected && row().querySelector('[data-key^="cancel:"]') === cancel, 'its Cancel button drawn again as it came');
     expect(fill?.isConnected && Math.abs(parseFloat(fill.style.width) - d.progress) <= 2, 'its bar not kept, or not at how far it’s got: ' + firstWidth + ' -> ' + fill?.style.width + ' (' + d.progress + ')');
     cancel.click();
     await until(() => d.stopped && d.canceled, 5000).catch(() => expect(false, 'not cancelled by its button'));
     await until(async () => !(await IOUtils.exists(target)) && !(await IOUtils.exists(target + '.part')), 5000).catch(() => expect(false, 'its partial file left'));
     await until(() => row()?.classList.contains('cancelled'), 5000).catch(() => expect(false, 'its row doesn’t say it’s cancelled'));
     } finally {
     await d.finalize(true).catch(() => {});
     await (await Downloads.getList(Downloads.ALL)).remove(d).catch(() => {});
     await IOUtils.remove(target).catch(() => {});
     await IOUtils.remove(target + '.part').catch(() => {});
     s.askToClose([page]);
     }`,
  ],
  [
    'audit: low: downloads: the list is kept newest first as downloads are added one by one',
    `const { DownloadsList } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DownloadsList.sys.mjs');
     await DownloadsList.instance.ready;
     const when = (d) => d.startTime?.getTime?.() ?? (Number(d.endTime) || 0);
     const list = DownloadsList.instance.downloads;
     expect(list.every((d, i) => i === 0 || when(list[i - 1]) >= when(d)), 'the downloads not newest first');`,
  ],
  [
    'names: on the downloads page, a file’s too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start',
    `${NAMES}
     const { Downloads } = ChromeUtils.importESModule('resource://gre/modules/Downloads.sys.mjs');
     const list = await Downloads.getList(Downloads.PUBLIC);
     const added = [];
     let page = null;
     try {
       for (const name of FOUR) {
         // (As long as Windows takes, with its folder’s path.)
         const target = PathUtils.join(PathUtils.tempDir, name.slice(0, 120).trim() + '.txt');
         const d = await Downloads.createDownload({ source: 'data:text/plain,Mosaic', target });
         added.push(d);
         await list.add(d);
         await d.start();
       }
       s.openDownloadsPage();
       page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/downloads.html') && t.page?.window.document.readyState === 'complete'));
       const doc = page.page.window.document;
       await bothWays(doc, () => keepsNames('the downloads', doc, '.download .name'));
     } finally {
       if (page) s.askToClose([page]);
       for (const d of added) {
         await list.remove(d);
         await d.finalize(true).catch(() => {});
         await IOUtils.remove(d.target.path, { ignoreAbsent: true });
       }
     }`,
  ],
  [
    'names: the site a download’s from, too long, keeps its beginning whichever way the interface runs, on the downloads page, in the downloads menu and in the sidebar, our words round it in sight; the time after it stays in one piece, and is what goes in a narrow pane',
    `${NAMES}
     const { Downloads } = ChromeUtils.importESModule('resource://gre/modules/Downloads.sys.mjs');
     const list = await Downloads.getList(Downloads.PUBLIC);
     const site = Array(7).fill('garden-planning-and-research').join('.') + '.example.com';
     const target = PathUtils.join(PathUtils.tempDir, 'pb-site.txt');
     const outBefore = s.sidebarOut();
     const d = await Downloads.createDownload({ source: 'https://' + site + '/pb-site.txt', target });
     let page = null;
     try {
       // (Done, as if it had come: nothing's asked of a site that isn't there.)
       await IOUtils.writeUTF8(target, 'Mosaic');
       await d.target.refresh();
       Object.assign(d, { stopped: true, succeeded: true, startTime: new Date() });
       await list.add(d);
       s.openDownloadsPage();
       page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/downloads.html') && t.page?.window.document.readyState === 'complete'));
       const doc = page.page.window.document;
       await bothWays(doc, () => keepsBeginning('the downloads page', doc, '.download .detail', site));
       const bar = s.sidebarView.frame.contentDocument;
       s.showSidebarPanel('downloads');
       await bothWays(bar, () => keepsBeginning('the sidebar', bar, '.row .detail', site));
       const menu = s.menuView.frame.contentDocument;
       await s.openDownloads(s.shellView, { x: 400, y: 60, width: 20, height: 20 });
       await bothWays(menu, () => keepsBeginning('the downloads menu', menu, '#panel .download .detail', site));
       s.closeMenu({ refocus: false });
       // The page's rows as it makes them, in a place of the check's own, the time as Arabic writes it.
       const w = page.page.window.wrappedJSObject;
       const TIME = '1:17 ص';
       w.Date.prototype.toLocaleTimeString = Cu.exportFunction(() => TIME, page.page.window);
       const box = doc.createElement('div');
       box.id = 'pb-lines';
       doc.querySelector('main').prepend(box);
       for (const [state, host] of [['completed', site], ['cancelled', site], ['progressing', site], ['completed', 'example.com'], ['gone', 'example.com']])
         box.append(w.row(w.JSON.parse(JSON.stringify({ id: 'pb', name: 'pb', state, host, url: 'https://' + host + '/', received: 2048, total: 4096, speed: 1024, progress: 0.5, startedAt: Date.now(), icon: null }))));
       const placeOf = (el, text) => {
         const nodes = doc.createTreeWalker(el, 4); // (its text)
         while (nodes.nextNode()) {
           const at = nodes.currentNode.nodeValue.indexOf(text);
           if (at < 0) continue;
           const range = doc.createRange();
           range.setStart(nodes.currentNode, at);
           range.setEnd(nodes.currentNode, at + text.length);
           return range.getBoundingClientRect();
         }
         expect(false, 'no “' + text + '” in: ' + el.textContent);
       };
       await bothWays(doc, async (way) => {
         await keepsBeginning('the lines', doc, '#pb-lines .detail', site, 3);
         const lines = [...box.querySelectorAll('.detail')].filter((el) => el.textContent.includes(' example.com'));
         expect(lines.length === 2, lines.length + ' lines with a short site');
         for (const el of lines) {
           const [before, after] = [placeOf(el, 'example.com'), placeOf(el, TIME)];
           expect(way === 'rtl' ? after.right <= before.left + 1 : after.left >= before.right - 1, 'the interface ' + way + ', “' + el.textContent + '”: the time is in two, round the site');
         }
       });
       // (As narrow as a third of a small window: room for the site, not for both.)
       const browser = page.gtab.linkedBrowser;
       browser.style.maxWidth = '420px';
       await until(() => page.page.window.innerWidth === 420, 5000).catch(() => expect(false, 'the page isn’t narrow: ' + page.page.window.innerWidth));
       const short = [...box.querySelectorAll('.detail')].find((el) => el.textContent.includes(' example.com'));
       const shown = short.querySelector('.site');
       expect(!short.querySelector('.when').getClientRects().length && shown.scrollWidth <= shown.clientWidth, 'in a narrow pane a short site is cut, or the time’s there: ' + shown.clientWidth + ' of ' + shown.scrollWidth);
     } finally {
       if (s.menu) s.closeMenu({ refocus: false });
       if (s.sidebar.open) s.hideSidebarPanel();
       if (s.sidebarOut() !== outBefore) s.toggleSidebar();
       if (page) s.askToClose([page]);
       await list.remove(d).catch(() => {});
       await IOUtils.remove(target, { ignoreAbsent: true });
     }`,
  ],
];
