/**
 * @file
 * The internet's sites the checks use, stood in for on this computer: a check
 * says whether the browser works, not whether a site does today. example.com
 * and example.org, Firefox's own phishing test page, every filter list of the
 * catalogue and Mozilla's list of dictionaries, over https as they are, with
 * a certificate made for the run (certificates.js).
 *
 * How the browser comes to them: every request for one of their names (HOSTS)
 * is given a proxy, this file's server (127.0.0.1:2832), by a filter put into
 * the browser as it starts (startScript). A Tor tab's still go through Tor,
 * whose filter is asked after. All other names go where they would.
 *
 * The browser fetches its filter lists as it starts, before that filter's in:
 * so its profile is made with them in it (seed), as they're served here, and
 * they're fetched once from here after.
 *
 * What only the real ones can say (that a list still reads as it did, that a
 * site still answers): npm test -- --real-sites, which uses none of this.
 */
const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { pathToFileURL } = require('node:url');
const { ROOT } = require('../../env');
const { certificatesFor } = require('./certificates');
const { SITES_PORT } = require('./common');

const MODULES = path.join(ROOT, 'mosaic', 'browser', 'content', 'modules');
const EXAMPLES = ['example.com', 'www.example.com', 'example.org', 'www.example.org'];
const PHISHING_TEST = 'www.itisatrap.org';
const DICTIONARIES = 'addons.mozilla.org';
// (Safe Browsing's own, which it fetches itself as the browser starts, and no check waits for.)
const LEFT_ALONE = /^malware-filter\./;
// Where the scriptlets are kept from one run to the next: one pinned file, the same every time.
const SCRIPTLETS_KEPT = path.join(ROOT, 'artifacts', 'smoke-cache', 'resources.json');
const SCRIPTLETS_TRIES = 3;
const SCRIPTLETS_TIMEOUT = 60 * 1000;
// The languages Mozilla's list has a dictionary for here: over the 30 its check wants, those the browser has already among them.
const LANGUAGES =
  'af ar bg br ca cs cy da de-AT de-CH de-DE el en-AU en-CA en-GB en-US eo-XT es-AR es-ES es-MX et eu fa fi fr gl he hr hu hy it ka ko lt lv nl nb-NO nn-NO pl pt-BR pt-PT ro ru sk sl sq sr sv-SE tr uk vi'.split(
    ' ',
  );

/**
 * A constant's text, as one of our modules has it: an address or a hash the
 * browser keeps to itself, said once.
 *
 * @param {string} file the module, from MODULES
 * @param {string} name
 * @returns {string}
 */
function constantOf(file, name) {
  const found = new RegExp(`const ${name} =\\s*"([^"]+)"`).exec(fs.readFileSync(path.join(MODULES, file), 'utf8'));
  if (!found) throw new Error(`${file} has no ${name}: scripts/tests/support/sites.js goes by it`);
  return found[1];
}

/**
 * What a filter list has besides its own filler: what the checks look for in
 * the engine made of the real ones.
 *
 * @param {string} key the list's, in the catalogue
 * @returns {string[]} filters
 */
function filtersOf(key) {
  const many = (count, filter) => Array.from({ length: count }, (_, i) => filter(i));
  switch (key) {
    case 'ublock-filters': // (procedural ones, and a scriptlet)
      return [
        'pb-procedural.example##.post:has-text(Sponsored)',
        'pb-scriptlet.example##+js(set-constant, pbAds, false)',
      ];
    case 'easylist': // (pop-ups by the hundred, and generic styles)
      return [
        ...many(150, (i) => `||pb-popup-${i}.example^$popup,third-party`),
        ...many(80, (i) => `##.pb-generic-ad-${i}`),
        ...many(40, (i) => `##div[data-pb-generic-ad="${i}"] > span`), // (every page's styles: neither a class's nor an id's)
      ];
    case 'easyprivacy':
      return many(20, (i) => `||pb-tracker-${i}.example^$third-party`);
    case 'adguard-url-tracking':
      return ['$removeparam=utm_source', '$removeparam=utm_medium', '$removeparam=fbclid'];
    case 'fanboy-cookiemonster':
    case 'adguard-cookie-notices':
      return ['###cookie-banner', '##.pb-cookie-notice'];
    default:
      return [];
  }
}

/**
 * A filter list, as its site gives it: its header (its name, a version, when
 * it last changed), its filters (filtersOf), and enough of its own to be
 * taken for one.
 *
 * @param {{ key: string, name: string }} list
 * @returns {string}
 */
function listText({ key, name }) {
  const own = Array.from({ length: 60 }, (_, i) => `||pb-${key}-${i}.example^`);
  return [
    '[Adblock Plus 2.0]',
    `! Title: ${name}`,
    '! Version: 202612010000',
    '! Last modified: 01 Dec 2026 00:00 UTC',
    '! Expires: 1 day',
    ...filtersOf(key),
    ...own,
    '',
  ].join('\n');
}

/**
 * Mozilla's list of dictionaries, as its add-ons site gives it: a
 * community's for each of LANGUAGES, and a second one for German.
 *
 * @returns {string} JSON
 */
function dictionaries() {
  const one = (guid, code, id) => ({
    id,
    guid,
    type: 'dictionary',
    target_locale: code,
    name: { 'en-US': `${code} Dictionary` },
  });
  return JSON.stringify({
    results: [
      one('another-german@pb.example', 'de-DE', 1),
      ...LANGUAGES.map((code, i) => one(`${code}@dictionaries.addons.mozilla.org`, code, i + 2)),
    ],
  });
}

const EXAMPLE_PAGE =
  '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Example Domain</title><meta name="viewport" content="width=device-width, initial-scale=1"><style>body { font-family: system-ui, sans-serif; margin: 15vh auto; width: 60vw; }</style></head>' +
  '<body><div><h1>Example Domain</h1><p>This domain is for use in documentation examples without needing permission. Avoid use in operations.</p><p><a href="https://iana.org/domains/example">Learn more</a></p></div></body></html>\n';

/**
 * The scriptlets (uBlock Origin's, pinned to one file by its hash): as they
 * were kept from a run before, or fetched now and kept.
 *
 * @param {string} address
 * @param {string} hash its SHA-256, in hex
 * @returns {Promise<Buffer|null>} null if they can't be had, which is said
 */
async function scriptlets(address, hash) {
  const right = (body) => createHash('sha256').update(body).digest('hex') === hash;
  try {
    const kept = fs.readFileSync(SCRIPTLETS_KEPT);
    if (right(kept)) return kept;
  } catch {}
  let why = '';
  for (let i = 0; i < SCRIPTLETS_TRIES; i++) {
    try {
      const answer = await fetch(address, { signal: AbortSignal.timeout(SCRIPTLETS_TIMEOUT) });
      const body = Buffer.from(await answer.arrayBuffer());
      if (answer.ok && right(body)) {
        fs.mkdirSync(path.dirname(SCRIPTLETS_KEPT), { recursive: true });
        fs.writeFileSync(SCRIPTLETS_KEPT, body);
        return body;
      }
      why = answer.ok ? 'not the pinned ones' : `the server said ${answer.status}`;
    } catch (error) {
      why = error.message;
    }
  }
  console.log(`# the scriptlets couldn't be fetched (${why}): the checks of the shields that need them can't be ok`);
  return null;
}

/**
 * The stand-in sites, served from now on.
 *
 * @returns {Promise<{ seed: (profile: string) => void, startScript: () => string, close: () => void }>}
 *   `seed` puts the filter lists into a new profile's folder, before the
 *   browser's started on it; `startScript` is what the browser runs once it
 *   answers (WebDriver:ExecuteAsyncScript, in its chrome; { ok, error }),
 *   after which it comes to these sites; `close` stops serving them
 */
async function serveSites() {
  const { LISTS } = await import(pathToFileURL(path.join(MODULES, 'ShieldsCatalogue.sys.mjs')).href);
  const pinned = {
    url: constantOf('shields/scriptlets.sys.mjs', 'RESOURCES'),
    hash: constantOf('shields/scriptlets.sys.mjs', 'RESOURCES_SHA256'),
  };
  const scripts = await scriptlets(pinned.url, pinned.hash);
  const lists = new Map(LISTS.map((list) => [new URL(list.url).href, list]));
  // (Fetched with AdGuard's Tracking Protection, though it isn't in the catalogue.)
  const trackers = new URL(constantOf('shields/lists.sys.mjs', 'CNAME_ORIGINALS')).href;
  lists.set(trackers, { key: 'cname-originals', name: 'Trackers for uncloaking', url: trackers });
  const listHosts = [...lists.keys()].map((url) => new URL(url).hostname).filter((host) => !LEFT_ALONE.test(host));
  const hosts = [...new Set([...EXAMPLES, PHISHING_TEST, DICTIONARIES, ...listHosts])];

  /**
   * One request to one of the sites, answered.
   *
   * @param {import('node:http').IncomingMessage} request
   * @param {import('node:http').ServerResponse} response
   */
  const answer = (request, response) => {
    // (Asked for through a proxy, a page over http is by its whole address; over https, by its path.)
    const url = new URL(request.url, `https://${request.headers.host}`);
    const say = (type, body) => {
      // (Kept a while, as the real ones are; a list asked for again unchanged, 304.)
      const etag = `"${createHash('sha256').update(body).digest('hex').slice(0, 16)}"`;
      response.setHeader('ETag', etag);
      response.setHeader('Cache-Control', 'max-age=600');
      if (request.headers['if-none-match'] === etag) response.writeHead(304).end();
      else response.writeHead(200, { 'Content-Type': type }).end(body);
    };
    if (url.pathname === '/favicon.ico') return response.writeHead(404).end();
    if (EXAMPLES.includes(url.hostname)) return say('text/html; charset=utf-8', EXAMPLE_PAGE);
    if (url.hostname === PHISHING_TEST)
      return say(
        'text/html; charset=utf-8',
        '<!doctype html><title>It’s a trap</title><p>Firefox’s own test page.</p>',
      );
    if (url.hostname === DICTIONARIES) return say('application/json', dictionaries());
    if (url.href === new URL(pinned.url).href && scripts) return say('application/json', scripts);
    const list = lists.get(`https://${url.host}${url.pathname}${url.search}`);
    if (list) return say('text/plain; charset=utf-8', listText(list));
    return response.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not one of the test’s sites’ pages.');
  };

  const { authority, key, cert } = certificatesFor(hosts);
  const secure = https.createServer({ key, cert }, answer);
  const proxy = http.createServer(answer);
  // (Over https: the browser asks to be put through to the site, and what follows is between the two.)
  proxy.on('connect', (request, socket, head) => {
    socket.on('error', () => {}); // (the browser let go of it)
    if (!hosts.includes(request.url.replace(/:443$/, '')))
      return socket.end('HTTP/1.1 502 Not one of the test’s sites\r\n\r\n');
    socket.write('HTTP/1.1 200 Connection established\r\n\r\n');
    if (head.length) socket.unshift(head);
    secure.emit('connection', socket);
  });
  secure.on('tlsClientError', () => {}); // (a connection made ahead and never used)
  await new Promise((resolve, reject) => {
    proxy.once('error', reject);
    proxy.listen(SITES_PORT, '127.0.0.1', () => resolve(null));
  });

  return {
    seed(profile) {
      const folder = path.join(profile, 'shields');
      fs.mkdirSync(path.join(folder, 'lists'), { recursive: true });
      for (const [url, list] of lists) {
        const name = createHash('sha256').update(list.url).digest('hex').slice(0, 16);
        if (!LEFT_ALONE.test(new URL(url).hostname))
          fs.writeFileSync(path.join(folder, 'lists', `${name}.txt`), listText(list));
      }
      if (scripts) fs.writeFileSync(path.join(folder, 'resources.json'), scripts);
      // (Just checked for new versions, so they aren't as it starts.)
      fs.writeFileSync(
        path.join(profile, 'mosaic.json'),
        JSON.stringify({ settings: { shieldsCheckedAt: Date.now() } }),
      );
    },
    startScript: () => `const done = arguments[arguments.length - 1];
      (async () => {
        Cc['@mozilla.org/security/x509certdb;1'].getService(Ci.nsIX509CertDB).addCertFromBase64(${JSON.stringify(authority)}, 'CTu,,');
        // (In a world of its own, which outlasts the window.)
        const world = new Cu.Sandbox(Services.scriptSecurityManager.getSystemPrincipal());
        Object.assign(world, { Cc, Ci, HOSTS: Cu.cloneInto(${JSON.stringify(hosts)}, world) });
        Cu.evalInSandbox(${JSON.stringify(`
          const proxies = Cc['@mozilla.org/network/protocol-proxy-service;1'].getService(Ci.nsIProtocolProxyService);
          const names = new Set(HOSTS);
          const filter = {
            applyFilter(channel, proxy, callback) {
              let ours = false;
              try {
                ours = (channel.URI.schemeIs('https') || channel.URI.schemeIs('http')) && names.has(channel.URI.host);
              } catch (e) {}
              callback.onProxyFilterResult(ours ? proxies.newProxyInfo('http', '127.0.0.1', ${SITES_PORT}, '', '', 0, 0, null) : proxy);
            },
          };
          proxies.registerChannelFilter(filter, 0);`)}, world, null, 'chrome://mosaic/content/smoke-test-sites.js', 1);
        // (Its filter lists asked for once from here: what's said of each, its version and the like, is noted as they come.)
        const { Shields } = ChromeUtils.importESModule('resource://mosaic/modules/Shields.sys.mjs');
        for (let i = 0; i < 300 && !Shields.instance?.engine; i++) await new Promise((r) => setTimeout(r, 100));
        const { ok, error } = await Shields.instance.update({ check: true });
        if (!ok) throw new Error('its filter lists: ' + error);
      })().then(() => done({ ok: true }), (e) => done({ ok: false, error: String(e && e.message || e) }));`,
    close() {
      proxy.close();
      secure.close();
    },
  };
}

module.exports = { serveSites };
