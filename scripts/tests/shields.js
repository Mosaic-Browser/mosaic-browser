/**
 * @file
 * The checks of the shields: filter lists and their catalogue, security
 * levels, procedural filters and scriptlets, pop-ups, block element, cookie
 * notices, tracking parameters, CNAME uncloaking, tracking protection. Run by
 * scripts/test.js (its header has how), in the order scripts/tests/index.js
 * lists the files; each is [title, body] or [title, body, { content }].
 */
const { SIGN_IN_PORT, SIGN_IN } = require('./support/common');

module.exports = [
  [
    'audit 2026-11-11: filter lists that aren’t uBlock Origin’s own (and the user’s own filters) can’t run its trusted scriptlets by an alias (rpnt, replace-node-text), nor one of no known name; an ordinary scriptlet runs (S245)',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     await until(() => shields.resourcesText, 90000).catch(() => expect(false, 'the scriptlets never came (the network?)'));
     const before = shields.myFilters();
     const nl = String.fromCharCode(10);
     const host = 'pb-trust.example';
     try {
       shields.setFilters([host + '##+js(set-constant, pbTrustCheck, 1)', host + '##+js(rpnt, script, /x/, y)', host + '##+js(rpnt.js, script, /x/, y)', host + '##+js(replace-node-text, script, /x/, y)', host + '##+js(trusted-set-attr, a, b, c)', host + '##+js(prevent-clipboard-write)', host + '##+js(pb-no-such-scriptlet)'].join(nl));
       const kept = (shields.mine?.getFilters().cosmeticFilters ?? []).map((filter) => filter.toString?.() ?? '');
       expect(shields.mineCount === 1 && kept.length === 1 && /set-constant/.test(kept[0]), 'what’s kept of them: ' + shields.mineCount + ' ' + JSON.stringify(kept));
     } finally {
       shields.setFilters(before);
     }`,
  ],
  [
    'security audit 2026-12-04: a list that isn’t uBlock Origin’s own (and the user’s own filters) can’t get a filter past the checks by writing it over continuation lines (a trusted scriptlet, an unknown one, a style that loads an address, a $csp asking for reports), nor a trusted scriptlet by "+js(" among its filter’s sites, nor a $csp asking for reports by "##" after it; an allowed scriptlet over two lines still runs; a "$" in a scriptlet’s argument goes to the engine encoded, and the engine brings none of its script in for one',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const { FiltersEngine } = ChromeUtils.importESModule('chrome://mosaic/content/modules/vendor/ghostery.sys.mjs');
     const shields = Mosaic.shields;
     await until(() => shields.resourcesText, 90000).catch(() => expect(false, 'the scriptlets never came (the network?)'));
     const nl = String.fromCharCode(10);
     const backslash = String.fromCharCode(92);
     const on = ' ' + backslash; // (a line ending so goes on with the next, if that begins with four spaces)
     const dollar = String.fromCharCode(36);
     const host = 'pb-audit.example';
     // What the engine has of lines made ready as another list's: their text, the scriptlets it would run, its $csp filters.
     const read = (lines) => {
       const main = Shields.prepare(lines.join(nl), false).main;
       const { cosmeticFilters, networkFilters } = FiltersEngine.parse(main, { loadExtendedSelectors: true, debug: true }).getFilters();
       return { main, runs: cosmeticFilters.filter((f) => f.isScriptInject() && !f.isUnhide()).map((f) => f.parseScript()?.name ?? ''), csp: networkFilters.filter((f) => f.isCSP()).length };
     };
     // (The engine does read such lines on: what follows proves nothing otherwise.)
     const joined = FiltersEngine.parse([host + '##+js(set-constant,' + on, '    pbAudit, 1)'].join(nl), { debug: true }).getFilters().cosmeticFilters;
     expect(joined.length === 1 && joined[0].isScriptInject(), 'the engine doesn’t read a line on with the next: ' + joined.length);
     // Over continuation lines.
     let got = read([host + '##' + on, '    +js(trus' + on, '    ted-set-cookie, a, 1)']);
     expect(!got.runs.length, 'a trusted scriptlet over three lines: ' + got.runs + ' / ' + got.main);
     got = read([host + '##' + on, '    +js(rpnt, script, x, y)']);
     expect(!got.runs.length, 'a trusted scriptlet by its alias over two lines: ' + got.runs + ' / ' + got.main);
     got = read([host + '##' + on, '    +js(pb-no-such-scriptlet)']);
     expect(!got.runs.length, 'a scriptlet of no known name over two lines: ' + got.runs + ' / ' + got.main);
     got = read([host + '##' + on, '    .pb-ad:style(background: url(https://pb-audit-leak.example/))']);
     expect(!got.main.includes('pb-audit-leak'), 'a style loading an address over two lines: ' + got.main);
     got = read(['||' + host + '^' + dollar + 'csp=script-src *;' + on, '    report-uri https://pb-audit-leak.example/']);
     expect(!got.csp && !got.main.includes('pb-audit-leak'), 'a $csp asking for reports over two lines: ' + got.main);
     got = read([host + '##+js(set-constant,' + on, '    pbAudit, 1)']);
     expect(got.runs.join() === 'set-constant' && got.main === host + '##+js(set-constant,pbAudit, 1)', 'an allowed scriptlet over two lines: ' + got.runs + ' / ' + got.main);
     // (As the engine reads them, with nothing left for it to join: none begins with a space, nor ends " \\".)
     got = read(['  ' + host + '##.pb-ad' + on, 'pb-next.example##.pb-ad' + on]);
     expect(got.main === host + '##.pb-ad' + nl + 'pb-next.example##.pb-ad', 'lines not left as the engine reads them: ' + JSON.stringify(got.main));
     // "+js(" among a filter's sites, which the engine takes for a site's name.
     for (const name of ['rpnt', 'replace-node-text', 'prevent-clipboard-write', 'pb-no-such-scriptlet']) {
       got = read(['a+js(b,' + host + '##+js(' + name + ', script, x, y)']);
       expect(!got.runs.length, name + ' run, "+js(" among its sites: ' + got.main);
     }
     got = read(['a+js(b,' + host + '##+js(set-constant, pbAudit, 1)']);
     expect(got.runs.join() === 'set-constant', 'an allowed scriptlet not run, "+js(" among its sites: ' + got.main);
     // A $csp asking for reports that looks like a cosmetic filter here ("##" after it): a network one to the engine.
     got = read(['||' + host + '^' + dollar + 'csp=script-src *; report-uri https://pb-audit-leak.example/##.x']);
     expect(!got.csp && !got.main.includes('pb-audit-leak'), 'a $csp asking for reports, "##" after it: ' + got.main);
     // The user's own filters, the same.
     const before = shields.myFilters();
     try {
       shields.setFilters([host + '##' + on, '    +js(rpnt, script, x, y)', 'a+js(b,' + host + '##+js(rpnt, script, x, y)'].join(nl));
       const runs = (shields.mine?.getFilters().cosmeticFilters ?? []).filter((f) => f.isScriptInject() && !f.isUnhide()).length;
       expect(!runs, 'the user’s own filters run a trusted scriptlet: ' + runs);
     } finally {
       shields.setFilters(before);
     }
     // A "$" in a scriptlet's argument: encoded in what the engine is given (decoded again in the page)...
     const value = 'a' + dollar + "'b";
     got = read([host + '##+js(set-constant, pbAudit, ' + value + ')']);
     expect(got.main === host + "##+js(set-constant, pbAudit, a%24'b)", 'a "$" in an argument not encoded: ' + got.main);
     // ...and the engine itself, given one as written, puts it in as text: the rest of its script isn't brought in after it (scripts/vendor.js: ENGINE_FIX).
     const engine = FiltersEngine.parse(host + '##+js(set-constant, pbAudit, ' + value + ')', { debug: true });
     engine.updateResources(shields.resourcesText, String(shields.resourcesText.length));
     const scripts = engine.getCosmeticsFilters({ url: 'https://' + host + '/', hostname: host, domain: host, getBaseRules: false, getRulesFromDOM: false, getRulesFromHostname: true, getInjectionRules: true, getExtendedRules: false }).scripts;
     const end = '.map((a) => decodeURIComponent(a))';
     expect(scripts.length === 1, 'no script made for it: ' + scripts.length);
     expect(scripts[0].split(end).length === 2 && scripts[0].includes('a' + backslash + dollar + "'b"), 'the engine read the argument as a pattern: its script’s end is there ' + (scripts[0].split(end).length - 1) + ' times');`,
  ],
  [
    'security audit 2026-12-04, finding 4: a list whose server sends on to this computer or its network isn’t taken from there, and that place is never asked; one sent on within the user’s own network still is',
    `const { anonymousText } = ChromeUtils.importESModule('resource://mosaic/modules/shields/fetching.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const asked = async () => Number(await (await fetch('${SIGN_IN}/pb-list-inside-asked', { cache: 'no-store' })).text());
     // A list on the user's own network sent on within it: taken (and its place asked, once).
     let before = await asked();
     const within = await anonymousText('${SIGN_IN}/pb-list-sends-on');
     expect(within.text.includes('pb-list-inside.example') && (await asked()) === before + 1, 'one sent on within the user’s network not taken: ' + JSON.stringify(within).slice(0, 200));
     // One on the internet (reached as through a proxy, which is how a name
     // not looked up here counts as out there) sent on to this computer:
     // refused, and this computer never asked.
     const prefs = { 'network.proxy.type': 1, 'network.proxy.http': '127.0.0.1', 'network.proxy.http_port': ${SIGN_IN_PORT} };
     const had = {};
     for (const [name, value] of Object.entries(prefs)) {
       had[name] = Services.prefs.prefHasUserValue(name) ? (typeof value === 'number' ? Services.prefs.getIntPref(name) : Services.prefs.getStringPref(name)) : null;
       if (typeof value === 'number') Services.prefs.setIntPref(name, value);
       else Services.prefs.setStringPref(name, value);
     }
     try {
       before = await asked();
       const why = await anonymousText('http://pb-list.example/pb-list-sends-on').then((got) => 'taken: ' + got.text.slice(0, 80), (error) => error.message);
       expect(why === L10n.t('settings-adblock-unreachable'), 'a list sent on from the internet to this computer: ' + why);
       expect((await asked()) === before, 'this computer was asked for it before it was refused');
     } finally {
       for (const [name, value] of Object.entries(had)) {
         if (value === null) Services.prefs.clearUserPref(name);
         else if (typeof value === 'number') Services.prefs.setIntPref(name, value);
         else Services.prefs.setStringPref(name, value);
       }
     }`,
  ],
  [
    'ad blocking: a filter list added by its address (fetched, named as it names itself; not a web page, nor one twice) blocks what it says, is checked for newversions with the rest (taken only once its filters change), turned off and removed; the user’s own filters block and hide, their exception wins over a list, and $removeparam and $document work (a page not to open: the warning page, and on from it); updating on its own turned off, and on',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const state = () => Mosaic.settings.state(s).then((st) => st.adblock);
     const list = '` +
      SIGN_IN +
      `/pb-list.txt';
     const page = '` +
      SIGN_IN +
      `/adblock';
     const doc = '` +
      SIGN_IN +
      `/adblock-doc';
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     const title = () => browser.contentTitle;
     const open = async (url) => {
       s.load(tab, url);
       await until(() => browser.currentURI.spec.startsWith(page) && title().startsWith('target:') && !tab.gtab.hasAttribute('busy'), 15000);
       await wait(500);
     };
     try {
       // (Ours first: they're fetched as the browser starts.)
       await until(() => shields.engine, 120000).catch(() => expect(false, 'the lists never came'));
       const added = await act('adblock-add-list', { url: list });
       expect(!added?.error, 'not added: ' + added?.error);
       let st = await state();
       const ours = () => st.added.find((l) => l.url === list);
       expect(ours()?.title === 'PB test list' && ours().on && ours().rules === 2, 'not as it says: ' + JSON.stringify(ours()));
       await open(page);
       expect(title().includes('listed:no') && title().includes('mine:ok'), 'its filter didn’t block: ' + title());
       expect((await act('adblock-add-list', { url: list }))?.error, 'added twice');
       expect((await act('adblock-add-list', { url: page }))?.error, 'a web page taken for a list');
       // Checked: the same, not taken again; its filters changed, taken.
       const before = ours().changedAt;
       let checked = await act('adblock-update');
       st = await state();
       expect(checked.ok && st.checkedAt > 0 && ours().changedAt === before, 'taken again, unchanged: ' + JSON.stringify(checked));
       await fetch('` +
      SIGN_IN +
      `/pb-list-bump');
       checked = await act('adblock-update');
       st = await state();
       expect(checked.ok && checked.changed >= 1 && ours().changedAt > before, 'its new version not taken: ' + JSON.stringify(checked));
       // The user's own.
       const set = await act('adblock-filters', { text: '||127.0.0.1^*/pb-mine.png\\n127.0.0.1##.pb-target\\n@@||127.0.0.1^*/pb-listed.png\\n$removeparam=pbtrack\\n||127.0.0.1:` +
      SIGN_IN_PORT +
      `/adblock-doc^$document' });
       expect(set?.count === 5, 'not all understood: ' + JSON.stringify(set));
       await open(page);
       expect(title().includes('target:hidden') && title().includes('mine:no') && title().includes('listed:ok'), 'not as the user’s filters say: ' + title());
       await open(page + '?pbtrack=1&x=2');
       expect(browser.currentURI.spec === page + '?x=2', 'the parameter not taken off: ' + browser.currentURI.spec);
       s.load(tab, doc);
       // (The warning page there as well: the tab's marked before it loads, and
       // there's no going on from a warning that isn't showing yet.)
       await until(() => tab.failedThreat === 'listed' && browser.currentURI.spec.includes('/blocked.html'), 10000).catch(() => expect(false, 'not stopped: ' + browser.currentURI.spec));
       s.leaveWarning(tab, 'proceed');
       await until(() => browser.currentURI.spec === doc, 10000).catch(() => expect(false, 'not on from the warning: ' + browser.currentURI.spec));
       // Updating on its own.
       Mosaic.settings.set(s, 'adblockAutoUpdate', false);
       expect(!(await state()).autoUpdate, 'still updating on its own');
       Mosaic.settings.set(s, 'adblockAutoUpdate', true);
       expect((await state()).autoUpdate, 'not updating on its own again');
       // The list off, then gone.
       await act('adblock-filters', { text: '' });
       await act('adblock-list-on', { url: list, on: false });
       await open(page);
       expect(title().includes('listed:ok'), 'still blocked, its list off: ' + title());
       await act('adblock-remove-list', { url: list });
       expect(!(await state()).added.some((l) => l.url === list), 'not removed');
     } finally {
       shields.setFilters('');
       if (shields.addedLists().some((l) => l.url === list)) await shields.removeList(list);
       s.askToClose([tab]);
     }`,
  ],
  [
    'ad blocking: a filter list added while one of our own can’t be had yet is added, and said to be: in use, its own filters in the engine; the answer isn’t the other’s error',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const list = '` +
      SIGN_IN +
      `/pb-list.txt';
     const listText = shields.listText;
     const missing = shields.includedLists().find((l) => !l.added && !l.companion).url;
     try {
       shields.listText = function (one, ...rest) {
         return one.url === missing ? Promise.resolve({ text: null, changed: false, error: 'pb not had' }) : listText.call(this, one, ...rest);
       };
       const added = await shields.addList(list);
       expect(shields.addedLists().some((l) => l.url === list), 'not added');
       expect(added.added === list && !added.error, 'said not to be: ' + JSON.stringify(added));
       expect(shields.engine.getFilters().networkFilters.some((f) => String(f).includes('pb-listed')), 'its filters not in the engine');
     } finally {
       shields.listText = listText;
       await shields.removeList(list);
       await shields.update({ check: false });
     }`,
  ],
  [
    'procedural filters: what they pick out is hidden (by its text, :has-text(); from it, its ancestor, :upward()), and kept to as the page changes (one added hidden, one whose text no longer matches shown again); the lists’ own ones and their pop-up filters built into the engines',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     const title = () => browser.contentTitle;
     try {
       await until(() => shields.engine && shields.popups, 20000).catch(() => expect(false, 'no engines'));
       expect(shields.engine.getFilters().cosmeticFilters.some((f) => f.isExtended()), 'the lists’ procedural filters left out');
       expect(shields.popups.getFilters().networkFilters.length > 100, 'the lists’ pop-up filters left out: ' + shields.popups.getFilters().networkFilters.length);
       const set = await act('adblock-filters', { text: '127.0.0.1##.post:has-text(Sponsored)\\n127.0.0.1##.pb-badge:upward(.card)' });
       expect(set?.count === 2, 'not understood: ' + JSON.stringify(set));
       s.load(tab, '` +
      SIGN_IN +
      `/procedural');
       await until(() => title().includes('p1:shown p2:hidden') && title().includes('card:hidden'), 10000).catch(() => expect(false, 'not hidden: ' + title()));
       // (The page changes as it's told to, once what it had is seen to be hidden: by a timer of its own, a slow computer's first look could come after.)
       s.load(tab, '` +
      SIGN_IN +
      `/procedural#added');
       await until(() => title().includes('p2:hidden p3:hidden'), 10000).catch(() => expect(false, 'one added not hidden: ' + title()));
       s.load(tab, '` +
      SIGN_IN +
      `/procedural#changed');
       await until(() => title().includes('p2:shown p3:hidden'), 10000).catch(() => expect(false, 'not kept to as it changed: ' + title()));
       expect(title().includes('p1:shown'), 'more hidden: ' + title());
     } finally {
       shields.setFilters('');
       s.askToClose([tab]);
     }`,
  ],
  [
    'pop-ups: one a filter names ($popup) is stopped and closed (a tab, and a window), counted on the page that opened it; another opens; the same page opened by the user isn’t stopped',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const opened = (part) => [...Services.wm.getEnumerator('navigator:browser')].flatMap((w) => [...(w.gBrowser?.tabs ?? [])]).filter((t) => t.linkedBrowser?.currentURI?.spec.includes(part));
     const windows = () => [...Services.wm.getEnumerator('navigator:browser')].length;
     const before = windows();
     const tab = s.newTopTab();
     Services.prefs.setBoolPref('dom.disable_open_during_load', false);
     try {
       const set = await act('adblock-filters', { text: '/pb-popup-ad$popup' });
       expect(set?.count === 1, 'not understood: ' + JSON.stringify(set));
       s.load(tab, '` +
      SIGN_IN +
      `/popups');
       await until(() => opened('/pb-popup-fine').length, 10000).catch(() => expect(false, 'the other pop-up didn’t open'));
       await until(() => shields.blockedOn(tab.gtab) >= 2, 5000).catch(() => expect(false, 'not counted: ' + shields.blockedOn(tab.gtab)));
       await wait(500);
       expect(!opened('/pb-popup-ad').length && windows() === before, 'not closed: ' + opened('/pb-popup-ad').length + ' tabs, ' + (windows() - before) + ' windows more');
       for (const t of opened('/pb-popup-fine')) t.documentGlobal.gBrowser.removeTab(t);
       s.load(tab, '` +
      SIGN_IN +
      `/pb-popup-ad');
       await until(() => tab.gtab.linkedBrowser.currentURI.spec.endsWith('/pb-popup-ad') && tab.gtab.linkedBrowser.contentTitle === 'Sign in', 10000).catch(() => expect(false, 'stopped, opened by the user: ' + tab.gtab.linkedBrowser.currentURI.spec));
     } finally {
       Services.prefs.clearUserPref('dom.disable_open_during_load');
       shields.setFilters('');
       for (const t of [...opened('/pb-popup')]) t.documentGlobal.gBrowser.removeTab(t);
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'block element: the picker over a page, from the site menu (a click on the page choosing what to hide, which the page doesn’t hear of; Enter blocking it), hides it at once and from then on (a filter of the user’s, a notice saying so); from a page’s right-click menu, what was right-clicked; Esc leaves all as it was',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const page = '` +
      SIGN_IN +
      `/adblock';
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     const title = () => browser.contentTitle;
     const tip = Cc['@mozilla.org/text-input-processor;1'].createInstance(Ci.nsITextInputProcessor);
     const key = (name, keyCode) => {
       browser.focus();
       tip.beginInputTransactionForTests(window);
       const event = new KeyboardEvent('', { key: name, code: name, keyCode });
       tip.keydown(event);
       tip.keyup(event);
     };
     // (On the page: its red box, then, the red one hidden, its green one and the blue one inside the grey.)
     const spot = (y) => {
       const r = browser.getBoundingClientRect();
       return [r.x + 50, r.y + y];
     };
     const RED = 8 + 60 + 40;
     const GREEN = 8 + 60 + 40;
     const BLUE = 8 + 60 + 80 + 10 + 15;
     const click = (y) => {
       window.synthesizeMouseEvent('mousemove', ...spot(y), {});
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, ...spot(y), { button: 0, clickCount: 1 });
     };
     const item = (label) => [...s.menuView.frame.contentDocument.querySelectorAll('.item')].find((b) => b.textContent.includes(label));
     const actor = () => browser.browsingContext.currentWindowGlobal.getActor('MosaicShields');
     const picking = () => actor().picking;
     // (What's been sent to the page is done there: the picker put over it, a click taken. Its answer to a question it doesn't know comes after all that was sent before it.)
     const there = () => actor().sendQuery('MosaicShields:PbThere');
     try {
       shields.setFilters('');
       s.load(tab, page);
       await until(() => title().startsWith('target:shown') && !tab.gtab.hasAttribute('busy'), 15000);
       await wait(300);
       s.openSiteInfo(s.shellView, { x: 130, y: 58, width: 20, height: 20 });
       await until(() => s.menu?.kind === 'site' && item('Block an element'));
       item('Block an element').click();
       await until(() => picking(), 10000).catch(() => expect(false, 'no picker'));
       await there();
       await wait(300);
       click(RED);
       await there();
       await wait(300);
       key('Enter', 13);
       await until(() => title().includes('target:hidden'), 5000).catch(() => expect(false, 'not hidden: ' + title()));
       expect(shields.myFilters().trim() === '127.0.0.1##div.pb-target', 'not the user’s filter: ' + shields.myFilters());
       expect(title().includes('clicked:no'), 'the page heard the click');
       expect(s.tip?.notice, 'no notice');
       const page1 = browser.browsingContext.currentWindowGlobal.innerWindowId;
       browser.reload();
       await until(() => browser.browsingContext.currentWindowGlobal?.innerWindowId !== page1 && title().startsWith('target:') && !tab.gtab.hasAttribute('busy'), 15000);
       await until(() => title().includes('target:hidden'), 5000).catch(() => expect(false, 'shown again, reloaded'));
       // From the right-click menu.
       window.synthesizeMouseEvent('contextmenu', ...spot(BLUE), { button: 2, clickCount: 1 });
       await until(() => s.menu?.kind === 'page' && item('Block element'), 5000).catch(() => expect(false, 'not in the page’s menu'));
       item('Block element').click();
       await until(() => picking(), 10000);
       await there();
       await wait(300);
       key('Enter', 13);
       await until(() => shields.myFilters().includes('127.0.0.1##span.pb-inner'), 5000).catch(() => expect(false, 'not what was right-clicked: ' + shields.myFilters()));
       // Esc.
       const kept = shields.myFilters();
       s.blockElement(tab);
       await until(() => picking(), 10000);
       await there();
       await wait(300);
       click(GREEN);
       await there();
       await wait(300);
       key('Escape', 27);
       await until(() => !picking(), 3000).catch(() => expect(false, 'the picker stayed'));
       expect(shields.myFilters() === kept, 'blocked anyway: ' + shields.myFilters());
     } finally {
       if (s.menu) s.closeMenu({ refocus: false });
       shields.setFilters('');
       s.askToClose([tab]);
     }`,
  ],
  [
    'shields: cookie notices hidden: EasyList’s Cookie List and AdGuard Cookie Notices among the lists (Maximum’s, a profile’s till the welcome’s level is chosen), and a site’s cookie notice (#cookie-banner) given a style hiding it (the engine leaves addresses like 127.0.0.1, this test’s own, alone)',
    `const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     await until(() => Shields.instance.engine, 90000).catch(() => expect(false, 'the shields’ lists never came (the network?)'));
     const lists = Object.keys(await IOUtils.readJSON(PathUtils.join(Shields.instance.dir, 'lists.json')).catch(() => ({})));
     expect(lists.some((u) => u.endsWith('/fanboy-cookiemonster_ubo.txt')) && lists.some((u) => u.endsWith('/filters/18.txt')), 'the cookie lists aren’t among them: ' + lists.map((u) => u.split('/').pop()).join(', '));
     const found = Shields.instance.engine.getCosmeticsFilters({ url: 'https://news.example.org/', hostname: 'news.example.org', domain: 'example.org', ids: ['cookie-banner'], classes: [], hrefs: [], getBaseRules: false, getRulesFromHostname: false, getInjectionRules: false, getExtendedRules: false, getRulesFromDOM: true });
     expect(/#cookie-banner/.test(found.styles ?? ''), 'a cookie notice isn’t hidden: ' + (found.styles ?? '').slice(0, 120));`,
  ],
  [
    "medium: Shields: a private tab's site isn't kept or shared with pages' processes (a normal tab's still is)",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const host = new URL('' + '` +
      SIGN_IN +
      `' + '/done').hostname;
     const before = shields.myFilters();
     const shared = () => Services.ppmm.sharedData.has('mosaic:cosmetics:' + host);
     const loaded = (tab) => until(() => { const b = tab.gtab.linkedBrowser; return b.currentURI.spec.startsWith('' + '` +
      SIGN_IN +
      `' + '/done') && !b.webProgress.isLoadingDocument; }, 10000);
     let box = null;
     let plain = null;
     try {
     shields.setFilters(host + '##.pb-kept-check');
     expect(!shields.cosmeticsKept.has(host), 'kept before any page');
     box = s.openTab('' + '` +
      SIGN_IN +
      `' + '/done?private', { userContextId: Mosaic.sandboxes.create({ isPrivate: true }).userContextId });
     await loaded(box);
     await wait(1000);
     expect(!shields.cosmeticsKept.has(host) && !shared(), 'a private tab site was kept and shared with every page process');
     plain = s.newTopTab();
     s.load(plain, '' + '` +
      SIGN_IN +
      `' + '/done?plain');
     await until(() => shields.cosmeticsKept.has(host) && shared(), 10000).catch(() => expect(false, 'not kept for a normal tab either, so this check proves nothing'));
     } finally {
     shields.setFilters(before);
     s.askToClose([box, plain].filter((t) => t && s.tabs.has(t.id)));
     }`,
  ],
  [
    'medium: Shields: filters that could leak (url() in :style, a rule broken out of, a CSS-escaped url, @import, $csp report-uri) are left out; a plain one stays',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const host = new URL('' + '` +
      SIGN_IN +
      `' + '/done').hostname;
     const before = shields.myFilters();
     const backslash = String.fromCharCode(92);
     const lines = [
     host + '##.pb-fine-ad',
     host + '##.pb-leak:style(background-image: url(https://evil.example/a))',
     host + '##.pb-out{} body',
     host + '##.pb-escaped:style(background: u' + backslash + '72l(https://evil.example/b))',
     host + '##@import "https://evil.example/c";.pb-at',
     '||evil.example^$csp=script-src none; report-uri https://evil.example/r',
     // (Escaped as the engine reads them: a backslash keeps what's after it.)
     '||evil.example^$csp=script-src none; report' + backslash + '-uri https://evil.example/r',
     '||evil.example^$csp=script-src none; rep' + backslash + 'ort-uri https://evil.example/r',
     '||evil.example^$csp=script-src none' + backslash + ', report-uri https://evil.example/r',
     ];
     try {
     const set = shields.setFilters(lines.join(String.fromCharCode(10)));
     expect(set?.count === 1, 'leaky filters understood: ' + JSON.stringify(set));
     const styles = shields.cosmetics('' + '` +
      SIGN_IN +
      `' + '/done', null, { keep: false }).styles;
     expect(styles.includes('.pb-fine-ad'), 'the plain filter is missing: ' + styles.slice(0, 300));
     expect(!styles.includes('evil') && !styles.includes('pb-out') && !styles.includes('pb-at') && !styles.includes('pb-leak') && !styles.includes('pb-escaped'), 'a leaky filter got into the styles: ' + styles.slice(0, 300));
     } finally {
     shields.setFilters(before);
     }`,
  ],
  [
    'audit 2026-11-11, filters and icons (Q2, S018): the browser’s own fetches aren’t stopped by the filter lists, but are by Safe Browsing, and a page’s are by both; a site’s SVG icon is drawn in its tab’s process, and none with no process',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const sb = Mosaic.safeBrowsing;
     const before = shields.myFilters();
     try {
       shields.setFilters('||q2-check.example^');
       const own = shields.checkRequest({ url: 'https://q2-check.example/list.txt', type: 'xmlhttprequest', tabId: -1 });
       expect(!own?.cancel, 'the browser’s own fetch stopped by a filter');
       const pages = shields.checkRequest({ url: 'https://q2-check.example/ad.js', type: 'script', tabId: -1, documentUrl: 'https://q2-page.example/', originUrl: 'https://q2-page.example/' });
       expect(pages?.cancel, 'a page’s request let through');
       sb.sites.set('q2-sb-check.example', 'malware');
       const malware = shields.checkRequest({ url: 'https://q2-sb-check.example/file.exe', type: 'other', tabId: -1 });
       expect(malware?.cancel, 'the browser’s own fetch of malware let through');
     } finally {
       sb.sites.delete('q2-sb-check.example');
       shields.setFilters(before);
     }
     // S018: the icon as the strip has it.
     const svg = 'data:image/svg+xml;base64,PHN2Zy8+';
     const icon = (raw, global) => Object.assign(Object.create(s), { urlOf: () => 'https://icon-check.example/', gBrowser: { getIcon: () => raw } }).faviconOf({ gtab: { linkedBrowser: { browsingContext: { currentWindowGlobal: global } } } });
     const remote = icon(svg, { contentParentId: 7 });
     expect(typeof remote === 'string' && remote.startsWith('moz-remote-image://') && new URLSearchParams(remote.split('?')[1]).get('contentParentId') === '7', 'an SVG icon drawn here: ' + remote);
     expect(icon(svg, null) === null, 'an SVG icon of a tab with no process: ' + icon(svg, null));
     const png = 'data:image/png;base64,iVBORw0KGgo=';
     expect(icon(png, null) === png, 'a picture icon changed');`,
  ],
  [
    'a page’s own host isn’t uncloaked (a site kept at GitHub Pages under its own name had its own files stopped as another site’s); Windows says whether it’s locked; what was wrong with an answer is marked so in the dialog',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const shields = Mosaic.shields;
     const page = 'https://pb-pages.pb-site.example/';
     const from = (url, extra = {}) => ({ url, type: 'script', tabId: -1, documentUrl: page, frameAncestors: [], ...extra });
     expect(shields.uncloaking(from('https://pb-metrics.pb-site.example/a.js')), 'another host of the site isn’t looked at by its real name');
     expect(!shields.uncloaking(from(page + 'assets/index.js')), 'the page’s own host is uncloaked');
     expect(!shields.uncloaking(from('https://pb-frame.pb-other.example/a.js', { documentUrl: 'https://pb-frame.pb-other.example/', frameAncestors: [{ url: page }] })), 'a frame’s own host is uncloaked');
     // (This session isn't locked, or nothing would be running the check: by Windows' own word.)
     const locked = await Native.sessionLocked();
     expect(locked === false, 'Windows said to be locked: ' + locked);
     // A dialog asked again with what was wrong: marked as that.
     const doc = () => s.menuView.frame.contentDocument;
     let tries = 0;
     const asked = s.askUntil({ title: 'Smoke', text: 'As asked.', fields: [{ id: 'password', type: 'password', label: 'Password' }], buttons: [{ id: 'go', label: 'Go', primary: true }, { id: 'cancel', label: 'Cancel' }] }, 'smoke-problem', async () => (tries++ ? '' : 'Not that.'));
     try {
       await until(() => s.menu?.kind === 'ask' && doc().querySelector('.dialog-text')?.textContent === 'As asked.', 5000);
       expect(!doc().querySelector('.dialog-text').classList.contains('problem'), 'marked wrong before any answer');
       s.runAskAction('go', JSON.stringify({ fields: { password: 'x' } }));
       await until(() => s.menu?.kind === 'ask' && doc().querySelector('.dialog-text')?.textContent === 'Not that.', 5000).catch(() => expect(false, 'not asked again with what was wrong'));
       const line = doc().querySelector('.dialog-text');
       expect(line.classList.contains('problem') && line.getAttribute('role') === 'alert', 'what was wrong isn’t marked so: ' + line.className);
       const view = doc().defaultView;
       const danger = view.getComputedStyle(doc().documentElement).getPropertyValue('--danger').trim();
       const probe = doc().createElement('span');
       probe.style.color = danger;
       doc().body.append(probe);
       const wanted = view.getComputedStyle(probe).color;
       probe.remove();
       expect(view.getComputedStyle(line).color === wanted, 'not in the colour of something wrong: ' + view.getComputedStyle(line).color + ', not ' + wanted);
       s.runAskAction('go', JSON.stringify({ fields: { password: 'y' } }));
       expect((await asked) === true, 'the second answer not taken');
     } finally {
       if (s.menu?.about === 'smoke-problem') s.runAskAction('cancel', '{}');
     }`,
  ],
  [
    'quality audit 2026-11-14: the trackers for uncloaking aren’t let go of after each update of the lists; an element the browser won’t block leaves the picker to choose another, and one blocked ends it; a split saved before its panes’ bars are made keeps which were pinned; a page of ours told where to go before it’s loaded is told once it is',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { LISTS } = ChromeUtils.importESModule('chrome://mosaic/content/modules/ShieldsCatalogue.sys.mjs');
     const { MosaicShieldsParent } = ChromeUtils.importESModule('resource://mosaic/actors/MosaicShieldsParent.sys.mjs');
     const shields = Mosaic.shields;
     // The lists noted that are let go of: not ours, not what's in use now.
     const companion = 'https://pb-lists.example/cname-originals.txt';
     const gone = 'https://pb-lists.example/gone.txt';
     const let_go = shields.notedToLetGo({ [companion]: {}, [gone]: {}, [LISTS[0].url]: {} }, [{ key: 'cname-originals', url: companion, companion: true }]);
     expect(let_go.length === 1 && let_go[0] === gone, 'let go of: ' + JSON.stringify(let_go));
     // The picker's end in the browser: only what it started, and over once something's blocked.
     const page = 'https://pb-picker.example/page';
     let blocks = [];
     let answer = null;
     const fake = {
       picking: true,
       browsingContext: { currentWindowGlobal: { documentURI: { spec: page } }, originAttributes: {} },
       manager: { documentPrincipal: Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI(page), {}) },
       block: (url, selector) => { blocks.push(selector); return answer; },
     };
     const picked = (data) => MosaicShieldsParent.prototype.receiveMessage.call(fake, { name: 'MosaicShields:Picked', data });
     expect(picked({ url: page, selector: '.not-taken' }) === null && fake.picking === true, 'one not blocked ended the picker');
     answer = 'pb-picker.example##.ad';
     expect(picked({ url: page, selector: '.ad' }) === answer && fake.picking === false, 'the next not blocked: ' + JSON.stringify(blocks));
     expect(picked({ url: page, selector: '.again' }) === null && blocks.length === 2, 'blocked with no picker started');
     fake.picking = true;
     expect(picked({ url: 'https://pb-picker.example/other', selector: '.ad' }) === null && blocks.length === 2, 'another page’s answer taken');
     expect(picked({ url: page }) === null && fake.picking === false, 'the picker over, not noted');
     // A split described for saving: a pane's bar pinned, as it's kept where the bar isn't made.
     const kept = { name: 'Smoke', layout: { toTemplate: () => ({ tree: { zone: 0 }, zones: [{ id: 'p-smoke-1', tabs: [], active: null, barSticky: true }, { id: 'p-smoke-2', tabs: [], active: null, barSticky: false }] }) } };
     const described = s.describeSplit(kept);
     expect(described.panes.length === 2 && described.panes[0].sticky === true && described.panes[1].sticky === false, 'pinned bars not kept: ' + JSON.stringify(described.panes.map((p) => p.sticky)));
     // A page of ours told something before it's loaded: kept, and told as it connects.
     const sent = [];
     const loaded = { page: { send: (...args) => sent.push(args) } };
     s.tellPage(loaded, 'chrome://mosaic/content/ui/pages/history.html', 'history:go', 'closed');
     expect(sent.length === 1 && sent[0][0] === 'history:go' && sent[0][1] === 'closed', 'a loaded page not told: ' + JSON.stringify(sent));
     const waiting = { page: null };
     s.tellPage(waiting, 'chrome://mosaic/content/ui/pages/history.html', 'history:go', 'sessions');
     expect(waiting.pageWanted?.channel === 'history:go' && waiting.pageWanted.args[0] === 'sessions', 'not kept for when it’s loaded: ' + JSON.stringify(waiting.pageWanted));`,
  ],
  [
    'shields: CNAME uncloaking: a request let through by its own name is blocked by the name its host really has (another site’s, on the lists); not one on the page’s own site, nor one an exception lets through, nor with it turned off; a host whose name can’t be looked up goes through once it’s tried',
    `const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const shields = Shields.instance;
     const filtersWas = Store.instance.getSetting('shieldsFilters', '');
     const P = Services.prefs;
     const page = 'https://pb-site.example/';
     const ask = (host, extra = {}) => shields.checkRequest({ url: 'https://' + host + '/collect.js?x=1', type: 'script', tabId: -1, documentUrl: page, originUrl: page, incognito: false, ...extra });
     const cloak = (host, cname) => shields.cnames.set(shields.cnameScope({ incognito: false }, 0, page).key + ' ' + host, { cname, at: Date.now() });
     try {
       shields.setFilters('||pb-tracker.example^\\n||edge.pb-site.example^\\n@@||pb-excepted.pb-site.example^');
       await until(() => shields.mine, 5000);
       cloak('pb-metrics.pb-site.example', 'eu.pb-tracker.example');
       cloak('pb-cdn.pb-site.example', 'edge.pb-site.example');
       cloak('pb-excepted.pb-site.example', 'eu.pb-tracker.example');
       cloak('pb-plain.pb-site.example', '');
       expect(ask('pb-metrics.pb-site.example')?.cancel === true, 'a cloaked tracker let through: ' + JSON.stringify(ask('pb-metrics.pb-site.example')));
       expect(!ask('pb-cdn.pb-site.example')?.cancel, 'blocked by a name on the page’s own site');
       expect(!ask('pb-excepted.pb-site.example')?.cancel, 'blocked though an exception lets it through');
       expect(!ask('pb-plain.pb-site.example')?.cancel, 'one with no other name blocked');
       P.setBoolPref('mosaic.shields.uncloak', false);
       expect(!ask('pb-metrics.pb-site.example')?.cancel, 'uncloaked though it’s turned off');
       P.clearUserPref('mosaic.shields.uncloak');
       // Tracking Protection's aliases and mail trackers left out while uncloaking, its trackers kept; as it is if it isn't laid out so.
       const atp = ['! Title: AdGuard Tracking Protection filter', '||before.example^', '! SECTION: CNAME disguised tracking networks', '! Acme : acme-tracker.example disguised trackers', '||acme-tracker.example^', '!', '! Company name: Acme', '||metrics.shop.example^', '||m.news.example^', '! Other : other.example disguised trackers', '||other.example^', '! Company name: Other', '||o.site.example^', '! !SECTION: CNAME disguised tracking networks', '||after.example^', '!-------------- CNAME mail trackers ----!', '! Title: AdGuard CNAME disguised mail_trackers list', 'email.shop.example$image', '!-------------- General (unsorted) url blocking ----!', '||general.example^'].join('\\r\\n');
       const trimmed = Shields.withoutCnameAliases(atp).split('\\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('!'));
       expect(trimmed.join(' ') === '||before.example^ ||acme-tracker.example^ ||other.example^ ||after.example^ ||general.example^', 'not trimmed so: ' + trimmed.join(' '));
       expect(Shields.withoutCnameAliases('! Title: x\\n||a.example^') === '! Title: x\\n||a.example^', 'a list laid out otherwise changed');
       const waiting = ask('pb-nothere-' + Date.now() + '.invalid');
       expect(typeof waiting?.then === 'function', 'a host not known yet not looked up: ' + JSON.stringify(waiting));
       const answer = await Promise.race([waiting, new Promise((r) => setTimeout(() => r('late'), 5000))]);
       expect(answer === undefined, 'one that can’t be looked up not let through in time: ' + JSON.stringify(answer));
     } finally {
       P.clearUserPref('mosaic.shields.uncloak');
       shields.setFilters(filtersWas);
       for (const key of [...shields.cnames.keys()]) if (key.includes('pb-')) shields.cnames.delete(key);
     }`,
  ],
  [
    'shields: CNAME uncloaking, quicker: a host’s name is looked up as its request will be, apart for its page’s site, sandbox and private windows (so the request finds it in Firefox’s DNS cache, and a site can’t tell what was looked up for another), and kept a day (one that failed, a minute); stylesheets, fonts and media aren’t held while it’s looked up (a script is); a private window’s names go with the last of them',
    `const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { PrivateBrowsingUtils } = ChromeUtils.importESModule('resource://gre/modules/PrivateBrowsingUtils.sys.mjs');
     const shields = Shields.instance;
     const filtersWas = Store.instance.getSetting('shieldsFilters', '');
     const page = 'https://www.pb-site.example/news/today?x=1';
     const details = (host, extra = {}) => ({ url: 'https://' + host + '/collect.js', type: 'script', tabId: -1, documentUrl: page, originUrl: page, incognito: false, ...extra });
     const ask = (host, extra) => shields.checkRequest(details(host, extra));
     const keyOf = (host, extra = {}, context = 0) => shields.cnameScope(details(host, extra), context, shields.pageUrlOf(details(host, extra))).key + ' ' + host;
     try {
       shields.setFilters('||pb-tracker.example^');
       await until(() => shields.mine, 5000);
       const scope = shields.cnameScope(details('a.pb-site.example'), 0, page);
       expect(scope.originAttributes.partitionKey === ChromeUtils.getPartitionKeyFromURL('https://pb-site.example/', '') && scope.originAttributes.partitionKey === '(https,pb-site.example)', 'not looked up in the partition Firefox gives the page’s site: ' + JSON.stringify(scope));
       expect(scope.key === '0 0 (https,pb-site.example)', 'kept under ' + scope.key);
       const boxed = shields.cnameScope(details('a.pb-site.example', { incognito: true }), 7, page);
       expect(boxed.originAttributes.userContextId === 7 && boxed.originAttributes.privateBrowsingId === 1 && boxed.key === '1 7 (https,pb-site.example)', 'a private sandbox’s looked up with the everyday ones: ' + JSON.stringify(boxed));
       shields.cnames.set(keyOf('pb-old.pb-site.example'), { cname: 'eu.pb-tracker.example', at: Date.now() - 2 * 60 * 60 * 1000 });
       expect(ask('pb-old.pb-site.example')?.cancel === true, 'a name looked up two hours ago looked up again: ' + JSON.stringify(ask('pb-old.pb-site.example')));
       const elsewhere = ask('pb-old.pb-site.example', { documentUrl: 'https://pb-other.example/', originUrl: 'https://pb-other.example/' });
       expect(typeof elsewhere?.then === 'function', 'another site’s pages had the name looked up for this one’s: ' + JSON.stringify(elsewhere));
       shields.cnames.set(keyOf('pb-failed.pb-site.example'), { cname: '', at: Date.now() - 2 * 60 * 1000, failed: true });
       expect(shields.knownCname(keyOf('pb-failed.pb-site.example')) === undefined, 'a look-up that failed kept two minutes');
       shields.cnames.set(keyOf('pb-none.pb-site.example'), { cname: '', at: Date.now() - 2 * 60 * 60 * 1000 });
       expect(shields.knownCname(keyOf('pb-none.pb-site.example')) === '', 'that a host has no other name forgotten within two hours');
       for (const type of ['stylesheet', 'font', 'media']) {
         const host = 'pb-' + type + '-' + Date.now() + '.invalid';
         const answer = ask(host, { type });
         expect(typeof answer?.then !== 'function', 'a ' + type + ' held while its host’s name is looked up');
         expect(shields.cnames.get(keyOf(host, { type }))?.pending, 'a ' + type + '’s host not looked up');
       }
       const script = ask('pb-script-' + Date.now() + '.invalid');
       expect(typeof script?.then === 'function', 'a script not held while its host’s name is looked up: ' + JSON.stringify(script));
       // (Told only when no private window is open, as Firefox would tell it.)
       const anyPrivate = [...Services.wm.getEnumerator('navigator:browser')].some((w) => PrivateBrowsingUtils.isWindowPrivate(w));
       expect(!anyPrivate, 'a private window open: its names can’t be seen to go with the last');
       if (!anyPrivate) {
         shields.cnames.set(keyOf('pb-private.pb-site.example', { incognito: true }), { cname: '', at: Date.now() });
         Services.obs.notifyObservers(null, 'last-pb-context-exited');
         expect(!shields.cnames.has(keyOf('pb-private.pb-site.example', { incognito: true })), 'a private window’s names kept after the last closed');
         expect(shields.cnames.has(keyOf('pb-old.pb-site.example')), 'everyday names forgotten with the private windows');
       }
     } finally {
       shields.setFilters(filtersWas);
       for (const key of [...shields.cnames.keys()]) if (key.includes('pb-')) shields.cnames.delete(key);
     }`,
  ],
  [
    "medium: shields: in a private tab, shields down and up are its sandbox's alone (our blocking, cosmetics, farbling and Firefox's tracker blocking there), never the profile-wide list; a plain sandbox and normal tabs are as before; a private window uses Firefox's -pb exception",
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const site = 'shields-own.pb-test';
     const url = 'https://' + site + '/page';
     const box = 990011;
     const plain = 990012;
     const attrs = { userContextId: box, privateBrowsingId: 0 };
     const allowed = (oa, type) => Services.perms.testPermissionFromPrincipal(Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI('https://' + site), oa), type) === Services.perms.ALLOW_ACTION;
     const shared = () => Services.ppmm.sharedData.get('mosaic:farbling');
     Sandboxes.live.set(box, { userContextId: box, number: 98, private: true });
     Sandboxes.live.set(plain, { userContextId: plain, number: 97, private: false });
     try {
       Sites.setShields(site, false, attrs);
       expect(!Store.instance.getSetting('shieldsDown', []).includes(site), 'written to the profile-wide list');
       expect(!Sites.shieldsUp(site, attrs) && Sites.shieldsUp(site), 'menu state: ' + Sites.shieldsUp(site, attrs) + ' / ' + Sites.shieldsUp(site));
       expect(!Shields.instance.upFor(url, box), 'our blocking still up in the private tab');
       expect(Shields.instance.upFor(url) && Shields.instance.upFor(url, plain), 'down for normal or plain sandbox tabs too');
       expect(Shields.instance.cosmetics(url, null, { keep: false, userContextId: box }).styles === '', 'cosmetics still given in the private tab');
       expect(shared()?.own?.[box]?.[site] === false, 'farbling not told: ' + JSON.stringify(shared()?.own));
       expect(allowed(attrs, 'trackingprotection') && !allowed({}, 'trackingprotection'), 'Firefox tracker blocking not down for the private tab alone');
       expect(Shields.instance.contextOf({ cookieStoreId: 'firefox-container-' + box, tabId: 5 }) === box && Shields.instance.contextOf({ cookieStoreId: 'firefox-default', tabId: 5 }) === 0, 'request container not read');
       Sites.setShields(site, true, attrs);
       expect(Shields.instance.upFor(url, box) && !allowed(attrs, 'trackingprotection'), 'not back up in the private tab');
       Sites.setShields(site, false, { userContextId: 0, privateBrowsingId: 1 });
       expect(allowed({ privateBrowsingId: 1 }, 'trackingprotection-pb'), 'no -pb exception for a private window');
       Sites.setShields(site, true, { userContextId: 0, privateBrowsingId: 1 });
       expect(!allowed({ privateBrowsingId: 1 }, 'trackingprotection-pb') && !allowed({}, 'trackingprotection'), 'exceptions left after shields up');
     } finally {
       Sites.setShields(site, true);
       Sandboxes.live.delete(box);
       Sandboxes.live.delete(plain);
       Sandboxes.changed();
     }
     expect(!shared()?.own?.[box] && Object.keys(Sites.ownShields(box)).length === 0, 'the ended sandbox choice kept');`,
  ],
  [
    'audit: pop-ups let through stay so as the page changes its address',
    `const tab = s.focusedTab();
     const browser = tab.gtab.linkedBrowser;
     try {
     tab.popupsLetThrough = new Set(['x']);
     tab.lastUrl = 'about:pb-test';
     s.onNavigated(browser, false);
     expect(tab.popupsLetThrough && tab.popupsLetThrough.has('x'), 'forgotten as the page changed its address');
     s.onNavigated(browser, true);
     expect(!tab.popupsLetThrough, 'kept for another page');
     } finally {
     tab.popupsLetThrough = null;
     }`,
  ],
  [
    'shields: a list’s broken hiding rule (".a##.b") among a site’s doesn’t keep the others from hiding: each selector is a rule of its own in the page (adblock-tester.com’s ad boxes stayed)',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const page = '` +
      SIGN_IN +
      `/adblock';
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     try {
       shields.setFilters('127.0.0.1##.pb-target\\n127.0.0.1##.pb-x##.pb-broken:not(html,body)');
       const styles = shields.cosmetics(page, null, { keep: false }).styles;
       const block = styles.split('}').find((b) => b.includes('pb-target'));
       expect(block?.includes('pb-broken'), 'the broken one not in the same rule as the good one, so this proves nothing: ' + styles);
       s.load(tab, page);
       await until(() => browser.currentURI.spec.startsWith(page) && browser.contentTitle.startsWith('target:') && !tab.gtab.hasAttribute('busy'), 15000);
       await until(() => browser.contentTitle.includes('target:hidden'), 5000).catch(() => expect(false, 'not hidden beside a broken rule: ' + browser.contentTitle));
     } finally {
       shields.setFilters('');
       s.askToClose([tab]);
     }`,
  ],
  [
    'shields: scriptlets run in the page’s own realm, before its own scripts, whatever its Content-Security-Policy: a property of an object it makes later set to undefined (set-constant, as YouTube’s ads are taken out of its player’s) and one taken out of what JSON.parse gives it (json-prune); on a site’s first page, its next, and in a sandbox (where each page waits for the browser’s answer); their filters gone, nothing changed',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     await until(() => shields.resourcesText, 90000).catch(() => expect(false, 'the scriptlets never came (the network?)'));
     const before = shields.myFilters();
     const page = '` +
      SIGN_IN +
      `/pb-scriptlets';
     const box = Mosaic.sandboxes.create({ isPrivate: true });
     const tabs = [];
     const open = async (tab, query) => {
       const browser = tab.gtab.linkedBrowser;
       s.load(tab, page + query);
       await until(() => browser.currentURI.spec === page + query && browser.contentTitle.startsWith('scriptlets:'), 15000).catch(() => expect(false, 'the page never said (' + query + '): ' + browser.contentTitle));
       return browser.contentTitle;
     };
     try {
       shields.setFilters(['127.0.0.1##+js(set-constant, pbPlayer.adPlacements, undefined)', '127.0.0.1##+js(json-prune, adSlots)'].join(String.fromCharCode(10)));
       const want = 'scriptlets:ads=undefined,video=object,slots=false,kept=1';
       const tab = s.newTopTab();
       tabs.push(tab);
       for (const query of ['?first', '?next']) {
         const said = await open(tab, query);
         expect(said === want, 'in a tab (' + query + '): ' + said);
       }
       const boxed = s.newTopTab({ userContextId: box.userContextId });
       tabs.push(boxed);
       const said = await open(boxed, '?boxed');
       expect(said === want, 'in a sandbox: ' + said);
       shields.setFilters(before);
       const off = await open(tab, '?off');
       expect(off === 'scriptlets:ads=object,video=object,slots=true,kept=1', 'their filters gone, still changed: ' + off);
     } finally {
       shields.setFilters(before);
       const left = tabs.filter((t) => s.tabs.has(t.id));
       if (left.length) s.askToClose(left);
     }`,
  ],
  [
    "audit: low: Shields: uBlock Origin's !#if lines are kept to: desktop Firefox's branches used, other browsers' left out",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const url = '' + '` +
      SIGN_IN +
      `' + '/done';
     const host = new URL(url).hostname;
     const before = shields.myFilters();
     const nl = String.fromCharCode(10);
     try {
     shields.setFilters(['!#if env_mobile', host + '##.pb-if-mobile', '!#else', host + '##.pb-if-desktop', '!#endif', '!#if env_firefox && !ext_ubol', host + '##.pb-if-firefox', '!#endif', '!#if (env_chromium || env_safari)', host + '##.pb-if-chromium', '!#endif'].join(nl));
     const styles = shields.cosmetics(url, null, { keep: false }).styles;
     expect(styles.includes('.pb-if-desktop') && styles.includes('.pb-if-firefox'), 'a branch for this browser left out: ' + styles.slice(0, 300));
     expect(!styles.includes('.pb-if-mobile') && !styles.includes('.pb-if-chromium'), 'a branch for another browser used: ' + styles.slice(0, 300));
     } finally {
     shields.setFilters(before);
     }`,
  ],
  [
    "audit: low: Shields: the user's $generichide, #@# and $csp exceptions count against the lists, and go again once removed",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     await until(() => shields.engine, 90000).catch(() => expect(false, 'the shields lists never came (the network?)'));
     // (Not the test's server: the lists' own exceptions are for 127.0.0.1.)
     const url = 'https://pb-exceptions.example/done';
     const host = new URL(url).hostname;
     const before = shields.myFilters();
     const nl = String.fromCharCode(10);
     const unhidden = () => shields.engine.cosmetics.unhideIndex.getFilters().some((f) => f.getSelector() === '.pb-unhide-check');
     const cspExceptions = () => shields.engine.csp.getFilters().filter((f) => f.isException()).length;
     try {
     shields.setFilters('');
     const cspBefore = cspExceptions();
     expect(shields.baseFor(url).base, 'the lists generic styles not given to begin with');
     shields.setFilters(['@@||' + host + '^$generichide', host + '#@#.pb-unhide-check', '@@||' + host + '^$csp'].join(nl));
     expect(!shields.baseFor(url).base, 'the users $generichide did not count against the lists');
     expect(unhidden(), 'the users #@# not put to the lists');
     expect(cspExceptions() === cspBefore + 1, 'the users $csp exception not put to the lists: ' + cspExceptions() + ' vs ' + cspBefore);
     shields.setFilters('');
     expect(shields.baseFor(url).base && !unhidden() && cspExceptions() === cspBefore, 'the users exceptions stayed after they were taken out');
     } finally {
     shields.setFilters(before);
     }`,
  ],
  [
    "audit: Shields: each site's cosmetics shared under its own key, the generic styles once; a site with a path-specific $generichide isn't kept by its name",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     await until(() => shields.engine, 90000).catch(() => expect(false, 'the shields lists never came (the network?)'));
     const url = '' + '` +
      SIGN_IN +
      `' + '/done';
     const host = new URL(url).hostname;
     const before = shields.myFilters();
     const nl = String.fromCharCode(10);
     const tab = s.newTopTab();
     try {
     shields.setFilters(host + '##.pb-kept-own');
     s.load(tab, url + '?kept');
     await until(() => shields.cosmeticsKept.has(host) && Services.ppmm.sharedData.has('mosaic:cosmetics:' + host), 10000).catch(() => expect(false, 'the site not kept and shared under its own key'));
     expect(!Services.ppmm.sharedData.has('mosaic:cosmetics'), 'every site still shared under one key');
     const base = Services.ppmm.sharedData.get('mosaic:cosmetics-base') ?? '';
     expect(base.length > 0, 'the lists generic styles not shared');
     const kept = shields.cosmeticsKept.get(host).styles;
     expect(kept.includes('.pb-kept-own') && !kept.includes(base.slice(0, 500)), 'the generic styles kept with the site: ' + kept.length);
     // (Another site: the lists' own $generichide is for 127.0.0.1, every page of it.)
     const other = 'https://pb-varies.example';
     shields.setFilters('pb-varies.example##.pb-kept-own' + nl + '@@||pb-varies.example/pb-search^$generichide');
     shields.cosmetics(other + '/done', null, {});
     expect(shields.cosmeticsKept.has('pb-varies.example'), 'a page of a site not kept to begin with');
     expect(!shields.baseFor(other + '/pb-search?q=1').base && shields.baseFor(other + '/done').base, 'a path-specific $generichide not kept to');
     shields.cosmetics(other + '/pb-search?q=1', null, {});
     expect(!shields.cosmeticsKept.has('pb-varies.example') && !Services.ppmm.sharedData.has('mosaic:cosmetics:pb-varies.example'), 'a site whose pages differ still kept by its name');
     } finally {
     shields.setFilters(before);
     s.askToClose([tab]);
     }`,
  ],
  [
    'audit: low: Shields: a tracking parameter is taken off without rewriting the rest of the address',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const answer = Mosaic.shields.checkNavigation({ url: 'https://pb-strip.example/?q=%82%A0&a=b%20c&flag&fbclid=x1&z=+', tabId: -1 }, 0);
     expect(answer?.redirectUrl === 'https://pb-strip.example/?q=%82%A0&a=b%20c&flag&z=+', 'the rest of the query rewritten: ' + JSON.stringify(answer));`,
  ],
  [
    "audit: low: Shields: closed tabs' blocked counts are let go",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { ExtensionParent } = ChromeUtils.importESModule('resource://gre/modules/ExtensionParent.sys.mjs');
     const shields = Mosaic.shields;
     const was = shields.blockedPruneAt;
     const fake = [];
     for (let i = 0; i < 50; i++) fake.push(990000000 + i);
     try {
     if (ExtensionParent.apiManager.global?.tabTracker) {
     for (const id of fake) shields.blocked.set(id, 1);
     shields.blockedPruneAt = 1;
     shields.countBlocked(990000999);
     expect(fake.every((id) => !shields.blocked.has(id)) && !shields.blocked.has(990000999), 'closed tabs counts kept: ' + shields.blocked.size);
     }
     } finally {
     for (const id of fake) shields.blocked.delete(id);
     shields.blocked.delete(990000999);
     shields.blockedPruneAt = Math.max(was, 200);
     }`,
  ],
  [
    "audit: low: Shields: a list that can't be reached says so in the interface's words, not Firefox's English",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const shields = Mosaic.shields;
     const result = await shields.addList('https://pb-unreachable.invalid/list.txt');
     expect(result.error === L10n.t('settings-adblock-unreachable'), 'not said in the interfaces words: ' + result.error);
     expect(!shields.addedLists().some((l) => l.url.includes('pb-unreachable')), 'added though it could not be had');`,
  ],
  [
    'ad blocking: how often the filter lists update: a day at first (shown so in Settings > Ad blocking), 15 minutes kept and the next check moved to within them, under 5 minutes taken as 5; a list answering "not changed" (304) leaves the engine as it was, a changed one has it built again',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const shields = Mosaic.shields;
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const list = '` +
      SIGN_IN +
      `/pb-list.txt';
     const kept = Store.instance.getSetting('shieldsUpdateEvery', null);
     let tab = null;
     try {
       await until(() => shields.engine, 120000).catch(() => expect(false, 'the lists never came'));
       Store.instance.setSetting('shieldsUpdateEvery', null);
       s.openSettingsPage('adblock');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const every = () => doc()?.querySelector('[data-setting="adblockUpdateEvery"]');
       const shown = () => every() ? every().querySelector('input').value + ' ' + every().querySelector('select').selectedOptions[0]?.textContent : '';
       await until(() => shown() === '1 day' && !doc().getElementById('adblock-every-row').hidden, 10000).catch(() => expect(false, 'not shown as a day: ' + shown()));
       Mosaic.settings.set(s, 'adblockUpdateEvery', { value: 15, unit: 'minutes' });
       expect(Store.instance.getSetting('shieldsUpdateEvery', null) === 15, 'not kept as 15 minutes: ' + Store.instance.getSetting('shieldsUpdateEvery', null));
       await until(() => shields.dueAt > 0 && shields.dueAt - Date.now() <= 15 * 60 * 1000, 120000).catch(() => expect(false, 'the next check not within 15 minutes: ' + (shields.dueAt - Date.now())));
       await until(() => shown() === '15 minutes', 10000).catch(() => expect(false, 'not shown as 15 minutes: ' + shown()));
       Mosaic.settings.set(s, 'adblockUpdateEvery', { value: 2, unit: 'minutes' });
       const st = (await Mosaic.settings.state(s)).adblock;
       expect(Store.instance.getSetting('shieldsUpdateEvery', null) === 5 && st.updateEvery.value === 5 && st.updateEvery.unit === 'minutes', 'under 5 minutes not taken as 5: ' + JSON.stringify(st.updateEvery));
       // A list not changed (304): the engine as it was; changed: built again.
       const added = await act('adblock-add-list', { url: list });
       expect(!added?.error, 'not added: ' + added?.error);
       let engine = shields.engine;
       let checked = await act('adblock-update');
       expect(checked.ok && (checked.changed > 0 || shields.engine === engine), 'built again, nothing changed: ' + JSON.stringify(checked));
       await fetch('` +
      SIGN_IN +
      `/pb-list-bump');
       engine = shields.engine;
       checked = await act('adblock-update');
       expect(checked.ok && checked.changed >= 1 && shields.engine !== engine, 'not built again, the list changed: ' + JSON.stringify(checked));
     } finally {
       Store.instance.setSetting('shieldsUpdateEvery', kept);
       if (shields.addedLists().some((l) => l.url === list)) await shields.removeList(list);
       await shields.updateDue();
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'filter catalogue: every category and list there with its words (what each is for, its tags; ours over https), each category’s lists counted (on, of how many); a category turned on turns all its lists on, fetched (their versions noted) and in the engine, and off turns them all off; one list alone on',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { LISTS, CATEGORIES } = ChromeUtils.importESModule('chrome://mosaic/content/modules/ShieldsCatalogue.sys.mjs');
     const shields = Mosaic.shields;
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     let st = null;
     const read = async () => (st = (await Mosaic.settings.state(s)).adblock);
     const social = () => st.categories.find((c) => c.id === 'social');
     const kept = Store.instance.getSetting('shieldsListsOn', null);
     try {
       await until(() => shields.engine, 120000).catch(() => expect(false, 'the lists never came'));
       await read();
       expect(st.categories.map((c) => c.id).join() === CATEGORIES.join(), 'categories: ' + st.categories.map((c) => c.id).join());
       const unsaid = [...st.categories.flatMap((c) => [c.name, c.about]), ...st.lists.filter((l) => !l.custom).flatMap((l) => [l.about, ...l.tags.map((t) => t.name)])].filter((words) => !words || /^settings-/.test(words));
       expect(!unsaid.length, 'without words: ' + unsaid.slice(0, 5).join(', '));
       expect(LISTS.length >= 60 && LISTS.every((l) => l.url.startsWith('https://') && st.lists.some((x) => x.key === l.key && x.name === l.name && x.url === l.url && x.category === l.category)), 'not every list there, over https');
       for (const c of st.categories) {
         const its = st.lists.filter((l) => l.category === c.id);
         expect(c.total === its.length && c.on === its.filter((l) => l.on).length, c.id + ' counted wrong: ' + c.on + ' of ' + c.total);
       }
       const lists = LISTS.filter((l) => l.category === 'social');
       let done = await act('adblock-category-on', { category: 'social', on: true });
       await read();
       expect(done?.ok && social().on === lists.length && social().total === lists.length, 'not all on: ' + social().on + ' of ' + social().total + ' ' + JSON.stringify(done));
       expect(lists.every((l) => shields.includedLists().some((x) => x.url === l.url)) && shields.engineName === (await shields.engineNameFor(shields.includedLists())), 'not in the engine');
       const fetched = st.lists.filter((l) => l.category === 'social');
       expect(fetched.every((l) => l.rules > 0 && l.checkedAt > 0 && l.version && l.updatedAt > 0), 'not fetched, or no version: ' + JSON.stringify(fetched.map((l) => [l.key, l.rules, l.version, l.updatedAt, l.error])));
       done = await act('adblock-category-on', { category: 'social', on: false });
       await read();
       expect(done?.ok && social().on === 0 && !shields.includedLists().some((x) => lists.some((l) => l.url === x.url)), 'not all off: ' + social().on);
       done = await act('adblock-list-on', { key: 'fanboy-social', on: true });
       await read();
       expect(done?.ok && social().on === 1 && st.lists.find((l) => l.key === 'fanboy-social').on && !st.lists.find((l) => l.key === 'adguard-social').on, 'one alone not on by itself');
     } finally {
       Store.instance.setSetting('shieldsListsOn', kept);
       await shields.rebuildSoon();
     }`,
  ],
  [
    'security levels: each turns on exactly its filter lists (uBlock Origin’s core lists in every one, no language-specific one), and sets tracking protection’s options and the Firefox prefs they stand for; the level’s kept',
    `const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const { TrackingProtection } = ChromeUtils.importESModule('chrome://mosaic/content/modules/TrackingProtection.sys.mjs');
     const P = Services.prefs;
     const PREFS = ['dom.security.https_only_mode', 'network.trr.mode', 'network.trr.uri', 'network.trr.custom_uri', 'privacy.fingerprintingProtection', 'privacy.fingerprintingProtection.overrides', 'privacy.baselineFingerprintingProtection', 'privacy.fingerprintingProtection.pbmode', 'browser.safebrowsing.phishing.enabled', 'browser.safebrowsing.malware.enabled', 'browser.safebrowsing.downloads.enabled', ...P.getChildList('mosaic.tracking.')];
     const read = (p) => (!P.prefHasUserValue(p) ? null : P.getPrefType(p) === P.PREF_INT ? ['int', P.getIntPref(p)] : P.getPrefType(p) === P.PREF_BOOL ? ['bool', P.getBoolPref(p)] : ['string', P.getStringPref(p)]);
     const write = (p, v) => (!v ? P.clearUserPref(p) : v[0] === 'int' ? P.setIntPref(p, v[1]) : v[0] === 'bool' ? P.setBoolPref(p, v[1]) : P.setStringPref(p, v[1]));
     const kept = Object.fromEntries(PREFS.map((p) => [p, read(p)]));
     const keys = ['shieldsEnabled', 'shieldsListsOn', 'securityLevel'];
     const keptKeys = Object.fromEntries(keys.map((k) => [k, Store.instance.getSetting(k, null)]));
     const CORE = 'ublock-filters ublock-privacy ublock-unbreak ublock-quick-fixes';
     const SECURITY = 'urlhaus-online phishing-filter scam-blocklist ublock-badware dandelion-anti-malware';
     const LISTS = {
       maximum: CORE + ' adguard-base easylist adguard-tracking-protection adguard-url-tracking adguard-mail-tracking easyprivacy legitimate-url-shortener block-lan peter-lowe fanboy-anti-facebook adguard-social fanboy-social adguard-cookie-notices adguard-popups adguard-app-banners adguard-other-annoyances adguard-widgets adblock-warning-removal fanboy-annoyances web-annoyances-ultralist easylist-cookie dandelion-annoyances stevo-ai-blocklist ' + SECURITY,
       balanced: CORE + ' adguard-base easylist adguard-tracking-protection adguard-url-tracking easyprivacy block-lan adguard-cookie-notices adguard-popups adguard-app-banners adblock-warning-removal ' + SECURITY,
       minimum: CORE + ' adguard-base easylist ' + SECURITY,
       none: CORE,
     };
     // (On, trackers, parameters, searches, not to track, third-party cookies, first-party ones, WebRTC, Referer.)
     const TRACKING = {
       maximum: 'true,true,true,true,true,true:2880,false:4320,true,true',
       balanced: 'true,true,true,true,true,false:2880,false:4320,false,false',
       minimum: 'true,true,false,false,true,false:2880,false:4320,false,false',
       none: 'true,false,false,false,false,false:2880,false:4320,false,false',
     };
     const tracking = () => {
       const t = TrackingProtection.instance.state();
       return [t.enabled, t.blockTrackers, t.stripParams, t.hideSearchQueries, t.askNotToTrack, t.thirdPartyCookies.on + ':' + t.thirdPartyCookies.minutes, t.firstPartyCookies.on + ':' + t.firstPartyCookies.minutes, t.webrtc, t.hideReferrer].join();
     };
     const wrong = [];
     try {
       for (const level of ['maximum', 'balanced', 'minimum', 'none']) {
         expect(Settings.applySecurityLevel(level), level + ' not a level');
         const on = Store.instance.getSetting('shieldsListsOn', {});
         const got = Object.keys(on).filter((k) => on[k]).sort().join(' ');
         const want = LISTS[level].split(' ').sort().join(' ');
         if (got !== want) wrong.push(level + ' lists: ' + got);
         // (Those Safe Browsing has already on, but never in the engine: checked there.)
         const engineWants = want.split(' ').filter((k) => k !== 'urlhaus-online' && k !== 'phishing-filter');
         if (Shields.instance.includedLists().filter((l) => !l.added && !l.companion).length !== engineWants.length) wrong.push(level + ': the engine’s lists aren’t those');
         // (With Tracking Protection, while uncloaking: AdGuard's trackers that its aliases point to.)
         if (want.split(' ').includes('adguard-tracking-protection') !== Shields.instance.includedLists().some((l) => l.companion)) wrong.push(level + ': the trackers for uncloaking not with Tracking Protection');
         if (level === 'maximum' && Shields.instance.includedLists().some((l) => /urlhaus|phishing-filter/.test(l.url))) wrong.push('Safe Browsing’s lists put into the engine too');
         if (tracking() !== TRACKING[level]) wrong.push(level + ' tracking: ' + tracking());
         if (Store.instance.getSetting('securityLevel', null) !== level) wrong.push(level + ' not kept');
         if (level === 'maximum' && !(P.getIntPref('network.http.referer.XOriginPolicy') === 1 && !P.getBoolPref('privacy.donottrackheader.enabled') && P.getBoolPref('privacy.globalprivacycontrol.enabled') && P.getIntPref('network.cookie.cookieBehavior') === 5)) wrong.push('maximum: Firefox’s prefs not as it says');
         if (level === 'none' && !(P.getBoolPref('privacy.trackingprotection.enabled') === false && !P.getBoolPref('privacy.donottrackheader.enabled') && !P.getBoolPref('privacy.globalprivacycontrol.enabled') && !P.getBoolPref('privacy.query_stripping.enabled') && !P.prefHasUserValue('network.http.referer.XOriginPolicy'))) wrong.push('none: Firefox’s prefs not all off');
       }
     } finally {
       for (const p of PREFS) write(p, kept[p]);
       for (const k of keys) Store.instance.setSetting(k, keptKeys[k]);
       Services.obs.notifyObservers(null, 'mosaic-shields-changed');
       await Shields.instance.rebuildSoon();
     }
     expect(!wrong.length, wrong.join('; '));`,
  ],
  [
    'filter lists as a profile first has them chosen: Maximum’s on (till the welcome’s level is chosen), or its kept level’s, and none other; the lists the user added (on or off) and their filters as they were',
    `const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const { PRESETS, UBLOCK_CORE } = ChromeUtils.importESModule('chrome://mosaic/content/modules/ShieldsCatalogue.sys.mjs');
     const shields = Shields.instance;
     const keys = ['shieldsListsOn', 'securityLevel', 'shieldsLists', 'shieldsFilters'];
     const kept = Object.fromEntries(keys.map((k) => [k, Store.instance.getSetting(k, null)]));
     const on = () => Object.entries(Store.instance.getSetting('shieldsListsOn', {})).filter(([, v]) => v).map(([k]) => k).sort().join(' ');
     const of = (...lists) => [...new Set(lists.flat())].sort().join(' ');
     const added = [{ url: 'https://lists.example/off.txt', on: false }, { url: 'https://lists.example/on.txt', on: true }];
     try {
       // No level kept: Maximum's, the welcome's own choice.
       Store.instance.setSetting('shieldsLists', added);
       Store.instance.setSetting('shieldsFilters', 'example.com##.pb-mine\\n');
       Store.instance.setSetting('shieldsListsOn', null);
       Store.instance.setSetting('securityLevel', null);
       shields.listsOn();
       expect(on() === of(UBLOCK_CORE, PRESETS.maximum), 'not Maximum’s: ' + on());
       expect(JSON.stringify(Store.instance.getSetting('shieldsLists', null)) === JSON.stringify(added) && Store.instance.getSetting('shieldsFilters', '') === 'example.com##.pb-mine\\n', 'the user’s own lists or filters changed');
       const urls = shields.includedLists().map((l) => l.url);
       expect(urls.includes('https://lists.example/on.txt') && !urls.includes('https://lists.example/off.txt'), 'the user’s lists not as they were: ' + urls.filter((u) => u.includes('lists.example')).join());
       // One whose level is kept.
       Store.instance.setSetting('shieldsListsOn', null);
       Store.instance.setSetting('securityLevel', 'minimum');
       shields.listsOn();
       expect(on() === of(UBLOCK_CORE, PRESETS.minimum), 'not its level’s: ' + on());
     } finally {
       for (const k of keys) Store.instance.setSetting(k, kept[k]);
     }`,
  ],
  [
    'filter lists: one added by its address is in Custom, on, named as it names itself; Custom’s switch turns it off and on; removed, it’s gone',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const act = (type, arg) => Mosaic.settings.act(s, type, arg);
     const list = '` +
      SIGN_IN +
      `/pb-list.txt';
     let st = null;
     const read = async () => (st = (await Mosaic.settings.state(s)).adblock);
     const custom = () => st.categories.find((c) => c.id === 'custom');
     const ours = () => st.lists.find((l) => l.key === list);
     try {
       await until(() => shields.engine, 120000).catch(() => expect(false, 'the lists never came'));
       const added = await act('adblock-add-list', { url: list });
       expect(!added?.error, 'not added: ' + added?.error);
       await read();
       expect(ours()?.category === 'custom' && ours().custom && ours().on && ours().name === 'PB test list' && ours().rules === 2 && custom().on === 1 && custom().total === 1, 'not in Custom: ' + JSON.stringify(ours()) + ' ' + JSON.stringify(custom()));
       expect(shields.includedLists().some((l) => l.url === list), 'not in the engine');
       let done = await act('adblock-category-on', { category: 'custom', on: false });
       await read();
       expect(done?.ok && !ours().on && custom().on === 0 && !shields.includedLists().some((l) => l.url === list), 'Custom off left it on');
       done = await act('adblock-category-on', { category: 'custom', on: true });
       await read();
       expect(done?.ok && ours().on && shields.includedLists().some((l) => l.url === list), 'Custom on left it off');
       await act('adblock-remove-list', { url: list });
       await read();
       expect(!ours() && custom().total === 0, 'not removed');
     } finally {
       if (shields.addedLists().some((l) => l.url === list)) await shields.removeList(list);
     }`,
  ],
  [
    'tracking protection: cookies kept no longer than chosen: a third-party (partitioned) cookie older than its lifetime deleted, a newer one kept, first-party ones and a sandbox’s kept; first-party ones too once that’s on, but a site the user keeps; 0 refuses third-party cookies (Firefox’s cookieBehavior), and back',
    `const { TrackingProtection } = ChromeUtils.importESModule('chrome://mosaic/content/modules/TrackingProtection.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const tp = TrackingProtection.instance;
     const P = Services.prefs;
     const PREFS = [...P.getChildList('mosaic.tracking.'), 'network.cookie.cookieBehavior'];
     const read = (p) => (!P.prefHasUserValue(p) ? null : P.getPrefType(p) === P.PREF_INT ? ['int', P.getIntPref(p)] : ['bool', P.getBoolPref(p)]);
     const write = (p, v) => (!v ? P.clearUserPref(p) : v[0] === 'int' ? P.setIntPref(p, v[1]) : P.setBoolPref(p, v[1]));
     const kept = Object.fromEntries(PREFS.map((p) => [p, read(p)]));
     const keptSites = Store.instance.getSetting('cookiesKept', null);
     const third = { partitionKey: '(https,pb-embedder.example)' };
     const made = [];
     const add = (name, host, attrs) => {
       Services.cookies.add(host, '/', name, 'v', true, false, false, Date.now() + 86400000, attrs, Ci.nsICookie.SAMESITE_NONE, Ci.nsICookie.SCHEME_HTTPS, Boolean(attrs.partitionKey));
       made.push([host, name, attrs]);
     };
     const has = (name, host, attrs) => Services.cookies.cookieExists(host, '/', name, attrs);
     // (The profile's other sites kept meanwhile: the sweeps here are as of a time to come.)
     const base = (host) => { try { return Services.eTLD.getBaseDomainFromHost(host.replace(/^\\./, '')); } catch { return host; } };
     const others = [...new Set(Services.cookies.cookies.map((c) => base(c.rawHost)))];
     try {
       Store.instance.setSetting('cookiesKept', others);
       tp.set('thirdPartyMinutes', 1);
       tp.set('thirdPartyCookies', true);
       tp.set('enabled', true);
       add('pb-old', 'pb-tracker.example', third);
       const created = Services.cookies.cookies.find((c) => c.name === 'pb-old').creationTime / 1000;
       await wait(1500);
       add('pb-new', 'pb-tracker.example', third);
       add('pb-first', 'pb-site.example', {});
       add('pb-boxed', 'pb-tracker.example', { ...third, userContextId: 4242 });
       add('pb-boxed-first', 'pb-site.example', { userContextId: 4242 });
       tp.sweep(created + 60 * 1000 + 500);
       expect(!has('pb-old', 'pb-tracker.example', third), 'a third-party cookie older than its lifetime kept');
       expect(has('pb-new', 'pb-tracker.example', third), 'a newer one deleted');
       expect(has('pb-first', 'pb-site.example', {}), 'a first-party one deleted');
       expect(has('pb-boxed', 'pb-tracker.example', { ...third, userContextId: 4242 }), 'a sandbox’s deleted');
       // First-party ones: once that's on; a site the user keeps never.
       add('pb-kept', 'pb-kept.example', {});
       tp.setKept('pb-kept.example', true);
       tp.set('firstPartyMinutes', 1);
       tp.set('firstPartyCookies', true);
       expect(has('pb-first', 'pb-site.example', {}), 'a first-party one deleted before its time');
       tp.sweep(Date.now() + 2 * 60 * 1000);
       expect(!has('pb-first', 'pb-site.example', {}), 'a first-party one older than its lifetime kept');
       expect(has('pb-kept', 'pb-kept.example', {}), 'a site the user keeps lost its cookie');
       expect(has('pb-boxed-first', 'pb-site.example', { userContextId: 4242 }), 'a sandbox’s first-party one deleted');
       // 0: refused.
       tp.set('firstPartyCookies', false);
       tp.set('thirdPartyMinutes', 0);
       expect(P.getIntPref('network.cookie.cookieBehavior') === 1, 'third-party cookies not refused: ' + P.getIntPref('network.cookie.cookieBehavior'));
       tp.set('thirdPartyCookies', false);
       expect(!P.prefHasUserValue('network.cookie.cookieBehavior'), 'not back to the browser’s own: ' + P.getIntPref('network.cookie.cookieBehavior'));
     } finally {
       for (const p of PREFS) write(p, kept[p]);
       Store.instance.setSetting('cookiesKept', keptSites);
       for (const [host, name, attrs] of made) Services.cookies.remove(host, name, '/', attrs);
     }`,
  ],
  [
    'tracking protection: each option sets its Firefox prefs (WebRTC: no local addresses; Referer: none to other sites; not to track: GPC, never DNT; trackers: Firefox’s tracking protection; parameters: its query stripping, and ours), all off together and back; a page opened from a search engine’s results isn’t told where it came from (on), is (off)',
    `const { TrackingProtection } = ChromeUtils.importESModule('chrome://mosaic/content/modules/TrackingProtection.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const tp = TrackingProtection.instance;
     const P = Services.prefs;
     const PREFS = P.getChildList('mosaic.tracking.');
     const read = (p) => (!P.prefHasUserValue(p) ? null : P.getPrefType(p) === P.PREF_INT ? ['int', P.getIntPref(p)] : ['bool', P.getBoolPref(p)]);
     const write = (p, v) => (!v ? P.clearUserPref(p) : v[0] === 'int' ? P.setIntPref(p, v[1]) : P.setBoolPref(p, v[1]));
     const kept = Object.fromEntries(PREFS.map((p) => [p, read(p)]));
     const set = (name, value) => Mosaic.settings.set(s, 'tracking.' + name, value);
     const bool = (p) => P.getBoolPref(p);
     const page = '` +
      SIGN_IN +
      `/pb-referrer';
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     const referrer = (url) => {
       const info = Cc['@mozilla.org/referrer-info;1'].createInstance(Ci.nsIReferrerInfo);
       info.init(Ci.nsIReferrerInfo.UNSAFE_URL, true, Services.io.newURI(url));
       return info;
     };
     const fromSearch = async () => {
       const n = String(Math.random()).slice(2);
       browser.loadURI(Services.io.newURI(page + '?' + n), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(), referrerInfo: referrer('http://www.google.com/search?q=pb-secret') });
       await until(() => browser.currentURI.spec.includes(n) && browser.contentTitle.startsWith('referrer:') && !tab.gtab.hasAttribute('busy'), 15000);
       return browser.contentTitle;
     };
     try {
       for (const flag of ['enabled', 'blockTrackers', 'stripParams', 'hideSearchQueries', 'askNotToTrack']) set(flag, true);
       set('webrtc', true);
       expect(bool('media.peerconnection.ice.no_host') && bool('media.peerconnection.ice.default_address_only') && bool('media.peerconnection.ice.proxy_only_if_behind_proxy'), 'WebRTC still offers local addresses');
       set('webrtc', false);
       expect(!P.prefHasUserValue('media.peerconnection.ice.no_host') && bool('media.peerconnection.ice.default_address_only') && bool('media.peerconnection.ice.proxy_only_if_behind_proxy'), 'WebRTC not back as the browser has it');
       set('hideReferrer', true);
       expect(P.getIntPref('network.http.referer.XOriginPolicy') === 1, 'Referer still sent to other sites');
       set('hideReferrer', false);
       expect(!P.prefHasUserValue('network.http.referer.XOriginPolicy'), 'Referer not back');
       set('askNotToTrack', false);
       expect(!bool('privacy.globalprivacycontrol.enabled') && !bool('privacy.donottrackheader.enabled'), 'still asking not to track');
       set('askNotToTrack', true);
       expect(bool('privacy.globalprivacycontrol.enabled') && !bool('privacy.donottrackheader.enabled'), 'not asking not to track (GPC), or sending DNT');
       set('blockTrackers', false);
       expect(!bool('privacy.trackingprotection.enabled') && !bool('privacy.trackingprotection.socialtracking.enabled'), 'trackers still blocked by Firefox');
       set('blockTrackers', true);
       expect(bool('privacy.trackingprotection.enabled') && bool('privacy.trackingprotection.socialtracking.enabled'), 'Firefox’s tracker blocking not back');
       // (Ours alone: the lists set aside meanwhile, as they take the same ones off themselves.)
       const lists = Mosaic.shields.engine;
       Mosaic.shields.engine = null;
       try {
         const tracked = { url: 'https://example.org/?wickedid=pb&x=1', type: 'main_frame', tabId: -1 };
         expect(Mosaic.shields.checkNavigation(tracked)?.redirectUrl === 'https://example.org/?x=1', 'tracking parameters not taken off');
         set('stripParams', false);
         expect(!bool('privacy.query_stripping.enabled') && !Mosaic.shields.checkNavigation(tracked), 'tracking parameters still taken off');
       } finally {
         Mosaic.shields.engine = lists;
       }
       set('stripParams', true);
       // All off at once, and back as they were.
       set('hideReferrer', true);
       set('enabled', false);
       expect(!bool('privacy.trackingprotection.enabled') && !bool('privacy.globalprivacycontrol.enabled') && !bool('privacy.query_stripping.enabled') && !P.prefHasUserValue('network.http.referer.XOriginPolicy') && TrackingProtection.instance.state().hideReferrer, 'not all off, or a choice lost');
       set('enabled', true);
       expect(bool('privacy.trackingprotection.enabled') && P.getIntPref('network.http.referer.XOriginPolicy') === 1, 'not back on');
       set('hideReferrer', false);
       // Hide search queries.
       let title = await fromSearch();
       expect(title === 'referrer:none|', 'told where it came from: ' + title);
       set('hideSearchQueries', false);
       title = await fromSearch();
       expect(title === 'referrer:http://www.google.com/search?q=pb-secret|http://www.google.com/search?q=pb-secret', 'not told, the option off: ' + title);
     } finally {
       for (const p of PREFS) write(p, kept[p]);
       s.askToClose([tab]);
     }`,
  ],
  [
    'tracking protection: with Referer hidden from other sites, a player put in a page from another site (YouTube’s) is still sent the page’s origin, as browsers send it (without it YouTube shows an error, whose page takes the focus, and Firefox scrolls the page to it); no other frame is, nor a player the page asked to send none',
    `const { TrackingProtection } = ChromeUtils.importESModule('chrome://mosaic/content/modules/TrackingProtection.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const tp = TrackingProtection.instance;
     const P = Services.prefs;
     const wasHidden = P.getBoolPref('mosaic.tracking.hideReferrer', false);
     const players = tp.embeddedPlayers;
     const set = (value) => Mosaic.settings.set(s, 'tracking.hideReferrer', value);
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     const frames = async () => {
       const n = String(Math.random()).slice(2);
       browser.loadURI(Services.io.newURI('` +
      SIGN_IN +
      `/pb-embedder?' + n), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
       await until(() => browser.currentURI.spec.includes(n) && browser.contentTitle.startsWith('frames:'), 15000);
       return JSON.parse(browser.contentTitle.slice('frames:'.length));
     };
     try {
       expect(players.test('https://www.youtube.com/embed/72QAAOaYW2M') && players.test('https://www.youtube-nocookie.com/embed/x') && !players.test('https://www.youtube.com/watch?v=x') && !players.test('https://youtube.com.example/embed/x'), 'YouTube’s players not known by their addresses, or others taken for them');
       tp.embeddedPlayers = new RegExp('^http://localhost:` +
      SIGN_IN_PORT +
      `/pb-embed/');
       set(true);
       let got = await frames();
       expect(got.player === '` +
      SIGN_IN +
      `/', 'the player not sent the page’s origin: ' + JSON.stringify(got));
       expect(got.other === 'none', 'another frame sent where it’s from: ' + JSON.stringify(got));
       expect(got.asked === 'none', 'a player sent the page’s origin though the page asked for none: ' + JSON.stringify(got));
       set(false);
       got = await frames();
       expect(got.player === '` +
      SIGN_IN +
      `/' && got.other === '` +
      SIGN_IN +
      `/' && got.asked === 'none', 'not as Firefox sends it, Referer not hidden: ' + JSON.stringify(got));
     } finally {
       tp.embeddedPlayers = players;
       set(wasHidden);
       s.askToClose([tab]);
     }`,
  ],
  [
    'tracking protection: with Referer hidden from other sites, a site’s own servers under another name (Facebook’s videos on fbcdn.net) are still sent its origin, as browsers send it (without it they answer with a redirect the page can’t read, and Facebook’s videos and reels never load); not other servers, nor when the page asked to send none',
    `const { TrackingProtection } = ChromeUtils.importESModule('chrome://mosaic/content/modules/TrackingProtection.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const tp = TrackingProtection.instance;
     const wasHidden = Services.prefs.getBoolPref('mosaic.tracking.hideReferrer', false);
     const own = tp.ownServers;
     const set = (value) => Mosaic.settings.set(s, 'tracking.hideReferrer', value);
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     const fetched = async () => {
       const n = String(Math.random()).slice(2);
       browser.loadURI(Services.io.newURI('` +
      SIGN_IN +
      `/pb-own-server-page?' + n), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
       await until(() => browser.currentURI.spec.includes(n) && browser.contentTitle.startsWith('fetched:'), 15000);
       return JSON.parse(browser.contentTitle.slice('fetched:'.length));
     };
     try {
       const meta = own.find((o) => o.sites.includes('facebook.com'));
       expect(meta && meta.sites.includes('instagram.com') && meta.servers.test('https://video.ftbs10-1.fna.fbcdn.net/o1/v/t2/f2/m366/x.mp4?_nc_cat=1') && meta.servers.test('https://scontent.cdninstagram.com/v/x.jpg') && !meta.servers.test('https://fbcdn.net.example/x') && !meta.servers.test('https://example.com/?u=https://x.fbcdn.net/'), 'Meta’s servers not known by their addresses, or others taken for them');
       tp.ownServers = [{ sites: ['127.0.0.1'], servers: new RegExp('^http://localhost:` +
      SIGN_IN_PORT +
      `/pb-own-server/') }];
       set(true);
       let got = await fetched();
       expect(got.own === '` +
      SIGN_IN +
      `/', 'its own server not sent the page’s origin: ' + JSON.stringify(got));
       expect(got.other === 'none', 'another server sent where it’s from: ' + JSON.stringify(got));
       expect(got.asked === 'none', 'its own server sent the page’s origin though the page asked for none: ' + JSON.stringify(got));
       set(false);
       got = await fetched();
       expect(got.own === '` +
      SIGN_IN +
      `/' && got.other === '` +
      SIGN_IN +
      `/' && got.asked === 'none', 'not as Firefox sends it, Referer not hidden: ' + JSON.stringify(got));
     } finally {
       tp.ownServers = own;
       set(wasHidden);
       s.askToClose([tab]);
     }`,
  ],
  [
    'tracking protection: with Referer hidden from other sites, what a page’s script asks another site for and may read (CORS: SteamDB’s search, on Algolia’s servers, which refuse it without) is sent the page’s origin, which its Origin header says anyway; not what it can’t read, nor when the page asked to send none',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const wasHidden = Services.prefs.getBoolPref('mosaic.tracking.hideReferrer', false);
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     try {
       Mosaic.settings.set(s, 'tracking.hideReferrer', true);
       const n = String(Math.random()).slice(2);
       browser.loadURI(Services.io.newURI('` +
      SIGN_IN +
      `/pb-own-server-page?' + n), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
       await until(() => browser.currentURI.spec.includes(n) && browser.contentTitle.startsWith('fetched:'), 15000);
       const got = JSON.parse(browser.contentTitle.slice('fetched:'.length));
       expect(got.cors === '` +
      SIGN_IN +
      `/', 'not sent the page’s origin, and nothing more: ' + JSON.stringify(got));
       expect(got.other === 'none', 'sent where it’s from, though the page can’t read it: ' + JSON.stringify(got));
       expect(got.corsAsked === 'none' && got.corsSameOrigin === 'none', 'sent the page’s origin though the page asked for none: ' + JSON.stringify(got));
     } finally {
       Mosaic.settings.set(s, 'tracking.hideReferrer', wasHidden);
       s.askToClose([tab]);
     }`,
  ],
  [
    'tracking protection: what an https page’s script asks an http address for (CORS) is sent no Referer with it hidden from other sites, as with it not hidden; the page’s origin only under a policy that sends it there',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const wasHidden = Services.prefs.getBoolPref('mosaic.tracking.hideReferrer', false);
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     const page = 'https://example.com/?pb-referer-http';
     // (The real example.com, --real-sites, may ask this computer for nothing, which isn't what's checked here: a real list blocks
     // it, Block Outsider Intrusion into LAN, and then Firefox asks the user, its local network access. Both off for it meanwhile.)
     const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const LNA = 'network.lna.enabled';
     const lna = Services.prefs.getBoolPref(LNA);
     const asks = 'const said = (init) => fetch("http://localhost:` +
      SIGN_IN_PORT +
      `/pb-elsewhere/http", { cache: "no-store", ...init }).then((r) => r.text(), (error) => "failed: " + error); (async () => { const got = { usual: await said(), origin: await said({ referrerPolicy: "origin" }) }; document.title = "fetched:" + JSON.stringify(got); })();';
     const fetched = async (hidden) => {
       Mosaic.settings.set(s, 'tracking.hideReferrer', hidden);
       const url = page + '-' + hidden;
       browser.loadURI(Services.io.newURI(url), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
       await until(() => browser.currentURI.spec === url && !tab.gtab.hasAttribute('busy'), 20000);
       browser.messageManager.loadFrameScript('data:,' + encodeURIComponent('{ const s = content.document.createElement("script"); s.textContent = ' + JSON.stringify(asks) + '; content.document.documentElement.append(s); }'), false);
       await until(() => browser.contentTitle.startsWith('fetched:'), 15000);
       return browser.contentTitle.slice('fetched:'.length);
     };
     try {
       Services.prefs.setBoolPref(LNA, false);
       Sites.setShields('example.com', false);
       const right = JSON.stringify({ usual: 'none', origin: 'https://example.com/' });
       const shown = await fetched(false);
       expect(shown === right, 'not as this check takes Firefox to send it, Referer not hidden: ' + shown);
       const hidden = await fetched(true);
       expect(hidden === right, 'with Referer hidden, not as with it not hidden: ' + hidden);
     } finally {
       Sites.setShields('example.com', true);
       Services.prefs.setBoolPref(LNA, lna);
       Mosaic.settings.set(s, 'tracking.hideReferrer', wasHidden);
       s.askToClose([tab]);
     }`,
  ],
  [
    'settings, ad blocking page: the overview shows each category (its icon, name, what it’s for, its lists counted on of all, its switch on while all are, mixed while some are); one opened lists its lists (name, what each is for, version and when updated, homepage, tags, a switch each), its heading given the focus; a list’s switch turns it off and on; the category’s switch turns all its lists off and on, and from mixed, all on; Back, to the category it was',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const shields = Mosaic.shields;
     const kept = Store.instance.getSetting('shieldsListsOn', null);
     const adblock = async () => (await Mosaic.settings.state(s)).adblock;
     let tab = null;
     try {
       await until(() => shields.engine, 120000).catch(() => expect(false, 'the lists never came'));
       s.openSettingsPage('adblock');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const rows = (id) => [...(doc()?.querySelectorAll('#' + id + ' > li.row') ?? [])];
       const seen = (el) => Boolean(el && el.getClientRects().length);
       await until(() => rows('adblock-categories').length === 8 && rows('adblock-categories')[0].querySelector('.count')?.textContent, 15000).catch(() => expect(false, 'no categories shown'));
       let st = await adblock();
       for (const [i, c] of st.categories.entries()) {
         const row = rows('adblock-categories')[i];
         const count = c.total ? 'On: ' + c.on + ' of ' + c.total : 'No lists yet';
         expect(row.querySelector('.category-icon svg path') && row.querySelector('.name').textContent === c.name && row.querySelector('.about').textContent === c.about, c.id + ': its icon, name or words');
         expect(row.querySelector('.count').textContent === count, c.id + ' counted as ' + row.querySelector('.count').textContent + ', not ' + count);
         expect(row.querySelector('.toggle').checked === (c.total > 0 && c.on === c.total) && row.querySelector('.toggle').indeterminate === (c.on > 0 && c.on < c.total) && row.querySelector('a').getAttribute('href') === '#adblock/' + c.id, c.id + ': its switch or its link');
       }
       // Privacy opened: its lists.
       doc().querySelector('#adblock-categories a[href="#adblock/privacy"]').click();
       await until(() => seen(doc().getElementById('adblock-page')) && !seen(doc().getElementById('adblock-main')) && rows('adblock-page-lists').length, 5000).catch(() => expect(false, 'Privacy not opened'));
       const privacy = st.lists.filter((l) => l.category === 'privacy');
       expect(doc().getElementById('adblock-page-name').textContent === 'Privacy' && doc().activeElement?.id === 'adblock-page-name', 'its heading, or the focus: ' + doc().activeElement?.id);
       expect(rows('adblock-page-lists').length === privacy.length && rows('adblock-page-lists').every((r, i) => r.querySelector('.name').textContent === privacy[i].name), 'not its lists: ' + rows('adblock-page-lists').map((r) => r.querySelector('.name').textContent).join(', '));
       const easyprivacy = rows('adblock-page-lists').find((r) => r.querySelector('.name').textContent === 'EasyPrivacy');
       const facts = easyprivacy.querySelector('.facts')?.textContent ?? '';
       expect(/Version \\S+/.test(facts) && /Updated /.test(facts) && /filters/.test(facts), 'its version, when updated, or its filters: ' + facts);
       expect(easyprivacy.querySelector('.about').textContent.length > 10 && easyprivacy.querySelector('a.homepage')?.href.startsWith('https://') && [...easyprivacy.querySelectorAll('.tag')].map((t) => t.textContent).join(' ') === '#recommended #privacy', 'what it’s for, its homepage or its tags');
       expect(rows('adblock-page-lists').every((r) => r.querySelector('input.toggle[type="checkbox"]')?.getAttribute('aria-label')?.startsWith('Use ')), 'a list without its own labelled switch');
       // A list's switch: Other's uBlock Quick fixes, off and on.
       doc().defaultView.location.hash = 'adblock/other';
       const quick = () => rows('adblock-page-lists').find((r) => r.querySelector('.name').textContent === 'uBlock filters – Quick fixes')?.querySelector('.toggle');
       await until(() => doc().getElementById('adblock-page-name').textContent === 'Other' && quick(), 5000).catch(() => expect(false, 'Other not opened'));
       const wasOn = quick().checked;
       quick().click();
       await until(async () => (await adblock()).lists.find((l) => l.key === 'ublock-quick-fixes').on === !wasOn && quick().checked === !wasOn, 30000).catch(() => expect(false, 'its switch didn’t turn it ' + (wasOn ? 'off' : 'on')));
       quick().click();
       await until(async () => (await adblock()).lists.find((l) => l.key === 'ublock-quick-fixes').on === wasOn && quick().checked === wasOn, 30000).catch(() => expect(false, 'its switch didn’t turn it back'));
       // The category's switch: Security's lists all off, and all on.
       doc().defaultView.location.hash = 'adblock/security';
       const security = async () => (await adblock()).categories.find((c) => c.id === 'security');
       const toggles = () => rows('adblock-page-lists').map((r) => r.querySelector('.toggle'));
       await until(() => doc().getElementById('adblock-page-name').textContent === 'Security' && toggles().length === 5, 5000).catch(() => expect(false, 'Security not opened'));
       // (Partly on first: its switch mixed, for screen readers too; pressed, all on.)
       await Mosaic.settings.act(s, 'adblock-category-on', { category: 'security', on: true });
       await Mosaic.settings.act(s, 'adblock-list-on', { key: 'phishing-filter', on: false });
       const pageOn = () => doc().getElementById('adblock-page-on');
       await until(() => pageOn().indeterminate && !pageOn().checked, 10000).catch(() => expect(false, 'partly on, not shown mixed'));
       pageOn().click();
       await until(async () => (await security()).on === 5 && pageOn().checked && !pageOn().indeterminate, 60000).catch(() => expect(false, 'a mixed switch didn’t turn all its lists on'));
       doc().getElementById('adblock-page-on').click();
       await until(async () => (await security()).on === 0 && toggles().every((t) => !t.checked) && !doc().getElementById('adblock-page-on').checked, 30000).catch(() => expect(false, 'not all turned off'));
       expect(doc().querySelector('#adblock-page-about .count').textContent === 'On: 0 of 5', 'not counted again: ' + doc().querySelector('#adblock-page-about .count').textContent);
       doc().getElementById('adblock-page-on').click();
       await until(async () => (await security()).on === 5 && toggles().every((t) => t.checked) && doc().getElementById('adblock-page-on').checked, 60000).catch(() => expect(false, 'not all turned on'));
       // Back: the overview, the category it was given the focus.
       doc().querySelector('#adblock-page a.back').click();
       await until(() => seen(doc().getElementById('adblock-main')) && doc().activeElement?.getAttribute('href') === '#adblock/security', 5000).catch(() => expect(false, 'not back, or the focus not on Security: ' + doc().activeElement?.outerHTML?.slice(0, 80)));
     } finally {
       Store.instance.setSetting('shieldsListsOn', kept);
       await shields.rebuildSoon();
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'settings, ad blocking page: the lists’ search finds a list by its name (or a tag), All, On and Off show those alone (the overview’s and a category’s); the settings’ own search finds a list ("EasyList") and tracking protection ("cookies")',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     let tab = null;
     try {
       await until(() => Mosaic.shields.engine, 120000).catch(() => expect(false, 'the lists never came'));
       const st = (await Mosaic.settings.state(s)).adblock;
       s.openSettingsPage('adblock');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const win = () => doc().defaultView;
       const seen = (el) => Boolean(el && el.getClientRects().length);
       const shown = (id) => [...doc().querySelectorAll('#' + id + ' > li.row.list')].filter(seen);
       const names = (id) => shown(id).map((r) => r.querySelector('.name').textContent);
       const type = (input, text) => {
         input.value = text;
         input.dispatchEvent(new (win().Event)('input', { bubbles: true }));
       };
       const choose = (id, value) => doc().querySelector('#' + id + ' button[data-value="' + value + '"]').click();
       await until(() => doc()?.querySelectorAll('#adblock-categories > li.row').length === 8, 15000).catch(() => expect(false, 'no categories shown'));
       // The overview's search: the lists found, not the categories.
       const stevo = st.lists.filter((l) => /stevo/i.test(l.name + ' ' + l.about)).map((l) => l.name);
       expect(stevo.length === 1, 'not one list of Stevo’s: ' + stevo.join());
       type(doc().getElementById('adblock-find'), 'stevo');
       await until(() => names('adblock-results').join() === stevo[0] && !seen(doc().getElementById('adblock-categories')), 3000).catch(() => expect(false, stevo[0] + ' not found alone: ' + names('adblock-results').join()));
       type(doc().getElementById('adblock-find'), '#cookies');
       const cookies = st.lists.filter((l) => l.tags.some((t) => t.id === 'cookies')).map((l) => l.name).join();
       await until(() => names('adblock-results').join() === cookies, 3000).catch(() => expect(false, 'by its tag: ' + names('adblock-results').join() + ', not ' + cookies));
       type(doc().getElementById('adblock-find'), 'pb-no-such-list');
       await until(() => doc().querySelector('#adblock-results > li.row.empty')?.textContent === 'No lists match.', 3000).catch(() => expect(false, 'not said that none match'));
       type(doc().getElementById('adblock-find'), '');
       // On and Off.
       choose('adblock-show', 'on');
       await until(() => shown('adblock-results').length === st.lists.filter((l) => l.on).length && shown('adblock-results').every((r) => r.querySelector('.toggle').checked), 3000).catch(() => expect(false, 'On: ' + shown('adblock-results').length + ' of ' + st.lists.filter((l) => l.on).length));
       choose('adblock-show', 'off');
       await until(() => shown('adblock-results').length === st.lists.filter((l) => !l.on).length && shown('adblock-results').every((r) => !r.querySelector('.toggle').checked), 3000).catch(() => expect(false, 'Off: ' + shown('adblock-results').length));
       expect(doc().querySelector('#adblock-show button[data-value="off"]').getAttribute('aria-checked') === 'true', 'Off not shown as chosen');
       choose('adblock-show', 'all');
       await until(() => seen(doc().getElementById('adblock-categories')) && !seen(doc().getElementById('adblock-results')), 3000).catch(() => expect(false, 'the categories not back'));
       // A category's: Annoyances, those off, then those with "cookie".
       win().location.hash = 'adblock/annoyances';
       const annoyances = st.lists.filter((l) => l.category === 'annoyances');
       await until(() => shown('adblock-page-lists').length === annoyances.length, 5000).catch(() => expect(false, 'Annoyances not opened'));
       choose('adblock-page-show', 'off');
       await until(() => shown('adblock-page-lists').length === Math.max(1, annoyances.filter((l) => !l.on).length) && shown('adblock-page-lists').every((r) => r.classList.contains('empty') || !r.querySelector('.toggle').checked), 3000).catch(() => expect(false, 'Annoyances’ Off: ' + names('adblock-page-lists').join()));
       choose('adblock-page-show', 'all');
       type(doc().getElementById('adblock-page-find'), 'cookie');
       const withCookie = annoyances.filter((l) => /cookie/i.test(l.name + ' ' + l.about + ' ' + l.tags.map((t) => t.name).join(' '))).map((l) => l.name).join();
       await until(() => names('adblock-page-lists').join() === withCookie, 3000).catch(() => expect(false, 'Annoyances searched: ' + names('adblock-page-lists').join() + ', not ' + withCookie));
       // (Translated anew with the next frame drawn.)
       const label = () => doc().getElementById('adblock-page-find').getAttribute('aria-label');
       await until(() => label() === 'Search the lists in Annoyances', 5000).catch(() => expect(false, 'its search not labelled: ' + label()));
       // The settings' search, from another section: a list, by its name; tracking protection's cookies.
       win().location.hash = 'general';
       await until(() => !seen(doc().getElementById('adblock')), 3000);
       type(doc().getElementById('search'), 'EasyList');
       await until(() => names('adblock-results').includes('EasyList') && seen(doc().getElementById('adblock')) && !seen(doc().getElementById('adblock-page')), 3000).catch(() => expect(false, 'EasyList not found: ' + names('adblock-results').join()));
       const found = shown('adblock-results').find((r) => r.querySelector('.name').textContent === 'EasyList');
       expect(found.querySelector('mark')?.textContent === 'EasyList' && seen(found.querySelector('.toggle')), 'not marked, or without its switch');
       expect(seen([...doc().querySelectorAll('#adblock h2')].find((h) => h.textContent === 'Lists found' && h.classList.contains('searched-only'))), 'the lists found without their heading');
       type(doc().getElementById('search'), 'third-party cookies');
       await until(() => seen(doc().querySelector('[data-setting="tracking.thirdPartyCookies"]')), 3000).catch(() => expect(false, 'tracking protection’s cookies not found'));
       type(doc().getElementById('search'), '');
       await until(() => !seen(doc().getElementById('adblock')), 3000).catch(() => expect(false, 'the search not cleared'));
     } finally {
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'settings, ad blocking page: Custom: an address that isn’t one refused there, before anything’s fetched; a list added by its address listed (named as it names itself, counted), turned off from its switch, removed; the user’s own filters there',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const shields = Mosaic.shields;
     const list = '` +
      SIGN_IN +
      `/pb-list.txt';
     let tab = null;
     try {
       await until(() => shields.engine, 120000).catch(() => expect(false, 'the lists never came'));
       s.openSettingsPage('adblock/custom');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const seen = (el) => Boolean(el && el.getClientRects().length);
       const rows = () => [...doc().querySelectorAll('#adblock-page-lists > li.row')];
       const ours = () => rows().find((r) => r.querySelector('.name')?.textContent === 'PB test list');
       const input = () => doc().getElementById('adblock-add-url');
       await until(() => seen(doc()?.getElementById('adblock-custom')) && doc().getElementById('adblock-page-name').textContent === 'Custom', 15000).catch(() => expect(false, 'Custom not opened'));
       expect(seen(doc().getElementById('adblock-filters')) && seen(doc().getElementById('adblock-filters-save')), 'the user’s filters not there');
       expect(rows().length === 1 && rows()[0].classList.contains('empty'), 'lists there to begin with');
       input().value = 'not an address';
       doc().getElementById('adblock-add-form').requestSubmit();
       expect(doc().getElementById('adblock-add-note').textContent === 'That isn’t a web address.' && input().getAttribute('aria-invalid') === 'true', 'not refused: ' + doc().getElementById('adblock-add-note').textContent);
       input().value = 'ftp://lists.example/list.txt';
       doc().getElementById('adblock-add-form').requestSubmit();
       expect(doc().getElementById('adblock-add-note').textContent === 'A filter list’s address starts with https://.', 'ftp not refused: ' + doc().getElementById('adblock-add-note').textContent);
       expect(!shields.addedLists().length, 'added all the same');
       input().value = list;
       input().dispatchEvent(new (doc().defaultView.Event)('input', { bubbles: true }));
       doc().getElementById('adblock-add-form').requestSubmit();
       await until(() => ours(), 30000).catch(() => expect(false, 'not listed: ' + doc().getElementById('adblock-add-note').textContent));
       await until(() => doc().getElementById('adblock-add-note').textContent === 'Added. Its filters are in use now.' && !input().value && !input().hasAttribute('aria-invalid'), 10000).catch(() => expect(false, 'not said to be added: ' + doc().getElementById('adblock-add-note').textContent));
       expect(ours().querySelector('.about.path').textContent === list && ours().querySelector('.toggle').checked && ours().querySelector('button').getAttribute('aria-label') === 'Remove PB test list', 'its address, switch or Remove');
       expect(doc().querySelector('#adblock-page-about .count').textContent === 'On: 1 of 1' && doc().getElementById('adblock-page-on').checked, 'Custom not counted: ' + doc().querySelector('#adblock-page-about .count').textContent);
       ours().querySelector('.toggle').click();
       await until(() => shields.addedLists().find((l) => l.url === list)?.on === false && ours() && !ours().querySelector('.toggle').checked, 30000).catch(() => expect(false, 'not turned off'));
       ours().querySelector('button').click();
       await until(() => !ours() && !shields.addedLists().some((l) => l.url === list), 30000).catch(() => expect(false, 'not removed'));
       expect(rows()[0]?.textContent === 'None yet. Add one by its address below.', 'not said there are none: ' + rows()[0]?.textContent);
     } finally {
       if (shields.addedLists().some((l) => l.url === list)) await shields.removeList(list);
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'settings, ad blocking page: tracking protection: each of its eight options turned on and off from its switch; a cookie lifetime’s minutes kept as typed, one not whole refused, unusable while its cookies aren’t deleted; all unusable while it’s off; a site kept, and not',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const P = Services.prefs;
     const PREFS = [...P.getChildList('mosaic.tracking.'), 'network.cookie.cookieBehavior'];
     const read = (p) => (!P.prefHasUserValue(p) ? null : P.getPrefType(p) === P.PREF_INT ? ['int', P.getIntPref(p)] : ['bool', P.getBoolPref(p)]);
     const write = (p, v) => (!v ? P.clearUserPref(p) : v[0] === 'int' ? P.setIntPref(p, v[1]) : P.setBoolPref(p, v[1]));
     const kept = Object.fromEntries(PREFS.map((p) => [p, read(p)]));
     const keptSites = Store.instance.getSetting('cookiesKept', null);
     const tracking = async () => (await Mosaic.settings.state(s)).tracking;
     const value = (t, name) => (typeof t[name] === 'object' ? t[name].on : t[name]);
     let tab = null;
     try {
       // (The cookie options' lifetimes long, while they're on here: nothing of the profile's swept.)
       Mosaic.settings.set(s, 'tracking.thirdPartyMinutes', 500000);
       Mosaic.settings.set(s, 'tracking.firstPartyMinutes', 500000);
       Mosaic.settings.set(s, 'tracking.enabled', true);
       s.openSettingsPage('adblock');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const toggle = (name) => doc()?.querySelector('[data-setting="tracking.' + name + '"]');
       await until(() => toggle('enabled')?.checked, 15000).catch(() => expect(false, 'tracking protection not shown on'));
       for (const name of ['blockTrackers', 'stripParams', 'hideSearchQueries', 'askNotToTrack', 'thirdPartyCookies', 'firstPartyCookies', 'webrtc', 'hideReferrer']) {
         const was = value(await tracking(), name);
         expect(toggle(name).checked === was && !toggle(name).disabled, name + ' not shown as it is');
         const label = toggle(name).closest('label')?.querySelector('.name')?.textContent || doc().getElementById(toggle(name).getAttribute('aria-labelledby'))?.textContent;
         expect(label && label.length > 5, name + ' without its name');
         toggle(name).click();
         await until(async () => value(await tracking(), name) === !was && toggle(name).checked === !was, 5000).catch(() => expect(false, name + ' not turned ' + (was ? 'off' : 'on')));
         toggle(name).click();
         await until(async () => value(await tracking(), name) === was && toggle(name).checked === was, 5000).catch(() => expect(false, name + ' not turned back'));
       }
       // Minutes: kept as typed; not whole, refused; unusable while off.
       const minutes = () => doc().querySelector('input[data-minutes="thirdPartyMinutes"]');
       if (!toggle('thirdPartyCookies').checked) toggle('thirdPartyCookies').click();
       await until(() => !minutes().disabled, 5000).catch(() => expect(false, 'its minutes unusable while it’s on'));
       const change = (text) => {
         minutes().value = text;
         minutes().dispatchEvent(new (doc().defaultView.Event)('change', { bubbles: true }));
       };
       change('90');
       await until(async () => (await tracking()).thirdPartyCookies.minutes === 90, 5000).catch(() => expect(false, '90 minutes not kept'));
       change('2.5');
       await until(() => minutes().value === '90', 3000).catch(() => expect(false, 'not put back: ' + minutes().value));
       expect((await tracking()).thirdPartyCookies.minutes === 90, '2.5 minutes kept');
       expect(minutes().labels[0]?.textContent.includes('Lifetime, in minutes') && minutes().getAttribute('aria-describedby')?.includes('tracking-third-note'), 'its minutes not labelled, or not told what to know');
       toggle('thirdPartyCookies').click();
       await until(() => minutes().disabled, 5000).catch(() => expect(false, 'its minutes usable while it’s off'));
       expect(doc().querySelector('#tracking-first-name .badge')?.textContent === 'Not recommended', 'first-party cookies not marked not recommended');
       // All off: every option unusable, each keeping its choice.
       toggle('enabled').click();
       await until(async () => !(await tracking()).enabled && toggle('blockTrackers').disabled && toggle('hideReferrer').disabled, 5000).catch(() => expect(false, 'options usable while it’s off'));
       toggle('enabled').click();
       await until(async () => (await tracking()).enabled && !toggle('blockTrackers').disabled, 5000).catch(() => expect(false, 'not back on'));
       // A site kept, by an address on it; and not.
       const site = doc().getElementById('tracking-kept-site');
       site.value = 'not a site';
       doc().getElementById('tracking-kept-form').requestSubmit();
       expect(doc().getElementById('tracking-kept-note').textContent === 'That isn’t a site’s name or address.' && site.getAttribute('aria-invalid') === 'true', 'not a site, not said');
       site.value = 'https://www.pb-kept-ui.example/page';
       doc().getElementById('tracking-kept-form').requestSubmit();
       const item = () => [...doc().querySelectorAll('#tracking-kept > li')].find((li) => li.querySelector('.path').textContent === 'pb-kept-ui.example');
       await until(async () => (await tracking()).keptSites.includes('pb-kept-ui.example') && item(), 5000).catch(() => expect(false, 'not kept'));
       item().querySelector('button').click();
       await until(async () => !(await tracking()).keptSites.includes('pb-kept-ui.example') && !item(), 5000).catch(() => expect(false, 'still kept'));
     } finally {
       for (const p of PREFS) write(p, kept[p]);
       Store.instance.setSetting('cookiesKept', keptSites);
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'tracking protection: a security level’s options set together: Maximum, from third-party cookies off at 0 minutes, never refuses them on the way (Firefox’s cookieBehavior), nor deletes a new third-party cookie; cookies swept once',
    `const { TrackingProtection } = ChromeUtils.importESModule('chrome://mosaic/content/modules/TrackingProtection.sys.mjs');
     const tp = TrackingProtection.instance;
     const P = Services.prefs;
     const PREFS = [...P.getChildList('mosaic.tracking.'), 'network.cookie.cookieBehavior'];
     const read = (p) => (!P.prefHasUserValue(p) ? null : P.getPrefType(p) === P.PREF_INT ? ['int', P.getIntPref(p)] : ['bool', P.getBoolPref(p)]);
     const write = (p, v) => (!v ? P.clearUserPref(p) : v[0] === 'int' ? P.setIntPref(p, v[1]) : P.setBoolPref(p, v[1]));
     const kept = Object.fromEntries(PREFS.map((p) => [p, read(p)]));
     const third = { partitionKey: '(https,pb-embedder.example)' };
     const behaviors = [];
     const watch = () => behaviors.push(P.getIntPref('network.cookie.cookieBehavior'));
     let sweeps = 0;
     try {
       tp.set('enabled', true);
       tp.set('thirdPartyCookies', false);
       tp.set('thirdPartyMinutes', 0);
       Services.cookies.add('pb-fresh-tracker.example', '/', 'pb-fresh', 'v', true, false, false, Date.now() + 86400000, third, Ci.nsICookie.SAMESITE_NONE, Ci.nsICookie.SCHEME_HTTPS, true);
       const sweep = tp.sweep;
       tp.sweep = function (...args) {
         sweeps++;
         return sweep.apply(this, args);
       };
       P.addObserver('network.cookie.cookieBehavior', watch);
       expect(tp.applyPreset('maximum'), 'not a level');
       expect(!behaviors.some((b) => b === 1 || b === 2) && ![1, 2].includes(P.getIntPref('network.cookie.cookieBehavior')), 'cookies refused on the way: ' + behaviors.join());
       expect(Services.cookies.cookieExists('pb-fresh-tracker.example', '/', 'pb-fresh', third), 'a new third-party cookie deleted');
       const st = tp.state();
       expect(st.thirdPartyCookies.on && st.thirdPartyCookies.minutes === 2880 && st.hideReferrer, 'not Maximum’s: ' + JSON.stringify(st.thirdPartyCookies));
       expect(sweeps === 1, 'swept ' + sweeps + ' times');
     } finally {
       try {
         P.removeObserver('network.cookie.cookieBehavior', watch);
       } catch {}
       delete tp.sweep;
       for (const p of PREFS) write(p, kept[p]);
       Services.cookies.remove('pb-fresh-tracker.example', 'pb-fresh', '/', third);
     }`,
  ],
  [
    'tracking protection: while cookies are refused (a lifetime of 0), a site the user keeps and one pinned to the sidebar are allowed theirs (Firefox’s exception, over http and https, its subdomains too), so Firefox takes their cookies, not another site’s; one the user blocked stays blocked; ours taken back once a site isn’t kept, or cookies aren’t refused, the user’s own left',
    `const { TrackingProtection } = ChromeUtils.importESModule('chrome://mosaic/content/modules/TrackingProtection.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const tp = TrackingProtection.instance;
     const P = Services.prefs;
     const PREFS = [...P.getChildList('mosaic.tracking.'), 'network.cookie.cookieBehavior'];
     const read = (p) => (!P.prefHasUserValue(p) ? null : P.getPrefType(p) === P.PREF_INT ? ['int', P.getIntPref(p)] : ['bool', P.getBoolPref(p)]);
     const write = (p, v) => (!v ? P.clearUserPref(p) : v[0] === 'int' ? P.setIntPref(p, v[1]) : P.setBoolPref(p, v[1]));
     const kept = Object.fromEntries(PREFS.map((p) => [p, read(p)]));
     const keptSites = Store.instance.getSetting('cookiesKept', null);
     const principal = (origin) => Services.scriptSecurityManager.createContentPrincipalFromOrigin(origin);
     const perm = (origin) => Services.perms.testPermissionFromPrincipal(principal(origin), 'cookie');
     const exact = (origin) => Services.perms.testExactPermissionFromPrincipal(principal(origin), 'cookie');
     const ALLOW = Ci.nsICookiePermission.ACCESS_ALLOW;
     const DENY = Ci.nsICookiePermission.ACCESS_DENY;
     const UNKNOWN = Services.perms.UNKNOWN_ACTION;
     // (The profile's other sites kept meanwhile, so refusing cookies deletes none of theirs.)
     const base = (host) => { try { return Services.eTLD.getBaseDomainFromHost(host.replace(/^\\./, '')); } catch { return host.replace(/^\\./, ''); } };
     const others = [...new Set(Services.cookies.cookies.map((c) => base(c.rawHost)))];
     // (Whether Firefox takes a cookie a site's server sends it, as cookies are set now.)
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const takes = (host) => {
       const uri = Services.io.newURI('https://' + host + '/');
       const channel = NetUtil.newChannel({ uri, loadingPrincipal: principal('https://' + host), securityFlags: Ci.nsILoadInfo.SEC_ALLOW_CROSS_ORIGIN_SEC_CONTEXT_IS_NULL, contentPolicyType: Ci.nsIContentPolicy.TYPE_OTHER });
       Services.cookies.setCookieStringFromHttp(uri, 'pb-tp=1; Path=/; Secure', channel);
       return Services.cookies.cookieExists(host, '/', 'pb-tp', {});
     };
     let site = null;
     try {
       Services.perms.addFromPrincipal(principal('https://pb-denied.example'), 'cookie', DENY);
       Services.perms.addFromPrincipal(principal('https://pb-user-allowed.example'), 'cookie', ALLOW);
       Store.instance.setSetting('cookiesKept', [...new Set([...others, 'pb-keep-allow.example', 'pb-denied.example', 'pb-user-allowed.example'])].sort());
       site = Sidebar.addSite({ url: 'https://app.pb-pinned-allow.example/', title: 'PB pinned' });
       expect(site, 'not pinned');
       tp.set('enabled', true);
       tp.set('firstPartyCookies', false);
       tp.set('thirdPartyCookies', false);
       tp.setKept('pb-keep-allow.example', true);
       expect(exact('https://pb-keep-allow.example') === UNKNOWN, 'allowed before cookies are refused');
       tp.set('thirdPartyMinutes', 0);
       tp.set('thirdPartyCookies', true);
       expect(P.getIntPref('network.cookie.cookieBehavior') === 1, 'third-party cookies not refused');
       for (const origin of ['https://pb-keep-allow.example', 'http://pb-keep-allow.example', 'https://www.pb-keep-allow.example', 'https://pb-pinned-allow.example', 'http://pb-pinned-allow.example', 'https://app.pb-pinned-allow.example']) expect(perm(origin) === UNKNOWN, origin + ' given an exception with only third-party cookies refused, its own taken anyway: one that lets it have them in every other site (S214)');
       expect(exact('https://pb-denied.example') === DENY && exact('https://pb-user-allowed.example') === ALLOW, 'the user’s own changed');
       // All refused: a kept site's cookies taken all the same, another's not.
       tp.set('firstPartyMinutes', 0);
       tp.set('firstPartyCookies', true);
       expect(P.getIntPref('network.cookie.cookieBehavior') === 2, 'cookies not all refused');
       for (const origin of ['https://pb-keep-allow.example', 'http://pb-keep-allow.example', 'https://www.pb-keep-allow.example', 'https://pb-pinned-allow.example', 'http://pb-pinned-allow.example', 'https://app.pb-pinned-allow.example']) expect(perm(origin) === ALLOW, origin + ' not allowed its cookies');
       expect(takes('www.pb-keep-allow.example'), 'a kept site’s cookie refused');
       expect(takes('app.pb-pinned-allow.example'), 'a pinned site’s cookie refused');
       expect(!takes('www.pb-not-kept.example'), 'another site’s cookie taken: the check proves nothing');
       tp.set('firstPartyCookies', false);
       // No longer kept: ours taken back.
       tp.setKept('pb-keep-allow.example', false);
       expect(exact('https://pb-keep-allow.example') === UNKNOWN && exact('http://pb-keep-allow.example') === UNKNOWN, 'not taken back once it isn’t kept');
       // Not refused: ours taken back, the user's left.
       tp.set('thirdPartyCookies', false);
       expect(exact('https://pb-pinned-allow.example') === UNKNOWN && exact('http://pb-pinned-allow.example') === UNKNOWN, 'the pinned site’s not taken back');
       expect(exact('https://pb-user-allowed.example') === ALLOW && exact('https://pb-denied.example') === DENY, 'the user’s own taken back');
       expect(!Store.instance.getSetting('cookiesAllowed', []).length, 'ours still noted: ' + Store.instance.getSetting('cookiesAllowed', []).join());
     } finally {
       for (const p of PREFS) write(p, kept[p]);
       Store.instance.setSetting('cookiesKept', keptSites);
       tp.allowKept();
       if (site) Sidebar.removeSite(site.id);
       for (const origin of ['https://pb-denied.example', 'https://pb-user-allowed.example']) Services.perms.removeFromPrincipal(principal(origin), 'cookie');
       for (const host of ['www.pb-keep-allow.example', 'app.pb-pinned-allow.example', 'www.pb-not-kept.example']) Services.cookies.remove(host, 'pb-tp', '/', {});
     }`,
  ],
  [
    'filter lists as a profile first has them chosen: one the user added by an address that’s in the catalogue becomes that list, on or off as they had it, and isn’t theirs any more; what’s kept of it stays',
    `const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const { LISTS } = ChromeUtils.importESModule('chrome://mosaic/content/modules/ShieldsCatalogue.sys.mjs');
     const shields = Shields.instance;
     const keys = ['shieldsListsOn', 'securityLevel', 'shieldsLists'];
     const kept = Object.fromEntries(keys.map((k) => [k, Store.instance.getSetting(k, null)]));
     const url = (key) => LISTS.find((l) => l.key === key).url;
     // (Fanboy's Annoyances isn't Balanced's, Block Outsider Intrusion into LAN is.)
     const fanboy = url('fanboy-annoyances');
     const lan = url('block-lan');
     const mine = { url: 'https://lists.example/on.txt', on: true };
     const path = await shields.listPath(fanboy);
     const had = await IOUtils.exists(path);
     try {
       if (!had) {
         await IOUtils.makeDirectory(PathUtils.parent(path), { ignoreExisting: true, createAncestors: true });
         await IOUtils.writeUTF8(path, '! Title: PB kept\\n||pb-kept.example^\\n');
       }
       Store.instance.setSetting('shieldsLists', [{ url: fanboy, on: true }, { url: lan, on: false }, mine]);
       Store.instance.setSetting('shieldsListsOn', null);
       Store.instance.setSetting('securityLevel', 'balanced');
       const on = shields.listsOn();
       expect(on['fanboy-annoyances'] === true && on['block-lan'] === false, 'not as the user had them: ' + on['fanboy-annoyances'] + ', ' + on['block-lan']);
       expect(JSON.stringify(shields.addedLists()) === JSON.stringify([mine]), 'still the user’s: ' + JSON.stringify(shields.addedLists()));
       const listed = (await shields.state()).lists.filter((l) => l.url === fanboy || l.url === lan);
       expect(listed.length === 2 && listed.every((l) => !l.custom), 'listed twice, or as the user’s: ' + JSON.stringify(listed.map((l) => l.key)));
       expect((await shields.removeList(fanboy))?.error && (await IOUtils.exists(path)), 'its kept text let go');
     } finally {
       for (const k of keys) Store.instance.setSetting(k, kept[k]);
       if (!had) await IOUtils.remove(path).catch(() => {});
     }`,
  ],
  [
    'settings, ad blocking page: the security level: the one last chosen shown; another chosen asks first, saying what it replaces; cancelled, nothing changes; confirmed, exactly its filter lists and tracking protection’s options, shown chosen',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const { TrackingProtection } = ChromeUtils.importESModule('chrome://mosaic/content/modules/TrackingProtection.sys.mjs');
     const { PRESETS, UBLOCK_CORE } = ChromeUtils.importESModule('chrome://mosaic/content/modules/ShieldsCatalogue.sys.mjs');
     const P = Services.prefs;
     const PREFS = ['dom.security.https_only_mode', 'network.trr.mode', 'network.trr.uri', 'network.trr.custom_uri', 'privacy.fingerprintingProtection', 'privacy.fingerprintingProtection.overrides', 'privacy.baselineFingerprintingProtection', 'privacy.fingerprintingProtection.pbmode', 'browser.safebrowsing.phishing.enabled', 'browser.safebrowsing.malware.enabled', 'browser.safebrowsing.downloads.enabled', ...P.getChildList('mosaic.tracking.')];
     const read = (p) => (!P.prefHasUserValue(p) ? null : P.getPrefType(p) === P.PREF_INT ? ['int', P.getIntPref(p)] : P.getPrefType(p) === P.PREF_BOOL ? ['bool', P.getBoolPref(p)] : ['string', P.getStringPref(p)]);
     const write = (p, v) => (!v ? P.clearUserPref(p) : v[0] === 'int' ? P.setIntPref(p, v[1]) : v[0] === 'bool' ? P.setBoolPref(p, v[1]) : P.setStringPref(p, v[1]));
     const kept = Object.fromEntries(PREFS.map((p) => [p, read(p)]));
     const keys = ['shieldsEnabled', 'shieldsListsOn', 'securityLevel'];
     const keptKeys = Object.fromEntries(keys.map((k) => [k, Store.instance.getSetting(k, null)]));
     const snapshot = () => JSON.stringify([...keys.map((k) => Store.instance.getSetting(k, null)), TrackingProtection.instance.state(), PREFS.map(read)]);
     const on = () => Object.entries(Store.instance.getSetting('shieldsListsOn', {})).filter(([, v]) => v).map(([k]) => k).sort().join(' ');
     const menuDoc = () => s.menuView.frame.contentDocument;
     const asked = () => s.menu?.about === 'security-level';
     const press = (label) => [...menuDoc().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     let tab = null;
     try {
       // (Balanced, then a list of its own turned off: a choice of the user's to lose.)
       Settings.applySecurityLevel('balanced');
       Shields.instance.setListOn('easylist', false);
       s.openSettingsPage('adblock');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const level = (value) => doc()?.querySelector('#security-level button[data-value="' + value + '"]');
       await until(() => level('balanced')?.getAttribute('aria-checked') === 'true', 15000).catch(() => expect(false, 'Balanced not shown chosen'));
       expect(['maximum', 'balanced', 'minimum', 'none'].map((v) => level(v)?.textContent).join() === 'Maximum,Balanced,Minimum,None' && doc().getElementById('security-level').getAttribute('role') === 'radiogroup', 'not the four levels');
       const before = snapshot();
       level('minimum').click();
       await until(asked, 5000).catch(() => expect(false, 'not asked first'));
       await wait(600);
       expect(menuDoc().querySelector('.dialog-title')?.textContent === 'Switch to Minimum?', 'its title: ' + menuDoc().querySelector('.dialog-title')?.textContent);
       const text = menuDoc().querySelector('.dialog-text')?.textContent ?? '';
       expect(['filter lists', 'tracking protection', 'Privacy and security', 'secure DNS', 'Lists you added'].every((words) => text.includes(words)), 'not said what it replaces: ' + text);
       press('Cancel');
       await until(() => !asked(), 5000);
       await wait(800);
       expect(snapshot() === before, 'changed though cancelled');
       expect(level('balanced').getAttribute('aria-checked') === 'true' && level('minimum').getAttribute('aria-checked') === 'false', 'Minimum shown chosen though cancelled');
       level('maximum').click();
       await until(asked, 5000).catch(() => expect(false, 'not asked first'));
       await wait(600);
       press('Switch to Maximum');
       await until(() => Store.instance.getSetting('securityLevel', null) === 'maximum' && level('maximum').getAttribute('aria-checked') === 'true' && level('balanced').getAttribute('aria-checked') === 'false', 10000).catch(() => expect(false, 'Maximum not chosen'));
       const want = [...new Set([...UBLOCK_CORE, ...PRESETS.maximum])].sort().join(' ');
       expect(on() === want, 'not exactly Maximum’s lists: ' + on());
       const t = TrackingProtection.instance.state();
       expect(t.thirdPartyCookies.on && t.thirdPartyCookies.minutes === 2880 && t.hideReferrer && t.stripParams, 'not Maximum’s tracking protection');
     } finally {
       if (asked()) s.closeMenu({ refocus: false });
       for (const p of PREFS) write(p, kept[p]);
       for (const k of keys) Store.instance.setSetting(k, keptKeys[k]);
       Services.obs.notifyObservers(null, 'mosaic-shields-changed');
       await Shields.instance.rebuildSoon();
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'audit: ad blocking: a filter that takes a parameter off an address ($removeparam) leaves the rest as it was written: a search for "adblock test" stays adblock%20test (not adblock%2520test, which the engine\'s own rewrite made of it); two that share a pattern each take theirs off; one there twice, once with its name encoded, is taken off as far as it\'s written so',
    `const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const { Request } = ChromeUtils.importESModule('chrome://mosaic/content/modules/vendor/ghostery.sys.mjs');
     const shields = Shields.instance;
     const was = shields.myFilters();
     try {
     shields.setFilters('||removeparam-check.example^$removeparam=oe,xhr');
     const url = 'https://removeparam-check.example/complete/search?client=firefox&ie=utf-8&oe=utf-8&q=adblock%20test&x=caf%C3%A9+cr%C3%A8me';
     const { rewrite } = shields.verdict(Request.fromRawDetails({ url, type: 'xmlhttprequest' }));
     expect(rewrite === 'https://removeparam-check.example/complete/search?client=firefox&ie=utf-8&q=adblock%20test&x=caf%C3%A9+cr%C3%A8me', 'rewritten as: ' + rewrite);
     const none = shields.verdict(Request.fromRawDetails({ url: 'https://removeparam-check.example/s?q=adblock%20test', type: 'xmlhttprequest' })).rewrite;
     expect(!none, 'an address with nothing to take off rewritten: ' + none);
     const nl = String.fromCharCode(10);
     const of = (query) => shields.verdict(Request.fromRawDetails({ url: 'https://removeparam-check.example/pb-both/' + query, type: 'xmlhttprequest' })).rewrite;
     shields.setFilters('/pb-both/$removeparam=one,xhr' + nl + '/pb-both/$removeparam=two,xhr');
     const both = of('?one=1&two=2&three=3#top');
     expect(both === 'https://removeparam-check.example/pb-both/?three=3#top', 'two filters of one pattern left: ' + both);
     const twice = of('?%6Fne=1&one=2&three=3');
     expect(twice === 'https://removeparam-check.example/pb-both/?%6Fne=1&three=3', 'a parameter there twice, once encoded: ' + twice);
     } finally {
     shields.setFilters(was);
     }`,
  ],
  [
    'ad blocking: a list’s $removeparam naming no request type is for pages alone, as AdGuard means it: a Facebook video’s signed address keeps its _nc_cat, a page’s address loses it; one naming types, an exception and a cosmetic filter are left as written',
    `const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const { FiltersEngine, Request } = ChromeUtils.importESModule('chrome://mosaic/content/modules/vendor/ghostery.sys.mjs');
     const lines = ['$removeparam=_nc_cat,domain=~instagram.com', '||typed.example^$removeparam=x,xhr', '@@||except.example^$removeparam=y', 'example.com##.removeparam-box', '||plain.example^$script'];
     const main = Shields.prepare(lines.join('\\n'), false).main.split('\\n');
     expect(main[0] === '$removeparam=_nc_cat,domain=~instagram.com,document', 'not for pages alone: ' + main[0]);
     expect(main.slice(1).join('|') === lines.slice(1).join('|'), 'another line changed: ' + main.slice(1).join(' | '));
     const engine = FiltersEngine.parse(main.join('\\n'));
     const ask = (url, type) => engine.match(Request.fromRawDetails({ url, sourceUrl: 'https://www.facebook.com/reel/1', type })).rewrite?.url ?? null;
     const video = 'https://video.ftbs6-1.fna.fbcdn.net/o1/v/x.mp4?_nc_cat=105&oh=00_A&oe=6750';
     for (const type of ['xmlhttprequest', 'media', 'image']) expect(ask(video, type) === null, 'a video’s address changed as ' + type + ': ' + ask(video, type));
     expect(ask('https://www.example.org/?_nc_cat=1&a=2', 'main_frame') === 'https://www.example.org/?a=2', 'a page’s address kept it');`,
  ],
  [
    'ad blocking: what sites run to tell a person from a bot (Akamai’s sensor on the site’s own address, DataDome’s, PerimeterX’s, its collector on the site’s own address too, as Skyscanner has it) is let through whatever the lists say; the fraud checks that only fingerprint stay blocked, as does the same path on another site, and the site’s other collectors',
    `const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const { FiltersEngine, Request } = ChromeUtils.importESModule('chrome://mosaic/content/modules/vendor/ghostery.sys.mjs');
     const blocking = ['/akam/13/', '||datadome.co^$3p', '||px-cdn.net^', '||online-metrix.net^$3p', '||example-shop.com/*/collector', '||tracker.example.net^'];
     const engine = FiltersEngine.parse([...blocking, Shields.BOT_CHECKS].join('\\n'));
     const site = 'https://www.example-shop.com/';
     const blocked = (url, type) => engine.match(Request.fromRawDetails({ url, sourceUrl: site, type })).match;
     expect(!blocked('https://www.example-shop.com/akam/13/7a2b3c4d', 'xmlhttprequest'), 'Akamai’s sensor blocked');
     expect(!blocked('https://js.datadome.co/tags.js', 'script') && !blocked('https://api-js.datadome.co/js/', 'xmlhttprequest'), 'DataDome blocked');
     expect(!blocked('https://client.px-cdn.net/PXabc/main.min.js', 'script'), 'PerimeterX blocked');
     expect(blocked('https://h.online-metrix.net/fp/tags.js', 'script'), 'ThreatMetrix let through');
     expect(blocked('https://tracker.example.net/akam/13/x', 'script'), 'another site’s /akam/ let through');
     expect(!blocked('https://www.example-shop.com/9jH7JC8/xhr/api/v2/collector', 'xmlhttprequest'), 'PerimeterX’s collector on the site’s own address blocked');
     expect(blocked('https://www.example-shop.com/g/collector', 'xmlhttprequest'), 'the site’s other collector let through');
     expect(blocked('https://tracker.example.net/abc/xhr/api/v2/collector', 'xmlhttprequest'), 'another site’s /xhr/api/v2/collector let through');`,
  ],
  [
    "shields3: filter lists: one added by an http:// address is refused, Settings > Ad blocking > Custom saying why; https:// tried as before; one added over http before moves to its https:// address when that answers as a list (one of ours, here), otherwise stays off, Settings saying why, and can't be turned on",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const { LISTS } = ChromeUtils.importESModule('chrome://mosaic/content/modules/ShieldsCatalogue.sys.mjs');
     const shields = Mosaic.shields;
     const keys = ['shieldsLists', 'shieldsListsOn'];
     const kept = Object.fromEntries(keys.map((k) => [k, Store.instance.getSetting(k, null)]));
     const refused = L10n.t('settings-adblock-http-refused');
     const http = 'http://lists.pb-test.example/list.txt';
     let tab = null;
     try {
       expect(refused && refused !== 'settings-adblock-http-refused', 'no message');
       expect((await shields.addList(http))?.error === refused, 'http not refused');
       expect((await shields.addList('ftp://lists.pb-test.example/list.txt'))?.error === L10n.t('settings-adblock-not-https'), 'ftp not refused');
       const https = await shields.addList('https://pb-unreachable.invalid/list.txt');
       expect(https?.error === L10n.t('settings-adblock-unreachable'), 'https not tried as before: ' + https?.error);
       expect(!shields.addedLists().some((l) => /pb-test\\.example|pb-unreachable/.test(l.url)), 'added all the same');
       s.openSettingsPage('adblock/custom');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const input = () => doc()?.getElementById('adblock-add-url');
       await until(() => input() && input().getClientRects().length, 15000).catch(() => expect(false, 'Custom not opened'));
       input().value = http;
       doc().getElementById('adblock-add-form').requestSubmit();
       await until(() => doc().getElementById('adblock-add-note').textContent === refused && input().getAttribute('aria-invalid') === 'true', 10000).catch(() => expect(false, 'not said in Custom: ' + doc().getElementById('adblock-add-note').textContent));
       expect(!shields.addedLists().some((l) => l.url === http), 'added from Settings');
       // Lists added over http before.
       const ours = LISTS.find((l) => l.key === 'fanboy-annoyances');
       const oursOverHttp = ours.url.replace(/^https:/, 'http:');
       const gone = 'http://pb-unreachable.invalid/old.txt';
       Store.instance.setSetting('shieldsListsOn', { ...shields.listsOn(), [ours.key]: false });
       Store.instance.setSetting('shieldsLists', [...shields.addedLists(), { url: oursOverHttp, on: true }, { url: gone, on: true }]);
       expect(!shields.includedLists().some((l) => l.url === oursOverHttp || l.url === gone), 'an http list used');
       await shields.enqueue(async () => {
         const noted = await shields.listsNoted();
         await shields.secureAddedLists(noted, false);
       });
       expect(!shields.addedLists().some((l) => l.url === oursOverHttp) && shields.listsOn()[ours.key] === true, 'not moved to ours over https: ' + JSON.stringify(shields.addedLists()));
       expect(shields.addedLists().find((l) => l.url === gone)?.on === false, 'one not had over https not kept off: ' + JSON.stringify(shields.addedLists()));
       const row = (await shields.state()).lists.find((l) => l.url === gone);
       expect(row?.insecure && !row.on, 'not said why it is off: ' + JSON.stringify(row));
       expect((await shields.setListOn(gone, true))?.error === refused && shields.addedLists().find((l) => l.url === gone)?.on === false, 'turned on');
       shields.tell();
       await until(() => [...doc().querySelectorAll('#adblock-page-lists > li.row')].some((r) => r.querySelector('.about.path')?.textContent === gone && r.querySelector('.toggle')?.disabled && r.textContent.includes(L10n.t('settings-adblock-http-off'))), 10000).catch(() => expect(false, 'not shown off in Custom, saying why'));
     } finally {
       for (const k of keys) Store.instance.setSetting(k, kept[k]);
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    "shields3: sandbox: a plain sandbox inheriting shields down for a site has Firefox's tracking-protection exception there too (and one made later, while it stands), a private tab's own choice kept; shields back up, it's gone in all; and it goes as the sandbox ends",
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
     const site = 'tp-follows.pb-test';
     const url = 'https://' + site + '/page';
     const ALLOW = Services.perms.ALLOW_ACTION;
     const tp = (id) => Services.perms.testExactPermissionFromPrincipal(Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI('https://' + site), { userContextId: id }), 'trackingprotection');
     Sites.reconcile();
     let box = 0;
     let later = 0;
     let priv = 0;
     try {
       box = Sandboxes.create().userContextId;
       priv = Sandboxes.create({ isPrivate: true }).userContextId;
       Sites.setShields(site, true, { userContextId: priv });
       Sites.setShields(site, false);
       expect(!Shields.instance.upFor(url, box) && Shields.instance.upFor(url, priv), 'our blocking not as chosen');
       expect(tp(0) === ALLOW && tp(box) === ALLOW, 'Firefox tracker blocking still up in the plain sandbox: ' + tp(box));
       expect(tp(priv) !== ALLOW, 'the private tab\\'s own choice overridden');
       later = Sandboxes.create().userContextId;
       expect(tp(later) === ALLOW, 'not down in a sandbox made later');
       Sites.setShields(site, true);
       expect(tp(0) !== ALLOW && tp(box) !== ALLOW && tp(later) !== ALLOW, 'left down after shields up: ' + [tp(0), tp(box), tp(later)]);
       Sites.setShields(site, false);
       expect(tp(box) === ALLOW, 'not down again');
       Sandboxes.endUnused();
       await until(() => !Sandboxes.of(box) && !Sandboxes.of(later), 15000).catch(() => expect(false, 'the sandboxes not ended'));
       expect(tp(box) !== ALLOW && tp(later) !== ALLOW, 'left after its sandbox ended');
     } finally {
       Sites.setShields(site, true);
       Sandboxes.endUnused();
     }`,
  ],
  [
    "shields3: block element: in a private tab, what's blocked is hidden there (its notice saying so), not one of the user's filters, shown again from the site menu's undo, and gone as its sandbox ends; in a normal tab, it still goes to the user's filters",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const shields = Mosaic.shields;
     const page = '` +
      SIGN_IN +
      `/adblock';
     const was = shields.myFilters();
     let tab = null;
     let box = 0;
     try {
       expect(L10n.t('prompts-element-hidden-private', { site: 'x' }).includes('private tab'), 'no message for a private tab');
       shields.setFilters('');
       box = Mosaic.sandboxes.create({ isPrivate: true }).userContextId;
       tab = s.openTab(page, { userContextId: box });
       const browser = tab.gtab.linkedBrowser;
       const title = () => browser.contentTitle;
       const block = (selector) => {
         const actor = browser.browsingContext.currentWindowGlobal.getActor('MosaicShields');
         actor.picking = true;
         return actor.receiveMessage({ name: 'MosaicShields:Picked', data: { url: page, selector } });
       };
       await until(() => title().startsWith('target:shown') && !tab.gtab.hasAttribute('busy'), 15000).catch(() => expect(false, 'not loaded: ' + title()));
       s.tip = null;
       expect(block('div.pb-target') === '127.0.0.1##div.pb-target', 'not blocked');
       expect(s.tip?.notice, 'no notice');
       expect(!shields.myFilters().includes('pb-target'), 'one of the user\\'s filters: ' + shields.myFilters());
       expect(shields.sandboxBlocked('127.0.0.1', box).length === 1, 'not kept for its sandbox');
       expect(!shields.cosmetics(page, null, { keep: false }).styles.includes('pb-target'), 'hidden in normal tabs too');
       browser.reload();
       await wait(300);
       await until(() => title().startsWith('target:hidden') && !tab.gtab.hasAttribute('busy'), 15000).catch(() => expect(false, 'not hidden there, reloaded: ' + title()));
       s.unblockElements('127.0.0.1', box);
       await wait(300);
       await until(() => title().startsWith('target:shown') && !tab.gtab.hasAttribute('busy'), 15000).catch(() => expect(false, 'not shown again: ' + title()));
       expect(!shields.sandboxBlocked('127.0.0.1', box).length, 'not undone');
       block('div.pb-target');
       s.askToClose([tab]);
       tab = null;
       Mosaic.sandboxes.endUnused();
       await until(() => !Mosaic.sandboxes.of(box), 15000).catch(() => expect(false, 'the sandbox not ended'));
       expect(!shields.sandboxBlocked('127.0.0.1', box).length && !shields.sandboxElements.has(box), 'outlasted its sandbox');
       expect(shields.blockElement(page, 'div.pb-other') === '127.0.0.1##div.pb-other' && shields.myFilters().includes('127.0.0.1##div.pb-other'), 'a normal tab\\'s not the user\\'s filter: ' + shields.myFilters());
     } finally {
       shields.setFilters(was);
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
       Mosaic.sandboxes.endUnused();
     }`,
  ],
];
