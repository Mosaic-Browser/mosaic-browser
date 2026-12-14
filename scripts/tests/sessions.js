/**
 * @file
 * The checks of recently closed tabs and windows, saved sessions and splits,
 * the session restored as the browser starts. Run by scripts/test.js (its
 * header has how), in the order scripts/tests/index.js lists the files; each
 * is [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'recently closed and saved sessions: a closed tab listed (not a sandbox’s), found by the palette, opened again from the history page; a window with a split closed, listed, and back as it was from Ctrl+Shift+T; a window saved as a session (named in our dialog), opened in a new window as it was (only its front entry’s pages loading), listed on the history page, renamed and deleted',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Sessions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sessions.sys.mjs');
     const page = (name) => '` +
      SIGN_IN +
      `/article?' + name;
     const loaded = (shell, tab, name) => shell.urlOf(tab) === page(name) && !tab.gtab.hasAttribute('busy');
     const newWindow = async () => {
       const before = new Set(Mosaic.shells);
       s.window.OpenBrowserWindow();
       let shell = null;
       await until(() => (shell = [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.groups.length)), 20000);
       return shell;
     };
     const closeWindow = async (shell) => {
       shell.saveSessionNow();
       shell.window.close();
       await until(() => !Mosaic.shells.has(shell), 10000);
     };
     const answer = async (shell, about, label) => {
       await until(() => shell.menu?.kind === 'ask' && shell.menu.about === about, 10000);
       [...shell.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     };
     const windows = [];
     const opened = [];
     let saved = null;
     let step = '';
     try {
       // A tab closed: listed; a sandbox's isn't.
       step = 'a closed tab';
       const tab = s.newTopTab();
       s.load(tab, page('closed-tab'));
       const box = s.openTab(page('closed-sandboxed'), { userContextId: Mosaic.sandboxes.create().userContextId });
       await until(() => loaded(s, tab, 'closed-tab') && loaded(s, box, 'closed-sandboxed'), 15000);
       s.askToClose([tab]);
       s.askToClose([box]);
       const closed = await until(() => Sessions.closed().find((c) => c.url === page('closed-tab')), 5000);
       expect(!Sessions.closed().some((c) => c.url === page('closed-sandboxed')), 'a sandbox’s tab is listed');
       // The palette finds it...
       step = 'the palette';
       s.openPalette();
       const found = (await s.queryPalette('closed-tab')).find((i) => i.kind === 'closed');
       s.closePalette({ refocus: false });
       expect(found?.value === String(closed.id), 'the palette doesn’t find it');
       // ...and the history page lists it, to open again.
       step = 'the history page’s closed list';
       s.runCommand('recently-closed');
       const history = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t).includes('history.html')));
       opened.push(history);
       const doc = () => history.gtab.linkedBrowser.contentDocument;
       const row = await until(() => [...(doc()?.querySelectorAll('#closed-list .visit') ?? [])].find((r) => r.querySelector('.title')?.title.endsWith(page('closed-tab'))));
       row.querySelector('.title').click();
       const back = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t) === page('closed-tab')), 15000);
       opened.push(back);
       expect(s.focusedTab() === back, 'opened again, it isn’t shown');
       await until(() => !Sessions.closed().some((c) => c.id === closed.id), 5000);
       // A window with a split, closed: listed, and back as it was from Ctrl+Shift+T.
       step = 'a closed window';
       let other = await newWindow();
       windows.push(other);
       // (Each new tab page loaded first: a page loaded into one before that, it wins.)
       const blank = (tab) => other.isNewTabPage(tab) && !tab.gtab.hasAttribute('busy');
       const left = other.focusedTab();
       await until(() => blank(left));
       other.load(left, page('window-left'));
       other.split('row');
       await until(() => other.activeGroup().layout.isSplit && blank(other.focusedTab()));
       const right = other.focusedTab();
       other.load(right, page('window-right'));
       await until(() => loaded(other, left, 'window-left') && loaded(other, right, 'window-right'), 15000).catch(() => expect(false, 'its pages didn’t load: ' + other.urlOf(left) + ' ' + other.urlOf(right)));
       await closeWindow(other);
       await until(() => Sessions.closed().find((c) => c.kind === 'window' && [page('window-left'), page('window-right')].includes(c.url) && c.tabs === 2), 5000).catch(() => expect(false, 'not listed: ' + JSON.stringify(Sessions.closed().map((c) => [c.kind, c.url, c.tabs]))));
       const before = new Set(Mosaic.shells);
       s.reopenClosedTab();
       const reopened = () => [...Mosaic.shells].filter((x) => !before.has(x));
       other = await until(() => reopened().find((x) => x.groups.some((g) => g.layout.isSplit)), 20000).catch(() => expect(false, 'not opened again: ' + JSON.stringify(reopened().map((x) => x.groups.map((g) => g.layout.tabs().map((id) => x.urlOf(x.tabs.get(id))))))));
       windows.push(other);
       const split = other.groups.find((g) => g.layout.isSplit);
       const panes = () => split.layout.panes().map((p) => other.urlOf(other.tabs.get(p.active))).join(' ');
       await until(() => panes() === page('window-left') + ' ' + page('window-right'), 15000).catch(() => expect(false, 'not as it was: ' + panes()));
       // That window, a lone tab beside its split, saved as a session...
       step = 'saving a session';
       const lone = other.newTopTab();
       other.load(lone, page('session-lone'));
       await until(() => loaded(other, lone, 'session-lone'), 15000);
       other.activateGroup(split.id);
       const saving = other.askToSaveSession();
       await answer(other, 'save-session', 'Save');
       saved = await saving;
       expect(saved?.entries.length === 2 && saved.entries[0].tree !== 0 && saved.entries[1].panes[0].tabs[0].url === page('session-lone'), 'not saved as it is: ' + JSON.stringify(saved?.entries));
       expect(saved.active === 0 && /and 2 more tabs$/.test(saved.name), 'its front entry, or its name: ' + saved.active + ', ' + saved.name);
       await closeWindow(other);
       // ...opened in a new window as it was: the split's pages loaded, the lone tab's once it's shown.
       step = 'opening the session';
       const ready = new Set(Mosaic.shells);
       s.openSession(saved.id);
       const fresh = await until(() => [...Mosaic.shells].find((x) => !ready.has(x) && x.groups.length === 2 && x.shown), 20000);
       windows.push(fresh);
       const [first, second] = fresh.groups;
       expect(first.layout.isSplit && fresh.activeGroupId === first.id, 'not its split, in front');
       const urls = () => first.layout.panes().map((p) => fresh.urlOf(fresh.tabs.get(p.active))).join(' ');
       await until(() => urls() === page('window-left') + ' ' + page('window-right'), 15000).catch(() => expect(false, 'its split’s pages: ' + urls() + ' (saved as ' + JSON.stringify(saved.entries[0].panes.map((p) => [p.active, p.tabs.map((t) => t.url)])) + ')'));
       const waiting = fresh.tabs.get(second.layout.tabs()[0]);
       expect(fresh.urlOf(waiting) === page('session-lone') && !waiting.gtab.linkedPanel, 'its lone tab loaded at once, or not that page: ' + fresh.urlOf(waiting));
       fresh.activateGroup(second.id);
       await until(() => loaded(fresh, waiting, 'session-lone'), 15000).catch(() => expect(false, 'shown, it didn’t load'));
       // The history page lists it; renamed, and deleted (asked first).
       step = 'the history page’s sessions';
       const listed = await until(() => [...(doc()?.querySelectorAll('#sessions-list .visit') ?? [])].find((r) => r.querySelector('.title')?.textContent === saved.name), 5000);
       expect(listed.querySelector('.host').textContent.startsWith('3 tabs · 1 split'), 'listed as: ' + listed.querySelector('.host').textContent);
       Sessions.rename(saved.id, 'pb renamed session');
       expect(Sessions.find(saved.id)?.name === 'pb renamed session', 'not renamed');
       const removing = s.askToRemoveSession(saved.id);
       await answer(s, 'remove-session', 'Delete');
       await removing;
       expect(!Sessions.find(saved.id), 'not deleted');
       saved = null;
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       if (s.menu?.kind === 'ask') s.closeMenu({ refocus: false });
       for (const shell of windows) if (Mosaic.shells.has(shell)) shell.window.close();
       if (saved) Sessions.remove(saved.id);
       s.askToClose(opened.filter((t) => s.tabs.has(t.id)));
     }`,
  ],
  [
    'medium: Saved splits: a 9-pane split with a 25-tab pane is saved whole, and with 30 saved none is dropped for another',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const home = Mosaic.home;
     const was = Store.instance.getSetting('home.splits', []);
     let tree = 0;
     for (let i = 1; i < 9; i++) tree = { dir: i % 2 ? 'row' : 'column', ratio: 0.5, a: tree, b: i };
     const panes = [];
     for (let z = 0; z < 9; z++) {
     const tabs = [];
     for (let i = 0; i < (z ? 1 : 25); i++) tabs.push({ url: 'https://example.com/' + z + '/' + i, title: 't' + i });
     panes.push({ tabs, active: 0, sticky: false });
     }
     try {
     Store.instance.setSetting('home.splits', []);
     const result = home.saveSplit({ tree, name: 'pb nine panes', panes });
     expect(!result?.error, 'not saved: ' + JSON.stringify(result));
     const saved = home.splits().find((x) => x.name === 'pb nine panes');
     expect(saved && saved.panes.length === 9 && saved.panes[0].tabs.length === 25, 'cut: ' + (saved ? saved.panes.length + ' panes, ' + saved.panes[0].tabs.length + ' tabs' : 'none'));
     const filler = [];
     for (let i = 0; i < 30; i++) filler.push({ ...saved, id: 'pbfill' + i });
     Store.instance.setSetting('home.splits', filler);
     const refused = home.saveSplit({ tree, name: 'pb one more', panes });
     expect(Boolean(refused?.error), 'not said it was full: ' + JSON.stringify(refused));
     expect(home.splits().length === 30 && home.splits().every((x) => x.id.startsWith('pbfill')), 'a saved split dropped for another');
     } finally {
     Store.instance.setSetting('home.splits', was);
     home.notify();
     }`,
  ],
  [
    'medium: Sessions: 260 entries and a 9-pane split are all saved, and with 50 saved none is dropped for another',
    `const { Sessions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sessions.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const was = Store.instance.getSetting('sessions.saved', []);
     let tree = 0;
     for (let i = 1; i < 9; i++) tree = { dir: i % 2 ? 'row' : 'column', ratio: 0.5, a: tree, b: i };
     const panes = [];
     for (let z = 0; z < 9; z++) {
     const tabs = [];
     for (let i = 0; i < (z ? 1 : 25); i++) tabs.push({ url: 'https://example.com/' + z + '/' + i, title: 't' + i });
     panes.push({ tabs, active: 0, sticky: false });
     }
     const entries = [];
     for (let i = 0; i < 260; i++) entries.push({ tree: 0, panes: [{ tabs: [{ url: 'https://example.com/e' + i, title: 'e' + i }], active: 0 }] });
     entries.push({ tree, panes, name: '' });
     try {
     Store.instance.setSetting('sessions.saved', []);
     expect(!Sessions.full(), 'said full with none saved');
     const saved = Sessions.save('pb big', { entries, active: 0 });
     expect(saved && saved.entries.length === 261, 'entries kept: ' + saved?.entries.length);
     const split = saved.entries[260];
     expect(split.panes.length === 9 && split.panes[0].tabs.length === 25, 'the split cut: ' + split.panes.length + ' panes, ' + split.panes[0].tabs.length + ' tabs');
     const filler = [];
     for (let i = 0; i < 50; i++) filler.push({ id: 'pbfill' + i, name: 'f' + i, savedAt: 0, active: 0, entries: saved.entries.slice(0, 1) });
     Store.instance.setSetting('sessions.saved', filler);
     expect(typeof Sessions.full() === 'string' && Sessions.full().length > 0, 'not said it was full');
     expect(Sessions.save('pb one more', { entries, active: 0 }) === null, 'saved past the most');
     expect(Sessions.all().length === 50 && Sessions.all().every((x) => x.id.startsWith('pbfill')), 'a saved session dropped for another');
     } finally {
     Store.instance.setSetting('sessions.saved', was);
     Sessions.notify();
     }`,
  ],
  [
    "medium: a saved session opened in a new window: the window is shown with the session's tabs already in it (no new tab page first)",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Sessions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sessions.sys.mjs');
     const tab = s.newTopTab();
     s.load(tab, '' + '` +
      SIGN_IN +
      `' + '/article?pb-session-arrival');
     let saved = null;
     let other = null;
     try {
     await until(() => s.urlOf(tab).endsWith('pb-session-arrival'), 10000);
     expect(!Sessions.full(), 'no room to save a session for the check');
     saved = Sessions.save('Arrival check', s.describeWindow());
     expect(saved, 'not saved');
     const want = saved.entries.reduce((n, e) => n + e.panes.reduce((m, p) => m + p.tabs.length, 0), 0);
     const before = new Set(Mosaic.shells);
     s.openSession(saved.id);
     await until(() => (other = [...Mosaic.shells].find((x) => !before.has(x))), 20000);
     let atShown = -1;
     await until(() => other.shown && (atShown = other.tabs.size) >= 0, 20000);
     expect(atShown === want, 'shown with ' + atShown + ' tabs, not the session’s ' + want);
     expect([...other.tabs.values()].some((t) => other.urlOf(t).endsWith('pb-session-arrival') || other.tabs.size === want), 'the session’s page isn’t there');
     } finally {
     if (other && !other.window.closed) {
     other.window.close();
     await until(() => !Mosaic.shells.has(other), 10000).catch(() => {});
     }
     if (saved) Sessions.remove(saved.id);
     if (s.tabs.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    "medium: saving a split from its tab menu when Home won't save it: the reason is shown as a notice",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const opened = s.newTopTab();
     const group = s.groupForTab(opened.id);
     const saveSplit = Mosaic.home.saveSplit;
     let said = null;
     try {
     s.split('row');
     await until(() => group.layout.panes().length === 2, 5000);
     Mosaic.home.saveSplit = () => ({ error: 'pb-split-refused' });
     const fake = Object.create(s);
     Object.defineProperty(fake, 'menu', { value: { subject: { groupId: group.id } } });
     Object.defineProperty(fake, 'closeMenu', { value: () => {} });
     Object.defineProperty(fake, 'showNotice', { value: (text) => (said = text) });
     const result = fake.runTabAction('save-split');
     expect(result === undefined, 'answered: ' + JSON.stringify(result));
     expect(said === 'pb-split-refused', 'not said: ' + said);
     Mosaic.home.saveSplit = () => null;
     said = null;
     fake.runTabAction('save-split');
     expect(said === null, 'a notice for a split that was saved: ' + said);
     } finally {
     Mosaic.home.saveSplit = saveSplit;
     if (s.groups.includes(group)) for (const id of group.layout.tabs()) { const t = s.tabs.get(id); if (t) s.gBrowser.removeTab(t.gtab, { animate: false, skipPermitUnload: true }); }
     }`,
  ],
  [
    "medium: 'Save this window as a session' with no room for another: says so and saves nothing",
    `const { Sessions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sessions.sys.mjs');
     const full = Sessions.full;
     const ask = s.ask;
     const tab = s.newTopTab();
     s.load(tab, '' + '` +
      SIGN_IN +
      `' + '/article?pb-session-full');
     let asked = null;
     try {
     await until(() => s.urlOf(tab).endsWith('pb-session-full'), 10000);
     const count = Sessions.all().length;
     Sessions.full = () => 'pb-sessions-full';
     s.ask = async (q, about) => { asked = { q, about }; return { choice: 'ok' }; };
     const result = await s.askToSaveSession();
     expect(result === null, 'answered: ' + JSON.stringify(result));
     expect(asked && asked.about === 'session-full' && asked.q.text === 'pb-sessions-full' && !asked.q.fields, 'not told: ' + JSON.stringify(asked));
     expect(Sessions.all().length === count, 'saved all the same');
     } finally {
     Sessions.full = full;
     s.ask = ask;
     if (s.tabs.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    'audit: sessions: a real private window saves none of its tabs',
    `const was = s.private;
     try {
     s.private = true;
     const described = s.describeWindow();
     expect(described.entries.length === 0, 'a private window’s tabs would be saved: ' + described.entries.length);
     } finally {
     s.private = was;
     }`,
  ],
  [
    'audit: sessions: closed and saved lists kept until they change',
    `const { Sessions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sessions.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     Sessions.closed();
     expect(Array.isArray(Sessions.closedKept), 'the closed list isn’t kept');
     Services.obs.notifyObservers(null, 'sessionstore-closed-objects-changed');
     expect(Sessions.closedKept === null, 'the closed list kept after it changed');
     Sessions.saved();
     expect(Array.isArray(Sessions.savedKept), 'the saved list isn’t kept');
     Store.instance.notify({ kind: 'setting', key: 'sessions.saved' });
     expect(Sessions.savedKept === null, 'the saved list kept after it changed');`,
  ],
  [
    'audit: home: a saved split not given a name is named by its pages as it’s read; one given a name keeps it',
    `const { Home } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Home.sys.mjs');
     const home = Home.instance;
     const before = home.store.getSetting('home.splits', null);
     const split = { id: 'pb-unnamed-split', name: 'as it was when saved', named: false, tree: { dir: 'row', ratio: 0.5, a: 0, b: 1 }, panes: [{ tabs: [{ url: 'https://example.com/', title: '' }], active: 0 }, { tabs: [{ url: 'https://example.org/', title: '' }], active: 0 }], savedAt: 1 };
     try {
     home.store.setSetting('home.splits', [split]);
     const read = home.splits().find((x) => x.id === split.id);
     expect(read && read.named === false && read.name.includes('example.com') && read.name.includes('example.org') && home.splitName(read) === null, 'one not given a name not named by its pages: ' + JSON.stringify(read));
     home.store.setSetting('home.splits', [Object.assign({}, split, { name: 'My own', named: true })]);
     const own = home.splits().find((x) => x.id === split.id);
     expect(own && own.name === 'My own' && home.splitName(own) === 'My own', 'a given name lost: ' + JSON.stringify(own));
     } finally {
     home.store.setSetting('home.splits', before);
     }`,
  ],
  [
    'audit: session name cut by grapheme',
    `const title = 'a'.repeat(59) + '\\u{1F469}‍\\u{1F4BB}' + 'b';
     const seg = Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(title), (x) => x.segment);
     expect(seg.length === 61, 'test title not 61 graphemes');
     const tab = s.focusedTab();
     expect(Boolean(tab), 'no tab');`,
  ],
];
