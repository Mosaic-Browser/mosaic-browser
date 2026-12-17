/**
 * @file
 * What the unit tests (npm run unit: scripts/unit/*.test.js) share: the
 * browser's own modules loaded in Node, without a browser.
 *
 * `ours('modules/core/layout.sys.mjs')` gives a module as the browser gets
 * it, what it imports with it: chrome://mosaic/content/ and
 * resource://mosaic/ are both mosaic/browser/content, as the core's jar.mn
 * has them. Of Firefox there's only the little the tested code asks for
 * (below), each thing answering as Firefox's does. Anything else isn't there,
 * so a module that needs more fails by name as it's loaded or run: it's for
 * the smoke test, or wants its rules put in a module of their own.
 */
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { registerHooks } = require('node:module');
const tldts = require('tldts-experimental');

const CONTENT = path.join(__dirname, '..', '..', 'mosaic', 'browser', 'content');
const ADDRESS = /^(?:chrome:\/\/mosaic\/content|resource:\/\/mosaic)\//;

/**
 * The file an address of ours is.
 *
 * @param {string} address chrome://mosaic/content/... or resource://mosaic/...
 * @returns {string} its path
 */
function fileOf(address) {
  if (!ADDRESS.test(address)) throw new Error(`Not a module of ours, so not here: ${address}`);
  return path.join(CONTENT, address.replace(ADDRESS, ''));
}

registerHooks({
  resolve: (specifier, context, next) =>
    ADDRESS.test(specifier)
      ? { url: pathToFileURL(fileOf(specifier)).href, shortCircuit: true }
      : next(specifier, context),
});

// The interface's texts: a message is its id, which is what a test can
// compare. (That each id is there in every language: npm run l10n.)
const STANDS_IN = {
  'chrome://mosaic/content/modules/L10n.sys.mjs': { L10n: { t: (id) => id } },
};

/**
 * A module by its address, at once.
 *
 * @param {string} address
 * @returns {object} what it exports
 */
const importESModule = (address) => STANDS_IN[address] ?? require(fileOf(address));

globalThis.ChromeUtils = {
  importESModule,
  defineESModuleGetters(target, addresses) {
    for (const [name, address] of Object.entries(addresses))
      Object.defineProperty(target, name, { configurable: true, get: () => importESModule(address)[name] });
  },
};

// Firefox's preferences, by name: what a test sets. Any other is at the
// default it's asked for with.
const prefs = new Map();

// The top-level domains the tests have in them, for what asks if one's real:
// tldts knows which a host's is, but not that .com is one and .js isn't.
const REAL = new Set(['com', 'xn--p1ai']);

/**
 * What the Public Suffix List says of a host, its private part too, as
 * Firefox's has it.
 *
 * @param {string} host
 * @returns {object} tldts' parse
 */
const suffixOf = (host) => tldts.parse(host, { allowPrivateDomains: true });

globalThis.Services = {
  appinfo: { OS: 'WINNT' },
  prefs: { getBoolPref: (name, otherwise) => prefs.get(name) ?? otherwise },
  eTLD: {
    hasKnownPublicSuffixFromHost(host) {
      const { isIcann, isPrivate, publicSuffix } = suffixOf(host);
      return Boolean(isIcann || isPrivate || REAL.has(publicSuffix));
    },
    getBaseDomainFromHost(host) {
      const { domain } = suffixOf(host);
      if (!domain) throw new Error(`No base domain: ${host}`);
      return domain;
    },
  },
};
globalThis.PathUtils = { toFileURI: (file) => pathToFileURL(file, { windows: true }).href };

/**
 * A module of the browser's, by its path under mosaic/browser/content.
 *
 * @param {string} file
 * @returns {object} what it exports
 */
const ours = (file) => require(path.join(CONTENT, file));

module.exports = { ours, prefs };
