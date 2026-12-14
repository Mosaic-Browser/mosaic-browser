/**
 * @file
 * Driving a running build from outside, for testing (started with
 * `npm run run -- --marionette`): Firefox's own remote control (Marionette),
 * in the browser window itself (its chrome), where our Shell is.
 *
 *   node scripts/drive.js --eval "<script>"         run it in the front window; prints what it returns
 *   node scripts/drive.js --file <script.js>        the same, from a file
 *   node scripts/drive.js --screenshot <out.png>    a picture of the front window
 *   node scripts/drive.js --content --eval "..."    in the selected tab's page instead
 *
 * A script is the body of a function: `return` what's wanted. It can be
 * async (await what it needs): its promise is waited for.
 */
const fs = require('node:fs');
const net = require('node:net');

const PORT = Number(process.env.MARIONETTE_PORT ?? 2828);

/**
 * A connection to a running build's Marionette: commands sent to it (`send`),
 * each answer matched to its command. Made by `Marionette.connect`.
 */
class Marionette {
  /**
   * A client on `socket`: what comes from it is read as Marionette's messages
   * (`onData`), and when it closes, the browser quit or crashed, everything
   * still waiting fails.
   *
   * @param {import('node:net').Socket} socket connecting or connected to
   *   Marionette's port
   */
  constructor(socket) {
    this.socket = socket;
    this.buffer = Buffer.alloc(0);
    this.nextId = 1;
    this.waiting = new Map();
    this.hello = null;
    this.closed = null;
    // The session's script timeout (Marionette's own default until one's
    // made): Marionette takes no other.
    this.scriptTimeout = 30000;
    socket.on('data', (chunk) => this.onData(chunk));
    // (The browser gone, crashed or quit: everything still waiting fails,
    // rather than waiting for ever.)
    socket.on('close', () => {
      this.closed = new Error("Marionette's connection closed (the browser quit or crashed)");
      this.helloWaiter?.reject(this.closed);
      for (const waiter of this.waiting.values()) {
        clearTimeout(waiter.timer);
        waiter.reject(this.closed);
      }
      this.waiting.clear();
    });
  }

  /**
   * A client connected to the Marionette on `port` of this computer
   * (127.0.0.1), once it has said hello. It fails if nothing answers there.
   *
   * @param {number} [port=PORT] MARIONETTE_PORT, or 2828
   * @returns {Promise<Marionette>}
   */
  static connect(port = PORT) {
    return new Promise((resolve, reject) => {
      const socket = net.connect(port, '127.0.0.1');
      const client = new Marionette(socket);
      client.helloWaiter = { resolve: () => resolve(client), reject };
      socket.on('error', reject);
    });
  }

  /**
   * What came from the socket, taken in: each whole message in what's come so
   * far (`length:json`) answers the command waiting for it, or fails it with
   * Marionette's error. The first, not an answer, is Marionette's hello.
   *
   * @param {Buffer} chunk
   */
  onData(chunk) {
    this.buffer = Buffer.concat([this.buffer, chunk]);
    for (;;) {
      const colon = this.buffer.indexOf(':');
      if (colon === -1) return;
      const length = Number(this.buffer.subarray(0, colon).toString());
      if (this.buffer.length < colon + 1 + length) return;
      const message = JSON.parse(this.buffer.subarray(colon + 1, colon + 1 + length).toString());
      this.buffer = this.buffer.subarray(colon + 1 + length);
      if (!Array.isArray(message)) {
        this.hello = message;
        this.helloWaiter?.resolve();
        continue;
      }
      const [, id, error, result] = message;
      const waiter = this.waiting.get(id);
      this.waiting.delete(id);
      if (!waiter) continue;
      clearTimeout(waiter.timer);
      if (error) waiter.reject(new Error(`${error.error}: ${error.message}\n${error.stacktrace ?? ''}`));
      else waiter.resolve(result);
    }
  }

  /**
   * Its answer; or it fails, if none comes within the session's script
   * timeout and two minutes more (the browser stuck).
   *
   * @param {string} command Marionette's name for it ("WebDriver:NewSession",
   *   "Marionette:SetContext"...)
   * @param {object} [params={}] the command's own
   * @returns {Promise<*>} the command's result, as Marionette gives it;
   *   rejected with its error, or if the connection's closed
   */
  send(command, params = {}) {
    if (this.closed) return Promise.reject(this.closed);
    if (command === 'WebDriver:SetTimeouts' && typeof params.script === 'number') this.scriptTimeout = params.script;
    const id = this.nextId++;
    const body = JSON.stringify([0, id, command, params]);
    this.socket.write(`${Buffer.byteLength(body)}:${body}`);
    const answer = new Promise((resolve, reject) => {
      const timer = setTimeout(
        () => {
          this.waiting.delete(id);
          reject(new Error(`No answer from the browser to ${command}`));
        },
        (params.scriptTimeout ?? this.scriptTimeout) + 120000,
      );
      timer.unref();
      this.waiting.set(id, { resolve, reject, timer });
    });
    if (command === 'WebDriver:NewSession') {
      answer.then(
        (result) => {
          const script = result?.capabilities?.timeouts?.script;
          if (typeof script === 'number') this.scriptTimeout = script;
        },
        () => {},
      );
    }
    return answer;
  }
}

/**
 * What the command line asks for (the header's options), in a session of its
 * own: the script run in the front window's chrome (`--content`: in the
 * selected tab's page) and what it returns printed, the screenshot written.
 * Then the session's ended (`--quit`: the browser quit instead).
 */
async function main() {
  const args = process.argv.slice(2);
  const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : null);
  const client = await Marionette.connect();
  await client.send('WebDriver:NewSession', {
    capabilities: {
      alwaysMatch: {
        'moz:accessibilityChecks': false,
        unhandledPromptBehavior: 'ignore',
        timeouts: { script: 300000 },
      },
    },
  });
  await client.send('Marionette:SetContext', { value: args.includes('--content') ? 'content' : 'chrome' });
  const script = option('--eval') ?? (option('--file') ? fs.readFileSync(option('--file'), 'utf8') : null);
  if (script) {
    const wrapped = `const done = arguments[arguments.length - 1];
      (async () => { ${script} })().then((v) => done({ ok: true, value: v }), (e) => done({ ok: false, error: String(e) + " | " + String(e && e.stack || "") }));`;
    const result = await client.send('WebDriver:ExecuteAsyncScript', { script: wrapped, args: [] });
    const value = result?.value;
    if (value?.ok) console.log(typeof value.value === 'string' ? value.value : JSON.stringify(value.value, null, 2));
    else {
      console.error(value?.error ?? JSON.stringify(result));
      process.exitCode = 1;
    }
  }
  const shot = option('--screenshot');
  if (shot) {
    const result = await client.send('WebDriver:TakeScreenshot', { full: false, hash: false });
    fs.writeFileSync(shot, Buffer.from(result.value, 'base64'));
    console.log(`screenshot: ${shot}`);
  }
  if (args.includes('--quit')) {
    await client.send('Marionette:Quit', { flags: ['eForceQuit'] }).catch(() => {});
    client.socket.end();
    return;
  }
  await client.send('WebDriver:DeleteSession').catch(() => {});
  client.socket.end();
}

module.exports = { Marionette };

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
