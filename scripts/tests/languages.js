/**
 * @file
 * The checks of languages: the display language, right to left, spell check,
 * translation. Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is [title, body] or [title,
 * body, { content }].
 */
module.exports = [
  [
    'languages: Georgian chosen in Settings, the interface is in it (our text, the settings page, Firefox’s own from its language pack, installed with the browser); back to Windows’ language, in Windows’ language again (not Firefox’s English, if Windows isn’t in English)',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const georgian = /[ა-ჰ]/;
     const firefox = new Localization(['toolkit/global/commonDialog.ftl'], true);
     let tab = null;
     try {
       expect(L10n.t('menus-command-new-tab') === 'New tab' && firefox.formatValueSync('common-dialog-title-unknown') === 'Unknown', 'not in English to begin with');
       await until(async () => (await AddonManager.getAddonByID('langpack-ka@firefox.mozilla.org'))?.isActive, 20000).catch(() => expect(false, 'Firefox’s Georgian language pack isn’t installed'));
       await Mosaic.settings.set(s, 'displayLanguage', 'ka');
       await until(() => Services.locale.appLocaleAsBCP47 === 'ka', 5000).catch(() => expect(false, 'not in Georgian: ' + Services.locale.appLocaleAsBCP47));
       expect(georgian.test(L10n.t('menus-command-new-tab')), 'our text not in Georgian: ' + L10n.t('menus-command-new-tab'));
       await until(() => georgian.test(firefox.formatValueSync('common-dialog-title-unknown')), 5000).catch(() => expect(false, 'Firefox’s own text not in Georgian: ' + firefox.formatValueSync('common-dialog-title-unknown')));
       s.openSettingsPage('languages');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       await until(() => georgian.test(doc()?.querySelector('[data-l10n-id="settings-display-language"]')?.textContent ?? ''), 10000).catch(() => expect(false, 'the settings page not in Georgian'));
       // (The choice shows once the page has its settings, a moment after its text.)
       await until(() => doc().documentElement.lang === 'ka' && doc().getElementById('display-language').value === 'ka', 5000).catch(() => expect(false, 'its page’s language, or the choice shown: ' + doc().documentElement.lang + ' ' + doc().getElementById('display-language').value));
       // Windows' language: Windows' own (its list of languages, an empty
       // choice), not Firefox's default, whatever Windows is in.
       await Mosaic.settings.set(s, 'displayLanguage', '');
       const windows = L10n.windows();
       await until(() => Services.locale.appLocaleAsBCP47 === windows, 5000).catch(() => expect(false, 'not in Windows’ language (' + windows + '): ' + Services.locale.appLocaleAsBCP47));
       expect(Services.prefs.getCharPref('intl.locale.requested', 'unset') === '', 'not set to Windows’ languages: ' + Services.prefs.getCharPref('intl.locale.requested', 'unset'));
       if (windows === 'en-US') expect(L10n.t('menus-command-new-tab') === 'New tab', 'our text not in English again: ' + L10n.t('menus-command-new-tab'));
     } finally {
       Services.prefs.clearUserPref('intl.locale.requested');
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'languages: Arabic chosen, the window runs right to left (the strip from the right, the window’s buttons at the left, the address bar’s engine at its right end, a split’s first pane on the right, each page where its pane is, Firefox’s own text from its language pack); back to Windows’ language, in it again (left to right, unless Windows’ runs right to left)',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const arabic = /[ء-ي]/;
     const firefox = new Localization(['toolkit/global/commonDialog.ftl'], true);
     const shellDoc = () => s.shellView.frame.contentDocument;
     const box = (el) => el.getBoundingClientRect();
     const opened = [s.newTopTab(), s.newTopTab()];
     let splitTabs = [];
     try {
       await until(async () => (await AddonManager.getAddonByID('langpack-ar@firefox.mozilla.org'))?.isActive, 20000).catch(() => expect(false, 'Firefox’s Arabic language pack isn’t installed'));
       s.split('row');
       const group = s.activeGroup();
       await until(() => group.layout.isSplit && s.geometry.panes.length === 2);
       splitTabs = group.layout.tabs();
       // Each pane's place, first and second, and where its page is.
       const panes = () => {
         const [a, b] = [group.layout.root.a, group.layout.root.b].map((node) => s.geometry.panes.find((p) => p.id === node.id));
         const page = (p) => box(document.getElementById(s.tabs.get(p.tabId).gtab.linkedPanel));
         return { a: a.rect, b: b.rect, pageA: page(a), pageB: page(b) };
       };
       const pagesInPlace = (p) => Math.abs(p.pageA.x - p.a.x) <= 4 && Math.abs(p.pageB.x - p.b.x) <= 4;
       await until(() => !s.paneMotion, 5000).catch(() => {});
       expect(panes().a.x < panes().b.x && pagesInPlace(panes()), 'not left to right to begin with: ' + JSON.stringify(panes()));
       await Mosaic.settings.set(s, 'displayLanguage', 'ar');
       await until(() => Services.locale.isAppLocaleRTL && shellDoc().documentElement.dir === 'rtl', 10000).catch(() => expect(false, 'not right to left: ' + Services.locale.appLocaleAsBCP47 + ' ' + shellDoc().documentElement.dir));
       await until(() => panes().a.x > panes().b.x && pagesInPlace(panes()), 5000).catch(() => expect(false, 'the split not turned round, or its pages not where their panes are: ' + JSON.stringify(panes())));
       await until(() => arabic.test(firefox.formatValueSync('common-dialog-title-unknown')), 5000).catch(() => expect(false, 'Firefox’s own text not in Arabic: ' + firefox.formatValueSync('common-dialog-title-unknown')));
       const d = shellDoc();
       const [first, second] = [...d.querySelectorAll('#tabs > .tab[data-id]')];
       expect(first && second && box(first).x > box(second).x, 'the strip doesn’t run from the right');
       expect(box(d.getElementById('window-controls')).right < innerWidth / 2, 'the window’s buttons aren’t at the left');
       const field = box(d.getElementById('address'));
       expect(box(d.getElementById('engine')).x > field.x + field.width / 2, 'the engine isn’t at the address bar’s right end');
       await Mosaic.settings.set(s, 'displayLanguage', '');
       const windows = L10n.windows();
       await until(() => Services.locale.appLocaleAsBCP47 === windows, 10000).catch(() => expect(false, 'not in Windows’ language (' + windows + '): ' + Services.locale.appLocaleAsBCP47));
       if (!Services.locale.isAppLocaleRTL) {
         await until(() => shellDoc().documentElement.dir === 'ltr', 10000).catch(() => expect(false, 'not left to right again'));
         await until(() => panes().a.x < panes().b.x && pagesInPlace(panes()), 5000).catch(() => expect(false, 'the split not back the right way round: ' + JSON.stringify(panes())));
       }
     } finally {
       Services.prefs.clearUserPref('intl.locale.requested');
       for (const tab of [...opened, ...splitTabs.map((id) => s.tabs.get(id))]) if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'spell check: Settings > Languages lists the dictionaries (the browser’s own; one added, which can be removed), one turned on and off, spell check off and on; Mozilla’s list offered, a language once, not those there; a text box’s menu has Spell check: its languages ticked, one chosen for the site, spelling off and on in the box; a sandbox’s tab’s languages aren’t chosen; the added one removed',
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const { FileUtils } = ChromeUtils.importESModule('resource://gre/modules/FileUtils.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Spelling } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Spelling.sys.mjs');
     const ID = 'smoke-dictionary@example.com';
     const BOX = 'data:text/html,<textarea style="position:fixed;inset:0;width:100%;height:100%">helo wrold</textarea>';
     const opened = [];
     let step = '';
     // A text box's Spell check submenu, its items ("… ✓" ticked), from a
     // right-click on its first word once it's been clicked into.
     const spellMenu = async (tab) => {
       s.closeMenu({ refocus: false });
       const pane = s.geometry.panes.find((p) => p.tabId === tab.id);
       if (!tab.clickedInto) {
         for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, pane.rect.x + 60, pane.rect.y + 12, { button: 0, clickCount: 1 });
         tab.clickedInto = true;
         await wait(1000);
       }
       window.synthesizeMouseEvent('contextmenu', pane.rect.x + 30, pane.rect.y + 12, { button: 2, clickCount: 1 });
       await until(() => s.menu?.kind === 'page');
       const menu = s.menuView.frame.contentDocument;
       const opener = await until(() => [...menu.querySelectorAll('#panel .item[aria-haspopup]')].find((b) => b.textContent.includes('Spell check')));
       opener.click();
       const sub = await until(() => menu.querySelector('.submenu'));
       const items = [...sub.querySelectorAll('.item')];
       return { items, names: items.map((b) => b.textContent.trim() + (b.querySelector('.check') ? ' ✓' : '')).join(' | ') };
     };
     const boxTab = async (userContextId) => {
       const tab = s.openTab(BOX, { userContextId, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
       opened.push(tab);
       s.showTab(tab);
       await until(() => s.urlOf(tab).startsWith('data:') && !tab.gtab.hasAttribute('busy'));
       await wait(500);
       return tab;
     };
     try {
       step = 'settings';
       await AddonManager.installTemporaryAddon(new FileUtils.File(PathUtils.join(PathUtils.profileDir, 'test-extensions', 'dictionary')));
       await until(() => Spelling.installed().includes('eo-XT'));
       s.openSettingsPage('languages');
       const settingsTab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t).includes('settings.html')));
       opened.push(settingsTab);
       const doc = () => settingsTab.gtab.linkedBrowser.contentDocument;
       const row = (name) => [...(doc()?.querySelectorAll('#spell-languages .row') ?? [])].find((r) => r.querySelector('.name')?.textContent.startsWith(name));
       const toggle = (name) => row(name)?.querySelector('.toggle');
       await until(() => row('English') && row('Esperanto'));
       expect(!row('English').querySelector('.button') && row('Esperanto').querySelector('.button')?.textContent === 'Remove', 'not only the added one can be removed');
       expect(toggle('English').checked && toggle('English').disabled && !toggle('Esperanto').checked, 'not English alone, on (and not to be turned off)');
       toggle('Esperanto').click();
       await until(() => Services.prefs.getCharPref('spellchecker.dictionary', '') === 'en-US,eo-XT', 5000);
       await until(() => toggle('Esperanto').checked && !toggle('English').disabled);
       const all = doc().querySelector('[data-setting="spellcheck"]');
       all.click();
       await until(() => Services.prefs.getIntPref('layout.spellcheckDefault') === 0 && toggle('English').disabled, 5000);
       all.click();
       await until(() => Services.prefs.getIntPref('layout.spellcheckDefault') === 1 && !toggle('English').disabled, 5000);
       step = 'Mozilla’s list';
       doc().getElementById('spell-add').click();
       const offeredRows = () => [...doc().querySelectorAll('#spell-offered .row:not(.empty)')];
       await until(() => offeredRows().length > 30, 20000).catch(() => expect(false, 'not offered: ' + doc().getElementById('spell-offered').textContent));
       const codes = (await Spelling.offered()).map((d) => d.code);
       expect(new Set(codes).size === codes.length && codes.includes('de-DE') && !codes.includes('en-US') && !codes.includes('eo-XT'), 'not a language once, or not without those there: ' + codes.slice(0, 20).join());
       const find = doc().getElementById('spell-find');
       find.value = 'de-DE';
       find.dispatchEvent(new (doc().defaultView.Event)('input'));
       await until(() => offeredRows().length === 1 && offeredRows()[0].querySelector('.name').textContent === 'German (Germany)');
       step = 'a text box’s menu';
       const tab = await boxTab(0);
       let menu = await spellMenu(tab);
       expect(menu.names === 'Check spelling in this box ✓ | English (United States) ✓ | Esperanto (Tromelin Island) ✓ | Languages…', 'its menu: ' + menu.names);
       menu.items.find((b) => b.textContent.includes('Esperanto')).click();
       await wait(800);
       menu = await spellMenu(tab);
       expect(menu.names === 'Check spelling in this box ✓ | English (United States) ✓ | Esperanto (Tromelin Island) | Languages…', 'one not chosen: ' + menu.names);
       menu.items.find((b) => b.textContent.includes('Check spelling')).click();
       await wait(800);
       menu = await spellMenu(tab);
       expect(menu.names === 'Check spelling in this box | Languages…', 'spelling not off in the box: ' + menu.names);
       menu.items.find((b) => b.textContent.includes('Check spelling')).click();
       await wait(800);
       menu = await spellMenu(tab);
       expect(menu.names.startsWith('Check spelling in this box ✓ | English'), 'spelling not on again: ' + menu.names);
       step = 'a sandbox’s tab';
       const sandboxed = await boxTab(Mosaic.sandboxes.create().userContextId);
       menu = await spellMenu(sandboxed);
       expect(menu.names === 'Check spelling in this box ✓ | Languages…', 'a sandbox’s tab’s languages offered: ' + menu.names);
       s.closeMenu({ refocus: false });
       step = 'removing it';
       row('Esperanto').querySelector('.button').click();
       await until(() => !Spelling.installed().includes('eo-XT') && !row('Esperanto'), 10000);
       expect(!(await AddonManager.getAddonByID(ID)), 'not uninstalled');
       expect(!Services.prefs.getCharPref('spellchecker.dictionary', '').includes('eo-XT'), 'still turned on');
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       s.closeMenu({ refocus: false });
       await (await AddonManager.getAddonByID(ID))?.uninstall();
       Services.prefs.clearUserPref('spellchecker.dictionary');
       Services.prefs.clearUserPref('layout.spellcheckDefault');
       s.askToClose(opened.filter((t) => s.tabs.has(t.id)));
     }`,
  ],
  [
    'audit: languages: Same as Windows is Windows\' languages (a default of "", and choosing it writes that), not English',
    `const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const had = Services.prefs.prefHasUserValue('intl.locale.requested') ? Services.prefs.getCharPref('intl.locale.requested') : null;
     try {
     const fallback = Services.prefs.getDefaultBranch('').getCharPref('intl.locale.requested', 'none');
     expect(fallback === '', 'no default of Windows languages: ' + fallback);
     L10n.choose('');
     const os = Cc['@mozilla.org/intl/ospreferences;1'].getService(Ci.mozIOSPreferences).systemLocales;
     expect(L10n.chosen() === '', 'a language still chosen: ' + L10n.chosen());
     expect(Services.locale.requestedLocales.join() === os.join(), 'not Windows languages: ' + Services.locale.requestedLocales.join() + ' / ' + os.join());
     } finally {
     if (had === null) Services.prefs.clearUserPref('intl.locale.requested');
     else Services.prefs.setCharPref('intl.locale.requested', had);
     }`,
  ],
  [
    "audit: settings page right to left: Back arrows turned round, an open release's marker unlike a closed one's",
    `let tab = null;
     try {
     s.openSettingsPage('about');
     tab = s.focusedTab();
     const doc = () => tab.gtab.linkedBrowser.contentDocument;
     await until(() => doc()?.getElementById('changelog-list'), 10000);
     const d = doc();
     const was = d.documentElement.dir;
     d.documentElement.dir = 'rtl';
     try {
     const style = (el, pseudo) => d.defaultView.getComputedStyle(el, pseudo ?? null);
     expect(style(d.querySelector('.back svg')).transform !== 'none' && style(d.querySelector('.back-link svg')).transform !== 'none', 'Back arrows not turned round');
     const release = (open) => {
      const box = d.createElement('details');
      box.className = 'release';
      box.open = open;
      box.append(d.createElement('summary'));
      d.getElementById('changelog-list').append(box);
      return box;
     };
     const opened = release(true);
     const closed = release(false);
     const a = style(opened.firstChild, '::before').transform;
     const b = style(closed.firstChild, '::before').transform;
     opened.remove();
     closed.remove();
     expect(a !== b, 'open and closed release notes look the same: ' + a);
     } finally {
     d.documentElement.dir = was;
     }
     } finally {
     if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    "audit: languages: a right-to-left name is kept apart in English text; an English one isn't marked; a message choosing by a word still works",
    `const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const FSI = String.fromCharCode(0x2068);
     const PDI = String.fromCharCode(0x2069);
     const hebrew = String.fromCharCode(0x5e2, 0x5d1, 0x5d5, 0x5d3, 0x5d4);
     const tip = L10n.t('shell-tab-group-tip', { name: hebrew, count: 3 });
     expect(tip.includes(FSI + hebrew + PDI), 'a Hebrew name not kept apart: ' + JSON.stringify(tip));
     const latin = L10n.t('shell-tab-group-tip', { name: 'Work (2)', count: 3 });
     expect(!latin.includes(FSI), 'an English name marked in English: ' + JSON.stringify(latin));
     const label = L10n.t('shell-sandbox-label', { kind: 'private', number: 1 });
     expect(label === 'Private 1', 'a message choosing by a word broken: ' + JSON.stringify(label));`,
  ],
  [
    "audit: Firefox's language packs: every one installed",
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const codes = ['ar', 'bn', 'cs', 'de', 'es-ES', 'fa', 'fr', 'he', 'hi-IN', 'id', 'it', 'ja', 'ka', 'ko', 'nl', 'pl', 'pt-BR', 'ru', 'th', 'tr', 'uk', 'ur', 'vi', 'zh-CN', 'zh-TW'];
     const missing = async () => {
     const out = [];
     for (const code of codes) if (!(await AddonManager.getAddonByID('langpack-' + code + '@firefox.mozilla.org'))) out.push(code);
     return out;
     };
     await until(async () => (await missing()).length === 0, 20000).catch(() => {});
     const left = await missing();
     expect(left.length === 0, 'Firefox language packs not installed (the package must take distribution/extensions): ' + left.join(', '));`,
  ],
];
