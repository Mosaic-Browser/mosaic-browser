// @ts-check
/**
 * @file
 * What an AI agent may do in the browser (Agents.sys.mjs), as rules that need
 * no browser to be tried: the three levels of access the user chooses from,
 * the addresses one may go to, and which of the browser's settings and
 * commands it may use, and which only with the user's yes.
 */

/**
 * How much an agent may do: "look" (read the tabs), "browse" (use them too),
 * "full" (and the browser: its history, bookmarks, downloads and settings,
 * and scripts in pages).
 *
 * @typedef {"look"|"browse"|"full"} Access
 */

/** From the least to the most. @type {Access[]} */
export const ACCESS = ["look", "browse", "full"];

/**
 * Whether an agent with `access` may do what needs `needs`.
 *
 * @param {*} access
 * @param {Access} needs
 * @returns {boolean}
 */
export function allows(access, needs) {
  const has = ACCESS.indexOf(access);
  return has !== -1 && has >= ACCESS.indexOf(needs);
}

/**
 * Why an agent may not go to an address: only websites; files of this
 * computer too, with full access. (Never a script as an address, nor the
 * browser's own pages, where its settings are changed by hand.)
 *
 * @param {string} url whole, with its scheme
 * @param {Access} access
 * @returns {string|null} in words for the agent; null: it may
 */
export function addressProblem(url, access) {
  let scheme = "";
  try {
    scheme = new URL(url).protocol;
  } catch {
    return "That isn't an address.";
  }
  if (scheme === "http:" || scheme === "https:" || url === "about:blank") return null;
  if (scheme === "file:")
    return allows(access, "full") ? null : "Files on this computer can only be opened by an agent with full access.";
  return `Only websites can be opened (http and https), not ${scheme} addresses.`;
}

/** Why an agent may not have a file of the browser's own, in words for it. */
export const OWN_FILE = "That's one of the browser's own files, which agents can't have.";

/**
 * A path as its parts, each as Windows would find it: without the dots and
 * spaces it drops at their ends, in lower case.
 *
 * @param {string} path
 * @returns {string[]}
 */
const partsOf = (path) =>
  path
    .split(/[\\/]+/)
    .filter((each) => each && each !== ".")
    .map((each) => each.replace(/[. ]+$/, "").toLowerCase());

/**
 * Why an agent with full access may not have a file: one in the browser's own
 * folders (the profiles, with the saved passwords in them), however its path
 * is put; or one on another computer, which would be told who the user is.
 *
 * A path is taken only as it's plainly written, from its drive on: Windows has
 * many ways to write one that ends up elsewhere (".." past the drive, a
 * stream's name after a colon), and none is needed. Where it leads by links or
 * short names, only Windows can say: `real`. (Short names are met with: the
 * folder for temporary files is written with one for some users' names,
 * C:\Users\RUNNER~1\....) One that Windows can't say that of is refused.
 *
 * @param {string} path whole
 * @param {string[]} guarded the browser's own folders, each as it's written and
 *   as it really is
 * @param {string|null} [real=null] where the file really is (Native.realPath);
 *   null: there's none
 * @param {boolean} [linux=false] whether the paths are Linux's (linuxFileProblem)
 * @returns {string|null} in words for the agent; null: it may
 */
export function fileProblem(path, guarded, real = null, linux = false) {
  if (linux) return linuxFileProblem(path, guarded, real);
  if (!/^[a-z]:[\\/](?![\\/])/i.test(path))
    return "Only files on this computer can be used, by a path such as C:\\Users\\me\\a.png.";
  const names = path.slice(3).split(/[\\/]+/);
  if (names.some((name) => name === ".." || /[:*?"<>|\0-\x1f]/.test(name)))
    return "Give the file's whole path as it is, with no .. or signs a name can't have in it.";
  if (real === null && names.some((name) => /~\d+(\.|$)/.test(name.replace(/[. ]+$/, ""))))
    return "There's no such file, or its shortened name can't be told: give its whole path, with no ~1 in it.";
  const inside = [path, real ?? path].some((each) => {
    const parts = partsOf(each);
    return guarded.some((folder) => {
      const own = partsOf(folder);
      return own.length > 0 && own.every((part, i) => part === parts[i]);
    });
  });
  return inside ? OWN_FILE : null;
}

/**
 * fileProblem on Linux, where a path starts at / and a name may have any sign
 * in it but that. What's no file of a disk is refused as well: a running
 * program's memory and the browser's own secrets with it (/proc), devices
 * (/dev, /sys), and the folders in /run/user where the desktop shows other
 * computers' files. (Disks plugged in are in /run/media, which may be had.)
 *
 * Names are compared whatever their case: most disks tell a from A, but not
 * all, and nobody has a folder beside the browser's that differs by that alone.
 *
 * @param {string} path
 * @param {string[]} guarded
 * @param {string|null} real
 * @returns {string|null}
 */
function linuxFileProblem(path, guarded, real) {
  if (!/^\/(?!\/)/.test(path)) return "Only files on this computer can be used, by a path such as /home/me/a.png.";
  if (path.split("/").includes("..") || /[\0-\x1f]/.test(path))
    return "Give the file's whole path as it is, with no .. or signs a name can't have in it.";
  const partsOfIt = (/** @type {string} */ each) =>
    each
      .toLowerCase()
      .split("/")
      .filter((part) => part && part !== ".");
  const ways = [path, real ?? path].map(partsOfIt);
  const within = (/** @type {string} */ folder) => {
    const own = partsOfIt(folder);
    return own.length > 0 && ways.some((parts) => own.every((part, i) => part === parts[i]));
  };
  if (guarded.some(within)) return OWN_FILE;
  const systems = ways.some(
    ([top, next]) => ["proc", "sys", "dev"].includes(top) || (top === "run" && next !== "media"),
  );
  return systems
    ? "Only ordinary files can be used, not what the system shows as files (/proc, /sys, /dev, /run)."
    : null;
}

/**
 * The settings an agent with full access changes by itself: how the browser
 * looks and is laid out, nothing that guards the user. (A name that ends in a
 * dot: all of them that start so.)
 */
const FREE_SETTINGS = [
  "theme",
  "accent",
  "bookmarksBar",
  "downloadsPinned",
  "scrollableTabs",
  "volumeStep",
  "volumeKey",
  "openedTabs",
  "peekInSplit",
  "screenshotButton",
  "mediaControls",
  "videoInPaneInSplits",
  "restTabs",
  "keepAsleep",
  "hibernateAfter",
  "sleepAfter",
  "addressCompletion",
  "spellcheck",
  "newtab.",
  "sidebar.",
  "gaming.",
];

/**
 * Those it changes only once the user's said yes, each with its name in
 * Settings (a message's id): they guard the user, or say who's asked what
 * they look for.
 *
 * @type {Record<string, string>}
 */
export const ASKED_SETTINGS = {
  searchEngine: "settings-engine-name",
  searchSuggestions: "settings-suggestions-name",
  shieldsEnabled: "settings-shields-name",
  httpsOnly: "settings-https-only-name",
  secureDns: "settings-dns",
  dnsStrict: "settings-dns-strict-name",
  fingerprinting: "settings-fingerprinting-name",
  protectedContent: "settings-drm-name",
  googleSafeBrowsing: "settings-google-safe-browsing-name",
  adblockAutoUpdate: "settings-adblock-auto-name",
  updateCheckOnLaunch: "settings-update-on-launch-name",
  downloadsAsk: "settings-downloads-ask-name",
  externalLinks: "settings-external-links-name",
  startup: "settings-startup",
  "tracking.enabled": "settings-tracking-on-name",
  "tracking.blockTrackers": "settings-tracking-trackers-name",
  "tracking.stripParams": "settings-tracking-params-name",
  "tracking.hideSearchQueries": "settings-tracking-search-name",
  "tracking.askNotToTrack": "settings-tracking-ask-name",
  "tracking.webrtc": "settings-tracking-webrtc-name",
  "tracking.hideReferrer": "settings-tracking-referrer-name",
};

/**
 * Whether an agent with full access may change a setting: "free" (by itself),
 * "ask" (once the user's said yes), or null: never, or there's no such one.
 *
 * @param {string} key as Settings.sys.mjs has it ("theme", "sidebar.width")
 * @returns {"free"|"ask"|null}
 */
export function settingAccess(key) {
  if (Object.hasOwn(ASKED_SETTINGS, key)) return "ask";
  const free = FREE_SETTINGS.some((name) =>
    name.endsWith(".") ? key.startsWith(name) && key.length > name.length : key === name,
  );
  return free ? "free" : null;
}

/** The settings an agent may change, for it to read: those by themselves, and those asked about. */
export const settingNames = () => ({
  free: FREE_SETTINGS.map((name) => (name.endsWith(".") ? `${name}*` : name)),
  asked: Object.keys(ASKED_SETTINGS),
});

/**
 * The browser's commands (core/commands.sys.mjs) an agent with full access may
 * use. Not those that have to do with passwords, cards, private tabs, what's
 * kept of the user, or who's asked for addresses; nor quitting.
 */
export const AGENT_COMMANDS = [
  "new-window",
  "reopen-closed-tab",
  "next-tab",
  "previous-tab",
  "next-workspace",
  "previous-workspace",
  "history",
  "downloads",
  "bookmarks",
  "extensions",
  "settings",
  "toggle-sidebar",
  "toggle-bookmarks-bar",
  "split-right",
  "split-down",
  "close-pane",
  "equalize-panes",
  "focus-left",
  "focus-right",
  "focus-up",
  "focus-down",
  "toggle-pane-bar",
  "sandbox-tab",
  "sandbox-beside",
  "toggle-gaming-mode",
  "reader-view",
  "translate-page",
  "view-source",
  "video-in-pane",
  "task-manager",
  "print",
];
