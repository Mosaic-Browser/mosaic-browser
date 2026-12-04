/**
 * @file
 * The checks of peeking at a link. Run by scripts/test.js (its header has
 * how), in the order scripts/tests/index.js lists the files; each is [title,
 * body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'peek: Shift+click on a link opens it in a card over its page, not a new window (the page dimmed round it, its tab out of the strip and the session); Esc, or Close tab, puts it away, the page under it as it was; from its bar it becomes a pane beside the page, or a tab of its own, as it is; offered in a link’s menu',
    `const { pageMenuItems } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/context-menu.sys.mjs');
     const LINKS = 'data:text/html,<title>links</title><a href="${SIGN_IN}/done?peeked" style="position:fixed;inset:0;display:block">go</a>';
     const a = s.openTab(LINKS, { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
     const windows = () => [...Services.wm.getEnumerator('navigator:browser')].length;
     const had = windows();
     const made = [];
     try {
       s.showTab(a);
       await until(() => s.urlOf(a).startsWith('data:') && !a.gtab.hasAttribute('busy') && s.geometry.panes.some((p) => p.tabId === a.id), 8000);
       await wait(500);
       // Shift+click, as the user's own.
       const rect = s.geometry.panes.find((p) => p.tabId === a.id).rect;
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, rect.x + rect.width / 2, rect.y + rect.height / 2, { button: 0, clickCount: 1, modifiers: Ci.nsIDOMWindowUtils.MODIFIER_SHIFT });
       await until(() => s.peek, 8000).catch(() => expect(false, 'Shift+click opened no peek'));
       let peek = s.peek;
       await until(() => s.urlOf(peek.tab).includes('done?peeked'), 8000).catch(() => expect(false, 'the link not loaded in it: ' + s.urlOf(peek.tab)));
       await wait(400);
       expect(windows() === had, 'a new window opened too');
       expect(s.urlOf(a).startsWith('data:'), 'the page it was clicked in went there');
       expect(peek.host === a.id && peek.tab.gtab.hidden && !s.tabs.has(peek.tab.id) && !s.groups.some((g) => g.layout.tabs().includes(peek.tab.id)), 'its tab in the strip');
       expect(s.isSiteTab(peek.tab.gtab), 'its tab would be kept with the session');
       const shade = document.getElementById('pb-peek-shade');
       const bar = document.getElementById('pb-peek-bar');
       const panel = document.getElementById(peek.tab.gtab.linkedPanel);
       const inside = (r, o) => r.left >= o.x - 1 && r.top >= o.y - 1 && r.right <= o.x + o.width + 1 && r.bottom <= o.y + o.height + 1;
       expect(shade && !shade.hidden && bar && !bar.hidden, 'no shade or bar');
       expect(panel.classList.contains('pb-shown') && inside(panel.getBoundingClientRect(), rect) && inside(bar.getBoundingClientRect(), rect), 'the card not over its page');
       expect(bar.querySelector('.pb-peek-tab').textContent.trim() === 'Open as a tab' && bar.querySelector('.pb-peek-close').getAttribute('aria-label'), 'its bar has no words: ' + bar.textContent);
       // Esc.
       window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
       await until(() => !s.peek, 3000).catch(() => expect(false, 'Esc left it up'));
       expect(shade.hidden && bar.hidden && !peek.tab.gtab.isConnected && s.tabs.has(a.id) && s.urlOf(a).startsWith('data:'), 'not put away whole');
       // Close tab closes the card, not the page under it.
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?peeked') === true, 'not opened from the menu’s way');
       s.runCommand('close-tab');
       expect(!s.peek && s.tabs.has(a.id), 'Close tab closed the page under it, or left the card');
       // A pane beside the page, as it is.
       s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?peeked');
       peek = s.peek;
       await until(() => s.urlOf(peek.tab).includes('done?peeked') && !peek.tab.gtab.hasAttribute('busy'), 8000);
       const gtab = peek.tab.gtab;
       s.promotePeek('split');
       const beside = s.tabOf(gtab);
       made.push(beside);
       const group = s.groupForTab(a.id);
       expect(!s.peek && beside && s.tabs.has(beside.id) && !gtab.hidden && !s.isSiteTab(gtab), 'not made a tab of the window’s');
       expect(group.layout.isSplit && group.layout.tabs().includes(beside.id) && group.layout.paneForTab(beside.id) !== group.layout.paneForTab(a.id), 'not a pane beside the page');
       expect(s.urlOf(beside).includes('done?peeked'), 'loaded again, or lost: ' + s.urlOf(beside));
       // A tab of its own.
       await until(() => s.geometry.panes.some((p) => p.tabId === a.id), 5000);
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?peeked') === true, 'no peek in a split’s pane');
       const second = s.peek.tab.gtab;
       s.promotePeek('tab');
       const own = s.tabOf(second);
       made.push(own);
       expect(own && s.tabs.has(own.id) && s.focusedTab() === own, 'not a tab in front');
       // In a link's menu.
       const params = (o) => Object.assign({ isEditable: false, linkURL: '', srcURL: '', mediaType: 'none', selectionText: '', editFlags: {}, dictionarySuggestions: [], mediaFlags: {} }, o);
       expect(pageMenuItems(params({ linkURL: 'https://example.com/x' }), { peek: true }).some((i) => i.id === 'peek-link'), 'not in a link’s menu');
     } finally {
       s.closePeek?.({ refocus: false });
       const tabs = [a, ...made].filter((tab) => tab && s.tabs.has(tab.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
  ],
  [
    'peek: its bar’s Copy link copies the address it’s showing (the link’s while it’s yet to load, the page it’s gone to after), says Copied for a moment; a narrow card’s buttons are icons alone, still named',
    `const { readClipboardText } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     const a = s.openTab('data:text/html,<title>links</title>', { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
     try {
       s.showTab(a);
       await until(() => s.urlOf(a).startsWith('data:') && !a.gtab.hasAttribute('busy') && s.geometry.panes.some((p) => p.tabId === a.id), 8000);
       const bar = () => document.getElementById('pb-peek-bar');
       const copy = () => bar().querySelector('.pb-peek-copy');
       // Yet to load: the link's address.
       expect(s.peekFrom(a.gtab.linkedBrowser, '${SIGN_IN}/done?copied-first') === true, 'no peek');
       const peek = s.peek;
       expect(!s.urlOf(peek.tab).includes('copied-first'), 'loaded at once, so this isn’t the yet-to-load case');
       copy().click();
       expect(readClipboardText() === '${SIGN_IN}/done?copied-first', 'not the link’s address: ' + readClipboardText());
       expect(copy().textContent.trim() === 'Copied' && copy().getAttribute('aria-label') === 'Copied', 'not said to be copied: ' + copy().textContent);
       await until(() => copy().textContent.trim() === 'Copy link', 4000).catch(() => expect(false, '"Copied" stayed: ' + copy().textContent));
       // Gone to another page in the card: that one's.
       expect(s.peekFrom(peek.tab.gtab.linkedBrowser, '${SIGN_IN}/done?copied-then') === true && s.peek === peek, 'a link in the card not loaded in it');
       await until(() => s.urlOf(peek.tab).includes('copied-then') && !peek.tab.gtab.hasAttribute('busy'), 8000);
       copy().click();
       expect(readClipboardText() === s.urlOf(peek.tab), 'not the page it’s showing: ' + readClipboardText());
       // Wide, its words; narrow, its icons alone, still named.
       const words = () => [...bar().querySelectorAll('button span')].map((span) => getComputedStyle(span).display !== 'none');
       expect(bar().getBoundingClientRect().width > 480 && words().slice(0, 3).every(Boolean), 'a wide card’s buttons without words');
       bar().style.width = '300px';
       expect(words().every((shown) => !shown) && [...bar().querySelectorAll('button')].every((b) => b.getAttribute('aria-label')), 'a narrow card’s buttons not icons alone, or not named');
       s.placePeek();
     } finally {
       s.closePeek?.({ refocus: false });
       if (s.tabs.has(a.id)) s.askToClose([a]);
     }`,
  ],
];
