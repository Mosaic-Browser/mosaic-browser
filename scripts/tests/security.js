/**
 * @file
 * The checks of protections on the web: safe browsing, HTTPS-only, secure DNS,
 * certificates, protected content, the tracker purge, local network
 * protections, Referer and Global Privacy Control. Run by scripts/test.js (its
 * header has how), in the order scripts/tests/index.js lists the files; each
 * is [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'a site known for phishing is stopped, with the warning page',
    // (A made-up one on the lists, as the lists have them: no live phishing
    // site is ever loaded, and the lists needn't have come.)
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const sb = Mosaic.safeBrowsing;
     const host = 'pb-phish.test';
     const before = s.urlOf(s.focusedTab());
     sb.sites.set(host, 'phishing');
     try {
       s.navigate('https://' + host + '/');
       await until(() => s.focusedTab().failedThreat === 'phishing', 10000);
       expect(s.securityOfTab(s.focusedTab()) === 'dangerous', 'not shown as dangerous');
       s.leaveWarning(s.focusedTab(), 'back');
       await until(() => s.urlOf(s.focusedTab()) === before, 10000);
     } finally {
       sb.sites.delete(host);
     }`,
  ],
  [
    "Google Safe Browsing: on, its lists only through our proxy; a page Firefox's Safe Browsing stops gets our warning page, Google credited only for Google's lists, its words hedged; going on passes the site for the session alone; turned off, nothing checked or fetched",
    // (Firefox's own test pages, on its built-in lists, for a page stopped:
    // Google's lists come only from Google. Turned on first: Marionette has
    // Firefox's Safe Browsing off, as its default.)
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { SafeBrowsing } = ChromeUtils.importESModule('resource://gre/modules/SafeBrowsing.sys.mjs');
     const lm = Cc['@mozilla.org/url-classifier/listmanager;1'].getService(Ci.nsIUrlListManager);
     const SKIPPED = 'urlclassifier.skipHostnames';
     const trap = 'https://www.itisatrap.org/firefox/its-a-trap.html';
     const tab = s.newTopTab();
     const doc = () => tab.gtab.linkedBrowser.contentDocument;
     const text = (id) => doc()?.getElementById(id)?.textContent ?? '';
     const visible = (id) => Boolean(doc()?.getElementById(id)?.getClientRects().length);
     const warned = (source) => until(() => s.urlOf(tab).includes('/blocked.html?') && new URL(s.urlOf(tab)).searchParams.get('source') === source && doc()?.readyState === 'complete' && text('title'), 15000);
     const passed = async () => {
       await wait(500);
       await until(() => !tab.gtab.linkedBrowser.webProgress?.isLoadingDocument, 20000);
       await wait(1500);
       const shown = tab.gtab.linkedBrowser.documentURI?.spec ?? '';
       expect(!s.urlOf(tab).includes('/blocked.html') && !shown.startsWith('about:blocked'), 'stopped: ' + s.urlOf(tab) + ' ' + shown);
     };
     try {
       await Mosaic.settings.set(s, 'googleSafeBrowsing', true);
       expect((await Mosaic.settings.state(s)).privacy.googleSafeBrowsing === true, 'not on');
       const update = await until(() => lm.getUpdateUrl('goog-phish-proto'), 15000).catch(() => '');
       const gethash = lm.getGethashUrl('goog-phish-proto');
       expect(update.endsWith('/v5/hashLists:batchGet?') && gethash.endsWith('/v5/hashes:search?') && !(update + gethash).includes('googleapis'), 'not through the proxy: ' + update + ' ' + gethash);
       // Each list asked for by a name Google gives an API key like ours
       // (one it doesn't fails the whole update): the compiled code's name
       // for each table, as Firefox asks.
       const utils = Cc['@mozilla.org/url-classifier/utils;1'].getService(Ci.nsIUrlClassifierUtils);
       const tables = Object.entries(lm.wrappedJSObject.tablesData).filter(([, t]) => t.updateUrl === update).map(([name]) => name);
       const asked = Object.fromEntries(tables.map((name) => [name, utils.makeUpdateRequestV5([name], ['']).match(/names=([^&]+)/)?.[1] ?? null]));
       expect(['se-4b', 'mw-4b', 'uws-4b'].every((n) => Object.values(asked).includes(n)) && Object.values(asked).every((n) => ['se-4b', 'mw-4b', 'uws-4b', 'pha-4b', 'gc-32b'].includes(n)), 'lists asked for: ' + JSON.stringify(asked));
       await until(() => SafeBrowsing.features.filter((f) => ['phishing', 'malware', 'downloads'].includes(f.name)).every((f) => f.enabled && f.update), 5000).catch(() => expect(false, 'not all of it on'));
       // Stopped by Firefox's Safe Browsing: our page, Google not credited.
       s.load(tab, trap);
       await warned('browser').catch(() => expect(false, 'no warning page: ' + s.urlOf(tab)));
       expect(tab.failedThreat === 'phishing' && !visible('advisory') && text('summary').startsWith('The browser’s built-in list flags itisatrap.org'), 'says: ' + text('summary'));
       // Google's: hedged, credited, its advisory opened.
       const page = s.urlOf(tab).split('?')[0];
       s.load(tab, page + '?' + new URLSearchParams({ url: trap, threat: 'phishing', source: 'google' }));
       await warned('google');
       expect(text('title') === 'Suspected phishing site ahead' && text('summary').startsWith('Google Safe Browsing flags itisatrap.org as a likely phishing site') && visible('advisory') && text('advisory') === 'Advisory provided by Google', 'Google’s: ' + text('title') + ' / ' + text('summary') + ' / ' + text('advisory'));
       const open = s.openFromPage;
       let opened = null;
       s.openFromPage = (from, url, where) => (opened = { from, url, where });
       try {
         doc().getElementById('advisory-link').click();
         await until(() => opened, 3000);
       } finally {
         s.openFromPage = open;
       }
       expect(opened.from === tab && opened.url === 'https://developers.google.com/safe-browsing/v4/advisory' && opened.where === 'foreground', 'the advisory: ' + JSON.stringify(opened.url));
       s.load(tab, page + '?' + new URLSearchParams({ url: trap, threat: 'unwanted', source: 'google' }));
       await until(() => text('title') === 'This site may try to install unwanted software', 10000).catch(() => expect(false, 'unwanted software: ' + text('title')));
       // Gone on to: not stopped again, for this session alone (never kept
       // in the profile).
       s.leaveWarning(tab, 'proceed');
       await passed();
       expect(Services.prefs.getCharPref(SKIPPED, '').split(',').includes('www.itisatrap.org') && !Services.prefs.prefHasUserValue(SKIPPED), 'not passed for the session: ' + Services.prefs.getCharPref(SKIPPED, ''));
       s.load(tab, trap + '?again');
       await passed();
       Services.prefs.getDefaultBranch('').setCharPref(SKIPPED, '');
       Mosaic.safeBrowsing.allowed.get('0')?.delete('www.itisatrap.org');
       // Turned off: not checked, its lists not fetched.
       await Mosaic.settings.set(s, 'googleSafeBrowsing', false);
       expect((await Mosaic.settings.state(s)).privacy.googleSafeBrowsing === false, 'not off');
       await until(() => SafeBrowsing.features.filter((f) => ['phishing', 'malware', 'downloads'].includes(f.name)).every((f) => !f.enabled && !f.update), 5000).catch(() => expect(false, 'still on in Firefox'));
       s.load(tab, trap + '?off');
       await passed();
     } finally {
       for (const pref of ['browser.safebrowsing.phishing.enabled', 'browser.safebrowsing.malware.enabled', 'browser.safebrowsing.downloads.enabled']) Services.prefs.clearUserPref(pref);
       Services.prefs.getDefaultBranch('').setCharPref(SKIPPED, '');
       Mosaic.safeBrowsing.allowed.get('0')?.delete('www.itisatrap.org');
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'settings for Firefox, as ours have them (not Firefox’s own): downloads not in Windows’ recent files, PDFs’ scripts off, extensions only from the profile and the browser, no plain http tried in the background, safe TLS renegotiation, no more than an origin sent to another site, no form history, no weather, region look-up, system add-on updates, push service or AI link previews, protected content (DRM) and its downloads off, and no Browser Console command line or remote debugging; Safe Browsing, the pop-up blocker, tracking protection and translations on (as set before Marionette set its own)',
    `const defaults = Services.prefs.getDefaultBranch('');
     // (Marionette sets its own defaults over ours for some, Safe Browsing's
     // and the pop-up blocker's among them: what they were before it did.)
     const { RecommendedPreferences } = ChromeUtils.importESModule('chrome://remote/content/shared/RecommendedPreferences.sys.mjs');
     const want = {
       'browser.safebrowsing.malware.enabled': true,
       'browser.safebrowsing.phishing.enabled': true,
       'browser.safebrowsing.downloads.enabled': true,
       'dom.disable_open_during_load': true,
       'privacy.trackingprotection.enabled': true,
       'browser.translations.enable': true,
       'browser.download.manager.addToRecentDocs': false,
       'pdfjs.enableScripting': false,
       'extensions.enabledScopes': 5,
       'dom.security.https_only_mode_send_http_background_request': false,
       'security.ssl.require_safe_negotiation': true,
       'network.http.referer.disallowCrossSiteRelaxingDefault.top_navigation': true,
       'browser.formfill.enable': false,
       'browser.newtabpage.activity-stream.feeds.weatherfeed': false,
       'browser.newtabpage.activity-stream.showWeather': false,
       'browser.region.update.enabled': false,
       'browser.region.network.url': '',
       'extensions.systemAddon.update.enabled': false,
       'dom.push.enabled': false,
       'dom.push.connection.enabled': false,
       'browser.ml.linkPreview.enabled': false,
       'media.eme.enabled': false,
       'media.gmp-widevinecdm.enabled': false,
       'media.gmp-gmpopenh264.enabled': false,
       'media.gmp-manager.updateEnabled': false,
       'devtools.chrome.enabled': false,
       'devtools.debugger.remote-enabled': false,
     };
     const read = (name) => RecommendedPreferences.alteredPrefs.has(name) ? RecommendedPreferences.alteredPrefs.get(name) : ({ [Ci.nsIPrefBranch.PREF_BOOL]: () => defaults.getBoolPref(name), [Ci.nsIPrefBranch.PREF_INT]: () => defaults.getIntPref(name), [Ci.nsIPrefBranch.PREF_STRING]: () => defaults.getStringPref(name) })[defaults.getPrefType(name)]?.();
     expect(RecommendedPreferences.alteredPrefs.has('browser.safebrowsing.malware.enabled'), 'Marionette’s own defaults not found (this check would read them)');
     const wrong = Object.entries(want).filter(([name, value]) => read(name) !== value).map(([name, value]) => name + ' is ' + read(name) + ', not ' + value);
     expect(!wrong.length, wrong.join('; '));
     expect(typeof window.PushManager === 'undefined' || !Services.prefs.getBoolPref('dom.push.enabled'), 'the push service is there');`,
  ],
  [
    'protected content (DRM): off, a page asking for it (Widevine) asks in our prompt (not Firefox’s bar); "Not now" leaves it off, asked again as the page loads again; allowed, it’s turned on; on, it’s Widevine, OpenH264 and their updates, Settings saying so; Settings turns it off',
    `const { Drm } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Drm.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const prefs = ['media.eme.enabled', 'media.gmp-widevinecdm.enabled', 'media.gmp-gmpopenh264.enabled', 'media.gmp-manager.updateEnabled'];
     const url = '` + SIGN_IN + `/drm';
     const asked = () => s.menu?.kind === 'ask' && s.menu.about === 'drm';
     const press = (label) => [...s.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     expect(!Drm.enabled(), 'on as it starts');
     const tab = s.newTopTab();
     // (Allowed in the prompt, it's turned on as Drm.set would: not here, where
     // Widevine would be downloaded from Google as the page loads again.)
     const set = Drm.set;
     const turnedOn = [];
     Drm.set = (on) => turnedOn.push(on);
     try {
       s.load(tab, url);
       await until(asked, 10000).catch(() => expect(false, 'not asked: ' + (s.menu?.about ?? 'nothing') + ', the page says ' + tab.gtab.linkedBrowser.contentTitle));
       expect(/127[.]0[.]0[.]1/.test(s.menuView.frame.contentDocument.querySelector('.dialog-title').textContent), 'it asks: ' + s.menuView.frame.contentDocument.querySelector('.dialog-title').textContent);
       press('Not now');
       await wait(300);
       expect(!turnedOn.length && !Drm.enabled() && prefs.every((p) => !Services.prefs.getBoolPref(p)), 'on, though not allowed');
       s.reloadTab(tab);
       await until(asked, 10000).catch(() => expect(false, 'not asked again as it loads again'));
       press('Allow protected content');
       await until(() => turnedOn.length, 3000).catch(() => expect(false, 'not turned on, allowed'));
       expect(turnedOn.join() === 'true', 'turned: ' + turnedOn.join());
       Drm.set = set;
       if (asked()) s.closeMenu({ refocus: false });
       Drm.set(true);
       expect(Drm.enabled() && prefs.every((p) => Services.prefs.getBoolPref(p)), 'not all of it on: ' + prefs.map((p) => p + ' ' + Services.prefs.getBoolPref(p)).join(', '));
       expect(await Mosaic.settings.state(s).then((state) => state.privacy.protectedContent), 'Settings say it’s off');
       Mosaic.settings.set(s, 'protectedContent', false);
       expect(!Drm.enabled() && prefs.every((p) => !Services.prefs.getBoolPref(p)), 'Settings didn’t turn it off');
     } finally {
       Drm.set = set;
       for (const p of prefs) Services.prefs.clearUserPref(p);
       if (asked()) s.closeMenu({ refocus: false });
       s.askToClose([tab]);
     }`,
  ],
  [
    'settings: secure DNS with a provider falls back to the computer’s DNS unless strict; its name looked up at its own plain address where that’s known (never at another provider’s), and as Firefox would otherwise',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const prefs = Services.prefs;
     const before = prefs.getIntPref('network.trr.mode');
     try {
       Mosaic.settings.set(s, 'secureDns', 'cloudflare');
       expect(prefs.getIntPref('network.trr.mode') === 2 && prefs.getStringPref('network.trr.uri').includes('cloudflare'), 'not Cloudflare, falling back: ' + prefs.getIntPref('network.trr.mode'));
       expect(prefs.getStringPref('network.trr.bootstrapAddr', 'unset') === '', 'another provider’s address kept for Cloudflare: ' + prefs.getStringPref('network.trr.bootstrapAddr', 'unset'));
       Mosaic.settings.set(s, 'dnsStrict', true);
       expect(prefs.getIntPref('network.trr.mode') === 3, 'not strict');
       const state = await Mosaic.settings.state(s);
       expect(state.privacy.secureDns === 'cloudflare' && state.privacy.dnsStrict === true, 'the page would show it wrong: ' + JSON.stringify(state.privacy));
       Mosaic.settings.set(s, 'secureDns', 'off');
       expect(prefs.getIntPref('network.trr.mode') === 5, 'not off');
     } finally {
       Mosaic.settings.set(s, 'secureDns', 'quad9');
       expect(prefs.getStringPref('network.trr.bootstrapAddr', '') === '9.9.9.9', 'Quad9’s own address not used for Quad9');
       Mosaic.settings.set(s, 'secureDns', 'cloudflare-security');
       expect(prefs.getStringPref('network.trr.bootstrapAddr', '') === '1.1.1.2', 'the default’s own address not used for it');
       for (const name of ['network.trr.mode', 'network.trr.uri', 'network.trr.custom_uri', 'network.trr.bootstrapAddr']) prefs.clearUserPref(name);
     }
     expect(prefs.getIntPref('network.trr.mode') === before && prefs.getStringPref('network.trr.uri') === 'https://security.cloudflare-dns.com/dns-query' && prefs.getStringPref('network.trr.bootstrapAddr') === '1.1.1.2', 'the default not Cloudflare Security: ' + prefs.getIntPref('network.trr.mode'));`,
  ],
  [
    'audit 2026-11-11, unconfirmed lows, settings (S013, S014): Quad9’s own address not kept for another provider chosen elsewhere (about:config); a security level shown as in force only while its settings are',
    `const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const P = Services.prefs;
     const PREFS = ['network.trr.uri', 'network.trr.custom_uri', 'network.trr.mode', 'network.trr.bootstrapAddr', 'dom.security.https_only_mode', 'privacy.fingerprintingProtection', 'privacy.fingerprintingProtection.overrides', 'privacy.baselineFingerprintingProtection', 'privacy.fingerprintingProtection.pbmode', 'browser.safebrowsing.phishing.enabled', 'browser.safebrowsing.malware.enabled', 'browser.safebrowsing.downloads.enabled'];
     const read = (p) => (!P.prefHasUserValue(p) ? null : P.getPrefType(p) === P.PREF_INT ? ['int', P.getIntPref(p)] : P.getPrefType(p) === P.PREF_BOOL ? ['bool', P.getBoolPref(p)] : ['string', P.getStringPref(p)]);
     const write = (p, v) => (!v ? P.clearUserPref(p) : v[0] === 'int' ? P.setIntPref(p, v[1]) : v[0] === 'bool' ? P.setBoolPref(p, v[1]) : P.setStringPref(p, v[1]));
     const kept = Object.fromEntries(PREFS.map((p) => [p, read(p)]));
     const levelKept = Store.instance.getSetting('securityLevel', null);
     const shieldsKept = Store.instance.getSetting('shieldsEnabled', true) !== false;
     const listsKept = Store.instance.getSetting('shieldsListsOn', null);
     try {
       // S013
       P.setStringPref('network.trr.uri', 'https://dns.quad9.net/dns-query');
       expect(P.getStringPref('network.trr.bootstrapAddr', '') === '9.9.9.9', 'Quad9’s address not in force for Quad9');
       P.setStringPref('network.trr.uri', 'https://mozilla.cloudflare-dns.com/dns-query');
       expect(P.prefHasUserValue('network.trr.bootstrapAddr') && P.getStringPref('network.trr.bootstrapAddr') === '', 'Quad9’s address kept for another provider: ' + P.getStringPref('network.trr.bootstrapAddr', ''));
       // S014
       expect(Settings.applySecurityLevel('balanced'), 'not a level');
       expect((await Settings.state()).privacy.securityLevel === 'balanced', 'the level chosen not shown: ' + (await Settings.state()).privacy.securityLevel);
       P.setBoolPref('dom.security.https_only_mode', false);
       expect((await Settings.state()).privacy.securityLevel === null, 'a level shown as in force, one of its settings turned off: ' + (await Settings.state()).privacy.securityLevel);
       P.setBoolPref('dom.security.https_only_mode', true);
       expect((await Settings.state()).privacy.securityLevel === 'balanced', 'not shown again, as it set it again');
     } finally {
       for (const p of PREFS) write(p, kept[p]);
       Settings.set(null, 'shieldsEnabled', shieldsKept);
       Store.instance.setSetting('shieldsListsOn', listsKept);
       Store.instance.setSetting('securityLevel', levelKept);
     }`,
  ],
  [
    'the tracker purge (Firefox’s, daily): a site of the same company as one that’s used keeps its cookies (a sign-in carried over to it, as Google’s is to YouTube), by our default; a tracker of no site that’s used loses them, and so did that site before',
    `const prefs = Services.prefs;
     const ENTITY = 'privacy.purge_trackers.consider_entity_list';
     expect(prefs.getDefaultBranch('').getBoolPref(ENTITY, false) === true, 'not spared by default');
     const service = Cc['@mozilla.org/purge-tracker-service;1'].getService(Ci.nsIPurgeTrackerService).wrappedJSObject;
     const used = Services.scriptSecurityManager.createContentPrincipalFromOrigin('https://www.used-company.test');
     const HOSTS = ['.used-company.test', '.sister-site.test', '.lone-tracker.test'];
     const put = () => {
       for (const host of HOSTS) Services.cookies.add(host, '/', 'kept', 'x', true, false, false, Date.now() + 86400000, {}, Ci.nsICookie.SAMESITE_UNSET ?? 0, Ci.nsICookie.SCHEME_HTTPS);
     };
     const has = (host) => Services.cookies.getCookiesFromHost(host.slice(1), {}).some((c) => c.name === 'kept' && c.host === host);
     const purge = async () => {
       put();
       service._trackingState.clear();
       prefs.setStringPref('privacy.purge_trackers.date_in_cookie_database', '0');
       service._firstIteration = true;
       await service.purgeTrackingCookieJars();
     };
     try {
       // (All three on the tracker list; only the first used. The list of
       // companies' sites, as a test can give it: what the used site's
       // company owns, which is every site asked about while it's given.)
       prefs.setStringPref('urlclassifier.trackingAnnotationTable.testEntries', 'used-company.test,sister-site.test,lone-tracker.test');
       prefs.setStringPref('urlclassifier.trackingAnnotationWhitelistTable.testEntries', 'www.used-company.test');
       Services.perms.addFromPrincipal(used, 'storageAccessAPI', Services.perms.ALLOW_ACTION, Services.perms.EXPIRE_TIME, Date.now() + 86400000);
       await purge();
       expect(has('.used-company.test'), 'a used site’s cookies purged');
       expect(has('.sister-site.test'), 'the same company’s site lost its cookies');
       // As Firefox has it: the sister site's go.
       prefs.setBoolPref(ENTITY, false);
       await purge();
       expect(has('.used-company.test') && !has('.sister-site.test'), 'with the pref off, not as Firefox does: ' + HOSTS.filter(has).join(', '));
       // A tracker of no company that's used: gone, by our default too.
       prefs.clearUserPref(ENTITY);
       prefs.clearUserPref('urlclassifier.trackingAnnotationWhitelistTable.testEntries');
       await purge();
       expect(has('.used-company.test') && !has('.lone-tracker.test'), 'a tracker of no used site kept its cookies: ' + HOSTS.filter(has).join(', '));
     } finally {
       for (const name of [ENTITY, 'urlclassifier.trackingAnnotationTable.testEntries', 'urlclassifier.trackingAnnotationWhitelistTable.testEntries', 'privacy.purge_trackers.date_in_cookie_database', 'privacy.purge_trackers.last_purge']) prefs.clearUserPref(name);
       Services.perms.removeFromPrincipal(used, 'storageAccessAPI');
       for (const host of HOSTS) Services.cookies.removeCookiesFromExactHost(host.slice(1), '{}');
       service._trackingState.clear();
     }`,
  ],
  [
    'secure DNS: every provider listed by what it blocks, each group opened from its heading, all searched; one chosen is set; one of the user’s own by its address (https only, kept to go back to, ours if it’s ours); a profile from before the default changed keeps Quad9, a new one or Off as it is',
    `const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { DNS_PROVIDERS, DNS_GROUPS, DEFAULT_DNS, dnsAddress } = ChromeUtils.importESModule('chrome://mosaic/content/modules/DnsProviders.sys.mjs');
     const P = Services.prefs;
     const names = ['network.trr.mode', 'network.trr.uri', 'network.trr.custom_uri', 'network.trr.bootstrapAddr', 'mosaic.dns.default', 'mosaic.welcomed', 'mosaic.securityChosen'];
     const saved = names.map((n) => [n, !P.prefHasUserValue(n) ? null : P.getPrefType(n) === P.PREF_INT ? P.getIntPref(n) : P.getPrefType(n) === P.PREF_BOOL ? P.getBoolPref(n) : P.getStringPref(n)]);
     const clear = () => names.slice(0, 5).forEach((n) => P.clearUserPref(n));
     const ownKept = Store.instance.getSetting('dnsOwn', null);
     const uri = () => P.getStringPref('network.trr.uri');
     let tab = null;
     try {
       // The list itself
       expect(new Set(DNS_PROVIDERS.map((p) => p.id)).size === DNS_PROVIDERS.length && new Set(DNS_PROVIDERS.map((p) => p.url)).size === DNS_PROVIDERS.length, 'one listed twice');
       for (const p of DNS_PROVIDERS) expect(dnsAddress(p.url) === p.url && DNS_GROUPS.includes(p.group) && (!p.bootstrap || p.at), 'not right: ' + p.id);
       clear();
       expect(uri() === DNS_PROVIDERS.find((p) => p.id === DEFAULT_DNS).url && (await Settings.state()).privacy.secureDns === 'cloudflare-security', 'the default is ' + uri());
       // The page
       s.openSettingsPage('privacy');
       tab = s.focusedTab();
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       await until(() => doc()?.querySelectorAll('#dns-groups .row').length === DNS_PROVIDERS.length, 10000).catch(() => expect(false, 'not all listed'));
       const card = (group) => doc().getElementById('dns-group-' + group);
       const shown = (el) => el.getClientRects().length > 0;
       const heading = (group) => doc().querySelector('[aria-controls="dns-group-' + group + '"]');
       await until(() => doc().querySelector('input[name=dns][value="cloudflare-security"]').checked, 5000).catch(() => expect(false, 'the default not shown as chosen'));
       const abouts = [...doc().querySelectorAll('#dns-groups .row')].map((row) => [row.querySelector('input').value, row.querySelector('.about:not(.where)')?.textContent ?? '']);
       for (const [id, about] of abouts) expect(/^Blocks /.test(about) && (DNS_PROVIDERS.find((p) => p.id === id).blocks.length > 0) === (about !== 'Blocks nothing'), 'what it blocks not said under ' + id + ': ' + about);
       expect(shown(card('security')) && !shown(card('family')) && heading('family').getAttribute('aria-expanded') === 'false', 'not the chosen one’s group alone open');
       heading('family').click();
       expect(shown(card('family')) && heading('family').getAttribute('aria-expanded') === 'true', 'a group not opened');
       doc().querySelector('input[name=dns][value="cloudflare-family"]').click();
       await until(() => uri() === 'https://family.cloudflare-dns.com/dns-query' && P.getStringPref('network.trr.bootstrapAddr') === '1.1.1.3', 5000).catch(() => expect(false, 'one chosen not set: ' + uri()));
       const search = doc().getElementById('search');
       search.value = 'wikimedia';
       search.dispatchEvent(new (doc().defaultView.Event)('input', { bubbles: true }));
       expect(shown(doc().querySelector('input[value="wikimedia"]')) && !shown(doc().querySelector('input[value="google"]')), 'a closed group not searched');
       search.value = '';
       search.dispatchEvent(new (doc().defaultView.Event)('input', { bubbles: true }));
       expect(!shown(card('none')), 'a closed group left open by the search');
       // Ping and DNSSEC, on every option: a provider timed and checked, one that doesn’t answer said so, none asked at a wrong address
       for (const check of ['dns-ping', 'dns-dnssec']) expect(doc().querySelectorAll('[data-setting="secureDns"] .row').length === doc().querySelectorAll('[data-setting="secureDns"] .row [data-check="' + check + '"]').length, 'an option without ' + check);
       const before = uri();
       const asked = DNS_PROVIDERS.find((p) => p.id === 'cira-family'); // (not the one chosen, which is known by its address)
       const url = asked.url;
       const askedRow = card('family').querySelector('input[value="cira-family"]').closest('.row');
       const found = async (check, path, wanted, bad) => {
         asked.url = 'http://127.0.0.1:2830/' + path;
         const button = askedRow.querySelector('[data-check="' + check + '"]');
         button.click();
         const said = button.previousElementSibling;
         await until(() => !button.disabled && wanted.test(said.textContent) && said.classList.contains('bad') === bad, 10000).catch(() => expect(false, check + ' at ' + path + ' said ' + said.textContent));
       };
       try {
         await found('dns-ping', 'pb-dns', /^[0-9]+ ms$/, false);
         await found('dns-ping', 'pb-dns-none', /^No answer$/, true);
         await found('dns-dnssec', 'pb-dns', /^No$/, true);
         await found('dns-dnssec', 'pb-dns-checks', /^Yes$/, false);
         await found('dns-dnssec', 'pb-dns-sometimes', /^Not always$/, true);
         await found('dns-dnssec', 'pb-dns-fails', /^Unclear$/, false);
         await found('dns-dnssec', 'pb-dns-none', /^No answer$/, true);
       } finally {
         asked.url = url;
       }
       expect(uri() === before && doc().querySelector('input[name=dns]:checked').value === 'cloudflare-family', 'a check chose it');
       for (const check of ['pingDns', 'dnsChecksDnssec']) expect((await Settings[check]('custom', 'http://dns.example.com/')).wrong && (await Settings[check]('constructor')).wrong, check + ' at a wrong address');
       // One of the user's own
       const address = doc().getElementById('dns-own-address');
       const use = async (typed) => {
         address.value = typed;
         doc().getElementById('dns-own-form').requestSubmit();
       };
       await use('http://dns.example.com/q');
       await until(() => address.getAttribute('aria-invalid') === 'true' && doc().getElementById('dns-own-note').textContent, 5000).catch(() => expect(false, 'http taken'));
       expect(uri() === 'https://family.cloudflare-dns.com/dns-query', 'changed by a wrong one');
       for (const bad of ['', 'nonsense', 'javascript:1', 'https://me:pass@dns.example.com/']) expect(!Settings.setOwnDns(bad).ok, 'taken: ' + bad);
       await use('dns.example.com/q{?dns}');
       await until(() => uri() === 'https://dns.example.com/q' && P.getStringPref('network.trr.bootstrapAddr') === '', 5000).catch(() => expect(false, 'one’s own not set: ' + uri()));
       await until(() => doc().querySelector('#dns-own input[type=radio]').checked, 5000).catch(() => expect(false, 'one’s own not shown as chosen'));
       Settings.setSecureDns('google');
       await until(() => doc().querySelector('input[name=dns][value="google"]').checked, 5000);
       doc().querySelector('#dns-own input[type=radio]').click();
       await until(() => uri() === 'https://dns.example.com/q', 5000).catch(() => expect(false, 'not gone back to: ' + uri()));
       expect(Settings.setOwnDns('https://dns.quad9.net/dns-query').ok && (await Settings.state()).privacy.secureDns === 'quad9', 'ours by its address not ours');
       Store.instance.setSetting('dnsOwn', null);
       Settings.setSecureDns('custom');
       expect((await Settings.state()).privacy.secureDns === 'quad9', 'changed with none of one’s own');
       // The default changed
       clear();
       P.setBoolPref('mosaic.welcomed', true);
       Settings.keepDnsDefault();
       expect((await Settings.state()).privacy.secureDns === 'quad9' && P.getStringPref('network.trr.bootstrapAddr') === '9.9.9.9', 'a profile from before moved: ' + uri());
       Settings.setSecureDns('cloudflare-security');
       Settings.keepDnsDefault();
       expect((await Settings.state()).privacy.secureDns === 'cloudflare-security', 'Quad9 put back over the default chosen since');
       clear();
       P.setIntPref('network.trr.mode', 5);
       Settings.keepDnsDefault();
       expect((await Settings.state()).privacy.secureDns === 'off' && !P.prefHasUserValue('network.trr.uri'), 'Off changed');
       clear();
       P.setBoolPref('mosaic.welcomed', false);
       P.setBoolPref('mosaic.securityChosen', false);
       Settings.keepDnsDefault();
       expect((await Settings.state()).privacy.secureDns === 'cloudflare-security', 'a new profile not on the default');
     } finally {
       for (const [n, v] of saved) {
         if (v === null) P.clearUserPref(n);
         else if (typeof v === 'number') P.setIntPref(n, v);
         else if (typeof v === 'boolean') P.setBoolPref(n, v);
         else P.setStringPref(n, v);
       }
       Store.instance.setSetting('dnsOwn', ownKept);
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'audit: secure DNS: strict can\'t be set while it\'s off (its switch disabled); a provider chosen in about:preferences shown as another, with its address',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const names = ['network.trr.mode', 'network.trr.uri', 'network.trr.custom_uri', 'network.trr.bootstrapAddr'];
     const saved = names.map((n) => [n, Services.prefs.prefHasUserValue(n) ? (Services.prefs.getPrefType(n) === Services.prefs.PREF_INT ? Services.prefs.getIntPref(n) : Services.prefs.getStringPref(n)) : null]);
     let tab = null;
     try {
     Mosaic.settings.set(s, 'secureDns', 'off');
     Mosaic.settings.set(s, 'dnsStrict', true);
     let state = await Mosaic.settings.state(s);
     expect(state.privacy.secureDns === 'off' && !state.privacy.dnsStrict, 'strict set while secure DNS is off');
     s.openSettingsPage('privacy');
     tab = s.focusedTab();
     const doc = () => tab.gtab.linkedBrowser.contentDocument;
     await until(() => doc()?.querySelector('[data-setting="dnsStrict"]')?.disabled, 10000).catch(() => expect(false, 'the strict switch can be turned on while secure DNS is off'));
     Services.prefs.setIntPref('network.trr.mode', 2);
     Services.prefs.setStringPref('network.trr.uri', 'https://dns.nextdns.io/abc123');
     state = await Mosaic.settings.state(s);
     expect(state.privacy.secureDns === 'custom' && state.privacy.secureDnsUri === 'https://dns.nextdns.io/abc123', 'another provider shown as: ' + state.privacy.secureDns);
     await until(() => doc().querySelector('#dns-own input[type=radio]').checked && doc().getElementById('dns-own-address').value === 'https://dns.nextdns.io/abc123', 10000).catch(() => expect(false, 'another provider not shown as chosen on the page'));
     } finally {
     for (const [n, v] of saved) {
     if (v === null) Services.prefs.clearUserPref(n);
     else if (typeof v === 'number') Services.prefs.setIntPref(n, v);
     else Services.prefs.setStringPref(n, v);
     }
     if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'audit: Icon fetches skip sites on the safe browsing lists',
    `const sb = ChromeUtils.importESModule('chrome://mosaic/content/modules/SafeBrowsing.sys.mjs').SafeBrowsing.instance;
     const { fetchBytes, Icons } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Icons.sys.mjs');
     const host = 'pb-unsafe-icon-test.example';
     sb.sites.set(host, 'malware');
     try {
     const got = await fetchBytes('https://' + host + '/favicon.ico', 1000, 'https://' + host);
     expect(got.failed === 'unsafe', 'an unsafe address was not refused: ' + JSON.stringify(got));
     const offered = await Icons.instance.offered('https://' + host);
     expect(Array.isArray(offered) && offered.length === 0, 'an unsafe site still offers icons: ' + JSON.stringify(offered));
     } finally {
     sb.sites.delete(host);
     }`,
  ],
];
