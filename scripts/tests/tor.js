/**
 * @file
 * The checks of Tor: Tor tabs and windows, onion sites, circuits. Run by
 * scripts/test.js (its header has how), in the order scripts/tests/index.js
 * lists the files; each is [title, body] or [title, body, { content }].
 */
module.exports = [
  [
    'Tor: the + button’s menu, the strip’s and a link’s offer private tabs with Tor; one is a private sandbox of its own whose every request goes to Tor (its SOCKS port here, names looked up by Tor), no other tab’s; a page asked for waits for Tor; a saved split keeps it a Tor tab; Tor stops with the last of them',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { COLORS } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { pageMenuItems, stripMenuItems, newTabMenuItems } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/context-menu.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const tor = Mosaic.tor;
     const ids = (items) => items.map((i) => i.id);
     expect(ids(newTabMenuItems()).join() === 'new-tab,new-private-tab,new-tor-tab,new-sandbox-tab', 'the + button’s menu: ' + ids(newTabMenuItems()).join());
     expect(ids(stripMenuItems({ maximized: false })).includes('new-tor-tab'), 'the strip’s menu doesn’t offer it');
     const params = (linkURL) => ({ isEditable: false, linkURL, srcURL: '', mediaType: 'none', selectionText: '', editFlags: {}, dictionarySuggestions: [], mediaFlags: {} });
     const linkIds = ids(pageMenuItems(params('https://example.org/'), {}));
     expect(linkIds.includes('open-link-private') && linkIds.includes('open-link-tor'), 'a link’s menu doesn’t offer them');
     // The + button right-clicked: its menu; a Tor tab from it.
     const ui = s.shellView.frame.contentDocument;
     const plus = ui.getElementById('new-tab');
     const r = plus.getBoundingClientRect();
     plus.dispatchEvent(new ui.defaultView.MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
     await until(() => s.menu?.kind === 'new-tab');
     s.runNewTabAction('new-tor-tab');
     await until(() => s.sandboxOf(s.focusedTab())?.tor);
     const tab = s.focusedTab();
     const id = tab.gtab.userContextId;
     expect(s.sandboxOf(tab).color === COLORS.tor && s.sandboxOf(tab).private && s.isNewTabPage(tab), 'not a private sandbox of its own, in Tor’s colour');
     expect(tor.isTor(id) && (tor.process || tor.info().status === 'starting' || tor.info().status === 'ready'), 'Tor didn’t start: ' + JSON.stringify(tor.info()));
     // Its requests to Tor’s SOCKS port on this computer, the site’s name for Tor to look up; another tab’s not.
     const proxyFor = (userContextId) => new Promise((resolve) => {
       const uri = Services.io.newURI('https://example.com/');
       const principal = Services.scriptSecurityManager.createContentPrincipal(uri, { userContextId });
       const channel = NetUtil.newChannel({ uri, loadingPrincipal: principal, securityFlags: Ci.nsILoadInfo.SEC_ALLOW_CROSS_ORIGIN_SEC_CONTEXT_IS_NULL, contentPolicyType: Ci.nsIContentPolicy.TYPE_OTHER });
       const proxies = Cc['@mozilla.org/network/protocol-proxy-service;1'].getService(Ci.nsIProtocolProxyService);
       proxies.asyncResolve(channel, 0, { onProxyAvailable: (request, ch, info) => resolve(info) });
     });
     // (Its port is the one Tor itself says it opened, a moment after it
     // starts, not one picked ahead for it: until then its requests are
     // stopped, towards port 9 where nothing is, never sent directly.)
     const early = await proxyFor(id);
     expect(early?.type === 'socks' && early.host === '127.0.0.1' && (early.port === 9 || (tor.port && early.port === tor.port)), 'before Tor said its port, not stopped: ' + (early ? [early.type, early.host, early.port].join(' ') : 'direct'));
     await until(() => tor.port, 20000).catch(() => expect(false, 'Tor never said which port it opened: ' + JSON.stringify(tor.info())));
     const through = await proxyFor(id);
     expect(through?.type === 'socks' && through.host === '127.0.0.1' && through.port === tor.port && (through.flags & Ci.nsIProxyInfo.TRANSPARENT_PROXY_RESOLVES_HOST), 'not through Tor: ' + (through ? [through.type, through.host, through.port, through.flags].join(' ') : 'direct'));
     const other = await proxyFor(0);
     expect(!other || other.type !== 'socks' || other.port !== tor.port, 'another tab’s through Tor too');
     // No names looked up ahead of links while there's a Tor tab (that'd be here, not through Tor).
     expect(Services.prefs.getBoolPref('network.dns.disablePrefetch', false), 'names still looked up ahead of links');
     // Until Tor’s connected, a page asked for waits.
     if (tor.info().status !== 'ready') {
       s.load(tab, 'https://example.com/?tor');
       expect(tab.torWaiting === 'https://example.com/?tor' && s.isNewTabPage(tab), 'it didn’t wait for Tor');
     }
     // Saved in a split, and opened again: a Tor tab still.
     const group = s.groupForTab(tab.id);
     s.split('row');
     await until(() => group.layout.panes().length === 2);
     const described = s.describeSplit(group);
     expect(described.panes.flatMap((p) => p.tabs).some((t) => t.tor && t.private && t.sandbox), 'not saved as a Tor tab');
     Mosaic.home.saveSplit(described);
     const saved = Mosaic.home.splits()[0];
     expect(saved.panes.flatMap((p) => p.tabs).some((t) => t.tor), 'the saved split forgot it');
     const home = s.newTopTab();
     s.openSavedSplit(home.id, Mosaic.home.findSplit(saved.id));
     await until(() => s.activeGroup()?.layout.isSplit && s.activeGroup() !== group);
     const reopened = s.activeGroup();
     expect(reopened.layout.tabs().some((t) => tor.isTor(s.tabs.get(t)?.gtab.userContextId)), 'opened again, it isn’t a Tor tab');
     Mosaic.home.removeSplit?.(saved.id);
     // All closed: Tor set to stop a little later (here, at once); what's
     // left of its tabs never goes out directly; names looked up ahead again.
     s.askToCloseGroup(reopened.id);
     s.askToCloseGroup(group.id);
     await until(() => !tor.contexts.size, 5000);
     expect(tor.stopTimer, 'Tor not set to stop with the last of its tabs');
     const after = await proxyFor(id);
     expect(after?.type === 'socks' && after.port !== tor.port, 'an ended Tor tab’s request goes out: ' + (after ? [after.type, after.host, after.port].join(' ') : 'directly'));
     expect(!Services.prefs.prefHasUserValue('network.dns.disablePrefetch'), 'names not looked up ahead again (as they were)');
     tor.stop();
     await until(() => tor.info().status === 'off' && !tor.process, 10000);`,
  ],
  [
    'Tor: tor.exe runs confined: a restricted token at low integrity (Confine.sys.mjs), its own folder the one it writes (labelled low, granted its own SID, not another profile’s), the browser still reaching its SOCKS port',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Confine } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Confine.sys.mjs');
     const { ctypes } = ChromeUtils.importESModule('resource://gre/modules/ctypes.sys.mjs');
     const tor = Mosaic.tor;
     tor.start();
     try {
     await until(() => tor.process?.pid, 15000).catch(() => expect(false, 'Tor didn’t start: ' + JSON.stringify(tor.info())));
     expect(tor.confined === true, 'not started confined: ' + tor.notConfinedBecause);
     // Its token, seen from here: restricted, low integrity.
     const kernel32 = ctypes.open('kernel32.dll');
     const advapi32 = ctypes.open('advapi32.dll');
     const HANDLE = ctypes.voidptr_t;
     const OpenProcess = kernel32.declare('OpenProcess', ctypes.winapi_abi, HANDLE, ctypes.uint32_t, ctypes.int, ctypes.uint32_t);
     const CloseHandle = kernel32.declare('CloseHandle', ctypes.winapi_abi, ctypes.int, HANDLE);
     const OpenProcessToken = advapi32.declare('OpenProcessToken', ctypes.winapi_abi, ctypes.int, HANDLE, ctypes.uint32_t, HANDLE.ptr);
     const IsTokenRestricted = advapi32.declare('IsTokenRestricted', ctypes.winapi_abi, ctypes.int, HANDLE);
     const GetTokenInformation = advapi32.declare('GetTokenInformation', ctypes.winapi_abi, ctypes.int, HANDLE, ctypes.int, ctypes.voidptr_t, ctypes.uint32_t, ctypes.uint32_t.ptr);
     const GetSidSubAuthorityCount = advapi32.declare('GetSidSubAuthorityCount', ctypes.winapi_abi, ctypes.uint8_t.ptr, ctypes.voidptr_t);
     const GetSidSubAuthority = advapi32.declare('GetSidSubAuthority', ctypes.winapi_abi, ctypes.uint32_t.ptr, ctypes.voidptr_t, ctypes.uint32_t);
     const proc = OpenProcess(0x1000, 0, tor.process.pid);
     expect(!proc.isNull(), 'its process not opened: ' + ctypes.winLastError);
     const token = HANDLE();
     expect(OpenProcessToken(proc, 0x0008, token.address()), 'its token not opened: ' + ctypes.winLastError);
     expect(IsTokenRestricted(token), 'its token isn’t restricted');
     const buffer = ctypes.uint8_t.array(256)();
     const got = ctypes.uint32_t();
     expect(GetTokenInformation(token, 25, buffer.address(), 256, got.address()), 'its integrity unread');
     const sid = ctypes.cast(buffer.address(), ctypes.voidptr_t.ptr).contents;
     const level = GetSidSubAuthority(sid, GetSidSubAuthorityCount(sid).contents - 1).contents;
     expect(level === 0x1000, 'its integrity isn’t low: 0x' + level.toString(16));
     CloseHandle(token);
     CloseHandle(proc);
     // Its SOCKS port reached from the browser.
     const sts = Cc['@mozilla.org/network/socket-transport-service;1'].getService(Ci.nsISocketTransportService);
     const reached = async () => {
       const transport = sts.createTransport([], '127.0.0.1', tor.port, null, null);
       const result = await new Promise((resolve) => {
         const timer = setTimeout(() => resolve(false), 3000);
         transport.setEventSink({ onTransportStatus: (t, status) => status === Ci.nsISocketTransport.STATUS_CONNECTED_TO && (clearTimeout(timer), resolve(true)) }, Services.tm.mainThread);
         transport.openOutputStream(0, 0, 0);
       });
       transport.close(0);
       return result;
     };
     await until(reached, 20000).catch(() => expect(false, 'its SOCKS port not reached'));
     // It wrote in its own folder (its lock), which is labelled low and granted its SID.
     const { data } = tor.files();
     const lock = data.clone();
     lock.append('lock');
     await until(() => lock.exists(), 10000).catch(() => expect(false, 'it wrote nothing in its folder'));
     expect(Confine.sidFor('tor') !== Confine.sidFor('transmission') && /^S-1-9(-\\d+){5}$/.test(Confine.sidFor('tor')), 'its SID: ' + Confine.sidFor('tor'));
     expect(tor.process && tor.info().status !== 'failed', 'it ended: ' + JSON.stringify(tor.info()));
     if (Services.env.get('PB_TOR_ONLINE')) await until(() => tor.info().status === 'ready', 120000).catch(() => expect(false, 'confined, it didn’t connect: ' + JSON.stringify(tor.info())));
     } finally {
     tor.stop();
     await until(() => tor.info().status === 'off' && !tor.process, 10000).catch(() => {});
     }`,
  ],
  [
    'onion sites: typed bare, over http, and shown as onion sites; from a tab without Tor, in a new private tab with Tor (typed, or from the error page a link to one leads to, the tab going back); a new Tor circuit asks Tor by another name',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { normalizeInput } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/url.sys.mjs');
     const { securityOf } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const tor = Mosaic.tor;
     const ONION = '2gzyxa5ihm7nsggfxnu52rck2vv4rvmdlkiu3zzui5du4xyclen53wid.onion';
     expect(normalizeInput(ONION).url === 'http://' + ONION && normalizeInput('https://' + ONION).url === 'https://' + ONION + '/', 'typed: ' + normalizeInput(ONION).url);
     expect(securityOf('http://' + ONION + '/') === 'onion' && securityOf('http://example.com/') === 'insecure', 'not shown as an onion site');
     // Typed in a tab without Tor: a new private tab with Tor, the site once Tor’s connected.
     const plain = s.newTopTab();
     s.navigate(ONION, plain);
     await until(() => s.sandboxOf(s.focusedTab())?.tor);
     const first = s.focusedTab();
     expect(first !== plain && (first.torWaiting === 'http://' + ONION || /onion/.test(s.urlOf(first))), 'not opened in a Tor tab');
     // A link to one in a tab without Tor: the error page offers it with Tor; its button opens it so, and the tab goes back.
     s.showTab(plain);
     s.load(plain, 'https://example.com/');
     await until(() => /example/.test(s.urlOf(plain)) && !plain.gtab.hasAttribute('busy'));
     plain.gtab.linkedBrowser.fixupAndLoadURIString('http://' + ONION + '/', { triggeringPrincipal: Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI('https://example.com/'), {}) });
     const doc = () => plain.gtab.linkedBrowser.contentDocument;
     await until(() => doc()?.body?.classList.contains('onion'), 15000);
     doc().getElementById('retry').click();
     await until(() => s.focusedTab() !== plain && s.focusedTab() !== first && s.sandboxOf(s.focusedTab())?.tor);
     await until(() => {
       try {
         return plain.gtab.linkedBrowser.currentURI.spec === 'https://example.com/';
       } catch {
         return false;
       }
     });
     // A new circuit: the tab’s requests ask Tor by another name.
     const nameFor = (userContextId) => new Promise((resolve) => {
       const uri = Services.io.newURI('https://example.com/');
       const principal = Services.scriptSecurityManager.createContentPrincipal(uri, { userContextId });
       const channel = NetUtil.newChannel({ uri, loadingPrincipal: principal, securityFlags: Ci.nsILoadInfo.SEC_ALLOW_CROSS_ORIGIN_SEC_CONTEXT_IS_NULL, contentPolicyType: Ci.nsIContentPolicy.TYPE_OTHER });
       const proxies = Cc['@mozilla.org/network/protocol-proxy-service;1'].getService(Ci.nsIProtocolProxyService);
       proxies.asyncResolve(channel, 0, { onProxyAvailable: (request, ch, info) => resolve(info?.username) });
     });
     const id = first.gtab.userContextId;
     const before = await nameFor(id);
     s.newTorCircuit(first);
     const after = await nameFor(id);
     expect(before && after && before !== after, 'the same name to Tor: ' + before + ' ' + after);
     for (const t of [...s.tabs.values()].filter((t) => tor.isTor(t.gtab.userContextId))) s.askToClose([t]);
     s.askToClose([plain]);
     await until(() => !tor.contexts.size, 5000);
     tor.stop();
     await until(() => tor.info().status === 'off' && !tor.process, 10000);`,
  ],
  [
    "medium: Tor: a Safe Browsing look-up goes through Tor (its own circuit) while there's a Tor tab; list updates and look-ups with none don't",
    `const { Tor } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Tor.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const make = (url) => { const c = NetUtil.newChannel({ uri: url, loadUsingSystemPrincipal: true }); c.loadInfo.originAttributes = { firstPartyDomain: 'safebrowsing.86868755-6b82-4842-b301-72671a0db32e.mozilla' }; return c; };
     const lookup = make(Services.prefs.getStringPref('browser.safebrowsing.provider.google5.gethashURL') + '&hashPrefixes=AAAAAA%3D%3D');
     const update = make(Services.prefs.getStringPref('browser.safebrowsing.provider.google5.updateURL') + '&names=se');
     const result = (channel) => new Promise((resolve) => Tor.applyFilter(channel, null, { onProxyFilterResult: resolve }));
     const fake = 990077;
     const had = Tor.contexts.has(fake);
     const was = { state: Tor.state, port: Tor.port };
     try {
     expect(Tor.isSafeBrowsingLookup(lookup), 'a look-up not recognised');
     expect(!Tor.isSafeBrowsingLookup(update), 'a list update taken for a look-up');
     // (As if Tor were connected: until it is, look-ups go as they would.)
     Tor.state = { ...was.state, status: 'ready' };
     Tor.port ||= 9;
     if (!Tor.contexts.size) expect((await result(lookup)) === null, 'a look-up went through Tor with no Tor tab');
     Tor.contexts.add(fake);
     const through = await result(lookup);
     expect(through?.type === 'socks' && through.host === '127.0.0.1' && /^mosaic-safebrowsing-[0-9]+$/.test(through.username), 'a look-up not sent through Tor: ' + (through ? through.type + ' ' + through.host + ' ' + through.username : 'direct'));
     expect((await result(update)) === null, 'a list update sent through Tor');
     } finally {
     if (!had) Tor.contexts.delete(fake);
     Tor.state = was.state;
     Tor.port = was.port;
     }`,
  ],
  [
    "Tor: a Tor tab's page is translated only with files already here (each step of a pivot, and the translator's own), else nothing is downloaded and a notice says why; a normal tab's goes on as Firefox's",
    `const { Tor } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Tor.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const { TranslationsParent } = ChromeUtils.importESModule('resource://gre/actors/TranslationsParent.sys.mjs');
     const { TranslationsUtils } = ChromeUtils.importESModule('chrome://global/content/translations/TranslationsUtils.mjs');
     const { RemoteSettings } = ChromeUtils.importESModule('resource://services-settings/remote-settings.sys.mjs');
     Tor.guardTranslations();
     const models = RemoteSettings(TranslationsUtils.translationsModelsCollectionName);
     const wasm = RemoteSettings(TranslationsUtils.translationsWasmCollectionName);
     const was = { records: TranslationsParent.getRecordsForTranslatingToAndFromPair, versions: TranslationsParent.getMaxSupportedVersionRecords, models: models.attachments.isDownloaded, wasm: wasm.attachments.isDownloaded };
     const record = (from, to, fileType) => ({ id: from + to + fileType, sourceLanguage: from, targetLanguage: to, fileType });
     const all = ['fr', 'de'].flatMap((l) => ['model', 'lex', 'vocab'].flatMap((t) => [record(l, 'en', t), record('en', l, t)]));
     let here = new Set(all.map((r) => r.id));
     let engineHere = true;
     const fake = 990078;
     const had = Tor.ever.has(fake);
     try {
       TranslationsParent.getRecordsForTranslatingToAndFromPair = async (a, b) => new Set(all.filter((r) => [a, b, 'en'].includes(r.sourceLanguage) && [a, b, 'en'].includes(r.targetLanguage)));
       TranslationsParent.getMaxSupportedVersionRecords = async (client, ...rest) => (client === wasm ? [{ id: 'engine', name: 'bergamot-translator' }] : was.versions.call(TranslationsParent, client, ...rest));
       models.attachments.isDownloaded = async (r) => here.has(r.id);
       wasm.attachments.isDownloaded = async () => engineHere;
       expect(await Tor.translationFilesHere({ sourceLanguage: 'fr', targetLanguage: 'en' }), 'French to English, every file here, not taken as here');
       expect(await Tor.translationFilesHere({ sourceLanguage: 'fr', targetLanguage: 'de' }), 'French to German (by English), every file here, not taken as here');
       here.delete('endelex');
       expect(!(await Tor.translationFilesHere({ sourceLanguage: 'fr', targetLanguage: 'de' })), 'the pivot’s second step missing a file, taken as here');
       expect(await Tor.translationFilesHere({ sourceLanguage: 'fr', targetLanguage: 'en' }), 'a file another direction needs taken as this one’s');
       engineHere = false;
       expect(!(await Tor.translationFilesHere({ sourceLanguage: 'fr', targetLanguage: 'en' })), 'the translator itself missing, taken as here');
       engineHere = true;
       expect(!(await Tor.translationFilesHere({ sourceLanguage: 'xx', targetLanguage: 'en' })), 'a language with no files at all taken as here');
       // Firefox's own translate, as a Tor tab's actor would call it: refused,
       // with a word in that window; with the files here, it goes on (into
       // Firefox's, which this stand-in actor isn't enough for).
       Tor.ever.add(fake);
       let noted = null;
       const as = (userContextId) => {
         const a = Object.create(TranslationsParent.prototype);
         const context = { parent: null, originAttributes: { userContextId }, embedderElement: { documentGlobal: { pbShell: { showNotice: (text) => (noted = text) } } } };
         context.top = context;
         Object.defineProperty(a, 'browsingContext', { value: context });
         return a;
       };
       here.delete('frenmodel');
       const refused = await TranslationsParent.prototype.translate.call(as(fake), { sourceLanguage: 'fr', targetLanguage: 'en' }, false).then((v) => ({ v }), (e) => ({ e }));
       expect(!refused.e && refused.v === undefined, 'refused, but it went on into Firefox’s: ' + (refused.e && refused.e.message));
       expect(noted === L10n.t('prompts-translate-tor') && !noted.startsWith('prompts-'), 'no notice, or the wrong one: ' + noted);
       noted = null;
       here.add('frenmodel');
       const allowed = await TranslationsParent.prototype.translate.call(as(fake), { sourceLanguage: 'fr', targetLanguage: 'en' }, false).then((v) => ({ v }), (e) => ({ e }));
       expect(noted === null && allowed.e, 'with the files here, it didn’t go on into Firefox’s: ' + noted);
       noted = null;
       here.delete('frenmodel');
       const normal = await TranslationsParent.prototype.translate.call(as(0), { sourceLanguage: 'fr', targetLanguage: 'en' }, false).then((v) => ({ v }), (e) => ({ e }));
       expect(noted === null && normal.e, 'a normal tab’s translation held back: ' + noted);
     } finally {
       if (!had) Tor.ever.delete(fake);
       TranslationsParent.getRecordsForTranslatingToAndFromPair = was.records;
       TranslationsParent.getMaxSupportedVersionRecords = was.versions;
       models.attachments.isDownloaded = was.models;
       wasm.attachments.isDownloaded = was.wasm;
     }`,
  ],
  [
    'audit 2026-11-11, Tor (S212, S213, S061, S202, Q1): no certificate check with Mozilla, no captive-portal or connectivity checks and no source maps while there’s a Tor tab (held, locked, put back after); with a proxy setup script, Tor doesn’t start and a Tor tab’s requests stop before the script sees them; links from other apps in the everyday container',
    `const { Tor } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Tor.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     expect(!Services.prefs.getBoolPref('security.certerrors.mitm.priming.enabled', true) && !Services.prefs.getBoolPref('security.certerrors.mitm.auto_enable_enterprise_roots', true), 'Firefox’s certificate check with Mozilla still on');
     expect(Services.prefs.getBoolPref('browser.link.force_default_user_context_id_for_external_opens', false), 'links from other apps go in the container Firefox guesses');
     const HELD = ['network.captive-portal-service.enabled', 'network.connectivity-service.enabled', 'devtools.source-map.client-service.enabled'];
     const fake = 990079;
     const was = { state: Tor.state, scripted: Tor.scripted, process: Tor.process, proxyScript: Tor.proxyScript, type: Services.prefs.prefHasUserValue('network.proxy.type') ? Services.prefs.getIntPref('network.proxy.type') : null };
     const holding = Boolean(Tor.prefsWere);
     const defaultsWere = HELD.map((name) => Services.prefs.getDefaultBranch('').getBoolPref(name, false));
     try {
       if (!holding) {
         Services.prefs.setBoolPref('devtools.source-map.client-service.enabled', true);
         Tor.holdPrefs(true);
       }
       expect(HELD.every((name) => !Services.prefs.getBoolPref(name, true) && Services.prefs.prefIsLocked(name)), 'on while there’s a Tor tab: ' + HELD.filter((name) => Services.prefs.getBoolPref(name, true) || !Services.prefs.prefIsLocked(name)).join(', '));
       if (!holding) {
         Tor.holdPrefs(false);
         expect(HELD.every((name) => !Services.prefs.prefIsLocked(name)), 'still locked once there’s none');
         expect(Services.prefs.getBoolPref('devtools.source-map.client-service.enabled', false), 'the user’s own value not back');
         expect(HELD.every((name, i) => Services.prefs.getDefaultBranch('').getBoolPref(name, false) === defaultsWere[i]), 'not back as they were: ' + HELD.map((name) => Services.prefs.getDefaultBranch('').getBoolPref(name, false)));
       }
       // A proxy setup script: in Firefox's own settings (2), WPAD (4); none.
       Services.prefs.setIntPref('network.proxy.type', 2);
       expect(Tor.proxyScript(), 'a proxy setup script in Firefox’s settings not seen');
       Services.prefs.setIntPref('network.proxy.type', 4);
       expect(Tor.proxyScript(), 'WPAD not seen');
       Services.prefs.setIntPref('network.proxy.type', 0);
       expect(!Tor.proxyScript(), 'no proxy taken for a script');
       // With one: Tor fails, saying why, and doesn't start.
       Tor.process = null;
       Tor.scripted = false;
       Tor.proxyScript = () => true;
       Tor.checkProxy();
       expect(Tor.scripted && Tor.state.status === 'failed' && Tor.state.problem === L10n.t('prompts-tor-proxy-script') && !Tor.state.problem.startsWith('prompts-'), 'not said: ' + JSON.stringify(Tor.state));
       await Tor.start();
       expect(!Tor.process && Tor.state.status === 'failed', 'Tor started with a proxy script in use');
       // ...and a Tor tab's requests stop as they open (before the script's asked); others don't.
       Tor.ever.add(fake);
       const make = (userContextId) => {
         const channel = NetUtil.newChannel({ uri: 'https://proxy-script-check.example/', loadUsingSystemPrincipal: true });
         channel.loadInfo.originAttributes = { userContextId };
         return channel;
       };
       const torChannel = make(fake);
       Tor.observe(torChannel, 'http-on-opening-request');
       expect(torChannel.status === Cr.NS_ERROR_PROXY_CONNECTION_REFUSED, 'a Tor tab’s request not stopped: ' + torChannel.status);
       const plain = make(0);
       Tor.observe(plain, 'http-on-opening-request');
       expect(plain.status === Cr.NS_OK, 'an everyday request stopped');
     } finally {
       Tor.ever.delete(fake);
       Tor.proxyScript = was.proxyScript;
       Tor.scripted = was.scripted;
       Tor.process = was.process;
       Tor.state = was.state;
       if (was.type === null) Services.prefs.clearUserPref('network.proxy.type');
       else Services.prefs.setIntPref('network.proxy.type', was.type);
       if (!holding) Services.prefs.clearUserPref('devtools.source-map.client-service.enabled');
     }`,
  ],
  [
    'medium: Tor tab: a link to another app is turned down, not asked',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const tab = s.focusedTab();
     const tor = Mosaic.tor;
     const real = tor.isTor;
     const bag = Cc['@mozilla.org/hash-property-bag;1'].createInstance(Ci.nsIWritablePropertyBag);
     bag.setProperty('granted', true);
     let done = false;
     tor.isTor = () => true;
     try {
     const taken = s.askToOpen(tab, { outArgs: bag, handler: { type: 'zoommtg' }, principal: null, canPersistPermission: true }, () => (done = true));
     expect(taken && done, 'not answered');
     expect(bag.getProperty('granted') === false, 'granted');
     expect(!tab.asks.some((a) => a.app), 'asked anyway');
     } finally {
     tor.isTor = real;
     tab.asks = tab.asks.filter((a) => !a.app);
     s.hideFullscreenNotice();
     }`,
  ],
  [
    "medium: Tor tabs: a link to another app opens none, even where Firefox would open it without asking (mailto: with a click); a plain tab's still does",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { nsContentDispatchChooser } = ChromeUtils.importESModule('resource://gre/modules/ContentDispatchChooser.sys.mjs');
     const tor = Mosaic.tor;
     s.runNewTabAction('new-tor-tab');
     await until(() => s.sandboxOf(s.focusedTab())?.tor);
     const tab = s.focusedTab();
     const id = tab.gtab.userContextId;
     try {
     const launched = [];
     const handler = (name) => ({ type: 'mailto', hasDefaultHandler: true, preferredApplicationHandler: null, alwaysAskBeforeHandling: false, preferredAction: Ci.nsIHandlerInfo.useSystemDefault, launchWithURI() { launched.push(name); } });
     const uri = Services.io.newURI('mailto:someone@example.com');
     const page = Services.io.newURI('https://example.com/');
     const chooser = new nsContentDispatchChooser();
     await chooser.handleURI(handler('tor'), uri, Services.scriptSecurityManager.createContentPrincipal(page, { userContextId: id }), tab.gtab.linkedBrowser.browsingContext, false, true);
     await chooser.handleURI(handler('tor-ctx'), uri, Services.scriptSecurityManager.createContentPrincipal(page, {}), tab.gtab.linkedBrowser.browsingContext, false, true);
     const plain = Services.prefs.getBoolPref('network.protocol-handler.external.mailto', false);
     if (plain) await chooser.handleURI(handler('plain'), uri, Services.scriptSecurityManager.createContentPrincipal(page, {}), null, false, true);
     expect(launched.join() === (plain ? 'plain' : ''), 'opened from a Tor tab, or not from a plain one: ' + launched.join());
     } finally {
     s.askToClose([tab]);
     await until(() => !tor.contexts.size, 5000);
     tor.stop();
     await until(() => tor.info().status === 'off' && !tor.process, 10000);
     }`,
  ],
  [
    "medium: Tor: Safe Browsing's look-ups go through Tor only once it's connected, never to a dead port before (which would put them off for every tab)",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const tor = Mosaic.tor;
     s.runNewTabAction('new-tor-tab');
     await until(() => s.sandboxOf(s.focusedTab())?.tor);
     const tab = s.focusedTab();
     const was = tor.state;
     try {
     const pref = Services.prefs.getChildList('browser.safebrowsing.provider.').find((p) => p.endsWith('.gethashURL') && Services.prefs.getStringPref(p, ''));
     expect(pref, 'no Safe Browsing gethashURL');
     const channel = NetUtil.newChannel({ uri: Services.prefs.getStringPref(pref).split('?')[0] + '?check', loadUsingSystemPrincipal: true });
     channel.loadInfo.originAttributes = { firstPartyDomain: 'safebrowsing.86868755-6b82-4842-b301-72671a0db32e.mozilla' };
     const proxyOf = (status) => {
     tor.state = { ...was, status };
     let got;
     tor.applyFilter(channel, null, { onProxyFilterResult: (p) => { got = p; } });
     return got;
     };
     const starting = proxyOf('starting');
     const ready = proxyOf('ready');
     tor.state = was;
     expect(!starting, 'sent towards Tor before it was connected: ' + (starting ? starting.type + ' ' + starting.port : ''));
     expect(!tor.port || (ready && ready.type === 'socks' && ready.port === tor.port), 'not through Tor once connected: ' + (ready ? ready.type + ' ' + ready.port : 'direct'));
     } finally {
     tor.state = was;
     s.askToClose([tab]);
     await until(() => !tor.contexts.size, 5000);
     tor.stop();
     await until(() => tor.info().status === 'off' && !tor.process, 10000);
     }`,
  ],
  [
    'Tor stopped while it’s still being started is stopped: its program, once there is one, ended, not left running unseen',
    `const { Tor } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Tor.sys.mjs');
     expect(Tor.info().status === 'off' && !Tor.process && !Tor.contexts.size, 'Tor is running already: ' + Tor.info().status);
     try {
     Tor.start();
     expect(Tor.info().status === 'starting' && !Tor.process, 'not still being started: ' + Tor.info().status);
     Tor.stop();
     await until(() => Tor.info().status === 'off', 20000).catch(() => expect(false, 'not off: ' + JSON.stringify(Tor.info())));
     // (Its program came a moment after it was said to be off, and stayed.)
     await wait(3000);
     expect(!Tor.process && Tor.info().status === 'off', 'its program is running: ' + JSON.stringify(Tor.info()));
     } finally {
     Tor.stop();
     await until(() => Tor.info().status === 'off' && !Tor.process, 10000);
     }`,
  ],
  [
    "audit: tor: a bootstrap line's tag is kept with its phase",
    `const { Tor } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Tor.sys.mjs');
     const was = { ...Tor.state };
     expect(was.status === 'off', 'Tor is running already: ' + was.status);
     try {
     Tor.heard('Nov 07 12:00:00.000 [notice] Bootstrapped 14% (handshake): Handshaking with a relay');
     expect(Tor.state.tag === 'handshake' && Tor.state.progress === 14, 'the tag wasn’t kept: ' + JSON.stringify(Tor.state));
     } finally {
     Tor.set(was);
     }`,
  ],
];
