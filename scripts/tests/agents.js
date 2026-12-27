/**
 * @file
 * The checks of AI agents (Agents.sys.mjs), as one meets the browser: over
 * its MCP server, a request at a time. That it's off until it's turned on,
 * and answers no web page, nor anyone without a key; what each access allows;
 * a page used out of sight, its questions answered; what's never an agent's
 * (private tabs, others' tabs for one that has only its own, passwords, the
 * browser's files); the user asked before a setting that guards them changes;
 * pausing; the strip's button and Settings; and the program for agents that
 * only start programs. The protocol itself is tried without a browser
 * (scripts/unit/agents.test.js).
 * Run by scripts/test.js (its header has how), in the order
 * scripts/tests/index.js lists the files; each is
 * [title, body] or [title, body, { content }].
 */
const { SIGN_IN } = require('./support/common');

// Agents turned on, with one to use them (`agent`, its access `access`), and
// a client of its own: `post` sends any bytes to the server and gives its
// answer; `use` uses a tool, and gives what it said. `done` puts all back:
// every agent taken out, turned off, the tabs opened closed.
const AGENTS = `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const { NetUtil } = ChromeUtils.importESModule('resource://gre/modules/NetUtil.sys.mjs');
     const a = Mosaic.agents;
     const tabsWere = new Set(s.tabs.keys());
     const frontWas = s.focusedTab();
     const post = (text, port = a.state().port) => new Promise((resolve, reject) => {
       const way = Cc['@mozilla.org/network/socket-transport-service;1'].getService(Ci.nsISocketTransportService).createTransport([], '127.0.0.1', port, null, null);
       const bytes = Array.from(new TextEncoder().encode(text), (b) => String.fromCharCode(b)).join('');
       const out = way.openOutputStream(Ci.nsITransport.OPEN_BLOCKING, 0, 0);
       try { out.write(bytes, bytes.length); } catch (error) { return reject(error); }
       NetUtil.asyncFetch(way.openInputStream(0, 0, 0), (stream, status) => {
         let got = '';
         try { got = NetUtil.readInputStreamToString(stream, stream.available(), { charset: 'utf-8' }); } catch {}
         way.close(Cr.NS_OK);
         resolve({ status: Number(/^HTTP\\/1\\.1 (\\d+)/.exec(got)?.[1] ?? 0), body: got.slice(got.indexOf('\\r\\n\\r\\n') + 4) });
       });
     });
     const request = (body, headers = {}) => {
       const all = { Host: '127.0.0.1:' + a.state().port, 'Content-Type': 'application/json', Connection: 'close', 'Content-Length': new TextEncoder().encode(body).length, ...headers };
       return 'POST /mcp HTTP/1.1\\r\\n' + Object.entries(all).filter((h) => h[1] !== null).map((h) => h.join(': ')).join('\\r\\n') + '\\r\\n\\r\\n' + body;
     };
     let asked = 0;
     const rpc = async (key, method, params = {}, headers = {}) => {
       const { status, body } = await post(request(JSON.stringify({ jsonrpc: '2.0', id: ++asked, method, params }), { Authorization: 'Bearer ' + key, ...headers }));
       return { status, ...(body.startsWith('{') ? JSON.parse(body) : {}) };
     };
     const raw = async (key, name, args = {}) => {
       const { status, result, error } = await rpc(key, 'tools/call', { name, arguments: args });
       if (!result) return { isError: true, text: 'no answer: ' + status + ' ' + JSON.stringify(error ?? '') };
       return { isError: Boolean(result.isError), text: result.content.map((c) => c.text ?? '[' + c.mimeType + ' ' + c.data.length + ']').join('\\n'), content: result.content };
     };
     const use = async (key, name, args) => {
       const said = await raw(key, name, args);
       expect(!said.isError, name + ' ' + JSON.stringify(args ?? {}) + ': ' + said.text.slice(0, 500));
       return said.text;
     };
     const refused = async (key, name, args, words) => {
       const said = await raw(key, name, args);
       expect(said.isError && words.test(said.text), name + ' ' + JSON.stringify(args ?? {}) + ' not refused as it should be: ' + said.text.slice(0, 500));
     };
     const refOf = (outline, words) => {
       const ref = /\\[ref=([^\\]]+)\\]/.exec(outline.split('\\n').find((line) => line.includes(words)) ?? '')?.[1];
       expect(ref, 'nothing in the outline says ' + words + ':\\n' + outline);
       return ref;
     };
     const idOf = (said) => /tab (t\\d+)/.exec(said)?.[1];
     const turnOn = (access = 'full', more = {}) => {
       a.set('on', true);
       expect(a.state().on && !a.state().problem, 'not on: ' + JSON.stringify(a.state()));
       return a.add({ name: 'Smoke', access, ...more });
     };
     const done = async () => {
       a.set('paused', false);
       for (const each of a.state().list) a.remove(each.id);
       a.set('on', false);
       if (s.menu) s.closeMenu({ refocus: false });
       for (const tab of [...s.tabs.values()]) if (!tabsWere.has(tab.id)) s.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true });
       if (s.tabs.has(frontWas?.id)) s.showTab(frontWas);
     };`;

module.exports = [
  [
    'AI agents are let in only once the user turns them on, and each with its key: no page of the web, no program without one, and no one after it’s turned off again or the agent’s removed',
    `${AGENTS}
     const hello = JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
     try {
       expect(!a.state().on, 'on before anyone turned it on');
       expect((await post(request(hello)).catch(() => ({ status: 0 }))).status === 0, 'something answers while it’s off');
       const { key, id } = turnOn('browse');
       const status = async (headers) => (await post(request(hello, headers))).status;
       const mine = { Authorization: 'Bearer ' + key };
       expect((await status(mine)) === 200, 'its own key isn’t taken');
       expect((await status({})) === 401, 'answered without a key');
       expect((await status({ Authorization: 'Bearer mosaic_' + 'A'.repeat(43) })) === 401, 'answered with another key');
       expect((await status({ ...mine, Origin: 'https://example.com' })) === 403, 'answered a web page');
       // A program with no key holding every connection there is: an agent still gets in.
       const sockets = Cc['@mozilla.org/network/socket-transport-service;1'].getService(Ci.nsISocketTransportService);
       const held = Array.from({ length: 80 }, () => {
         const way = sockets.createTransport([], '127.0.0.1', a.state().port, null, null);
         way.openOutputStream(Ci.nsITransport.OPEN_BLOCKING, 0, 0).write('P', 1);
         return way;
       });
       const still = await status(mine);
       expect(still === 200, 'others’ connections keep it out: ' + still);
       for (const way of held) way.close(Cr.NS_OK);
       expect((await status({ ...mine, Host: 'example.com:' + a.state().port })) === 403, 'answered under another name');
       const kept = JSON.stringify(Store.instance.getSetting('agents', null));
       expect(!kept.includes(key) && !kept.includes(key.slice(7, 30)), 'the key itself is kept: ' + kept);
       const other = a.newKey(id);
       expect((await status(mine)) === 401 && (await status({ Authorization: 'Bearer ' + other.key })) === 200, 'a new key didn’t take the old one’s place');
       a.remove(id);
       expect((await status({ Authorization: 'Bearer ' + other.key })) === 401, 'answered an agent that was removed');
       const { port } = a.state();
       a.set('on', false);
       expect((await post(request(hello), port).catch(() => ({ status: 0 }))).status === 0, 'something answers after it was turned off');
     } finally {
       await done();
     }`,
  ],
  [
    'an AI agent’s tools are those its access allows, each told of within what agents take; with only a look, a page is read but not touched',
    `${AGENTS}
     try {
       const { key, id } = turnOn('look');
       const tools = async () => (await rpc(key, 'tools/list')).result.tools;
       const look = await tools();
       expect(look.length && look.every((tool) => tool.annotations.readOnlyHint), 'with a look: ' + look.map((tool) => tool.name));
       const said = await use(key, 'list_tabs');
       expect(said.includes(s.focusedTab().id), 'the tab in front isn’t listed: ' + said);
       await refused(key, 'click', { selector: 'body' }, /doesn't let you/);
       await refused(key, 'open_tab', { url: '${SIGN_IN}/pb-agents' }, /doesn't let you/);
       a.update(id, { access: 'browse' });
       const browse = (await tools()).map((tool) => tool.name);
       expect(browse.includes('click') && !browse.includes('run_javascript') && !browse.includes('search_history'), 'to use pages: ' + browse);
       a.update(id, { access: 'full' });
       const full = await tools();
       expect(full.some((tool) => tool.name === 'run_javascript') && full.length > browse.length, 'with everything: ' + full.map((tool) => tool.name));
       for (const { name, description, inputSchema } of full)
         expect(/^[a-z_]{1,64}$/.test(name) && description.length > 20 && description.length < 1024 && inputSchema.type === 'object', name + ' isn’t told of well');
       const { result } = await rpc(key, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'x', version: '1' } });
       expect(result.protocolVersion === '2025-06-18' && result.instructions.length <= 2000, 'its instructions are ' + result.instructions.length + ' long');
     } finally {
       await done();
     }`,
  ],
  [
    'an AI agent uses a page out of the user’s sight: opened behind the tab in front, read as an outline without what’s in a password’s field, filled in, sent, its question answered; its tab and the strip say so meanwhile',
    `${AGENTS}
     try {
       const { key } = turnOn('browse');
       const front = s.focusedTab();
       const tab = idOf(await use(key, 'open_tab', { url: '${SIGN_IN}/pb-agents' }));
       expect(s.tabs.has(tab) && s.focusedTab() === front && !shown(s.tabs.get(tab)), 'it came in front of what the user was doing');
       const outline = await use(key, 'snapshot');
       expect(outline.includes('Three orders are waiting') && !outline.includes('hunter2'), 'the outline: ' + outline);
       await use(key, 'fill_form', { fields: [
         { ref: refOf(outline, 'Your name'), value: 'Zoë' },
         { ref: refOf(outline, 'Size'), value: 'Large' },
         { ref: refOf(outline, 'I agree'), value: 'true' },
       ] });
       await use(key, 'click', { ref: refOf(outline, 'Send order') });
       const page = () => use(key, 'read_page', { tab });
       expect((await page()).includes('sent Zoë Large true'), 'after sending: ' + (await page()));
       // The strip's button, the tab's mark, and the menu under the button.
       const doc = s.shellView.frame.contentDocument;
       const button = doc.getElementById('agents');
       await until(() => !button.hidden && doc.querySelector('.tab.agent'), 5000).catch(() => expect(false, 'the strip says nothing of it'));
       button.click();
       await until(() => s.menu?.kind === 'agents', 5000).catch(() => expect(false, 'no menu under its button'));
       const menu = () => s.menuView.frame.contentDocument.getElementById('panel').textContent;
       await until(() => /Used a page/.test(menu()) && /Smoke · /.test(menu().replace(/[\\u2068\\u2069]/g, '')), 5000).catch(() => expect(false, 'its menu: ' + menu()));
       s.closeMenu({ refocus: false });
       // A question of the page's, in a tab out of sight.
       const clicked = await use(key, 'click', { ref: refOf(outline, '"Delete"') });
       expect(/Delete it\\?/.test(clicked), 'the question isn’t told: ' + clicked);
       expect(s.focusedTab() === front, 'its question brought the tab in front');
       await use(key, 'answer_dialog', { accept: true });
       await until(async () => (await page()).includes('deleted'), 5000).catch(() => expect(false, 'its question wasn’t answered yes'));
       // A link to a new tab: another behind, which it's told of.
       const led = await use(key, 'click', { ref: refOf(outline, 'The article') });
       expect(/It opened tab t\\d+/.test(led) && s.focusedTab() === front, 'the new tab: ' + led);
       const shot = await raw(key, 'screenshot', { tab });
       expect(shot.content?.some((c) => c.type === 'image' && c.data.length > 1000), 'no picture: ' + shot.text.slice(0, 200));
       await use(key, 'close_tabs', { tabs: [tab] });
       expect(!s.tabs.has(tab), 'its tab is still open');
     } finally {
       await done();
     }`,
  ],
  [
    'private tabs aren’t there for an AI agent, nor the browser’s own pages to look into, nor its files, nor, for one that has only its own, the user’s tabs',
    `${AGENTS}
     try {
       const all = turnOn('full');
       const own = a.add({ name: 'Own', access: 'full', ownTabs: true });
       s.newPrivateTab ? s.newPrivateTab() : await s.runCommand('new-private-tab');
       const secret = await until(() => [...s.tabs.values()].find((tab) => !tabsWere.has(tab.id) && s.sandboxOf(tab)?.private), 10000).catch(() => expect(false, 'no private tab'));
       expect(!(await use(all.key, 'list_tabs')).includes('"' + secret.id + '"'), 'a private tab is listed');
       await refused(all.key, 'snapshot', { tab: secret.id }, /no tab/i);
       s.openSettingsPage('agents');
       const settings = await until(() => [...s.tabs.values()].find((tab) => s.urlOf(tab)?.includes('settings.html')), 10000).catch(() => expect(false, 'no Settings'));
       await refused(all.key, 'snapshot', { tab: settings.id }, /own/);
       await refused(all.key, 'run_javascript', { tab: settings.id, script: '1' }, /own/);
       for (const url of ['chrome://mosaic/content/ui/pages/settings.html', 'about:config', 'javascript:alert(1)'])
         await refused(all.key, 'open_tab', { url }, /Only websites/);
       const mine = PathUtils.join(PathUtils.profileDir, 'prefs.js');
       await refused(all.key, 'open_tab', { url: PathUtils.toFileURI(mine) }, /browser's own/);
       const tab = idOf(await use(all.key, 'open_tab', { url: '${SIGN_IN}/pb-agents' }));
       await refused(all.key, 'upload_file', { tab, selector: '#file', paths: [mine] }, /browser's own/);
       await refused(own.key, 'snapshot', { tab }, /no tab/i);
       const its = idOf(await use(own.key, 'open_tab', { url: '${SIGN_IN}/article' }));
       const listed = await use(own.key, 'list_tabs');
       expect(listed.includes(its) && !listed.includes('"' + tab + '"') && !listed.includes('"' + settings.id + '"'), 'one with only its own sees: ' + listed);
     } finally {
       await done();
     }`,
  ],
  [
    'an AI agent isn’t let round what’s kept from it: the browser’s files by a link to their folder, or in a frame of a file’s page or its picture; a private window for its tabs; a split with a tab that isn’t its; the clipboard',
    `${AGENTS}
     const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');
     const { Subprocess } = ChromeUtils.importESModule('resource://gre/modules/Subprocess.sys.mjs');
     const onWindows = Services.appinfo.OS === 'WINNT';
     const run = async (command, ...args) => (await (await Subprocess.call({ command, arguments: args })).wait()).exitCode;
     const cmd = (...args) => run(Services.dirsvc.get('SysD', Ci.nsIFile).path + '\\\\cmd.exe', '/d', '/c', ...args);
     const link = PathUtils.join(PathUtils.tempDir, 'mosaic-smoke-link');
     const file = PathUtils.join(PathUtils.tempDir, 'mosaic-smoke-frames.html');
     let shells = [];
     try {
       const { key } = turnOn('full');
       const own = a.add({ name: 'Own', access: 'full', ownTabs: true });
       // A junction to the profile (a symbolic link, on Linux): another way to the same files.
       const linked = onWindows ? await cmd('mklink', '/J', link, PathUtils.profileDir) : await run('/usr/bin/ln', '-s', PathUtils.profileDir, link);
       expect(linked === 0, 'no link could be made');
       const mine = PathUtils.join(link, 'prefs.js');
       expect((await IOUtils.stat(mine)).size > 0 && Native.realPath(mine).toLowerCase() === PathUtils.join(PathUtils.profileDir, 'prefs.js').toLowerCase(), 'the file by the link: ' + Native.realPath(mine));
       await refused(key, 'open_tab', { url: PathUtils.toFileURI(mine) }, /browser's own/);
       const tab = idOf(await use(key, 'open_tab', { url: '${SIGN_IN}/pb-agents' }));
       await refused(key, 'upload_file', { tab, selector: '#file', paths: [mine] }, /browser's own/);
       // By a short name (PROFIL~1) as well; one that's only the user's own is taken.
       // (A disk that keeps none gives the whole one.)
       const { ctypes } = ChromeUtils.importESModule('resource://gre/modules/ctypes.sys.mjs');
       const short = (path) => {
         if (!onWindows) return path;
         const kernel32 = ctypes.open('kernel32.dll');
         try {
           const buffer = ctypes.char16_t.array(1024)();
           const ask = kernel32.declare('GetShortPathNameW', ctypes.winapi_abi, ctypes.uint32_t, ctypes.char16_t.ptr, ctypes.char16_t.ptr, ctypes.uint32_t);
           return ask(path, buffer.addressOfElement(0), 1024) ? buffer.readString() : '';
         } finally {
           kernel32.close();
         }
       };
       const shortOwn = short(PathUtils.join(PathUtils.profileDir, 'prefs.js'));
       expect(/^([A-Z]:|\\/).*prefs\\.js$/i.test(shortOwn), 'no short name was told: ' + shortOwn);
       if (!onWindows) {
         // By what it is on its disk as well, where a path wouldn't say; and nothing that's no file of one.
         const real = PathUtils.join(PathUtils.profileDir, 'prefs.js');
         expect(Native.idOnDisk(mine) && Native.idOnDisk(mine) === Native.idOnDisk(real) && Native.idOnDisk(real) !== Native.idOnDisk(PathUtils.profileDir), 'what a file is on its disk: ' + Native.idOnDisk(mine) + ', ' + Native.idOnDisk(real));
         expect(Native.idOnDisk(real + '-none') === null && Native.realPath(real + '-none') === null, 'a file that isn’t there is told of');
         for (const path of ['/proc/self/root' + real, '/proc/self/environ', '/dev/zero']) await refused(key, 'upload_file', { tab, selector: '#file', paths: [path] }, /ordinary files/);
         await refused(key, 'open_tab', { url: 'file:///proc/self/environ' }, /ordinary files/);
       }
       await refused(key, 'open_tab', { url: PathUtils.toFileURI(shortOwn) }, /browser's own/);
       await refused(key, 'upload_file', { tab, selector: '#file', paths: [shortOwn] }, /browser's own/);
       // A page kept as a file isn’t its to open; opened by the user, one with the profile’s files in frames is read without them.
       const prefs = PathUtils.toFileURI(PathUtils.join(PathUtils.profileDir, 'prefs.js'));
       await IOUtils.writeUTF8(file, '<!doctype html><title>Frames</title><p>Mine</p><iframe sandbox src="' + prefs + '"></iframe>' + '<iframe src="' + prefs + '"></iframe>');
       await refused(key, 'open_tab', { url: PathUtils.toFileURI(file) }, /only PDFs, pictures/);
       await refused(key, 'open_tab', { url: PathUtils.toFileURI(PathUtils.tempDir) }, /only PDFs, pictures/);
       const note = PathUtils.join(PathUtils.tempDir, 'mosaic-smoke-note.txt');
       await IOUtils.writeUTF8(note, 'only words');
       await use(key, 'open_tab', { url: PathUtils.toFileURI(short(note)) });
       expect((await use(key, 'read_page')).includes('only words'), 'a text file isn’t read');
       await IOUtils.remove(note);
       const theirs = s.openTab(PathUtils.toFileURI(file));
       await until(() => theirs.gtab.linkedBrowser.browsingContext?.children.length === 2 && !theirs.gtab.hasAttribute('busy'), 10000).catch(() => expect(false, 'the file’s page didn’t load'));
       const framed = theirs.id;
       const read = await use(key, 'read_page', { tab: framed });
       expect(read.includes('Mine') && !read.includes('user_pref'), 'the frame is read: ' + read.slice(0, 300));
       expect(!(await use(key, 'snapshot', { tab: framed })).includes('user_pref'), 'the frame is in the outline');
       await refused(key, 'screenshot', { tab: framed }, /no picture/);
       await refused(key, 'run_javascript', { tab: framed, script: '1' }, /websites' pages/);
       await refused(key, 'press_keys', { tab, keys: ['Control+Insert'] }, /clipboard/);
       await refused(key, 'press_keys', { tab, keys: ['Shift+Delete'] }, /clipboard/);
       await refused(key, 'press_keys', { tab, keys: ['Control+' + String.fromCharCode(0xe05c)] }, /no key/);
       // Beside a tab that's the user's, its own is the user's to move.
       const its = idOf(await use(own.key, 'open_tab', { url: '${SIGN_IN}/article' }));
       s.splitWith(s.tabs.get(its), 'about:blank', 'right', 0, {});
       await refused(own.key, 'update_tab', { tab: its, pinned: true }, /the user's to change/);
       // A private window in front: its tabs go to the one that isn’t.
       const before = new Set(Mosaic.shells);
       await s.runCommand('new-private-window');
       const p = await until(() => [...Mosaic.shells].find((each) => !before.has(each) && each.shown && each.kind === 'private'), 20000).catch(() => expect(false, 'no private window'));
       shells = [p];
       p.focusedAt = Date.now() + 60000;
       const had = p.tabs.size;
       const opened = idOf(await use(key, 'open_tab', { url: '${SIGN_IN}/article' }));
       expect(p.tabs.size === had && s.tabs.has(opened), 'its tab was opened in the private window');
       expect(!(await use(key, 'list_tabs')).includes('w' + p.window.docShell.outerWindowID), 'the private window is listed');
     } finally {
       for (const shell of shells) shell.window.close();
       await (onWindows ? cmd('rmdir', link) : run('/usr/bin/rm', '-f', link)); // (the link alone)
       await IOUtils.remove(file, { ignoreAbsent: true });
       await done();
     }`,
  ],
  [
    'with full access an AI agent runs a script in the page, gives it a file, and reads its console; history, bookmarks and the browser’s look are open to it',
    `${AGENTS}
     const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const file = PathUtils.join(PathUtils.tempDir, 'mosaic-smoke-agent.txt');
     const barWas = (await Settings.state()).general.bookmarksBar;
     try {
       const { key } = turnOn('full');
       const tab = idOf(await use(key, 'open_tab', { url: '${SIGN_IN}/pb-agents' }));
       const ran = await use(key, 'run_javascript', { script: 'const x = await Promise.resolve(secretCount); return { x, title: document.title };' });
       expect(/"x":\\s*7/.test(ran) && ran.includes('For an agent'), 'the script gave: ' + ran);
       // (The page itself, with the agent’s own key even, isn’t answered.)
       const tried = await use(key, 'run_javascript', { script: 'return fetch("' + a.state().url + '", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer ' + key + '" }, body: "{}" }).then((r) => "answered " + r.status, (error) => "no: " + error.name)' });
       expect(/no: TypeError/.test(tried), 'a page asked the server: ' + tried);
       expect(/stock is low/.test(await use(key, 'get_console')), 'the page’s console isn’t told');
       await IOUtils.writeUTF8(file, 'hello');
       await use(key, 'upload_file', { selector: '#file', paths: [file] });
       expect((await use(key, 'read_page', { tab })).includes('mosaic-smoke-agent.txt'), 'the page didn’t get the file');
       await until(async () => (await use(key, 'search_history', { text: 'For an agent' })).includes('/pb-agents'), 10000).catch(() => expect(false, 'it isn’t in the history'));
       const added = await use(key, 'edit_bookmarks', { action: 'add', url: '${SIGN_IN}/pb-agents', title: 'Smoke bookmark' });
       const { PlacesUtils } = ChromeUtils.importESModule('resource://gre/modules/PlacesUtils.sys.mjs');
       const [mark] = await PlacesUtils.bookmarks.search('Smoke bookmark');
       expect(mark, 'no bookmark was added: ' + added);
       expect((await use(key, 'list_bookmarks', { text: 'Smoke bookmark' })).includes('Smoke bookmark'), 'the bookmark isn’t listed');
       await PlacesUtils.bookmarks.remove(mark.guid);
       await use(key, 'change_setting', { setting: 'bookmarksBar', value: String(!barWas) });
       expect((await Settings.state()).general.bookmarksBar === !barWas, 'the setting didn’t change');
     } finally {
       await Settings.set(s, 'bookmarksBar', barWas);
       await IOUtils.remove(file, { ignoreAbsent: true });
       await done();
     }`,
  ],
  [
    'an AI agent reads a PDF whole, its pages out of sight too and not the viewer’s own words, and is told of a download it started',
    `${AGENTS}
     let path = null;
     try {
       const { key } = turnOn('full');
       await use(key, 'open_tab', { url: '${SIGN_IN}/pb-agents.pdf' });
       const text = await use(key, 'read_page');
       expect(text.includes('[Page 1 of 30]') && text.includes('Words of sheet 1') && text.includes('Words of sheet 30'), 'the PDF read: ' + text);
       expect(!/Zoom In/.test(text), 'the viewer’s words are among the PDF’s');
       await use(key, 'open_tab', { url: '${SIGN_IN}/pb-agents' });
       await use(key, 'run_javascript', { script: 'const link = document.createElement("a"); link.href = "/file.bin"; link.id = "get"; link.textContent = "Get it"; document.body.prepend(link);' });
       const got = await use(key, 'click', { selector: '#get' });
       const name = /A download started: (pb-test.*\\.bin)\\./.exec(got)?.[1];
       expect(name, 'the download isn’t told of: ' + got);
       const listed = JSON.parse(await use(key, 'list_downloads', { text: 'pb-test' }));
       path = PathUtils.join(listed.folder, name);
       const { id, state } = listed.downloads.find((each) => each.name === name);
       expect(state === 'completed', 'the download: ' + state);
       expect(/off the list/.test(await use(key, 'manage_download', { id, action: 'remove_from_list' })), 'it’s listed still');
     } finally {
       if (path) await IOUtils.remove(path, { ignoreAbsent: true });
       await done();
     }`,
  ],
  [
    'a setting that guards the user changes only once they’ve said yes to the AI agent, and those that let agents in never',
    `${AGENTS}
     const { Settings } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Settings.sys.mjs');
     const was = (await Settings.state()).privacy.httpsOnly;
     const change = (key) => raw(key, 'change_setting', { setting: 'httpsOnly', value: String(!was) });
     const asks = () => until(() => s.menu?.kind === 'ask' && s.menu.about === 'agent-setting', 10000).catch(() => expect(false, 'the user isn’t asked'));
     try {
       const { key, id } = turnOn('full');
       for (const setting of ['agents.on', 'agents.paused', 'vault', 'constructor'])
         await refused(key, 'change_setting', { setting, value: 'false' }, /isn't a setting agents can change/);
       // Only what a setting can be, or it isn’t even asked about: “On” isn’t on.
       const { choicesOf } = ChromeUtils.importESModule('chrome://mosaic/content/modules/agents/browser-tools.sys.mjs');
       const { ASKED_SETTINGS } = ChromeUtils.importESModule('chrome://mosaic/content/modules/core/agent-access.sys.mjs');
       const state = await Settings.state();
       for (const setting of Object.keys(ASKED_SETTINGS)) {
         const choices = choicesOf(state, setting);
         expect(choices?.size > 1 && [...choices.values()].every((words) => words && !/^settings-/.test(words)), setting + ' has no words for what it can be: ' + JSON.stringify([...(choices ?? [])]));
         await refused(key, 'change_setting', { setting, value: 'On' }, /is one of/);
       }
       await refused(key, 'change_setting', { setting: 'restTabs', value: '1' }, /is one of: true, false/);
       expect(!s.menu, 'asked about a value there isn’t');
       // Whoever asked gone (paused, say), so is the question.
       let answer = change(key);
       await asks();
       a.set('paused', true);
       expect(/paused/.test((await answer).text) && (await until(() => !s.menu, 3000).catch(() => false)), 'the question’s still there though agents are paused');
       a.set('paused', false);
       answer = change(key);
       await asks();
       const words = s.menuView.frame.contentDocument.getElementById('panel').textContent;
       expect(words.includes('Smoke') && words.includes('Always use secure connections'), 'the question: ' + words);
       s.runAskAction('keep', '{}');
       expect((await answer).isError && (await Settings.state()).privacy.httpsOnly === was, 'changed though the user said no');
       answer = change(key);
       await asks();
       s.runAskAction('allow', '{}');
       const said = await answer;
       expect(!said.isError && (await Settings.state()).privacy.httpsOnly === !was, 'not changed though the user said yes: ' + said.text);
     } finally {
       await Settings.set(s, 'httpsOnly', was);
       await done();
     }`,
  ],
  [
    'paused, AI agents do nothing until the user lets them go on, from their button’s menu or by the command',
    `${AGENTS}
     try {
       const { key } = turnOn('browse');
       await use(key, 'list_tabs');
       await s.runCommand('toggle-agents-paused');
       expect(a.state().paused, 'the command didn’t pause them');
       await refused(key, 'list_tabs', {}, /paused/);
       expect(!(await rpc(key, 'resources/list')).result.resources.length, 'the tabs are still told while paused');
       const button = s.shellView.frame.contentDocument.getElementById('agents');
       await until(() => !button.hidden && button.classList.contains('paused'), 5000).catch(() => expect(false, 'the strip doesn’t say they’re paused'));
       button.click();
       const item = () => [...s.menuView.frame.contentDocument.querySelectorAll('#panel .item')].find((b) => b.textContent.includes('Let agents go on'));
       await until(() => s.menu?.kind === 'agents' && item(), 5000).catch(() => expect(false, 'no way to let them go on in the menu'));
       s.runAgentsAction('resume');
       expect(!a.state().paused, 'still paused');
       await use(key, 'list_tabs');
       // What’s under way stops where it is, and what waits for its turn isn’t begun.
       const tab = idOf(await use(key, 'open_tab', { url: '${SIGN_IN}/pb-agents' }));
       const field = () => use(key, 'snapshot', { tab }).then((outline) => outline.split('\\n').find((line) => line.includes('zz')) ?? '');
       const typing = raw(key, 'type_text', { tab, selector: '#who', text: 'z'.repeat(600), slowly: true });
       await until(async () => (await field()) !== '', 5000).catch(() => expect(false, 'nothing’s typed'));
       const waiting = raw(key, 'type_text', { tab, selector: '#who', text: 'zz after' });
       await wait(100);
       a.set('paused', true);
       const [typed, waited] = await Promise.all([typing, waiting]);
       expect(typed.isError && /paused/.test(typed.text) && waited.isError && /paused/.test(waited.text), 'not told it’s paused: ' + typed.text + ' / ' + waited.text);
       a.set('paused', false);
       const then = await field();
       await wait(300);
       expect(then && !then.includes('after') && !then.includes('z'.repeat(600)) && (await field()) === then, 'it went on while paused: ' + then);
     } finally {
       await done();
     }`,
  ],
  [
    'Settings lets AI agents in: turned on, one added, its key there to copy that once; what it may do changed, and it’s taken out',
    `${AGENTS}
     try {
       s.openSettingsPage('agents');
       const tab = await until(() => [...s.tabs.values()].find((each) => s.urlOf(each)?.includes('settings.html')), 10000).catch(() => expect(false, 'no Settings'));
       const doc = () => tab.gtab.linkedBrowser.contentDocument;
       const $ = (id) => doc()?.getElementById(id);
       await until(() => $('agents-port')?.value, 10000).catch(() => expect(false, 'its section isn’t drawn'));
       expect($('agents-form').hidden, 'agents can be added while they’re off');
       doc().querySelector('[data-setting="agents.on"]').click();
       await until(() => a.state().on && !$('agents-form').hidden, 5000).catch(() => expect(false, 'not turned on'));
       $('agents-new-name').value = 'Helper';
       $('agents-form').requestSubmit();
       await until(() => !$('agents-connect').hidden && $('agents-claude-code').textContent, 5000).catch(() => expect(false, 'how to connect it isn’t shown'));
       const key = /Bearer (mosaic_[\\w-]{43})"/.exec($('agents-claude-code').textContent)?.[1];
       expect(key && (await use(key, 'list_tabs')), 'the key shown isn’t its: ' + $('agents-claude-code').textContent);
       for (const id of ['agents-claude-desktop', 'agents-other']) {
         const { mcpServers } = JSON.parse($(id).textContent);
         expect(JSON.stringify(mcpServers).includes(key), id + ': ' + $(id).textContent);
       }
       expect(a.state().list[0].access === 'browse', 'added with ' + a.state().list[0].access);
       const choice = () => doc().querySelector('.card.agent select');
       await until(() => choice(), 5000).catch(() => expect(false, 'it isn’t in the list'));
       choice().value = 'look';
       choice().dispatchEvent(new (doc().defaultView.Event)('change', { bubbles: true }));
       await until(() => a.state().list[0].access === 'look', 5000).catch(() => expect(false, 'its access didn’t change'));
       $('agents-connect-done').click();
       expect($('agents-connect').hidden && !$('agents-claude-code').textContent, 'its key is still there');
       doc().getElementById('agent-' + a.state().list[0].id + '-remove').click();
       await until(() => !a.state().list.length && !doc().querySelector('.card.agent'), 5000).catch(() => expect(false, 'it’s still in the list'));
     } finally {
       await done();
     }`,
  ],
  [
    'an agent that only starts programs gets to the browser through the one in the profile: messages in and out as lines, and told when the browser doesn’t know its key',
    `${AGENTS}
     if (AppConstants.platform !== 'win') return;
     const { Subprocess } = ChromeUtils.importESModule('resource://gre/modules/Subprocess.sys.mjs');
     let program = null;
     try {
       const { claudeDesktop, id } = turnOn('browse');
       const { command, args, env } = JSON.parse(claudeDesktop).mcpServers.mosaic;
       await until(() => IOUtils.exists(args.at(-1)), 10000).catch(() => expect(false, 'the program isn’t in the profile'));
       program = await Subprocess.call({ command: await Subprocess.pathSearch(command), arguments: args, environment: env, environmentAppend: true, stderr: 'pipe' });
       let got = '';
       const line = async (message) => {
         await program.stdin.write(JSON.stringify(message) + '\\n');
         while (!got.includes('\\n')) {
           const more = await program.stdout.readString();
           if (!more) throw new Error('it ended: ' + (await program.stderr.readString()));
           got += more;
         }
         const first = got.slice(0, got.indexOf('\\n'));
         got = got.slice(first.length + 1);
         return JSON.parse(first);
       };
       const hello = await line({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {} } });
       expect(hello.id === 1 && hello.result.serverInfo.name === 'mosaic-browser', 'hello: ' + JSON.stringify(hello).slice(0, 300));
       const opened = await line({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: 'open_tab', arguments: { url: '${SIGN_IN}/pb-agents#é' } } });
       expect(opened.id === 2 && opened.result.content[0].text.includes('For an agent'), 'a tool: ' + JSON.stringify(opened).slice(0, 300));
       a.remove(id);
       const gone = await line({ jsonrpc: '2.0', id: 3, method: 'tools/list' });
       expect(gone.id === 3 && /does not know this key/.test(gone.error?.message), 'without its key: ' + JSON.stringify(gone).slice(0, 300));
     } finally {
       await program?.kill();
       await done();
     }`,
  ],
];
