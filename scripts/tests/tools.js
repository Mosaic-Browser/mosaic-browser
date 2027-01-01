/**
 * @file
 * The checks of tools: screenshots, the print dialog, reader view, the page's
 * source, the task manager, zoom. Run by scripts/test.js (its header has
 * how), in the order scripts/tests/index.js lists the files; each is [title,
 * body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'tools: the screenshot button, off to start with: put in the toolbar (Settings > Toolbar) it takes a screenshot of the page; its menu moves it to the address bar’s end, where it does the same, and from there takes it away',
    `const { ScreenshotsUtils } = ChromeUtils.importESModule('moz-src:///browser/components/screenshots/ScreenshotsUtils.sys.mjs');
     const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const doc = s.shellView.frame.contentDocument;
     const toolbarButton = doc.getElementById('screenshot');
     const addressButton = doc.getElementById('address-screenshot');
     const was = s.store.getSetting('screenshotButton', null);
     const page = s.newTopTab();
     const browser = page.gtab.linkedBrowser;
     const url = '` +
      SIGN_IN +
      `/article';
     const items = () => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')];
     const rightClick = async (el, labels) => {
       const r = el.getBoundingClientRect();
       el.dispatchEvent(new doc.defaultView.MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
       await until(() => s.menu?.kind === 'screenshot-button' && items().length === labels.length, 5000).catch(() => expect(false, 'no menu: ' + s.menu?.kind));
       expect(items().map((b) => b.textContent.trim()).join(' | ') === labels.join(' | '), 'its menu: ' + items().map((b) => b.textContent.trim()).join(' | '));
     };
     const shot = async (button) => {
       button.click();
       await until(() => ScreenshotsUtils.getUIPhase(browser) !== 0, 5000).catch(() => expect(false, 'no screenshot started from ' + button.id));
       ScreenshotsUtils.exit(browser);
       await until(() => ScreenshotsUtils.getUIPhase(browser) === 0, 5000).catch(() => {});
     };
     try {
       s.store.setSetting('screenshotButton', 'off');
       s.load(page, url);
       await until(() => s.urlOf(page) === url && !page.gtab.hasAttribute('busy'), 15000);
       s.sendState();
       await until(() => toolbarButton.hidden && addressButton.hidden, 5000).catch(() => expect(false, 'shown to start with'));
       Settings.set(s, 'screenshotButton', 'toolbar');
       await until(() => !toolbarButton.hidden && addressButton.hidden, 5000).catch(() => expect(false, 'not in the toolbar'));
       expect(toolbarButton.dataset.keys === 'Ctrl+Shift+S' && toolbarButton.dataset.tip === 'Take a screenshot', 'its hint: ' + toolbarButton.dataset.tip + ' ' + toolbarButton.dataset.keys);
       expect(!toolbarButton.textContent.trim() && toolbarButton.querySelector('svg'), 'words in place of its icon: ' + toolbarButton.textContent.trim());
       await shot(toolbarButton);
       await rightClick(toolbarButton, ['Move to address bar', 'Remove from toolbar']);
       items()[0].click();
       await until(() => s.store.getSetting('screenshotButton') === 'address' && toolbarButton.hidden && !addressButton.hidden && !s.menu, 5000).catch(() => expect(false, 'not moved to the address bar: ' + s.store.getSetting('screenshotButton')));
       await shot(addressButton);
       await rightClick(addressButton, ['Move to toolbar', 'Remove from address bar']);
       items()[1].click();
       await until(() => s.store.getSetting('screenshotButton') === 'off' && toolbarButton.hidden && addressButton.hidden, 5000).catch(() => expect(false, 'not taken away: ' + s.store.getSetting('screenshotButton')));
     } finally {
       if (s.menu) s.closeMenu({ refocus: false });
       if (was === null) s.store.setSetting('screenshotButton', 'off');
       else s.store.setSetting('screenshotButton', was);
       s.sendState();
       if (s.tabs.has(page.id)) s.askToClose([page]);
     }`,
  ],
  [
    'tools: a screenshot is in our look: its picker, preview and overlay each have our sheet over Firefox’s (theirs still read); the picker a panel as our menus are, its tiles flat, its icons in the accent; the preview flowing out of the toolbar (its top square, the toolbar’s colour bending into it), its Download in the accent, its Retry and Cancel square, their icons in the middle',
    `const { ScreenshotsUtils } = ChromeUtils.importESModule('moz-src:///browser/components/screenshots/ScreenshotsUtils.sys.mjs');
     const registry = Cc['@mozilla.org/chrome/chrome-registry;1'].getService(Ci.nsIChromeRegistry);
     for (const [theirs, ours] of [['screenshots-buttons.css', 'buttons.css'], ['screenshots-preview.css', 'preview.css'], ['overlay/overlay.css', 'overlay.css']]) {
       const to = registry.convertChromeURL(Services.io.newURI('chrome://browser/content/screenshots/' + theirs)).spec;
       expect(to === 'chrome://mosaic/content/ui/screenshots/' + ours, theirs + ' isn’t ours: ' + to);
       const sheet = await (await fetch('chrome://mosaic/content/ui/screenshots/' + ours)).text();
       const imported = /@import url\\("([^"]+)"\\)/.exec(sheet)?.[1];
       const original = imported && (await fetch(imported).then((r) => (r.ok ? r.text() : ''), () => ''));
       expect(original && original.length > 200 && !original.includes('mosaic'), ours + ' doesn’t read Firefox’s own: ' + imported);
     }
     const page = s.newTopTab();
     const browser = page.gtab.linkedBrowser;
     const url = '` +
      SIGN_IN +
      `/article';
     try {
       s.load(page, url);
       await until(() => s.urlOf(page) === url && !page.gtab.hasAttribute('busy'), 15000);
       s.runCommand('screenshot');
       await until(() => ScreenshotsUtils.panelForBrowser(browser)?.hidden === false, 5000).catch(() => expect(false, 'no screenshot started'));
       const buttons = ScreenshotsUtils.panelForBrowser(browser).querySelector('screenshots-buttons');
       const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
       const host = getComputedStyle(buttons);
       expect(host.backgroundColor === (dark ? 'rgb(47, 47, 52)' : 'rgb(255, 255, 255)') && host.borderTopLeftRadius === '8px', 'the picker isn’t our panel: ' + host.backgroundColor + ', ' + host.borderTopLeftRadius);
       const tile = getComputedStyle(buttons.shadowRoot.getElementById('full-page'));
       expect(tile.backgroundColor === 'rgba(0, 0, 0, 0)' && tile.fill === (dark ? 'rgb(110, 161, 255)' : 'rgb(47, 111, 222)'), 'its tile isn’t flat with an accent icon: ' + tile.backgroundColor + ', ' + tile.fill);
       // (Once the screenshot's under way: on a busy machine, a moment after the picker shows.)
       await until(() => ScreenshotsUtils.getUIPhase(browser) !== 0, 5000).catch(() => {});
       await wait(500);
       buttons.shadowRoot.getElementById('visible-page').click();
       const frame = await until(() => [...document.querySelectorAll('browser')].find((b) => b.currentURI?.spec.includes('screenshots-preview') && b.contentDocument?.querySelector('screenshots-preview')?.shadowRoot?.getElementById('download')), 20000).catch(() => null);
       expect(frame, 'no preview');
       const box = frame.closest('.dialogBox');
       // (Marked as Firefox says the dialog has opened, which is after its page is there: once it's laid out and sized.)
       await until(() => box?.hasAttribute('pb-screenshot-preview'), 5000).catch(() => {});
       expect(box?.hasAttribute('pb-screenshot-preview') && getComputedStyle(box).borderTopLeftRadius === '0px' && getComputedStyle(box, '::before').backgroundImage.startsWith('radial-gradient'), 'the preview isn’t drawn out of the toolbar: ' + (box && getComputedStyle(box).borderTopLeftRadius));
       const preview = frame.contentDocument.querySelector('screenshots-preview').shadowRoot;
       const part = (id) => frame.contentWindow.getComputedStyle(preview.getElementById(id).shadowRoot.querySelector('[part="button"]'));
       expect(part('download').backgroundColor === (dark ? 'rgb(110, 161, 255)' : 'rgb(47, 111, 222)') && part('download').borderTopLeftRadius === '8px', 'Download isn’t in the accent: ' + part('download').backgroundColor);
       expect(part('retry').width === '32px' && part('cancel').width === '32px', 'Retry or Cancel isn’t square: ' + part('retry').width + ', ' + part('cancel').width);
       for (const id of ['retry', 'cancel']) {
         const root = preview.getElementById(id).shadowRoot;
         const box = root.querySelector('[part="button"]').getBoundingClientRect();
         const icon = root.querySelector('img').getBoundingClientRect();
         const off = Math.max(Math.abs(icon.left + icon.width / 2 - (box.left + box.width / 2)), Math.abs(icon.top + icon.height / 2 - (box.top + box.height / 2)));
         expect(off < 0.5, id + '’s icon off the middle of its square by ' + off + 'px');
       }
     } finally {
       ScreenshotsUtils.exit(browser);
       if (s.tabs.has(page.id)) s.askToClose([page]);
     }`,
  ],
  [
    'tools: the print dialog is in our look: its settings and its page buttons each have our sheet over Firefox’s (theirs still read); it hangs from the toolbar (its top square, bending out to the toolbar at either side, its bottom corners still round), its settings in the toolbar’s colour and our text, a little wider, Print in the accent (the one chosen in Settings) and Cancel outlined, its fields and the orientation’s choice as ours; the page buttons a panel as our menus are; and the sheets of paper lie on our backdrop, behind the preview and in it',
    `const registry = Cc['@mozilla.org/chrome/chrome-registry;1'].getService(Ci.nsIChromeRegistry);
     for (const [theirs, ours] of [['print.css', 'print.css'], ['printPagination.css', 'pagination.css']]) {
       const to = registry.convertChromeURL(Services.io.newURI('chrome://global/content/' + theirs)).spec;
       expect(to === 'chrome://mosaic/content/ui/print/' + ours, theirs + ' isn’t ours: ' + to);
       const sheet = await (await fetch('chrome://mosaic/content/ui/print/' + ours)).text();
       const imported = /@import url\\("(chrome:\\/\\/mosaic-firefox-[^"]+)"\\)/.exec(sheet)?.[1];
       const original = imported && (await fetch(imported).then((r) => (r.ok ? r.text() : ''), () => ''));
       expect(original && original.length > 200 && !original.includes('mosaic'), ours + ' doesn’t read Firefox’s own: ' + imported);
     }
     const sheets = Cc['@mozilla.org/content/style-sheet-service;1'].getService(Ci.nsIStyleSheetService);
     expect(sheets.sheetRegistered(Services.io.newURI('chrome://mosaic/content/ui/print/page.css'), sheets.AGENT_SHEET), 'the preview’s own sheet isn’t among the browser’s');
     const page = s.newTopTab();
     const url = '` +
      SIGN_IN +
      `/article';
     const settings = () => [...document.querySelectorAll('browser.printSettingsBrowser')].find((b) => b.contentDocument?.body && !b.contentDocument.body.hasAttribute('loading'));
     try {
       s.load(page, url);
       await until(() => s.urlOf(page) === url && !page.gtab.hasAttribute('busy'), 15000);
       s.runCommand('print');
       const frame = await until(settings, 30000).catch(() => null);
       expect(frame, 'no print dialog');
       const dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
       const box = frame.closest('.dialogBox');
       const boxStyle = getComputedStyle(box);
       expect(boxStyle.borderTopLeftRadius === '0px' && boxStyle.borderBottomLeftRadius === '8px' && boxStyle.marginTop === '0px', 'the dialog doesn’t hang from the toolbar: ' + boxStyle.borderRadius + ', ' + boxStyle.marginTop);
       expect(Math.round(frame.getBoundingClientRect().width) === 280, 'its settings aren’t 280px wide: ' + frame.getBoundingClientRect().width);
       const surface = dark ? 'rgb(42, 42, 46)' : 'rgb(255, 255, 255)';
       const backdrop = dark ? [35, 35, 39] : [243, 243, 245];
       // (The bends at its top: the preview's side in the backdrop's colour, the settings' in theirs; and each half rounds its own bottom corner.)
       const bends = [getComputedStyle(box, '::before'), getComputedStyle(box, '::after')];
       expect(bends.every((bend) => bend.backgroundImage.startsWith('radial-gradient') && bend.width === '11px' && bend.top === '0px') && bends[0].left === '-10px' && bends[1].right === '-10px', 'it doesn’t bend out to the toolbar: ' + bends.map((bend) => bend.backgroundImage + ' ' + bend.left + ' ' + bend.right).join(' | '));
       expect(bends[0].backgroundImage.includes('rgb(' + backdrop.join(', ') + ')') && bends[1].backgroundImage.includes(surface), 'its bends aren’t the colours beside them: ' + bends.map((bend) => bend.backgroundImage).join(' | '));
       const rounds = [box.querySelector(':scope > print-preview'), frame].map((half) => getComputedStyle(half).clipPath);
       expect(rounds[0] === 'inset(0px round 0px 0px 0px 8px)' && rounds[1] === 'inset(0px round 0px 0px 8px)', 'its bottom corners aren’t round: ' + rounds.join(' | '));
       const doc = frame.contentDocument;
       const of = (el) => frame.contentWindow.getComputedStyle(el);
       const body = of(doc.body);
       expect(body.backgroundColor === surface && body.fontSize === '13px' && body.fontFamily.includes('Segoe UI Variable Text'), 'its settings aren’t the toolbar’s colour in our text: ' + body.backgroundColor + ', ' + body.font);
       const accent = dark ? 'rgb(110, 161, 255)' : 'rgb(47, 111, 222)';
       const print = of(doc.getElementById('print-button'));
       expect(print.backgroundColor === accent && print.borderTopLeftRadius === '8px' && print.height === '32px', 'Print isn’t in the accent: ' + print.backgroundColor + ', ' + print.borderTopLeftRadius + ', ' + print.height);
       const cancel = of(doc.getElementById('cancel-button'));
       expect(cancel.backgroundColor === 'rgba(0, 0, 0, 0)' && cancel.borderTopLeftRadius === '8px', 'Cancel isn’t outlined: ' + cancel.backgroundColor + ', ' + cancel.borderTopLeftRadius);
       const field = dark ? 'rgb(28, 28, 31)' : 'rgb(238, 240, 243)';
       const picker = of(doc.getElementById('printer-picker'));
       expect(picker.backgroundColor === field && picker.borderTopLeftRadius === '8px' && picker.height === '32px', 'the printer’s field isn’t ours: ' + picker.backgroundColor + ', ' + picker.borderTopLeftRadius + ', ' + picker.height);
       // (The orientation's two: the chosen one raised, in the toolbar's colour; the other flat. Once they've settled.)
       const side = (type) => {
         const button = doc.querySelector('moz-segmented-control-item[type="' + type + '"]')?.shadowRoot?.querySelector('[part="button"]');
         return button ? of(button).backgroundColor : 'none';
       };
       await until(() => side('primary') === surface && side('ghost') === 'rgba(0, 0, 0, 0)', 5000).catch(() => {});
       expect(of(doc.getElementById('orientation-control')).backgroundColor === field && side('primary') === surface && side('ghost') === 'rgba(0, 0, 0, 0)', 'the orientation’s choice isn’t raised in a field: ' + of(doc.getElementById('orientation-control')).backgroundColor + ', ' + side('primary') + ', ' + side('ghost'));
       const pager = getComputedStyle(box.querySelector('printpreview-pagination').shadowRoot.querySelector('.container'));
       expect(pager.backgroundColor === (dark ? 'rgb(47, 47, 52)' : 'rgb(255, 255, 255)') && pager.borderTopLeftRadius === '8px', 'the page buttons aren’t a panel of ours: ' + pager.backgroundColor + ', ' + pager.borderTopLeftRadius);
       // (What the sheets lie on: behind the preview, the window's; and in the preview itself, a page in a page's process, its corner's colour.)
       const stack = box.querySelector('.previewStack');
       expect(getComputedStyle(stack).backgroundColor === 'rgb(' + backdrop.join(', ') + ')', 'behind the preview isn’t our backdrop: ' + getComputedStyle(stack).backgroundColor);
       const preview = await until(() => stack.getAttribute('rendering') !== 'true' && [...stack.querySelectorAll('.printPreviewBrowser')].find((b) => b.browsingContext?.currentWindowGlobal), 30000).catch(() => null);
       expect(preview, 'no preview');
       const corner = async () => {
         const bitmap = await preview.browsingContext.currentWindowGlobal.drawSnapshot(new DOMRect(1, 1, 1, 1), 1, 'rgb(255, 0, 255)');
         const canvas = document.createElementNS('http://www.w3.org/1999/xhtml', 'canvas');
         canvas.width = canvas.height = 1;
         const context = canvas.getContext('2d');
         context.drawImage(bitmap, 0, 0);
         return [...context.getImageData(0, 0, 1, 1).data.slice(0, 3)];
       };
       const same = (colour) => colour.every((part, i) => Math.abs(part - backdrop[i]) <= 1);
       const lies = await until(async () => same(await corner()), 10000).catch(() => false);
       expect(lies, 'the preview’s sheets don’t lie on our backdrop: ' + (await corner()));
       // (The accent chosen in Settings is Print's too.)
       const { Accent } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Accent.sys.mjs');
       const was = Accent.choice();
       try {
         Accent.set('purple');
         const purple = dark ? 'rgb(169, 139, 250)' : 'rgb(123, 79, 214)';
         await until(() => of(doc.getElementById('print-button')).backgroundColor === purple, 5000).catch(() => expect(false, 'Print isn’t in the accent chosen: ' + of(doc.getElementById('print-button')).backgroundColor));
       } finally {
         Accent.set(was);
       }
       doc.getElementById('cancel-button').click();
       await until(() => !document.querySelector('browser.printSettingsBrowser'), 10000).catch(() => expect(false, 'Cancel didn’t close it'));
     } finally {
       settings()?.contentDocument.getElementById('cancel-button').click();
       if (s.tabs.has(page.id)) s.askToClose([page]);
     }`,
  ],
  [
    'tools: Ctrl+1 to 8 go to the strip’s tabs, Ctrl+9 the last; a screenshot starts over the page (an area dragged out, or the visible part or whole page offered); reader view, for a page that can be read so, its button in the address bar, in and out; view source and the task manager open in tabs; bookmarks exported to an HTML file, and imported from one',
    `const { ScreenshotsUtils } = ChromeUtils.importESModule('moz-src:///browser/components/screenshots/ScreenshotsUtils.sys.mjs');
     const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const opened = [s.newTopTab(), s.newTopTab(), s.newTopTab()];
     const article = '` +
      SIGN_IN +
      `/article';
     const keyOf = (id) => document.querySelector('#pb-keys key[data-command="' + id + '"]');
     const answer = async (about) => {
       await until(() => s.menu?.kind === 'ask' && s.menu.about === about, 10000);
       [...s.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.textContent === 'OK').click();
     };
     const file = PathUtils.join(PathUtils.profileDir, 'pb-bookmarks.html');
     const marked = 'https://example.org/pb-exported-bookmark';
     const pick = s.pickFile;
     try {
       // Ctrl+1 to 9.
       expect(keyOf('select-tab-1')?.getAttribute('key') === '1' && keyOf('select-last-tab')?.getAttribute('key') === '9', 'Ctrl+1 and Ctrl+9 aren’t ours');
       s.runCommand('select-tab-1');
       expect(s.activeGroupId === s.groups[0].id, 'Ctrl+1 isn’t the first');
       s.runCommand('select-last-tab');
       expect(s.activeGroupId === s.groups.at(-1).id, 'Ctrl+9 isn’t the last');
       s.runCommand('select-tab-2');
       expect(s.activeGroupId === s.groups[1].id, 'Ctrl+2 isn’t the second');
       // A screenshot, over an article (which reader view can read too).
       const page = opened[2];
       s.activateGroup(s.groupForTab(page.id).id);
       s.load(page, article);
       await until(() => s.urlOf(page) === article && !page.gtab.hasAttribute('busy'), 15000);
       const browser = page.gtab.linkedBrowser;
       s.runCommand('screenshot');
       await until(() => ScreenshotsUtils.getUIPhase(browser) !== 0 && ScreenshotsUtils.panelForBrowser(browser)?.hidden === false, 5000).catch(() => expect(false, 'no screenshot started: ' + ScreenshotsUtils.getUIPhase(browser)));
       const buttons = ScreenshotsUtils.panelForBrowser(browser).querySelector('screenshots-buttons');
       expect(buttons?.shadowRoot?.querySelector('#full-page') && buttons.shadowRoot.querySelector('#visible-page'), 'no whole page or visible part offered: ' + buttons?.shadowRoot?.innerHTML?.slice(0, 200));
       ScreenshotsUtils.exit(browser);
       // Reader view: its button, in, and out.
       await until(() => s.readerState(page) === 'available' && s.navState(page).reader === 'available', 10000).catch(() => expect(false, 'not offered: ' + s.readerState(page)));
       s.runCommand('reader-view');
       await until(() => s.urlOf(page).startsWith('about:reader?url=') && s.readerState(page) === 'on', 10000).catch(() => expect(false, 'not in reader view: ' + s.urlOf(page)));
       s.runCommand('reader-view');
       await until(() => s.urlOf(page) === article, 10000).catch(() => expect(false, 'not out of reader view: ' + s.urlOf(page)));
       // An English page: nothing to translate (Firefox's translations on: their part of the page there).
       expect(s.translationsOf(page), 'Firefox’s translations are off: nothing here can fail');
       expect(s.translateState(page) === null, 'a page in English offered for translating');
       // One Firefox finds is in French (as it says once it's looked: its
       // language models aren't downloaded here): offered, into English, in the address bar.
       const ownTranslations = Object.hasOwn(s, 'translationsOf');
       const translationsOf = s.translationsOf;
       s.translationsOf = () => ({ languageState: { requestedLanguagePair: null, detectedLanguages: { docLangTag: 'fr', isDocLangTagSupported: true, userLangTag: 'en' } } });
       try {
         const offered = s.translateState(page);
         expect(offered?.from === 'fr' && offered.to === 'en' && !offered.translated && s.navState(page).translate?.from === 'fr', 'a page in French not offered for translating into English: ' + JSON.stringify(offered));
       } finally {
         if (ownTranslations) s.translationsOf = translationsOf;
         else delete s.translationsOf;
       }
       // View source, and the task manager.
       const found = (prefix) => [...s.tabs.values()].find((t) => s.urlOf(t).startsWith(prefix));
       s.runCommand('view-source');
       const source = await until(() => found('view-source:' + article), 10000).catch(() => null);
       expect(source, 'no tab with its source');
       if (source) opened.push(source);
       s.runCommand('task-manager');
       const processes = await until(() => found('about:processes'), 10000).catch(() => null);
       expect(processes, 'no task manager');
       if (processes) opened.push(processes);
       // Bookmarks to a file, and back from it.
       await PlacesUtils.bookmarks.insert({ parentGuid: PlacesUtils.bookmarks.unfiledGuid, url: marked, title: 'pb exported bookmark' });
       s.pickFile = async () => file;
       const exporting = s.exportBookmarks();
       await answer('bookmarks-exported');
       await exporting;
       expect((await IOUtils.readUTF8(file)).includes(marked), 'not in the file');
       for (const b of await PlacesUtils.bookmarks.search({ url: marked })) await PlacesUtils.bookmarks.remove(b.guid);
       expect(!(await PlacesUtils.bookmarks.search({ url: marked })).length, 'still bookmarked');
       const importing = s.importBookmarksFile();
       await answer('bookmarks-imported');
       await importing;
       expect((await PlacesUtils.bookmarks.search({ url: marked })).length >= 1, 'not imported back');
     } finally {
       s.pickFile = pick;
       for (const b of await PlacesUtils.bookmarks.search({ url: marked })) await PlacesUtils.bookmarks.remove(b.guid);
       await IOUtils.remove(file, { ignoreAbsent: true });
       if (s.menu?.kind === 'ask') s.closeMenu({ refocus: false });
       s.askToClose(opened.filter((t) => s.tabs.has(t.id)));
     }`,
  ],
  [
    'audit: zoom out hint follows its command',
    `const tab = s.focusedTab();
     const model = s.zoomMenuModel(tab);
     const out = model.items.find((i) => i && i.id === 'zoom-out');
     expect(out && out.hint === 'Ctrl+-', 'zoom out hint: ' + (out && out.hint));`,
  ],
];
