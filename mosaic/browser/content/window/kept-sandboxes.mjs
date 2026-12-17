// @ts-check
/**
 * @file
 * Saved sandboxes (modules/Sandboxes.sys.mjs: kept): a sandbox the user
 * named, whose sign-ins stay until they delete it, for the site it was
 * saved on (modules/Sites.sys.mjs: keptFor). A site always opens as any
 * does; its saved sandboxes are offered where a tab's sandboxed. What a
 * window does for them:
 *
 * - a sandbox saved ("Keep this sandbox" in its tab's menu: its name
 *   asked), renamed or deleted (asked first: its sign-ins go, and its tabs
 *   close);
 * - a tab's page opened again in one of its site's ("Sandbox this tab", in
 *   the tab's menu, lists them, with a new sandbox as before), or a copy of
 *   it beside it ("Open sandboxed copy beside it", the same way);
 * - which one a tab's in, for its mark: its name and colour where a
 *   sandbox's tab shows its number (`markOf`).
 *
 * They're listed, to rename and delete, in Settings > Site settings.
 * (Part of a window's Shell: shell.mjs.)
 */
import { Mosaic, webSite, t } from "./common.mjs";

const { Sites } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sites.sys.mjs");

/**
 * The Shell's part for saved sandboxes: which one a tab's in, those of a
 * tab's site, and what its menu and the commands do with them.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * The saved sandbox `tab` is in, as the UI shows it; null for none.
   *
   * @param {MosaicTab|null|undefined} tab
   * @returns {{ id: number, name: string, color: string, number: number,
   *   private: boolean, tor: boolean, kept: boolean }|null} `id`: its
   *   userContextId; `number`, `private` and `tor` as a sandbox's mark has
   *   them (0, false: it's neither)
   */
  keptOf(tab) {
    const kept = tab && Mosaic.sandboxes.keptOf(tab.gtab.userContextId);
    return kept
      ? {
          id: kept.userContextId,
          name: kept.name,
          color: kept.color,
          number: 0,
          private: false,
          tor: false,
          kept: true,
        }
      : null;
  },

  /**
   * What marks `tab` as having sign-ins of its own: its sandbox, or its
   * saved sandbox; null for neither.
   *
   * @param {MosaicTab|null|undefined} tab
   * @returns {{ number: number, color: string, private: boolean, tor: boolean,
   *   id?: number, name?: string, kept?: boolean }|null} as sandboxOf, or as
   *   keptOf
   */
  markOf(tab) {
    return this.sandboxOf(tab) ?? this.keptOf(tab);
  },

  /**
   * The saved sandboxes of `tab`'s page's site, as its menu lists them
   * under "Sandbox this tab": { id, name, color } each.
   *
   * @param {MosaicTab|null|undefined} tab
   * @returns {Array<{ id: number, name: string, color: string }>} none in a
   *   private window or a pop-up, or for a page that isn't a site's
   */
  keptForTab(tab) {
    const site = tab && !this.private && !this.popup ? webSite(this.urlOf(tab)) : null;
    return site ? Sites.keptFor(site).map((k) => ({ id: k.userContextId, name: k.name, color: k.color })) : [];
  },

  /**
   * Every window shows the saved sandboxes as they are now (one saved,
   * renamed or deleted).
   */
  keptChanged() {
    for (const shell of Mosaic.shells) {
      try {
        shell.sendState();
      } catch {}
    }
  },

  /**
   * Asks what a saved sandbox is to be called. Too many saved already (for
   * one more): says so instead.
   *
   * @param {string} title the question's
   * @param {string} [value=""] the name to start from
   * @param {boolean} [more=true] whether it's for one more
   * @returns {Promise<string>} the name; "" if it was put away, or left empty
   */
  async askKeptName(title, value = "", more = true) {
    if (more && !Mosaic.sandboxes.canKeepMore()) {
      await this.ask(
        {
          title: t("prompts-kept-full-title"),
          text: t("prompts-kept-full-text"),
          buttons: [{ id: "ok", label: t("prompts-button-ok"), primary: true }],
        },
        "kept-full",
      );
      return "";
    }
    const answer = await this.ask(
      {
        title,
        text: more ? t("prompts-kept-about") : "",
        fields: [{ id: "name", label: t("prompts-field-name"), value }],
        buttons: [
          { id: "save", label: t("prompts-button-save"), primary: true },
          { id: "cancel", label: t("prompts-button-cancel") },
        ],
      },
      "kept-name",
    );
    return answer?.choice === "save" ? String(answer.fields?.name ?? "").trim() : "";
  },

  /**
   * "Keep this sandbox": `tab`'s sandbox (not a private tab's) saved from
   * now on, under the name asked for, for its page's site; its tabs stay as
   * they are, signed in.
   *
   * @param {MosaicTab} tab
   */
  async askToKeepSandbox(tab) {
    const sandbox = this.sandboxOf(tab);
    if (!sandbox || sandbox.private || sandbox.tor) return;
    const userContextId = tab.gtab.userContextId;
    const site = webSite(this.urlOf(tab));
    const name = await this.askKeptName(t("prompts-kept-keep-title"));
    if (!name || !Mosaic.sandboxes.keep(userContextId, name)) return;
    if (site) Sites.addKeptSite(userContextId, site);
    this.saveSessionSoon?.();
    this.keptChanged();
  },

  /**
   * A saved sandbox renamed, its new name asked for.
   *
   * @param {number} userContextId the sandbox's
   */
  async askToRenameKept(userContextId) {
    const kept = Mosaic.sandboxes.keptOf(userContextId);
    if (!kept) return;
    const name = await this.askKeptName(t("prompts-kept-rename-title"), kept.name, false);
    if (!name || !Mosaic.sandboxes.renameKept(kept.userContextId, name)) return;
    this.keptChanged();
  },

  /**
   * A saved sandbox deleted, asked first: its sign-ins and everything its
   * sites kept go, and its tabs close, in every window.
   *
   * @param {number} userContextId the sandbox's
   */
  async askToDeleteKept(userContextId) {
    const kept = Mosaic.sandboxes.keptOf(userContextId);
    if (!kept) return;
    const open = [...Mosaic.shells].reduce(
      (n, shell) => n + [...shell.tabs.values()].filter((tab) => tab.gtab.userContextId === kept.userContextId).length,
      0,
    );
    const answer = await this.ask(
      {
        title: t("prompts-kept-delete-title", { name: kept.name }),
        text: open ? t("prompts-kept-delete-tabs", { count: open }) : t("prompts-kept-delete-text"),
        buttons: [
          { id: "delete", label: t("prompts-button-delete"), primary: true },
          { id: "cancel", label: t("prompts-button-cancel") },
        ],
      },
      "delete-kept",
    );
    if (answer?.choice !== "delete") return;
    Mosaic.sandboxes.removeKept(kept.userContextId);
    this.keptChanged();
  },

  /**
   * `tab`'s page opened again in a saved sandbox, in the tab's place, with
   * that sandbox's sign-ins (sandboxTab).
   *
   * @param {MosaicTab} tab
   * @param {number} userContextId the sandbox's
   */
  async moveToKept(tab, userContextId) {
    const kept = Mosaic.sandboxes.keptOf(userContextId);
    if (this.private || !kept || tab.gtab.userContextId === kept.userContextId) return;
    await this.sandboxTab(tab, { into: kept.userContextId });
  },

  /**
   * `tab`'s page opened in a saved sandbox too, in a pane beside the tab's
   * own: the same site twice, side by side, each with its own sign-ins
   * (sandboxBeside).
   *
   * @param {MosaicTab} tab
   * @param {number} userContextId the sandbox's
   */
  keptBeside(tab, userContextId) {
    const kept = Mosaic.sandboxes.keptOf(userContextId);
    if (this.private || !kept) return;
    this.sandboxBeside(tab, { into: kept.userContextId });
  },
};
