/**
 * @file
 * Shields' cleaning of addresses (modules/shields/tracking-links.sys.mjs).
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ours } = require('./support');

const { debounce, stripTracking, withoutRemoved } = ours('modules/shields/tracking-links.sys.mjs');

/**
 * Where a tracking link is going.
 *
 * @param {string} address
 * @returns {string|null}
 */
const going = (address) => debounce(new URL(address))?.href ?? null;

/**
 * An address with its tracking parameters taken off (and whether it's said
 * to have had any, checked).
 *
 * @param {string} address
 * @returns {string}
 */
function stripped(address) {
  const u = new URL(address);
  const had = stripTracking(u);
  assert.equal(had, u.href !== new URL(address).href, `whether it had any: ${address}`);
  return u.href;
}

test('a link through a tracker goes straight where it was going', () => {
  const to = 'https://example.com/a?b=c';
  const said = encodeURIComponent(to);
  for (const link of [
    `https://www.google.com/url?q=${said}&sa=U`,
    `https://www.google.co.uk/url?url=${said}`,
    `https://google.com.au/url?q=${said}`,
    `https://www.google.de/url?q=${said}`,
    `https://l.facebook.com/l.php?u=${said}&h=x`,
    `https://out.reddit.com/t3_x?url=${said}`,
    `https://href.li/?${to}`,
    `https://disq.us/url?url=${encodeURIComponent(`${to}:aBc-1`)}`,
  ])
    assert.equal(going(link), to, link);
});

test("a link that isn't one, or doesn't say a web address, is left", () => {
  for (const link of [
    'https://www.google.com/search?q=https%3A%2F%2Fexample.com',
    'https://google.com.evil.example/url?q=https%3A%2F%2Fexample.com',
    'https://www.google.com/url?sa=U',
    'https://www.google.com/url?q=cats',
    'https://www.google.com/url?q=javascript%3Aalert(1)',
    'https://l.facebook.com/l.php?u=file%3A%2F%2F%2FC%3A%2Fx',
    'https://href.li/?%E0%A4%A',
  ])
    assert.equal(going(link), null, link);
});

test("tracking parameters go, and the rest stays as it's written", () => {
  assert.equal(stripped('https://example.com/?fbclid=1'), 'https://example.com/');
  assert.equal(
    stripped('https://example.com/?q=a%20b+c&gclid=1&x=%E9&empty&msclkid=2#part'),
    'https://example.com/?q=a%20b+c&x=%E9&empty#part',
  );
  assert.equal(stripped('https://example.com/?a=1&a=2'), 'https://example.com/?a=1&a=2');
});

test("a site's own tracking parameters go there alone", () => {
  assert.equal(stripped('https://x.com/a/status/1?s=20&t=abc'), 'https://x.com/a/status/1');
  assert.equal(stripped('https://music.youtube.com/watch?v=1&si=abc'), 'https://music.youtube.com/watch?v=1');
  assert.equal(stripped('https://example.com/?s=20&t=abc&si=1'), 'https://example.com/?s=20&t=abc&si=1');
  assert.equal(stripped('https://notx.com/?s=20'), 'https://notx.com/?s=20');
});

test('what a list took off goes, without the rest being written again', () => {
  const url = 'https://example.com/?q=adblock%20test&utm_source=x';
  assert.equal(withoutRemoved(url, 'https://example.com/?q=adblock%2520test'), 'https://example.com/?q=adblock%20test');
  assert.equal(withoutRemoved(url, undefined), null);
  assert.equal(withoutRemoved(url, url), null);
  assert.equal(withoutRemoved(url, 'https://example.com/'), 'https://example.com/');
  assert.equal(withoutRemoved(url, 'https://other.example/?q=1'), 'https://other.example/?q=1');
});
