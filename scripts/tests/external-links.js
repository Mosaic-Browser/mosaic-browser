/**
 * @file
 * The checks of links from other apps (an email's, a chat's): where they
 * open as Settings > General has it (a normal tab, a sandbox, a private tab,
 * a private tab with Tor, or asked each time), and a tab opened signed out
 * moved to a normal one. Run by scripts/test.js (its header has how), in the
 * order scripts/tests/index.js lists the files; each is [title, body] or
 * [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'links from other apps: a normal tab by default, as Firefox opens them; set to a sandbox, a private tab or Tor, opened there, signed out (a file as ever); asked each time, the question lists where and stays till it’s answered (a press beside it, the palette or another question doesn’t lose the link), its choice opens it there and, ticked, is kept; Cancel and Esc open none; its tab’s menu puts it in a normal tab in its place; one the browser starts for, taken from Firefox and opened so once its window is up, and not at all if it’s one of the browser’s own pages, script or data',
    `const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     // (As Windows hands one over, to the browser running: Firefox's own handler.)
     const fromApp = (url) => Cc['@mozilla.org/browser/final-clh;1'].getService(Ci.nsICommandLineHandler).handle(Cu.createCommandLine(['-url', url], null, Ci.nsICommandLine.STATE_REMOTE_AUTO));
     const page = '` +
      SIGN_IN +
      `/article';
     const before = new Set(s.tabs.keys());
     const fresh = () => [...s.tabs.values()].filter((t) => !before.has(t.id));
     const opened = (mark) => until(() => fresh().find((t) => s.urlOf(t).includes(mark) || String(t.torWaiting ?? '').includes(mark)), 15000).catch(() => expect(false, 'no tab for ' + mark + ': ' + fresh().map((t) => s.urlOf(t)).join(', ')));
     const boxOf = (tab) => Mosaic.sandboxes.of(tab.gtab.userContextId);
     const had = s.store.getSetting('externalLinks', 'normal');
     const windows = [];
     try {
       expect(had === 'normal', 'not a normal tab to begin with: ' + had);
       fromApp(page + '?normal');
       expect(!(await opened('?normal')).gtab.userContextId, 'not a normal tab');
       for (const [place, right] of [['sandbox', (b) => b && !b.private], ['private', (b) => b?.private && !b.tor], ['tor', (b) => b?.tor]]) {
         Settings.set(s, 'externalLinks', place);
         fromApp(page + '?' + place);
         const tab = await opened('?' + place);
         expect(right(boxOf(tab)), place + ': in ' + JSON.stringify(boxOf(tab)));
         expect(s.focusedTab() === tab, place + ': not in front');
       }
       // (A file from another app: as ever, whatever's set.)
       Settings.set(s, 'externalLinks', 'private');
       const folder = Services.io.newFileURI(Services.dirsvc.get('ProfD', Ci.nsIFile)).spec;
       fromApp(folder);
       const file = await until(() => fresh().find((t) => s.urlOf(t).startsWith('file:')), 10000).catch(() => expect(false, 'the file didn’t open'));
       expect(!file.gtab.userContextId, 'a file in a sandbox');
       // Asked: where, listed; private chosen and kept.
       Settings.set(s, 'externalLinks', 'ask');
       fromApp(page + '?asked');
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'external-link', 10000).catch(() => expect(false, 'not asked'));
       const doc = s.menuView.frame.contentDocument;
       // It stays: pressed beside (with any button), it's nudged; on the
       // window's own buttons, they're handed it; the title bar moves the window.
       await until(() => !doc.getElementById('panel').hidden && s.menuView.getVisible(), 5000);
       const up = () => s.menu?.about === 'external-link' && !doc.getElementById('panel').hidden;
       const press = (x, y, button = 0) => doc.body.dispatchEvent(new doc.defaultView.MouseEvent('mousedown', { bubbles: true, cancelable: true, clientX: x, clientY: y, button }));
       const focused = doc.activeElement;
       const still = doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;
       let nudges = 0;
       doc.addEventListener('animationstart', (e) => (nudges += e.animationName === 'dialog-nudge'));
       for (const button of [0, 1, 2]) {
         expect(!press(40, s.window.innerHeight - 40, button), 'a press beside it takes the keyboard from it');
         // (Each seen before the next, which would start it afresh: it starts with the next frame drawn.)
         if (!still) await until(() => nudges === button + 1, 10000).catch(() => expect(false, 'not nudged (button ' + button + '): ' + nudges));
         await wait(350);
         expect(up() && doc.activeElement === focused, 'a press beside it (button ' + button + ') closed it');
       }
       const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
       const handed = [];
       const own = { moveWithPress: Native.moveWithPress, mainButtonHeld: Native.mainButtonHeld, cursorIn: Native.cursorIn };
       let held = true;
       try {
         s.windowControl = (action) => handed.push(action);
         Native.mainButtonHeld = () => held;
         Native.cursorIn = () => null;
         Native.moveWithPress = () => handed.push('moved');
         const strip = s.shellView.frame.contentDocument;
         for (const id of ['win-minimize', 'win-maximize', 'win-close']) {
           const r = strip.getElementById(id).getBoundingClientRect();
           held = true;
           press(r.x + r.width / 2, r.y + r.height / 2);
           if (id !== 'win-close') await wait(150);
           held = false; // (for the last, let go before the window’s told: a click all the same)
           await wait(300);
         }
         const left = strip.getElementById('win-minimize').getBoundingClientRect().left;
         const empty = [...Array(200).keys()].map((i) => left - 4 * i).find((x) => x > 0 && strip.elementFromPoint(x, 20) && !strip.elementFromPoint(x, 20).closest('.tab, button, [role=button]'));
         press(empty, 20);
         await wait(50);
       } finally {
         delete s.windowControl;
         Object.assign(Native, own);
       }
       expect(handed.join() === 'minimize,maximize,close,moved' && up(), 'the window’s buttons and title bar: ' + handed.join());
       // Put away by something else (the command palette, another question):
       // asked again once that's gone.
       s.openPalette();
       await wait(600);
       expect(s.paletteOpen && !s.menu, 'it took the palette’s place');
       s.closePalette();
       await until(up, 5000).catch(() => expect(false, 'not asked again after the palette'));
       const other = s.ask({ title: 'Another question', buttons: [{ id: 'ok', label: 'OK', primary: true }] }, 'smoke-other');
       await wait(600);
       expect(s.menu?.about === 'smoke-other', 'it took the other question’s place: ' + s.menu?.about);
       s.runAskAction('ok', '{}');
       expect((await other)?.choice === 'ok', 'the other question not answered');
       await until(up, 5000).catch(() => expect(false, 'not asked again after another question'));
       const picks = [...doc.querySelectorAll('.dialog-pick')];
       expect(picks.map((p) => p.dataset.id).join() === 'normal,sandbox,private,tor' && picks.every((p) => p.querySelector('.pick-icon')), 'its choices: ' + picks.map((p) => p.textContent).join(' / '));
       expect(doc.getElementById('dialog-text')?.textContent.includes('/article?asked') || doc.querySelector('#panel').textContent.includes('/article?asked'), 'the link isn’t shown');
       doc.querySelector('.dialog-check input').checked = true;
       picks.find((p) => p.dataset.id === 'private').click();
       const asked = await opened('?asked');
       expect(boxOf(asked)?.private && !boxOf(asked).tor, 'not a private tab: ' + JSON.stringify(boxOf(asked)));
       expect(s.store.getSetting('externalLinks') === 'private', 'its choice, ticked, wasn’t kept: ' + s.store.getSetting('externalLinks'));
       // Cancel: none.
       Settings.set(s, 'externalLinks', 'ask');
       fromApp(page + '?cancelled');
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'external-link', 10000).catch(() => expect(false, 'not asked again'));
       [...s.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.dataset.id === 'cancel').click();
       await wait(1500);
       expect(!s.menu, 'asked again after Cancel');
       // Esc: the same.
       fromApp(page + '?cancelled');
       await until(() => up(), 10000).catch(() => expect(false, 'not asked a third time'));
       s.menuView.frame.contentDocument.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
       await wait(1500);
       expect(!s.menu, 'Esc doesn’t close it');
       expect(!fresh().some((t) => s.urlOf(t).includes('?cancelled')) && s.store.getSetting('externalLinks') === 'ask', 'cancelled, it opened, or the setting changed');
       // Its tab's menu: in a normal tab, in its place.
       s.showTab(asked);
       s.applyLayout();
       s.openTabMenu({ tabId: asked.id }, { x: 200, y: 20 });
       await until(() => s.menu?.kind === 'tab', 5000);
       const item = await until(() => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')].find((b) => b.textContent.includes('Open in a normal tab')), 5000).catch(() => expect(false, 'its tab’s menu doesn’t offer a normal tab'));
       const pane = s.groupForTab(asked.id).layout.paneForTab(asked.id);
       item.click();
       const normal = await until(() => !s.tabs.has(asked.id) && [...s.tabs.values()].find((t) => pane.tabs.includes(t.id) && s.urlOf(t).includes('?asked')), 10000).catch(() => expect(false, 'not in a normal tab in its place'));
       expect(!normal.gtab.userContextId, 'still in a sandbox');
       // As the browser starts for one: taken from Firefox's command line, and
       // opened so once the first window's up (a new window, here).
       Settings.set(s, 'externalLinks', 'sandbox');
       const line = Cu.createCommandLine(['-osint', '-url', page + '?first'], null, Ci.nsICommandLine.STATE_INITIAL_LAUNCH);
       Profiles.handleFirstLinks(line);
       expect(line.findFlag('url', false) < 0 && line.findFlag('osint', false) < 0, 'left on Firefox’s command line');
       const win = s.window.OpenBrowserWindow();
       windows.push(win);
       const first = await until(() => win.pbShell && [...win.pbShell.tabs.values()].find((t) => win.pbShell.urlOf(t).includes('?first')), 20000).catch(() => expect(false, 'not opened once the window was up; shell: ' + Boolean(win.pbShell) + ', anywhere: ' + [...Mosaic.shells].map((sh) => [...sh.tabs.values()].filter((t) => sh.urlOf(t).includes('?first') || String(t.torWaiting ?? '').includes('?first')).length + (sh.window === win ? '(new)' : '')).join()));
       expect(boxOf(first) && !boxOf(first).private, 'not in a sandbox: ' + JSON.stringify(boxOf(first)));
       // (Security audit 2026-12-04, finding 7.) One that's neither a web link
       // nor a file isn't opened: a page of the browser's own, script, data.
       const ownPages = ['chrome://mosaic/content/ui/pages/settings.html', 'about:config', 'resource://mosaic/modules/Shields.sys.mjs', 'javascript:1', 'data:text/html,own'];
       const tabsBefore = win.pbShell.tabs.size;
       await win.pbShell.openFirstLinks([...ownPages, page + '?beside']);
       await until(() => [...win.pbShell.tabs.values()].some((t) => win.pbShell.urlOf(t).includes('?beside')), 20000).catch(() => expect(false, 'the web link beside them not opened'));
       await wait(500);
       const opened2 = [...win.pbShell.tabs.values()].map((t) => win.pbShell.urlOf(t));
       expect(win.pbShell.tabs.size === tabsBefore + 1 && !opened2.some((u) => ownPages.some((o) => u.startsWith(o.split(',')[0]))), 'one of the browser’s own opened as it started: ' + opened2.join(' '));
     } finally {
       if (s.menu?.kind === 'ask') s.runAskAction('cancel', '{}');
       else if (s.menu) s.closeMenu({ refocus: false });
       s.store.setSetting('externalLinks', had);
       for (const w of windows) if (!w.closed) w.close();
       for (const tab of fresh()) if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
];
