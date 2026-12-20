// @ts-check
/**
 * @file
 * Tab groups: entries of the strip kept together under a label (a name and
 * a colour), in one workspace; the label folds them away (collapsed) and
 * back. An entry is in one through its `tabGroup` (the group's id); a
 * group's entries are always side by side, never pinned ones (tidyTabGroups
 * keeps it so, after whatever moved). A tab opened from one goes into its
 * group (Shell.addGroup); dragged into one, or out, it joins or leaves
 * (ui/tab-drag.js: groupAt); its label dragged, the whole group moves.
 * Kept with the window's session (Shell.snapshot).
 */
import { isRect, isPoint, t, startX, NEW_TAB_URL } from "./common.mjs";

/**
 * Their colours (each named for screen readers: shell-tab-group-colour-*).
 *
 * @type {Record<string, string>}
 */
export const TAB_GROUP_COLORS = {
  grey: "#8b919c",
  blue: "#3b82f6",
  red: "#ef4444",
  yellow: "#e8b10b",
  green: "#22c55e",
  pink: "#ec4899",
  purple: "#a855f7",
  cyan: "#06b6d4",
  orange: "#f97316",
};
const COLOR_NAMES = Object.keys(TAB_GROUP_COLORS);
/** @type {Record<string, string>} */
const COLOR_LABELS = {
  grey: "shell-tab-group-colour-grey",
  blue: "shell-tab-group-colour-blue",
  red: "shell-tab-group-colour-red",
  yellow: "shell-tab-group-colour-yellow",
  green: "shell-tab-group-colour-green",
  pink: "shell-tab-group-colour-pink",
  purple: "shell-tab-group-colour-purple",
  cyan: "shell-tab-group-colour-cyan",
  orange: "shell-tab-group-colour-orange",
};
export const TAB_GROUP_NAME_MAX = 60; // characters
const BELOW = 4; // px between a label and its menu or question

let nextId = 1;
/**
 * A new tab group's id.
 *
 * @returns {string}
 */
const newId = () => `tg${Date.now().toString(36)}${(nextId++).toString(36)}`;

/**
 * A kept group's name, cleaned (one line, cut).
 *
 * @param {*} name as kept or typed; not a string: taken as one
 * @returns {string}
 */
export function tabGroupName(name) {
  return String(name ?? "")
    .replace(/[\0-\x1f\x7f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, TAB_GROUP_NAME_MAX);
}

/**
 * The tab groups' part of a window's Shell: its methods, added to the Shell's
 * own (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * The window's tab group with id `id`, or null.
   *
   * @param {string|null} id
   * @returns {MosaicTabGroup|null}
   */
  tabGroupOf(id) {
    return (this.tabGroups ?? []).find((g) => g.id === id) ?? null;
  },

  /**
   * Its entries, in the strip's order.
   *
   * @param {string} id the tab group's
   * @returns {MosaicGroup[]}
   */
  tabGroupEntries(id) {
    return this.groups.filter((g) => g.tabGroup === id);
  },

  /**
   * Whether `group` (an entry) can be in one: not pinned, not a pop-up's.
   *
   * @param {MosaicGroup|null} group
   * @returns {boolean}
   */
  canGroup(group) {
    return Boolean(group) && !group.pinned && !this.popup;
  },

  /**
   * The rules kept: an entry's group is one of the window's, in its
   * workspace; never a pinned entry; a group's entries side by side (those
   * apart brought up behind its first); a group with none goes.
   */
  tidyTabGroups() {
    this.tabGroups ??= [];
    for (const entry of this.groups) {
      if (!entry.tabGroup) continue;
      const tabGroup = this.tabGroupOf(entry.tabGroup);
      if (entry.pinned || !tabGroup || tabGroup.workspace !== entry.workspace) entry.tabGroup = null;
    }
    for (const tabGroup of this.tabGroups) {
      const members = this.groups.filter((g) => g.tabGroup === tabGroup.id);
      if (members.length < 2) continue;
      const first = this.groups.indexOf(members[0]);
      if (this.groups.indexOf(members.at(-1)) - first === members.length - 1) continue;
      this.groups = this.groups.filter((g) => g.tabGroup !== tabGroup.id);
      this.groups.splice(first, 0, ...members);
    }
    this.tabGroups = this.tabGroups.filter((tabGroup) => this.groups.some((g) => g.tabGroup === tabGroup.id));
  },

  /**
   * The strip's: the workspace in front's groups, each { id, name, color
   * (its value), colorName, collapsed, count (its tabs) }.
   *
   * @returns {{ id: string, name: string, color: string, colorName: string,
   *   colorLabel: string, collapsed: boolean, count: number, fresh: boolean }[]}
   */
  tabGroupsState() {
    this.tidyTabGroups();
    return this.tabGroups
      .filter((g) => g.workspace === this.activeWorkspace)
      .map((g) => {
        const entries = this.tabGroupEntries(g.id);
        return {
          id: g.id,
          name: g.name,
          color: TAB_GROUP_COLORS[g.color] ?? TAB_GROUP_COLORS.grey,
          colorName: g.color,
          colorLabel: t(COLOR_LABELS[g.color] ?? COLOR_LABELS.grey),
          collapsed: Boolean(g.collapsed),
          count: entries.reduce((n, e) => n + e.layout.tabs().length, 0),
          fresh: g.id === this.freshTabGroup, // (just made: the strip asks for its name, under it)
        };
      });
  },

  /**
   * A colour for a new one: the first no group of this workspace has.
   *
   * @param {string} [workspace=this.activeWorkspace] its id
   * @returns {string} its name, one of TAB_GROUP_COLORS'
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  freeTabGroupColor(workspace = this.activeWorkspace) {
    const used = new Set((this.tabGroups ?? []).filter((g) => g.workspace === workspace).map((g) => g.color));
    return (
      COLOR_NAMES.slice(1).find((c) => !used.has(c)) ?? COLOR_NAMES[(this.tabGroups?.length ?? 0) % COLOR_NAMES.length]
    );
  },

  /**
   * A new group of entry `groupId` (it stays where it is), asked its name
   * and colour at once, under its label (the strip asks, once it's drawn
   * it: tab-groups:edit, its label's `fresh`).
   *
   * @param {string} groupId
   * @param {object} [options]
   * @param {boolean} [options.ask=true]
   * @returns {MosaicTabGroup|null} the group; null if the entry can't be in one
   */
  newTabGroup(groupId, { ask = true } = {}) {
    const entry = this.groups.find((g) => g.id === groupId);
    if (!this.canGroup(entry)) return null;
    this.tabGroups ??= [];
    const tabGroup = {
      id: newId(),
      name: "",
      color: this.freeTabGroupColor(entry.workspace),
      collapsed: false,
      workspace: entry.workspace,
    };
    this.tabGroups.push(tabGroup);
    entry.tabGroup = tabGroup.id;
    if (ask) this.freshTabGroup = tabGroup.id;
    this.sendState();
    this.saveSessionSoon();
    return tabGroup;
  },

  /**
   * Entry `groupId` into group `id` (at its end), or out of its own (null:
   * just after it).
   *
   * @param {string} groupId
   * @param {string|null} id
   */
  setEntryTabGroup(groupId, id) {
    const entry = this.groups.find((g) => g.id === groupId);
    if (!entry || entry.tabGroup === id) return;
    if (id) {
      const tabGroup = this.tabGroupOf(id);
      if (!tabGroup || !this.canGroup(entry)) return;
      const members = this.tabGroupEntries(id);
      this.groups.splice(this.groups.indexOf(entry), 1);
      entry.workspace = tabGroup.workspace;
      this.groups.splice(this.groups.indexOf(members.at(-1)) + 1, 0, entry);
      entry.tabGroup = id;
      if (tabGroup.collapsed && this.activeGroupId === entry.id) tabGroup.collapsed = false;
    } else {
      const last = this.tabGroupEntries(entry.tabGroup)
        .filter((m) => m !== entry)
        .at(-1);
      if (last) {
        this.groups.splice(this.groups.indexOf(entry), 1);
        this.groups.splice(this.groups.indexOf(last) + 1, 0, entry);
      }
      entry.tabGroup = null;
    }
    this.orderGroups();
    this.sendState();
    this.saveSessionSoon();
  },

  /**
   * Folded away, or back. Folding the group in front's entry brings the
   * nearest outside it to the front (a new tab, with none).
   *
   * @param {string} id
   * @param {boolean} collapsed
   */
  setTabGroupCollapsed(id, collapsed) {
    const tabGroup = this.tabGroupOf(id);
    if (!tabGroup || Boolean(tabGroup.collapsed) === collapsed) return;
    tabGroup.collapsed = collapsed;
    if (collapsed && this.activeGroup()?.tabGroup === id) {
      const strip = this.stripGroups();
      const at = strip.indexOf(this.activeGroup());
      const outside = (/** @type {MosaicGroup} */ g) => g.tabGroup !== id && !this.tabGroupOf(g.tabGroup)?.collapsed;
      const next = strip.slice(at + 1).find(outside) ?? strip.slice(0, at).reverse().find(outside);
      if (next) {
        this.activeGroupId = next.id;
        this.applyLayout();
        this.focusArrived();
      } else {
        this.newTopTab();
      }
    }
    this.sendState();
    this.saveSessionSoon();
  },

  /**
   * Group `id` folded away if it's out, back if it's folded.
   *
   * @param {string} id
   */
  toggleTabGroup(id) {
    const tabGroup = this.tabGroupOf(id);
    if (tabGroup) this.setTabGroupCollapsed(id, !tabGroup.collapsed);
  },

  /**
   * Its entries out of it, where they are.
   *
   * @param {string} id
   */
  ungroupTabGroup(id) {
    for (const entry of this.tabGroupEntries(id)) entry.tabGroup = null;
    this.tidyTabGroups();
    this.sendState();
    this.saveSessionSoon();
  },

  /**
   * A new tab at its end, in it (unfolded).
   *
   * @param {string} id
   */
  newTabInTabGroup(id) {
    const members = this.tabGroupEntries(id);
    if (!members.length) return;
    const tabGroup = this.tabGroupOf(id);
    tabGroup.collapsed = false;
    const tab = this.openTab(NEW_TAB_URL, {
      place: (t) => {
        this.addGroup(t.id, members.at(-1).id);
      },
    });
    this.activeGroupId = this.groupForTab(tab.id).id;
    this.applyLayout();
    this.focusAddress?.();
  },

  /**
   * Closing all of it (as closing tabs asks: pages with unsaved work).
   *
   * @param {string} id
   */
  askToCloseTabGroup(id) {
    const tabs = this.tabGroupEntries(id).flatMap((g) => g.layout.tabs().map((tabId) => this.tabs.get(tabId)));
    if (tabs.length) this.askToClose(tabs);
  },

  /**
   * Its entries moved together before entry `beforeGroupId` (null: the
   * strip's end), not into another group.
   *
   * @param {string} id
   * @param {string|null} beforeGroupId
   */
  moveTabGroupBefore(id, beforeGroupId) {
    const members = this.tabGroupEntries(id);
    if (!members.length || members.some((m) => m.id === beforeGroupId)) return;
    let before = this.groups.find((g) => g.id === beforeGroupId) ?? null;
    // (Inside another group: before its first.)
    if (before?.tabGroup) before = this.tabGroupEntries(before.tabGroup)[0];
    this.groups = this.groups.filter((g) => g.tabGroup !== id);
    const at = before ? this.groups.indexOf(before) : this.groups.length;
    this.groups.splice(at === -1 ? this.groups.length : at, 0, ...members);
    this.orderGroups();
    this.showAfterMove?.();
  },

  // ---- Its label: menu and question ----

  /**
   * The label's menu, under it (`rect`: where it is, in `view`).
   *
   * @param {UiView} view the view the label is in
   * @param {string} id
   * @param {Rect} rect
   */
  openTabGroupMenu(view, id, rect) {
    const tabGroup = this.tabGroupOf(id);
    if (!tabGroup || !isRect(rect)) return;
    const origin = view.getBounds();
    this.tabGroupLabel = {
      id,
      rect: { x: origin.x + rect.x, y: origin.y + rect.y, width: rect.width, height: rect.height },
    };
    /** @type {MenuEntry[]} */
    const items = [
      { id: "edit", label: t("menus-tab-group-edit"), icon: "rename" },
      { id: "new-tab", label: t("menus-tab-group-new-tab"), icon: "new-tab" },
      {
        id: tabGroup.collapsed ? "expand" : "collapse",
        label: t(tabGroup.collapsed ? "menus-tab-group-expand" : "menus-tab-group-collapse"),
        icon: tabGroup.collapsed ? "expand" : "collapse",
      },
      "-",
      { id: "ungroup", label: t("menus-tab-group-ungroup"), icon: "ungroup" },
      { id: "close", label: t("menus-tab-group-close"), icon: "close", danger: true },
    ];
    this.openMenu({ kind: "tab-group", id }, { items }, this.underTabGroupLabel());
  },

  /**
   * Where a label's menu or question opens: just under the label last asked
   * about (openTabGroupMenu, 'tab-groups:edit'), at its start, in the window;
   * with none, near the top of the window's middle.
   *
   * @returns {{ x: number, y: number }}
   */
  underTabGroupLabel() {
    const at = this.tabGroupLabel?.rect;
    return at ? { x: startX(at), y: at.y + at.height + BELOW } : { x: this.window.innerWidth / 2, y: 120 };
  },

  /**
   * What was chosen in a label's menu (openTabGroupMenu), done to its group:
   * 'edit', 'new-tab', 'collapse', 'expand', 'ungroup' or 'close'.
   *
   * @param {string} type
   * @returns {*} nothing callers use
   */
  runTabGroupAction(type) {
    const id = this.menu?.id;
    this.closeMenu();
    if (!this.tabGroupOf(id)) return undefined;
    const failed = (/** @type {*} */ error) => console.error("Mosaic Browser: tab groups", error);
    switch (type) {
      case "edit":
        return this.askToEditTabGroup(id).catch(failed);
      case "new-tab":
        return this.newTabInTabGroup(id);
      case "collapse":
      case "expand":
        return this.setTabGroupCollapsed(id, type === "collapse");
      case "ungroup":
        return this.ungroupTabGroup(id);
      case "close":
        return this.askToCloseTabGroup(id);
    }
    return undefined;
  },

  /**
   * Its name and colour, asked under its label (`made`: just made, so
   * putting it away keeps it as it is, nameless).
   *
   * @param {string} id
   * @param {object} [options]
   * @param {boolean} [options.made=false]
   */
  async askToEditTabGroup(id, { made = false } = {}) {
    const tabGroup = this.tabGroupOf(id);
    if (!tabGroup || this.popup) return;
    const answer = await this.ask(
      {
        title: t(made ? "prompts-tab-group-new-title" : "prompts-tab-group-edit-title"),
        anchored: true,
        fields: [
          {
            id: "name",
            label: t("prompts-field-name"),
            value: tabGroup.name,
            placeholder: t("prompts-tab-group-name-placeholder"),
          },
        ],
        look: {
          colors: COLOR_NAMES.map((c) => TAB_GROUP_COLORS[c]),
          names: COLOR_NAMES.map((c) => t(COLOR_LABELS[c])),
          chosen: TAB_GROUP_COLORS[tabGroup.color],
          label: t("prompts-tab-group-colour"),
          noPicture: true,
          preview: false,
        },
        buttons: [
          { id: "save", label: t(made ? "prompts-button-done" : "prompts-button-save"), primary: true },
          { id: "cancel", label: t("prompts-button-cancel") },
        ],
      },
      "tab-group",
      this.underTabGroupLabel(),
    );
    const still = this.tabGroupOf(id);
    if (!still || answer?.choice !== "save") return;
    still.name = tabGroupName(answer.fields?.name);
    const color = COLOR_NAMES.find((c) => TAB_GROUP_COLORS[c] === answer.look);
    if (color) still.color = color;
    this.sendState();
    this.saveSessionSoon();
  },

  // ---- Kept ----

  /**
   * One from a saved session (`saved`: { name, color, collapsed }), in
   * `workspace`: its id.
   *
   * @param {{ name?: string, color?: string, collapsed?: boolean }|null} saved
   * @param {string} workspace
   * @returns {string} the new group's id
   */
  addSavedTabGroup(saved, workspace) {
    this.tabGroups ??= [];
    const tabGroup = {
      id: newId(),
      name: tabGroupName(saved?.name),
      color: Object.hasOwn(TAB_GROUP_COLORS, saved?.color) ? saved.color : "grey",
      collapsed: Boolean(saved?.collapsed),
      workspace,
    };
    this.tabGroups.push(tabGroup);
    return tabGroup.id;
  },

  /**
   * As the session keeps them.
   *
   * @returns {{ id: string, name: string, color: string, collapsed: boolean,
   *   workspace: string }[]}
   */
  tabGroupsSnapshot() {
    return (this.tabGroups ?? []).map(({ id, name, color, collapsed, workspace }) => ({
      id,
      name,
      color,
      collapsed: Boolean(collapsed),
      workspace,
    }));
  },

  /**
   * As they were kept (`kept`: the snapshot's), for the entries restored.
   *
   * @param {*} kept not a list: none
   * @param {(id: string) => string} workspaceOf the workspace a kept one's is
   *   now: itself, or the first if it's gone
   */
  restoreTabGroups(kept, workspaceOf) {
    this.tabGroups = (Array.isArray(kept) ? kept : [])
      .filter((g) => typeof g?.id === "string" && g.id && g.id.length <= 40)
      .map((g) => ({
        id: g.id,
        name: tabGroupName(g.name),
        color: Object.hasOwn(TAB_GROUP_COLORS, g.color) ? g.color : "grey",
        collapsed: Boolean(g.collapsed),
        workspace: workspaceOf(g.workspace),
      }));
  },

  /**
   * From the strip (ui/shell.js), with its label's place where it says one.
   *
   * @param {UiView} view the strip's
   * @param {string} channel 'tab-groups:toggle', 'tab-groups:menu' or
   *   'tab-groups:edit'
   * @param {*[]} args the group's id, then its label's rect (or a point, for
   *   its menu)
   * @returns {*} nothing callers use
   */
  handleTabGroupMessage(view, channel, args) {
    const [id, rect] = args;
    switch (channel) {
      case "tab-groups:toggle":
        return this.toggleTabGroup(String(id));
      case "tab-groups:menu":
        return isPoint(rect) || isRect(rect)
          ? this.openTabGroupMenu(view, String(id), isRect(rect) ? rect : { ...rect, width: 0, height: 0 })
          : undefined;
      // (A label's, once it's drawn: the one just made's name asked under it.)
      case "tab-groups:edit": {
        if (!isRect(rect)) return undefined;
        const origin = view.getBounds();
        this.tabGroupLabel = {
          id: String(id),
          rect: { x: origin.x + rect.x, y: origin.y + rect.y, width: rect.width, height: rect.height },
        };
        const made = this.freshTabGroup === String(id);
        if (made) this.freshTabGroup = null;
        return this.askToEditTabGroup(String(id), { made }).catch((error) =>
          console.error("Mosaic Browser: tab groups", error),
        );
      }
    }
    return undefined;
  },
};
