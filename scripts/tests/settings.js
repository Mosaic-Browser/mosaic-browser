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
    "medium: settings: 'Restart now' asks first through quit-application-requested and stays if that is cancelled",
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
    "medium: settings: mosaic.json is read as it is, and while it's not been read (another program holding it) nothing's written over it",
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
    "medium: store: once mosaic.json can be read, what it has wins over what was set meanwhile (a list set meanwhile doesn't replace it); keys only set meanwhile are kept and written",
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
    "audit: on startup: Settings says the tabs won't come back when Firefox's settings clear history as it closes",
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
  [
    'what a profile has left of Tor and torrents, gone since 1.1.3, is cleared as the browser starts: their folders, settings and preferences; links from other apps set to open with Tor are asked about, not opened in a normal tab; a saved split’s Tor tab is an empty private tab, before that too, its address neither opened nor asked for its icon; none of it stays in the settings’ file or its backup; what isn’t theirs stays; so too if the settings’ file is only read later',
    `const { Leftovers } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Leftovers.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const store = Mosaic.store;
     const KEYS = ['externalLinks', 'shortcuts', 'extensionsAccess', 'home.splits', 'torrentsFinished', 'torrentsChoosing', 'torrentsPeerPort', 'torrentsFolders'];
     const was = Object.fromEntries(KEYS.map((key) => [key, store.getSetting(key)]));
     const folders = ['tor', 'torrents'].map((name) => PathUtils.join(PathUtils.profileDir, name));
     const P = Services.prefs;
     const SECRET = 'https://pb-tor-only.example/';
     const split = (id, more) => ({
       id, tree: { dir: 'row', ratio: 0.5, a: 0, b: 1 }, ...more,
       panes: [
         { tabs: [{ url: SECRET, title: 'pb secret page', sandbox: 1, private: true, tor: true }], active: 0, sticky: true },
         { tabs: [{ url: 'https://example.com/', title: 'Example', sandbox: 0, private: false, tor: false }], active: 0, sticky: false },
       ],
     });
     let group = null;
     try {
       store.setSetting('home.splits', [split('pbtor1', { name: 'pb secret page + Example', named: false }), split('pbtor2', { name: 'My own', named: true })]);
       // As it was kept: read as an empty private tab already, and opened so.
       const read = Mosaic.home.splits().find((x) => x.id === 'pbtor1');
       expect(read.panes[0].tabs[0].url === '' && read.panes[0].tabs[0].private && read.panes[1].tabs[0].url === 'https://example.com/', 'as it was kept: ' + JSON.stringify(read.panes));
       s.newTopTab();
       await until(() => s.isNewTabPage(s.focusedTab()));
       s.openSavedSplit(s.focusedTab().id, read);
       group = s.activeGroup();
       await until(() => group.layout.isSplit, 5000);
       const tabs = group.layout.panes().map((p) => s.tabs.get(p.active));
       expect(s.isNewTabPage(tabs[0]) && s.sandboxOf(tabs[0])?.private && !s.sandboxOf(tabs[1]), 'opened as: ' + tabs.map((t) => s.urlOf(t) + ' ' + JSON.stringify(s.sandboxOf(t))).join(' | '));
       // Everything that was theirs.
       store.setSetting('externalLinks', 'tor');
       store.setSetting('shortcuts', { 'new-tor-tab': ['Ctrl+Alt+F9'], 'tor-beside': [], 'new-private-tab': ['Ctrl+Alt+F8'] });
       store.setSetting('extensionsAccess', { 'pb-a@example.com': { tor: true, sandbox: false }, 'pb-b@example.com': { sandbox: true } });
       store.setSetting('torrentsFinished', [{ hash: 'x', name: 'pb-old-torrent' }]);
       store.setSetting('torrentsChoosing', { x: { magnet: 'magnet:?xt=urn:btih:x' } });
       store.setSetting('torrentsPeerPort', 51413);
       store.setSetting('torrentsFolders', ['C:/x']);
       P.setStringPref('mosaic.torrents.seeding', 'done');
       P.setIntPref('mosaic.torrents.upLimit', 100);
       P.setBoolPref('mosaic.helpers.confined', false);
       for (const folder of folders) {
         await IOUtils.makeDirectory(PathUtils.join(folder, 'within'), { createAncestors: true });
         await IOUtils.writeUTF8(PathUtils.join(folder, 'within', 'state'), 'x');
       }
       // (On the disk too, as they'd be: in the file, and in its backup.)
       const files = ['mosaic.json', 'mosaic-backup.json'].map((name) => PathUtils.join(PathUtils.profileDir, name));
       const theirs = async () => {
         const found = [];
         for (const file of files) if (/pb-tor-only|pb secret|pb-old-torrent/.test(await IOUtils.readUTF8(file))) found.push(PathUtils.filename(file));
         return found.join();
       };
       await store.file._save();
       await store.file._save();
       expect((await theirs()) === 'mosaic.json,mosaic-backup.json', 'not on the disk to begin with: ' + (await theirs()));
       await Leftovers.clear();
       expect(!(await theirs()), 'still on the disk, in ' + (await theirs()));
       expect(store.getSetting('externalLinks') === 'ask', 'links from other apps: ' + store.getSetting('externalLinks'));
       expect(JSON.stringify(store.getSetting('shortcuts')) === '{"new-private-tab":["Ctrl+Alt+F8"]}', 'the shortcuts: ' + JSON.stringify(store.getSetting('shortcuts')));
       expect(JSON.stringify(store.getSetting('extensionsAccess')) === '{"pb-a@example.com":{"sandbox":false},"pb-b@example.com":{"sandbox":true}}', 'extensions: ' + JSON.stringify(store.getSetting('extensionsAccess')));
       const kept = JSON.stringify(store.getSetting('home.splits'));
       expect(!/pb-tor-only|pb secret|"tor"/.test(kept) && kept.includes('https://example.com/') && kept.includes('My own'), 'the saved splits: ' + kept);
       expect(Mosaic.home.splits().length === 2 && Mosaic.home.splits()[1].panes[0].sticky, 'a saved split lost, or its pinned bar');
       const left = KEYS.filter((key) => key.startsWith('torrents') && store.getSetting(key) !== null);
       expect(!left.length, 'settings left: ' + left.join());
       const prefs = [...P.getChildList('mosaic.torrents.'), ...P.getChildList('mosaic.helpers.')].filter((name) => P.prefHasUserValue(name));
       expect(!prefs.length, 'preferences left: ' + prefs.join());
       for (const folder of folders) expect(!(await IOUtils.exists(folder)), 'left: ' + folder);
       // Nothing of theirs: nothing's written again.
       let written = 0;
       const stop = store.onChange(() => written++);
       await Leftovers.clear();
       stop();
       expect(!written, 'settings with nothing of theirs written again: ' + written);
       // The file read only later: as its settings are told of.
       store.unread = true;
       const clearing = Leftovers.clear();
       store.unread = false;
       await clearing;
       store.setSetting('externalLinks', 'tor');
       expect(store.getSetting('externalLinks') === 'ask', 'read later, and left: ' + store.getSetting('externalLinks'));
     } finally {
       for (const key of KEYS) store.setSetting(key, was[key]);
       for (const name of [...P.getChildList('mosaic.torrents.'), ...P.getChildList('mosaic.helpers.')]) P.clearUserPref(name);
       for (const folder of folders) await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
       if (group && s.groups.includes(group)) s.askToCloseGroup(group.id);
     }`,
  ],
  [
    'torrents that hadn’t finished in 1.1.3: what another program needs to go on with them is put in the downloads folder before theirs is deleted (each one’s .torrent file by its name, and a list with where each was going to and its magnet link), not one that had; it’s said once, over the window; if they can’t be put there, nothing’s deleted, nor left half there',
    `const { Leftovers } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Leftovers.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const store = Mosaic.store;
     const downloads = await Mosaic.downloads.folder();
     expect(downloads.startsWith(PathUtils.profileDir), 'not the test’s own downloads folder: ' + downloads);
     const folder = PathUtils.join(PathUtils.profileDir, 'torrents');
     const FOLDER = 'Unfinished torrents';
     const MAGNET = 'magnet:?xt=urn:btih:' + 'b'.repeat(40) + '&dn=pb+magnet';
     // As Transmission kept them: bencoded.
     const b = (v) =>
       typeof v === 'number' ? 'i' + v + 'e'
       : typeof v === 'string' ? new TextEncoder().encode(v).length + ':' + v
       : 'd' + Object.keys(v).sort().map((key) => b(key) + b(v[key])).join('') + 'e';
     const torrent = (name) => b({ announce: 'http://127.0.0.1/', info: { length: 5, name, pieces: 'x' } });
     const going = { 'done-date': 0, progress: { blocks: 'none' } };
     const put = async () => {
       for (const [path, text] of [
         ['Torrents/' + 'a'.repeat(40) + '.torrent', torrent('pb Ünfinished: a/b')],
         ['Resume/' + 'a'.repeat(40) + '.resume', b({ ...going, name: 'pb Ünfinished: a/b', destination: 'D:\\\\pb films' })],
         ['Torrents/' + 'b'.repeat(40) + '.magnet', MAGNET],
         ['Resume/' + 'b'.repeat(40) + '.resume', b({ ...going, name: 'pb magnet', destination: 'D:\\\\pb films' })],
         ['Torrents/' + 'c'.repeat(40) + '.torrent', torrent('pb had finished')],
         ['Resume/' + 'c'.repeat(40) + '.resume', b({ 'done-date': 1700000000, name: 'pb had finished', progress: { blocks: 'all' } })],
         ['Torrents/' + 'd'.repeat(40) + '.torrent', torrent('pb no progress kept')],
       ])
         await IOUtils.writeUTF8(PathUtils.join(folder, ...path.split('/')), text, { mode: 'overwrite' }).catch(async () => {
           await IOUtils.makeDirectory(PathUtils.join(folder, path.split('/')[0]), { createAncestors: true });
           await IOUtils.writeUTF8(PathUtils.join(folder, ...path.split('/')), text);
         });
     };
     const made = async () => (await IOUtils.getChildren(downloads)).filter((path) => PathUtils.filename(path).startsWith(FOLDER));
     const { unfinishedTorrents } = Leftovers;
     let telling = null;
     try {
       expect(!(await made()).length, 'there before it began: ' + (await made()).join());
       // Not put there: a file that can't be copied.
       await put();
       Leftovers.unfinishedTorrents = async () => [{ name: 'pb gone', folder: '', magnet: '', file: PathUtils.join(folder, 'gone.torrent') }];
       await Leftovers.clear();
       Leftovers.unfinishedTorrents = unfinishedTorrents;
       expect((await IOUtils.exists(folder)) && !(await made()).length, 'not put there, and theirs deleted, or left half there: ' + (await made()).join());
       expect(!store.getState('leftovers.torrents'), 'not put there, and it would be said that they were');
       // Put there.
       await Leftovers.clear();
       expect(!(await IOUtils.exists(folder)), 'theirs is still there');
       const [there, ...more] = await made();
       expect(there && !more.length, 'folders: ' + (await made()).join());
       const names = (await IOUtils.getChildren(there)).map((path) => PathUtils.filename(path)).sort();
       const own = names.find((name) => /^pb Ünfinished.*\\.torrent$/.test(name));
       expect(names.length === 3 && own && names.includes('pb no progress kept.torrent') && names.includes(FOLDER + '.txt'), 'in it: ' + names.join(' | '));
       expect((await IOUtils.readUTF8(PathUtils.join(there, own))) === torrent('pb Ünfinished: a/b'), 'its .torrent file isn’t the one there was');
       const list = await IOUtils.readUTF8(PathUtils.join(there, FOLDER + '.txt'));
       const lines = list.replace(/^\\ufeff/, '').trim().split('\\r\\n');
       expect(JSON.stringify(lines) === JSON.stringify(['pb magnet', 'D:\\\\pb films', MAGNET, '', 'pb no progress kept', 'pb no progress kept.torrent', '', 'pb Ünfinished: a/b', 'D:\\\\pb films', own]), 'the list: ' + JSON.stringify(lines));
       // Said once, and till it's answered.
       telling = Leftovers.tell();
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'torrents-kept', 5000).catch(() => expect(false, 'nothing said: ' + s.menu?.kind));
       const said = s.menuView.frame.contentDocument.body.textContent;
       expect(said.includes('3 torrents hadn’t finished') && said.includes('“' + FOLDER + '”') && said.includes('Open folder') && s.menu.stays, 'what’s said: ' + said);
       expect(store.getState('leftovers.torrents')?.count === 3, 'closed now, it wouldn’t be said again');
       s.runAskAction('ok', '{}');
       await telling;
       telling = null;
       expect(store.getState('leftovers.torrents') === null, 'answered, and it would be said again');
       await until(() => !s.menu, 5000);
       await Leftovers.clear();
       await Leftovers.tell();
       expect(!s.menu && (await made()).length === 1, 'said again, or made again');
     } finally {
       Leftovers.unfinishedTorrents = unfinishedTorrents;
       store.setState('leftovers.torrents', null);
       if (telling && s.menu) s.runAskAction('ok', '{}');
       for (const path of [folder, ...(await made())]) await IOUtils.remove(path, { recursive: true, ignoreAbsent: true });
     }`,
    { notOnLinux: '1.1.3, whose torrents these are, was for Windows alone' },
  ],
  [
    'settings: the first setting showing in a card has no divider above it, the ones before it hidden or not',
    `const { SETTINGS_URL } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     const tab = s.newTopTab();
     s.load(tab, SETTINGS_URL);
     const page = () => tab.gtab.linkedBrowser.contentDocument;
     try {
       await until(() => page()?.querySelector('#accent .swatch') && page().querySelector('#gaming-yield-gpu'), 30000);
       const look = (el) => page().defaultView.getComputedStyle(el);
       const line = (el) => parseFloat(look(el).borderTopWidth);
       const wrong = () =>
         [...page().querySelectorAll('.card')]
           .map((card) => [...card.children].filter((el) => look(el).display !== 'none'))
           .filter(([first]) => first?.classList.contains('row') && line(first))
           .map(([first]) => first.id || first.dataset.l10nId || first.textContent.trim().slice(0, 40));
       expect(!wrong().length, 'a divider above the first: ' + wrong().join(', '));
       const card = page().querySelector('#gaming-yield-gpu').closest('.card');
       const [first, second, ...rest] = card.querySelectorAll(':scope > .row');
       const was = first.hidden;
       first.hidden = false;
       expect(line(second) && rest.every(line), 'no divider between two that show');
       first.hidden = true;
       expect(!line(second) && rest.every(line), 'a divider above the first, the one before it hidden, or none after it');
       expect(parseFloat(look(second).borderTopLeftRadius) === parseFloat(look(card).borderTopLeftRadius) || parseFloat(look(second).borderTopLeftRadius) === 12, 'its corners aren’t the card’s');
       first.hidden = was;
     } finally {
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
];
