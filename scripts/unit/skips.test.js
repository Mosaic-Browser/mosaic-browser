/**
 * @file
 * Which checks of the smoke test aren't run on Linux (tests/support/skips.js).
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { whySkipped } = require('../tests/support/skips');
const FEATURES = require('../tests');

const checks = FEATURES.flatMap((feature) => feature.checks);
const headless = { platform: 'linux', headless: true };
const inWindow = { platform: 'linux', headless: false };

test('a check is skipped on Linux alone, by its reason; one that needs a window, only headless', () => {
  assert.equal(whySkipped(['a', '']), null);
  assert.equal(whySkipped(['a', '', { content: 'x' }], headless), null);
  const never = /** @type {[string, string, object]} */ (['a', '', { notOnLinux: 'why' }]);
  const windowed = /** @type {[string, string, object]} */ (['a', '', { notHeadlessOnLinux: 'why' }]);
  assert.deepEqual([whySkipped(never, headless), whySkipped(never, inWindow)], ['why', 'why']);
  assert.deepEqual([whySkipped(windowed, headless), whySkipped(windowed, inWindow)], ['why', null]);
  const its = /** @type {[string, string, object]} */ (['a', '', { onlyOnLinux: 'why' }]);
  assert.deepEqual([whySkipped(its, headless), whySkipped(its, { platform: 'win32' })], [null, 'why']);
  for (const check of [never, windowed]) assert.equal(whySkipped(check, { platform: 'win32', headless: true }), null);
});

test('every check’s third part is one the test knows, and a reason says something', () => {
  for (const [title, , options = {}] of checks)
    for (const [key, value] of Object.entries(options)) {
      assert.ok(['content', 'notOnLinux', 'notHeadlessOnLinux', 'onlyOnLinux'].includes(key), `${title}: ${key}`);
      assert.ok(typeof value === 'string' && value.trim().length > 10, `${title}: ${key} says nothing`);
    }
});

test('the first check, which every run begins with, is never skipped', () => {
  assert.equal(whySkipped(checks[0], headless), null);
});
