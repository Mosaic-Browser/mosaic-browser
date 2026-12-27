// @ts-check
/**
 * @file
 * Every action the browser can perform, with its keyboard shortcuts. The
 * command palette lists these and the key handler matches against them.
 * Each one's `title` is its message's (`titleId`, with `titleArgs`), in the
 * language the interface is in as it's read.
 */

const process = Object.freeze({ platform: Services.appinfo.OS === "Darwin" ? "darwin" : "win32" });
const NOT_ON_MAC = new Set(["toggle-gaming-mode"]); // (what they do is asked of Windows, or of Linux: Gaming.sys.mjs)
const { L10n } = ChromeUtils.importESModule("chrome://mosaic/content/modules/L10n.sys.mjs");

/**
 * A command. (`keys`, the shortcuts it has now, is the user's if they've
 * changed them.)
 *
 * @typedef {object} Command
 * @property {string} id
 * @property {string} titleId its message's
 * @property {Record<string, *>} [titleArgs] what that needs
 * @property {string} [title] in the interface's language
 * @property {string[]} keys "Ctrl+Shift+T"...
 * @property {string[]} [defaultKeys] its own
 * @property {string[]} [windowsKeys] on macOS, its own as Windows has them
 * @property {boolean} [repeats] done again and again as its keys are held
 */

/** @type {Command[]} */
const EVERY_COMMAND = [
  { id: "new-tab", titleId: "menus-command-new-tab", keys: ["Ctrl+T"] },
  { id: "new-private-tab", titleId: "menus-command-new-private-tab", keys: [] },
  { id: "new-sandbox-tab", titleId: "menus-command-new-sandbox-tab", keys: [] },
  { id: "new-window", titleId: "menus-command-new-window", keys: ["Ctrl+N"] },
  { id: "close-tab", titleId: "menus-command-close-tab", keys: ["Ctrl+W", "Ctrl+F4"] },
  { id: "close-all-tabs", titleId: "menus-command-close-all-tabs", keys: [] },
  { id: "reopen-closed-tab", titleId: "menus-command-reopen-closed-tab", keys: ["Ctrl+Shift+T"] },
  { id: "recently-closed", titleId: "menus-command-recently-closed", keys: [] },
  { id: "save-session", titleId: "menus-command-save-session", keys: [] },
  { id: "sessions", titleId: "menus-command-sessions", keys: [] },
  { id: "new-workspace", titleId: "menus-command-new-workspace", keys: [] },
  { id: "next-workspace", titleId: "menus-command-next-workspace", keys: [] },
  { id: "previous-workspace", titleId: "menus-command-previous-workspace", keys: [] },
  { id: "rename-workspace", titleId: "menus-command-rename-workspace", keys: [] },
  { id: "delete-workspace", titleId: "menus-command-delete-workspace", keys: [] },
  { id: "next-tab", titleId: "menus-command-next-tab", keys: ["Ctrl+Tab", "Ctrl+PageDown"], repeats: true },
  { id: "previous-tab", titleId: "menus-command-previous-tab", keys: ["Ctrl+Shift+Tab", "Ctrl+PageUp"], repeats: true },
  ...Array.from({ length: 8 }, (_, i) => ({
    id: `select-tab-${i + 1}`,
    titleId: "menus-command-select-tab",
    titleArgs: { number: i + 1 },
    keys: [`Ctrl+${i + 1}`],
  })),
  { id: "select-last-tab", titleId: "menus-command-select-last-tab", keys: ["Ctrl+9"] },
  { id: "focus-address", titleId: "menus-command-focus-address", keys: ["Ctrl+L", "Alt+D", "F6"] },
  { id: "command-palette", titleId: "menus-command-command-palette", keys: ["Ctrl+K", "Ctrl+Shift+P"] },
  { id: "back", titleId: "menus-command-back", keys: ["Alt+Left"], repeats: true },
  { id: "forward", titleId: "menus-command-forward", keys: ["Alt+Right"], repeats: true },
  { id: "reload", titleId: "menus-command-reload", keys: ["F5", "Ctrl+R"] },
  { id: "hard-reload", titleId: "menus-command-hard-reload", keys: ["Ctrl+F5", "Ctrl+Shift+R", "Shift+F5"] },
  { id: "stop", titleId: "menus-command-stop", keys: [] },
  { id: "find", titleId: "menus-command-find", keys: ["Ctrl+F"] },
  { id: "find-next", titleId: "menus-command-find-next", keys: ["F3", "Ctrl+G"], repeats: true },
  { id: "find-previous", titleId: "menus-command-find-previous", keys: ["Shift+F3", "Ctrl+Shift+G"], repeats: true },
  { id: "find-in-tabs", titleId: "menus-command-find-in-tabs", keys: ["Ctrl+Shift+F"] },
  { id: "find-in-tabs-next", titleId: "menus-command-find-in-tabs-next", keys: ["F4"], repeats: true },
  { id: "find-in-tabs-previous", titleId: "menus-command-find-in-tabs-previous", keys: ["Shift+F4"], repeats: true },
  {
    id: "zoom-in",
    titleId: "menus-command-zoom-in",
    keys: ["Ctrl+=", "Ctrl+Shift+=", "Ctrl+NumpadAdd"],
    repeats: true,
  },
  { id: "zoom-out", titleId: "menus-command-zoom-out", keys: ["Ctrl+-", "Ctrl+NumpadSubtract"], repeats: true },
  { id: "zoom-reset", titleId: "menus-command-zoom-reset", keys: ["Ctrl+0", "Ctrl+Numpad0"] },
  { id: "history", titleId: "menus-command-history", keys: ["Ctrl+H"] },
  { id: "downloads", titleId: "menus-command-downloads", keys: ["Ctrl+J"] },
  { id: "toggle-sidebar", titleId: "menus-command-toggle-sidebar", keys: ["Ctrl+B"] },
  { id: "bookmark-page", titleId: "menus-command-bookmark-page", keys: ["Ctrl+D"] },
  { id: "bookmarks", titleId: "menus-command-bookmarks", keys: ["Ctrl+Shift+O"] },
  { id: "toggle-bookmarks-bar", titleId: "menus-command-toggle-bookmarks-bar", keys: [] },
  { id: "extensions", titleId: "menus-command-extensions", keys: ["Ctrl+Shift+A"] },
  { id: "passwords", titleId: "menus-command-passwords", keys: [] },
  { id: "addresses", titleId: "menus-command-addresses", keys: [] },
  { id: "payment-methods", titleId: "menus-command-payment-methods", keys: [] },
  { id: "import", titleId: "menus-command-import", keys: [] },
  { id: "welcome", titleId: "menus-command-welcome", keys: [] },
  { id: "toggle-downloads-button", titleId: "menus-command-toggle-downloads-button", keys: [] },
  { id: "toggle-gaming-mode", titleId: "menus-command-toggle-gaming-mode", keys: [] },
  { id: "toggle-agents-paused", titleId: "menus-command-toggle-agents-paused", keys: [] },
  { id: "settings", titleId: "menus-command-settings", keys: ["Ctrl+,"] },
  { id: "focus-prompt", titleId: "menus-command-focus-prompt", keys: ["Alt+Shift+A"] },
  { id: "clear-browsing-data", titleId: "menus-command-clear-browsing-data", keys: ["Ctrl+Shift+Delete"] },
  { id: "split-right", titleId: "menus-command-split-right", keys: ["Ctrl+\\"] },
  { id: "split-down", titleId: "menus-command-split-down", keys: ["Ctrl+Shift+\\"] },
  { id: "snap-layouts", titleId: "menus-command-snap-layouts", keys: [] },
  { id: "close-pane", titleId: "menus-command-close-pane", keys: ["Ctrl+Shift+W"] },
  { id: "sandbox-tab", titleId: "menus-command-sandbox-tab", keys: [] },
  { id: "private-tab", titleId: "menus-command-private-tab", keys: [] },
  { id: "sandbox-beside", titleId: "menus-command-sandbox-beside", keys: [] },
  { id: "private-beside", titleId: "menus-command-private-beside", keys: [] },
  { id: "keep-sandbox", titleId: "menus-command-keep-sandbox", keys: [] },
  { id: "rename-kept-sandbox", titleId: "menus-command-rename-kept-sandbox", keys: [] },
  { id: "delete-kept-sandbox", titleId: "menus-command-delete-kept-sandbox", keys: [] },
  { id: "new-private-window", titleId: "menus-command-new-private-window", keys: ["Ctrl+Shift+N"] },
  { id: "new-sandbox-window", titleId: "menus-command-new-sandbox-window", keys: [] },
  { id: "toggle-pane-bar", titleId: "menus-command-toggle-pane-bar", keys: ["Ctrl+Shift+B"] },
  { id: "toggle-scrollable-tabs", titleId: "menus-command-toggle-scrollable-tabs", keys: [] },
  { id: "toggle-search-suggestions", titleId: "menus-command-toggle-search-suggestions", keys: [] },
  { id: "dns-cloudflare-security", titleId: "menus-command-dns-cloudflare-security", keys: [] },
  { id: "dns-cloudflare-family", titleId: "menus-command-dns-cloudflare-family", keys: [] },
  { id: "dns-adguard", titleId: "menus-command-dns-adguard", keys: [] },
  { id: "dns-quad9", titleId: "menus-command-dns-quad9", keys: [] },
  { id: "dns-cloudflare", titleId: "menus-command-dns-cloudflare", keys: [] },
  { id: "dns-google", titleId: "menus-command-dns-google", keys: [] },
  { id: "dns-off", titleId: "menus-command-dns-off", keys: [] },
  { id: "toggle-rest-tabs", titleId: "menus-command-toggle-rest-tabs", keys: [] },
  { id: "equalize-panes", titleId: "menus-command-equalize-panes", keys: [] },
  { id: "focus-left", titleId: "menus-command-focus-left", keys: ["Ctrl+Alt+Left"] },
  { id: "focus-right", titleId: "menus-command-focus-right", keys: ["Ctrl+Alt+Right"] },
  { id: "focus-up", titleId: "menus-command-focus-up", keys: ["Ctrl+Alt+Up"] },
  { id: "focus-down", titleId: "menus-command-focus-down", keys: ["Ctrl+Alt+Down"] },
  { id: "devtools", titleId: "menus-command-devtools", keys: ["F12", "Ctrl+Shift+I"] },
  { id: "screenshot", titleId: "menus-command-screenshot", keys: ["Ctrl+Shift+S"] },
  { id: "reader-view", titleId: "menus-command-reader-view", keys: ["F9"] },
  { id: "translate-page", titleId: "menus-command-translate-page", keys: [] },
  { id: "view-source", titleId: "menus-command-view-source", keys: ["Ctrl+U"] },
  { id: "task-manager", titleId: "menus-command-task-manager", keys: [] },
  { id: "block-element", titleId: "menus-command-block-element", keys: [] },
  { id: "video-in-pane", titleId: "menus-command-video-in-pane", keys: [] },
  { id: "export-bookmarks", titleId: "menus-command-export-bookmarks", keys: [] },
  { id: "import-bookmarks-file", titleId: "menus-command-import-bookmarks-file", keys: [] },
  { id: "print", titleId: "menus-command-print", keys: ["Ctrl+P"] },
  { id: "quit", titleId: "menus-command-quit", keys: ["Ctrl+Shift+Q"] },
];
// Those there are here.
const COMMANDS = EVERY_COMMAND.filter((c) => Services.appinfo.OS !== "Darwin" || !NOT_ON_MAC.has(c.id));
for (const c of COMMANDS)
  Object.defineProperty(c, "title", { get: () => L10n.t(c.titleId, c.titleArgs), enumerable: true });

// On macOS every Ctrl shortcut is a Cmd one, with no Ctrl left over. Cmd+Tab
// is macOS's app switcher, so tabs switch with Cmd+Shift+] / [ (as in Safari
// and Chrome), and the Mac's own keys for back, forward and devtools are added.
const MAC = process.platform === "darwin";
/** @type {Record<string, string[]>} */
const MAC_EXTRA = {
  "next-tab": ["Cmd+Shift+]"],
  "previous-tab": ["Cmd+Shift+["],
  back: ["Cmd+["],
  forward: ["Cmd+]"],
  devtools: ["Cmd+Alt+I"],
  reload: ["Cmd+R"],
  "find-next": ["Cmd+G"],
  "find-previous": ["Cmd+Shift+G"],
};
if (MAC) {
  for (const c of COMMANDS) {
    const own = c.keys.map((k) => k.replace(/^Ctrl\+/, "Cmd+")).filter((k) => !/^Cmd\+(Shift\+)?Tab$/.test(k));
    c.windowsKeys = c.keys;
    c.keys = [...new Set([...(MAC_EXTRA[c.id] ?? []), ...own])];
  }
}

// Shortcuts the user's changed (Settings, Keyboard shortcuts; kept by
// modules/Settings.sys.mjs): each command's keys, in place of its own
// (`defaultKeys`), which every other keeps. `custom`: { [id]: [combo, ...] }.
for (const c of COMMANDS) c.defaultKeys = [...c.keys];
/**
 * The shortcuts the user's changed, put in place: each command named in
 * `custom` ({ [id]: [combo, ...] }) has those keys (those that can be
 * shortcuts: whyNot) in place of its own; every other has its own
 * (`defaultKeys`), again if it had been changed.
 *
 * @param {Record<string, string[]>} [custom={}]
 */
function setCustomKeys(custom = {}) {
  for (const c of COMMANDS) {
    const own = Array.isArray(custom?.[c.id]) ? custom[c.id].filter((k) => typeof k === "string" && !whyNot(k)) : null;
    c.keys = own ?? [...c.defaultKeys];
  }
}

// The keys a shortcut can have, as they're written ("Ctrl+Shift+K"), and
// those it can't, with why. Ctrl or Alt with any of them, or an F key
// alone; not what text fields and Windows use themselves.
const KEYS = new Set([
  ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789",
  ...Array.from({ length: 24 }, (_, i) => `F${i + 1}`),
  "Left",
  "Right",
  "Up",
  "Down",
  "Home",
  "End",
  "PageUp",
  "PageDown",
  "Insert",
  "Delete",
  "Backspace",
  "Enter",
  "Space",
  "Tab",
  "\\",
  "=",
  "-",
  ",",
  ".",
  "/",
  ";",
  "'",
  "`",
  "[",
  "]",
  "NumpadAdd",
  "NumpadSubtract",
  "Numpad0",
]);
const MODIFIERS = ["Ctrl", "Alt", "Shift"];
// (What each is for, as its message says.)
/** @type {Record<string, string>} */
const TAKEN = {
  "Ctrl+A": "menus-shortcut-taken-select-all",
  "Ctrl+C": "menus-shortcut-taken-copy",
  "Ctrl+V": "menus-shortcut-taken-paste",
  "Ctrl+X": "menus-shortcut-taken-cut",
  "Ctrl+Z": "menus-shortcut-taken-undo",
  "Ctrl+Y": "menus-shortcut-taken-redo",
  "Ctrl+Shift+Z": "menus-shortcut-taken-redo",
  "Ctrl+Shift+V": "menus-shortcut-taken-paste-plain",
  "Ctrl+Backspace": "menus-shortcut-taken-delete-word",
  "Ctrl+Delete": "menus-shortcut-taken-delete-word",
  "Ctrl+Left": "menus-shortcut-taken-move-words",
  "Ctrl+Right": "menus-shortcut-taken-move-words",
  "Ctrl+Shift+Left": "menus-shortcut-taken-select-words",
  "Ctrl+Shift+Right": "menus-shortcut-taken-select-words",
  "Ctrl+Home": "menus-shortcut-taken-start",
  "Ctrl+End": "menus-shortcut-taken-end",
  "Ctrl+Shift+Home": "menus-shortcut-taken-select-start",
  "Ctrl+Shift+End": "menus-shortcut-taken-select-end",
  "Alt+F4": "menus-shortcut-taken-close-window",
  "Alt+Tab": "menus-shortcut-taken-switch-apps",
  "Alt+Space": "menus-shortcut-taken-window-menu",
  "Ctrl+Alt+Delete": "menus-shortcut-taken-windows",
  "Ctrl+Shift+Escape": "menus-shortcut-taken-task-manager",
};
// (Task Manager's are Windows' alone.)
if (Services.appinfo.OS !== "WINNT") delete TAKEN["Ctrl+Shift+Escape"];
// The keys whose names are said in the interface's language (the rest, as
// they're written: letters, digits, F keys, signs).
/** @type {Record<string, string>} */
const KEY_NAMES = {
  Ctrl: "menus-key-ctrl",
  Alt: "menus-key-alt",
  Shift: "menus-key-shift",
  Left: "menus-key-left",
  Right: "menus-key-right",
  Up: "menus-key-up",
  Down: "menus-key-down",
  Home: "menus-key-home",
  End: "menus-key-end",
  PageUp: "menus-key-page-up",
  PageDown: "menus-key-page-down",
  Insert: "menus-key-insert",
  Delete: "menus-key-delete",
  Backspace: "menus-key-backspace",
  Enter: "menus-key-enter",
  Space: "menus-key-space",
  Tab: "menus-key-tab",
  Esc: "menus-key-esc",
  NumpadAdd: "menus-key-numpad-add",
  NumpadSubtract: "menus-key-numpad-subtract",
  Numpad0: "menus-key-numpad-0",
};

/**
 * `combo` ("Ctrl+Shift+T") as its modifiers and key: { parts, key }.
 *
 * @param {string} combo
 * @returns {{ parts: string[], key: string }}
 */
function partsOf(combo) {
  const parts = String(combo ?? "").split("+");
  let key = parts.pop();
  if (key === "" && parts.at(-1) === "") {
    parts.pop();
    key = "+";
  }
  return { parts, key };
}

/**
 * Why `combo` can't be a shortcut; null if it can.
 *
 * @param {string} combo
 * @returns {string|null} in the interface's language
 */
function whyNot(combo) {
  const { parts, key } = partsOf(combo);
  if (!KEYS.has(key)) return L10n.t("menus-shortcut-bad-key");
  if (parts.some((m) => !MODIFIERS.includes(m)) || new Set(parts).size !== parts.length)
    return L10n.t("menus-shortcut-not-one");
  const ordered = MODIFIERS.filter((m) => parts.includes(m));
  if (ordered.join("+") !== parts.join("+")) return L10n.t("menus-shortcut-not-one");
  if (!parts.includes("Ctrl") && !parts.includes("Alt") && !/^F\d+$/.test(key))
    return L10n.t("menus-shortcut-needs-modifier");
  if (TAKEN[combo]) return L10n.t(TAKEN[combo], { keys: keyNames(combo) });
  return null;
}

/**
 * A shortcut with its keys named in the interface's language ("Strg+T" in
 * German); a hint that isn't one (a word, a username), as it is.
 *
 * @param {string} combo
 * @returns {string}
 */
function keyNames(combo) {
  const { parts, key } = partsOf(combo);
  if (parts.some((m) => !MODIFIERS.includes(m)) || (!parts.length && !KEY_NAMES[key])) return combo;
  return [...parts, key].map((part) => (KEY_NAMES[part] ? L10n.t(KEY_NAMES[part]) : part)).join("+");
}

// A shortcut as it's shown: its keys named in the interface's language
// (keyNames); on macOS with the Mac's symbols.
// A hint written with Windows' keys (data-keys in the UI, menu hints) shows
// the command's first Mac key instead, or else the same keys with Cmd for Ctrl.
/** @type {Record<string, string>} */
const MAC_EDITING = { "Ctrl+Y": "Cmd+Shift+Z" }; // Redo
/**
 * A hint written with a command's own keys (a tooltip's, a menu item's)
 * shows the keys it has now, if the user's changed them (none: no hint).
 *
 * @param {string} keys a shortcut as written, with Windows' keys ("Ctrl+T")
 * @returns {string} as it's shown; "": no hint
 */
function keyLabel(keys) {
  if (keys) {
    const command = COMMANDS.find((c) => (c.windowsKeys ?? c.defaultKeys).includes(keys));
    if (command && command.keys.join() !== command.defaultKeys.join()) keys = command.keys[0] ?? "";
  }
  if (!keys) return keys;
  if (!MAC) return keyNames(keys);
  const command = COMMANDS.find((c) => c.windowsKeys?.includes(keys));
  return (command?.keys[0] ?? MAC_EDITING[keys] ?? keys)
    .replace(/Ctrl\+/g, "⌘")
    .replace(/Alt\+/g, "⌥")
    .replace(/Shift\+/g, "⇧")
    .replace(/Cmd\+/g, "⌘");
}

export { COMMANDS, keyLabel, MAC, setCustomKeys, whyNot };
