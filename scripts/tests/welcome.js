/**
 * @file
 * The checks of the welcome tour, and importing from other browsers. Run by
 * scripts/test.js (its header has how), in the order scripts/tests/index.js
 * lists the files; each is [title, body] or [title, body, { content }].
 */
const { NAMES } = require('./support/names');

module.exports = [
  [
    'the welcome: its seventeen steps, each with its picture and its words; a new profile’s first window has it, till it’s finished, the window’s controls put away and every shortcut off meanwhile; first a security level (Maximum chosen; Skip takes it, Continue the one chosen; each sets Settings’ own as it says), then Next, Back and the dots go through its steps; its import step finds the browsers on this computer and imports from one; finished, the controls and shortcuts back, and never again; the menu’s Import from another browser is that step alone, its tab closed once done',
    `Services.prefs.setBoolPref('mosaic.welcomed', false);
     Services.prefs.setBoolPref('mosaic.securityChosen', false);
     const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     // (What the security levels set, put back as it was after: the checks after have it as the test profile does.)
     const KEPT = ['dom.security.https_only_mode', 'network.trr.mode', 'network.trr.uri', 'network.trr.custom_uri', 'privacy.fingerprintingProtection', 'privacy.fingerprintingProtection.overrides', 'privacy.baselineFingerprintingProtection', 'privacy.fingerprintingProtection.pbmode', 'browser.safebrowsing.phishing.enabled', 'browser.safebrowsing.malware.enabled', 'browser.safebrowsing.downloads.enabled', ...Services.prefs.getChildList('mosaic.tracking.')];
     const P = Services.prefs;
     const read = (p) => (!P.prefHasUserValue(p) ? null : P.getPrefType(p) === P.PREF_INT ? ['int', P.getIntPref(p)] : P.getPrefType(p) === P.PREF_BOOL ? ['bool', P.getBoolPref(p)] : ['string', P.getStringPref(p)]);
     const write = (p, v) => (!v ? P.clearUserPref(p) : v[0] === 'int' ? P.setIntPref(p, v[1]) : v[0] === 'bool' ? P.setBoolPref(p, v[1]) : P.setStringPref(p, v[1]));
     const kept = Object.fromEntries(KEPT.map((p) => [p, read(p)]));
     const shieldsKept = Store.instance.getSetting('shieldsEnabled', true) !== false;
     // (And the filter lists the levels turn on: as they were, not built for each.)
     const listsKept = Store.instance.getSetting('shieldsListsOn', null);
     const levelKept = Store.instance.getSetting('securityLevel', null);
     const level = async () => {
       const p = (await Settings.state()).privacy;
       return [p.shieldsEnabled, p.httpsOnly, p.googleSafeBrowsing, p.fingerprinting, p.secureDns, p.dnsStrict].join();
     };
     const LEVELS = {
       maximum: 'true,true,true,strict,cloudflare-security,true',
       balanced: 'true,true,true,standard,cloudflare-security,false',
       minimum: 'false,false,true,standard,cloudflare-security,false',
       none: 'false,false,false,off,off,false',
     };
     const front = s.newTopTab();
     await until(() => s.urlOf(front)?.endsWith('/newtab.html'));
     s.maybeWelcome();
     await until(() => s.urlOf(front)?.endsWith('/welcome.html') && front.page?.window.document.querySelector('.step'));
     expect(!Services.prefs.getBoolPref('mosaic.welcomed'), 'marked as had before it is finished');
     const ui = s.shellView.frame.contentDocument;
     const newTabKey = () => document.querySelector('key[data-command="new-tab"]');
     await until(() => ui.body.classList.contains('touring'));
     expect(s.touringNow() && newTabKey().getAttribute('disabled') === 'true', 'shortcuts on while touring');
     expect(ui.defaultView.getComputedStyle(ui.getElementById('new-tab')).visibility === 'hidden' && ui.defaultView.getComputedStyle(ui.getElementById('address')).visibility === 'hidden', 'the window controls shown while touring');
     const opened = s.tabs.size;
     s.handleShellMessage('shell:new-top-tab', []);
     await wait(200);
     expect(s.tabs.size === opened, 'a new tab opened while touring');
     const tabs = s.tabs.size;
     s.maybeWelcome();
     await wait(300);
     expect(s.tabs.size === tabs, 'shown again');
     const pageDoc = () => front.page?.window.document;
     const step = () => pageDoc()?.querySelector('.step')?.dataset.step;
     try {
       expect((await level()) === LEVELS.maximum && P.getBoolPref('mosaic.securityStarted', false), 'not on Maximum, the level it starts on, before it’s answered (S003): ' + (await level()));
       const first = pageDoc();
       expect(step() === 'security' && first.querySelector('.level input:checked')?.value === 'maximum' && first.getElementById('skip').style.visibility !== 'hidden' && first.getElementById('back').hidden && first.getElementById('next').textContent === 'Continue', 'not asked for a security level first, Maximum chosen: ' + step());
       first.getElementById('skip').click();
       await until(() => step() === 'welcome');
       expect(P.getBoolPref('mosaic.securityChosen') && (await level()) === LEVELS.maximum, 'Skip didn’t set Maximum: ' + (await level()));
       // Asked again (as if it hadn't been answered): Minimum chosen, and Continue.
       P.setBoolPref('mosaic.securityChosen', false);
       pageDoc().location.reload();
       await until(() => step() === 'security' && pageDoc() !== first);
       pageDoc().querySelector('.level input[value="minimum"]').click();
       pageDoc().getElementById('next').click();
       await until(() => step() === 'welcome');
       expect((await level()) === LEVELS.minimum, 'Continue didn’t set Minimum: ' + (await level()));
       for (const name of ['balanced', 'none']) {
         await s.welcomePageAct(front, 'security', name);
         expect((await level()) === LEVELS[name], name + ' set ' + (await level()));
       }
     } finally {
       for (const p of KEPT) write(p, kept[p]);
       P.clearUserPref('mosaic.securityStarted');
       Settings.set(null, 'shieldsEnabled', shieldsKept);
       Store.instance.setSetting('shieldsListsOn', listsKept);
       Store.instance.setSetting('securityLevel', levelKept);
       ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs').Shields.instance.rebuildSoon();
     }
     const doc = pageDoc();
     expect(step() === 'welcome' && doc.getElementById('back').hidden, 'starts at ' + step());
     doc.getElementById('next').click();
     await until(() => step() === 'import');
     await until(() => doc.querySelector('.source'));
     expect(doc.querySelector('.source .name').textContent === 'Internal Testing Migrator', 'found: ' + doc.querySelector('.source .name').textContent);
     for (const box of doc.querySelectorAll('.kinds input')) if (box.dataset.kind === 'PASSWORDS' && box.checked) box.click();
     [...doc.querySelectorAll('.actions .button')].find((b) => b.textContent === 'Import').click();
     await until(() => doc.querySelector('.results li') && !doc.querySelector('.results .doing'));
     const results = [...doc.querySelectorAll('.results li')];
     expect(results.length === 2 && results.every((li) => li.className === 'ok'), 'imported: ' + results.map((li) => li.className + ' ' + li.textContent).join('; '));
     doc.getElementById('back').click();
     await until(() => step() === 'welcome');
     // Every step: in its order, each with its picture and its words (none left as its id, unworded).
     const toured = [];
     for (const dot of [...doc.querySelectorAll('#dots button')]) {
       dot.click();
       await wait(60);
       const shown = doc.querySelector('.step');
       const words = [...shown.querySelectorAll('h1, .lead, .points li')].map((el) => el.textContent.trim());
       expect(shown.querySelector('.art svg, .art img') && words.length >= 2 && words.every((text) => text && !/welcome-[a-z]/.test(text)), 'a step without its picture or its words: ' + shown.dataset.step + ' ' + words.filter((text) => !text || /welcome-[a-z]/.test(text)).join(', '));
       expect(shown.dataset.step === 'import' || shown.dataset.step === 'done' || shown.querySelectorAll('.points li').length >= 3, 'a step with hardly a point: ' + shown.dataset.step);
       // (Never taller than the window: its controls in sight, a step with more than fits scrolling in its card.)
       const going = doc.getElementById('next').getBoundingClientRect();
       expect(going.top >= 0 && going.bottom <= doc.defaultView.innerHeight + 1 && doc.documentElement.scrollHeight <= doc.defaultView.innerHeight + 1, 'its controls out of sight on ' + shown.dataset.step + ': ' + Math.round(going.bottom) + ' of ' + doc.defaultView.innerHeight);
       toured.push(shown.dataset.step);
     }
     expect(toured.join() === 'welcome,import,splits,tabs,workspaces,find,sandboxes,shields,sites,passwords,palette,sidebar,everyday,sound,menus,yours,done', 'not its steps: ' + toured.join());
     [...doc.querySelectorAll('#dots button')].at(-1).click();
     await until(() => step() === 'done' && doc.getElementById('next').textContent === 'Start browsing');
     doc.getElementById('next').click();
     await until(() => s.urlOf(front)?.endsWith('/newtab.html'));
     expect(Services.prefs.getBoolPref('mosaic.welcomed') && !s.touringNow() && !newTabKey().hasAttribute('disabled'), 'not finished');
     await until(() => !ui.body.classList.contains('touring'));
     s.openWelcomePage('import');
     const importing = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/welcome.html') && t.page?.window.document.body.classList.contains('alone')));
     const alone = importing.page.window.document;
     await until(() => alone.querySelector('.step')?.dataset.step === 'import' && alone.getElementById('next').textContent === 'Done');
     expect(!s.touringNow(), 'importing alone is the tour');
     alone.getElementById('next').click();
     await until(() => ![...s.tabs.values()].includes(importing));
     s.askToClose([front]);`,
  ],
  [
    "medium: welcome: a passwords file with a row that can't be brought over (no password, an address that isn't one) isn't deleted, even when asked, and isn't said done; one that can't be deleted isn't said deleted",
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { Import } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Import.sys.mjs');
     const PW = 'a long primary password for the checks';
     const made = (await Vault.status()) === 'none';
     const wasLocked = !made && !Vault.unlocked;
     if (made) await Passwords.createVault(PW);
     if (!Vault.unlocked) await Vault.unlock(PW);
     const csv = PathUtils.join(PathUtils.profileDir, 'smoke-import.csv');
     const kept = PathUtils.join(PathUtils.profileDir, 'smoke-import-kept.csv');
     const NL = String.fromCharCode(10);
     try {
     // (A row with no password, and one whose address isn't one, beside a good one.)
     await IOUtils.writeUTF8(csv, ['url,username,password', 'https://smoke-import.example,bob,Pass-1234-ok', 'https://smoke-import-2.example,carol,', 'not an address,dave,Pass-5678-ok', ''].join(NL));
     const r = await Import.fromFile(csv, true);
     expect(r.ok === false && Boolean(r.why), 'some not brought over, said done: ' + JSON.stringify(r));
     expect(await IOUtils.exists(csv), 'the file deleted, with a password not brought over');
     expect((await Services.logins.searchLoginsAsync({ origin: 'https://smoke-import.example' })).some((l) => l.username === 'bob'), 'the good row not brought over');
     // All brought over, deleting asked for, but the file can't be (read-only): not said deleted.
     await IOUtils.writeUTF8(kept, ['url,username,password', 'https://smoke-import.example,erin,Pass-9012-ok', ''].join(NL));
     await IOUtils.setWindowsAttributes(kept, { readOnly: true });
     const stuck = await Import.fromFile(kept, true);
     expect(stuck.ok === true && !stuck.deleted === (await IOUtils.exists(kept)), 'said ' + (stuck.deleted ? 'deleted' : 'kept') + ', the file ' + ((await IOUtils.exists(kept)) ? 'there' : 'gone') + ': ' + JSON.stringify(stuck));
     } finally {
     if (!Vault.unlocked) await Vault.unlock(PW);
     for (const l of await Services.logins.searchLoginsAsync({ origin: 'https://smoke-import.example' })) await Services.logins.removeLoginAsync(l);
     await IOUtils.remove(csv, { ignoreAbsent: true });
     if (await IOUtils.exists(kept)) await IOUtils.setWindowsAttributes(kept, { readOnly: false });
     await IOUtils.remove(kept, { ignoreAbsent: true });
     if (made) await Passwords.clearAll();
     else if (wasLocked) await Vault.lock();
     }`,
    { notOnLinux: 'it makes its file one that can’t be deleted in a way only Windows has (setWindowsAttributes)' },
  ],
  [
    'audit: import: listing the browsers again doesn’t take away the sources an import in progress uses',
    `const { Import } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Import.sys.mjs');
     const before = Import.sources;
     const listing = Import.list();
     expect(Import.sources === before && (before.size === 0 || Import.sources.size === before.size), 'cleared while it lists');
     await listing;`,
  ],
  [
    'names: importing, a browser’s too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start',
    `${NAMES}
     const { Import } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Import.sys.mjs');
     const list = Import.list;
     // (Opened in a new tab page’s place: one of its own, so that closing it doesn’t close the window’s last.)
     const front = s.newTopTab();
     let tab = null;
     try {
       await until(() => s.urlOf(front)?.endsWith('/newtab.html'));
       Import.list = async () => FOUR.map((name, i) => ({ id: 'pb-names-' + i, name, profile: '', icon: '', kinds: ['BOOKMARKS'], passwordsFromFile: false, used: Date.now() }));
       s.openWelcomePage('import');
       tab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/welcome.html') && t.page?.window.document.querySelector('.source')), 10000);
       const doc = tab.page.window.document;
       await bothWays(doc, () => keepsNames('the browsers', doc, '.source .name'));
     } finally {
       Import.list = list;
       s.askToClose([...new Set([front, tab])].filter((t) => t && s.tabs.has(t.id)));
     }`,
  ],
];
