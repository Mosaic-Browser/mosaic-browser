/**
 * @file
 * The checks of splits and panes: splitting, pane bars, moving between and
 * resizing panes, snap layouts, tabs and links dropped onto a page, narrow
 * panes. Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is [title, body] or [title,
 * body, { content }].
 */
const { SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    'a narrow pane’s bar: its address bar keeps room (160px), what’s around it gone in order (its own small buttons, Forward with nowhere to go, Extensions, splitting, keeping the bar out...), at the top of its menu instead, which does what each did; typed in, it opens across the whole bar; a wide pane’s bar keeps them all; a divider stops where a pane is 280px wide; in a narrow window, a split with no room is refused (and said), and the menu stays in it',
    `const opened = s.newTopTab();
     const group = s.groupForTab(opened.id);
     // (A window with room for a wide pane beside two narrow ones, whatever
     // screen it started on: on a large one it's 1280px wide, and headless
     // Firefox can still take up the computer's own. Put back after.)
     const size = { width: window.outerWidth, height: window.outerHeight, state: window.windowState };
     try {
       if (size.state === window.STATE_MAXIMIZED) window.restore();
       window.resizeTo(1366, 768);
       await until(() => window.outerWidth === 1366, 5000).catch(() => {});
       s.split('row');
       await until(() => group.layout.panes().length === 2);
       s.split('row');
       await until(() => group.layout.panes().length === 3);
       await wait(800);
       const panes = group.layout.panes();
       for (const p of panes) if (!s.bars.get(p.id)?.sticky) s.toggleSticky(p.id);
       await wait(800);
       const doc = (p) => s.bars.get(p.id).view.frame.contentDocument;
       const narrow = panes.find((p) => doc(p).getElementById('nav-row').getBoundingClientRect().width < 400);
       const wide = panes.find((p) => doc(p).getElementById('nav-row').getBoundingClientRect().width > 600);
       expect(narrow && wide, 'no narrow pane and wide one: ' + panes.map((p) => doc(p).getElementById('nav-row').getBoundingClientRect().width));
       const d = doc(narrow);
       const hidden = () => [...d.querySelectorAll('.overflowed')].map((e) => e.id);
       await until(() => hidden().length && d.getElementById('address-form').getBoundingClientRect().width >= 160, 5000).catch(() => expect(false, 'its address bar has no room: ' + d.getElementById('address-form').getBoundingClientRect().width + ' ' + hidden()));
       expect(d.getElementById('bar').classList.contains('address-icons-hidden') && hidden().includes('forward') && hidden().includes('split-right'), 'not gone in order: ' + hidden() + ' ' + d.getElementById('bar').className);
       expect(!d.getElementById('close-pane').classList.contains('overflowed') || hidden().includes('sticky'), 'closing went before keeping the bar out');
       expect(!doc(wide).querySelectorAll('.overflowed').length, 'a wide pane’s bar lost some: ' + [...doc(wide).querySelectorAll('.overflowed')].map((e) => e.id));
       // Its menu: what went, first.
       d.getElementById('menu').click();
       await until(() => s.paletteOpen);
       const items = await s.queryPalette('');
       const actions = items.filter((i) => i.kind === 'pane-action').map((i) => i.value);
       expect(items[0]?.kind === 'pane-action' && actions.includes('split-right') && actions.includes('split-down'), 'not at the top of its menu: ' + items.slice(0, 5).map((i) => i.kind + ' ' + i.value));
       expect(items.find((i) => i.value === 'split-down')?.hint === 'Ctrl+Shift+\\\\', 'without its keys: ' + items.find((i) => i.value === 'split-down')?.hint);
       s.runPaletteItem(items.find((i) => i.value === 'split-down'));
       await until(() => group.layout.panes().length === 4, 5000).catch(() => expect(false, 'choosing it didn’t split the pane'));
       // Typed in, it opens across the bar.
       const address = d.getElementById('address');
       address.focus();
       await until(() => d.getElementById('address-form').getBoundingClientRect().width > d.getElementById('nav-row').getBoundingClientRect().width - 20, 3000).catch(() => expect(false, 'it didn’t open across the bar: ' + d.getElementById('address-form').getBoundingClientRect().width));
       address.blur();
       await until(() => d.getElementById('address-form').getBoundingClientRect().width < d.getElementById('nav-row').getBoundingClientRect().width - 100, 3000).catch(() => expect(false, 'it stayed open'));
       // A divider dragged nearly shut stops where the pane beside it is as
       // narrow as a pane is let be (MIN_PANE: 280px).
       const divider = s.geometry.dividers.find((d) => d.dir === 'row');
       s.setRatio(divider.splitId, 0.01);
       await wait(300);
       const narrowest = Math.min(...s.geometry.panes.map((p) => p.rect.width));
       expect(narrowest >= 279, 'a pane narrower than 280px: ' + narrowest);
       // A narrow window: no room to split a pane again (a word says so); and
       // the leftmost pane's menu, wider than the room to its button's left,
       // stays in the window.
       window.resizeTo(720, window.outerHeight);
       await until(() => window.innerWidth <= 740, 5000);
       await wait(800);
       const count = group.layout.panes().length;
       s.split('row');
       await wait(300);
       expect(group.layout.panes().length === count && s.tip?.notice, 'split with no room for it, or not said: ' + group.layout.panes().length);
       s.hideFullscreenNotice();
       const leftmost = group.layout.panes().reduce((a, b) => (s.geometry.panes.find((g) => g.id === a.id)?.rect.x <= s.geometry.panes.find((g) => g.id === b.id)?.rect.x ? a : b));
       doc(leftmost).getElementById('menu').click();
       await until(() => s.paletteOpen);
       await wait(300);
       const panel = s.overlay.frame.contentDocument.getElementById('palette').getBoundingClientRect();
       const room = s.overlay.frame.contentWindow.innerWidth;
       expect(panel.left >= 0 && panel.right <= room && panel.width > 100, 'its menu runs out of the window: ' + Math.round(panel.left) + ' to ' + Math.round(panel.right) + ' of ' + room);
     } finally {
       if (s.paletteOpen) s.closePalette({ refocus: false });
       if (size.state === window.STATE_MAXIMIZED) window.maximize();
       else if (window.outerWidth !== size.width || window.outerHeight !== size.height) window.resizeTo(size.width, size.height);
       if (s.groups.includes(group)) s.askToCloseGroup(group.id);
     }`,
  ],
  [
    'audit 2026-11-13, what didn’t work: a file saved straight under its own name ("Save link as") isn’t held back, which would delete it; a tab opened beside one where there’s no room for a pane is an entry of its own, not hidden in an entry that isn’t a split',
    `const { DownloadIntegration } = ChromeUtils.importESModule('resource://gre/modules/DownloadIntegration.sys.mjs');
     const roomToSplit = s.roomToSplit;
     const tab = s.newTopTab({ userContextId: 0 });
     const opened = [];
     try {
       // No .part file: not ours to hold back. With one, a program is.
       const download = (partFilePath) => ({ target: { path: 'C:\\\\nowhere\\\\setup.exe', partFilePath }, source: { url: 'https://example.com/setup.exe' }, pbAskedAt: Promise.resolve(Date.now()) });
       const saved = await DownloadIntegration.shouldBlockForReputationCheck(download(null));
       expect(!saved.shouldBlock, 'a file saved under its own name held back (and so deleted)');
       const downloaded = await DownloadIntegration.shouldBlockForReputationCheck(download('C:\\\\nowhere\\\\setup.exe.part'));
       expect(downloaded.shouldBlock, 'a program downloaded isn’t held back');
       // No room for a pane: beside a tab that isn't in a split, an entry of its own.
       s.load(tab, '${SIGN_IN}/');
       await until(() => s.urlOf(tab).startsWith('${SIGN_IN}') && !tab.gtab.hasAttribute('busy'), 15000);
       s.showTab(tab);
       const group = s.groupForTab(tab.id);
       const entries = s.groups.length;
       s.roomToSplit = () => false;
       s.splitWith(tab, '${SIGN_IN}/pb-popup-fine', 'right', 0);
       const beside = [...s.tabs.values()].find((x) => x !== tab && s.groupForTab(x.id) && s.groups.indexOf(s.groupForTab(x.id)) === s.groups.indexOf(group) + 1);
       expect(group.layout.tabs().length === 1 && !group.layout.isSplit && s.groups.length === entries + 1 && beside && s.activeGroup() === s.groupForTab(beside.id), 'a tab beside one with no room: ' + JSON.stringify({ inEntry: group.layout.tabs().length, entries: s.groups.length - entries, front: s.activeGroup() === group }));
       if (beside) opened.push(beside);
       // ...and in a split, a tab of that pane's.
       s.roomToSplit = roomToSplit;
       s.showTab(tab);
       s.splitWith(tab, '${SIGN_IN}/pb-popup-fine', 'right', 0);
       await until(() => group.layout.isSplit, 5000);
       const pane = group.layout.paneForTab(tab.id);
       s.roomToSplit = () => false;
       s.splitWith(tab, '${SIGN_IN}/pb-popup-fine', 'right', 0);
       expect(pane.tabs.length === 2 && s.groups.length === entries + 1, 'in a split with no room, not a tab of its pane: ' + pane.tabs.length);
     } finally {
       s.roomToSplit = roomToSplit;
       const group = s.groupForTab(tab.id);
       if (group) s.askToCloseGroup(group.id);
       for (const t of opened) if (s.tabs.has(t.id)) s.askToClose([t]);
     }`,
  ],
  [
    'a tab is selected once it’s clicked, not as it’s pressed; dragged over the page in front, it splits it towards the edge it’s nearest (shown as it goes), and let go there it’s in a new pane at that side; not just under the strip, nor a pane’s only tab onto itself',
    `const a = s.newTopTab({ userContextId: 0 });
     const b = s.newTopTab({ userContextId: 0 });
     const c = s.newTopTab({ userContextId: 0 });
     const doc = s.shellView.frame.contentDocument;
     const w = doc.defaultView;
     try {
       s.showTab(a);
       await until(() => s.focusedTab() === a && s.geometry.panes.some((p) => p.tabId === a.id), 5000);
       const entryOf = (tab) => s.groupForTab(tab.id);
       // Pressed: not in front; clicked: in front.
       const elOf = (tab) => doc.querySelector('.tab[data-id="' + entryOf(tab).id + '"]');
       await until(() => elOf(b) && elOf(a), 5000);
       const spot = (el) => { const r = el.getBoundingClientRect(); return { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; };
       elOf(b).dispatchEvent(new w.MouseEvent('mousedown', { bubbles: true, cancelable: true, button: 0, buttons: 1, ...spot(elOf(b)) }));
       await wait(300);
       expect(s.focusedTab() === a, 'a tab pressed came to the front');
       elOf(b).dispatchEvent(new w.MouseEvent('click', { bubbles: true, cancelable: true, button: 0, ...spot(elOf(b)) }));
       await until(() => s.focusedTab() === b, 3000).catch(() => expect(false, 'a tab clicked didn’t come to the front'));
       s.showTab(a);
       await until(() => s.focusedTab() === a && s.geometry.panes.some((p) => p.tabId === a.id), 5000);
       // Over its page: which side.
       const pane = s.geometry.panes.find((p) => p.tabId === a.id);
       const page = s.pageBounds(pane, 0);
       const dragged = (tab) => ({ tabId: tab.id, groupId: entryOf(tab).id, split: false, grab: { x: 0, y: 0 } });
       const start = 24;
       const sideAt = (across, down, payload = dragged(b)) => s.dropZoneAt(payload, pane, page.x + page.width * across, page.y + start + (page.height - start) * down)?.side ?? null;
       const sides = [sideAt(0.1, 0.5), sideAt(0.9, 0.5), sideAt(0.5, 0.1), sideAt(0.5, 0.9), sideAt(0.1, 0.3), sideAt(0.3, 0.1), sideAt(0.95, 0.9), sideAt(0.6, 0.97)];
       expect(sides.join() === 'left,right,top,bottom,left,top,right,bottom', 'the sides, and the corners by the nearer edge: ' + sides.join());
       expect(s.dropZoneAt(dragged(b), pane, page.x + page.width / 2, page.y + 6) === null, 'just under the strip splits it');
       expect(sideAt(0.2, 0.5, dragged(a)) === null, 'a pane’s only tab splits it with itself');
       // Shown where it would go, and taken away.
       s.showDropZone({ paneId: pane.id, side: 'left' });
       const zone = document.getElementById('pb-drop-zone');
       const r = zone?.getBoundingClientRect();
       expect(zone && !zone.hidden && Math.abs(r.left - page.x) < 2 && Math.abs(r.width - page.width / 2) < 2 && Math.abs(r.height - page.height) < 2, 'not shown over the left half: ' + JSON.stringify(r && [r.left, r.top, r.width, r.height]) + ' of ' + JSON.stringify(page));
       s.showDropZone(null);
       expect(zone.hidden, 'still shown');
       // Let go there: a new pane at that side, the tab's own entry gone.
       const entries = s.groups.length;
       const group = entryOf(a);
       // (As a drag goes: the pointer over the page's left, the button held, then let go.)
       const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
       const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
       const native = { cursorIn: Native.cursorIn, mainButtonHeld: Native.mainButtonHeld, inFrontAtCursor: Native.inFrontAtCursor };
       try {
         Native.cursorIn = (win) => (win === window ? { x: page.x + page.width * 0.1, y: page.y + page.height / 2 } : null);
         Native.mainButtonHeld = () => true;
         Native.inFrontAtCursor = () => true;
         s.beginDrag(s.shellView, dragged(b));
         expect(Mosaic.drag?.over?.zone?.side === 'left' && !zone.hidden, 'a tab dragged over the page’s left isn’t shown to go there: ' + JSON.stringify(Mosaic.drag?.over?.zone ?? null));
         Native.cursorIn = (win) => (win === window ? { x: page.x + page.width * 0.9, y: page.y + page.height / 2 } : null);
         s.routeDrag();
         expect(Mosaic.drag?.over?.zone?.side === 'right', 'not the right, the pointer there now: ' + JSON.stringify(Mosaic.drag?.over?.zone ?? null));
         Native.cursorIn = (win) => (win === window ? { x: page.x + page.width * 0.1, y: page.y + page.height / 2 } : null);
         s.endDrag(true);
         expect(!Mosaic.drag && zone.hidden, 'the drag, or its showing, not over');
       } finally {
         if (Mosaic.drag) s.endDrag(false);
         Object.assign(Native, native);
       }
       await until(() => group.layout.isSplit && s.geometry.panes.some((p) => p.tabId === b.id), 5000).catch(() => expect(false, 'not split'));
       const rectOf = (tab) => s.geometry.panes.find((p) => p.tabId === tab.id)?.rect;
       expect(entryOf(b) === group && s.groups.length === entries - 1 && rectOf(b).x < rectOf(a).x && s.focusedTab() === b, 'not in a pane at its left: ' + JSON.stringify({ same: entryOf(b) === group, entries: s.groups.length - entries, b: rectOf(b), a: rectOf(a) }));
       // A split's pane: near an edge only; and below.
       const paneA = s.geometry.panes.find((p) => p.tabId === a.id);
       const pageA = s.pageBounds(paneA, 2);
       expect(s.dropZoneAt(dragged(c), paneA, pageA.x + pageA.width / 2, pageA.y + pageA.height / 2) === null, 'the middle of a split’s pane splits it');
       expect(s.dropZoneAt(dragged(c), paneA, pageA.x + pageA.width / 2, pageA.y + pageA.height - 20)?.side === 'bottom', 'the bottom edge of a split’s pane doesn’t');
       s.splitWithDragged(dragged(c), { paneId: paneA.id, side: 'bottom' });
       await until(() => s.geometry.panes.some((p) => p.tabId === c.id), 5000).catch(() => expect(false, 'not split again'));
       expect(entryOf(c) === group && rectOf(c).y > rectOf(a).y && Math.abs(rectOf(c).x - rectOf(a).x) < 2, 'not in a pane below it: ' + JSON.stringify({ c: rectOf(c), a: rectOf(a) }));
     } finally {
       s.showDropZone(null);
       s.askToClose([a, b, c].filter((t) => s.tabs.has(t.id)));
     }`,
  ],
  [
    'a tab opened behind in a split’s pane brings that pane’s bar out for a moment (2 s), then it goes as the pointer has it; not while panes have no bars, nor a pane that isn’t showing',
    `const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     // By itself: out for 2 s at most, only where panes have bars now.
     const made = () => ({ shown: false, view: { setVisible() {}, webContents: { send() {} } } });
     const standIn = (more) => Object.assign(Object.create(s), { geometry: { panes: [{ id: 'p', tabId: 7 }] }, bars: new Map([['p', made()], ['q', made()]]), hangFrom() {}, hoverTimer: 1, ...more });
     let panes = standIn({});
     panes.tabOpenedInPane('p');
     const left = panes.bars.get('p').until - Date.now();
     expect(panes.bars.get('p').shown && left > 1500 && left <= 2000, 'not out for about 2 s: ' + left);
     panes.tabOpenedInPane('q');
     expect(!panes.bars.get('q').shown, 'the bar of a pane that isn’t showing brought out');
     panes = standIn({ hoverTimer: null });
     panes.tabOpenedInPane('p');
     expect(!panes.bars.get('p').shown, 'brought out while panes have no bars (a page full screen)');
     // In a split: a link opened in a new tab, behind.
     const a = s.newTopTab({ userContextId: 0 });
     const cursorIn = Native.cursorIn;
     let group = null;
     try {
       s.showTab(a);
       await until(() => s.focusedTab() === a && s.geometry.panes.some((p) => p.tabId === a.id), 5000);
       s.splitWith(a, '${SIGN_IN}/done?beside', 'right', 0);
       group = await until(() => { const g = s.groupForTab(a.id); return g?.layout.isSplit ? g : null; }, 8000);
       await until(() => s.geometry.panes.length === 2 && s.geometry.panes.every((p) => s.bars.get(p.id)), 8000);
       const pane = group.layout.paneForTab(a.id);
       const bar = s.bars.get(pane.id);
       // (The pointer away from the window, as far as the watch can tell.)
       Native.cursorIn = () => ({ x: -200, y: -200 });
       bar.until = 0;
       s.concealBar(pane.id, { instant: true });
       expect(!bar.shown, 'its bar out to start with');
       const before = pane.tabs.length;
       s.openFromPage(a, '${SIGN_IN}/done?behind', 'background');
       await until(() => pane.tabs.length === before + 1, 8000).catch(() => expect(false, 'not opened in its pane'));
       expect(pane.active === a.id, 'the tab opened behind came to the front');
       const out = bar.until - Date.now();
       expect(bar.shown && out > 1000 && out <= 2000, 'its pane’s bar not out for a moment: ' + bar.shown + ', ' + out);
       await wait(700);
       expect(bar.shown, 'gone before its time');
       await until(() => !bar.shown, 6000).catch(() => expect(false, 'left out after its time'));
     } finally {
       Native.cursorIn = cursorIn;
       const tabs = (group ?? s.groupForTab(a.id))?.layout.tabs().map((id) => s.tabs.get(id)).filter(Boolean) ?? [a];
       if (tabs.length) s.askToClose(tabs);
     }`,
  ],
  [
    'links dragged out of a page: near a page’s edge they’d split it on that side (not its middle or top, nor where the page takes the drag itself); let go there, a new pane with the link, in the sandbox it came from, and the page’s process handing the same drop back opens nothing; let go on the strip or a pane’s row of tabs, its space opens and a new tab is there',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const boxes = Mosaic.sandboxes;
     const at = (part) => [...s.tabs.values()].filter((t) => s.urlOf(t).includes(part));
     const principal = (id) => Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI('` +
      SIGN_IN +
      `/login'), { userContextId: id });
     const opened = [];
     let boxId = 0;
     try {
       const tab = s.newTopTab();
       opened.push(tab);
       s.load(tab, '` +
      SIGN_IN +
      `/login?links');
       await until(() => s.urlOf(tab).includes('?links') && !tab.gtab.hasAttribute('busy'), 15000);
       const browser = tab.gtab.linkedBrowser;
       s.applyLayout();
       const pane = await until(() => s.geometry.panes.find((p) => p.tabId === tab.id));
       const r = s.pageBounds(pane, 0);
       const mid = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
       // Where it'd go: the edges, not the middle, nor the page's top.
       expect(!s.linkZoneAt(pane, mid.x, mid.y), 'the middle of the page offered');
       expect(s.linkZoneAt(pane, r.x + 6, mid.y)?.side === 'left' && s.linkZoneAt(pane, r.x + r.width - 6, mid.y)?.side === 'right', 'the side edges not offered');
       expect(s.linkZoneAt(pane, mid.x, r.y + r.height - 6)?.side === 'bottom', 'the bottom edge not offered');
       expect(!s.linkZoneAt(pane, mid.x, r.y + 6), 'the page’s top offered');
       // Where the page takes the drag itself (its process says so): nothing.
       s.noteDragTakes(browser, true);
       expect(s.pageTakesDrag(browser, {}), 'the page’s own taking not heard');
       s.noteDragTakes(browser, false);
       expect(!s.pageTakesDrag(browser, {}), 'still taken by the page');
       // Let go at the right edge: a new pane there, in the sandbox the link came from.
       boxId = boxes.create().userContextId;
       s.splitWithLink({ paneId: pane.id, side: 'right' }, { url: '` +
      SIGN_IN +
      `/login?dropped-beside', principal: principal(boxId), policyContainer: null, userContextId: boxId });
       const beside = await until(() => at('dropped-beside')[0], 10000).catch(() => expect(false, 'no tab with the link'));
       opened.push(beside);
       const group = s.groupForTab(tab.id);
       expect(group?.layout.isSplit && s.groupForTab(beside.id) === group, 'not split with it');
       s.applyLayout();
       const [left, right] = [tab, beside].map((t) => s.geometry.panes.find((p) => p.tabId === t.id)?.rect);
       expect(left && right && right.x > left.x, 'not at the right');
       expect(Number(beside.gtab.getAttribute('usercontextid')) === boxId, 'not in the sandbox it came from: ' + beside.gtab.getAttribute('usercontextid'));
       // Through the window's own handling, as a real drag goes: over the page's
       // edge, the window takes that band (a page can refuse a link dropped
       // on it, its own always, and then nothing's let go); let go there, a new pane.
       const trusted = (type, target, px, py) => {
         const dt = new DataTransfer();
         dt.setData('text/x-moz-url', '` +
      SIGN_IN +
      `/login?dropped-real\\nReal');
         const event = new DragEvent(type, { dataTransfer: dt, screenX: window.mozInnerScreenX + px, screenY: window.mozInnerScreenY + py, clientX: px, clientY: py, bubbles: true, cancelable: true });
         window.windowUtils.dispatchDOMEventViaPresShellForTesting(target, event);
         return event;
       };
       s.applyLayout();
       await wait(700); // (the new pane slid in)
       const page = s.pageBounds(s.geometry.panes.find((p) => p.tabId === tab.id), 2);
       const px = page.x + 6;
       const py = page.y + page.height / 2;
       trusted('dragover', browser, px, py);
       const catcher = s.linkDrops.catcher;
       expect(catcher && !catcher.hidden && s.linkDrops.zone?.side === 'left', 'the edge not taken by the window: ' + JSON.stringify({ side: s.linkDrops.zone?.side ?? null, catcher: catcher ? !catcher.hidden : null, takes: s.linkDrops.takes?.takes ?? null, page }));
       const band = catcher.getBoundingClientRect();
       expect(px >= band.left && px < band.right && py >= band.top && py < band.bottom, 'the catcher isn’t under the pointer');
       expect(trusted('dragover', catcher, px, py).defaultPrevented, 'a drop over the catcher not taken');
       trusted('drop', catcher, px, py);
       const real = await until(() => at('dropped-real')[0], 10000).catch(() => expect(false, 'no tab from the drop at the edge'));
       opened.push(real);
       expect(catcher.hidden && s.groupForTab(real.id) === s.groupForTab(tab.id), 'not split in, or the catcher left behind');
       // The page's process handing the same drop back: not opened in the page as well.
       s.linkDrops.taken = { browser, at: Date.now() };
       expect(browser.dropLinks(['` +
      SIGN_IN +
      `/login?handed-back', '', ''], principal(0)) === true, 'handed back, not taken');
       await wait(800);
       expect(!at('handed-back').length && s.urlOf(tab).includes('?links'), 'opened again: ' + s.urlOf(tab));
       s.linkDrops.taken = null;
       // In the middle of a split's pane: the whole page shown as where it goes
       // (no catcher: the page still has its say), and a link the page hands
       // back is a new tab in that pane, right after it, not the page replaced.
       const middle = s.pageBounds(s.geometry.panes.find((p) => p.tabId === tab.id), 2);
       trusted('dragover', browser, middle.x + middle.width / 2, middle.y + middle.height / 2);
       expect(s.linkDrops.zone?.side === 'middle' && s.dropZone && !s.dropZone.hidden && s.linkDrops.catcher.hidden, 'the middle of a split’s pane not shown as where it goes: ' + s.linkDrops.zone?.side);
       s.hideLinkZone();
       expect(browser.dropLinks(['` +
      SIGN_IN +
      `/login?dropped-middle', '', ''], principal(0)) === true, 'the middle’s link not taken');
       const inPane = await until(() => at('dropped-middle')[0], 10000).catch(() => expect(false, 'no tab from the middle'));
       opened.push(inPane);
       const its = s.groupForTab(tab.id).layout.paneForTab(tab.id);
       expect(its.tabs.indexOf(inPane.id) === its.tabs.indexOf(tab.id) + 1 && s.urlOf(tab).includes('?links'), 'not a tab in that pane after the page, or the page replaced: ' + s.urlOf(tab));
       s.load(tab, '` +
      SIGN_IN +
      `/login?links');
       await until(() => s.urlOf(tab).includes('?links'), 10000);
       // On a pane's row of tabs: its space opens; let go, a new tab in that pane.
       const paneId = s.groupForTab(tab.id).layout.paneForTab(tab.id).id;
       const bar = s.ensureBar(paneId);
       const doc = await until(() => bar.view.frame.contentDocument?.getElementById('tabs-row') && bar.view.frame.contentDocument);
       const drag = (type, el) => {
         const dt = new doc.defaultView.DataTransfer();
         dt.setData('text/x-moz-url', '` +
      SIGN_IN +
      `/login?dropped-row\\nRow');
         const box = el.getBoundingClientRect();
         el.dispatchEvent(new doc.defaultView.DragEvent(type, { dataTransfer: dt, clientX: box.x + box.width - 4, clientY: box.y + box.height / 2, bubbles: true, cancelable: true }));
       };
       const row = doc.getElementById('tabs-row');
       drag('dragover', row);
       await until(() => doc.querySelector('.tab-slot.open'), 3000).catch(() => expect(false, 'no space opened in the row'));
       s.linkDrops.dropped = { url: '` +
      SIGN_IN +
      `/login?dropped-row', principal: principal(0), policyContainer: null, userContextId: 0, view: bar.view, at: Date.now() };
       drag('drop', row);
       const inRow = await until(() => at('dropped-row')[0], 10000).catch(() => expect(false, 'no tab from the row'));
       opened.push(inRow);
       expect(s.findPane(paneId)?.pane.tabs.includes(inRow.id), 'not in that pane');
       expect(!doc.querySelector('.tab-slot.open'), 'the space left open');
       // On the strip: a new entry of its own.
       const strip = s.shellView.frame.contentDocument;
       const entries = s.groups.length;
       s.linkDrops.dropped = { url: '` +
      SIGN_IN +
      `/login?dropped-strip', principal: principal(0), policyContainer: null, userContextId: 0, view: s.shellView, at: Date.now() };
       const dt = new strip.defaultView.DataTransfer();
       dt.setData('text/x-moz-url', '` +
      SIGN_IN +
      `/login?dropped-strip\\nStrip');
       const zone = strip.getElementById('tabstrip');
       const box = zone.getBoundingClientRect();
       zone.dispatchEvent(new strip.defaultView.DragEvent('drop', { dataTransfer: dt, clientX: box.x + 4, clientY: box.y + box.height / 2, bubbles: true, cancelable: true }));
       const onStrip = await until(() => at('dropped-strip')[0], 10000).catch(() => expect(false, 'no tab from the strip'));
       opened.push(onStrip);
       expect(s.groups.length === entries + 1 && s.groupForTab(onStrip.id)?.layout.isSplit === false, 'not an entry of its own');
     } finally {
       s.linkDrops.taken = null;
       s.linkDrops.dropped = null;
       const tabs = opened.filter((t) => t && s.tabs.has(t.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
    { notHeadlessOnLinux: 'headless there, Firefox has no dragging' },
  ],
  [
    'a link dragged over a page that takes a drag anywhere on it (as Google’s results do): its edges still offered, and kept once its process has had its say; not where a list of its own at its edge takes it',
    `const tab = s.newTopTab();
     const ds = Cc['@mozilla.org/widget/dragservice;1'].getService(Ci.nsIDragService);
     let session = null;
     try {
       s.load(tab, '` +
      SIGN_IN +
      `/drops-anywhere');
       await until(() => s.urlOf(tab).includes('drops-anywhere') && !tab.gtab.hasAttribute('busy'), 15000);
       const browser = tab.gtab.linkedBrowser;
       s.applyLayout();
       const pane = await until(() => s.geometry.panes.find((p) => p.tabId === tab.id));
       const page = s.pageBounds(pane, 0);
       // A drag as Firefox's goes: in a session of its own, over the page (and
       // through it to the page's process) or, where it's under the pointer,
       // over the edge's catcher.
       ds.startDragSessionForTests(window, Ci.nsIDragService.DRAGDROP_ACTION_COPY | Ci.nsIDragService.DRAGDROP_ACTION_MOVE | Ci.nsIDragService.DRAGDROP_ACTION_LINK);
       session = ds.getCurrentSession(window);
       const dt = new DataTransfer();
       dt.setData('text/x-moz-url', 'https://example.org/\\nExample');
       dt.setData('text/uri-list', 'https://example.org/');
       session.dataTransfer = dt;
       const over = async (px, py, ms) => {
         for (const end = Date.now() + ms; Date.now() < end; ) {
           const catcher = s.linkDrops.catcher;
           const band = catcher && !catcher.hidden ? catcher.getBoundingClientRect() : null;
           const target = band && px >= band.left && px < band.right && py >= band.top && py < band.bottom ? catcher : browser;
           const event = new DragEvent('dragover', { dataTransfer: session.dataTransfer, screenX: window.mozInnerScreenX + px, screenY: window.mozInnerScreenY + py, clientX: px, clientY: py, bubbles: true, cancelable: true });
           window.windowUtils.dispatchDOMEventViaPresShellForTesting(target, event);
           await wait(40);
         }
       };
       const x = page.x + 6;
       // Over its left edge, away from its list: the page takes it, but only as a whole.
       await over(x, page.y + page.height * 0.25, 900);
       expect(s.linkDrops.takes?.browser === browser && s.linkDrops.takes.takes && !s.linkDrops.takes.own, 'the page’s process didn’t say it takes it as a whole only: ' + JSON.stringify(s.linkDrops.takes && { takes: s.linkDrops.takes.takes, own: s.linkDrops.takes.own }));
       expect(s.linkDrops.zone?.side === 'left' && !s.linkDrops.catcher.hidden, 'its edge not offered, or not kept: ' + (s.linkDrops.zone?.side ?? null));
       // Away to its middle, and then over its list at the same edge: the
       // list's, once the page's process says so (the edge offered before
       // then taken away).
       await over(page.x + page.width / 2, page.y + page.height / 2, 500);
       expect(!s.linkDrops.zone, 'the middle of the page offered');
       await over(x, page.y + page.height * 0.5, 900);
       expect(s.linkDrops.takes?.own === true, 'the list not said to take it');
       expect(!s.linkDrops.zone && s.linkDrops.catcher.hidden, 'the edge offered over the page’s own list: ' + (s.linkDrops.zone?.side ?? null));
     } finally {
       try {
         session?.endDragSession(false);
       } catch {}
       s.hideLinkZone();
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
    { notHeadlessOnLinux: 'headless there, Firefox has no dragging' },
  ],
  [
    'the new tab page’s shortcuts dragged out: a link Firefox lets go beside a page (the drag allows a link, not only a move); let go near the page’s edge, a new pane there with the shortcut’s site; over the shortcuts (this page’s or another’s) still moved, not copied; nothing dragged out of a saved split',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const home = Mosaic.home;
     const url = '` +
      SIGN_IN +
      `/login?from-shortcut';
     home.saveShortcut({ url, name: 'Dragged out' });
     const shortcut = home.shortcuts().find((x) => x.url === url);
     const made = home.saveSplit({ tree: { dir: 'row', ratio: 0.5, a: 0, b: 1 }, name: 'pb not dragged', panes: [0, 1].map((n) => ({ tabs: [{ url: 'https://example.com/' + n, title: 'p' + n }], active: 0, sticky: false })) });
     const split = home.splits().find((x) => x.name === 'pb not dragged');
     home.notify();
     const opened = [];
     // (As Firefox's rule has it: a drop whose effect the drag doesn't allow is no drop.)
     const allows = (allowed, effect) => ['all', 'uninitialized'].includes(allowed) || allowed.toLowerCase().includes(effect);
     try {
       expect(shortcut && split && !made?.error, 'no shortcut or saved split to drag: ' + JSON.stringify(made));
       const front = s.newTopTab();
       opened.push(front);
       const doc = await until(() => s.urlOf(front)?.endsWith('/newtab.html') && front.page?.window.document.querySelector('.shortcut[data-id="' + shortcut.id + '"]') && front.page.window.document.querySelector('.split-card[data-id="' + split.id + '"]') && front.page.window.document, 15000);
       const win = doc.defaultView;
       const tile = doc.querySelector('.shortcut[data-id="' + shortcut.id + '"]');
       // Its drag as it starts: the link Firefox puts in for an <a>, marked as the page's shortcut.
       const dt = new win.DataTransfer();
       dt.setData('text/x-moz-url', url + '\\nDragged out');
       dt.setData('text/uri-list', url);
       tile.dispatchEvent(new win.DragEvent('dragstart', { dataTransfer: dt, bubbles: true, cancelable: true }));
       expect(dt.types.includes('text/x-mosaic-shortcut') && allows(dt.effectAllowed, 'link') && allows(dt.effectAllowed, 'move'), 'its drag doesn’t allow a link and a move: ' + dt.effectAllowed);
       // A saved split: nothing dragged out of it (a site's icon in it would be a link).
       const card = doc.querySelector('.split-card[data-id="' + split.id + '"]');
       const start = new win.DragEvent('dragstart', { dataTransfer: new win.DataTransfer(), bubbles: true, cancelable: true });
       (card.querySelector('.zone img, .zone .letter') ?? card).dispatchEvent(start);
       expect(start.defaultPrevented, 'a drag out of a saved split started');
       // Over another shortcut, this page's or another new tab page's: moved.
       const other = doc.querySelector('.shortcut[data-id]:not([data-id="' + shortcut.id + '"])');
       if (other) {
         other.dispatchEvent(new win.DragEvent('dragover', { dataTransfer: dt, bubbles: true, cancelable: true }));
         expect(dt.dropEffect === 'move' && allows(dt.effectAllowed, dt.dropEffect), 'not moved over another shortcut: ' + dt.dropEffect);
       }
       // Near the page's edge: the window offers that side, as a link, and takes it there.
       const trusted = (type, target, px, py) => {
         const event = new DragEvent(type, { dataTransfer: dt, screenX: window.mozInnerScreenX + px, screenY: window.mozInnerScreenY + py, clientX: px, clientY: py, bubbles: true, cancelable: true });
         window.windowUtils.dispatchDOMEventViaPresShellForTesting(target, event);
         return event;
       };
       s.applyLayout();
       const pane = await until(() => s.geometry.panes.find((p) => p.tabId === front.id));
       const page = s.pageBounds(pane, 0);
       const px = page.x + 6;
       const py = page.y + page.height / 2;
       const browser = front.gtab.linkedBrowser;
       const over = trusted('dragover', browser, px, py);
       expect(s.linkDrops.zone?.side === 'left' && over.defaultPrevented && dt.dropEffect === 'link' && allows(dt.effectAllowed, dt.dropEffect), 'the page’s edge not offered for the shortcut, or a drop Firefox wouldn’t let go: ' + JSON.stringify({ side: s.linkDrops.zone?.side ?? null, taken: over.defaultPrevented, effect: dt.dropEffect, allowed: dt.effectAllowed }));
       const catcher = s.linkDrops.catcher;
       trusted('dragover', catcher, px, py);
       trusted('drop', catcher, px, py);
       tile.dispatchEvent(new win.DragEvent('dragend', { dataTransfer: dt, bubbles: true }));
       const beside = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t).includes('from-shortcut')), 10000).catch(() => expect(false, 'no tab with the shortcut’s site'));
       opened.push(beside);
       const group = s.groupForTab(front.id);
       expect(beside && group?.layout.isSplit && s.groupForTab(beside.id) === group, 'not split with it');
       s.applyLayout();
       const [left, right] = [beside, front].map((t) => s.geometry.panes.find((p) => p.tabId === t?.id)?.rect);
       expect(left && right && left.x < right.x, 'not at the left');
       expect(s.urlOf(front).endsWith('/newtab.html'), 'the new tab page left: ' + s.urlOf(front));
     } finally {
       s.hideLinkZone();
       if (shortcut) home.removeShortcut(shortcut.id);
       if (split) home.removeSplit(split.id);
       const tabs = opened.filter((t) => t && s.tabs.has(t.id));
       if (tabs.length) s.askToClose(tabs);
     }`,
    { notHeadlessOnLinux: 'headless there, Firefox has no dragging' },
  ],
  [
    'a tab the system carries (Linux): its copy is the drag’s picture, and nothing of it is there for another app; a space opens for it in another window, and it goes in there; let go outside them all it’s torn off, and cancelled it stays',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const names = ['cursorIn', 'cursor', 'inFrontAtCursor', 'systemDragOn', 'systemDragBegins', 'systemDragLetGo'];
     const native = Object.fromEntries(names.map((name) => [name, Native[name]]));
     const TYPE = 'application/x-mosaic-tab';
     const before = new Set(Mosaic.shells);
     const { dragEndedOutside } = s;
     const [stays, goes] = [s.newTopTab(), s.newTopTab()];
     let other = null;
     let at = null; // where the pointer is: { window, x, y }
     let letGo = true;
     let torn = 0;
     // The system's drag of a tab, as its row begins it.
     const carry = (tab) => {
       const grab = { x: 30, y: 12 };
       const payload = { tabId: tab.id, groupId: s.groupForTab(tab.id).id, split: false, grab };
       const data = { [TYPE]: JSON.stringify({ ghost: { title: 'A tab', width: 200, height: 32, grab }, payload }) };
       const drag = { data, picture: null, prevented: false };
       drag.event = {
         type: 'dragstart', defaultPrevented: false, stopPropagation() {}, preventDefault: () => (drag.prevented = true),
         dataTransfer: { mozUserCancelled: false, dropEffect: 'none', getData: (type) => data[type] ?? '', setData: (type, value) => (data[type] = value), setDragImage: (el) => (drag.picture = el) },
       };
       s.startSystemDrag(s.shellView, drag.event);
       return drag;
     };
     try {
       s.window.OpenBrowserWindow();
       await until(() => (other = [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.groups.length)), 20000);
       await wait(500);
       s.dragEndedOutside = () => { torn++; };
       Native.cursor = () => ({ x: 5, y: 5 });
       Native.cursorIn = (win) => (win === at?.window ? { x: at.x, y: at.y } : { x: -100000, y: -100000 });
       Native.inFrontAtCursor = () => true;
       Native.systemDragOn = () => true;
       Native.systemDragBegins = () => {};
       Native.systemDragLetGo = () => letGo;
       const drag = carry(goes);
       expect(Mosaic.drag?.system && !drag.prevented, 'no drag');
       expect(drag.picture === s.ghostPanel, 'its picture isn’t its copy');
       expect(drag.data[TYPE] === 'tab', 'what it is, there for another app: ' + drag.data[TYPE]);
       at = { window: other.window, x: 60, y: 24 };
       await until(() => other.shellView.frame.contentDocument.querySelector('.tab-slot'), 5000).catch(() => expect(false, 'no space opened in the other window'));
       other.takeSystemDrag({ ...drag.event, type: 'dragover' });
       expect(drag.prevented && drag.event.dataTransfer.dropEffect === 'move' && Mosaic.drag, 'not taken by the other window');
       other.takeSystemDrag({ ...drag.event, type: 'drop' });
       await until(() => other.tabs.has(goes.id) && !s.tabs.has(goes.id), 5000).catch(() => expect(false, 'not in the other window'));
       s.endSystemDrag(s.shellView, drag.event);
       expect(!torn && !Mosaic.drag, 'torn off as well');
       at = null;
       letGo = false;
       s.endSystemDrag(s.shellView, carry(stays).event);
       expect(!torn && !Mosaic.drag && s.tabs.has(stays.id), 'cancelled, torn off');
       at = { window: other.window, x: 60, y: 24 };
       letGo = null; // (it can't be told)
       s.endSystemDrag(s.shellView, carry(stays).event);
       await wait(300);
       expect(!torn && s.tabs.has(stays.id), 'cancelled over the other window, moved');
       at = null;
       s.endSystemDrag(s.shellView, carry(stays).event);
       expect(torn === 1, 'not torn off: ' + torn);
     } finally {
       if (Mosaic.drag) s.endDrag(false);
       Object.assign(Native, native);
       delete s.dragEndedOutside;
       if (s.dragEndedOutside !== dragEndedOutside) s.dragEndedOutside = dragEndedOutside;
       for (const tab of [stays, goes]) if (s.tabs.has(tab.id)) s.askToClose([tab]);
       if (other && Mosaic.shells.has(other)) other.window.close();
     }`,
  ],
  [
    'a window’s only tab on Linux: dragged, it’s a tab’s drag while another window could take it, and goes in there, its own window closing; with none but a pop-up, or where the system carries no tabs, the window moves',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const names = ['systemDrags', 'moveWithPress', 'mainButtonHeld', 'cursorIn', 'cursor', 'inFrontAtCursor', 'systemDragOn', 'systemDragBegins', 'systemDragLetGo'];
     const native = Object.fromEntries(names.map((name) => [name, Native[name]]));
     const TYPE = 'application/x-mosaic-tab';
     const before = new Set(Mosaic.shells);
     const popup = s.popup;
     let other = null;
     let id = null;
     let at = null; // where the pointer is: { window, x, y }
     let moved = 0;
     // The lone tab pressed and dragged a little way, as a person does, till something comes of it.
     const drag = async () => {
       const win = other.shellView.frame.contentWindow;
       const el = await until(() => win.document.querySelector('.tab.handle'), 5000).catch(() => expect(false, 'no lone tab in the other window'));
       const r = el.getBoundingClientRect();
       const point = { bubbles: true, button: 0, buttons: 1, pointerId: 1, clientX: r.x + 30, clientY: r.y + 12 };
       const was = moved;
       el.dispatchEvent(new win.PointerEvent('pointerdown', point));
       el.setPointerCapture = () => {}; // (no real pointer to hold)
       el.dispatchEvent(new win.PointerEvent('pointermove', { ...point, clientX: point.clientX + 20 }));
       await until(() => Mosaic.drag || moved > was, 5000).catch(() => expect(false, 'nothing came of the drag'));
       const what = moved > was ? 'window' : 'tab';
       if (Mosaic.drag) Mosaic.drag.sourceShell.endDrag(false);
       el.dispatchEvent(new win.PointerEvent('pointerup', { ...point, buttons: 0 }));
       delete el.setPointerCapture;
       await until(() => !win.document.querySelector('.tab.dragging'), 5000).catch(() => expect(false, 'the tab still dimmed'));
       return what;
     };
     try {
       s.window.OpenBrowserWindow();
       await until(() => (other = [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.groups.length)), 20000);
       await wait(500);
       at = { window: other.window, x: 40, y: 20 };
       Native.moveWithPress = () => Boolean(++moved);
       Native.mainButtonHeld = () => true;
       Native.cursor = () => ({ x: 5, y: 5 });
       Native.cursorIn = (win) => (win === at?.window ? { x: at.x, y: at.y } : { x: -100000, y: -100000 });
       Native.inFrontAtCursor = () => true;
       Native.systemDragOn = () => true;
       Native.systemDragBegins = () => {};
       Native.systemDragLetGo = () => true;
       Native.systemDrags = false;
       expect((await drag()) === 'window', 'the window not moved where the system carries no tabs');
       Native.systemDrags = true;
       expect((await drag()) === 'tab', 'the window moved, with another to take its tab');
       s.popup = true;
       expect((await drag()) === 'window', 'the window not moved, with only a pop-up beside it');
       expect(!s.carriesLoneTab(), 'a pop-up’s tab carried out of it');
       s.popup = popup;
       // Carried by the system, over the first window's strip, and let go there.
       id = other.groups[0].layout.tabs()[0];
       const grab = { x: 30, y: 12 };
       const data = { [TYPE]: JSON.stringify({ ghost: { title: 'A tab', width: 200, height: 32, grab }, payload: { tabId: id, groupId: other.groups[0].id, split: false, grab } }) };
       const event = {
         type: 'dragstart', defaultPrevented: false, stopPropagation() {}, preventDefault() {},
         dataTransfer: { mozUserCancelled: false, dropEffect: 'none', getData: (type) => data[type] ?? '', setData: (type, value) => (data[type] = value), setDragImage() {} },
       };
       other.startSystemDrag(other.shellView, event);
       expect(Mosaic.drag?.system && !Mosaic.drag.moving, 'not carried by the system');
       at = { window: s.window, x: 60, y: 24 };
       await until(() => s.shellView.frame.contentDocument.querySelector('.tab-slot'), 5000).catch(() => expect(false, 'no space opened in the first window'));
       s.takeSystemDrag({ ...event, type: 'drop' });
       await until(() => s.tabs.has(id), 5000).catch(() => expect(false, 'the tab not in the first window'));
       await until(() => other.window.closed && !Mosaic.shells.has(other), 10000).catch(() => expect(false, 'its own window still open, with nothing in it'));
       expect(!Mosaic.drag, 'the drag not over');
     } finally {
       s.popup = popup;
       if (Mosaic.drag) Mosaic.drag.sourceShell.endDrag(false);
       Object.assign(Native, native);
       if (id && s.tabs.has(id)) s.askToClose([s.tabs.get(id)]);
       if (other && Mosaic.shells.has(other)) other.window.close();
     }`,
  ],
  [
    'audit: a split moved to another window takes all its tabs, its name, focused pane, pinned bar and volumes, wakes a hibernating tab, and has an id no other window has',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const before = new Set(Mosaic.shells);
     let other = null;
     let ids = [];
     s.newTopTab();
     const g = s.activeGroup();
     try {
     s.split('row');
     await until(() => g.layout.isSplit && s.geometry.panes.length === 2, 10000);
     const [left, right] = g.layout.panes();
     s.newTabInPane(g, left);
     s.newTabInPane(g, left);
     await until(() => left.tabs.length === 3, 10000);
     left.active = left.tabs[0];
     g.layout.focusedPaneId = right.id;
     g.name = 'Research';
     right.barSticky = true;
     s.bars.get(right.id) && (s.bars.get(right.id).sticky = true);
     s.applyLayout();
     await wait(300);
     const leftIds = [...left.tabs];
     const rightIds = [...right.tabs];
     ids = leftIds.concat(rightIds);
     const sleeper = s.tabs.get(leftIds[1]);
     sleeper.volume = 0.3;
     s.hibernateTab(sleeper);
     expect(sleeper.hibernating, 'not hibernating to start with');
     s.window.OpenBrowserWindow();
     await until(() => (other = [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.groups.length)), 20000);
     await wait(500);
     other.dropDragged(other.shellView, { groupId: g.id, split: true, grab: { x: 10, y: 10 } }, { kind: 'strip', beforeGroupId: null });
     const moved = other.groups.find((x) => x.layout.isSplit);
     expect(moved, 'no split in the other window');
     const zones = moved.layout.toTemplate().zones;
     expect(zones[0].tabs.join() === leftIds.join() && zones[1].tabs.join() === rightIds.join(), 'tabs left behind or out of place: ' + zones.map((z) => z.tabs.join('+')).join(' | ') + ' (was ' + leftIds.join('+') + ' | ' + rightIds.join('+') + ')');
     expect(ids.every((id) => !s.tabs.has(id)), 'a tab stayed in the first window');
     expect(zones[0].active === leftIds[0], 'the left pane shows another tab: ' + zones[0].active);
     expect(moved.layout.focusedPaneId === zones[1].id, 'its focused pane not kept');
     expect(moved.name === 'Research', 'its name not kept: ' + moved.name);
     expect(zones[1].barSticky === true, 'its pinned bar not kept');
     expect(other.tabs.get(leftIds[1])?.volume === 0.3, 'its volume not kept: ' + other.tabs.get(leftIds[1])?.volume);
     expect(!sleeper.hibernating, 'a hibernating tab went frozen');
     expect([...Mosaic.shells].filter((x) => x.groups.some((e) => e.id === moved.id)).length === 1, 'two windows have its id');
     } finally {
     for (const id of ids) {
     const t = s.tabs.get(id);
     if (t) s.gBrowser.removeTab(t.gtab, { animate: false, skipPermitUnload: true });
     }
     if (other && Mosaic.shells.has(other)) other.window.close();
     }`,
  ],
  [
    'audit: the snap layouts picker takes the keyboard only from its command, and gives it back as it closes',
    `const anchors = (keyboard) => [{ command: 'split-right', rect: { x: 0, y: 0, width: 10, height: 10 }, keyboard }];
     const doc = s.document;
     s.newTopTab();
     await wait(300);
     try {
     s.focusAddress();
     await wait(200);
     expect(doc.activeElement === s.shellView.frame, 'the address bar not focused to start with');
     s.openSnapPicker(anchors(false));
     expect(s.snap, 'the picker not opened');
     await wait(200);
     expect(doc.activeElement === s.shellView.frame, 'resting on the split button took the keyboard');
     s.closeSnap();
     expect(doc.activeElement === s.shellView.frame, 'the keyboard moved as the picker closed');
     await wait(400);
     s.openSnapPicker(anchors(true));
     expect(doc.activeElement === s.snapView.frame, 'the snap layouts command didn’t give it the keyboard');
     s.closeSnap();
     expect(doc.activeElement === s.shellView.frame, 'the keyboard not back in the address bar');
     } finally {
     s.closeSnap({ refocus: false });
     }`,
  ],
  [
    'names: where a tab’s chosen for a layout’s empty space, its title too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start',
    `${NAMES}
     s.closeSnap({ refocus: false });
     const view = s.snapView;
     const doc = view.frame.contentDocument;
     try {
       view.setBounds({ x: 0, y: 0, width: 900, height: 600 });
       view.setVisible(true);
       view.webContents.send('snap:assist', { zones: [{ paneId: 'pb-names', rect: { x: 20, y: 20, width: 800, height: 500 } }], candidates: FOUR.map((title, i) => ({ groupId: 'pb-names-' + i, title, url: 'https://example.com/' + i, favicon: null, thumbnail: null })) });
       await until(() => doc.querySelectorAll('.card').length === 4 && !doc.getAnimations().length, 5000);
       await bothWays(doc, () => keepsNames('the tabs to choose', doc, '.card-title span'));
     } finally {
       view.webContents.send('snap:close');
       view.setVisible(false);
     }`,
  ],
];
