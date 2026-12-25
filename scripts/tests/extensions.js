/**
 * @file
 * The checks of extensions (in order: the first installs and pins what the
 * rest use): installing them, their buttons and popups, where they may run,
 * their menu items. Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is [title, body] or [title,
 * body, { content }].
 */
const { SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    "extensions: listed under their button beside the address bar, with Manage extensions last; pinned to the toolbar and inside the address bar, with their badges; one right-clicked in the list, its own menu over it (Esc putting away only that one; what's chosen in it done to that extension)",
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const { FileUtils } = ChromeUtils.importESModule('resource://gre/modules/FileUtils.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     for (const name of ['button', 'click']) {
       await AddonManager.installTemporaryAddon(new FileUtils.File(PathUtils.join(PathUtils.profileDir, 'test-extensions', name)));
     }
     await until(() => Extensions.list(window).length === 2);
     const ui = s.shellView.frame.contentDocument;
     const button = ui.getElementById('extensions');
     expect(button && !button.hidden && ui.getElementById('toolbar-end').firstElementChild === button, 'no extensions button first beside the address bar');
     button.click();
     await until(() => s.menu?.kind === 'extensions');
     const menu = s.menuView.frame.contentDocument;
     await until(() => menu.querySelectorAll('.extension').length === 2);
     const names = [...menu.querySelectorAll('.extension .label')].map((el) => el.textContent);
     expect(names.join() === 'Smoke Button,Smoke Click', 'listed: ' + names.join());
     const items = [...menu.querySelectorAll('#panel > .item')];
     expect(items.at(-1)?.textContent.trim() === 'Manage extensions', 'last: ' + items.at(-1)?.textContent);
     menu.querySelector('.action[data-key="pin-toolbar:smoke-button@example.com"]').click();
     menu.querySelector('.action[data-key="pin-address:smoke-click@example.com"]').click();
     await until(() => ui.querySelector('#toolbar-extensions .ext-pin') && ui.querySelector('#address-end .ext-pin'));
     const pinned = ui.querySelector('#toolbar-extensions .ext-pin');
     expect(pinned.dataset.id === 'smoke-button@example.com', 'the wrong one in the toolbar: ' + pinned.dataset.id);
     await until(() => pinned.querySelector('.ext-badge').textContent === '7');
     await until(() => menu.querySelectorAll('.extension .action.on').length === 2, 3000).catch(() => {
       throw new Error('the list does not show them pinned');
     });
     // One right-clicked: its own menu over the list, which stays.
     const CLICK = 'smoke-click@example.com';
     const row = () => [...menu.querySelectorAll('#panel .extension')].find((r) => r.textContent.includes('Smoke Click'));
     const layer = () => menu.querySelector('.layer');
     const rightClick = async () => {
       row().dispatchEvent(new menu.defaultView.MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2, clientX: 300, clientY: 200 }));
       await until(() => s.menu?.kind === 'extensions' && s.menu.layer?.id === CLICK && layer()?.querySelectorAll('.item').length > 5 && !menu.getElementById('panel').hidden && row(), 3000).catch(() => expect(false, 'right-clicked in the list: ' + JSON.stringify([s.menu?.kind, s.menu?.layer, Boolean(layer())])));
     };
     await rightClick();
     // Esc puts that one away, and the list is left.
     layer().querySelector('.item').focus();
     menu.activeElement.dispatchEvent(new menu.defaultView.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
     await until(() => !layer() && s.menu?.kind === 'extensions' && s.menu.layer === null && row(), 3000).catch(() => expect(false, 'Esc in the menu over the list: ' + JSON.stringify([Boolean(layer()), s.menu?.kind, s.menu?.layer])));
     // What's chosen in it is done to that extension: unpinned from the address bar (and pinned back).
     await rightClick();
     const unpin = [...layer().querySelectorAll('.item')][1];
     expect(unpin.getAttribute('aria-checked') === 'true' && !unpin.disabled, 'its menu doesn’t have it pinned in the address bar: ' + unpin.textContent);
     unpin.click();
     await until(() => !s.menu && !Extensions.pins()[CLICK], 3000).catch(() => expect(false, 'chosen in the menu over the list: ' + JSON.stringify([s.menu?.kind, Extensions.pins()[CLICK]])));
     Extensions.pin(CLICK, 'address');
     await until(() => ui.querySelector('#address-end .ext-pin'));
     if (s.menu) s.closeMenu();`,
  ],
  [
    "the extensions page, in place of Firefox's add-ons manager (its links, Ctrl+Shift+A, about:addons typed): every extension a card, one opened at its settings; pinned and switched off and on from there",
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     const PAGE = 'chrome://mosaic/content/ui/pages/extensions.html';
     const CLICK = 'smoke-click@example.com';
     const page = await window.BrowserAddonUI.openAddonsMgr('addons://detail/' + encodeURIComponent(CLICK));
     expect(page && String(page.location.href).startsWith(PAGE), 'not our page: ' + s.urlOf(s.focusedTab()));
     const doc = page.document;
     const cardOf = (id) => doc.querySelector('.card[data-id="' + id + '"]');
     await until(() => cardOf(CLICK)?.classList.contains('open') && cardOf(CLICK).querySelector('.segmented'));
     const names = [...doc.querySelectorAll('#cards .card .name')].map((n) => n.firstChild.textContent);
     expect(names.join() === 'Smoke Button,Smoke Click', 'listed: ' + names.join());
     const place = (label) => [...cardOf(CLICK).querySelectorAll('.segmented button')].find((b) => b.textContent === label).click();
     place('Toolbar');
     await until(() => Extensions.pins()[CLICK] === 'toolbar');
     place('Address bar');
     await until(() => Extensions.pins()[CLICK] === 'address');
     // Switched off from its card: off the toolbar too; and back.
     const ui = s.shellView.frame.contentDocument;
     cardOf(CLICK).querySelector('.head .toggle').click();
     await until(async () => (await AddonManager.getAddonByID(CLICK)).userDisabled);
     await until(() => !ui.querySelector('#address-end .ext-pin') && cardOf(CLICK)?.classList.contains('off'));
     cardOf(CLICK).querySelector('.head .toggle').click();
     await until(() => ui.querySelector('#address-end .ext-pin'));
     // Typed, Firefox's manager's address is our page too; Ctrl+Shift+A (the palette's Extensions) brings it back.
     const pageTab = s.focusedTab();
     s.navigate('about:addons');
     await until(() => s.urlOf(pageTab).startsWith(PAGE) && !s.urlOf(pageTab).includes('#'));
     s.runCommand('new-tab');
     await until(() => s.isNewTabPage(s.focusedTab()));
     s.runCommand('extensions');
     await until(() => s.focusedTab() === pageTab);
     s.askToClose([pageTab]);`,
  ],
  [
    'where an extension runs: kept out of a sandbox it isn’t allowed in (its content scripts, its blocking rules, the tab itself), and back once it is; asked as it’s added (private and sandbox tabs), and kept',
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const { FileUtils } = ChromeUtils.importESModule('resource://gre/modules/FileUtils.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     const ID = 'smoke-content@example.com';
     await AddonManager.installTemporaryAddon(new FileUtils.File(PathUtils.join(PathUtils.profileDir, 'test-extensions', 'content')));
     await until(() => Extensions.get(ID));
     await wait(500);
     const title = (tab) => tab.gtab.linkedBrowser.contentTitle;
     const load = async (tab, url) => {
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 20000);
       await wait(800);
     };
     const plain = s.newTopTab();
     await load(plain, 'https://example.com/');
     await until(() => title(plain).endsWith('[marked]'), 5000).catch(() => {
       throw new Error('its content script didn’t run in a plain tab: ' + title(plain));
     });
     s.sandboxBeside(plain);
     await until(() => s.sandboxOf(s.focusedTab()) && s.focusedTab() !== plain);
     const box = s.focusedTab();
     await Extensions.setAccess(ID, 'sandbox', false);
     expect(!Extensions.get(ID).tabManager.canAccessTab(box.gtab), 'it can still see the sandbox’s tab');
     await load(box, 'https://example.com/');
     expect(title(box) === 'Example Domain', 'its content script ran in a sandbox it isn’t allowed in: ' + title(box));
     // (Its blocking rule: on in the plain tab, not in the sandbox.)
     s.load(box, 'https://example.com/?blocked');
     await until(() => s.urlOf(box) === 'https://example.com/?blocked' && !box.gtab.hasAttribute('busy'), 20000).catch(() => {
       throw new Error('its blocking rule acted in the sandbox: ' + s.urlOf(box));
     });
     // ...and still on in the plain tab, after the sandbox's request was let through.
     s.load(plain, 'https://example.com/?blocked');
     await wait(500);
     await until(() => !plain.gtab.hasAttribute('busy'), 20000);
     await wait(1500);
     expect(plain.gtab.linkedBrowser.documentURI?.spec !== 'https://example.com/?blocked', 'its blocking rule didn’t act in a plain tab');
     await Extensions.setAccess(ID, 'sandbox', true);
     await load(box, 'https://example.com/');
     await until(() => title(box).endsWith('[marked]'), 5000).catch(() => {
       throw new Error('allowed again, its content script didn’t run: ' + title(box));
     });
     s.askToClose([box]);
     s.askToClose([plain]);
     // Asked as it's added (Firefox's question, for one another program put in): ours beside it.
     const addon = await AddonManager.getAddonByID(ID);
     let answered = null;
     const info = { type: 'sideload', addon, icon: null, permissions: { permissions: ['tabs'], origins: [], data_collection: [] }, resolve: () => (answered = true), reject: () => (answered = false) };
     Services.obs.notifyObservers({ wrappedJSObject: { target: s.focusedTab().gtab.linkedBrowser, info } }, 'webextension-permission-prompt');
     const notice = await until(() => document.getElementById('addon-webext-permissions-notification')?.querySelector('.pb-access') && document.getElementById('addon-webext-permissions-notification'));
     const boxes = [...notice.querySelectorAll('.pb-access moz-checkbox')];
     expect(boxes.map((b) => b.dataset.access).join() === 'private,sandbox', 'its choices: ' + boxes.map((b) => b.dataset.access).join());
     // (Under the extensions button, as Firefox hangs it from its own.)
     await until(() => PopupNotifications.panel.state === 'open');
     const asked = PopupNotifications.panel.getBoundingClientRect();
     const under = s.shellView.frame.contentDocument.getElementById('extensions').getBoundingClientRect();
     const right = s.shellView.getBounds().x + under.right;
     expect(Math.abs(asked.right - right) < 12 && asked.left >= 0, 'not under the extensions button: ' + Math.round(asked.left) + '..' + Math.round(asked.right) + ' for ' + Math.round(right));
     boxes.find((b) => b.dataset.access === 'private').click();
     boxes.find((b) => b.dataset.access === 'sandbox').click();
     await wait(100);
     notice.button.click();
     await until(() => answered !== null);
     // (Private tabs: Firefox keeps it, for as the extension starts, which one being added does next; this one's running, so it's started again.)
     await addon.reload();
     await until(() => Extensions.get(ID));
     expect(answered === true && Extensions.access(ID).private && !Extensions.access(ID).sandbox, 'not kept: ' + JSON.stringify(Extensions.access(ID)));
     await addon.uninstall();
     await until(() => !Extensions.get(ID));`,
  ],
  [
    'audit 2026-11-11: an extension kept out of private tabs isn’t told of their cookies changing, a sleeping background’s listener too (S069); can’t search their text (S070); can’t open a tab in their sandbox through openerTabId (S237), nor have one of its tabs put in a private window’s',
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const { FileUtils } = ChromeUtils.importESModule('resource://gre/modules/FileUtils.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { ExtensionParent } = ChromeUtils.importESModule('resource://gre/modules/ExtensionParent.sys.mjs');
     const ID = 'smoke-content@example.com';
     await AddonManager.installTemporaryAddon(new FileUtils.File(PathUtils.join(PathUtils.profileDir, 'test-extensions', 'content')));
     await until(() => Extensions.get(ID));
     const extension = Extensions.get(ID);
     await Extensions.setAccess(ID, 'private', false);
     const box = Mosaic.sandboxes.create({ isPrivate: true });
     const tab = s.newTopTab({ userContextId: box.userContextId });
     let p = null;
     const unregister = [];
     try {
       expect(!Extensions.allowedIn(ID, box.userContextId), 'allowed in private tabs to begin with');
       // S069: a listener primed for a sleeping background, as Firefox makes it.
       const Cookies = Extensions.apiClass('cookies');
       const cookies = new Cookies(extension);
       const told = [];
       const fire = { async: (event) => told.push(event), sync: (event) => told.push(event), raw: (event) => told.push(event), wakeup: () => Promise.resolve() };
       const primed = cookies.primeListener('onChanged', fire, [], false);
       if (primed?.unregister) unregister.push(() => primed.unregister());
       const live = cookies.getEventRegistrar('onChanged')({ fire }, []);
       if (live?.unregister) unregister.push(() => live.unregister());
       Services.cookies.add('example.com', '/', 'pb-private', '1', true, false, true, Date.now() + 3600000, { userContextId: box.userContextId }, Ci.nsICookie.SAMESITE_LAX, Ci.nsICookie.SCHEME_HTTPS);
       Services.cookies.add('example.com', '/', 'pb-plain', '1', true, false, true, Date.now() + 3600000, {}, Ci.nsICookie.SAMESITE_LAX, Ci.nsICookie.SCHEME_HTTPS);
       await until(() => told.some((e) => e?.cookie?.name === 'pb-plain'), 5000).catch(() => expect(false, 'not told of a plain tab’s cookie (the check proves nothing): ' + JSON.stringify(told.map((e) => e?.cookie?.name))));
       expect(!told.some((e) => e?.cookie?.name === 'pb-private'), 'told of a private tab’s cookie: ' + JSON.stringify(told.map((e) => [e?.cookie?.name, e?.cookie?.storeId])));
       Services.cookies.remove('example.com', 'pb-private', '/', { userContextId: box.userContextId });
       Services.cookies.remove('example.com', 'pb-plain', '/', {});
       // S070: find in the private tab, refused.
       s.load(tab, '${SIGN_IN}/');
       await until(() => s.urlOf(tab).startsWith('${SIGN_IN}') && !tab.gtab.hasAttribute('busy'), 15000);
       const tabId = ExtensionParent.apiManager.global.tabTracker.getId(tab.gtab);
       const context = { extension, privateBrowsingAllowed: true };
       const find = new (Extensions.apiClass('find'))(extension).getAPI(context).find;
       const refused = async (promise) => {
         try {
           await promise;
           return null;
         } catch (error) {
           return String(error?.message ?? error);
         }
       };
       const searched = await refused(find.find('a', { tabId }));
       expect(searched && /Unable to search/.test(searched), 'it could search a private tab: ' + searched);
       // S237: a tab opened as the private tab's, refused.
       const tabs = new (Extensions.apiClass('tabs'))(extension).getAPI(context).tabs;
       const opened = await refused(tabs.create({ openerTabId: tabId, url: 'https://example.com/' }));
       expect(opened && /Invalid tab ID/.test(opened), 'it could open a tab in the private tab’s sandbox: ' + opened);
       // ...nor one of its own put in a private window's sandbox.
       const before = new Set(Mosaic.shells);
       s.openKindWindow('private');
       await until(() => (p = [...Mosaic.shells].find((x) => !before.has(x) && x.shown && x.kind === 'private')), 20000);
       const principal = Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI(extension.baseURI.resolve('page.html')), {});
       const gtab = p.gBrowser.addTab('https://example.com/', { triggeringPrincipal: principal });
       expect(!gtab.userContextId, 'an extension kept out of private tabs had its tab put in a private window’s sandbox: ' + gtab.userContextId);
     } finally {
       for (const undo of unregister) {
         try {
           undo();
         } catch {}
       }
       if (p && Mosaic.shells.has(p)) p.window.close();
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
       await Extensions.setAccess(ID, 'private', true);
       await (await AddonManager.getAddonByID(ID))?.uninstall();
       await until(() => !Extensions.get(ID));
     }`,
  ],
  [
    "extensions' items in a page's menu: at its bottom, after a divider, under the extension's name (a submenu); one chosen, the extension's told",
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const { FileUtils } = ChromeUtils.importESModule('resource://gre/modules/FileUtils.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     const ID = 'smoke-menus@example.com';
     await AddonManager.installTemporaryAddon(new FileUtils.File(PathUtils.join(PathUtils.profileDir, 'test-extensions', 'menus')));
     await until(() => Extensions.get(ID));
     await wait(500);
     const tab = s.newTopTab();
     s.load(tab, 'https://example.com/');
     await until(() => s.urlOf(tab) === 'https://example.com/' && !tab.gtab.hasAttribute('busy'), 20000);
     await wait(500);
     const pane = s.geometry.panes.find((p) => p.tabId === tab.id);
     window.synthesizeMouseEvent('contextmenu', pane.rect.x + 200, pane.rect.y + 100, { button: 2, clickCount: 1 });
     await until(() => s.menu?.kind === 'page');
     const menu = s.menuView.frame.contentDocument;
     await until(() => menu.querySelector('#panel .item[aria-haspopup]'));
     const rows = [...menu.getElementById('panel').children];
     const opener = rows.at(-1);
     expect(opener.textContent.includes('Smoke Menus') && rows.at(-2).className === 'separator', 'not at the bottom after a divider: ' + rows.map((r) => r.textContent.trim() || '-').join(' / '));
     opener.click();
     const sub = await until(() => menu.querySelector('.submenu'));
     const names = [...sub.querySelectorAll('.item .label')].map((l) => l.textContent);
     expect(names.join() === 'Smoke one,Smoke two', 'its items: ' + names.join());
     [...sub.querySelectorAll('.item')].find((b) => b.textContent.includes('Smoke two')).click();
     await until(() => Extensions.button(Extensions.get(ID), tab.gtab)?.badge === 'two', 5000).catch(() => {
       throw new Error('the extension wasn’t told');
     });
     expect(!s.menu, 'the menu stayed open');
     expect(!document.getElementById('contentAreaContextMenu').querySelector('.webextension-menuitem'), 'its items were left in Firefox’s menu');
     await (await AddonManager.getAddonByID(ID)).uninstall();
     s.askToClose([tab]);`,
  ],
  [
    "an extension's button: its popup opens under it and closes with a second click; one without a popup is told it was clicked",
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     const ui = s.shellView.frame.contentDocument;
     const pinned = ui.querySelector('#toolbar-extensions .ext-pin');
     expect(pinned, 'nothing pinned (the check before)');
     pinned.click();
     const panel = await until(() => [...document.querySelectorAll('.browser-extension-panel')].find((p) => p.state === 'open'));
     const at = panel.getBoundingClientRect();
     const origin = s.shellView.getBounds();
     const under = pinned.getBoundingClientRect();
     expect(Math.abs(at.right - (origin.x + under.right)) < 12 && at.top >= origin.y + under.bottom - 8, 'not under its button: ' + Math.round(at.right) + ',' + Math.round(at.top) + ' for ' + Math.round(origin.x + under.right) + ',' + Math.round(origin.y + under.bottom));
     pinned.click();
     await until(() => !panel.isConnected || panel.state === 'closed', 3000);
     const other = ui.querySelector('#address-end .ext-pin');
     other.click();
     await until(() => other.querySelector('.ext-badge').textContent === 'C1');
     for (const id of ['smoke-button@example.com', 'smoke-click@example.com']) await (await AddonManager.getAddonByID(id)).uninstall();
     await until(() => !ui.querySelector('.ext-pin'));
     expect(!Object.keys(Extensions.pins()).length, 'still pinned once removed: ' + JSON.stringify(Extensions.pins()));`,
  ],
  [
    "medium: Extensions: Firefox's downloads list is reachable for the guard, and sandbox containers are recognised",
    `const { ExtensionParent } = ChromeUtils.importESModule('resource://gre/modules/ExtensionParent.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     expect(Extensions.apiClass('downloads')?.prototype, 'no downloads API class');
     expect(Extensions.apiClass('sessions')?.prototype, 'no sessions API class');
     expect(Extensions.apiClass('contextualIdentities')?.prototype, 'no contextualIdentities API class');
     const map = Components.utils.evalInSandbox('DownloadMap', ExtensionParent.apiManager.global, null, 'chrome://mosaic/content/modules/Extensions.sys.mjs', 1);
     expect(Object.prototype.toString.call(map?.byId) === '[object Map]', 'Firefox’s DownloadMap isn’t reachable: extensions wouldn’t be kept out of sandboxes’ downloads');
     expect(Sandboxes.ours(0, 'Mosaic Browser sandbox 7'), 'a sandbox not known by its name');
     expect(!Sandboxes.ours(0, 'Work'), 'a container of the user’s taken for a sandbox');`,
  ],
  [
    'audit 2026-11-13, extensions: one kept out of private tabs isn’t told of their pages loading (tabs.onUpdated), nor can it pull one of their tabs into a new window (windows.create); the guards are in place before an extension’s listeners are',
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const { FileUtils } = ChromeUtils.importESModule('resource://gre/modules/FileUtils.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { ExtensionParent } = ChromeUtils.importESModule('resource://gre/modules/ExtensionParent.sys.mjs');
     const ID = 'smoke-content@example.com';
     await AddonManager.installTemporaryAddon(new FileUtils.File(PathUtils.join(PathUtils.profileDir, 'test-extensions', 'content')));
     await until(() => Extensions.get(ID));
     const extension = Extensions.get(ID);
     await Extensions.setAccess(ID, 'private', false);
     const box = Mosaic.sandboxes.create({ isPrivate: true });
     const secret = s.newTopTab({ userContextId: box.userContextId });
     const plain = s.newTopTab({ userContextId: 0 });
     const unregister = [];
     try {
       for (const part of ['guardRules', 'guardCookies', 'guardDownloads', 'guardSessions', 'guardIdentities', 'guardFind', 'guardTabs', 'guardWindows']) expect(Extensions.guarded.has(part), part + ' isn’t in place');
       const tracker = ExtensionParent.apiManager.global.tabTracker;
       const context = { extension, privateBrowsingAllowed: true };
       const told = [];
       const note = (...args) => told.push(args);
       const fire = { async: note, sync: note, raw: note, wakeup: () => Promise.resolve() };
       const live = new (Extensions.apiClass('tabs'))(extension).getEventRegistrar('onUpdated')({ fire, context }, [undefined]);
       if (live?.unregister) unregister.push(() => live.unregister());
       const secretId = tracker.getId(secret.gtab);
       const plainId = tracker.getId(plain.gtab);
       s.load(secret, '${SIGN_IN}/');
       s.load(plain, '${SIGN_IN}/pb-popup-fine');
       await until(() => s.urlOf(secret).startsWith('${SIGN_IN}') && !secret.gtab.hasAttribute('busy') && s.urlOf(plain).startsWith('${SIGN_IN}') && !plain.gtab.hasAttribute('busy'), 15000);
       await until(() => told.some(([id]) => id === plainId), 5000).catch(() => expect(false, 'not told of a plain tab’s page (the check proves nothing): ' + JSON.stringify(told.map(([id]) => id))));
       expect(!told.some(([id]) => id === secretId), 'told of a private tab’s page loading: ' + JSON.stringify(told.filter(([id]) => id === secretId).map(([, change]) => change)));
       const refused = async (promise) => {
         try {
           await promise;
           return null;
         } catch (error) {
           return String(error?.message ?? error);
         }
       };
       const windows = new (Extensions.apiClass('windows'))(extension).getAPI(context).windows;
       const pulled = await refused(windows.create({ tabId: secretId }));
       expect(pulled && /Invalid tab ID/.test(pulled), 'it could pull a private tab into a new window: ' + pulled);
       expect(s.tabs.has(secret.id) && secret.gtab.isConnected, 'the private tab left its window');
     } finally {
       for (const undo of unregister) {
         try {
           undo();
         } catch {}
       }
       for (const t of [secret, plain]) if (s.tabs.has(t.id)) s.askToClose([t]);
       await Extensions.setAccess(ID, 'private', true);
       await (await AddonManager.getAddonByID(ID))?.uninstall();
       await until(() => !Extensions.get(ID));
     }`,
  ],
  [
    "audit: low: extensions: custom panels aren't listed as extensions",
    `const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     expect(Extensions.list(s.window).every((e) => !String(e.id).endsWith('@panels.mosaic')), 'a custom panel listed as an extension');`,
  ],
  [
    'extensions kept off a site: from its site menu, its content scripts no longer go into its pages (open ones load again); a host of it opened later is kept too, before its page loads; an extension let run on restricted sites still runs there; Settings lists it; let on again, they run',
    `const { AddonManager } = ChromeUtils.importESModule('resource://gre/modules/AddonManager.sys.mjs');
     const { FileUtils } = ChromeUtils.importESModule('resource://gre/modules/FileUtils.sys.mjs');
     const { Extensions } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Extensions.sys.mjs');
     const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const LIST = 'extensions.quarantinedDomains.list';
     const listed = () => Services.prefs.getStringPref(LIST, '').split(',').filter(Boolean);
     const ID = 'smoke-content@example.com';
     await AddonManager.installTemporaryAddon(new FileUtils.File(PathUtils.join(PathUtils.profileDir, 'test-extensions', 'content')));
     await until(() => Extensions.get(ID));
     await wait(500);
     const tab = s.newTopTab();
     const title = () => tab.gtab.linkedBrowser.contentTitle;
     const loaded = (url) => until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 20000).then(() => wait(800));
     try {
       s.load(tab, 'https://example.com/');
       await loaded('https://example.com/');
       await until(() => title().endsWith('[marked]'), 5000).catch(() => expect(false, 'its content script didn’t run to begin with: ' + title()));
       // The site menu offers it (always: with no extension added too); chosen, the page loads again, unmarked.
       const r = s.shellView.frame.contentDocument.getElementById('engine').getBoundingClientRect();
       s.openSiteInfo(s.shellView, { x: r.x, y: r.y, width: r.width, height: r.height });
       await until(() => s.menu?.kind === 'site', 5000);
       const item = await until(() => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')].find((b) => b.textContent.includes('Keep extensions off example.com')), 5000).catch(() => null);
       expect(item && item.getAttribute('aria-checked') === 'false', 'the site menu doesn’t offer it');
       item.click();
       await until(() => Sites.extensionsOff('example.com') && listed().includes('example.com') && listed().includes('www.example.com'), 5000).catch(() => expect(false, 'not kept, or not on Firefox’s list: ' + listed().join()));
       await until(() => !tab.gtab.hasAttribute('busy') && title() && !title().endsWith('[marked]'), 15000).catch(() => expect(false, 'still marked after it loaded again: ' + title()));
       expect(!Extensions.get(ID).policy.ignoreQuarantine, 'the extension isn’t held to restricted sites');
       // A host of it not on the list yet: put there as its page opens, before the extension sees it.
       Sites.keptOffHosts.delete('example.com');
       Services.prefs.setStringPref(LIST, listed().filter((h) => h !== 'example.com').join(','));
       s.load(tab, 'https://example.com/?again');
       await loaded('https://example.com/?again');
       expect(listed().includes('example.com'), 'not put back on the list as it opened: ' + listed().join());
       expect(!title().endsWith('[marked]'), 'marked: the host went on the list too late');
       expect(Sites.syncExtensionsOff(['mail.example.com']) && listed().includes('mail.example.com') && !Sites.syncExtensionsOff(['example.org']) && !listed().includes('example.org'), 'another host of it, or another site’s: ' + listed().join());
       // Settings lists it, to undo.
       const group = (await Sites.siteSettings()).find((g) => g.site === 'example.com');
       expect(group?.items.some((i) => i.type === 'extensions' && i.value === true), 'Settings doesn’t list it: ' + JSON.stringify(group));
       // One let run on restricted sites runs there still.
       await Extensions.setRestricted(ID, true);
       await until(() => Extensions.get(ID)?.policy.ignoreQuarantine, 5000).catch(() => expect(false, 'not let on restricted sites'));
       tab.gtab.linkedBrowser.reload();
       await until(() => title().endsWith('[marked]'), 15000).catch(() => expect(false, 'one let run on restricted sites didn’t: ' + title()));
       await Extensions.setRestricted(ID, false);
       await until(() => !Extensions.get(ID)?.policy.ignoreQuarantine, 5000);
       // Let on it again: off Firefox's list, every host of it, and marked once more.
       await Sites.act('site-extensions', { key: 'example.com', value: false });
       expect(!Sites.extensionsOff('example.com') && !listed().some((h) => h === 'example.com' || h.endsWith('.example.com')), 'still on Firefox’s list: ' + listed().join());
       tab.gtab.linkedBrowser.reload();
       await until(() => title().endsWith('[marked]'), 15000).catch(() => expect(false, 'its content script didn’t run again: ' + title()));
     } finally {
       if (s.menu) s.closeMenu({ refocus: false });
       Sites.setExtensionsOff('example.com', false);
       await (await AddonManager.getAddonByID(ID))?.uninstall();
       s.askToClose([tab]);
     }`,
  ],
  [
    'names: on the extensions page, an extension’s, or what it says of itself, too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start',
    `${NAMES}
     s.runCommand('extensions');
     const tab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/extensions.html') && t.page?.window.document.readyState === 'complete'));
     try {
       const doc = tab.page.window.document;
       const w = tab.page.window.wrappedJSObject;
       // (Cards as the page makes them.)
       const box = doc.createElement('div');
       box.id = 'pb-names';
       doc.querySelector('main').prepend(box);
       for (const [i, name] of FOUR.entries()) box.append(w.card(w.JSON.parse(JSON.stringify({ id: 'pb-names-' + i, name, version: '1.2.3', description: name, on: true, canSwitch: true, icon: '' }))));
       await bothWays(doc, async () => {
         await keepsNames('the extensions', doc, '#pb-names .name');
         await keepsNames('what they say', doc, '#pb-names .description');
       });
     } finally {
       s.askToClose([tab]);
     }`,
  ],
];
