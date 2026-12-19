// @ts-check
/**
 * @file
 * How long a DNS provider takes to answer, and whether it checks DNSSEC
 * (Settings > Privacy and security: Ping, DNSSEC). A secure one is asked for a
 * name over HTTPS as Firefox asks it (POST, application/dns-message), once to
 * connect and then timed, as look-ups go over a connection that's kept. The
 * computer's own is asked by Windows, past its cache (dns-ping-worker.js).
 * Only when the user presses its button.
 */

import { clearTimeout, setTimeout } from "resource://gre/modules/Timer.sys.mjs";

const ASKED = "example.com"; // (a name every provider has at hand: its time to answer, not another's; signed)
const FORGED = "dnssec-failed.org"; // (signed wrongly on purpose, for this: one that checks refuses it)
const TIMES = 3; // look-ups timed, the middle one told
const FORGED_TIMES = 4; // look-ups of FORGED: some refuse it only at times (AdGuard, 2026-12-01)
const LONGEST = 6000; // ms, for one

const CHECKING_DISABLED = 0x10; // (CD, in a query's fourth byte: answered whether it checks out or not)
const AUTHENTIC = 0x20; // (AD, there: asks to be told, and tells, that it does)
const SERVER_FAILURE = 2; // (the code a name that doesn't check out is answered with)

const WINDOWS_SERVER_FAILURE = 9002; // (DNS_ERROR_RCODE_SERVER_FAILURE)
const WINDOWS_CHECKING_DISABLED = 0x2000000; // (DNS_QUERY_DNSSEC_CHECKING_DISABLED)

/**
 * A DNS query for a name's IPv4 address (RFC 1035), its id 0 (RFC 8484), with
 * the user's address kept from sites' DNS servers, as Firefox asks for (an
 * empty client subnet: RFC 7871).
 *
 * @param {string} name
 * @param {number} [flags=0] CHECKING_DISABLED, AUTHENTIC
 * @returns {Uint8Array<ArrayBuffer>}
 */
function query(name, flags = 0) {
  const parts = name.split(".").flatMap((part) => [part.length, ...new TextEncoder().encode(part)]);
  const options = [0, 0, 41, 16, 0, 0, 0, 0, 0, 0, 8, 0, 8, 0, 4, 0, 1, 0, 0];
  return new Uint8Array([0, 0, 1, flags, 0, 1, 0, 0, 0, 0, 0, 1, ...parts, 0, 0, 1, 0, 1, ...options]);
}

/**
 * The provider at `url` asked for a name.
 *
 * @param {string} url
 * @param {string} name
 * @param {number} [flags=0] CHECKING_DISABLED, AUTHENTIC
 * @returns {Promise<{answered: boolean, refused: boolean, authentic: boolean,
 *   ms: number}|null>} answered: with an address; refused: with a failure (an
 *   HTTP error is one: DNS.SB's); null if it can't be reached, or says
 *   something else
 */
async function ask(url, name, flags = 0) {
  const controller = new AbortController(); // (AbortSignal.timeout needs a window)
  const timer = setTimeout(() => controller.abort(), LONGEST);
  const from = ChromeUtils.now();
  try {
    const response = await fetch(url, {
      method: "POST",
      body: query(name, flags),
      headers: { "Content-Type": "application/dns-message", Accept: "application/dns-message", "Accept-Language": "*" },
      credentials: "omit",
      cache: "no-store",
      redirect: "error",
      referrerPolicy: "no-referrer",
      signal: controller.signal,
    });
    const bytes = new Uint8Array(await response.arrayBuffer());
    const ms = ChromeUtils.now() - from;
    if (response.status >= 500) return { answered: false, refused: true, authentic: false, ms };
    if (!response.ok || bytes.length < 12 || !(bytes[2] & 0x80)) return null;
    const code = bytes[3] & 0x0f;
    return {
      answered: code === 0 && bytes[6] * 256 + bytes[7] > 0,
      refused: code === SERVER_FAILURE,
      authentic: code === 0 && (bytes[3] & AUTHENTIC) !== 0,
      ms,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The computer's own DNS asked, by Windows.
 *
 * @param {{name: string, options?: number}[]} asks one after the other
 * @returns {Promise<{status: number, ms: number}[]|null>} status: 0 if it's
 *   answered, or Windows' error; null if it couldn't be asked
 */
async function askComputers(asks) {
  const worker = new ChromeWorker("resource://mosaic/modules/dns-ping-worker.js");
  try {
    return await new Promise((resolve) => {
      worker.onmessage = (/** @type {MessageEvent} */ { data }) => resolve(data);
      worker.onerror = (event) => {
        event.preventDefault();
        resolve(null);
      };
      worker.postMessage(asks);
    });
  } finally {
    worker.terminate();
  }
}

/**
 * The middle one of `times`.
 *
 * @param {number[]} times
 * @returns {number}
 */
const middle = (times) => [...times].sort((a, b) => a - b)[Math.floor(times.length / 2)];

/**
 * How long the provider at `url` takes to answer.
 *
 * @param {string} url
 * @returns {Promise<number|null>} ms, or null if it doesn't answer
 */
export async function pingDns(url) {
  if (!(await ask(url, ASKED))?.answered) return null; // (connecting)
  const times = [];
  for (let i = 0; i < TIMES; i++) {
    const answer = await ask(url, ASKED);
    if (!answer?.answered) return null;
    times.push(answer.ms);
  }
  return middle(times);
}

/**
 * How long the computer's own DNS takes to answer.
 *
 * @returns {Promise<number|null>} ms, or null if it doesn't answer
 */
export async function pingComputersDns() {
  const answers = await askComputers(Array.from({ length: TIMES }, () => ({ name: ASKED })));
  if (!answers || answers.some((answer) => answer.status)) return null;
  return middle(answers.map((answer) => answer.ms));
}

/**
 * Whether DNSSEC is checked, from what's said of a name signed wrongly: it's
 * to be refused, every time. (Its servers being down would look the same, so
 * `sure`: it's answered for with checking off, or a name signed rightly is said
 * to check out.)
 *
 * @param {{answered: boolean, refused: boolean}[]} forged each time it's asked
 * @param {boolean} sure
 * @returns {'yes'|'sometimes'|'no'|'unclear'}
 */
function verdict(forged, sure) {
  if (forged.every((answer) => answer?.answered)) return "no";
  if (forged.some((answer) => answer?.answered)) return "sometimes";
  return sure && forged.every((answer) => answer?.refused) ? "yes" : "unclear";
}

/**
 * Whether the provider at `url` checks DNSSEC. (With checking off last: its
 * answer isn't to be one kept for the others.)
 *
 * @param {string} url
 * @returns {Promise<'yes'|'sometimes'|'no'|'unclear'|null>} null if it doesn't
 *   answer
 */
export async function checksDnssec(url) {
  const good = await ask(url, ASKED, AUTHENTIC);
  if (!good?.answered) return null;
  const forged = [];
  for (let i = 0; i < FORGED_TIMES; i++) forged.push(await ask(url, FORGED));
  const unchecked = good.authentic ? null : await ask(url, FORGED, CHECKING_DISABLED);
  return verdict(forged, good.authentic || unchecked?.answered === true);
}

/**
 * The same of the computer's own DNS.
 *
 * @returns {Promise<'yes'|'sometimes'|'no'|'unclear'|null>} null if it doesn't
 *   answer
 */
export async function computersChecksDnssec() {
  const asks = [
    { name: ASKED },
    ...Array.from({ length: FORGED_TIMES }, () => ({ name: FORGED })),
    { name: FORGED, options: WINDOWS_CHECKING_DISABLED },
  ];
  const answers = await askComputers(asks);
  if (!answers || answers[0].status) return null;
  const forged = answers
    .slice(1, -1)
    .map(({ status }) => ({ answered: status === 0, refused: status === WINDOWS_SERVER_FAILURE }));
  return verdict(forged, answers.at(-1).status === 0);
}
