// @ts-check
/**
 * @file
 * A window's Shell: the strip's entries (groups), each a tab or a split of
 * panes. One made, added, put in order, removed; the one in front, the one a
 * tab is in, another brought in front.
 */

import { Layout, Mosaic } from "../common.mjs";

/**
 * The strip's entries, a part of a window's Shell: its methods, added to the
 * Shell's own (../shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  // ---- Groups ---------------------------------------------------------------

  /**
   * The entry in front. One in another workspace brings that workspace to
   * the front (from the sidebar's list of tabs, say, or a page there
   * opening a tab to show); each workspace remembers its own.
   *
   * @type {string|null}
   */
  get activeGroupId() {
    return this._activeGroupId ?? null;
  },

  /**
   * The entry in front, set: its workspace comes to the front (and remembers it
   * as its own), and a folded tab group it's in unfolds. Nothing's laid out
   * again by this (applyLayout).
   *
   * @param {string|null} id an entry's id; null: none
   */
  set activeGroupId(id) {
    const group = id ? this.groups.find((g) => g.id === id) : null;
    if (
      group?.workspace &&
      group.workspace !== this.activeWorkspace &&
      this.workspaces.some((w) => w.id === group.workspace)
    )
      this.activeWorkspace = group.workspace;
    const workspace = group && this.workspaces.find((w) => w.id === group.workspace);
    if (workspace) workspace.activeGroupId = id;
    // (In a folded tab group: it unfolds.)
    const tabGroup = group?.tabGroup && this.tabGroupOf?.(group.tabGroup);
    if (tabGroup?.collapsed) tabGroup.collapsed = false;
    this._activeGroupId = id;
  },

  /**
   * In workspace `workspace` (the one in front, left out).
   *
   * @param {string} tabId
   * @param {string} [workspace=this.activeWorkspace] a workspace's id
   * @returns {MosaicGroup} a new entry for the tab, not yet among the window's
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  newGroup(tabId, workspace = this.activeWorkspace) {
    return { id: `g${Mosaic.ids.group++}`, layout: new Layout(tabId), workspace };
  },

  /**
   * The strip's entries: those of the workspace in front (or `workspace`).
   * Not one whose tabs an extension has hidden (tabs.hide: a tab-grouping
   * one's stash, say), all of them, till it shows them again.
   *
   * @param {string} [workspace=this.activeWorkspace] a workspace's id
   * @returns {MosaicGroup[]}
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  stripGroups(workspace = this.activeWorkspace) {
    return this.groups.filter(
      (g) =>
        g.workspace === workspace &&
        (g.id === this.activeGroupId || !g.layout.tabs().every((id) => this.tabs.get(id)?.gtab.hidden)),
    );
  },

  /**
   * A new entry after `afterGroupId`'s, in its workspace (else at the end
   * of the strip); in its tab group, if it's in one.
   *
   * @param {string} tabId the tab it's for
   * @param {string|null} [afterGroupId=null]
   * @returns {MosaicGroup} the new entry
   */
  addGroup(tabId, afterGroupId = null) {
    const after = afterGroupId && this.groups.find((g) => g.id === afterGroupId);
    const group = this.newGroup(tabId, after?.workspace ?? this.activeWorkspace);
    if (after?.tabGroup && !after.pinned) group.tabGroup = after.tabGroup;
    const at = this.groups.findIndex((g) => g.id === afterGroupId);
    this.groups.splice(at === -1 ? this.groups.length : at + 1, 0, group);
    this.orderGroups(); // opened from a pinned tab, it goes after the pinned ones
    return group;
  },

  /**
   * Pinned entries first, each side keeping its order (and each tab
   * group's entries together).
   */
  orderGroups() {
    const pinned = this.groups.filter((g) => g.pinned);
    const rest = this.groups.filter((g) => !g.pinned);
    this.groups = [...pinned, ...rest];
    this.tidyTabGroups?.();
    this.syncTabOrderSoon?.();
  },

  /**
   * `group` out of the window's entries, its panes' bars with it. If it was in
   * front, the one beside it in its workspace's strip is now (the next, else
   * the one before; none, if it was the last there).
   *
   * @param {MosaicGroup} group
   */
  removeGroup(group) {
    if (this.preview?.groupId === group.id) this.hidePreview?.();
    const index = this.groups.indexOf(group);
    if (index === -1) return;
    // (The next in front: beside it in its own workspace's strip.)
    const strip = this.stripGroups(group.workspace);
    const at = strip.indexOf(group);
    const next = strip[at + 1] ?? strip[at - 1] ?? null;
    this.groups.splice(index, 1);
    for (const pane of group.layout.panes()) this.dropBar?.(pane.id);
    if (this.activeGroupId === group.id) this.activeGroupId = next?.id ?? null;
  },

  /**
   * The entry in front; null if there's none.
   *
   * @returns {MosaicGroup|null}
   */
  activeGroup() {
    return this.groups.find((g) => g.id === this.activeGroupId) ?? null;
  },

  /**
   * The entry tab `tabId` is in; null if it's in none.
   *
   * @param {string} tabId
   * @returns {MosaicGroup|null}
   */
  groupForTab(tabId) {
    return this.groups.find((g) => g.layout.paneForTab(tabId)) ?? null;
  },

  /**
   * Pane `paneId` and the entry it's in, whichever of the window's that is;
   * null if there's no such pane.
   *
   * @param {string} paneId
   * @returns {{ group: MosaicGroup, pane: Pane }|null}
   */
  findPane(paneId) {
    for (const group of this.groups) {
      const pane = group.layout.pane(paneId);
      if (pane) return { group, pane };
    }
    return null;
  },

  /**
   * Entry `groupId` to the front (a click on it in the strip, say), the
   * keyboard where arriving there puts it. Nothing for one that isn't there.
   *
   * @param {string} groupId
   */
  activateGroup(groupId) {
    if (!this.groups.some((g) => g.id === groupId)) return;
    this.closeSnap?.({ refocus: false });
    this.activeGroupId = groupId;
    this.applyLayout();
    this.focusArrived();
  },

  /**
   * The strip's next entry to the front, or the one before (`step`: 1 or -1),
   * round from one end to the other.
   *
   * @param {number} step
   */
  cycleGroup(step) {
    const strip = this.stripGroups();
    if (!strip.length) return;
    const index = strip.indexOf(this.activeGroup());
    const next = strip[(index + step + strip.length) % strip.length];
    this.activateGroup(next.id);
  },

  /**
   * A split that's down to one pane goes back to plain tabs: the pane's
   * active tab keeps the group's place in the strip and its other tabs follow.
   *
   * @param {MosaicGroup} group
   */
  unsplitIfSingle(group) {
    if (group.layout.isSplit) return;
    group.name = null; // (a split's, and it's one no more)
    const [pane] = group.layout.panes();
    this.dropBar?.(pane.id);
    const others = pane.tabs.filter((id) => id !== pane.active);
    pane.tabs = [pane.active];
    let after = group.id;
    for (const tabId of others) after = this.addGroup(tabId, after).id;
  },

  /**
   * Entry `groupId` pinned, or unpinned (`pinned`: which), and the strip put in
   * order: pinned ones first.
   *
   * @param {string} groupId
   * @param {boolean} pinned
   */
  pinGroup(groupId, pinned) {
    const group = this.groups.find((g) => g.id === groupId);
    if (!group) return;
    group.pinned = pinned;
    this.orderGroups();
    this.sendState();
  },
};
