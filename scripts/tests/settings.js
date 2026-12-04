/**
 * @file
 * The checks of the settings page: appearance, the accent colour, high
 * contrast, startup, default browser, About. Run by scripts/test.js (its
 * header has how), in the order scripts/tests/index.js lists the files; each
 * is [title, body] or [title, body, { content }].
 */
module.exports = [
  [
    'the accent colour: chosen in settings (ours, Windows’ own, or one picked), it’s every page of ours’ at once, the window’s and the sidebar’s too; blue, as it was',
    `const { Accent } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Accent.sys.mjs');
     const { SETTINGS_URL } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     const accentIn = (doc) => doc.defaultView.getComputedStyle(doc.documentElement).getPropertyValue('--accent').trim();
     const tab = s.newTopTab();
     s.load(tab, SETTINGS_URL);
     const page = () => tab.gtab.linkedBrowser.contentDocument;
     // (The settings page is a big one now, its filter lists' catalogue and all: a while, late in a run.)
     await until(() => page()?.querySelectorAll('#accent .swatch').length === Accent.presets().length + 2, 30000);
     expect(page().querySelector('#accent [aria-checked=true]')?.dataset.value === 'blue', 'blue isn’t what’s chosen, as it starts');
     const blue = accentIn(page());
     // A swatch clicked: that colour, in every page of ours.
     page().querySelector('#accent .swatch[data-value=purple]').click();
     const purple = Accent.presets().find((p) => p.id === 'purple');
     await until(() => [purple.light, purple.dark].includes(accentIn(s.shellView.frame.contentDocument)));
     expect(accentIn(page()) === accentIn(s.shellView.frame.contentDocument) && accentIn(s.sidebarView.window.document) === accentIn(page()), 'not every page’s');
     await until(() => page().querySelector('#accent [aria-checked=true]')?.dataset.value === 'purple');
     // The colour well opens on the colour showing (not black); a colour
     // tried there, then the dialog cancelled (it says its first colour
     // again): the accent as it was, nothing picked.
     const well = page().querySelector('#accent .own input');
     expect([purple.light, purple.dark].includes(well.value), 'the colour well is not on the colour showing: ' + well.value);
     well.dispatchEvent(new Event('click'));
     const opened = well.value;
     well.value = '#123456';
     well.dispatchEvent(new Event('input'));
     await until(() => Accent.choice() === '#123456' && page().querySelector('#accent .own.picked')); // (shown there too: cancelled before it, the page doesn’t know there’s one to undo)
     well.value = opened;
     well.dispatchEvent(new Event('input'));
     well.dispatchEvent(new Event('change'));
     await until(() => Accent.choice() === 'purple');
     await until(() => !page().querySelector('#accent .own.picked')).catch(() => expect(false, 'a colour still shown as picked after cancelling'));
     // Cancelled as the colour's taken, before the page has heard that it was:
     // the same.
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     await until(() => well.value === opened);
     let heard = null; // (whether the page had, as it was cancelled)
     const forget = Store.instance.onChange((change) => {
       if (change?.key !== 'accent' || heard !== null) return;
       heard = !!page().querySelector('#accent .own.picked');
       well.value = opened;
       well.dispatchEvent(new Event('input'));
       well.dispatchEvent(new Event('change'));
     });
     well.dispatchEvent(new Event('click'));
     well.value = '#123456';
     well.dispatchEvent(new Event('input'));
     await until(() => heard !== null);
     forget();
     expect(!heard, 'the page had already heard of the colour');
     await until(() => Accent.choice() === 'purple').catch(() => expect(false, 'a colour cancelled at once stayed: ' + Accent.choice()));
     await until(() => !page().querySelector('#accent .own.picked') && well.value === opened).catch(() => expect(false, 'a colour cancelled at once still shown as picked'));
     // One picked; Windows’ own; nonsense, not.
     Accent.set('#12b886');
     await until(() => accentIn(s.shellView.frame.contentDocument).includes('#12b886'));
     await until(() => page().querySelector('#accent .own.picked'));
     Accent.set('windows');
     await until(() => accentIn(s.shellView.frame.contentDocument).includes('AccentColor'));
     Accent.set('nonsense');
     expect(Accent.choice() === 'windows', 'nonsense was taken');
     // Blue again: every page’s own, no stylesheet of ours.
     Accent.set('blue');
     await until(() => accentIn(page()) === blue && !Accent.sheet);
     s.askToClose([tab]);`,
  ],
  [
    'medium: settings: \'Restart now\' asks first through quit-application-requested and stays if that is cancelled',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     let seen = null;
     const observer = { observe(subject, topic, data) { seen = data; subject.QueryInterface(Ci.nsISupportsPRBool).data = true; } };
     Services.obs.addObserver(observer, 'quit-application-requested');
     try {
     await Mosaic.settings.act(s, 'restart');
     expect(seen === 'restart', 'not asked before restarting: ' + seen);
     expect(!Services.startup.shuttingDown, 'restarted though it was cancelled');
     } finally {
     Services.obs.removeObserver(observer, 'quit-application-requested');
     }`,
  ],
  [
    'medium: settings: mosaic.json is read as it is, and while it\'s not been read (another program holding it) nothing\'s written over it',
    `const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const st = Store.instance;
     const data = st.read();
     expect(data && typeof data.settings === 'object' && typeof data.state === 'object', 'the file not read: ' + JSON.stringify(data));
     const before = st.unread;
     let refused = false;
     try {
     st.unread = true;
     try {
     await st.file._beforeSave();
     } catch {
     refused = true;
     }
     } finally {
     st.unread = before;
     }
     expect(refused, 'written over the file before it was read');`,
  ],
  [
    'medium: settings: the browsing history row says older downloads go with it',
    `const html = await (await fetch('chrome://mosaic/content/ui/pages/settings.html')).text();
     expect(html.includes('data-l10n-id="settings-clear-history-about-downloads"'), 'the history row has not the downloads wording');
     expect(!html.includes('data-l10n-id="settings-clear-history-about"'), 'the old wording still used');`,
  ],
  [
    'medium: store: once mosaic.json can be read, what it has wins over what was set meanwhile (a list set meanwhile doesn\'t replace it); keys only set meanwhile are kept and written',
    `const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const Impl = Store.instance.constructor;
     const path = PathUtils.join(PathUtils.tempDir, 'pb-store-check.json');
     const st = new Impl();
     st.file.path = path;
     try {
     await IOUtils.writeUTF8(path, JSON.stringify({ settings: { 'sessions.saved': ['a', 'b'], kept: 1 }, state: { 'home.icons': { x: 'y' } } }));
     st.read = () => null;
     expect(st.getSetting('sessions.saved') === null && st.unread, 'read though it could not be');
     st.setSetting('sessions.saved', ['new']);
     st.setState('home.icons', {});
     st.setState('meanwhile', 2);
     delete st.read;
     await until(() => !st.unread, 5000);
     expect(JSON.stringify(st.getSetting('sessions.saved')) === JSON.stringify(['a', 'b']), 'the list set meanwhile won: ' + JSON.stringify(st.getSetting('sessions.saved')));
     expect(st.getState('home.icons')?.x === 'y', 'the icons set meanwhile won');
     expect(st.getState('meanwhile') === 2 && st.getSetting('kept') === 1, 'a key set meanwhile, or one the file had, lost');
     await until(async () => JSON.parse(await IOUtils.readUTF8(path)).state.meanwhile === 2, 5000);
     } finally {
     await wait(800);
     await st.file.finalize().catch(() => {});
     await IOUtils.remove(path, { ignoreAbsent: true });
     await IOUtils.remove(path + '.tmp', { ignoreAbsent: true });
     }`,
  ],
  [
    'Windows’ high contrast (forced colours): the window’s views and our pages follow it, and a settings switch that’s on is told from one that’s off',
    `const PREF = 'ui.useAccessibilityTheme';
     let tab = null;
     Services.prefs.setIntPref(PREF, 1);
     try {
       await until(() => s.shellView.frame.contentWindow.matchMedia('(forced-colors)').matches, 5000).catch(() => expect(false, 'the window’s views don’t follow it'));
       s.openSettingsPage();
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const [on, off] = await until(() => {
         const on = doc()?.querySelector('.toggle:checked');
         const off = doc()?.querySelector('.toggle:not(:checked)');
         return on && off && [on, off];
       }, 10000).catch(() => expect(false, 'no switches on the settings page, on and off'));
       const win = doc().defaultView;
       expect(win.matchMedia('(forced-colors: active)').matches, 'the settings page doesn’t follow it');
       const look = (el) => win.getComputedStyle(el).backgroundColor + ' ' + win.getComputedStyle(el).borderTopColor;
       expect(look(on) !== look(off), 'a switch that’s on looks as one that’s off: ' + look(on));
     } finally {
       Services.prefs.clearUserPref(PREF);
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'settings: a damaged mosaic.json (a power cut halfway through a write) is kept aside, and what it had before its last write read instead and put back in its place',
    `const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const Impl = Store.instance.constructor;
     const dir = PathUtils.join(PathUtils.tempDir, 'pb-store-damaged-' + Date.now());
     const path = PathUtils.join(dir, 'mosaic.json');
     const st = new Impl();
     st.file.path = path;
     st.backupPath = PathUtils.join(dir, 'mosaic-backup.json');
     try {
       await IOUtils.makeDirectory(dir, { createAncestors: true });
       await IOUtils.writeUTF8(st.backupPath, JSON.stringify({ settings: { sandboxedSites: ['kept.example'] }, state: { kept: 1 } }));
       await IOUtils.writeUTF8(path, '{"settings": {"sandboxedSites": ["kept.exa');
       const data = st.read();
       expect(data?.settings?.sandboxedSites?.[0] === 'kept.example' && data.state.kept === 1, 'not what it had before its last write: ' + JSON.stringify(data));
       const names = (await IOUtils.getChildren(dir)).map((p) => PathUtils.filename(p));
       const aside = names.find((name) => name.endsWith('.corrupt'));
       expect(aside && (await IOUtils.readUTF8(PathUtils.join(dir, aside))).includes('kept.exa'), 'the damaged file not kept aside: ' + names);
       expect(JSON.parse(await IOUtils.readUTF8(path)).state?.kept === 1, 'what it had not put back in its place');
     } finally {
       await st.file.finalize().catch(() => {});
       await IOUtils.remove(dir, { recursive: true, ignoreAbsent: true });
     }`,
  ],
  [
    'on startup: after a crash (or Windows restarting) it starts as it always does, not with Firefox’s page asking to restore the session',
    // (Marionette turns it off itself, for every test: it's looked for in our
    // defaults as they're built.)
    `const ours = await (await fetch('resource:///defaults/preferences/firefox-branding.js')).text();
     expect(ours.split('\\n').some((line) => line.trim() === 'pref("browser.sessionstore.resume_from_crash", false);'), 'resuming from a crash is left on in our defaults');`,
  ],
  [
    'audit: on startup: Settings says the tabs won\'t come back when Firefox\'s settings clear history as it closes',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const names = ['privacy.sanitize.sanitizeOnShutdown', 'privacy.clearOnShutdown_v2.browsingHistoryAndDownloads'];
     const saved = names.map((n) => [n, Services.prefs.prefHasUserValue(n) ? Services.prefs.getBoolPref(n) : null]);
     try {
     expect(!(await Mosaic.settings.state(s)).general.sessionNotKept, 'said not kept to begin with');
     Services.prefs.setBoolPref(names[1], true);
     Services.prefs.setBoolPref(names[0], true);
     expect((await Mosaic.settings.state(s)).general.sessionNotKept, 'not said that the tabs will not come back');
     } finally {
     for (const [n, v] of saved) {
     if (v === null) Services.prefs.clearUserPref(n);
     else Services.prefs.setBoolPref(n, v);
     }
     }`,
  ],
  [
    'audit: settings page in forced colours: switches, search box, swatches, the chosen option and the progress bar drawn in system colours',
    `let tab = null;
     try {
     s.openSettingsPage('general');
     tab = s.focusedTab();
     const browser = tab.gtab.linkedBrowser;
     const doc = () => browser.contentDocument;
     await until(() => doc()?.querySelector('#accent .swatch') && doc().querySelector('.segmented button[aria-checked="true"]'), 10000);
     browser.browsingContext.forcedColorsOverride = 'active';
     await until(() => doc().defaultView.matchMedia('(forced-colors: active)').matches, 5000);
     const style = (sel) => doc().defaultView.getComputedStyle(doc().querySelector(sel));
     expect(style('.toggle').borderTopStyle === 'solid' && style('.toggle').forcedColorAdjust === 'none', 'switches drawn as before');
     expect(style('.search').borderTopStyle === 'solid', 'the search box has no edge');
     expect(style('.swatch').borderTopStyle === 'solid' && style('.swatch').forcedColorAdjust === 'none', 'swatches lose their colours');
     expect(style('.segmented button[aria-checked="true"]').forcedColorAdjust === 'none', 'the chosen option not marked');
     expect(style('.progress').borderTopStyle === 'solid', 'the progress bar has no edge');
     } finally {
     if (tab) {
     try { tab.gtab.linkedBrowser.browsingContext.forcedColorsOverride = 'none'; } catch {}
     if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }
     }`,
  ],
  [
    'audit: accent: text on a picked accent is whichever of white and dark blue is clearer',
    `const { Accent } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Accent.sys.mjs');
     const was = Accent.choice();
     try {
     Accent.set('#ffee00');
     Accent.apply();
     const pale = decodeURIComponent(Accent.sheet.spec);
     expect(pale.includes('--accent: #ffee00 !important; --on-accent: #10213f'), 'a pale accent doesn’t get dark text: ' + pale);
     Accent.set('#202060');
     Accent.apply();
     const deep = decodeURIComponent(Accent.sheet.spec);
     expect(deep.includes('--accent: #202060 !important; --on-accent: #ffffff'), 'a deep accent doesn’t get white text: ' + deep);
     Accent.set('purple');
     Accent.apply();
     const preset = decodeURIComponent(Accent.sheet.spec);
     expect(/--on-accent: #ffffff[\\s\\S]*--on-accent: #10213f/.test(preset), 'a preset doesn’t get white, then dark blue on the dark theme: ' + preset);
     } finally {
     Accent.set(was);
     Accent.apply();
     }`,
  ],
  [
    'site settings: a site’s page lists the user’s own ad blocking filters that name it (hiding, its scriptlets, blocking and letting through requests to it, or on its pages), each with what it does; not those for every site nor those leaving it out; Remove takes one out of them',
    `const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const shields = Shields.instance;
     const was = shields.myFilters();
     const ours = [
       'example.org##.pb-ad-box',
       'other.test,www.example.org##.pb-x',
       '||ads.example.org^',
       '@@||cdn.example.org^$script',
       '||tracker.test^$domain=example.org|other.test',
       'example.org##+js(set, pbFlag, 1)',
     ];
     const others = ['##.pb-generic', '~example.org##.pb-not', 'unrelated.test##.pb-z', '||tracker.test^$domain=~example.org'];
     let tab = null;
     try {
       shields.setFilters([...ours, ...others].join('\\n') + '\\n');
       s.openSettingsPage('sites/example.org');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const rows = () => [...(doc()?.querySelectorAll('#site-filters-card .row') ?? [])];
       await until(() => doc()?.getElementById('site-filters') && !doc().getElementById('site-filters').hidden && rows().length === ours.length, 10000).catch(() => expect(false, 'not listed: ' + rows().map((r) => r.dataset.line).join(' | ')));
       expect(rows().map((r) => r.dataset.line).join('|') === ours.join('|'), 'not those that name it: ' + rows().map((r) => r.dataset.line).join(' | '));
       const about = (line) => rows().find((r) => r.dataset.line === line)?.querySelector('.about')?.textContent;
       expect(about('example.org##.pb-ad-box') === 'Hides what matches on its pages', 'hiding: ' + about('example.org##.pb-ad-box'));
       expect(about('@@||cdn.example.org^$script') === 'Lets requests that match through', 'letting through: ' + about('@@||cdn.example.org^$script'));
       expect(about('||ads.example.org^') === 'Blocks requests that match', 'blocking: ' + about('||ads.example.org^'));
       expect(about('example.org##+js(set, pbFlag, 1)') === 'Changes how its pages run', 'a scriptlet: ' + about('example.org##+js(set, pbFlag, 1)'));
       // Removed from its page: out of the user's filters, the rest kept.
       rows().find((r) => r.dataset.line === 'example.org##.pb-ad-box').querySelector('button').click();
       await until(() => !shields.myFilters().includes('pb-ad-box'), 5000).catch(() => expect(false, 'not taken out of the filters'));
       expect([...ours.slice(1), ...others].every((line) => shields.myFilters().includes(line)), 'another filter went with it: ' + shields.myFilters());
       await until(() => rows().length === ours.length - 1, 5000).catch(() => expect(false, 'still listed: ' + rows().length));
     } finally {
       shields.setFilters(was);
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
];
