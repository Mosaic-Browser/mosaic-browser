/**
 * @file
 * The checks of sandboxes: saved sandboxes, private tabs, private and sandbox
 * windows, and what private tabs keep or don't. Run by scripts/test.js (its
 * header has how), in the order scripts/tests/index.js lists the files; each
 * is [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'audit 2026-11-11: "Open link in new window" from a private tab opens a private window, the link in that same sandbox (S095); a Tor tab’s links aren’t offered a new sandbox or a private tab without Tor; in a private window a bookmark opened in a split is in its sandbox (S106), and the sidebar’s "+" offers no address, saying sidebar sites aren’t private (S074)',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { pageMenuItems } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/context-menu.sys.mjs');
     const params = (o) => Object.assign({ isEditable: false, linkURL: '', srcURL: '', mediaType: 'none', selectionText: '', editFlags: {}, dictionarySuggestions: [], mediaFlags: {} }, o);
     const ids = pageMenuItems(params({ linkURL: 'https://example.org/' }), { tor: true }).map((i) => i.id ?? String(i));
     expect(!ids.includes('open-link-sandbox') && !ids.includes('open-link-private') && ids.includes('open-link-tor') && ids.includes('open-link-split') && ids.includes('open-link-window'), 'a Tor tab’s link’s menu: ' + ids.join());
     const box = Mosaic.sandboxes.create({ isPrivate: true });
     const tab = s.newTopTab({ userContextId: box.userContextId });
     const windows = [];
     const newWindow = async (run, kind) => {
       const before = new Set(Mosaic.shells);
       run();
       const w = await until(() => [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.kind === kind), 20000).catch(() => null);
       if (w) windows.push(w);
       return w;
     };
     try {
       s.load(tab, '${SIGN_IN}/');
       await until(() => s.urlOf(tab).startsWith('${SIGN_IN}') && !tab.gtab.hasAttribute('busy'), 15000);
       const w = await newWindow(() => s.runPageAction(tab, { openLink: () => expect(false, 'Firefox’s own, outside the sandbox') }, params({ linkURL: '${SIGN_IN}/done?window' }), 'open-link-window'), 'private');
       expect(w, 'no private window');
       const first = await until(() => [...w.tabs.values()].find((x) => w.urlOf(x).endsWith('/done?window')), 10000).catch(() => null);
       expect(first, 'the link isn’t opened: ' + JSON.stringify([...w.tabs.values()].map((x) => [w.urlOf(x), x.gtab.userContextId])));
       expect(first.gtab.userContextId === box.userContextId, 'the link isn’t in the tab’s sandbox: ' + first.gtab.userContextId + ' for ' + box.userContextId);
       expect(w.newTabSandbox() === box.userContextId, 'its new tabs aren’t in that sandbox: ' + w.newTabSandbox());
       // A private window: a bookmark in a split, in its sandbox; the "+" offers nothing.
       const p = await newWindow(() => s.openKindWindow('private'), 'private');
       const front = await until(() => p.focusedTab(), 5000);
       const tabs = new Set(p.tabs.keys());
       p.openFromSidebar('${SIGN_IN}/done?bookmark-split', 'split', 'right');
       const split = await until(() => [...p.tabs.values()].find((x) => !tabs.has(x.id)), 5000).catch(() => null);
       expect(split && split.gtab.userContextId && split.gtab.userContextId === front.gtab.userContextId, 'a bookmark’s split isn’t in the window’s sandbox: ' + split?.gtab.userContextId + ' for ' + front.gtab.userContextId);
       p.askToPinSite({ x: 200, y: 200 });
       const model = p.menu?.dialog?.model?.();
       expect(model && model.fields[0].value === '' && /don’t go through Tor/.test(model.text), 'the "+" in a private window: ' + JSON.stringify(model));
       p.closeMenu();
     } finally {
       for (const w of windows) if (Mosaic.shells.has(w)) w.window.close();
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'sandboxes: a copy beside a tab, and a tab in its place, each with sign-ins of its own, out of history, wiped as it closes',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const loaded = (tab, url) => until(() => s.urlOf(tab) === url && !tab.gtab.linkedBrowser.webProgress?.isLoadingDocument, 20000);
     // (What it opened closed, and its saved split taken off, if it stops short.)
     const groupsBefore = new Set(s.groups);
     let saved = null;
     try {
       s.newTopTab();
       s.navigate('example.com');
       await loaded(s.focusedTab(), 'https://example.com/');
       const g = s.activeGroup();
       const original = s.focusedTab();
       // A copy beside it, in a sandbox: shown as one, for it alone.
       s.sandboxBeside(original);
       await until(() => g.layout.isSplit && s.geometry.panes.length === 2);
       const copy = s.tabs.get(s.geometry.panes.find((p) => p.tabId !== original.id).tabId);
       const id = copy.gtab.userContextId;
       expect(id > 0 && Mosaic.sandboxes.of(id), 'the copy isn’t in a sandbox');
       expect(s.sandboxOf(copy)?.number >= 1 && !s.sandboxOf(original), 'the sandbox isn’t shown for the copy alone');
       await loaded(copy, 'https://example.com/');
       // Its pages aren't kept in history.
       const marker = 'https://example.com/?sandboxed=' + Date.now();
       copy.gtab.linkedBrowser.fixupAndLoadURIString(marker, { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
       await loaded(copy, marker);
       await wait(500);
       expect(!(await PlacesUtils.history.fetch(marker)), 'its page was kept in history');
       // A sign-in there isn't seen outside it...
       Services.cookies.add('example.com', '/', 'pb-sandbox', '1', true, false, true, Date.now() + 3600000, { userContextId: id }, Ci.nsICookie.SAMESITE_LAX, Ci.nsICookie.SCHEME_HTTPS);
       expect(Services.cookies.cookieExists('example.com', '/', 'pb-sandbox', { userContextId: id }), 'no cookie in the sandbox');
       expect(!Services.cookies.cookieExists('example.com', '/', 'pb-sandbox', {}), 'the sandbox’s cookie is seen outside it');
       // As private as a private window: what's typed in its forms isn't kept
       // (and is, from a page outside it)...
       const { FormHistory } = ChromeUtils.importESModule('resource://gre/modules/FormHistory.sys.mjs');
       const field = 'pb-field-' + Date.now();
       const submit = (tab) => tab.gtab.linkedBrowser.browsingContext.currentWindowGlobal.getActor('FormHistory').receiveMessage({ name: 'FormHistory:FormSubmitEntries', data: [{ name: field, value: 'typed' }] });
       // (Form history's off, as it starts: nothing kept, from any page. With it
       // turned on, a sandboxed page's still isn't.)
       submit(original);
       await wait(500);
       expect((await FormHistory.count({ fieldname: field })) === 0, 'form history kept a form, though it’s off');
       Services.prefs.setBoolPref('browser.formfill.enable', true);
       try {
         submit(copy);
         await wait(500);
         expect((await FormHistory.count({ fieldname: field })) === 0, 'a sandboxed page’s form was kept in form history');
         submit(original);
         await until(async () => (await FormHistory.count({ fieldname: field })) === 1, 3000);
         await FormHistory.update({ op: 'remove', fieldname: field });
       } finally {
         Services.prefs.clearUserPref('browser.formfill.enable');
       }
       // ...its tabs, open or closed, aren't written in the session...
       const { SessionStore } = ChromeUtils.importESModule('moz-src:///browser/components/sessionstore/SessionStore.sys.mjs');
       const written = { windows: [{ tabs: [{ entries: [{ url: 'https://example.com/a' }] }, { entries: [{ url: 'https://example.com/b' }], userContextId: id }], selected: 2, _closedTabs: [{ state: { userContextId: id } }, { state: {} }] }], _closedWindows: [], selectedWindow: 1 };
       SessionStore.keepOnlyWorthSavingTabs(written);
       const w0 = written.windows[0];
       expect(w0.tabs.length === 1 && w0.selected === 1 && w0._closedTabs.length === 1, 'a sandbox’s tabs are written in the session: ' + JSON.stringify(w0));
       expect(!JSON.stringify(s.snapshot()).includes('sandboxed='), 'a sandboxed tab is in our own part of the session');
       // ...and nothing it loads is cached on disk (and outside it, is).
       const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
       const diskCached = (userContextId) => {
         const loadingPrincipal = Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI('https://example.com/'), { userContextId });
         const channel = NetUtil.newChannel({ uri: 'https://example.com/?cache=' + Date.now(), loadingPrincipal, securityFlags: Ci.nsILoadInfo.SEC_ALLOW_CROSS_ORIGIN_SEC_CONTEXT_IS_NULL, contentPolicyType: Ci.nsIContentPolicy.TYPE_OTHER });
         channel.asyncOpen({ onStartRequest() {}, onDataAvailable() {}, onStopRequest() {} });
         const memoryOnly = Boolean(channel.loadFlags & Ci.nsIRequest.INHIBIT_PERSISTENT_CACHING);
         channel.cancel(Cr.NS_BINDING_ABORTED);
         return !memoryOnly;
       };
       expect(!diskCached(id) && diskCached(0), 'a sandbox’s page may be cached on disk (or every page is kept off it)');
       // Saved to the new tab page as sandboxed (not with what's in it), and
       // opened from there in a new sandbox of its own.
       Mosaic.home.saveSplit(s.describeSplit(g));
       saved = Mosaic.home.splits()[0];
       const marks = saved.panes.map((p) => p.tabs[p.active].sandbox);
       expect(marks.filter(Boolean).length === 1 && marks.includes(0), 'the split wasn’t saved with its sandboxed pane marked: ' + JSON.stringify(marks));
       s.newTopTab();
       await until(() => s.isNewTabPage(s.focusedTab()));
       s.openSavedSplit(s.focusedTab().id, saved);
       const reopened = s.activeGroup();
       await until(() => reopened.layout.isSplit);
       const boxes = reopened.layout.panes().map((p) => s.tabs.get(p.active).gtab.userContextId);
       const box = boxes.find(Boolean);
       expect(boxes.filter(Boolean).length === 1 && box !== id && Mosaic.sandboxes.of(box), 'the saved split didn’t open its sandboxed pane in a new sandbox: ' + JSON.stringify(boxes));
       Mosaic.home.removeSplit(saved.id);
       s.askToCloseGroup(reopened.id);
       await until(() => !Mosaic.sandboxes.of(box), 5000);
       s.activateGroup(g.id);
       // ...and goes with it, once its last tab closes.
       s.askToClosePane(s.geometry.panes.find((p) => p.tabId === copy.id).id);
       await until(() => !Mosaic.sandboxes.of(id), 5000);
       expect(!Services.cookies.cookieExists('example.com', '/', 'pb-sandbox', { userContextId: id }), 'the sandbox’s cookie outlived it');
       // A tab sandboxed in its own place: the same entry, a new sandbox.
       await until(() => !g.layout.isSplit && s.focusedTab() === original);
       await s.sandboxTab(original);
       const boxed = s.focusedTab();
       expect(boxed !== original && !s.tabs.has(original.id) && s.sandboxOf(boxed) && s.activeGroup() === g, 'the tab wasn’t sandboxed in its place');
       await loaded(boxed, 'https://example.com/');
       // A private tab beside it: the new tab page in a sandbox of its own,
       // said to be private; what's typed there loads in it; and it ends as
       // its pane closes.
       // (As the command palette opens one.)
       expect(s.focusedTab() === boxed, 'not on the sandboxed tab');
       s.runCommand('private-beside');
       await until(() => g.layout.isSplit && s.geometry.panes.length === 2);
       const priv = s.focusedTab();
       const privId = priv.gtab.userContextId;
       expect(priv !== boxed && s.isNewTabPage(priv) && s.sandboxOf(priv)?.private && privId !== boxed.gtab.userContextId, 'no private tab beside it');
       s.navigate('example.com');
       await loaded(priv, 'https://example.com/');
       expect(priv.gtab.userContextId === privId && Mosaic.sandboxes.of(privId), 'the private tab’s page loaded outside it');
       s.askToClosePane(s.geometry.panes.find((p) => p.tabId === priv.id).id);
       await until(() => !Mosaic.sandboxes.of(privId), 5000);
       const other = boxed.gtab.userContextId;
       s.askToClose([boxed]);
       await until(() => !Mosaic.sandboxes.of(other), 5000);
       // A new private tab, and a new sandbox tab (the menu's).
       for (const [command, isPrivate] of [['new-private-tab', true], ['new-sandbox-tab', false]]) {
         const before = s.focusedTab();
         s.runCommand(command);
         await until(() => s.focusedTab() !== before);
         const fresh = s.focusedTab();
         const box = s.sandboxOf(fresh);
         expect(box && Boolean(box.private) === isPrivate && s.isNewTabPage(fresh), command + ' didn’t open a tab in its sandbox');
         const freshId = fresh.gtab.userContextId;
         s.askToClose([fresh]);
         await until(() => !Mosaic.sandboxes.of(freshId), 5000);
       }
       // A tab made private in its own place (as the palette does it).
       s.newTopTab();
       s.navigate('example.com');
       await loaded(s.focusedTab(), 'https://example.com/');
       const plain = s.focusedTab();
       const entry = s.activeGroup();
       s.runCommand('private-tab');
       await until(() => s.focusedTab() !== plain && s.sandboxOf(s.focusedTab())?.private);
       const made = s.focusedTab();
       expect(!s.tabs.has(plain.id) && s.activeGroup() === entry, 'the tab wasn’t made private in its place');
       await loaded(made, 'https://example.com/');
       const madeId = made.gtab.userContextId;
       s.askToClose([made]);
       await until(() => !Mosaic.sandboxes.of(madeId), 5000);
     } finally {
       if (saved && Mosaic.home.findSplit(saved.id)) Mosaic.home.removeSplit(saved.id);
       for (const group of s.groups.filter((x) => !groupsBefore.has(x))) s.askToCloseGroup(group.id);
     }`,
  ],
  [
    'sandboxes: a site that first asked for https only in one (HSTS, which Firefox keeps on disk under the site it was visited under: its partition key) is noted as Firefox keeps it, and forgotten as it ends; another, from before, isn’t',
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const service = Cc['@mozilla.org/ssservice;1'].getService(Ci.nsISiteSecurityService);
     const site = Services.io.newURI('https://hsts-check.example.org/');
     const before = Services.io.newURI('https://hsts-before.example.org/');
     // (A normal tab's visit to it later, at the top: under its own site, as https.)
     const later = { partitionKey: '(https,hsts-check.example.org)' };
     const sandbox = 990001;
     // (The sandbox's request for the page, as it comes back with the header:
     // the page's partition as its cookie jar has it, the port in it too.)
     const channel = {
       QueryInterface() { return this; },
       URI: site,
       loadInfo: { originAttributes: { userContextId: sandbox }, cookieJarSettings: { partitionKey: '(https,hsts-check.example.org,8443)' } },
       getResponseHeader: (name) => (name === 'Strict-Transport-Security' ? 'max-age=100000' : ''),
     };
     service.processHeader(before, 'max-age=100000', later);
     Sandboxes.live.set(sandbox, { userContextId: sandbox, number: 99, private: true });
     try {
       Sandboxes.observe(channel, 'http-on-examine-response');
       // (Firefox takes the header in after that, under the request's network attributes.)
       service.processHeader(site, 'max-age=100000', { userContextId: sandbox, partitionKey: '(https,hsts-check.example.org,8443)' });
       expect(service.isSecureURI(site, later), 'Firefox didn’t keep it where a later visit finds it');
       expect(Sandboxes.hsts.get(sandbox)?.size === 1, 'not noted');
       Sandboxes.forgetSiteSecurity(sandbox);
       expect(!service.isSecureURI(site, later), 'not forgotten: a later normal visit would be told the sandbox had been there');
       expect(service.isSecureURI(before, later), 'one from before forgotten too');
     } finally {
       Sandboxes.live.delete(sandbox);
       Sandboxes.hsts.delete(sandbox);
       Sandboxes.save();
       service.resetState(site, later);
       service.resetState(before, later);
     }`,
  ],
  [
    'zoom: a sandbox’s tab (a private one) zooms on its own: what’s set there isn’t kept for the site, nor does a normal tab of it zoom with it; and a normal tab’s zoom for the site isn’t taken there',
    `const url = '` +
      SIGN_IN +
      `/login?zoom';
     const loaded = (tab) => until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
     const keptForSite = () => new Promise((resolve) => {
       let value;
       const prefs = Cc['@mozilla.org/content-pref/service;1'].getService(Ci.nsIContentPrefService2);
       prefs.getByDomainAndName(url, 'browser.content.full-zoom', null, { handleResult: (r) => (value = r.value), handleCompletion: () => resolve(value), handleError: () => resolve(value) });
     });
     const normal = s.newTopTab();
     s.load(normal, url);
     await loaded(normal);
     const priv = s.openPrivately(url, {});
     try {
       await loaded(priv);
       s.zoomBy(priv, 1);
       s.zoomBy(priv, 1);
       await until(() => s.zoomOf(priv) > 100, 5000).catch(() => expect(false, 'the private tab didn’t zoom: ' + s.zoomOf(priv)));
       await wait(600);
       expect(s.zoomOf(normal) === 100, 'the normal tab zoomed with it: ' + s.zoomOf(normal));
       expect((await keptForSite()) === undefined, 'kept for the site: ' + (await keptForSite()));
       s.zoomTo(priv, 1);
       await until(() => s.zoomOf(priv) === 100, 5000);
       // A normal tab zoomed for the site: not the private one, nor one loaded after.
       s.zoomBy(normal, 1);
       await until(async () => (await keptForSite()) !== undefined, 5000).catch(() => expect(false, 'a normal tab’s zoom wasn’t kept (Firefox keeps it)'));
       await wait(300);
       s.reloadTab(priv);
       await wait(1500);
       expect(s.zoomOf(priv) === 100, 'the private tab took the normal tab’s zoom: ' + s.zoomOf(priv));
     } finally {
       s.zoomTo(normal, 1);
       await wait(300);
       s.askToClose([priv, normal]);
     }`,
  ],
  [
    'private and sandbox windows: new tabs in one shared private sandbox, or each in its own; tabs moved between windows keep theirs',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     // (Its kind, and its first tab, come once it's loaded: a slow one's on the screen before that.)
     const opened = async (command, kind) => {
       const before = new Set(Mosaic.shells);
       s.runCommand(command);
       let shell = null;
       await until(() => (shell = [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.kind === kind && x.focusedTab())), 20000).catch(() => expect(false, 'no ' + kind + ' window'));
       return shell;
     };
     const marked = (shell) => !shell.shellView.frame.contentDocument.getElementById('window-kind').hidden;
     let p = null;
     let b = null;
     try {
       // A private window: its first tab and its new ones share one private sandbox.
       p = await opened('new-private-window', 'private');
       const p1 = p.focusedTab();
       const shared = p1.gtab.userContextId;
       expect(p.kind === 'private' && shared && Mosaic.sandboxes.of(shared)?.private && p.isNewTabPage(p1), 'the private window’s first tab isn’t private: ' + JSON.stringify({ kind: p.kind, shared, sandbox: Mosaic.sandboxes.of(shared), url: p.urlOf(p1), tabs: p.tabs.size }));
       const p2 = p.newTopTab();
       expect(p2.gtab.userContextId === shared, 'a new tab in the private window isn’t in its sandbox');
       await until(() => marked(p));
       // A sandbox window: each new tab in a sandbox of its own.
       b = await opened('new-sandbox-window', 'sandbox');
       const b1 = b.focusedTab();
       const b2 = b.newTopTab();
       const [x1, x2] = [b1.gtab.userContextId, b2.gtab.userContextId];
       expect(b.kind === 'sandbox' && x1 && x2 && x1 !== x2 && Mosaic.sandboxes.of(x1) && !Mosaic.sandboxes.of(x1).private, 'the sandbox window’s tabs aren’t each in a sandbox');
       await until(() => marked(b));
       expect(!marked(s), 'an ordinary window is marked');
       // A link from another app, with the private window in front: in its sandbox.
       p.window.browserDOMWindow.openURI(Services.io.newURI('` +
      SIGN_IN +
      `/login?external'), null, Ci.nsIBrowserDOMWindow.OPEN_NEWTAB, Ci.nsIBrowserDOMWindow.OPEN_EXTERNAL, Services.scriptSecurityManager.getSystemPrincipal());
       const external = await until(() => [...p.tabs.values()].find((t) => p.urlOf(t).includes('external')), 15000);
       expect(external.gtab.userContextId === shared, 'a link from another app opened outside the private window’s sandbox: ' + external.gtab.userContextId);
       // Tabs moved in keep what they are: a private one into the sandbox
       // window, an ordinary one into the private window.
       b.adoptTabFrom(p, p2, { kind: 'strip', beforeGroupId: null });
       const moved = [...b.tabs.values()].find((t) => t.gtab.userContextId === shared);
       expect(moved, 'the private tab didn’t keep its sandbox in the sandbox window');
       s.newTopTab();
       const plain = s.focusedTab();
       p.adoptTabFrom(s, plain, { kind: 'strip', beforeGroupId: null });
       expect([...p.tabs.values()].some((t) => !t.gtab.userContextId), 'the ordinary tab didn’t stay ordinary in the private window');
       // Closed, their sandboxes end.
       p.window.close();
       b.window.close();
       await until(() => ![shared, x1, x2].some((id) => Mosaic.sandboxes.of(id)), 5000);
     } finally {
       // (Never left open: later checks would run in them.)
       for (const shell of [p, b]) if (shell && !shell.window.closed) shell.window.close();
       window.focus();
     }`,
  ],
  [
    'private tabs: a page of their own, not the new tab page’s clock, shortcuts and splits; a plain one’s offers Tor in it, which takes its place as a private tab with Tor, whose page says how Tor’s getting on',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const visible = (doc, id) => {
       const el = doc?.getElementById(id);
       return Boolean(el) && !el.hidden && el.getBoundingClientRect().width > 0;
     };
     s.runCommand('new-private-tab');
     await until(() => s.sandboxOf(s.focusedTab())?.private);
     const tab = s.focusedTab();
     const doc = () => tab.gtab.linkedBrowser.contentDocument;
     await until(() => visible(doc(), 'private') && doc().title === 'Private tab');
     expect(!visible(doc(), 'time') && !visible(doc(), 'shortcuts') && !visible(doc(), 'customize') && visible(doc(), 'use-tor') && !visible(doc(), 'tor'), 'not a private tab’s page');
     await until(() => s.titleOf(tab) === 'Private tab');
     // A plain tab’s is the new tab page still.
     const plain = s.newTopTab();
     await until(() => visible(plain.gtab.linkedBrowser.contentDocument, 'time'));
     expect(!visible(plain.gtab.linkedBrowser.contentDocument, 'private'), 'a plain tab has a private tab’s page');
     s.askToClose([plain]);
     // Tor in it: a private tab with Tor in its place, its page saying how Tor’s getting on.
     s.showTab(tab);
     doc().getElementById('use-tor').click();
     await until(() => !s.tabs.has(tab.id) && s.sandboxOf(s.focusedTab())?.tor);
     const torTab = s.focusedTab();
     const torDoc = () => torTab.gtab.linkedBrowser.contentDocument;
     await until(() => visible(torDoc(), 'tor') && torDoc().title === 'Private tab with Tor' && !visible(torDoc(), 'use-tor'));
     s.askToClose([torTab]);
     await until(() => !Mosaic.tor.contexts.size, 5000);
     Mosaic.tor.stop();
     await until(() => Mosaic.tor.info().status === 'off' && !Mosaic.tor.process, 10000);`,
  ],
  [
    'private tabs: neither the first page nor the next is written in history; a normal tab’s is',
    `const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const loaded = (tab, url) => until(() => s.urlOf(tab) === url && !tab.gtab.linkedBrowser.webProgress?.isLoadingDocument, 20000);
     const stamp = Date.now();
     const privately = '` +
      SIGN_IN +
      `/login?private=' + stamp;
     const tab = s.openPrivately(privately, {});
     await loaded(tab, privately);
     await wait(1500);
     expect(!(await PlacesUtils.history.hasVisits(privately)), 'the private tab’s first page is in history');
     s.load(tab, privately + '&again');
     await loaded(tab, privately + '&again');
     await wait(1000);
     expect(!(await PlacesUtils.history.hasVisits(privately + '&again')), 'the private tab’s next page is in history');
     s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     const plainly = '` +
      SIGN_IN +
      `/login?plain=' + stamp;
     const normal = s.openTab(plainly, {});
     await loaded(normal, plainly);
     await until(() => PlacesUtils.history.hasVisits(plainly), 10000);
     s.gBrowser.removeTab(normal.gtab, { animate: false, skipPermitUnload: true });`,
  ],
  [
    'private tabs: a download in one isn’t written in download history, and leaves the list as the tab closes',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const url = '` +
      SIGN_IN +
      `/file.bin?' + Date.now();
     const tab = s.openPrivately(url, {});
     const scope = tab.gtab.userContextId;
     const listed = async () => (await Mosaic.downloads.list({ scope })).find((d) => d.url === url);
     await until(async () => (await listed())?.state === 'completed', 20000);
     await wait(500);
     expect(!(await PlacesUtils.history.hasVisits(url)), 'the download is in history');
     s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     await until(async () => !(await listed()), 10000);`,
  ],
  [
    'medium: Sandbox HSTS sites are written down for the next start, and forgotten as the browser quits',
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const service = Cc['@mozilla.org/ssservice;1'].getService(Ci.nsISiteSecurityService);
     const site = Services.io.newURI('https://hsts-saved.example.org/');
     const later = { partitionKey: '(https,hsts-saved.example.org)' };
     const sandbox = 990003;
     const channel = {
     QueryInterface() { return this; },
     URI: site,
     loadInfo: { originAttributes: { userContextId: sandbox }, cookieJarSettings: { partitionKey: '(https,hsts-saved.example.org,8443)' } },
     getResponseHeader: (name) => (name === 'Strict-Transport-Security' ? 'max-age=100000' : ''),
     };
     const traces = async () => {
     await Sandboxes.tracesWritten;
     return IOUtils.readJSON(PathUtils.join(PathUtils.profileDir, 'mosaic-sandboxes.json')).catch(() => null);
     };
     await until(() => Sandboxes.tracesRead, 10000);
     Sandboxes.live.set(sandbox, { userContextId: sandbox, number: 99, private: true });
     try {
     Sandboxes.observe(channel, 'http-on-examine-response');
     service.processHeader(site, 'max-age=100000', { userContextId: sandbox, partitionKey: '(https,hsts-saved.example.org,8443)' });
     const saved = Store.instance.getState('sandboxes', null);
     expect(Array.isArray(saved?.ids) && saved.ids.includes(sandbox), 'the sandbox isn’t written down for the next start');
     expect(((await traces())?.hsts?.[sandbox] ?? []).some((x) => x.site === 'https://hsts-saved.example.org'), 'its site isn’t written down for the next start');
     expect(service.isSecureURI(site, later), 'Firefox didn’t keep it (the check proves nothing)');
     Sandboxes.observe(null, 'quit-application-granted');
     expect(!service.isSecureURI(site, later), 'not forgotten as the browser quits');
     expect(!(await traces())?.hsts?.[sandbox], 'still written down once forgotten');
     } finally {
     Sandboxes.live.delete(sandbox);
     Sandboxes.hsts.delete(sandbox);
     Sandboxes.save();
     service.resetState(site, later);
     }`,
  ],
  [
    "medium: A sandbox's requests don't take or use Alt-Svc; a normal one's do",
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const sandbox = 990005;
     Sandboxes.live.set(sandbox, { userContextId: sandbox, number: 99, private: true });
     try {
     const channel = NetUtil.newChannel({ uri: 'https://altsvc-check.example/', loadUsingSystemPrincipal: true });
     channel.loadInfo.originAttributes = { userContextId: sandbox };
     Sandboxes.observe(channel, 'http-on-opening-request');
     expect(!channel.QueryInterface(Ci.nsIHttpChannelInternal).allowAltSvc, 'a sandbox’s request still takes and uses Alt-Svc');
     const plain = NetUtil.newChannel({ uri: 'https://altsvc-check.example/', loadUsingSystemPrincipal: true });
     Sandboxes.observe(plain, 'http-on-opening-request');
     expect(plain.QueryInterface(Ci.nsIHttpChannelInternal).allowAltSvc, 'a normal request’s Alt-Svc turned off');
     } finally {
     Sandboxes.live.delete(sandbox);
     Sandboxes.save();
     }`,
  ],
  [
    "medium: A sandbox's finished download has no source or referrer address in its Zone.Identifier",
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { DownloadIntegration } = ChromeUtils.importESModule('resource://gre/modules/DownloadIntegration.sys.mjs');
     const sandbox = 990004;
     const dir = PathUtils.join(PathUtils.tempDir, 'pb-zone-check');
     const path = PathUtils.join(dir, 'zone-check.txt');
     Sandboxes.live.set(sandbox, { userContextId: sandbox, number: 99, private: true });
     try {
     await IOUtils.makeDirectory(dir, { ignoreExisting: true });
     await IOUtils.writeUTF8(path, 'hello');
     const download = { source: { url: 'https://zone-check.example/files/zone-check.txt', userContextId: sandbox, isPrivate: false, referrerInfo: null }, target: { path }, contentType: 'text/plain', launchWhenSucceeded: false };
     await DownloadIntegration.downloadDone(download);
     let zone = '';
     try {
     zone = await IOUtils.readUTF8(path + ':Zone.Identifier');
     } catch {}
     expect(!zone.includes('zone-check.example'), 'its address written on the file: ' + zone);
     } finally {
     Sandboxes.live.delete(sandbox);
     Sandboxes.save();
     await IOUtils.remove(dir, { recursive: true, ignoreAbsent: true });
     }`,
  ],
  [
    'medium: Clearing history, or forgetting a site, forgets closed sandbox tabs too',
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const kept = Sandboxes.closed.slice();
     const entry = (url, closedAt) => ({ url, closedAt, userContextId: 990002, private: true, tor: true });
     try {
     Sandboxes.closed = [entry('https://www.purge-check.example/a', Date.now()), entry('https://other-check.example/b', Date.now()), entry('https://old-check.example/c', 1000)];
     Sandboxes.observe(null, 'browser:purge-session-history-for-domain', 'purge-check.example');
     expect(!Sandboxes.closed.some((c) => c.url.includes('purge-check')), 'a forgotten site’s closed tab left');
     expect(Sandboxes.closed.some((c) => c.url.includes('other-check')), 'another site’s closed tab forgotten too');
     Sandboxes.observe(null, 'browser:purge-session-history', String((Date.now() - 60000) * 1000));
     expect(!Sandboxes.closed.some((c) => c.url.includes('other-check')), 'one closed in the range cleared left');
     expect(Sandboxes.closed.some((c) => c.url.includes('old-check')), 'one closed before the range cleared forgotten');
     Sandboxes.observe(null, 'browser:purge-session-history', null);
     expect(!Sandboxes.closed.length, 'closed tabs left after clearing all history');
     expect(!Sandboxes.takeClosed(0), 'Reopen closed tab still finds one');
     } finally {
     Sandboxes.closed = kept;
     }`,
  ],
  [
    'medium: A sandbox with no tab still ends when no window is opening or restoring',
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     expect(!Sandboxes.restoring(s.window), 'this window looks as if its tabs are still being brought back');
     const sandbox = 990006;
     Sandboxes.live.set(sandbox, { userContextId: sandbox, number: 99, private: true });
     try {
     Sandboxes.endUnused();
     await until(() => !Sandboxes.live.has(sandbox), 15000);
     } finally {
     Sandboxes.live.delete(sandbox);
     Sandboxes.save();
     }`,
  ],
  [
    'audit 2026-11-11, private traces (S240, S035, S206, S220, S201): a site’s upload folder kept and put back; a closed private tab not reopened once its sandbox ends; a choice to go on past a warning counts in its sandbox alone; a private tab’s cookies the session’s, and no sandbox’s in the saved session; its sites’ use forgotten in permissions.sqlite',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Sqlite } = ChromeUtils.importESModule('resource://gre/modules/Sqlite.sys.mjs');
     const ids = { private: 990081, plain: 990082, other: 990083 };
     const uri = (url) => Services.io.newURI(url);
     const sb = Mosaic.safeBrowsing;
     const SKIPPED = 'urlclassifier.skipHostnames';
     const skippedWas = Services.prefs.getDefaultBranch('').getCharPref(SKIPPED, '');
     const closedWas = Sandboxes.closed.slice();
     let step = 'upload folder';
     try {
       // S240: the upload folder among the site's prefs, cleared with history.
       const site = 'upload-check.example';
       Sandboxes.live.set(ids.plain, { userContextId: ids.plain, number: 98, private: false });
       Sandboxes.noteSite(ids.plain, { loadInfo: { externalContentPolicyType: Ci.nsIContentPolicy.TYPE_DOCUMENT }, URI: uri('https://' + site + '/') });
       await Sandboxes.sitePrefsDone;
       await until(() => Sandboxes.sitePrefs.get(site)?.before, 5000).catch(() => {});
       const entry = Sandboxes.sitePrefs.get(site);
       expect(entry?.before && 'browser.upload.lastDir' in entry.before, 'the upload folder not kept: ' + JSON.stringify(entry?.before));
       entry.before['browser.upload.lastDir'] = 'C:\\\\before';
       Sandboxes.observe(null, 'browser:purge-session-history', null);
       expect(entry.before['browser.upload.lastDir'] === null, 'put back after history’s cleared');
       Sandboxes.sitePrefs.delete(site);
       // S035: a private tab's closed address isn't kept for after; a plain sandbox's is.
       step = 'closed tabs';
       Sandboxes.live.set(ids.private, { userContextId: ids.private, number: 97, private: true });
       const gtab = (userContextId, url) => ({ userContextId, linkedBrowser: { currentURI: uri(url) } });
       Sandboxes.tabClosed(gtab(ids.private, 'https://closed-private-check.example/'));
       Sandboxes.tabClosed(gtab(ids.plain, 'https://closed-plain-check.example/'));
       expect(!Sandboxes.closed.some((c) => c.url.includes('closed-private-check')), 'a private tab’s address kept for Reopen closed tab');
       expect(Sandboxes.closed.some((c) => c.url.includes('closed-plain-check')), 'a plain sandbox’s closed tab not kept');
       // S206: going on past a warning, in a sandbox: there alone, and gone with it.
       step = 'warnings';
       const listed = 'sb-context-check.example';
       sb.sites.set(listed, 'phishing');
       const inBox = sb.contextKey(ids.private);
       sb.allow('https://' + listed + '/', inBox);
       expect(sb.check('https://' + listed + '/x', inBox) === null, 'not passed in its sandbox');
       expect(sb.check('https://' + listed + '/x') === 'phishing', 'passed in everyday tabs too');
       expect(sb.check('https://' + listed + '/x', sb.contextKey(ids.other)) === 'phishing', 'passed in another sandbox');
       expect(!Services.prefs.getCharPref(SKIPPED, '').split(',').includes(listed), 'Firefox told to skip it for every tab');
       Mosaic.shields.allowPage('https://' + listed + '/', inBox);
       expect(Mosaic.shields.allowedPages.get(inBox)?.has(listed) && !Mosaic.shields.allowedPages.get('0')?.has(listed), 'a page gone on to in a sandbox counts everywhere');
       Mosaic.shields.forgetChoices((key) => key === inBox);
       expect(!sb.allowed.has(inBox) && !Mosaic.shields.allowedPages.has(inBox), 'still there once its sandbox ended');
       sb.allow('https://' + listed + '/');
       expect(sb.check('https://' + listed + '/x') === null && Services.prefs.getCharPref(SKIPPED, '').split(',').includes(listed), 'an everyday tab’s not passed, Firefox’s lists too');
       // S220: a private tab's sites' cookies are the session's (its
       // answers' Expires and Max-Age taken out, but a deleting one's; a
       // page's own made so after), not by Firefox's cookie permission, which
       // is every container's; none of a sandbox's in the saved session.
       step = 'cookies';
       const answer = (header) => {
         let set = null;
         Sandboxes.sessionCookieHeaders({ getResponseHeader: () => header, setResponseHeader: (name, value) => (set = name + ': ' + value) });
         return set;
       };
       const later = new Date(Date.now() + 86400000).toUTCString();
       const before = new Date(Date.now() - 86400000).toUTCString();
       const sent = ['a=1; Path=/; Expires=' + later + '; Secure', 'b=2; max-age=3600; HttpOnly', 'c=3; Max-Age=0', 'd=4; Expires=' + before, 'e=5; Max-Age=60; Expires=' + before, 'f=6; Path=/'];
       const kept = ['a=1; Path=/; Secure', 'b=2; HttpOnly', 'c=3; Max-Age=0', 'd=4; Expires=' + before, 'e=5', 'f=6; Path=/'];
       expect(answer(sent.join('\\n')) === 'Set-Cookie: ' + kept.join('\\n'), 'an answer’s cookies: ' + answer(sent.join('\\n')));
       expect(answer('g=7; Path=/') === null, 'an answer with no lasting cookie changed');
       const cookieHost = 'cookie-check.example';
       const addCookie = (name, attrs) => Services.cookies.add(cookieHost, '/', name, '1', true, false, false, Date.now() + 86400000, attrs, Ci.nsICookie.SAMESITE_LAX, Ci.nsICookie.SCHEME_HTTPS);
       addCookie('own', { userContextId: ids.private });
       addCookie('everyday', {});
       expect(Services.cookies.getCookiesFromHost(cookieHost, { userContextId: ids.private }).find((c) => c.name === 'own')?.isSession === true, 'a private tab’s page’s own cookie kept past the session');
       expect(Services.cookies.getCookiesFromHost(cookieHost, {}).find((c) => c.name === 'everyday')?.isSession === false, 'an everyday tab’s cookie made the session’s');
       Services.cookies.removeCookiesFromExactHost(cookieHost, '{}');
       const state = { windows: [], cookies: [{ host: 'kept.example', originAttributes: { userContextId: 0 } }, { host: 'boxed.example', originAttributes: { userContextId: ids.private } }] };
       Sandboxes.leaveOut(state);
       expect(state.cookies.length === 1 && state.cookies[0].host === 'kept.example', 'a sandbox’s cookies in the saved session: ' + JSON.stringify(state.cookies));
       // S201: when its sites were used, in permissions.sqlite, deleted (not another sandbox's whose id starts the same).
       step = 'interactions';
       const path = PathUtils.join(PathUtils.profileDir, 'permissions.sqlite');
       const rows = ['https://a.example^userContextId=' + ids.private, 'https://b.example^firstPartyDomain=x&userContextId=' + ids.private, 'https://c.example^userContextId=' + ids.private + '&privateBrowsingId=0', 'https://d.example^userContextId=' + ids.private + '0'];
       let db = await Sqlite.openConnection({ path });
       try {
         for (const origin of rows) await db.execute('INSERT OR REPLACE INTO moz_origin_interactions (origin, lastInteractionTime) VALUES (:origin, 1)', { origin });
       } finally {
         await db.close();
       }
       await Sandboxes.forgetInteractions([ids.private], { after: 0 });
       db = await Sqlite.openConnection({ path });
       try {
         const left = (await db.execute('SELECT origin FROM moz_origin_interactions WHERE origin LIKE :p', { p: '%userContextId=' + ids.private + '%' })).map((r) => r.getResultByName('origin'));
         expect(left.length === 1 && left[0] === rows[3], 'left: ' + left.join(', '));
         await db.execute('DELETE FROM moz_origin_interactions WHERE origin = :o', { o: rows[3] });
       } finally {
         await db.close();
       }
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       sb.sites.delete('sb-context-check.example');
       sb.allowed.get('0')?.delete('sb-context-check.example');
       sb.forget(sb.contextKey(ids.private));
       Mosaic.shields.allowedPages.delete(sb.contextKey(ids.private));
       Services.prefs.getDefaultBranch('').setCharPref(SKIPPED, skippedWas);
       for (const id of Object.values(ids)) Sandboxes.live.delete(id);
       Sandboxes.closed = closedWas;
     }`,
  ],
  [
    'audit 2026-11-11, unconfirmed lows, Tor and private tabs (S205, S203, S223, S036, S039, S215, S224, S216): a Tor tab’s request with no Tor to go through stopped; a private tab’s permissions for the session; its notifications refused; not hibernated to disk; not moved to the sidebar; Mozilla’s sites’ hooks and the input services’ addresses off; the wordmark Firefox’s size',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Tor } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Tor.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const box = 990092;
     const was = { state: Tor.state, process: Tor.process, port: Tor.port };
     let step = 'tor';
     try {
       // S205: a Tor tab's request with no Tor running: stopped, not sent to a port anyone could listen on.
       const channel = (url, attrs) => {
         const c = NetUtil.newChannel({ uri: url, loadUsingSystemPrincipal: true });
         c.loadInfo.originAttributes = attrs;
         return c;
       };
       Tor.contexts.add(box);
       Tor.state = { ...was.state, status: 'failed' };
       Tor.process = null;
       Tor.port = 0;
       const torTab = channel('https://tor-check.example/', { userContextId: box });
       await new Promise((resolve) => Tor.applyFilter(torTab, null, { onProxyFilterResult: resolve }));
       expect(torTab.status === Cr.NS_ERROR_PROXY_CONNECTION_REFUSED, 'a Tor tab’s request, Tor not connected, not stopped: ' + torTab.status);
       // S203: a permission kept for a private tab's site: for the session only.
       step = 'permissions';
       Mosaic.sandboxes.live.set(box, { userContextId: box, number: 95, private: true, tor: true });
       const principal = Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI('https://perm-check.example/'), { userContextId: box });
       Services.perms.addFromPrincipal(principal, 'persistent-storage', Services.perms.ALLOW_ACTION, Services.perms.EXPIRE_NEVER);
       await until(() => Services.perms.getPermissionObject(principal, 'persistent-storage', true)?.expireType === Services.perms.EXPIRE_SESSION, 3000).catch(() => {});
       expect(Services.perms.getPermissionObject(principal, 'persistent-storage', true)?.expireType === Services.perms.EXPIRE_SESSION, 'kept on disk for a private tab');
       Services.perms.removeFromPrincipal(principal, 'persistent-storage');
       // S223, S036, S039: a private tab's notifications refused; not trimmed to disk; not moved to the sidebar.
       step = 'private tab';
       const tab = s.openPrivately('${SIGN_IN}/done?private-lows');
       try {
         await until(() => s.urlOf(tab).includes('private-lows'), 10000);
         let refused = false;
         const shown = s.takeQuestion(() => ({ remove() {} }), [tab.gtab.linkedBrowser, 'web-notifications', 'asks', 'web-notifications-notification-icon', { callback() {} }, [{ callback: () => (refused = true) }], {}]);
         expect(shown === null && refused, 'a private tab’s notifications asked for');
         expect(s.trimTab(tab) === false, 'a private tab hibernated to the page file');
         const sitesBefore = (await Mosaic.sidebar?.sites?.())?.length;
         s.moveTabToSidebar(tab);
         expect(s.tabs.has(tab.id), 'a private tab moved to the sidebar');
       } finally {
         if (s.tabs.has(tab.id)) s.askToClose([tab]);
       }
       // S215, S224, S216
       step = 'prefs';
       expect(!Services.prefs.getBoolPref('browser.uitour.enabled', true) && !Services.prefs.getBoolPref('intl.tsf.expose_url.allowed', true), 'UITour or the input services’ addresses on');
       const sumo = Services.scriptSecurityManager.createContentPrincipalFromOrigin('https://support.mozilla.org');
       expect(Services.perms.testExactPermissionFromPrincipal(sumo, 'remote-troubleshooting') === Services.perms.UNKNOWN_ACTION, 'support.mozilla.org can read the browser');
       const wordmark = await (await fetch('chrome://branding/content/about-wordmark.svg')).text();
       expect(wordmark.includes('viewBox="0 0 359 80"'), 'the wordmark isn’t Firefox’s size');
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       Tor.contexts.delete(box);
       Mosaic.sandboxes.live.delete(box);
       Tor.state = was.state;
       Tor.process = was.process;
       Tor.port = was.port;
     }`,
  ],
  [
    'saved sandboxes: a sandbox kept under a name is no longer one that ends (its tab marked with the name’s letter and colour, in history and the session again); its sign-ins stay with its last tab closed, and through what wipes sandboxes left from before; its site still opens as any does, in a normal tab; “Sandbox this tab”, on a tab of its site, lists it (with a new sandbox after it), and opens the page again in it; “Open sandboxed copy beside it” lists it too, and opens a copy in it beside the tab; not on another site’s tab; renamed; deleted, its tabs close, its sign-ins go and it’s for no site; saved from its tab, its name asked, for its page’s site; a private tab’s can’t be kept',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const boxes = Mosaic.sandboxes;
     const site = '127.0.0.1';
     const cookies = (id) => Services.cookies.getCookiesWithOriginAttributes(JSON.stringify({ userContextId: id })).filter((c) => c.name === 'pb-kept').length;
     const at = (url) => [...s.tabs.values()].filter((t) => s.urlOf(t) === url);
     const opened = [];
     const made = [];
     const had = boxes.kept().length;
     try {
       // A sandbox, signed in somewhere.
       const id = boxes.create().userContextId;
       const first = s.openTab('${SIGN_IN}/done?kept-first', { userContextId: id, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
       opened.push(first);
       await until(() => s.urlOf(first).includes('kept-first') && !first.gtab.hasAttribute('busy'), 8000);
       Services.cookies.add('example.com', '/', 'pb-kept', '1', true, false, false, Date.now() + 3600000, { userContextId: id }, Ci.nsICookie.SAMESITE_LAX, Ci.nsICookie.SCHEME_HTTPS);
       expect(cookies(id) === 1 && s.sandboxOf(first) && !s.keptOf(first), 'not a sandbox, signed in, to start with');
       expect(first.gtab.linkedBrowser.hasAttribute('disableglobalhistory'), 'a sandbox’s tab in history');
       // A private tab's can't be kept; nor one with no name.
       const priv = boxes.create({ isPrivate: true }).userContextId;
       expect(boxes.keep(priv, 'Private') === null && boxes.of(priv), 'a private tab’s sandbox kept');
       expect(boxes.keep(id, '   ') === null && boxes.of(id), 'kept with no name');
       // Kept.
       const sessionHad = s.snapshot().groups.length;
       const kept = boxes.keep(id, '  Work   stuff ');
       made.push(id);
       expect(kept && kept.name === 'Work stuff' && kept.userContextId === id && /^#/.test(kept.color), 'not kept under its name: ' + JSON.stringify(kept));
       expect(!boxes.of(id) && !boxes.isSandbox(id) && boxes.keptOf(id) && boxes.kept().length === had + 1, 'still a sandbox that ends');
       expect(boxes.ours(id, '') && boxes.ours(0, 'Mosaic Browser kept: x'), 'its container not kept from extensions');
       expect(!s.sandboxOf(first) && s.keptOf(first)?.name === 'Work stuff' && s.markOf(first)?.kept === true && s.markOf(first).color === kept.color, 'its tab not marked as its');
       expect(!first.gtab.linkedBrowser.hasAttribute('disableglobalhistory'), 'its tab still out of history');
       expect(s.snapshot().groups.length === sessionHad + 1, 'its tab left out of the session');
       s.sendState();
       const strip = s.shellView.frame.contentDocument;
       await until(() => [...strip.querySelectorAll('.tab .sandbox.kept')].some((el) => el.textContent.trim() === 'W'), 5000).catch(() => expect(false, 'its tab not marked with its name’s letter in the strip'));
       // Its last tab closed: it stays, signed in. And through what wipes those left from before.
       s.askToClose([first]);
       await until(() => !s.tabs.has(first.id), 5000);
       boxes.endUnused();
       await wait(800);
       expect(boxes.keptOf(id) && cookies(id) === 1, 'gone, or signed out, with its last tab closed');
       boxes.fromBefore({ ids: [id] });
       expect(boxes.keptOf(id) && cookies(id) === 1 && !boxes.former.has(id), 'wiped as one left from before');
       boxes.keptById = null;
       expect(boxes.keptOf(id)?.name === 'Work stuff', 'not read back from the containers');
       // For a site: that site still opens as any does.
       expect(!Sites.keptFor(site).length, 'for a site before it was said');
       Sites.addKeptSite(id, site);
       expect(Sites.keptFor(site).some((k) => k.userContextId === id) && Sites.keptSitesOf(id).includes(site) && Sites.keptSandboxes().find((k) => k.id === id)?.sites.includes(site), 'not for its site');
       const plain = s.newTopTab();
       opened.push(plain);
       const url = '${SIGN_IN}/login?kept-plain';
       s.load(plain, url);
       await until(() => s.urlOf(plain) === url && !plain.gtab.hasAttribute('busy'), 10000).catch(() => expect(false, 'the site not opened: ' + s.urlOf(plain)));
       expect(!plain.gtab.userContextId && !s.menu && at(url).length === 1, 'not opened as any site, in a normal tab');
       expect(Sites.sandboxRule(site) === null, 'a rule made for its site');
       // Its tab's menu: "Sandbox this tab" lists the site's saved ones, a new one after them.
       expect(s.keptForTab(plain).length === 1 && s.keptForTab(plain)[0].id === id && s.keptForTab(plain)[0].name === 'Work stuff', 'not offered for a tab on its site');
       const subject = { groupId: s.groupForTab(plain.id).id };
       const model = s.tabMenuModel(subject).sandbox;
       expect(model?.saved?.length === 1 && model.saved[0].name === 'Work stuff' && model.any && !model.kept && !model.in, 'its menu not told of them: ' + JSON.stringify(model));
       const item = (label) => [...s.menuView.frame.contentDocument.querySelectorAll('.item')].find((b) => b.textContent.includes(label));
       // (One of a line's list chosen as the user does: the pointer on the line, its list out, the one in it pressed.)
       const choose = async (line, name) => {
         const view = s.menuView.frame.contentWindow;
         const r = item(line).getBoundingClientRect();
         for (const type of ['mouseover', 'mouseenter', 'mousemove']) item(line).dispatchEvent(new view.MouseEvent(type, { bubbles: true, clientX: r.x + 30, clientY: r.y + 10 }));
         const one = await until(() => item(name), 5000).catch(() => null);
         expect(one, 'not listed under “' + line + '”: ' + name);
         one.click();
       };
       s.openTabMenu(subject, { x: 200, y: 30 });
       await until(() => s.menu?.kind === 'tab' && item('Sandbox this tab'), 5000).catch(() => expect(false, 'no “Sandbox this tab” in its menu'));
       expect(item('Sandbox this tab').querySelector('.chevron') && item('Manage saved sandboxes'), 'no list under “Sandbox this tab”, or nowhere to manage them');
       expect(item('Open sandboxed copy beside it')?.querySelector('.chevron'), 'no list under “Open sandboxed copy beside it”');
       // One chosen: the page again, in it.
       await choose('Sandbox this tab', 'Work stuff');
       const moved = await until(() => at(url).find((t) => t.gtab.userContextId === id), 10000).catch(() => null);
       expect(moved && !s.tabs.has(plain.id) && s.keptOf(moved)?.name === 'Work stuff', 'not opened again in the one chosen');
       if (moved) opened.push(moved);
       if (s.menu) s.closeMenu({ refocus: false });
       // A copy beside a tab of the site, in it: the tab stays as it is, the copy in a pane beside it.
       const again = s.newTopTab();
       opened.push(again);
       const second = '${SIGN_IN}/login?kept-beside';
       s.load(again, second);
       await until(() => s.urlOf(again) === second && !again.gtab.hasAttribute('busy'), 10000);
       s.openTabMenu({ groupId: s.groupForTab(again.id).id }, { x: 200, y: 30 });
       await until(() => s.menu?.kind === 'tab' && item('Open sandboxed copy beside it'), 5000);
       await choose('Open sandboxed copy beside it', 'Work stuff');
       const copy = await until(() => at(second).find((t) => t.gtab.userContextId === id), 10000).catch(() => null);
       expect(copy && s.tabs.has(again.id) && !again.gtab.userContextId && s.keptOf(copy)?.name === 'Work stuff', 'no copy in the one chosen, or the tab itself moved');
       if (copy) opened.push(copy);
       const split = s.groupForTab(again.id);
       expect(copy && split.layout.isSplit && split.layout.tabs().includes(copy.id) && split.layout.paneForTab(copy.id) !== split.layout.paneForTab(again.id), 'the copy not in a pane beside it');
       if (s.menu) s.closeMenu({ refocus: false });
       // A tab on another site: "Sandbox this tab" as it was.
       const other = s.newTopTab();
       opened.push(other);
       s.load(other, '${SIGN_IN}'.replace('127.0.0.1', 'localhost') + '/login?kept-other');
       await until(() => s.urlOf(other).includes('kept-other') && !other.gtab.hasAttribute('busy'), 10000).catch(() => expect(false, 'the other site not opened'));
       expect(!s.keptForTab(other).length && !s.tabMenuModel({ groupId: s.groupForTab(other.id).id }).sandbox.saved.length, 'offered on another site’s tab');
       s.openTabMenu({ groupId: s.groupForTab(other.id).id }, { x: 200, y: 30 });
       await until(() => s.menu?.kind === 'tab' && item('Sandbox this tab'), 5000);
       expect(!item('Sandbox this tab').querySelector('.chevron') && !item('Open sandboxed copy beside it').querySelector('.chevron'), 'a list under “Sandbox this tab” on another site’s tab');
       s.closeMenu({ refocus: false });
       // Renamed.
       expect(boxes.renameKept(id, 'Job')?.name === 'Job' && (!moved || s.keptOf(moved).name === 'Job'), 'not renamed');
       // Deleted: its tabs close, its sign-ins go, and it's for no site.
       expect(boxes.removeKept(id) === true, 'not deleted');
       await until(() => !moved || !s.tabs.has(moved.id), 5000).catch(() => expect(false, 'its tabs left open'));
       expect(!boxes.keptOf(id) && boxes.kept().length === had && cookies(id) === 0, 'not gone, or its sign-ins left');
       expect(!Sites.keptSitesOf(id).length && !Sites.keptFor(site).length, 'still for its site');
       expect(boxes.ended.has(id), 'not as an ended sandbox: what comes for it still taken in');
       // Saved from its tab's menu: its name asked; for its page's site.
       const boxId = boxes.create().userContextId;
       const boxed = s.openTab('${SIGN_IN}/login?kept-keep', { userContextId: boxId, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
       opened.push(boxed);
       await until(() => s.urlOf(boxed).includes('kept-keep') && !boxed.gtab.hasAttribute('busy'), 10000);
       expect(s.tabMenuModel({ groupId: s.groupForTab(boxed.id).id }).sandbox.in && !s.keptOf(boxed), 'not a sandbox’s tab to start with');
       const keeping = s.askToKeepSandbox(boxed);
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'kept-name', 5000).catch(() => expect(false, 'its name not asked'));
       s.runAskAction('save', JSON.stringify({ fields: { name: 'Second' } }));
       await keeping;
       made.push(boxId);
       expect(boxes.keptOf(boxId)?.name === 'Second' && Sites.keptSitesOf(boxId).includes(site) && s.keptOf(boxed)?.name === 'Second', 'not saved, for its page’s site');
       expect(Sites.sandboxRule(site) === null, 'a rule made for its site as it was saved');
       expect(boxes.removeKept(boxId) && !Sites.keptFor(site).length, 'the second not deleted');
     } finally {
       Sites.setSandboxRule(site, null);
       for (const id of made) if (boxes.keptOf(id)) boxes.removeKept(id);
       const tabs = opened.filter((tab) => tab && s.tabs.has(tab.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
  ],
  [
    'audit 2026-11-13, sandboxes and Tor: a save nothing was noted for (Firefox’s own Ctrl+S) is the private tab in front’s; nothing’s asked for in a sandbox that’s ended, its number wiped again next time; Tor’s answer is the last word on a Tor tab’s request, whatever another filter says after',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const sandboxes = Mosaic.sandboxes;
     const tor = Mosaic.tor;
     const proxies = Cc['@mozilla.org/network/protocol-proxy-service;1'].getService(Ci.nsIProtocolProxyService);
     const channelIn = (userContextId, address) => {
       const uri = Services.io.newURI(address);
       const principal = Services.scriptSecurityManager.createContentPrincipal(uri, { userContextId });
       return NetUtil.newChannel({ uri, loadingPrincipal: principal, securityFlags: Ci.nsILoadInfo.SEC_ALLOW_CROSS_ORIGIN_SEC_CONTEXT_IS_NULL, contentPolicyType: Ci.nsIContentPolicy.TYPE_OTHER });
     };
     const fetched = (userContextId) => new Promise((resolve) => NetUtil.asyncFetch(channelIn(userContextId, '${SIGN_IN}/'), (stream, status) => resolve(status)));
     const plain = s.newTopTab({ userContextId: 0 });
     const box = sandboxes.create({ isPrivate: true });
     const id = box.userContextId;
     const secret = s.newTopTab({ userContextId: id });
     const FAKE = 424242;
     const port = tor.port;
     const wasFiltering = tor.filtering;
     const direct = { applyFilter: (channel, proxy, callback) => callback.onProxyFilterResult(null) };
     let added = false;
     try {
       // A save with nothing noted: the tab in front's sandbox, or none.
       s.showTab(secret);
       await until(() => s.focusedTab() === secret && s.gBrowser.selectedTab === secret.gtab, 5000);
       expect(sandboxes.saveInFront() === id, 'a save from a private tab in front is no sandbox’s: ' + sandboxes.saveInFront());
       s.showTab(plain);
       await until(() => s.focusedTab() === plain && s.gBrowser.selectedTab === plain.gtab, 5000);
       expect(sandboxes.saveInFront() === 0, 'a save from a plain tab is a sandbox’s: ' + sandboxes.saveInFront());
       // Ended: nothing asked for in it; written down, to be wiped again.
       expect(Components.isSuccessCode(await fetched(id)), 'a private tab’s own request was stopped');
       s.askToClose([secret]);
       await until(() => sandboxes.ended.has(id), 10000);
       const status = await fetched(id);
       expect(status === Cr.NS_BINDING_ABORTED, 'a request in an ended sandbox went on: ' + status);
       expect(Components.isSuccessCode(await fetched(0)), 'a plain tab’s request was stopped');
       expect(sandboxes.saved().ids.includes(id), 'an ended sandbox isn’t written down for the next start: ' + JSON.stringify(sandboxes.saved().ids));
       await sandboxes.forgetDevices([id]);
       // Tor's filter after any other's: one registered later, saying "directly", doesn't have the last word.
       tor.filter(true);
       tor.contexts.add(FAKE);
       tor.port = port || 9150;
       proxies.registerChannelFilter(direct, 0);
       added = true;
       const through = await new Promise((resolve) => proxies.asyncResolve(channelIn(FAKE, 'https://example.com/'), 0, { onProxyAvailable: (request, channel, info) => resolve(info) }));
       expect(through?.type === 'socks' && through.host === '127.0.0.1' && through.port === tor.port, 'a later filter took a Tor tab’s request off Tor: ' + (through ? [through.type, through.host, through.port].join(' ') : 'directly'));
     } finally {
       if (added) proxies.unregisterChannelFilter(direct);
       tor.contexts.delete(FAKE);
       tor.port = port;
       if (!wasFiltering && !tor.contexts.size) tor.filter(false);
       for (const t of [secret, plain]) if (s.tabs.has(t.id)) s.askToClose([t]);
     }`,
  ],
  [
    'medium: sandboxes: a site’s download folder and spelling language set from a sandbox are put back as it ends (one new removed, one from before restored), and put back after a crash from what was written down',
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const prefs = Cc['@mozilla.org/content-pref/service;1'].getService(Ci.nsIContentPrefService2);
     const ctx = Cu.createLoadContext();
     const get = (site, name) => new Promise((resolve) => { let v = null; prefs.getByDomainAndName(site, name, ctx, { handleResult: (r) => (v = r.value), handleCompletion: () => resolve(v), handleError: () => resolve(v) }); });
     const put = (site, name, value) => new Promise((resolve) => { const cb = { handleCompletion: resolve, handleError: () => {} }; if (value === null) prefs.removeByDomainAndName(site, name, ctx, cb); else prefs.set(site, name, value, ctx, cb); });
     const sandbox = 990002;
     const fresh = 'prefs-new.example.org';
     const known = 'prefs-known.example.org';
     const crashed = 'prefs-crash.example.org';
     const channel = (host) => ({ URI: Services.io.newURI('https://' + host + '/'), loadInfo: { externalContentPolicyType: Ci.nsIContentPolicy.TYPE_DOCUMENT } });
     await put(known, 'spellcheck.lang', 'fr');
     await until(() => Sandboxes.tracesRead, 10000);
     Sandboxes.live.set(sandbox, { userContextId: sandbox, number: 98, private: true });
     try {
     Sandboxes.noteSite(sandbox, channel(fresh));
     Sandboxes.noteSite(sandbox, channel(known));
     await Sandboxes.sitePrefsDone;
     await put(fresh, 'browser.download.lastDir', 'C:/private-folder');
     await put(known, 'spellcheck.lang', 'de');
     // (Noted as Firefox tells of each, which is a moment after it's set.)
     await until(() => Sandboxes.sitePrefs.get(fresh)?.changed && Sandboxes.sitePrefs.get(known)?.changed, 4000).catch(() => expect(false, 'not noted as set from the sandbox'));
     await Sandboxes.tracesWritten;
     const saved = (await IOUtils.readJSON(PathUtils.join(PathUtils.profileDir, 'mosaic-sandboxes.json')).catch(() => null))?.prefs ?? {};
     expect(saved[fresh] && saved[known]?.['spellcheck.lang'] === 'fr', 'not written down for after a crash: ' + JSON.stringify(saved));
     Sandboxes.live.delete(sandbox);
     Sandboxes.sitePrefsEnded(sandbox);
     await Sandboxes.sitePrefsDone;
     expect((await get(fresh, 'browser.download.lastDir')) === null, 'the private tab’s download folder was kept for the site');
     expect((await get(known, 'spellcheck.lang')) === 'fr', 'the site’s language from before wasn’t put back');
     expect(!Sandboxes.sitePrefs.has(fresh) && !Sandboxes.sitePrefs.has(known), 'still noted after it ended');
     // (As if the last run crashed: put back as the browser starts.)
     await put(crashed, 'spellcheck.lang', 'it');
     Sandboxes.fromBefore({ ids: [], hsts: {}, prefs: { [crashed]: { 'spellcheck.lang': null } } });
     await Sandboxes.sitePrefsDone;
     expect((await get(crashed, 'spellcheck.lang')) === null, 'not put back after a crash');
     } finally {
     Sandboxes.live.delete(sandbox);
     Sandboxes.sitePrefs.delete(fresh);
     Sandboxes.sitePrefs.delete(known);
     Sandboxes.sitePrefs.delete(crashed);
     Sandboxes.save();
     await put(fresh, 'browser.download.lastDir', null);
     await put(known, 'spellcheck.lang', null);
     await put(crashed, 'spellcheck.lang', null);
     }`,
  ],
  [
    'medium: sandboxes: a download still coming as its private sandbox ends is still treated as the sandbox’s (not kept in downloads.json; extensions not allowed in private tabs still kept out)',
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     const { DownloadIntegration } = ChromeUtils.importESModule('resource://gre/modules/DownloadIntegration.sys.mjs');
     const id = 990003;
     Sandboxes.live.set(id, { userContextId: id, number: 97, private: true, tor: false });
     try {
     Sandboxes.endUnused();
     await until(() => !Sandboxes.live.has(id), 15000);
     expect(!Sandboxes.isSandbox(id), 'still open');
     expect(Sandboxes.wasSandbox(id) && Sandboxes.was(id)?.private, 'forgotten as it ended: ' + JSON.stringify(Sandboxes.was(id)));
     const download = { source: { userContextId: id, isPrivate: false, url: 'https://example.com/file.bin' }, target: { path: 'C:/nowhere/file.bin' }, succeeded: false, stopped: false, hasPartialData: true };
     expect(!DownloadIntegration.shouldPersistDownload(download), 'kept in downloads.json after its sandbox ended');
     expect(!Extensions.allows('nobody@smoke.test', Sandboxes.was(id)), 'an extension not allowed in private tabs would see it');
     expect(!Sandboxes.wasSandbox(0) && !Sandboxes.wasSandbox(990099), 'a normal tab’s taken for a sandbox’s');
     } finally {
     Sandboxes.live.delete(id);
     Sandboxes.ended.delete(id);
     Sandboxes.save();
     }`,
  ],
  [
    'medium: sandboxes: nothing’s written over the saved sandboxes while mosaic.json hasn’t been read yet',
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const id = 990004;
     const before = JSON.stringify(Store.instance.getState('sandboxes'));
     Store.instance.unread = true;
     try {
     Sandboxes.live.set(id, { userContextId: id, number: 96, private: false });
     Sandboxes.save();
     expect(JSON.stringify(Store.instance.getState('sandboxes')) === before, 'written over before mosaic.json was read');
     } finally {
     Store.instance.unread = false;
     Sandboxes.live.delete(id);
     Sandboxes.save();
     }
     expect(!(Store.instance.getState('sandboxes')?.ids ?? []).includes(id), 'not written again once read');`,
  ],
  [
    "medium: sandboxes: the sites a private tab must forget (HSTS) are noted in mosaic-sandboxes.json, not mosaic.json (only its id there), and the file goes once there's nothing left to undo",
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const path = PathUtils.join(PathUtils.profileDir, 'mosaic-sandboxes.json');
     const sandbox = 990002;
     const record = { site: 'https://traces-check.example.org', attributes: { partitionKey: '' } };
     await until(() => Sandboxes.tracesRead, 10000);
     Sandboxes.live.set(sandbox, { userContextId: sandbox, number: 98, private: true });
     try {
       Sandboxes.hsts.set(sandbox, new Map([['traces-check', record]]));
       Sandboxes.save();
       await Sandboxes.tracesWritten;
       const traces = await IOUtils.readJSON(path);
       expect(traces.hsts?.[sandbox]?.[0]?.site === record.site, 'not in the traces file: ' + JSON.stringify(traces));
       const state = Store.instance.getState('sandboxes');
       expect(!JSON.stringify(state).includes('traces-check'), 'a private tab’s site in mosaic.json: ' + JSON.stringify(state));
       expect(state?.ids?.includes(sandbox), 'its id not in mosaic.json: ' + JSON.stringify(state));
       Sandboxes.hsts.delete(sandbox);
       Sandboxes.save();
       await Sandboxes.tracesWritten;
       const left = await IOUtils.readUTF8(path).catch(() => '');
       expect(!left.includes('traces-check'), 'still in the traces file once forgotten');
       const others = [...Sandboxes.hsts.values()].some((m) => m.size) || [...Sandboxes.sitePrefs.values()].some((e) => e.changed && e.before);
       if (!others) expect(!(await IOUtils.exists(path)), 'traces file left with nothing to undo');
     } finally {
       Sandboxes.live.delete(sandbox);
       Sandboxes.hsts.delete(sandbox);
       Sandboxes.save();
       await Sandboxes.tracesWritten;
     }`,
  ],
  [
    "medium: sandboxes: a site pref saved from before the crash, read after a sandbox has loaded the site again, is what's put back (not what the crash left)",
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const site = 'adopt-check.example.org';
     const entry = { users: new Set([990003]), before: { 'browser.download.lastDir': '/leftover', 'spellcheck.lang': null }, changed: false };
     Sandboxes.sitePrefs.set(site, entry);
     try {
       Sandboxes.fromBefore({ prefs: { [site]: { 'browser.download.lastDir': null, 'spellcheck.lang': null } } });
       await Sandboxes.sitePrefsDone;
       const now = Sandboxes.sitePrefs.get(site);
       expect(now === entry, 'entry replaced or dropped');
       expect(now.changed && now.before['browser.download.lastDir'] === null, 'saved value not taken: ' + JSON.stringify(now.before));
     } finally {
       Sandboxes.sitePrefs.delete(site);
       Sandboxes.save();
       await Sandboxes.tracesWritten;
     }`,
  ],
  [
    'a Firefox private window (as -private-window opens one) is private in ours too: our new tab page, a magnet link refused; secure DNS set elsewhere (about:preferences) to a provider Settings doesn’t know isn’t shown as one of ours',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const prefs = Services.prefs;
     const hash = '9a'.repeat(20);
     let win = null;
     try {
       win = window.OpenBrowserWindow({ private: true });
       const shell = await until(() => [...Mosaic.shells].find((x) => x.window === win && x.shown), 20000).catch(() => expect(false, 'not a window of ours'));
       expect(shell.private, 'not private');
       const first = await until(() => shell.focusedTab(), 10000);
       await until(() => shell.isNewTabPage(first), 10000).catch(() => expect(false, 'not our new tab page: ' + shell.urlOf(first)));
       const told = shell.offerTorrent(first.gtab.linkedBrowser, { magnet: 'magnet:?xt=urn:btih:' + hash + '&dn=pb-real-private', from: '' });
       await until(() => shell.menu?.kind === 'ask' && shell.menu.about === 'torrent', 5000).catch(() => expect(false, 'not told: ' + shell.menu?.about));
       shell.closeMenu({ refocus: false });
       await told;
       expect(!Torrents.instance.torrents.has(hash) && !Torrents.instance.choosing.has(hash), 'added from a private window');
     } finally {
       if (win && !win.closed) win.close();
       window.focus();
     }
     const before = { mode: prefs.prefHasUserValue('network.trr.mode') ? prefs.getIntPref('network.trr.mode') : null, uri: prefs.prefHasUserValue('network.trr.uri') ? prefs.getStringPref('network.trr.uri') : null };
     try {
       prefs.setIntPref('network.trr.mode', 2);
       prefs.setStringPref('network.trr.uri', 'https://firefox.dns.nextdns.io/');
       const state = await Mosaic.settings.state(s);
       expect(state.privacy.secureDns === 'custom', 'another provider shown as ' + state.privacy.secureDns);
     } finally {
       if (before.mode === null) prefs.clearUserPref('network.trr.mode');
       else prefs.setIntPref('network.trr.mode', before.mode);
       if (before.uri === null) prefs.clearUserPref('network.trr.uri');
       else prefs.setStringPref('network.trr.uri', before.uri);
     }`,
  ],
  [
    "audit: a private window's tab from an extension starts in its sandbox",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const before = new Set(Mosaic.shells);
     let p = null;
     try {
     s.openKindWindow('private');
     await until(() => (p = [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.kind === 'private')), 20000);
     const gtab = p.gBrowser.addTab('' + '` +
      SIGN_IN +
      `' + '/done?from-extension', { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
     expect(gtab.userContextId && gtab.userContextId === p.windowSandbox, 'opened outside the window’s sandbox: ' + gtab.userContextId);
     await wait(300);
     expect(gtab.isConnected, 'swapped for another tab after all');
     } finally {
     if (p && Mosaic.shells.has(p)) p.window.close();
     }`,
  ],
  [
    "audit: a Firefox private window opens our new tab page, as a private tab's",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     let w = null;
     try {
     w = s.window.OpenBrowserWindow({ private: true });
     const p = await until(() => w.pbShell && w.pbShell.shown && w.pbShell, 20000);
     await w.delayedStartupPromise;
     const tab = p.newTopTab();
     await until(() => tab.page, 15000);
     expect(Mosaic.isPage(p.urlOf(tab), Mosaic.NEW_TAB_URL), 'not our new tab page: ' + p.urlOf(tab));
     const view = await tab.page.answer('home:get', []);
     expect(view && view.privately && view.privately.kind === 'private', 'not a private tab’s page: ' + JSON.stringify(view && view.privately));
     } finally {
     if (w) w.close();
     }`,
  ],
  [
    "audit: low: sandboxes: a site's https-only noted by two sandboxes is forgotten only once both have ended",
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const sss = Cc['@mozilla.org/ssservice;1'].getService(Ci.nsISiteSecurityService);
     const site = 'https://hsts-shared.pb-test';
     const uri = Services.io.newURI(site);
     const attributes = {};
     const key = site + ' ' + JSON.stringify(attributes);
     try {
     sss.processHeader(uri, 'max-age=10000', attributes);
     expect(sss.isSecureURI(uri, attributes), 'https only not set up');
     Sandboxes.hsts.set(990020, new Map([[key, { site, attributes }]]));
     Sandboxes.hsts.set(990021, new Map([[key, { site, attributes }]]));
     Sandboxes.forgetSiteSecurity(990020);
     expect(sss.isSecureURI(uri, attributes), 'forgotten while another sandbox that noted it is open');
     Sandboxes.forgetSiteSecurity(990021);
     expect(!sss.isSecureURI(uri, attributes), 'not forgotten once both ended');
     } finally {
     Sandboxes.hsts.delete(990020);
     Sandboxes.hsts.delete(990021);
     sss.resetState(uri, attributes);
     Sandboxes.save();
     }`,
  ],
  [
    'sandboxes: a private tab’s cookies are the session’s (its answers’, made so before Firefox keeps them, and its page’s own), in memory only; the user’s own tabs’ cookies of the site stay as they were, with no cookie permission for it (Firefox keeps that for every container, and as it quits wipes the site and the domains above it: the user’s Google sign-in went so)',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const page = '` +
      SIGN_IN +
      `/pb-session-cookies';
     const names = ['pbAge', 'pbDate', 'pbGone', 'pbScript'];
     const of = (attrs) => Services.cookies.getCookiesFromHost('127.0.0.1', attrs).filter((c) => names.includes(c.name));
     const listed = (cookies) => cookies.map((c) => c.name + (c.isSession ? '' : ' (lasting)')).sort().join();
     const principal = (attrs) => Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI(page), attrs);
     let boxed = null;
     let plain = null;
     let box = 0;
     try {
       for (const c of of({})) Services.cookies.remove(c.host, c.name, c.path, c.originAttributes);
       box = Mosaic.sandboxes.create({ isPrivate: true }).userContextId;
       boxed = s.openTab(page, { userContextId: box });
       await until(() => boxed.gtab.linkedBrowser.contentTitle.startsWith('cookies:'), 15000).catch(() => expect(false, 'the private tab’s page not loaded: ' + boxed.gtab.linkedBrowser.contentTitle));
       await until(() => listed(of({ userContextId: box })) === 'pbAge,pbDate,pbScript', 5000).catch(() => expect(false, 'the private tab’s cookies: ' + listed(of({ userContextId: box }))));
       expect(Services.perms.testPermissionFromPrincipal(principal({}), 'cookie') === Services.perms.UNKNOWN_ACTION, 'a cookie permission for the site, for every container');
       plain = s.openTab(page);
       await until(() => plain.gtab.linkedBrowser.contentTitle.startsWith('cookies:'), 15000).catch(() => expect(false, 'the everyday tab’s page not loaded: ' + plain.gtab.linkedBrowser.contentTitle));
       await until(() => listed(of({})) === 'pbAge (lasting),pbDate (lasting),pbScript (lasting)', 5000).catch(() => expect(false, 'the everyday tab’s cookies: ' + listed(of({}))));
       expect(listed(of({ userContextId: box })) === 'pbAge,pbDate,pbScript', 'the private tab’s cookies, after: ' + listed(of({ userContextId: box })));
     } finally {
       for (const tab of [boxed, plain]) if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
       Mosaic.sandboxes.endUnused();
       for (const c of of({})) Services.cookies.remove(c.host, c.name, c.path, c.originAttributes);
     }`,
  ],
  [
    'audit: a screenshot saved from a sandbox’s tab is that sandbox’s download, and nothing else is for it: not a download made elsewhere while it’s saved, not another sandbox’s screenshot saved at the same time, not one made after',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { ScreenshotsUtils } = ChromeUtils.importESModule('moz-src:///browser/components/screenshots/ScreenshotsUtils.sys.mjs');
     const { Downloads } = ChromeUtils.importESModule('resource://gre/modules/Downloads.sys.mjs');
     const page = '${SIGN_IN}/article';
     const METHOD = 'screenshots.browser.component.last-saved-method';
     const hadMethod = Services.prefs.prefHasUserValue(METHOD);
     // (A download made, not started: what it's made with is what's looked at.)
     const elsewhere = () => Downloads.createDownload({ source: { url: '${SIGN_IN}/done?saved-elsewhere' }, target: PathUtils.join(PathUtils.tempDir, 'pb-saved-elsewhere.txt') });
     const boxes = [Mosaic.sandboxes.create({ isPrivate: true }).userContextId, Mosaic.sandboxes.create({ isPrivate: true }).userContextId];
     const shots = boxes.map((box) => URL.createObjectURL(new Blob(['a screenshot, sandbox ' + box], { type: 'image/png' })));
     const list = await Downloads.getList(Downloads.ALL);
     const theirs = async () => (await list.getAll()).filter((d) => shots.includes(d.source.url));
     const tabs = [];
     try {
       for (const box of boxes) tabs.push(s.openTab(page, { userContextId: box }));
       await until(() => tabs.every((tab) => s.urlOf(tab) === page && !tab.gtab.hasAttribute('busy')), 15000).catch(() => expect(false, 'the sandboxes’ pages not loaded'));
       // Both saved at once, as Firefox saves one from its preview; a download made elsewhere as they start.
       const saving = tabs.map((tab, i) => ScreenshotsUtils.downloadScreenshot('pb shot ' + i, shots[i], tab.gtab.linkedBrowser, 'PreviewDownload'));
       const meanwhile = await elsewhere();
       expect(!meanwhile.source.userContextId, 'a download made while a sandbox’s screenshot was being saved, taken for that sandbox’s: ' + meanwhile.source.userContextId);
       // (What Firefox notes of the save, once it's made, asks the page's picker, which these tabs never had: not what's checked.)
       await Promise.allSettled(saving);
       const made = await theirs();
       const of = (i) => made.find((d) => d.source.url === shots[i]);
       expect(of(0)?.succeeded && of(1)?.succeeded, 'a sandbox’s screenshot not saved: ' + made.map((d) => d.succeeded + ' ' + (d.error?.message ?? '')).join(' | '));
       expect(of(0).source.userContextId === boxes[0] && of(1).source.userContextId === boxes[1], 'each screenshot not its own sandbox’s download: ' + of(0).source.userContextId + ', ' + of(1).source.userContextId + ' for ' + boxes);
       const after = await elsewhere();
       expect(!after.source.userContextId, 'a download made after them, taken for a sandbox’s: ' + after.source.userContextId);
     } finally {
       for (const d of await theirs()) {
         await list.remove(d);
         await d.finalize(true).catch(() => {});
         await IOUtils.remove(d.target.path, { ignoreAbsent: true }).catch(() => {});
       }
       for (const url of shots) URL.revokeObjectURL(url);
       if (!hadMethod) Services.prefs.clearUserPref(METHOD);
       for (const tab of tabs) if (s.tabs.has(tab.id)) s.askToClose([tab]);
       Mosaic.sandboxes.endUnused();
     }`,
  ],
];
