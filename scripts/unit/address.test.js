/**
 * @file
 * What's typed in the address bar, as somewhere to go or a search
 * (modules/core/url.sys.mjs), a page's selected text that's an address
 * (context-menu.sys.mjs), and a secure DNS address as it's typed
 * (DnsProviders.sys.mjs).
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ours, prefs } = require('./support');

const url = ours('modules/core/url.sys.mjs');
const { pageMenuItems } = ours('modules/core/context-menu.sys.mjs');
const dns = ours('modules/DnsProviders.sys.mjs');

test('an address goes there, with or without its scheme', () => {
  const goes = {
    'example.com': 'https://example.com',
    '  example.com/a?b=c#d  ': 'https://example.com/a?b=c#d',
    'example.com:8443': 'https://example.com:8443',
    'example.co.uk': 'https://example.co.uk',
    'http://example.com': 'http://example.com/',
    'about:config': 'about:config',
    localhost: 'http://localhost',
    'localhost:3000/x': 'http://localhost:3000/x',
    '192.168.1.1': 'http://192.168.1.1',
    '[::1]:8080': 'http://[::1]:8080',
    'abcdefghij.onion': 'http://abcdefghij.onion',
    'пример.рф': 'https://пример.рф',
    'C:\\Users\\a b\\x.txt': 'file:///C:/Users/a%20b/x.txt',
  };
  for (const [typed, to] of Object.entries(goes))
    assert.deepEqual(url.normalizeInput(typed), { url: to, isSearch: false }, typed);
});

test('anything else is searched for', () => {
  for (const typed of [
    'cats',
    'two words',
    'node.js',
    'index.html',
    'what is example.com',
    'john@example.com',
    'https://not valid',
    'javascript:alert(1)',
  ]) {
    const search = `https://www.google.com/search?q=${encodeURIComponent(typed)}`;
    assert.deepEqual(url.normalizeInput(typed), { url: search, isSearch: true }, typed);
  }
  for (const nothing of ['', '   ', null, undefined]) assert.equal(url.normalizeInput(nothing), null);
});

test("a name Firefox's settings say is local is an address", () => {
  assert.equal(url.normalizeInput('printer.test').isSearch, true);
  prefs.set('browser.fixup.domainsuffixwhitelist.test', true);
  assert.deepEqual(url.normalizeInput('printer.test'), { url: 'https://printer.test', isSearch: false });
  prefs.clear();
});

test("the engine searched in: the one chosen, or the default for one that isn't there", () => {
  assert.equal(url.setSearchEngine('duckduckgo').id, 'duckduckgo');
  assert.equal(url.searchUrl(' a&b '), 'https://duckduckgo.com/?q=a%26b');
  assert.equal(url.setSearchEngine('no such engine').id, 'google');
  assert.equal(url.searchEngine().id, 'google');
});

test("a page's site: its host without www, its registrable domain, or none", () => {
  assert.equal(url.webSite('https://WWW.Example.com/a'), 'example.com');
  assert.equal(url.webSite('file:///C:/x'), null);
  assert.equal(url.shownHost('not an address'), '');
  assert.equal(url.baseDomain('https://login.shop.example.co.uk/'), 'example.co.uk');
  // (Each name under github.io is someone else's site.)
  assert.equal(url.baseDomain('https://someone.github.io/'), 'someone.github.io');
  assert.equal(url.baseDomain('https://192.168.1.1/'), null);
  assert.equal(url.baseDomain('about:config'), null);
});

test("selected text opens as an address only if it's a web one", () => {
  const ids = (selectionText) => pageMenuItems({ selectionText, editFlags: {} }, {}).map((item) => item.id ?? item);
  const plain = ids('two words');
  assert.notDeepEqual(ids('example.com/page'), plain, 'an address is offered nothing more');
  // (The page chose the text: never the browser's own pages, files, or code.)
  for (const text of ['about:config', 'file:///C:/x', 'data:text/html,x', 'javascript:alert(1)', 'Node.js'])
    assert.deepEqual(ids(text), plain, text);
});

test('a secure DNS address: https, with a host, and no name or password in it', () => {
  assert.equal(dns.dnsAddress(' dns.example.com/dns-query{?dns} '), 'https://dns.example.com/dns-query');
  for (const typed of [
    '',
    'http://dns.example.com/',
    'https://me:secret@dns.example.com/',
    'localhost',
    'a b',
    `example.com/${'a'.repeat(600)}`,
  ])
    assert.equal(dns.dnsAddress(typed), null, typed);
});

test('the DNS providers offered: one of each id and address, all https, the default among them', () => {
  const ids = dns.DNS_PROVIDERS.map((one) => one.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const one of dns.DNS_PROVIDERS) {
    assert.equal(dns.dnsAddress(one.url), one.url, one.id);
    assert.ok(dns.DNS_GROUPS.includes(one.group), one.id);
    assert.equal(dns.dnsProviderAt(one.url), one, `two at ${one.url}`);
  }
  assert.ok(dns.dnsProvider(dns.DEFAULT_DNS));
});
