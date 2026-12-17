/**
 * @file
 * The checks of sync (the vault's records kept the same on the user's other
 * computers, through a folder: Sync.sys.mjs): the rules by which two
 * computers' versions of a record become one, and this browser syncing with
 * another computer, which is a file these checks write in the folder as that
 * computer would. Each check makes the vault it needs and leaves things as
 * they were. Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is [title, body].
 */

// What every check here starts with: the modules, a vault unlocked for it
// (made if there's none), a folder to sync through, and another computer:
// its name, and its file written as it would write it.
const START = `
  const { Vault } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Vault.sys.mjs');
  const { Passwords } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Passwords.sys.mjs');
  const { Autofill } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Autofill.sys.mjs');
  const { Sync } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sync.sys.mjs');
  const PW = 'a long primary password for the checks';
  const made = (await Vault.status()) === 'none';
  const wasLocked = !made && !Vault.unlocked;
  if (made) await Passwords.createVault(PW);
  if (!Vault.unlocked) await Vault.unlock(PW);
  const folder = PathUtils.join(PathUtils.profileDir, 'pb-sync-check');
  await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
  await IOUtils.makeDirectory(folder);
  const OTHER = 'b0b0b0b0b0b0b0b0';
  const otherFile = PathUtils.join(folder, OTHER + '.mosaic-sync');
  const guids = [];
  let keys = null;
  const ownFile = async () => (await IOUtils.getChildren(folder)).find((p) => /[0-9a-f]{16}[.]mosaic-sync$/.test(p) && p !== otherFile);
  const own = async () => (await Sync.readFile(await ownFile(), keys)).state;
  const other = new Map();
  const writeOther = () => Sync.writeFile(otherFile, OTHER, keys, other);
  const guidOf = async (username) => (await Passwords.list()).find((l) => l.username === username)?.guid;
  const begin = async () => {
    const code = await Sync.start(folder, PW);
    keys = await Sync.keys(code.replace(/-/g, ''));
    return code;
  };
  const end = async () => {
    if (!Vault.unlocked) await Vault.unlock(PW).catch(() => {});
    await Sync.stop().catch(() => {});
    for (const username of ['sync-alice', 'sync-bob', 'sync-dana', 'sync-erin']) {
      for (const login of (await Passwords.list()).filter((l) => l.username === username)) await Passwords.remove(login.guid).catch(() => {});
    }
    await IOUtils.remove(folder, { recursive: true, ignoreAbsent: true });
    if (made) await Passwords.clearAll();
    else if (wasLocked) await Vault.lock();
  };
`;

module.exports = [
  [
    'sync: which version of a record is kept is by count, not by clock (the one changed more times, whatever either computer’s clock says); of two changed as many times, the one still there over a deletion, then the later; the same in both, every computer chooses the same; a change here counts one up, a use doesn’t; a deleted record isn’t brought back by a computer that hasn’t heard; and the same sign-in under two ids is one',
    `const M = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/sync-merge.sys.mjs');
     const e = (n, by, at, hash) => ({ n, by, at, hash, value: hash ? { is: hash } : null });
     // By count: a clock set years ahead doesn't win.
     expect(M.wins(e(3, 'b', 1, 'x'), e(2, 'a', 9e12, 'y')), 'a later clock beat a higher count');
     expect(!M.wins(e(2, 'a', 9e12, 'y'), e(3, 'b', 1, 'x')), 'a lower count kept');
     // As many times: still there, over deleted; then the later.
     expect(M.wins(e(2, 'a', 1, 'x'), e(2, 'b', 5, '')), 'a deletion kept over a change made without knowing of it');
     expect(M.wins(e(2, 'a', 5, 'x'), e(2, 'b', 1, 'y')) && !M.wins(e(2, 'b', 1, 'y'), e(2, 'a', 5, 'x')), 'not the later of two');
     // The same in both: one of them, the same whichever asks; and neither over itself.
     expect(M.wins(e(2, 'a', 1, 'x'), e(2, 'b', 9, 'x')) !== M.wins(e(2, 'b', 9, 'x'), e(2, 'a', 1, 'x')), 'two computers would each keep their own');
     expect(!M.wins(e(2, 'a', 1, 'x'), e(2, 'a', 1, 'x')) && M.same(e(2, 'a', 1, 'x'), e(2, 'a', 7, 'x')), 'a version kept over itself');
     // Merging: order doesn't matter, and it's the same done twice.
     const here = new Map([['one', e(1, 'a', 1, 'p')], ['two', e(4, 'a', 1, '')], ['three', e(2, 'a', 1, 'q')]]);
     const there = new Map([['one', e(2, 'b', 1, 'r')], ['two', e(3, 'b', 9e12, 's')], ['four', e(1, 'b', 1, 't')], ['bad', { n: 'many', by: 'b', at: 1, hash: 'u' }]]);
     const m = M.merge(here, [there]);
     expect(m.state.get('one').hash === 'r' && m.taken.has('one'), 'the other’s newer version not taken');
     expect(m.state.get('two').hash === '' && !m.taken.has('two'), 'a deleted record brought back by an older version of it');
     expect(m.state.get('three').hash === 'q' && m.taken.get('four')?.hash === 't' && !m.state.has('bad'), 'merged: ' + JSON.stringify([...m.state]));
     const back = M.merge(there, [here]);
     for (const id of ['one', 'two', 'three', 'four']) expect(M.same(m.state.get(id), back.state.get(id)), 'the two computers disagree about ' + id);
     expect(M.merge(m.state, [there, here]).taken.size === 0, 'merged again, something changed');
     // Noted: changed here, counted one up; as it was, as it was; gone, deleted; never here, nothing.
     const was = e(2, 'b', 1, 'x');
     expect(M.noted(was, 'x', 'a', 5) === was, 'unchanged, counted up');
     expect(JSON.stringify(M.noted(was, 'y', 'a', 5)) === JSON.stringify({ n: 3, by: 'a', at: 5, hash: 'y' }), 'changed: ' + JSON.stringify(M.noted(was, 'y', 'a', 5)));
     expect(M.noted(was, '', 'a', 5).n === 3 && M.noted(was, '', 'a', 5).hash === '', 'gone, not noted as deleted');
     expect(M.noted(undefined, 'z', 'a', 5).n === 1 && M.noted(undefined, '', 'a', 5) === undefined, 'new');
     // What a hash is made of: the same however its keys are ordered, without what changes as it's used.
     expect(M.canonical({ b: 1, a: { d: [1, { f: 2, e: 3 }], c: null }, used: 9 }, ['used']) === M.canonical({ a: { c: null, d: [1, { e: 3, f: 2 }] }, b: 1, used: 4 }, ['used']), 'not the same written twice');
     expect(M.canonical({ a: 1 }) !== M.canonical({ a: 2 }) && M.canonical({ a: { used: 1 } }, ['used']) !== M.canonical({ a: { used: 2 } }, ['used']), 'different things, the same');
     // The same thing under two ids: the higher rank kept; of the same rank, the first id.
     const gone = M.duplicates([['l:1', { k: 'x', r: 1 }], ['l:2', { k: 'x', r: 5 }], ['l:3', { k: 'y', r: 1 }], ['l:4', { k: 'x', r: 5 }], ['l:5', { k: null, r: 1 }]], (id, v) => v.k, (v) => v.r);
     expect(gone.size === 2 && gone.get('l:1') === 'l:2' && gone.get('l:4') === 'l:2', 'duplicates: ' + JSON.stringify([...gone]));`,
  ],
  [
    'sync: started through a folder (the primary password asked), a sync code is made (32 letters and digits) and this computer’s file written, nothing readable in it; another computer’s older copy of a sign-in, from before they were synced, doesn’t take the newer one’s place; its change to it comes here though its clock is years behind, with its new sign-in, and a two-factor code stays; a change here goes into our file counted one up, a use of a sign-in doesn’t; a sign-in the other computer deleted goes here, one deleted here is said so in our file, and the other’s old version doesn’t bring it back',
    START +
      `let step = 'starting';
     try {
       expect(!Sync.state().on, 'on already');
       expect(await Sync.start(folder, 'not the password').then(() => false, (error) => /primary password/.test(error.message)) && !Sync.state().on && !(await ownFile()), 'started without the primary password');
       expect(!(await Passwords.add({ origin: 'https://sync-a.example', username: 'sync-alice', password: 'First-Pass-11!' })), 'not added');
       const a = await guidOf('sync-alice');
       expect(!(await Passwords.setCode(a, 'otpauth://totp/Sync:sync-alice?secret=JBSWY3DPEHPK3PXP&issuer=Sync')), 'the code not kept');
       const codeWas = (await Passwords.code(a))?.code;
       const code = await begin();
       expect(/^([A-HJ-NP-Z2-9]{4}-){7}[A-HJ-NP-Z2-9]{4}$/.test(code), 'the code: ' + code);
       expect(Sync.state().on && Sync.state().folder === folder && !Sync.state().problem, 'not on: ' + JSON.stringify(Sync.state()));
       expect((await Sync.code(PW)) === code, 'not the code again');
       expect(await Sync.code('not the password').then(() => false, () => true), 'the code shown without the primary password');
       const text = await IOUtils.readUTF8(await ownFile());
       expect(!/sync-alice|First-Pass|sync-a[.]example|JBSWY3/.test(text) && !text.includes(code.replace(/-/g, '')), 'the file says what it keeps');
       let mine = await own();
       const A = 'login:' + a;
       expect(mine.get(A)?.n === 1 && mine.get(A).value.encryptedPassword === 'pbp1:First-Pass-11!', 'our file: ' + JSON.stringify([...mine.keys()]));
       const me = mine.get(A).by;

       step = 'the other computer’s older copy of it, from before they were synced';
       // (Neither has counted a change: the one whose password changed last is kept, not the one that joined last.)
       expect(mine.get(A).at === mine.get(A).value.timePasswordChanged, 'first noted as changed now, not when its password was: ' + mine.get(A).at);
       other.set(A, { n: 1, by: OTHER, at: mine.get(A).at - 60000, value: { ...mine.get(A).value, encryptedPassword: 'pbp1:Stale-Pass-00!', timePasswordChanged: mine.get(A).at - 60000 } });
       await writeOther();
       await Sync.run();
       expect((await Passwords.reveal(a)) === 'First-Pass-11!', 'an older copy took the place of the newer: ' + (await Passwords.reveal(a)));

       step = 'the other computer’s change and its new sign-in';
       const b = '{0b0b0b0b-1111-4111-8111-b0b0b0b0b0b0}';
       const B = 'login:' + b;
       other.set(A, { n: 2, by: OTHER, at: 1000, value: { ...mine.get(A).value, encryptedPassword: 'pbp1:Changed-There-22!', timePasswordChanged: mine.get(A).value.timePasswordChanged + 5 } });
       other.set(B, { n: 1, by: OTHER, at: 1000, value: { ...mine.get(A).value, guid: b, hostname: 'https://sync-b.example', formSubmitURL: 'https://sync-b.example', encryptedUsername: 'pbp1:sync-bob', encryptedPassword: 'pbp1:Bobs-Pass-33!', pbTotp: undefined } });
       await writeOther();
       await Sync.run();
       expect((await Passwords.reveal(a)) === 'Changed-There-22!', 'the other’s change didn’t come: ' + (await Passwords.reveal(a)));
       expect((await Passwords.code(a))?.code === codeWas, 'the two-factor code gone');
       const bob = (await Passwords.list()).find((l) => l.username === 'sync-bob');
       expect(bob?.guid === b && /sync-b[.]example/.test(bob.origin) && (await Passwords.reveal(b)) === 'Bobs-Pass-33!', 'the other’s sign-in didn’t come: ' + JSON.stringify(bob));
       const numbers = Passwords.store._store.data.logins.map((l) => l.id);
       expect(new Set(numbers).size === numbers.length, 'two sign-ins under one number of Firefox’s: ' + numbers);
       expect(Sync.state().others === 1, 'others: ' + Sync.state().others);
       mine = await own();
       expect(mine.get(A).n === 2 && mine.get(A).by === OTHER && mine.get(B)?.n === 1, 'our file after: ' + JSON.stringify([...mine].map(([id, x]) => [id, x.n, x.by])));

       step = 'a change here, and a use';
       expect(!(await Passwords.edit(a, { username: 'sync-alice', password: 'Changed-Here-44!' })), 'not changed');
       await Sync.run();
       mine = await own();
       expect(mine.get(A).n === 3 && mine.get(A).by === me && mine.get(A).value.encryptedPassword === 'pbp1:Changed-Here-44!', 'a change here: ' + JSON.stringify([mine.get(A).n, mine.get(A).by]));
       const [login] = await Services.logins.searchLoginsAsync({ guid: a, origin: 'https://sync-a.example' });
       await Passwords.store.recordPasswordUseAsync(login);
       await Sync.run();
       expect((await own()).get(A).n === 3, 'a use counted as a change');

       step = 'deleted there, deleted here';
       other.set(B, { n: 2, by: OTHER, at: 2000, value: null });
       await writeOther();
       await Sync.run();
       expect(!(await guidOf('sync-bob')), 'the sign-in the other computer deleted is still here');
       await Passwords.remove(a);
       await Sync.run();
       mine = await own();
       expect(mine.get(A).n === 4 && mine.get(A).value === null && mine.get(B).value === null, 'deletions in our file: ' + JSON.stringify([...mine].map(([id, x]) => [id, x.n, x.value === null])));
       // (The other still says it's there, at its second change: older.)
       await Sync.run({ all: true });
       expect(!(await guidOf('sync-alice')), 'an older version brought a deleted sign-in back');
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       await end();
     }`,
  ],
  [
    'sync: a sign-in for the same site and username saved on each computer is made one (the password changed last kept, with the other’s two-factor code), and said deleted to the other; an address and a card come from the other computer, the card’s number sealed with this vault’s key; a file of another sync code’s isn’t read, and said so; joining needs the folder’s own code, and with it this computer has what the others have, under a name of its own, each record they both have being the one changed last',
    START +
      `let step = 'starting';
     const cards = async () => (await Autofill.list()).cards;
     const addresses = async () => (await Autofill.list()).addresses;
     let card = null;
     let address = null;
     try {
       expect(!(await Passwords.add({ origin: 'https://sync-d.example', username: 'sync-dana', password: 'Older-Pass-55!' })), 'not added');
       const d = await guidOf('sync-dana');
       expect(!(await Passwords.setCode(d, 'otpauth://totp/Sync:sync-dana?secret=JBSWY3DPEHPK3PXP&issuer=Sync')), 'the code not kept');
       const codeWas = (await Passwords.code(d))?.code;
       expect(!(await Autofill.saveCard(null, { name: 'Sync Card', number: '4111111111111111', month: 9, year: 2034 })), 'the card not kept');
       expect(!(await Autofill.saveAddress(null, { name: 'Sync Erin', street: '1 Sync Street', city: 'Syncton', country: 'US' })), 'the address not kept');
       card = (await cards()).find((c) => c.last4 === '1111')?.guid;
       address = (await addresses()).find((x) => x.name === 'Sync Erin')?.guid;
       await begin();
       let mine = await own();
       const D = 'login:' + d;
       expect(mine.get(D) && mine.get('card:' + card) && mine.get('address:' + address), 'our file: ' + JSON.stringify([...mine.keys()]));
       const number = mine.get('card:' + card).value['cc-number-encrypted'];
       expect(number === 'pbv1:plain.' + btoa('4111111111111111').replace(/=+$/, ''), 'the card’s number as it’s carried: ' + number);
       expect(!/4111111111111111|Sync Card|Syncton/.test(await IOUtils.readUTF8(await ownFile())), 'the file says what it keeps');

       step = 'the same sign-in under another id, a card and an address from the other computer';
       const d2 = '{0b0b0b0b-2222-4222-8222-b0b0b0b0b0b0}';
       const { pbTotp: _code, ...dana } = mine.get(D).value;
       other.set('login:' + d2, { n: 1, by: OTHER, at: 1000, value: { ...dana, guid: d2, encryptedPassword: 'pbp1:Newer-Pass-66!', timePasswordChanged: dana.timePasswordChanged + 60000 } });
       const c2 = '0b0b0b0b2222';
       other.set('card:' + c2, { n: 1, by: OTHER, at: 1000, value: { ...mine.get('card:' + card).value, guid: c2, 'cc-name': 'Other Card', 'cc-number': '************4444', 'cc-number-encrypted': 'pbv1:plain.' + btoa('5555555555554444').replace(/=+$/, '') } });
       const a2 = '0b0b0b0b3333';
       other.set('address:' + a2, { n: 1, by: OTHER, at: 1000, value: { ...mine.get('address:' + address).value, guid: a2, name: 'Other Erin', 'given-name': 'Other' } });
       await writeOther();
       await Sync.run();
       const danas = (await Passwords.list()).filter((l) => l.username === 'sync-dana');
       expect(danas.length === 1 && danas[0].guid === d2 && (await Passwords.reveal(d2)) === 'Newer-Pass-66!', 'not made one: ' + JSON.stringify(danas.map((l) => l.guid)));
       expect((await Passwords.code(d2))?.code === codeWas, 'the two-factor code didn’t go with it');
       expect((await cards()).some((c) => c.guid === c2 && c.last4 === '4444' && c.name === 'Other Card'), 'the other’s card: ' + JSON.stringify(await cards()));
       const kept = Vault.get('card:' + c2);
       expect(/^pbv1:/.test(kept['cc-number-encrypted']) && !/plain/.test(kept['cc-number-encrypted']) && (await Vault.openText(kept['cc-number-encrypted'].slice(5), 'card number')) === '5555555555554444', 'its number, not sealed with this vault’s key: ' + kept['cc-number-encrypted']);
       expect((await addresses()).some((x) => x.guid === a2 && x.name === 'Other Erin'), 'the other’s address: ' + JSON.stringify(await addresses()));
       expect((await cards()).length >= 2 && (await addresses()).length >= 2, 'ours gone');
       mine = await own();
       expect(mine.get(D).value === null && mine.get('login:' + d2).value.pbTotp, 'our file, of the one made of two: ' + JSON.stringify([mine.get(D).value === null, Boolean(mine.get('login:' + d2).value.pbTotp)]));
       // (Run again, nothing's sent back changed: each is here what it was there.)
       await Sync.run({ all: true });
       const again = await own();
       expect(again.get('card:' + c2).by === OTHER && again.get('address:' + a2).by === OTHER && again.get('card:' + c2).n === 1, 'a record that came was counted as changed here');

       step = 'another code';
       const strangers = await Sync.keys('ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
       const stranger = PathUtils.join(folder, 'c0c0c0c0c0c0c0c0.mosaic-sync');
       await Sync.writeFile(stranger, 'c0c0c0c0c0c0c0c0', strangers, new Map([['login:x', { n: 9, by: 'c0c0c0c0c0c0c0c0', at: 1, value: { guid: 'x' } }]]));
       keys = await Sync.keys((await Sync.code(PW)).replace(/-/g, ''));
       expect((await Sync.readFile(stranger, keys).catch((error) => error.kind)) === 'code', 'a file of another code’s was read');
       await Sync.run();
       expect(/another sync code/.test(Sync.state().problem ?? ''), 'not said: ' + Sync.state().problem);
       expect((await Passwords.list()).every((l) => l.guid !== 'x'), 'a stranger’s record came');
       await IOUtils.remove(stranger);
       await Sync.run();
       expect(!Sync.state().problem, 'still said: ' + Sync.state().problem);

       step = 'joining';
       const said = (promise) => promise.then(() => '', (error) => error.message);
       expect(/not a sync code/.test(await said(Sync.join(folder, 'short', PW))), 'a code that isn’t one taken');
       expect(/not this folder/.test(await said(Sync.join(folder, 'ABCD-EFGH-JKLM-NPQR-STUV-WXYZ-2345-6789', PW))), 'another folder’s code taken');
       expect(/already sync/.test(await said(Sync.start(folder, PW))), 'started over the others');
       expect(Sync.state().on && !Sync.state().problem, 'no longer on: ' + JSON.stringify(Sync.state()));
       // Turned off, then joined again with the folder's code, as a second computer is: under a new name, with what the other has.
       const code = await Sync.code(PW);
       const wasFile = await ownFile();
       await Sync.stop();
       await Passwords.remove(d2);
       expect(!(await IOUtils.exists(wasFile)) && !Sync.state().on, 'not off');
       // (It has counted nothing now, and the other has, of records they both have: the one changed last
       // by its own word is kept, ours or theirs, whatever the counts.)
       const ours = again.get('card:' + card).value;
       other.set('card:' + card, { n: 5, by: OTHER, at: 5000, value: { ...ours, 'cc-name': 'Stale Name', timeLastModified: ours.timeLastModified - 60000 } });
       const theirs = again.get('address:' + a2).value;
       other.set('address:' + a2, { n: 5, by: OTHER, at: 5000, value: { ...theirs, organization: 'Renamed There', timeLastModified: theirs.timeLastModified + 60000 } });
       await writeOther();
       expect(/primary password/.test(await said(Sync.join(folder, code, 'not the password'))) && !Sync.state().on, 'joined without the primary password');
       await Sync.join(folder, code.toLowerCase().replace(/-/g, ' '), PW);
       expect(Sync.state().on && (await ownFile()) && (await ownFile()) !== wasFile, 'not joined: ' + JSON.stringify(Sync.state()));
       expect((await Passwords.reveal(d2)) === 'Newer-Pass-66!', 'joined, the other’s sign-in didn’t come');
       expect((await Sync.code(PW)) === code && (await own()).get('card:' + card)?.value, 'joined, ours didn’t go');
       expect((await cards()).find((c) => c.guid === card)?.name === 'Sync Card' && (await own()).get('card:' + card).n === 6, 'joined, the other’s older copy took our newer one’s place: ' + JSON.stringify((await cards()).find((c) => c.guid === card)));
       expect(Vault.get('address:' + a2)?.organization === 'Renamed There' && (await own()).get('address:' + a2).by === OTHER, 'joined, the other’s newer copy didn’t come: ' + Vault.get('address:' + a2)?.organization);
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       if (!Vault.unlocked) await Vault.unlock(PW).catch(() => {});
       for (const c of await cards().catch(() => [])) if (c.name === 'Sync Card' || c.name === 'Other Card') await Autofill.remove('card', c.guid).catch(() => {});
       for (const x of await addresses().catch(() => [])) if (x.name === 'Sync Erin' || x.name === 'Other Erin') await Autofill.remove('address', x.guid).catch(() => {});
       await end();
     }`,
  ],
  [
    'sync: nothing’s read or written while the vault is locked (the code is in it); unlocked, what the other computer changed meanwhile comes by itself; what’s changed here is in our file as the vault locks; turned off, this computer’s file is taken out of the folder, the other’s left, and the sign-ins stay; the Passwords page’s settings have it: off, a folder to choose; on, its folder, Sync now, the code (asked for with the primary password) and Stop syncing; and turning it on asks for the primary password, or, in a folder another computer syncs through, for that computer’s code too (a wrong one said so)',
    START +
      `let step = 'starting';
     let tab = null;
     try {
       expect(!(await Passwords.add({ origin: 'https://sync-e.example', username: 'sync-erin', password: 'Erins-Pass-77!' })), 'not added');
       const e = await guidOf('sync-erin');
       const E = 'login:' + e;
       const dialog = () => s.menuView.frame.contentDocument;
       const press = (label) => [...dialog().querySelectorAll('.dialog-button')].find((b) => b.textContent === label).click();
       const inputs = () => [...dialog().querySelectorAll('.dialog-field input')];
       // Turned on as the page's button does, the folder picked: the primary password asked, a wrong one said so.
       const starting = s.startSync(folder);
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'sync-start');
       expect(dialog().querySelector('.dialog-title').textContent === 'Sync through this folder?' && dialog().querySelector('.dialog-text').textContent.includes(folder), 'asked: ' + dialog().querySelector('.dialog-text').textContent);
       inputs()[0].value = 'not the password';
       press('Start syncing');
       await until(() => s.menu?.about === 'sync-start' && /the primary password/.test(dialog().querySelector('.dialog-text')?.textContent), 15000);
       expect(!Sync.state().on && !(await ownFile()), 'started without the primary password');
       inputs()[0].value = PW;
       press('Start syncing');
       const code = (await starting)?.code;
       expect(/^([A-HJ-NP-Z2-9]{4}-){7}[A-HJ-NP-Z2-9]{4}$/.test(code) && Sync.state().on, 'not started: ' + JSON.stringify(Sync.state()));
       keys = await Sync.keys(code.replace(/-/g, ''));
       let mine = await own();
       const mineFile = await ownFile();

       step = 'locked';
       await Vault.lock();
       expect(Sync.state().on, 'off, locked');
       other.set(E, { n: 2, by: OTHER, at: 1000, value: { ...mine.get(E).value, encryptedPassword: 'pbp1:While-Locked-88!' } });
       await writeOther();
       const before = await IOUtils.readUTF8(mineFile);
       await Sync.run({ all: true });
       expect((await IOUtils.readUTF8(mineFile)) === before, 'written while locked');

       step = 'unlocked';
       await Vault.unlock(PW);
       await until(async () => (await Passwords.reveal(e)) === 'While-Locked-88!', 15000);

       step = 'as it locks';
       expect(!(await Passwords.edit(e, { username: 'sync-erin', password: 'Before-Lock-99!' })), 'not changed');
       await Vault.lock();
       mine = await own();
       expect(mine.get(E).n === 3 && mine.get(E).value.encryptedPassword === 'pbp1:Before-Lock-99!', 'not in our file as it locked: ' + JSON.stringify([mine.get(E).n, mine.get(E).value.encryptedPassword]));
       await Vault.unlock(PW);

       step = 'the Passwords page';
       tab = s.newTopTab();
       s.load(tab, 'chrome://mosaic/content/ui/pages/passwords.html#settings');
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const rows = () => [...(doc()?.querySelectorAll('#settings-cards .row') ?? [])];
       const rowOf = (label) => rows().find((r) => r.querySelector('.label')?.textContent === label);
       await until(() => rowOf('Syncing'), 15000);
       expect(rowOf('Syncing').textContent.includes(folder) && /Last synced at .+, with 1 other computer[.]/.test(rowOf('Syncing').textContent), 'the row: ' + rowOf('Syncing').textContent);
       expect(rowOf('Sync code') && rowOf('Stop syncing on this computer'), 'rows: ' + rows().map((r) => r.querySelector('.label')?.textContent));
       rowOf('Sync code').querySelector('button').click();
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'sync-code');
       dialog().querySelector('.dialog-field input').value = 'not the password';
       press('Show the code');
       await until(() => s.menu?.about === 'sync-code' && /the primary password/.test(dialog().querySelector('.dialog-text')?.textContent), 15000);
       expect(!doc().querySelector('#settings-cards .code'), 'the code shown without the primary password');
       dialog().querySelector('.dialog-field input').value = PW;
       press('Show the code');
       await until(() => doc().querySelector('#settings-cards .code')?.textContent === code, 15000);
       [...doc().querySelectorAll('#settings-cards .shown-once button')].find((b) => b.textContent === 'Done').click();
       await until(() => !doc().querySelector('#settings-cards .code'));

       step = 'turned off';
       rowOf('Stop syncing on this computer').querySelector('button').click();
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'sync-stop');
       press('Stop syncing');
       await until(() => rowOf('Sync with your other computers'), 15000);
       expect(rowOf('Sync with your other computers').querySelector('button').textContent === 'Choose a folder', 'off: ' + rowOf('Sync with your other computers').textContent);
       expect(!Sync.state().on && !(await IOUtils.exists(mineFile)) && (await IOUtils.exists(otherFile)), 'the folder after: ' + (await IOUtils.getChildren(folder)));
       expect((await Passwords.reveal(e)) === 'Before-Lock-99!' && !Vault.get('sync') && !Vault.get('sync:entries'), 'what’s left here');

       step = 'joined, as a second computer is';
       // (The folder has the other's file: its code is asked, with the primary password.)
       other.set(E, { n: 9, by: OTHER, at: 3000, value: { ...mine.get(E).value, encryptedPassword: 'pbp1:From-The-Other-12!' } });
       await writeOther();
       const joining = s.startSync(folder);
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'sync-join');
       expect(inputs().length === 2, 'fields: ' + inputs().length);
       inputs()[0].value = 'ABCD-EFGH-JKLM-NPQR-STUV-WXYZ-2345-6789';
       inputs()[1].value = PW;
       press('Join');
       await until(() => s.menu?.about === 'sync-join' && /not this folder/.test(dialog().querySelector('.dialog-text')?.textContent), 15000);
       inputs()[0].value = code;
       inputs()[1].value = PW;
       press('Join');
       expect((await joining) === 'This computer syncs with the others now.', 'joined: ' + (await joining));
       expect(Sync.state().on && (await Passwords.reveal(e)) === 'From-The-Other-12!', 'joined, the other’s didn’t come: ' + (await Passwords.reveal(e)));
       await until(() => rowOf('Syncing'), 15000);
     } catch (error) {
       throw new Error(step + ': ' + error.message);
     } finally {
       if (tab) s.askToClose([tab]);
       await end();
     }`,
  ],
];
