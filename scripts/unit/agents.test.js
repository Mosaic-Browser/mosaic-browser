/**
 * @file
 * What AI agents talk to, without a browser: a request's bytes read as HTTP
 * and those that aren't to be answered (modules/core/http.sys.mjs), the
 * protocol's messages answered (core/mcp.sys.mjs), what a tool's given read
 * by its schema (core/tool-arguments.sys.mjs), and what an agent may do with
 * each access (core/agent-access.sys.mjs).
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { ours } = require('./support');

const http = ours('modules/core/http.sys.mjs');
const mcp = ours('modules/core/mcp.sys.mjs');
const access = ours('modules/core/agent-access.sys.mjs');
const { readArguments } = ours('modules/core/tool-arguments.sys.mjs');
const { COMMANDS } = ours('modules/core/commands.sys.mjs');

const AT = { port: 27615, path: '/mcp' };
const bytes = (text) => new Uint8Array(Buffer.from(text, 'latin1'));

/**
 * A request's head as its text: a POST that's in order, but for what's given.
 *
 * @param {Record<string, string|null>} [headers] over the usual ones; null: left out
 * @param {string} [first] its first line
 * @returns {string}
 */
function head(headers = {}, first = 'POST /mcp HTTP/1.1') {
  const all = { Host: '127.0.0.1:27615', 'Content-Type': 'application/json', 'Content-Length': '2', ...headers };
  const lines = Object.entries(all).filter(([, value]) => value !== null);
  return [first, ...lines.map(([name, value]) => `${name}: ${value}`), '', ''].join('\r\n');
}

test('a request’s head is read, and its end found', () => {
  const text = head({ Authorization: 'Bearer abc', Connection: 'close' });
  assert.equal(http.headEnd(bytes(text + '{}')), text.length);
  assert.equal(http.headEnd(bytes(text.slice(0, -1))), -1);
  const read = http.parseHead(text);
  assert.equal(read.method, 'POST');
  assert.equal(read.path, '/mcp');
  assert.equal(read.length, 2);
  assert.equal(read.keepAlive, false);
  assert.equal(http.bearerKey(read), 'abc');
  assert.equal(http.parseHead(head()).keepAlive, true);
  assert.equal(http.parseHead(head({}, 'POST /mcp HTTP/1.0')).keepAlive, false);
  assert.equal(http.parseHead(head({}, 'POST /mcp?x=1 HTTP/1.1')).path, '/mcp');
  assert.equal(http.parseHead(head({ 'Content-Length': null, 'Transfer-Encoding': 'chunked' })).length, -1);
  assert.equal(http.bearerKey(http.parseHead(head())), '');
  assert.equal(http.bearerKey(http.parseHead(head({ Authorization: 'Basic abc' }))), '');
});

test('a head two readers could take two ways is refused', () => {
  const twice = head().replace('\r\n\r\n', '\r\nHost: evil.example\r\n\r\n');
  const refused = {
    'a header twice': twice,
    'a length and pieces both': head({ 'Transfer-Encoding': 'chunked' }),
    'a length with a sign': head({ 'Content-Length': '+2' }),
    'two lengths': head({ 'Content-Length': '2, 3' }),
    'pieces of another kind': head({ 'Content-Length': null, 'Transfer-Encoding': 'gzip, chunked' }),
    'a folded line': head().replace('\r\n\r\n', '\r\n more\r\n\r\n'),
    'a space before the colon': head().replace('Host:', 'Host :'),
    'a line feed in a value': head({ Host: '127.0.0.1:27615\nX: 1' }),
    'no first line': head({}, 'hello'),
    'another HTTP': head({}, 'POST /mcp HTTP/2.0'),
    'a whole address': head({}, 'POST http://127.0.0.1:27615/mcp HTTP/1.1'),
  };
  for (const [what, text] of Object.entries(refused)) assert.equal(http.parseHead(text), null, what);
});

test('web pages are kept out, and so is what isn’t a message', () => {
  const status = (headers, first) => http.refusal(http.parseHead(head(headers, first)), AT)?.status ?? 0;
  assert.equal(status(), 0);
  assert.equal(status({ Host: 'localhost:27615' }), 0);
  assert.equal(status({ 'Content-Type': 'application/json; charset=utf-8' }), 0);
  assert.equal(status({ Host: 'evil.example:27615' }), 403); // (its name pointed at this computer)
  assert.equal(status({ Host: '127.0.0.1:80' }), 403);
  assert.equal(status({ Host: null }), 403);
  assert.equal(status({ Origin: 'https://evil.example' }), 403);
  assert.equal(status({ Origin: 'null' }), 403);
  assert.equal(status({ Origin: 'http://127.0.0.1:27615' }), 403);
  assert.equal(status({}, 'POST / HTTP/1.1'), 404);
  assert.equal(status({}, 'GET /mcp HTTP/1.1'), 405);
  assert.equal(status({}, 'OPTIONS /mcp HTTP/1.1'), 405);
  assert.equal(status({ 'Content-Type': 'text/plain' }), 415); // (what a page may send without asking first)
  assert.equal(status({ 'Content-Type': null }), 415);
});

test('a body in pieces is put together', () => {
  const read = (text, max = 100) => {
    const got = http.readPieces(bytes(text), max);
    return typeof got === 'string' ? got : [Buffer.from(got.body).toString('latin1'), got.end];
  };
  assert.deepEqual(read('3\r\nabc\r\n2;x=1\r\nde\r\n0\r\n\r\nPOST'), ['abcde', 24]);
  assert.deepEqual(read('0\r\nTrailer: 1\r\n\r\n'), ['', 17]);
  for (const part of ['', '3', '3\r\nab', '3\r\nabc\r\n', '3\r\nabc\r\n0\r\n']) assert.equal(read(part), 'more', part);
  assert.equal(read('zz\r\nabc\r\n0\r\n\r\n'), 'bad');
  assert.equal(read('3\r\nabcd\r\n0\r\n\r\n'), 'bad');
  assert.equal(read('ffffffff\r\n'), 'long');
  assert.equal(read('6\r\nabcdef\r\n6\r\nabcdef\r\n0\r\n\r\n', 10), 'long');
});

test('an answer’s head says its length, and that it isn’t to be kept', () => {
  const text = http.answerHead(200, { length: 5, headers: { 'X-One': '1' } });
  assert.match(text, /^HTTP\/1\.1 200 OK\r\n/);
  assert.match(text, /\r\nContent-Length: 5\r\n/);
  assert.match(text, /\r\nCache-Control: no-store\r\n/);
  assert.match(text, /\r\nX-One: 1\r\n\r\n$/);
  assert.doesNotMatch(http.answerHead(202), /\r\nContent-Type:/);
});

test('a tool’s given what its schema has, and told in words what’s wrong', () => {
  const schema = {
    type: 'object',
    required: ['name'],
    properties: {
      name: { type: 'string', minLength: 1, maxLength: 5 },
      count: { type: 'integer', minimum: 1, maximum: 9, default: 3 },
      on: { type: 'boolean' },
      kind: { type: 'string', enum: ['a', 'b'] },
      list: { type: 'array', maxItems: 2, items: { type: 'number' } },
    },
  };
  assert.deepEqual(readArguments(schema, { name: 'x' }), { args: { name: 'x', count: 3 } });
  assert.deepEqual(readArguments(schema, { name: 'x', count: '4', on: 'false', list: ['1.5', 2], kind: null }).args, {
    name: 'x',
    count: 4,
    on: false,
    list: [1.5, 2],
  });
  const wrong = [
    [undefined, /name is needed/],
    [[], /object/],
    [{ name: '' }, /can't be empty/],
    [{ name: 'abcdef' }, /at most 5/],
    [{ name: 'x', count: 0 }, /at least 1/],
    [{ name: 'x', count: 1.5 }, /whole/],
    [{ name: 'x', count: 'many' }, /number/],
    [{ name: 'x', on: 1 }, /true or false/],
    [{ name: 'x', kind: 'c' }, /one of: a, b/],
    [{ name: 'x', list: [1, 2, 3] }, /at most 2/],
    [{ name: 'x', list: ['z'] }, /number/],
    [{ name: 'x', other: 1 }, /There's no other here. It takes: name, count/],
    [JSON.parse('{"name":"x","__proto__":1}'), /no __proto__/],
    [{ name: 'x', toString: 1 }, /no toString/],
  ];
  for (const [given, problem] of wrong) {
    const got = readArguments(schema, given);
    assert.equal(got.args, undefined, JSON.stringify(given));
    assert.match(got.problem, problem);
  }
});

/** What the browser would do for an agent, here: one tool, one tab. */
const SERVER = {
  info: { name: 'mosaic', title: 'Mosaic Browser', version: '1.2.3' },
  instructions: 'How to use it.',
  tools: () => [{ name: 'say' }],
  call: async (name, args) => {
    if (name === 'break') throw new Error('It broke');
    return name === 'say' ? { content: [{ type: 'text', text: `said ${args?.what}` }] } : null;
  },
  resources: () => [{ uri: 'mosaic://tab/t1', name: 't1' }],
  read: async (uri) => (uri === 'mosaic://tab/t1' ? { uri, mimeType: 'text/plain', text: 'Hello' } : null),
};
const send = (message, headers = {}, more = {}) =>
  mcp.answer(typeof message === 'string' ? message : JSON.stringify(message), SERVER, {
    headers: new Map(Object.entries(headers)),
    ...more,
  });
const ask = (method, params, id = 1) => ({ jsonrpc: '2.0', id, method, params });

test('an agent that begins with initialize is answered in its own version', async () => {
  for (const version of mcp.OLDER_VERSIONS) {
    const { status, body } = await send(ask('initialize', { protocolVersion: version, capabilities: {} }));
    assert.equal(status, 200);
    assert.equal(body.result.protocolVersion, version);
    assert.deepEqual(body.result.serverInfo, SERVER.info);
    assert.equal(body.result.instructions, SERVER.instructions);
  }
  // (One it doesn't know: the newest of those, for the client to take or not.)
  const other = await send(ask('initialize', { protocolVersion: '2031-01-01' }));
  assert.equal(other.body.result.protocolVersion, mcp.OLDER_VERSIONS[0]);

  assert.deepEqual(await send({ jsonrpc: '2.0', method: 'notifications/initialized' }), { status: 202, body: null });
  assert.deepEqual((await send(ask('ping'))).body, { jsonrpc: '2.0', id: 1, result: {} });
  const headers = { 'mcp-protocol-version': '2025-06-18' };
  assert.deepEqual((await send(ask('tools/list'), headers)).body.result, { tools: [{ name: 'say' }] });
  const called = await send(ask('tools/call', { name: 'say', arguments: { what: 'hi' } }, 'x'), headers);
  assert.equal(called.body.id, 'x');
  assert.equal(called.body.result.content[0].text, 'said hi');
  assert.equal((await send(ask('resources/list'))).body.result.resources.length, 1);
  assert.equal((await send(ask('resources/read', { uri: 'mosaic://tab/t1' }))).body.result.contents[0].text, 'Hello');
  assert.equal((await send(ask('tools/list'), { 'mcp-protocol-version': '1999-01-01' })).status, 400);
});

const MODERN = '2026-07-28';
const meta = (version = MODERN) => ({
  _meta: {
    'io.modelcontextprotocol/protocolVersion': version,
    'io.modelcontextprotocol/clientCapabilities': {},
  },
});
const modern = (method, params = {}, headers = {}) =>
  send(ask(method, { ...params, ...meta() }), {
    'mcp-protocol-version': MODERN,
    'mcp-method': method,
    ...headers,
  });

test('an agent of the newest protocol is answered request by request', async () => {
  const hello = (await modern('server/discover')).body.result;
  assert.equal(hello.resultType, 'complete');
  assert.deepEqual(hello.supportedVersions, [...mcp.VERSIONS, ...mcp.OLDER_VERSIONS]);
  assert.deepEqual(hello._meta['io.modelcontextprotocol/serverInfo'], SERVER.info);
  const tools = (await modern('tools/list')).body.result;
  assert.equal(tools.tools.length, 1);
  assert.equal(tools.cacheScope, 'private');
  const said = await modern('tools/call', { name: 'say', arguments: { what: 'hi' } }, { 'mcp-name': 'say' });
  assert.equal(said.body.result.content[0].text, 'said hi');
  // (A name in a header, coded since it isn't plain.)
  const coded = `=?base64?${Buffer.from('mosaic://tab/t1').toString('base64')}?=`;
  const read = await modern('resources/read', { uri: 'mosaic://tab/t1' }, { 'mcp-name': coded });
  assert.equal(read.body.result.contents[0].text, 'Hello');
});

test('a modern request’s headers say what it says', async () => {
  const wrong = async (answered, status, code) => {
    const { status: got, body } = await answered;
    assert.deepEqual([got, body.error.code], [status, code], body.error.message);
  };
  const { badHeaders, badParams, badVersion, noMethod } = mcp.CODES;
  await wrong(modern('tools/list', {}, { 'mcp-method': 'tools/call' }), 400, badHeaders);
  await wrong(modern('tools/list', {}, { 'mcp-protocol-version': '2025-06-18' }), 400, badHeaders);
  await wrong(modern('tools/call', { name: 'say' }, { 'mcp-name': 'other' }), 400, badHeaders);
  await wrong(modern('tools/call', { name: 'say' }), 400, badHeaders);
  await wrong(send(ask('tools/list', meta())), 400, badHeaders);
  await wrong(send(ask('server/discover'), { 'mcp-protocol-version': MODERN }), 400, badParams);
  await wrong(
    send(ask('tools/list', meta('2031-01-01')), { 'mcp-protocol-version': '2031-01-01', 'mcp-method': 'tools/list' }),
    400,
    badVersion,
  );
  await wrong(modern('ping'), 404, noMethod);
  // (Through the bridge there are no headers to check.)
  const bridged = await send(ask('tools/list', meta()), {}, { bridged: true });
  assert.equal(bridged.status, 200);
});

test('what isn’t a message, or can’t be done, is said so', async () => {
  const code = async (message, headers) => (await send(message, headers)).body.error.code;
  const { notJson, notAMessage, noMethod, badParams, failed } = mcp.CODES;
  assert.equal(await code('{'), notJson);
  assert.equal(await code('[]'), notAMessage);
  assert.equal(await code('1'), notAMessage);
  assert.equal(await code({ id: 1, method: 'ping' }), notAMessage);
  assert.equal(await code({ jsonrpc: '2.0', id: {}, method: 'ping' }), notAMessage);
  assert.equal(await code({ ...ask('ping'), params: [] }), badParams);
  assert.equal(await code(ask('no/such')), noMethod);
  assert.equal(await code(ask('tools/call', { name: 'none' })), badParams);
  assert.equal(await code(ask('tools/call', {})), badParams);
  assert.equal(await code(ask('resources/read', { uri: 'mosaic://tab/t9' })), badParams);
  // A fault of ours: said as one, with nothing of what it was (which the console has).
  const said = console.error;
  console.error = () => {};
  try {
    const { body } = await send(ask('tools/call', { name: 'break' }));
    assert.equal(body.error.code, failed);
    assert.doesNotMatch(body.error.message, /broke/);
  } finally {
    console.error = said;
  }
});

test('several messages at once are answered in their order', async () => {
  const { status, body } = await send([
    ask('ping', {}, 1),
    { jsonrpc: '2.0', method: 'notifications/x' },
    ask('no', {}, 2),
  ]);
  assert.equal(status, 200);
  assert.deepEqual(
    body.map((each) => [each.id, Boolean(each.error)]),
    [
      [1, false],
      [2, true],
    ],
  );
  assert.deepEqual(await send([{ jsonrpc: '2.0', method: 'notifications/x' }]), { status: 202, body: null });
  assert.equal((await send(Array.from({ length: 21 }, (_, i) => ask('ping', {}, i)))).status, 400);
});

test('each access allows what the ones before it do', () => {
  const { allows, ACCESS } = access;
  assert.deepEqual(
    ACCESS.map((has) => ACCESS.map((needs) => allows(has, needs))),
    [
      [true, false, false],
      [true, true, false],
      [true, true, true],
    ],
  );
  for (const none of [undefined, null, '', 'all', 'constructor']) assert.equal(allows(none, 'look'), false);
});

test('an agent goes to websites, and to files only with full access', () => {
  const { addressProblem } = access;
  for (const url of ['https://example.com/', 'http://localhost:3000/', 'about:blank'])
    assert.equal(addressProblem(url, 'browse'), null, url);
  assert.equal(addressProblem('file:///C:/x.html', 'full'), null);
  assert.match(addressProblem('file:///C:/x.html', 'browse'), /full access/);
  for (const url of [
    'about:config',
    'about:blank#x',
    'chrome://mosaic/content/ui/pages/settings.html',
    'resource://gre/',
    'javascript:alert(1)',
    'data:text/html,x',
    'view-source:https://example.com/',
    'moz-extension://x/',
    'not an address',
  ])
    assert.notEqual(addressProblem(url, 'full'), null, url);
});

test('the browser’s own files are out of reach, however their path is put', () => {
  const guarded = ['C:\\Users\\Me\\AppData\\Roaming\\Mosaic\\Profiles', 'D:\\p\\x.default'];
  const problem = (file) => access.fileProblem(file, guarded);
  for (const fine of ['C:\\Users\\Me\\Pictures\\a.png', 'D:\\p\\x.default-2\\a.txt', 'D:\\p', 'C:\\a~b\\c.txt'])
    assert.equal(problem(fine), null, fine);
  for (const own of [
    'C:\\Users\\Me\\AppData\\Roaming\\Mosaic\\Profiles',
    'c:/users/me/appdata/roaming/mosaic/profiles/a/logins.json',
    'C:\\Users\\Me\\AppData\\Roaming\\Mosaic\\Profiles. \\a',
    'D:\\p\\.\\\\X.DEFAULT\\key4.db',
  ])
    assert.match(problem(own) ?? '', /browser's own/, own);
  // Other computers', and ways to write a path that ends up elsewhere.
  for (const other of [
    '\\\\server\\share\\a.txt',
    '//server/share',
    '\\\\?\\C:\\a',
    'C:\\\\server\\a',
    'C:\\Users\\Me\\APPDAT~1\\x',
    'C:\\..\\Users\\Me\\a.txt',
    'C:\\Users\\Me\\Pictures\\..\\a.txt',
    'C:..\\..\\a.txt',
    'C:a.txt',
    'a.txt',
    '\\Users\\Me\\a.txt',
    'C:\\Users\\Me\\AppData::$INDEX_ALLOCATION\\Roaming\\a',
    'C:\\a.txt:hidden',
    'C:\\a\\*',
    '',
  ])
    assert.notEqual(problem(other), null, other);
  // By a link or a short name, it's where it leads that counts.
  const short = 'C:\\Users\\RUNNER~1\\AppData\\Local\\Temp\\a.png';
  assert.notEqual(problem(short), null);
  assert.equal(access.fileProblem(short, guarded, 'C:\\Users\\runneradmin\\AppData\\Local\\Temp\\a.png'), null);
  assert.match(
    access.fileProblem('D:\\p\\XDEFAU~1\\key4.db', guarded, 'D:\\p\\x.default\\key4.db') ?? '',
    /browser's own/,
  );
  assert.notEqual(access.fileProblem('C:\\a\\..\\RUNNER~1\\a.png', guarded, 'C:\\a.png'), null);
  assert.equal(access.fileProblem('C:\\link\\a.png', guarded, 'C:\\Users\\Me\\Pictures\\a.png'), null);
  assert.match(access.fileProblem('C:\\link\\key4.db', guarded, 'd:\\P\\x.default\\key4.db') ?? '', /browser's own/);
});

test('on Linux too: the browser’s own files however their path is put, and what’s no file of a disk', () => {
  const guarded = ['/home/me/.mosaic-browser', '/mnt/p/x.default'];
  const problem = (file, real = null) => access.fileProblem(file, guarded, real, true);
  for (const fine of [
    '/home/me/Pictures/a.png',
    '/home/me/.mosaic-browser-2/a.txt',
    '/mnt/p',
    '/home/me/What: a "name"? *.txt',
    '/home/me/a\\b.txt',
    '/home/me/..a/b...',
    '/run/media/me/USB/a.png',
    '/home/me/proc/a',
  ])
    assert.equal(problem(fine), null, fine);
  for (const own of [
    '/home/me/.mosaic-browser',
    '/home/me/.mosaic-browser/',
    '/home/me/.mosaic-browser/a/passwords.vault',
    '/home/./me//.mosaic-browser/a',
    '/home/me/.Mosaic-Browser/a',
    '/mnt/p/x.default/key4.db',
  ])
    assert.match(problem(own) ?? '', /browser's own/, own);
  for (const other of [
    '/proc/self/mem',
    '/proc',
    '/dev/zero',
    '/sys/kernel',
    '/run/user/1000/gvfs/smb-share:server=a,share=b/c.txt',
    '/./proc/self/environ',
  ])
    assert.match(problem(other) ?? '', /ordinary files/, other);
  for (const wrong of [
    '',
    'a.txt',
    './a.txt',
    '~/a.txt',
    '//server/share/a',
    '/home/me/../me/a',
    '/home/me/a\0b',
    'C:\\a.txt',
  ])
    assert.notEqual(problem(wrong), null, wrong);
  // By a link, it's where it leads that counts.
  assert.match(problem('/tmp/link/key4.db', '/mnt/p/x.default/key4.db') ?? '', /browser's own/);
  assert.match(problem('/tmp/link', '/proc/1/environ') ?? '', /ordinary files/);
  assert.equal(problem('/tmp/link/a.png', '/home/me/Pictures/a.png'), null);
  // Windows' rules are as they were: a path of Linux's isn't one there.
  assert.notEqual(access.fileProblem('/home/me/a.png', guarded), null);
});

test('the settings an agent may change: how things look by itself, what guards the user once asked', () => {
  const { settingAccess, ASKED_SETTINGS } = access;
  for (const key of ['theme', 'sidebar.side', 'newtab.blur', 'gaming.auto'])
    assert.equal(settingAccess(key), 'free', key);
  for (const key of ['searchEngine', 'httpsOnly', 'tracking.enabled']) assert.equal(settingAccess(key), 'ask', key);
  // Never what lets agents in, what keeps the user's secrets, or what isn't there.
  for (const key of ['agents.on', 'agents.paused', 'agents.port', 'sidebar.', 'vault', 'constructor', '', 'themes'])
    assert.equal(settingAccess(key), null, key);
  // (The user's asked by its name in Settings: there has to be one.)
  const settings = fs.readFileSync(
    path.join(__dirname, '../../mosaic/browser/locales/en-US/mosaic/settings.ftl'),
    'utf8',
  );
  for (const [key, id] of Object.entries(ASKED_SETTINGS))
    assert.ok(new RegExp(`^${id} = \\S`, 'm').test(settings), `${key}: no text ${id}`);
});

test('the commands an agent may use are the browser’s, and none that lets agents on or keeps secrets', () => {
  const known = new Set(COMMANDS.map((command) => command.id));
  for (const id of access.AGENT_COMMANDS) assert.ok(known.has(id), `no such command: ${id}`);
  const uses = new Set(access.AGENT_COMMANDS);
  for (const id of [
    'toggle-agents-paused',
    'passwords',
    'payment-methods',
    'addresses',
    'new-private-tab',
    'quit',
    'clear-browsing-data',
  ])
    assert.ok(!uses.has(id), id);
});
