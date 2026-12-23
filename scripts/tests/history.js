/**
 * @file
 * The checks of history, and the history page. Run by scripts/test.js (its
 * header has how), in the order scripts/tests/index.js lists the files; each
 * is [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    'the history page (Ctrl+H): pages visited, by day, searched, and taken out of history',
    `const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const gone = 'https://example.com/?history-page=' + Date.now();
     await PlacesUtils.history.insert({ url: gone, title: 'To go from history', visits: [{ date: new Date() }] });
     let page = null;
     try {
       s.runCommand('history');
       page = await until(() => s.urlOf(s.focusedTab()).endsWith('history.html') && s.focusedTab());
       const doc = () => page.gtab.linkedBrowser.contentDocument;
       const link = (url) => doc()?.querySelector('.visit .title[href="' + url + '"]');
       await until(() => link(gone) && doc().querySelector('.visit .title[href^="https://example.com/"]'));
       expect(doc().querySelector('.day')?.textContent === 'Today', 'not by day: ' + doc().querySelector('.day')?.textContent);
       // Searched...
       const search = doc().getElementById('search');
       search.value = 'history-page';
       search.dispatchEvent(new (doc().defaultView.Event)('input'));
       await until(() => doc().querySelectorAll('.visit').length === 1 && link(gone));
       // ...and taken out of history from its ×.
       link(gone).closest('.visit').querySelector('.remove').click();
       await until(async () => !(await PlacesUtils.history.fetch(gone)), 5000);
       await until(() => !link(gone));
     } finally {
       await PlacesUtils.history.remove(gone).catch(() => {});
       if (page && s.tabs.has(page.id)) s.askToClose([page]);
     }`,
  ],
  [
    "medium: history page: Shift+click open-window opens a new window in the tab's sandbox, and only for web/file addresses",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const opened = (part) => [...Services.wm.getEnumerator('navigator:browser')].flatMap((w) => [...(w.gBrowser?.tabs ?? [])]).filter((t) => t.linkedBrowser?.currentURI?.spec.includes(part));
     const windows = () => [...Services.wm.getEnumerator('navigator:browser')].length;
     const before = windows();
     let history = null;
     try {
     const box = Mosaic.sandboxes.create().userContextId;
     s.historyAct({ gtab: { userContextId: box } }, 'open-window', '' + '` +
      SIGN_IN +
      `' + '/done?shift-window-box');
     const t = await until(() => opened('/done?shift-window-box')[0], 15000).catch(() => null);
     expect(t, 'no new window with the page');
     expect(t && t.userContextId === box, 'not in the sandbox: ' + (t && t.userContextId) + ' (wanted ' + box + ')');
     expect(t && t.documentGlobal !== window, 'opened in this window, not a new one');
     s.historyAct({ gtab: { userContextId: 0 } }, 'open-window', 'javascript:void 0');
     s.historyAct({ gtab: { userContextId: 0 } }, 'open-window', 'about:config');
     await wait(800);
     expect(windows() === before + 1, 'a non-web address opened a window: ' + (windows() - before) + ' more');
     // From the page itself, through the bridge.
     s.openHistoryPage();
     history = await until(() => [...s.tabs.values()].find((x) => s.urlOf(x).includes('history.html')), 10000);
     const bh = await until(() => history.gtab.linkedBrowser.contentWindow?.wrappedJSObject?.browsingHistory, 10000);
     expect(typeof bh.openWindow === 'function', 'browsingHistory.openWindow missing');
     bh.openWindow('' + '` +
      SIGN_IN +
      `' + '/done?shift-window-page');
     const p = await until(() => opened('/done?shift-window-page')[0], 15000).catch(() => null);
     expect(p && p.userContextId === (history.gtab.userContextId || 0), 'from the page: not opened, or in the wrong sandbox');
     } finally {
     for (const t of [...opened('/done?shift-window-')]) if (t.documentGlobal !== window) t.documentGlobal.close();
     if (history && s.tabs.has(history.id)) s.askToClose([history]);
     }`,
  ],
  [
    'settings: clearing history for the last minute takes what was visited in it off (pages, sandbox tabs closed in it), and leaves what’s older',
    // (Last: it clears the last minute's history, and recently closed tabs and windows.)
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const now = Date.now();
     const recent = 'https://example.com/?cleared-recent=' + now;
     const older = 'https://example.com/?cleared-older=' + now;
     const closed = Sandboxes.closed.slice();
     const entry = (url, closedAt) => ({ url, closedAt, userContextId: 990007, private: true, tor: false });
     try {
       await PlacesUtils.history.insert({ url: recent, title: 'Cleared', visits: [{ date: new Date(now - 1000) }] });
       await PlacesUtils.history.insert({ url: older, title: 'Kept', visits: [{ date: new Date(now - 2 * 86400000) }] });
       Sandboxes.closed = [entry('https://recent-closed.example/', now - 1000), entry('https://older-closed.example/', now - 2 * 86400000)];
       const result = await Mosaic.settings.act(s, 'clear-data', { since: now - 60000, history: true });
       expect(result?.cleared === true, 'not said cleared: ' + JSON.stringify(result));
       expect(!(await PlacesUtils.history.fetch(recent)), 'a page visited in the range left');
       expect(await PlacesUtils.history.fetch(older), 'a page visited before the range cleared too');
       expect(!Sandboxes.closed.some((c) => c.url.includes('recent-closed')), 'a sandbox tab closed in the range left');
       expect(Sandboxes.closed.some((c) => c.url.includes('older-closed')), 'a sandbox tab closed before the range forgotten too');
     } finally {
       Sandboxes.closed = closed;
       await PlacesUtils.history.remove([recent, older]).catch(() => {});
     }`,
  ],
  [
    'audit: clear browsing data: says whether all of it was cleared',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const result = await Mosaic.settings.act(s, 'clear-data', { since: Date.now() - 1000, downloads: true });
     expect(result && result.cleared === true, 'not said to be cleared: ' + JSON.stringify(result));`,
  ],
  [
    "audit: history paging: a page visited twice in a day isn't listed again after 'Show more'",
    `const { History } = ChromeUtils.importESModule('chrome://mosaic/content/modules/History.sys.mjs');
     const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const stamp = 'pb-paging-' + Date.now();
     const url = 'https://example.com/?' + stamp;
     const now = Date.now();
     try {
     await PlacesUtils.history.insert({ url, title: stamp, visits: [{ date: new Date(now - 4000) }, { date: new Date(now - 2000) }] });
     const all = await History.visits({ text: stamp, limit: 10 });
     expect(all.length === 1, 'not listed once: ' + JSON.stringify(all));
     const later = await History.visits({ text: stamp, before: now - 3000, limit: 10 });
     expect(later.length === 0, 'listed again after its later visit was: ' + JSON.stringify(later));
     } finally {
     await PlacesUtils.history.remove(url).catch(() => {});
     }`,
  ],
  [
    'audit: history page: days are list items with their own lists, and a row keeps focus as the list changes',
    `const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const url = 'https://example.com/?pb-history-groups=' + Date.now();
     const other = url + '&other';
     await PlacesUtils.history.insert({ url, title: 'pb history groups', visits: [{ date: new Date() }] });
     let tab = null;
     try {
     s.runCommand('history');
     await until(() => s.urlOf(s.focusedTab()).endsWith('history.html'));
     tab = s.focusedTab();
     const doc = () => tab.gtab.linkedBrowser.contentDocument;
     const link = (href) => doc()?.querySelector('.visit .title[href="' + href + '"]');
     await until(() => link(url), 10000);
     const list = doc().getElementById('list');
     expect([...list.children].every((c) => c.getAttribute('role') === 'listitem'), 'the list has more than items in it: ' + [...list.children].map((c) => c.localName + '/' + c.getAttribute('role')).join());
     const row = link(url).closest('.visit');
     expect(row.parentElement.getAttribute('role') === 'list' && row.parentElement.previousElementSibling?.classList.contains('day'), 'a row isn’t in its day’s own list');
     link(url).focus();
     const focused = doc().activeElement;
     await PlacesUtils.history.insert({ url: other, title: 'pb other', visits: [{ date: new Date() }] });
     await until(() => link(other), 10000);
     await wait(200);
     expect(doc().activeElement === focused && focused.isConnected, 'focus lost as the list changed: ' + doc().activeElement?.outerHTML);
     } finally {
     if (tab) s.askToClose([tab]);
     await PlacesUtils.history.remove([url, other]).catch(() => {});
     }`,
  ],
  [
    'names: on the history page, a page’s title, a closed tab’s or a saved session’s name too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start; a closed window’s, among our words, runs the interface’s way',
    `${NAMES}
     const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const urls = FOUR.map((_, i) => 'https://example.com/?pb-history-names=' + i);
     let page = null;
     try {
       for (const [i, title] of FOUR.entries()) await PlacesUtils.history.insert({ url: urls[i], title, visits: [{ date: new Date() }] });
       s.runCommand('history');
       page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.endsWith('/history.html') && t.page?.window.document.readyState === 'complete'));
       const doc = page.page.window.document;
       await bothWays(doc, () => keepsNames('the pages visited', doc, '#list a.title'));
       // What’s closed and saved, its rows as the page makes them (in a place of the check’s own: the page’s lists are drawn again as they change).
       const w = page.page.window.wrappedJSObject;
       const into = (o) => w.JSON.parse(JSON.stringify(o));
       const box = doc.createElement('div');
       box.id = 'pb-names';
       doc.getElementById('list').before(box);
       const now = Date.now();
       for (const title of FOUR) box.append(w.closedRow(into({ id: 1, kind: 'tab', title, url: urls[0], tabs: 1, closedAt: now })), w.sessionRow(into({ id: 's', name: title, savedAt: now, tabs: 3, splits: 0 })));
       await bothWays(doc, async () => {
         await keepsNames('the closed tabs', doc, '#pb-names .closed .title');
         await keepsNames('the saved sessions', doc, '#pb-names .session .title');
       });
       expect(!w.closedRow(into({ id: 2, kind: 'window', title: SHORT.rtl, url: '', tabs: 4, closedAt: now })).querySelector('.title').dir, 'a closed window’s runs its own way');
     } finally {
       if (page) s.askToClose([page]);
       await PlacesUtils.history.remove(urls).catch(() => {});
     }`,
  ],
  [
    'names: on the history page, a closed window’s title among our words too long keeps its beginning whichever way it’s written and the interface runs, our words before it in sight',
    `${NAMES}
     s.runCommand('history');
     const page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.endsWith('/history.html') && t.page?.window.document.readyState === 'complete'));
     try {
       const doc = page.page.window.document;
       const w = page.page.window.wrappedJSObject;
       // (Its rows as the page makes them, in a place of the check's own.)
       const box = doc.createElement('div');
       box.id = 'pb-among';
       doc.getElementById('list').before(box);
       for (const title of [LONG.ltr, LONG.rtl]) box.append(w.closedRow(w.JSON.parse(JSON.stringify({ id: 1, kind: 'window', title, url: '', tabs: 4, closedAt: Date.now() }))));
       expect(box.querySelector('.title').textContent === 'Window: ' + LONG.ltr, 'a closed window’s title: ' + box.querySelector('.title').textContent);
       await bothWays(doc, async () => {
         for (const title of [LONG.ltr, LONG.rtl]) await keepsBeginning('a closed window', doc, '#pb-among .title', title);
       });
     } finally {
       s.askToClose([page]);
     }`,
  ],
  [
    'names: on the history page, the site beside a page’s title, or a closed tab’s, too long keeps its beginning whichever way the interface runs, a short one is beside the title; how many tabs runs the interface’s way',
    `${NAMES}
     s.runCommand('history');
     const page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.endsWith('/history.html') && t.page?.window.document.readyState === 'complete'));
     try {
       const doc = page.page.window.document;
       const w = page.page.window.wrappedJSObject;
       const into = (o) => w.JSON.parse(JSON.stringify(o));
       // (Its rows as the page makes them, in a place of the check's own.)
       const box = doc.createElement('div');
       box.id = 'pb-sites';
       doc.getElementById('list').before(box);
       const site = Array(6).fill('garden-planning-and-research').join('.') + '.example.com';
       const closed = (kind, url) => w.closedRow(into({ id: 1, kind, title: SHORT.ltr, url, tabs: 4, closedAt: Date.now() }));
       for (const url of ['https://' + site + '/', 'https://example.com/']) box.append(w.row(into({ url, title: SHORT.ltr, at: Date.now() })), closed('tab', url));
       await bothWays(doc, async () => {
         await keepsBeginning('the sites', doc, '#pb-sites .host', site, 2);
         await keepsNames('the sites', doc, '#pb-sites .host', ['example.com']);
       });
       const count = closed('window', '').querySelector('.host');
       expect(count.textContent === '4 tabs' && !count.dir, 'how many tabs runs its own way: ' + count.textContent);
     } finally {
       s.askToClose([page]);
     }`,
  ],
  [
    'history: beside a title too long for its row, a page’s site stays in sight, a short one whole and a long one its beginning, with no more room than it needs, in a narrow pane too; so do a closed window’s tabs and what a saved session has; and a title there’s room for isn’t cut for it',
    `${NAMES}
     s.runCommand('history');
     const page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.endsWith('/history.html') && t.page?.window.document.readyState === 'complete'));
     try {
       const doc = page.page.window.document;
       const w = page.page.window.wrappedJSObject;
       const into = (o) => w.JSON.parse(JSON.stringify(o));
       // (Its rows as the page makes them, in a place of the check's own.)
       const box = doc.createElement('div');
       doc.getElementById('list').before(box);
       const put = (row) => {
         box.append(row);
         return { row, title: row.querySelector('.title'), site: row.querySelector('.host'), last: row.lastElementChild };
       };
       const LONG_SITE = Array(6).fill('garden-planning-and-research').join('.') + '.example.com';
       const visit = (title, site) => put(w.row(into({ url: 'https://' + site + '/', title, at: Date.now() })));
       const closed = (kind, url) => put(w.closedRow(into({ id: 1, kind, title: LONG.ltr, url, tabs: 4, closedAt: Date.now() })));
       const long = visit(LONG.ltr, 'example.com');
       const both = visit(LONG.ltr, LONG_SITE);
       const short = visit(SHORT.ltr, 'example.com');
       const fits = visit(SHORT.ltr, 'example.com');
       const none = closed('tab', 'about:config');
       const window4 = closed('window', '');
       const session = put(w.sessionRow(into({ id: 's', name: LONG.ltr, savedAt: Date.now(), tabs: 3, splits: 0 })));
       const wide = (el) => el.getBoundingClientRect().width;
       const isCut = (el) => el.scrollWidth > el.clientWidth;
       const textOf = (el) => {
         const range = doc.createRange();
         range.selectNodeContents(el);
         return range.getBoundingClientRect().width;
       };
       const look = async (where) => {
         await bothWays(doc, (way) => {
           const about = where + ', the interface ' + way + ': ';
           for (const [what, { title, site }] of [['a page', long], ['a closed window', window4]]) {
             expect(wide(site) > 0 && !isCut(site), about + what + '’s “' + site.textContent + '” is cut, ' + Math.round(wide(site)) + ' wide');
             expect(wide(site) <= textOf(site) + 1, about + what + '’s “' + site.textContent + '” has more room than it needs: ' + Math.round(wide(site)));
             expect(wide(title) > wide(site), about + what + '’s title has less room than what’s beside it');
           }
           for (const [what, { title, site }] of [['a long site', both], ['a saved session', session]]) {
             expect(wide(site) >= 60, about + what + ' is ' + Math.round(wide(site)) + ' wide');
             expect(wide(title) > wide(site), about + what + ' has more room than the title');
           }
           expect(!wide(none.site), about + 'a closed tab with no site has room for one');
           expect(!isCut(short.title) && !isCut(short.site), about + 'a short title or its site is cut');
           for (const { row, last } of [long, both, short, none, window4, session]) {
             const [outer, end] = [row.getBoundingClientRect(), last.getBoundingClientRect()];
             expect(Math.abs((way === 'rtl' ? end.left - outer.left : outer.right - end.right) - 6) < 1, about + 'a row’s last button isn’t at its end: ' + row.textContent.slice(0, 30));
           }
         });
         // The longest title there's room for, with the site whole beside it: neither is cut.
         const room = wide(fits.title.parentElement) - [...fits.row.children].reduce((all, el) => all + (el === fits.title ? 0 : el === fits.site ? textOf(el) : wide(el)), 0) - 12 * (fits.row.children.length - 1) - 18;
         let title = '';
         fits.title.textContent = title;
         while (textOf(fits.title) < room - 20) fits.title.textContent = title += 'i';
         expect(title.length > 5 && !isCut(fits.title) && !isCut(fits.site), where + ': a title there’s room for is cut, or its site: ' + fits.title.clientWidth + ' of ' + fits.title.scrollWidth + ', ' + fits.site.clientWidth + ' of ' + fits.site.scrollWidth);
       };
       await look('a wide page');
       // (As narrow as a third of a small window.)
       page.gtab.linkedBrowser.style.maxWidth = '420px';
       await until(() => page.page.window.innerWidth === 420, 5000).catch(() => expect(false, 'the page isn’t narrow: ' + page.page.window.innerWidth));
       await look('a narrow page');
     } finally {
       s.askToClose([page]);
     }`,
  ],
];
