/**
 * @file
 * Pressing keys in a running test build (as scripts/drive.js), as the user
 * would: through Firefox's own input handling (Marionette's actions).
 *
 *   node scripts/keys.js Control+t        a shortcut
 *   node scripts/keys.js --type "hello"   text, typed
 *   node scripts/keys.js --wait 1000      a pause (ms) before what's next
 */
const net = require('node:net');

const KEYS = {
  Control: '',
  Shift: '',
  Alt: '',
  Enter: '',
  Escape: '',
  Tab: '',
  Backspace: '',
  ArrowLeft: '',
  ArrowUp: '',
  ArrowRight: '',
  ArrowDown: '',
  F3: '',
  F5: '',
  F4: '',
  F11: '',
  F12: '',
  Delete: '',
  Home: '',
  End: '',
  F6: '',
  PageUp: '',
  PageDown: '',
};

/**
 * A Marionette command sent on `socket`, and its answer: `state` gives it its
 * id and keeps who's waiting for it. (It waits for as long as no answer comes.)
 *
 * @param {import('node:net').Socket} socket connected to Marionette
 * @param {{ next: number, waiting: Map<number, object>, buffer: Buffer }} state
 *   the connection's, as main makes it (waiting: id -> { resolve, reject })
 * @param {string} command Marionette's name for it
 *   ("WebDriver:PerformActions"...)
 * @param {object} params the command's own
 * @returns {Promise<*>} the command's result, as Marionette gives it; rejected
 *   with its error
 */
function call(socket, state, command, params) {
  const id = state.next++;
  const body = JSON.stringify([0, id, command, params]);
  socket.write(`${Buffer.byteLength(body)}:${body}`);
  return new Promise((resolve, reject) => state.waiting.set(id, { resolve, reject }));
}

/**
 * The command line's keys pressed in the running build (the header's forms),
 * one after another with a pause after each: a session in the window's chrome
 * on port 2828, the keyboard put back where the Shell had it, the keys pressed
 * and let go, and the session ended.
 */
async function main() {
  const args = process.argv.slice(2);
  const socket = net.connect(2828, '127.0.0.1');
  const state = { next: 1, waiting: new Map(), buffer: Buffer.alloc(0) };
  await new Promise((resolve, reject) => {
    socket.on('error', reject);
    socket.on('data', (chunk) => {
      state.buffer = Buffer.concat([state.buffer, chunk]);
      for (;;) {
        const colon = state.buffer.indexOf(':');
        if (colon === -1) return;
        const length = Number(state.buffer.subarray(0, colon).toString());
        if (state.buffer.length < colon + 1 + length) return;
        const message = JSON.parse(state.buffer.subarray(colon + 1, colon + 1 + length).toString());
        state.buffer = state.buffer.subarray(colon + 1 + length);
        if (!Array.isArray(message)) {
          resolve();
          continue;
        }
        const waiter = state.waiting.get(message[1]);
        state.waiting.delete(message[1]);
        if (message[2]) waiter?.reject(new Error(`${message[2].error}: ${message[2].message}`));
        else waiter?.resolve(message[3]);
      }
    });
  });
  await call(socket, state, 'WebDriver:NewSession', { capabilities: { unhandledPromptBehavior: 'ignore' } });
  await call(socket, state, 'Marionette:SetContext', { value: 'chrome' });
  // (A new session gives the keyboard to the page: it's put back where it was.)
  await call(socket, state, 'WebDriver:ExecuteScript', {
    script:
      'const s = window.pbShell; if (s?.focusTarget === s?.shellView) s.focusAddress(); else s?.focusTarget?.focus();',
    args: [],
  }).catch(() => {});
  // Each argument a shortcut, or --type with text after it; a pause between.
  const actions = [];
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--wait') {
      actions.push({ type: 'pause', duration: Number(args[++i]) || 0 });
      continue;
    }
    if (args[i] === '--type') {
      for (const ch of args[++i]) actions.push({ type: 'keyDown', value: ch }, { type: 'keyUp', value: ch });
    } else {
      const parts = args[i].split('+').map((p) => KEYS[p] ?? p);
      for (const p of parts) actions.push({ type: 'keyDown', value: p });
      for (const p of [...parts].reverse()) actions.push({ type: 'keyUp', value: p });
    }
    actions.push({ type: 'pause', duration: 300 });
  }
  await call(socket, state, 'WebDriver:PerformActions', { actions: [{ type: 'key', id: 'keyboard', actions }] });
  await call(socket, state, 'WebDriver:ReleaseActions', {});
  await call(socket, state, 'WebDriver:DeleteSession', {}).catch(() => {});
  socket.end();
  console.log(`pressed ${args.join(' ')}`);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
