// @ts-check
/**
 * @file
 * Workspaces: a window's tabs in named sets ("Work", "Personal"...), the
 * strip showing one at a time. Each strip entry is in one (shell.mjs:
 * group.workspace); new tabs open in the one in front, and a page's in its
 * own. Its switcher, at the start of the strip once there are two or
 * more, changes which is in front, and makes, renames and deletes them; an
 * entry's menu moves it to another. Each remembers its entry in front.
 * Those out of sight keep their tabs, resting as any out of sight do.
 * Kept with the window's session (shell/keeping.mjs: snapshot). (Part of a window's
 * Shell: shell.mjs.)
 */
import { isRect, t, startX, MAX_WORKSPACES, WORKSPACE_NAME_MAX, newWorkspaceId } from "./common.mjs";

/**
 * A workspace's name, cleaned: one line, trimmed, cut to WORKSPACE_NAME_MAX
 * characters.
 *
 * @param {*} name as typed or kept; nothing: ''
 * @returns {string}
 */
const tidy = (name) =>
  String(name ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, WORKSPACE_NAME_MAX);
/**
 * The name a workspace has if it's given none: "Workspace 2"..., in the
 * interface's language.
 *
 * @param {number} number
 * @returns {string}
 */
const defaultName = (number) => t("prompts-workspace-name", { number });

/**
 * The workspaces' part of a window's Shell: its methods, added to the Shell's
 * own (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * The window's workspace with id `id` (the one in front, if none's given);
   * null if it has none such.
   *
   * @param {string} [id=this.activeWorkspace]
   * @returns {MosaicWorkspace|null}
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  workspaceOf(id = this.activeWorkspace) {
    return this.workspaces.find((w) => w.id === id) ?? null;
  },

  /**
   * The strip's switcher, once there's more than one: the name of the one
   * in front, and how many there are.
   *
   * @returns {{ name: string, count: number }|null} null while there's only one
   */
  workspaceState() {
    if (this.workspaces.length < 2) return null;
    return { name: this.workspaceOf()?.name ?? "", count: this.workspaces.length };
  },

  /**
   * A new one, at the end (not in front yet). `name`, or "Workspace 2"...
   *
   * @param {string|undefined} name
   * @returns {MosaicWorkspace}
   */
  addWorkspace(name) {
    let fallback = this.workspaces.length + 1;
    while (this.workspaces.some((w) => w.name === defaultName(fallback))) fallback++;
    /** @type {MosaicWorkspace} */
    const workspace = { id: newWorkspaceId(), name: tidy(name) || defaultName(fallback), activeGroupId: null };
    this.workspaces.push(workspace);
    return workspace;
  },

  /**
   * Workspace `id` in front: its entry in front as it was left (or its
   * first); one with no tabs gets a new tab page.
   *
   * @param {string} id
   * @returns {void}
   */
  switchWorkspace(id) {
    const workspace = this.workspaceOf(id);
    if (!workspace || workspace.id === this.activeWorkspace || this.popup) return;
    this.closeSnap?.({ refocus: false });
    this.hidePreview?.();
    this.activeWorkspace = workspace.id;
    const strip = this.stripGroups();
    const front = strip.find((g) => g.id === workspace.activeGroupId) ?? strip[0];
    this.saveSessionSoon();
    if (!front) return void this.newTopTab();
    this.activeGroupId = front.id;
    this.applyLayout();
    this.focusArrived();
  },

  /**
   * The next one (1) or the one before (-1), round.
   *
   * @param {number} step
   */
  cycleWorkspace(step) {
    const at = this.workspaces.findIndex((w) => w.id === this.activeWorkspace);
    const next = this.workspaces[(at + step + this.workspaces.length) % this.workspaces.length];
    if (next) this.switchWorkspace(next.id);
  },

  /**
   * Entry `groupId` into workspace `id`, at the end of its strip. You stay
   * where you are, the next entry in front, unless it was the last of the
   * one in front: then you go with it (`follow`: always).
   *
   * @param {string} groupId
   * @param {string} id
   * @param {object} [options]
   * @param {boolean} [options.follow=false]
   */
  moveToWorkspace(groupId, id, { follow = false } = {}) {
    const group = this.groups.find((g) => g.id === groupId);
    if (!group || !this.workspaceOf(id) || group.workspace === id) return;
    const from = group.workspace;
    const strip = this.stripGroups(from);
    const at = strip.indexOf(group);
    const next = strip[at + 1] ?? strip[at - 1] ?? null;
    this.groups.splice(this.groups.indexOf(group), 1);
    group.workspace = id;
    this.groups.push(group);
    this.orderGroups();
    this.workspaceOf(id).activeGroupId = group.id;
    if (from === this.activeWorkspace && (follow || !next)) {
      this.activeGroupId = group.id;
    } else if (from === this.activeWorkspace && this.activeGroupId === group.id) {
      this.activeGroupId = next.id;
    }
    this.applyLayout();
    this.focusArrived();
    this.saveSessionSoon();
  },

  /**
   * "New workspace…": asked for its name; then in front, with a new tab
   * page (`moving`: an entry, which goes to it instead).
   *
   * @param {object} [options]
   * @param {string|null} [options.moving=null] the entry's id
   * @returns {Promise<{ id: string, name: string, activeGroupId: string|null
   *   }|null>} the new workspace; null if none was made
   */
  async askForNewWorkspace({ moving = null } = {}) {
    if (this.popup) return null;
    if (this.workspaces.length >= MAX_WORKSPACES) {
      await this.ask(
        {
          title: t("prompts-workspaces-full-title"),
          text: t("prompts-workspaces-full-text", { max: MAX_WORKSPACES }),
          buttons: [{ id: "ok", label: t("prompts-button-ok"), primary: true }],
        },
        "workspaces-full",
      );
      return null;
    }
    let suggested = this.workspaces.length + 1;
    while (this.workspaces.some((w) => w.name === defaultName(suggested))) suggested++;
    const answer = await this.ask(
      {
        title: t("prompts-workspace-new-title"),
        text: t("prompts-workspace-new-text"),
        fields: [{ id: "name", label: t("prompts-field-name"), value: defaultName(suggested) }],
        buttons: [
          { id: "make", label: t("prompts-button-make"), primary: true },
          { id: "cancel", label: t("prompts-button-cancel") },
        ],
      },
      "new-workspace",
    );
    if (answer?.choice !== "make" || this.window.closed) return null;
    const workspace = this.addWorkspace(answer.fields?.name);
    if (moving && this.groups.some((g) => g.id === moving))
      this.moveToWorkspace(moving, workspace.id, { follow: true });
    else this.switchWorkspace(workspace.id);
    return workspace;
  },

  /**
   * Asks for workspace `id`'s new name (the one in front's, if none's given),
   * and keeps it; left empty, or the question put away, its name stays.
   *
   * @param {string} [id=this.activeWorkspace]
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  async askToRenameWorkspace(id = this.activeWorkspace) {
    const workspace = this.workspaceOf(id);
    if (!workspace) return;
    const answer = await this.ask(
      {
        title: t("prompts-workspace-rename-title"),
        fields: [{ id: "name", label: t("prompts-field-name"), value: workspace.name }],
        buttons: [
          { id: "save", label: t("prompts-button-save"), primary: true },
          { id: "cancel", label: t("prompts-button-cancel") },
        ],
      },
      "rename-workspace",
    );
    const name = tidy(answer?.fields?.name);
    if (answer?.choice !== "save" || !name) return;
    workspace.name = name;
    this.sendState();
    this.saveSessionSoon();
  },

  /**
   * Deleted, its tabs closed (asked first, saying how many; a page with
   * unsaved work asked too, as Firefox asks, and nothing goes if it's kept).
   * Never the last.
   *
   * @param {string} [id=this.activeWorkspace]
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  async askToDeleteWorkspace(id = this.activeWorkspace) {
    const workspace = this.workspaceOf(id);
    if (!workspace || this.workspaces.length < 2) return;
    const tabs = this.stripGroups(id)
      .flatMap((g) => g.layout.tabs().map((t) => this.tabs.get(t)))
      .filter(Boolean);
    const answer = await this.ask(
      {
        title: t("prompts-workspace-delete-title", { name: workspace.name }),
        text: tabs.length
          ? t("prompts-workspace-delete-tabs", { count: tabs.length })
          : t("prompts-workspace-delete-empty"),
        buttons: [
          { id: "delete", label: t("prompts-button-delete"), primary: true },
          { id: "cancel", label: t("prompts-button-cancel") },
        ],
      },
      "delete-workspace",
    );
    if (answer?.choice !== "delete" || !this.workspaceOf(id)) return;
    const gtabs = tabs.filter((t) => this.tabs.get(t.id) === t).map((t) => t.gtab);
    if (gtabs.length && (await this.gBrowser.runBeforeUnloadForTabs(gtabs))) return;
    if (!this.workspaceOf(id) || this.workspaces.length < 2) return;
    const at = this.workspaces.indexOf(workspace);
    const other = this.workspaces[at - 1] ?? this.workspaces[at + 1];
    if (this.activeWorkspace === id) this.switchWorkspace(other.id);
    this.workspaces.splice(this.workspaces.indexOf(workspace), 1);
    // (Any of its tabs that didn't close are the other's now: none left in none.)
    for (const group of this.groups) if (group.workspace === id) group.workspace = other.id;
    for (const tabGroup of this.tabGroups ?? []) if (tabGroup.workspace === id) tabGroup.workspace = other.id; // (and their tab groups)
    const closing = gtabs.filter((g) => g.isConnected && !g.closing);
    if (closing.length) this.gBrowser.removeTabs(closing, { animate: false, skipPermitUnload: true });
    this.sendState();
    this.saveSessionSoon();
  },

  /**
   * Workspaces without tabs gone (a session opened in a new window, which
   * had its own first): not the one in front.
   */
  dropEmptyWorkspaces() {
    this.workspaces = this.workspaces.filter(
      (w) => w.id === this.activeWorkspace || this.groups.some((g) => g.workspace === w.id),
    );
  },

  /**
   * The strip's switcher: each one (the one in front ticked, how many tabs
   * each has); making one, renaming and deleting the one in front.
   *
   * @param {UiView} view the strip's
   * @param {Rect} rect the
   *   switcher's, in that view
   */
  openWorkspaceMenu(view, rect) {
    if (!isRect(rect) || this.popup) return;
    const origin = view.getBounds();
    const current = this.workspaceOf();
    /** @type {MenuEntry[]} */
    const items = this.workspaces.map((w) => {
      const count = this.stripGroups(w.id).reduce((n, g) => n + g.layout.tabs().length, 0);
      return {
        id: "switch",
        arg: w.id,
        label: w.name,
        isName: true,
        icon: "window",
        checked: w.id === this.activeWorkspace,
        hint: w.id === this.activeWorkspace ? "" : t("menus-tab-count", { count }),
      };
    });
    items.push(
      "-",
      { id: "new", label: t("menus-workspace-new"), icon: "new-tab" },
      { id: "rename", label: t("menus-workspace-rename", { name: current?.name ?? "" }), icon: "rename" },
      {
        id: "delete",
        label: t("menus-workspace-delete", { name: current?.name ?? "" }),
        icon: "trash",
        danger: true,
        disabled: this.workspaces.length < 2,
      },
    );
    const point = { x: startX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 };
    this.openMenu({ kind: "workspaces" }, { items }, point);
  },

  /**
   * What was chosen in the switcher's menu (openWorkspaceMenu): 'switch'
   * (workspace `arg` in front), 'new', or 'rename' or 'delete' (the one in
   * front).
   *
   * @param {string} type
   * @param {*} arg for 'switch': the workspace's id
   * @returns {*} nothing callers use
   */
  runWorkspacesAction(type, arg) {
    this.closeMenu();
    const failed = (/** @type {*} */ error) => console.error("Mosaic Browser: workspaces", error);
    if (type === "switch") return this.switchWorkspace(String(arg ?? ""));
    if (type === "new") return this.askForNewWorkspace().catch(failed);
    if (type === "rename") return this.askToRenameWorkspace().catch(failed);
    if (type === "delete") return this.askToDeleteWorkspace().catch(failed);
    return undefined;
  },

  /**
   * An entry's menu: the other workspaces to move it to, for its submenu.
   *
   * @param {string} groupId
   * @returns {{ id: string, name: string }[]|null} null for no such entry, or
   *   in a pop-up
   */
  workspaceChoices(groupId) {
    const group = this.groups.find((g) => g.id === groupId);
    if (!group || this.popup) return null;
    return this.workspaces.filter((w) => w.id !== group.workspace).map((w) => ({ id: w.id, name: w.name }));
  },
};
