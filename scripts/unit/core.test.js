/**
 * @file
 * The small rules: the vault's ChaCha20 (modules/ChaCha20.sys.mjs), keyboard
 * shortcuts (core/commands.sys.mjs), when tabs rest (core/rest-times.sys.mjs)
 * and the easing that keeps pace with CSS (core/easing.sys.mjs).
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { ours } = require('./support');

const { chacha20 } = ours('modules/ChaCha20.sys.mjs');
const { COMMANDS, keyLabel, setCustomKeys, whyNot } = ours('modules/core/commands.sys.mjs');
const rest = ours('modules/core/rest-times.sys.mjs');
const { cubicBezier } = ours('modules/core/easing.sys.mjs');

test('ChaCha20 gives what RFC 8439 says it does (2.4.2)', () => {
  const key = Uint8Array.from({ length: 32 }, (_, i) => i);
  const nonce = Buffer.from('000000000000004a00000000', 'hex');
  const text =
    "Ladies and Gentlemen of the class of '99: If I could offer you only one tip for the future, sunscreen would be it.";
  assert.equal(
    Buffer.from(chacha20(key, nonce, Buffer.from(text), 1)).toString('hex'),
    '6e2e359a2568f98041ba0728dd0d6981e97e7aec1d4360c20a27afccfd9fae0b' +
      'f91b65c5524733ab8f593dabcd62b3571639d624e65152ab8f530c359f0861d8' +
      '07ca0dbf500d6a6156a38e088a22b65e52bc514d16ccf806818ce91ab7793736' +
      '5af90bbf74a35be6b40b8eedf2785e42874d',
  );
});

test("ChaCha20 gives what OpenSSL's does, whatever the length, and opens what it sealed", () => {
  for (const length of [0, 1, 63, 64, 65, 128, 1000]) {
    const [key, nonce, data] = [32, 12, length].map((n) => new Uint8Array(crypto.randomBytes(n)));
    const counter = 3;
    const start = Buffer.alloc(4);
    start.writeUInt32LE(counter);
    const theirs = crypto.createCipheriv('chacha20', key, Buffer.concat([start, nonce])).update(data);
    const sealed = chacha20(key, nonce, data, counter);
    assert.deepEqual(Buffer.from(sealed), theirs, `${length} bytes`);
    assert.deepEqual(chacha20(key, nonce, sealed, counter), data, `${length} bytes, back`);
  }
  assert.throws(() => chacha20(new Uint8Array(31), new Uint8Array(12), new Uint8Array(1)));
  assert.throws(() => chacha20(new Uint8Array(32), new Uint8Array(8), new Uint8Array(1)));
});

test("every command's own shortcuts can be shortcuts, and no two commands share one", () => {
  const seen = new Map();
  for (const command of COMMANDS)
    for (const keys of command.keys) {
      assert.equal(whyNot(keys), null, `${command.id}: ${keys}`);
      assert.equal(seen.get(keys), undefined, `${keys}: ${command.id}`);
      seen.set(keys, command.id);
    }
});

test("what can't be a shortcut, and why", () => {
  const why = {
    'Ctrl+C': 'menus-shortcut-taken-copy',
    'Alt+F4': 'menus-shortcut-taken-close-window',
    K: 'menus-shortcut-needs-modifier',
    'Shift+K': 'menus-shortcut-needs-modifier',
    'Shift+Ctrl+K': 'menus-shortcut-not-one',
    'Ctrl+Ctrl+K': 'menus-shortcut-not-one',
    'Cmd+K': 'menus-shortcut-not-one',
    'Ctrl+É': 'menus-shortcut-bad-key',
    'Ctrl+': 'menus-shortcut-bad-key',
    '': 'menus-shortcut-bad-key',
  };
  for (const [keys, said] of Object.entries(why)) assert.equal(whyNot(keys), said, keys);
  for (const keys of ['F9', 'Ctrl+Shift+K', 'Alt+Left', 'Ctrl+=']) assert.equal(whyNot(keys), null, keys);
});

test('shortcuts changed: those that can be are, a hint shows them, and they come back', () => {
  const command = COMMANDS.find((c) => c.id === 'new-tab');
  setCustomKeys({ 'new-tab': ['Ctrl+C', 'Ctrl+Shift+J', 7] });
  assert.deepEqual(command.keys, ['Ctrl+Shift+J']);
  assert.equal(keyLabel('Ctrl+T'), 'menus-key-ctrl+menus-key-shift+J');
  setCustomKeys({ 'new-tab': [] });
  assert.equal(keyLabel('Ctrl+T'), '');
  setCustomKeys();
  assert.deepEqual(command.keys, ['Ctrl+T']);
});

test("when tabs rest: what's kept if it's a time, the default if not", () => {
  const store = (kept) => ({ getSetting: (key, otherwise) => kept[key] ?? otherwise });
  const kept = store({ hibernateAfter: { value: 90, unit: 'minutes' } });
  assert.equal(rest.restMs(kept, 'hibernateAfter'), 90 * 60 * 1000);
  for (const bad of [
    { value: 0, unit: 'hours' },
    { value: 1.5, unit: 'hours' },
    { value: 10000, unit: 'hours' },
    { value: 5, unit: 'toString' },
    'soon',
  ])
    assert.deepEqual(rest.restTime(store({ sleepAfter: bad }), 'sleepAfter'), rest.REST_DEFAULTS.sleepAfter);
  const every = (seconds) => rest.restCheckEvery(store({ hibernateAfter: { value: seconds, unit: 'seconds' } }));
  assert.deepEqual([every(1), every(20), every(9999)], [1000, 5000, 30000]);
});

test('the easing: from 0 to 1, never back, and a straight line for a straight curve', () => {
  const ease = cubicBezier(0.3, 0.8, 0.2, 1);
  const line = cubicBezier(1 / 3, 1 / 3, 2 / 3, 2 / 3);
  let before = 0;
  for (let i = 0; i <= 100; i++) {
    const at = ease(i / 100);
    assert.ok(at >= before - 1e-3 && at <= 1, `${i}%: ${at} after ${before}`);
    before = at;
    assert.ok(Math.abs(line(i / 100) - i / 100) < 1e-3);
  }
  assert.deepEqual([ease(-1), ease(0), ease(1), ease(2)], [0, 0, 1, 1]);
});
