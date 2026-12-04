/**
 * @file
 * The checks of right-click menus (a tab's, a page's, a field's, the strip's,
 * the + button's) and what their items do. Run by scripts/test.js (its header
 * has how), in the order scripts/tests/index.js lists the files; each is
 * [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'menus: a tab menu opens and closes',
    `s.openTabMenu({ groupId: s.activeGroup().id }, { x: 200, y: 30 });
     expect(s.menu?.kind === 'tab', 'no tab menu');
     s.closeMenu();
     expect(!s.menu, 'still open');`,
  ],
  [
    "menus: right-clicking the strip's empty space and the address bar",
    `const w = s.shellView.frame.contentWindow;
     const rightClick = (el, x, y) => el.dispatchEvent(new w.MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 2 }));
     rightClick(w.document.getElementById('tabstrip'), 900, 24);
     expect(s.menu?.kind === 'strip', 'no strip menu: ' + s.menu?.kind);
     s.closeMenu();
     rightClick(w.document.querySelector('input'), 300, 69);
     expect(s.menu?.kind === 'field', 'no address bar menu: ' + s.menu?.kind);
     s.closeMenu();`,
  ],
  [
    'medium: A question ignores Enter just as it opens, then takes it',
    `let answered = null;
     const asking = s.ask({ title: 'Arm test', text: 'Enter too soon', fields: [{ id: 'a', value: '' }], buttons: [{ id: 'ok', label: 'OK', primary: true }, { id: 'no', label: 'Cancel' }] }, 'pb-arm-test').then((a) => (answered = a));
     try {
     const doc = s.menuView.frame.contentDocument;
     const input = await until(() => s.menu?.about === 'pb-arm-test' && doc.querySelector('.dialog-title')?.textContent === 'Arm test' && doc.querySelector('.dialog-field input'), 3000);
     input.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
     await wait(150);
     expect(!answered && s.menu?.about === 'pb-arm-test', 'Enter answered it as it opened');
     await wait(600);
     doc.querySelector('.dialog-field input').dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
     await until(() => answered, 2000).catch(() => {});
     expect(answered?.choice === 'ok', 'Enter after a moment did not answer: ' + JSON.stringify(answered));
     } finally {
     if (s.menu?.about === 'pb-arm-test') s.closeMenu({ refocus: false });
     await asking.catch(() => {});
     }`,
  ],
  [
    'audit: our own questions stay as the window\'s left or resized, menus don\'t',
    `try {
     const opened = s.openMenu({ kind: 'ask', resolve: () => {} }, { dialog: { title: 'Test', text: 'Still here?', buttons: [{ id: 'ok', label: 'OK', primary: true }] } }, { x: 20, y: 20 });
     expect(opened, 'the question didn’t open');
     window.dispatchEvent(new Event('deactivate'));
     window.dispatchEvent(new Event('resize'));
     expect(s.menu && s.menu.kind === 'ask', 'the question closed as the window was left or resized');
     s.closeMenu({ refocus: false });
     s.openMenu({ kind: 'strip' }, { items: [] }, { x: 20, y: 20 });
     window.dispatchEvent(new Event('deactivate'));
     expect(!s.menu, 'a menu stayed as the window was left');
     } finally {
     if (s.menu) s.closeMenu({ refocus: false });
     window.dispatchEvent(new Event('activate'));
     }`,
  ],
  [
    'audit: menus and dialogs show over a page in full screen',
    `const root = document.documentElement;
     try {
     root.setAttribute('inDOMFullscreen', 'true');
     expect(window.getComputedStyle(s.menuView.frame).display !== 'none', 'menus and dialogs hidden in full screen');
     expect(window.getComputedStyle(s.findView.frame).display === 'none', 'the find bar shows in full screen');
     } finally {
     root.removeAttribute('inDOMFullscreen');
     }`,
  ],
  [
    'audit: a page\'s menu: a dotted word is searched for (an address is gone to and searched for); links and pictures that can\'t open in a tab aren\'t offered there; Back\'s hint is the command\'s own keys; a quote isn\'t cut through a character; the sidebar\'s site gets no split or Inspect',
    `const { pageMenuItems } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/context-menu.sys.mjs');
     const params = (o) => Object.assign({ isEditable: false, linkURL: '', srcURL: '', mediaType: 'none', selectionText: '', editFlags: {}, dictionarySuggestions: [], mediaFlags: {} }, o);
     const ids = (items) => items.map((i) => i.id);
     const dotted = ids(pageMenuItems(params({ selectionText: 'Node.js' }), {}));
     expect(dotted.includes('search') && !dotted.includes('go-to'), 'Node.js taken for an address: ' + dotted.join());
     const site = ids(pageMenuItems(params({ selectionText: 'example.com' }), {}));
     expect(site.includes('go-to') && site.includes('search'), 'example.com: ' + site.join());
     // (Audit S064: a web address only, as the page chose it; never the browser’s own pages, files, data: or view-source:.)
     for (const text of ['about:crashparent', 'file:///C:/Windows/win.ini', 'data:text/html,hi', 'view-source:https://example.com/']) expect(!ids(pageMenuItems(params({ selectionText: text }), {})).includes('go-to'), text + ' offered to go to');
     expect(ids(pageMenuItems(params({ selectionText: 'https://example.com/a' }), {})).includes('go-to'), 'a web address not offered');
     const magnet = ids(pageMenuItems(params({ linkURL: 'magnet:?xt=urn:btih:abc' }), { openLink: false }));
     expect(!magnet.includes('open-link-tab') && !magnet.includes('open-link-private') && !magnet.includes('open-link-split') && magnet.includes('open-link-window'), 'magnet: ' + magnet.join());
     const blob = ids(pageMenuItems(params({ mediaType: 'image', srcURL: 'blob:https://example.com/x' }), { openMedia: false }));
     expect(!blob.includes('open-image-tab') && blob.includes('save-image'), 'blob: picture: ' + blob.join());
     const back = pageMenuItems(params({}), { canGoBack: true }).find((i) => i.id === 'back');
     expect(back && back.hint === 'Alt+Left', 'Back’s hint: ' + (back && back.hint));
     const smile = String.fromCodePoint(0x1F600);
     const search = pageMenuItems(params({ selectionText: 'a'.repeat(26) + smile + ' and more after it' }), {}).find((i) => i.id === 'search');
     expect(search && search.label.isWellFormed() && search.label.includes(smile), 'cut through a character: ' + (search && search.label));
     const side = ids(pageMenuItems(params({ linkURL: 'https://example.org/' }), { split: false, inspect: false }));
     expect(!side.includes('open-link-split') && !side.includes('inspect') && side.includes('open-link-tab'), 'the sidebar’s site: ' + side.join());`,
  ],
  [
    'menus: a link, a picture or a video opens in a new tab, a new sandbox’s, a private one, one with Tor (web addresses only), or a split’s new pane at the side chosen (right, left, top, bottom); not audio, nor a split from a pop-up; a bookmark in a split too',
    `const { pageMenuItems } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/context-menu.sys.mjs');
     const params = (o) => Object.assign({ isEditable: false, linkURL: '', srcURL: '', mediaType: 'none', selectionText: '', editFlags: {}, dictionarySuggestions: [], mediaFlags: {} }, o);
     const ids = (items) => items.map((i) => i.id ?? String(i));
     const sides = (items, id) => (items.find((i) => i.id === id)?.submenu ?? []).map((i) => i.id + ':' + i.arg + ':' + Boolean(i.label)).join();
     const offered = (items, what) => {
       for (const where of ['tab', 'sandbox', 'private', 'tor', 'split']) expect(ids(items).includes('open-' + what + '-' + where), what + ': no ' + where + ': ' + ids(items).join());
       const id = 'open-' + what + '-split';
       expect(sides(items, id) === ['right', 'left', 'top', 'bottom'].map((side) => id + ':' + side + ':true').join(), what + ': its split’s sides: ' + sides(items, id));
     };
     offered(pageMenuItems(params({ linkURL: 'https://example.org/' }), {}), 'link');
     offered(pageMenuItems(params({ mediaType: 'image', srcURL: 'https://example.org/a.png' }), {}), 'image');
     offered(pageMenuItems(params({ mediaType: 'video', srcURL: 'https://example.org/a.mp4', mediaFlags: { isPaused: true } }), { mediaControls: true }), 'media');
     const data = ids(pageMenuItems(params({ mediaType: 'image', srcURL: 'data:image/png;base64,AA' }), {}));
     expect(data.includes('open-image-private') && !data.includes('open-image-tor'), 'a data: picture: ' + data.join());
     const audio = ids(pageMenuItems(params({ mediaType: 'audio', srcURL: 'https://example.org/a.mp3' }), {}));
     expect(!audio.some((id) => id.startsWith('open-media')), 'audio: ' + audio.join());
     const popup = ids(pageMenuItems(params({ mediaType: 'image', srcURL: 'https://example.org/a.png' }), { split: false }));
     expect(!popup.includes('open-image-split') && popup.includes('open-image-tab'), 'from a pop-up: ' + popup.join());
     // Carried out: a split's new pane where it was asked for, in the page's
     // sandbox; a new sandbox's tab, a private one.
     const tab = s.newTopTab();
     const opened = [];
     const fresh = async (run) => {
       const before = new Set(s.tabs.keys());
       run();
       const t = await until(() => [...s.tabs.values()].find((x) => !before.has(x.id)), 5000).catch(() => null);
       expect(t, 'nothing opened');
       opened.push(t);
       return t;
     };
     const closeOpened = async () => {
       s.askToClose(opened.filter((t) => s.tabs.has(t.id)));
       opened.length = 0;
       await until(() => !s.groupForTab(tab.id)?.layout.isSplit, 5000).catch(() => expect(false, 'the split stayed'));
     };
     try {
       s.load(tab, '${SIGN_IN}/');
       await until(() => s.urlOf(tab).startsWith('${SIGN_IN}') && !tab.gtab.hasAttribute('busy'), 15000);
       for (const [side, test] of [['right', (a, b) => b.x > a.x], ['left', (a, b) => b.x < a.x], ['top', (a, b) => b.y < a.y], ['bottom', (a, b) => b.y > a.y]]) {
         const t = await fresh(() => s.runPageAction(tab, {}, params({ linkURL: '${SIGN_IN}/done?' + side }), 'open-link-split', side));
         await until(() => s.geometry.panes.length === 2 && s.geometry.panes.some((p) => p.tabId === t.id), 5000).catch(() => expect(false, side + ': not split'));
         const a = s.geometry.panes.find((p) => p.tabId === tab.id).rect;
         const b = s.geometry.panes.find((p) => p.tabId === t.id).rect;
         expect(test(a, b), side + ': the new pane’s at ' + JSON.stringify(b) + ', the page’s at ' + JSON.stringify(a));
         await closeOpened();
       }
       const boxed = await fresh(() => s.runPageAction(tab, {}, params({ linkURL: '${SIGN_IN}/done?boxed' }), 'open-link-sandbox'));
       expect(s.sandboxOf(boxed) && !s.sandboxOf(boxed).private && !s.sandboxOf(boxed).tor, 'not in a sandbox of its own: ' + JSON.stringify(s.sandboxOf(boxed)));
       const priv = await fresh(() => s.runPageAction(tab, {}, params({ mediaType: 'image', srcURL: '${SIGN_IN}/favicon.ico' }), 'open-image-private'));
       expect(s.sandboxOf(priv)?.private, 'the picture not in a private tab');
       await closeOpened();
       s.showTab(tab);
       const marked = await fresh(() => s.openFromSidebar('${SIGN_IN}/done?bookmark', 'split', 'bottom'));
       await until(() => s.geometry.panes.length === 2, 5000).catch(() => expect(false, 'a bookmark: not split'));
       const a = s.geometry.panes.find((p) => p.tabId === tab.id)?.rect;
       const b = s.geometry.panes.find((p) => p.tabId === marked.id)?.rect;
       expect(a && b && b.y > a.y && !s.sandboxOf(marked), 'a bookmark: not below, outside sandboxes: ' + JSON.stringify([a, b]));
     } finally {
       s.askToClose([...opened, tab].filter((t) => s.tabs.has(t.id)));
     }`,
  ],
  [
    'audit: menus: a wide one is wide; an update keeps the items that didn\'t change (the same buttons); kept within the window\'s part on its screen; Esc puts the keyboard back where it was; a question is named by its title',
    `const { stripMenuItems } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/context-menu.sys.mjs');
     const doc = () => s.menuView.frame.contentDocument;
     const items = stripMenuItems({ maximized: false });
     let making = null;
     try {
     s.openMenu({ kind: 'strip' }, { items, wide: true }, { x: 300, y: 20 });
     await until(() => doc().querySelector('#panel .item'), 5000);
     const panel = doc().getElementById('panel');
     expect(panel.classList.contains('wide') && panel.getBoundingClientRect().width >= 339, 'not wide: ' + panel.getBoundingClientRect().width);
     expect(panel.getAttribute('role') === 'menu' && !panel.hasAttribute('aria-labelledby'), 'a menu named as a question');
     s.menuView.webContents.send('menu:update', { items, wide: true });
     await wait(200);
     const first = doc().querySelector('#panel .item');
     const count = items.filter((i) => i !== '-').length;
     s.menuView.webContents.send('menu:update', { items: items.slice(0, -1), wide: true });
     await until(() => doc().querySelectorAll('#panel .item').length === count - 1, 3000).catch(() => expect(false, 'not updated'));
     expect(doc().querySelector('#panel .item') === first, 'its unchanged items drawn anew');
     const area = s.screenArea({ x: 300, y: 20 });
     expect(area.width > 0 && area.height > 0 && area.x >= 0 && area.y >= 0 && area.x + area.width <= window.innerWidth + 1 && area.y + area.height <= window.innerHeight + 1, 'its screen’s part of the window: ' + JSON.stringify(area));
     s.closeMenu({ refocus: false });
     window.focus();
     if (document.hasFocus()) {
     s.focusAddress();
     await until(() => s.addressHasKeyboard(), 3000).catch(() => expect(false, 'the address bar didn’t get the keyboard'));
     s.openStripMenu({ x: 300, y: 20 });
     await until(() => s.menu && s.menu.kind === 'strip', 3000);
     s.handleMenuMessage('close', null);
     await until(() => s.addressHasKeyboard(), 3000).catch(() => expect(false, 'Esc didn’t put the keyboard back in the address bar'));
     }
     making = s.askForNewWorkspace();
     await until(() => s.menu && s.menu.kind === 'ask', 10000);
     const p = doc().getElementById('panel');
     const name = doc().getElementById(p.getAttribute('aria-labelledby') || 'none');
     expect(p.getAttribute('role') === 'alertdialog' && name && name.textContent.trim().length > 0, 'the question has no name');
     const cancel = [...doc().querySelectorAll('.dialog-button')].find((b) => !b.classList.contains('primary'));
     if (cancel) cancel.click();
     await making;
     making = null;
     } finally {
     if (s.menu) s.closeMenu({ refocus: false });
     if (making) await making.catch(() => {});
     }`,
  ],
];
