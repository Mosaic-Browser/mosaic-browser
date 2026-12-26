/**
 * @file
 * The pointer as our windows' events have it, on Linux
 * (modules/core/pointer.sys.mjs).
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ours } = require('./support');

const { Pointer } = ours('modules/core/pointer.sys.mjs');

/**
 * A window, as far as the pointer goes: where it is on the screen, its scale,
 * and its listeners, given events by `send`.
 *
 * @param {object} [at]
 * @returns {object}
 */
function windowAt({ x = 0, y = 0, scale = 1 } = {}) {
  const listeners = {};
  const document = { documentElement: {} };
  return {
    mozInnerScreenX: x,
    mozInnerScreenY: y,
    devicePixelRatio: scale,
    closed: false,
    document,
    addEventListener: (type, listener) => (listeners[type] ??= []).push(listener),
    send(type, event = {}) {
      for (const listener of listeners[type] ?? []) listener({ type, buttons: 0, target: {}, ...event });
    },
  };
}

/**
 * Two windows watched by a new Pointer.
 *
 * @returns {object}
 */
function watched() {
  const pointer = new Pointer();
  const [a, b] = [windowAt({ x: 26, y: 23 }), windowAt({ x: 500, y: 300, scale: 1.5 })];
  pointer.watch(a);
  pointer.watch(b);
  return { pointer, a, b };
}

const isAway = (at) => at.x < -10000 && at.y < -10000;

test('nothing is said of a pointer that hasn’t been seen', () => {
  const { pointer, a } = watched();
  assert.equal(pointer.in(a), null);
  assert.equal(pointer.onScreen(), null);
  assert.equal(pointer.held(), null);
  assert.equal(pointer.held(true), null);
});

test('the pointer is in the window it was last seen in, and far from the others', () => {
  const { pointer, a, b } = watched();
  a.send('mousemove', { screenX: 126, screenY: 73 });
  assert.deepEqual(pointer.in(a), { x: 100, y: 50 });
  assert.ok(isAway(pointer.in(b)));
  assert.deepEqual(pointer.onScreen(), { x: 126, y: 73 });
  b.send('mouseover', { screenX: 510, screenY: 320 });
  assert.deepEqual(pointer.in(b), { x: 10, y: 20 });
  assert.ok(isAway(pointer.in(a)));
  assert.deepEqual(pointer.onScreen(), { x: 765, y: 480 }, 'not in physical px');
});

test('leaving the window puts it far from it, leaving something in it doesn’t', () => {
  const { pointer, a, b } = watched();
  a.send('mousemove', { screenX: 126, screenY: 73 });
  a.send('mouseleave');
  assert.deepEqual(pointer.in(a), { x: 100, y: 50 });
  b.send('mouseleave', { target: b.document.documentElement });
  assert.deepEqual(pointer.in(a), { x: 100, y: 50 }, 'left by another window’s word');
  a.send('mouseleave', { target: a.document.documentElement });
  assert.ok(isAway(pointer.in(a)));
  assert.deepEqual(pointer.onScreen(), { x: 126, y: 73 }, 'where it was last isn’t kept: a tab let go there');
});

test('its buttons: held from the press to the release, a drag out of the window too', () => {
  const { pointer, a } = watched();
  a.send('mousedown', { screenX: 126, screenY: 73, buttons: 2 });
  assert.equal(pointer.held(), true);
  assert.equal(pointer.held(true), false, 'the right button taken for the main one');
  a.send('mousemove', { screenX: -74, screenY: 73, buttons: 1 });
  assert.equal(pointer.held(true), true);
  assert.deepEqual(pointer.in(a), { x: -100, y: 50 });
  a.send('mouseup', { screenX: -74, screenY: 73 });
  assert.equal(pointer.held(), false);
});

test('a link dragged is followed, resting too, and the button let go when the drag ends', () => {
  const { pointer, a, b } = watched();
  a.send('mousedown', { screenX: 126, screenY: 73, buttons: 1 });
  a.send('dragover', { screenX: 226, screenY: 73, buttons: 1 });
  assert.deepEqual(pointer.in(a), { x: 200, y: 50 });
  assert.ok(pointer.dragsOver(a), 'not over the window it rests over');
  assert.ok(!pointer.dragsOver(b));
  a.send('dragleave', { screenX: 226, screenY: 73, buttons: 1, relatedTarget: {} });
  assert.ok(pointer.dragsOver(a), 'gone with something in the window left');
  a.send('dragleave', { screenX: 226, screenY: 930, buttons: 1, relatedTarget: null });
  assert.ok(!pointer.dragsOver(a) && isAway(pointer.in(a)), 'over it still, once it left');
  assert.equal(pointer.held(true), true);
  a.send('dragover', { screenX: 226, screenY: 73, buttons: 1 });
  a.send('dragend', { screenX: 0, screenY: 0, buttons: 1 });
  assert.equal(pointer.held(), false);
  assert.ok(isAway(pointer.in(a)) && !pointer.dragsOver(a));
});

test('what we send a view ourselves is no word of the pointer', () => {
  const { pointer, a } = watched();
  a.send('mouseup', { screenX: 126, screenY: 73 });
  const sent = pointer.unheard(() => {
    a.send('mousedown', { screenX: 30, screenY: 30, buttons: 1 });
    return true;
  });
  assert.equal(sent, true);
  assert.equal(pointer.held(true), false);
  assert.deepEqual(pointer.in(a), { x: 100, y: 50 });
  assert.throws(() => pointer.unheard(() => assert.fail('no')));
  a.send('mousedown', { screenX: 126, screenY: 73, buttons: 1 });
  assert.equal(pointer.held(true), true, 'deaf still after one that failed');
  pointer.letGo();
  assert.equal(pointer.held(), false);
});

test('a window that closes takes its word of the pointer with it', () => {
  const { pointer, a } = watched();
  a.send('mousemove', { screenX: 126, screenY: 73 });
  a.send('unload', { target: {} });
  assert.ok(pointer.onScreen(), 'gone with a view of it');
  a.send('unload', { target: a.document });
  assert.equal(pointer.onScreen(), null);
});
