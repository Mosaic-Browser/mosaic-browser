/**
 * @file
 * The checks of passwords (in order: some go on from the page the one before
 * opened; the vault, each has as it needs it: READY_VAULT): the vault, saving and filling sign-ins, the
 * Passwords page, two-factor codes, cards and addresses, Windows Hello, the
 * recovery key, backups. Run by scripts/test.js (its header has how), in the
 * order scripts/tests/index.js lists the files; each is [title, body] or
 * [title, body, { content }].
 */
const { SIGN_IN_PORT, SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

// The vault as a check needs it, whatever the ones before it left (one of them
// not ok, or the check run alone): made if there's none, its primary password
// the checks' own again if one left another; open, or locked (`locked`); with
// alice's sign-in in it, if that's asked for (`alice`), or as it is.
const READY_VAULT = `const readyVault = async ({ alice = false, locked = false } = {}) => {
       const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
       const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
       const { SignInSites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/SignInSites.sys.mjs');
       const PRIMARY = 'a long primary password for the checks';
       const LEFT = ['another long primary password for the checks', 'velvet-Quasar-plinth-81'];
       // (As it's wanted already: not opened for nothing.)
       if (locked && (await Vault.status()) === 'locked' && (!alice || (await SignInSites.hasAccount('${SIGN_IN}', 'alice')))) return;
       if ((await Vault.status()) === 'none') await Passwords.createVault(PRIMARY);
       if (!Vault.unlocked) await Vault.unlock(PRIMARY).catch(() => {});
       for (const other of LEFT) if (!Vault.unlocked) await Vault.unlock(other).catch(() => {});
       expect(Vault.unlocked, 'the vault opens with none of the checks’ passwords');
       if (!(await Vault.checkPassword(PRIMARY)))
         for (const other of LEFT) if (await Vault.checkPassword(other)) await Vault.changePassword(other, PRIMARY);
       if (alice && !(await Passwords.list()).some((l) => l.username === 'alice')) {
         expect(!(await Passwords.add({ origin: '${SIGN_IN}', username: 'alice', password: 'Tr1cky-Pass-99!' })), 'alice’s sign-in not added');
         await SignInSites.refresh();
       }
       if (locked) await Vault.lock();
     };`;

module.exports = [
  [
    'passwords: a sign-in page loaded, saving on (Marionette has it off; and here, a script filling the form counts as typing)',
    `Services.prefs.setBoolPref('signon.rememberSignons', true);
     Services.prefs.setBoolPref('signon.autofillForms', true);
     Services.prefs.setBoolPref('signon.userInputRequiredToCapture.enabled', false);
     const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     expect((await Vault.status()) === 'none', 'a vault already: ' + (await Vault.status()));
     const tab = s.newTopTab();
     s.load(tab, '` +
      SIGN_IN +
      `/login');
     await until(() => s.urlOf(tab) === '` +
      SIGN_IN +
      `/login' && !tab.gtab.hasAttribute('busy'), 15000);
     await wait(500);`,
  ],
  [
    'passwords: a sign-in submitted is offered for saving (our question, not Firefox’s), and kept in our vault once a primary password’s made; its file says nothing readable, Firefox’s store has nothing, and locked, Firefox finds nothing',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     await until(() => s.menu?.kind === 'login' && s.menu.ask === 'save');
     const dialog = () => s.menuView.frame.contentDocument;
     const press = (label) => [...dialog().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     expect(dialog().querySelector('.dialog-title')?.textContent === 'Save your password for 127.0.0.1:` +
      SIGN_IN_PORT +
      `?', 'asked: ' + dialog().querySelector('.dialog-title')?.textContent);
     press('Save');
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'vault-create');
     const fields = [...dialog().querySelectorAll('.dialog-field input')];
     fields[0].value = 'a long primary password for the checks';
     fields[1].value = 'a long primary password for the checks';
     press('Create');
     await until(async () => Vault.unlocked && (await Passwords.list()).some((l) => l.username === 'alice'));
     const [kept] = await Passwords.list();
     expect(kept.site === '127.0.0.1:` +
      SIGN_IN_PORT +
      `' && (await Passwords.reveal(kept.guid)) === 'Tr1cky-Pass-99!', 'kept: ' + JSON.stringify(kept));
     await wait(800);
     expect(!/alice|Tr1cky|127[.]0[.]0[.]1/.test(await IOUtils.readUTF8(Vault.path)), 'the vault’s file says what it keeps');
     expect(!(await IOUtils.exists(PathUtils.join(PathUtils.profileDir, 'logins.json'))), 'Firefox kept it too (logins.json)');
     await Vault.lock();
     expect((await Services.logins.getAllLogins()).length === 0, 'locked, Firefox still has it');
     s.askToClose([s.focusedTab()]);`,
    {
      content:
        "document.getElementById('user').value = 'alice'; document.getElementById('pass').value = 'Tr1cky-Pass-99!'; document.getElementById('f').requestSubmit();",
    },
  ],
  [
    'passwords: not filled in on their own (as it starts): a sign-in field clicked while the vault’s locked gets its own menu under it (Show sign-ins, Manage passwords; Firefox’s list not shown, with nothing in it locked); Show sign-ins unlocks the vault in the menu (a wrong password said so, over the dimmed window) and lists the site’s, the one picked filled; with "always ask", picking one, closing the menu, or Manage passwords locks it again at once; with filling on their own turned on (the Passwords page), the page is filled as it loads',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     Services.prefs.clearUserPref('signon.autofillForms');
     expect((await Passwords.state()).filling === false, 'filling on their own, as it starts');
     ${READY_VAULT}
     await readyVault({ alice: true, locked: true });
     const tab = s.newTopTab();
     const fields = () => tab.gtab.linkedBrowser.contentTitle;
     const load = async (url) => {
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy') && fields().startsWith('fields:'), 15000);
       await wait(800);
     };
     await load('` +
      SIGN_IN +
      `/login?report');
     expect(fields() === 'fields:|', 'filled as it loads: ' + fields());
     const doc = () => s.menuView.frame.contentDocument;
     const labels = () => [...doc().querySelectorAll('#panel .item')].map((b) => b.textContent.trim());
     const pick = (label) => [...doc().querySelectorAll('#panel .item')].find((b) => b.textContent.trim() === label).click();
     const press = (label) => [...doc().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     const pane = s.geometry.panes.find((p) => p.id === s.activeGroup().layout.focusedPaneId) ?? s.geometry.panes[0];
     // (Its username field: the page's first thing. Offered once a second at most.)
     const clickField = async () => {
       await wait(1100);
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, pane.rect.x + 30, pane.rect.y + 18, { button: 0, clickCount: 1 });
       await until(() => s.menu?.kind === 'signins' && labels().includes('Show sign-ins'), 5000).catch(() => expect(false, 'no menu under the field: ' + (s.menu?.kind ?? 'nothing') + ' ' + (s.menu ? labels().join('; ') : '')));
     };
     // Shown its sign-ins, the vault unlocked in the menu.
     const unlockAndList = async () => {
       pick('Show sign-ins');
       await until(() => doc().querySelector('#panel.dialog .dialog-field input'));
       // (Over the dimmed window, not under the page's field: a page could draw one there. Audit S232.)
       expect(doc().body.classList.contains('dialog-open') && !doc().querySelector('#panel.dialog.anchored'), 'the unlock drawn under the page’s field, the window not dimmed');
       doc().querySelector('.dialog-field input').value = 'a long primary password for the checks';
       press('Unlock');
       await until(() => Vault.unlocked && labels().includes('alice'), 5000).catch(() => expect(false, 'its sign-ins not listed: ' + labels().join('; ')));
     };
     Passwords.setAlwaysAsk(true);
     try {
       await clickField();
       expect(labels().join('|') === 'Sign-ins for 127.0.0.1:` +
      SIGN_IN_PORT +
      `|Show sign-ins|Manage passwords', 'the menu: ' + labels().join('|'));
       const popup = document.getElementById('PopupAutoComplete');
       await wait(500);
       expect(popup.state !== 'open', 'Firefox’s list shown too');
       // A wrong password: said so, still locked.
       pick('Show sign-ins');
       await until(() => doc().querySelector('#panel.dialog .dialog-field input'));
       const asking = doc().querySelector('.dialog-text').textContent;
       doc().querySelector('.dialog-field input').value = 'not the primary password';
       press('Unlock');
       await until(() => doc().querySelector('.dialog-text')?.textContent !== asking, 5000).catch(() => expect(false, 'a wrong password not said'));
       expect(!Vault.unlocked && s.menu?.kind === 'signins', 'unlocked, or the menu gone');
       doc().querySelector('.dialog-field input').value = 'a long primary password for the checks';
       press('Unlock');
       await until(() => Vault.unlocked && labels().includes('alice'), 5000).catch(() => expect(false, 'its sign-ins not listed: ' + labels().join('; ')));
       expect(labels().includes('Manage passwords'), 'no Manage passwords under them');
       await wait(500);
       expect(fields() === 'fields:|', 'filled once unlocked: ' + fields());
       // Picked: filled, and locked again at once.
       pick('alice');
       await until(() => fields() === 'fields:alice|Tr1cky-Pass-99!', 5000).catch(() => expect(false, 'the one picked not filled: ' + fields()));
       await until(() => !Vault.unlocked && !s.menu, 3000).catch(() => expect(false, 'not locked again once picked'));
       // Closed without picking: locked again.
       await clickField();
       await unlockAndList();
       s.closeMenu();
       await until(() => !Vault.unlocked, 3000).catch(() => expect(false, 'not locked again once closed'));
       // Manage passwords: locked again, and the Passwords page opens (asking for itself).
       await clickField();
       await unlockAndList();
       // (Once the vault's own use as it's unlocked, Firefox's sign-ins moved
       // in, is done: till then it's in use, and the page would find it open.)
       await until(() => !Passwords.moving && Passwords.holds === 1);
       const before = s.tabs.size;
       pick('Manage passwords');
       await until(() => !Vault.unlocked, 3000).catch(() => expect(false, 'not locked again for Manage passwords'));
       const page = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/passwords.html')), 5000).catch(() => expect(false, 'the Passwords page not opened: ' + (s.tabs.size - before)));
       s.askToClose([page]);
     } finally {
       Passwords.setAlwaysAsk(false);
       if (s.menu) s.closeMenu({ refocus: false });
     }
     await Vault.unlock('a long primary password for the checks');
     await s.passwordsPageAct(tab, 'filling', true);
     expect(Services.prefs.getBoolPref('signon.autofillForms') && (await Passwords.state()).filling, 'not turned on');
     await load('` +
      SIGN_IN +
      `/login?report&again');
     await until(() => fields() === 'fields:alice|Tr1cky-Pass-99!', 5000).catch(() => expect(false, 'not filled as it loads: ' + fields()));
     await Vault.lock();
     s.askToClose([tab]);`,
  ],
  [
    'the vault’s file: one made now is version 3; a file of another version isn’t opened, and is left as it is',
    `const { Vault, VaultError } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     ${READY_VAULT}
     await readyVault({ locked: true });
     const now = await IOUtils.readUTF8(Vault.path);
     const file = JSON.parse(now);
     expect(file.format === 'Mosaic Browser vault' && file.version === 3, 'a vault made now: ' + file.format + ' ' + file.version);
     try {
       for (const version of [2, 4]) {
         const other = JSON.stringify({ ...file, version });
         await IOUtils.writeUTF8(Vault.path, other);
         Vault.file = null;
         const status = await Vault.status().catch((error) => (error instanceof VaultError ? 'refused' : 'threw ' + error));
         expect(status === 'refused', 'a file of version ' + version + ' taken for a vault, or for none: ' + status);
         expect((await IOUtils.readUTF8(Vault.path)) === other, 'a file of version ' + version + ' changed or gone');
       }
     } finally {
       await IOUtils.writeUTF8(Vault.path, now);
       Vault.file = null;
     }
     await Vault.unlock('a long primary password for the checks');
     expect(Vault.unlocked, 'the vault made now not opened again');
     await Vault.lock();`,
  ],
  [
    'passwords: another site (localhost, not 127.0.0.1) open, the vault locked; nothing of the saved passwords kept beside the vault, only which sites have sign-ins (fingerprints under a key Windows seals); the file read again as the browser starts, and one of another version left unread',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { SignInSites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/SignInSites.sys.mjs');
     ${READY_VAULT}
     await readyVault({ alice: true, locked: true });
     expect(!Vault.unlocked && SignInSites.sites?.size > 0 && SignInSites.sealed, 'no fingerprints of the sites: ' + SignInSites.sites?.size + ' ' + Boolean(SignInSites.sealed));
     const path = PathUtils.join(PathUtils.profileDir, 'sign-in-sites.json');
     const kept = await IOUtils.readJSON(path);
     expect(Object.keys(kept).sort().join() === 'accounts,key,sites,version' && !/Tr1cky|alice|127[.]0[.]0[.]1/.test(JSON.stringify(kept)), 'the file keeps more than the sites and accounts: ' + Object.keys(kept).join());
     // As the browser starts: the file read in; one that says another version, not.
     const sites = [...SignInSites.sites];
     const accounts = [...(SignInSites.accounts ?? [])];
     try {
       await IOUtils.writeJSON(path, { ...kept, version: 1 });
       SignInSites.sites = null;
       SignInSites.accounts = null;
       await SignInSites.load();
       expect(SignInSites.sites === null && SignInSites.accounts === null, 'a file of another version read in');
     } finally {
       await IOUtils.writeJSON(path, kept);
     }
     await SignInSites.load();
     expect([...(SignInSites.sites ?? [])].join() === sites.join() && [...(SignInSites.accounts ?? [])].join() === accounts.join(), 'the file not read back as it was kept');
     const tab = s.newTopTab();
     const url = 'http://localhost:` +
      SIGN_IN_PORT +
      `/login?report';
     s.load(tab, url);
     await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy') && tab.gtab.linkedBrowser.contentTitle.startsWith('fields:'), 15000);
     await wait(500);`,
  ],
  [
    'passwords: locked, a site with no sign-in kept (localhost) offers no menu under its sign-in field; a search for a page’s form finds nothing and asks nothing, locked, even on a site with sign-ins (127.0.0.1), though a site’s HTTP sign-in asks; with no fingerprints of every site yet (a profile from before), a site with none offers its menu too; the accounts kept known by their usernames, as fingerprints',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { SignInSites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/SignInSites.sys.mjs');
     const here = 'http://localhost:` +
      SIGN_IN_PORT +
      `';
     ${READY_VAULT}
     await readyVault({ alice: true, locked: true });
     // (The page the check before opened, or, if it didn't, opened now.)
     if (s.urlOf(s.focusedTab()) !== here + '/login?report') {
       s.load(s.newTopTab(), here + '/login?report');
       await until(() => s.urlOf(s.focusedTab()) === here + '/login?report' && !s.focusedTab().gtab.hasAttribute('busy') && s.focusedTab().gtab.linkedBrowser.contentTitle.startsWith('fields:'), 15000);
       await wait(500);
     }
     expect(!Vault.unlocked && SignInSites.sites?.size > 0 && SignInSites.accounts?.size > 0, 'no fingerprints of the sites and accounts: ' + SignInSites.sites?.size + ' ' + SignInSites.accounts?.size);
     const file = await IOUtils.readUTF8(PathUtils.join(PathUtils.profileDir, 'sign-in-sites.json'));
     expect(!/127[.]0[.]0[.]1|localhost|alice/.test(file), 'the fingerprints file names a site or an account');
     // (Short: a program of the user's unsealing the key can't tell which sites have sign-ins, or whose.)
     const kept = JSON.parse(file);
     const short = (fp, bits) => Number.isInteger(fp) && fp >= 0 && fp < 2 ** bits;
     expect(kept.version === 2 && kept.sites.length && kept.sites.every((x) => short(x, 16)) && kept.accounts.length && kept.accounts.every((x) => short(x, 16)), 'the fingerprints aren’t short: ' + file.slice(0, 120));
     expect((await SignInSites.hasAccount('` +
      SIGN_IN +
      `', 'alice')) === true && (await SignInSites.hasAccount('` +
      SIGN_IN +
      `', ' Alice ')) === true, 'alice not known');
     const others = [await SignInSites.hasAccount('` +
      SIGN_IN +
      `', 'bob'), await SignInSites.hasAccount(here, 'alice')];
     expect(others.every((known) => known === false), 'bob, or alice elsewhere, known: ' + others.join() + ', of ' + JSON.stringify(kept.accounts) + ', now ' + JSON.stringify([...(SignInSites.accounts ?? [])]));
     const asked = () => s.menu?.kind === 'ask' && s.menu.about === 'vault-unlock';
     const offered = () => s.menu?.kind === 'signins';
     // (Its username field: the page's first thing.)
     const pane = s.geometry.panes.find((p) => p.id === s.activeGroup().layout.focusedPaneId) ?? s.geometry.panes[0];
     const clickField = () => {
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, pane.rect.x + 30, pane.rect.y + 18, { button: 0, clickCount: 1 });
     };
     clickField();
     await wait(1500);
     expect(!asked() && !offered(), 'asked to unlock, or offered a menu, for localhost, its field clicked: ' + s.menu?.kind);
     for (const origin of [here, '` +
      SIGN_IN +
      `']) {
       const found = await Services.logins.searchLoginsAsync({ origin, formActionOrigin: origin });
       expect(Array.isArray(found) && !found.length && !asked(), 'a form’s search for ' + origin + ' found or asked');
     }
     const sites = SignInSites.sites;
     try {
       // A site's HTTP sign-in: asked, and turned down here.
       const searching = Services.logins.searchLoginsAsync({ origin: '` +
      SIGN_IN +
      `', httpRealm: 'Test' }).then(() => 'found', () => 'turned down');
       await until(asked, 5000).catch(() => expect(false, 'not asked to unlock for an HTTP sign-in'));
       s.closeMenu({ refocus: false });
       expect((await searching) === 'turned down', 'not turned down');
       // Not knowing which sites have sign-ins: localhost's field offers its menu.
       SignInSites.sites = null;
       await wait(1100);
       clickField();
       await until(offered, 5000).catch(() => expect(false, 'no menu, not knowing: ' + s.menu?.kind));
       s.closeMenu({ refocus: false });
     } finally {
       SignInSites.sites = sites;
       // (Turned down here, not by the user: asked again, as the next checks need.)
       Passwords.declined.delete('127.0.0.1:` +
      SIGN_IN_PORT +
      `');
       Passwords.declined.delete('localhost:` +
      SIGN_IN_PORT +
      `');
       if (s.menu) s.closeMenu({ refocus: false });
     }
     s.askToClose([s.focusedTab()]);`,
  ],
  [
    'passwords: locked, its sign-in page open again',
    `${READY_VAULT}
     await readyVault({ alice: true, locked: true });
     const tab = s.newTopTab();
     s.load(tab, '` +
      SIGN_IN +
      `/login');
     await until(() => s.urlOf(tab) === '` +
      SIGN_IN +
      `/login' && !tab.gtab.hasAttribute('busy'), 15000);
     await wait(500);`,
  ],
  [
    'passwords: locked, a sign-in typed and sent for an account kept already (alice) isn’t offered for saving again',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     expect(!Vault.unlocked, 'unlocked');
     const tab = s.focusedTab();
     try {
       await until(() => s.urlOf(tab)?.includes('/done'), 10000).catch(() => expect(false, 'not sent: ' + s.urlOf(tab)));
       await wait(1500);
       expect(!(s.menu?.kind === 'login' && s.menu.ask === 'save'), 'offered for saving again');
     } finally {
       // (The sign-in page again, nothing open over it, for the next check's.)
       if (s.menu) s.closeMenu({ refocus: false });
       s.load(tab, '` +
      SIGN_IN +
      `/login');
       await until(() => s.urlOf(tab) === '` +
      SIGN_IN +
      `/login' && !tab.gtab.hasAttribute('busy'), 15000);
       await wait(500);
     }`,
    {
      content:
        "document.getElementById('user').value = 'alice'; document.getElementById('pass').value = 'Tr1cky-Pass-99!'; document.getElementById('f').requestSubmit();",
    },
  ],
  [
    'passwords: locked, a sign-in typed and sent for a new account (bob) is offered for saving',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     await until(() => s.menu?.kind === 'login' && s.menu.ask === 'save', 10000).catch(() => expect(false, 'not offered for saving: ' + (s.menu?.kind ?? 'nothing')));
     expect(s.menu.login?.username === 'bob', 'offered for saving, but not bob: ' + s.menu.login?.username);
     expect(!Vault.unlocked, 'unlocked to ask');
     s.closeMenu({ refocus: false });
     s.askToClose([s.focusedTab()]);`,
    {
      content:
        "document.getElementById('user').value = 'bob'; document.getElementById('pass').value = 'Another-Pass-42!'; document.getElementById('f').requestSubmit();",
    },
  ],
  [
    'private tabs fill nothing in: a sign-in page there gets no saved sign-in, though a normal tab’s is filled (the vault unlocked, filling on their own on); Firefox’s list under a field finds nothing there; addresses and cards aren’t handed to it; its sign-in fields don’t ask to unlock the vault; a private tab with Tor is private too; a sandbox that isn’t private fills in',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Autofill } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Autofill.sys.mjs');
     Services.prefs.setBoolPref('signon.rememberSignons', true); // (Marionette has it off)
     Services.prefs.setBoolPref('signon.autofillForms', true);
     ${READY_VAULT}
     await readyVault({ alice: true });
     const opened = [];
     const fields = (tab) => tab.gtab.linkedBrowser.contentTitle;
     const loaded = (tab) => until(() => !tab.gtab.hasAttribute('busy') && fields(tab).startsWith('fields:'), 15000);
     try {
       const plain = s.newTopTab();
       opened.push(plain);
       s.load(plain, '` +
      SIGN_IN +
      `/login?report&plain');
       await loaded(plain);
       await until(() => fields(plain) === 'fields:alice|Tr1cky-Pass-99!', 5000).catch(() => expect(false, 'a normal tab not filled: ' + fields(plain)));
       const priv = s.openPrivately('` +
      SIGN_IN +
      `/login?report&private', {});
       opened.push(priv);
       await loaded(priv);
       await wait(1500);
       expect(fields(priv) === 'fields:|', 'filled in a private tab: ' + fields(priv));
       const id = priv.gtab.userContextId;
       expect(Sandboxes.isPrivate(id), 'not a private tab: ' + id);
       const global = priv.gtab.linkedBrowser.browsingContext.currentWindowGlobal;
       const data = await global.getActor('LoginManager').sendLoginDataToChild('` +
      SIGN_IN +
      `', '', {});
       expect(!data.logins.length, 'sign-ins handed to a private tab: ' + data.logins.length);
       const list = await global.getActor('AutoComplete').receiveMessage({ name: 'AutoComplete:StartSearch', data: { searchString: '', data: [{ actorName: 'FormHistory', options: {} }] } });
       expect(Array.isArray(list) && !list.length, 'the list under a field found: ' + JSON.stringify(list));
       const { FormAutofillParent } = ChromeUtils.importESModule('resource://autofill/FormAutofillParent.sys.mjs');
       const records = await FormAutofillParent.prototype.getRecords.call({ browsingContext: priv.gtab.linkedBrowser.browsingContext }, { collectionName: 'addresses' });
       expect(Array.isArray(records) && !records.length, 'addresses handed to a private tab');
       await Vault.lock();
       let asked = false;
       const ask = s.askAboutVault;
       const offer = s.offerSignIns;
       s.askAboutVault = async () => ((asked = true), false);
       s.offerSignIns = () => (asked = true);
       try {
         await Passwords.offerSignInsFor(priv.gtab.linkedBrowser.browsingContext, { id: 'a field' }, { x: 10, y: 10, width: 100, height: 20 });
       } finally {
         s.askAboutVault = ask;
         s.offerSignIns = offer;
       }
       expect(!asked, 'a private tab’s sign-in field offered its menu, or asked to unlock the vault');
       const tor = Sandboxes.create({ tor: true });
       const sandbox = Sandboxes.create({});
       try {
         expect(Sandboxes.isPrivate(tor.userContextId) && !Sandboxes.isPrivate(sandbox.userContextId), 'Tor private: ' + Sandboxes.isPrivate(tor.userContextId) + ', a sandbox private: ' + Sandboxes.isPrivate(sandbox.userContextId));
       } finally {
         for (const made of [tor, sandbox]) {
           Sandboxes.remove(made.userContextId);
           Sandboxes.live.delete(made.userContextId);
         }
         Sandboxes.changed();
         // (Tor, started for it, stopped again: later checks start with none.)
         const { Tor } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Tor.sys.mjs');
         Tor.release(tor.userContextId);
         Tor.stop();
         await until(() => Tor.info().status === 'off' && !Tor.process, 10000);
       }
       expect(Autofill, 'no Autofill module');
     } finally {
       if (Vault.unlocked) await Vault.lock();
       s.askToClose(opened);
     }`,
  ],
  [
    'the Passwords page: locked, nothing of them in it, and unlocking asks in the window (a wrong password told so); unlocked, each sign-in, its password there once opened; deleting one asks first',
    `const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     ${READY_VAULT}
     await readyVault({ alice: true, locked: true });
     s.openPasswordsPage();
     const tab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.endsWith('/passwords.html') && t.page?.window.document.readyState === 'complete'));
     const doc = tab.page.window.document;
     await until(() => !doc.getElementById('locked').hidden);
     expect(!doc.querySelector('.login') && !/alice/.test(doc.body.textContent), 'locked, it shows them');
     const dialog = () => s.menuView.frame.contentDocument;
     const press = (label) => [...dialog().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     // (A site asking, for its HTTP sign-in: the question names it.)
     const searching = Services.logins.searchLoginsAsync({ origin: '` +
      SIGN_IN +
      `', httpRealm: 'Test' });
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'vault-unlock');
     expect(dialog().querySelector('.dialog-title').textContent === 'Unlock your passwords for 127.0.0.1:` +
      SIGN_IN_PORT +
      `', 'the question does not name the site: ' + dialog().querySelector('.dialog-title').textContent);
     press('Cancel');
     await searching.catch(() => {});
     doc.getElementById('unlock').click();
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'vault-unlock');
     dialog().querySelector('.dialog-field input').value = 'not it at all';
     press('Unlock');
     await until(() => s.menu?.about === 'vault-unlock' && /the primary password/.test(dialog().querySelector('.dialog-text')?.textContent));
     dialog().querySelector('.dialog-field input').value = 'a long primary password for the checks';
     press('Unlock');
     const row = await until(() => doc.querySelector('.login'));
     expect(row.querySelector('.site').textContent === '127.0.0.1:` +
      SIGN_IN_PORT +
      `' && row.querySelector('.user').textContent === 'alice', 'its row: ' + row.textContent);
     row.querySelector('.opener').click();
     const password = await until(() => doc.querySelector('.login.open [data-part="password"]'));
     expect(password.value === 'Tr1cky-Pass-99!' && password.type === 'password', 'opened: ' + password.type);
     const removing = s.answerPasswordsPage(tab, 'passwords:act', ['remove', row.dataset.guid]);
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'remove-login');
     press('Delete');
     expect((await removing) === true, 'not deleted');
     await until(() => !doc.querySelector('.login'));
     expect((await Passwords.list()).length === 0, 'still kept');
     s.askToClose([tab]);`,
  ],
  [
    'two-factor codes: a sign-in given its site’s setup key (an otpauth:// link; a wrong one refused, said why), sealed in its record; its code an authenticator’s (RFC 6238), on the Passwords page with how long it’s good for, never its key; copied; a site’s code field clicked into offers it under the field, and fills it (not offering it again once filled); the right-click menu fills one too; not in a private tab; kept through a new primary password and a backup restored; removed, asked first',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { readSetup, codeAt } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Totp.sys.mjs');
     ${READY_VAULT}
     await readyVault();
     const KEY = 'JBSWY3DPEHPK3PXPJBSWY3DP';
     const site = '` +
      SIGN_IN +
      `';
     const backup = PathUtils.join(PathUtils.profileDir, 'codes-backup.vault');
     const opened = [];
     let guid = null;
     let step = '';
     // (A code that won't run out while it's checked.)
     const fresh = async () => {
       const now = await codeAt(readSetup(KEY));
       if (now.remaining > 3000) return now.code;
       await wait(now.remaining + 200);
       return (await codeAt(readSetup(KEY))).code;
     };
     const clipboard = () => {
       const t = Cc['@mozilla.org/widget/transferable;1'].createInstance(Ci.nsITransferable);
       t.init(null);
       t.addDataFlavor('text/plain');
       Services.clipboard.getData(t, Ci.nsIClipboard.kGlobalClipboard, null);
       const data = {};
       try {
         t.getTransferData('text/plain', data);
       } catch {
         return ''; // (nothing on it)
       }
       return data.value?.QueryInterface(Ci.nsISupportsString).data ?? '';
     };
     const answer = async (about, label) => {
       await until(() => s.menu?.kind === 'ask' && s.menu.about === about, 10000);
       [...s.menuView.frame.contentDocument.querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     };
     // A page with code fields (/otp), and a click into one: its title says what's typed in.
     const codePage = async (userContextId) => {
       const tab = s.openTab(site + '/otp', { userContextId, place: (t) => (s.activeGroupId = s.addGroup(t.id).id) });
       opened.push(tab);
       s.showTab(tab);
       await until(() => s.urlOf(tab) === site + '/otp' && !tab.gtab.hasAttribute('busy'), 15000);
       await wait(500);
       return tab;
     };
     const at = (tab, y) => {
       const pane = s.geometry.panes.find((p) => p.tabId === tab.id);
       return [pane.rect.x + 30, pane.rect.y + y];
     };
     try {
       step = 'keeping it';
       await Passwords.add({ origin: site, username: 'otp-user', password: 'Two-Factor-Pass-1!' });
       guid = (await Passwords.list()).find((l) => l.origin === site && l.username === 'otp-user')?.guid;
       expect(guid, 'no sign-in');
       expect((await Passwords.setCode(guid, 'otpauth://hotp/Smoke?secret=' + KEY + '&counter=1'))?.includes('counter-based'), 'a counter-based code taken');
       expect((await Passwords.setCode(guid, 'not a key at all 0189'))?.includes('setup key'), 'a wrong key taken');
       expect(!(await Passwords.setCode(guid, 'otpauth://totp/Smoke:otp-user?secret=' + KEY + '&issuer=Smoke')), 'not kept');
       const record = Passwords.recordOf(guid);
       expect(record.pbTotp?.startsWith('pbf1:') && !JSON.stringify(record).includes(KEY), 'its key isn’t sealed in its record');
       expect((await Passwords.list()).find((l) => l.guid === guid)?.code === true, 'not listed with a code');
       let want = await fresh();
       expect((await Passwords.code(guid))?.code === want, 'not the authenticator’s code');
       step = 'the Passwords page';
       s.runCommand('passwords');
       const passwordsTab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t).includes('passwords.html')));
       opened.push(passwordsTab);
       const doc = () => passwordsTab.gtab.linkedBrowser.contentDocument;
       const row = () => doc()?.querySelector('[data-guid="' + guid + '"]');
       await until(() => row());
       row().querySelector('.opener').click();
       const digits = await until(() => row()?.querySelector('[data-part="code"]'));
       want = await fresh();
       await until(() => digits.isConnected && digits.textContent.replace(' ', '') === want && /^\\d+s$/.test(row().querySelector('[data-part="code-left"]').textContent), 5000).catch(() => expect(false, 'not shown: ' + digits.textContent));
       expect(!doc().documentElement.innerHTML.includes(KEY), 'the page was given its key');
       step = 'copied';
       want = await fresh();
       row().querySelector('.head .icon-button[aria-label="Copy two-factor code"]').click();
       await until(() => clipboard() === want, 5000).catch(() => expect(false, 'not copied: ' + clipboard()));
       step = 'a code field';
       const tab = await codePage(0);
       const title = () => tab.gtab.linkedBrowser.contentTitle;
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, ...at(tab, 20), { button: 0, clickCount: 1 });
       await until(() => s.menu?.kind === 'codes', 10000).catch(() => expect(false, 'nothing offered under it'));
       const menu = s.menuView.frame.contentDocument;
       // (Chosen after a moment, as the user would: filling it in, the
       // field's focused again, which isn't offering it again.)
       await wait(1500);
       want = await fresh();
       [...menu.querySelectorAll('.item')].find((b) => b.textContent.includes('otp-user')).click();
       await until(() => title() === 'said:' + want, 5000).catch(() => expect(false, 'not filled: ' + title()));
       await wait(800);
       expect(!s.menu, 'offered again once filled: ' + s.menu?.kind);
       step = 'the right-click menu';
       window.synthesizeMouseEvent('contextmenu', ...at(tab, 66), { button: 2, clickCount: 1 });
       await until(() => s.menu?.kind === 'page');
       const item = await until(() => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')].find((b) => b.textContent.includes('Fill two-factor code') && b.textContent.includes('otp-user')));
       want = await fresh();
       item.click();
       await until(() => title() === 'named:' + want, 5000).catch(() => expect(false, 'not filled from the menu: ' + title()));
       step = 'a private tab';
       const privateTab = await codePage(Mosaic.sandboxes.create({ isPrivate: true }).userContextId);
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, ...at(privateTab, 20), { button: 0, clickCount: 1 });
       await wait(1500);
       expect(s.menu?.kind !== 'codes', 'offered in a private tab');
       expect(!Passwords.codesFor(Passwords.codeOrigin(privateTab.gtab.linkedBrowser.browsingContext)).length, 'a private tab’s page has codes');
       step = 'a new primary password';
       await Vault.changePassword('a long primary password for the checks', 'another long primary password for the checks');
       want = await fresh();
       expect((await Passwords.code(guid))?.code === want, 'lost with a new primary password');
       await Vault.changePassword('another long primary password for the checks', 'a long primary password for the checks');
       step = 'a backup restored';
       await Passwords.backUp(backup);
       expect(!(await Passwords.setCode(guid, null)), 'not taken off');
       expect(!(await Passwords.code(guid)), 'still there');
       const restored = await Passwords.restore(backup, 'a long primary password for the checks');
       expect(!restored.error, 'not restored: ' + restored.error);
       want = await fresh();
       expect((await Passwords.code(guid))?.code === want, 'not brought back from the backup');
       step = 'removed';
       await until(() => row()?.querySelector('[data-part="code"]'));
       [...row().querySelectorAll('.link')].find((b) => b.textContent === 'Remove').click();
       await answer('remove-code', 'Remove');
       await until(async () => !(await Passwords.list()).find((l) => l.guid === guid)?.code, 5000);
       expect(!Passwords.recordOf(guid).pbTotp, 'still in its record');
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       if (s.menu) s.closeMenu({ refocus: false });
       if (guid) await Passwords.remove(guid).catch(() => {});
       await IOUtils.remove(backup, { ignoreAbsent: true });
       s.askToClose(opened.filter((t) => s.tabs.has(t.id)));
     }`,
  ],
  [
    'audit fixes: a recovery key isn’t made without the primary password; a backup restored doesn’t put back a password changed since; a sandbox’s downloads aren’t kept for the next time, and any kept from before are dropped; Safe Browsing rebuilt keeps every list; an ended Tor tab’s requests go nowhere; tabs in a call, picture-in-picture or with unsaved work don’t rest',
    `const { Vault, VaultError } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { SafeBrowsing } = ChromeUtils.importESModule('chrome://mosaic/content/modules/SafeBrowsing.sys.mjs');
     const { Tor } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Tor.sys.mjs');
     const { DownloadIntegration } = ChromeUtils.importESModule('resource://gre/modules/DownloadIntegration.sys.mjs');
     const PRIMARY = 'a long primary password for the checks';
     let step = 'the vault';
     let guid = null;
     const backup = PathUtils.join(PathUtils.profileDir, 'audit-backup.vault');
     const dir = PathUtils.join(PathUtils.tempDir, 'audit-checks');
     const sb = SafeBrowsing.instance;
     const sbDir = sb.dir;
     try {
       ${READY_VAULT}
       await readyVault();
       step = 'a recovery key';
       const had = (await Vault.ways()).recovery;
       for (const wrong of ['', 'not the primary password']) {
         let refused = null;
         try {
           await Vault.makeRecoveryKey(wrong);
         } catch (error) {
           refused = error;
         }
         expect(refused instanceof VaultError, 'made with ' + JSON.stringify(wrong));
       }
       expect((await Vault.ways()).recovery === had, 'the recovery key changed');
       expect(await Vault.checkPassword(PRIMARY), 'the primary password no longer opens it');
       step = 'a backup restored';
       expect(!(await Passwords.add({ origin: 'https://restore-check.example', username: 'dana', password: 'Old-Password-11!' })), 'not added');
       guid = (await Passwords.list()).find((l) => l.username === 'dana' && /restore-check/.test(l.origin))?.guid;
       expect(guid, 'not listed');
       await Passwords.backUp(backup);
       await wait(20);
       expect(!(await Passwords.edit(guid, { username: 'dana', password: 'New-Password-22!' })), 'not changed');
       const restored = await Passwords.restore(backup, PRIMARY);
       expect(!restored.error, 'not restored: ' + restored.error);
       const [now] = await Services.logins.searchLoginsAsync({ guid, origin: 'https://restore-check.example' });
       expect(now?.password === 'New-Password-22!', 'the backup’s older password put back: ' + now?.password);
       step = 'downloads';
       const sandbox = Sandboxes.create({ isPrivate: true }).userContextId;
       try {
         const download = { source: { url: 'https://example.com/a', userContextId: sandbox }, stopped: false, hasPartialData: true };
         expect(!DownloadIntegration.shouldPersistDownload(download), 'a private tab’s download kept for the next time');
         expect(DownloadIntegration.shouldPersistDownload({ source: { url: 'https://example.com/a', userContextId: 0 }, stopped: false }), 'a normal download not kept');
       } finally {
         Sandboxes.endUnused();
       }
       await IOUtils.makeDirectory(dir, { ignoreExisting: true });
       const part = PathUtils.join(dir, 'gone.part');
       await IOUtils.writeUTF8(part, 'partial');
       const store = PathUtils.join(dir, 'downloads.json');
       await IOUtils.writeJSON(store, { list: [
         { source: { url: 'https://example.com/kept' }, target: { path: PathUtils.join(dir, 'kept') } },
         { source: { url: 'https://example.com/gone', userContextId: 987654 }, target: { path: PathUtils.join(dir, 'gone'), partFilePath: part } },
       ] });
       await Sandboxes.dropLeftOverDownloads(store);
       const left = (await IOUtils.readJSON(store)).list.map((d) => d.source.url);
       expect(left.length === 1 && left[0].endsWith('/kept'), 'left: ' + left.join(', '));
       expect(!(await IOUtils.exists(part)), 'its partial data left');
       step = 'Safe Browsing';
       await IOUtils.writeUTF8(PathUtils.join(dir, 'phishing-filter.txt'), '! Title: test\\nphish-check.example\\n');
       await IOUtils.writeUTF8(PathUtils.join(dir, 'urlhaus-filter-online.txt'), '! Title: test\\nmalware-check.example\\n');
       sb.dir = dir;
       await sb.rebuild();
       expect(sb.check('https://phish-check.example/') === 'phishing' && sb.check('https://malware-check.example/x') === 'malware', 'a list not read again: ' + sb.check('https://phish-check.example/') + ', ' + sb.check('https://malware-check.example/x'));
       step = 'Tor';
       const ended = 987653;
       Tor.ever.add(ended);
       const proxy = await new Promise((resolve) => Tor.applyFilter({ loadInfo: { originAttributes: { userContextId: ended } } }, null, { onProxyFilterResult: resolve }));
       expect(proxy?.host === '127.0.0.1' && proxy?.port === 9, 'an ended Tor tab’s request goes out: ' + (proxy && proxy.host + ':' + proxy.port));
       const plain = await new Promise((resolve) => Tor.applyFilter({ loadInfo: { originAttributes: { userContextId: 0 } } }, null, { onProxyFilterResult: resolve }));
       expect(plain === null, 'a normal request sent through Tor');
       Tor.ever.delete(ended);
       step = 'resting';
       const fake = (gtab) => ({ gtab: { linkedBrowser: {}, ...gtab } });
       expect(s.keptAwake(fake({ pictureinpicture: true })) && s.keptAwake(fake({ linkedBrowser: { hasBeforeUnload: true } })) && s.keptAwake(fake({ undiscardable: true })), 'one that mustn’t rest would');
       expect(!s.keptAwake(fake({})), 'an ordinary tab wouldn’t rest');
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       sb.dir = sbDir;
       await sb.rebuild().catch(() => {});
       if (guid) await Passwords.remove(guid).catch(() => {});
       await IOUtils.remove(backup, { ignoreAbsent: true });
       await IOUtils.remove(dir, { recursive: true, ignoreAbsent: true });
     }`,
  ],
  [
    'passwords: exporting to a CSV file asks for the primary password even unlocked (a wrong one told so); clearing deletes the vault, and the sites never to save for, once given the primary password and CLEAR',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     ${READY_VAULT}
     await readyVault();
     // (Its one password the only one: any an earlier check left, let go.)
     for (const left of await Passwords.list()) await Passwords.remove(left.guid);
     expect(!(await Passwords.add({ origin: 'example.com', username: 'carol', password: 'Export-Me-77!' })), 'not added');
     Passwords.setSavingFor('https://never.example.org', false);
     const csv = PathUtils.join(PathUtils.profileDir, 'exported.csv');
     const pick = s.pickFile;
     s.pickFile = async () => csv;
     const dialog = () => s.menuView.frame.contentDocument;
     const answer = async (about, values, label) => {
       await until(() => s.menu?.kind === 'ask' && s.menu.about === about);
       const inputs = [...dialog().querySelectorAll('.dialog-field input')];
       values.forEach((value, i) => (inputs[i].value = value));
       [...dialog().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     };
     try {
       const tab = s.focusedTab();
       const exporting = s.passwordsPageAct(tab, 'export');
       await answer('export', ['not it at all'], 'Export');
       await until(() => s.menu?.about === 'export' && /the primary password/.test(dialog().querySelector('.dialog-text').textContent));
       await answer('export', ['a long primary password for the checks'], 'Export');
       expect(/Exported 1 password/.test(await exporting), 'not exported');
       expect((await IOUtils.readUTF8(csv)).includes('Export-Me-77!'), 'not in the file');
       const clearing = s.passwordsPageAct(tab, 'clear');
       await answer('clear-passwords', ['a long primary password for the checks', 'nope'], 'Clear everything');
       await until(() => s.menu?.about === 'clear-passwords' && /Type CLEAR to clear/.test(dialog().querySelector('.dialog-text').textContent));
       await answer('clear-passwords', ['not it at all', 'clear'], 'Clear everything');
       await until(() => s.menu?.about === 'clear-passwords' && /the primary password/.test(dialog().querySelector('.dialog-text').textContent));
       expect((await Vault.status()) !== 'none', 'cleared with the wrong password');
       await answer('clear-passwords', ['a long primary password for the checks', 'clear'], 'Clear everything');
       expect((await clearing) === 'Your passwords data is cleared.', 'not cleared');
       expect((await Vault.status()) === 'none' && !(await IOUtils.exists(Vault.path)), 'the vault is left');
       expect(!(await IOUtils.exists(PathUtils.join(PathUtils.profileDir, 'sign-in-sites.json'))), 'the sites with sign-ins are left');
       expect(!Services.logins.getAllDisabledHosts().length, 'sites never to save for are left');
     } finally {
       s.pickFile = pick;
       await IOUtils.remove(csv, { ignoreAbsent: true });
     }`,
  ],
  [
    'cards: a page with a card form loaded, saving and filling cards on (Marionette has them off)',
    `Services.prefs.setBoolPref('extensions.formautofill.creditCards.enabled', true);
     Services.prefs.setBoolPref('extensions.formautofill.addresses.enabled', true);
     const tab = s.newTopTab();
     s.load(tab, '` +
      SIGN_IN +
      `/card');
     await until(() => s.urlOf(tab) === '` +
      SIGN_IN +
      `/card' && !tab.gtab.hasAttribute('busy'), 15000);
     await wait(500);`,
  ],
  [
    'cards: one paid with is offered for saving (our question), kept in the vault (its number sealed again, nothing readable in the file); filling it asks for the primary password again (a wrong one told so); locked, Firefox has none, but knows there are some',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { Autofill } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Autofill.sys.mjs');
     const { formAutofillStorage } = ChromeUtils.importESModule('resource://autofill/FormAutofillStorage.sys.mjs');
     const { FormAutofillCreditCardSection } = ChromeUtils.importESModule('resource://gre/modules/shared/FormAutofillSection.sys.mjs');
     const dialog = () => s.menuView.frame.contentDocument;
     const press = (label) => [...dialog().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'keep-card');
     expect(/ending in 4444/.test(dialog().querySelector('.dialog-text').textContent), 'asked: ' + dialog().querySelector('.dialog-text').textContent);
     press('Save');
     await until(async () => Vault.unlocked || (s.menu?.kind === 'ask' && s.menu.about === 'vault-create'));
     if (!Vault.unlocked) {
       const fields = [...dialog().querySelectorAll('.dialog-field input')];
       fields[0].value = 'a long primary password for the checks';
       fields[1].value = 'a long primary password for the checks';
       press('Create');
     }
     await until(async () => (await Autofill.list()).cards.length);
     const [card] = (await Autofill.list()).cards;
     expect(card.last4 === '4444' && card.name === 'Bob Jones', 'kept: ' + JSON.stringify(card));
     const raw = Autofill.cards._findByGUID(card.guid);
     expect(raw['cc-number-encrypted'].startsWith('pbv1:') && !/5555/.test(raw['cc-number']), 'its number: ' + raw['cc-number']);
     await wait(800);
     expect(!/5555|Bob Jones/.test(await IOUtils.readUTF8(Vault.path)), 'the vault file says it');
     // (As Firefox 160 fills it: prepareFillingProfile with the profile a page's process sent, its number taken
     // from the card kept under its guid, never from what was sent; audit S058.)
     Autofill.cardChecks.clear();
     const section = Object.create(FormAutofillCreditCardSection.prototype);
     const forged = { guid: 'not-a-card-of-ours', 'cc-number-encrypted': raw['cc-number-encrypted'] };
     await section.prepareFillingProfile(forged);
     expect(!forged['cc-number'], 'a card not kept under that id filled: ' + forged['cc-number']);
     const profile = { guid: card.guid, 'cc-number-encrypted': 'pbv1:forged' };
     const filling = section.prepareFillingProfile(profile).then(() => profile['cc-number']);
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'fill-card');
     dialog().querySelector('.dialog-field input').value = 'not it at all';
     press('Fill');
     await until(() => s.menu?.about === 'fill-card' && /the primary password/.test(dialog().querySelector('.dialog-text').textContent));
     dialog().querySelector('.dialog-field input').value = 'a long primary password for the checks';
     press('Fill');
     expect((await filling) === '5555555555554444', 'not filled');
     const backup = PathUtils.join(PathUtils.profileDir, 'cards-backup.vault');
     await Passwords.backUp(backup);
     await Autofill.remove('card', card.guid);
     expect(!(await Autofill.list()).cards.length, 'not removed');
     const restored = await Passwords.restore(backup, 'a long primary password for the checks');
     await IOUtils.remove(backup, { ignoreAbsent: true });
     expect(restored.cards === 1 && (await Autofill.list()).cards[0]?.last4 === '4444', 'the backup did not bring the card back: ' + JSON.stringify(restored));
     const back = Autofill.cards._findByGUID((await Autofill.list()).cards[0].guid);
     expect((await Vault.openText(back['cc-number-encrypted'].slice(5), 'card number')) === '5555555555554444', 'its number is not back');
     await Vault.lock();
     expect(!(await formAutofillStorage.creditCards.getAll()).length, 'locked, Firefox has it');
     expect((await formAutofillStorage.creditCards.getSavedFieldNames()).has('cc-number'), 'locked, what is saved is forgotten');
     s.askToClose([s.focusedTab()]);`,
    {
      content:
        "return (async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)); document.getElementById('ccname').focus(); await wait(1500); const values = { ccname: 'Bob Jones', ccnumber: '5555555555554444', ccmonth: '7', ccyear: '2031' }; for (const [id, value] of Object.entries(values)) { const el = document.getElementById(id); el.focus(); el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); await wait(100); } await wait(500); document.getElementById('f').requestSubmit(); })();",
    },
  ],
  [
    'the vault, hardened: a new primary password must be strong (a weak one refused, with why), and brings a new key (an old copy of the file with the old password opens none of the records now); its file names no record; unlocked, a password is kept encrypted in memory, and a wrong password is refused even then; set to always ask, it unlocks for one use and locks again at once; the storage check finds nothing wrong',
    `const { Vault, VaultError } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const PRIMARY = 'a long primary password for the checks';
     const dialog = () => s.menuView.frame.contentDocument;
     const press = (label) => [...dialog().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     const fill = (values) => [...dialog().querySelectorAll('.dialog-field input')].forEach((input, i) => (input.value = values[i] ?? ''));
     ${READY_VAULT}
     await readyVault();
     // (Something kept in it, for the old key to be tried on.)
     if (!Vault.ids().length) expect(!(await Passwords.add({ origin: 'https://hardened.example', username: 'hal', password: 'Kept-For-The-Key-9!' })), 'nothing to keep in it');
     await Vault.finishSaving();
     const tab = s.focusedTab();
     const before = JSON.parse(await IOUtils.readUTF8(Vault.path));
     expect(before.version === 3 && Object.keys(before.records).every((name) => /^[A-Za-z0-9_-]{43}$/.test(name)), 'the file names its records: ' + Object.keys(before.records).slice(0, 2).join(', '));
     const changing = s.passwordsPageAct(tab, 'change-password');
     await until(() => s.menu?.kind === 'ask' && s.menu.about === 'vault-change');
     fill([PRIMARY, 'Summer2024', 'Summer2024']);
     press('Change');
     await until(() => s.menu?.about === 'vault-change' && /Not strong enough/.test(dialog().querySelector('.dialog-text').textContent));
     fill([PRIMARY, 'velvet-Quasar-plinth-81', 'velvet-Quasar-plinth-81']);
     press('Change');
     expect(/is changed/.test(await changing), 'not changed');
     // (The old key, from the old copy of the file and the old password, opens none of the records now.)
     const after = JSON.parse(await IOUtils.readUTF8(Vault.path));
     expect(after.generation === before.generation + 1, 'the key did not change');
     const oldRaw = await Vault.unwrap(before.keys.password, await Vault.passwordKey(PRIMARY, before.kdf), 'key password');
     expect(oldRaw, 'the old copy does not open with the old password');
     const oldKey = await crypto.subtle.importKey('raw', oldRaw, 'AES-GCM', false, ['decrypt']);
     let opened = 0;
     for (const [name, sealed] of Object.entries(after.records)) if ((await Vault.open(oldKey, sealed, 'record ' + name)) !== null) opened++;
     expect(opened === 0 && Object.keys(after.records).length === Object.keys(before.records).length, 'the old key still opens ' + opened + ' of the records');
     let refused = false;
     try { await Vault.unlock('not it at all'); } catch (e) { refused = e instanceof VaultError; }
     expect(refused && Vault.unlocked, 'a wrong primary password while unlocked was not refused');
     await Vault.changePassword('velvet-Quasar-plinth-81', PRIMARY);
     expect((await Passwords.guard()) === null, 'the storage check found: ' + Passwords.broken);
     expect(!(await Passwords.add({ origin: 'example.org', username: 'dora', password: 'Sealed-In-Memory-5!' })), 'not added');
     await wait(300);
     const inMemory = JSON.stringify([...Vault.records.values()]) + JSON.stringify(Passwords.store._store.data);
     expect(inMemory.includes('example.org') && !/Sealed-In-Memory|dora/.test(inMemory), 'readable in memory');
     Passwords.setAlwaysAsk(true);
     try {
       await Vault.lock();
       // (One use: unlocked for a site's sign-ins, asked, then searched.)
       const searching = Passwords.using(async () => ((await Passwords.unlockFor('example.org')) ? Services.logins.searchLoginsAsync({ origin: 'https://example.org' }) : []));
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'vault-unlock');
       fill([PRIMARY]);
       press('Unlock');
       const [found] = await searching;
       expect(found?.password === 'Sealed-In-Memory-5!', 'not found');
       await until(() => !Vault.unlocked, 4000);
     } finally {
       Passwords.setAlwaysAsk(false);
     }`,
  ],
  [
    'the recovery key: made on the Passwords page given the primary password (a wrong one told so), shown once and nowhere in the file; locked, it unlocks the vault however it’s typed (a wrong one, and what isn’t one, told so), and then sets a new primary password, with which the old one stops working, and the key goes on',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const PRIMARY = 'a long primary password for the checks';
     const NEXT = 'velvet-Quasar-plinth-81';
     const SITE = 'https://recovery.example';
     const dialog = () => s.menuView.frame.contentDocument;
     const press = (label) => [...dialog().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     const fill = (values) => [...dialog().querySelectorAll('.dialog-field input')].forEach((input, i) => (input.value = values[i] ?? ''));
     const asked = (about) => until(() => s.menu?.kind === 'ask' && s.menu.about === about);
     const told = (about, said) => until(() => s.menu?.about === about && dialog().querySelector('.dialog-text')?.textContent.includes(said));
     const refusal = (doing) => doing.then(() => '', (e) => e.message);
     const kept = async () => (await Services.logins.searchLoginsAsync({ origin: SITE }))[0]?.password;
     ${READY_VAULT}
     await readyVault();
     expect(!(await Vault.ways()).recovery, 'it has a recovery key already (the checks before)');
     expect(!(await Passwords.add({ origin: SITE, username: 'rita', password: 'Kept-Through-It-7!' })), 'no sign-in to keep');
     const tidy = async () => {
       if (s.menu) s.closeMenu();
       if (!Vault.unlocked) await Vault.unlock(PRIMARY).catch(() => Vault.unlock(NEXT));
       if (!(await Vault.checkPassword(PRIMARY))) await Vault.changePassword(NEXT, PRIMARY);
       if ((await Vault.ways()).recovery) await Vault.removeRecoveryKey(PRIMARY);
       Vault.recoveryDropped = false;
       for (const login of await Services.logins.searchLoginsAsync({ origin: SITE })) await Services.logins.removeLoginAsync(login);
     };
     let tab = null;
     try {
       s.openPasswordsPage('', 'settings');
       tab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/passwords.html') && t.page?.window.document.readyState === 'complete'));
       const doc = tab.page.window.document;
       const button = (label) => [...doc.querySelectorAll('#settings-cards button')].find((b) => b.textContent === label);
       (await until(() => button('Make one'))).click();
       await asked('recovery-new');
       fill(['not it at all']);
       press('Make one');
       await told('recovery-new', 'the primary password');
       expect(!(await Vault.ways()).recovery, 'made with a wrong primary password');
       fill([PRIMARY]);
       press('Make one');
       const code = (await until(() => doc.querySelector('.shown-once .code'))).textContent;
       expect(/^([A-Z2-9]{4}-){7}[A-Z2-9]{4}$/.test(code), 'not eight groups of four: ' + code.length + ' characters');
       expect((await Vault.ways()).recovery, 'shown, but the vault has none');
       const file = await IOUtils.readUTF8(Vault.path);
       expect(!file.includes(code) && !file.includes(code.replaceAll('-', '')), 'the key is in the file');
       button('Done').click();
       await until(() => !doc.querySelector('.shown-once') && button('Make a new one'));
       expect(!doc.body.textContent.includes(code), 'still shown, once done with');

       // Locked: the page offers it.
       await Vault.lock();
       doc.defaultView.location.hash = '';
       const use = await until(() => !doc.getElementById('locked').hidden && !doc.getElementById('use-recovery').hidden && doc.getElementById('use-recovery'));
       use.click();
       await asked('vault-recovery');
       press('Unlock');
       await told('vault-recovery', 'Type your recovery key');
       fill(['not a key, with 0 and 1 in it']);
       press('Unlock');
       await told('vault-recovery', 'a recovery key');
       fill(['ABCD-'.repeat(7) + 'ABCD']);
       press('Unlock');
       await told('vault-recovery', 'the recovery key');
       expect(!Vault.unlocked, 'unlocked with a wrong key');
       fill(['  ' + code.toLowerCase().replaceAll('-', ' ') + ' ']);
       press('Unlock');
       await asked('vault-reset');
       expect(Vault.unlocked && (await kept()) === 'Kept-Through-It-7!', 'unlocked, but without what it kept');
       press('Not now');
       await until(() => !s.menu);
       expect(await Vault.checkPassword(PRIMARY), 'the primary password changed, not asked to');

       // Once more, with a new primary password.
       await Vault.lock();
       const unlocking = s.passwordsPageAct(tab, 'recovery');
       await asked('vault-recovery');
       fill([code]);
       press('Unlock');
       await asked('vault-reset');
       fill(['Summer2024', 'Summer2024']);
       press('Set it');
       await told('vault-reset', 'Not strong enough');
       fill([NEXT, NEXT]);
       press('Set it');
       expect((await unlocking) === true, 'not unlocked');
       expect(!(await Vault.checkPassword(PRIMARY)) && (await Vault.checkPassword(NEXT)), 'the new primary password isn’t the one now');
       await Vault.lock();
       expect((await refusal(Vault.unlock(PRIMARY))) && !Vault.unlocked, 'the forgotten password still unlocks it');
       await Vault.unlockWithRecoveryKey(code);
       expect(Vault.unlocked && (await kept()) === 'Kept-Through-It-7!', 'the recovery key stopped working, or what was kept is gone');
     } finally {
       await tidy();
       if (tab) s.askToClose([tab]);
     }`,
  ],
  [
    'the recovery key, replaced, removed or dropped: a new one brings a new vault key, and the old one opens nothing kept since; removed, none unlocks it and the page doesn’t offer to; a new primary password stops it, and the Passwords page says so; unlocked, a wrong one is refused all the same',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const PRIMARY = 'a long primary password for the checks';
     const NEXT = 'velvet-Quasar-plinth-81';
     const SITE = 'https://recovery.example';
     const dialog = () => s.menuView.frame.contentDocument;
     const press = (label) => [...dialog().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
     const fill = (values) => [...dialog().querySelectorAll('.dialog-field input')].forEach((input, i) => (input.value = values[i] ?? ''));
     const asked = (about) => until(() => s.menu?.kind === 'ask' && s.menu.about === about);
     const told = (about, said) => until(() => s.menu?.about === about && dialog().querySelector('.dialog-text')?.textContent.includes(said));
     const refusal = (doing) => doing.then(() => '', (e) => e.message);
     const kept = async () => (await Services.logins.searchLoginsAsync({ origin: SITE }))[0]?.password;
     ${READY_VAULT}
     await readyVault();
     expect(Vault.unlocked && !(await Vault.ways()).recovery, 'no vault, or it has a recovery key already (the checks before)');
     expect(!(await Passwords.add({ origin: SITE, username: 'rita', password: 'Kept-Through-It-7!' })), 'no sign-in to keep');
     const tidy = async () => {
       if (s.menu) s.closeMenu();
       if (!Vault.unlocked) await Vault.unlock(PRIMARY).catch(() => Vault.unlock(NEXT));
       if (!(await Vault.checkPassword(PRIMARY))) await Vault.changePassword(NEXT, PRIMARY);
       if ((await Vault.ways()).recovery) await Vault.removeRecoveryKey(PRIMARY);
       Vault.recoveryDropped = false;
       for (const login of await Services.logins.searchLoginsAsync({ origin: SITE })) await Services.logins.removeLoginAsync(login);
     };
     try {
       const first = await Vault.makeRecoveryKey(PRIMARY);
       const old = JSON.parse(await IOUtils.readUTF8(Vault.path));
       const wrong = 'ABCD-'.repeat(7) + 'ABCD';
       expect((await refusal(Vault.unlockWithRecoveryKey(wrong))).includes('the recovery key') && Vault.unlocked, 'unlocked, a wrong one isn’t refused');
       expect((await refusal(Vault.unlockWithRecoveryKey(first))) === '', 'unlocked, the right one is refused');

       const second = await Vault.makeRecoveryKey(PRIMARY);
       const now = JSON.parse(await IOUtils.readUTF8(Vault.path));
       expect(second !== first && now.generation === old.generation + 1, 'the same key, or the vault’s not changed');
       await Vault.lock();
       expect((await refusal(Vault.unlockWithRecoveryKey(first))) && !Vault.unlocked, 'the one replaced still unlocks it');
       // (The old key, from an old copy of the file: what it opens there is
       // what was kept then, and none of what's kept now.)
       const raw = await Vault.unwrap(old.keys.recovery, await Vault.recoveryKey(first, old.keys.recovery.salt), 'key recovery');
       expect(raw, 'the old copy doesn’t open with the key it was made with');
       const key = await crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);
       const opens = async (file) => {
         let count = 0;
         for (const [name, sealed] of Object.entries(file.records)) if ((await Vault.open(key, sealed, 'record ' + name)) !== null) count++;
         return count;
       };
       expect((await opens(now)) === 0, 'the old key opens what’s kept now');
       expect((await opens(old)) === Object.keys(old.records).length, 'the old key doesn’t open its own copy');
       await Vault.unlockWithRecoveryKey(second);
       expect((await kept()) === 'Kept-Through-It-7!', 'what was kept is gone');

       expect((await refusal(Vault.removeRecoveryKey(NEXT))) && (await Vault.ways()).recovery, 'removed with a wrong primary password');
       await Vault.removeRecoveryKey(PRIMARY);
       expect(!(await Vault.ways()).recovery && !Vault.recoveryDropped, 'not removed, or said to be lost');
       await Vault.lock();
       expect((await refusal(Vault.unlockWithRecoveryKey(second))).includes('no recovery key') && !Vault.unlocked, 'the one removed still unlocks it');
       expect((await refusal(Vault.resetPassword(NEXT, second))).includes('no recovery key'), 'the one removed still sets a password');

       await Vault.unlock(PRIMARY);
       const third = await Vault.makeRecoveryKey(PRIMARY);
       await Vault.changePassword(PRIMARY, NEXT);
       expect(!(await Vault.ways()).recovery && Vault.recoveryDropped, 'a new primary password left it, or didn’t say');
       await Vault.lock();
       expect((await refusal(Vault.unlockWithRecoveryKey(third))) && !Vault.unlocked, 'it still unlocks it');
       await Vault.unlock(NEXT);
       s.openPasswordsPage('', 'settings');
       const tab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/passwords.html') && t.page?.window.document.readyState === 'complete'));
       await until(() => tab.page.window.document.getElementById('settings-cards').textContent.includes('the recovery key you had no longer works'));
       s.askToClose([tab]);
     } finally {
       await tidy();
     }`,
  ],
  [
    'the vault locks by itself: after 5 minutes of the computer idle and 15 of the browser unused, unless set otherwise; the times chosen on the Passwords page are taken up at once; “never” is never; a time that makes no sense is none',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const PRIMARY = 'a long primary password for the checks';
     const SETTINGS = ['passwords.autoLock', 'passwords.browserLock'];
     const store = Store.instance;
     const was = SETTINGS.map((name) => store.getSetting(name, undefined));
     const unlocked = async () => {
       if (!Vault.unlocked) await Vault.unlock(PRIMARY);
       return Vault.unlocked;
     };
     // (The browser unused for that many minutes, as the vault sees it: it looks every few seconds.)
     const unusedFor = (minutes) => (Vault.lastUsed = Date.now() - minutes * 60 * 1000 - 1000);
     ${READY_VAULT}
     await readyVault();
     let tab = null;
     try {
       for (const name of SETTINGS) store.setSetting(name, undefined);
       expect(Vault.autoLockMinutes() === 5 && Vault.browserLockMinutes() === 15, 'unless set: ' + Vault.autoLockMinutes() + ', ' + Vault.browserLockMinutes());
       // (The computer may really be idle, as one of GitHub's is: 4 hours is more
       // than it'll have been, so it's only this that says so.)
       Vault.setAutoLockMinutes(240);
       await unlocked();
       s.openPasswordsPage('', 'settings');
       tab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/passwords.html') && t.page?.window.document.readyState === 'complete'));
       const choose = async (label, minutes) => {
         const doc = tab.page.window.document;
         const select = await until(() => [...doc.querySelectorAll('#settings-cards select')].find((one) => one.getAttribute('aria-label') === label));
         expect([...select.options].some((o) => o.value === String(minutes)), label + ': no choice of ' + minutes);
         select.value = String(minutes);
         select.dispatchEvent(new doc.defaultView.Event('change'));
       };
       const IDLE = 'Lock when the computer\\'s idle for';
       const UNUSED = 'Lock when you haven\\'t used the browser for';

       // The computer idle: Firefox's idle service asked for that long, and
       // the vault locked as it says so.
       await choose(IDLE, 0);
       await until(() => Vault.autoLockMinutes() === 0 && !Vault.idle);
       expect(Vault.unlocked, 'locked, set never to');
       await choose(IDLE, 240);
       await until(() => Vault.autoLockMinutes() === 240 && Vault.idle?.seconds === 240 * 60);
       Vault.idle.observe(null, 'active', '');
       await wait(100);
       expect(Vault.unlocked, 'locked as the computer was used again');
       Vault.idle.observe(null, 'idle', '');
       await until(() => !Vault.unlocked);
       expect(!Vault.idle && !Vault.lockedTimer, 'still watching, once locked');
       await unlocked();
       expect(Vault.idle?.seconds === 240 * 60, 'unlocked again, not watching for that long: ' + Vault.idle?.seconds);

       // The browser unused.
       await choose(UNUSED, 5);
       await until(() => Vault.browserLockMinutes() === 5);
       unusedFor(4);
       await wait(3500);
       expect(Vault.unlocked, 'locked after 4 minutes, set to 5');
       unusedFor(5);
       await until(() => !Vault.unlocked, 8000);
       await unlocked();
       await choose(UNUSED, 0);
       await until(() => Vault.browserLockMinutes() === 0);
       unusedFor(600);
       await wait(3500);
       expect(Vault.unlocked, 'locked, set never to');

       for (const [given, taken] of [[-3, 0], [2.6, 3], ['soon', 0], ['7', 7]]) {
         Vault.setAutoLockMinutes(given);
         Vault.setBrowserLockMinutes(given);
         expect(Vault.autoLockMinutes() === taken && Vault.browserLockMinutes() === taken, given + ' taken as ' + Vault.autoLockMinutes() + ', ' + Vault.browserLockMinutes());
       }
     } finally {
       SETTINGS.forEach((name, i) => store.setSetting(name, was[i]));
       await unlocked();
       Vault.watchForLocking();
       if (tab) s.askToClose([tab]);
     }`,
  ],
  [
    'private tabs keep nothing typed in them: a sign-in page open in one',
    `const url = '` +
      SIGN_IN +
      `/login?private-save';
     const tab = s.openPrivately(url, {});
     await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
     await until(() => s.focusedTab() === tab, 5000);
     await wait(500);`,
  ],
  [
    'private tabs keep nothing typed in them: a sign-in submitted there isn’t offered for saving',
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const tab = s.focusedTab();
     await until(() => /[/]done/.test(s.urlOf(tab)), 10000).catch(() => expect(false, 'not submitted: ' + s.urlOf(tab)));
     await wait(2500);
     expect(Sandboxes.isPrivate(tab.gtab.userContextId), 'not a private tab');
     expect(s.menu?.kind !== 'login', 'offered for saving from a private tab: ' + s.menu?.ask);
     s.askToClose([tab]);`,
    {
      content:
        "document.getElementById('user').value = 'zoe'; document.getElementById('pass').value = 'Private-Only-42!'; document.getElementById('f').requestSubmit();",
    },
  ],
  [
    'private tabs keep nothing typed in them: a checkout open in one',
    `const url = '` +
      SIGN_IN +
      `/card?private-save';
     const tab = s.openPrivately(url, {});
     await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
     await until(() => s.focusedTab() === tab, 5000);
     await wait(500);`,
  ],
  [
    'private tabs keep nothing typed in them: a card paid with there isn’t offered for saving',
    `const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const tab = s.focusedTab();
     await until(() => /[/]done/.test(s.urlOf(tab)), 15000).catch(() => expect(false, 'not paid: ' + s.urlOf(tab)));
     await wait(3000);
     expect(Sandboxes.isPrivate(tab.gtab.userContextId), 'not a private tab');
     expect(!(s.menu?.kind === 'ask' && s.menu.about === 'keep-card'), 'offered for saving from a private tab');
     s.askToClose([tab]);`,
    {
      content:
        "return (async () => { const wait = (ms) => new Promise((r) => setTimeout(r, ms)); document.getElementById('ccname').focus(); await wait(1500); const values = { ccname: 'Cara Diaz', ccnumber: '4111111111111111', ccmonth: '9', ccyear: '2032' }; for (const [id, value] of Object.entries(values)) { const el = document.getElementById(id); el.focus(); el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); await wait(100); } await wait(500); document.getElementById('f').requestSubmit(); })();",
    },
  ],
  [
    'passwords: no Firefox Relay offer (it needs a Firefox account and Mozilla’s servers); a copied username is still on the clipboard',
    `const { FirefoxRelay } = ChromeUtils.importESModule('resource://gre/modules/FirefoxRelay.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     expect(Services.prefs.getStringPref('signon.firefoxRelay.feature', 'x') === '', 'Relay is set: ' + Services.prefs.getStringPref('signon.firefoxRelay.feature', 'x'));
     expect(!FirefoxRelay.isAvailable, 'Relay is available');
     // (A sign-in of its own, in a vault unlocked for it: as the vault was after.)
     const PW = 'a long primary password for the checks';
     const made = (await Vault.status()) === 'none';
     const wasLocked = !made && !Vault.unlocked;
     if (made) await Passwords.createVault(PW);
     if (!Vault.unlocked) await Vault.unlock(PW);
     let guid = null;
     try {
       expect(!(await Passwords.add({ origin: 'relay-check.example', username: 'relay-user', password: 'Relay-Check-77!' })), 'not added');
       guid = (await Passwords.list()).find((l) => l.username === 'relay-user')?.guid;
       expect(guid, 'not listed');
       await Passwords.copy(guid, 'username');
       const t = Cc['@mozilla.org/widget/transferable;1'].createInstance(Ci.nsITransferable);
       t.init(null);
       t.addDataFlavor('text/plain');
       Services.clipboard.getData(t, Ci.nsIClipboard.kGlobalClipboard, null);
       const data = {};
       t.getTransferData('text/plain', data);
       expect(data.value?.QueryInterface(Ci.nsISupportsString).data === 'relay-user', 'the username isn’t on the clipboard');
     } finally {
       if (!Vault.unlocked) await Vault.unlock(PW).catch(() => {});
       if (guid) await Passwords.remove(guid).catch(() => {});
       if (made) await Passwords.clearAll();
       else if (wasLocked) await Vault.lock();
     }`,
  ],
  [
    'audit 2026-11-11, passwords (S046, S054, S052, S053): an unlock joining one under way makes its own check, and the primary password’s reset checks the recovery key; a private tab is handed no sign-ins nor asked to save one by Firefox’s other ways; a sandboxed page or pdf.js has no site’s sign-ins or codes; a code of another origin says whose it is, and page-made menus wait before they take a key',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { LoginManagerParent } = ChromeUtils.importESModule('resource://gre/modules/LoginManagerParent.sys.mjs');
     const { LoginManagerAuthPrompter } = ChromeUtils.importESModule('resource://gre/modules/LoginManagerAuthPrompter.sys.mjs');
     // S046: as Vault's own unlocking does, on a stand-in.
     // (Another's unlocking under way, ending in a while: unlocked, or not.)
     const stand = (ok) => {
       const v = Object.assign(Object.create(Vault), { key: null, unlocking: null });
       v.unlocking = (async () => {
         await wait(50);
         if (!ok) throw new Error('failed');
         v.key = 'open';
       })().finally(() => {
         v.unlocking = null;
       });
       v.unlocking.catch(() => {});
       return v;
     };
     let opened = false;
     let v = stand(true);
     const joined = await v.opening(async () => { opened = true; }, async () => { throw new Error('wrong one'); }).then(() => 'unlocked', (e) => e.message);
     expect(joined === 'wrong one' && !opened, 'a wrong password joining another’s unlocking was let through: ' + joined);
     v = stand(true);
     expect((await v.opening(async () => {}, null).then(() => 'unlocked', (e) => e.message)) === 'unlocked', 'Windows Hello joining another’s unlocking refused');
     v = stand(false);
     await v.opening(async () => { opened = true; v.key = 'open'; }, async () => { throw new Error('checked instead'); }).catch(() => {});
     expect(opened, 'one that failed: the next didn’t unlock in its own turn');
     let rotated = false;
     v = Object.assign(Object.create(Vault), { read: async () => ({ keys: { recovery: { salt: 'salt' } } }), recoveryKey: async () => 'key', unwrap: async () => null, rotateKey: async () => { rotated = true; } });
     const reset = await v.resetPassword('next one', 'WRONG-CODE').then(() => 'reset', (e) => e.message);
     expect(reset !== 'reset' && !rotated, 'reset with a wrong recovery key: ' + reset);
     v.unwrap = async () => new Uint8Array(32);
     await v.resetPassword('next one', 'RIGHT-CODE');
     expect(rotated, 'not reset with the right one');
     // S054: Firefox's other ways, for a private tab's page.
     const privateContext = { usePrivateBrowsing: true, originAttributes: { privateBrowsingId: 1 } };
     const parent = Object.create(LoginManagerParent.prototype);
     Object.defineProperty(parent, 'browsingContext', { value: privateContext });
     expect(JSON.stringify(await parent.doAutocompleteSearch('https://example.com', {})) === '{"logins":[]}', 'sign-ins listed for a private tab asking straight');
     expect((await parent.showDoorhanger({ browsingContext: privateContext }, 'https://example.com', {})) === undefined, 'a save question for a private tab');
     expect((await parent._onPasswordEditedOrGenerated({ browsingContext: privateContext }, 'https://example.com', {})) === undefined, 'a password edited in a private tab taken');
     expect(Passwords.patched.auth === LoginManagerAuthPrompter.prototype.promptAuthInternal && Passwords.patched.search === LoginManagerParent.prototype.doAutocompleteSearch && Passwords.patched.doorhanger === LoginManagerParent.prototype.showDoorhanger && Passwords.patched.edited === LoginManagerParent.prototype._onPasswordEditedOrGenerated, 'not in Firefox’s place');
     // S052: whose sign-ins and codes a page has: its principal's.
     const page = (principal, url) => ({ originAttributes: {}, currentWindowGlobal: { documentPrincipal: principal, documentURI: Services.io.newURI(url) } });
     const site = Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI('https://victim.example/'), {});
     expect(Passwords.codeOrigin(page(site, 'https://victim.example/')) === 'https://victim.example', 'a site’s own page: ' + Passwords.codeOrigin(page(site, 'https://victim.example/')));
     const sandboxed = Services.scriptSecurityManager.createNullPrincipal({});
     expect(Passwords.codeOrigin(page(sandboxed, 'https://victim.example/')) === null && Passwords.signInOrigin(page(sandboxed, 'https://victim.example/')) === '', 'a sandboxed page given the site’s');
     const pdf = Services.scriptSecurityManager.createContentPrincipal(Services.io.newURI('resource://pdf.js/web/viewer.html'), {});
     expect(Passwords.codeOrigin(page(pdf, 'https://victim.example/a.pdf')) === null, 'pdf.js given the site’s');
     // S053: a code of another origin of the site, said whose it is.
     const unlockedWas = Object.getOwnPropertyDescriptor(Vault, 'unlocked');
     const storeWas = Passwords.store;
     try {
       Object.defineProperty(Vault, 'unlocked', { get: () => true, configurable: true });
       Passwords.store = { _store: { data: { logins: [
         { guid: 'own', hostname: 'https://example.com', pbTotp: 'x', timeLastUsed: 2 },
         { guid: 'theirs', hostname: 'https://other.example.com', pbTotp: 'x', timeLastUsed: 1 },
       ] } } };
       const codes = Passwords.codesFor('https://example.com');
       const own = codes.find((c) => c.guid === 'own');
       const theirs = codes.find((c) => c.guid === 'theirs');
       expect(own && own.host === '' && theirs && theirs.host === 'other.example.com', 'whose code: ' + JSON.stringify(codes));
     } finally {
       Object.defineProperty(Vault, 'unlocked', unlockedWas);
       Passwords.store = storeWas;
     }`,
  ],
  [
    'audit 2026-11-11, unconfirmed lows, passwords (S094, S049, S057, S050, S232): a code filled only into the page it was asked for; Windows Hello turned on only given the primary password; another subdomain’s sign-in says whose; Firefox’s stores moved in once; the unlock in the sign-ins menu not drawn under the page’s field',
    `const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     // S094: the page changed while it was unlocked: not filled.
     let sent = null;
     const before = { isClosed: false, getActor: () => ({ sendAsyncMessage: (name, data) => (sent = data) }) };
     const after = { isClosed: false, getActor: () => ({ sendAsyncMessage: () => (sent = 'into another page') }) };
     const context = { currentWindowGlobal: before };
     const filler = Object.assign(Object.create(Passwords), {
       codeOrigin: () => 'https://code-check.example',
       using: (fn) => fn(),
       unlockFor: async () => { context.currentWindowGlobal = after; return true; },
       codesFor: () => [{ guid: 'g' }],
       code: async () => ({ code: '123456' }),
     });
     expect((await filler.fillCode(context, 'field', 'g')) === false && sent === null, 'a code filled into another page: ' + JSON.stringify(sent));
     context.currentWindowGlobal = before;
     filler.unlockFor = async () => true;
     expect((await filler.fillCode(context, 'field', 'g')) === true && sent?.code === '123456', 'not filled into its own page');
     // S049
     const hello = Object.assign(Object.create(Vault), { checkPassword: async () => false });
     const refused = await hello.setWindowsUnlock(true, null, '', 'not it').then(() => 'set up', (e) => e.message);
     expect(refused === L10n.t('passwords-wrong-primary'), 'Windows Hello turned on without the primary password: ' + refused);
     // S057
     const lister = Object.assign(Object.create(Passwords), {
       signInOrigin: () => 'https://a.example',
       loginsFor: async () => [{ guid: 'other', username: 'o', origin: 'https://b.a.example' }, { guid: 'own', username: 'm', origin: 'https://a.example' }],
     });
     const listed = await lister.signInsFor({});
     expect(listed[0].guid === 'own' && listed[0].host === '' && listed[1].host === 'b.a.example', 'whose sign-in: ' + JSON.stringify(listed));
     // S050
     const prefs = ['mosaic.passwords.movedFromFirefox', 'mosaic.passwords.notMoved'];
     const kept = prefs.map((p) => (Services.prefs.prefHasUserValue(p) ? Services.prefs.getPrefType(p) === Ci.nsIPrefBranch.PREF_BOOL ? Services.prefs.getBoolPref(p) : Services.prefs.getIntPref(p) : null));
     try {
       // (By the vault's own note of it now, whatever the prefs say after: taken from them once, for a vault with no note. Locked, nothing's moved.)
       const noted = (note, files = null) => Object.assign(Object.create(Passwords), { movedIn: Passwords.movedIn, stampOf: async () => files });
       const vaultGet = Vault.get;
       const unlocked = Object.getOwnPropertyDescriptor(Vault, 'unlocked');
       let note = null;
       try {
         Object.defineProperty(Vault, 'unlocked', { configurable: true, get: () => true });
         Vault.get = (id) => (id === 'moved-in' ? note : vaultGet.call(Vault, id));
         note = { logins: true, left: null };
         Services.prefs.clearUserPref(prefs[0]);
         expect((await noted().mayMoveFromFirefox()) === false, 'Firefox’s stores taken in again once moved, the pref set back');
         note = { logins: true, left: { 'logins.json': [1, 2], 'logins.db': null } };
         expect((await noted(null, [1, 2]).mayMoveFromFirefox()) === false && (await Object.assign(noted(), { stampOf: async (name) => (name === 'logins.json' ? [1, 2] : null) }).mayMoveFromFirefox()) === true, 'those that couldn’t be moved not tried again as their files were left, or tried with other files');
         note = { logins: false, left: null };
         expect((await noted().mayMoveFromFirefox()) === true, 'not moved the first time');
       } finally {
         Vault.get = vaultGet;
         if (unlocked) Object.defineProperty(Vault, 'unlocked', unlocked);
         else delete Vault.unlocked;
       }
     } finally {
       prefs.forEach((p, i) => {
         if (kept[i] === null) Services.prefs.clearUserPref(p);
         else if (typeof kept[i] === 'boolean') Services.prefs.setBoolPref(p, kept[i]);
         else Services.prefs.setIntPref(p, kept[i]);
       });
     }
     // S232
     let model = null;
     const open = s.openMenu;
     try {
       s.openMenu = (menu, m) => { model = m; return true; };
       await s.unlockInSignInsMenu({ site: 'example.com', point: { x: 10, y: 10 } });
     } finally {
       s.openMenu = open;
     }
     expect(model?.dialog && !model.dialog.anchored, 'the unlock drawn under the page’s field: ' + JSON.stringify(model?.dialog?.anchored));`,
  ],
  [
    'audit 2026-11-13, the rest: a page has the editing keys first (Ctrl+B, Ctrl+K, Ctrl+U), the browser the ones for getting away; a vault that can’t be written says so till it is; what’s moved in from Firefox is noted in the vault, whatever a pref says after; a .torrent file’s trackers and web seeds on this network are left out; shortcuts read from the store are web addresses only; Firefox’s own passwords page is ours however it’s come to',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { Torrents } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Torrents.sys.mjs');
     const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     // Keys: reserved, the browser's before the page's; the rest, the page's first.
     const keys = (command) => [...document.querySelectorAll('#pb-keys key')].filter((k) => k.dataset.command === command);
     const reserved = (command) => keys(command).length > 0 && keys(command).every((k) => k.getAttribute('reserved') === 'true');
     const pages = (command) => keys(command).length > 0 && keys(command).every((k) => !k.hasAttribute('reserved'));
     for (const command of ['new-tab', 'close-tab', 'reopen-closed-tab', 'next-tab', 'previous-tab', 'new-window', 'quit', 'split-right', 'close-pane']) expect(reserved(command), command + '’s keys aren’t the browser’s first');
     for (const command of ['toggle-sidebar', 'view-source', 'bookmark-page', 'history', 'downloads', 'find', 'print', 'reload', 'zoom-in']) expect(pages(command), command + '’s keys aren’t the page’s first');
     // (The address bar's: Ctrl+L and Alt+D the page's first; F6 the browser's, or Firefox moves the keyboard between frames with it.)
     const address = keys('focus-address').map((k) => [k.getAttribute('keycode') || k.getAttribute('key'), k.getAttribute('reserved') === 'true']);
     expect(address.length === 3 && address.every(([key, r]) => r === (key === 'VK_F6')), 'the address bar’s keys: ' + JSON.stringify(address));
     const palette = keys('command-palette').map((k) => [k.getAttribute('modifiers'), k.getAttribute('reserved') === 'true']);
     expect(palette.length === 2 && palette.some(([m, r]) => /shift/.test(m) && r) && palette.some(([m, r]) => !/shift/.test(m) && !r), 'the palette’s keys: ' + JSON.stringify(palette));
     // The vault: a write that fails is said, till one doesn't; what's moved in is its own note.
     const PW = 'a long primary password for the checks';
     const made = (await Vault.status()) === 'none';
     const wasLocked = !made && !Vault.unlocked;
     if (made) await Passwords.createVault(PW);
     if (!Vault.unlocked) await Vault.unlock(PW);
     const write = Vault.write;
     const MOVED = 'mosaic.passwords.movedFromFirefox';
     const movedWas = Services.prefs.getBoolPref(MOVED, false);
     try {
       Vault.write = async () => { throw new Error('smoke: not written'); };
       Vault.put('smoke:not-written', { a: 1 });
       await Vault.save().catch(() => {});
       expect(Vault.notWritten && (await Passwords.state()).notWritten, 'a write that failed isn’t said');
       Vault.write = write;
       Vault.put('smoke:not-written', null);
       await Vault.save();
       expect(!Vault.notWritten && !(await Passwords.state()).notWritten, 'said still, once written');
       expect(Passwords.movedIn('logins') || (await Passwords.moveFromFirefox(), Passwords.movedIn('logins')), 'what’s moved in isn’t noted in the vault');
       Services.prefs.setBoolPref(MOVED, false);
       expect((await Passwords.mayMoveFromFirefox()) === false, 'a pref set back has Firefox’s stores moved in again');
     } finally {
       Vault.write = write;
       Services.prefs.setBoolPref(MOVED, movedWas);
       if (made) await Passwords.clearAll();
       else if (wasLocked) await Vault.lock();
     }
     // A .torrent file: its trackers and web seeds here or on this network left out, the rest byte for byte.
     const bytes = (text) => new TextEncoder().encode(text);
     const b = (text) => text.length + ':' + text;
     const info = 'd' + b('name') + b('x') + b('piece length') + 'i16384e' + 'e';
     const file = 'd' + b('announce') + b('http://192.168.1.1/announce') + b('announce-list') + 'll' + b('http://192.168.1.1/announce') + 'el' + b('udp://10.0.0.7:6969/announce') + b('https://93.184.216.34/announce') + 'ee' + b('info') + info + b('url-list') + 'l' + b('http://127.0.0.1:8080/seed/') + 'e' + 'e';
     const localSeeds = Torrents.instance.localSeedsAllowed;
     Torrents.instance.localSeedsAllowed = false;
     const out = new TextDecoder().decode(await Torrents.instance.publicOnlyFile(bytes(file)));
     expect(!/192[.]168|10[.]0[.]0[.]7|127[.]0[.]0[.]1/.test(out) && out.includes(b('https://93.184.216.34/announce')) && out.includes(b('info') + info) && !out.includes('url-list') && out.startsWith('d') && out.endsWith('e'), 'a .torrent file’s own trackers: ' + out);
     const plain = 'd' + b('announce') + b('https://93.184.216.34/announce') + b('info') + info + 'e';
     const same = bytes(plain);
     expect((await Torrents.instance.publicOnlyFile(same)) === same, 'a .torrent file with nothing to leave out, written anew');
     Torrents.instance.localSeedsAllowed = localSeeds;
     // The new tab page's shortcuts, as the store has them: web addresses only.
     const store = s.store;
     const kept = store.getSetting('home.shortcuts', []);
     const tab = s.newTopTab({ userContextId: 0 });
     try {
       store.setSetting('home.shortcuts', [null, { id: 'a', url: 'file:///C:/Windows/win.ini' }, { id: 'b', url: 'https://example.com/' }, 7]);
       const read = Mosaic.home.shortcuts();
       expect(read.length === 1 && read[0].id === 'b', 'shortcuts read as written: ' + JSON.stringify(read));
       // Firefox's own passwords page, loaded without being typed: ours.
       s.load(tab, 'about:logins');
       await until(() => s.urlOf(tab).includes('/passwords.html'), 15000).catch(() => expect(false, 'about:logins stayed Firefox’s: ' + s.urlOf(tab)));
     } finally {
       store.setSetting('home.shortcuts', kept);
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'a new vault key undoes Windows Hello’s unlock and deletes its key from Windows, so an old copy of the vault put back isn’t opened by it; the Passwords page says why it’s off; the question that changed the key sets it up again with the password just given',
    `const { Vault, VaultError } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const PW = 'a long primary password for the checks';
     const NEXT = 'another long primary password for the checks';
     const made = (await Vault.status()) === 'none';
     const wasLocked = !made && !Vault.unlocked;
     if (made) await Passwords.createVault(PW);
     if (!Vault.unlocked) await Vault.unlock(PW);
     const was = { helloForget: Vault.helloForget, helloSign: Vault.helloSign, helloName: Vault.helloName, setWindowsUnlock: Vault.setWindowsUnlock };
     let forgotten = 0;
     let changed = false;
     // (A stand-in for Windows' key: deleted, the next one signs otherwise.)
     let signature = new Uint8Array(256).fill(7);
     try {
       Vault.helloForget = async () => { forgotten++; signature = new Uint8Array(256).fill(9); };
       Vault.helloSign = async () => signature.slice();
       Vault.helloName = async () => 'smoke';
       const salt = 'AAAAAAAAAAAAAAAAAAAAAA';
       const raw = new Uint8Array(await crypto.subtle.exportKey('raw', Vault.key));
       const file = await Vault.read();
       file.keys.hello = { salt, sealed: await Vault.wrap(raw, await Vault.helloKeyOf('smoke', salt, null, ''), 'key hello') };
       await Vault.write();
       const old = JSON.parse(JSON.stringify(Vault.file));
       expect((await Vault.ways()).windows && (await s.helloWas()), 'Windows Hello’s unlock not set up, to start with');
       const before = await Vault.helloUnwrap(old, null, '');
       expect(before.length === 32 && before.every((b, i) => b === raw[i]), 'not opened by its own key, to start with');
       await Vault.changePassword(PW, NEXT);
       changed = true;
       expect(!(await Vault.ways()).windows && !Vault.file.keys.hello, 'Windows Hello’s unlock kept through a new vault key');
       expect(forgotten === 1, 'its key not deleted from Windows: ' + forgotten);
       const opened = await Vault.helloUnwrap(old, null, '').then(() => 'opened', (e) => e.message);
       expect(opened === L10n.t('passwords-hello-not-unlocked'), 'an old copy of the vault opened by Windows Hello: ' + opened);
       expect(Vault.windowsRotated === true && (await Passwords.state()).windowsRotated === true, 'the Passwords page not told why it’s off');
       expect(L10n.t('passwords-settings-hello-rotated').includes('Switch it on again'), 'no words for it: ' + L10n.t('passwords-settings-hello-rotated'));
       // Set up again by the question that changed the key, where it was on before.
       let again = null;
       Vault.setWindowsUnlock = async (on, window, message, password) => { again = { on, password, message }; };
       await s.helloAgain(false, NEXT);
       expect(again === null, 'set up where it wasn’t on before');
       await s.helloAgain(true, NEXT);
       expect(again?.on === true && again.password === NEXT && again.message === L10n.t('passwords-hello-set-up-reason'), 'not set up again with the password just given: ' + JSON.stringify(again));
       Vault.setWindowsUnlock = async () => { throw new VaultError('Windows didn’t confirm'); };
       expect((await s.helloAgain(true, NEXT).then(() => 'left off', () => 'thrown')) === 'left off', 'Windows not confirming undoes the change that was made');
     } finally {
       Object.assign(Vault, was);
       if (!Vault.unlocked) await Vault.unlock(changed ? NEXT : PW).catch(() => {});
       if (Vault.unlocked) {
         const file = await Vault.read();
         if (file.keys.hello) {
           delete file.keys.hello;
           await Vault.write().catch(() => {});
         }
         if (changed) await Vault.changePassword(NEXT, PW).catch(() => {});
       }
       Vault.windowsRotated = false;
       if (made) await Passwords.clearAll();
       else if (wasLocked) await Vault.lock();
     }`,
  ],
  [
    "medium: passwords: a vault file that's zeroed, cut short, empty or not UTF-8 is said to be unreadable (a VaultError), not a crash; no file is none",
    `const { Vault, VaultError } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const tmp = PathUtils.join(PathUtils.profileDir, 'smoke-damaged.vault');
     const own = Object.getOwnPropertyDescriptor(Vault, 'path');
     const cached = Vault.file;
     try {
     Object.defineProperty(Vault, 'path', { configurable: true, get: () => tmp });
     const cases = [['zeroed', new Uint8Array(64)], ['cut short', new TextEncoder().encode('{"format":"Mosaic Browser vault","vers')], ['empty', new Uint8Array(0)], ['not UTF-8', new Uint8Array([0x7b, 0xc3, 0x28, 0x7d])]];
     for (const [what, bytes] of cases) {
     Vault.file = null;
     await IOUtils.write(tmp, bytes);
     let error = null;
     try {
      await Vault.read();
     } catch (e) {
      error = e;
     }
     expect(error instanceof VaultError, what + ': not said to be unreadable: ' + error);
     }
     Vault.file = null;
     await IOUtils.remove(tmp);
     expect((await Vault.read()) === null, 'no file, and not none');
     } finally {
     Object.defineProperty(Vault, 'path', own);
     Vault.file = cached;
     await IOUtils.remove(tmp, { ignoreAbsent: true });
     }`,
  ],
  [
    "medium: passwords: a vault write that fails keeps the change to write again (and it's written once it can be); a new primary password whose write fails leaves the old one the primary password, in memory and on disk",
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const PW = 'a long primary password for the checks';
     const made = (await Vault.status()) === 'none';
     const wasLocked = !made && !Vault.unlocked;
     if (made) await Passwords.createVault(PW);
     if (!Vault.unlocked) await Vault.unlock(PW);
     const write = Vault.write;
     const ID = 'smoke:write-again';
     try {
     Vault.write = async () => {
     throw new Error('the disk said no');
     };
     Vault.put(ID, { n: 1 });
     Vault.saver?.disarm();
     await Vault.save().catch(() => {});
     expect(Vault.changed.has(ID), 'a change not written was let go of');
     let failed = false;
     await Vault.changePassword(PW, 'a different long password').catch(() => (failed = true));
     expect(failed, 'a new password said done, not written');
     Vault.write = write;
     expect(await Vault.checkPassword(PW), 'the old password no longer the one after a write that failed');
     await Vault.save();
     expect(!Vault.changed.has(ID), 'written, still waiting');
     const { records } = await Vault.readBackup(Vault.path, PW);
     expect(records.has(ID), 'not on disk under the old password');
     } finally {
     Vault.write = write;
     if (!Vault.unlocked) await Vault.unlock(PW).catch(() => {});
     if (Vault.unlocked) {
     Vault.put(ID, null);
     await Vault.save().catch(() => {});
     }
     if (made) await Passwords.clearAll();
     else if (wasLocked) await Vault.lock();
     }`,
  ],
  [
    "medium: passwords: a sign-in saved while the vault's locked, for a site and username already kept, unlocks it first and updates its password",
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const PW = 'a long primary password for the checks';
     const made = (await Vault.status()) === 'none';
     const wasLocked = !made && !Vault.unlocked;
     if (made) await Passwords.createVault(PW);
     if (!Vault.unlocked) await Vault.unlock(PW);
     const ready = Passwords.ready;
     const mine = async () => (await Services.logins.searchLoginsAsync({ origin: '' + '` +
      SIGN_IN +
      `' + '', httpRealm: null })).filter((l) => l.username === 'smoke-keep');
     const login = Cc['@mozilla.org/login-manager/loginInfo;1'].createInstance(Ci.nsILoginInfo);
     login.init('' + '` +
      SIGN_IN +
      `' + '', '' + '` +
      SIGN_IN +
      `' + '', null, 'smoke-keep', 'Old-Pass-123!', '', '');
     let asked = 0;
     try {
     await Services.logins.addLoginAsync(login);
     await Vault.lock();
     Passwords.ready = async () => {
     asked++;
     if (!Vault.unlocked) await Vault.unlock(PW);
     return true;
     };
     const typed = login.clone();
     typed.password = 'New-Pass-456!';
     await Passwords.keep(typed, { username: 'smoke-keep', password: 'New-Pass-456!' });
     expect(asked > 0, 'not asked to unlock first');
     const found = await mine();
     expect(found.length === 1 && found[0].password === 'New-Pass-456!', 'not updated: ' + found.length + ' kept');
     } finally {
     Passwords.ready = ready;
     if (!Vault.unlocked) await Vault.unlock(PW);
     for (const l of await mine()) await Services.logins.removeLoginAsync(l);
     if (made) await Passwords.clearAll();
     else if (wasLocked) await Vault.lock();
     }`,
  ],
  [
    'medium: passwords: a Firefox private window counts as private, as a private tab does (nothing filled or kept there)',
    `const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     expect(Passwords.isPrivate({ usePrivateBrowsing: true, originAttributes: { privateBrowsingId: 1, userContextId: 0 } }), 'a private window taken for a normal one');
     expect(Passwords.isPrivate({ originAttributes: { privateBrowsingId: 1 } }), 'privateBrowsingId 1 taken for normal');
     expect(!Passwords.isPrivate({ usePrivateBrowsing: false, originAttributes: { privateBrowsingId: 0, userContextId: 0 } }), 'a normal page taken for private');
     expect(!Passwords.isPrivate(null), 'no page taken for private');`,
  ],
  [
    "medium: vault: only damaged content is unreadable (bad UTF-8, cut short); a file that can't be opened is passed on, not called unreadable",
    `const { Vault, VaultError } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const path = PathUtils.join(PathUtils.tempDir, 'pb-vault-check.vault');
     const v = Object.create(Vault, { path: { value: path }, file: { value: null, writable: true } });
     const readError = async () => { v.file = null; try { await v.read(); return null; } catch (e) { return e; } };
     try {
     await IOUtils.write(path, new Uint8Array([123, 255, 254, 125]));
     expect((await readError()) instanceof VaultError, 'not UTF-8, not called unreadable');
     await IOUtils.writeUTF8(path, '{"format":');
     expect((await readError()) instanceof VaultError, 'cut short, not called unreadable');
     await IOUtils.remove(path);
     v.file = null;
     expect((await v.read()) === null, 'no file, not null');
     await IOUtils.makeDirectory(path);
     const error = await readError();
     expect(error && !(error instanceof VaultError), 'a file that cannot be opened called unreadable: ' + error);
     } finally {
     await IOUtils.remove(path, { ignoreAbsent: true, recursive: true });
     }`,
  ],
  [
    "medium: passwords: one move from Firefox at a time; the Passwords page is told how many couldn't be moved",
    `const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const a = Passwords.moveFromFirefox();
     const b = Passwords.moveFromFirefox();
     expect(a === b, 'two moves at once');
     await a;
     expect(Passwords.moving === null, 'still moving after it finished');
     const state = await Passwords.state();
     expect(typeof state.notMoved === 'number', 'the Passwords page not told how many were left: ' + state.notMoved);`,
  ],
  [
    'medium: passwords guard skips only unchanged leftover files',
    `const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const path = PathUtils.join(PathUtils.profileDir, 'logins.json');
     expect(!(await IOUtils.exists(path)), 'logins.json already in the profile');
     const prefs = ['signon.rememberSignons', 'signon.autofillForms', 'extensions.formautofill.addresses.enabled', 'extensions.formautofill.creditCards.enabled'];
     const saved = prefs.map((name) => [name, Services.prefs.prefHasUserValue(name), Services.prefs.getBoolPref(name, false)]);
     try {
     expect((await Passwords.stampOf('logins.json')) === null, 'a missing file has a stamp');
     await IOUtils.writeUTF8(path, '{}');
     const stamp = await Passwords.stampOf('logins.json');
     expect(Array.isArray(stamp) && stamp[0] === 2, 'stamp: ' + JSON.stringify(stamp));
     Services.prefs.setIntPref('mosaic.passwords.notMoved', 1);
     Services.prefs.setStringPref('mosaic.passwords.notMovedFiles', JSON.stringify({ 'logins.json': stamp, 'logins.db': null }));
     if (Passwords.vaultExists) {
     expect((await Passwords.guard()) === null, 'files as the move left them, found: ' + Passwords.broken);
     await IOUtils.writeUTF8(path, '{ }');
     expect(/logins\\.json/.test(String(await Passwords.guard())), 'a changed logins.json was not found');
     }
     } finally {
     await IOUtils.remove(path, { ignoreAbsent: true });
     Services.prefs.clearUserPref('mosaic.passwords.notMoved');
     Services.prefs.clearUserPref('mosaic.passwords.notMovedFiles');
     await Passwords.guard();
     for (const [name, had, value] of saved) {
     if (had) Services.prefs.setBoolPref(name, value);
     else Services.prefs.clearUserPref(name);
     }
     }`,
  ],
  [
    'audit: passwords: a new primary password keeps fields a page or server gave that only start with pbf1: as they are, seals sealed ones again, keeps what was saved during the change, and locking during it waits for it',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const pw = 'a long primary password for the checks';
     const was = Vault.unlocked;
     ${READY_VAULT}
     await readyVault();
     try {
     // (A rotation would drop a recovery key the later checks may rely on.)
     if ((await Vault.ways()).recovery) return;
     Vault.put('smoke:page', { passwordField: 'pbf1:', httpRealm: 'pbf1:AAAAAAAAAAAAAAAAAAAA', encryptedPassword: Vault.encryptField('kept') });
     const changing = Vault.changePassword(pw, pw);
     await until(() => Vault.pending, 15000);
     Vault.put('smoke:during', { encryptedUsername: Vault.encryptField('during') });
     const locking = Vault.lock();
     await changing;
     await locking;
     expect(!Vault.unlocked, 'unlocked after the change, though it was locked during it');
     await Vault.unlock(pw);
     const page = Vault.get('smoke:page');
     expect(page?.passwordField === 'pbf1:' && page.httpRealm === 'pbf1:AAAAAAAAAAAAAAAAAAAA', 'fields a page gave changed: ' + JSON.stringify(page));
     expect(Vault.decryptField(page.encryptedPassword) === 'kept', 'a sealed field not sealed again under the new key');
     expect(Vault.decryptField(Vault.get('smoke:during')?.encryptedUsername) === 'during', 'what was saved during the change lost or garbled');
     } finally {
     if (Vault.unlocked) {
     Vault.put('smoke:page', null);
     Vault.put('smoke:during', null);
     }
     if (!was) await Vault.lock();
     }`,
  ],
  [
    'audit: passwords: an otpauth link with a bare % in its label is read, not refused with an error',
    `const { readSetup } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Totp.sys.mjs');
     const setup = readSetup('otpauth://totp/Acme%20100%:bob?secret=JBSWY3DPEHPK3PXP');
     expect(setup.key === 'JBSWY3DPEHPK3PXP' && setup.account === 'bob', 'not read: ' + JSON.stringify({ issuer: setup.issuer, account: setup.account }));`,
  ],
  [
    'audit: passwords: what the strength meter says is our own text (passwords.ftl), not zxcvbn’s English',
    `const { Strength } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Strength.sys.mjs');
     const { L10n } = ChromeUtils.importESModule('chrome://mosaic/content/modules/L10n.sys.mjs');
     const said = L10n.t('passwords-strength-warn-common');
     expect(said !== 'passwords-strength-warn-common', 'passwords-strength-warn-common isn’t in passwords.ftl');
     const result = await Strength.check('password1234');
     expect(!result.good && result.said.includes(said), 'not said: ' + result.said);
     expect(!/commonly used password[.]|Add more words/.test(result.said), 'zxcvbn’s English: ' + result.said);`,
  ],
  [
    'audit: passwords: with “always ask”, a Passwords page behind doesn’t lock the vault under the one in front',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const pw = 'a long primary password for the checks';
     const was = Vault.unlocked;
     const asked = Vault.alwaysAsk();
     ${READY_VAULT}
     await readyVault();
     Passwords.setAlwaysAsk(true);
     try {
     Passwords.holdForPage(() => true, 'smoke-front');
     Passwords.holdForPage(() => false, 'smoke-behind');
     await wait(1500);
     expect(Vault.unlocked, 'locked under the page in front');
     } finally {
     Passwords.letPageGo();
     Passwords.setAlwaysAsk(asked);
     await wait(200);
     if (!was) await Vault.lock();
     else if (!Vault.unlocked) await Vault.unlock(pw);
     }`,
  ],
  [
    'audit: passwords: while the guard has saving and filling off, neither Firefox’s setting nor ours turns them back on',
    `const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { LoginManagerParent } = ChromeUtils.importESModule('resource://gre/modules/LoginManagerParent.sys.mjs');
     const saving = Services.prefs.getBoolPref('signon.rememberSignons', true);
     const filling = Services.prefs.getBoolPref('signon.autofillForms', false);
     // (The guard finding Firefox's prompts back in place of ours.)
     const prompter = LoginManagerParent.prototype._getPrompter;
     try {
     LoginManagerParent.prototype._getPrompter = function () {};
     expect(await Passwords.guard(), 'the guard found nothing wrong');
     Services.prefs.setBoolPref('signon.rememberSignons', true);
     expect(!Services.prefs.getBoolPref('signon.rememberSignons'), 'saving back on while the guard has it off');
     Services.prefs.setBoolPref('signon.autofillForms', false);
     Passwords.setFilling(true);
     expect(!Services.prefs.getBoolPref('signon.autofillForms'), 'filling turned on from the page while the guard has it off');
     } finally {
     LoginManagerParent.prototype._getPrompter = prompter;
     await Passwords.guard();
     Services.prefs.setBoolPref('signon.rememberSignons', saving);
     Services.prefs.setBoolPref('signon.autofillForms', filling);
     }`,
  ],
  [
    'audit: passwords: Firefox’s addresses and cards file that can’t be read is set aside as it was, not deleted',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Autofill } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Autofill.sys.mjs');
     const pw = 'a long primary password for the checks';
     const path = PathUtils.join(PathUtils.profileDir, 'autofill-profiles.json');
     const aside = PathUtils.join(PathUtils.profileDir, 'autofill-profiles.unmoved.json');
     const was = Vault.unlocked;
     ${READY_VAULT}
     await readyVault();
     try {
     await IOUtils.writeUTF8(path, '{"addresses": [');
     await Autofill.moveFromFirefox();
     expect(!(await IOUtils.exists(path)), 'left where it was');
     expect((await IOUtils.exists(aside)) && (await IOUtils.readUTF8(aside)) === '{"addresses": [', 'deleted, not set aside as it was');
     } finally {
     await IOUtils.remove(path, { ignoreAbsent: true });
     await IOUtils.remove(aside, { ignoreAbsent: true });
     if (!was) await Vault.lock();
     }`,
  ],
  [
    'audit: passwords: whether there are two-factor codes is noted for while it’s locked; the sites’ fingerprints are made again from the records',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const { SignInSites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/SignInSites.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const pw = 'a long primary password for the checks';
     const was = Vault.unlocked;
     ${READY_VAULT}
     await readyVault();
     let guid = null;
     try {
     const has = Passwords.store._store.data.logins.some((r) => !r.deleted && r.pbTotp);
     Passwords.changed();
     expect(Store.instance.getSetting('passwords.hasCodes', null) === has, 'not noted: ' + Store.instance.getSetting('passwords.hasCodes', null) + ' for ' + has);
     expect(!(await Passwords.add({ origin: 'https://smoke-sites.example', username: 'Smoke-User', password: 'Smoke-Pass-12345!' })), 'not added');
     guid = (await Passwords.list()).find((l) => l.origin === 'https://smoke-sites.example')?.guid;
     await SignInSites.refresh();
     expect((await SignInSites.mayHaveSignIns('https://smoke-sites.example')) && (await SignInSites.hasAccount('https://smoke-sites.example', 'smoke-user')) === true, 'its site or account not fingerprinted');
     } finally {
     if (guid) await Passwords.remove(guid);
     if (!was) await Vault.lock();
     }`,
  ],
  [
    'audit: passwords page: the status line is always there (read out as it changes), and opening a sign-in while adding one keeps what was typed to add',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
     const pw = 'a long primary password for the checks';
     const was = Vault.unlocked;
     ${READY_VAULT}
     await readyVault();
     const before = new Set(s.tabs.values());
     let added = null;
     if (!(await Passwords.list()).length) {
     await Passwords.add({ origin: 'https://smoke-page.example', username: 'smoke', password: 'Smoke-Pass-12345!' });
     added = (await Passwords.list()).find((l) => l.origin === 'https://smoke-page.example')?.guid;
     }
     s.openPasswordsPage();
     const tab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t).includes('passwords.html')), 10000);
     const doc = () => tab.gtab.linkedBrowser.contentDocument;
     try {
     await until(() => doc()?.querySelector('#logins .login .opener'), 10000);
     expect(doc().getElementById('status').hidden === false, 'the status line is hidden: not read out as it changes');
     doc().getElementById('add').click();
     const origin = await until(() => doc().querySelector('#adding [data-part="origin"]'));
     origin.value = 'smoke.example';
     origin.dispatchEvent(new (doc().defaultView.Event)('input'));
     doc().querySelector('#logins .login .opener').click();
     await until(() => doc().querySelector('#logins .login.open .body'), 5000);
     const kept = doc().querySelector('#adding [data-part="origin"]');
     expect(kept?.value === 'smoke.example', 'what was typed to add one lost as a row opened: ' + kept?.value);
     } finally {
     if (!before.has(tab)) s.askToClose([tab]);
     if (added) await Passwords.remove(added);
     if (!was) await Vault.lock();
     }`,
  ],
  [
    'audit: No new vault key starts while the vault locks',
    `const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
     Vault.locking++;
     try {
     let refused = false;
     await Vault.rotateKey({ password: 'not used' }).catch(() => { refused = true; });
     expect(refused, 'a new key was started while the vault was locking');
     } finally {
     Vault.locking--;
     }`,
  ],
  [
    'names: on the passwords page, a username or an address’s name too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start; our own words run the interface’s way',
    `${NAMES}
     s.runCommand('passwords');
     const tab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/passwords.html') && t.page?.window.document.readyState === 'complete'));
     try {
       const doc = tab.page.window.document;
       const w = tab.page.window.wrappedJSObject;
       const into = (o) => w.JSON.parse(JSON.stringify(o));
       // (Rows as the page makes them: the vault stays shut.)
       const box = doc.createElement('div');
       box.id = 'pb-names';
       doc.querySelector('main').prepend(box);
       for (const [i, name] of FOUR.entries()) {
         box.append(w.loginRow(into({ guid: 'pb-login-' + i, site: 'example.com', username: name, code: false, weak: false })), w.recordRow('address', into({ guid: 'pb-address-' + i, name, street: name })));
       }
       await bothWays(doc, async () => {
         await keepsNames('the usernames and addresses', doc, '#pb-names .user');
         await keepsNames('the addresses’ names', doc, '#pb-names .site');
       });
       expect(![...doc.querySelectorAll('#pb-names .site')].some((el) => el.textContent === 'example.com' && el.dir), 'a site’s address runs its own way');
       const [nobody, nameless] = [w.loginRow(into({ guid: 'pb-nobody', site: 'example.com', username: '', code: false, weak: false })), w.recordRow('address', into({ guid: 'pb-nameless', name: '', street: '', tel: '1' }))];
       expect(nobody.querySelector('.user').textContent && !nobody.querySelector('.user').dir && nameless.querySelector('.site').textContent && !nameless.querySelector('.site').dir, 'our words for no username, or no name, run their own way');
     } finally {
       s.askToClose([tab]);
     }`,
  ],
  [
    'names: on the passwords page, the name on a card too long keeps its beginning whichever way it’s written and the interface runs, when it expires in sight after it; either alone too',
    `${NAMES}
     s.runCommand('passwords');
     const tab = await until(() => [...s.tabs.values()].find((t) => s.urlOf(t)?.includes('/passwords.html') && t.page?.window.document.readyState === 'complete'));
     try {
       const doc = tab.page.window.document;
       const w = tab.page.window.wrappedJSObject;
       // (Rows as the page makes them: the vault stays shut.)
       const card = (name, month = '4') => w.recordRow('card', w.JSON.parse(JSON.stringify({ guid: 'pb-card', name, network: 'visa', last4: '4242', month, year: '2030' })));
       const box = doc.createElement('div');
       box.id = 'pb-among';
       doc.querySelector('main').prepend(box);
       box.append(card(LONG.ltr), card(LONG.rtl));
       await bothWays(doc, async () => {
         for (const name of [LONG.ltr, LONG.rtl]) await keepsBeginning('the name on a card', doc, '#pb-among .user', name);
       });
       const said = (row) => row.querySelector('.user').textContent;
       expect(said(card('Work')) === 'Work · expires 04/30' && said(card('')) === 'expires 04/30' && said(card('Work', '')) === 'Work' && said(card('', '')) === ' ', 'a card’s line: ' + JSON.stringify([said(card('Work')), said(card('')), said(card('Work', '')), said(card('', ''))]));
       box.replaceChildren(...FOUR.map((name) => card(name, '')));
       await bothWays(doc, () => keepsNames('the name alone on a card', doc, '#pb-among .user'));
     } finally {
       s.askToClose([tab]);
     }`,
  ],
];
