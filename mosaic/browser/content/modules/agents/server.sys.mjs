// @ts-check
/**
 * @file
 * The browser's own small HTTP server, which AI agents talk to (Agents.sys.mjs
 * starts it, only while the user has it on, and answers what comes): on this
 * computer's own address alone (127.0.0.1), one path, messages in and
 * answers out. What's a request to answer is core/http.sys.mjs's; what a
 * message asks for, core/mcp.sys.mjs's.
 *
 * (Firefox has a server too, httpd.sys.mjs, for its tests: it reads a whole
 * request before anything's looked at, and stops for good on some errors.
 * Not for a port any program can reach.)
 *
 * Whoever connects is let in no further than it's shown it may: its head
 * first, 16 KB at most; its key next; and only then is its body read.
 */
import {
  HEAD_MAX,
  headEnd,
  parseHead,
  refusal,
  bearerKey,
  readPieces,
  answerHead,
} from "chrome://mosaic/content/modules/core/http.sys.mjs";

/** @type {{ setTimeout: typeof setTimeout, clearTimeout: typeof clearTimeout }} */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const ServerSocket = Components.Constructor(
  "@mozilla.org/network/server-socket;1",
  "nsIServerSocket",
  "initSpecialConnection",
);
const BinaryInputStream = Components.Constructor(
  "@mozilla.org/binaryinputstream;1",
  "nsIBinaryInputStream",
  "setInputStream",
);

const BODY_MAX = 4 * 1024 * 1024; // bytes: the longest message (text typed into a page can be long)
const CONNECTIONS_MAX = 64;
const WAITING_MAX = 128; // connections Windows holds till they're taken: past that, it turns them away
const KEY_WITHIN = 5 * 1000; // ms one that hasn't shown a key has to send something
const ASKED_WITHIN = 15 * 1000; // ms from a connection's first byte to its request being all there
const IDLE_FOR = 2 * 60 * 1000; // ms one is kept open with nothing asked
const GOES_WITHIN = 10 * 1000; // ms the last answer has to get there, once a connection's done with
const PIECE = 64 * 1024; // bytes written at a time

/**
 * What came, for whoever answers it.
 *
 * @typedef {object} ServerRequest
 * @property {*} who what `admit` gave for its key
 * @property {Map<string, string>} headers by name, in lower case
 * @property {string} text its body
 * @property {AbortSignal} signal aborted if whoever asked goes away meanwhile
 */

/**
 * Whoever answers.
 *
 * @typedef {object} ServerHandler
 * @property {(key: string) => *} admit whose key it is; null: nobody's
 * @property {(request: ServerRequest) => Promise<{ status: number, text: string, headers?: Record<string, string> }>} answer
 */

/** The connection's gone: nothing more to read or write. */
class Closed extends Error {}

/** One connection: its requests read and answered, one after another. */
class Connection {
  #server;
  #transport;
  /** @type {nsIAsyncInputStream} */
  #input;
  /** @type {nsIAsyncOutputStream} */
  #output;
  /** What's come and not been read yet. */
  #bytes = new Uint8Array(0);
  #open = true;
  /** Whether it's shown an agent's key: one that hasn't makes way for another. */
  known = false;
  /** Whether what's sent next is being waited for; whether nothing more will come; and who's told of either. */
  #waiting = false;
  #ended = false;
  /** @type {((some: boolean) => void)|null} */
  #told = null;

  /**
   * @param {AgentServer} server
   * @param {nsISocketTransport} transport
   */
  constructor(server, transport) {
    this.#server = server;
    this.#transport = transport;
    this.#input = transport.openInputStream(0, 0, 0).QueryInterface(Ci.nsIAsyncInputStream);
    this.#output = transport.openOutputStream(0, 0, 0).QueryInterface(Ci.nsIAsyncOutputStream);
  }

  /** Its requests, till it's closed. */
  async serve() {
    let gently = false;
    try {
      while (this.#open && (await this.#one()));
      gently = true;
    } catch (error) {
      if (!(error instanceof Closed)) console.error("Mosaic Browser: an agent's connection", error);
    } finally {
      this.close({ gently });
    }
  }

  /**
   * Closed, whatever it was doing.
   *
   * @param {{ gently?: boolean }} [how] `gently`: what's been written, and may
   *   be on its way yet, gets there first
   */
  close({ gently = false } = {}) {
    if (!this.#open) return;
    this.#open = false;
    try {
      this.#input.close();
    } catch {}
    try {
      this.#output.close();
    } catch {}
    const cut = () => {
      try {
        this.#transport.close(Cr.NS_OK);
      } catch {}
    };
    if (gently) lazy.setTimeout(cut, GOES_WITHIN);
    else cut();
  }

  /**
   * One request read and answered.
   *
   * @returns {Promise<boolean>} whether another may follow
   */
  async #one() {
    // (Quiet between requests for a while; but one begun is to be done soon.)
    if (!this.#bytes.length) await this.#more(this.known ? IDLE_FOR : KEY_WITHIN);
    const by = Date.now() + ASKED_WITHIN;
    let end = headEnd(this.#bytes);
    while (end === -1) {
      if (this.#bytes.length > HEAD_MAX) return this.#refuse(431, "Too much before the message.");
      await this.#more(by - Date.now());
      end = headEnd(this.#bytes);
    }
    if (end > HEAD_MAX) return this.#refuse(431, "Too much before the message.");
    const head = parseHead(binaryText(this.#take(end)));
    if (!head) return this.#refuse(400, "Not a request this server reads.");
    const { port, path, handler } = this.#server;
    const no = refusal(head, { port, path });
    if (no) return this.#refuse(no.status, no.text, no.status === 405 ? { Allow: "POST" } : {});
    const who = handler.admit(bearerKey(head));
    if (!who)
      return this.#refuse(401, "This needs an agent's key, from Mosaic Browser's settings (AI agents).", {
        "WWW-Authenticate": 'Bearer realm="Mosaic Browser"',
      });
    this.known = true;
    if (head.length > BODY_MAX) return this.#refuse(413, "The message is too long.");
    if (/^100-continue$/i.test(head.headers.get("expect") ?? "")) await this.#write("HTTP/1.1 100 Continue\r\n\r\n");
    /** @type {Uint8Array} */
    let body;
    if (head.length >= 0) {
      while (this.#bytes.length < head.length) await this.#more(by - Date.now());
      body = this.#take(head.length);
    } else {
      for (;;) {
        const read = readPieces(this.#bytes, BODY_MAX);
        if (read === "long" || this.#bytes.length > BODY_MAX * 2) return this.#refuse(413, "The message is too long.");
        if (read === "bad") return this.#refuse(400, "Not a request this server reads.");
        if (read !== "more") {
          body = read.body;
          this.#take(read.end);
          break;
        }
        await this.#more(by - Date.now());
      }
    }
    // (While it's done, whoever asked may hang up: it's told, and stops.
    // What comes meanwhile is the next request, kept for its turn.)
    const gone = new AbortController();
    this.#told = (some) => {
      if (!some) gone.abort();
      else if (this.#bytes.length < BODY_MAX) this.#listen();
    };
    this.#listen();
    const { status, text, headers } = await handler.answer({
      who,
      headers: head.headers,
      text: new TextDecoder().decode(body),
      signal: gone.signal,
    });
    this.#told = null;
    if (gone.signal.aborted) return false;
    await this.#answer(status, text, { headers, keepAlive: head.keepAlive });
    return head.keepAlive;
  }

  /**
   * A request turned away, and the connection closed: what's left of it isn't read.
   *
   * @param {number} status
   * @param {string} text why, in a sentence
   * @param {Record<string, string>} [headers]
   * @returns {Promise<false>}
   */
  async #refuse(status, text, headers = {}) {
    await this.#answer(status, JSON.stringify({ error: text }), { headers, keepAlive: false });
    return false;
  }

  /**
   * An answer sent.
   *
   * @param {number} status
   * @param {string} text its body, JSON ("": none)
   * @param {{ headers?: Record<string, string>, keepAlive: boolean }} options
   */
  async #answer(status, text, { headers = {}, keepAlive }) {
    const body = binaryText(new TextEncoder().encode(text));
    await this.#write(answerHead(status, { length: body.length, keepAlive, headers }) + body);
  }

  /**
   * The first `count` bytes of what's come, no longer among it.
   *
   * @param {number} count
   * @returns {Uint8Array}
   */
  #take(count) {
    const taken = this.#bytes.slice(0, count);
    this.#bytes = this.#bytes.slice(count);
    return taken;
  }

  /**
   * More of what's sent, added to what's come. Throws Closed if there's no
   * more, or none within `wait`.
   *
   * @param {number} wait ms
   */
  async #more(wait) {
    if (this.#ended) throw new Closed();
    /** @type {number|undefined} */
    let timer;
    const some = await new Promise((resolve) => {
      timer = lazy.setTimeout(() => resolve(false), Math.max(0, wait));
      this.#told = resolve;
      this.#listen();
    });
    lazy.clearTimeout(timer);
    this.#told = null;
    if (!some) throw new Closed();
  }

  /**
   * What's sent next waited for, added to what's come, and whoever's to be
   * told (`#told`) told: true, or false if the connection's closed. (Waited
   * for once however often it's asked: what comes always has somewhere to go.)
   */
  #listen() {
    if (this.#waiting || this.#ended) return;
    this.#waiting = true;
    const come = () => {
      this.#waiting = false;
      try {
        // (Closed: available() says so by throwing.)
        const count = this.#input.available();
        const some = new Uint8Array(count);
        if (count) new BinaryInputStream(this.#input).readArrayBuffer(count, some.buffer);
        const all = new Uint8Array(this.#bytes.length + count);
        all.set(this.#bytes);
        all.set(some, this.#bytes.length);
        this.#bytes = all;
        this.#ended = !count;
      } catch {
        this.#ended = true;
      }
      this.#told?.(!this.#ended);
    };
    try {
      this.#input.asyncWait(come, 0, 0, Services.tm.mainThread);
    } catch {
      this.#waiting = false;
      this.#ended = true;
      this.#told?.(false);
    }
  }

  /**
   * `text` sent, a byte for each character. Throws Closed if it can't be.
   *
   * @param {string} text
   */
  async #write(text) {
    for (let at = 0; at < text.length;) {
      await new Promise((resolve, reject) => {
        try {
          this.#output.asyncWait(() => resolve(undefined), 0, 0, Services.tm.mainThread);
        } catch {
          reject(new Closed());
        }
      });
      try {
        const piece = text.slice(at, at + PIECE);
        at += this.#output.write(piece, piece.length);
      } catch (error) {
        if (error?.result !== Cr.NS_BASE_STREAM_WOULD_BLOCK) throw new Closed();
      }
    }
  }
}

/**
 * Bytes as text, a character for each.
 *
 * @param {Uint8Array} bytes
 * @returns {string}
 */
function binaryText(bytes) {
  const parts = [];
  for (let at = 0; at < bytes.length; at += PIECE / 2)
    parts.push(String.fromCharCode(...bytes.subarray(at, at + PIECE / 2)));
  return parts.join("");
}

/** The server itself: listening from when it's made till it's stopped. */
export class AgentServer {
  #socket;
  /** @type {Set<Connection>} */
  #connections = new Set();

  /**
   * Starts listening. Throws if it can't: another program has the port.
   *
   * @param {number} port
   * @param {string} path the one address it answers at
   * @param {ServerHandler} handler
   */
  constructor(port, path, handler) {
    this.path = path;
    this.handler = handler;
    this.#socket = new ServerSocket(
      port,
      Ci.nsIServerSocket.LoopbackOnly | Ci.nsIServerSocket.KeepWhenOffline,
      WAITING_MAX,
    );
    this.#socket.asyncListen(this);
  }

  /**
   * The port it's on.
   *
   * @returns {number}
   */
  get port() {
    return this.#socket.port;
  }

  /** It stops listening, and whoever's connected is let go. */
  stop() {
    try {
      this.#socket.close();
    } catch {}
    for (const connection of this.#connections) connection.close();
    this.#connections.clear();
  }

  /**
   * Somebody connected (nsIServerSocketListener).
   *
   * @param {nsIServerSocket} _socket
   * @param {nsISocketTransport} transport
   */
  onSocketAccepted(_socket, transport) {
    if (this.#connections.size >= CONNECTIONS_MAX) {
      // (Another program may hold them all, and have no key: the first of those goes.)
      const stranger = [...this.#connections].find((each) => !each.known);
      if (!stranger) {
        transport.close(Cr.NS_ERROR_NET_RESET);
        return;
      }
      stranger.close();
      this.#connections.delete(stranger);
    }
    const connection = new Connection(this, transport);
    this.#connections.add(connection);
    connection.serve().finally(() => this.#connections.delete(connection));
  }

  /** It stopped listening (nsIServerSocketListener). */
  onStopListening() {}

  QueryInterface = ChromeUtils.generateQI(["nsIServerSocketListener"]);
}
