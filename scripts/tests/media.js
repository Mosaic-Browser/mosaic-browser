/**
 * @file
 * The checks of sound and video: a tab's volume and mute, the media controls,
 * picture-in-picture, video sandboxing. Run by scripts/test.js (its header has
 * how), in the order scripts/tests/index.js lists the files; each is [title,
 * body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'audit 2026-11-11: the full-screen notice stays its time while a page is full screen: not taken down by a pointer lock let go of (S104), a page’s dialog (S096), or a word of ours in its place (S227); back once a dialog closes',
    `const tab = s.focusedTab();
     const browser = tab.gtab.linkedBrowser;
     const warning = s.window.PointerlockFsWarning;
     s.fullscreenBrowser = () => browser;
     try {
       s.showFullscreenNotice(tab);
       expect(s.tip?.kind === 'fullscreen', 'no notice to begin with: ' + JSON.stringify(s.tip));
       warning.close('pointerlock-warning');
       expect(s.tip?.kind === 'fullscreen', 'a pointer lock let go of took it down');
       warning.close('fullscreen-warning');
       expect(s.tip?.kind === 'fullscreen', 'taken down while the page is still full screen');
       s.showNotice('pb: something refused');
       expect(s.tip?.kind === 'fullscreen', 'a word of ours took its place');
       s.openNewTabMenu({ x: 200, y: 200 });
       expect(s.menu && s.tip?.kind === 'fullscreen', 'a menu (a page’s dialog is one) took it down');
       s.closeMenu();
       s.hideTip();
       expect(s.tip?.kind === 'fullscreen', 'taken down before its time');
       // Its time up: gone; a dialog over the page closing: back.
       s.hideFullscreenNotice({ ended: true });
       expect(!s.tip, 'its time up, still there');
       s.openNewTabMenu({ x: 200, y: 200 });
       s.closeMenu();
       expect(s.tip?.kind === 'fullscreen', 'not back once the dialog closed');
     } finally {
       delete s.fullscreenBrowser;
       s.hideFullscreenNotice({ ended: true });
     }`,
  ],
  [
    'video sandboxing: turned on from a tab’s menu (ticked there), not in its split’s; its page going full screen fills only its pane, the window, the strip and the other pane left as they are; out again, by the page and by Esc; turned off',
    `const url = '` +
      SIGN_IN +
      `/fullscreen';
     const tab = s.newTopTab();
     const group = s.groupForTab(tab.id);
     const title = () => tab.gtab.linkedBrowser.contentTitle;
     try {
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
       s.split('row');
       await until(() => group.layout.panes().length === 2);
       s.focusPane(group.layout.paneForTab(tab.id).id);
       await wait(500);
       // On, from its menu.
       s.openTabMenu({ tabId: tab.id }, { x: 200, y: 120 });
       await until(() => s.menu?.kind === 'tab');
       const item = () => [...s.menuView.frame.contentDocument.querySelectorAll('.item')].find((b) => b.textContent.includes('Video sandboxing'));
       expect(item() && !item().querySelector('.check'), 'not in its menu, or ticked already');
       item().click();
       await until(() => s.videoInPane(tab), 3000).catch(() => expect(false, 'not turned on'));
       s.openTabMenu({ tabId: tab.id }, { x: 200, y: 120 });
       await until(() => s.menu?.kind === 'tab' && item());
       expect(item().querySelector('.check'), 'not ticked in its menu');
       s.closeMenu({ refocus: false });
       // Not in the split's own menu, from the strip.
       s.openTabMenu({ groupId: group.id }, { x: 200, y: 30 });
       await until(() => s.menu?.kind === 'tab' && s.menu.subject.groupId === group.id);
       await wait(300);
       expect(s.menuView.frame.contentDocument.querySelectorAll('.item').length && !item(), 'in its split’s menu');
       s.closeMenu({ refocus: false });
       s.focusPane(group.layout.paneForTab(tab.id).id);
       await wait(300);
       // Full screen, from a click on the page: in its pane alone.
       const pane = () => s.geometry.panes.find((p) => p.tabId === tab.id);
       const before = JSON.stringify(pane().rect);
       // (On its button, under its box; full screen, the box is all there is.)
       const press = () => {
         const r = tab.gtab.linkedBrowser.getBoundingClientRect();
         for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, r.x + 60, r.y + 8 + 100 + 20, { button: 0, clickCount: 1 });
       };
       press();
       await until(() => title().startsWith('fs:on:'), 5000).catch(() => expect(false, 'the page didn’t go full screen: ' + title()));
       const [, , page, boxSize] = title().split(':');
       expect(boxSize === page, 'its box doesn’t fill the page: ' + title());
       const width = Number(page.split('x')[0]);
       expect(width < window.innerWidth * 0.75 && Math.abs(width - pane().rect.width) < 20, 'not its pane’s size: ' + page + ', the pane ' + pane().rect.width + ', the window ' + window.innerWidth);
       expect(!document.fullscreenElement && !window.fullScreen && !document.documentElement.hasAttribute('inDOMFullscreen'), 'the window went full screen');
       expect(JSON.stringify(pane().rect) === before && s.geometry.panes.length === 2 && !s.fullscreenBrowser(), 'the panes moved');
       // Out again, by the page; in again, and out by Esc.
       press();
       await until(() => title() === 'fs:off', 5000).catch(() => expect(false, 'it didn’t leave full screen: ' + title()));
       press();
       await until(() => title().startsWith('fs:on:'), 5000).catch(() => expect(false, 'not full screen again: ' + title()));
       const tip = Cc['@mozilla.org/text-input-processor;1'].createInstance(Ci.nsITextInputProcessor);
       tip.beginInputTransactionForTests(window);
       const esc = new KeyboardEvent('', { key: 'Escape', code: 'Escape', keyCode: 27 });
       tip.keydown(esc);
       tip.keyup(esc);
       await until(() => title() === 'fs:off', 5000).catch(() => expect(false, 'Esc didn’t take it out: ' + title()));
       expect(!window.fullScreen && !tab.gtab.linkedBrowser.pbFullscreenInPlace, 'left half out: the window ' + window.fullScreen);
       // Off, by its command, for the focused tab.
       s.focusPane(group.layout.paneForTab(tab.id).id);
       s.runCommand('video-in-pane');
       expect(!s.videoInPane(tab), 'not turned off: the focused tab ' + s.focusedTab()?.id + ', its ' + tab.id + ', selected ' + s.tabOf(gBrowser.selectedTab)?.id);
     } finally {
       if (s.menu) s.closeMenu({ refocus: false });
       if (s.groups.includes(group)) s.askToCloseGroup(group.id);
     }`,
  ],
  [
    'video sandboxing by default in splits: set in Settings, a split’s tab has it (ticked in its menu) and its page’s full screen fills only its pane, where a tab out of a split doesn’t; unticked for one tab, that one doesn’t, and ticked again it goes with the default; set off, none does',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const url = '` +
      SIGN_IN +
      `/fullscreen';
     const tab = s.newTopTab();
     const group = s.groupForTab(tab.id);
     const title = () => tab.gtab.linkedBrowser.contentTitle;
     const item = () => [...s.menuView.frame.contentDocument.querySelectorAll('.item')].find((b) => b.textContent.includes('Video sandboxing'));
     const ticked = async () => {
       s.openTabMenu({ tabId: tab.id }, { x: 200, y: 120 });
       await until(() => s.menu?.kind === 'tab' && item());
       return Boolean(item().querySelector('.check'));
     };
     const own = () => window.SessionStore.getCustomTabValue(tab.gtab, 'pbVideoInPane');
     const press = () => {
       const r = tab.gtab.linkedBrowser.getBoundingClientRect();
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, r.x + 60, r.y + 8 + 100 + 20, { button: 0, clickCount: 1 });
     };
     try {
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
       Mosaic.settings.set(s, 'videoInPaneInSplits', true);
       expect((await Mosaic.settings.state(s)).tabs.videoInPaneInSplits, 'not set in Settings');
       expect(!s.videoInPane(tab), 'on, out of a split');
       s.split('row');
       await until(() => group.layout.panes().length === 2);
       const pane = () => s.geometry.panes.find((p) => p.tabId === tab.id);
       expect(s.videoInPane(tab) && own() === '', 'not on by default in a split');
       s.focusPane(group.layout.paneForTab(tab.id).id);
       await wait(500);
       expect(await ticked(), 'not ticked in its menu');
       s.closeMenu({ refocus: false });
       s.focusPane(group.layout.paneForTab(tab.id).id);
       await wait(300);
       press();
       await until(() => title().startsWith('fs:on:'), 5000).catch(() => expect(false, 'the page didn’t go full screen: ' + title()));
       const width = Number(title().split(':')[2].split('x')[0]);
       expect(width < window.innerWidth * 0.75 && Math.abs(width - pane().rect.width) < 20 && !window.fullScreen, 'not in its pane: ' + title() + ', the pane ' + pane().rect.width);
       press();
       await until(() => title() === 'fs:off', 5000).catch(() => expect(false, 'it didn’t leave full screen: ' + title()));
       // Unticked for this tab; ticked again, with the default.
       await ticked();
       item().click();
       await until(() => !s.videoInPane(tab), 3000).catch(() => expect(false, 'not turned off for it'));
       expect(own() === '0', 'not set for the tab: ' + own());
       expect(!(await ticked()), 'still ticked');
       item().click();
       await until(() => s.videoInPane(tab), 3000).catch(() => expect(false, 'not turned on again'));
       expect(own() === '', 'not with the default again: ' + own());
       Mosaic.settings.set(s, 'videoInPaneInSplits', false);
       expect(!s.videoInPane(tab), 'on, the default off');
     } finally {
       Mosaic.settings.set(s, 'videoInPaneInSplits', false);
       if (s.menu) s.closeMenu({ refocus: false });
       if (s.groups.includes(group)) s.askToCloseGroup(group.id);
     }`,
  ],
  [
    'picture-in-picture: a video’s menu offers it, and it opens in a window of its own; its tab’s menu offers to take it out of it, and to put it back in',
    `const url = '` +
      SIGN_IN +
      `/pip-video';
     const tab = s.newTopTab();
     s.load(tab, url);
     await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
     await until(() => s.tabMenuModel({ tabId: tab.id })?.pip, 10000).catch(() => expect(false, 'its tab’s menu doesn’t offer picture-in-picture'));
     expect(s.tabMenuModel({ tabId: tab.id }).pip.on === false, 'its tab’s menu says it’s in picture-in-picture already');
     const pips = () => [...Services.wm.getEnumerator('Toolkit:PictureInPicture')];
     try {
       const pane = s.geometry.panes.find((p) => p.tabId === tab.id);
       const menu = s.menuView.frame.contentDocument;
       const items = () => [...menu.querySelectorAll('#panel .item')];
       // (Offered once the video's showing something: right-clicked again
       // until it is, the drawn video starting as it's loaded.)
       let item = null;
       for (let i = 0; i < 20 && !item; i++) {
         if (s.menu) s.closeMenu({ refocus: false });
         await wait(250);
         window.synthesizeMouseEvent('contextmenu', pane.rect.x + 100, pane.rect.y + 100, { button: 2, clickCount: 1 });
         await until(() => s.menu?.kind === 'page', 5000);
         item = await until(() => items().find((b) => b.textContent.includes('Picture-in-picture')), 500).catch(() => null);
       }
       expect(item, 'the video’s menu: ' + items().map((b) => b.textContent.trim()).join(' / '));
       item.click();
       await until(() => pips().length === 1, 10000).catch(() => expect(false, 'no picture-in-picture window from the video’s menu'));
       await until(() => s.tabMenuModel({ tabId: tab.id })?.pip?.on === true, 5000).catch(() => expect(false, 'its tab’s menu doesn’t offer to exit it'));
       // (Out once its page has handed the video over: asked sooner, the page
       // would open another window for it, as it does for Firefox's own shortcut.)
       const out = () => new Promise((resolve) => {
         const mm = tab.gtab.linkedBrowser.messageManager;
         const heard = (m) => { mm.removeMessageListener('pb-test:pip-out', heard); resolve(m.data); };
         mm.addMessageListener('pb-test:pip-out', heard);
         mm.loadFrameScript('data:,sendAsyncMessage("pb-test:pip-out", content.document.getElementById("drawn").isCloningElementVisually)', false);
         setTimeout(() => resolve(false), 2000);
       });
       await until(out, 10000).catch(() => expect(false, 'its page didn’t hand the video over'));
       s.togglePictureInPicture(tab);
       await until(() => !pips().length, 10000).catch(() => expect(false, 'its tab’s menu didn’t take it out'));
       s.togglePictureInPicture(tab);
       await until(() => pips().length === 1, 10000).catch(() => expect(false, 'its tab’s menu didn’t put it back in'));
     } finally {
       for (const w of pips()) w.close();
       s.askToClose([tab]);
     }`,
  ],
  [
    'media controls: a tab playing sound brings the media button, just before the profile’s; its list (what plays, its artist, site and artwork, previous and next, back and forward 10 seconds, smaller, either side of play) plays, pauses, skips, seeks, sets the volume, mutes and goes to it, drawn in place; in the sidebar or off by the setting; gone with its tab',
    `const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const { pickArtwork } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Media.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const media = Mosaic.media;
     expect(pickArtwork([{ src: 'https://a.example/512.png', sizes: '512x512' }, { src: 'https://a.example/96.png', sizes: '96x96' }, { src: 'https://a.example/48.png', sizes: '48x48' }]) === 'https://a.example/96.png', 'not the smallest at least 96 across');
     expect(pickArtwork([{ src: 'https://a.example/32.png', sizes: '32x32' }, { src: 'https://a.example/64.png', sizes: '64x64' }]) === 'https://a.example/64.png', 'not the largest of those too small');
     expect(pickArtwork([{ src: 'jar:file:///C:/omni.ja!/defaultFavicon.svg', sizes: '' }]) === null, 'Firefox’s own stand-in taken for artwork');
     const url = '` +
      SIGN_IN +
      `/media-session';
     const button = s.shellView.frame.contentDocument.getElementById('media');
     const AUTOPLAY = 'media.autoplay.default';
     const hadAutoplay = Services.prefs.prefHasUserValue(AUTOPLAY) ? Services.prefs.getIntPref(AUTOPLAY) : null;
     const place = s.store.getSetting('mediaControls', 'strip');
     Settings.set(s, 'mediaControls', 'strip');
     Services.prefs.setIntPref(AUTOPLAY, 0);
     const tab = s.newTopTab();
     let other = null;
     try {
       await until(() => !media.sessions().length, 5000).catch(() => expect(false, 'tabs with sound before the test: ' + JSON.stringify(media.sessions())));
       expect(s.mediaState() === null && button.hidden, 'the media button with nothing playing');
       s.load(tab, url);
       const entry = () => media.sessions().find((e) => e.tabId === tab.id);
       await until(() => entry()?.state === 'playing' && entry().title === 'Test track', 20000).catch(() => {
         const { gtab } = tab;
         const browser = gtab.linkedBrowser;
         const now = { address: s.urlOf(tab), title: browser.contentTitle, loading: gtab.hasAttribute('busy'), sound: gtab.soundPlaying, heldBack: gtab.hasAttribute('activemedia-blocked'), active: browser.docShellIsActive, drawn: browser.renderLayers, player: Boolean(browser.browsingContext?.mediaController?.isActive) };
         expect(false, 'not listed as playing: ' + JSON.stringify(media.sessions()) + '; its tab: ' + JSON.stringify(now));
       });
       const e = entry();
       expect(e.artist === 'Test artist' && e.host === '127.0.0.1', 'its artist or site: ' + JSON.stringify(e));
       expect(e.keys.previous && e.keys.next && e.keys.back && e.keys.forward, 'previous, next, back or forward not offered: ' + JSON.stringify(e.keys));
       await until(() => entry()?.artwork?.startsWith('data:image/png;base64,'), 10000).catch(() => expect(false, 'no artwork: ' + JSON.stringify(entry())));
       await until(() => !button.hidden, 5000).catch(() => expect(false, 'the media button isn’t shown'));
       expect(s.mediaState()?.count === 1 && s.mediaState().playing && button.classList.contains('playing'), 'its state: ' + JSON.stringify(s.mediaState()));
       expect(button.nextElementSibling?.id === 'profile', 'not just before the profile button');
       expect(button.getAttribute('aria-label') === 'Media controls: 1 tab with sound', 'its label: ' + button.getAttribute('aria-label'));
       const open = async () => {
         const r = button.getBoundingClientRect();
         s.openMediaMenu(s.shellView, { x: r.x, y: r.y, width: r.width, height: r.height });
         await until(() => s.menu?.kind === 'media', 5000).catch(() => expect(false, 'its list didn’t open: ' + s.menu?.kind + ', ' + JSON.stringify(s.mediaModel())));
         return until(() => s.menuView.frame.contentDocument.querySelector('#panel .media'), 5000).catch(() => expect(false, 'no row in its list: ' + s.menuView.frame.contentDocument.getElementById('panel').innerHTML.slice(0, 300)));
       };
       const row = await open();
       const doc = s.menuView.frame.contentDocument;
       expect(row.querySelector('.title').textContent === 'Test track' && row.querySelector('.detail').textContent === 'Test artist · 127.0.0.1', 'its row: ' + row.textContent);
       await until(() => row.querySelector('.art img')?.src.startsWith('data:image/png'), 5000).catch(() => expect(false, 'its artwork isn’t shown'));
       row.querySelector('.toggle').click();
       await until(() => entry()?.state === 'paused', 10000).catch(() => expect(false, 'pause didn’t pause it: ' + JSON.stringify(entry())));
       await until(() => row.querySelector('.toggle').dataset.action === 'play', 5000).catch(() => expect(false, 'its button doesn’t offer play'));
       expect(doc.querySelector('#panel .media') === row, 'its row drawn anew, not changed in place');
       expect(s.mediaState()?.playing === false && !button.hidden, 'paused, the button gone or still moving: ' + JSON.stringify(s.mediaState()));
       row.querySelector('.toggle').click();
       await until(() => entry()?.state === 'playing', 10000).catch(() => expect(false, 'play didn’t play it again'));
       // Back and forward 10 seconds: smaller, either side of play, in that order; where it lands said in the page's title.
       const buttons = [...row.querySelectorAll('.media-controls .control:not([hidden])')].map((b) => b.dataset.action);
       expect(buttons.slice(0, 5).join() === 'previous,back,pause,forward,next', 'its buttons: ' + buttons.join());
       expect(row.querySelector('.back').getBoundingClientRect().width < row.querySelector('.toggle').getBoundingClientRect().width, 'back isn’t smaller than play');
       expect(row.querySelector('.forward').getAttribute('aria-label') === 'Forward 10 seconds', 'its label: ' + row.querySelector('.forward').getAttribute('aria-label'));
       const at = () => Number(/^at:(\\d+)/.exec(s.titleOf(tab))?.[1] ?? NaN);
       // (Paused meanwhile: playing on, it's further than where it's sent back to by the time a slow computer looks.)
       row.querySelector('.toggle').click();
       await until(() => entry()?.state === 'paused' && row.querySelector('.toggle').dataset.action === 'play', 10000).catch(() => expect(false, 'pause didn’t pause it, to go on in it'));
       row.querySelector('.forward').click();
       await until(() => at() >= 10, 10000).catch(() => expect(false, 'forward didn’t go on 10 seconds: ' + s.titleOf(tab)));
       const ahead = at();
       row.querySelector('.back').click();
       await until(() => at() <= ahead - 9, 10000).catch(() => expect(false, 'back didn’t go back 10 seconds from ' + ahead + ': ' + s.titleOf(tab)));
       row.querySelector('.toggle').click();
       await until(() => entry()?.state === 'playing', 10000).catch(() => expect(false, 'play didn’t play it on'));
       row.querySelector('.next').click();
       await until(() => s.titleOf(tab) === 'next', 10000).catch(() => expect(false, 'next didn’t reach the page: ' + s.titleOf(tab)));
       row.querySelector('.previous').click();
       await until(() => s.titleOf(tab) === 'previous', 10000).catch(() => expect(false, 'previous didn’t reach the page: ' + s.titleOf(tab)));
       const slider = row.querySelector('input');
       slider.value = '30';
       slider.dispatchEvent(new doc.defaultView.Event('input'));
       await until(() => Math.abs((tab.volume ?? 1) - 0.3) < 0.001, 5000).catch(() => expect(false, 'the slider didn’t set its volume: ' + tab.volume));
       row.querySelector('.mute').click();
       await until(() => tab.gtab.muted && row.classList.contains('muted'), 5000).catch(() => expect(false, 'not muted, or its row doesn’t say so'));
       row.querySelector('.mute').click();
       await until(() => !tab.gtab.muted, 5000).catch(() => expect(false, 'not heard again'));
       // Going to it from another tab: its tab in front, the list put away.
       other = s.newTopTab();
       s.applyLayout();
       await until(() => s.focusedTab() === other, 5000).catch(() => expect(false, 'the other tab isn’t in front'));
       (await open()).querySelector('.media-main').click();
       await until(() => s.focusedTab() === tab && !s.menu, 5000).catch(() => expect(false, 'not gone to its tab: ' + s.focusedTab()?.id + ', ' + s.menu?.kind));
       // In the sidebar instead: its Media panel lists it; off: neither.
       Settings.set(s, 'mediaControls', 'sidebar');
       await until(() => button.hidden, 5000).catch(() => expect(false, 'still beside the profile button, put in the sidebar'));
       expect(s.sidebarPanels().includes('media'), 'the sidebar has no Media panel: ' + s.sidebarPanels().join());
       const listed = await s.answerSidebar('sidebar:media', []);
       expect(listed.length === 1 && listed[0].title === 'Test track' && listed[0].elsewhere === false, 'the panel’s list: ' + JSON.stringify(listed));
       s.showSidebarPanel('media');
       const panelRow = await until(() => s.sidebarView.frame.contentDocument.querySelector('.media-list .media'), 5000).catch(() => null);
       expect(panelRow?.querySelector('.title').textContent === 'Test track', 'the Media panel doesn’t show it');
       s.hideSidebarPanel();
       Settings.set(s, 'mediaControls', 'off');
       await wait(400);
       expect(button.hidden && !s.sidebarPanels().includes('media') && s.mediaState() === null, 'still shown, off');
       Settings.set(s, 'mediaControls', 'strip');
       await until(() => !button.hidden, 5000).catch(() => expect(false, 'not back beside the profile button'));
       // Its tab closed: gone, and the button with it.
       s.askToClose([tab]);
       await until(() => !media.sessions().length, 10000).catch(() => expect(false, 'still listed once its tab closed'));
       await until(() => button.hidden, 5000).catch(() => expect(false, 'the button stays with nothing playing'));
     } finally {
       if (hadAutoplay === null) Services.prefs.clearUserPref(AUTOPLAY);
       else Services.prefs.setIntPref(AUTOPLAY, hadAutoplay);
       s.store.setSetting('mediaControls', place);
       if (s.menu) s.closeMenu({ refocus: false });
       for (const t of [tab, other]) if (t && s.tabs.has(t.id)) s.askToClose([t]);
     }`,
  ],
  [
    'media controls, right-clicked: the media button’s menu moves them to the sidebar or takes them out of the toolbar; the sidebar’s Media icon’s moves them back to the toolbar or takes them out of the sidebar',
    `const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const media = Mosaic.media;
     const url = '` +
      SIGN_IN +
      `/media-session';
     const button = s.shellView.frame.contentDocument.getElementById('media');
     const rail = s.sidebarView.frame.contentDocument;
     const AUTOPLAY = 'media.autoplay.default';
     const hadAutoplay = Services.prefs.prefHasUserValue(AUTOPLAY) ? Services.prefs.getIntPref(AUTOPLAY) : null;
     const place = s.store.getSetting('mediaControls', 'strip');
     const items = () => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')].map((b) => b.textContent.trim());
     const item = (label) => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')].find((b) => b.textContent.trim() === label);
     const rightClick = (el) => {
       const r = el.getBoundingClientRect();
       el.dispatchEvent(new el.ownerDocument.defaultView.MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: r.x + r.width / 2, clientY: r.y + r.height / 2 }));
     };
     const menuOf = async (el, kind, labels) => {
       rightClick(el);
       await until(() => s.menu?.kind === kind && items().length === labels.length, 5000).catch(() => expect(false, 'no ' + kind + ' menu: ' + s.menu?.kind + ', ' + items().join(' | ')));
       expect(items().join(' | ') === labels.join(' | '), 'its items: ' + items().join(' | '));
     };
     const mediaIcon = () => rail.querySelector('#own-panels .rail-button[data-id="media"]');
     const now = () => s.store.getSetting('mediaControls', 'strip');
     Settings.set(s, 'mediaControls', 'strip');
     Services.prefs.setIntPref(AUTOPLAY, 0);
     const tab = s.newTopTab();
     try {
       s.load(tab, url);
       await until(() => media.sessions().some((e) => e.tabId === tab.id && e.state === 'playing'), 20000).catch(() => expect(false, 'not playing: ' + JSON.stringify(media.sessions())));
       await until(() => !button.hidden, 5000).catch(() => expect(false, 'the media button isn’t shown'));
       // The button's: to the sidebar.
       await menuOf(button, 'media-button', ['Move to sidebar', 'Remove from toolbar']);
       item('Move to sidebar').click();
       await until(() => now() === 'sidebar' && button.hidden && !s.menu, 5000).catch(() => expect(false, 'not moved to the sidebar: ' + now() + ', ' + button.hidden + ', ' + s.menu?.kind));
       await until(() => s.sidebarPanels().includes('media') && mediaIcon(), 5000).catch(() => expect(false, 'no Media icon in the sidebar: ' + s.sidebarPanels().join()));
       // The sidebar's Media icon's (its panel out): back to the toolbar.
       s.showSidebarPanel('media');
       await until(() => s.sidebar.open && s.sidebar.panel === 'media', 5000).catch(() => expect(false, 'its panel didn’t come out'));
       await menuOf(mediaIcon(), 'sidebar-panel', ['Move to toolbar', 'Remove from sidebar']);
       item('Move to toolbar').click();
       await until(() => now() === 'strip' && !button.hidden && !s.sidebarPanels().includes('media') && !mediaIcon(), 5000).catch(() => expect(false, 'not moved back to the toolbar: ' + now() + ', ' + s.sidebarPanels().join()));
       expect(s.sidebar.panel !== 'media' || !s.sidebar.open, 'its panel stayed out, moved to the toolbar');
       // The button's: out of the toolbar, nowhere.
       await menuOf(button, 'media-button', ['Move to sidebar', 'Remove from toolbar']);
       item('Remove from toolbar').click();
       await until(() => now() === 'off' && button.hidden && s.mediaState() === null, 5000).catch(() => expect(false, 'not taken out of the toolbar: ' + now()));
       expect(!s.sidebarPanels().includes('media'), 'in the sidebar, taken out of the toolbar');
       // The Media icon's: out of the sidebar, nowhere.
       Settings.set(s, 'mediaControls', 'sidebar');
       await until(() => mediaIcon(), 5000).catch(() => expect(false, 'no Media icon, put in the sidebar again'));
       await menuOf(mediaIcon(), 'sidebar-panel', ['Move to toolbar', 'Remove from sidebar']);
       item('Remove from sidebar').click();
       await until(() => now() === 'off' && !mediaIcon() && !s.sidebarPanels().includes('media'), 5000).catch(() => expect(false, 'not taken out of the sidebar: ' + now()));
       expect(button.hidden, 'beside the profile button, taken out of the sidebar');
     } finally {
       if (hadAutoplay === null) Services.prefs.clearUserPref(AUTOPLAY);
       else Services.prefs.setIntPref(AUTOPLAY, hadAutoplay);
       if (s.menu) s.closeMenu({ refocus: false });
       Settings.set(s, 'mediaControls', place);
       if (s.sidebar.open) s.hideSidebarPanel();
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
       await until(() => !media.sessions().length, 10000).catch(() => {});
     }`,
  ],
  [
    'picture-in-picture: its window is in our look and any size it’s made (not snapped back to the video’s shape), the whole video letterboxed in it; back to the tab and close still work',
    `const { PipPlayer } = ChromeUtils.importESModule('chrome://mosaic/content/modules/PipPlayer.sys.mjs');
     const { PictureInPicture } = ChromeUtils.importESModule('moz-src:///toolkit/components/pictureinpicture/PictureInPicture.sys.mjs');
     const PLAYER = 'chrome://global/content/pictureinpicture/player.xhtml';
     const url = '` +
      SIGN_IN +
      `/pip-video?free';
     const tab = s.newTopTab();
     s.load(tab, url);
     await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
     // (The video's size known, as its page says: opened before, the window has no size till Firefox
     // hears the video's, and what this checks is a window that was fitted to its video.)
     await until(() => tab.gtab.linkedBrowser.contentTitle === 'Video, sized', 10000).catch(() => expect(false, 'the video never had its size'));
     await until(() => s.tabMenuModel({ tabId: tab.id })?.pip, 10000).catch(() => expect(false, 'its tab’s menu doesn’t offer picture-in-picture'));
     const pips = () => [...Services.wm.getEnumerator('Toolkit:PictureInPicture')];
     const open = async () => {
       s.togglePictureInPicture(tab);
       const win = await until(() => pips()[0], 10000).catch(() => expect(false, 'no picture-in-picture window'));
       await until(() => win.document.readyState === 'complete' && win.document.getElementById('browser')?.browsingContext?.currentWindowGlobal, 10000);
       return win;
     };
     // (What the player's page draws at a point: the video, or the black round it.)
     const pixels = async (win, points) => {
       const browser = win.document.getElementById('browser');
       const { width, height } = browser.getBoundingClientRect();
       const bitmap = await browser.browsingContext.currentWindowGlobal.drawSnapshot(new DOMRect(0, 0, width, height), 1, 'rgb(255,0,255)');
       const canvas = new OffscreenCanvas(width, height);
       const context = canvas.getContext('2d');
       context.drawImage(bitmap, 0, 0);
       return points.map(([x, y]) => [...context.getImageData(x, y, 1, 1).data.slice(0, 3)]);
     };
     const black = (p) => p.every((c) => c < 20);
     const video = (p) => p[1] > 90 && p[2] > 90 && p[0] < 90; // (#3a7 or #37a, the drawn video's)
     try {
       let win = await open();
       expect(PipPlayer.players.has(win), 'the player wasn’t made ours (its size unlocked)');
       const style = (id) => win.getComputedStyle(win.document.getElementById(id));
       expect(win.getComputedStyle(win.document.documentElement).getPropertyValue('--pip-panel').trim() === '#2f2f34', 'our stylesheet isn’t on the player');
       expect(style('playpause').backgroundImage.includes('chrome://mosaic/content/ui/pip/'), 'not our icons: ' + style('playpause').backgroundImage);
       expect(style('close').borderTopLeftRadius === '8px', 'its close button isn’t ours: ' + style('close').borderTopLeftRadius);
       // (Its names are Firefox's strings, put in a moment after it opens.)
       await win.document.l10n?.ready;
       await until(() => ['close', 'unpip', 'playpause'].every((id) => win.document.getElementById(id).getAttribute('aria-label')), 5000).catch(() => expect(false, 'a control has lost its name'));
       const before = [win.outerWidth, win.outerHeight];
       // (Taller than wide, the video wide: Firefox kept its shape.)
       win.resizeTo(300, 400);
       await until(() => win.outerWidth === 300 && win.outerHeight === 400, 5000).catch(() => expect(false, 'not resized: ' + [win.outerWidth, win.outerHeight] + ' (was ' + before + ')'));
       await wait(1000);
       expect(win.outerWidth === 300 && win.outerHeight === 400, 'snapped back: ' + [win.outerWidth, win.outerHeight]);
       // (Firefox fitting it to the same video again, a new quality of it, say: the size kept.)
       const same = PictureInPicture.fitToScreen(win, { videoWidth: 160, videoHeight: 90 });
       expect(Math.round(same.width) !== 300 || Math.round(same.height) !== 400, 'Firefox would fit it to the size it is: ' + JSON.stringify(same));
       win.resizeToVideo(same);
       await wait(500);
       expect(win.outerWidth === 300 && win.outerHeight === 400, 'fitted to the same video again: ' + [win.outerWidth, win.outerHeight]);
       const browser = win.document.getElementById('browser').getBoundingClientRect();
       expect(Math.abs(browser.width - win.innerWidth) < 2 && Math.abs(browser.height - win.innerHeight) < 2, 'the video’s page doesn’t fill the window: ' + [browser.width, browser.height, win.innerWidth, win.innerHeight]);
       // (16:9 in 300 wide: 169 tall, in the middle; black above and below.)
       const h = browser.height;
       const [top, middle, left, right, bandTop, bandBottom] = await until(async () => {
         const p = await pixels(win, [[150, 20], [150, h / 2], [3, h / 2], [browser.width - 4, h / 2], [150, h / 2 - 75], [150, h / 2 + 75]]);
         return video(p[1]) && p;
       }, 10000).catch(async () => expect(false, 'no video drawn in it: ' + JSON.stringify(await pixels(win, [[150, 20], [150, h / 2]]))));
       expect(black(top), 'not letterboxed above: ' + JSON.stringify(top));
       expect(video(left) && video(right), 'the video’s cut at its sides: ' + JSON.stringify([left, right]));
       expect(video(bandTop) && video(bandBottom), 'the video’s cut, or not its height: ' + JSON.stringify([bandTop, bandBottom]));
       // (Another shape, another video: fitted to it, as Firefox does: at
       // the height it was, or, off any screen (headless), the video's own size.)
       const other = PictureInPicture.fitToScreen(win, { videoWidth: 90, videoHeight: 160 });
       win.resizeToVideo(other);
       await until(() => win.outerWidth === Math.round(other.width) && win.outerHeight === Math.round(other.height), 5000).catch(() => expect(false, 'not fitted to another shape of video: ' + [win.outerWidth, win.outerHeight] + ' for ' + JSON.stringify(other)));
       // (Back to the tab: closed, the video back in its page.)
       win.document.getElementById('unpip').click();
       await until(() => !pips().length, 10000).catch(() => expect(false, 'back to the tab didn’t close it'));
       await until(() => s.tabMenuModel({ tabId: tab.id })?.pip?.on === false, 5000).catch(() => expect(false, 'its tab’s video still in picture-in-picture'));
       win = await open();
       win.document.getElementById('close').click();
       await until(() => !pips().length, 10000).catch(() => expect(false, 'close didn’t close it'));
     } finally {
       for (const w of pips()) w.close();
       Services.xulStore.removeDocument(PLAYER);
       s.askToClose([tab]);
     }`,
    { notHeadlessOnLinux: 'headless there, its window isn’t given the size it’s made' },
  ],
  [
    'picture-in-picture: a window with no size yet (opened before its video had one) has no shape to keep, so the first fit is the video’s, a square one’s too; one with a size keeps it for the same shape, and is fitted to another',
    `const { PipPlayer } = ChromeUtils.importESModule('chrome://mosaic/content/modules/PipPlayer.sys.mjs');
     // (Stand-ins for the player's window: its size as it opened, and what Firefox's own fit was asked.)
     const player = (outerWidth, outerHeight) => {
       const fits = [];
       const win = { outerWidth, outerHeight, resizeToVideo: (rect) => fits.push(rect.width + 'x' + rect.height) };
       PipPlayer.keepSize(win);
       return { win, fits };
     };
     const none = player(1, 1);
     none.win.resizeToVideo({ width: 200, height: 200 });
     expect(none.fits.join() === '200x200', 'a square video, not fitted into a window with no size: ' + none.fits);
     none.win.resizeToVideo({ width: 400, height: 400 });
     expect(none.fits.join() === '200x200', 'fitted to the same shape again: ' + none.fits);
     none.win.resizeToVideo({ width: 320, height: 180 });
     expect(none.fits.join() === '200x200,320x180', 'not fitted to another shape: ' + none.fits);
     const wide = player(1, 1);
     wide.win.resizeToVideo({ width: 320, height: 180 });
     expect(wide.fits.join() === '320x180', 'a wide video, not fitted into a window with no size: ' + wide.fits);
     const sized = player(320, 180);
     sized.win.resizeToVideo({ width: 640, height: 360 });
     expect(!sized.fits.length, 'a window with a size, fitted to the same shape: ' + sized.fits);
     sized.win.resizeToVideo({ width: 300, height: 300 });
     expect(sized.fits.join() === '300x300', 'a window with a size, not fitted to another shape: ' + sized.fits);`,
  ],
  [
    'medium: Full-screen notice: base domain only, and hold Esc under keyboard lock',
    `const tab = s.focusedTab();
     const doc = s.tooltipView.frame.contentDocument;
     s.displayUrl = () => 'https://accounts.google.com.signin-v3-identifier-session.evil.example/x';
     try {
     s.showFullscreenNotice(tab, { keyboardLock: true });
     const text = await until(() => doc.getElementById('tip').textContent.includes('evil.example') && doc.getElementById('tip').textContent, 5000);
     expect(!text.includes('accounts.google'), 'whole host shown: ' + text);
     expect(/hold/i.test(text), 'not told to hold Esc: ' + text);
     s.showFullscreenNotice(tab);
     await until(() => !/hold/i.test(doc.getElementById('tip').textContent), 5000).catch(() => expect(false, 'still says hold without keyboard lock'));
     } finally {
     delete s.displayUrl;
     s.hideFullscreenNotice();
     }`,
  ],
  [
    'medium: the full-screen notice wraps a long name instead of clipping it, its keys kept whole',
    `const css = await (await fetch('chrome://mosaic/content/ui/tooltip.css')).text();
     const notice = css.slice(css.indexOf('#tip.notice {'), css.indexOf('}', css.indexOf('#tip.notice {')));
     expect(notice.includes('white-space: normal') && notice.includes('overflow-wrap: anywhere') && !notice.includes('nowrap'), 'the notice doesn’t wrap: ' + notice);
     expect(/#tip\\.notice \\.text,\\s*#tip\\.notice \\.after \\{\\s*min-width: 0;\\s*\\}/.test(css), 'its text can’t shrink');
     expect(/\\.keys \\{[^}]*white-space: nowrap/.test(css), 'its keys can wrap');`,
  ],
  [
    'video sandboxing: a frame of another site’s going full screen fills only its pane, and Esc takes it out, the window as it was',
    `const url = '` +
      SIGN_IN +
      `/fullscreen-frame';
     const tab = s.newTopTab();
     const group = s.groupForTab(tab.id);
     const browser = tab.gtab.linkedBrowser;
     const title = () => browser.contentTitle;
     try {
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
       s.split('row');
       await until(() => group.layout.panes().length === 2);
       s.focusPane(group.layout.paneForTab(tab.id).id);
       await wait(500);
       if (!s.videoInPane(tab)) s.runCommand('video-in-pane');
       await until(() => s.videoInPane(tab), 3000).catch(() => expect(false, 'not turned on'));
       // (Asked for by the frame itself, its address going to #go: a click here
       // doesn't reach a frame in another process. Without the click, Firefox's
       // own tests' pref lets it ask.)
       Services.prefs.setBoolPref('full-screen-api.allow-trusted-requests-only', false);
       // (The page clicked first, beside its frame: its tab the one in front.)
       const r = browser.getBoundingClientRect();
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, r.x + 500, r.y + 400, { button: 0, clickCount: 1 });
       await wait(300);
       const frame = browser.browsingContext.children[0];
       frame.loadURI(Services.io.newURI(frame.currentURI.spec.split('#')[0] + '#go'), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
       await until(() => title() === 'fs:on', 5000).catch(() => expect(false, 'the frame didn’t go full screen: ' + title()));
       expect(!window.fullScreen && !document.fullscreenElement, 'the window went full screen');
       const tip = Cc['@mozilla.org/text-input-processor;1'].createInstance(Ci.nsITextInputProcessor);
       tip.beginInputTransactionForTests(window);
       const esc = new KeyboardEvent('', { key: 'Escape', code: 'Escape', keyCode: 27 });
       tip.keydown(esc);
       tip.keyup(esc);
       await until(() => title() === 'fs:off', 5000).catch(() => expect(false, 'Esc didn’t take the frame out: ' + title()));
       await wait(300);
       expect(!window.fullScreen && !document.documentElement.hasAttribute('inDOMFullscreen') && !browser.pbFullscreenInPlace, 'left half out: the window ' + window.fullScreen + ', marked ' + document.documentElement.hasAttribute('inDOMFullscreen') + ', in its pane ' + Boolean(browser.pbFullscreenInPlace));
     } finally {
       Services.prefs.clearUserPref('full-screen-api.allow-trusted-requests-only');
       if (s.groups.includes(group)) s.askToCloseGroup(group.id);
     }`,
  ],
  [
    'a frame of another site’s going full screen (no video sandboxing) in a split, and out by Esc: the window as it was, the other pane showing again',
    `const url = '` +
      SIGN_IN +
      `/fullscreen-frame';
     const tab = s.newTopTab();
     const group = s.groupForTab(tab.id);
     const browser = tab.gtab.linkedBrowser;
     const title = () => browser.contentTitle;
     const marked = () => document.documentElement.hasAttribute('inDOMFullscreen');
     try {
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
       s.split('row');
       await until(() => group.layout.panes().length === 2);
       s.focusPane(group.layout.paneForTab(tab.id).id);
       await wait(500);
       if (s.videoInPane(tab)) s.runCommand('video-in-pane');
       await until(() => !s.videoInPane(tab), 3000).catch(() => expect(false, 'not turned off'));
       const other = [...s.tabs.values()].find((t) => t !== tab && group.layout.paneForTab(t.id));
       const before = JSON.stringify(s.geometry.panes.map((p) => p.rect));
       // (Asked for by the frame itself: see the check above.)
       Services.prefs.setBoolPref('full-screen-api.allow-trusted-requests-only', false);
       const r = browser.getBoundingClientRect();
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, r.x + 500, r.y + 400, { button: 0, clickCount: 1 });
       await wait(300);
       const frame = browser.browsingContext.children[0];
       frame.loadURI(Services.io.newURI(frame.currentURI.spec.split('#')[0] + '#go'), { triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal() });
       await until(() => title() === 'fs:on' && marked(), 5000).catch(() => expect(false, 'the frame didn’t go full screen: ' + title()));
       await wait(300);
       expect(browser.getBoundingClientRect().height >= window.innerHeight - 1, 'its page doesn’t fill the window: ' + browser.getBoundingClientRect().height + ' of ' + window.innerHeight);
       const tip = Cc['@mozilla.org/text-input-processor;1'].createInstance(Ci.nsITextInputProcessor);
       tip.beginInputTransactionForTests(window);
       const esc = new KeyboardEvent('', { key: 'Escape', code: 'Escape', keyCode: 27 });
       tip.keydown(esc);
       tip.keyup(esc);
       await until(() => title() === 'fs:off' && !marked() && !window.fullScreen, 5000).catch(() => expect(false, 'Esc didn’t take it out: ' + title() + ', the window ' + window.fullScreen + ', marked ' + marked()));
       await wait(500);
       expect(!s.fullscreenBrowser() && JSON.stringify(s.geometry.panes.map((p) => p.rect)) === before, 'the panes aren’t as they were');
       expect(other && other.hiddenAt === 0, 'the other pane stayed hidden');
       expect(browser.getBoundingClientRect().width < window.innerWidth * 0.75, 'its page still covers the window: ' + browser.getBoundingClientRect().width + ' of ' + window.innerWidth);
     } finally {
       Services.prefs.clearUserPref('full-screen-api.allow-trusted-requests-only');
       if (s.groups.includes(group)) s.askToCloseGroup(group.id);
     }`,
  ],
  [
    "audit: video sandboxing: a contained page's full screen leaves the window's request origin to another tab and still gets out; a notice says how; its frames' later messages stay ours, a request once it's off doesn't",
    `const url = '' + '` +
      SIGN_IN +
      `' + '/fullscreen';
     const other = s.newTopTab();
     const tab = s.newTopTab();
     const title = () => tab.gtab.linkedBrowser.contentTitle;
     let otherActor = null;
     try {
     s.load(other, url);
     s.load(tab, url);
     await until(() => s.urlOf(tab) === url && s.urlOf(other) === url && !tab.gtab.hasAttribute('busy') && !other.gtab.hasAttribute('busy'), 15000);
     otherActor = other.gtab.linkedBrowser.browsingContext.currentWindowGlobal.getActor('DOMFullscreen');
     otherActor.requestOrigin = otherActor;
     s.setVideoInPane(tab, true);
     expect(s.videoInPane(tab), 'not turned on');
     await wait(500);
     const press = () => {
     const r = tab.gtab.linkedBrowser.getBoundingClientRect();
     for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, r.x + 60, r.y + 8 + 100 + 20, { button: 0, clickCount: 1 });
     };
     // (A press before the page is ready to take it, late in a run, is pressed again.)
     for (let tries = 0; tries < 3 && !title().startsWith('fs:on:'); tries++) {
       press();
       await until(() => title().startsWith('fs:on:'), 5000).catch(() => {});
     }
     expect(title().startsWith('fs:on:'), 'not full screen: ' + title());
     expect(otherActor.requestOrigin === otherActor, 'the window’s request origin was taken over');
     expect(s.tip?.notice, 'no notice says how to get out');
     expect(!document.fullscreenElement && !window.fullScreen && !document.documentElement.hasAttribute('inDOMFullscreen'), 'the window went full screen');
     press();
     await until(() => title() === 'fs:off', 5000).catch(() => expect(false, 'stuck in full screen (its leaving sent to another tab): ' + title()));
     expect(!tab.gtab.linkedBrowser.pbFullscreenInPlace, 'still marked full screen');
     s.setVideoInPane(tab, false);
     const browser = tab.gtab.linkedBrowser;
     const actor = browser.browsingContext.currentWindowGlobal.getActor('DOMFullscreen');
     expect(s.fullscreenInPlace(actor, { name: 'DOMFullscreen:Exit' }, browser), 'a contained full screen’s message went to Firefox once sandboxing was off');
     expect(!s.fullscreenInPlace(actor, { name: 'DOMFullscreen:Request' }, browser) && !s.fullscreenInPlace(actor, { name: 'DOMFullscreen:Exit' }, browser), 'a request with sandboxing off was still contained');
     } finally {
     if (otherActor) otherActor.requestOrigin = null;
     s.askToClose([tab, other]);
     }`,
  ],
];
