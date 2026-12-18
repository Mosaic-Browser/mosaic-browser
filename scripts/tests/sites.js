/**
 * @file
 * The checks of a site's own settings: the site menu, its permissions, cookies
 * and data, forgetting it, Settings > Site settings, zoom kept per site. Run
 * by scripts/test.js (its header has how), in the order scripts/tests/index.js
 * lists the files; each is [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'a site refused for good asking to handle links (Firefox 160’s "Never allow"): in Settings’ site list, Ask or Block only, and in its site menu, where choosing it lets it ask again',
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const site = '${SIGN_IN}';
     const principal = Services.scriptSecurityManager.createContentPrincipalFromOrigin(site);
     Services.perms.addFromPrincipal(principal, 'register-protocol-handler', Services.perms.DENY_ACTION);
     const tab = s.newTopTab();
     try {
       expect(Sites.of(site).appLinks === 'block', 'not seen as refused: ' + JSON.stringify(Sites.of(site)));
       const item = (await Sites.siteSettings()).flatMap((g) => g.items).find((i) => i.kind === 'appLinks' && i.key === site);
       expect(item && item.blockOnly && item.value === 'block' && item.label === 'Requests to open app links', 'in Settings: ' + JSON.stringify(item));
       s.load(tab, site + '/');
       await until(() => s.urlOf(tab).startsWith(site) && !tab.gtab.hasAttribute('busy'), 15000);
       s.showTab(tab);
       s.openSiteInfo(s.shellView, { x: 200, y: 60, width: 20, height: 20 });
       await until(() => s.menu?.kind === 'site', 3000).catch(() => expect(false, 'no site menu: ' + s.menu?.kind));
       s.runSiteAction('permission', 'appLinks');
       expect(Sites.of(site).appLinks === undefined && Services.perms.testExactPermissionFromPrincipal(principal, 'register-protocol-handler') === Services.perms.UNKNOWN_ACTION, 'chosen, not let to ask again: ' + JSON.stringify(Sites.of(site)));
     } finally {
       Services.perms.removeFromPrincipal(principal, 'register-protocol-handler');
       if (s.menu) s.closeMenu();
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'sites: cookies and site data: a site’s cookies listed (its other addresses’ too, not a sandbox’s), as the settings page asks; one deleted, then all; its data cleared; cookies blocked, or kept till the browser closes, and back; forgotten once none of its tabs is open, not before; the site menu offers it',
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const site = 'cookie-check.pb-test'; // (a site of its own: none of its tabs open, nor kept by another check)
     const sandbox = { userContextId: 990002 };
     const add = (name, host = site, attributes = {}) => Services.cookies.add(host, '/', name, 'v', true, false, false, Date.now() + 86400000, attributes, Ci.nsICookie.SAMESITE_LAX, Ci.nsICookie.SCHEME_HTTPS);
     const names = () => Sites.cookiesOf(site).map((c) => c.name).sort().join();
     const tab = s.newTopTab();
     try {
       add('one');
       add('two', 'www.' + site);
       add('sandboxed', site, sandbox);
       expect(names() === 'one,two', 'its cookies: ' + names());
       const listed = await Mosaic.settings.act(s, 'site-cookie-list', { site });
       expect(listed.length === 2 && listed.every((c) => c.key && c.expires > Date.now()), 'listed for the settings page: ' + JSON.stringify(listed));
       Sites.deleteCookie(listed.find((c) => c.name === 'one').key);
       expect(names() === 'two', 'one deleted: ' + names());
       Sites.deleteCookies(site);
       expect(names() === '', 'all deleted: ' + names());
       add('three');
       await Sites.clearData(site);
       expect(names() === '', 'its data not cleared: ' + names());
       Sites.setCookiePolicy(site, 'block');
       expect(Sites.cookiePolicy(site) === 'block', 'not blocked: ' + Sites.cookiePolicy(site));
       Sites.setCookiePolicy(site, 'session');
       expect(Sites.cookiePolicy(site) === 'session', 'not till the browser closes: ' + Sites.cookiePolicy(site));
       Sites.setCookiePolicy(site, 'allow');
       expect(Sites.cookiePolicy(site) === null, 'not back as every site: ' + Sites.cookiePolicy(site));
       add('four');
       Sites.setForgets(site, true);
        expect(Sites.forgets(site) && (await Sites.siteSettings()).some((g) => g.items.some((i) => i.type === 'forget' && i.key === site)), 'not to be forgotten');
       await Sites.forgetClosed();
       expect(names() === 'four', 'forgotten though no tab of it was open this session: ' + names());
       Sites.seenOpen.add(site);
       await Sites.forgetClosed();
       expect(names() === '', 'not forgotten once its tabs closed: ' + names());
       // The site menu, on a page of this computer's.
       const url = '` +
      SIGN_IN +
      `/login';
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
       s.openSiteInfo(s.shellView, { x: 130, y: 60, width: 20, height: 20 });
       await until(() => s.menu?.kind === 'site', 3000);
       const text = s.menuView.frame.contentDocument.body.textContent;
       expect(/Cookies and site data/.test(text) && /Forget 127\\.0\\.0\\.1 when its tabs close/.test(text) && /Clear cookies and data for 127\\.0\\.0\\.1/.test(text), 'the site menu: ' + text.slice(0, 300));
       s.closeMenu({ refocus: false });
     } finally {
       Sites.setForgets(site, false);
       Sites.setCookiePolicy(site, 'allow');
       await Sites.clearData(site);
       Services.cookies.remove(site, 'sandboxed', '/', sandbox);
       if (s.menu) s.closeMenu({ refocus: false });
       s.askToClose([tab]);
     }`,
  ],
  [
    'sites: forgotten when its tabs close, as a user has it: kept while one of its tabs is still open; forgotten a moment after the last closes, one closed after a few seconds or at once',
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     // (localhost: this computer's sign-in page under another name, a site of its own.)
     const site = 'localhost';
     const page = '` +
      SIGN_IN.replace('127.0.0.1', 'localhost') +
      `/done';
     const FORGET_AFTER = 1500; // (Sites.sys.mjs's)
     const FORGET_MOST = 5000; // (and the longest it puts that off, tabs closing or moving on meanwhile)
     const add = () => Services.cookies.add(site, '/', 'pb-forget', 'v', false, false, false, Date.now() + 86400000, {}, Ci.nsICookie.SAMESITE_LAX, Ci.nsICookie.SCHEME_HTTP);
     const kept = () => Services.cookies.cookieExists(site, '/', 'pb-forget', {});
     const opened = [];
     const open = async (url) => {
       const tab = s.newTopTab();
       opened.push(tab);
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
       return tab;
     };
     try {
       add();
       Sites.setForgets(site, true);
       // Opened and closed at once (before the debounce runs): forgotten all the same.
       const quick = await open(page);
       s.askToClose([quick]);
       await until(() => !kept(), FORGET_MOST + 3000).catch(() => expect(false, 'not forgotten, its tab closed soon after it opened'));
       // Two of its tabs: one closed, the other still open, it's kept; the last closed (a few seconds on), forgotten.
       add();
       const first = await open(page);
       const second = await open(page + '?second');
       s.askToClose([second]);
       await wait(FORGET_AFTER + 1000);
       expect(kept(), 'forgotten while one of its tabs is open');
       await wait(1500);
       s.askToClose([first]);
       await until(() => !kept(), FORGET_MOST + 3000).catch(() => expect(false, 'not forgotten once its last tab closed'));
     } finally {
       Sites.setForgets(site, false);
       Services.cookies.remove(site, 'pb-forget', '/', {});
       for (const tab of opened) if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'sites: one always opened in a sandbox: a new tab going there is that page in a new sandbox in its place; a tab with a page going there keeps its page, the sandboxed one beside it (an entry of its own after it); nothing of it loaded outside the sandbox; a private tab’s rule, a private tab',
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const site = '127.0.0.1';
     const opened = [];
     const at = (url) => [...s.tabs.values()].filter((t) => s.urlOf(t) === url);
     try {
       Sites.setSandboxRule(site, 'sandbox');
       expect(Sites.sandboxRule(site) === 'sandbox', 'no rule');
       // A new tab, its first page there: in its place.
       const fresh = s.newTopTab();
       const first = '` +
      SIGN_IN +
      `/login?rule-first';
       s.load(fresh, first);
       const sandboxed = await until(() => at(first).find((t) => s.sandboxOf(t)), 10000).catch(() => null);
       expect(sandboxed, 'not opened in a sandbox: ' + at(first).map((t) => t.gtab.userContextId).join());
       expect(!at(first).some((t) => !s.sandboxOf(t)), 'loaded outside the sandbox too');
       expect(!s.tabs.has(fresh.id), 'the new tab left beside it');
       if (sandboxed) opened.push(sandboxed);
       // A tab with a page: it stays, the sandboxed one beside it.
       Sites.setSandboxRule(site, null);
       const plain = s.newTopTab();
       opened.push(plain);
       const before = '` +
      SIGN_IN +
      `/login?rule-before';
       s.load(plain, before);
       await until(() => s.urlOf(plain) === before && !plain.gtab.hasAttribute('busy'), 10000);
       Sites.setSandboxRule(site, 'private');
       const second = '` +
      SIGN_IN +
      `/login?rule-second';
       s.load(plain, second);
       const beside = await until(() => at(second).find((t) => s.sandboxOf(t)), 10000).catch(() => null);
       expect(beside && s.sandboxOf(beside).private, 'not opened in a private tab: ' + (beside ? JSON.stringify(s.sandboxOf(beside)) : 'none'));
       if (beside) opened.push(beside);
       await wait(500);
       expect(s.urlOf(plain) === before, 'the tab’s own page went: ' + s.urlOf(plain));
       // (Beside it: the entry after its own, the tab not being in a split, where it would have no bar to be shown by.)
       const own = s.groupForTab(plain.id);
       expect(beside && own?.layout.tabs().length === 1 && s.groups.indexOf(s.groupForTab(beside.id)) === s.groups.indexOf(own) + 1, 'not beside it, an entry of its own after it');
     } finally {
       Sites.setSandboxRule(site, null);
       s.askToClose(opened.filter((t) => s.tabs.has(t.id)));
     }`,
  ],
  [
    'sites: Google’s sign-in prompt (a frame from another site, see-through around its card) on a page that says it’s dark stays see-through, not white around its card; on a light page that says nothing, as it was',
    `const { SiteFixes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/SiteFixes.sys.mjs');
     const PREF = 'layout.css.prefers-color-scheme.content-override';
     const before = Services.prefs.getIntPref(PREF, 2);
     Services.prefs.setIntPref(PREF, 0);
     const tab = s.newTopTab();
     // (What's painted at a point: the page, the frame's background, its card.)
     const pixel = async (x, y) => {
       const bitmap = await tab.gtab.linkedBrowser.browsingContext.currentWindowGlobal.drawSnapshot(new DOMRect(0, 0, 320, 170), 1, 'rgb(255,0,255)');
       const canvas = new OffscreenCanvas(320, 170);
       const context = canvas.getContext('2d');
       context.drawImage(bitmap, 0, 0);
       return [...context.getImageData(x, y, 1, 1).data.slice(0, 3)];
     };
     const painted = async (frames, page = 'dark') => {
       const url = '` +
      SIGN_IN +
      `/gsi-host?' + page + frames.length;
       SiteFixes.apply(frames);
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
       await wait(1000);
       return { corner: await pixel(6, 6), card: await pixel(160, 80) };
     };
     try {
       const without = await painted([]);
       expect(without.corner.every((c) => c > 200), 'the test doesn’t show Firefox’s white around it: ' + JSON.stringify(without));
       const frames = ['` +
      SIGN_IN.replace('127.0.0.1', 'localhost') +
      `/gsi/'];
       const fixed = await painted(frames);
       expect(fixed.corner.every((c) => c < 30), 'still not see-through around it: ' + JSON.stringify(fixed));
       expect(fixed.card.join() === '32,33,36', 'its card isn’t dark as it was: ' + JSON.stringify(fixed));
       const light = await painted(frames, 'light');
       expect(light.corner.every((c) => c > 200) && light.card.join() === '32,33,36', 'on a light page, not as it was: ' + JSON.stringify(light));
     } finally {
       SiteFixes.apply();
       Services.prefs.setIntPref(PREF, before);
       s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    'sites: a picture whose host sends one asked for as a page on to another (Reddit’s, to its viewer, and from there to the post) opens as the picture, in a tab of its own and in a pane beside a page',
    `const { SiteFixes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/SiteFixes.sys.mjs');
     const PICTURE = '` +
      SIGN_IN.replace('127.0.0.1', 'localhost') +
      `/pb-picture';
     const opened = [];
     const open = async (url) => {
       const tab = s.openTab(url, { userContextId: 0, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
       opened.push(tab);
       await until(() => !tab.gtab.hasAttribute('busy') && !s.urlOf(tab).startsWith('about:'), 10000).catch(() => expect(false, url + ' not loaded: ' + s.urlOf(tab)));
       return tab;
     };
     try {
       // As Reddit's are: sent on, asked for as a page.
       SiteFixes.watchPictures([]);
       const page = await open(PICTURE + '?as-page');
       expect(s.urlOf(page).includes('/done?viewer'), 'the test’s picture not sent on as a page: ' + s.urlOf(page));
       // Its host's pictures asked for as pictures: the picture, in a tab.
       SiteFixes.watchPictures(['localhost']);
       const tab = await open(PICTURE + '?as-picture');
       expect(s.urlOf(tab).includes('?as-picture') && tab.gtab.linkedBrowser.documentContentType === 'image/png', 'not the picture in a tab: ' + s.urlOf(tab) + ' ' + tab.gtab.linkedBrowser.documentContentType);
       // And in a pane beside a page, as a link dragged there opens.
       s.showTab(tab);
       s.applyLayout();
       const pane = await until(() => s.geometry.panes.find((p) => p.tabId === tab.id)).catch(() => expect(false, 'the picture’s tab not shown'));
       s.splitWithLink({ paneId: pane.id, side: 'right' }, { url: PICTURE + '?beside', principal: Services.scriptSecurityManager.createNullPrincipal({}), policyContainer: null, userContextId: 0 });
       const beside = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t).includes('?beside') || s.urlOf(t).includes('/done?viewer') && t !== page), 10000).catch(() => null);
       opened.push(beside);
       await until(() => beside && !beside.gtab.hasAttribute('busy'), 10000).catch(() => {});
       expect(beside && s.urlOf(beside).includes('?beside') && beside.gtab.linkedBrowser.documentContentType === 'image/png', 'not the picture in a pane: ' + (beside && s.urlOf(beside)));
       // From a host under it (as Reddit's cf.preview.redd.it is under preview.redd.it): the picture too.
       const under = await open(PICTURE.replace('//localhost', '//cf.localhost') + '?under');
       expect(s.urlOf(under).includes('?under') && under.gtab.linkedBrowser.documentContentType === 'image/png', 'not the picture from a host under one watched for: ' + s.urlOf(under));
       // Reddit's own among them, those under them too; not its short links' or videos'.
       SiteFixes.watchPictures();
       expect(['i.redd.it', 'preview.redd.it', 'cf.preview.redd.it', 'external-preview.redd.it'].every((host) => SiteFixes.isPictureHost(host)), 'Reddit’s picture hosts not watched for');
       expect(!['redd.it', 'v.redd.it', 'www.reddit.com', 'it'].some((host) => SiteFixes.isPictureHost(host)), 'a Reddit host that isn’t a picture’s watched for');
     } finally {
       SiteFixes.watchPictures();
       const tabs = opened.filter((t) => t && s.tabs.has(t.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
  ],
  [
    "medium: sites: a sandbox's permissions, pop-ups and tracker exception are its own, apart from normal tabs', and not listed in Settings",
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const site = 'perm-box-check.pb-test';
     const origin = 'https://' + site;
     const box = { userContextId: 990003, privateBrowsingId: 0 };
     const inBox = Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI(origin), box);
     const outside = Services.scriptSecurityManager.createContentPrincipalFromOrigin(origin);
     try {
     Sites.set(origin, 'camera', 'allow');
     expect(Sites.decision(origin, 'camera', box) === null, 'the normal tabs camera decision shows in the sandbox: ' + Sites.decision(origin, 'camera', box));
     Sites.set(origin, 'location', 'block', box);
     expect(Sites.decision(origin, 'location', box) === 'block', 'the sandbox block not kept: ' + Sites.decision(origin, 'location', box));
     expect(Sites.decision(origin, 'location') === null, 'the sandbox block written for normal tabs');
     Sites.allowPopups(site, true, box);
     expect(Sites.popupsAllowed(site, box), 'pop-ups not allowed in the sandbox');
     expect(!Sites.popupsAllowed(site), 'pop-ups allowed for normal tabs too');
     expect(Services.perms.testPermissionFromPrincipal(inBox, 'popup') === Services.perms.ALLOW_ACTION, 'Firefox does not see the sandbox pop-up allowance');
     const group = (await Sites.siteSettings()).find((g) => g.site === site);
     expect(!(group?.items ?? []).some((i) => i.type === 'popups' || i.kind === 'location'), 'the sandbox choices are listed in Settings: ' + JSON.stringify(group));
     Sites.reset(origin, box);
     expect(Sites.decision(origin, 'location', box) === null && Sites.decision(origin, 'camera') === 'allow', 'reset in the sandbox went wrong');
     Sites.setShields(site, false, box);
     expect(Services.perms.testExactPermissionFromPrincipal(inBox, 'trackingprotection') === Services.perms.ALLOW_ACTION && Services.perms.testExactPermissionFromPrincipal(outside, 'trackingprotection') === Services.perms.ALLOW_ACTION, 'tracker exception not in both');
     Sites.setShields(site, true);
     expect(Services.perms.testExactPermissionFromPrincipal(inBox, 'trackingprotection') === Services.perms.UNKNOWN_ACTION && Services.perms.testExactPermissionFromPrincipal(outside, 'trackingprotection') === Services.perms.UNKNOWN_ACTION, 'tracker exception left after shields up');
     } finally {
     Sites.setShields(site, true);
     Sites.allowPopups(site, false, box);
     Sites.reset(origin, box);
     Sites.reset(origin);
     }`,
  ],
  [
    'medium: sites: a tab showing our error page for a site still counts as open for it',
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const tab = s.newTopTab();
     try {
     const url = Mosaic.ERROR_URL + '?' + new URLSearchParams({ url: 'https://forget-open-check.pb-test/inbox', reason: 'offline' });
     s.load(tab, url);
     await until(() => s.urlOf(tab).startsWith(Mosaic.ERROR_URL), 15000);
     expect(Sites.openSites().has('forget-open-check.pb-test'), 'the failed site counts as not open: ' + [...Sites.openSites()].join());
     } finally {
     s.askToClose([tab]);
     }`,
  ],
  [
    "medium: sites: choices made from a private tab's site menu (shields down, don't ask on leaving, forget, always in a sandbox) are its sandbox's alone: not in our store or Settings, Firefox's tracker blocking down in that container only, and gone as it ends",
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const store = Store.instance;
     const site = 'private-choices.pb-test';
     const id = 990003;
     const attrs = { userContextId: id, privateBrowsingId: 0 };
     const principalIn = (scheme, a) => Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI(scheme + '://' + site), a);
     const tp = (a) => Services.perms.testExactPermissionFromPrincipal(principalIn('https', a), 'trackingprotection');
     const kept = () => JSON.stringify([store.getSetting('shieldsDown', []).includes(site), store.getSetting('leaveQuietlySites', []).includes(site), store.getSetting('forgetSites', []).includes(site), Boolean((store.getSetting('sandboxedSites', {}) ?? {})[site])]);
     expect(store.getSetting('shieldsEnabled', true) !== false, 'shields are off for every site');
     Sandboxes.live.set(id, { userContextId: id, number: 99, private: true });
     try {
     Sites.setShields(site, false, attrs);
     Sites.setLeavesQuietly(site, true, attrs);
     Sites.setForgets(site, true, attrs);
     Sites.setSandboxRule(site, 'sandbox', attrs);
     expect(kept() === '[false,false,false,false]', 'kept for every tab: ' + kept());
     expect(!Sites.shieldsUp(site, attrs) && Sites.leavesQuietly(site, attrs) && Sites.forgets(site, attrs) && Sites.sandboxRule(site, attrs) === 'sandbox', 'not in force in the private tab');
     expect(Sites.shieldsUp(site) && !Sites.leavesQuietly(site) && !Sites.forgets(site) && !Sites.sandboxRule(site), 'in force in normal tabs too');
     expect(JSON.stringify(Sites.ownShields(id)) === JSON.stringify({ [site]: false }), 'its own shields: ' + JSON.stringify(Sites.ownShields(id)));
     expect(tp(attrs) === Services.perms.ALLOW_ACTION && tp({}) === Services.perms.UNKNOWN_ACTION, 'tracker blocking exception: the private tab ' + tp(attrs) + ', normal tabs ' + tp({}));
     const perm = Services.perms.getPermissionObject(principalIn('https', attrs), 'trackingprotection', true);
     expect(perm?.expireType === Services.perms.EXPIRE_SESSION, 'the exception is kept on disk: ' + perm?.expireType);
     expect(!(await Sites.siteSettings()).some((g) => g.site === site), 'listed in Settings');
     Sites.setShields(site, true, attrs);
     expect(tp(attrs) === Services.perms.UNKNOWN_ACTION && Sites.shieldsUp(site, attrs), 'shields not back up in the private tab');
     Sandboxes.live.delete(id);
     Sandboxes.changed();
     Sandboxes.live.set(id, { userContextId: id, number: 99, private: true });
     expect(!Sites.leavesQuietly(site, attrs) && !Sites.forgets(site, attrs) && !Sites.sandboxRule(site, attrs), 'outlasted its sandbox');
     } finally {
     Sandboxes.live.delete(id);
     Sandboxes.changed();
     for (const scheme of ['https', 'http']) Services.perms.removeFromPrincipal(principalIn(scheme, attrs), 'trackingprotection');
     }`,
  ],
  [
    "medium: sites: a site forgotten for every tab isn't forgotten in a private tab's sandbox that said to keep it; the normal tabs' data still goes, and a plain sandbox's choice is still every tab's",
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const site = 'private-forget.pb-test';
     const id = 990004;
     const plain = 990005;
     const attrs = { userContextId: id };
     const add = (name, attributes) => Services.cookies.add(site, '/', name, 'v', true, false, false, Date.now() + 86400000, attributes, Ci.nsICookie.SAMESITE_LAX, Ci.nsICookie.SCHEME_HTTPS);
     const names = (userContextId) => Services.cookies.getCookiesWithOriginAttributes(JSON.stringify({ userContextId }), site).map((c) => c.name).join();
     Sandboxes.live.set(id, { userContextId: id, number: 98, private: true });
     Sandboxes.live.set(plain, { userContextId: plain, number: 97, private: false });
     try {
     add('normal', {});
     add('kept', { userContextId: id });
     Sites.setForgets(site, true);
     Sites.setForgets(site, false, attrs);
     expect(Sites.forgets(site) && !Sites.forgets(site, attrs), 'not as chosen: every tab ' + Sites.forgets(site) + ', the private tab ' + Sites.forgets(site, attrs));
     Sites.seenOpen.add(site);
     await Sites.forgetClosed();
     expect(names(0) === '', 'the normal tabs kept it: ' + names(0));
     expect(names(id) === 'kept', 'the private tab lost it: ' + names(id));
     Sites.setForgets(site, false);
     Sites.setForgets(site, true, { userContextId: plain });
     expect(Sites.forgets(site), 'a plain sandbox tab choice is no longer every tab');
     } finally {
     Sites.setForgets(site, false);
     Sites.seenOpen.delete(site);
     Sandboxes.live.delete(id);
     Sandboxes.live.delete(plain);
     Sandboxes.changed();
     Services.cookies.remove(site, 'normal', '/', {});
     Services.cookies.remove(site, 'kept', '/', { userContextId: id });
     }`,
  ],
  [
    'audit: low: site menu: an app link allowed is turned back to asking first, not Blocked',
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const tab = s.newTopTab();
     const url = '' + '` +
      SIGN_IN +
      `' + '/login';
     const origin = new URL(url).origin;
     try {
     s.load(tab, url);
     await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
     Sites.set(origin, 'app:pbtestapp', 'allow');
     s.openSiteInfo(s.shellView, { x: 130, y: 60, width: 20, height: 20 });
     await until(() => s.menu?.kind === 'site', 3000);
     s.runSiteAction('permission', 'app:pbtestapp');
     expect(Sites.decision(origin, 'app:pbtestapp') === null, 'turned to a stored decision Firefox ignores: ' + Sites.decision(origin, 'app:pbtestapp'));
     Sites.set(origin, 'app:pbtestapp', 'block');
     s.openSiteInfo(s.shellView, { x: 130, y: 60, width: 20, height: 20 });
     await until(() => s.menu?.kind === 'site', 3000);
     const text = s.menuView.frame.contentDocument.body.textContent;
     expect(/Asks first/.test(text), 'not said to ask first: ' + text.slice(0, 400));
     s.closeMenu({ refocus: false });
     } finally {
     Sites.set(origin, 'app:pbtestapp', null);
     s.askToClose([tab]);
     }`,
  ],
  [
    "audit: low: sites: 'always open in a sandbox' outlives a store reset; tracker blocking left down for a site with shields up goes back up",
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const store = Store.instance;
     const site = 'reconcile-check.pb-test';
     const p = Services.scriptSecurityManager.createContentPrincipalFromOrigin('https://' + site);
     try {
     Sites.setSandboxRule(site, 'private');
     expect(Services.perms.testExactPermissionFromPrincipal(p, 'mosaic-always-private') === Services.perms.ALLOW_ACTION, 'the rule not kept as a permission');
     const rules = { ...store.getSetting('sandboxedSites', {}) };
     delete rules[site];
     store.setSetting('sandboxedSites', rules);
     Services.perms.addFromPrincipal(p, 'trackingprotection', Services.perms.ALLOW_ACTION);
     Sites.reconciled = false;
     Sites.reconcile();
     expect(Sites.sandboxRule(site) === 'private', 'the rule not brought back: ' + Sites.sandboxRule(site));
     expect(Services.perms.testExactPermissionFromPrincipal(p, 'trackingprotection') !== Services.perms.ALLOW_ACTION, 'tracker blocking left down for a site whose shields are up');
     } finally {
     Sites.setSandboxRule(site, null);
     Services.perms.removeFromPrincipal(p, 'trackingprotection');
     Sites.reconciled = true;
     }`,
  ],
  [
    'audit: low: sites: a page of a site to forget is noted open as it arrives',
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const site = 'note-open.pb-test';
     try {
     Sites.setForgets(site, true);
     Sites.seenOpen.delete(site);
     Sites.noteOpen(Services.io.newURI('https://www.' + site + '/x'), 0);
     expect(Sites.seenOpen.has(site), 'a page arriving not noted at once');
     // (Its Map is the module's, of another global than this window's.)
     expect(Object.prototype.toString.call(Sites.openSites()) === '[object Map]', 'open sites not told by container');
     } finally {
     Sites.setForgets(site, false);
     Sites.seenOpen.delete(site);
     }`,
  ],
  [
    "audit: sites: clearing a site's data says whether it was cleared",
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const result = await Sites.clearData('example.org');
     expect(result && result.cleared === true, 'clearing example.org’s data didn’t answer { cleared: true }: ' + JSON.stringify(result));`,
  ],
];
