/**
 * @file
 * The checks of bookmarks: the star, the sidebar's panel, the bookmarks bar,
 * export and import. Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is [title, body] or [title,
 * body, { content }].
 */
const { SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    "the bookmarks bar: under the toolbar, the pages starting below it; the \"Bookmarks bar\" folder's bookmarks and folders on it (a hint with none), \"Bookmarks\" a folder at its end; a bookmark clicked opens in the tab in front, with Ctrl in a new one behind; a folder opens a menu of what's in it; those that don't fit go into a menu at its end, one of them opened from it with the middle button in a new tab behind, and right-clicked for its own menu over it (Esc, or a press on the folder's menu, putting away only that one; what's chosen in it done to that bookmark); one moved before another; the page in front added from its menu; put away in a split, and by its command (the pages moving up), and back",
    `const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const { Bookmarks } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Bookmarks.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const doc = s.shellView.frame.contentDocument;
     const bar = doc.getElementById('bookmarks-bar');
     const list = doc.getElementById('bookmarks-items');
     const buttons = () => [...list.querySelectorAll('.bm')];
     const names = () => buttons().filter((b) => !b.hidden).map((b) => b.textContent);
     const made = [];
     const add = async (o) => {
       const b = await PlacesUtils.bookmarks.insert(o);
       made.push(b.guid);
       return b;
     };
     const top = () => Math.round(s.pageArea().y);
     const tab = s.newTopTab();
     let behind = null;
     let middle = null;
     let fromLayer = null;
     try {
       expect(s.store.getSetting('bookmarksBar', true) === true, 'put away to begin with');
       await until(() => !bar.hidden, 5000).catch(() => expect(false, 'not shown'));
       expect(top() === 48 + 42 + 32, 'the pages don’t start below it: ' + top());
       const r = bar.getBoundingClientRect();
       expect(Math.round(r.top) === 90 && Math.round(r.height) === 32, 'where it is: ' + JSON.stringify([r.top, r.height]));
       // (What earlier checks left on it, aside.)
       const before = (await Bookmarks.barEntries()).items;
       for (const e of before) await PlacesUtils.bookmarks.remove(e.guid);
       await until(() => list.querySelector('.bm-hint'), 5000).catch(() => expect(false, 'no hint with nothing on it: ' + list.textContent));
       s.load(tab, '${SIGN_IN}/');
       await until(() => s.urlOf(tab).startsWith('${SIGN_IN}') && !tab.gtab.hasAttribute('busy'), 15000);
       const one = await add({ parentGuid: Bookmarks.bar, url: '${SIGN_IN}/done?bar-one', title: 'Bar one' });
       const folder = await add({ parentGuid: Bookmarks.bar, type: PlacesUtils.bookmarks.TYPE_FOLDER, title: 'Bar folder' });
       await add({ parentGuid: folder.guid, url: '${SIGN_IN}/done?bar-inside', title: 'Inside' });
       const two = await add({ parentGuid: Bookmarks.bar, url: '${SIGN_IN}/done?bar-two', title: 'Bar two' });
       await add({ parentGuid: Bookmarks.bar, url: 'javascript:void(0)', title: 'A bookmarklet' });
       await until(() => names().join() === 'Bar one,Bar folder,Bar two', 15000).catch(() => expect(false, 'what’s on it: ' + names().join()));
       const ours = await add({ parentGuid: Bookmarks.root, url: '${SIGN_IN}/done?bar-ours', title: 'Ours' });
       const other = doc.getElementById('bookmarks-other');
       await until(() => !other.hidden && other.textContent.trim() === 'Bookmarks', 5000).catch(() => expect(false, 'no "Bookmarks" folder at its end'));
       // Clicked: in the tab in front; with Ctrl, a new one behind.
       const click = (el, o = {}) => el.dispatchEvent(new doc.defaultView.MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...o }));
       s.showTab(tab);
       click(buttons()[0]);
       await until(() => s.urlOf(tab).endsWith('done?bar-one'), 10000).catch(() => expect(false, 'not opened in the tab in front: ' + s.urlOf(tab)));
       const tabs = new Set(s.tabs.keys());
       click(buttons()[2], { ctrlKey: true });
       behind = await until(() => [...s.tabs.values()].find((t) => !tabs.has(t.id)), 5000).catch(() => null);
       expect(behind && s.focusedTab() === tab, 'with Ctrl: not in a new tab behind');
       await until(() => s.urlOf(behind).endsWith('done?bar-two'), 10000).catch(() => expect(false, 'the new tab’s page: ' + s.urlOf(behind)));
       // A folder: a menu of what's in it, under it.
       click(buttons()[1]);
       await until(() => s.menu?.kind === 'bookmarks-folder', 3000).catch(() => expect(false, 'no menu for the folder: ' + s.menu?.kind));
       const menuDoc = s.menuView.frame.contentDocument;
       const inside = await until(() => [...menuDoc.querySelectorAll('.item')].find((i) => i.textContent.includes('Inside')), 3000).catch(() => null);
       expect(inside, 'the folder’s menu: ' + menuDoc.getElementById('panel')?.textContent);
       inside.click();
       await until(() => !s.menu && s.urlOf(tab).endsWith('done?bar-inside'), 10000).catch(() => expect(false, 'the folder’s bookmark not opened: ' + s.urlOf(tab)));
       click(other);
       await until(() => s.menu?.kind === 'bookmarks-folder' && [...menuDoc.querySelectorAll('.item')].some((i) => i.textContent.includes('Ours')), 3000).catch(() => expect(false, '"Bookmarks": its menu'));
       expect([...menuDoc.querySelectorAll('.item')].filter((i) => i.textContent.includes('Ours')).every((i) => i.querySelector('.label').dir === 'auto'), 'a bookmark’s name doesn’t run its own way');
       s.closeMenu();
       // Moved before another.
       s.handleBookmarksBar('move', { guid: two.guid, before: one.guid });
       await until(() => names().join() === 'Bar two,Bar one,Bar folder', 15000).catch(() => expect(false, 'not moved: ' + names().join()));
       s.handleBookmarksBar('move', { guid: one.guid, into: folder.guid });
       await until(() => names().join() === 'Bar two,Bar folder', 15000).catch(() => expect(false, 'not moved into the folder: ' + names().join()));
       // The page in front, from the bar's own menu.
       s.load(tab, '${SIGN_IN}/done?bar-added');
       await until(() => s.urlOf(tab).endsWith('done?bar-added') && !tab.gtab.hasAttribute('busy'), 10000);
       s.openBookmarksBarMenu({ x: 300, y: 100 });
       await until(() => s.menu?.kind === 'bookmarks-bar', 3000);
       s.runBookmarksBarAction('add-page');
       await until(() => buttons().length === 3, 15000).catch(() => expect(false, 'the page not added: ' + names().join()));
       const added = (await Bookmarks.barEntries()).items.find((e) => e.url?.endsWith('done?bar-added'));
       expect(added, 'not in the bar’s folder');
       made.push(added.guid);
       // More than fit: the rest in a menu at its end, nothing spilling.
       for (let i = 0; i < 40; i++) await add({ parentGuid: Bookmarks.bar, url: '${SIGN_IN}/done?bar-many-' + i, title: 'One of many ' + i });
       const more = doc.getElementById('bookmarks-more');
       // (Every one of them on the bar first, the last among those that don't fit: they come to it a few at a time when they're slow to be added, and its menu lists those it had as it was opened.)
       await until(() => !more.hidden && buttons().some((b) => b.hidden && b.textContent === 'One of many 39'), 15000).catch(() => expect(false, 'no menu for those that don’t fit: ' + buttons().length + ' on the bar, ' + buttons().filter((b) => b.hidden).length + ' of them not fitting'));
       await wait(200);
       expect(list.scrollWidth <= list.clientWidth + 1 && buttons().some((b) => !b.hidden), 'it spills: ' + list.scrollWidth + ' in ' + list.clientWidth);
       click(more);
       await until(() => s.menu?.kind === 'bookmarks-folder' && [...menuDoc.querySelectorAll('.item')].some((i) => i.textContent.includes('One of many 39')), 3000).catch(() => expect(false, 'the rest aren’t in its menu'));
       const press = (type, button) => [...menuDoc.querySelectorAll('.item')].find((i) => i.textContent.includes('One of many 39')).dispatchEvent(new menuDoc.defaultView.MouseEvent(type, { bubbles: true, cancelable: true, button, clientX: 300, clientY: 200 }));
       const open = new Set(s.tabs.keys());
       press('auxclick', 1);
       middle = await until(() => [...s.tabs.values()].find((t) => !open.has(t.id)), 5000).catch(() => null);
       expect(middle && !s.menu && s.focusedTab() === tab, 'the middle button, in its menu: not in a new tab behind');
       await until(() => s.urlOf(middle).endsWith('done?bar-many-39'), 10000).catch(() => expect(false, 'the middle button’s tab: ' + s.urlOf(middle)));
       click(more);
       await until(() => s.menu?.kind === 'bookmarks-folder' && [...menuDoc.querySelectorAll('.item')].some((i) => i.textContent.includes('One of many 39')), 3000);
       // Right-clicked: its own menu over the folder's, which stays.
       const layer = () => menuDoc.querySelector('.layer');
       const folderStays = () => s.menu?.kind === 'bookmarks-folder' && !menuDoc.getElementById('panel').hidden && [...menuDoc.querySelectorAll('#panel .item')].some((i) => i.textContent.includes('One of many 39'));
       const rightClick = async () => {
         press('contextmenu', 2);
         await until(() => folderStays() && s.menu.layer?.entry.url.endsWith('done?bar-many-39') && layer()?.querySelectorAll('.item').length > 5, 3000).catch(() => expect(false, 'right-clicked in its menu: ' + JSON.stringify([s.menu?.kind, s.menu?.layer?.entry?.url, Boolean(layer()), menuDoc.getElementById('panel').hidden])));
       };
       await rightClick();
       // Esc puts that one away, and the folder's is left.
       layer().querySelector('.item').focus();
       menuDoc.activeElement.dispatchEvent(new menuDoc.defaultView.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
       await until(() => !layer() && s.menu?.layer === null, 3000).catch(() => expect(false, 'Esc in the menu over it: ' + JSON.stringify([Boolean(layer()), s.menu?.kind, s.menu?.layer])));
       expect(folderStays(), 'Esc in the menu over it put away the folder’s too');
       // So does a press on the folder's, which opens nothing.
       await rightClick();
       const tabsBefore = s.tabs.size;
       const neighbour = [...menuDoc.querySelectorAll('#panel .item')].find((i) => i.textContent.includes('One of many 38'));
       for (const type of ['mousedown', 'mouseup', 'click']) neighbour.dispatchEvent(new menuDoc.defaultView.MouseEvent(type, { bubbles: true, cancelable: true, button: 0, detail: 1 }));
       await until(() => !layer() && s.menu?.layer === null, 3000).catch(() => expect(false, 'a press on the folder’s menu: ' + JSON.stringify([Boolean(layer()), s.menu?.kind, s.menu?.layer])));
       await wait(300);
       expect(folderStays() && s.tabs.size === tabsBefore && s.focusedTab() === tab, 'a press on the folder’s menu, with one over it, went on to open its bookmark');
       // What's chosen in it is done to the bookmark right-clicked.
       await rightClick();
       const opened = new Set(s.tabs.keys());
       [...layer().querySelectorAll('.item')][2].click(); // Open in a new tab behind
       fromLayer = await until(() => [...s.tabs.values()].find((t) => !opened.has(t.id)), 5000).catch(() => null);
       expect(fromLayer && !s.menu && s.focusedTab() === tab, 'chosen in the menu over it: not in a new tab behind');
       await until(() => s.urlOf(fromLayer).endsWith('done?bar-many-39'), 10000).catch(() => expect(false, 'chosen in the menu over it, the tab: ' + s.urlOf(fromLayer)));
       if (s.menu) s.closeMenu();
       // In a split it goes with the toolbar; and back.
       s.showTab(tab);
       s.split('row');
       await until(() => s.activeGroup().layout.isSplit && top() === 48, 5000).catch(() => expect(false, 'in a split, the pages start at ' + top()));
       s.askToClose([s.focusedTab()]);
       await until(() => !s.activeGroup().layout.isSplit && top() === 122 && !s.paneMotion && !s.toolbarMotion, 8000).catch(() => expect(false, 'out of the split, the pages start at ' + top()));
       // Put away, the pages move up; in Settings' own words; and back.
       s.runCommand('toggle-bookmarks-bar');
       await until(() => bar.hidden && top() === 90, 5000).catch(() => expect(false, 'not put away: ' + bar.hidden + ' ' + top()));
       expect(s.store.getSetting('bookmarksBar', true) === false && (await Mosaic.settings.state()).general.bookmarksBar === false, 'not kept as put away');
       const panel = document.getElementById(tab.gtab.linkedPanel);
       expect(Math.round(panel.getBoundingClientRect().top) === 90, 'the page didn’t move up: ' + panel.getBoundingClientRect().top);
       s.runCommand('toggle-bookmarks-bar');
       await until(() => !bar.hidden && top() === 122 && Math.round(panel.getBoundingClientRect().top) === 122, 5000).catch(() => expect(false, 'not back: ' + top()));
     } finally {
       s.store.setSetting('bookmarksBar', true);
       s.bookmarksBarChanged();
       if (s.menu) s.closeMenu();
       for (const guid of made.reverse()) await PlacesUtils.bookmarks.remove(guid).catch(() => {});
       s.askToClose([tab, behind, middle, fromLayer].filter((t) => t && s.tabs.has(t.id)));
     }`,
  ],
  [
    'bookmarks: Ctrl+D bookmarks the page and the star fills; the sidebar lists it, the address bar suggests it; removed, the star empties',
    `const { Bookmarks } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Bookmarks.sys.mjs');
     const url = 'https://example.com/?bookmark-check';
     s.load(s.focusedTab(), url);
     // (Loaded: bookmarked before, it's kept with its address for a title.)
     await until(() => s.urlOf(s.focusedTab()) === url && !s.focusedTab().gtab.hasAttribute('busy'), 20000);
     const star = () => s.shellView.frame.contentDocument.getElementById('bookmark');
     await until(() => star() && !star().hidden);
     expect(!star().classList.contains('on'), 'the star was filled before');
     s.runCommand('bookmark-page');
     await until(() => s.menu?.kind === 'own-dialog');
     s.closeMenu({ refocus: false });
     await until(() => star().classList.contains('on'));
     const mark = await Bookmarks.forUrl(url);
     expect(mark, 'not bookmarked');
     // In the sidebar's panel...
     s.showSidebarPanel('bookmarks');
     const doc = () => s.sidebarView.window.document;
     await until(() => [...doc().querySelectorAll('.row .name')].some((n) => n.textContent === 'Example Domain'));
     // ...and in the address bar's suggestions, first, with its star. (Once
     // the panel's out: each step of its coming out puts suggestions away.)
     await until(() => s.sidebar.progress === 1);
     s.suggest(s.shellView, 'bookmark-check', { x: 120, y: 53, width: 600, height: 32 });
     await until(() => s.suggestions?.pages?.[0]?.kind === 'bookmark');
     s.hideSuggestions();
     s.toggleSidebar();
     await Bookmarks.remove(mark.guid);
     await until(() => !star().classList.contains('on'));`,
  ],
  [
    'bookmarks: a new profile starts without Firefox’s "Mozilla Firefox" folder',
    `const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const b = PlacesUtils.bookmarks;
     const firefoxFolder = async () => (await PlacesUtils.promiseBookmarksTree(b.menuGuid))?.children?.find((c) => c.title === 'Mozilla Firefox') ?? null;
     expect(!(await firefoxFolder()), 'a new profile has Firefox’s folder');`,
  ],
  [
    "audit: bookmarks: the star twice quickly makes one bookmark; its Remove takes every bookmark of the page; the star's cache stays small",
    `const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const url = '' + '` +
      SIGN_IN +
      `' + '/?pb-star-twice';
     const count = async () => {
     let n = 0;
     await PlacesUtils.bookmarks.fetch({ url }, () => n++);
     return n;
     };
     const tab = s.newTopTab();
     try {
     s.load(tab, url);
     await until(() => s.urlOf(tab) === url, 10000);
     await Promise.all([s.bookmarkPage(tab), s.bookmarkPage(tab)]);
     const made = await count();
     expect(made === 1, 'bookmarked ' + made + ' times');
     await until(() => s.menu?.kind === 'own-dialog', 3000);
     s.closeMenu({ refocus: false });
     await PlacesUtils.bookmarks.insert({ url, title: 'again', parentGuid: PlacesUtils.bookmarks.unfiledGuid });
     await s.bookmarkPage(tab);
     await until(() => s.menu?.kind === 'own-dialog' && s.menu.run, 3000);
     await s.menu.run('remove', {}, null);
     s.closeMenu({ refocus: false });
     const left = await count();
     expect(left === 0, 'still bookmarked ' + left + ' times after the star’s Remove');
     for (let i = 0; i < 300; i++) s.bookmarkedState('https://example.com/pb-star-' + i);
     expect(s.bookmarked.size <= 200, 'the star remembers ' + s.bookmarked.size + ' addresses');
     } finally {
     const guids = [];
     await PlacesUtils.bookmarks.fetch({ url }, (b) => guids.push(b.guid));
     if (guids.length) await PlacesUtils.bookmarks.remove(guids);
     if (s.menu) s.closeMenu({ refocus: false });
     s.askToClose([tab]);
     }`,
  ],
  [
    "audit: bookmarks exported where they can't be saved: the dialog says so in our words, with the file's name, not Firefox's error",
    `const own = (k) => Object.prototype.hasOwnProperty.call(s, k);
     const had = { pick: own('pickFile'), ask: own('ask') };
     let asked = null;
     try {
     s.pickFile = async () => PathUtils.join(PathUtils.tempDir, 'pb-no-such-folder', 'deeper', 'bookmarks.html');
     s.ask = async (model) => {
     asked = model;
     return null;
     };
     await s.exportBookmarks();
     const text = String(asked?.text ?? '');
     expect(text.includes('bookmarks.html') && !/NS_ERROR|Could not|Exception/.test(text), 'the failure said: ' + text);
     } finally {
     if (!had.pick) delete s.pickFile;
     if (!had.ask) delete s.ask;
     }`,
  ],
  [
    'names: on the bookmarks bar, a bookmark’s or a folder’s too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start',
    `${NAMES}
     const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const { Bookmarks } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Bookmarks.sys.mjs');
     const doc = s.shellView.frame.contentDocument;
     const made = [];
     try {
       // (At its start: those at its end can be put away.)
       for (const [i, title] of FOUR.entries()) {
         const what = i % 2 ? { type: PlacesUtils.bookmarks.TYPE_FOLDER } : { url: 'https://example.com/?pb-names' };
         made.push((await PlacesUtils.bookmarks.insert({ parentGuid: Bookmarks.bar, index: i, title, ...what })).guid);
       }
       await bothWays(doc, () => keepsNames('the bookmarks bar', doc, '#bookmarks-items .bm-label'));
     } finally {
       for (const guid of made) await PlacesUtils.bookmarks.remove(guid);
     }`,
  ],
];
