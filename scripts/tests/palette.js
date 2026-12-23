/**
 * @file
 * The checks of the command palette, commands and keyboard shortcuts. Run by
 * scripts/test.js (its header has how), in the order scripts/tests/index.js
 * lists the files; each is [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    'settings: a keyboard shortcut changed, asked about and taken from another, Firefox’s own key off while it clashes, all held off while keys are pressed, and put back',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const keysOf = (id) => [...document.querySelectorAll('#pb-keys key[data-command="' + id + '"]')].map((k) => k.getAttribute('modifiers') + '|' + (k.getAttribute('key') || k.getAttribute('keycode')));
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const pageInfo = () => document.getElementById('key_viewInfo');
     try {
       expect(keysOf('history').join() === 'control|H', 'history’s own key isn’t there: ' + keysOf('history'));
       let r = await act('shortcut-set', { id: 'history', keys: ['Ctrl+C'] });
       expect(r.error, 'Ctrl+C was taken');
       r = await act('shortcut-set', { id: 'history', keys: ['Ctrl+Alt+H'] });
       expect(r.ok, 'not set: ' + JSON.stringify(r));
       await until(() => keysOf('history').join() === 'control,alt|H');
       const { COMMANDS } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/commands.sys.mjs');
       const hint = s.paletteCommand(COMMANDS.find((c) => c.id === 'history')).hint;
       expect(hint === 'Ctrl+Alt+H', 'the palette says ' + hint);
       r = await act('shortcut-set', { id: 'downloads', keys: ['Ctrl+Alt+H'] });
       expect(r.conflicts?.[0]?.id === 'history', 'not asked about History: ' + JSON.stringify(r));
       await act('shortcut-set', { id: 'downloads', keys: ['Ctrl+Alt+H'], take: true });
       await until(() => keysOf('downloads').join() === 'control,alt|H' && keysOf('history').length === 0);
       await act('shortcut-set', { id: 'bookmarks', keys: ['Ctrl+I'] });
       await until(() => keysOf('bookmarks').join() === 'control|I');
       expect(!pageInfo() || pageInfo().getAttribute('disabled') === 'true', 'Firefox’s Ctrl+I is still on');
       await act('shortcuts-hold', { on: true });
       expect([...document.querySelectorAll('#pb-keys key')].every((k) => k.getAttribute('disabled') === 'true'), 'not held off');
       await act('shortcuts-hold', { on: false });
       expect([...document.querySelectorAll('#pb-keys key')].every((k) => !k.hasAttribute('disabled')), 'not back on');
       const state = await Mosaic.settings.state(s);
       const downloads = state.shortcuts.flatMap((g) => g.commands).find((c) => c.id === 'downloads');
       expect(downloads.keys.join() === 'Ctrl+Alt+H' && downloads.defaults.join() === 'Ctrl+J', 'the page would show it wrong: ' + JSON.stringify(downloads));
     } finally {
       await act('shortcuts-reset-all');
     }
     await until(() => keysOf('history').join() === 'control|H' && keysOf('downloads').join() === 'control|J');
     expect(!pageInfo() || !pageInfo().hasAttribute('disabled'), 'Firefox’s Ctrl+I is still off');`,
  ],
  [
    "audit: keyboard shortcuts: the page is given each key's name in the interface's language",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const names = (await Mosaic.settings.state(s)).keyNames;
     expect(names && names.Ctrl === L10n.t('menus-key-ctrl') && names.Shift === L10n.t('menus-key-shift') && names.Delete === L10n.t('menus-key-delete'), 'key names not given: ' + JSON.stringify(names));`,
  ],
  [
    'audit: settings page: shortcuts take the key the layout types (AZERTY, Russian, German); search ignores accents',
    `let tab = null;
     try {
     s.openSettingsPage('shortcuts');
     tab = s.focusedTab();
     const w = () => tab.gtab.linkedBrowser.contentWindow?.wrappedJSObject;
     await until(() => w()?.comboOf && w()?.fold, 10000);
     const combo = (o) => w().comboOf(w().JSON.parse(JSON.stringify(Object.assign({ ctrlKey: true, shiftKey: false, altKey: false }, o))));
     expect(combo({ key: 'z', code: 'KeyW', shiftKey: true }) === 'Ctrl+Shift+Z', 'AZERTY Z taken as: ' + combo({ key: 'z', code: 'KeyW', shiftKey: true }));
     expect(combo({ key: '&', code: 'Digit1' }) === 'Ctrl+1', 'AZERTY 1 taken as: ' + combo({ key: '&', code: 'Digit1' }));
     expect(combo({ key: String.fromCharCode(0x44f), code: 'KeyZ' }) === 'Ctrl+Z', 'Russian key taken as: ' + combo({ key: String.fromCharCode(0x44f), code: 'KeyZ' }));
     expect(combo({ key: '-', code: 'Slash' }) === 'Ctrl+-', 'German minus taken as: ' + combo({ key: '-', code: 'Slash' }));
     const e = String.fromCharCode(0xe9);
     expect(w().fold('S' + e + 'curit' + e) === 'securite', 'accents kept: ' + w().fold('S' + e + 'curit' + e));
     const vi = 'B' + String.fromCharCode(0x1ea3) + 'o m' + String.fromCharCode(0x1ead) + 't';
     expect(w().fold(vi) === 'bao mat', 'Vietnamese accents kept: ' + w().fold(vi));
     } finally {
     if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    "audit: tab keys: Ctrl+Tab, Ctrl+PageUp and Ctrl+Shift+Tab, pressed for real, go through the strip's entries in order (ours, not Firefox's tab box)",
    `const tip = Cc['@mozilla.org/text-input-processor;1'].createInstance(Ci.nsITextInputProcessor);
     const press = (key, code, keyCode, mods) => {
     tip.beginInputTransactionForTests(window);
     const held = mods.map((m) => new KeyboardEvent('', { key: m, code: m + 'Left', keyCode: m === 'Control' ? 17 : 16 }));
     for (const m of held) tip.keydown(m);
     const event = new KeyboardEvent('', { key, code, keyCode });
     tip.keydown(event);
     tip.keyup(event);
     for (const m of held.reverse()) tip.keyup(m);
     };
     const a = s.newTopTab();
     const b = s.newTopTab();
     try {
     s.showTab(a);
     s.applyLayout();
     s.focusPage();
     await until(() => s.focusedTab() === a, 3000);
     const order = s.stripGroups().map((g) => g.id);
     const at = order.indexOf(s.groupForTab(a.id).id);
     const next = order[(at + 1) % order.length];
     press('Tab', 'Tab', 9, ['Control']);
     await until(() => s.activeGroupId === next, 3000).catch(() => expect(false, 'Ctrl+Tab didn’t go to the strip’s next entry'));
     press('PageUp', 'PageUp', 33, ['Control']);
     await until(() => s.focusedTab() === a, 3000).catch(() => expect(false, 'Ctrl+PageUp didn’t come back to the entry before'));
     press('PageDown', 'PageDown', 34, ['Control']);
     await until(() => s.activeGroupId === next, 3000).catch(() => expect(false, 'Ctrl+PageDown didn’t go to the next entry'));
     press('Tab', 'Tab', 9, ['Control', 'Shift']);
     await until(() => s.focusedTab() === a, 3000).catch(() => expect(false, 'Ctrl+Shift+Tab didn’t come back'));
     } finally {
     for (const t of [a, b]) if (s.tabs.has(t.id)) s.askToClose([t]);
     }`,
  ],
  [
    "audit: hard reload: Ctrl+F5, Ctrl+Shift+R and Shift+F5 are ours and load the page past the cache; Ctrl+Shift+H no longer opens Firefox's Library",
    `const { COMMANDS } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/commands.sys.mjs');
     const hard = COMMANDS.find((c) => c.id === 'hard-reload');
     expect(hard && ['Ctrl+F5', 'Ctrl+Shift+R', 'Shift+F5'].every((k) => hard.keys.includes(k)), 'no hard reload command: ' + JSON.stringify(hard && hard.keys));
     expect(document.querySelector('#pb-keys key[data-command="hard-reload"]'), 'its keys aren’t ours');
     expect(document.getElementById('showAllHistoryKb')?.getAttribute('disabled') === 'true', 'Ctrl+Shift+H still opens Firefox’s Library');
     const tab = s.newTopTab();
     let flags = null;
     const watch = {
     observe(subject) {
     const ch = subject.QueryInterface(Ci.nsIHttpChannel);
     if (ch.URI.spec === '' + '` +
      SIGN_IN +
      `' + '/' && ch.loadInfo.externalContentPolicyType === Ci.nsIContentPolicy.TYPE_DOCUMENT) flags = ch.loadFlags;
     },
     };
     let watching = false;
     try {
     s.load(tab, '' + '` +
      SIGN_IN +
      `' + '/');
     await until(() => s.urlOf(tab).startsWith('' + '` +
      SIGN_IN +
      `' + '') && !tab.gtab.hasAttribute('busy'), 15000);
     s.showTab(tab);
     s.applyLayout();
     Services.obs.addObserver(watch, 'http-on-modify-request');
     watching = true;
     s.runCommand('hard-reload');
     await until(() => flags !== null, 10000).catch(() => expect(false, 'not loaded again'));
     expect(flags & Ci.nsIRequest.LOAD_BYPASS_CACHE, 'loaded from the cache: ' + flags);
     } finally {
     if (watching) Services.obs.removeObserver(watch, 'http-on-modify-request');
     if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    "audit: the command palette: a combobox pointing at its picked option as the arrows move; Enter on a zoom button doesn't run a command; Enter right after typing runs what was found for what's typed, not the last list's",
    `const tab = s.newTopTab();
     try {
     s.load(tab, '' + '` +
      SIGN_IN +
      `' + '/');
     await until(() => s.urlOf(tab).startsWith('' + '` +
      SIGN_IN +
      `' + '') && !tab.gtab.hasAttribute('busy'), 15000);
     s.showTab(tab);
     s.applyLayout();
     // (Its list from the last time it was open let go of first: the one to wait for is the new.)
     const doc = s.overlay.frame.contentDocument;
     doc.getElementById('results').replaceChildren();
     s.openPalette();
     const q = doc.getElementById('query');
     const key = (target, k) => target.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
     await until(() => doc.querySelector('#results li[role=option]'), 5000);
     expect(q.getAttribute('role') === 'combobox' && q.getAttribute('aria-expanded') === 'true', 'not a combobox');
     const active = () => doc.getElementById(q.getAttribute('aria-activedescendant') || 'none');
     expect(active() && active().getAttribute('aria-selected') === 'true', 'nothing pointed at');
     const first = q.getAttribute('aria-activedescendant');
     key(q, 'ArrowDown');
     expect(q.getAttribute('aria-activedescendant') !== first && active() && active().getAttribute('aria-selected') === 'true', 'the arrow didn’t move what’s pointed at');
     const groups = s.groups.length;
     const plus = doc.querySelector('.zoom-row button.step');
     expect(plus, 'no zoom row');
     key(plus, 'Enter');
     await wait(300);
     expect(s.paletteOpen && s.groups.length === groups, 'Enter on the zoom button ran a command');
     q.value = 'about:blank';
     q.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
     key(q, 'Enter');
     await until(() => !s.paletteOpen, 5000).catch(() => expect(false, 'Enter didn’t run anything'));
     await until(() => s.urlOf(tab) === 'about:blank', 5000).catch(() => expect(false, 'not gone to what was typed: ' + s.urlOf(tab)));
     expect(s.groups.length === groups, 'the last list’s item ran (a new tab)');
     } finally {
     if (s.paletteOpen) s.closePalette({ refocus: false });
     if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'audit: the palette searches history only for the last of quick keystrokes',
    `s.openPalette();
     try {
     const [overtaken, last] = await Promise.all([s.queryPalette('exa'), s.queryPalette('example')]);
     expect(!overtaken.some((i) => i.kind === 'page'), 'an overtaken query still searched history');
     expect(last.some((i) => i.kind === 'page' && i.value.startsWith('https://example.com')), 'no history for the last query: ' + JSON.stringify(last.map((i) => i.value)));
     } finally {
     s.closePalette();
     }`,
  ],
  [
    "audit: Hard reload is listed with the page's shortcuts, right after Reload",
    `const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const groups = Settings.shortcuts();
     const page = groups.find((g) => g.commands.some((c) => c.id === 'reload'));
     expect(page, 'no group has reload');
     const ids = page.commands.map((c) => c.id);
     expect(ids.indexOf('hard-reload') === ids.indexOf('reload') + 1, 'hard-reload is not right after reload: ' + ids.join());`,
  ],
  [
    'names: in the command palette, a page’s title too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start; our own words run the interface’s way',
    `${NAMES}
     const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const doc = s.overlay.frame.contentDocument;
     const urls = FOUR.map((_, i) => 'https://example.com/pb-palette-names/' + i);
     try {
       for (const [i, title] of FOUR.entries()) await PlacesUtils.history.insert({ url: urls[i], title, visits: [{ date: new Date() }] });
       // (What it listed last time, away: something listed means it’s open, and takes what’s typed.)
       doc.getElementById('results').replaceChildren();
       s.openPalette();
       await until(() => doc.querySelector('#results [role="option"] .title'), 5000).catch(() => expect(false, 'nothing listed'));
       const command = [...doc.querySelectorAll('#results .title')].find((el) => el.textContent === 'New tab');
       expect(command && !command.dir, 'a command’s name runs its own way, or isn’t listed');
       const query = doc.getElementById('query');
       query.value = 'pb-palette-names';
       query.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
       // (Listed once it’s typed: the pages can be among those last visited, listed before.)
       const searching = () => [...doc.querySelectorAll('#results .title')].find((el) => el.textContent.includes('pb-palette-names'));
       await until(searching, 5000).catch(() => expect(false, 'what’s typed isn’t listed to search for'));
       await bothWays(doc, () => keepsNames('the palette', doc, '#results .title'));
       expect(!searching().dir, 'searching for it runs its own way');
     } finally {
       s.closePalette({ refocus: false });
       await PlacesUtils.history.remove(urls).catch(() => {});
     }`,
  ],
  [
    'names: in the command palette, one among our words (a workspace’s, a session’s, what’s reopened, an address gone to), or a page’s address, too long keeps its beginning whichever way it’s written and the interface runs, our words round it in sight; keys and counts run the interface’s way',
    `${NAMES}
     const { Sessions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sessions.sys.mjs');
     const doc = s.overlay.frame.contentDocument;
     const results = doc.getElementById('results');
     const type = (text) => {
       const query = doc.getElementById('query');
       query.value = text;
       query.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
     };
     const { saved, closed } = Sessions;
     const made = [];
     try {
       const names = [LONG.ltr + ' pbamong', LONG.rtl + ' pbamong'];
       for (const name of names) {
         made.push(s.addWorkspace('x'));
         made.at(-1).name = name;
       }
       // (What's saved and closed, as the palette asks for it.)
       Sessions.saved = () => names.map((name, i) => ({ id: 'pb' + i, name, savedAt: 0, tabs: 3, splits: 0 }));
       const gone = (kind) => names.map((title, i) => ({ id: i, kind, title, url: ADDRESS, tabs: 3, closedAt: 0 }));
       results.replaceChildren();
       s.openPalette();
       await until(() => results.querySelector('[role="option"] .title'), 5000).catch(() => expect(false, 'nothing listed'));
       const keys = [...results.querySelectorAll('.hint')].find((el) => el.textContent === 'Ctrl+T');
       expect(keys && !keys.dir, 'a command’s keys run their own way, or aren’t listed');
       for (const kind of ['window', 'tab']) {
         Sessions.closed = () => gone(kind);
         type('pbamong' + (kind === 'tab' ? ' ' : ''));
         const said = kind === 'window' ? 'Reopen window: ' : 'Reopen ' + names[0].slice(0, 10);
         await until(() => [...results.querySelectorAll('.title')].some((el) => el.textContent.startsWith(said)), 5000).catch(() => expect(false, 'a closed ' + kind + ' isn’t listed'));
         // (A workspace's, a session's and the closed one's.)
         await bothWays(doc, async () => {
           for (const name of names) await keepsBeginning('the palette', doc, '#results .title', name, 3);
           if (kind === 'tab') await keepsBeginning('the palette’s addresses', doc, '#results .hint', ADDRESS, 2);
         });
         const counts = [...results.querySelectorAll('.hint')].filter((el) => el.textContent === '3 tabs');
         expect(counts.length === (kind === 'window' ? 4 : 2) && !counts.some((el) => el.dir), 'a count runs its own way, or isn’t listed: ' + counts.length);
       }
       type(ADDRESS);
       await until(() => results.querySelector('.title')?.textContent === 'Go to ' + ADDRESS, 5000).catch(() => expect(false, 'going to an address isn’t listed: ' + results.querySelector('.title')?.textContent));
       await bothWays(doc, () => keepsBeginning('going to an address', doc, '#results li:first-child .title', ADDRESS));
     } finally {
       Object.assign(Sessions, { saved, closed });
       s.closePalette({ refocus: false });
       s.workspaces = s.workspaces.filter((w) => !made.includes(w));
       s.sendState();
     }`,
  ],
];
