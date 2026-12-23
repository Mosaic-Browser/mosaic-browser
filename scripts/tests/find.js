/**
 * @file
 * The checks of find in page, and find in all open tabs. Run by
 * scripts/test.js (its header has how), in the order scripts/tests/index.js
 * lists the files; each is [title, body] or [title, body, { content }].
 */
const { NAMES } = require('./support/names');

module.exports = [
  [
    'find in all open tabs: Ctrl+Shift+F lists every match in every tab’s page under its tab’s title, the words round each with it (a frame’s too; not what’s hidden, nor a password), the tab in front first; one chosen, its tab comes to the front with the match selected and in sight; F4 and Shift+F4 go through them from tab to tab; “This tab”, and the find bar’s list button, list one page’s; a tab asleep is said not to have been searched',
    `const { COMMANDS } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/commands.sys.mjs');
     const page = (title, body) => 'data:text/html;charset=utf-8,' + encodeURIComponent('<title>' + title + '</title>' + body);
     const A = page('alpha page', '<p>The quick <b>Zebrafinch</b> sings. Another zebrafinch here.</p><iframe srcdoc="<p>a zebrafinch in a frame</p>"></iframe>');
     const B = page('beta page', '<p style="margin-top:4000px">A lazy ZEBRAFINCH far down the page</p><p style="display:none">hidden zebrafinch</p><input type="password" value="zebrafinch">');
     const open = (url) => s.openTab(url, { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
     const b = open(B);
     const a = open(A);
     const actor = (tab) => tab.gtab.linkedBrowser.browsingContext.currentWindowGlobal.getActor('MosaicPage');
     const selected = async (tab) => (await actor(tab).sendQuery('MosaicPage:Read'))?.selection ?? '';
     const doc = () => s.overlay.frame.contentDocument;
     try {
       s.showTab(a);
       await until(() => [a, b].every((tab) => s.urlOf(tab).startsWith('data:') && !tab.gtab.hasAttribute('busy') && !s.asleep(tab)), 8000);
       await wait(600);
       // Its command, and its keys.
       const keys = (id) => COMMANDS.find((c) => c.id === id)?.keys ?? [];
       expect(keys('find-in-tabs').includes('Ctrl+Shift+F') && keys('find-in-tabs-next').includes('F4') && keys('find-in-tabs-previous').includes('Shift+F4'), 'not on its keys');
       expect(!s.hasFound(), 'something found before any search');
       s.runCommand('find-in-tabs');
       expect(s.paletteOpen && s.paletteFind, 'its command opened no list');
       await until(() => doc().body.classList.contains('finding') && !doc().getElementById('scopes').hidden, 5000).catch(() => expect(false, 'the palette not made a find list'));
       // Typed: every match, under its tab.
       const query = doc().getElementById('query');
       query.value = 'zebrafinch';
       query.dispatchEvent(new Event('input', { bubbles: true }));
       const rows = (kind) => [...doc().querySelectorAll('#results li.' + kind)];
       await until(() => rows('match').length === 4, 8000).catch(() => expect(false, 'not its four matches listed: ' + rows('match').map((li) => li.textContent).join(' | ')));
       const titles = rows('found-tab').map((li) => li.querySelector('.title').textContent);
       expect(titles.length === 2 && titles[0] === 'alpha page' && titles[1] === 'beta page', 'not under their tabs, the one in front first: ' + titles.join(' | '));
       expect(rows('found-tab')[0].querySelector('.hint').textContent === '3 matches' && rows('found-tab')[1].querySelector('.hint').textContent === '1 match', 'each tab’s count wrong');
       expect(doc().getElementById('found-count').textContent === '4 matches', 'the count in all wrong: ' + doc().getElementById('found-count').textContent);
       const first = rows('match')[0];
       expect(first.querySelector('mark').textContent === 'Zebrafinch' && first.textContent === 'The quick Zebrafinch sings. Another zebrafinch here.', 'a match not in the words round it: ' + first.textContent);
       expect(rows('match')[2].textContent === 'a zebrafinch in a frame', 'a frame’s match not listed: ' + rows('match')[2].textContent);
       expect(first.getAttribute('aria-selected') === 'true' && rows('found-tab').every((li) => li.getAttribute('role') !== 'option'), 'the first match not the one picked');
       expect(s.foundAll.matches.length === 4 && s.foundAll.text === 'zebrafinch', 'not kept to go through');
       // This tab alone.
       doc().querySelector('#scopes button[data-scope="page"]').click();
       await until(() => rows('match').length === 3 && rows('found-tab').length === 0, 8000).catch(() => expect(false, '“This tab” not the page in front’s alone'));
       doc().querySelector('#scopes button[data-scope="tabs"]').click();
       await until(() => rows('match').length === 4, 8000);
       // The second one chosen: shown in its page.
       doc().dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
       doc().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
       await until(() => !s.paletteOpen && s.foundAll?.at === 1, 5000).catch(() => expect(false, 'Enter went to no match'));
       expect(s.focusedTab() === a, 'another tab in front');
       await until(async () => (await selected(a)) === 'zebrafinch', 5000).catch(() => expect(false, 'the match not selected in its page'));
       // On through them: the frame's, then the other tab's, far down its page.
       s.keyCommand(COMMANDS.find((c) => c.id === 'find-in-tabs-next'), 'F4');
       expect(s.foundAll.at === 2 && s.focusedTab() === a, 'F4 not on to the next');
       s.runCommand('find-in-tabs-next');
       expect(s.foundAll.at === 3 && s.focusedTab() === b, 'not on to the other tab’s');
       await until(async () => (await selected(b)) === 'ZEBRAFINCH', 5000).catch(() => expect(false, 'the other tab’s match not selected'));
       const scrolled = () => new Promise((resolve) => {
         const mm = b.gtab.linkedBrowser.messageManager;
         const heard = (m) => { mm.removeMessageListener('pb-test:scrolled', heard); resolve(m.data); };
         mm.addMessageListener('pb-test:scrolled', heard);
         mm.loadFrameScript('data:,sendAsyncMessage("pb-test:scrolled", content.scrollY)', false);
         setTimeout(() => resolve(-1), 2000);
       });
       await until(async () => (await scrolled()) > 1000, 6000).catch(async () => expect(false, 'the match not scrolled into sight: ' + (await scrolled())));
       s.runCommand('find-in-tabs-next');
       expect(s.foundAll.at === 0 && s.focusedTab() === a, 'not round to the first');
       s.runCommand('find-in-tabs-previous');
       expect(s.foundAll.at === 3 && s.focusedTab() === b, 'Shift+F4 not back to the last');
       // The find bar's button: the page's matches, listed.
       s.showTab(a);
       s.openFind();
       const bar = s.findView.frame.contentDocument;
       expect(bar.getElementById('list'), 'no list button in the find bar');
       s.handleFindMessage('search', { text: 'zebrafinch', forward: true, again: false });
       s.handleFindMessage('list');
       await until(() => s.paletteOpen && doc().querySelector('#scopes button[data-scope="page"]').getAttribute('aria-pressed') === 'true' && rows('match').length === 3, 8000).catch(() => expect(false, 'the find bar’s button listed no matches: ' + rows('match').length));
       expect(doc().getElementById('query').value === 'zebrafinch', 'not what the find bar had');
       s.closePalette({ refocus: false });
       s.closeFind({ refocus: false, instant: true });
       // A tab asleep: not searched, and said so.
       window.gBrowser.discardBrowser(b.gtab, true);
       await until(() => s.asleep(b), 5000).catch(() => expect(false, 'the tab not put to sleep'));
       s.openFindAll('tabs');
       const again = await s.queryFindAll('zebrafinch', 'tabs');
       expect(again.items.filter((i) => i.kind === 'match').length === 3 && again.items.some((i) => i.kind === 'note' && /asleep/.test(i.title)), 'a tab asleep not said to be unsearched');
       const none = await s.queryFindAll('no-such-words-anywhere', 'tabs');
       expect(none.summary === '' && !none.items.some((i) => i.kind === 'match') && !s.hasFound(), 'something found of nothing');
     } finally {
       s.closePalette?.({ refocus: false });
       s.closeFind?.({ refocus: false, instant: true });
       s.forgetFound?.();
       const tabs = [a, b].filter((tab) => tab && s.tabs.has(tab.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
  ],
  [
    "audit: find bar: more than 1000 matches reads 'of more than 1000', not -1; cleared, it shows nothing (no red 'No results')",
    `const tab = s.newTopTab();
     try {
     s.load(tab, 'data:text/html,<p>' + 'ee '.repeat(1100) + '</p>');
     await until(() => s.urlOf(tab).startsWith('data:') && !tab.gtab.hasAttribute('busy'), 10000);
     s.openFind();
     await until(() => s.find && s.findView.getVisible());
     const d = s.findView.frame.contentDocument;
     const count = () => d.getElementById('count').textContent;
     const text = d.getElementById('text');
     text.value = 'e';
     text.dispatchEvent(new d.defaultView.Event('input'));
     await until(() => / of more than 1,000$/.test(count()), 10000).catch(() => expect(false, 'the count reads ' + count()));
     expect(!count().includes('-1'), 'the count reads ' + count());
     text.value = '';
     text.dispatchEvent(new d.defaultView.Event('input'));
     await wait(1000);
     expect(count() === '' && !d.getElementById('bar').classList.contains('none'), 'an empty search shows ' + count());
     } finally {
     s.closeFind({ refocus: false, instant: true });
     s.askToClose([tab]);
     }`,
  ],
  [
    'names: in what’s found in all tabs, a tab’s title too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start',
    `${NAMES}
     const doc = s.overlay.frame.contentDocument;
     const page = (title) => 'data:text/html;charset=utf-8,' + encodeURIComponent('<title>' + title + '</title><p>a goldcrest</p>');
     const tabs = FOUR.map((name) => s.openTab(page(name), { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) }));
     try {
       await until(() => tabs.every((tab) => s.urlOf(tab).startsWith('data:') && !tab.gtab.hasAttribute('busy') && !s.asleep(tab)), 15000);
       s.runCommand('find-in-tabs');
       await until(() => doc.body.classList.contains('finding') && !doc.getElementById('scopes').hidden, 5000).catch(() => expect(false, 'the palette not made a find list'));
       const query = doc.getElementById('query');
       query.value = 'goldcrest';
       query.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
       await bothWays(doc, () => keepsNames('the tabs with matches', doc, '#results .found-tab .title'));
     } finally {
       s.closePalette({ refocus: false });
       s.forgetFound();
       s.askToClose(tabs.filter((tab) => s.tabs.has(tab.id)));
     }`,
  ],
];
