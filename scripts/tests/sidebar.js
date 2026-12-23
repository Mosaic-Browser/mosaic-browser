/**
 * @file
 * The checks of the sidebar: its panels, sites pinned to it, the sidebar in a
 * split. Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is [title, body] or [title,
 * body, { content }].
 */
const { SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    'sidebar: its icons beside the page; a click on one brings its panel out over the page (which keeps its size), another, or the pointer leaving, puts it away; pinned, the page makes room (kept); a pinned site keeps its page, out of the strip and the session, with sign-ins of its own if it’s set to',
    `const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const { SessionStore } = ChromeUtils.importESModule('moz-src:///browser/components/sessionstore/SessionStore.sys.mjs');
     const front = s.focusedTab();
     const panelOf = (tab) => document.getElementById(tab.gtab.linkedPanel);
     const widthOf = () => parseFloat(panelOf(front).style.width);
     const cut = () => panelOf(front).style.clipPath;
     // (As it was, if it stops short: pinned or not, set to go with the
     // pointer or not, no new site pinned, out or put away.)
     const { pinned, autoHide } = Sidebar.settings();
     const sitesBefore = new Set(Sidebar.sites().map((x) => x.id));
     const outBefore = s.sidebarOut();
     // (Put away to start with, whatever the checks before left: the page's
     // width without it is what's measured.)
     if (outBefore) {
       if (s.sidebar.open) s.hideSidebarPanel();
       s.runCommand('toggle-sidebar');
       await until(() => !s.sidebarOut() && !s.sidebarView.getVisible() && !cut());
       await wait(300);
     }
     const whole = widthOf();
     try {
       // Its button: only its icons, and the page makes room for them.
       s.runCommand('toggle-sidebar');
       await until(() => s.sidebarOut() && s.sidebarView.getVisible());
       const beside = whole - 54; // (its icons, and the gap)
       await until(() => widthOf() === beside);
       expect(!s.sidebar.open && s.sidebar.progress === 0, 'its panel came out by itself');
       // An icon clicked: its panel slides out over the page, which keeps its size, cut where it is.
       s.showSidebarPanel('bookmarks');
       await until(() => s.sidebar.progress === 1);
       expect(widthOf() === beside, 'the page was made smaller for the panel');
       expect(cut().startsWith('inset(0px ') && !cut().startsWith('inset(0px 0px'), 'the page isn’t cut where the panel is: ' + cut());
       const doc = () => s.sidebarView.window.document;
       for (const panel of ['bookmarks', 'history', 'downloads', 'tabs', 'notes']) {
         s.showSidebarPanel(panel);
         await until(() => doc().getElementById('title').textContent.toLowerCase() === panel && doc().querySelector('#body > *'));
       }
       // Pinned: the page makes room for the panel too, and it's kept.
       s.pinSidebarPanel(true);
       await until(() => widthOf() < beside - 200 && !cut());
       expect(Sidebar.settings().pinned, 'the pin isn’t kept');
       s.pinSidebarPanel(false);
       await until(() => widthOf() === beside && cut());
       // Its icon clicked again: it slides away. Another's: out, and a third's: that one instead. Its hide button: away.
       s.showSidebarPanel('notes', { toggle: true });
       await until(() => s.sidebar.progress === 0 && !cut());
       s.showSidebarPanel('history', { toggle: true });
       await until(() => s.sidebar.progress === 1 && s.sidebar.panel === 'history');
       s.showSidebarPanel('downloads', { toggle: true });
       await until(() => s.sidebar.open && s.sidebar.panel === 'downloads');
       s.hideSidebarPanel();
       await until(() => s.sidebar.progress === 0 && !cut());
       // Not pinned: the pointer over it, then away, and the panel goes. One opened with the pointer
       // elsewhere waits for it to come; a pinned one stays. (The pointer's faked: headless, there's none.)
       const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
       const realCursor = Native.cursorIn;
       try {
         const over = () => {
           const g = s.sidebarGeometry();
           return { x: g.panel.x + 40, y: g.panel.y + 40 };
         };
         const away = () => ({ x: 60, y: s.sidebarGeometry().panel.y + 120 });
         s.showSidebarPanel('bookmarks', { toggle: true });
         await until(() => s.sidebar.progress === 1);
         Native.cursorIn = over;
         await wait(400);
         expect(s.sidebar.open, 'it went with the pointer over it');
         Native.cursorIn = away;
         await until(() => !s.sidebar.open && s.sidebar.progress === 0, 3000);
         s.showSidebarPanel('history');
         await until(() => s.sidebar.progress === 1);
         await wait(900);
         expect(s.sidebar.open, 'it went before the pointer came to it');
         s.pinSidebarPanel(true);
         Native.cursorIn = over;
         await wait(300);
         Native.cursorIn = away;
         await wait(900);
         expect(s.sidebar.open, 'pinned, it went with the pointer');
         s.pinSidebarPanel(false);
         // Set not to (Settings > Sidebar): it stays too.
         expect(Sidebar.settings().autoHide, 'it isn’t set to go, as it starts');
         Sidebar.set('autoHide', false);
         Native.cursorIn = over;
         await wait(300);
         Native.cursorIn = away;
         await wait(900);
         expect(s.sidebar.open, 'set not to, it went with the pointer');
         Sidebar.set('autoHide', true);
       } finally {
         Native.cursorIn = realCursor;
       }
       // A site pinned: its page in the sidebar, a hidden tab of the window's own.
       s.pinSite('https://example.org/', 'Example');
       const site = Sidebar.sites().find((x) => x.url === 'https://example.org/');
       expect(site, 'not pinned');
       await until(() => s.sidebarSiteTab() && s.urlOf(s.sidebarSiteTab()) === 'https://example.org/' && s.sidebar.progress === 1);
       const tab = s.sidebarSiteTab();
       expect(tab.gtab.hidden && ![...s.tabs.values()].includes(tab), 'its page is in the strip');
       await until(() => shown(tab));
       const g = s.sidebarGeometry();
       const at = panelOf(tab).getBoundingClientRect();
       expect(Math.abs(at.left - g.content.x) < 2 && Math.abs(at.top - g.content.y) < 2, 'not in its panel');
       s.load(tab, 'https://example.org/?kept');
       await until(() => s.urlOf(tab) === 'https://example.org/?kept');
       s.showSidebarPanel('notes');
       await until(() => !shown(tab));
       s.showSidebarPanel('site:' + site.id);
       await until(() => shown(tab) && s.sidebarSiteTab() === tab);
       expect(s.urlOf(tab) === 'https://example.org/?kept', 'its page wasn’t kept');
       // Never in the session.
       const state = JSON.parse(SessionStore.getBrowserState());
       SessionStore.keepOnlyWorthSavingTabs(state);
       expect(!state.windows.some((w) => w.tabs.some((t) => t.extData?.pbSidebarSite)), 'it’s in the session');
       // Its own sign-in (its menu): its page again, in a container of its own; off, back to the
       // browser's sign-ins, that container (and what was kept in it) gone.
       const { ContextualIdentityService } = ChromeUtils.importESModule('moz-src:///toolkit/components/contextualidentity/ContextualIdentityService.sys.mjs');
       const ownSignIn = async () => {
         s.openSidebarSiteMenu(site.id, { x: 100, y: 100 });
         await until(() => s.menu?.kind === 'sidebar-site');
         s.runSidebarSiteAction('sandbox');
       };
       await ownSignIn();
       await until(() => Sidebar.site(site.id)?.sandbox && s.sidebarSiteTab()?.gtab.linkedBrowser.browsingContext?.originAttributes.userContextId === Sidebar.site(site.id).sandbox && shown(s.sidebarSiteTab()));
       const own = Sidebar.site(site.id).sandbox;
       expect(ContextualIdentityService.getPublicIdentities().some((i) => i.userContextId === own), 'no container of its own');
       await ownSignIn();
       await until(() => !Sidebar.site(site.id)?.sandbox && s.sidebarSiteTab()?.gtab.userContextId === 0);
       expect(!ContextualIdentityService.getPublicIdentities().some((i) => i.userContextId === own), 'its own sign-ins weren’t taken away');
       // Unpinned: its page goes. Its button again: all of it away, the page whole again.
       Sidebar.removeSite(site.id);
       await until(() => !tab.gtab.isConnected);
       s.runCommand('toggle-sidebar');
       await until(() => !s.sidebarView.getVisible() && widthOf() === whole && !cut());
     } finally {
       if (Sidebar.settings().pinned !== pinned) s.pinSidebarPanel(pinned);
       if (Sidebar.settings().autoHide !== autoHide) Sidebar.set('autoHide', autoHide);
       for (const x of Sidebar.sites()) if (!sitesBefore.has(x.id)) Sidebar.removeSite(x.id);
       if (s.sidebar.open) s.hideSidebarPanel();
       if (s.sidebarOut() && !outBefore) s.runCommand('toggle-sidebar');
     }`,
  ],
  [
    'sidebar: a panel put away and brought out again shows what changed meanwhile (a bookmark added); a note changed elsewhere (another window) shows in the Notes panel, out or brought out later',
    `const { Bookmarks } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Bookmarks.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const doc = () => s.sidebarView.window.document;
     const url = 'https://example.com/?sidebar-again=' + Date.now();
     const name = 'PB brought out again';
     const outBefore = s.sidebarOut();
     const note = Mosaic.notes.get('');
     let mark = null;
     try {
       if (!outBefore) s.runCommand('toggle-sidebar');
       await until(() => s.sidebarOut() && s.sidebarView.getVisible());
       s.showSidebarPanel('bookmarks');
       await until(() => s.sidebar.progress === 1 && doc().getElementById('title').textContent.toLowerCase() === 'bookmarks' && doc().querySelector('#body > *'));
       s.hideSidebarPanel();
       await until(() => s.sidebar.progress === 0);
       // Added while it's away (the panel itself still Bookmarks).
       mark = await Bookmarks.add({ url, title: name });
       s.showSidebarPanel('bookmarks');
       await until(() => s.sidebar.progress === 1);
       await until(() => [...doc().querySelectorAll('.row .name')].some((n) => n.textContent === name), 5000).catch(() => expect(false, 'brought out again, it doesn’t list the bookmark added while it was away'));
       // Notes: the general one, changed as another window would.
       s.showSidebarPanel('notes');
       await until(() => doc().querySelector('textarea.note'));
       doc().querySelector('.note-switch button').click();
       Mosaic.notes.set('', 'from another window');
       await until(() => doc().querySelector('textarea.note')?.value === 'from another window', 5000).catch(() => expect(false, 'a note changed elsewhere isn’t shown: ' + doc().querySelector('textarea.note')?.value));
       s.hideSidebarPanel();
       await until(() => s.sidebar.progress === 0);
       Mosaic.notes.set('', 'changed while it was away');
       s.showSidebarPanel('notes');
       await until(() => doc().querySelector('textarea.note')?.value === 'changed while it was away', 5000).catch(() => expect(false, 'brought out again, the Notes panel shows an old note: ' + doc().querySelector('textarea.note')?.value));
     } finally {
       Mosaic.notes.set('', note);
       const found = mark ?? (await Bookmarks.forUrl(url));
       if (found) await Bookmarks.remove(found.guid).catch(() => {});
       if (s.sidebar.open) s.hideSidebarPanel();
       if (s.sidebarOut() && !outBefore) s.runCommand('toggle-sidebar');
     }`,
  ],
  [
    'pin to sidebar: from a page’s menu and a link’s; a tab moved there leaves the strip with its page as it was; unpinned while it shows, its panel closes',
    `const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const { pageMenuItems } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/context-menu.sys.mjs');
     const params = (linkURL) => ({ isEditable: false, linkURL, srcURL: '', mediaType: 'none', selectionText: '', editFlags: {}, dictionarySuggestions: [], mediaFlags: {} });
     const ids = (items) => items.map((i) => i.id);
     expect(ids(pageMenuItems(params(''), { pinPage: true })).includes('pin-page'), 'the page’s menu doesn’t offer it');
     expect(!ids(pageMenuItems(params(''), { pinPage: false })).includes('pin-page'), 'offered for a page in the sidebar');
     expect(ids(pageMenuItems(params('https://example.org/'), {})).includes('pin-link'), 'a link’s menu doesn’t offer it');
     // A tab moved: out of the strip, its page in the sidebar as it was (the same document, not loaded again).
     const tab = s.newTopTab();
     s.load(tab, 'https://example.com/?moved');
     await until(() => s.urlOf(tab) === 'https://example.com/?moved' && !tab.gtab.hasAttribute('busy'));
     const gtab = tab.gtab;
     const page = () => gtab.linkedBrowser?.browsingContext?.currentWindowGlobal?.innerWindowId;
     const before = page();
     expect(s.tabMenuModel({ groupId: s.groupForTab(tab.id).id }).sidebar, 'its menu doesn’t offer it');
     const strip = s.tabs.size;
     s.moveTabToSidebar(tab);
     await until(() => s.sidebar.open && s.sidebarSiteTab()?.gtab === gtab && s.sidebar.progress === 1);
     expect(s.tabs.size === strip - 1 && !s.tabs.has(tab.id) && gtab.hidden, 'it’s still in the strip');
     expect(page() === before, 'its page was loaded again');
     await until(() => shown(s.sidebarSiteTab()));
     const site = Sidebar.sites().find((x) => x.url === 'https://example.com/?moved');
     expect(site, 'not pinned');
     // Unpinned from its menu while it shows: its page goes, and so does the panel (no empty one left).
     s.openSidebarSiteMenu(site.id, { x: 100, y: 100 });
     await until(() => s.menu?.kind === 'sidebar-site');
     await until(() => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')].at(-1)?.textContent.trim() === 'Remove from sidebar', 5000).catch(() => expect(false, 'its menu doesn’t end with Remove from sidebar'));
     s.runSidebarSiteAction('unpin');
     await until(() => !gtab.isConnected && !s.sidebar.open && s.sidebar.progress === 0);
     await until(() => s.sidebarView.window.document.getElementById('panel').hidden);
     expect(s.sidebarView.getVisible(), 'its icons went too');
     s.toggleSidebar();
     await until(() => !s.sidebarView.getVisible());`,
  ],
  [
    'splits: in the sidebar’s Tabs panel with their layout, panes and stacked tabs; a saved split’s name on the strip; private tabs red, sandbox tabs yellow',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { COLORS } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     // A split of two panes, a second tab stacked behind in the first.
     s.newTopTab();
     const group = s.activeGroup();
     s.load(s.focusedTab(), 'https://example.com/?split-a');
     s.split('row');
     s.load(s.focusedTab(), 'https://example.com/?split-b');
     const first = group.layout.panes()[0];
     s.newTabInPane(group, first);
     s.load(s.focusedTab(), 'https://example.com/?split-c');
     s.activateTabInPane(group, first, first.tabs[0]);
     await until(() => group.layout.panes().length === 2 && first.tabs.length === 2);
     // The Tabs panel: the split, its layout (two panes), and its three tabs, one behind.
     s.showSidebarPanel('tabs');
     const doc = () => s.sidebarView.window.document;
     const head = () => [...doc().querySelectorAll('.row.split-head')].find((r) => r.classList.contains('front'));
     await until(() => head() && head().querySelectorAll('svg.layout rect').length === 2);
     const under = [];
     for (let el = head().nextElementSibling; el?.classList.contains('in-split'); el = el.nextElementSibling) under.push(el);
     expect(under.length === 3, 'its tabs aren’t under it: ' + under.length);
     expect(under.filter((r) => r.querySelector('.zone.stacked')).length === 1 && under.filter((r) => r.classList.contains('behind')).length === 1, 'the stacked tab isn’t shown so');
     // Saved, named, and opened again: its name on its entry in the strip.
     Mosaic.home.saveSplit(s.describeSplit(group));
     const saved = Mosaic.home.splits()[0];
     Mosaic.home.updateSplit({ id: saved.id, name: 'Workspace' });
     const home = s.newTopTab();
     s.openSavedSplit(home.id, Mosaic.home.findSplit(saved.id));
     await until(() => s.activeGroup()?.name === 'Workspace');
     const strip = s.shellView.frame.contentDocument;
     await until(() => [...strip.querySelectorAll('.tab.split .title')].some((t) => t.textContent === 'Workspace'));
     // Unnamed (as its pages name it), it isn't.
     expect(Mosaic.home.splitName({ ...saved, name: saved.name }) === null, 'a split named by its pages counts as named');
     Mosaic.home.removeSplit?.(saved.id);
     s.askToCloseGroup(s.activeGroupId);
     s.askToCloseGroup(group.id);
     // One colour for each kind of sandbox.
     const priv = Mosaic.sandboxes.create({ isPrivate: true });
     const box = Mosaic.sandboxes.create();
     expect(priv.color === COLORS.private && box.color === COLORS.sandbox, 'not red and yellow: ' + priv.color + ' ' + box.color);
     expect(Mosaic.sandboxes.create().color === box.color, 'another sandbox, another colour');
     s.closeSidebar({ refocus: false });`,
  ],
  [
    'sidebar in a split: its icons the panes’ gap from them, its button atop them; put away, the panes grow into its room, then the pane at the split’s top corner on its side (page, bar and outline) bends round its button there; a click on either shows it or puts it away; set not to have that button, the corner stays square; set to come out at the window’s edge only in splits, it does; a hint over its button goes with it, and none comes for a button that comes under the pointer at rest',
    `const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     s.newTopTab();
     const group = s.activeGroup();
     s.load(s.focusedTab(), 'https://example.com/?notch-a');
     // (As they were, if it stops short.)
     const { side: sideWas, peek: peekWas, splitButton: buttonWas } = Sidebar.settings();
     try {
       s.split('row');
       await until(() => group.layout.panes().length === 2 && s.geometry.panes.length === 2);
       const ui = s.shellView.frame.contentDocument;
       const button = ui.getElementById('split-sidebar');
       const atop = () => s.sidebarView.window.document.getElementById('rail-toggle');
       const pageOf = (pane) => document.getElementById(s.tabs.get(pane.tabId).gtab.linkedPanel);
       const side = Sidebar.settings().side;
       if (s.sidebar.shown) s.toggleSidebar();
       for (const at of ['left', 'right']) {
         Sidebar.set('side', at);
         // Put away: its button in the split’s corner on its side, the pane there cut round it.
         await until(() => s.sidebar.notch.progress === 1 && s.sidebarNotch()?.side === at && !button.hidden);
         const notch = s.sidebarNotch();
         const pane = s.geometry.panes.find((p) => p.id === notch.paneId);
         expect(at === 'left' ? pane.rect.x === s.area.x : pane.rect.x + pane.rect.width === s.area.x + s.area.width, 'not the pane on its side');
         const origin = s.shellView.getBounds();
         await until(() => Math.round(button.getBoundingClientRect().x + origin.x) === notch.button.x && Math.round(button.getBoundingClientRect().y + origin.y) === notch.button.y);
         await until(() => pageOf(pane).style.clipPath.startsWith('path(') && ui.querySelectorAll('.pane-frame.notched').length === 1);
         const bar = s.bars.get(pane.id);
         await until(() => bar.view.frame.style.clipPath.startsWith('path(') && bar.view.window.document.getElementById('bar').classList.contains('notch-' + at));
         const other = s.geometry.panes.find((p) => p.id !== pane.id);
         expect(!pageOf(other).style.clipPath.startsWith('path('), 'the other pane’s cut too');
         // Clicked: out, its icons the panes’ gap from them, its button atop them; the corner square again.
         button.click();
         await until(() => s.sidebar.shown && s.sidebar.rail === 1 && button.hidden && !atop().hidden && atop().classList.contains('on'));
         const icons = s.sidebarGeometry().rail;
         const gap = at === 'left' ? s.area.x - (icons.x + icons.width) : icons.x - (s.area.x + s.area.width);
         expect(gap === 6, 'its icons aren’t the gap from the panes (' + at + '): ' + gap);
         await until(() => !pageOf(pane).style.clipPath.startsWith('path(') && !ui.querySelector('.pane-frame.notched'));
         // Its button atop them clicked: away, the panes growing into its room before the corner bends in.
         // (Pressed with the pointer, headless, where the pointer’s the window’s own: its hint
         // shown first, it goes with it, and the corner’s button, come under the pointer at
         // rest, shows none until the pointer moves.)
         const headless = Services.env.get('MOZ_HEADLESS');
         const u = window.windowUtils;
         const r = atop().getBoundingClientRect();
         const pointer = (message, dx = 0) => u.sendNativeMouseEvent(window.mozInnerScreenX + r.x + r.width / 2 + dx, window.mozInnerScreenY + r.y + r.height / 2, message, 0, 0, document.documentElement, null);
         if (headless) {
           pointer(u.NATIVE_MOUSE_MESSAGE_MOVE, -3);
           await wait(60);
           pointer(u.NATIVE_MOUSE_MESSAGE_MOVE);
           await until(() => s.tip?.sender === s.sidebarView);
           pointer(u.NATIVE_MOUSE_MESSAGE_BUTTON_DOWN);
           await wait(30);
           pointer(u.NATIVE_MOUSE_MESSAGE_BUTTON_UP);
         } else {
           atop().click();
         }
         await until(() => !s.sidebar.shown);
         expect(s.paneMotion && !s.sidebarNotch(), 'the panes didn’t grow first, or the corner bent in at once');
         if (headless) {
           await until(() => s.sidebar.notch.progress === 1 && !s.sidebarView.getVisible());
           await wait(800);
           expect(!s.tip, 'a hint stayed, or came: ' + (s.tip?.sender === s.shellView ? 'the window’s' : 'the sidebar’s'));
           // Moved onto the corner’s button: its hint.
           const c = button.getBoundingClientRect();
           const origin = s.shellView.getBounds();
           u.sendNativeMouseEvent(window.mozInnerScreenX + origin.x + c.x + c.width / 2, window.mozInnerScreenY + origin.y + c.y + c.height / 2, u.NATIVE_MOUSE_MESSAGE_MOVE, 0, 0, document.documentElement, null);
           await until(() => s.tip?.sender === s.shellView);
           pointer(u.NATIVE_MOUSE_MESSAGE_MOVE, 400);
           await until(() => !s.tip);
         }
       }
       Sidebar.set('side', side);
       // Set not to have its button there: the panes keep their corners.
       Sidebar.set('splitButton', false);
       await until(() => !s.sidebarNotch() && button.hidden && !ui.querySelector('.pane-frame.notched'));
       // Set to come out at the window’s edge only in splits: in one, it does; out of it, it doesn’t.
       const peek = Sidebar.settings().peek;
       Sidebar.set('peek', 'splits');
       expect(s.sidebarPeeks(), 'it doesn’t come out at the window’s edge in a split');
       s.askToCloseGroup(group.id);
       await until(() => button.hidden && !s.activeGroup().layout.isSplit);
       expect(!s.sidebarPeeks(), 'it comes out at the window’s edge outside a split');
       Sidebar.set('peek', peek);
       Sidebar.set('splitButton', true);
     } finally {
       for (const [key, value] of [['side', sideWas], ['peek', peekWas], ['splitButton', buttonWas]]) if (Sidebar.settings()[key] !== value) Sidebar.set(key, value);
       if (s.groups.includes(group)) s.askToCloseGroup(group.id);
     }`,
  ],
  [
    'the sidebar’s panel over a split: the panes’ outlines cut where their pages are, on either side; one all under it, none',
    `const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const { side, pinned, width } = Sidebar.settings();
     // (A window its panel can cover a pane of, whatever the checks before left:
     // maximized, it's the screen's size; put back after.)
     const size = { width: window.outerWidth, height: window.outerHeight, state: window.windowState };
     if (size.state === window.STATE_MAXIMIZED) window.restore();
     window.resizeTo(1366, 768);
     await until(() => window.outerWidth === 1366, 5000).catch(() => {});
     Sidebar.set('pinned', false);
     s.newTopTab();
     const group = s.activeGroup();
     // (All put back, whether it ends well or not: a panel left out over the
     // panes would take the clicks later checks make on them.)
     try {
       s.split('row');
       await until(() => group.layout.panes().length === 2);
       const ui = s.shellView.frame.contentDocument;
       const frames = () => [...ui.querySelectorAll('.pane-frame')];
       for (const at of ['left', 'right']) {
         Sidebar.set('side', at);
         s.showSidebarPanel('notes');
         await until(() => s.sidebar.progress === 1);
         const open = s.sidebarUncovered();
         await until(() => frames().every((f) => {
           if (f.hidden) return true;
           const r = f.getBoundingClientRect();
           return at === 'left' ? Math.round(r.x) >= open.x - 2 : Math.round(r.x + r.width) <= open.x + open.width + 2;
         }));
         expect(frames().some((f) => !f.hidden), 'every outline went');
         s.hideSidebarPanel();
         await until(() => s.sidebar.progress === 0);
         await until(() => frames().every((f) => !f.hidden));
       }
       // Wide enough to cover a pane whole: that one’s outline goes.
       Sidebar.set('side', 'left');
       s.showSidebarPanel('notes');
       await until(() => s.sidebar.progress === 1);
       s.resizeSidebar(2000, true);
       const first = s.geometry.panes[0].rect;
       await until(() => s.sidebarUncovered()?.x > first.x + first.width);
       await until(() => frames().filter((f) => f.hidden).length === 1);
     } finally {
       if (s.sidebar.open) s.hideSidebarPanel();
       Sidebar.set('width', width);
       s.closeSidebar({ refocus: false });
       Sidebar.set('side', side);
       Sidebar.set('pinned', pinned);
       if (s.groups.includes(group)) s.askToCloseGroup(group.id);
       if (size.state === window.STATE_MAXIMIZED) window.maximize();
       else window.resizeTo(size.width, size.height);
     }`,
  ],
  [
    "audit: a tab with a sidebar site's mark isn't kept as a strip tab",
    `const tab = s.openTab('' + '` +
      SIGN_IN +
      `' + '/done?site-mark');
     try {
     await until(() => s.urlOf(tab).includes('site-mark'), 15000);
     expect(!s.isSiteTab(tab.gtab), 'an ordinary tab taken for a site’s');
     s.window.SessionStore.setCustomTabValue(tab.gtab, 'pbSidebarSite', 'test');
     expect(s.isSiteTab(tab.gtab), 'a tab with a site’s mark not taken for one');
     const entry = s.snapshot().groups.flatMap((g) => g.zones.flatMap((z) => z.tabs)).find((k) => k.url.includes('site-mark'));
     expect(!entry || entry.at === -1, 'kept at a place among the strip’s tabs: ' + JSON.stringify(entry));
     } finally {
     try {
     s.window.SessionStore.deleteCustomTabValue(tab.gtab, 'pbSidebarSite');
     } catch {}
     s.askToClose([tab]);
     }`,
  ],
  [
    'audit: sidebar: pinned sites move by their place in the rail, custom panels taken out of it not counted',
    `const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const made = [];
     try {
     const base = Sidebar.sites().length;
     expect(Sidebar.addPanel({ id: 'pmovecheck', title: 'Hidden', icon: 'H' }), 'no room for the check');
     made.push('pmovecheck');
     Sidebar.updatePanel('pmovecheck', { shown: false });
     const [a, b, c] = ['a', 'b', 'c'].map((x) => Sidebar.addSite({ url: 'https://' + x + '.move-check.test/', title: x }));
     made.push(a.id, b.id, c.id);
     const tail = () => Sidebar.sites().slice(base).map((x) => x.title).join('');
     expect(tail() === 'abc', 'not in order to start: ' + tail());
     Sidebar.moveSite(a.id, base + 2);
     expect(tail() === 'bca', 'dragged below the last, it went elsewhere: ' + tail());
     Sidebar.moveSite(c.id, base);
     expect(tail() === 'cba', 'dragged to the top of them, it went elsewhere: ' + tail());
     expect(Sidebar.allPanels().some((p) => p.id === 'pmovecheck'), 'the panel out of the sidebar lost');
     } finally {
     for (const id of made) Sidebar.removeSite(id);
     }`,
  ],
  [
    "audit: notes: a site's note is kept for hosts with '_' or an IPv6 address, and odd keys are refused",
    `const { Notes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Notes.sys.mjs');
     const notes = Notes.instance;
     const keys = ['build_server', '[::1]', 'example.com'];
     const before = keys.map((k) => notes.get(k));
     try {
     for (const k of keys) {
     expect(notes.canKeep(k), 'not keepable: ' + k);
     expect(notes.set(k, 'note for ' + k) === true && notes.get(k) === 'note for ' + k, 'not kept: ' + k);
     }
     expect(!notes.canKeep('__proto__') && notes.set('__proto__', 'x') === false && notes.get('constructor') === '', 'an odd key taken');
     } finally {
     keys.forEach((k, i) => notes.set(k, before[i]));
     }`,
  ],
  [
    "audit: sidebar: the History panel's list keeps its length as it's asked for again, a page longer for Show more, back to a page for a new search",
    `const saved = s.sidebar.history;
     try {
     await s.answerSidebar('sidebar:history', [{ text: 'zz-check', before: null }]);
     expect(s.sidebar.history.limit === 120, 'not a page to start: ' + s.sidebar.history.limit);
     await s.answerSidebar('sidebar:history', [{ text: 'zz-check', before: Date.now() }]);
     expect(s.sidebar.history.limit === 240, 'Show more not a page longer: ' + s.sidebar.history.limit);
     await s.answerSidebar('sidebar:history', [{ text: 'zz-check', before: null }]);
     expect(s.sidebar.history.limit === 240, 'shorter again when refilled: ' + s.sidebar.history.limit);
     await s.answerSidebar('sidebar:history', [{ text: 'other', before: null }]);
     expect(s.sidebar.history.limit === 120, 'not back to a page for a new search: ' + s.sidebar.history.limit);
     } finally {
     s.sidebar.history = saved;
     }`,
  ],
  [
    "audit: sidebar: pinned sites don't go to sleep while tabs are set not to rest",
    `const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const was = s.store.getSetting('restTabs', true);
     let site = null;
     try {
     site = Sidebar.addSite({ url: 'https://rest-check.test/', title: 'Rest check' });
     expect(site, 'not pinned');
     const tab = s.siteTab(Sidebar.site(site.id));
     await wait(300);
     tab.hiddenAt = 1;
     s.store.setSetting('restTabs', false);
     s.restSidebarSites();
     expect(!s.asleep(tab), 'put to sleep with tabs set not to rest');
     s.store.setSetting('restTabs', true);
     s.restSidebarSites();
     expect(s.asleep(tab), 'not put to sleep with tabs set to rest');
     } finally {
     s.store.setSetting('restTabs', was);
     if (site) {
     s.closeSiteTab(site.id);
     Sidebar.removeSite(site.id);
     }
     }`,
  ],
  [
    'audit: sidebar: its icons are buttons that say which panel shows, its width handle is reachable by the keyboard, and closing a window by its last tab hands its panels on',
    `const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const doc = s.sidebarView.window.document;
     const width = Sidebar.settings().width;
     const side = Sidebar.settings().side;
     try {
     await until(() => doc.getElementById('handle'), 5000);
     expect(doc.getElementById('handle').tabIndex === 0 && doc.getElementById('sites').getAttribute('role') === 'group', 'the handle not focusable, or the sites still a list');
     expect(!doc.getElementById('site-reload').hasAttribute('data-l10n-id'), 'the reload button named by its string, not as it acts');
     s.sendSidebarState();
     await until(() => doc.querySelector('#own-panels .rail-button')?.hasAttribute('aria-pressed'), 5000).catch(() => expect(false, 'its icons don’t say which panel shows'));
     expect(![...doc.querySelectorAll('#sites .rail-button')].some((b) => b.getAttribute('role') === 'listitem'), 'site buttons are list items');
     expect(String(s.window.closeWindow).includes('handPanelsOn'), 'closing a window by its last tab doesn’t hand its panels on');
     Sidebar.set('width', 400);
     s.showSidebarPanel('history');
     await until(() => s.sidebar.progress === 1 && !doc.getElementById('handle').hidden, 5000);
     const handle = doc.getElementById('handle');
     expect(handle.getAttribute('aria-valuemin') === String(Sidebar.MIN_WIDTH) && Number(handle.getAttribute('aria-valuenow')) > 0, 'the handle doesn’t say its width');
     handle.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key: side === 'left' ? 'ArrowRight' : 'ArrowLeft', bubbles: true }));
     await until(() => Sidebar.settings().width === 420, 5000).catch(() => expect(false, 'not wider by the keyboard: ' + Sidebar.settings().width));
     await until(() => doc.querySelector('#body .list'), 5000);
     expect(doc.querySelector('#own-panels .rail-button.chosen')?.getAttribute('aria-pressed') === 'true', 'the chosen icon not pressed');
     } finally {
     Sidebar.set('width', width);
     if (s.sidebar.open) s.hideSidebarPanel();
     }`,
  ],
  [
    'sidebar: one of its own panels’ icons right-clicked offers Remove from sidebar, which turns that panel off (as Settings > Sidebar does), its panel put away if it shows',
    `const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const doc = s.sidebarView.frame.contentDocument;
     const panels = Sidebar.settings().panels;
     const icon = (id) => doc.querySelector('#own-panels .rail-button[data-id="' + id + '"]');
     const items = () => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')];
     try {
       Sidebar.set('panel.history', true);
       s.showSidebarPanel('history');
       await until(() => s.sidebar.open && s.sidebar.panel === 'history' && icon('history'), 5000).catch(() => expect(false, 'the History panel didn’t come out'));
       const r = icon('history').getBoundingClientRect();
       icon('history').dispatchEvent(new doc.defaultView.MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
       await until(() => s.menu?.kind === 'sidebar-panel' && items().length, 5000).catch(() => expect(false, 'no menu: ' + s.menu?.kind));
       expect(items().map((b) => b.textContent.trim()).join(' | ') === 'Remove from sidebar', 'its items: ' + items().map((b) => b.textContent.trim()).join(' | '));
       items()[0].click();
       await until(() => Sidebar.settings().panels.history === false && !icon('history') && !s.sidebarPanels().includes('history'), 5000).catch(() => expect(false, 'History not taken out: ' + JSON.stringify(Sidebar.settings().panels)));
       await until(() => !s.sidebar.open || s.sidebar.panel !== 'history', 5000).catch(() => expect(false, 'its panel stayed out'));
       expect(!s.menu, 'the menu stayed open');
       expect(Object.entries(panels).every(([id, on]) => id === 'history' || Sidebar.settings().panels[id] === on), 'another panel changed: ' + JSON.stringify(Sidebar.settings().panels));
     } finally {
       if (s.menu) s.closeMenu({ refocus: false });
       Sidebar.set('panel.history', panels.history);
       if (s.sidebar.open) s.hideSidebarPanel();
     }`,
  ],
  [
    'sidebar: turned off in Settings, it goes from every window with its button, its sites’ pages close, and nothing brings it out (Ctrl+B, the pointer at the window’s side, a panel, pinning, moving a tab, the palette); media controls put in it are beside the profile button meanwhile; on again, its button’s back and its sites are kept',
    `const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const button = s.shellView.frame.contentDocument.getElementById('sidebar');
     const place = s.store.getSetting('mediaControls', 'strip');
     const before = new Set(Sidebar.sites().map((x) => x.id));
     const tab = s.newTopTab();
     try {
       expect(Sidebar.settings().enabled === true && !button.hidden, 'not on to start with, or its button hidden');
       // Out, with a pinned site's page in it.
       s.pinSite('https://example.com/?sidebar-off', 'Off test');
       const site = Sidebar.sites().find((x) => !before.has(x.id));
       await until(() => site && s.sidebarTabs.has(site.id) && s.sidebarOut() && s.sidebar.open, 10000).catch(() => expect(false, 'the pinned site didn’t come out'));
       const page = s.sidebarTabs.get(site.id).gtab;
       // Off.
       Settings.set(s, 'sidebar.enabled', false);
       await until(() => !s.sidebarOut() && !s.sidebarView.getVisible() && button.hidden, 5000).catch(() => expect(false, 'still out, or its button still shown: ' + s.sidebarOut() + ', ' + button.hidden));
       await until(() => !page.isConnected && !s.sidebarTabs.size, 5000).catch(() => expect(false, 'its site’s page stayed'));
       expect(Sidebar.sites().some((x) => x.id === site.id), 'its site not kept');
       expect(!s.sidebarPanels().length && s.sidebarNotchPlace() === null, 'it still has panels, or a split’s corner button');
       s.toggleSidebar();
       s.peekSidebar();
       s.showSidebarPanel('history');
       await wait(300);
       expect(!s.sidebarOut() && !s.sidebar.open && !s.sidebarView.getVisible(), 'brought out while it’s off');
       const count = Sidebar.sites().length;
       s.pinSite('https://example.org/?sidebar-off');
       expect(Sidebar.sites().length === count, 'a site pinned to it while it’s off');
       s.load(tab, 'https://example.com/?sidebar-off-tab');
       await until(() => s.urlOf(tab) === 'https://example.com/?sidebar-off-tab', 10000);
       expect(!s.tabMenuModel({ groupId: s.groupForTab(tab.id).id }).sidebar, 'a tab’s menu offers to move it to the sidebar');
       expect(s.paletteCommand({ id: 'toggle-sidebar', title: 'x', keys: [] }) === null && s.paletteCommand({ id: 'bookmarks', title: 'x', keys: [] }) === null, 'the palette offers the sidebar');
       Settings.set(s, 'mediaControls', 'sidebar');
       expect(s.mediaPlace() === 'strip' && !s.mediaInSidebar(), 'media controls put in it aren’t beside the profile button: ' + s.mediaPlace());
       // On again.
       Settings.set(s, 'sidebar.enabled', true);
       await until(() => !button.hidden, 5000).catch(() => expect(false, 'its button isn’t back'));
       expect(s.mediaPlace() === 'sidebar', 'media controls not back in it');
       s.toggleSidebar();
       await until(() => s.sidebarOut() && s.sidebarView.getVisible(), 5000).catch(() => expect(false, 'its button doesn’t bring it out again'));
       expect(s.sidebarPanels().includes('site:' + site.id), 'its site isn’t in it again');
     } finally {
       Settings.set(s, 'sidebar.enabled', true);
       s.store.setSetting('mediaControls', place);
       if (s.sidebarOut()) s.toggleSidebar();
       for (const x of Sidebar.sites()) if (!before.has(x.id)) Sidebar.removeSite(x.id);
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'sidebar: with Windows’ scaling at 125% (the window a fraction of a px in size), its icons and panel end where the page does, and the page’s edge meets its icons, not a fraction off',
    `const PREF = 'layout.css.devPixelsPerPx';
     const size = { width: window.outerWidth, height: window.outerHeight, state: window.windowState };
     const had = Services.prefs.prefHasUserValue(PREF) ? Services.prefs.getStringPref(PREF) : null;
     const front = s.focusedTab();
     const panel = () => document.getElementById(front.gtab.linkedPanel);
     try {
       Services.prefs.setStringPref(PREF, '1.25');
       await until(() => window.devicePixelRatio === 1.25, 5000).catch(() => expect(false, 'not scaled: ' + window.devicePixelRatio));
       await wait(300);
       // (One a whole number of px tall and wide, as a maximized window can be: a
       // px bigger till it isn't.)
       if (window.windowState === window.STATE_MAXIMIZED) window.restore();
       for (let i = 0; i < 6 && window.innerHeight % 1 === 0 && window.innerWidth % 1 === 0; i++) {
         window.resizeTo(window.outerWidth + 1, window.outerHeight + 1);
         await wait(200);
       }
       if (!s.sidebarOut()) s.toggleSidebar();
       await until(() => s.sidebar.rail === 1 && s.sidebarView.getVisible(), 5000);
       s.applyLayout();
       await wait(300);
       const g = s.sidebarGeometry();
       const p = panel().getBoundingClientRect();
       expect(window.innerHeight % 1 !== 0 || window.innerWidth % 1 !== 0, 'the window’s a whole number of px: ' + window.innerWidth + ' × ' + window.innerHeight);
       expect(g.rail.y + g.rail.height === p.bottom, 'its icons end at ' + (g.rail.y + g.rail.height) + ', the page at ' + p.bottom);
       const edge = g.side === 'left' ? g.rail.x + g.rail.width : g.rail.x;
       const pageEdge = g.side === 'left' ? p.left : p.right;
       expect(edge === pageEdge, 'its icons at ' + edge + ', the page’s edge at ' + pageEdge);
       expect([g.rail, g.panel].every((r) => [r.x, r.y, r.width, r.height].every(Number.isInteger)), 'not in whole px: ' + JSON.stringify([g.rail, g.panel]));
     } finally {
       if (had === null) Services.prefs.clearUserPref(PREF);
       else Services.prefs.setStringPref(PREF, had);
       if (s.sidebarOut()) s.toggleSidebar();
       await until(() => window.devicePixelRatio === 1, 5000).catch(() => {});
       if (size.state === window.STATE_MAXIMIZED) window.maximize();
       else window.resizeTo(size.width, size.height);
       await wait(300);
     }`,
  ],
  [
    'names: in the sidebar, a bookmark’s, a folder’s or a pinned site’s page’s too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start; our own words run the interface’s way',
    `${NAMES}
     const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
     const { Bookmarks } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Bookmarks.sys.mjs');
     const { Sidebar } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sidebar.sys.mjs');
     const doc = s.sidebarView.frame.contentDocument;
     const outBefore = s.sidebarOut();
     const before = new Set(Sidebar.sites().map((x) => x.id));
     const made = [];
     try {
       for (const type of [PlacesUtils.bookmarks.TYPE_BOOKMARK, PlacesUtils.bookmarks.TYPE_FOLDER]) {
         for (const title of FOUR) {
           const url = type === PlacesUtils.bookmarks.TYPE_BOOKMARK ? { url: 'https://example.com/?pb-names' } : {};
           made.push((await PlacesUtils.bookmarks.insert({ parentGuid: Bookmarks.bar, type, title, ...url })).guid);
         }
       }
       s.showSidebarPanel('bookmarks');
       const bar = await until(() => [...doc.querySelectorAll('.row.folder')].find((li) => li.querySelector('.name').textContent === 'Bookmarks bar'), 8000).catch(() => expect(false, 'no bookmarks bar in the panel'));
       expect(!bar.querySelector('.name').dir && !doc.getElementById('title').dir, 'the bookmarks bar’s name, or the panel’s, runs its own way');
       if (!bar.classList.contains('open')) bar.querySelector('.toggle').click();
       await bothWays(doc, async () => {
         await keepsNames('the bookmarks', doc, '.row:not(.folder) .name');
         await keepsNames('the folders', doc, '.row.folder .name');
       });
       s.pinSite('https://example.org/', 'Example');
       const tab = await until(() => s.sidebarSiteTab(), 5000);
       await until(() => s.urlOf(tab) === 'https://example.org/' && !tab.gtab.hasAttribute('busy'), 15000);
       for (const name of FOUR) {
         tab.gtab.linkedBrowser.messageManager.loadFrameScript('data:,content.document.title = decodeURIComponent("' + encodeURIComponent(encodeURIComponent(name)) + '")', false);
         await bothWays(doc, () => keepsNames('a pinned site’s page', doc, '#title', [name]));
       }
       s.showSidebarPanel('notes');
       await until(() => doc.getElementById('title').textContent === 'Notes', 5000);
       expect(!doc.getElementById('title').dir, 'the name of a panel of ours runs its own way after a site’s');
     } finally {
       for (const x of Sidebar.sites()) if (!before.has(x.id)) Sidebar.removeSite(x.id);
       if (s.sidebar.open) s.hideSidebarPanel();
       if (s.sidebarOut() !== outBefore) s.toggleSidebar();
       for (const guid of made) await PlacesUtils.bookmarks.remove(guid);
     }`,
  ],
  [
    'names: in the sidebar, an address under a tab’s title too long keeps its beginning whichever way the interface runs, a short one is at its start; our own words there run the interface’s way',
    `${NAMES}
     const doc = s.sidebarView.frame.contentDocument;
     const outBefore = s.sidebarOut();
     const opened = [];
     try {
       // (One with no site to say, so all of it's said; and a site's.)
       const folder = PathUtils.toFileURI(PathUtils.profileDir) + '?' + ADDRESS.slice(-150);
       for (const url of [folder, 'https://example.org/']) {
         const tab = s.newTopTab();
         opened.push(tab);
         s.load(tab, url);
         await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
       }
       s.showSidebarPanel('tabs');
       await bothWays(doc, async () => {
         await keepsBeginning('a tab’s address', doc, '.row .detail', folder);
         await keepsNames('a tab’s site', doc, '.row .detail', ['example.org']);
       });
       const words = doc.defaultView.wrappedJSObject.row(Cu.cloneInto({ name: 'pb', detail: '2 panes, 3 tabs' }, doc.defaultView)).querySelector('.detail');
       expect(words.textContent === '2 panes, 3 tabs' && !words.dir, 'our own words under a name run their own way');
     } finally {
       s.askToClose(opened);
       if (s.sidebar.open) s.hideSidebarPanel();
       if (s.sidebarOut() !== outBefore) s.toggleSidebar();
     }`,
  ],
];
