/**
 * @file
 * The checks of the window and its tab strip: new tabs, tab cards, dragging
 * and reordering tabs, tearing one off, pinned tabs, previews, windows and
 * their buttons, the taskbar button and its jump list, pages' pop-up windows,
 * where the keyboard goes. Run by scripts/test.js (its header has how), in the
 * order scripts/tests/index.js lists the files; each is [title, body] or
 * [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    "the strip: a tab not selected takes clicks down through the gap below it, as the selected one reaches it, looking as it did; its preview card hangs below that gap, not over it (which took the pointer from the tab, and the card went), the selected one's where it was",
    `const tab = s.newTopTab();
     const other = s.newTopTab();
     try {
       const doc = s.shellView.frame.contentDocument;
       const el = await until(() => doc.querySelector('.tab[data-id="' + s.groupForTab(tab.id)?.id + '"]'), 3000);
       await until(() => !el.classList.contains('focused') && s.focusedTab() === other, 3000);
       // (Its height and place changing as it's left, over: however long that takes a slow machine to draw.)
       await until(() => !el.getAnimations().length, 10000).catch(() => expect(false, 'it’s still moving: ' + el.getBoundingClientRect().height + ' high'));
       const r = el.getBoundingClientRect();
       const gutter = parseFloat(doc.defaultView.getComputedStyle(doc.documentElement).getPropertyValue('--gutter'));
       const tabHeight = parseFloat(doc.defaultView.getComputedStyle(doc.documentElement).getPropertyValue('--tab-height'));
       expect(Math.abs(r.height - tabHeight) < 1, 'it looks taller: ' + r.height + ' for ' + tabHeight);
       const below = doc.elementFromPoint(r.left + r.width / 2, r.bottom + gutter / 2);
       expect(below?.closest('.tab') === el, 'the gap below it isn’t its: ' + (below?.id || below?.className));
       const under = doc.elementFromPoint(r.left + r.width / 2, r.bottom + gutter + 2);
       expect(under?.closest('.tab') !== el, 'it takes clicks past the gap, on the toolbar');
       // Its preview card: below the gap. The selected tab's: below it, as before.
       const asked = [];
       const show = s.showPreview;
       s.showPreview = function (target, anchor, ...rest) {
         asked.push({ target, anchor });
         return show.call(this, target, anchor, ...rest);
       };
       try {
         el.dispatchEvent(new doc.defaultView.MouseEvent('mouseenter'));
         const card = await until(() => asked.find((a) => a.target?.groupId === s.groupForTab(tab.id)?.id || a.target?.tabId === tab.id), 3000).catch(() => null);
         expect(card, 'no card asked for: ' + JSON.stringify(asked));
         expect(Math.abs(card.anchor.y + card.anchor.height - (r.bottom + gutter)) < 1, 'its card isn’t below the gap: ' + JSON.stringify(card.anchor) + ' tab bottom ' + r.bottom);
         el.dispatchEvent(new doc.defaultView.MouseEvent('mouseleave'));
         asked.length = 0;
         const front = doc.querySelector('.tab.focused');
         const f = front.getBoundingClientRect();
         front.dispatchEvent(new doc.defaultView.MouseEvent('mouseenter'));
         const frontCard = await until(() => asked[0], 3000).catch(() => null);
         expect(frontCard && Math.abs(frontCard.anchor.y + frontCard.anchor.height - f.bottom) < 1, 'the selected tab’s card moved: ' + JSON.stringify(frontCard?.anchor) + ' tab bottom ' + f.bottom);
         front.dispatchEvent(new doc.defaultView.MouseEvent('mouseleave'));
       } finally {
         s.showPreview = show;
         s.hidePreview?.({ instant: true });
       }
     } finally {
       s.askToClose([tab, other].filter((t) => s.tabs.has(t.id)));
     }`,
  ],
  [
    "the strip: what's in the selected tab (its title and close button; pinned, its icon) is level with the other tabs', while the tab itself still reaches down to the toolbar",
    `const ui = s.shellView.frame.contentDocument;
     const gutter = parseFloat(ui.defaultView.getComputedStyle(ui.documentElement).getPropertyValue('--gutter'));
     const elOf = (tab) => ui.querySelector('.tab[data-id="' + s.groupForTab(tab.id)?.id + '"]');
     const middle = (el) => {
       const r = el.getBoundingClientRect();
       return r.height ? r.top + r.height / 2 : null;
     };
     const level = (front, back, parts, what) => {
       const a = front.getBoundingClientRect();
       const b = back.getBoundingClientRect();
       expect(Math.abs(a.top - b.top) < 1 && Math.abs(a.bottom - b.bottom - gutter) < 1, what + ': the selected tab doesn’t reach down to the toolbar: ' + a.top + '..' + a.bottom + ' beside ' + b.top + '..' + b.bottom);
       let compared = 0;
       for (const part of parts) {
         const [mine, its] = [middle(front.querySelector(part)), middle(back.querySelector(part))];
         if (mine === null || its === null) continue;
         compared++;
         expect(Math.abs(mine - its) < 0.5, what + ': the selected tab’s ' + part + ' is ' + (mine - its) + 'px below the other’s');
       }
       expect(compared, what + ': nothing in them to compare');
     };
     // (Loaded, and no longer changing in height or place.)
     const settled = (...tabs) => until(() => tabs.every((tab) => elOf(tab) && !elOf(tab).classList.contains('loading') && !elOf(tab).getAnimations().length), 15000).catch(() => expect(false, 'the tabs are still loading or moving'));
     const pin = (tab, pinned) => {
       s.groupForTab(tab.id).pinned = pinned;
       s.orderGroups();
       s.sendState();
     };
     const first = s.newTopTab();
     const second = s.newTopTab();
     try {
       await until(() => elOf(second)?.classList.contains('focused') && elOf(first) && !elOf(first).classList.contains('focused'), 3000);
       await settled(first, second);
       level(elOf(second), elOf(first), ['.title', '.close'], 'two tabs');
       for (const tab of [first, second]) pin(tab, true);
       await until(() => elOf(first)?.classList.contains('pinned') && elOf(second)?.classList.contains('pinned') && elOf(second).classList.contains('focused'), 3000);
       await settled(first, second);
       level(elOf(second), elOf(first), ['.favicon', '.globe'], 'two pinned tabs');
     } finally {
       for (const tab of [first, second]) if (s.tabs.has(tab.id)) pin(tab, false);
       s.askToClose([first, second].filter((t) => s.tabs.has(t.id)));
     }`,
  ],
  [
    'site icons: one that can’t be made out on the dark theme, all but black, has a light backing there, in the strip and in history; on the light theme it hasn’t, nor has one that’s clear, the next page’s in the same tab',
    `const DARK = 'ui.systemUsesDarkTheme';
     const tab = s.newTopTab();
     const doc = s.shellView.frame.contentDocument;
     const icon = () => doc.querySelector('.tab[data-id="' + s.groupForTab(tab.id)?.id + '"] .favicon');
     const backing = (el) => el.ownerDocument.defaultView.getComputedStyle(el).backgroundColor;
     const theme = async (dark) => {
       Services.prefs.setIntPref(DARK, dark ? 1 : 0);
       await until(() => doc.defaultView.matchMedia('(prefers-color-scheme: dark)').matches === dark, 5000).catch(() => expect(false, 'the theme isn’t ' + (dark ? 'dark' : 'light')));
     };
     const open = async (path) => {
       const url = '` +
      SIGN_IN +
      `' + path;
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
     };
     let history = null;
     try {
       await theme(true);
       await open('/dark-icon');
       await until(() => icon()?.classList.contains('dark-icon'), 5000).catch(() => expect(false, 'not found to be dark: ' + icon()?.src.slice(0, 60)));
       expect(backing(icon()) === 'rgb(232, 232, 234)', 'on the dark theme, behind it: ' + backing(icon()));
       s.openHistoryPage();
       history = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.endsWith('/history.html')), 10000);
       const row = () => [...(history.gtab.linkedBrowser.contentDocument?.querySelectorAll('.visit') ?? [])].find((el) => el.querySelector('a.title')?.href.endsWith('/dark-icon'));
       await until(() => row()?.querySelector('.icon img.dark-icon'), 10000).catch(() => expect(false, 'not found to be dark in history: ' + (row()?.querySelector('.icon').innerHTML ?? 'not listed')));
       await theme(false);
       expect(backing(icon()) === 'rgba(0, 0, 0, 0)', 'on the light theme, behind it: ' + backing(icon()));
       await theme(true);
       await open('/article');
       await until(() => icon()?.naturalWidth && !icon().classList.contains('dark-icon'), 5000).catch(() => expect(false, 'a clear one after it has a backing still'));
     } finally {
       Services.prefs.clearUserPref(DARK);
       s.askToClose([tab, history].filter((t) => t && s.tabs.has(t.id)));
     }`,
  ],
  [
    "the taskbar button's jump list: after a new tab and window, a private tab, a private window (ours: Firefox's private browsing window had Firefox's page); chosen with the browser running, each happens in the window in front, Firefox opening no window of its own; a private window's tabs share one sandbox, and it's marked so",
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { PrivateBrowsingUtils } = ChromeUtils.importESModule('resource://gre/modules/PrivateBrowsingUtils.sys.mjs');
     // (Firefox's tasks, as its jump list has them: WindowsJumpLists.sys.mjs.)
     const tasks = [
       { title: 'Open new tab', args: ['-new-tab', 'about:blank'], iconIndex: 3, open: true, close: true },
       { title: 'Open new window', args: ['-browser'], iconIndex: 2, open: true, close: true },
       { title: 'New private window', args: ['-private-window'], iconIndex: 4, open: true, close: true },
     ];
     const flags = (list) => list.map((t) => (t.mosaicArgs ?? t.args)[0]).join();
     expect(Profiles.ownTasks(tasks), 'nothing changed');
     expect(flags(tasks) === '-new-tab,-browser,-mosaic-private-tab,-mosaic-private-window', 'its tasks: ' + flags(tasks));
     expect(tasks.map((t) => t.title).join() === 'Open new tab,Open new window,New private tab,New private window', 'their titles: ' + tasks.map((t) => t.title).join());
     expect(!Profiles.ownTasks(tasks) && tasks.length === 4, 'made twice');
     const without = [{ title: 'Open new tab', args: ['-new-tab', 'about:blank'] }];
     Profiles.ownTasks(without);
     expect(flags(without) === '-new-tab,-mosaic-private-tab,-mosaic-private-window', 'without Firefox’s private window: ' + flags(without));
     // Chosen, with the browser running.
     const handler = Cc['@mosaic-browser/profiles-link-clh;1'].createInstance(Ci.nsICommandLineHandler);
     const run = (flag) => {
       const line = Cu.createCommandLine([flag], null, Ci.nsICommandLine.STATE_REMOTE_AUTO);
       handler.handle(line);
       expect(line.preventDefault, flag + ': Firefox would open a window too');
     };
     const newTab = async (flag) => {
       const before = new Set(s.tabs.keys());
       run(flag);
       return until(() => [...s.tabs.values()].find((t) => !before.has(t.id)), 5000).catch(() => null);
     };
     const newWindow = async (flag, kind) => {
       const windows = new Set(Mosaic.shells);
       run(flag);
       return until(() => [...Mosaic.shells].find((x) => !windows.has(x) && x.kind === kind && x.shown), 20000).catch(() => null);
     };
     const opened = [];
     try {
       const privateTab = await newTab('-mosaic-private-tab');
       opened.push(privateTab);
       expect(privateTab && s.sandboxOf(privateTab)?.private, 'no private tab: ' + JSON.stringify(privateTab && s.sandboxOf(privateTab)));
       const p = await newWindow('-mosaic-private-window', 'private');
       opened.push(p);
       expect(p, 'no private window of ours');
       expect(!PrivateBrowsingUtils.isWindowPrivate(p.window), 'Firefox’s private browsing window');
       const p1 = await until(() => p.focusedTab(), 5000);
       expect(p.sandboxOf(p1)?.private && p.isNewTabPage(p1), 'its tab isn’t a private one on our new tab page: ' + p.urlOf(p1));
       const p2 = p.newTopTab();
       expect(p2.gtab.userContextId === p1.gtab.userContextId, 'a new tab of it isn’t in its private sandbox');
       const mark = p.shellView.frame.contentDocument.getElementById('window-kind');
       await until(() => !mark.hidden && mark.dataset.kind === 'private', 5000).catch(() => expect(false, 'not marked a private window: ' + mark.dataset.kind));
       expect(mark.getAttribute('aria-label') === 'Private window', 'its mark’s label: ' + mark.getAttribute('aria-label'));
     } finally {
       for (const x of opened) {
         if (!x) continue;
         if (x.window) {
           if (Mosaic.shells.has(x)) x.window.close();
         } else if (s.tabs.has(x.id)) s.askToClose([x]);
       }
       await until(() => opened.every((x) => !x?.window || !Mosaic.shells.has(x)), 10000).catch(() => {});
       s.window.focus();
     }`,
  ],
  [
    'a task for Tor that 1.1.3 left in the taskbar button’s jump list, chosen: no normal window opens as if it were; that there’s no Tor any more is said, a click beside it doing nothing, and a private tab or window opens only if it’s asked for',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const handler = Cc['@mosaic-browser/profiles-link-clh;1'].createInstance(Ci.nsICommandLineHandler);
     const choose = async (flag, button) => {
       const line = Cu.createCommandLine([flag], null, Ci.nsICommandLine.STATE_REMOTE_AUTO);
       handler.handle(line);
       expect(line.preventDefault, flag + ': Firefox would open a normal window');
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'tor-gone', 5000).catch(() => expect(false, flag + ': nothing said: ' + s.menu?.kind));
       const text = s.menuView.frame.contentDocument.body.textContent;
       expect(text.includes('no longer has Tor') && text.includes('see your IP address') && text.includes(button), flag + ': what’s said: ' + text);
       expect(s.menu.stays, flag + ': a click beside it puts it away');
     };
     const tabs = new Set(s.tabs.keys());
     const windows = new Set(Mosaic.shells);
     let tab = null;
     let shell = null;
     try {
       await choose('-mosaic-tor-tab', 'New private tab');
       s.runAskAction('cancel', '{}');
       await wait(500);
       expect(s.tabs.size === tabs.size && Mosaic.shells.size === windows.size, 'cancelled, and something opened');
       await choose('-mosaic-tor-tab', 'New private tab');
       expect(s.tabs.size === tabs.size, 'a tab opened before it was asked for');
       s.runAskAction('open', '{}');
       tab = await until(() => [...s.tabs.values()].find((t) => !tabs.has(t.id)), 5000).catch(() => null);
       expect(tab && s.sandboxOf(tab)?.private, 'no private tab: ' + JSON.stringify(tab && s.sandboxOf(tab)));
       await choose('-mosaic-tor-window', 'New private window');
       s.runAskAction('open', '{}');
       shell = await until(() => [...Mosaic.shells].find((x) => !windows.has(x) && x.kind === 'private' && x.shown), 20000).catch(() => null);
       expect(shell, 'no private window');
     } finally {
       if (s.menu) s.closeMenu({ refocus: false });
       if (tab && s.tabs.has(tab.id)) s.askToClose([tab]);
       if (shell && Mosaic.shells.has(shell)) shell.window.close();
       await until(() => !shell || !Mosaic.shells.has(shell), 10000).catch(() => {});
       s.window.focus();
     }`,
  ],
  [
    'tab cards and dragging: pressing a tab takes its card away at once (not faded out); none is asked for while a tab is pressed, and resting on one asks again once it’s let go; the copy of a dragged tab shows its page’s last picture at once, then one taken now',
    `const w = s.shellView.frame.contentWindow;
     const doc = w.document;
     s.newTopTab();
     await until(() => s.groups.length >= 2);
     const [a, b] = s.groups.slice(-2);
     const elOf = (g) => [...doc.querySelectorAll('.tab')].find((el) => el.dataset.id === g.id);
     await until(() => elOf(a) && elOf(b));
     const point = (el) => {
       const r = el.getBoundingClientRect();
       return { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 };
     };
     const asked = [];
     const hid = [];
     const show = s.showPreview;
     const hide = s.hidePreview;
     s.showPreview = function (target, ...rest) {
       asked.push(target.groupId ?? target.tabId);
       return show.call(this, target, ...rest);
     };
     s.hidePreview = function (options) {
       const result = hide.call(this, options);
       hid.push({ instant: Boolean(options?.instant), visible: this.previewView.getVisible() });
       return result;
     };
     try {
       elOf(a).dispatchEvent(new w.MouseEvent('mouseenter'));
       await until(() => s.preview?.shown && s.previewView.getVisible(), 5000).catch(() => expect(false, 'no card for a tab rested on'));
       const pressAt = hid.length;
       elOf(a).dispatchEvent(new w.PointerEvent('pointerdown', { bubbles: true, button: 0, buttons: 1, pointerId: 1, ...point(elOf(a)) }));
       elOf(a).dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0, buttons: 1, ...point(elOf(a)) }));
       await until(() => hid.length > pressAt, 2000).catch(() => expect(false, 'pressing a tab didn’t take its card away'));
       expect(hid[pressAt].instant && !hid[pressAt].visible, 'the card faded out instead of going at once: ' + JSON.stringify(hid.slice(pressAt)));
       const before = asked.length;
       elOf(a).dispatchEvent(new w.MouseEvent('mouseleave'));
       elOf(b).dispatchEvent(new w.MouseEvent('mouseenter'));
       await wait(900);
       expect(asked.length === before && !s.previewView.getVisible(), 'a card was asked for while a tab was pressed: ' + asked.slice(before).join());
       doc.dispatchEvent(new w.PointerEvent('pointerup', { bubbles: true, button: 0, pointerId: 1 }));
       elOf(b).dispatchEvent(new w.MouseEvent('mouseleave'));
       elOf(b).dispatchEvent(new w.MouseEvent('mouseenter'));
       await until(() => asked.length > before, 3000).catch(() => expect(false, 'no card asked for once the tab was let go'));
       elOf(b).dispatchEvent(new w.MouseEvent('mouseleave'));
     } finally {
       s.showPreview = show;
       s.hidePreview = hide;
       s.hidePreview({ instant: true });
     }
     const tab = s.tabs.get(a.layout.tabs()[0]);
     const kept = tab.thumbnail;
     const PICTURE = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
     tab.thumbnail = PICTURE;
     if (!s.ghostPanel) s.makeGhost();
     const sent = [];
     const send = s.ghostView.webContents.send;
     s.ghostView.webContents.send = (channel, ...args) => {
       sent.push([channel, args]);
       return send(channel, ...args);
     };
     try {
       s.showGhost({ title: 'Dragged', width: 160, height: 32, radius: 8, grab: { x: 10, y: 10 } }, s.dragPicture({ tabId: tab.id, split: false }, 160));
       const first = sent.find(([channel]) => channel === 'ghost:pictures');
       expect(first?.[1][0][0] === PICTURE, 'the copy didn’t get the page’s last picture at once: ' + sent.map(([channel]) => channel).join());
       await until(() => sent.filter(([channel]) => channel === 'ghost:pictures').length >= 2, 5000).catch(() => expect(false, 'no picture taken now followed'));
     } finally {
       s.ghostView.webContents.send = send;
       s.hideGhost();
       if (tab.thumbnail === PICTURE) tab.thumbnail = kept;
     }`,
  ],
  [
    'dragging tabs one after another: a tab let go of a moment ago (still settling) doesn’t hold up the next drag, and what’s left of the drop (its copy’s landing) doesn’t take away the next one’s copy',
    `const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const doc = s.shellView.frame.contentDocument;
     while (s.stripGroups().length < 3) {
       s.newTopTab();
       await wait(300);
     }
     const [a, b] = s.stripGroups().slice(-2);
     const elOf = (g) => [...doc.querySelectorAll('.tab')].find((el) => el.dataset.id === g.id);
     await until(() => elOf(a) && elOf(b));
     await wait(500);
     // (The pointer, as the browser asks Windows for it: where these events are, in this window.)
     let point = null;
     let holding = false;
     const held = Native.mainButtonHeld;
     const cursorIn = Native.cursorIn;
     Native.mainButtonHeld = () => holding;
     Native.cursorIn = (win) => (win === window && point ? { x: point[0], y: point[1] } : null);
     const started = [];
     const hidden = [];
     const start = s.startTabDrag;
     s.startTabDrag = function (...args) {
       started.push(performance.now());
       return start.apply(this, args);
     };
     if (!s.ghostPanel) s.makeGhost();
     const send = s.ghostView.webContents.send;
     s.ghostView.webContents.send = (channel, ...args) => {
       if (channel === 'ghost:hide') hidden.push(performance.now());
       return send(channel, ...args);
     };
     const spot = (g) => {
       const f = s.shellView.frame.getBoundingClientRect();
       const r = elOf(g).getBoundingClientRect();
       return [f.left + r.left + r.width / 2, f.top + r.top + r.height / 2];
     };
     const press = async (g) => {
       const [x, y] = spot(g);
       holding = true;
       point = [x, y];
       window.synthesizeMouseEvent('mousedown', x, y, { button: 0, clickCount: 1 });
       for (const dx of [4, 10, 16]) {
         await wait(16);
         point = [x + dx, y];
         window.synthesizeMouseEvent('mousemove', x + dx, y, { button: 0, buttons: 1 });
       }
     };
     const letGo = () => {
       window.synthesizeMouseEvent('mouseup', point[0], point[1], { button: 0, clickCount: 1 });
       holding = false;
     };
     try {
       await press(b);
       await until(() => started.length === 1, 2000).catch(() => expect(false, 'the first drag didn’t start'));
       await wait(100);
       letGo();
       await until(() => !Mosaic.drag, 2000).catch(() => expect(false, 'the first drag didn’t end'));
       await wait(30);
       const second = performance.now();
       await press(a);
       await until(() => started.length === 2, 300).catch(() => expect(false, 'the next drag was held up: ' + (started[1] ? Math.round(started[1] - second) + ' ms' : 'not started')));
       const since = performance.now();
       await wait(700);
       expect(Boolean(Mosaic.drag), 'the next drag ended by itself');
       expect(!hidden.some((t) => t > since), 'the first drop took the next drag’s copy away');
       letGo();
       await until(() => !Mosaic.drag, 2000);
     } finally {
       holding = false;
       Native.mainButtonHeld = held;
       Native.cursorIn = cursorIn;
       s.startTabDrag = start;
       s.ghostView.webContents.send = send;
       if (Mosaic.drag) s.endDrag(false);
       s.hideGhost();
     }`,
  ],
  [
    'dragging a tab while another loads: the strip marked as a tab moves (tab-moving), the loading rings (whose moving dashes redraw the strip every frame) still meanwhile, running again once it’s let go',
    `const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const doc = s.shellView.frame.contentDocument;
     while (s.stripGroups().length < 3) {
       s.newTopTab();
       await wait(300);
     }
     const [a, b] = s.stripGroups().slice(-2);
     const elOf = (g) => [...doc.querySelectorAll('.tab')].find((el) => el.dataset.id === g.id);
     await until(() => elOf(a) && elOf(b));
     await wait(500);
     let point = null;
     let holding = false;
     const held = Native.mainButtonHeld;
     const cursorIn = Native.cursorIn;
     Native.mainButtonHeld = () => holding;
     Native.cursorIn = (win) => (win === window && point ? { x: point[0], y: point[1] } : null);
     // (One loading in the background: its ring round it.)
     const loading = elOf(a);
     loading.classList.add('loading');
     const ring = () => doc.defaultView.getComputedStyle(loading.querySelector('.tab-ring .ring-flow')).animationPlayState;
     try {
       expect(ring() === 'running', 'its ring isn’t moving to start with: ' + ring());
       const f = s.shellView.frame.getBoundingClientRect();
       const r = elOf(b).getBoundingClientRect();
       const [x, y] = [f.left + r.left + r.width / 2, f.top + r.top + r.height / 2];
       holding = true;
       point = [x, y];
       window.synthesizeMouseEvent('mousedown', x, y, { button: 0, clickCount: 1 });
       for (const dx of [4, 10, 16, 40]) {
         await wait(16);
         point = [x + dx, y];
         window.synthesizeMouseEvent('mousemove', x + dx, y, { button: 0, buttons: 1 });
       }
       await until(() => Mosaic.drag, 2000).catch(() => expect(false, 'no drag started'));
       await until(() => doc.documentElement.classList.contains('tab-moving'), 2000).catch(() => expect(false, 'the strip isn’t marked as a tab moves'));
       expect(ring() === 'paused', 'the loading ring still moves during the drag: ' + ring());
       window.synthesizeMouseEvent('mouseup', point[0], point[1], { button: 0, clickCount: 1 });
       holding = false;
       await until(() => !Mosaic.drag, 2000).catch(() => expect(false, 'the drag didn’t end'));
       await until(() => !doc.documentElement.classList.contains('tab-moving'), 3000).catch(() => expect(false, 'the strip still marked once it’s let go'));
       expect(ring() === 'running', 'the loading ring didn’t move again: ' + ring());
     } finally {
       holding = false;
       Native.mainButtonHeld = held;
       Native.cursorIn = cursorIn;
       loading.classList.remove('loading');
       if (Mosaic.drag) s.endDrag(false);
       s.hideGhost();
     }`,
  ],
  [
    'dragging a tab along the strip while the selected one loads: the ring round the selected tab and its page hidden and not traced again as the highlight slides, traced where the tab is once it’s let go; nothing redrawn while it’s held still over an open space',
    `const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const doc = s.shellView.frame.contentDocument;
     const win = doc.defaultView;
     while (s.stripGroups().length < 4) {
       s.newTopTab();
       await wait(300);
     }
     const [a, , c] = s.stripGroups();
     s.activateGroup(a.id);
     const elOf = (g) => [...doc.querySelectorAll('.tab')].find((el) => el.dataset.id === g.id);
     await until(() => elOf(a)?.classList.contains('focused') && elOf(c));
     await wait(700);
     let point = null;
     let holding = false;
     const held = Native.mainButtonHeld;
     const cursorIn = Native.cursorIn;
     Native.mainButtonHeld = () => holding;
     Native.cursorIn = (w) => (w === window && point ? { x: point[0], y: point[1] } : null);
     const highlight = doc.getElementById('tab-highlight');
     const ring = doc.getElementById('card-ring');
     const path = () => ring.querySelector('path').getAttribute('d');
     // (The page shown as loading, whatever the state says.)
     const keep = new win.MutationObserver(() => doc.body.classList.contains('page-loading') || doc.body.classList.add('page-loading'));
     doc.body.classList.add('page-loading');
     keep.observe(doc.body, { attributes: true, attributeFilter: ['class'] });
     let records = 0;
     const watch = new win.MutationObserver((list) => (records += list.length));
     try {
       win.traceCardRing();
       const before = path();
       expect(before && win.getComputedStyle(ring).visibility === 'visible', 'no ring to start with');
       const f = s.shellView.frame.getBoundingClientRect();
       const r = elOf(c).getBoundingClientRect();
       const first = elOf(a).getBoundingClientRect();
       const left = highlight.style.left;
       const [x, y] = [f.left + r.left + r.width / 2, f.top + r.top + r.height / 2];
       holding = true;
       point = [x, y];
       window.synthesizeMouseEvent('mousedown', x, y, { button: 0, clickCount: 1 });
       for (const dx of [4, 10, 16, 40]) {
         await wait(16);
         point = [x - dx, y];
         window.synthesizeMouseEvent('mousemove', x - dx, y, { button: 0, buttons: 1 });
       }
       await until(() => Mosaic.drag, 2000).catch(() => expect(false, 'no drag started'));
       // In front of the selected tab, which makes room.
       point = [f.left + first.left + 12, y];
       await until(() => doc.querySelector('.tab-slot.open') && highlight.style.left !== left, 3000).catch(() => expect(false, 'the selected tab didn’t make room: ' + left + ' ' + highlight.style.left));
       await wait(700);
       expect(win.getComputedStyle(ring).visibility === 'hidden', 'the ring shows during the drag');
       expect(path() === before, 'the ring was traced again during the drag');
       watch.observe(highlight, { attributes: true });
       watch.observe(ring, { attributes: true, subtree: true });
       await wait(400);
       expect(doc.querySelector('.tab-slot.open'), 'the space closed');
       expect(records === 0, 'redrawn while held still: ' + records);
       window.synthesizeMouseEvent('mouseup', point[0], point[1], { button: 0, clickCount: 1 });
       holding = false;
       await until(() => !Mosaic.drag, 2000).catch(() => expect(false, 'the drag didn’t end'));
       await until(() => win.getComputedStyle(ring).visibility === 'visible', 3000).catch(() => expect(false, 'the ring still hidden once it’s let go'));
       const radius = parseFloat(win.getComputedStyle(doc.documentElement).getPropertyValue('--radius'));
       await until(() => Math.abs(parseFloat(path().slice(2)) - radius - highlight.getBoundingClientRect().left) < 1, 3000).catch(() => expect(false, 'the ring isn’t where the tab is: ' + path().slice(0, 20) + ', at ' + highlight.getBoundingClientRect().left));
     } finally {
       watch.disconnect();
       keep.disconnect();
       doc.body.classList.remove('page-loading');
       holding = false;
       Native.mainButtonHeld = held;
       Native.cursorIn = cursorIn;
       if (Mosaic.drag) s.endDrag(false);
       s.hideGhost();
       // (Off the tab, whose card would be over the page for the checks after.)
       window.synthesizeMouseEvent('mousemove', window.innerWidth / 2, window.innerHeight / 2, {});
       s.cancelPreviews({ instant: true });
     }`,
  ],
  [
    'a tab’s drag follows the pointer on frames, not only on its timer (which waits behind a loading page): followed with the timer stopped, nothing done on a frame while the pointer’s still, and the timer there for the rest',
    `const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const doc = s.shellView.frame.contentDocument;
     while (s.stripGroups().length < 4) {
       s.newTopTab();
       await wait(300);
     }
     const c = s.stripGroups()[2];
     const elOf = (g) => [...doc.querySelectorAll('.tab')].find((el) => el.dataset.id === g.id);
     await until(() => elOf(c));
     await wait(500);
     let point = null;
     let holding = false;
     const held = Native.mainButtonHeld;
     const cursorIn = Native.cursorIn;
     const cursor = Native.cursor;
     Native.mainButtonHeld = () => holding;
     Native.cursorIn = (w) => (w === window && point ? { x: point[0], y: point[1] } : null);
     Native.cursor = () => (point ? { x: point[0], y: point[1] } : null);
     const route = s.routeDrag;
     let routed = 0;
     s.routeDrag = function (...args) {
       routed++;
       return route.apply(this, args);
     };
     try {
       const f = s.shellView.frame.getBoundingClientRect();
       const r = elOf(c).getBoundingClientRect();
       const [x, y] = [f.left + r.left + r.width / 2, f.top + r.top + r.height / 2];
       holding = true;
       point = [x, y];
       window.synthesizeMouseEvent('mousedown', x, y, { button: 0, clickCount: 1 });
       for (const dx of [4, 10, 16, 40]) {
         await wait(16);
         point = [x - dx, y];
         window.synthesizeMouseEvent('mousemove', x - dx, y, { button: 0, buttons: 1 });
       }
       await until(() => Mosaic.drag, 2000).catch(() => expect(false, 'no drag started'));
       expect(Mosaic.drag.timer, 'no timer for a window out of sight');
       window.clearInterval(Mosaic.drag.timer);
       await wait(300);
       routed = 0;
       await wait(300);
       expect(routed === 0, 'looked again on frames with the pointer still: ' + routed);
       const to = point[0] - 60;
       point = [to, y];
       await until(() => Math.abs(Mosaic.drag?.over?.x - (to - f.left)) < 1, 1000).catch(() => expect(false, 'not followed without its timer: ' + Mosaic.drag?.over?.x + ', for ' + (to - f.left)));
       // (Let go: seen on the next frame the pointer moves on.)
       holding = false;
       point = [to - 5, y];
       await until(() => !Mosaic.drag, 1000).catch(() => expect(false, 'its end not seen on a frame'));
       window.synthesizeMouseEvent('mouseup', point[0], point[1], { button: 0, clickCount: 1 });
     } finally {
       holding = false;
       delete s.routeDrag;
       if (s.routeDrag !== route) s.routeDrag = route;
       Native.mainButtonHeld = held;
       Native.cursorIn = cursorIn;
       Native.cursor = cursor;
       if (Mosaic.drag) s.endDrag(false);
       s.hideGhost();
       window.synthesizeMouseEvent('mousemove', window.innerWidth / 2, window.innerHeight / 2, {});
       s.cancelPreviews({ instant: true });
     }`,
  ],
  [
    'windows: a new tab opened the moment a new window shows keeps its own page; the window’s first page loads in its first tab',
    `const url = '` +
      SIGN_IN +
      `/done?at-once';
     const win = s.window.OpenBrowserWindow();
     // (Firefox's own start, which loads that first page, held back till well
     // after the rest of it: the order a slow computer can have them in.)
     win.pbArrival = ({ window: opened }) => {
       const start = opened.gBrowserInit._boundDelayedStartup;
       if (!start) return;
       opened.removeEventListener('MozAfterPaint', start);
       opened.setTimeout(start, 500);
     };
     try {
       // (Looked at again and again, with no wait between: this is about its first moment.)
       for (const end = Date.now() + 20000; !win.pbShell?.shown && Date.now() < end; ) await wait(0);
       const p = win.pbShell;
       expect(p?.shown, 'the window not shown');
       const [first] = [...p.tabs.values()];
       const tab = p.newTopTab();
       p.load(tab, url);
       await win.delayedStartupPromise;
       await until(() => p.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 10000).catch(() => expect(false, 'the new tab shows ' + p.urlOf(tab)));
       await until(() => first.page, 10000).catch(() => expect(false, 'the first tab shows ' + p.urlOf(first)));
     } finally {
       win.close();
     }`,
  ],
  [
    'the tab strip: more tabs than fit at their narrowest scroll sideways, never under the new tab and window buttons; the selected one brought into view, an end faded with tabs beyond it, the wheel scrolling the row, and the highlight hidden once its tab is out of sight',
    `const doc = s.shellView.frame.contentDocument;
     const w = doc.defaultView;
     const tabs = doc.getElementById('tabs');
     const before = s.groups.length;
     const opened = [];
     try {
       for (let i = 0; i < 60; i++) opened.push(s.newTopTab());
       await until(() => tabs.scrollWidth > tabs.clientWidth + 100, 5000).catch(() => expect(false, 'the row doesn’t scroll: ' + tabs.scrollWidth + ' ' + tabs.clientWidth));
       // (Scrolled to smoothly, as long as that takes: longer on a slow computer.)
       const inSight = () => {
         const row = tabs.getBoundingClientRect();
         const selected = tabs.querySelector('.tab.focused')?.getBoundingClientRect();
         return selected && selected.left >= row.left - 1 && selected.right <= row.right + 1;
       };
       await until(() => !tabs.querySelector('.entering') && inSight(), 30000).catch(() => expect(false, 'the selected tab out of sight'));
       const row = tabs.getBoundingClientRect();
       const plus = doc.getElementById('new-tab').getBoundingClientRect();
       const controls = doc.getElementById('window-controls').getBoundingClientRect();
       expect(row.right <= plus.left + 1 && plus.right <= controls.left + 1, 'tabs under the buttons: the row ends at ' + Math.round(row.right) + ', + at ' + Math.round(plus.left) + ', the window’s at ' + Math.round(controls.left));
       await until(() => tabs.style.getPropertyValue('--fade-left') === '24px', 3000).catch(() => expect(false, 'no fade at the start, with tabs beyond it'));
       const at = tabs.scrollLeft;
       tabs.querySelector('.tab').dispatchEvent(new w.WheelEvent('wheel', { deltaY: -2000, bubbles: true, cancelable: true }));
       await until(() => Math.abs(tabs.scrollLeft - at) > 500, 3000).catch(() => expect(false, 'the wheel didn’t scroll it'));
       await until(() => doc.getElementById('tab-highlight').style.visibility === 'hidden', 5000).catch(() => expect(false, 'the highlight shown, its tab out of sight'));
     } finally {
       for (const tab of opened) if (s.tabs.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     }
     await until(() => s.groups.length === before, 5000).catch(() => expect(false, 'its tabs not closed'));`,
  ],
  [
    'a pinned tab in a sandbox (private or not) is as wide as its icon and its mark; a plain one, as it was',
    `const ui = s.shellView.frame.contentDocument;
     const pin = (tab) => {
       s.groupForTab(tab.id).pinned = true;
       s.orderGroups();
       s.sendState();
     };
     const opened = [];
     try {
     const plain = s.newTopTab();
     opened.push(plain);
     pin(plain);
     s.runCommand('new-private-tab');
     await until(() => s.sandboxOf(s.focusedTab())?.private);
     const boxed = s.focusedTab();
     opened.push(boxed);
     pin(boxed);
     const elOf = (tab) => ui.querySelector('.tab[data-id="' + s.groupForTab(tab.id).id + '"]');
     await until(() => elOf(boxed)?.classList.contains('pinned') && elOf(boxed).classList.contains('sandboxed') && elOf(plain)?.classList.contains('pinned'));
     // (Come to their widths, however long that takes a slow machine to draw.)
     await until(() => [plain, boxed].every((tab) => !elOf(tab).getAnimations().length), 10000).catch(() => expect(false, 'still moving'));
     const el = elOf(boxed);
     const box = el.getBoundingClientRect();
     const mark = el.querySelector('.sandbox').getBoundingClientRect();
     expect(mark.width > 0 && mark.right <= box.right - 4 && mark.left >= box.left, 'its mark doesn’t fit: tab ' + Math.round(box.left) + '..' + Math.round(box.right) + ', mark ' + Math.round(mark.left) + '..' + Math.round(mark.right));
     expect(Math.round(elOf(plain).getBoundingClientRect().width) === 40, 'a plain pinned tab isn’t 40px');
     } finally {
     for (const tab of opened) {
       if (!s.tabs.has(tab.id)) continue;
       s.groupForTab(tab.id).pinned = false;
       s.askToClose([tab]);
     }
     }`,
  ],
  [
    'windows: a page’s pop-up is one of ours (our title bar, its tab, its page’s address not to be typed in; no new tab, sidebar or buttons), the size its page asked for, still its opener’s; a new tab or a link from it (privately too) opens in the window behind',
    `const url = '` +
      SIGN_IN +
      `/popup-opener';
     const began = Date.now();
     // (Says what didn't come, and how long in: one that hung once on GitHub said neither.)
     const missing = (what) => () => expect(false, what + ', ' + Math.round((Date.now() - began) / 1000) + ' s in');
     const tab = s.newTopTab();
     s.load(tab, url);
     await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000).catch(missing('its opener’s page didn’t load'));
     await until(() => s.focusedTab() === tab, 5000).catch(missing('its opener’s tab isn’t in front'));
     await wait(500);
     const pane = s.geometry.panes.find((p) => p.id === s.activeGroup().layout.focusedPaneId) ?? s.geometry.panes[0];
     for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, pane.rect.x + 40, pane.rect.y + 20, { button: 0, clickCount: 1 });
     const popup = await until(() => [...Services.wm.getEnumerator('navigator:browser')].find((w) => !w.toolbar.visible && w.pbShell?.shown), 15000).catch(() => null);
     try {
       if (!popup) missing('no pop-up of ours')();
       const ps = popup.pbShell;
       const page = '` +
      SIGN_IN +
      `/popup-page';
       await until(() => ps.urlOf(ps.focusedTab()) === page && !ps.focusedTab().gtab.hasAttribute('busy'), 15000).catch(missing('its page didn’t load'));
       const ui = ps.shellView.frame.contentDocument;
       const shown = (id) => ui.defaultView.getComputedStyle(ui.getElementById(id)).display !== 'none';
       expect(ps.popup && popup.document.documentElement.hasAttribute('customtitlebar'), 'its title bar isn’t ours');
       expect(ui.body.classList.contains('popup') && ui.getElementById('address').readOnly, 'its address can be typed in');
       expect(!shown('new-tab') && !shown('toolbar-end') && !shown('sidebar') && shown('reload') && shown('win-close') && ps.tabs.size === 1, 'its strip and toolbar aren’t a pop-up’s');
       // (A hotfix found: its button is in the window behind, not in the pop-up, where it would do nothing.)
       const { Updates } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Updates.sys.mjs');
       const hotfix = Updates.version().split('.').slice(0, 2).join('.') + '.999';
       const updateWas = Updates.state;
       try {
         Updates.set({ state: 'available', version: hotfix, size: 1, release: { version: hotfix } });
         for (const shell of [ps, s]) shell.sendState(); // (the pop-up first: it has drawn this by the time the other has)
         await until(() => !s.shellView.frame.contentDocument.getElementById('update').hidden, 5000).catch(() => expect(false, 'no update button in the window behind it'));
         expect(!shown('update'), 'the update button in a pop-up');
       } finally {
         Updates.set({ release: null }); // (the button gone again)
         Updates.state = updateWas;
       }
       const browser = ps.focusedTab().gtab.linkedBrowser;
       await until(() => browser.clientWidth === 420 && browser.clientHeight === 380, 5000).catch(() => expect(false, 'not the size its page asked for: ' + browser.clientWidth + ' by ' + browser.clientHeight));
       await until(() => tab.gtab.linkedBrowser.contentTitle === 'got hello', 5000).catch(() => expect(false, 'its page couldn’t tell its opener: ' + tab.gtab.linkedBrowser.contentTitle));
       const before = new Set(s.tabs.keys());
       ps.runCommand('new-tab');
       const added = await until(() => [...s.tabs.values()].find((t) => !before.has(t.id)), 5000).catch(() => null);
       expect(added && ps.tabs.size === 1, 'a new tab from it isn’t in the window behind it');
       s.askToClose([added]);
       ps.openFromPage(ps.focusedTab(), '` +
      SIGN_IN +
      `/login?from-popup', 'background');
       const linked = await until(() => [...s.tabs.values()].find((t) => (s.urlOf(t) ?? '').includes('from-popup')), 10000).catch(() => null);
       expect(linked && ps.tabs.size === 1, 'a link from it isn’t in the window behind it');
       s.askToClose([linked]);
       ps.openPrivately('` +
      SIGN_IN +
      `/login?private-from-popup');
       const privately = await until(() => [...s.tabs.values()].find((t) => (s.urlOf(t) ?? '').includes('private-from-popup')), 10000).catch(() => null);
       expect(privately && s.sandboxOf(privately)?.private && ps.tabs.size === 1, 'a link opened privately from it isn’t in the window behind it');
       s.askToClose([privately]);
     } finally {
       popup?.close();
       s.askToClose([tab]);
     }`,
    { notHeadlessOnLinux: 'headless there, a pop-up window has no title bar of ours' },
  ],
  [
    'pages: one hidden mid-switch is turned off through Firefox’s tab switcher (which asks it to draw again once it’s back), and the selected page, found not drawing, draws again (else left blank: the switcher’s “waiting to draw” mark hiding it)',
    `const one = s.newTopTab();
     s.load(one, '` +
      SIGN_IN +
      `/login?drawing-one');
     await until(() => !one.gtab.hasAttribute('busy') && s.urlOf(one).includes('drawing-one'), 15000);
     const two = s.newTopTab();
     s.load(two, '` +
      SIGN_IN +
      `/login?drawing-two');
     await until(() => !two.gtab.hasAttribute('busy') && s.urlOf(two).includes('drawing-two'), 15000);
     await wait(500);
     const drawing = (tab) => tab.gtab.linkedBrowser.docShellIsActive && tab.gtab.linkedBrowser.renderLayers;
     const marked = (tab) => ['blank', 'pendingpaint'].some((a) => tab.gtab.linkedBrowser.hasAttribute(a));
     try {
       // (A switch under way: the switcher there, tracking the pages.)
       const switcher = s.gBrowser._getSwitcher();
       expect(switcher.getTabState(two.gtab) === switcher.STATE_LOADED, 'the selected page isn’t drawing to begin with: ' + switcher.getTabState(two.gtab));
       s.showTab(one);
       await wait(50);
       const now = s.gBrowser._switcher;
       if (now) expect([now.STATE_UNLOADING, now.STATE_UNLOADED].includes(now.getTabState(two.gtab)), 'the switcher still takes the hidden page for drawing: ' + now.getTabState(two.gtab));
       s.showTab(two);
       await until(() => drawing(two) && !marked(two) && !s.gBrowser._switcher, 10000).catch(() => expect(false, 'the page back in front isn’t drawing: ' + JSON.stringify({ drawing: drawing(two), marked: marked(two), switcher: Boolean(s.gBrowser._switcher) })));
       // Its drawing turned off behind everything's back: drawn again.
       two.gtab.linkedBrowser.docShellIsActive = false;
       s.applyLayout();
       await until(() => drawing(two), 5000).catch(() => expect(false, 'the selected page, found not drawing, isn’t drawn again'));
     } finally {
       s.askToClose([one, two]);
     }`,
  ],
  [
    'medium: Quit asks first (quit-application-requested), and a cancel stops it',
    `let asked = 0;
     const observer = { observe(subject) { asked++; subject.QueryInterface(Ci.nsISupportsPRBool).data = true; } };
     Services.obs.addObserver(observer, 'quit-application-requested');
     try {
     s.runCommand('quit');
     expect(asked === 1, 'quitting didn’t ask first: ' + asked);
     } finally {
     Services.obs.removeObserver(observer, 'quit-application-requested');
     }`,
  ],
  [
    'audit 2026-11-11, what the window shows (S060, S098, S097, S073, S020, S019): a shortened host keeps its site whole; a question names the page asking, and one whose page has gone isn’t allowed; a dialog that’s not to take the keyboard doesn’t; a sidebar site gone elsewhere says so; a split’s pane gone to another site shows its bar; a tab using the camera is marked',
    `const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const uri = (url) => Services.io.newURI(url);
     let step = 'host';
     const opened = [];
     try {
       // S060: in the address bar, room for less than the host: whole labels go, never part of the site.
       expect(s.navState(s.focusedTab()).site !== undefined, 'no site in the address bar’s state');
       const doc = s.shellView.frame.contentDocument;
       const form = doc.getElementById('address-form');
       const display = doc.getElementById('address-display');
       // (Fitted as the bar's told its size has changed, with the next frame: so is an observer of the check's own, put on it now, after the bar's. Again, if the tab's own address came back meanwhile.)
       const shown = async (host, site, width) => {
         for (let i = 0; i < 5; i++) {
           form.classList.add('site');
           display.dataset.host = host;
           display.dataset.site = site;
           display.dataset.rest = '';
           display.style.width = width + 'px';
           await new Promise((resolve) => {
             const fitted = new doc.defaultView.ResizeObserver(() => {
               fitted.disconnect();
               resolve();
             });
             fitted.observe(display);
           });
           if (display.dataset.host === host) break;
         }
         return display.querySelector('.host').textContent;
       };
       try {
         for (const width of [150, 260, 330]) {
           const host = 'a.very.long.sub.login.secure-paypal.com';
           const text = await shown(host, 'secure-paypal.com', width);
           const whole = text === host || text === 'secure-paypal.com' || (text.startsWith('…') && host.endsWith('.' + text.slice(1)) && text.endsWith('secure-paypal.com'));
           expect(whole, 'at ' + width + 'px, shown as ' + text);
         }
         expect((await shown('secure-paypal.com', 'secure-paypal.com', 120)) === 'secure-paypal.com', 'a site cut into');
       } finally {
         display.style.width = '';
         s.sendStateSoon();
       }
       // S098: a question's site, the asking page's, though the tab's address says another; not allowed once the page's gone.
       step = 'question';
       const tab = s.newTopTab();
       opened.push(tab);
       s.load(tab, '${SIGN_IN}/done?question');
       await until(() => s.urlOf(tab).includes('/done?question') && tab.gtab.linkedBrowser.browsingContext?.currentWindowGlobal?.documentPrincipal?.URI?.spec?.includes('/done'), 10000);
       s.showTab?.(tab);
       const browser = tab.gtab.linkedBrowser;
       Object.defineProperty(browser, 'currentURI', { value: uri('https://trusted.example/'), configurable: true });
       let allowed = false;
       let ask = null;
       try {
         s.takeQuestion(() => ({ remove() {} }), [browser, 'geolocation', 'asks', 'geo-notification-icon', { callback: () => (allowed = true) }, [{ callback() {} }], { displayURI: false }]);
         ask = tab.asks.at(-1);
       } finally {
         delete browser.currentURI;
       }
       const page = new URL('${SIGN_IN}').host;
       expect(ask && ask.site === page, 'named as: ' + ask?.site);
       ask.pageId = -1;
       s.prompt = { askId: ask.id, tabId: tab.id, shown: true };
       s.answerPrompt(ask.id, 'allow');
       expect(!allowed && !tab.asks.includes(ask), 'allowed though its page has gone');
       // S097: a menu that's not to take the keyboard doesn't.
       step = 'keyboard';
       let given = 0;
       const give = s.giveFocus;
       s.giveFocus = (...args) => { given++; return give.apply(s, args); };
       try {
         s.openMenu({ kind: 'audit-check' }, { items: [{ id: 'x', label: 'x' }] }, { x: 20, y: 20 }, { focus: false });
         expect(given === 0, 'it took the keyboard');
       } finally {
         s.giveFocus = give;
         s.closeMenu({ refocus: false });
       }
       // S073: a sidebar site's page on another site says so.
       step = 'sidebar';
       const siteWas = Sidebar.site;
       try {
         Sidebar.site = () => ({ url: 'https://mail.example.com/' });
         const where = (url) => Object.assign(Object.create(s), { urlOf: () => url, sidebar: { panel: 'site:x' } }).sidebarSiteWhere({});
         const away = where('https://evil.example/login');
         expect(away.elsewhere && away.host === 'evil.example' && away.pinned === 'example.com', 'gone elsewhere: ' + JSON.stringify(away));
         const home = where('https://other.mail.example.com/inbox');
         expect(!home.elsewhere, 'its own site taken for another: ' + JSON.stringify(home));
       } finally {
         Sidebar.site = siteWas;
       }
       // S020: a split's pane gone to another site: its bar out a moment.
       step = 'pane bar';
       const bar = { shown: false, view: { setVisible() {}, webContents: { send() {} } } };
       const panes = Object.assign(Object.create(s), { geometry: { panes: [{ id: 'p', tabId: 7 }] }, bars: new Map([['p', bar]]), hangFrom() {}, hoverTimer: 1 });
       panes.flashBarOf({ id: 7 });
       expect(bar.shown && bar.until > Date.now(), 'its bar not shown');
       // S019: a tab using the camera, marked in the strip.
       step = 'camera';
       tab.gtab.setAttribute('sharing', 'camera');
       try {
         const group = s.groups.find((g) => g.layout.tabs().includes(tab.id));
         expect(s.groupSummary(group).capturing === true, 'not marked');
       } finally {
         tab.gtab.removeAttribute('sharing');
       }
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       for (const t of opened) if (s.tabs.has(t.id)) s.askToClose([t]);
     }`,
  ],
  [
    'tabs opened from a tab go where Settings says: after it in the order they’re opened (to start with), right after it (the newest first), or at the end of the strip',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const settings = Mosaic.settings;
     const opener = s.newTopTab({ userContextId: 0 });
     const tail = s.newTopTab({ userContextId: 0 });
     const opened = [];
     const open = () => {
       const t = s.openTab('about:blank', { userContextId: 0, place: () => {} });
       s.placeOpenedTab(t.id, opener.id, false);
       opened.push(t);
       return t;
     };
     const order = () => s.groups.map((g) => g.layout.tabs()[0]);
     const at = (t) => order().indexOf(t.id) - order().indexOf(opener.id);
     try {
       // (The opener, then another tab after it, so the end isn't right after the opener.)
       const groups = s.groups;
       const from = groups.indexOf(s.groupForTab(opener.id));
       expect(groups.indexOf(s.groupForTab(tail.id)) > from, 'the tab made second isn’t after the first');
       s.showTab(opener);
       await until(() => s.focusedTab() === opener, 5000);
       expect(settings.openedTabs() === 'after', 'to start with: ' + settings.openedTabs());
       s.openedChain = null;
       const a = open();
       const b = open();
       const c = open();
       expect(at(a) === 1 && at(b) === 2 && at(c) === 3, 'not in the order opened: ' + [at(a), at(b), at(c)].join());
       expect(s.focusedTab() === opener, 'one opened behind took the front');
       settings.set(s, 'openedTabs', 'next');
       expect(settings.openedTabs() === 'next' && (await settings.state?.())?.tabs?.openedTabs !== 'after', 'not set: ' + settings.openedTabs());
       const d = open();
       const e = open();
       expect(at(e) === 1 && at(d) === 2 && at(a) === 3, 'not right after it, the newest first: ' + [at(e), at(d), at(a)].join());
       settings.set(s, 'openedTabs', 'end');
       const f = open();
       expect(order().at(-1) === f.id && at(f) > at(tail), 'not at the end: ' + at(f) + ' of ' + order().length);
       settings.set(s, 'openedTabs', 'somewhere');
       expect(settings.openedTabs() === 'end', 'a place that isn’t one taken: ' + settings.openedTabs());
     } finally {
       s.store.setSetting('openedTabs', 'after');
       s.openedChain = null;
       s.askToClose([...opened, opener, tail].filter((t) => s.tabs.has(t.id)));
     }`,
  ],
  [
    'the loading ring: drawn in four narrow strips along its outline (a single tab’s, each pane’s), each clipped to its own, with no filter; never as one picture the size of the window or a pane, which took hundreds of MB of video memory on a large screen',
    `const doc = s.shellView.frame.contentDocument;
     const win = doc.defaultView;
     const before = s.groups.length;
     const tab = s.newTopTab();
     try {
       await until(() => s.groups.length === before + 1);
       s.load(tab, 'https://example.com/?ring');
       // (Traced as the page starts loading; its strips stay where they were put.)
       await until(() => doc.querySelector('#card-ring .ring-strip')?.hasAttribute('viewBox'), 20000).catch(() => expect(false, 'the tab’s ring never traced'));
       await until(() => s.urlOf(tab).includes('?ring') && !tab.gtab.hasAttribute('busy'), 20000);
       const narrow = (ring, whole, what) => {
         expect(ring && ring.localName !== 'svg', what + ': one SVG again');
         // (What fades or is filtered together is drawn together first, as large as all of it.)
         const held = win.getComputedStyle(ring);
         expect(held.opacity === '1' && held.filter === 'none' && held.maskImage === 'none', what + ': its strips drawn together (' + held.opacity + ', ' + held.filter + ')');
         const strips = [...ring.querySelectorAll('.ring-strip')];
         expect(strips.length === 4, what + ': ' + strips.length + ' strips');
         const rects = strips.map((strip) => strip.getBoundingClientRect());
         strips.forEach((strip, i) => {
           const r = rects[i];
           expect(win.getComputedStyle(strip).overflow === 'hidden', what + ': a strip isn’t clipped to its own');
           expect(r.width > 0 && r.height > 0 && Math.min(r.width, r.height) <= 80, what + ': a strip ' + Math.round(r.width) + ' by ' + Math.round(r.height));
           expect([...strip.children].every((p) => p.getAttribute('d')), what + ': a strip without the outline');
         });
         // (Together they go round all of it, and none is over another.)
         const across = Math.max(...rects.map((r) => r.right)) - Math.min(...rects.map((r) => r.left));
         const down = Math.max(...rects.map((r) => r.bottom)) - Math.min(...rects.map((r) => r.top));
         expect(across >= whole.width && down >= whole.height, what + ': its strips reach ' + Math.round(across) + ' by ' + Math.round(down) + ' of ' + Math.round(whole.width) + ' by ' + Math.round(whole.height));
         const over = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.01 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.01;
         expect(!rects.some((a, i) => rects.some((b, j) => j > i && over(a, b))), what + ': two strips over each other');
       };
       narrow(doc.getElementById('card-ring'), doc.getElementById('panes').getBoundingClientRect(), 'a tab’s ring');
       // A split: a ring for each pane, the same.
       s.runCommand('split-right');
       await until(() => doc.querySelectorAll('.pane-frame:not(.leaving)').length === 2 && [...doc.querySelectorAll('.pane-frame .ring-strip')].every((strip) => strip.hasAttribute('viewBox')), 10000).catch(() => expect(false, 'no outline for each pane'));
       await wait(600); // (the new pane slid in)
       for (const frame of doc.querySelectorAll('.pane-frame:not(.leaving)')) narrow(frame.querySelector('.loading-ring'), frame.getBoundingClientRect(), 'a pane’s ring');
       // No filter on any ring's streaks (a background tab's small one too): their glow is strokes.
       const rings = [...doc.querySelectorAll('#card-ring *, .loading-ring *, .tab-ring, .tab-ring *')];
       expect(rings.length > 0 && rings.every((el) => win.getComputedStyle(el).filter === 'none'), 'a filter on a ring');
       expect(doc.querySelector('#card-ring .ring-glow') && doc.querySelector('.tab-ring .ring-glow'), 'no glow drawn under the streaks');
     } finally {
       const group = s.groupForTab(tab.id);
       const tabs = (group ? group.layout.tabs().map((id) => s.tabs.get(id)) : [tab]).filter((t) => t && s.tabs.has(t.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
  ],
  [
    'audit 2026-11-11, unconfirmed lows, remote control (S209): a window driven from outside, as this one is by these checks, striped along its top',
    `const w = Services.wm.getMostRecentWindow('navigator:browser');
     expect(w.document.documentElement.hasAttribute('remotecontrol'), 'the window not marked remote-controlled');
     const band = w.getComputedStyle(w.document.body, '::after');
     expect(band.position === 'fixed' && parseFloat(band.height) > 0 && band.backgroundImage.includes('gradient'), 'no stripe: ' + band.height + ' ' + band.backgroundImage);`,
  ],
  [
    "medium: Closing a window: it stays open, and isn't marked to be forgotten, when Firefox says no",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const before = new Set(Mosaic.shells);
     s.window.OpenBrowserWindow();
     let other = null;
     try {
     other = await until(() => [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.groups.length), 20000);
     const w = other.window;
     const real = w.WindowIsClosing;
     w.WindowIsClosing = () => false;
     try {
     other.forgetOnClose = true;
     other.closeWindow();
     } finally {
     w.WindowIsClosing = real;
     }
     await wait(500);
     expect(!w.closed, 'closed though Firefox said no');
     expect(!other.forgetOnClose, 'still marked to be forgotten');
     other.closeWindow();
     await until(() => w.closed, 10000);
     } finally {
     if (other && !other.window.closed) other.window.close();
     }`,
  ],
  [
    "medium: A new window's arrival goes to the window it was opened for, not the first to start",
    `const a = s.window.OpenBrowserWindow();
     const b = s.window.OpenBrowserWindow();
     try {
     b.pbArrival = (shell) => { shell.pbTestArrived = true; };
     await until(() => a.pbShell?.shown && b.pbShell?.shown, 20000);
     expect(b.pbShell.pbTestArrived === true, 'its own window did not take it');
     expect(!a.pbShell.pbTestArrived, 'the other window took it');
     } finally {
     for (const w of [a, b]) if (w && !w.closed) w.close();
     }`,
  ],
  [
    "medium: a private tab asked for from a pop-up, with no browser's window, opens in a new window of its own: shown with exactly one tab, private, once Firefox's own start is done",
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const before = new Set(Mosaic.shells);
     const fake = Object.create(s);
     Object.defineProperty(fake, 'popup', { value: true });
     Object.defineProperty(fake, 'mainShell', { value: () => null });
     let other = null;
     try {
     const win = fake.runCommand('new-private-tab');
     expect(win && typeof win.pbArrival === 'function', 'the new window wasn’t given its own arrival');
     await until(() => (other = [...Mosaic.shells].find((x) => !before.has(x))), 20000);
     let atShown = null;
     await until(() => other.shown && (atShown = [...other.tabs.values()].map((t) => (other.sandboxOf(t)?.private ? 'private' : 'ordinary'))), 20000);
     expect(atShown.length === 1 && atShown[0] === 'private', 'shown with: ' + atShown.join(','));
     await other.window.delayedStartupPromise;
     await wait(800);
     const tabs = [...other.tabs.values()];
     expect(tabs.length === 1 && other.sandboxOf(tabs[0])?.private, 'after its start: ' + tabs.map((t) => t.gtab.userContextId + ' ' + other.urlOf(t)).join(', '));
     expect(![...before].some((x) => x.window.closed), 'another window went');
     } finally {
     if (other && !other.window.closed) {
     other.window.close();
     await until(() => !Mosaic.shells.has(other), 10000).catch(() => {});
     }
     }`,
  ],
  [
    "medium: 'Close all tabs' on the last window held up by the quit question: the window stays, and is marked not to come back only if the browser then quits, until the window is used again (a tab opened)",
    `const windows = [...Services.wm.getEnumerator(null)].filter((w) => !w.closed).length;
     if (windows !== 1) return;
     const granted = () => [...Services.obs.enumerateObservers('quit-application-granted')].length;
     const hold = { observe: (subject) => { if (subject instanceof Ci.nsISupportsPRBool) subject.data = true; } };
     const w = s.window;
     let opened = null;
     Services.obs.addObserver(hold, 'quit-application-requested');
     w.close = () => {};
     try {
     const before = granted();
     s.forgetOnClose = true;
     s.closeWindow();
     expect(!w.closed && !s.forgetOnClose, 'closed, or still set to be forgotten');
     expect(granted() === before + 1, 'not watching for the quit: ' + (granted() - before));
     Services.obs.removeObserver(hold, 'quit-application-requested');
     opened = s.newTopTab();
     await wait(200);
     expect(granted() === before, 'still watching for the quit after the window was used: ' + (granted() - before));
     } finally {
     try { Services.obs.removeObserver(hold, 'quit-application-requested'); } catch {}
     delete w.close;
     s.forgetOnClose = false;
     if (opened && s.tabs.has(opened.id)) s.gBrowser.removeTab(opened.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    'tearing a tab off: its new window where the pointer let go, in CSS pixels (the pointer’s are the screen’s), as its picture follows the pointer while it’s dragged',
    `const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const { cursor } = Native;
     const gb = s.gBrowser;
     const replace = gb.replaceTabWithWindow;
     const grab = s.ghostGrab;
     // (A pointer made up, where the screen's pixels are this window's
     // devicePixelRatio to a CSS one; its new window not made.)
     const scale = window.devicePixelRatio || 1;
     const placed = [];
     let at = null;
     const tab = s.newTopTab();
     Native.cursor = () => at;
     gb.replaceTabWithWindow = (gtab, options) => (placed.push(options), null);
     try {
       const payload = { tabId: tab.id, grab: { x: 12, y: 7 } };
       at = { x: Math.round(800 * scale), y: Math.round(500 * scale) };
       s.dragEndedOutside(payload);
       at = { x: Math.round(900 * scale), y: Math.round(560 * scale) };
       s.dragEndedOutside(payload);
       expect(placed.length === 2, 'not torn off: ' + JSON.stringify(placed));
       const [a, b] = placed;
       expect(Math.abs(b.screenX - a.screenX - 100) <= 1 && Math.abs(b.screenY - a.screenY - 60) <= 1, 'not in CSS pixels (' + scale + ' screen pixels to one): ' + JSON.stringify(placed));
       expect(Math.abs(800 - 12 - a.screenX) < 80 && Math.abs(500 - 7 - a.screenY) < 80, 'not where the pointer let go: ' + JSON.stringify(a));
       s.ghostGrab = { x: 12, y: 7 };
       at = { x: Math.round(800 * scale), y: Math.round(500 * scale) };
       const g1 = s.ghostPoint();
       at = { x: Math.round(900 * scale), y: Math.round(560 * scale) };
       const g2 = s.ghostPoint();
       expect(Math.abs(g2.x - g1.x - 100) <= 1 && Math.abs(g2.y - g1.y - 60) <= 1, 'its picture not in CSS pixels: ' + JSON.stringify([g1, g2]));
     } finally {
       Native.cursor = cursor;
       gb.replaceTabWithWindow = replace;
       s.ghostGrab = grab;
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    "audit: the motion steps stop once nothing's moving",
    `await until(() => !s.toolbarMotion && !s.paneMotion && !(s.sidebar && s.sidebar.notch.motion) && !s.motionTimer, 5000);
     s.startMotion();
     try {
     expect(s.motionTimer, 'no motion timer started');
     s.slideStep();
     expect(!s.motionTimer, 'the motion timer kept running with nothing moving');
     } finally {
     s.stopMotion();
     }`,
  ],
  [
    'audit: tabs an extension hides leave the strip, and come back',
    `const tab = s.openTab('' + '` +
      SIGN_IN +
      `' + '/done?hidden-by-extension');
     try {
     const inStrip = () => s.stripGroups().some((g) => g.layout.tabs().includes(tab.id));
     expect(inStrip(), 'not in the strip');
     s.gBrowser.hideTab(tab.gtab);
     expect(tab.gtab.hidden && !inStrip(), 'a hidden tab is still in the strip');
     s.gBrowser.showTab(tab.gtab);
     expect(inStrip(), 'shown again, not back in the strip');
     } finally {
     s.askToClose([tab]);
     }`,
  ],
  [
    "audit: Firefox's notification bars show, along the top of the pages",
    `const box = window.gNotificationBox;
     let note = null;
     try {
     note = await box.appendNotification('pb-test', { label: 'Test bar', priority: box.PRIORITY_INFO_LOW });
     const bar = document.getElementById('notifications-toolbar');
     await until(() => bar.getBoundingClientRect().height > 0, 5000).catch(() => expect(false, 'the bar has no room'));
     const r = bar.getBoundingClientRect();
     const area = s.pageArea();
     expect(Math.abs(r.top - area.y) <= 1 && r.width > 0, 'not along the top of the pages: ' + JSON.stringify(r) + ' ' + JSON.stringify(area));
     // (Opaque: Nova's toolbar colour is a see-through white, not transparent.)
     const bg = getComputedStyle(bar).backgroundColor;
     expect(InspectorUtils.colorToRGBA(bg)?.a === 1, 'the page shows through the bar: ' + bg);
     } finally {
     if (note) box.removeNotification(note, true);
     }`,
  ],
  [
    "audit: a press on a toolbar button let go off the row, or moved with no button held, isn't picked up for reordering",
    `const doc = s.shellView.frame.contentDocument;
     const view = doc.defaultView;
     const row = doc.getElementById('toolbar-end');
     const button = [...row.children].find((b) => b.tagName === 'BUTTON' && !b.hidden);
     expect(button, 'no button beside the address bar');
     const r = button.getBoundingClientRect();
     const at = (type, target, dx, buttons) => target.dispatchEvent(new view.PointerEvent(type, { bubbles: true, button: 0, buttons, clientX: r.x + 5 + dx, clientY: r.y + 5, pointerId: 7, isPrimary: true }));
     try {
     at('pointerdown', button, 0, 1);
     at('pointerup', doc.getElementById('toolbar'), 0, 0);
     at('pointermove', button, 20, 0);
     expect(!doc.body.classList.contains('reordering'), 'a press let go off the row was picked up later');
     at('pointerdown', button, 0, 1);
     at('pointermove', button, 20, 0);
     expect(!doc.body.classList.contains('reordering'), 'moving with no button held picked it up');
     } finally {
     at('pointercancel', row, 0, 0);
     }`,
  ],
  [
    'audit: a drag whose window closed mid-drag holds up nothing',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     expect(!Mosaic.drag, 'a drag already under way');
     try {
     Mosaic.drag = { sourceShell: {}, source: null, over: null, payload: { groupId: 'x', grab: { x: 0, y: 0 } }, moving: null, timer: null };
     expect(s.drag === null, 'a drag from a closed window still counts');
     expect(!Mosaic.drag, 'a drag from a closed window not let go');
     } finally {
     Mosaic.drag = null;
     }`,
  ],
  [
    "audit: Firefox's order of the tabs follows the strip's; a tab dropped in front of its own group's label leaves the group where it is",
    `const opened = [];
     try {
     for (let i = 0; i < 3; i++) opened.push(s.newTopTab());
     await wait(300);
     const [a, b, c] = opened.map((tab) => s.groupForTab(tab.id));
     s.dropDragged(s.shellView, { groupId: c.id, tabId: c.layout.tabs()[0], grab: { x: 0, y: 0 } }, { kind: 'strip', beforeGroupId: a.id, tabGroup: null });
     expect(s.groups.indexOf(c) === s.groups.indexOf(a) - 1, 'c not moved in front of a');
     await until(() => opened[2].gtab.index < opened[0].gtab.index, 3000).catch(() => expect(false, 'Firefox’s order not changed: ' + opened.map((t) => t.gtab.index).join(',')));
     const group = s.newTabGroup(a.id, { ask: false });
     s.setEntryTabGroup(b.id, group.id);
     expect(a.tabGroup === group.id && b.tabGroup === group.id, 'not grouped');
     const at = s.groups.indexOf(a);
     s.dropDragged(s.shellView, { groupId: a.id, tabId: a.layout.tabs()[0], grab: { x: 0, y: 0 } }, { kind: 'strip', beforeGroupId: a.id, tabGroup: null });
     expect(!a.tabGroup && s.groups.indexOf(a) === at && b.tabGroup === group.id, 'not out of its group where it was: ' + s.groups.map((e) => e.id + ':' + (e.tabGroup ?? '')).join(' '));
     } finally {
     for (const tab of opened) if (s.tabs.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    "audit: the tab strip is one stop for the keyboard, its tabs' buttons aren't, and End goes to the last tab",
    `const doc = s.shellView.frame.contentDocument;
     const view = doc.defaultView;
     const opened = [];
     try {
     for (let i = 0; i < 2; i++) opened.push(s.newTopTab());
     await wait(400);
     const stops = [...doc.querySelectorAll('#tabs .tab[data-id], #tabs .tab-group-label')].filter((el) => !el.classList.contains('leaving') && !el.classList.contains('folded'));
     expect(stops.length >= 2, 'not enough tabs: ' + stops.length);
     expect(stops.filter((el) => el.tabIndex === 0).length === 1, 'not one stop in the Tab order: ' + stops.map((el) => el.tabIndex).join(','));
     expect(![...doc.querySelectorAll('#tabs .tab button')].some((b) => b.tabIndex !== -1), 'a tab’s button is a stop of its own');
     const first = stops[0];
     const last = stops.at(-1);
     first.focus();
     first.dispatchEvent(new view.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
     expect(doc.activeElement === last && last.tabIndex === 0 && first.tabIndex === -1, 'End didn’t go to the last tab');
     } finally {
     for (const tab of opened) if (s.tabs.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
     }`,
  ],
  [
    'audit: F6 goes from the page to the address bar and, pressed again, back to the page',
    `const tip = Cc['@mozilla.org/text-input-processor;1'].createInstance(Ci.nsITextInputProcessor);
     const f6 = () => {
     tip.beginInputTransactionForTests(window);
     const e = new KeyboardEvent('', { key: 'F6', code: 'F6', keyCode: 117 });
     tip.keydown(e);
     tip.keyup(e);
     };
     const tab = s.newTopTab();
     try {
     window.focus();
     s.load(tab, '' + '` +
      SIGN_IN +
      `' + '/');
     await until(() => s.urlOf(tab).startsWith('' + '` +
      SIGN_IN +
      `' + '') && !tab.gtab.hasAttribute('busy'), 15000);
     s.showTab(tab);
     s.applyLayout();
     s.focusPage();
     await until(() => document.activeElement === tab.gtab.linkedBrowser, 3000);
     f6();
     await until(() => s.addressHasKeyboard(), 3000).catch(() => expect(false, 'F6 didn’t go to the address bar'));
     f6();
     await until(() => !s.addressHasKeyboard() && document.activeElement === tab.gtab.linkedBrowser, 3000).catch(() => expect(false, 'F6 again didn’t go back to the page'));
     } finally {
     if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    "audit: orderGroups keeps Firefox's tab order with the strip",
    `const a = s.gBrowser.addTab('about:blank', { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
     const b = s.gBrowser.addTab('about:blank', { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
     try {
     await until(() => s.tabOf(a) && s.tabOf(b) && s.groupForTab(s.tabOf(a).id) && s.groupForTab(s.tabOf(b).id));
     const ga = s.groupForTab(s.tabOf(a).id);
     const gb = s.groupForTab(s.tabOf(b).id);
     s.groups.splice(s.groups.indexOf(gb), 1);
     s.groups.splice(s.groups.indexOf(ga), 0, gb);
     s.orderGroups();
     await until(() => b.index < a.index);
     expect(b.index < a.index, 'Firefox order not synced after orderGroups');
     } finally {
     s.gBrowser.removeTab(a);
     s.gBrowser.removeTab(b);
     }`,
  ],
  [
    'audit: Native.inFrontAtCursor answers null or a boolean',
    `const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     expect(typeof Native.inFrontAtCursor === 'function', 'no inFrontAtCursor');
     const answer = Native.inFrontAtCursor(window);
     expect(answer === null || typeof answer === 'boolean', 'inFrontAtCursor answered ' + answer);`,
  ],
  [
    'audit: window group: Esc back to the page, hard reload in pane bars, unchecked site menu, uninstallKeys',
    `const { PANE_COMMANDS } = ChromeUtils.importESModule('chrome://mosaic/content/window/common.mjs');
     expect(PANE_COMMANDS.has('hard-reload'), 'the pane bar drops hard-reload');
     expect(typeof s.uninstallKeys === 'function', 'no uninstallKeys for an abandoned window');
     s.focusAddress();
     await until(() => s.focusTarget === s.shellView, 3000).catch(() => expect(false, 'the address bar never took the keyboard'));
     s.handleShellMessage('shell:focus-page', []);
     expect(s.focusTarget === null, 'Esc with nothing typed: the keyboard stayed in the address bar');
     const own = Object.hasOwn(s, 'securityOfTab');
     const was = s.securityOfTab;
     try {
     s.securityOfTab = () => 'unchecked';
     s.openSiteInfo(s.shellView, { x: 130, y: 58, width: 20, height: 20 });
     await until(() => s.menu?.kind === 'site', 3000).catch(() => expect(false, 'no site menu for a connection not checked yet'));
     } finally {
     if (own) s.securityOfTab = was;
     else delete s.securityOfTab;
     if (s.menu) s.closeMenu({ refocus: false });
     }`,
  ],
];
