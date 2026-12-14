/**
 * @file
 * Mosaic Browser's Safe Browsing proxy, a Cloudflare Worker: the browser's
 * two Google Safe Browsing requests (mosaic's SafeBrowsing.sys.mjs),
 * passed on to Google with Mosaic's API key (the GOOGLE_API_KEY secret), so
 * the key isn't in the browser and Google sees this proxy, never who's
 * asking. Nothing about who asks is kept or logged: each request goes on
 * without the browser's headers, and its answer comes back as it is.
 *
 * Updates to the lists are the same for every browser on the same versions
 * of them, so Google's answer is kept (Workers KV, the SB_CACHE binding) for
 * CACHE_SECONDS and given to every browser asking the same: Google is asked
 * once for them all, not once each, and the API key's daily quota goes far
 * further. Kept by which lists and versions were asked for, nothing else.
 * Look-ups, which carry the start of the hash of an address someone's
 * visiting, are never kept.
 */

const GOOGLE = "https://safebrowsing.googleapis.com";
// hashLists:batchGet: the lists' updates. hashes:search: the full hashes
// starting with the few bytes an address's hash matched.
const UPDATES = "/v5/hashLists:batchGet";
const LOOKUPS = "/v5/hashes:search";
const MAX_QUERY = 16384; // characters: far more than the browser asks with
// What the browser asks with (Firefox's nsUrlClassifierUtils), and nothing
// else is passed on: an update's lists and their versions; a look-up's
// starts of hashes, 4 bytes each (base64), a few at a time.
const PARAMS = {
  [UPDATES]: { names: /^[\w-]{1,40}$/, version: /^[\w+/=%-]{0,4096}$/ },
  [LOOKUPS]: { hashPrefixes: /^[A-Za-z0-9+/]{6}==$/ },
};
const MAX_PREFIXES = 64;
const KV_LEAST_SECONDS = 60; // the shortest Workers KV keeps anything
// Each Cloudflare location keeps what it last read from Workers KV, an entry
// or that there's none, for this long (the shortest KV allows; its default
// is 60): until then a location doesn't see an answer kept since, so updates
// asked there in the meantime go to Google.
const KV_READ_SECONDS = 30;

export default {
  /**
   * A request to the proxy, answered: one of the browser's two (a GET of
   * UPDATES or LOOKUPS, with only what the browser asks with) is passed on to
   * Google with our key, and Google's answer given back as it is. An update's
   * answer is kept for CACHE_SECONDS and given from there while it lasts.
   * Anything else is refused: 405, 404, 414 or 400 for what isn't one of the
   * two, 403 for a web page's, 429 past the limit, 503 with no key set.
   *
   * @param {Request} request
   * @param {object} env the worker's settings and bindings: GOOGLE_API_KEY,
   *   CACHE_SECONDS, SB_CACHE (Workers KV), LIMIT (a rate limit)
   * @param {object} ctx Cloudflare's, for `waitUntil`
   * @returns {Promise<Response>}
   */
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method !== "GET") return new Response(null, { status: 405, headers: { Allow: "GET" } });
    if (url.pathname !== UPDATES && url.pathname !== LOOKUPS) return new Response(null, { status: 404 });
    if (url.search.length > MAX_QUERY) return new Response(null, { status: 414 });
    if (!env.GOOGLE_API_KEY) return new Response(null, { status: 503 });
    // (Never a web page's: the browser's own requests say they're no site's,
    // if they say at all, and have no Origin.)
    const site = request.headers.get("Sec-Fetch-Site");
    if ((site && site !== "none") || request.headers.has("Origin")) return new Response(null, { status: 403 });
    // (So many from one address at most (wrangler.toml's LIMIT), kept by a
    // hash of it, and only as long as it counts them.)
    if (env.LIMIT) {
      const { success } = await env.LIMIT.limit({ key: await sha256(request.headers.get("CF-Connecting-IP") ?? "") });
      if (!success) return new Response(null, { status: 429, headers: { "Retry-After": "60" } });
    }
    // (Its query as it came, but for any key in it: ours instead. Its order
    // stays: each list's version is matched to its name by position.)
    const query = url.search
      .slice(1)
      .split("&")
      .filter((part) => part && !/^key=/i.test(part));
    if (!fits(url.pathname, query)) return new Response(null, { status: 400 });
    const seconds = Number(env.CACHE_SECONDS) || 0;
    const cache = url.pathname === UPDATES && env.SB_CACHE && seconds > 0 ? env.SB_CACHE : null;
    const id = cache && (await sha256(query.join("&")));
    if (cache) {
      const kept = await cache
        .getWithMetadata(id, { type: "arrayBuffer", cacheTtl: KV_READ_SECONDS })
        .catch(() => null);
      if (kept?.value && Date.now() - kept.metadata?.at < seconds * 1000)
        return reply(kept.value, kept.metadata.type, 200, "hit");
    }
    const answer = await fetch(
      `${GOOGLE}${url.pathname}?${[...query, `key=${encodeURIComponent(env.GOOGLE_API_KEY)}`].join("&")}`,
    );
    const type = answer.headers.get("Content-Type") ?? "application/octet-stream";
    if (!cache || answer.status !== 200) return reply(answer.body, type, answer.status, cache && "miss");
    const body = await answer.arrayBuffer();
    // (Kept after answering. One that can't be, past KV's writes for the
    // day, say, is just asked of Google again next time.)
    ctx.waitUntil(
      cache
        .put(id, body, { expirationTtl: Math.max(seconds, KV_LEAST_SECONDS), metadata: { at: Date.now(), type } })
        .catch(() => {}),
    );
    return reply(body, type, 200, "miss");
  },
};

/**
 * Whether `query` (its parts, "name=value") is what the browser asks `path`
 * with (PARAMS): nothing else, and something.
 *
 * @param {string} path UPDATES or LOOKUPS
 * @param {string[]} query
 * @returns {boolean}
 */
function fits(path, query) {
  const allowed = PARAMS[path];
  let prefixes = 0;
  let asked = 0;
  for (const part of query) {
    const at = part.indexOf("=");
    const name = at === -1 ? part : part.slice(0, at);
    let value;
    try {
      value = decodeURIComponent(at === -1 ? "" : part.slice(at + 1));
    } catch {
      return false;
    }
    if (!Object.hasOwn(allowed, name) || !allowed[name].test(value)) return false;
    if (name === "hashPrefixes" && ++prefixes > MAX_PREFIXES) return false;
    asked++;
  }
  return asked > 0;
}

/**
 * `text`'s SHA-256, in hex.
 *
 * @param {string} text
 * @returns {Promise<string>} 64 hex digits, lower case
 */
async function sha256(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * `cached`: "hit" or "miss" for an update the cache was asked for, to see
 * it working (X-Mosaic-Cache).
 *
 * @param {ArrayBuffer|ReadableStream|null} body the answer's, as it is
 * @param {string} type its Content-Type
 * @param {number} status HTTP's
 * @param {string|null} cached null: not said
 * @returns {Response} never to be kept by the browser (no-store)
 */
function reply(body, type, status, cached) {
  const headers = { "Content-Type": type, "Cache-Control": "no-store" };
  if (cached) headers["X-Mosaic-Cache"] = cached;
  return new Response(body, { status, headers });
}
