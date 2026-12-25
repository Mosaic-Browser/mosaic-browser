/**
 * @file
 * What 1.1.3 kept of torrents, read as they're cleared
 * (core/old-torrents.sys.mjs): Transmission's files, and which torrents
 * hadn't finished.
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ours } = require('./support');

const { bdecode, unfinishedTorrent } = ours('modules/core/old-torrents.sys.mjs');

const bytes = (/** @type {string} */ text) => new TextEncoder().encode(text);

/**
 * A value bencoded, as Transmission's files are.
 *
 * @param {*} value a number, a string, an array or an object
 * @returns {string}
 */
function bencoded(value) {
  if (typeof value === 'number') return `i${value}e`;
  if (typeof value === 'string') return `${bytes(value).length}:${value}`;
  if (Array.isArray(value)) return `l${value.map(bencoded).join('')}e`;
  const keys = Object.keys(value).sort();
  return `d${keys.map((key) => bencoded(key) + bencoded(value[key])).join('')}e`;
}

const file = (/** @type {*} */ value) => bytes(bencoded(value));
const ID = 'a'.repeat(40);
const MAGNET = `magnet:?xt=urn:btih:${ID}&dn=A+film&tr=http%3A%2F%2Fexample.com`;

test('bencoded files are read, and a damaged one refused', () => {
  const read = bdecode(bytes('d3:agei-3e4:listl0:2:\u00e9e4:moredee'));
  assert.equal(read.get('age'), -3);
  assert.deepEqual(
    read.get('list').map((/** @type {Uint8Array} */ one) => new TextDecoder().decode(one)),
    ['', '\u00e9'],
  );
  assert.equal(read.get('more').size, 0);
  for (const damaged of ['', 'd', 'i1', 'ixe', '9:short', '-1:', 'd3:abc', 'li1e', '1', 'l'.repeat(5000)])
    assert.throws(() => bdecode(bytes(damaged)), undefined, JSON.stringify(damaged));
});

test('a torrent that had finished isn’t one to go on with; one that hadn’t is, by its name and folder', () => {
  const torrent = file({ info: { name: 'A film' } });
  const done = { 'done-date': 1700000000, progress: { blocks: 'all' } };
  assert.equal(unfinishedTorrent({ id: ID, torrent, resume: file(done) }), null);
  // Some of its files not wanted: all that was had come.
  assert.equal(
    unfinishedTorrent({ id: ID, torrent, resume: file({ ...done, dnd: [0, 1], progress: { blocks: 'xx' } }) }),
    null,
  );
  // More of it asked for since, or gone from the disk and checked again.
  assert.ok(unfinishedTorrent({ id: ID, torrent, resume: file({ ...done, dnd: [0, 0], progress: { blocks: 'xx' } }) }));
  const going = file({ 'done-date': 0, name: 'Film \u00e9', destination: 'D:\\Films' });
  assert.deepEqual(unfinishedTorrent({ id: ID, torrent, resume: going }), {
    name: 'Film \u00e9',
    folder: 'D:\\Films',
    magnet: '',
  });
});

test('with no word of how far it had come, or a damaged file, it’s kept all the same', () => {
  const torrent = file({ info: { name: 'A film' } });
  assert.equal(unfinishedTorrent({ id: ID, torrent })?.name, 'A film');
  assert.equal(unfinishedTorrent({ id: ID, torrent, resume: bytes('d4:name') })?.name, 'A film');
  assert.equal(unfinishedTorrent({ id: ID, torrent: bytes('nothing of the kind') })?.name, ID);
});

test('a magnet link alone: its link and name, on a line each; nothing else taken for one', () => {
  assert.deepEqual(unfinishedTorrent({ id: ID, magnet: `${MAGNET}\n` }), {
    name: 'A film',
    folder: '',
    magnet: MAGNET,
  });
  assert.equal(unfinishedTorrent({ id: ID, magnet: 'https://example.com/' })?.magnet, '');
  const resume = file({ name: 'Two\r\nlines\u2028here', destination: 'D:\\a\nb' });
  assert.deepEqual(unfinishedTorrent({ id: ID, magnet: MAGNET, resume }), {
    name: 'Two lines here',
    folder: 'D:\\a b',
    magnet: MAGNET,
  });
  assert.equal(unfinishedTorrent({ id: ID, resume: file({ name: 'x'.repeat(5000) }) })?.name.length, 200);
});
