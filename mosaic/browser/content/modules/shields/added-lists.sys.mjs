// @ts-check
/**
 * @file
 * Shields: lists the user adds, by their address. One fetched and added, or
 * taken away; and those added over http, before only https was taken, moved to
 * https or turned off.
 */

import { LISTS, ADDED_LISTS, LISTS_ON, store, secureList, sameAddress } from "./common.sys.mjs";

const { LISTS: CATALOGUE } = ChromeUtils.importESModule("chrome://mosaic/content/modules/ShieldsCatalogue.sys.mjs");

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
});

/**
 * Lists the user adds, a part of ShieldsImpl: its methods, added to
 * ShieldsImpl's own (../Shields.sys.mjs).
 *
 * @satisfies {ThisType<MosaicShields>}
 */
export const part = {
  // ---- Lists the user adds ----

  /**
   * Lists the user added over http before only https was taken (secureList):
   * the same address over https instead, if it answers there as a list (or
   * is one of ours, or added already); otherwise turned off, and Settings
   * says why (state: `insecure`). Tried as the next update comes, and at
   * each check for new versions while it's off.
   *
   * @param {Record<string, ListNote|number>} noted as listsNoted gives it;
   *   changed in place
   * @param {boolean} check whether this is a check for new versions
   */
  async secureAddedLists(noted, check) {
    for (const list of this.addedLists()) {
      if (secureList(list.url) || (!check && list.on === false)) continue;
      let url;
      try {
        const u = new URL(list.url);
        if (u.protocol !== "http:") throw new Error();
        u.protocol = "https:";
        url = u.href;
      } catch {
        url = null;
      }
      const ours = url && LISTS.find((l) => sameAddress(l.url, url));
      const had = url && (ours || this.addedLists().some((l) => l.url === url));
      let moved = Boolean(had);
      if (url && !had) {
        moved = Boolean((await this.listText({ url, added: true }, noted, true)).text);
        if (!moved) delete noted[url];
      }
      const on = list.on !== false;
      if (ours && on) store().setSetting(LISTS_ON, { ...this.listsOn(), [ours.key]: true });
      store().setSetting(
        ADDED_LISTS,
        this.addedLists().flatMap((l) =>
          l.url !== list.url ? [l] : !moved ? [{ url: l.url, on: false }] : had ? [] : [{ url, on }],
        ),
      );
    }
  },

  /**
   * A list added from its address: fetched first (an answer saying why not,
   * if it can't be had or isn't a filter list), then into the engine.
   *
   * @param {string} address as typed
   * @returns {Promise<{ added: string }|{ error: string }>} `added`: its
   *   address as it's kept
   */
  async addList(address) {
    let url;
    try {
      url = new URL(String(address ?? "").trim());
    } catch {
      return { error: lazy.L10n.t("settings-adblock-not-an-address") };
    }
    if (url.protocol === "http:" && !secureList(url.href))
      return { error: lazy.L10n.t("settings-adblock-http-refused") };
    if (url.protocol !== "https:" && url.protocol !== "http:")
      return { error: lazy.L10n.t("settings-adblock-not-https") };
    url = url.href;
    if (CATALOGUE.some((list) => sameAddress(list.url, url)))
      return { error: lazy.L10n.t("settings-adblock-built-in-already") };
    if (this.addedLists().some((list) => list.url === url))
      return { error: lazy.L10n.t("settings-adblock-added-already") };
    this.updating++;
    this.tell();
    try {
      const got = await this.enqueue(async () => {
        const noted = await this.listsNoted();
        const result = await this.listText({ url, added: true }, noted, true);
        if (!result.text) delete noted[url];
        await this.noteLists(noted);
        return result;
      });
      if (!got.text) return { error: got.error ?? lazy.L10n.t("settings-adblock-not-had") };
      store().setSetting(ADDED_LISTS, [...this.addedLists(), { url, on: true }]);
    } finally {
      this.updating--;
      this.tell();
    }
    const result = await this.update({ check: false });
    // (One of ours still to come isn't this one not added: the engine's made
    // without that one meanwhile, and with this.)
    return result.ok || result.missing ? { added: url } : { error: result.error };
  },

  /**
   * A list the user added taken away: no longer theirs, what's noted and kept
   * of it deleted, and the engine made again without it (how that went, as
   * update; an answer saying why not, if it isn't one of theirs).
   *
   * @param {string} url as it's kept
   * @returns {Promise<{ ok: boolean, changed: number, failed: number, error?:
   *   string }|{ error: string }>}
   */
  async removeList(url) {
    if (!this.addedLists().some((list) => list.url === url)) return { error: lazy.L10n.t("settings-adblock-no-list") };
    store().setSetting(
      ADDED_LISTS,
      this.addedLists().filter((list) => list.url !== url),
    );
    await this.enqueue(async () => {
      const noted = await this.listsNoted();
      delete noted[url];
      await this.noteLists(noted);
      await IOUtils.remove(await this.listPath(url)).catch(() => {});
    });
    return this.update({ check: false });
  },
};
