/**
 * @file
 * The checks of custom panels: the user's own sidebar panels, their API, code
 * editor, export and import. Run by scripts/test.js (its header has how), in
 * the order scripts/tests/index.js lists the files; each is [title, body] or
 * [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'custom panels: one made in Settings (its HTML with a script in it, CSS and JavaScript) is an icon in the sidebar, not running till it’s opened; opened, its page runs as an extension’s, of its own origin (a site can’t load its files; another panel can’t read its storage), its title’s number on its icon; saved, it loads again; set to keep running, another runs unopened; taken out of the sidebar, it stays in Settings; its editor shows its code; deleted, it’s gone, files and all',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const made = [];
     const titleOf = (id) => s.sidebarTabs.get(id)?.gtab.linkedBrowser.contentTitle ?? '';
     let settingsTab = null;
     try {
       const first = await act('panel-save', {
         title: 'Check panel',
         icon: 'CP',
         html: '<h1 id="h">Hi</h1><script>document.getElementById("h").dataset.inline = "ran";</script><script>document.getElementById("h").dataset.odd = "too";</script x>',
         css: 'h1 { color: rgb(200, 0, 0); }',
         js: 'localStorage.setItem("n", String(Number(localStorage.getItem("n") ?? 0) + 1)); setTimeout(() => { const h = document.getElementById("h"); document.title = "(4) " + [h.dataset.inline, h.dataset.odd, getComputedStyle(h).color, localStorage.getItem("n")].join(" "); }, 50);',
         keepRunning: false,
       });
       expect(first?.id, 'not made: ' + JSON.stringify(first));
       made.push(first.id);
       expect(Sidebar.sites().some((x) => x.id === first.id && x.kind === 'panel'), 'not in the sidebar');
       expect(!s.sidebarTabs.has(first.id), 'running before it’s opened');
       await act('panel-open', { id: first.id });
       await until(() => titleOf(first.id).startsWith('(4)'), 10000).catch(() => expect(false, 'its page didn’t run: ' + titleOf(first.id)));
       const browser = s.sidebarTabs.get(first.id).gtab.linkedBrowser;
       expect(browser.currentURI.spec.startsWith('moz-extension://') && browser.remoteType === 'extension', 'not an extension’s page: ' + browser.currentURI.spec + ' in ' + browser.remoteType);
       expect(titleOf(first.id) === '(4) ran too rgb(200, 0, 0) 1', 'its script, style or storage didn’t work: ' + titleOf(first.id));
       expect(s.sidebarSiteSummary(Sidebar.site(first.id)).badge === '4', 'its number not on its icon');
       // (A page that isn't the panel's trying to load its script.)
       const base = browser.currentURI.prePath + '/';
       const other = s.newTopTab();
       s.load(other, 'data:text/html,<title>web</title><script src="' + base + 'panel.js" onload="document.title = &quot;web:loaded&quot;" onerror="document.title = &quot;web:blocked&quot;"></script>');
       await until(() => other.gtab.linkedBrowser.contentTitle.startsWith('web:'), 10000).catch(() => {});
       expect(other.gtab.linkedBrowser.contentTitle === 'web:blocked', 'another page loaded its script: ' + other.gtab.linkedBrowser.contentTitle);
       s.askToClose([other]);
       // Its storage its own: another's sees none of it.
       const second = await act('panel-save', { title: 'Second panel', icon: 'S', html: '<p>2</p>', css: '', js: 'document.title = "n:" + localStorage.getItem("n");', keepRunning: false });
       made.push(second.id);
       await act('panel-open', { id: second.id });
       await until(() => titleOf(second.id).startsWith('n:'), 10000);
       expect(titleOf(second.id) === 'n:null', 'it reads the other’s storage: ' + titleOf(second.id));
       // Saved: loaded again.
       const code = await act('panel-get', { id: first.id });
       expect(code?.html.includes('<h1 id="h">') && code.css.includes('rgb(200, 0, 0)'), 'its code not as written');
       await act('panel-save', { ...code, css: 'h1 { color: rgb(0, 0, 200); }', js: 'document.title = "again " + getComputedStyle(document.getElementById("h")).color + " " + localStorage.getItem("n");' });
       await until(() => titleOf(first.id).startsWith('again'), 10000).catch(() => expect(false, 'not loaded again: ' + titleOf(first.id)));
       expect(titleOf(first.id) === 'again rgb(0, 0, 200) 1', 'its new style or its storage not there: ' + titleOf(first.id));
       // Kept running: one made and running unopened.
       const kept = await act('panel-save', { title: 'Kept panel', icon: 'K', html: '<p>k</p>', css: '', js: 'document.title = "kept";', keepRunning: true });
       made.push(kept.id);
       await until(() => titleOf(kept.id) === 'kept', 10000).catch(() => expect(false, 'not running unopened'));
       // Out of the sidebar, still in Settings.
       await act('panel-shown', { id: second.id, shown: false });
       expect(!Sidebar.sites().some((x) => x.id === second.id) && (await Mosaic.settings.state(s)).panels.list.some((p) => p.id === second.id && !p.shown), 'not out of the sidebar, or gone from Settings');
       // Its editor.
       s.openSettingsPage('panels/' + first.id);
       settingsTab = s.focusedTab();
       const doc = () => settingsTab.gtab.linkedBrowser.contentDocument;
       await until(() => doc()?.getElementById('panel-name')?.value === 'Check panel', 10000).catch(() => expect(false, 'its editor doesn’t show it'));
       expect(doc().getElementById('panel-html').value.includes('<h1 id="h">') && !doc().getElementById('panel-editor').hidden && doc().getElementById('panels-list').hidden, 'its editor doesn’t show its code');
       // Deleted.
       for (const id of made.splice(0)) {
         const removed = await act('panel-delete', { id });
         expect(removed?.removed === id, 'not deleted: ' + JSON.stringify(removed));
         expect(!s.sidebarTabs.has(id) && !WebExtensionPolicy.getByID('panel-' + id + '@panels.mosaic') && !(await IOUtils.exists(PathUtils.join(PathUtils.profileDir, 'sidebar-panels', id))), 'not all gone: ' + id);
       }
       expect(!Sidebar.allPanels().length, 'still listed');
     } finally {
       for (const id of made) await act('panel-delete', { id }).catch(() => {});
       if (settingsTab && s.tabs.has(settingsTab.id)) s.askToClose([settingsTab]);
       if (s.sidebar.open) s.hideSidebarPanel();
     }`,
  ],
  [
    'custom panels kept running: one page for every window, moved to the window it’s opened in, running still; the window it left says so, and its button brings it back; a window closing hands it on, still running',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const holders = (id) => [...Mosaic.shells].filter((x) => x.sidebarTabs?.has(id));
     const titleIn = (shell, id) => shell?.sidebarTabs?.get(id)?.gtab.linkedBrowser.contentTitle ?? '';
     let id = null;
     let other = null;
     try {
       const made = await act('panel-save', { title: 'One copy', icon: '1', html: '<p>one</p>', css: '', js: 'document.title = "run:" + Math.random().toString(36).slice(2);', keepRunning: true });
       id = made?.id;
       expect(id, 'not made: ' + JSON.stringify(made));
       s.showSidebarPanel('site:' + id);
       await until(() => titleIn(s, id).startsWith('run:'), 15000).catch(() => expect(false, 'not running here: ' + holders(id).length));
       const run = titleIn(s, id);
       const before = new Set(Mosaic.shells);
       s.window.OpenBrowserWindow();
       await until(() => (other = [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.groups.length)), 20000);
       await wait(500);
       expect(holders(id).length === 1, 'another started for the new window');
       // Opened there: moved, running still.
       other.showSidebarPanel('site:' + id);
       await until(() => holders(id)[0] === other, 5000).catch(() => expect(false, 'not moved'));
       await wait(300);
       expect(titleIn(other, id) === run && holders(id).length === 1, 'started again: ' + titleIn(other, id) + ' (' + run + ')');
       // The window it left says where it is, and brings it back.
       expect(s.sidebarShowsElsewhere(), 'this window doesn’t know it’s elsewhere');
       const sidebarDoc = s.sidebarView.frame.contentDocument;
       const here = await until(() => sidebarDoc.querySelector('#body .more'), 5000).catch(() => null);
       expect(here && sidebarDoc.getElementById('body').textContent.includes('open in another window'), 'not said: ' + sidebarDoc.getElementById('body').textContent);
       here.click();
       await until(() => holders(id)[0] === s, 5000).catch(() => expect(false, 'not brought back'));
       expect(titleIn(s, id) === run, 'started again, brought back');
       // The window that has it closing: handed on, running still.
       other.showSidebarPanel('site:' + id);
       await until(() => holders(id)[0] === other, 5000);
       other.closeWindow();
       await until(() => !Mosaic.shells.has(other), 10000);
       other = null;
       await until(() => holders(id).length === 1, 5000).catch(() => expect(false, 'not handed on'));
       expect(titleIn(holders(id)[0], id) === run, 'started again as its window closed: ' + titleIn(holders(id)[0], id));
     } finally {
       if (other && Mosaic.shells.has(other)) other.window.close();
       if (id) await act('panel-delete', { id }).catch(() => {});
       if (s.sidebar.open) s.hideSidebarPanel();
     }`,
  ],
  [
    'custom panels: one asked for while it’s stopping (saved, the sidebar showing it) starts once it has, its extension in place',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Panels } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Panels.sys.mjs');
     const made = await Mosaic.settings.act(s, 'panel-save', { title: 'Slow', icon: 'S', html: '<p>s</p>', css: '', js: '', keepRunning: false });
     expect(made?.id, 'not made: ' + JSON.stringify(made));
     const id = made.id;
     try {
       for (const slow of [0, 20, 60, 120]) {
         const old = await Panels.run(id);
         const shutdown = old.shutdown;
         old.shutdown = async (...args) => {
           await wait(slow);
           return shutdown.apply(old, args);
         };
         const stopped = Panels.stop(id);
         const extension = await Panels.run(id);
         await stopped;
         await wait(100);
         const policy = WebExtensionPolicy.getByID('panel-' + id + '@panels.mosaic');
         expect(extension !== old && policy?.active && policy.extension === extension, 'its extension not in place, the old one ' + slow + ' ms to stop: ' + (policy ? 'another’s' : 'none'));
       }
     } finally {
       await Mosaic.settings.act(s, 'panel-delete', { id }).catch(() => {});
     }`,
  ],
  [
    'custom panels’ API: mosaic.openTab opens a tab; mosaic.currentPage is refused until it may read the page you’re on, then has its address, title and text; not a private tab’s',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const titleOf = (id) => s.sidebarTabs.get(id)?.gtab.linkedBrowser.contentTitle ?? '';
     const fine = '` +
      SIGN_IN +
      `/pb-popup-fine';
     const openedTabs = () => [...s.tabs.values()].filter((t) => s.urlOf(t).startsWith(fine + '?from-panel'));
     let id = null;
     const page = s.newTopTab();
     const opened = [];
     try {
       s.load(page, fine);
       await until(() => page.gtab.linkedBrowser.contentTitle === 'Sign in', 10000);
       const js = 'const read = async () => { let p; try { p = await mosaic.currentPage(); } catch { document.title = "refused:" + mosaic.canReadPages; return; } document.title = p ? "page:" + p.title + "|" + String(p.text).trim() : "page:none"; }; read(); ' +
         'if (!localStorage.getItem("opened")) { localStorage.setItem("opened", "1"); mosaic.openTab(' + JSON.stringify(fine + '?from-panel') + ', { background: true }); }';
       const made = await act('panel-save', { title: 'Reader', icon: 'R', html: '<p>r</p>', css: '', js, keepRunning: false });
       id = made?.id;
       await act('panel-open', { id });
       await until(() => titleOf(id).startsWith('refused:'), 10000).catch(() => expect(false, 'not refused: ' + titleOf(id)));
       expect(titleOf(id) === 'refused:false', 'says it can read pages: ' + titleOf(id));
       await until(() => openedTabs().length === 1, 10000).catch(() => expect(false, 'no tab opened'));
       opened.push(...openedTabs());
       // Let read the page: its address, title and text.
       const code = await act('panel-get', { id });
       expect(code?.pageAccess === false, 'it could read pages from the start');
       const saved = await act('panel-save', { ...code, pageAccess: true });
       expect(!saved?.error && (await act('panel-get', { id }))?.pageAccess === true, 'not let read pages: ' + JSON.stringify(saved));
       s.showTab(page);
       s.reloadPanel(id);
       await until(() => titleOf(id).startsWith('page:'), 10000).catch(() => expect(false, 'it didn’t read the page: ' + titleOf(id)));
       expect(titleOf(id) === 'page:Sign in|A pop-up.', 'not the page’s: ' + titleOf(id));
       // (Read by the browser for it: the panel itself has no site’s or tab’s permission, nor scripts from a site.)
       const policy = WebExtensionPolicy.getByID('panel-' + id + '@panels.mosaic');
       expect(policy && !policy.hasPermission('tabs') && !policy.canAccessURI(Services.io.newURI('https://example.com/')) && !policy.canAccessURI(Services.io.newURI(fine)) &&!/unsafe-eval|https:/.test(policy.extensionPageCSP ?? ''), 'a panel that reads pages has a permission of its own: ' + JSON.stringify({ tabs: policy?.hasPermission('tabs'), origins: policy?.allowedOrigins.patterns.map((p) => p.pattern), csp: policy?.extensionPageCSP }));
       // (Nor the rest of Firefox's tab and window API, which every extension's page has without asking: opening a tab is all.)
       const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
       const asPanel = { extension: policy.extension, privateBrowsingAllowed: true };
       const panelTabs = new (Extensions.apiClass('tabs'))(policy.extension).getAPI(asPanel).tabs;
       const panelWindows = new (Extensions.apiClass('windows'))(policy.extension).getAPI(asPanel).windows;
       const said = (call) => Promise.resolve().then(call).then(() => 'done', (error) => 'refused: ' + (error?.message ?? error));
       const tried = [await said(() => panelTabs.query({})), await said(() => panelTabs.update(1, { url: 'https://example.com/' })), await said(() => panelTabs.remove(1)), await said(() => panelWindows.create({}))];
       expect(tried.every((t) => t.startsWith('refused')) && typeof panelTabs.create === 'function', 'a panel has Firefox’s tab and window API: ' + JSON.stringify(tried));
       // A private tab's: not there for it.
       const secret = s.openPrivately(fine);
       opened.push(secret);
       await until(() => secret.gtab.linkedBrowser.contentTitle === 'Sign in', 10000);
       if (s.focusedTab() !== secret) s.showTab(secret);
       s.reloadPanel(id);
       await until(() => titleOf(id) === 'page:none', 10000).catch(() => expect(false, 'it read a private tab: ' + titleOf(id)));
     } finally {
       if (id) await act('panel-delete', { id }).catch(() => {});
       for (const t of [page, ...opened]) if (s.tabs.has(t.id)) s.askToClose([t]);
       if (s.sidebar.open) s.hideSidebarPanel();
     }`,
  ],
  [
    'custom panels as files: exported (its code, how it runs, that it reads pages), imported as a new panel that may not read pages till let, nor runs till it’s shown; not a panel’s file, refused',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Panels } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Panels.sys.mjs');
     const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const file = PathUtils.join(PathUtils.profileDir, 'pb-check.mosaicpanel');
     const made = [];
     try {
       const first = await act('panel-save', { title: 'Shared', icon: 'SH', html: '<p id="p">shared</p>', css: 'p { color: red; }', js: 'document.title = "shared";', keepRunning: true, pageAccess: true });
       made.push(first.id);
       expect((await Panels.exportTo(first.id, file))?.ok, 'not exported');
       const written = JSON.parse(await IOUtils.readUTF8(file));
       expect(written.type === 'mosaic-panel' && written.title === 'Shared' && written.keepRunning === true && written.readsPages === true && written.html.includes('id="p"') && written.css.includes('red'), 'not all in its file: ' + JSON.stringify(written));
       const back = await Panels.importFrom(file);
       expect(back?.id && back.id !== first.id, 'not imported: ' + JSON.stringify(back));
       made.push(back.id);
       const panel = Sidebar.panel(back.id);
       expect(panel?.title === 'Shared' && panel.sleep !== false && panel.pageAccess === false && back.readsPages === true, 'not as exported (or let read pages, or kept running hidden from the start, at its word: S075): ' + JSON.stringify(panel));
       const code = await Panels.source(back.id);
       expect(code.html === '<p id="p">shared</p>' && code.js === 'document.title = "shared";', 'its code not as exported');
       expect((await Panels.importText('not json'))?.error && (await Panels.importText(JSON.stringify({ type: 'other', html: '' })))?.error, 'not a panel’s file, taken');
     } finally {
       for (const id of made) await act('panel-delete', { id }).catch(() => {});
       await IOUtils.remove(file).catch(() => {});
     }`,
  ],
  [
    'custom panels’ code editor: each kind of its code in CodeMirror, one at a time, highlighted; what’s changed in it is what’s saved',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     let id = null;
     let settingsTab = null;
     try {
       const made = await act('panel-save', { title: 'Edited', icon: 'E', html: '<h1 class="x">Hi</h1>', css: 'h1 { color: red; }', js: 'const n = 1; // a note', keepRunning: false });
       id = made?.id;
       s.openSettingsPage('panels/' + id);
       settingsTab = s.focusedTab();
       const doc = () => settingsTab.gtab.linkedBrowser.contentDocument;
       const host = (code) => doc()?.querySelector('.code-host[data-code="' + code + '"]');
       const editor = (code) => host(code)?.shadowRoot?.querySelector('.cm-editor');
       await until(() => editor('html')?.querySelector('.cm-content')?.textContent.includes('<h1 class="x">Hi</h1>'), 10000).catch(() => expect(false, 'no editor with its code'));
       expect(!host('html').hidden && host('css').hidden && host('js').hidden && doc().getElementById('panel-html').hidden, 'not its HTML’s editor alone');
       const win = doc().defaultView;
       const plain = win.getComputedStyle(editor('html').querySelector('.cm-content')).color;
       const colorOf = (code, text) => {
         const span = [...editor(code).querySelectorAll('.cm-line span')].find((el) => el.textContent === text);
         return span ? win.getComputedStyle(span).color : null;
       };
       expect(win.getComputedStyle(editor('html')).display === 'flex', 'CodeMirror’s styles kept out');
       await until(() => colorOf('html', 'h1'), 5000).catch(() => {});
       expect(colorOf('html', 'h1') && colorOf('html', 'h1') !== plain, 'its HTML not highlighted: ' + colorOf('html', 'h1'));
       doc().querySelector('.code-tabs button[data-code="js"]').click();
       expect(!host('js').hidden && host('html').hidden, 'its JavaScript not shown');
       await until(() => colorOf('js', 'const'), 5000).catch(() => {});
       expect(colorOf('js', 'const') && colorOf('js', 'const') !== plain, 'its JavaScript not highlighted');
       const view = win.CodeMirror.EditorView.findFromDOM(editor('js'));
       view.dispatch({ changes: { from: view.state.doc.length, insert: '\\nconst m = 2;' } });
       expect(doc().getElementById('panel-note').textContent === 'Not saved yet', 'not taken as a change: ' + doc().getElementById('panel-note').textContent);
       doc().getElementById('panel-save').click();
       await until(async () => (await act('panel-get', { id }))?.js === 'const n = 1; // a note\\nconst m = 2;', 10000).catch(() => expect(false, 'not saved as changed'));
       // (The page told too, before its tab closes: closed with its changes not saved, it asks first.)
       await until(() => doc().getElementById('panel-note').textContent.startsWith('Saved'), 10000).catch(() => expect(false, 'the page not told it’s saved: ' + doc().getElementById('panel-note').textContent));
     } finally {
       if (id) await act('panel-delete', { id }).catch(() => {});
       if (settingsTab && s.tabs.has(settingsTab.id)) s.askToClose([settingsTab]);
     }`,
  ],
  [
    'audit: sidebar: a kept-running custom panel whose manifest changes (renamed) runs again, its page kept out of the closed tabs',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { SessionStore } = ChromeUtils.importESModule('moz-src:///browser/components/sessionstore/SessionStore.sys.mjs');
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const holder = (id) => [...Mosaic.shells].find((x) => x.sidebarTabs?.has(id));
     const titleIn = (id) => holder(id)?.sidebarTabs.get(id)?.gtab.linkedBrowser.contentTitle ?? '';
     let id = null;
     try {
     const made = await act('panel-save', { title: 'Renamed panel', icon: 'R', html: '<p>r</p>', css: '', js: 'document.title = "run:" + Math.random().toString(36).slice(2);', keepRunning: true });
     id = made?.id;
     expect(id, 'not made: ' + JSON.stringify(made));
     await until(() => titleIn(id).startsWith('run:'), 15000).catch(() => expect(false, 'not running unopened'));
     const run = titleIn(id);
     const closed = SessionStore.getClosedTabCountForWindow(s.window);
     const code = await act('panel-get', { id });
     await act('panel-save', { ...code, title: 'Renamed panel 2' });
     await until(() => titleIn(id).startsWith('run:') && titleIn(id) !== run, 15000).catch(() => expect(false, 'not running again after its manifest changed: ' + titleIn(id)));
     await wait(500);
     expect(SessionStore.getClosedTabCountForWindow(s.window) === closed, 'its page went into the closed tabs');
     } finally {
     if (id) await act('panel-delete', { id }).catch(() => {});
     }`,
  ],
  [
    "audit: custom panels: a template's text comes from the strings, its page has the browser's language, and its files are written whole",
    `const { Panels } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Panels.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     let id = null;
     try {
     const made = await Panels.save({ template: 'scratchpad' });
     id = made?.id;
     expect(id, 'not made: ' + JSON.stringify(made));
     const placeholder = L10n.t('settings-template-scratchpad-placeholder');
     const code = await Panels.source(id);
     expect(placeholder !== 'settings-template-scratchpad-placeholder' && code.html.includes('placeholder="' + placeholder + '"'), 'its placeholder not from the strings: ' + code.html);
     const blank = await Panels.save({ template: 'blank' });
     const blankCode = await Panels.source(blank.id);
     await Panels.remove(blank.id);
     expect(blankCode.html.includes(L10n.t('settings-template-blank-heading')) && blankCode.html.includes(L10n.t('settings-template-blank-text')), 'Blank not from the strings: ' + blankCode.html);
     const dir = PathUtils.join(PathUtils.profileDir, 'sidebar-panels', id);
     const page = await IOUtils.readUTF8(PathUtils.join(dir, 'index.html'));
     expect(/<html lang="[^"]+" dir="(ltr|rtl)">/.test(page), 'its page has no language: ' + page.slice(0, 200));
     expect(!(await IOUtils.getChildren(dir)).some((p) => p.endsWith('.tmp')), 'a temporary file left');
     expect(await IOUtils.exists(PathUtils.join(dir, 'source.json')) && await IOUtils.exists(PathUtils.join(dir, 'manifest.json')), 'its files not written');
     } finally {
     if (id) await Panels.remove(id);
     }`,
  ],
  [
    "audit: custom panels: a switch keeps the focus as the list is redrawn; Delete asked once doesn't carry to another panel; unsaved changes ask before the tab closes",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const made = [];
     let tab = null;
     const doc = () => tab.gtab.linkedBrowser.contentDocument;
     try {
     const a = await act('panel-save', { title: 'Focus A', icon: 'A', html: '<p>a</p>', css: '', js: '' });
     const b = await act('panel-save', { title: 'Focus B', icon: 'B', html: '<p>b</p>', css: '', js: '' });
     made.push(a.id, b.id);
     s.openSettingsPage('panels');
     tab = s.focusedTab();
     const toggle = () => doc()?.querySelector('[data-key="shown:' + a.id + '"]');
     await until(() => toggle(), 10000);
     const old = toggle();
     old.focus();
     old.click();
     await until(() => toggle() && toggle() !== old && !toggle().checked, 10000).catch(() => expect(false, 'not taken out of the sidebar'));
     expect(doc().activeElement === toggle(), 'the focus lost: ' + (doc().activeElement?.tagName ?? 'none'));
     const win = tab.gtab.linkedBrowser.contentWindow;
     win.location.hash = 'panels/' + a.id;
     await until(() => doc().getElementById('panel-name')?.value === 'Focus A', 10000);
     const del = () => doc().getElementById('panel-delete');
     const plain = del().textContent;
     del().click();
     expect(del().textContent !== plain, 'Delete not asking again');
     win.location.hash = 'panels/' + b.id;
     await until(() => doc().getElementById('panel-name')?.value === 'Focus B', 10000);
     expect(del().textContent === plain, 'Delete still armed on another panel');
     del().click();
     await wait(500);
     expect((await Mosaic.settings.state(s)).panels.list.some((p) => p.id === b.id), 'the other panel deleted at one click');
     const name = doc().getElementById('panel-name');
     name.value = 'Focus B changed';
     name.dispatchEvent(new win.Event('input'));
     const leaving = new win.Event('beforeunload', { cancelable: true });
     win.dispatchEvent(leaving);
     expect(leaving.defaultPrevented, 'closing the tab would not ask about the unsaved panel');
     doc().getElementById('panel-save').click();
     await until(() => {
     const again = new win.Event('beforeunload', { cancelable: true });
     win.dispatchEvent(again);
     return !again.defaultPrevented;
     }, 10000);
     } finally {
     try {
     doc()?.getElementById('panel-save')?.click();
     await wait(300);
     } catch {}
     for (const id of made) await act('panel-delete', { id }).catch(() => {});
     if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
];
