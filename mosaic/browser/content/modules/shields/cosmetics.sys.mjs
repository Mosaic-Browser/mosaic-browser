// @ts-check
/**
 * @file
 * Shields: cosmetics, for a page's actor (actors/MosaicShieldsChild.sys.mjs).
 * What goes into a page as it starts: styles hiding what's left of ads,
 * scriptlets that defuse them, and what the actor's to look for as the page
 * changes; kept worked out for a site's next pages and shared with pages'
 * processes, so a page needn't wait on the browser; and let go when the lists,
 * the user's filters, or where shields are up, change.
 */

import { SHARED_KEY, BASE_KEY } from "./common.sys.mjs";

const { Request, parseDomain } = ChromeUtils.importESModule("chrome://mosaic/content/modules/vendor/ghostery.sys.mjs");

const COSMETICS_KEPT = 64; // sites whose page styles and scripts are kept worked out (and shared with pages' processes)

/**
 * Cosmetics, a part of ShieldsImpl: its methods, added to ShieldsImpl's own
 * (../Shields.sys.mjs).
 *
 * @satisfies {ThisType<MosaicShields>}
 */
export const part = {
  // ---- Cosmetics (actors/MosaicShieldsChild.sys.mjs) ----

  /**
   * What to put into a page at `url` as it starts: styles hiding ads,
   * scriptlets that defuse them, and procedural filters' rules (`extended`:
   * what each picks out, found by the page's actor, gets an attribute the
   * styles hide), the lists' then the user's; and `base`, whether the lists'
   * generic styles go in too (shared once: cosmeticsChanged). With `dom`
   * ({ classes, ids, hrefs } seen in the page), the styles for those
   * instead. `keep`: kept worked out for the site's next pages (and shared
   * with pages' processes); not for a private window's or a sandbox's.
   * `userContextId`: the page's tab's, and `page`, the tab's page (a
   * frame's shields are its page's: upFor).
   *
   * @param {string} url
   * @param {{ classes: string[], ids: string[], hrefs: string[] }|null}
   *   [dom=null]
   * @param {object} [options]
   * @param {boolean} [options.keep=true]
   * @param {number} [options.userContextId=0]
   * @param {string} [options.page=url]
   * @returns {{ styles: string, scripts: string[], extended: object[], base:
   *   boolean }} all empty where shields are down; with `dom`, `styles` alone
   *   (`scripts` and `extended` empty, `base` false)
   */
  cosmetics(url, dom = null, { keep = true, userContextId = 0, page = url } = {}) {
    // (A private tab's sandbox's blocked elements too: blockElement.)
    const own = this.sandboxElements.get(Number(userContextId) || 0)?.engine ?? null;
    if ((!this.engine && !this.mine && !own) || !this.upFor(page, userContextId))
      return { styles: "", scripts: [], extended: [], base: false };
    const { hostname, domain } = parseDomain(url);
    if (!hostname) return { styles: "", scripts: [], extended: [], base: false };
    const { base = false, varies = false } = dom ? {} : this.hidingFor(url, hostname, domain);
    // (A site some of whose pages the lists hide less on, $generichide on its
    // searches say, isn't kept: a page of it would get another's.)
    if (varies && !this.cosmeticsVary.has(hostname)) {
      this.cosmeticsVary.add(hostname);
      if (this.cosmeticsKept.delete(hostname)) this.unshare(hostname);
    }
    keep &&= !dom && !own && !this.cosmeticsVary.has(hostname);
    const kept = keep && this.cosmeticsKept.get(hostname);
    if (kept) {
      this.cosmeticsKept.delete(hostname);
      this.cosmeticsKept.set(hostname, kept);
      return { ...kept, base };
    }
    const results = [this.engine, this.mine, own].map((engine) =>
      engine?.getCosmeticsFilters({
        url,
        hostname,
        domain,
        classes: dom?.classes,
        ids: dom?.ids,
        hrefs: dom?.hrefs,
        getBaseRules: !dom && engine !== this.engine,
        getRulesFromHostname: !dom,
        getInjectionRules: !dom,
        getExtendedRules: !dom,
        getRulesFromDOM: Boolean(dom),
      }),
    );
    const answer = {
      styles: results
        .map((r) => r?.styles ?? "")
        .filter(Boolean)
        .join("\n"),
      scripts: dom ? [] : results.flatMap((r) => r?.scripts ?? []),
      extended: dom ? [] : results.flatMap((r) => r?.extended ?? []),
    };
    if (keep) {
      this.cosmeticsKept.set(hostname, answer);
      if (this.cosmeticsKept.size > COSMETICS_KEPT) {
        const oldest = this.cosmeticsKept.keys().next().value;
        this.cosmeticsKept.delete(oldest);
        this.unshare(oldest);
      }
      this.share(hostname, { ...answer, base });
    }
    return { ...answer, base };
  },

  /**
   * For the page at `url`: whether the lists' generic styles go into it
   * (`base`: not where an exception says not, $generichide), and whether any
   * exception to their hiding is for it and not every page of its site
   * (`varies`: not one for the site's name, say). (The user's among them:
   * exceptMine.)
   *
   * @param {string} url
   * @param {string} hostname its, as parseDomain gives it
   * @param {string|null} domain its site's, as parseDomain gives it
   * @returns {{ base: boolean, varies: boolean }} both false if it can't be
   *   worked out
   */
  hidingFor(url, hostname, domain) {
    try {
      const { matches, allowGenericHides } = this.engine.matchCosmeticFilters({
        url,
        hostname,
        domain,
        getRulesFromDOM: false,
        getRulesFromHostname: false,
        getInjectionRules: false,
        getExtendedRules: false,
      });
      // (Every page: its first, and one deep in it.)
      const origin = new URL(url).origin;
      const pages = [`${origin}/`, `${origin}/pb-any/page?pb`].map((page) =>
        Request.fromRawDetails({ url: page, hostname, domain, sourceDomain: "", sourceHostname: "", sourceUrl: "" }),
      );
      const varies = matches.some(
        (/** @type {{ exception: * }} */ { exception }) => exception && !pages.every((page) => exception.match(page)),
      );
      return { base: allowGenericHides, varies };
    } catch {
      return { base: false, varies: false };
    }
  },

  /**
   * Whether the lists' generic styles go into a page at `url` (its site's
   * kept cosmetics already in it: the actor asks this alone): { base,
   * varies }. (`varies`: the site's kept aren't this page's after all, an
   * exception being for it, and are let go: the actor asks for its own.)
   *
   * @param {string} url
   * @param {object} [options]
   * @param {number} [options.userContextId=0] the page's tab's
   * @param {string} [options.page=url] the tab's page, whose shields count
   * @returns {{ base: boolean, varies: boolean }}
   */
  baseFor(url, { userContextId = 0, page = url } = {}) {
    if (!this.engine || !this.upFor(page, userContextId)) return { base: false, varies: false };
    const { hostname, domain } = parseDomain(url);
    if (!hostname) return { base: false, varies: false };
    const { base, varies } = this.hidingFor(url, hostname, domain);
    if (varies) {
      this.cosmeticsVary.add(hostname);
      this.cosmeticsKept.delete(hostname);
      this.unshare(hostname);
    }
    return { base, varies };
  },

  /**
   * A site's kept cosmetics, for pages' processes to read as a page starts
   * (no waiting on the browser for its scriptlets, after a site's first
   * page; nor for the lists' generic styles, `base`): each under its own
   * key, so a page reads its own site's alone.
   * (Sent to them as the browser's next idle, with any others.)
   *
   * @param {string} hostname
   * @param {{ styles: string, scripts: string[], extended: object[], base:
   *   boolean }} answer as cosmetics gives it
   */
  share(hostname, answer) {
    try {
      if (!this.upFor(`https://${hostname}/`)) return;
      Services.ppmm.sharedData.set(`${SHARED_KEY}:${hostname}`, answer);
      this.sharedHosts.add(hostname);
    } catch {}
  },

  /**
   * A site's kept cosmetics taken back from pages' processes (if they were
   * shared).
   *
   * @param {string} hostname
   */
  unshare(hostname) {
    try {
      if (this.sharedHosts.delete(hostname)) Services.ppmm.sharedData.delete(`${SHARED_KEY}:${hostname}`);
    } catch {}
  },

  /**
   * What's kept worked out let go (the lists, the user's filters, or where
   * shields are up, changed), and what pages' processes have of it gone at
   * once; the lists' generic styles shared again.
   */
  cosmeticsChanged() {
    this.cosmeticsKept.clear();
    this.cosmeticsVary.clear();
    for (const hostname of [...this.sharedHosts]) this.unshare(hostname);
    try {
      const base = this.engine?.cosmetics.getBaseStylesheet() ?? "";
      if (base !== this.baseShared) Services.ppmm.sharedData.set(BASE_KEY, base);
      this.baseShared = base;
    } catch (error) {
      console.error("Mosaic Browser: the lists' generic styles", error);
    }
    try {
      Services.ppmm.sharedData.flush();
    } catch {}
  },
};
