/**
 * @file
 * Shields: a filter list's text read, and what's taken out of one that isn't
 * uBlock Origin's own before it goes into the engines
 * (modules/shields/list-text.sys.mjs), and the lists offered
 * (ShieldsCatalogue.sys.mjs).
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ours } = require('./support');

const lists = ours('modules/shields/list-text.sys.mjs');
const { CATEGORIES, LISTS, PRESETS, UBLOCK_CORE } = ours('modules/ShieldsCatalogue.sys.mjs');

const RESOURCES = JSON.stringify({
  scriptlets: [
    { name: 'set-constant.js', aliases: ['set.js'] },
    { name: 'trusted-replace-node-text.js', aliases: ['rpnt.js', 'replace-node-text.js'], requiresTrust: true },
  ],
});

/**
 * What's left of a list's lines in the main engine.
 *
 * @param {string} text
 * @param {boolean} [trusted=false] one of uBlock Origin's own lists
 * @returns {string[]}
 */
const left = (text, trusted = false) => lists.prepare(text, trusted).main.split('\n').filter(Boolean);

// (First: it's about before noteScriptlets has been called.)
test("until it's known which scriptlets there are, other lists run none", () => {
  const line = 'example.com##+js(set, a, 1)';
  assert.deepEqual(left(line), []);
  assert.deepEqual(left(line, true), [line]);
  lists.noteScriptlets('not JSON');
  assert.deepEqual(left(line), []);
});

test("a list runs the scriptlets it may: not a trusted one, by any of its names, nor one that isn't there", () => {
  lists.noteScriptlets(RESOURCES);
  for (const name of ['set', 'set.js', 'set-constant', "'set'"])
    assert.equal(left(`example.com##+js(${name}, a, 1)`).length, 1, name);
  for (const name of ['trusted-replace-node-text', 'rpnt', 'RPNT.js', 'replace-node-text', "'rpnt'", 'no-such-one'])
    assert.deepEqual(left(`example.com##+js(${name}, a, b, c)`), [], name);
  assert.equal(left('example.com#@#+js(rpnt, a, b, c)').length, 1, 'an exception only stops one');
});

test("uBlock Origin's own lists run trusted ones, on the sites they name", () => {
  assert.equal(left('example.com##+js(trusted-replace-node-text, a, b, c)', true).length, 1);
  assert.deepEqual(left('##+js(trusted-replace-node-text, a, b, c)', true), []);
});

test('a filter written over several lines is checked whole', () => {
  assert.deepEqual(left('example.com##+js( \\\n    rpnt, a, b, c)'), []);
  assert.deepEqual(lists.linesAsRead(['a \\', '    b \\', '    c', ' d ']), ['abc', 'd']);
  // (Five spaces: not a continuation, as the engine has it.)
  assert.deepEqual(lists.linesAsRead(['a \\', '     b']), ['a', 'b']);
  for (const line of lists.linesAsRead(['x \\ \\', 'y \\', '    z \\'])) assert.doesNotMatch(line, /^ | \\$/);
});

test('a filter that could send something somewhere is left out of other lists', () => {
  for (const line of [
    'example.com##a:style(background: url(https://evil.example/))',
    'example.com##a:style(background: image-set("https://evil.example/"))',
    'example.com##a:style(color: red} body{color: red)',
    'example.com##a{color:red}',
    '||example.com^$csp=default-src *; report-uri https://evil.example/',
    '||example.com^$csp=default-src *; report\\-uri https://evil.example/',
  ]) {
    assert.deepEqual(left(line), [], line);
    assert.deepEqual(left(line, true), [line]);
  }
  for (const line of [
    'example.com##.ad',
    'example.com##[style="a:1;b:2"]',
    'example.com##.ad:style(color: red !important)',
    '||ads.example^',
  ])
    assert.deepEqual(left(line), [line]);
});

test("a scriptlet's arguments can't end the string they're put in", () => {
  const written = 'example.com##+js(set, a, `${alert(1)}`)';
  const [line] = left(written);
  assert.doesNotMatch(line.slice(line.indexOf('#')), /[`$]/);
  assert.equal(decodeURIComponent(line), written);
});

test("!#if: what's for other browsers is left out, however it's nested", () => {
  const here = (text) => [...lists.linesHere(text)];
  assert.deepEqual(here('a\n!#if env_firefox\nb\n!#else\nc\n!#endif\nd'), ['a', 'b', 'd']);
  assert.deepEqual(here('!#if env_mobile\na\n!#if env_firefox\nb\n!#endif\nc\n!#endif\nd'), ['d']);
  const holds = (condition) => here(`!#if ${condition}\nyes\n!#endif`).length === 1;
  assert.equal(holds('!env_mobile'), true);
  assert.equal(holds('env_mobile || env_firefox && ext_ublock'), true);
  assert.equal(holds('(env_mobile || env_firefox) && !ext_ublock'), false);
  assert.equal(holds('something_new'), false);
});

test('a filter for pop-ups goes to their engine, and what else it names to the main one', () => {
  assert.deepEqual(lists.prepare('||ads.example^$popup', false), { main: '', popups: '||ads.example^$other' });
  assert.deepEqual(lists.prepare('||ads.example^$popup,script,third-party', false), {
    main: '||ads.example^$script,third-party',
    popups: '||ads.example^$third-party,other',
  });
  assert.deepEqual(lists.prepare('||ads.example^$~popup', false), { main: '||ads.example^', popups: '' });
  assert.deepEqual(lists.prepare('example.com##.popup', false), { main: 'example.com##.popup', popups: '' });
});

test('$removeparam with no type is for pages alone', () => {
  assert.deepEqual(left('$removeparam=utm_source'), ['$removeparam=utm_source,document']);
  for (const line of ['$removeparam=x,script', '@@||example.com^$removeparam=x', 'example.com##.removeparam'])
    assert.deepEqual(left(line), [line]);
});

test('what a list says of itself', () => {
  const text = [
    '[Adblock Plus 2.0]',
    '! Title: Some list ',
    '! Version: 2026.12',
    '! Last modified: 2026-11-06 22:25 UTC',
    '',
    '||a^',
    '##.ad',
    '# a note',
  ].join('\n');
  assert.equal(lists.titleOf(text), 'Some list');
  assert.equal(lists.versionOf(text), '2026.12');
  assert.equal(lists.updatedOf(text), Date.UTC(2026, 10, 6, 22, 25));
  assert.equal(lists.ruleCount(text), 2);
  assert.equal(lists.notAList(text), null);
  assert.equal(lists.notAList('<!doctype html>'), 'settings-adblock-web-page');
  assert.equal(lists.notAList('! only a comment'), 'settings-adblock-no-filters');
});

test("when a list says it was changed: by its own zone, by the server if it doesn't say, not in years to come", () => {
  assert.equal(lists.updatedOf('! Updated: 07 Nov 2026 17:23 UTC+7'), Date.UTC(2026, 10, 7, 10, 23));
  const server = 'Fri, 06 Nov 2026 00:00:00 GMT';
  assert.equal(lists.updatedOf('! Last modified: %timestamp%', server), Date.UTC(2026, 10, 6));
  assert.equal(lists.updatedOf('! Last modified: 1 Jan 2999'), 0);
});

test("the lists offered: one of each key, all https, and each level's are among them", () => {
  const keys = new Set(LISTS.map((list) => list.key));
  assert.equal(keys.size, LISTS.length);
  for (const list of LISTS) {
    assert.ok(CATEGORIES.includes(list.category), list.key);
    for (const url of [list.url].flat()) assert.match(url, /^https:/, list.key);
    if (list.includedIn) assert.ok(keys.has(list.includedIn), list.key);
  }
  for (const key of [...UBLOCK_CORE, ...Object.values(PRESETS).flat()]) assert.ok(keys.has(key), key);
  const within = (level, above) => PRESETS[level].every((key) => PRESETS[above].includes(key));
  assert.ok(within('minimum', 'balanced') && within('balanced', 'maximum'), 'a higher level has less');
});
