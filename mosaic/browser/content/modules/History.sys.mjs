// @ts-check
/**
 * @file
 * Pages from history, for the command palette and the address bar's
 * suggestions, and
 * for the history page (ui/pages/history.*: visits, by day; pages taken out
 * of it). The history is Firefox's own (Places): every page visited, with
 * its title.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   PlacesUtils: *,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const WEB = "(url BETWEEN 'http:' AND 'http;' OR url BETWEEN 'https:' AND 'https;')";
// Not visits of a page as the history page lists them: a page's frames
// (TRANSITION_EMBED, TRANSITION_FRAMED_LINK), downloads, and reloads.
const NOT_VISITS = "4, 7, 8, 9";
/** @type {PlacesEventType[]} */
const CHANGES = ["page-visited", "page-removed", "history-cleared", "page-title-changed"];
const CHANGED_AFTER = 300; // ms: changes that come together are told of once

/**
 * Pages from Firefox's history, as `sql` finds them (it selects `url` and
 * `title`): { url, title }, the title '' where a page has none.
 *
 * @param {string} sql
 * @param {Record<string, *>} params what `sql` names (:limit...)
 * @returns {Promise<{ url: string, title: string }[]>}
 */
async function query(sql, params) {
  const db = await lazy.PlacesUtils.promiseDBConnection();
  const rows = await db.executeCached(sql, params);
  return rows.map((/** @type {mozIStorageRow} */ row) => ({
    url: row.getResultByName("url"),
    title: row.getResultByName("title") ?? "",
  }));
}

/**
 * `text` as SQL conditions, each word in the address or the title
 * (`url` and `title` as named where it's used), into `params`.
 *
 * @param {string} text only its first 8 words count
 * @param {Record<string, *>} params the query's, added to: w0, w1...
 * @param {string} [url="url"] the address's column
 * @param {string} [title="title"] the title's column
 * @returns {string[]} one condition a word; none for no words
 */
function wordsWhere(text, params, url = "url", title = "title") {
  const words = String(text ?? "")
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 8);
  return words.map((word, i) => {
    params[`w${i}`] = `%${word.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
    return `(${url} LIKE :w${i} ESCAPE '\\' OR ${title} LIKE :w${i} ESCAPE '\\')`;
  });
}

/**
 * Firefox's history, as our windows and pages ask it: pages found by their
 * words, an address completed as it's typed, the pages visited last, the
 * history page's visits, pages taken out, and word of its changing.
 */
export const History = {
  /**
   * Pages whose address or title has every word of `text`, visited most
   * first: { url, title }.
   *
   * @param {string} text
   * @param {number} limit how many, at most
   * @returns {Promise<{ url: string, title: string }[]>} [] for no words, or if
   *   history can't be read
   */
  async search(text, limit) {
    const params = { limit };
    const where = wordsWhere(text, params);
    if (!where.length) return [];
    return query(
      `SELECT url, title FROM moz_places
       WHERE hidden = 0 AND last_visit_date NOT NULL AND ${WEB} AND ${where.join(" AND ")}
       ORDER BY frecency DESC LIMIT :limit`,
      params,
    ).catch(/** @returns {{ url: string, title: string }[]} */ () => []);
  },

  /**
   * What an address being typed (`text`) is the start of, to fill in the
   * rest of as it's typed (as Firefox's and Chrome's address bars do):
   * { value (what the field holds then: what's typed, as typed, and the
   * rest), url (where that goes) }, or null for nothing.
   *
   * A site first: the one visited most (Firefox's own count of how much and
   * how lately, frecency, for the site with and without "www.") whose host
   * starts so, if it's visited enough to be meant (Firefox's own threshold
   * for filling one in) or bookmarked: "you" is "youtube.com/". Once a "/"
   * is typed, a page of that site visited or bookmarked whose address
   * starts so, up to its next "/": "github.com/mo" is "github.com/mozilla/".
   * Nothing for what has a space in it (a search), a scheme, or an "@".
   *
   * @param {string} text
   * @returns {Promise<{ value: string, url: string }|null>}
   */
  async completion(text) {
    const typed = String(text ?? "");
    if (!typed || typed.length > 200 || /[\s@\\]/.test(typed) || /^[a-z][a-z0-9+.-]*:/i.test(typed)) return null;
    const slash = typed.indexOf("/");
    const host = (slash === -1 ? typed : typed.slice(0, slash)).toLowerCase();
    if (!host || /[?#]/.test(host)) return null;
    // (As typed, and the rest of `whole`, which starts with it, case aside in its host.)
    const filled = (/** @type {string} */ whole, /** @type {string} */ url) =>
      whole.length > typed.length ? { value: typed + whole.slice(typed.length), url } : null;
    try {
      const db = await lazy.PlacesUtils.promiseDBConnection();
      if (slash === -1) {
        const rows = await db.executeCached(
          `WITH threshold(value) AS (
             SELECT IFNULL((SELECT value FROM moz_meta WHERE key = 'origin_frecency_threshold'), 2.0)
           ),
           sites AS (
             SELECT id, prefix, host, frecency,
                    total(frecency) OVER (PARTITION BY CASE WHEN substr(host, 1, 4) = 'www.' THEN substr(host, 5) ELSE host END) AS whole,
                    (SELECT total(foreign_count) FROM moz_places WHERE origin_id = o.id) AS bookmarks
             FROM moz_origins o
             WHERE prefix IN ('https://', 'http://')
               AND (host BETWEEN :typed AND :typed || X'FFFF' OR host BETWEEN 'www.' || :typed AND 'www.' || :typed || X'FFFF')
           )
           SELECT prefix, host FROM sites
           WHERE whole >= (SELECT value FROM threshold) OR bookmarks > 0
           ORDER BY whole DESC, frecency DESC, prefix = 'https://' DESC, id DESC LIMIT 1`,
          { typed: host },
        );
        if (!rows.length) return null;
        const prefix = rows[0].getResultByName("prefix");
        const found = String(rows[0].getResultByName("host"));
        // ("www." shown only if it was typed.)
        const shown = found.startsWith(host) ? found : found.replace(/^www\./, "");
        return shown.startsWith(host) ? filled(`${shown}/`, `${prefix}${found}/`) : null;
      }
      const reversed = (/** @type {string} */ name) => `${[...name].reverse().join("")}.`;
      const rows = await db.executeCached(
        `SELECT url FROM moz_places
         WHERE rev_host IN (:host, :www) AND hidden = 0 AND (last_visit_date NOT NULL OR foreign_count > 0)
         ORDER BY frecency DESC, id DESC LIMIT 300`,
        { host: reversed(host), www: reversed(`www.${host}`) },
      );
      const wanted = host + typed.slice(slash);
      const pages = [];
      for (const row of rows) {
        const url = String(row.getResultByName("url"));
        const scheme = /^https?:\/\//i.exec(url)?.[0];
        if (!scheme) continue;
        // (Its host as typed, with "www." or without; the rest as it is: a path's capitals count.)
        const rest = url.slice(scheme.length);
        const cut = rest.indexOf("/");
        if (cut === -1) continue;
        const name = rest.slice(0, cut).toLowerCase();
        if (name !== host && name !== `www.${host}`) continue;
        const stripped = host + rest.slice(cut);
        if (stripped.startsWith(wanted)) pages.push({ url, stripped, start: scheme + rest.slice(0, cut) });
      }
      // (A page's whole address typed already: nothing to add to it.)
      if (pages.some((page) => page.stripped === wanted)) return null;
      for (const { url, stripped, start } of pages) {
        const next = stripped.indexOf("/", typed.length);
        const whole = next === -1 ? stripped : stripped.slice(0, next + 1);
        const found = filled(whole, next === -1 ? url : start + whole.slice(host.length));
        if (found) return found;
      }
      return null;
    } catch (error) {
      console.error("Mosaic Browser: completing an address", error);
      return null;
    }
  },

  /**
   * The pages visited last: { url, title }.
   *
   * @param {number} limit how many, at most
   * @returns {Promise<{ url: string, title: string }[]>} newest first; [] if
   *   history can't be read
   */
  async recent(limit) {
    return query(
      `SELECT url, title FROM moz_places
       WHERE hidden = 0 AND last_visit_date NOT NULL AND ${WEB}
       ORDER BY last_visit_date DESC LIMIT :limit`,
      { limit },
    ).catch(/** @returns {{ url: string, title: string }[]} */ () => []);
  },

  /**
   * The history page's list: visits, newest first, a page once a day (its
   * last visit that day, by the computer's clock), from before `before` (ms
   * since 1970; none: now: a page and day whose last visit is before it, so
   * one listed already, by a later visit that day, isn't again), whose
   * address or title has every word of `text`: { url, title, at (ms) }.
   *
   * @param {object} [options]
   * @param {string} [options.text=""]
   * @param {number|null} [options.before=null]
   * @param {number} [options.limit=200]
   * @returns {Promise<ListedVisit[]>} [] if
   *   history can't be read
   */
  async visits({ text = "", before = null, limit = 200 } = {}) {
    const params = { limit, before: Number.isFinite(before) ? Math.round(before * 1000) : Number.MAX_SAFE_INTEGER };
    const where = wordsWhere(text, params, "p.url", "p.title");
    try {
      const db = await lazy.PlacesUtils.promiseDBConnection();
      const rows = await db.executeCached(
        `SELECT p.url AS url, p.title AS title, MAX(v.visit_date) AS at
         FROM moz_historyvisits v JOIN moz_places p ON p.id = v.place_id
         WHERE p.hidden = 0 AND (p.url BETWEEN 'http:' AND 'http;' OR p.url BETWEEN 'https:' AND 'https;')
           AND v.visit_type NOT IN (${NOT_VISITS})
           ${where.map((w) => `AND ${w}`).join(" ")}
         GROUP BY p.id, date(v.visit_date / 1000000, 'unixepoch', 'localtime')
         HAVING at < :before
         ORDER BY at DESC LIMIT :limit`,
        params,
      );
      return rows.map(
        /** @type {(row: { getResultByName(name: string): * }) => ListedVisit} */ (row) => ({
          url: row.getResultByName("url"),
          title: row.getResultByName("title") ?? "",
          at: Math.floor(row.getResultByName("at") / 1000),
        }),
      );
    } catch (error) {
      console.error("Mosaic Browser: the history page's list", error);
      return [];
    }
  },

  /**
   * Pages out of history, every visit of each (as Firefox's own "Forget"
   * a page does).
   *
   * @param {string[]} urls web pages' only (http, https); the first 1000
   */
  async remove(urls) {
    const list = [...new Set(urls)].filter((url) => /^https?:/i.test(url)).slice(0, 1000);
    if (list.length) await lazy.PlacesUtils.history.remove(list);
  },

  /**
   * `callback` once history's changed (a page visited, its title, pages
   * taken out of it, all of it cleared), a moment after (changes that come
   * together, once).
   *
   * @param {() => void} callback
   */
  onChanged(callback) {
    let timer = /** @type {number|null} */ (null);
    PlacesObservers.addListener(CHANGES, () => {
      lazy.clearTimeout(timer);
      timer = lazy.setTimeout(callback, CHANGED_AFTER);
    });
  },
};
