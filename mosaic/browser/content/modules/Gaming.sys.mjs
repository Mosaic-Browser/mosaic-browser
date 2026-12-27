// @ts-check
/**
 * @file
 * Gaming mode: while a game runs, the browser makes way for it.
 *
 * It turns on by itself once a program other than the browser has filled
 * its screen in front for a moment (a game, full screen or borderless;
 * Settings > Gaming mode, "Turn on for full-screen games"), and stays on while that
 * program runs, till it's been out of the front for SESSION_IDLE; or by
 * hand, till it's turned off by hand. Turned off while a game runs, it
 * stays off for that game; a program can be left out for good. A program
 * can also be listed as a game (Settings > Gaming mode, "Programs it always
 * turns on for"): it's on the moment that one's in front, in a window too,
 * whether or not it turns on for full-screen programs. Both lists are of
 * programs' file names (cs2.exe), added there by hand or by picking the
 * file.
 *
 * While it's on, and the browser isn't in front (the game is, say), the
 * browser yields, as Settings > Gaming mode has it:
 *  - the processor: its processes at a lower priority, in Windows'
 *    efficiency mode, and, if asked, capped at a share of the processor
 *    in all (gaming.worker.js); a page that's heard (playing sound, or in
 *    a call) keeps more than the others, so its sound isn't broken up.
 *    Pages go to the lowest priority, which with efficiency mode is what
 *    Task Manager shows as "Efficiency mode"; the browser's own processes
 *    a step above it, or to the lowest too if asked ("Efficiency mode":
 *    the whole browser, always or while no page is heard);
 *  - memory: over a limit, tabs out of sight rest, the longest out of
 *    sight first: they hibernate, then sleep (window/resting.mjs); or, if
 *    asked ("Hard memory limit"), Windows holds the browser's memory in RAM
 *    to the limit whatever its tabs do, each process to its share, the rest
 *    of what it holds moved out of RAM (ramShares; gaming.worker.js);
 *  - the graphics card: the browser's work on it at a lower priority, and
 *    its pages drawn at most so many times a second (layout.frame_rate, on
 *    Firefox's default branch: never kept in the profile); over a limit of
 *    graphics memory, tabs out of sight sleep, which lets go of theirs;
 *  - the network: downloads kept under a speed, and what pages upload under
 *    another.
 * Each limit's off as it starts; the yielding is on, and pages drawn at
 * most 60 times a second.
 * In the browser, everything's as usual, so it's quick to use mid-game: a
 * window says so the moment it comes to the front (look).
 * A browser with no window on a screen (headless: the checks') never turns
 * on by itself, whatever's on the screen it runs beside.
 * Tabs never rest if they're showing, playing sound, pinned, in a call or
 * holding unsaved work.
 *
 * On Linux, what's asked of Windows here is asked of GamingLinux.sys.mjs,
 * whose header has what differs: a game is known by how it was started, not
 * by its window, and is taken to be in front whenever the browser isn't; the
 * processor's share and the limits are the whole browser's, not each
 * process's; and its work on the graphics card has no priority to lower.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   Settings: typeof import("chrome://mosaic/content/modules/Settings.sys.mjs").Settings,
 *   GamingLinux: typeof import("chrome://mosaic/content/modules/GamingLinux.sys.mjs").GamingLinux,
 *   nameOf: typeof import("chrome://mosaic/content/modules/GamingLinux.sys.mjs").nameOf,
 *   Downloads: *,
 *   setInterval: typeof setInterval,
 *   setTimeout: typeof setTimeout,
 *   clearInterval: typeof clearInterval,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  Settings: "chrome://mosaic/content/modules/Settings.sys.mjs",
  GamingLinux: "chrome://mosaic/content/modules/GamingLinux.sys.mjs",
  nameOf: "chrome://mosaic/content/modules/GamingLinux.sys.mjs",
  Downloads: "resource://gre/modules/Downloads.sys.mjs",
  setInterval: "resource://gre/modules/Timer.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearInterval: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const LINUX = Services.appinfo.OS === "Linux";
const AVAILABLE = LINUX || Services.appinfo.OS === "WINNT";
const SETTING = "gaming";
/**
 * Gaming mode's settings (DEFAULTS says what each is).
 *
 * @typedef {{ auto: boolean, yieldCpu: boolean, efficiency: number, cpuLimit:
 *   number, ramLimit: number, ramHard: boolean, yieldGpu: boolean, vramLimit:
 *   number, frameRate: number, downLimit: number, upLimit: number, button:
 *   boolean, games: string[], left: string[] }} GamingSettings
 */
/**
 * Each limit 0 for none.
 *
 * @type {GamingSettings}
 */
const DEFAULTS = {
  auto: true, // on by itself, while a program fills the screen in front
  yieldCpu: true,
  efficiency: 0, // what's at the lowest priority, in efficiency mode (Task Manager's "Efficiency mode"): 0, pages; 1, the whole browser while no page's heard; 2, the whole browser
  cpuLimit: 0, // % of the whole processor, every core
  ramLimit: 0, // GB
  ramHard: false, // held to it by Windows, whatever its tabs do (not only by resting tabs out of sight)
  yieldGpu: true,
  vramLimit: 0, // GB
  frameRate: 60, // a second; 0: as often as the screen
  downLimit: 0, // KB a second
  upLimit: 0, // KB a second
  button: true, // its button in the tab strip, while it's on
  games: [], // programs it always turns on for, in front (their files' names, lower case)
  left: [], // programs it never turns on for (the same)
};
const LISTS = ["games", "left"]; // (a program's in one at most)
const SWITCHES = ["auto", "yieldCpu", "ramHard", "yieldGpu", "button"];
/** @type {Record<string, number[]>} */
const CHOICES = {
  efficiency: [0, 1, 2],
  cpuLimit: [0, 5, 10, 15, 20, 25, 30, 40, 50],
  ramLimit: [0, 1, 2, 3, 4, 6, 8, 12, 16],
  vramLimit: [0, 0.5, 1, 2, 3, 4, 6, 8],
  frameRate: [0, 30, 60, 90, 120],
  downLimit: [0, 512, 1024, 2048, 5120, 10240, 25600, 51200],
  upLimit: [0, 128, 256, 512, 1024, 2048, 5120],
};
const LIST_MAX = 50; // programs in each list
// Windows' own programs whose windows fill the screen (the desktop, Start,
// search, the lock screen): never a game.
const SHELL_PROGRAMS = new Set([
  "explorer.exe",
  "shellexperiencehost.exe",
  "startmenuexperiencehost.exe",
  "searchhost.exe",
  "searchapp.exe",
  "textinputhost.exe",
  "lockapp.exe",
  "logonui.exe",
]);
const POLL = 2000; // ms: the window in front looked at
const LOOK_AGAIN = 250; // ms after a window of ours comes to the front: looked at once more
const ON_AFTER = 3000; // ms a program fills the screen in front before it's on
const SESSION_IDLE = 10 * 60 * 1000; // ms a game's out of the front before it's off
const DOWNLOAD_TICK = 100; // ms: downloads' speed checked, while any's going
const DOWNLOAD_IDLE = 500; // ms: while none is
const NARROWEST = 256 * 1024; // bytes that may come of a download unread, on Linux, at least
const REST_STEP = 2; // tabs put to rest at a time, over a limit
const GB = 1024 * 1024 * 1024;
const RAM_FLOOR = 48 * 1024 * 1024; // of a hard memory limit, what each process has before the rest is shared out
const FRAME_RATE = "layout.frame_rate";
const REQUEST_TOPIC = "http-on-modify-request";
const HEARD_FIRST = 3; // a page that's heard counts this many times over, as the processor's shared out
// The browser's own processes a page's sound goes through (played from the
// browser's, decoded and fetched in these): they count as it does, while
// any page's heard.
const SOUND_PATH = new Set(["main", "utility", "rdd", "socket"]);

const store = () => lazy.Store.instance;

/** @type {ChromeWorker|null} */
let worker = null;
let nextId = 1;
const waiting = new Map();
// The session: on (and why: "auto" for a game, "hand"), for which program
// (and its process), and whether it's making way now (active: on, and the
// browser not in front).
const state = { on: false, why: /** @type {string|null} */ (null), program: "", pid: 0, since: 0, active: false };
let seen = 0; // when the game was last in front
let oursInFront = false; // the browser's the program in front, as last seen
let lookAgain = false; // asked to look while a look was going on
/** @type {{ pid: number, program: string, since: number }|null} */
let candidate = null; // a program filling the screen in front, not yet long
let snoozed = 0; // the game's process it was turned off for (not on again for it)
/** @type {number|null} */
let timer = null;
let ticking = false;
let watchers = 0;
/** @type {{ at: number, cpu: Record<number, number> }|null} */
let last = null; // the last measure (`cpu`: each process's, ms)
/** @type {GamingReadings|null} */
let readings = null;
/** @type {Record<number, number>} */
let caps = {}; // each process's share of the processor last given (hundredths of a percent)
let applied = false; // the worker's made the processes yield
let relieved = new Set(); // "ram", "vram": memory pressure sent, this time it's making way
let rested = 0; // tabs put to rest, this session
let restedTabs = new WeakSet(); // those tabs (each counted once)
let askedToSleep = new WeakSet(); // tabs asked to sleep, this time it's making way (not asked again)
/** @type {number|undefined} */
let frameRateWas; // Firefox's default for layout.frame_rate, while ours is set
const listeners = new Set();
const downloads = {
  on: false,
  timer: /** @type {number|null} */ (null),
  list: /** @type {*} */ (null), // Firefox's list of them all
  last: new Map(),
  budget: 0,
  at: 0,
  paused: new Set(),
  channels: new Set(),
  observer: /** @type {((subject: nsISupports) => void)|null} */ (null),
};
/** @type {{ queue: nsIInputChannelThrottleQueue, observer: (subject: nsISupports) => void, kb: number }|null} */
let uploads = null;

/**
 * The worker asked to do `op` (gaming.worker.js), started the first time; or
 * GamingLinux.
 *
 * @param {"front"|"programs"|"measure"|"apply"|"restore"} op
 * @param {*} [args]
 * @returns {Promise<*>}
 */
function ask(op, args = {}) {
  if (LINUX) return lazy.GamingLinux[op](args);
  if (!worker) {
    worker = new ChromeWorker("chrome://mosaic/content/modules/gaming.worker.js");
    worker.onmessage = (/** @type {MessageEvent} */ { data: { id, result, error } }) => {
      const pending = waiting.get(id);
      waiting.delete(id);
      if (error) pending?.reject(new Error(error));
      else pending?.resolve(result);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      for (const pending of waiting.values()) pending.reject(new Error(event.message));
      waiting.clear();
    };
  }
  const id = nextId++;
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
    worker.postMessage({ id, op, args });
  });
}

/**
 * The browser's program file: its every process's, and another profile's.
 *
 * @returns {string}
 */
const exe = () => Services.dirsvc.get("XREExeF", Ci.nsIFile).path;

/**
 * A program's file name as the lists keep it, from what was typed or picked
 * (`program`: a name, cs2 or CS2.exe, or a whole path): its file's name
 * alone, in lower case, with .exe if it has no ending of its own (a
 * program's file may end otherwise: saver.scr). On Linux with no .exe, a
 * Windows game's neither: cs2 is the same game there. '' if it's no file's name.
 *
 * @param {*} program
 * @returns {string}
 */
function programName(program) {
  const typed = String(program ?? "")
    .trim()
    .replace(/^"+|"+$/g, "");
  let name = typed.split(/[\\/]/).pop().trim().toLowerCase();
  if (!name || name === ".exe" || /[<>:"|?*\u0000-\u001f]/.test(name)) return "";
  if (LINUX) name = lazy.nameOf(name);
  else if (!name.includes(".")) name += ".exe";
  return name.length < 260 ? name : "";
}

/**
 * Whether the window in front (`win`, the worker's; null: none) is a game's,
 * by the settings `s`: a listed game's, in a window too; or, if it turns
 * on for them, any program's that fills its screen. Never the browser's,
 * one of Windows' own, or a program left out.
 *
 * @param {GamingSettings} s the settings
 * @param {{ program: string, ours: boolean, fullScreen: boolean }|null} win
 * @returns {{ listed: boolean }|null} null: no game
 */
export function gameInFront(s, win) {
  const program = win?.program?.toLowerCase() ?? "";
  if (!win || win.ours || !program || SHELL_PROGRAMS.has(program) || s.left.includes(program)) return null;
  if (s.games.includes(program)) return { listed: true };
  return s.auto && win.fullScreen ? { listed: false } : null;
}

/**
 * Whether it looks for a game by itself: it turns on for full-screen
 * programs, or has games listed; never with no window on a screen.
 *
 * @param {GamingSettings} s the settings
 * @returns {boolean}
 */
const detects = (s) => (s.auto || s.games.length > 0) && Gaming.onScreen();

/** Whoever listens told: it's turned on or off, or made way or stopped, or its readings changed. */
function changed() {
  for (const listener of listeners) {
    try {
      listener();
    } catch (error) {
      console.error("Mosaic Browser: gaming mode", error);
    }
  }
}

/** The settings page told what's changed (whether it's on). */
function settingsChanged() {
  lazy.Settings.notify();
}

/**
 * The window in front looked at, every POLL, while there's reason to: it
 * looks for a game by itself (detects), it's on, or its readings are
 * shown.
 */
function schedule() {
  const need = detects(Gaming.settings()) || state.on || watchers > 0;
  if (need && !timer) {
    timer = lazy.setInterval(tick, POLL);
    tick();
  } else if (!need && timer) {
    lazy.clearInterval(timer);
    timer = null;
  }
}

/**
 * One look: whether a game has come or gone, whether the browser's in
 * front, and, while it's making way, the processes yielding and the limits
 * kept.
 */
async function tick() {
  if (ticking) {
    lookAgain = true;
    return;
  }
  ticking = true;
  try {
    const s = Gaming.settings();
    if (detects(s) || state.on) {
      const game = state.why === "auto" ? state.pid : 0;
      const front = await ask("front", { exe: exe(), game, games: s.games });
      // (No window in front, for a moment, as windows change places: as it was.)
      if (front.window) oursInFront = front.window.ours;
      if (detects(s)) detect(s, front);
      // (Only the game that was asked about: one it's come on for just now
      // wasn't, and that it isn't running is no answer.)
      const asked = state.on && state.why === "auto" && state.pid === game;
      if (asked && (!front.gameRunning || Date.now() - seen > SESSION_IDLE)) stop();
    }
    const active = state.on && !oursInFront;
    if (active !== state.active) {
      state.active = active;
      if (!active) quiet();
      await enforce();
      changed();
      settingsChanged();
    }
    if (state.active || watchers > 0) await measure(s);
  } catch (error) {
    console.error("Mosaic Browser: gaming mode", error);
  } finally {
    ticking = false;
    if (lookAgain) {
      lookAgain = false;
      tick();
    }
  }
}

/** No longer making way: what's kept of it while it is, let go. */
function quiet() {
  relieved = new Set();
  askedToSleep = new WeakSet();
  caps = {};
  if (!watchers) readings = null; // (no longer measured: none stale left for later)
}

/**
 * Whether a game's in front (`front`, the worker's; gameInFront): on at
 * once for a listed game, and for another program once it's filled the
 * screen for ON_AFTER (unless it was turned off for that game); while it's on for a game, when that was last in
 * front (full screen or not).
 *
 * @param {GamingSettings} s the settings
 * @param {{ window: { pid: number, program: string, ours: boolean,
 *   fullScreen: boolean }|null }} front
 */
function detect(s, front) {
  const win = front.window;
  if (win && state.on && state.why === "auto" && win.pid === state.pid) seen = Date.now(); // (in a window too)
  const game = gameInFront(s, win);
  if (!game) {
    candidate = null;
    return;
  }
  const now = Date.now();
  if (state.on) return; // (on for it, for another, or by hand)
  if (snoozed && snoozed !== win.pid) snoozed = 0;
  if (candidate?.pid !== win.pid) candidate = { pid: win.pid, program: win.program, since: now };
  if (!snoozed && (game.listed || now - candidate.since >= ON_AFTER)) start("auto", win.program, win.pid);
}

/**
 * The session begun: on, for `program` (its process `pid`), or by hand.
 *
 * @param {string} why "auto" or "hand"
 * @param {string} [program]
 * @param {number} [pid]
 */
function start(why, program = "", pid = 0) {
  Object.assign(state, { on: true, why, program, pid, since: Date.now() });
  seen = Date.now();
  candidate = null;
  rested = 0;
  restedTabs = new WeakSet();
  changed();
  settingsChanged();
  const looking = Boolean(timer);
  schedule();
  if (looking) tick(); // (making way from now, not from the next look)
}

/** The session over: everything as it was, at once. */
function stop() {
  if (!state.on) return;
  Object.assign(state, { on: false, why: null, program: "", pid: 0, since: 0, active: false });
  quiet();
  enforce().catch((error) => console.error("Mosaic Browser: gaming mode", error));
  changed();
  settingsChanged();
  schedule();
}

/**
 * What's in force brought in line with the settings and whether it's
 * making way: the frame rate, the downloads' and uploads' speeds, and the
 * processes as they were (when it isn't). The processes themselves are made
 * to yield each measure.
 */
async function enforce() {
  const s = Gaming.settings();
  const on = state.active;
  setFrameRate(on && s.frameRate > 0 ? s.frameRate : 0);
  if (on && s.downLimit) startDownloadLimit();
  else stopDownloadLimit();
  if (on && s.upLimit) startUploadLimit(s.upLimit);
  else stopUploadLimit();
  if (!on && applied) {
    applied = false;
    // (With the processes there are now: one started since the last
    // measure began at the main one's lowered priority, the worker's
    // header has why, and is put right with the rest.)
    const info = await ChromeUtils.requestProcInfo().catch(/** @returns {null} */ () => null);
    if (state.active)
      applied = true; // (making way again meanwhile: left as they are, for the next time)
    else await ask("restore", { self: info?.pid ?? 0, pids: info?.children.map((c) => c.pid) ?? [] });
  }
}

/**
 * Pages drawn at most `rate` times a second (Firefox's default for
 * layout.frame_rate, so it's never kept in the profile; one the user's
 * set themselves wins); 0: as before.
 *
 * @param {number} rate
 */
function setFrameRate(rate) {
  const defaults = Services.prefs.getDefaultBranch("");
  if (rate) {
    if (frameRateWas === undefined) frameRateWas = defaults.getIntPref(FRAME_RATE, -1);
    if (defaults.getIntPref(FRAME_RATE, -1) !== rate) defaults.setIntPref(FRAME_RATE, rate);
  } else if (frameRateWas !== undefined) {
    defaults.setIntPref(FRAME_RATE, frameRateWas);
    frameRateWas = undefined;
  }
}

/**
 * The browser's processes measured (the worker's), the readings kept and
 * told; and, while it's making way, the processes yielding (pages that are
 * heard less than the others: each window's gamingHeardPids), each its
 * share of the processor, and tabs put to rest over the memory limits.
 *
 * @param {GamingSettings} s the settings
 */
async function measure(s) {
  const info = await ChromeUtils.requestProcInfo();
  const heard = new Set();
  lazy.Mosaic.forEachShell((shell) => {
    for (const pid of shell.gamingHeardPids?.() ?? []) heard.add(pid);
  });
  const procs = [
    { pid: info.pid, type: "main", heard: false },
    ...info.children.map((c) => ({ pid: c.pid, type: c.type, heard: heard.has(c.pid) })),
  ];
  const pids = procs.map((p) => p.pid);
  const m = await ask("measure", { pids, gpu: watchers > 0 || (state.active && s.vramLimit > 0) });
  const now = Date.now();
  /** @type {Record<number, number>} */
  const use = {};
  if (last) {
    const wall = Math.max(1, now - last.at) * m.cores;
    for (const pid of pids)
      if (m.cpu[pid] !== undefined && last.cpu[pid] !== undefined)
        use[pid] = Math.max(0, (100 * (m.cpu[pid] - last.cpu[pid])) / wall);
  }
  last = { at: now, cpu: m.cpu };
  const ram = Object.values(m.ram).reduce((a, b) => a + b, 0);
  let capped = 0;
  if (state.active) {
    // (Shared out once it's known what each uses: not evenly, the first time.)
    caps = s.cpuLimit && Object.keys(use).length ? shares(s.cpuLimit, procs, use) : {};
    applied = true; // (before it's asked: turned off meanwhile, they're put back after)
    // (A hard memory limit: each its share of it, by what it holds.)
    const holds = s.ramLimit && s.ramHard ? ramShares(s.ramLimit * GB, procs, m.held ?? m.ram) : null;
    ({ capped } = await ask("apply", {
      procs,
      self: info.pid,
      cpu: s.yieldCpu,
      whole: s.efficiency,
      gpu: s.yieldGpu,
      caps: s.cpuLimit ? caps : null,
      ram: holds,
      // (For Linux: the limits as they are, not shared out.)
      cpuLimit: s.cpuLimit,
      ramLimit: s.ramHard ? s.ramLimit * GB : 0,
    }));
    if (state.active) {
      // (Held to it by Windows, no tab need rest for it.)
      if (s.ramLimit && !s.ramHard && ram > s.ramLimit * GB) relieve("ram");
      else if (s.vramLimit && m.vram !== null && m.vram > s.vramLimit * GB) relieve("vram");
    }
  }
  if (!state.active && !watchers) return; // (turned off meanwhile, with no one watching)
  readings = {
    cpu: last && Object.keys(use).length ? Object.values(use).reduce((a, b) => a + b, 0) : null,
    ram,
    gpu: m.gpu,
    vram: m.vram,
    capped,
    rested,
  };
  changed();
}

/**
 * Each process's share of a hard memory limit of `limit` bytes: Windows
 * holds each to its own (gaming.worker.js: holdRam), so the whole is shared
 * out by what each holds (`held`: in RAM or not, so a process held to its
 * share still counts for all it has), a page that's heard counting
 * HEARD_FIRST times over, with the browser's own processes its sound goes
 * through. Each has RAM_FLOOR to begin with (less, if there are too many
 * for the limit), so none is left with nothing to run in.
 *
 * @param {number} limit bytes
 * @param {Array<{ pid: number, type: string, heard: boolean }>} procs
 * @param {Record<number, number>} held pid -> the bytes it holds
 * @returns {Record<number, number>} pid -> its share, bytes
 */
export function ramShares(limit, procs, held) {
  const each = Math.min(RAM_FLOOR, limit / (2 * procs.length));
  const sound = procs.some((p) => p.heard);
  const weights = procs.map(
    ({ pid, type, heard }) =>
      Math.max(1, held[pid] ?? 0) * (heard || (sound && SOUND_PATH.has(type)) ? HEARD_FIRST : 1),
  );
  const sum = weights.reduce((a, b) => a + b, 0);
  const left = limit - each * procs.length;
  return Object.fromEntries(procs.map(({ pid }, i) => [pid, Math.floor(each + (left * weights[i]) / sum)]));
}

/**
 * Each process's share of `percent` of the processor (hundredths of a
 * percent): Windows caps each on its own (gaming.worker.js), so the whole
 * is shared out by how much each used last time, a process at its cap
 * asking for more, and a page that's heard counting HEARD_FIRST times over,
 * with the browser's own processes its sound goes through (SOUND_PATH: its
 * sound isn't broken up for the others). Each has a little, so one that
 * wakes isn't stuck.
 *
 * @param {number} percent
 * @param {Array<{ pid: number, type: string, heard: boolean }>} procs
 * @param {Record<number, number>} use each process's use, % of the processor
 * @returns {Record<number, number>} pid -> its cap
 */
function shares(percent, procs, use) {
  const floor = Math.min(0.5, percent / (4 * procs.length));
  const sound = procs.some((p) => p.heard);
  const weights = procs.map(({ pid, type, heard }) => {
    const u = use[pid] ?? 0;
    const had = (caps[pid] ?? 0) / 100;
    return (
      Math.max(0.05, had && u >= had * 0.85 ? u * 2 : u) * (heard || (sound && SOUND_PATH.has(type)) ? HEARD_FIRST : 1)
    );
  });
  const sum = weights.reduce((a, b) => a + b, 0);
  const left = percent - floor * procs.length;
  return Object.fromEntries(procs.map(({ pid }, i) => [pid, Math.round((floor + (left * weights[i]) / sum) * 100)]));
}

/**
 * Over a memory limit (`kind`: "ram" or "vram"): first, every process asked
 * to let go of what it can (memory pressure); then, each look, tabs out of
 * sight put to rest, the longest out of sight first, a few at a time: for
 * RAM, they hibernate (their memory handed to Windows), then sleep; for the
 * graphics card's, they sleep (a page's drawing, its canvases and WebGL,
 * are only let go of then). Each tab's counted once, however it rests.
 *
 * @param {string} kind
 */
function relieve(kind) {
  if (!relieved.has(kind)) {
    relieved.add(kind);
    Services.obs.notifyObservers(null, "memory-pressure", "heap-minimize");
    return;
  }
  /** @type {{ shell: MosaicShell, tab: MosaicTab }[]} */
  const candidates = [];
  lazy.Mosaic.forEachShell((shell) => {
    for (const tab of shell.tabsToRestForGaming?.() ?? []) candidates.push({ shell, tab });
  });
  candidates.sort((a, b) => a.tab.hiddenAt - b.tab.hiddenAt);
  let done = 0;
  const count = (/** @type {MosaicTab} */ tab) => {
    done++;
    if (restedTabs.has(tab)) return;
    restedTabs.add(tab);
    rested++;
  };
  const hibernated = new Set(); // (this look's: not put to sleep straight after)
  if (kind === "ram") {
    for (const { shell, tab } of candidates) {
      if (done >= REST_STEP) break;
      if (tab.hibernating) continue;
      shell.hibernateTab(tab);
      if (!tab.hibernating) continue;
      hibernated.add(tab);
      count(tab);
    }
  }
  // (A tab's asked to sleep once: one that can't, a page of the browser's
  // own, or doesn't, isn't asked each look in another's place.)
  for (const { shell, tab } of candidates) {
    if (done >= REST_STEP) break;
    if (hibernated.has(tab) || askedToSleep.has(tab) || tab.fallingAsleep || !shell.canSleep(tab)) continue;
    askedToSleep.add(tab);
    shell.sleepTab(tab);
    if (tab.fallingAsleep) count(tab);
  }
}

/**
 * Downloads kept under the speed (gaming.downLimit): every DOWNLOAD_TICK
 * while any's going, what they've had since is counted against what the
 * speed allows; over it, each is paused (its request suspended: the
 * server's held back too) till the speed's caught up. So it's the speed on
 * the whole, in short runs with pauses between, not an even one. A
 * download's request is Firefox's DownloadLegacySaver's (one from a page),
 * or a channel it's opened itself (channelIsForDownload), seen as it's
 * opened.
 */
function startDownloadLimit() {
  if (downloads.on) return;
  downloads.on = true;
  downloads.observer = (subject) => {
    try {
      if (subject.QueryInterface(Ci.nsIHttpChannelInternal).channelIsForDownload)
        downloads.channels.add(subject.QueryInterface(Ci.nsIRequest));
    } catch {}
  };
  Services.obs.addObserver(downloads.observer, REQUEST_TOPIC);
  downloads.at = Date.now();
  downloads.budget = 0;
  downloads.last = new Map();
  const step = async () => {
    const going = await throttleDownloads().catch(() => false);
    if (downloads.on) downloads.timer = lazy.setTimeout(step, going ? DOWNLOAD_TICK : DOWNLOAD_IDLE);
  };
  downloads.timer = lazy.setTimeout(step, DOWNLOAD_TICK);
}

/** Downloads at their usual speed again: each paused one going on. */
function stopDownloadLimit() {
  if (!downloads.on) return;
  downloads.on = false;
  lazy.clearTimeout(downloads.timer);
  downloads.timer = null;
  Services.obs.removeObserver(downloads.observer, REQUEST_TOPIC);
  downloads.observer = null;
  resumeDownloads();
  downloads.channels.clear();
  if (LINUX) lazy.GamingLinux.narrow([], 0); // (as they were)
}

/**
 * How much of download `d` has come, as of now. (Firefox tells of a
 * download's progress every 400 ms at most, keeping what's come since by:
 * with only what it's told, a fast download ran on well past the speed
 * before it was seen to.)
 *
 * @param {*} d Firefox's Download
 * @returns {number} bytes
 */
function downloaded(d) {
  if (!d.currentBytes) return 0; // (begun, or begun again)
  return Math.max(d.currentBytes, d.hasProgress ? (d._throttledCurrentBytes ?? 0) : 0);
}

/**
 * One of the downloads' checks (startDownloadLimit).
 *
 * @returns {Promise<boolean>} whether any download's going
 */
async function throttleDownloads() {
  downloads.list ??= await lazy.Downloads.getList(lazy.Downloads.ALL);
  if (!downloads.on) return false;
  const limit = Gaming.settings().downLimit * 1024;
  const now = Date.now();
  const going = (await downloads.list.getAll()).filter((/** @type {*} */ d) => !d.stopped);
  let used = 0;
  const bytes = new Map();
  for (const d of going) {
    const has = downloaded(d);
    used += Math.max(0, has - (downloads.last.get(d) ?? has));
    bytes.set(d, has);
  }
  downloads.last = bytes;
  downloads.budget = Math.min(limit / 5, downloads.budget + (limit * (now - downloads.at)) / 1000) - used;
  downloads.at = now;
  for (const request of downloads.channels) {
    let pending = false;
    try {
      pending = request.isPending();
    } catch {}
    if (!pending) downloads.channels.delete(request);
  }
  const requests = new Set(downloads.channels);
  for (const d of going) if (d.saver?.request) requests.add(d.saver.request);
  // (A quarter of a second's worth: enough for a server far away.)
  if (LINUX) lazy.GamingLinux.narrow(portsOf(requests), Math.max(NARROWEST, limit / 4));
  if (downloads.budget >= 0) {
    resumeDownloads();
    return going.length > 0;
  }
  for (const request of requests) {
    if (downloads.paused.has(request)) continue;
    try {
      request.suspend();
      downloads.paused.add(request);
    } catch {}
  }
  return true;
}

/**
 * The ports of this computer that requests' connections are from.
 *
 * @param {Iterable<nsIRequest>} requests
 * @returns {number[]}
 */
function portsOf(requests) {
  const ports = new Set();
  for (const request of requests) {
    try {
      ports.add(request.QueryInterface(Ci.nsIHttpChannelInternal).localPort);
    } catch {} // (not connected yet, or not from the web)
  }
  return [...ports].filter((port) => port > 0);
}

/** Each download paused for the speed going on. */
function resumeDownloads() {
  for (const request of downloads.paused) {
    try {
      request.resume();
    } catch {}
  }
  downloads.paused.clear();
}

/**
 * What pages upload kept under `kb` KB a second, all together: each request
 * opened from now on given one of Firefox's throttle queues (the one
 * DevTools' network throttling uses).
 *
 * @param {number} kb
 */
function startUploadLimit(kb) {
  if (uploads?.kb === kb) return;
  stopUploadLimit();
  const queue = Cc["@mozilla.org/network/throttlequeue;1"].createInstance(Ci.nsIInputChannelThrottleQueue);
  queue.init(kb * 1024, kb * 1024);
  const observer = (/** @type {nsISupports} */ subject) => {
    try {
      subject.QueryInterface(Ci.nsIThrottledInputChannel).throttleQueue = queue;
    } catch {}
  };
  Services.obs.addObserver(observer, REQUEST_TOPIC);
  uploads = { queue, observer, kb };
}

/** Uploads opened from now on at their usual speed. */
function stopUploadLimit() {
  if (!uploads) return;
  Services.obs.removeObserver(uploads.observer, REQUEST_TOPIC);
  uploads = null;
}

/**
 * `value` as one of a list's (CHOICES), or null if it isn't one.
 *
 * @param {string} key
 * @param {*} value
 * @returns {number|null}
 */
function choice(key, value) {
  const n = Number(value);
  return CHOICES[key].includes(n) ? n : null;
}

/**
 * Gaming mode, for the whole browser.
 */
export const Gaming = {
  DEFAULTS,
  CHOICES,
  /** Whether it's to be had on this system. */
  AVAILABLE,

  /** As the browser starts: the window in front looked at, if it turns on by itself. */
  init() {
    if (!AVAILABLE) return;
    schedule();
  },

  /**
   * Its settings, each what it's been set to, or as it starts if that isn't
   * one it can be.
   *
   * @returns {GamingSettings & Record<string, *>} as DEFAULTS (each by its
   *   name too)
   */
  settings() {
    const kept = store().getSetting(SETTING, null);
    /** @type {GamingSettings & Record<string, *>} */
    const s = { ...DEFAULTS, games: [], left: [] };
    if (!kept || typeof kept !== "object") return s;
    for (const key of SWITCHES) if (typeof kept[key] === "boolean") s[key] = kept[key];
    for (const key of Object.keys(CHOICES)) {
      const value = choice(key, kept[key]);
      if (value !== null) s[key] = value;
    }
    for (const list of LISTS)
      if (Array.isArray(kept[list]))
        s[list] = kept[list].filter((p) => typeof p === "string" && p.length > 0 && p.length < 260).slice(0, LIST_MAX);
    // (A profile brought from Windows has them with .exe.)
    if (LINUX) for (const list of LISTS) s[list] = [...new Set(s[list].map(programName).filter(Boolean))];
    return s;
  },

  /**
   * One of its settings kept (`key`: one of SWITCHES or CHOICES, or one of
   * its lists of programs, "games" or "left": names as typed or picked,
   * programName); one it can't be changes nothing. What's in force follows.
   *
   * @param {string} key
   * @param {*} value
   */
  set(key, value) {
    const s = this.settings();
    const program = state.program.toLowerCase();
    const listed = s.games.includes(program);
    if (SWITCHES.includes(key)) s[key] = value === true;
    else if (CHOICES[key]) {
      const n = choice(key, value);
      if (n === null) return;
      s[key] = n;
    } else if (LISTS.includes(key) && Array.isArray(value)) {
      s[key] = [...new Set(value.map(programName).filter(Boolean))].slice(0, LIST_MAX);
      const other = key === "games" ? "left" : "games";
      s[other] = s[other].filter((p) => !s[key].includes(p)); // (a program's in one list at most: the one it was put in last)
    } else return;
    store().setSetting(SETTING, s);
    // (On for a program it no longer turns on for: off. One taken out of
    // its games too: if it fills the screen, it's on for it again in a
    // moment, as for any other.)
    if (
      state.why === "auto" &&
      (s.left.includes(program) || !(s.auto || s.games.includes(program)) || (listed && !s.games.includes(program)))
    )
      stop();
    if (key === "cpuLimit") caps = {};
    enforce().catch((error) => console.error("Mosaic Browser: gaming mode", error));
    schedule();
    changed();
  },

  /**
   * How it is now: whether it's on, why ("auto": a game, `program`; "hand"),
   * since when, whether it's making way now (the browser isn't in front),
   * and the browser's readings, if they're being measured (watch).
   *
   * @returns {{ on: boolean, why: string|null, program: string, since:
   *   number, active: boolean, readings: GamingReadings|null }}
   */
  state() {
    return { on: state.on, why: state.why, program: state.program, since: state.since, active: state.active, readings };
  },

  /**
   * Whether the browser has windows on a screen: headless it has none, and
   * looks for no game.
   *
   * @returns {boolean}
   */
  onScreen() {
    return !Cc["@mozilla.org/gfx/info;1"].getService(Ci.nsIGfxInfo).isHeadless;
  },

  /** Turned on by hand: on till it's turned off. */
  turnOn() {
    if (!AVAILABLE) return;
    if (state.on && state.why === "hand") return;
    stop();
    snoozed = 0;
    start("hand");
  },

  /** Turned off; if a game turned it on, it stays off for that game. */
  turnOff() {
    if (state.why === "auto") snoozed = state.pid;
    stop();
  },

  /**
   * `program` (a file's name, cs2.exe, or its whole path) left out: it
   * never turns on for it; off now, if it's on for it. (No longer listed as
   * a game, if it was.)
   *
   * @param {string} program
   * @returns {string} its name as it's kept; '' if it's no file's name
   */
  leaveOut(program) {
    const name = programName(program);
    if (!name) return "";
    const s = this.settings();
    if (!s.left.includes(name)) this.set("left", [...s.left, name]);
    return name;
  },

  /**
   * `program` (a file's name, or its whole path) listed as a game: it turns
   * on whenever that program's in front, in a window too. (No longer left
   * out, if it was.)
   *
   * @param {string} program
   * @returns {string} its name as it's kept; '' if it's no file's name
   */
  addGame(program) {
    const name = programName(program);
    if (!name) return "";
    const s = this.settings();
    if (!s.games.includes(name)) this.set("games", [...s.games, name]);
    return name;
  },

  /**
   * The programs running that the user may want in one of the lists, the
   * likeliest first: on Windows those with a window open, on Linux those that
   * draw with the graphics card.
   *
   * @returns {Promise<{ program: string, title: string }[]>} each one's name as
   *   the lists keep it, and its window's title ('' if that's not known)
   */
  async running() {
    if (!AVAILABLE) return [];
    /** @type {{ program: string, title: string }[]} */
    const found = await ask("programs", { exe: exe() });
    /** @type {Map<string, string>} */
    const programs = new Map();
    for (const { program, title } of found) {
      const name = programName(program);
      if (name && !SHELL_PROGRAMS.has(name) && !programs.has(name)) programs.set(name, title);
    }
    return [...programs].slice(0, LIST_MAX).map(([program, title]) => ({ program, title }));
  },

  /**
   * `program` out of list `list` ("games" or "left").
   *
   * @param {string} list
   * @param {string} program its name as it's kept
   */
  removeProgram(list, program) {
    if (!LISTS.includes(list)) return;
    this.set(
      list,
      this.settings()[list].filter((/** @type {string} */ p) => p !== String(program ?? "")),
    );
  },

  /**
   * A look now, not at the next POLL: a window of the browser's has come to
   * the front, so nothing's limited from this moment (and once more a
   * moment later: Windows may not have it in front yet).
   */
  look() {
    if (!state.on) return;
    tick();
    lazy.setTimeout(() => state.on && tick(), LOOK_AGAIN);
  },

  /**
   * The browser's readings measured while `listener` or anything else
   * watches (the sidebar's panel, the button's menu), and `listener` told
   * of any change; till what's given back is called.
   *
   * @param {() => void} listener
   * @returns {() => void} stops it
   */
  watch(listener) {
    watchers++;
    listeners.add(listener);
    schedule();
    let stopped = false;
    return () => {
      if (stopped) return;
      stopped = true;
      watchers--;
      listeners.delete(listener);
      if (!watchers && !state.active) readings = null;
      schedule();
    };
  },

  /**
   * `listener` told whenever it turns on or off, or makes way or stops.
   *
   * @param {() => void} listener
   * @returns {() => void} stops it
   */
  onChange(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
};
