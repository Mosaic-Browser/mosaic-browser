// @ts-check
/**
 * @file
 * The tools an AI agent has for the browser's tabs (tools.sys.mjs lists them
 * all): which are open, opening and closing them, going somewhere in one, and
 * how they're put: pinned, in tab groups, in splits, in workspaces. What an
 * agent opens stays behind what the user's doing, unless it's asked to show it.
 */
import { addressProblem } from "chrome://mosaic/content/modules/core/agent-access.sys.mjs";
import { normalizeInput } from "chrome://mosaic/content/modules/core/url.sys.mjs";
import { TAB } from "chrome://mosaic/content/modules/agents/page-tools.sys.mjs";
import { openFileProblem, Trouble, wait } from "chrome://mosaic/content/modules/agents/visit.sys.mjs";

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{ Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
});

/**
 * @typedef {import("chrome://mosaic/content/modules/agents/tools.sys.mjs").Tool} Tool
 * @typedef {import("chrome://mosaic/content/modules/agents/visit.sys.mjs").Visit} Visit
 * @typedef {import("chrome://mosaic/content/modules/agents/visit.sys.mjs").Place} Place
 */

const NAME_MAX = 60; // characters of a tab group's or a workspace's name
const COLORS = ["grey", "blue", "red", "yellow", "green", "pink", "purple", "cyan", "orange"];
const CLOSES_WITHIN = 2000; // ms
const ASKED_FOR = 90 * 1000; // ms the user has to answer a question of the browser's

/**
 * Where an agent asked to go, as an address: one, or what's searched for.
 *
 * @param {Visit} visit
 * @param {string} input
 * @returns {string}
 */
function addressFor(visit, input) {
  const said = input.trim();
  // (An address of another kind is that, not words to search for.)
  const url = /^([a-z][a-z0-9+.-]*:\/\/|(about|blob|data|javascript|view-source):)/i.test(said)
    ? said
    : normalizeInput(said)?.url;
  if (!url) throw new Trouble("Say where to: an address, or words to search for.");
  const problem = addressProblem(url, visit.agent.access) ?? (/^file:/i.test(url) ? openFileProblem(url) : null);
  if (problem) throw new Trouble(problem);
  return url;
}

/**
 * A window's name for agents.
 *
 * @param {MosaicShell} shell
 * @returns {string}
 */
const windowId = (shell) => `w${shell.window.docShell.outerWindowID}`;

/**
 * A tab as it's listed.
 *
 * @param {Visit} visit
 * @param {Place} place
 * @returns {object}
 */
function listed(visit, { shell, tab }) {
  const group = shell.groupForTab(tab.id);
  const sandbox = shell.markOf(tab);
  const layout = group.layout;
  const others = layout.isSplit
    ? layout.tabs().filter((id) => id !== tab.id && shell.tabs.has(id) && visit.mayKnow(shell, shell.tabs.get(id)))
    : [];
  const url = shell.displayUrl(tab);
  /** @type {Record<string, *>} */
  const said = { id: tab.id, title: shell.titleOf(tab), url: url || "(a page of the browser's own)" };
  // (Only what's so of it: most tabs are just open.)
  if (shell.tabShowing(tab)) said.showing = true;
  if (tab === shell.focusedTab()) said.in_front = true;
  if (tab.gtab.hasAttribute("busy")) said.loading = true;
  if (group.pinned) said.pinned = true;
  if (group.tabGroup) said.group = shell.tabGroupOf(group.tabGroup)?.name || "(unnamed)";
  if (shell.workspaces?.length > 1) said.workspace = shell.workspaceOf(group.workspace)?.name;
  if (others.length) said.in_split_with = others;
  if (sandbox) said.sandbox = sandbox.name || sandbox.number;
  if (shell.asleep(tab)) said.asleep = true;
  if (tab.gtab.soundPlaying) said.playing_sound = true;
  if (tab.gtab.muted) said.muted = true;
  const zoom = shell.zoomOf?.(tab) ?? 100;
  if (zoom !== 100) said.zoom = zoom;
  if (tab.dialogs?.length) said.asks = true;
  if (visit.uses.isOwn(tab, visit.agent.id)) said.opened_by_you = true;
  return said;
}

/**
 * The workspace of a window that's meant, by its name (or its id).
 *
 * @param {MosaicShell} shell
 * @param {string} name
 * @returns {MosaicWorkspace}
 */
function workspaceNamed(shell, name) {
  const said = name.trim().toLowerCase();
  const found = shell.workspaces?.find((w) => w.id === name || w.name.toLowerCase() === said);
  if (!found)
    throw new Trouble(
      `There's no workspace "${name.slice(0, NAME_MAX)}". There is: ${(shell.workspaces ?? []).map((w) => `"${w.name}"`).join(", ")}.`,
    );
  return found;
}

/** The tools for the browser's tabs. @type {Tool[]} */
export const TAB_TOOLS = [
  {
    name: "list_tabs",
    title: "List the tabs",
    description:
      "The browser's open tabs, by window: each one's id (which the other tools take), title and address, and what else is so of it (showing, pinned, in a tab group, in a split...). Private tabs aren't listed: agents can't use them.",
    needs: "look",
    did: "tabs",
    takes: {},
    async run(visit) {
      const places = visit.places();
      const windows = visit.shells().map((shell, i) => ({
        window: windowId(shell),
        ...(i ? {} : { in_front: true }),
        ...(shell.popup ? { popup: true } : {}),
        ...(shell.workspaces?.length > 1
          ? { workspaces: shell.workspaces.map((w) => w.name), workspace_showing: shell.workspaceOf()?.name }
          : {}),
        tabs: places.filter((place) => place.shell === shell).map((place) => listed(visit, place)),
      }));
      const shown = windows.filter((each) => each.tabs.length);
      if (!shown.length)
        return visit.agent.ownTabs
          ? "None yet: you can use the tabs you open (open_tab)."
          : "None are open that you can use: open one with open_tab.";
      return JSON.stringify({ windows: shown }, null, 1);
    },
  },
  {
    name: "open_tab",
    title: "Open a tab",
    description:
      "Opens an address in a new tab (or searches the web for words, with the user's search engine), waits for it to load, and gives its id. It opens in the background, so the user isn't disturbed, unless you say otherwise.",
    needs: "browse",
    did: "open",
    takes: {
      url: { type: "string", minLength: 1, maxLength: 8000, description: "An address, or words to search for." },
      where: {
        type: "string",
        enum: ["background", "front", "split"],
        default: "background",
        description: "Behind what the user's doing; in front of them; or beside a tab, in a split.",
      },
      beside: { ...TAB, description: "With split: the tab to open it beside. Left out: the one in front." },
      side: {
        type: "string",
        enum: ["right", "left", "top", "bottom"],
        default: "right",
        description: "With split: where.",
      },
      sandbox: {
        type: "boolean",
        default: false,
        description: "In a sandbox of its own: with no sign-ins, and forgotten once it's closed.",
      },
    },
    required: ["url"],
    async run(visit, args) {
      const url = addressFor(visit, args.url);
      const fromPage = !url.startsWith("file:"); // (a page may not open a file: an agent with full access may)
      const userContextId = args.sandbox ? lazy.Sandboxes.create().userContextId : undefined;
      let shell = visit.frontShell();
      /** @type {MosaicTab|null} */
      let tab = null;
      if (args.where === "split") {
        const beside = args.beside === undefined ? null : visit.place(args.beside);
        shell = beside?.shell ?? shell;
        const host = beside?.tab ?? shell.focusedTab();
        if (shell.popup || !host) throw new Trouble("There's no tab there to put one beside.");
        // (The one in front may be private, or not one it may know of.)
        if (!visit.mayKnow(shell, host)) throw new Trouble("The tab in front isn't one you can use: say beside which.");
        const were = new Set(shell.tabs.keys());
        shell.splitWith(host, url, args.side, userContextId ?? host.gtab.userContextId, { fromPage });
        tab = [...shell.tabs.values()].find((each) => !were.has(each.id)) ?? null;
      } else {
        tab = shell.openTab(url, {
          userContextId,
          fromPage,
          place: (/** @type {MosaicTab} */ each) => void shell.addGroup(each.id),
        });
        if (args.where === "front") shell.showTab(tab);
        else shell.sendState();
      }
      if (!tab) throw new Trouble("The tab couldn't be opened.");
      visit.uses.own(tab, visit.agent.id);
      const place = visit.place(tab.id);
      const said = await visit.after(place, { ...visit.before(place), url: shell.urlOf(tab) });
      return [
        `Opened tab ${tab.id}: ${visit.titled(place)}.`,
        ...said.filter((each) => !each.startsWith("The tab is now")),
      ].join("\n");
    },
  },
  {
    name: "navigate",
    title: "Go somewhere in a tab",
    description:
      "Takes a tab to an address (or searches the web for words), or back, forward, or loads it again; and waits for it to load.",
    needs: "browse",
    did: "open",
    changes: true,
    takes: {
      tab: TAB,
      url: { type: "string", minLength: 1, maxLength: 8000, description: "An address, or words to search for." },
      go: { type: "string", enum: ["back", "forward", "reload", "stop"], description: "In place of url." },
    },
    async run(visit, args) {
      if ((args.url === undefined) === (args.go === undefined)) throw new Trouble("Say where: url, or go.");
      const url = args.url === undefined ? "" : addressFor(visit, args.url);
      const place = visit.place(args.tab);
      const { shell, tab } = place;
      const browser = tab.gtab.linkedBrowser;
      const asks = visit.asking(tab);
      if (asks) throw new Trouble(asks);
      if (shell.asleep(tab)) {
        shell.wakeTab(tab, { load: true });
        await wait(200, visit.signal);
      }
      if (args.go === "back" && !browser.canGoBack) throw new Trouble("There's nothing to go back to in that tab.");
      if (args.go === "forward" && !browser.canGoForward)
        throw new Trouble("There's nothing to go forward to in that tab.");
      const before = visit.before(place);
      const any = /** @type {*} */ (browser);
      if (args.go === "back") any.goBack();
      else if (args.go === "forward") any.goForward();
      else if (args.go === "reload") any.reload();
      else if (args.go === "stop") any.stop();
      else shell.load(tab, url, { fromPage: !url.startsWith("file:") });
      const said = await visit.after(place, { ...before, url: "" });
      return said.join("\n") || "Done.";
    },
  },
  {
    name: "close_tabs",
    title: "Close tabs",
    description:
      "Closes tabs. Close those you opened once you're done with them; others only when the user asked for it. (Closed ones come back with the reopen-closed-tab command.)",
    needs: "browse",
    did: "tabs",
    changes: true,
    takes: {
      tabs: { type: "array", maxItems: 200, items: { type: "string", maxLength: 20 }, description: "Their ids." },
    },
    required: ["tabs"],
    async run(visit, args) {
      if (!args.tabs.length) throw new Trouble("Say which: their ids, from list_tabs.");
      /** @type {Place[]} */
      const places = args.tabs.map((/** @type {string} */ id) => visit.place(id));
      for (const shell of new Set(places.map((place) => place.shell)))
        shell.askToClose(places.filter((place) => place.shell === shell).map((place) => place.tab));
      const by = Date.now() + CLOSES_WITHIN;
      const left = () => places.filter(({ shell, tab }) => shell.tabs.get(tab.id) === tab && !tab.gtab.closing);
      while (left().length && Date.now() < by && !left().every(({ tab }) => tab.dialogs?.length))
        await wait(60, visit.signal);
      visit.about = null;
      const still = left().map(({ tab }) => `Tab ${tab.id} is still open. ${visit.asking(tab)}`.trim());
      const closed = places.length - still.length;
      return [`Closed ${closed} ${closed === 1 ? "tab" : "tabs"}.`, ...still].join("\n");
    },
  },
  {
    name: "show_tab",
    title: "Show a tab to the user",
    description:
      "Brings a tab to the front of its window, for the user to see. You don't need it to use a tab: every tool works on a tab in the background.",
    needs: "browse",
    did: "tabs",
    again: true,
    takes: { tab: TAB },
    async run(visit, args) {
      const place = visit.place(args.tab);
      const { shell, tab } = place;
      const workspace = shell.groupForTab(tab.id)?.workspace;
      if (workspace && workspace !== shell.activeWorkspace) shell.switchWorkspace(workspace);
      shell.showTab(tab);
      return `Tab ${tab.id} is in front: ${visit.titled(place)}.`;
    },
  },
  {
    name: "update_tab",
    title: "Change a tab",
    description:
      "Changes how a tab is kept: pinned, muted, its zoom, resting, in which tab group or workspace. Only what you give changes.",
    needs: "browse",
    did: "tabs",
    again: true,
    takes: {
      tab: TAB,
      pinned: { type: "boolean" },
      muted: { type: "boolean" },
      volume: { type: "integer", minimum: 0, maximum: 100, description: "In percent." },
      zoom: { type: "integer", minimum: 30, maximum: 500, description: "In percent." },
      asleep: { type: "boolean", description: "Its page let go of, to save memory, until it's next used." },
      group: {
        type: "string",
        maxLength: NAME_MAX,
        description:
          'The name of the tab group to put it in: made, if there\'s none by that name. "": out of its group.',
      },
      group_color: { type: "string", enum: COLORS, description: "That group's colour." },
      workspace: {
        type: "string",
        minLength: 1,
        maxLength: NAME_MAX,
        description: "The workspace to move it to, by name.",
      },
    },
    async run(visit, args) {
      const place = visit.place(args.tab);
      const { shell, tab } = place;
      const entry = shell.groupForTab(tab.id);
      // (A split goes whole: not with a tab in it that isn't for the agent.)
      const goes = [args.workspace, args.pinned, args.group].some((each) => each !== undefined);
      const others = entry.layout.tabs().map((/** @type {string} */ id) => shell.tabs.get(id));
      if (goes && others.some((each) => each && !visit.mayKnow(shell, each)))
        throw new Trouble("Where that one's kept is the user's to change.");
      if (args.workspace !== undefined) shell.moveToWorkspace(entry.id, workspaceNamed(shell, args.workspace).id);
      if (args.pinned !== undefined) shell.pinGroup(entry.id, args.pinned);
      if (args.muted !== undefined) shell.setMuted([tab], args.muted);
      if (args.volume !== undefined) shell.setVolume([tab], args.volume / 100);
      if (args.zoom !== undefined) {
        if (shell.asleep(tab)) throw new Trouble("It's asleep: its zoom can be set once it's awake (asleep: false).");
        shell.zoomTo?.(tab, args.zoom / 100);
      }
      if (args.group !== undefined) {
        const name = args.group.trim();
        const there = name
          ? shell.tabGroups?.find((g) => g.workspace === entry.workspace && g.name.toLowerCase() === name.toLowerCase())
          : null;
        if (!name) shell.setEntryTabGroup(entry.id, null);
        else if (there) shell.setEntryTabGroup(entry.id, there.id);
        else {
          if (entry.tabGroup) shell.setEntryTabGroup(entry.id, null);
          const made = shell.newTabGroup(entry.id, { ask: false });
          if (!made) throw new Trouble("A pinned tab can't be in a tab group.");
          made.name = name;
        }
      }
      if (args.group_color !== undefined) {
        const group = entry.tabGroup && shell.tabGroupOf(entry.tabGroup);
        if (!group) throw new Trouble("It isn't in a tab group, to have a colour.");
        group.color = args.group_color;
      }
      if (args.asleep === true) {
        if (shell.isShown(tab)) throw new Trouble("The user's looking at it: only a tab out of sight can rest.");
        shell.sleepTab(tab);
        await wait(400, visit.signal); // (its state's kept first)
      } else if (args.asleep === false) shell.wakeTab(tab, { load: true });
      shell.sendState();
      shell.saveSessionSoon();
      return JSON.stringify(listed(visit, place), null, 1);
    },
  },
  {
    name: "manage_workspaces",
    title: "Manage workspaces",
    description:
      "Workspaces are sets of tabs in a window, one showing at a time. Adds one, renames one, shows one, or deletes one with its tabs (the user is asked first).",
    needs: "browse",
    did: "tabs",
    changes: true,
    takes: {
      action: { type: "string", enum: ["add", "rename", "show", "delete"] },
      workspace: {
        type: "string",
        minLength: 1,
        maxLength: NAME_MAX,
        description: "Which, by name: to rename, show or delete.",
      },
      name: { type: "string", minLength: 1, maxLength: NAME_MAX, description: "The new one's name, or the new name." },
    },
    required: ["action"],
    async run(visit, args) {
      const shell = visit.frontShell();
      if (args.action === "add") {
        const made = shell.addWorkspace(args.name);
        shell.sendState();
        shell.saveSessionSoon();
        return `Added workspace "${made.name}": move tabs to it with update_tab.`;
      }
      if (args.workspace === undefined) throw new Trouble("Say which workspace.");
      const workspace = workspaceNamed(shell, args.workspace);
      if (args.action === "show") {
        shell.switchWorkspace(workspace.id);
        return `Workspace "${workspace.name}" is showing.`;
      }
      if (args.action === "rename") {
        if (args.name === undefined) throw new Trouble("Say its new name.");
        workspace.name = args.name.trim();
        shell.sendState();
        shell.saveSessionSoon();
        return `It's now "${workspace.name}".`;
      }
      if (visit.agent.ownTabs)
        throw new Trouble("It may have tabs that aren't yours in it: the user has to delete it.");
      if (shell.workspaces.length < 2) throw new Trouble("It's the only one: there's always one.");
      await Promise.race([shell.askToDeleteWorkspace(workspace.id), wait(ASKED_FOR, visit.signal)]);
      return shell.workspaces.includes(workspace) ? "The user kept it." : "Deleted.";
    },
  },
];
