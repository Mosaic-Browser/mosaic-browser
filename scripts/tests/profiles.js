/**
 * @file
 * The checks of profiles and the profile button. Run by scripts/test.js (its
 * header has how), in the order scripts/tests/index.js lists the files; each
 * is [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

module.exports = [
  [
    'profiles: the round button beside the window’s own opens this profile’s menu; a new one, named and coloured, made and opened in its own windows (this one made one of Firefox’s, the startup chooser off), another opened from the menu, this one renamed, recoloured and given a picture (its avatar drawn for the taskbar, kept with its folders beside the group’s database), and deleting it asked first',
    `const { Profiles, PALETTE } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const doc = s.shellView.frame.contentDocument;
     const menuDoc = () => s.menuView.frame.contentDocument;
     const dir = PathUtils.join(PathUtils.tempDir, 'mosaic-profiles-' + Date.now());
     await IOUtils.makeDirectory(PathUtils.join(dir, 'avatars'), { createAncestors: true });
     // (Firefox's profiles aren't offered in a profile opened by its folder, as the tests' is: a stand-in.)
     const STANDARD = ['book', 'briefcase', 'flower', 'heart', 'shopping', 'star'];
     class Fake {
       constructor(id, name) { this.id = id; this.name = name; this.avatar = 'star'; }
       get hasCustomAvatar() { return !STANDARD.includes(this.avatar); }
       getAvatarPath() { return PathUtils.join(dir, 'avatars', this.avatar); }
       async setNameAsync(name) { this.name = name; }
       async setAvatar(file) {
         const id = Services.uuid.generateUUID().toString().slice(1, -1);
         await IOUtils.write(PathUtils.join(dir, 'avatars', id), new Uint8Array(await file.arrayBuffer()));
         this.avatar = id;
       }
       get rootDir() { return Promise.resolve({ path: PathUtils.join(dir, 'Profiles', 'p' + this.id) }); }
       get localDir() { return Promise.resolve({ path: PathUtils.join(dir, 'Local', 'p' + this.id) }); }
     }
     const launched = [];
     const fake = {
       isEnabled: true, storeID: null, currentProfile: null, profiles: [], groupsDir: dir, chooser: null, deleted: false,
       async init() {},
       async getAllProfiles() { return this.profiles.slice(); },
       async getProfile(id) { return this.profiles.find((p) => p.id === id) ?? null; },
       async maybeSetupDataStore() {
         if (this.currentProfile) return;
         this.storeID = 'abcd1234';
         this.currentProfile = new Fake(1, 'Original profile');
         this.profiles.push(this.currentProfile);
         this.chooser = true;
       },
       async setShowProfileSelectorWindow(show) { this.chooser = show; },
       async createNewProfile(launch, path, source) {
         expect(!launch, 'Firefox launches it, to its own page');
         await this.maybeSetupDataStore();
         const made = new Fake(this.profiles.length + 1, 'Profile ' + (this.profiles.length + 1));
         this.profiles.push(made);
         return made;
       },
       launchInstance(profile, urls) { launched.push([profile.id, urls]); },
       async deleteCurrentProfile() { this.deleted = true; },
     };
     const item = (text) => [...menuDoc().querySelectorAll('.item')].find((b) => b.textContent.includes(text));
     const press = (label) => [...menuDoc().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     const dialog = (title) => until(() => !menuDoc().getElementById('panel').hidden && menuDoc().querySelector('.dialog-title')?.textContent === title, 5000).catch(() => expect(false, 'no dialog “' + title + '”: ' + menuDoc().querySelector('.dialog-title')?.textContent));
     const typeName = (text) => {
       const input = menuDoc().querySelector('.dialog-field input');
       input.value = text;
       const view = menuDoc().defaultView;
       input.dispatchEvent(new view.Event('input', { bubbles: true }));
     };
     const openMenu = async () => {
       doc.getElementById('profile').click();
       await until(() => s.menu?.kind === 'profiles' && item('Add profile'), 5000).catch(() => expect(false, 'its menu didn’t open'));
     };
     const pictureFor = async (path) => {
       const bytes = await IOUtils.read(path);
       expect(bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47, 'its avatar isn’t a PNG');
       const bitmap = await s.window.createImageBitmap(new s.window.Blob([bytes], { type: 'image/png' }));
       return bitmap;
     };
     try {
       Profiles.service = fake;
       await Profiles.refresh();
       const button = doc.getElementById('profile');
       await until(() => !button.hidden, 5000).catch(() => expect(false, 'no profile button'));
       const avatar = button.querySelector('.avatar');
       expect(button.nextElementSibling === doc.getElementById('win-minimize'), 'not just before minimize');
       expect(avatar.textContent === 'P' && avatar.style.getPropertyValue('--avatar') === PALETTE[0], 'its avatar: ' + avatar.textContent + ' ' + avatar.style.getPropertyValue('--avatar'));
       const box = avatar.getBoundingClientRect();
       expect(Math.round(box.width) === 24 && Math.round(box.height) === 24 && doc.defaultView.getComputedStyle(avatar).borderRadius === '50%', 'not a round 24px avatar');
       expect(button.dataset.tip === 'Personal · Profiles', 'its hint: ' + button.dataset.tip);

       // Its menu: this one, then making one, its passwords, a private window.
       await openMenu();
       const card = menuDoc().querySelector('.profile-card');
       expect(card?.textContent.includes('Personal') && card.textContent.includes('Edit profile'), 'no card for this one');
       for (const label of ['Passwords and autofill', 'Private window']) expect(item(label), 'no “' + label + '”');
       const panel = menuDoc().getElementById('panel').getBoundingClientRect();
       const at = s.profileButton;
       expect(Math.abs(panel.right - (at.x + at.width)) <= 1 && panel.top >= at.y + at.height, 'not under the button, its end with the button’s: ' + Math.round(panel.right) + ' ' + Math.round(at.x + at.width));

       // A new one: named, coloured (the first one free), made and opened.
       item('Add profile').click();
       await dialog('New profile');
       expect(menuDoc().querySelector('.dialog-field input').value === 'Profile 2', 'its name not suggested');
       const swatches = [...menuDoc().querySelectorAll('.swatch')];
       expect(swatches.length === PALETTE.length + 1, 'its swatches: ' + swatches.length);
       expect(swatches.find((w) => w.getAttribute('aria-checked') === 'true')?.dataset.look === PALETTE[1], 'not the first colour free');
       typeName('Work');
       swatches[3].click();
       const preview = menuDoc().querySelector('.dialog-avatar');
       expect(preview.textContent === 'W' && preview.style.getPropertyValue('--avatar') === PALETTE[3], 'its preview: ' + preview.textContent);
       press('Create');
       await until(() => launched.length === 1, 5000).catch(() => expect(false, 'not opened'));
       expect(launched[0][0] === 2 && !launched[0][1], 'not opened to its welcome: ' + JSON.stringify(launched));
       expect(fake.chooser === false, 'Firefox’s chooser left on at startup');
       expect(fake.profiles[0].name === 'Personal' && fake.profiles[1].name === 'Work', 'their names: ' + fake.profiles.map((p) => p.name));
       for (const p of fake.profiles) expect(p.hasCustomAvatar, p.name + ' has Firefox’s avatar');
       const drawn = await pictureFor(fake.profiles[1].getAvatarPath());
       expect(drawn.width === 128 && drawn.height === 128, 'drawn at ' + drawn.width);
       let meta = await IOUtils.readJSON(PathUtils.join(dir, 'abcd1234.mosaic.json'));
       expect(meta.profiles['1'].color === PALETTE[0] && meta.profiles['2'].color === PALETTE[3] && !meta.profiles['2'].picture, 'their looks: ' + JSON.stringify(meta));
       expect(meta.profiles['2'].path === PathUtils.join(dir, 'Profiles', 'p2') && meta.profiles['2'].local === PathUtils.join(dir, 'Local', 'p2') && meta.profiles['2'].avatar === fake.profiles[1].avatar, 'its folders not listed: ' + JSON.stringify(meta.profiles['2']));

       // The other one, from the menu.
       await openMenu();
       const row = menuDoc().querySelector('.item.profile');
       expect(row?.querySelector('.label').textContent === 'Work' && row.querySelector('.avatar').textContent === 'W', 'no row for “Work”: ' + row?.textContent);
       row.click();
       await until(() => launched.length === 2, 5000).catch(() => expect(false, 'not opened from the menu'));
       expect(launched[1][0] === 2, 'not “Work”');

       // This one renamed and recoloured: its avatar drawn again, the old one gone.
       const old = fake.profiles[0].getAvatarPath();
       await openMenu();
       menuDoc().querySelector('.profile-card').click();
       await dialog('Edit profile');
       expect([...menuDoc().querySelectorAll('.dialog-button')].map((b) => b.textContent).join('|') === 'Delete profile…|Save|Cancel', 'its buttons: ' + [...menuDoc().querySelectorAll('.dialog-button')].map((b) => b.textContent));
       typeName('Home');
       menuDoc().querySelector('.swatch[data-look="' + PALETTE[5] + '"]').click();
       press('Save');
       await until(() => avatar.textContent === 'H' && avatar.style.getPropertyValue('--avatar') === PALETTE[5], 5000).catch(() => expect(false, 'the button not changed: ' + avatar.textContent));
       expect(fake.profiles[0].name === 'Home' && !(await IOUtils.exists(old)), 'not renamed, or its old avatar kept');

       // A picture (one picked from a file): the dialog asked again with it.
       s.choosePicture = async () => s.drawAvatar({ initial: 'Z', color: '#000000' });
       await openMenu();
       menuDoc().querySelector('.profile-card').click();
       await dialog('Edit profile');
       menuDoc().querySelector('.swatch.picture').click();
       await until(() => menuDoc().querySelector('.swatch.picture img') && menuDoc().querySelector('.swatch.picture').getAttribute('aria-checked') === 'true', 5000).catch(() => expect(false, 'not asked again with the picture'));
       expect(menuDoc().querySelector('.dialog-avatar img'), 'its preview isn’t the picture');
       press('Save');
       await until(() => avatar.querySelector('img'), 5000).catch(() => expect(false, 'the button doesn’t show the picture'));
       meta = await IOUtils.readJSON(PathUtils.join(dir, 'abcd1234.mosaic.json'));
       expect(meta.profiles['1'].picture === true && meta.profiles['1'].color === PALETTE[5], 'its look: ' + JSON.stringify(meta.profiles['1']));

       // Deleting it: asked, naming the one that opens instead (not done here).
       await openMenu();
       menuDoc().querySelector('.profile-card').click();
       await dialog('Edit profile');
       press('Delete profile…');
       await dialog('Delete “Home”?');
       expect(menuDoc().querySelector('.dialog-text').textContent.includes('“Work” opens'), 'it doesn’t say which opens');
       press('Cancel');
       await until(() => !s.menu, 5000);
       expect(!fake.deleted, 'deleted without asking');
     } finally {
       delete s.choosePicture;
       if (s.menu) s.closeMenu();
       Profiles.service = null;
       await Profiles.refresh();
       await IOUtils.remove(dir, { recursive: true, ignoreAbsent: true });
     }
     await until(() => doc.getElementById('profile').hidden, 5000).catch(() => expect(false, 'the button shown with no profiles to have'));`,
  ],
  [
    'profiles: a link from another app (as Windows hands one over), with another profile open, asks in the middle of the window which profile it opens in, listing only those open: another’s gets it, this one opens it in a tab, Esc drops it; with none other open, or not from another app, it opens as ever',
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const menuDoc = () => s.menuView.frame.contentDocument;
     const URL = '${SIGN_IN}/done?from-another-app';
     const running = new Set([2]);
     const asked = [];
     const launched = [];
     const profile = (id, name) => ({ id, name, avatar: 'star', hasCustomAvatar: false, path: '/nowhere/p' + id });
     const fake = {
       isEnabled: true, storeID: null, profiles: [profile(1, 'Personal'), profile(2, 'Work'), profile(3, 'Games')],
       get currentProfile() { return this.profiles[0]; },
       async init() {},
       async getAllProfiles() { return this.profiles.slice(); },
       async getProfile(id) { return this.profiles.find((p) => p.id === id) ?? null; },
       sendCommandLine(path, args, raise) {
         asked.push([path, args.join(' '), raise]);
         if (!running.has(Number(path.slice(-1)))) throw Components.Exception('not running', Cr.NS_ERROR_NOT_AVAILABLE);
       },
       launchInstance(p, urls) { launched.push([p.id, urls]); },
     };
     const handler = Cc['@mosaic-browser/profiles-link-clh;1'].getService(Ci.nsICommandLineHandler);
     const fromApp = (args = ['-osint', '-url', URL]) => {
       const line = Cu.createCommandLine(args, null, Ci.nsICommandLine.STATE_REMOTE_AUTO);
       handler.handle(line);
       return line;
     };
     const picks = () => [...menuDoc().querySelectorAll('.dialog-pick')];
     const asking = () => until(() => !menuDoc().getElementById('panel').hidden && picks().length, 5000).catch(() => expect(false, 'not asked'));
     const tabsAt = () => s.gBrowser.tabs.filter((t) => t.linkedBrowser.currentURI?.spec === URL);
     try {
       Profiles.service = fake;
       await Profiles.refresh();
       let line = fromApp();
       expect(line.preventDefault && line.length === 0, 'Firefox would open it too');
       expect(asked.some(([path, args, raise]) => path === '/nowhere/p2' && args === '--profiles-updated' && !raise) && asked.some(([path]) => path === '/nowhere/p3'), 'the others not asked whether they’re running: ' + JSON.stringify(asked));
       await asking();
       expect(menuDoc().querySelector('.dialog-title').textContent === 'Which profile do you want this link to open in?', 'its question: ' + menuDoc().querySelector('.dialog-title').textContent);
       expect(menuDoc().querySelector('.dialog-text').textContent === URL, 'its link: ' + menuDoc().querySelector('.dialog-text').textContent);
       expect(picks().map((p) => p.querySelector('.name').textContent + '|' + (p.querySelector('.hint')?.textContent ?? '')).join(',') === 'Personal|This window,Work|', 'its profiles: ' + picks().map((p) => p.textContent));
       const panel = menuDoc().getElementById('panel').getBoundingClientRect();
       const view = menuDoc().defaultView;
       expect(Math.abs(panel.top + panel.height / 2 - view.innerHeight / 2) <= 2 && Math.abs(panel.left + panel.width / 2 - view.innerWidth / 2) <= 2, 'not in the middle: ' + JSON.stringify(panel));
       expect(menuDoc().activeElement === picks()[0], 'the keyboard not on the first');

       // Another's: sent there.
       picks()[1].click();
       await until(() => launched.length === 1, 5000).catch(() => expect(false, 'not sent to “Work”'));
       expect(launched[0][0] === 2 && launched[0][1].length === 1 && launched[0][1][0] === URL, 'sent: ' + JSON.stringify(launched));
       expect(!tabsAt().length, 'opened here too');

       // This one's: in a tab here, as Firefox opens one.
       fromApp();
       await asking();
       picks()[0].click();
       await until(() => tabsAt().length === 1, 10000).catch(() => expect(false, 'not opened here'));
       for (const tab of tabsAt()) s.gBrowser.removeTab(tab, { animate: false, skipPermitUnload: true });

       // Esc: neither.
       fromApp();
       await asking();
       const keys = menuDoc().defaultView;
       menuDoc().activeElement.dispatchEvent(new keys.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
       await until(() => !s.menu, 5000).catch(() => expect(false, 'not put away'));
       await wait(500);
       expect(launched.length === 1 && !tabsAt().length, 'opened after Esc');

       // Not from another app (sent by a profile, say): not asked.
       line = fromApp(['-new-tab', URL]);
       expect(!line.preventDefault && line.length === 2, 'a link sent by a profile taken');
       // None other open: not asked.
       running.clear();
       line = fromApp();
       // (Elsewhere than on Windows, without -osint, which Firefox takes away on Windows alone.)
       expect(!line.preventDefault && line.length === (Services.appinfo.OS === 'WINNT' ? 3 : 2) && line.findFlag('url', false) >= 0 && !s.menu, 'asked with no other profile open');
     } finally {
       if (s.menu) s.closeMenu();
       for (const tab of tabsAt()) s.gBrowser.removeTab(tab, { animate: false, skipPermitUnload: true });
       Profiles.service = null;
       await Profiles.refresh();
     }`,
  ],
  [
    'profiles: with two or more, each but the first on a taskbar button of its own (its windows, and a Start menu shortcut with that button’s id, named for it and opening it, made again as it’s renamed, kept once it’s had one, gone as it’s deleted); a profile’s menu reads them again as it opens (one deleted elsewhere gone from it)',
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const doc = s.shellView.frame.contentDocument;
     const menuDoc = () => s.menuView.frame.contentDocument;
     const dir = PathUtils.join(PathUtils.tempDir, 'mosaic-taskbar-' + Date.now());
     await IOUtils.makeDirectory(dir, { createAncestors: true });
     const groups = [];
     const shortcuts = new Map();
     const deleted = [];
     const profile = (id, name) => ({
       id, name, avatar: 'star', hasCustomAvatar: false, path: PathUtils.join(dir, 'p' + id),
       getAvatarPath() { return ''; },
       async setNameAsync(n) { this.name = n; },
       get rootDir() { return Promise.resolve({ path: PathUtils.join(dir, 'p' + id) }); },
       get localDir() { return Promise.resolve({ path: PathUtils.join(dir, 'l' + id) }); },
     });
     const fake = {
       isEnabled: true, storeID: 'abcd1234', groupsDir: dir, profiles: [profile(1, 'Personal'), profile(2, 'Work')], currentId: 2,
       get currentProfile() { return this.profiles.find((p) => p.id === this.currentId) ?? null; },
       async init() {},
       async getAllProfiles() { return this.profiles.slice(); },
       async getProfile(id) { return this.profiles.find((p) => p.id === id) ?? null; },
       launchInstance() {},
       async deleteCurrentProfile() { this.profiles = this.profiles.filter((p) => p.id !== this.currentId); },
       taskbar: { defaultGroupId: 'Test.Mosaic', setGroupIdForWindow(win, id) { groups.push(id); } },
       shell: {
         async createShortcut(exe, args, description, icon, index, aumid, folder, name) { shortcuts.set(name, { aumid, folder, args: args.join(' '), description }); },
         async deleteShortcut(folder, name) { deleted.push(folder + '/' + name); shortcuts.delete(name); },
       },
     };
     const work = 'Mosaic Browser (Work).lnk';
     try {
       Profiles.service = fake;
       await Profiles.refresh();
       // Work (not the first): a button of its own, its windows on it, its shortcut.
       await until(() => shortcuts.has(work), 5000).catch(() => expect(false, 'no shortcut: ' + [...shortcuts.keys()]));
       const made = shortcuts.get(work);
       expect(made.aumid === 'Test.Mosaic.Profile2' && made.folder === 'Programs' && made.args === '--profile ' + PathUtils.join(dir, 'p2') && made.description === 'Work', 'its shortcut: ' + JSON.stringify(made));
       s.sendState();
       await until(() => groups.at(-1) === 'Test.Mosaic.Profile2', 5000).catch(() => expect(false, 'its window not on its button: ' + groups));
       // Renamed: its shortcut made again under its new name.
       fake.profiles[1].name = 'Office';
       await Profiles.refresh();
       await until(() => shortcuts.has('Mosaic Browser (Office).lnk') && !shortcuts.has(work), 5000).catch(() => expect(false, 'not renamed: ' + [...shortcuts.keys()]));
       expect(deleted.includes('Programs/' + work), 'the old one kept');
       // Personal deleted elsewhere (no word of it): the menu, opened, reads them again;
       // Office is the first now, but keeps its button and its shortcut.
       fake.profiles = fake.profiles.filter((p) => p.id !== 1);
       doc.getElementById('profile').click();
       await until(() => s.menu?.kind === 'profiles', 5000).catch(() => expect(false, 'its menu didn’t open'));
       expect(!menuDoc().querySelector('.item.profile'), 'the deleted one still listed');
       s.closeMenu();
       await wait(500);
       expect(shortcuts.has('Mosaic Browser (Office).lnk'), 'its shortcut gone, the first now: ' + [...shortcuts.keys()]);
       s.sendState();
       await wait(500);
       expect(groups.at(-1) === 'Test.Mosaic.Profile2', 'its window not kept on its button: ' + groups);
       // Named as another is but for case (one file, to Windows): a shortcut of its own, not that one's.
       fake.profiles = [profile(1, 'Personal'), profile(2, 'Work'), profile(3, 'work')];
       fake.currentId = 3;
       await Profiles.refresh();
       const own = 'Mosaic Browser (work) (2).lnk';
       await until(() => shortcuts.has(own), 5000).catch(() => expect(false, 'its shortcut is the other’s (Windows doesn’t tell work from Work): ' + [...shortcuts.keys()]));
       expect(shortcuts.get(own).aumid === 'Test.Mosaic.Profile3', 'not on its own button: ' + JSON.stringify(shortcuts.get(own)));
       shortcuts.clear();
       fake.currentId = 2;
       // Deleted itself, with its shortcut; not made again after.
       fake.profiles = [profile(1, 'Personal'), profile(2, 'Work')];
       await Profiles.refresh();
       await until(() => shortcuts.has(work), 5000);
       await Profiles.deleteCurrent(fake.profiles[0]);
       expect(!shortcuts.has(work), 'its shortcut kept, deleted');
       await Profiles.refresh();
       await wait(500);
       expect(!shortcuts.has(work), 'its shortcut made again after it was deleted');
     } finally {
       if (s.menu) s.closeMenu();
       // (This profile wasn't really deleted: not left as if it were.)
       Profiles.deletedId = undefined;
       Profiles.service = null;
       await Profiles.refresh();
       s.taskbarGroupId = undefined;
       await IOUtils.remove(dir, { recursive: true, ignoreAbsent: true });
     }`,
  ],
  [
    "medium: profiles: a profile other than the first turns off the install's jump list in its own prefs; the first turns it back on, but not when the user turned it off",
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const LISTS = 'browser.taskbar.lists.enabled';
     const OFF = 'mosaic.profiles.jumpListOff';
     const had = Services.prefs.prefHasUserValue(LISTS) ? Services.prefs.getBoolPref(LISTS) : null;
     const hadOff = Services.prefs.prefHasUserValue(OFF) ? Services.prefs.getBoolPref(OFF) : null;
     const was = Profiles.jumpListOff;
     // (The prefs change only as the browser quits: what's set to be done then is looked at.)
     try {
     Services.prefs.clearUserPref(LISTS);
     Services.prefs.clearUserPref(OFF);
     Profiles.syncJumpList({ available: true, current: { id: 2 }, others: [{ id: 1 }] });
     expect(Profiles.jumpListOff === true, 'a second profile still fills the install’s jump list');
     Services.prefs.setBoolPref(LISTS, false);
     Services.prefs.setBoolPref(OFF, true);
     Profiles.syncJumpList({ available: true, current: { id: 1 }, others: [{ id: 2 }] });
     expect(Profiles.jumpListOff === false, 'the first profile’s jump list not on again');
     Services.prefs.clearUserPref(OFF);
     Profiles.syncJumpList({ available: true, current: { id: 1 }, others: [{ id: 2 }] });
     expect(Profiles.jumpListOff === null, 'the user’s own choice undone');
     } finally {
     Profiles.jumpListOff = was;
     if (had === null) Services.prefs.clearUserPref(LISTS);
     else Services.prefs.setBoolPref(LISTS, had);
     if (hadOff === null) Services.prefs.clearUserPref(OFF);
     else Services.prefs.setBoolPref(OFF, hadOff);
     }`,
  ],
  [
    "medium: profiles: the jump list pref isn't changed while the browser runs, only set to change as it quits, and not if the user set it",
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const PREF = 'browser.taskbar.lists.enabled';
     const had = Services.prefs.prefHasUserValue(PREF);
     const value = Services.prefs.getBoolPref(PREF, true);
     const ours = Services.prefs.getBoolPref('mosaic.profiles.jumpListOff', false);
     const was = Profiles.jumpListOff;
     try {
     Profiles.syncJumpList({ available: true, current: { id: 7 }, others: [{ id: 1 }] });
     expect(Services.prefs.prefHasUserValue(PREF) === had && Services.prefs.getBoolPref(PREF, true) === value, 'the jump list pref changed while the browser runs');
     expect(Profiles.jumpListOff === (had || ours ? null : true), 'not set to be turned off as it quits: ' + Profiles.jumpListOff);
     if (Profiles.jumpListOff) expect(Profiles.jumpListWaiting, 'nothing waiting for the browser to quit');
     } finally {
     Profiles.jumpListOff = was;
     }`,
  ],
  [
    "audit: profiles: the dialog's avatar preview keeps a leading lowercase s (school is S, not C)",
    `const text = await (await fetch('chrome://mosaic/content/ui/avatar.js')).text();
     const sb = Cu.Sandbox(null);
     const names = ['school', 'sam', 'ss', '  stuff', 'Work', ''];
     const got = Cu.evalInSandbox(text + '\\n[' + names.map((n) => 'Avatar.initialOf(' + JSON.stringify(n) + ')').join(',') + '].join(",")', sb, null, 'chrome://mosaic/content/ui/avatar.js', 1);
     expect(got === 'S,S,S,S,W,?', 'preview initials: ' + got);`,
  ],
  [
    'audit: profiles: the colour swatches are named (not Colour 1..8)',
    `let model = null;
     s.ask = async (m) => { model = m; return null; };
     try {
     const { PALETTE } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     await s.askProfileLook({ title: 'x', name: 'x', color: PALETTE[0], picture: null, buttons: [] });
     const names = model?.look?.names ?? [];
     expect(names.length === PALETTE.length && new Set(names).size === PALETTE.length && names.every((n) => n && !/\\d/.test(n)), 'swatch names: ' + JSON.stringify(names));
     } finally {
     delete s.ask;
     }`,
  ],
  [
    "audit: profiles: a new profile's suggested name is one not taken, and same-named profiles' shortcuts get distinct names",
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const profile = (id, name) => ({ id, name, avatar: 'star', hasCustomAvatar: false, path: '/nowhere/p' + id });
     const fake = {
     isEnabled: true, storeID: null, profiles: [profile(1, 'Personal'), profile(3, 'Profile 3')],
     get currentProfile() { return this.profiles[0]; },
     async init() {},
     async getAllProfiles() { return this.profiles.slice(); },
     async getProfile(id) { return this.profiles.find((p) => p.id === id) ?? null; },
     };
     let asked = null;
     s.askProfileLook = async (o) => { asked = o; return null; };
     try {
     Profiles.service = fake;
     await Profiles.refresh();
     await s.askForNewProfile();
     expect(asked?.name === 'Profile 4', 'suggested: ' + asked?.name);
     const sum = { available: true, current: { id: 3, name: 'Work' }, others: [{ id: 1, name: 'Personal' }, { id: 2, name: 'work' }] };
     expect(Profiles.shortcutName(sum.current, sum) === 'Mosaic Browser (Work) (2).lnk', 'same name: ' + Profiles.shortcutName(sum.current, sum));
     const sum2 = { available: true, current: { id: 2, name: 'Work' }, others: [{ id: 1, name: 'Work' }] };
     expect(Profiles.shortcutName(sum2.current, sum2) === 'Mosaic Browser (Work).lnk', 'the first has no shortcut, so no number: ' + Profiles.shortcutName(sum2.current, sum2));
     } finally {
     delete s.askProfileLook;
     Profiles.service = null;
     await Profiles.refresh();
     }`,
  ],
  [
    'audit: profiles: a link question put away unanswered opens the link here; it waits for another open question; two links are asked one after the other',
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const menuDoc = () => s.menuView.frame.contentDocument;
     const URL = '' + '` +
      SIGN_IN +
      `' + '/done?link-put-away';
     const profile = (id, name) => ({ id, name, avatar: 'star', hasCustomAvatar: false, path: '/nowhere/p' + id });
     const fake = {
     isEnabled: true, storeID: null, profiles: [profile(1, 'Personal'), profile(2, 'Work')],
     get currentProfile() { return this.profiles[0]; },
     async init() {},
     async getAllProfiles() { return this.profiles.slice(); },
     async getProfile(id) { return this.profiles.find((p) => p.id === id) ?? null; },
     sendCommandLine() {},
     launchInstance() {},
     };
     const handler = Cc['@mosaic-browser/profiles-link-clh;1'].getService(Ci.nsICommandLineHandler);
     const fromApp = () => handler.handle(Cu.createCommandLine(['-osint', '-url', URL], null, Ci.nsICommandLine.STATE_REMOTE_AUTO));
     const picks = () => [...menuDoc().querySelectorAll('.dialog-pick')];
     const asking = () => until(() => s.menu?.about === 'link-profile' && !menuDoc().getElementById('panel').hidden && picks().length, 5000).catch(() => expect(false, 'not asked'));
     const tabsAt = () => s.gBrowser.tabs.filter((t) => t.linkedBrowser.currentURI?.spec === URL);
     try {
     Profiles.service = fake;
     await Profiles.refresh();
     fromApp();
     await asking();
     s.closeMenu({ refocus: false });
     await until(() => tabsAt().length === 1, 10000).catch(() => expect(false, 'not opened here once put away'));
     for (const tab of tabsAt()) s.gBrowser.removeTab(tab, { animate: false, skipPermitUnload: true });
     const other = s.ask({ title: 'Another question', buttons: [{ id: 'ok', label: 'OK', primary: true }] }, 'smoke-other');
     await until(() => s.menu?.about === 'smoke-other', 5000);
     fromApp();
     await wait(300);
     expect(s.menu?.about === 'smoke-other', 'the other question put away for the link: ' + s.menu?.about);
     s.runAskAction('ok', '{}');
     expect((await other)?.choice === 'ok', 'the other question not answered');
     await asking();
     fromApp();
     picks()[0].click();
     await until(() => tabsAt().length === 1, 10000).catch(() => expect(false, 'the first not opened here'));
     await asking();
     picks()[0].click();
     await until(() => tabsAt().length === 2, 10000).catch(() => expect(false, 'the second not asked, or not opened'));
     } finally {
     if (s.menu) s.closeMenu();
     await wait(500);
     for (const tab of tabsAt()) s.gBrowser.removeTab(tab, { animate: false, skipPermitUnload: true });
     Profiles.service = null;
     await Profiles.refresh();
     }`,
  ],
  [
    "audit: profiles: a profile keeps its own taskbar button once it's had one, and a deleted profile's shortcut isn't made again by a refresh",
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const dir = PathUtils.join(PathUtils.tempDir, 'mosaic-keep-' + Date.now());
     await IOUtils.makeDirectory(dir, { createAncestors: true });
     const shortcuts = new Map();
     const profile = (id, name) => ({
     id, name, avatar: 'star', hasCustomAvatar: false, path: PathUtils.join(dir, 'p' + id),
     getAvatarPath() { return ''; },
     get rootDir() { return Promise.resolve({ path: PathUtils.join(dir, 'p' + id) }); },
     get localDir() { return Promise.resolve({ path: PathUtils.join(dir, 'l' + id) }); },
     });
     const fake = {
     isEnabled: true, storeID: 'abcd1234', groupsDir: dir, profiles: [profile(1, 'Personal'), profile(2, 'Work')], current: null,
     get currentProfile() { return this.current; },
     async init() {},
     async getAllProfiles() { return this.profiles.slice(); },
     async getProfile(id) { return this.profiles.find((p) => p.id === id) ?? null; },
     launchInstance() {},
     async deleteCurrentProfile() { this.profiles = this.profiles.filter((p) => p !== this.current); },
     taskbar: { defaultGroupId: 'Test.Mosaic', setGroupIdForWindow() {} },
     shell: {
     async createShortcut(exe, args, description, icon, index, aumid, folder, name) { shortcuts.set(name, aumid); },
     async deleteShortcut(folder, name) { shortcuts.delete(name); },
     },
     };
     fake.current = fake.profiles[1];
     const work = 'Mosaic Browser (Work).lnk';
     try {
     Profiles.service = fake;
     await Profiles.refresh();
     await until(() => shortcuts.has(work), 5000).catch(() => expect(false, 'no shortcut: ' + [...shortcuts.keys()]));
     fake.profiles = fake.profiles.filter((p) => p.id !== 1);
     await Profiles.refresh();
     await wait(300);
     expect(shortcuts.get(work) === 'Test.Mosaic.Profile2' && Profiles.taskbarGroup() === 'Test.Mosaic.Profile2', 'its own button not kept as it became the first: ' + Profiles.taskbarGroup() + ' ' + [...shortcuts.keys()]);
     fake.profiles = [profile(1, 'Personal'), fake.current];
     await Profiles.refresh();
     await Profiles.deleteCurrent(null);
     expect(!shortcuts.has(work), 'its shortcut kept, deleted');
     await Profiles.refresh();
     await wait(500);
     expect(!shortcuts.has(work), 'made again after it was deleted: ' + [...shortcuts.keys()]);
     } finally {
     Profiles.deletedId = undefined;
     Profiles.service = null;
     await Profiles.refresh();
     await IOUtils.remove(dir, { recursive: true, ignoreAbsent: true });
     }`,
  ],
  [
    "audit: profiles: a new window's taskbar button before the profiles are read is the one cached, if it's this install's",
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const taskbar = Profiles.taskbar;
     const PREF = 'mosaic.profiles.taskbarGroup';
     const had = Services.prefs.getStringPref(PREF, '');
     if (taskbar) {
     try {
     Services.prefs.setStringPref(PREF, taskbar.defaultGroupId + '.Profile7');
     expect(Profiles.lastTaskbarGroup() === taskbar.defaultGroupId + '.Profile7', 'cached group not used: ' + Profiles.lastTaskbarGroup());
     Services.prefs.setStringPref(PREF, 'Another.Install.Profile7');
     expect(Profiles.lastTaskbarGroup() === null, 'another install’s group used');
     Services.prefs.setStringPref(PREF, '');
     expect(Profiles.lastTaskbarGroup() === null, 'a group with none cached');
     } finally {
     Services.prefs.setStringPref(PREF, had);
     }
     }`,
  ],
  [
    "audit: profiles: the first profile's jump list tasks carry --profile, others' don't, and they're restored",
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const { WinTaskbarJumpList } = ChromeUtils.importESModule('resource:///modules/WindowsJumpLists.sys.mjs');
     const tasks = WinTaskbarJumpList._builder?._tasks;
     if (Array.isArray(tasks) && tasks.length) {
     try {
     Profiles.syncJumpListTasks({ available: true, current: { id: 1, path: '/nowhere/p1' }, others: [{ id: 2 }] });
     expect(tasks.every((t) => t.args[0] === '--profile' && t.args[1] === '/nowhere/p1' && t.args.length > 2), 'the first profile’s tasks: ' + JSON.stringify(tasks.map((t) => t.args)));
     Profiles.syncJumpListTasks({ available: true, current: { id: 2, path: '/nowhere/p2' }, others: [{ id: 1 }] });
     expect(tasks.every((t) => t.args[0] !== '--profile'), 'another profile’s tasks: ' + JSON.stringify(tasks.map((t) => t.args)));
     } finally {
     Profiles.syncJumpListTasks(Profiles.summary);
     }
     }`,
    { notOnLinux: 'the taskbar button’s jump list is Windows’ alone' },
  ],
  [
    'audit: profiles: changes to what’s kept beside the profiles’ database, made close together, are all kept; one that couldn’t be written doesn’t hold up the next',
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const dir = PathUtils.join(PathUtils.tempDir, 'mosaic-profiles-kept-' + Date.now());
     await IOUtils.makeDirectory(dir, { createAncestors: true });
     // (Firefox's profiles aren't offered in a profile opened by its folder, as the tests' is: a stand-in, slow to
     // list them as Firefox's is, so each write is still under way when the next is asked for.)
     const profile = { id: 1, hasCustomAvatar: false, avatar: 'star', rootDir: Promise.resolve({ path: PathUtils.join(dir, 'p1') }), localDir: Promise.resolve({ path: PathUtils.join(dir, 'l1') }) };
     let fails = false;
     const fake = {
       storeID: 'abcd1234',
       groupsDir: dir,
       async getAllProfiles() {
         await wait(50);
         if (fails) throw new Error('no profiles listed');
         return [profile];
       },
     };
     const before = Profiles.service;
     const kept = async () => (await Profiles.readMeta()).profiles[1];
     try {
       Profiles.service = fake;
       await Promise.all([Profiles.writeMeta({ 1: { color: 'teal' } }), Profiles.writeMeta({ 1: { shortcut: 'One' } }), Profiles.writeMeta({ 1: { picture: true } })]);
       const all = await kept();
       expect(all?.color === 'teal' && all.shortcut === 'One' && all.picture === true, 'a change made beside others lost: ' + JSON.stringify(all));
       fails = true;
       const failed = await Profiles.writeMeta({ 1: { color: 'red' } }).then(() => false, () => true);
       fails = false;
       expect(failed, 'a write that couldn’t be made said nothing');
       await Profiles.writeMeta({ 1: { color: 'blue' } });
       const then = await kept();
       expect(then?.color === 'blue' && then.shortcut === 'One', 'no write after one that failed, or what was there lost: ' + JSON.stringify(then));
     } finally {
       Profiles.service = before;
       await IOUtils.remove(dir, { recursive: true, ignoreAbsent: true }).catch(() => {});
     }`,
  ],
  [
    'profiles: on Linux another is started as Mosaic Browser too (the file that says who it is comes first), and it can be made the default browser only when started by its installed command',
    `const { Profiles } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Profiles.sys.mjs');
     const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const args = Profiles.programArgs(['--profile', '/a/profile']);
     if (Services.appinfo.OS !== 'Linux') {
       expect(args.join(' ') === '--profile /a/profile', 'started with more elsewhere: ' + args.join(' '));
       return;
     }
     expect(args[0] === '-app' && args.slice(2).join(' ') === '--profile /a/profile', 'started as Firefox: ' + args.join(' '));
     expect((await IOUtils.readUTF8(args[1])).includes('RemotingName=mosaic-browser'), 'not by the file that says who it is: ' + args[1]);
     const COMMAND = 'MOZ_APP_LAUNCHER';
     const had = Services.env.get(COMMAND);
     try {
       Services.env.set(COMMAND, '');
       expect((await Settings.state()).general.defaultBrowser === 'unavailable', 'a build run from here offered as the default browser');
       Services.env.set(COMMAND, '/usr/bin/mosaic-browser');
       expect(typeof (await Settings.state()).general.defaultBrowser === 'boolean', 'the installed one can’t be made the default browser');
     } finally {
       Services.env.set(COMMAND, had);
     }`,
  ],
];
