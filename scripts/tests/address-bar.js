/**
 * @file
 * The checks of the address bar: typing, suggestions, address completion,
 * search engines, how an address is shown. Run by scripts/test.js (its header
 * has how), in the order scripts/tests/index.js lists the files; each is
 * [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    'the address bar completes what’s typed: the site visited most (or bookmarked) that starts so, filled in after the caret and selected, Enter going there; a page of it once a "/" is typed, up to its next "/"; not what’s deleted to, nor a search, nor with it turned off in Settings',
    `const { History } = ChromeUtils.importESModule('chrome://mosaic/content/modules/History.sys.mjs');
     const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const page = 'https://www.pb-complete.example/docs/guide/start.html';
     const mark = await PlacesUtils.bookmarks.insert({ parentGuid: PlacesUtils.bookmarks.unfiledGuid, url: page, title: 'Completed' });
     const load = s.load;
     const tab = s.newTopTab({ userContextId: 0 });
     const doc = s.shellView.frame.contentDocument;
     const address = doc.getElementById('address');
     const type = (text, inputType = 'insertText') => {
       address.value = text;
       address.setSelectionRange(text.length, text.length);
       address.dispatchEvent(new doc.defaultView.InputEvent('input', { inputType, bubbles: true }));
     };
     try {
       // What it's completed with.
       const site = await History.completion('pb-comp');
       expect(site?.value === 'pb-complete.example/' && site.url === 'https://www.pb-complete.example/', 'a site: ' + JSON.stringify(site));
       expect((await History.completion('PB-Comp'))?.value === 'PB-Complete.example/', 'not as typed: ' + JSON.stringify(await History.completion('PB-Comp')));
       expect((await History.completion('www.pb-c'))?.value === 'www.pb-complete.example/', 'with www. typed: ' + JSON.stringify(await History.completion('www.pb-c')));
       const folder = await History.completion('pb-complete.example/do');
       expect(folder?.value === 'pb-complete.example/docs/' && folder.url === 'https://www.pb-complete.example/docs/', 'a page of it, to its next "/": ' + JSON.stringify(folder));
       const whole = await History.completion('pb-complete.example/docs/guide/st');
       expect(whole?.value === 'pb-complete.example/docs/guide/start.html' && whole.url === page, 'a page’s whole address: ' + JSON.stringify(whole));
       for (const not of ['pb comp', 'https://pb-comp', 'pb-nothing-like-it', 'me@pb-comp', 'pb-complete.example/docs/guide/start.html']) expect((await History.completion(not)) === null, 'completed: ' + not + ' -> ' + JSON.stringify(await History.completion(not)));
       // In the address bar: filled in after the caret, selected.
       s.showTab(tab);
       s.focusAddress();
       await until(() => s.addressHasKeyboard(), 5000);
       type('pb-comp');
       await until(() => address.value === 'pb-complete.example/', 5000).catch(() => expect(false, 'not filled in: ' + address.value));
       expect(address.selectionStart === 7 && address.selectionEnd === address.value.length, 'the rest isn’t selected: ' + address.selectionStart + '-' + address.selectionEnd);
       await until(() => s.suggestions?.items?.[0]?.text === 'https://www.pb-complete.example/', 3000).catch(() => expect(false, 'the first suggestion isn’t going there: ' + JSON.stringify(s.suggestions?.items?.[0])));
       // The next letter typed over it: at once, from the one before.
       type('pb-compl');
       expect(address.value === 'pb-complete.example/' && address.selectionStart === 8, 'not kept as the next letter’s typed: ' + address.value + ' ' + address.selectionStart);
       // Enter: where the completion goes.
       let went = null;
       s.load = (t, url) => (went = url);
       doc.getElementById('address').form.requestSubmit();
       await until(() => went, 3000).catch(() => {});
       expect(went === 'https://www.pb-complete.example/', 'Enter went to ' + went);
       s.load = load;
       // Deleted to: nothing filled in.
       s.focusAddress();
       await until(() => s.addressHasKeyboard(), 5000);
       type('pb-comp', 'deleteContentBackward');
       await wait(600);
       expect(address.value === 'pb-comp', 'filled in as it’s deleted: ' + address.value);
       // Turned off.
       s.store.setSetting('addressCompletion', false);
       type('pb-compl');
       await wait(600);
       expect(address.value === 'pb-compl', 'filled in though turned off: ' + address.value);
       expect((await Mosaic.settings.state?.())?.general?.completion === false || s.store.getSetting('addressCompletion', true) === false, 'the setting isn’t off');
     } finally {
       s.load = load;
       s.store.setSetting('addressCompletion', true);
       address.value = '';
       address.dispatchEvent(new doc.defaultView.InputEvent('input', { inputType: 'deleteContentBackward', bubbles: true }));
       await PlacesUtils.bookmarks.remove(mark.guid).catch(() => {});
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'the address bar, the window gone behind another (Win+D) and back: what’s typed, the caret and the selection stay as they were, never hidden, and it’s still typed in; leaving it for another part of the window still hands it back to the page’s address',
    `const doc = s.shellView.frame.contentDocument;
     const win = doc.defaultView;
     const address = doc.getElementById('address');
     const form = doc.getElementById('address-form');
     // (Firefox blurs the field as the window loses the keyboard to another app,
     // and focuses it again as the window comes back: the window's document
     // has no keyboard meanwhile.)
     const top = Cu.waiveXrays(document);
     const tab = s.newTopTab();
     try {
       s.focusAddress();
       await until(() => doc.activeElement === address, 5000);
       await wait(300);
       address.value = 'hello world';
       address.dispatchEvent(new win.InputEvent('input', { inputType: 'insertText', data: 'd', bubbles: true }));
       address.setSelectionRange(5, 5);
       top.hasFocus = () => false;
       address.dispatchEvent(new win.FocusEvent('blur'));
       delete top.hasFocus;
       expect(address.value === 'hello world' && address.selectionStart === 5 && address.selectionEnd === 5, 'changed as the window left: "' + address.value + '" ' + address.selectionStart + '-' + address.selectionEnd);
       win.dispatchEvent(new win.FocusEvent('focus'));
       address.dispatchEvent(new win.FocusEvent('focus'));
       await wait(250);
       expect(address.selectionStart === 5 && address.selectionEnd === 5 && !form.classList.contains('restoring'), 'not as it was when the window came back: ' + address.selectionStart + '-' + address.selectionEnd + ' ' + form.className);
       // Left for another part of the window: as before.
       address.dispatchEvent(new win.FocusEvent('blur'));
       expect(address.selectionStart === 0 && address.selectionEnd === 0, 'leaving it no longer as it was');
     } finally {
       delete top.hasFocus;
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'audit: a tab not loaded yet shows no lock',
    `const tab = s.openTab('https://example.com/', { lazyTitle: 'Example' });
     try {
     expect(s.securityOfTab(tab) !== 'secure', 'a lock for a page not loaded: ' + s.securityOfTab(tab));
     } finally {
     s.askToClose([tab]);
     }`,
  ],
  [
    "audit: search: Brave Search as Firefox's default searches for the words typed, not %s",
    `const { Engines } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Engines.sys.mjs');
     const { SearchService } = ChromeUtils.importESModule('moz-src:///toolkit/components/search/SearchService.sys.mjs');
     const was = Engines.current().id;
     try {
     Engines.choose('brave');
     await until(async () => (await SearchService.getDefault())?.name === 'Brave Search', 10000).catch(() => expect(false, 'Brave Search not made Firefox default'));
     const engine = SearchService.getEngineByName('Brave Search');
     const search = engine.getSubmission('mosaic').uri.spec;
     expect(search === 'https://search.brave.com/search?q=mosaic', 'searches go to: ' + search);
     const suggest = engine.getSubmission('mosaic', 'application/x-suggestions+json')?.uri.spec;
     expect(suggest === 'https://search.brave.com/api/suggest?q=mosaic', 'suggestions asked of: ' + suggest);
     } finally {
     Engines.choose(was);
     }`,
  ],
  [
    'audit: typed addresses: an e-mail address and file names are searched for, mailto: and Windows paths open as such, sites in any script and .test hosts go to the site',
    `const { normalizeInput } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/url.sys.mjs');
     const BS = String.fromCharCode(92);
     const go = (x) => normalizeInput(x);
     for (const x of ['john@example.com', 'node.js', 'index.html', 'package.json', 'file.tar.gz']) expect(go(x).isSearch, x + ' went to ' + go(x).url);
     expect(go('mailto:john@example.com').url === 'mailto:john@example.com', 'mailto: went to ' + go('mailto:john@example.com').url);
     expect(go('example.com').url === 'https://example.com' && go('example.com/@user').url === 'https://example.com/@user', 'a site was searched for: ' + go('example.com').url);
     expect(!go('пример.рф').isSearch && !go('例子.中国').isSearch, 'an address in another script was searched for: ' + go('пример.рф').url);
     expect(!go('smoke.test').isSearch && !go('localhost:3000').isSearch, 'a local host was searched for');
     const path = 'C:' + BS + 'Windows' + BS + 'win.ini';
     if (Services.appinfo.OS === 'WINNT') expect(go(path).url === 'file:///C:/Windows/win.ini', 'a Windows path went to ' + go(path).url);`,
  ],
  [
    'audit: address bar: one word typed letter by letter searches history once, after typing pauses',
    `const { History } = ChromeUtils.importESModule('chrome://mosaic/content/modules/History.sys.mjs');
     const search = History.search;
     let calls = 0;
     try {
     History.search = (...args) => {
     calls++;
     return search.apply(History, args);
     };
     const rect = { x: 10, y: 10, width: 300, height: 30 };
     for (const text of ['m', 'mo', 'moz', 'mozi', 'mozil', 'mozill', 'mozilla']) s.suggest(s.shellView, text, rect);
     await wait(700);
     expect(calls === 1, 'history searched ' + calls + ' times for one word typed');
     } finally {
     History.search = search;
     s.hideSuggestions({ instant: true });
     }`,
  ],
  [
    "audit: address bar: what's entered stays while its page loads, not the old page's address",
    `const d = s.shellView.frame.contentDocument;
     const address = d.getElementById('address');
     const tab = s.newTopTab();
     try {
     s.load(tab, '' + '` +
      SIGN_IN +
      `' + '/');
     await until(() => s.urlOf(tab).startsWith('' + '` +
      SIGN_IN +
      `' + '') && !tab.gtab.hasAttribute('busy'), 10000);
     await wait(300);
     const old = s.urlOf(tab);
     address.focus();
     address.value = '10.255.255.1/pb-pending';
     address.dispatchEvent(new d.defaultView.Event('input'));
     d.getElementById('address-form').requestSubmit();
     const seen = [];
     for (let i = 0; i < 30; i++) {
     await wait(50);
     seen.push(address.value);
     }
     expect(!seen.includes(old), 'the old page’s address came back: ' + seen.join(' | '));
     expect(address.value.includes('10.255.255.1'), 'what was entered is gone: ' + address.value);
     } finally {
     s.askToClose([tab]);
     }`,
  ],
  [
    "audit: the address bar is a combobox (collapsed with no suggestions) and the reload button's name follows its hint",
    `const doc = s.shellView.frame.contentDocument;
     const address = doc.getElementById('address');
     expect(address.getAttribute('role') === 'combobox' && address.getAttribute('aria-autocomplete') === 'list' && address.getAttribute('aria-haspopup') === 'listbox', 'the address bar isn’t a combobox: ' + address.getAttribute('role'));
     expect(address.getAttribute('aria-expanded') === 'false', 'expanded with no suggestions: ' + address.getAttribute('aria-expanded'));
     const reload = doc.getElementById('reload');
     expect(reload.getAttribute('aria-label') === reload.dataset.tip, 'the reload button’s name isn’t its hint: ' + reload.getAttribute('aria-label') + ' / ' + reload.dataset.tip);`,
  ],
  [
    'names: in the suggestions, a page’s title too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start',
    `${NAMES}
     const view = s.suggestView;
     const doc = view.frame.contentDocument;
     s.hideSuggestions({ instant: true });
     try {
       view.setBounds({ x: 100, y: 80, width: 800, height: 300 });
       view.setVisible(true);
       const items = FOUR.map((title, i) => ({ kind: i % 2 ? 'bookmark' : 'page', title, hint: 'example.com', text: 'https://example.com/' + i }));
       view.webContents.send('suggest:show', { items, typed: 'x', selected: 0, panel: { left: 20, top: 0, width: 760, height: 280 } });
       await bothWays(doc, () => keepsNames('the suggestions', doc, '.row .title'));
     } finally {
       view.webContents.send('suggest:hide', true);
       view.setVisible(false);
     }`,
  ],
  [
    'names: in the suggestions, a page’s address too long keeps its beginning, the site, whichever way the interface runs, past the dash after the title; our own words there run the interface’s way',
    `${NAMES}
     const view = s.suggestView;
     const doc = view.frame.contentDocument;
     s.hideSuggestions({ instant: true });
     try {
       view.setBounds({ x: 100, y: 80, width: 800, height: 300 });
       view.setVisible(true);
       const items = [
         { kind: 'search', title: 'pb', hint: 'Search with pb', text: 'pb' },
         { kind: 'page', title: SHORT.ltr, hint: ADDRESS, text: ADDRESS },
         { kind: 'bookmark', title: SHORT.rtl, hint: ADDRESS, text: ADDRESS },
         { kind: 'page', title: ADDRESS, hint: '', text: ADDRESS },
       ];
       view.webContents.send('suggest:show', { items, typed: 'pb', selected: 0, panel: { left: 20, top: 0, width: 760, height: 280 } });
       await bothWays(doc, async (way) => {
         await keepsBeginning('the suggestions', doc, '.row .hint', ADDRESS, 2);
         // (The dash: before what's said, at its start.)
         for (const text of doc.querySelectorAll('.row .hint > *')) {
           const [box, own] = [text.parentElement.getBoundingClientRect(), text.getBoundingClientRect()];
           expect((way === 'rtl' ? box.right - own.right : own.left - box.left) >= 10, 'no dash between the title and “' + text.textContent.slice(0, 20) + '”, the interface ' + way);
         }
       });
       const hints = [...doc.querySelectorAll('.row .hint')];
       expect(hints[0].textContent === 'Search with pb' && !hints[0].querySelector('[dir]'), 'our own words run their own way');
       expect(!hints[3].childNodes.length, 'a page with no title has something said after its address');
     } finally {
       view.webContents.send('suggest:hide', true);
       view.setVisible(false);
     }`,
  ],
];
