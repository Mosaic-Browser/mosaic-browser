// @ts-check
/**
 * @file
 * Keeping the window as it is: Firefox keeps the window's tabs (its
 * session); with them, ours: the strip's entries, each split's layout and
 * panes, which tabs are where, its workspaces and tab groups. Saved a
 * moment after something changes, and put back as the window comes back.
 * (Windows saved by name: ../sessions.mjs. Part of a window's Shell:
 * ../shell.mjs.)
 */
import { Layout, Mosaic, NEW_TAB_URL, isPage, MAX_WORKSPACES, WORKSPACE_NAME_MAX, firstWorkspace } from "../common.mjs";

const SESSION_KEY = "mosaic"; // what's kept of the window with Firefox's session (SessionStore)
const SESSION_SAVE_AFTER = 500; // ms

/**
 * This part of a window's Shell: its methods, added to the Shell's own
 * (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Each tab as its place among Firefox's (which keeps them in that order)
   * and its address, to be sure it's the same one. Sandboxed tabs aren't
   * kept (Sandboxes.leaveOut: Firefox's session leaves them out too), so
   * places are among the rest; an entry of them alone isn't kept, and a
   * split whose pane had only them comes back as its other tabs.
   *
   * @returns {KeptWindow} kept as JSON (saveSessionNow) and read back by restoreGroups
   */
  snapshot() {
    const kept = (/** @type {string} */ id) => !this.sandboxOf(this.tabs.get(id));
    const gtabs = [...this.gBrowser.tabs].filter(
      (g) => !Mosaic.sandboxes.isSandbox(g.userContextId) && !this.isSiteTab(g),
    );
    const keep = (/** @type {string} */ id) => {
      const tab = this.tabs.get(id);
      return { at: gtabs.indexOf(tab?.gtab), url: tab ? this.urlOf(tab) : "" };
    };
    const groups = this.groups.filter((group) => group.layout.tabs().some(kept));
    // (Workspaces and tab groups only as the entries kept have them: not the
    // name of one holding only private or Tor tabs, which aren't kept. The
    // first workspace always.)
    const usedWorkspaces = new Set(groups.map((group) => group.workspace));
    const usedTabGroups = new Set(groups.map((group) => group.tabGroup).filter(Boolean));
    const workspaces = this.workspaces.filter(({ id }, i) => i === 0 || usedWorkspaces.has(id));
    return {
      active: Math.max(0, groups.indexOf(this.activeGroup())),
      workspaces: workspaces.map(({ id, name }) => ({ id, name })),
      activeWorkspace: workspaces.some(({ id }) => id === this.activeWorkspace)
        ? this.activeWorkspace
        : (workspaces[0]?.id ?? this.activeWorkspace),
      tabGroups: (this.tabGroupsSnapshot?.() ?? []).filter((g) => usedTabGroups.has(g.id)),
      groups: groups.map((group) => {
        const { tree, zones } = group.layout.toTemplate();
        return {
          workspace: group.workspace,
          pinned: Boolean(group.pinned),
          tabGroup: group.tabGroup ?? null,
          name: group.layout.isSplit && group.name ? group.name : null,
          tree,
          focusedZone: Math.max(
            0,
            zones.findIndex((pane) => pane.id === group.layout.focusedPaneId),
          ),
          zones: zones.map((pane) => {
            const tabs = pane.tabs.filter(kept);
            return {
              tabs: tabs.map(keep),
              active: Math.max(0, tabs.indexOf(pane.active)),
              sticky: Boolean(this.bars.get(pane.id)?.sticky ?? pane.barSticky),
            };
          }),
        };
      }),
    };
  },

  /**
   * Ours kept with Firefox's session in a moment (saveSessionNow), once for
   * however many changes come meanwhile. Not while Firefox is restoring the
   * window.
   */
  saveSessionSoon() {
    if (this.sessionTimer || this.restoring) return;
    this.sessionTimer = this.window.setTimeout(() => this.saveSessionNow(), SESSION_SAVE_AFTER);
  },

  /**
   * At once: also as the window closes, or the browser quits, so what
   * Firefox keeps of it last has ours as it is then, not as it was a moment
   * before (a tab just closed, a split just made).
   * `closing`: as Firefox keeps the window that's closing (closed already,
   * to the page, but kept from what it has now).
   *
   * @param {object} options
   * @param {boolean} [options.closing=false]
   */
  saveSessionNow({ closing = false } = {}) {
    this.window.clearTimeout(this.sessionTimer);
    this.sessionTimer = null;
    if ((this.window.closed && !closing) || this.restoring) return;
    try {
      this.window.SessionStore.setCustomWindowValue(this.window, SESSION_KEY, JSON.stringify(this.snapshot()));
    } catch {}
  },

  /**
   * A tab that's only ever been a new tab page (nothing to go back to, and
   * nothing typed): as Firefox keeps it.
   *
   * @param {FirefoxTab} gtab Firefox's tab
   * @returns {boolean}
   */
  onlyNewTabPage(gtab) {
    try {
      const state = JSON.parse(this.window.SessionStore.getTabState(gtab));
      if (state.userTypedValue) return false;
      const entries = Array.isArray(state.entries) ? state.entries : [];
      if (entries.length > 1) return false;
      const url = String(entries[0]?.url ?? "about:blank");
      return isPage(url, NEW_TAB_URL) || url === "about:blank" || url === "about:newtab" || url === "about:home";
    } catch {
      return false;
    }
  },

  /**
   * The window's tabs are back (Firefox's session): our entries as they
   * were kept with them; any tab not in one gets its own. As the browser
   * starts, a tab that was only a new tab page doesn't come back (one
   * that's a pane of a split to itself does, so the split stays as it was);
   * a window that only had those has one.
   */
  restoreGroups() {
    /** @type {KeptWindow|null} (what it should be: looked at before it's used) */
    let kept = null;
    try {
      kept = JSON.parse(this.window.SessionStore.getCustomWindowValue(this.window, SESSION_KEY) || "null");
    } catch {}
    // Ours for each of Firefox's tabs, in its order (as they were kept). A
    // sidebar site's that came back with them (a closed window reopened, its
    // mark kept: the sidebar makes its own) goes, as if it was never kept.
    const gtabs = [...this.gBrowser.tabs].filter((g) => !this.isSiteTab(g));
    const siteTabs = [...this.gBrowser.tabs].filter((g) => !g.pbSidebarSite && this.isSiteTab(g));
    for (const gtab of gtabs) this.recordTab(gtab);
    const blank = new Set(
      Mosaic.restoringStartup ? gtabs.filter((g) => this.onlyNewTabPage(g)).map((g) => this.tabOf(g)) : [],
    );
    // (Those left out of an entry: a split's pane keeps its one tab.)
    const leaveOut = (/** @type {MosaicTab[]} */ tabs, /** @type {boolean} */ split) => {
      const rest = tabs.filter((t) => !blank.has(t));
      return rest.length || !split ? rest : tabs.slice(0, 1);
    };
    // A tab as it was kept: the one at its place, if it's at the same address.
    const sameUrl = (/** @type {string} */ a, /** @type {string} */ b) =>
      !a || !b || b === "about:blank" || a.split("#")[0] === b.split("#")[0];
    const tabAt = (/** @type {KeptTab|undefined} */ kept) => {
      const gtab = Number.isInteger(kept?.at) ? gtabs[kept.at] : null;
      const tab = gtab && this.tabOf(gtab);
      return tab && sameUrl(String(kept.url ?? ""), this.urlOf(tab)) ? tab : null;
    };
    /** @type {Set<MosaicTab>} */
    const placed = new Set();
    /** @type {MosaicGroup[]} */
    const groups = [];
    /** @type {MosaicGroup|null} */
    let active = null;
    // (Its workspaces as they were; entries of none, or one gone, in the first.)
    /** @type {MosaicWorkspace[]} */
    const workspaces = (Array.isArray(kept?.workspaces) ? kept.workspaces : [])
      .filter((w) => typeof w?.id === "string" && w.id && typeof w.name === "string")
      .slice(0, MAX_WORKSPACES)
      .map((w) => ({
        id: w.id.slice(0, 40),
        name: w.name.slice(0, WORKSPACE_NAME_MAX) || firstWorkspace(),
        activeGroupId: /** @type {string|null} */ (null),
      }));
    if (workspaces.length) {
      this.workspaces = workspaces;
      this.activeWorkspace = workspaces.find((w) => w.id === kept.activeWorkspace)?.id ?? workspaces[0].id;
    }
    const workspaceOf = (/** @type {string} */ id) =>
      this.workspaces.some((w) => w.id === id) ? id : this.workspaces[0].id;
    this.restoreTabGroups?.(kept?.tabGroups, workspaceOf);
    if (Array.isArray(kept?.groups)) {
      kept.groups.forEach((g, i) => {
        if (!Array.isArray(g?.zones)) return;
        const zoneTabs = g.zones
          .map((zone) => (Array.isArray(zone?.tabs) ? zone.tabs : []).map(tabAt).filter((t) => t && !placed.has(t)))
          .map((tabs) => leaveOut(tabs, g.zones.length > 1));
        // (A pane with none of its tabs back, a private tab's alone in it,
        // say: no split as it was. Its other tabs stay where it was, in
        // its workspace and tab group, each an entry of its own, not left
        // for the end of whichever workspace is in front.)
        if (zoneTabs.some((tabs) => !tabs.length)) {
          for (const t of zoneTabs.flat()) {
            placed.add(t);
            const single = this.newGroup(t.id, workspaceOf(g.workspace));
            single.pinned = Boolean(g.pinned);
            single.tabGroup = typeof g.tabGroup === "string" ? g.tabGroup : null;
            groups.push(single);
            if (i === kept.active || (i > kept.active && !active)) active ??= single;
          }
          return;
        }
        let layout;
        try {
          ({ layout } = Layout.fromTemplate(
            g.tree,
            (zone) => zoneTabs[zone][0].id,
            Math.min(g.focusedZone ?? 0, zoneTabs.length - 1),
          ));
        } catch {
          return;
        }
        const panes = layout.toTemplate().zones;
        if (panes.length !== zoneTabs.length) return;
        panes.forEach((pane, zone) => {
          pane.tabs = zoneTabs[zone].map((t) => t.id);
          const shown = tabAt(g.zones[zone].tabs?.[g.zones[zone].active]);
          pane.active = shown && pane.tabs.includes(shown.id) ? shown.id : pane.tabs[0];
          pane.barSticky = Boolean(g.zones[zone].sticky);
        });
        for (const tabs of zoneTabs) for (const t of tabs) placed.add(t);
        const group = {
          id: `g${Mosaic.ids.group++}`,
          layout,
          workspace: workspaceOf(g.workspace),
          pinned: Boolean(g.pinned),
          name: typeof g.name === "string" && g.name ? g.name.slice(0, 80) : null,
          tabGroup: typeof g.tabGroup === "string" ? g.tabGroup : null,
        };
        groups.push(group);
        // (The entry in front; or, left out, the one after it.)
        if (i === kept.active || (i > kept.active && !active)) active = group;
      });
    }
    // Firefox's tabs that weren't in an entry kept (new since, say): each its
    // own, in Firefox's order.
    for (const gtab of gtabs) {
      const tab = this.tabOf(gtab);
      if (!tab || placed.has(tab) || blank.has(tab)) continue;
      const group = this.newGroup(tab.id);
      if (gtab.pinned) group.pinned = true;
      groups.push(group);
    }
    // A window that only had new tab pages: one of them (the one in front, if
    // it was one).
    if (!groups.length && blank.size) {
      const selectedTab = this.tabOf(this.gBrowser.selectedTab);
      const one = blank.has(selectedTab) ? selectedTab : [...blank][0];
      groups.push(this.newGroup(one.id));
      placed.add(one);
    }
    for (const group of this.groups) for (const pane of group.layout.panes()) this.dropBar?.(pane.id);
    this.groups = groups;
    // The new tab pages left out go (not to be reopened either).
    for (const gtab of [...[...blank].filter((t) => !placed.has(t)).map((t) => t.gtab), ...siteTabs]) {
      try {
        this.gBrowser.removeTab(gtab, { animate: false, skipPermitUnload: true, skipSessionStore: true });
      } catch {}
    }
    this.orderGroups();
    const selected = this.tabOf(this.gBrowser.selectedTab);
    const selectedGroup = selected && this.groupForTab(selected.id);
    this.activeGroupId = (active ?? selectedGroup ?? this.groups[0])?.id ?? null;
    this.applyLayout();
    this.focusArrived();
  },
};
