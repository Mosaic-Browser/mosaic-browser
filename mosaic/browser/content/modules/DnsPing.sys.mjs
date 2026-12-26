// @ts-check
/**
 * @file
 * How long a DNS provider takes to answer, and whether it checks DNSSEC
 * (Settings > Privacy and security: Ping, DNSSEC). A secure one is asked for a
 * name over HTTPS as Firefox asks it (POST, application/dns-message), once to
 * connect and then timed, as look-ups go over a connection that's kept. The
 * computer's own is asked by Windows, past its cache (dns-ping-worker.js); on
 * Linux, the servers it's set to use are asked themselves, over UDP. Only when
 * the user presses its button.
 */

import { clearTimeout, setTimeout } from "resource://gre/modules/Timer.sys.mjs";
import {
  AUTHENTIC,
  CHECKING_DISABLED,
  isSystemds,
  nameservers,
  query,
  readAnswer,
} from "chrome://mosaic/content/modules/core/dns.sys.mjs";

const ASKED = "example.com"; // (a name every provider has at hand: its time to answer, not another's; signed)
const FORGED = "dnssec-failed.org"; // (signed wrongly on purpose, for this: one that checks refuses it)
const TIMES = 3; // look-ups timed, the middle one told
const FORGED_TIMES = 4; // look-ups of FORGED: some refuse it only at times (AdGuard, 2026-12-01)
const LONGEST = 6000; // ms, for one

const RESOLVERS = "/etc/resolv.conf"; // the servers a Linux computer asks
const SYSTEMDS_RESOLVERS = "/run/systemd/resolve/resolv.conf"; // and those systemd's own asks, if it's the one there

const WINDOWS_SERVER_FAILURE = 9002; // (DNS_ERROR_RCODE_SERVER_FAILURE)
const WINDOWS_CHECKING_DISABLED = 0x2000000; // (DNS_QUERY_DNSSEC_CHECKING_DISABLED)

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
    const answer = response.ok ? readAnswer(bytes) : null;
    return answer && { ...answer, ms };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * A name the computer's own DNS is asked for (`unchecked`: with DNSSEC's
 * checking off).
 *
 * @typedef {{ name: string, unchecked?: boolean }} Asked
 */
/**
 * What it says: as ask()'s, but not whether it checks out.
 *
 * @typedef {{ answered: boolean, refused: boolean, ms: number }} Told
 */

/**
 * The computer's own DNS asked, by Windows.
 *
 * @param {Asked[]} asks one after the other
 * @returns {Promise<Told[]|null>} null if it couldn't be asked
 */
async function askWindows(asks) {
  const worker = new ChromeWorker("resource://mosaic/modules/dns-ping-worker.js");
  try {
    /** @type {{ status: number, ms: number }[]|null} status: 0 if it's answered, or Windows' error */
    const answers = await new Promise((resolve) => {
      worker.onmessage = (/** @type {MessageEvent} */ { data }) => resolve(data);
      worker.onerror = (event) => {
        event.preventDefault();
        resolve(null);
      };
      worker.postMessage(
        asks.map(({ name, unchecked }) => ({ name, options: unchecked ? WINDOWS_CHECKING_DISABLED : 0 })),
      );
    });
    return (
      answers?.map(({ status, ms }) => ({ answered: status === 0, refused: status === WINDOWS_SERVER_FAILURE, ms })) ??
      null
    );
  } finally {
    worker.terminate();
  }
}

/**
 * A DNS server asked for a name, over UDP.
 *
 * @param {string} server its address
 * @param {Asked} asked
 * @returns {Promise<Told>} neither answered nor refused if it says nothing
 */
function askServer(server, { name, unchecked = false }) {
  const id = crypto.getRandomValues(new Uint16Array(1))[0];
  const socket = Cc["@mozilla.org/network/udp-socket;1"].createInstance(Ci.nsIUDPSocket);
  const from = ChromeUtils.now();
  return new Promise((resolve) => {
    const done = (/** @type {*} */ answer) => {
      clearTimeout(timer);
      const ms = ChromeUtils.now() - from;
      try {
        socket.close();
      } catch {}
      resolve({ answered: Boolean(answer?.answered), refused: Boolean(answer?.refused), ms });
    };
    const timer = setTimeout(() => done(null), LONGEST);
    try {
      const any = server.includes(":") ? "::" : "0.0.0.0";
      socket.init2(any, -1, Services.scriptSecurityManager.getSystemPrincipal(), true);
      socket.asyncListen({
        QueryInterface: ChromeUtils.generateQI(["nsIUDPSocketListener"]),
        onPacketReceived: (/** @type {nsIUDPSocket} */ _socket, /** @type {nsIUDPMessage} */ message) => {
          const answer = readAnswer(new Uint8Array(/** @type {*} */ (message.rawData)), id);
          if (answer) done(answer);
        },
        onStopListening: () => {},
      });
      socket.send(server, 53, /** @type {*} */ ([...query(name, unchecked ? CHECKING_DISABLED : 0, id)]));
    } catch {
      done(null);
    }
  });
}

/**
 * The servers a Linux computer's set to use.
 *
 * @param {string} file RESOLVERS or SYSTEMDS_RESOLVERS
 * @returns {Promise<string[]>} their addresses; none if it can't be read
 */
const serversIn = async (file) => nameservers(await IOUtils.readUTF8(file).catch(() => ""));

/**
 * The computer's own DNS asked, on Linux: the first of its servers that
 * answers. (Those systemd's asks, where it's systemd's: it would answer from
 * what it's kept.)
 *
 * @param {Asked[]} asks one after the other
 * @returns {Promise<Told[]|null>} null if none could be asked
 */
async function askServers(asks) {
  const own = await serversIn(RESOLVERS);
  const past = own.some(isSystemds) ? await serversIn(SYSTEMDS_RESOLVERS) : [];
  for (const server of past.length ? past : own) {
    const first = await askServer(server, asks[0]);
    if (!first.answered && !first.refused) continue;
    const answers = [first];
    for (const asked of asks.slice(1)) answers.push(await askServer(server, asked));
    return answers;
  }
  return null;
}

/**
 * The computer's own DNS asked.
 *
 * @param {Asked[]} asks one after the other
 * @returns {Promise<Told[]|null>} null if it couldn't be asked
 */
const askComputers = (asks) => (Services.appinfo.OS === "Linux" ? askServers(asks) : askWindows(asks));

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
  if (!answers || answers.some((answer) => !answer.answered)) return null;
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
    { name: FORGED, unchecked: true },
  ];
  const answers = await askComputers(asks);
  if (!answers?.[0].answered) return null;
  const said = verdict(answers.slice(1, -1), answers.at(-1).answered);
  if (said === "yes") return said;
  // (Systemd's own can check what the servers it asks don't.)
  const systemds = Services.appinfo.OS === "Linux" ? (await serversIn(RESOLVERS)).find(isSystemds) : undefined;
  if (!systemds) return said;
  for (let i = 0; i < FORGED_TIMES; i++) if (!(await askServer(systemds, { name: FORGED })).refused) return said;
  return said === "unclear" ? said : "yes";
}
