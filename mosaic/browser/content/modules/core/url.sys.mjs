// @ts-check
/**
 * @file
 * Turns address-bar input into a URL. Full URLs pass through, things that look
 * like a host get a scheme, and anything else becomes a web search, with the
 * search engine chosen in the address bar (setSearchEngine).
 */

// Each engine: where its searches go, and where its suggestions come from
// (OpenSearch's JSON: [query, [suggestion, ...]]). The icon is the engine's
// own, from its site.
const ENGINES = [
  {
    id: "google",
    name: "Google",
    search: "https://www.google.com/search?q=",
    suggest: "https://www.google.com/complete/search?client=firefox&ie=utf-8&oe=utf-8&q=",
    icon: "https://www.google.com/favicon.ico",
  },
  {
    id: "bing",
    name: "Bing",
    search: "https://www.bing.com/search?q=",
    suggest: "https://api.bing.com/osjson.aspx?query=",
    icon: "https://www.bing.com/favicon.ico",
  },
  {
    id: "duckduckgo",
    name: "DuckDuckGo",
    search: "https://duckduckgo.com/?q=",
    suggest: "https://duckduckgo.com/ac/?type=list&q=",
    icon: "https://duckduckgo.com/favicon.ico",
  },
  {
    id: "brave",
    name: "Brave Search",
    search: "https://search.brave.com/search?q=",
    suggest: "https://search.brave.com/api/suggest?q=",
    icon: "https://brave.com/static-assets/images/brave-favicon.png",
  },
];
const DEFAULT_ENGINE = "google";

let engine = ENGINES.find((e) => e.id === DEFAULT_ENGINE);

const WITH_SCHEME = /^(https?|file|about|data|view-source|mailto|magnet|tel|sms|moz-extension):/i;
const LOCAL_HOST = /^(localhost|\d{1,3}(\.\d{1,3}){3}|\[[0-9a-f:]+\])(:\d+)?([/?#].*)?$/i;
// A host and its top-level domain (in any script), then a port and the rest.
// (No "@" in it: "john@example.com" is searched for, not signed in to.)
const DOMAIN = /^([^\s/?#@:\\]+\.[\p{L}][\p{L}\p{M}\p{N}-]{1,62})\.?(:\d+)?([/?#].*)?$/iu;
// An onion site's address (Tor's): over http unless https is typed, as Tor
// encrypts it all the way and many have no https.
const ONION = /^[^\s/?#@:\\]+\.onion\.?(:\d+)?([/?#].*)?$/i;
// A file's path on Windows (C:\..., or \\server\share\...).
const WINDOWS_PATH = /^([a-z]:[\\/]|\\\\[^\\\s]+\\)/i;

/**
 * Whether `host` ends in a real top-level domain (Firefox's list of them,
 * as its address bar has it: "index.html" and "node.js" are files, not
 * sites), or one Firefox's settings say is local ("test", "internal"...).
 *
 * @param {string} host as typed, in any script
 * @returns {boolean} false too for what isn't a host at all
 */
function knownHost(host) {
  try {
    const ascii = new URL(`http://${host}/`).hostname;
    const prefs = Services.prefs;
    if (prefs.getBoolPref(`browser.fixup.domainwhitelist.${ascii}`, false)) return true;
    if (prefs.getBoolPref(`browser.fixup.domainsuffixwhitelist.${ascii.split(".").pop()}`, false)) return true;
    return Services.eTLD.hasKnownPublicSuffixFromHost(ascii);
  } catch {
    return false;
  }
}

/**
 * What's typed in an address bar, as somewhere to go: { url, isSearch }.
 * An address (with or without its scheme) as it is; anything else, a search;
 * nothing typed, null.
 *
 * @param {string} raw what was typed (trimmed here)
 * @returns {{ url: string, isSearch: boolean }|null}
 */
function normalizeInput(raw) {
  const text = String(raw ?? "").trim();
  if (!text) return null;
  if (WINDOWS_PATH.test(text)) {
    try {
      return { url: PathUtils.toFileURI(text), isSearch: false };
    } catch {
      // Not a path after all; searched for.
    }
  } else if (WITH_SCHEME.test(text)) {
    try {
      return { url: new URL(text).href, isSearch: false };
    } catch {
      // Not a valid URL after all; fall through to search.
    }
  } else if (!/\s/.test(text)) {
    if (LOCAL_HOST.test(text)) return { url: `http://${text}`, isSearch: false };
    if (ONION.test(text)) return { url: `http://${text}`, isSearch: false };
    const domain = DOMAIN.exec(text);
    if (domain && knownHost(domain[1])) return { url: `https://${text}`, isSearch: false };
  }
  return { url: searchUrl(text), isSearch: true };
}

/**
 * A web search for `text`, whatever it looks like.
 *
 * @param {string} text
 * @returns {string} the search's address, with the engine searched in now
 */
function searchUrl(text) {
  return engine.search + encodeURIComponent(String(text ?? "").trim());
}

/**
 * Where suggestions for `text` come from, with the engine searched in now.
 *
 * @param {string} text
 * @returns {string}
 */
function suggestUrl(text) {
  return engine.suggest + encodeURIComponent(String(text ?? "").trim());
}

/**
 * The engine searched in; an unknown id picks the default.
 *
 * @param {string|null} id one of ENGINES' ids
 * @returns {{ id: string, name: string, search: string, suggest: string, icon:
 *   string }} the engine searched in from now on
 */
function setSearchEngine(id) {
  engine = ENGINES.find((e) => e.id === id) ?? ENGINES.find((e) => e.id === DEFAULT_ENGINE);
  return engine;
}

/**
 * The engine searched in now (one of ENGINES).
 *
 * @returns {{ id: string, name: string, search: string, suggest: string, icon:
 *   string }}
 */
const searchEngine = () => engine;

/**
 * A site's host as it's shown (without "www."); '' for what isn't an address.
 *
 * @param {string} url
 * @returns {string}
 */
function shownHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/**
 * A web page's host (http or https), lowercase; null for anything else.
 *
 * @param {string} url
 * @returns {string|null}
 */
function webHost(url) {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === "https:" || protocol === "http:" ? hostname.toLowerCase() : null;
  } catch {
    return null;
  }
}

/**
 * The site a web page is from, for what's kept for it and what it's allowed:
 * its host, without "www."; null for anything not on the web.
 *
 * @param {string} url
 * @returns {string|null}
 */
function webSite(url) {
  return webHost(url)?.replace(/^www\./, "") ?? null;
}

/**
 * The site a web page's host belongs to: its registrable domain
 * ("paypal.com" for "login.paypal.com"), as Firefox knows them; null for
 * none (an IP address, a single name, not the web).
 *
 * @param {string} url
 * @returns {string|null}
 */
function baseDomain(url) {
  const host = webHost(url);
  if (host === null) return null;
  try {
    return Services.eTLD.getBaseDomainFromHost(host);
  } catch {
    return null;
  }
}

export {
  ENGINES,
  normalizeInput,
  searchUrl,
  suggestUrl,
  setSearchEngine,
  searchEngine,
  shownHost,
  webHost,
  webSite,
  baseDomain,
};
