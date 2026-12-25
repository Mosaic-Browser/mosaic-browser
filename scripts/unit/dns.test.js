/**
 * @file
 * DNS as it's sent, and a Linux computer's servers (modules/core/dns.sys.mjs).
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ours } = require('./support');

const { AUTHENTIC, CHECKING_DISABLED, isSystemds, nameservers, query, readAnswer } = ours('modules/core/dns.sys.mjs');

/**
 * An answer's first bytes, which are all that's read of one.
 *
 * @param {object} [of]
 * @returns {Uint8Array}
 */
const answer = ({ id = 0, code = 0, flags = 0, records = 1, reply = 0x80 } = {}) =>
  new Uint8Array([id >> 8, id & 0xff, reply | 1, flags | code, 0, 1, records >> 8, records & 0xff, 0, 0, 0, 0]);

test('a query asks for a name’s IPv4 address, with nothing of the user’s address', () => {
  const bytes = query('example.com', AUTHENTIC | CHECKING_DISABLED, 0xabcd);
  assert.deepEqual([...bytes.slice(0, 12)], [0xab, 0xcd, 1, 0x30, 0, 1, 0, 0, 0, 0, 0, 1]);
  assert.equal(Buffer.from(bytes.slice(12, 25)).toString('latin1'), '\x07example\x03com\0');
  assert.deepEqual([...bytes.slice(25, 29)], [0, 1, 0, 1], 'not an A record, of the internet');
  assert.deepEqual([...bytes.slice(29)], [0, 0, 41, 16, 0, 0, 0, 0, 0, 0, 8, 0, 8, 0, 4, 0, 1, 0, 0]);
  assert.deepEqual([...query('example.com').slice(0, 4)], [0, 0, 1, 0], 'over HTTPS its id isn’t 0');
});

test('an answer says whether there’s an address, a failure, and that it checks out', () => {
  assert.deepEqual(readAnswer(answer()), { answered: true, refused: false, authentic: false });
  assert.deepEqual(readAnswer(answer({ flags: AUTHENTIC })), { answered: true, refused: false, authentic: true });
  assert.deepEqual(readAnswer(answer({ code: 2, records: 0, flags: AUTHENTIC })), {
    answered: false,
    refused: true,
    authentic: false,
  });
  const none = { answered: false, refused: false, authentic: false };
  assert.deepEqual(readAnswer(answer({ code: 3, records: 0 })), none, 'no such name taken for a failure');
  assert.deepEqual(readAnswer(answer({ records: 0 })), none, 'no address taken for one');
});

test('what isn’t the answer to the query isn’t read as one', () => {
  assert.ok(readAnswer(answer({ id: 0x1234 }), 0x1234));
  assert.equal(readAnswer(answer({ id: 0x1235 }), 0x1234), null, 'another query’s');
  assert.equal(readAnswer(answer({ reply: 0 })), null, 'a query');
  assert.equal(readAnswer(answer().slice(0, 11)), null, 'cut short');
});

test('a resolv.conf’s servers, in order', () => {
  const text = [
    '# nameserver 9.9.9.9',
    'nameserver 192.168.50.1',
    '  nameserver\t2620:fe::fe   # with a word after it',
    'nameserver fe80::1%eth0',
    'nameserver',
    'search lan',
    'options edns0 trust-ad',
    'nameserver 1.1.1.1;another',
  ].join('\n');
  assert.deepEqual(nameservers(text), ['192.168.50.1', '2620:fe::fe', '1.1.1.1']);
  assert.deepEqual(nameservers(''), []);
});

test('systemd’s own server is told from another of this computer’s', () => {
  assert.ok(isSystemds('127.0.0.53') && isSystemds('127.0.0.54'));
  assert.ok(!isSystemds('127.0.0.1') && !isSystemds('192.168.50.1'));
});
