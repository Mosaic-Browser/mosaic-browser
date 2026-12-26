// @ts-check
/**
 * @file
 * The tools an AI agent with full access has for the browser itself
 * (tools.sys.mjs lists them all): its history, bookmarks, downloads, settings
 * and commands. What guards the user is changed only once they've said yes
 * (core/agent-access.sys.mjs says what that is); saved passwords, addresses
 * and cards, and what agents may do, aren't there for them at all.
 */
import {
  AGENT_COMMANDS,
  ASKED_SETTINGS,
  settingAccess,
  settingNames,
} from "chrome://mosaic/content/modules/core/agent-access.sys.mjs";
import { lastThat } from "chrome://mosaic/content/modules/agents/page-tools.sys.mjs";
import { Trouble, wait } from "chrome://mosaic/content/modules/agents/visit.sys.mjs";

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Bookmarks: typeof import("chrome://mosaic/content/modules/Bookmarks.sys.mjs").Bookmarks,
 *   DownloadsList: typeof import("chrome://mosaic/content/modules/DownloadsList.sys.mjs").DownloadsList,
 *   History: typeof import("chrome://mosaic/content/modules/History.sys.mjs").History,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   Settings: typeof import("chrome://mosaic/content/modules/Settings.sys.mjs").Settings,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Bookmarks: "chrome://mosaic/content/modules/Bookmarks.sys.mjs",
  DownloadsList: "chrome://mosaic/content/modules/DownloadsList.sys.mjs",
  History: "chrome://mosaic/content/modules/History.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Settings: "chrome://mosaic/content/modules/Settings.sys.mjs",
});

/**
 * @typedef {import("chrome://mosaic/content/modules/agents/tools.sys.mjs").Tool} Tool
 * @typedef {import("chrome://mosaic/content/modules/agents/visit.sys.mjs").Visit} Visit
 */

const ASKED_FOR = 90 * 1000; // ms the user has to answer
const DOWNLOAD_ACTS = { cancel: "cancel", retry: "retry", remove_from_list: "remove", show_in_folder: "show" };
// Settings the page has under another name than the one they're changed by.
/** @type {Record<string, string[]>} */
const SETTING_AT = {
  searchEngine: ["general", "engine"],
  searchSuggestions: ["general", "suggestions"],
  addressCompletion: ["general", "completion"],
  downloadsAsk: ["downloads", "ask"],
  updateCheckOnLaunch: ["about", "checkOnLaunch"],
  adblockAutoUpdate: ["adblock", "autoUpdate"],
  spellcheck: ["languages", "enabled"],
};

/**
 * A setting's value among those the settings page has.
 *
 * @param {*} state Settings.state's
 * @param {string} key
 * @returns {*} undefined: it isn't there by that name
 */
function settingIn(state, key) {
  const [section, ...rest] = SETTING_AT[key] ?? (key.includes(".") ? key.split(".") : []);
  if (section) return rest.reduce((each, name) => each?.[name], state[section]);
  for (const each of ["general", "tabs", "privacy"]) if (key in state[each]) return state[each][key];
  return undefined;
}

/**
 * What a setting can be, each value in the words Settings has for it. (So the
 * user's asked about just what would be set; and a value that's none of them
 * isn't taken for another: "off" for a switch's off, say.)
 *
 * @param {*} state Settings.state's
 * @param {string} key
 * @returns {Map<*, string>|null} null: that isn't known
 */
export function choicesOf(state, key) {
  const { t } = lazy.L10n;
  if (typeof settingIn(state, key) === "boolean")
    return new Map([
      [true, t("prompts-agents-setting-on")],
      [false, t("prompts-agents-setting-off")],
    ]);
  const named = (/** @type {string[]} */ values, /** @type {(value: string) => string} */ id) =>
    new Map(values.map((value) => [value, t(id(value))]));
  switch (key) {
    case "searchEngine":
      return new Map(state.general.engines.map((/** @type {*} */ engine) => [engine.id, engine.name]));
    case "startup":
      return named(["restore", "newtab"], (value) => `settings-startup-${value}-name`);
    case "externalLinks":
      return named(["normal", "sandbox", "private", "ask"], (value) => `settings-external-links-${value}`);
    case "fingerprinting":
      return named(["off", "standard", "strict"], (value) => `settings-fingerprinting-${value}`);
    case "secureDns":
      return new Map([
        ...state.privacy.dnsProviders.map((/** @type {*} */ provider) => [provider.id, provider.name]),
        ["off", t("settings-dns-off-name")],
      ]);
  }
  return null;
}

/**
 * A bookmark or folder as it's listed, and what's in it.
 *
 * @param {*} entry Bookmarks.tree's
 * @returns {object}
 */
const bookmarkListed = (entry) =>
  entry.kind === "folder"
    ? { id: entry.guid, folder: entry.title, has: entry.children.map(bookmarkListed) }
    : { id: entry.guid, title: entry.title, url: entry.url };

/** Whether the user's being asked about a setting now. */
let asking = false;

/**
 * The user asked whether an agent may change a setting.
 *
 * @param {Visit} visit
 * @param {string} key
 * @param {string} said what to, as Settings says it
 * @returns {Promise<boolean>}
 */
async function askToChange(visit, key, said) {
  const { t } = lazy.L10n;
  // (A second would take the first's place.)
  if (asking) throw new Trouble("The user is being asked about another setting: wait till that's answered.");
  asking = true;
  const shell = visit.frontShell();
  /** Whether it was answered, or closed. */
  let over = false;
  const answer = Promise.race([
    shell.ask(
      {
        title: t("prompts-agents-setting-title", { agent: visit.agent.name }),
        text: t("prompts-agents-setting-text", { setting: t(ASKED_SETTINGS[key]), value: said }),
        buttons: [
          { id: "allow", label: t("prompts-permission-allow") },
          { id: "keep", label: t("prompts-permission-block"), primary: true },
        ],
      },
      "agent-setting",
    ),
    wait(ASKED_FOR, visit.signal).then(/** @returns {null} */ () => null),
  ]);
  try {
    const { choice } = (await answer) ?? {};
    over = Boolean(choice);
    return choice === "allow";
  } finally {
    asking = false;
    // (Nobody's there to answer, or whoever asked has gone.)
    if (!over && shell.menu?.kind === "ask" && /** @type {*} */ (shell.menu).about === "agent-setting")
      shell.closeMenu({ refocus: false });
  }
}

/** The tools for the browser itself. @type {Tool[]} */
export const BROWSER_TOOLS = [
  {
    name: "search_history",
    title: "Search the history",
    description:
      "Pages the user has been to, the last first: those with every word given in their title or address, or all of them.",
    needs: "full",
    did: "browser",
    takes: {
      text: { type: "string", maxLength: 500, default: "", description: "Words to look for." },
      before: { type: "string", maxLength: 40, description: "Only visits before this time, such as 2026-01-31T12:00." },
      limit: { type: "integer", minimum: 1, maximum: 500, default: 50 },
    },
    async run(_visit, args) {
      const before = args.before === undefined ? null : Date.parse(args.before);
      if (Number.isNaN(before)) throw new Trouble("before is a time such as 2026-01-31T12:00.");
      const found = await lazy.History.visits({ text: args.text, before, limit: args.limit });
      if (!found.length) return "None.";
      return found
        .map((each) => `${new Date(each.at).toISOString()} ${JSON.stringify(each.title)} ${each.url}`)
        .join("\n");
    },
  },
  {
    name: "remove_from_history",
    title: "Remove pages from the history",
    description:
      "Forgets pages from the user's history, every visit to each. It can't be undone: only when the user asked for it.",
    needs: "full",
    did: "browser",
    changes: true,
    takes: {
      urls: {
        type: "array",
        maxItems: 200,
        items: { type: "string", maxLength: 8000 },
        description: "Their whole addresses.",
      },
    },
    required: ["urls"],
    async run(_visit, args) {
      await lazy.History.remove(args.urls);
      return "Done.";
    },
  },
  {
    name: "list_bookmarks",
    title: "List the bookmarks",
    description: "The user's bookmarks: every one, in their folders with their ids; or those with every word given.",
    needs: "full",
    did: "browser",
    takes: { text: { type: "string", maxLength: 500, default: "", description: "Words to look for." } },
    async run(_visit, args) {
      if (args.text.trim()) {
        const found = await lazy.Bookmarks.search(args.text, 200);
        const all = await Promise.all(
          found.map(async (each) => ({ id: (await lazy.Bookmarks.forUrl(each.url))?.guid, ...each })),
        );
        return all.length ? lastThat(all.map((each) => JSON.stringify(each))) : "None.";
      }
      return lastThat(JSON.stringify((await lazy.Bookmarks.tree()).map(bookmarkListed), null, 1).split("\n"));
    },
  },
  {
    name: "edit_bookmarks",
    title: "Change the bookmarks",
    description: "Adds a bookmark or a folder, or renames, moves or removes one.",
    needs: "full",
    did: "browser",
    changes: true,
    takes: {
      action: { type: "string", enum: ["add", "add_folder", "change", "remove"] },
      id: { type: "string", maxLength: 40, description: "To change or remove: which, from list_bookmarks." },
      url: { type: "string", maxLength: 8000 },
      title: { type: "string", maxLength: 500 },
      folder: {
        type: "string",
        maxLength: 40,
        description: "The folder to put it in, by its id. Left out: where new ones go.",
      },
    },
    required: ["action"],
    async run(_visit, args) {
      const folders = await lazy.Bookmarks.folders();
      if (args.folder !== undefined && !folders.some((each) => each.guid === args.folder))
        throw new Trouble("There's no folder with that id: list_bookmarks has them.");
      if (args.action === "add") {
        if (!args.url) throw new Trouble("Say its url.");
        const made = await lazy.Bookmarks.add({
          url: args.url,
          title: args.title ?? "",
          parentGuid: args.folder ?? null,
        });
        if (!made) throw new Trouble("That address can't be bookmarked: only websites and files.");
        return `Bookmarked, as ${made.guid}.`;
      }
      if (args.action === "add_folder") {
        if (!args.title) throw new Trouble("Say its title.");
        return `Added folder ${await lazy.Bookmarks.addFolder({ title: args.title, parentGuid: args.folder ?? null })}.`;
      }
      if (!args.id) throw new Trouble("Say which, by its id.");
      try {
        if (args.action === "remove") await lazy.Bookmarks.remove(args.id);
        else await lazy.Bookmarks.update(args.id, { title: args.title, url: args.url, parentGuid: args.folder });
      } catch {
        throw new Trouble("There's no bookmark with that id that can be changed so.");
      }
      return "Done.";
    },
  },
  {
    name: "list_downloads",
    title: "List the downloads",
    description: "The user's downloads, the last first: each one's name, how it's going, and where it's from.",
    needs: "full",
    did: "browser",
    takes: {
      text: { type: "string", maxLength: 500, default: "", description: "Words of its name or address." },
      limit: { type: "integer", minimum: 1, maximum: 200, default: 30 },
    },
    async run(_visit, args) {
      const list = lazy.DownloadsList.instance;
      const found = await list.list({ limit: args.limit, query: args.text });
      if (!found.length) return "None.";
      const folder = await list.folder();
      return JSON.stringify(
        {
          folder,
          downloads: found.map((each) => ({
            id: each.id,
            name: each.name,
            state: each.dangerous ? "held back as dangerous: the user decides" : each.state,
            ...(each.progress === null ? {} : { percent: Math.round(each.progress * 100) }),
            bytes: each.total,
            url: each.url.slice(0, 1000),
            started: new Date(each.startedAt).toISOString(),
          })),
        },
        null,
        1,
      );
    },
  },
  {
    name: "manage_download",
    title: "Manage a download",
    description:
      "Stops a download, tries one again, takes one off the list (its file stays), or shows its file in its folder to the user.",
    needs: "full",
    did: "browser",
    changes: true,
    takes: {
      id: { type: "string", maxLength: 100, description: "Which, from list_downloads." },
      action: { type: "string", enum: Object.keys(DOWNLOAD_ACTS) },
    },
    required: ["id", "action"],
    async run(visit, args) {
      const list = lazy.DownloadsList.instance;
      const there = async () => (await list.list()).find((each) => String(each.id) === args.id);
      const each = await there();
      if (!each) throw new Trouble("There's no download with that id: list_downloads has them.");
      await list.act(
        DOWNLOAD_ACTS[/** @type {keyof typeof DOWNLOAD_ACTS} */ (args.action)],
        each.id,
        visit.frontShell(),
      );
      const now = await there();
      return now ? `${now.name}: ${now.state}.` : "It's off the list.";
    },
  },
  {
    name: "get_settings",
    title: "Read the settings",
    description:
      "The browser's settings as they are, and which of them change_setting can change: by itself, or once the user has said yes.",
    needs: "full",
    did: "browser",
    takes: {},
    async run() {
      const { general, tabs, privacy, sidebar, gaming, tracking, downloads, newtab, about } =
        await lazy.Settings.state();
      const names = settingNames();
      return JSON.stringify(
        {
          can_change: names.free,
          can_change_if_the_user_agrees: names.asked,
          now: {
            general: { ...general, engines: general.engines.map(({ id, name }) => `${id} (${name})`) },
            tabs,
            privacy: {
              ...privacy,
              dnsProviders: privacy.dnsProviders.map(({ id }) => id),
              dnsGroups: undefined,
            },
            sidebar,
            gaming,
            tracking,
            downloads,
            newtab,
            about: { version: about.version, checkOnLaunch: about.checkOnLaunch },
          },
        },
        null,
        1,
      );
    },
  },
  {
    name: "change_setting",
    title: "Change a setting",
    description:
      "Changes one of the browser's settings, by its name in get_settings (such as theme, or sidebar.side). For those that guard the user, the browser asks them first.",
    needs: "full",
    did: "browser",
    changes: true,
    again: true,
    takes: {
      setting: { type: "string", minLength: 1, maxLength: 80 },
      value: { type: "string", maxLength: 2000, description: 'As JSON: true, 40, "dark"...' },
    },
    required: ["setting", "value"],
    async run(visit, args) {
      const key = args.setting;
      const access = settingAccess(key);
      if (!access) throw new Trouble(`${key} isn't a setting agents can change: get_settings has those that are.`);
      let value = args.value;
      try {
        value = JSON.parse(args.value);
      } catch {} // (a word without its quotes)
      const choices = choicesOf(await lazy.Settings.state(), key);
      if (choices && !choices.has(value))
        throw new Trouble(`${key} is one of: ${[...choices.keys()].map((each) => JSON.stringify(each)).join(", ")}.`);
      if (access === "ask" && !choices) throw new Trouble(`${key} can only be changed by the user, in Settings.`);
      if (access === "ask" && !(await askToChange(visit, key, choices.get(value))))
        throw new Trouble("The user didn't agree to that: leave it as it is, unless they ask for it.");
      await lazy.Settings.set(visit.frontShell(), key, value);
      const now = settingIn(await lazy.Settings.state(), key);
      if (now === undefined) return "Done.";
      const same = JSON.stringify(now) === JSON.stringify(value);
      return same
        ? `${key} is now ${JSON.stringify(now)}.`
        : `${key} is ${JSON.stringify(now)}, not ${JSON.stringify(value)}: that isn't a value it takes as it was given.`;
    },
  },
  {
    name: "run_command",
    title: "Use one of the browser's commands",
    description:
      "Does one of the browser's own commands, as from its command palette, in the window in front (and the tab in front of it). For what the other tools don't do: reader view, splits' panes, the sidebar...",
    needs: "full",
    did: "browser",
    changes: true,
    takes: { command: { type: "string", enum: AGENT_COMMANDS } },
    required: ["command"],
    async run(visit, args) {
      const shell = visit.frontShell();
      const tab = shell.focusedTab();
      if (tab && !visit.mayKnow(shell, tab))
        throw new Trouble("The tab in front isn't one you can use: show one that is, with show_tab.");
      const before = new Set(visit.places().map((place) => place.tab.id));
      await shell.runCommand(args.command);
      await wait(200, visit.signal);
      const front = visit.shells()[0]?.focusedTab();
      const place = visit.places().find((each) => each.tab === front);
      const opened = visit.places().filter((each) => !before.has(each.tab.id));
      return [
        "Done.",
        ...opened.map((each) => `It opened tab ${each.tab.id}: ${visit.titled(each)}.`),
        ...(place ? [`In front: tab ${place.tab.id}, ${visit.titled(place)}.`] : []),
      ].join("\n");
    },
  },
];
