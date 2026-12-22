/**
 * @file
 * The checks of fingerprinting protection. Run by scripts/test.js (its header
 * has how), in the order scripts/tests/index.js lists the files; each is
 * [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'fingerprinting: Strict answers touch and WebGL’s names as Standard (ordinary Firefox) does, not with Tor Browser’s fixed values (ten touch points, “Mozilla”); no Do Not Track sent at either, Global Privacy Control sent',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const P = Services.prefs;
     const PREFS = ['privacy.fingerprintingProtection', 'privacy.fingerprintingProtection.overrides'];
     const kept = Object.fromEntries(PREFS.map((p) => [p, P.prefHasUserValue(p) ? (P.getPrefType(p) === P.PREF_BOOL ? P.getBoolPref(p) : P.getStringPref(p)) : null]));
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     const read = async () => {
       const n = String(Math.random()).slice(2);
       browser.loadURI(Services.io.newURI('` +
      SIGN_IN +
      `/pb-fp?' + n), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
       await until(() => browser.currentURI.spec.includes(n) && browser.contentTitle.startsWith('fp:') && !tab.gtab.hasAttribute('busy'), 15000);
       return JSON.parse(browser.contentTitle.slice(3));
     };
     try {
       Mosaic.settings.set(s, 'fingerprinting', 'standard');
       const standard = await read();
       Mosaic.settings.set(s, 'fingerprinting', 'strict');
       expect(P.getStringPref('privacy.fingerprintingProtection.overrides', '').startsWith('+AllTargets'), 'not strict');
       const strict = await read();
       const said = 'standard ' + JSON.stringify(standard) + ', strict ' + JSON.stringify(strict);
       expect(strict.touchPoints === standard.touchPoints && strict.touchEvents === standard.touchEvents, 'touch not as Standard says it: ' + said);
       expect(JSON.stringify(strict.webgl) === JSON.stringify(standard.webgl), 'WebGL’s names not as Standard says them: ' + said);
       if (Array.isArray(strict.webgl)) expect(!strict.webgl.includes('Mozilla'), 'WebGL named Mozilla: ' + said);
       for (const [level, got] of [['standard', standard], ['strict', strict]]) {
         expect(got.dnt === null && got.doNotTrack !== '1', level + ': Do Not Track sent: ' + said);
         expect(got.gpc === '1' && got.privacyControl === true, level + ': no Global Privacy Control: ' + said);
       }
     } finally {
       for (const p of PREFS) {
         if (kept[p] === null) P.clearUserPref(p);
         else if (typeof kept[p] === 'boolean') P.setBoolPref(p, kept[p]);
         else P.setStringPref(p, kept[p]);
       }
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'fingerprinting: Strict doesn’t make a real window look like a headless browser’s, which bot checks challenge: with Windows’ scaling at 125%, the screen, the window’s outside and place, the pixel ratio (and CSS’s) and the timers’ step are as Standard has them',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const P = Services.prefs;
     const PREFS = ['privacy.fingerprintingProtection', 'privacy.fingerprintingProtection.overrides', 'layout.css.devPixelsPerPx'];
     const kept = Object.fromEntries(PREFS.map((p) => [p, P.prefHasUserValue(p) ? (P.getPrefType(p) === P.PREF_BOOL ? P.getBoolPref(p) : P.getStringPref(p)) : null]));
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     const read = async () => {
       const n = String(Math.random()).slice(2);
       browser.loadURI(Services.io.newURI('` +
      SIGN_IN +
      `/pb-fp?' + n), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
       await until(() => browser.currentURI.spec.includes(n) && browser.contentTitle.startsWith('fp:') && !tab.gtab.hasAttribute('busy'), 15000);
       return JSON.parse(browser.contentTitle.slice(3));
     };
     try {
       P.setStringPref('layout.css.devPixelsPerPx', '1.25');
       await until(() => window.devicePixelRatio === 1.25, 5000);
       Mosaic.settings.set(s, 'fingerprinting', 'standard');
       const standard = await read();
       Mosaic.settings.set(s, 'fingerprinting', 'strict');
       const strict = await read();
       const said = 'standard ' + standard.screen + ' step ' + standard.timerStep + '; strict ' + strict.screen + ' step ' + strict.timerStep;
       expect(standard.screen.split(',')[8] === '1.25', 'the page isn’t scaled: ' + said);
       expect(strict.screen === standard.screen, 'the screen, the window or the pixel ratio not as Standard says them: ' + said);
       expect(strict.timerStep < 5, 'timers coarser than Firefox’s: ' + said);
     } finally {
       for (const p of PREFS) {
         if (kept[p] === null) P.clearUserPref(p);
         else if (typeof kept[p] === 'boolean') P.setBoolPref(p, kept[p]);
         else P.setStringPref(p, kept[p]);
       }
       await until(() => window.devicePixelRatio === 1, 5000).catch(() => {});
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'fingerprinting: at Standard and Strict, a page can’t tell ours is there (our audio functions as long as Firefox’s, none of ours in an error’s stack); a canvas’s pixels as read, as saved and WebGL’s as read are each the same again on a site and not on another, as is audio, an AudioWorklet’s too; audio varied anew once the site’s variation is cleared; Strict leaves WebGL’s limits and WebCodecs as Standard has them; Off varies nothing, Firefox’s baseline and private windows’ off with it, and on again after',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const P = Services.prefs;
     const ALSO_OFF = ['privacy.baselineFingerprintingProtection', 'privacy.fingerprintingProtection.pbmode'];
     const PREFS = ['privacy.fingerprintingProtection', 'privacy.fingerprintingProtection.overrides', ...ALSO_OFF];
     const kept = Object.fromEntries(PREFS.map((p) => [p, P.prefHasUserValue(p) ? (P.getPrefType(p) === P.PREF_BOOL ? P.getBoolPref(p) : P.getStringPref(p)) : null]));
     const tab = s.newTopTab();
     const browser = tab.gtab.linkedBrowser;
     const A = '` +
      SIGN_IN +
      `';
     const B = '` +
      SIGN_IN.replace('127.0.0.1', 'localhost') +
      `';
     const read = async (site) => {
       const n = String(Math.random()).slice(2);
       browser.loadURI(Services.io.newURI(site + '/pb-fp?' + n), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
       await until(() => browser.currentURI.spec.includes(n) && browser.contentTitle.startsWith('fp:') && !tab.gtab.hasAttribute('busy'), 20000);
       return JSON.parse(browser.contentTitle.slice(3));
     };
     const MEASURES = ['pixels', 'picture', 'glPixels', 'audio', 'workletTone'];
     const varyAnew = (host) => new Promise((resolve) => Services.clearData.deleteDataFromSite(host, {}, true, Ci.nsIClearDataService.CLEAR_FINGERPRINTING_PROTECTION_STATE, resolve));
     try {
       const at = {};
       for (const level of ['standard', 'strict', 'off']) {
         Mosaic.settings.set(s, 'fingerprinting', level);
         at[level] = { a: await read(A), again: await read(A), b: await read(B) };
         // (What an AudioWorklet hears comes out alike on two sites about once in 2,200, audio about once in 19,000: alike, the other site's is made anew, once.)
         if (level !== 'off' && MEASURES.some((key) => at[level].a[key] === at[level].b[key])) {
           await varyAnew('localhost');
           at[level].b = await read(B);
         }
       }
       for (const level of ['standard', 'strict']) {
         const { a, again, b } = at[level];
         const said = level + ': ' + JSON.stringify(at[level]);
         expect(a.lengths === '1,0,1,2', level + ': our audio functions aren’t as long as Firefox’s: ' + a.lengths);
         expect(/^IndexSizeError/.test(a.stack) && !/resource:|chrome:|mosaic/i.test(a.stack), level + ': an error’s stack isn’t Firefox’s alone: ' + a.stack);
         expect(typeof a.worklet === 'number' && a.worklet !== 0.5, level + ': an AudioWorklet hears the sound unvaried: ' + a.worklet);
         expect(a.worklet === again.worklet, level + ': an AudioWorklet hears the sound varied another way on the same site: ' + said);
         expect(typeof a.workletTone === 'number' && a.workletTone !== at.off.a.workletTone, level + ': an AudioWorklet hears a tone unvaried: ' + a.workletTone);
         expect(a.disconnected === 'InvalidAccessError', level + ': disconnecting from an AudioWorklet not as Firefox’s: ' + a.disconnected);
         for (const key of MEASURES) {
           expect(a[key] === again[key], level + ': ' + key + ' not the same again on the same site: ' + said);
           expect(a[key] !== b[key], level + ': ' + key + ' the same on another site: ' + said);
         }
       }
       const { standard, strict, off } = at;
       expect(strict.a.maxTexture === standard.a.maxTexture && strict.a.maxTexture >= 4096, 'Strict cuts WebGL’s limits: ' + strict.a.maxTexture + ', Standard ' + standard.a.maxTexture);
       expect(strict.a.videoDecoder === 'function' && standard.a.videoDecoder === 'function', 'WebCodecs gone: ' + strict.a.videoDecoder + ', Standard ' + standard.a.videoDecoder);
       for (const key of MEASURES) expect(off.a[key] === off.b[key], 'Off: ' + key + ' varied per site: ' + JSON.stringify(off));
       expect(off.a.worklet === 0.5 && off.a.disconnected === 'InvalidAccessError', 'Off: an AudioWorklet hears the sound varied: ' + JSON.stringify(off.a));
       expect(ALSO_OFF.every((p) => !P.getBoolPref(p, true)), 'Off: Firefox’s baseline or private windows’ protection still on');
       Mosaic.settings.set(s, 'fingerprinting', 'standard');
       expect(ALSO_OFF.every((p) => !P.prefHasUserValue(p) && P.getBoolPref(p, false)), 'Standard: Firefox’s baseline or private windows’ protection left off');
       // The site's variation cleared (as its data's cleared): audio's anew too, as Firefox's canvas is.
       const before = await read(A);
       // (Two variations of audio come out alike about once in 19,000: alike, it's cleared once more.)
       let anew = false;
       for (let i = 0; i < 2 && !anew; i++) {
         await varyAnew('127.0.0.1');
         const after = await read(A);
         expect(after.pixels !== before.pixels, 'the canvas not varied anew as the site’s variation was cleared: ' + before.pixels);
         anew = after.audio !== before.audio;
       }
       expect(anew, 'audio not varied anew, twice, as the site’s variation was cleared: ' + before.audio);
     } finally {
       for (const p of PREFS) {
         if (kept[p] === null) P.clearUserPref(p);
         else if (typeof kept[p] === 'boolean') P.setBoolPref(p, kept[p]);
         else P.setStringPref(p, kept[p]);
       }
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
];
