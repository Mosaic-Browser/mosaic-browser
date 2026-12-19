// @ts-check
/**
 * @file
 * Find in all open tabs (Ctrl+Shift+F): what's typed is looked for in the
 * text of every tab of the window, and every match is listed under its tab,
 * with the words round it; one chosen, its tab comes to the front with the
 * match shown. Afterwards the next and previous match commands (F4,
 * Shift+F4) go through the list, from tab to tab. "This tab" lists one
 * page's matches the same way (the find bar's list button opens it so).
 *
 * The list is the command palette's view in another guise (palette.mjs,
 * ui/overlay.*); each page searches itself (actors/MosaicPageChild.sys.mjs:
 * findAll, showFound), its frames too. A tab that's asleep has no page to
 * search: said so under the list. (Part of a window's Shell: shell.mjs.)
 */
import { COMMANDS, keyLabel, t } from "./common.mjs";

/** @type {Record<string, number>} */
const LISTED = { tabs: 40, page: 400 }; // matches listed for a tab, at most: among all tabs, and on its own
const LISTED_IN_ALL = 400; // matches listed, at most
const TAB_WAIT = 2500; // ms a tab's pages are given to answer
const TEXT_MOST = 1000; // characters searched for, at most

/**
 * "12 matches", or "More than 1000 matches" where the counting stopped.
 *
 * @param {number} count
 * @param {boolean} more whether there are more than were counted
 * @returns {string}
 */
const countText = (count, more) => t(more ? "shell-findall-count-more" : "shell-findall-count", { count });

/**
 * The Shell's part for finding in all open tabs: its list opened, the tabs
 * searched, and a match shown.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * The list opened (the palette, as a find list), for all the window's
   * tabs or the one in front, with what was last searched for to start
   * from (the find bar's text, from its button).
   *
   * @param {string} [scope="tabs"] "tabs": every tab; "page": the tab in front
   */
  openFindAll(scope = "tabs") {
    if (!this.overlay) return;
    scope = scope === "page" ? "page" : "tabs";
    const text = (scope === "page" && this.find?.text) || this.foundAll?.text || this.lastFind || "";
    const keys = (/** @type {string} */ id) => keyLabel(COMMANDS.find((c) => c.id === id)?.keys[0] ?? "");
    this.openPalette({
      find: { scope, text, keys: { next: keys("find-in-tabs-next"), previous: keys("find-in-tabs-previous") } },
    });
  },

  /**
   * The tabs a search covers, in the list's order: the one in front, then
   * the strip's, the workspace in front first. Not one an extension has
   * hidden.
   *
   * @param {string} scope "tabs" or "page"
   * @returns {MosaicTab[]}
   */
  tabsToSearch(scope) {
    const front = this.focusedTab();
    if (scope === "page") return front ? [front] : [];
    const tabs = new Set(front ? [front] : []);
    const workspaces = [this.activeWorkspace, ...(this.workspaces ?? []).map((w) => w.id)];
    const groups = [...workspaces.flatMap((id) => this.groups.filter((g) => g.workspace === id)), ...this.groups];
    for (const group of groups) {
      for (const id of group.layout.tabs()) {
        const tab = this.tabs.get(id);
        if (tab && !tab.gtab.hidden) tabs.add(tab);
      }
    }
    return [...tabs];
  },

  /**
   * `text` looked for in a tab's page and its frames (each searches itself:
   * MosaicPageChild.findAll), within TAB_WAIT: what had answered by then.
   *
   * @param {MosaicTab} tab
   * @param {string} text
   * @param {number} list how many matches to tell of, at most
   * @returns {Promise<{ total: number, more: boolean, matches: FoundMatch[] }>}
   *   each match's `frame`: its browsing context's id
   */
  async searchTab(tab, text, list) {
    const found = { total: 0, more: false, matches: /** @type {FoundMatch[]} */ ([]) };
    /** @type {CanonicalBrowsingContext[]} */
    let contexts = [];
    try {
      contexts = /** @type {CanonicalBrowsingContext[]} */ (
        tab.gtab.linkedBrowser?.browsingContext?.getAllBrowsingContextsInSubtree() ?? []
      );
    } catch {}
    const search = async () => {
      for (const context of contexts) {
        let answer = null;
        try {
          answer = await context.currentWindowGlobal
            ?.getActor("MosaicPage")
            .sendQuery("MosaicPage:FindAll", { text, list: Math.max(0, list - found.matches.length) });
        } catch {}
        if (!answer) continue;
        found.total += Number(answer.total) || 0;
        found.more ||= Boolean(answer.more);
        (answer.matches ?? []).forEach((/** @type {Partial<FoundMatch>} */ m, /** @type {number} */ n) =>
          found.matches.push({
            frame: context.id,
            n,
            before: String(m?.before ?? ""),
            text: String(m?.text ?? ""),
            after: String(m?.after ?? ""),
          }),
        );
      }
    };
    await Promise.race([search(), new Promise((resolve) => this.window.setTimeout(resolve, TAB_WAIT))]);
    return { total: found.total, more: found.more, matches: [...found.matches] };
  },

  /**
   * What the list shows for `text`: under each tab that has it (its title,
   * and how many), its matches in the page's order; a line where not all
   * of a tab's are listed, and one for the tabs asleep. The matches are
   * kept (`foundAll`), to be shown and gone through.
   *
   * @param {string} text what's typed
   * @param {string} scope "tabs" or "page"
   * @returns {Promise<{ items: PaletteItem[], summary: string }|null>} `summary`:
   *   how many in all; null: another search has been asked for since
   */
  async queryFindAll(text, scope) {
    const none = { items: /** @type {PaletteItem[]} */ ([]), summary: "" };
    if (!this.paletteOpen || !this.paletteFind) return none;
    scope = scope === "page" ? "page" : "tabs";
    text = text.slice(0, TEXT_MOST);
    const id = (this.findAllAsked = (this.findAllAsked ?? 0) + 1);
    if (!text.trim()) {
      this.forgetFound();
      return none;
    }
    const tabs = this.tabsToSearch(scope);
    const awake = tabs.filter((tab) => !this.asleep(tab));
    const answers = await Promise.all(awake.map((tab) => this.searchTab(tab, text, LISTED[scope])));
    if (id !== this.findAllAsked) return null;
    const items = [];
    /** @type {{ tabId: string, frame: number, n: number }[]} */
    const matches = [];
    let total = 0;
    let more = false;
    awake.forEach((tab, i) => {
      const found = answers[i];
      if (!found.total || !this.tabs.has(tab.id)) return;
      total += found.total;
      more ||= found.more;
      if (scope === "tabs")
        items.push({
          kind: "found-tab",
          title: this.titleOf(tab),
          hint: countText(found.total, found.more),
          value: "",
        });
      const listed = found.matches.slice(0, Math.max(0, LISTED_IN_ALL - matches.length));
      for (const m of listed) {
        items.push({
          kind: "match",
          title: m.text,
          before: m.before,
          after: m.after,
          hint: "",
          value: `${id}:${matches.length}`,
        });
        matches.push({ tabId: tab.id, frame: m.frame, n: m.n });
      }
      if (found.more || found.total > listed.length)
        items.push({ kind: "note", title: t("shell-findall-more"), hint: "", value: "" });
    });
    if (tabs.length > awake.length)
      items.push({
        kind: "note",
        title: t("shell-findall-asleep", { count: tabs.length - awake.length }),
        hint: "",
        value: "",
      });
    this.forgetFound();
    this.foundAll = { id, text, scope, matches, at: -1, shown: null };
    this.lastFind = text;
    return { items, summary: total ? countText(total, more) : "" };
  },

  /** The last search's matches let go of, the one shown no longer standing out. */
  forgetFound() {
    this.unmarkFound();
    this.foundAll = null;
  },

  /** The match shown last is an ordinary selection again, in its page. */
  unmarkFound() {
    const shown = this.foundAll?.shown;
    if (!shown) return;
    this.foundAll.shown = null;
    try {
      /** @type {CanonicalBrowsingContext} */ (BrowsingContext.get(shown))?.currentWindowGlobal
        ?.getActor("MosaicPage")
        .sendAsyncMessage("MosaicPage:FindShow", { n: -1 });
    } catch {}
  },

  /**
   * A match chosen in the list (`value`: its search and its place in it,
   * as queryFindAll gave it): shown, if the list is still that search's.
   *
   * @param {string} value
   */
  runFound(value) {
    const [id, i] = String(value).split(":").map(Number);
    if (this.foundAll?.id === id) this.showFoundAt(i);
  },

  /**
   * One of the matches kept shown: its tab to the front, the keyboard in
   * its page, and the match selected there, in sight
   * (MosaicPageChild.showFound).
   *
   * @param {number} i its place among them, from 0
   * @returns {boolean} whether its tab is still there to show
   */
  showFoundAt(i) {
    const found = this.foundAll;
    const match = found?.matches[i];
    const tab = match && this.tabs.get(match.tabId);
    if (!tab) return false;
    this.unmarkFound();
    found.at = i;
    if (this.focusedTab() !== tab) this.showTab(tab);
    else this.focusPage();
    try {
      /** @type {CanonicalBrowsingContext} */ (BrowsingContext.get(match.frame))?.currentWindowGlobal
        ?.getActor("MosaicPage")
        .sendAsyncMessage("MosaicPage:FindShow", { n: match.n });
      found.shown = match.frame;
    } catch {}
    return true;
  },

  /**
   * Whether there are matches to go through: a search made, some of whose
   * tabs are still open.
   *
   * @returns {boolean}
   */
  hasFound() {
    return Boolean(this.foundAll?.matches.some((m) => this.tabs.has(m.tabId)));
  },

  /**
   * The next match of the last search (`forward`) or the one before, round
   * from the last to the first, in whichever tab it is (one closed since is
   * passed over).
   *
   * @param {boolean} forward
   * @returns {boolean} whether one was shown
   */
  stepFound(forward) {
    const found = this.foundAll;
    const count = found?.matches.length ?? 0;
    if (!count) return false;
    let i = found.at < 0 ? (forward ? -1 : 0) : found.at;
    for (let tries = 0; tries < count; tries++) {
      i = (i + (forward ? 1 : -1) + count) % count;
      if (this.showFoundAt(i)) return true;
    }
    return false;
  },
};
