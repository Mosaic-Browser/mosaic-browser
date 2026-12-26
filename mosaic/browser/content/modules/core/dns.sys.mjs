// @ts-check
/**
 * @file
 * A DNS query and its answer, as they're sent (RFC 1035), and which servers a
 * Linux computer asks (its resolv.conf): what DnsPing.sys.mjs times.
 */

const CHECKING_DISABLED = 0x10; // (CD, in a query's fourth byte: answered whether it checks out or not)
const AUTHENTIC = 0x20; // (AD, there: asks to be told, and tells, that it does)
const SERVER_FAILURE = 2; // (the code a name that doesn't check out is answered with)

/**
 * What an answer says.
 *
 * @typedef {object} Answer
 * @property {boolean} answered with an address
 * @property {boolean} refused with a failure
 * @property {boolean} authentic said to check out
 */

/**
 * A DNS query for a name's IPv4 address, with the user's address kept from
 * sites' DNS servers, as Firefox asks for (an empty client subnet: RFC 7871).
 *
 * @param {string} name
 * @param {number} [flags=0] CHECKING_DISABLED, AUTHENTIC
 * @param {number} [id=0] 0 over HTTPS (RFC 8484); over UDP, what its answer is
 *   known by: 0 to 65535
 * @returns {Uint8Array<ArrayBuffer>}
 */
function query(name, flags = 0, id = 0) {
  const parts = name.split(".").flatMap((part) => [part.length, ...new TextEncoder().encode(part)]);
  const options = [0, 0, 41, 16, 0, 0, 0, 0, 0, 0, 8, 0, 8, 0, 4, 0, 1, 0, 0];
  return new Uint8Array([
    ...[id >> 8, id & 0xff, 1, flags, 0, 1, 0, 0, 0, 0, 0, 1],
    ...parts,
    ...[0, 0, 1, 0, 1],
    ...options,
  ]);
}

/**
 * What a server's answer says.
 *
 * @param {Uint8Array} bytes
 * @param {number} [id=0] its query's
 * @returns {Answer|null} null if it isn't an answer to that query
 */
function readAnswer(bytes, id = 0) {
  if (bytes.length < 12 || !(bytes[2] & 0x80) || bytes[0] * 256 + bytes[1] !== id) return null;
  const code = bytes[3] & 0x0f;
  return {
    answered: code === 0 && bytes[6] * 256 + bytes[7] > 0,
    refused: code === SERVER_FAILURE,
    authentic: code === 0 && (bytes[3] & AUTHENTIC) !== 0,
  };
}

/**
 * The servers a resolv.conf names, in order. (Not one on a named interface,
 * fe80::1%eth0: a socket can't be told which.)
 *
 * @param {string} text the file's
 * @returns {string[]} their addresses
 */
function nameservers(text) {
  return text
    .split("\n")
    .map((line) => /^\s*nameserver\s+([0-9a-f.:]+)\s*(?:[#;].*)?$/i.exec(line)?.[1])
    .filter((address) => address !== undefined);
}

/**
 * Whether a server is systemd's own on this computer, which keeps what it's
 * been told: those it asks are named in a file of its own.
 *
 * @param {string} address
 * @returns {boolean}
 */
const isSystemds = (address) => address === "127.0.0.53" || address === "127.0.0.54";

export { AUTHENTIC, CHECKING_DISABLED, isSystemds, nameservers, query, readAnswer };
