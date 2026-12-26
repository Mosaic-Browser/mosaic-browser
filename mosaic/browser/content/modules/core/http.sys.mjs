// @ts-check
/**
 * @file
 * The little of HTTP the browser's own server needs (agents/server.sys.mjs:
 * what AI agents talk to): a request's head read, strictly, whether it's one
 * to answer, a body sent in pieces put together, and an answer's bytes.
 * Nothing here touches the network, so a test can hand it any bytes.
 *
 * Strictly, as the server is on this computer for every program to try, web
 * pages' among them: anything two readers could take two ways (a header
 * twice, a length and pieces both, a line folded) is refused, not guessed at.
 */

/** The longest head read: every client's is well under it. */
export const HEAD_MAX = 16 * 1024;

const TOKEN = /^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/;
// The headers there's to be one of, where two would leave which counts to
// whoever reads them.
const ONCE = new Set([
  "host",
  "origin",
  "authorization",
  "content-length",
  "content-type",
  "transfer-encoding",
  "mcp-protocol-version",
  "mcp-method",
  "mcp-name",
]);
/** @type {Record<number, string>} */
const REASONS = {
  100: "Continue",
  200: "OK",
  202: "Accepted",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  405: "Method Not Allowed",
  408: "Request Timeout",
  411: "Length Required",
  413: "Content Too Large",
  415: "Unsupported Media Type",
  429: "Too Many Requests",
  431: "Request Header Fields Too Large",
  500: "Internal Server Error",
  503: "Service Unavailable",
};

/**
 * A request's head, read.
 *
 * @typedef {object} RequestHead
 * @property {string} method "POST"...
 * @property {string} path without what follows a "?"
 * @property {Map<string, string>} headers by name, in lower case
 * @property {boolean} keepAlive whether the connection stays open after it
 * @property {number} length its body's, in bytes; -1: it comes in pieces
 *   (chunked), and says itself where it ends
 */

/**
 * Where a request's head ends in `bytes` (after its empty line); -1: not
 * there yet.
 *
 * @param {Uint8Array} bytes
 * @returns {number}
 */
export function headEnd(bytes) {
  for (let i = 3; i < bytes.length; i++)
    if (bytes[i] === 10 && bytes[i - 1] === 13 && bytes[i - 2] === 10 && bytes[i - 3] === 13) return i + 1;
  return -1;
}

/**
 * A request's head, from its text (its empty line may be there or not).
 *
 * @param {string} text a character for each byte
 * @returns {RequestHead|null} null: not one this server reads
 */
export function parseHead(text) {
  const lines = text.replace(/(\r\n)+$/, "").split("\r\n");
  const first = /^([A-Z]{1,16}) (\/[!-~]{0,2000}) HTTP\/1\.([01])$/.exec(lines[0]);
  if (!first) return null;
  /** @type {Map<string, string>} */
  const headers = new Map();
  for (const line of lines.slice(1)) {
    const colon = line.indexOf(":");
    const name = line.slice(0, Math.max(colon, 0));
    if (!TOKEN.test(name)) return null; // (a folded line starts with a space: refused here too)
    const key = name.toLowerCase();
    const value = line.slice(colon + 1).replace(/^[ \t]+|[ \t]+$/g, "");
    if (/[\x00-\x08\x0a-\x1f\x7f]/.test(value)) return null;
    if (headers.has(key)) {
      if (ONCE.has(key)) return null;
      headers.set(key, `${headers.get(key)}, ${value}`);
    } else headers.set(key, value);
  }
  let length = 0;
  const pieces = headers.get("transfer-encoding");
  const said = headers.get("content-length");
  if (pieces !== undefined) {
    if (said !== undefined || pieces.toLowerCase() !== "chunked") return null;
    length = -1;
  } else if (said !== undefined) {
    if (!/^\d{1,12}$/.test(said)) return null;
    length = Number(said);
  }
  const connection = (headers.get("connection") ?? "").toLowerCase();
  return {
    method: first[1],
    path: first[2].split("?")[0],
    headers,
    keepAlive: first[3] === "1" ? !/\bclose\b/.test(connection) : /\bkeep-alive\b/.test(connection),
    length,
  };
}

/**
 * Why a request isn't answered, from its head alone (whose key it has is
 * looked at after): `status`, and what the answer says.
 *
 * The first two keep web pages out, whatever browser they're in. A page can
 * have a request sent here, but its browser says so (Origin), and no program
 * that's an agent's does; and a page whose own name has been pointed at this
 * computer (DNS rebinding) is still asking for its own name (Host).
 *
 * @param {RequestHead} head
 * @param {{ port: number, path: string }} at where the server is
 * @returns {{ status: number, text: string }|null} null: it's one to answer
 */
export function refusal(head, { port, path }) {
  const host = head.headers.get("host");
  if (host !== `127.0.0.1:${port}` && host !== `localhost:${port}`)
    return { status: 403, text: `Ask for 127.0.0.1:${port}.` };
  if (head.headers.has("origin")) return { status: 403, text: "Web pages can't use this server." };
  if (head.path !== path) return { status: 404, text: `There's only ${path} here.` };
  if (head.method !== "POST") return { status: 405, text: "Messages are sent with POST." };
  const type = (head.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (type !== "application/json") return { status: 415, text: "A message is application/json." };
  return null;
}

/**
 * The key a request carries ("Authorization: Bearer ..."); "" with none.
 *
 * @param {RequestHead} head
 * @returns {string}
 */
export function bearerKey(head) {
  return /^Bearer +([!-~]{1,200})$/i.exec(head.headers.get("authorization") ?? "")?.[1] ?? "";
}

/**
 * A body sent in pieces (chunked), as far as `bytes` has it.
 *
 * @param {Uint8Array} bytes from the first piece's length on
 * @param {number} max the most it may come to, in bytes
 * @returns {{ body: Uint8Array, end: number }|"more"|"long"|"bad"} the body, and
 *   where in `bytes` it ended; or it isn't all there yet, it's too long, or
 *   it isn't one
 */
export function readPieces(bytes, max) {
  /** @type {Uint8Array[]} */
  const parts = [];
  let total = 0;
  let at = 0;
  /**
   * The line that starts at `from`, without its end; null: not all there.
   *
   * @param {number} from
   * @returns {string|null}
   */
  const line = (from) => {
    for (let i = from; i + 1 < bytes.length && i < from + 1024; i++)
      if (bytes[i] === 13 && bytes[i + 1] === 10) return String.fromCharCode(...bytes.subarray(from, i));
    return null;
  };
  for (;;) {
    const size = line(at);
    if (size === null) return bytes.length - at > 1024 ? "bad" : "more";
    const hex = /^([0-9a-fA-F]{1,8})[ \t]*(;.*)?$/.exec(size);
    if (!hex) return "bad";
    at += size.length + 2;
    const length = parseInt(hex[1], 16);
    if (!length) break;
    total += length;
    if (total > max) return "long";
    if (bytes.length < at + length + 2) return "more";
    if (bytes[at + length] !== 13 || bytes[at + length + 1] !== 10) return "bad";
    parts.push(bytes.subarray(at, at + length));
    at += length + 2;
  }
  // (What may follow the last piece, trailers, up to an empty line.)
  for (;;) {
    const trailer = line(at);
    if (trailer === null) return bytes.length - at > 1024 ? "bad" : "more";
    at += trailer.length + 2;
    if (!trailer) break;
  }
  const body = new Uint8Array(total);
  let put = 0;
  for (const part of parts) {
    body.set(part, put);
    put += part.length;
  }
  return { body, end: at };
}

/**
 * An answer's head.
 *
 * @param {number} status
 * @param {object} options
 * @param {number} [options.length=0] its body's length in bytes
 * @param {string} [options.type="application/json"]
 * @param {boolean} [options.keepAlive=true]
 * @param {Record<string, string>} [options.headers={}] more of them
 * @returns {string} with its empty line
 */
export function answerHead(status, { length = 0, type = "application/json", keepAlive = true, headers = {} } = {}) {
  const lines = [
    `HTTP/1.1 ${status} ${REASONS[status] ?? "Unknown"}`,
    ...(length ? [`Content-Type: ${type}`] : []),
    `Content-Length: ${length}`,
    "Cache-Control: no-store",
    "X-Content-Type-Options: nosniff",
    `Connection: ${keepAlive ? "keep-alive" : "close"}`,
    ...Object.entries(headers).map(([name, value]) => `${name}: ${value}`),
  ];
  return `${lines.join("\r\n")}\r\n\r\n`;
}
