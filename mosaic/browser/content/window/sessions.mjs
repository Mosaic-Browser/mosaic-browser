// @ts-check
/**
 * @file
 * Tabs and windows closed lately, opened again; and windows saved as
 * sessions, by name, to open again later (modules/Sessions.sys.mjs). The
 * history page lists both, and the palette finds them. (Part of a window's
 * Shell: shell.mjs.)
 */
import { Mosaic, Layout, NEW_TAB_URL, firstWorkspace, t } from "./common.mjs";

const { Sessions } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sessions.sys.mjs");

const MAX_SANDBOXES = 140; // a session's sandboxes (each tab past them that's in another isn't saved)

/**
 * "GitHub and 7 more tabs": a session's name, to start with.
 *
 * @param {string} title of the tab in front; none: the new tab page's
 * @param {number} count how many tabs it has
 * @returns {string}
 */
function nameFor(title, count) {
  const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(
    String(title || t("history-session-new-tab")).slice(0, 480),
  );
  const first = Array.from(graphemes, (s) => s.segment)
    .slice(0, 60)
    .join("");
  return count > 1 ? t("history-session-name", { title: first, count: count - 1 }) : first;
}

/**
 * The Shell's methods for what was closed lately (a tab or a window, opened
 * again) and for saved sessions (saved, opened, renamed, deleted), as the
 * history page asks.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Closed ----

  /**
   * The window closed last, as the history page lists it (null: none).
   *
   * @returns {{ id: number, kind: string, title: string, url: string, tabs:
   *   number, closedAt: number }|null} as Sessions.closed has it
   */
  newestClosedWindow() {
    return Sessions.closed().find((closed) => closed.kind === "window") ?? null;
  },

  /**
   * `closedId`'s tab here, next to the one in front, and shown; or its
   * window, as it was (its splits too: restoreGroups).
   *
   * @param {number|string} closedId Firefox's closedId, of a tab or a window
   * @returns {void}
   */
  reopenClosed(closedId) {
    const SessionStore = this.window.SessionStore;
    const id = Number(closedId);
    if (Sessions.isClosedWindow(id)) {
      try {
        SessionStore.undoCloseById(id);
      } catch (error) {
        console.error("Mosaic Browser: opening a window again", error);
      }
      return;
    }
    // (In a private or Tor window, a tab that wasn't one of its own comes
    // back in an everyday window: here, it would load outside its sandbox
    // before being moved into it.)
    if (this.kind === "private" || this.kind === "tor") {
      let closedIn = null;
      try {
        closedIn =
          SessionStore.getClosedTabDataForWindow(this.window).find((/** @type {*} */ c) => c.closedId === id)?.state
            ?.userContextId ?? null;
      } catch {}
      if (closedIn !== null && (Number(closedIn) || 0) !== this.windowSandbox) {
        const main = this.mainShell?.({ focus: true });
        if (main && main !== this) return main.reopenClosed(closedId);
        return;
      }
    }
    this.placing = this.reopenPlace();
    let reopened = null;
    try {
      reopened = SessionStore.undoCloseById(id, false, this.window);
    } catch {
      // (Gone from the list since.)
    } finally {
      this.placing = null;
    }
    const tab = reopened && this.tabOf(reopened);
    if (tab) this.showTab(tab);
  },

  // ---- Saved sessions ----

  /**
   * The window as a session saves it ({ entries, active }; Sessions.save):
   * its entries, each as describeSplit has a split (a lone tab, as one
   * pane). Not private tabs, nor those with Tor; an entry of only those (or
   * of new tab pages) isn't saved, and a split's pane of only those comes
   * back as a new tab.
   *
   * @returns {SessionWindow}
   */
  describeWindow() {
    const sandboxes = new Map();
    const first = firstWorkspace();
    const keep = (/** @type {MosaicTab} */ tab) => {
      if (this.private) return false; // (a private window of Firefox's own: all its tabs are private)
      const sandbox = this.sandboxOf(tab);
      if (sandbox?.private || sandbox?.tor) return false;
      return !sandbox || sandboxes.has(tab.gtab.userContextId) || sandboxes.size < MAX_SANDBOXES;
    };
    /** @type {SessionEntry[]} */
    const entries = [];
    let active = 0;
    for (const group of this.groups) {
      if (!group.layout.tabs().some((id) => keep(this.tabs.get(id)))) continue;
      const { tree, name, panes } = this.describeSplit(group, sandboxes, keep);
      // (Nor one of new tab pages only.)
      if (panes.every((pane) => pane.tabs.every((t) => !t.url))) continue;
      if (group === this.activeGroup()) active = entries.length;
      const tabGroup = group.tabGroup && this.tabGroupOf?.(group.tabGroup);
      const workspace = this.workspaceOf?.(group.workspace)?.name ?? "";
      entries.push({
        tree,
        name: group.layout.isSplit ? name : "",
        pinned: Boolean(group.pinned),
        workspace,
        firstWorkspace: workspace === first,
        tabGroup: tabGroup
          ? { key: tabGroup.id, name: tabGroup.name, color: tabGroup.color, collapsed: Boolean(tabGroup.collapsed) }
          : null,
        panes,
      });
    }
    return { entries, active };
  },

  /**
   * How many tabs a session of the window would have, and the title of the
   * one in front (or its first).
   *
   * @param {SessionWindow} described the window, as describeWindow has it
   * @returns {{ count: number, title: string }}
   */
  windowSummary(described) {
    const tabs = described.entries.flatMap((entry) => entry.panes.flatMap((pane) => pane.tabs));
    const entry = described.entries[described.active];
    const pane = entry?.panes[0];
    const front = pane?.tabs[pane.active] ?? tabs[0];
    return { count: tabs.length, title: front?.title || front?.url || "" };
  },

  /**
   * "Save this window as a session…": asked for its name, then saved. A
   * window with nothing to save says so.
   *
   * @returns {Promise<object|null>} the session saved; null if none was
   */
  async askToSaveSession() {
    const described = this.describeWindow();
    const { count, title } = this.windowSummary(described);
    const sandboxed = described.entries.some((entry) => entry.panes.some((pane) => pane.tabs.some((t) => t.sandbox)));
    const privateLeft =
      this.private ||
      this.groups.some((group) =>
        group.layout.tabs().some((id) => {
          const sandbox = this.sandboxOf(this.tabs.get(id));
          return sandbox?.private || sandbox?.tor;
        }),
      );
    if (!count) {
      await this.ask(
        {
          title: t("history-save-nothing-title"),
          text: privateLeft ? t("history-save-nothing-private") : t("history-save-nothing-text"),
          buttons: [{ id: "ok", label: t("history-save-ok"), primary: true }],
        },
        "session-empty",
      );
      return null;
    }
    // (With no room for another, it says so: none is dropped for it.)
    const full = Sessions.full();
    if (full) {
      await this.ask(
        {
          title: t("history-save-title"),
          text: full,
          buttons: [{ id: "ok", label: t("history-save-ok"), primary: true }],
        },
        "session-full",
      );
      return null;
    }
    let text = t("history-save-text", { count });
    if (sandboxed) text = t("history-save-text-sandboxed", { text });
    if (privateLeft) text = t("history-save-text-private", { text });
    const answer = await this.ask(
      {
        title: t("history-save-title"),
        text,
        fields: [{ id: "name", label: t("history-session-field-name"), value: nameFor(title, count) }],
        buttons: [
          { id: "save", label: t("history-session-save"), primary: true },
          { id: "cancel", label: t("history-session-cancel") },
        ],
      },
      "save-session",
    );
    if (answer?.choice !== "save") return null;
    return Sessions.save(String(answer.fields?.name ?? "").trim() || nameFor(title, count), described);
  },

  /**
   * A saved session in a new window (`here`: added to this one's strip).
   *
   * @param {string} id the session's; none of that id: nothing happens
   * @param {object} options
   * @param {boolean} [options.here=false]
   */
  openSession(id, { here = false } = {}) {
    const session = Sessions.find(String(id));
    if (!session) return;
    if (here) {
      this.addSession(session);
      return;
    }
    // (Once Firefox has loaded the window's first page, after it's first
    // drawn, into the tab in front: before, that would be one of these. It's
    // kept out of sight till then: showWhenReady.)
    const win = this.window.OpenBrowserWindow?.();
    if (!win) return;
    win.pbArrival = (shell) => {
      const blank = [...shell.tabs.values()];
      return Promise.resolve(shell.window.delayedStartupPromise).then(() => {
        if (shell.window.closed) return;
        shell.addSession(session);
        for (const tab of blank)
          shell.gBrowser.removeTab(tab.gtab, { animate: false, skipPermitUnload: true, skipSessionStore: true });
        shell.dropEmptyWorkspaces?.(); // (its own first, if the session's weren't it)
      });
    };
  },

  /**
   * `session`'s entries at the end of the strip, its entry in front then
   * shown. Saved from several workspaces, each goes into this window's of
   * the same name (made if there's none); from one, into the one in front. The pages of the entry in front load; the rest as they're shown. Its
   * tabs that were in a sandbox open in new ones, signed out (those that
   * shared one sharing one again); the rest as this window's new tabs are.
   *
   * @param {SavedSession} session
   */
  addSession(session) {
    const sandboxes = new Map(); // its number in the session -> a new sandbox's userContextId
    const sandboxFor = (/** @type {number} */ n) => {
      if (!sandboxes.has(n)) sandboxes.set(n, Mosaic.sandboxes.create().userContextId);
      return sandboxes.get(n);
    };
    // (In a private or Tor window, every tab in the window's own sandbox; a
    // Tor window's pages loaded once Tor's connected, as any of its pages.)
    const ownKind = this.kind === "private" || this.kind === "tor";
    const open = (/** @type {SessionTab} */ t, /** @type {boolean} */ shown) => {
      // (A private tab, or one with Tor, isn't saved: one that was is a new tab.)
      const url = t.private || t.tor ? "" : t.url;
      const userContextId = ownKind
        ? this.newTabSandbox()
        : t.sandbox && url
          ? sandboxFor(t.sandbox)
          : this.newTabSandbox();
      if (this.kind === "tor" && url) {
        const tab = this.openTab(NEW_TAB_URL, { place: () => {}, userContextId });
        this.load(tab, url);
        return tab;
      }
      return this.openTab(url || NEW_TAB_URL, {
        place: () => {},
        userContextId,
        lazyTitle: url && !shown ? t.title || url : null,
      });
    };
    // (A window's first workspace, unrenamed, saved in one language, goes
    // into this one's, named in another.)
    const first = firstWorkspace();
    const firstHere = () => this.workspaces.find((w) => w.name === first);
    const names = [...new Set(session.entries.map((entry) => entry.workspace ?? ""))];
    const isFirst = new Set(
      session.entries.filter((entry) => entry.firstWorkspace).map((entry) => entry.workspace ?? ""),
    );
    const workspaceFor = (/** @type {string} */ name) =>
      (
        this.workspaces.find((w) => w.name === name) ??
        (isFirst.has(name) ? firstHere() : null) ??
        this.addWorkspace(name)
      ).id;
    const workspaces = new Map(
      names.length < 2 ? [[names[0] ?? "", this.activeWorkspace]] : names.map((name) => [name, workspaceFor(name)]),
    );
    const added = [];
    const tabGroups = new Map(); // a saved entry's tab group's key -> its new one's id
    for (const [at, entry] of session.entries.entries()) {
      const created = entry.panes.map((pane) =>
        pane.tabs.map((t, i) => open(t, at === session.active && i === pane.active)),
      );
      const { layout, zones } = Layout.fromTemplate(entry.tree, (zone) => created[zone][0].id, 0);
      zones.forEach((pane, zone) => {
        pane.tabs = created[zone].map((tab) => tab.id);
        pane.active = pane.tabs[entry.panes[zone].active] ?? pane.tabs[0];
        pane.barSticky = Boolean(entry.panes[zone].sticky);
      });
      /** @type {MosaicGroup} */
      const group = {
        id: `g${Mosaic.ids.group++}`,
        layout,
        workspace: workspaces.get(entry.workspace ?? "") ?? this.activeWorkspace,
        pinned: entry.pinned,
        name: layout.isSplit ? entry.name : null,
      };
      // (Its tab group, made again: one for all its entries.)
      if (entry.tabGroup && !entry.pinned) {
        if (!tabGroups.has(entry.tabGroup.key))
          tabGroups.set(entry.tabGroup.key, this.addSavedTabGroup?.(entry.tabGroup, group.workspace) ?? null);
        group.tabGroup = tabGroups.get(entry.tabGroup.key);
      }
      this.groups.push(group);
      added.push(group);
    }
    this.orderGroups();
    const front = added[session.active] ?? added[0];
    if (front) this.activeGroupId = front.id;
    this.applyLayout();
    this.focusArrived();
  },

  /**
   * Renamed from the history page: asked for its new name.
   *
   * @param {string} id the session's
   */
  async askToRenameSession(id) {
    const session = Sessions.find(String(id));
    if (!session) return;
    const answer = await this.ask(
      {
        title: t("history-rename-title"),
        fields: [{ id: "name", label: t("history-session-field-name"), value: session.name }],
        buttons: [
          { id: "save", label: t("history-session-save"), primary: true },
          { id: "cancel", label: t("history-session-cancel") },
        ],
      },
      "rename-session",
    );
    if (answer?.choice === "save") Sessions.rename(session.id, String(answer.fields?.name ?? ""));
  },

  /**
   * Deleted from the history page: asked first, to be sure.
   *
   * @param {string} id the session's
   */
  async askToRemoveSession(id) {
    const session = Sessions.find(String(id));
    if (!session) return;
    const answer = await this.ask(
      {
        title: t("history-delete-title", { name: session.name }),
        text: t("history-delete-text"),
        buttons: [
          { id: "delete", label: t("history-session-delete"), primary: true },
          { id: "cancel", label: t("history-session-cancel") },
        ],
      },
      "remove-session",
    );
    if (answer?.choice === "delete") Sessions.remove(session.id);
  },

  /**
   * What the history page asks about these.
   *
   * @param {string} type 'reopen', 'forget', 'save', 'open', 'open-here',
   *   'rename' or 'remove'
   * @param {string} arg a closed tab's or window's id, or a saved session's
   * @returns {Promise<*>|void} a promise for what asks the user first;
   *   nothing to wait for otherwise
   */
  sessionsAct(type, arg) {
    if (type === "reopen") return this.reopenClosed(arg);
    if (type === "forget") return Sessions.forgetClosed(Number(arg));
    if (type === "save")
      return this.askToSaveSession().catch((error) => console.error("Mosaic Browser: saving a session", error));
    if (type === "open") return this.openSession(arg);
    if (type === "open-here") return this.openSession(arg, { here: true });
    if (type === "rename")
      return this.askToRenameSession(arg).catch((error) => console.error("Mosaic Browser: renaming a session", error));
    if (type === "remove")
      return this.askToRemoveSession(arg).catch((error) => console.error("Mosaic Browser: deleting a session", error));
    return undefined;
  },

  /**
   * ...and what it lists.
   *
   * @returns {{ closed: ClosedListed[], saved: SavedListed[] }} as
   *   Sessions.closed and Sessions.saved have them
   */
  sessionsState() {
    return { closed: Sessions.closed(), saved: Sessions.saved() };
  },
};
