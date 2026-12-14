/**
 * @file
 * The checks of the command palette, commands and keyboard shortcuts. Run by
 * scripts/test.js (its header has how), in the order scripts/tests/index.js
 * lists the files; each is [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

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
];
