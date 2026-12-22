/**
 * @file
 * The checks of the run's first steps, each going on from the last (so kept
 * together, in this order): the window coming up, a new tab, a page loading
 * and its own parts, a split made, used and closed, a tab closed and reopened,
 * then the palette, zoom and find on its page. Run by scripts/test.js (its
 * header has how), in the order scripts/tests/index.js lists the files; each
 * is [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'the window has our interface',
    `await until(() => s && s.groups.length > 0);
     expect(document.documentElement.hasAttribute('mosaic'), 'not marked as ours');
     expect(s.shellView.frame.contentDocument.querySelector('.tab'), 'no tab strip');`,
  ],
  [
    'a new tab opens our new tab page, with the address bar ready',
    `// (Never shown loading, every frame: the page's ring, the tab, the stop button.)
     const doc = s.shellView.frame.contentDocument;
     let seen = '';
     let watching = true;
     const look = () => {
       seen += doc.body.classList.contains('page-loading') || doc.querySelector('.tab.loading') || doc.getElementById('reload')?.classList.contains('loading') ? '1' : '0';
       if (watching) window.requestAnimationFrame(look);
     };
     window.requestAnimationFrame(look);
     const before = s.groups.length;
     s.newTopTab();
     await until(() => s.groups.length === before + 1);
     await wait(300);
     watching = false;
     expect(s.isNewTabPage(s.focusedTab()), 'not the new tab page: ' + s.urlOf(s.focusedTab()));
     expect(s.focusTarget === s.shellView, 'the address bar has no keyboard');
     expect(!seen.includes('1'), 'it was shown loading: ' + seen);`,
  ],
  [
    'a page loads, and its address and lock show',
    `s.navigate('example.com');
     await until(() => s.urlOf(s.focusedTab()) === 'https://example.com/' && !s.focusedTab().gtab.hasAttribute('busy'), 20000);
     expect(s.securityOfTab(s.focusedTab()) === 'secure', 'not secure: ' + s.securityOfTab(s.focusedTab()));
     expect(s.navState(s.focusedTab()).url === 'https://example.com/', 'address bar: ' + s.navState(s.focusedTab()).url);`,
  ],
  [
    "the page's own parts, in its process: a tab's volume on its sound and its frames' (each reading back what it set), and on a player that starts later by itself; a hibernating tab's page and frames (another site's, a sandboxed one) stopped, and going again once woken; what a page can measure varied per site, the same in its frames; no WebRTC in a Tor tab's page and frames, nor in a new frame one makes",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const wg = s.focusedTab().gtab.linkedBrowser.browsingContext.currentWindowGlobal;
     wg.getActor('MosaicPage');
     wg.getActor('MosaicShields');
     // (Each page and frame of /parts says what it finds of itself to the
     // test's server, a few times a second: read back from there.)
     const site = '` +
      SIGN_IN +
      `';
     const other = '` +
      SIGN_IN.replace('127.0.0.1', 'localhost') +
      `';
     const roles = ['page', 'frame', 'boxed'];
     const of = async (key) => {
       const all = await (await fetch(site + '/parts-all', { cache: 'no-store' })).json();
       return Object.fromEntries(roles.map((role) => [role, all[key + ':' + role] ?? null]));
     };
     const ready = (key) => until(async () => {
       const found = await of(key);
       return roles.every((role) => found[role]?.info?.sum) && found;
     }, 20000).catch(async () => expect(false, key + ': its page or a frame never said: ' + JSON.stringify(await of(key))));
     const counts = async () => {
       const found = await of('plain');
       return roles.map((role) => found[role]?.count ?? 0);
     };
     const front = s.activeGroup();
     const tor = Mosaic.tor;
     const opened = [];
     try {
       const tab = s.newTopTab();
       opened.push(tab);
       s.load(tab, site + '/parts?key=plain');
       const first = await ready('plain');
       expect(roles.every((role) => first[role].info.rtc === 'function'), 'no WebRTC in a plain tab (the Tor tab’s below proves nothing): ' + roles.map((role) => first[role].info.rtc));
       // (Speech recognition: off, its models fetched from Mozilla round a Tor tab's Tor.)
       expect(roles.every((role) => first[role].info.speech === 'undefined/undefined'), 'speech recognition offered to a page: ' + roles.map((role) => first[role].info.speech));
       expect(first.page.info.sw === 'object', 'no service workers in a plain tab (the private tab’s below proves nothing): ' + first.page.info.sw);
       expect(!Services.prefs.getBoolPref('media.webspeech.recognition.enable', true) && Services.prefs.getStringPref('browser.ai.control.speechRecognition', '') === 'blocked', 'speech recognition’s prefs');
       // Its volume: on its sound, and its frames'.
       s.setVolume([tab], 0.5);
       await until(async () => {
         const found = await of('plain');
         return roles.every((role) => found[role].info.volume === 0.5 && found[role].info.set === 1);
       }, 5000).catch(async () => expect(false, 'the tab’s volume isn’t on its sound (as played, and as the page set it): ' + JSON.stringify(await of('plain'))));
       // A player the page adds that plays by itself (muted autoplay): at the tab's volume too.
       s.load(tab, site + '/parts?key=plain#late');
       await until(async () => (await of('plain')).page.info.late === 0.5, 5000).catch(async () => expect(false, 'a player that started by itself plays at full volume: ' + (await of('plain')).page.info.late));
       // What it can measure (its sound, analysed): the same in its frames as
       // on the page, and not on another site.
       const varied = Services.prefs.getBoolPref('privacy.fingerprintingProtection', false);
       if (varied) expect(first.frame.info.sum === first.page.info.sum && first.boxed.info.sum === first.page.info.sum, 'a frame measures other than its page (page, another site’s frame, a sandboxed one): ' + roles.map((role) => first[role].info.sum).join(' '));
       const elsewhere = s.newTopTab();
       opened.push(elsewhere);
       s.load(elsewhere, other + '/parts?key=other');
       const second = await ready('other');
       if (varied) expect(second.page.info.sum !== first.page.info.sum, 'measured the same on another site: ' + second.page.info.sum);
       // Hibernating (out of sight now): the page and its frames stop, and go again once it's woken.
       const going = await counts();
       await until(async () => (await counts()).every((n, i) => n > going[i]), 8000).catch(() => expect(false, 'not going out of sight to begin with'));
       s.hibernateTab(tab);
       expect(tab.hibernating, 'not hibernating');
       await wait(800);
       const frozen = await counts();
       await wait(2500);
       const still = await counts();
       expect(still.every((n, i) => n === frozen[i]), 'still going while hibernating (the page, another site’s frame, a sandboxed one): ' + frozen + ' then ' + still);
       s.wakeTab(tab);
       await until(async () => (await counts()).every((n, i) => n > still[i]), 8000).catch(async () => expect(false, 'not going again once woken: ' + still + ' then ' + (await counts())));
       // A Tor tab's (its sandbox one Tor.sys.mjs tells pages' processes is
       // Tor's; Tor itself not started for it): no WebRTC in the page, its
       // frames, or a frame made fresh by each. (The sandboxed frame's is
       // out of its reach: Firefox gives it an origin of its own.)
       const box = Mosaic.sandboxes.create({ isPrivate: true });
       Services.ppmm.sharedData.set('mosaic:tor', { contexts: [...tor.contexts, box.userContextId] });
       Services.ppmm.sharedData.flush();
       const torTab = s.newTopTab({ userContextId: box.userContextId });
       opened.push(torTab);
       s.load(torTab, site + '/parts?key=tor');
       const proofed = await ready('tor');
       const rtc = roles.map((role) => role + ' ' + proofed[role].info.rtc + ', its new frame ' + proofed[role].info.blank);
       expect(roles.every((role) => proofed[role].info.rtc === 'undefined' && (proofed[role].info.blank === 'undefined' || (role === 'boxed' && proofed[role].info.blank === 'out of reach'))),'WebRTC in a Tor tab: ' + rtc.join('; '));
       expect(roles.every((role) => proofed[role].info.speech === 'undefined/undefined'), 'speech recognition in a Tor tab: ' + roles.map((role) => proofed[role].info.speech));
       // (Protected content: its plugin keeps the site's name on disk. Audit S204.)
       expect(proofed.page.info.drm === 'undefined' && first.page.info.drm === 'function', 'protected content in a Tor tab, or none in a plain one: ' + proofed.page.info.drm + ' / ' + first.page.info.drm);
       // (A private tab's, Tor's among them: no service workers, which Firefox keeps on disk for a container.)
       expect(roles.every((role) => proofed[role].info.sw === 'undefined'), 'service workers in a private tab: ' + roles.map((role) => role + ' ' + proofed[role].info.sw));
     } finally {
       tor.share();
       for (const t of opened) if (s.tabs.has(t.id)) s.askToClose([t]);
       if (s.groups.includes(front)) s.activateGroup(front.id);
     }`,
  ],
  [
    'a split: two panes, both pages shown side by side',
    `// (Its new pane's new tab page shows no loading ring, every frame. It
     // slides in, cut to its place and fading in, while the first pane takes
     // its new size at once: no page changes size as they move. As the
     // shell places each page, every step of it: frames, under load, come
     // too late to see its first steps.)
     const doc = s.shellView.frame.contentDocument;
     const g = s.activeGroup();
     let ring = '';
     let watching = true;
     const look = () => {
       ring += doc.querySelector('.pane-frame.loading') ? '1' : '0';
       if (watching) window.requestAnimationFrame(look);
     };
     window.requestAnimationFrame(look);
     const placed = [];
     const place = s.placePanel;
     s.placePanel = function (panel, ...rest) {
       const result = place.call(this, panel, ...rest);
       placed.push({ id: panel.id, width: panel.style.width, left: panel.style.left, clip: panel.style.clipPath, opacity: panel.style.opacity });
       return result;
     };
     try {
       s.split('row');
       await until(() => g.layout.isSplit && s.geometry.panes.length === 2);
       await until(() => !s.paneMotion, 5000).catch(() => expect(false, 'it never stopped moving'));
       await wait(100);
     } finally {
       s.placePanel = place;
       watching = false;
     }
     const [idA, idB] = s.geometry.panes.map((p) => s.tabs.get(p.tabId)?.gtab.linkedPanel);
     const since = placed.findIndex((p) => p.id === idB);
     const steps = (id) => placed.slice(since).filter((p) => p.id === id);
     const [a0, b0] = [steps(idA), steps(idB)];
     expect(!ring.includes('1'), 'the new tab page showed it loading: ' + ring);
     expect(b0.length >= 2 && b0[0].clip.startsWith('inset(') && b0[0].left !== b0.at(-1).left, 'the new pane didn’t slide in: ' + JSON.stringify(b0.slice(0, 2)));
     // (Full, its opacity's taken off: '' isn't faded.)
     expect(b0[0].opacity !== '' && Number(b0[0].opacity) < 0.5, 'the new pane didn’t fade in: ' + JSON.stringify(b0[0]));
     // (Cut only round the sidebar’s button, if it’s at the split’s corner on that side.)
     expect(!b0.at(-1).clip.startsWith('inset(') && !b0.at(-1).opacity, 'the new pane is still cut short or faded: ' + JSON.stringify(b0.at(-1)));
     expect(a0.length && new Set(a0.map((f) => f.width)).size === 1 && new Set(b0.map((f) => f.width)).size === 1, 'a page changed size as it moved: ' + JSON.stringify({ a: a0.map((f) => f.width), b: b0.map((f) => f.width) }));
     const [a, b] = s.geometry.panes.map((p) => s.tabs.get(p.tabId));
     expect(shown(a) && shown(b), "a pane’s page isn’t shown");
     const ra = a.gtab.linkedBrowser.getBoundingClientRect(), rb = b.gtab.linkedBrowser.getBoundingClientRect();
     expect(ra.right <= rb.left && ra.width > 100 && rb.width > 100, 'panes overlap or are empty');
     // A pane's bar has the menu button too: the palette, for that pane.
     const [first, second] = s.geometry.panes;
     s.focusPane(first.id);
     s.bars.get(second.id).view.frame.contentDocument.getElementById('menu').click();
     await until(() => s.paletteOpen);
     expect(g.layout.focusedPaneId === second.id, 'the menu wasn’t for its pane');
     s.closePalette();`,
  ],
  [
    'a pane is focused by a press on its page (ours too), and by the pointer resting on it',
    `const g = s.activeGroup();
     const [left, right] = s.geometry.panes;
     // (Low in a corner: nothing there to press.)
     const spot = (p) => [p.rect.x + 24, p.rect.y + p.rect.height - 24];
     const press = (p) => { for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, ...spot(p), { button: 0, clickCount: 1 }); };
     press(left);
     await until(() => g.layout.focusedPaneId === left.id, 3000);
     press(right);
     await until(() => g.layout.focusedPaneId === right.id, 3000);
     // (A pointer made up: headless, there's none.)
     const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const { cursorIn, buttonHeld } = Native;
     let at = spot(right);
     Native.cursorIn = () => ({ x: at[0], y: at[1] });
     Native.buttonHeld = () => false;
     try {
       await wait(300);
       at = spot(left);
       await until(() => g.layout.focusedPaneId === left.id, 3000);
       Native.buttonHeld = () => true;
       at = spot(right);
       await wait(600);
       expect(g.layout.focusedPaneId === left.id, 'the pointer moved the focus while a button was held');
       Native.buttonHeld = () => false;
       // At the top of a pane: its bar comes out, and stays out as the pane's
       // focused (it's not put away and brought out again).
       const bar = () => s.bars.get(right.id);
       at = [right.rect.x + 60, right.rect.y + 4];
       let seen = '';
       for (let i = 0; i < 40; i++) (seen += bar()?.shown ? '1' : '0'), await wait(20);
       expect(g.layout.focusedPaneId === right.id, 'resting at the top of a pane didn’t focus it');
       expect(/^0*1+$/.test(seen), 'its bar didn’t come out just once (every 20 ms): ' + seen);
       // A press on a page puts it away.
       at = spot(left);
       press(left);
       await until(() => !bar().shown, 3000);
     } finally {
       Object.assign(Native, { cursorIn, buttonHeld });
     }`,
  ],
  [
    "the wheel over a tab's sound icon turns its volume (and over a pane's scrolling tabs, with the key held)",
    `const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const pane = s.geometry.panes[0];
     const tab = s.tabs.get(pane.tabId);
     const level = () => Math.round((tab.volume ?? 1) * 100);
     const wheel = (icon, mods = {}) => icon.dispatchEvent(new icon.documentGlobal.WheelEvent('wheel', { deltaY: 100, bubbles: true, cancelable: true, ...mods }));
     const group = s.activeGroup();
     const strip = s.shellView.frame.contentDocument.querySelector('.tab[data-id="' + group.id + '"] .audio');
     expect(strip, 'no sound icon on the split’s entry');
     try {
       wheel(strip);
       await wait(200);
       expect(level() === 95, 'one notch down over the strip’s icon: ' + level() + '% (tabs: ' + s.menuTabs({ groupId: group.id }).map((t) => t.id + '=' + t.volume).join(' ') + ', this: ' + tab.id + ')');
       await Settings.set(s, 'volumeStep', '10');
       wheel(strip);
       await wait(200);
       expect(level() === 90, 'a notch at a 10% step (95 down to the mark below): ' + level() + '%');
       await Settings.set(s, 'volumeStep', '5');
       await Settings.set(s, 'scrollableTabs', true);
       await wait(200);
       const icon = s.bars.get(pane.id).view.frame.contentDocument.querySelector('.tab .audio');
       wheel(icon);
       await wait(200);
       expect(level() === 90, 'the plain wheel over a scrolling row turned the volume: ' + level());
       wheel(icon, { ctrlKey: true });
       await wait(200);
       expect(level() === 85, 'Ctrl and the wheel over a scrolling row: ' + level() + '%');
     } finally {
       await Settings.set(s, 'volumeStep', '5');
       await Settings.set(s, 'scrollableTabs', false);
       s.setVolume(s.menuTabs({ groupId: group.id }), 1);
     }`,
  ],
  [
    "holding Ctrl over a pane's bar leaves it out; a key on the page puts it away",
    `const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const pane = s.geometry.panes.find((p) => p.id === s.activeGroup().layout.focusedPaneId);
     const bar = () => s.bars.get(pane.id);
     const page = s.tabs.get(pane.tabId).gtab.linkedBrowser;
     const key = (k, repeat = false) => page.dispatchEvent(new window.KeyboardEvent('keydown', { key: k, repeat, bubbles: true }));
     const { cursorIn, buttonHeld } = Native;
     // (A pointer made up, resting at the top of the focused pane.)
     Native.cursorIn = () => ({ x: pane.rect.x + 60, y: pane.rect.y + 4 });
     Native.buttonHeld = () => false;
     try {
       await until(() => bar()?.shown, 3000);
       let seen = '';
       key('Control');
       for (let i = 0; i < 15; i++) {
         key('Control', true);
         seen += bar().shown ? '1' : '0';
         await wait(30);
       }
       expect(!seen.includes('0'), 'held Ctrl put the bar away (every 30 ms): ' + seen);
       key('a');
       expect(!bar().shown, 'a key on the page left the bar out');
     } finally {
       Object.assign(Native, { cursorIn, buttonHeld });
     }`,
  ],
  [
    'moving between panes, then closing one, unsplits',
    `const g = s.activeGroup();
     s.focusDirection('left');
     const left = g.layout.focusedPaneId;
     expect(left === s.geometry.panes[0].id, "the left pane isn’t focused");
     // (The closed pane slides out, fading, before Firefox closes its tab;
     // the other's page takes its new size at once, and is uncovered to it.)
     const closing = s.tabs.get(s.geometry.panes[0].tabId).gtab;
     const going = document.getElementById(closing.linkedPanel);
     const panel = document.getElementById(s.tabs.get(s.geometry.panes[1].tabId).gtab.linkedPanel);
     // (As the shell places each page, every step of it, and slowed, so a
     // computer that stands still for a moment doesn't miss the steps between.)
     const frames = [];
     const place = s.placePanel;
     s.placePanel = function (...args) {
       const result = place.apply(this, args);
       if (s.paneMotion) s.paneMotion.duration = 1500;
       frames.push({ width: panel.style.width, clip: panel.style.clipPath, goingLeft: going.style.left, goingOpacity: going.style.opacity, open: closing.isConnected });
       return result;
     };
     try {
       s.askToClosePane();
       await until(() => !g.layout.isSplit && s.geometry.panes.length === 1);
       await until(() => !s.paneMotion && !closing.isConnected, 10000).catch(() => expect(false, s.paneMotion ? 'it never stopped moving' : 'the closed pane’s tab is still open'));
     } finally {
       s.placePanel = place;
     }
     expect(s.urlOf(s.focusedTab()).endsWith('newtab.html'), "the other pane didn’t stay");
     expect(frames.some((f) => f.open && Number(f.goingOpacity) < 1 && Number(f.goingOpacity) > 0) && new Set(frames.filter((f) => f.open).map((f) => f.goingLeft)).size > 2, 'the closed pane didn’t slide and fade out (' + frames.length + ' frames)');
     expect(frames.some((f) => f.clip), 'the other pane wasn’t uncovered (' + frames.length + ' frames)');
     expect(!frames.at(-1).clip, 'the other pane is still cut short');
     expect(new Set(frames.map((f) => f.width)).size === 1, 'its page changed size as it was uncovered: ' + JSON.stringify(frames));`,
  ],
  [
    'closing the tab in front shows the next one in the strip',
    `s.navigate('example.com');
     await until(() => s.urlOf(s.focusedTab()) === 'https://example.com/', 20000);
     s.newTopTab();
     await until(() => s.isNewTabPage(s.focusedTab()));
     s.activateGroup(s.groups.at(-2).id);
     const at = s.groups.indexOf(s.activeGroup());
     const next = s.groups[at + 1];
     s.askToClose([s.focusedTab()]);
     await until(() => s.activeGroup() === next);`,
  ],
  [
    'a closed tab comes back',
    `const before = s.groups.length;
     s.reopenClosedTab();
     await until(() => s.groups.length === before + 1);
     await until(() => s.urlOf(s.focusedTab()) === 'https://example.com/', 20000);`,
  ],
  [
    'the command palette opens, finds history, and closes',
    `s.openPalette();
     expect(s.paletteOpen, 'not open');
     const items = await s.queryPalette('example');
     expect(items.some((i) => i.kind === 'page' && i.value.startsWith('https://example.com')), 'no history: ' + JSON.stringify(items.map((i) => i.value)));
     // (Sandboxing the tab in front, as its menu has it.)
     const sandboxing = await s.queryPalette('sandbox');
     const privately = await s.queryPalette('private');
     expect(['sandbox-tab', 'sandbox-beside'].every((id) => sandboxing.some((i) => i.kind === 'command' && i.value === id)) && ['private-tab', 'private-beside'].every((id) => privately.some((i) => i.value === id)), 'no sandbox commands');
     // With nothing typed: a browser's menu, in Chrome's groups and order,
     // the rest after.
     const menu = (await s.queryPalette('')).map((i) => i.kind === 'command' ? i.value : i.kind === 'separator' ? '-' : i.kind);
     const wanted = ['new-tab', 'new-private-tab', 'new-tor-tab', 'new-sandbox-tab', 'new-window', 'new-private-window', 'new-tor-window', 'new-sandbox-window', '-', 'history', 'downloads', 'bookmark-page', 'bookmarks', 'toggle-sidebar', 'extensions', 'passwords', 'clear-browsing-data', '-', 'zoom', '-', 'print', 'find', 'find-in-tabs', 'screenshot', 'devtools', '-', 'settings', 'quit', '-'];
     expect(wanted.every((id, i) => menu[i] === id) && menu.includes('split-right'), 'not as a menu: ' + menu.slice(0, 20).join(' '));
     s.closePalette();
     expect(!s.paletteOpen, 'still open');
     // The toolbar's menu button: the palette, as a menu under it.
     s.shellView.frame.contentDocument.getElementById('palette').click();
     await until(() => s.paletteOpen);
     await until(() => s.overlay.frame.contentDocument.body.classList.contains('anchored'));
     s.closePalette();`,
  ],
  [
    "zoom goes in Chrome's steps, and back",
    `const tab = s.focusedTab();
     s.zoomBy(tab, 1);
     await until(() => s.zoomOf(tab) === 110);
     s.zoomTo(tab, 1);
     await until(() => s.zoomOf(tab) === 100);
     // Ctrl and the wheel over the page (Firefox's own zooming): the address
     // bar's zoom chip shows it all the same.
     const chip = () => s.shellView.frame.contentDocument.getElementById('zoom');
     const u = window.windowUtils;
     const r = tab.gtab.linkedBrowser.getBoundingClientRect();
     u.sendWheelEvent(r.x + r.width / 2, r.y + r.height / 2, 0, -3, 0, 1, u.MODIFIER_CONTROL, 0, -3, 0);
     await until(() => s.zoomOf(tab) === 110);
     await until(() => !chip().hidden && chip().textContent.includes('110%'), 2000);
     s.zoomTo(tab, 1);
     await until(() => chip().hidden, 2000);`,
  ],
  [
    'find in page finds: what it finds counted, the first chosen; again, the next; a word not there, none',
    `// (What the find bar's told, as it's told.)
     const results = [];
     const send = s.findView.webContents.send;
     s.findView.webContents.send = (channel, ...args) => {
       if (channel === 'find:result') results.push(args[0]);
       return send(channel, ...args);
     };
     const told = async (test, what) => {
       const found = await until(() => results.find((r) => r && test(r)), 5000).catch(() => null);
       expect(found, what + ': ' + JSON.stringify(results));
       results.length = 0;
       return found;
     };
     try {
       s.openFind();
       await until(() => s.find && s.findView.getVisible());
       s.handleFindMessage('search', { text: 'domain', forward: true, again: false });
       const first = await told((r) => r.matches > 0, 'nothing found');
       expect(first.matches >= 2 && first.active === 1, 'not counted, or not the first chosen: ' + JSON.stringify(first));
       s.handleFindMessage('search', { text: 'domain', forward: true, again: true });
       await told((r) => r.active === 2, 'again, not the next');
       // (Stepped quickly, back and forth: never "No results" on the way.)
       for (let i = 0; i < 6; i++) {
         s.handleFindMessage('search', { text: 'domain', forward: i % 2 === 1, again: true });
         await wait(120);
       }
       await wait(1000);
       expect(results.length && !results.some((r) => r && r.matches === 0), 'a step said there were none: ' + JSON.stringify(results));
       results.length = 0;
       // Every match highlighted: the page's finder told, the choice kept and
       // shown as the bar opens again; and back.
       const finder = s.tabs.get(s.find.tabId).gtab.linkedBrowser.finder;
       const lit = [];
       const watcher = { onHighlightFinished: (r) => lit.push(r), onFindResult() {}, onMatchesCountResult() {}, onCurrentSelection() {} };
       finder.addResultListener(watcher);
       try {
         s.handleFindMessage('highlight', true);
         await until(() => lit.some((r) => r.highlight), 5000).catch(() => expect(false, 'not highlighted: ' + JSON.stringify(lit)));
         expect(Services.prefs.getBoolPref('findbar.highlightAll', false), 'not kept');
         s.closeFind({ refocus: false, instant: true });
         s.openFind();
         const doc = s.findView.frame.contentDocument;
         await until(() => doc.getElementById('highlight').checked, 3000).catch(() => expect(false, 'not shown as on, opened again'));
         const check = doc.querySelector('.check');
         expect(check.scrollWidth <= check.clientWidth + 1 && doc.getElementById('text').clientWidth >= 120, 'the bar’s too narrow: ' + check.scrollWidth + ' ' + check.clientWidth + ' ' + doc.getElementById('text').clientWidth);
         lit.length = 0;
         s.handleFindMessage('highlight', false);
         await until(() => lit.some((r) => !r.highlight), 5000).catch(() => expect(false, 'still highlighted: ' + JSON.stringify(lit)));
         expect(!Services.prefs.getBoolPref('findbar.highlightAll', false), 'off not kept');
       } finally {
         finder.removeResultListener(watcher);
         Services.prefs.clearUserPref('findbar.highlightAll');
       }
       s.handleFindMessage('search', { text: 'zqxwvbn', forward: true, again: false });
       await told((r) => r.matches === 0, 'a word not there found');
     } finally {
       s.findView.webContents.send = send;
       s.closeFind();
     }
     expect(!s.find, 'still open');`,
  ],
];
