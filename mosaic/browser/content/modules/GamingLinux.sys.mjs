// @ts-check
/**
 * @file
 * Gaming mode's part that's asked of Linux (Gaming.sys.mjs), answering what
 * gaming.worker.js answers on Windows:
 *  - front: whether the browser's the program in front, and the game that's
 *    running, if one is. On Wayland no program is told what another shows, so
 *    a game is known by how it was started: by Steam (its "reaper" runs each
 *    game), or by Proton outside it (Heroic, Lutris, umu). Any other program
 *    counts once it's in the user's list;
 *  - measure: each of the browser's processes' processor time and memory
 *    (/proc), and the graphics card's work and memory for the browser, where
 *    its driver tells (DRM's fdinfo: AMD's and Intel's do);
 *  - apply: the browser yielding to the game: a smaller share of the processor
 *    while both want it, a hard limit on the processor, and one on its memory
 *    in RAM (the rest goes to the swap);
 *  - restore: all of it as it was.
 * And, with nothing of the kind on Windows, narrow: how much of a download may
 * come while it's paused for the downloads' limit.
 *
 * The yielding is systemd's, which has each app in a unit of its own (a
 * control group), and lets the user change their own apps' with no
 * administrator. It's for all the browser's processes together, those that
 * start later too. (Not each one's priority, as on Windows: Linux lets a
 * program lower its own, but not raise it back.) A browser started otherwise
 * than from the desktop (from a terminal, say) is in another program's unit:
 * it's given one of its own first. With no systemd, only what the browser
 * does itself is left: fewer frames, tabs at rest, slower downloads.
 *
 * There's no way for a program to have its work on the graphics card wait
 * behind another's without an administrator: that setting isn't shown.
 */

/**
 * Loaded when first used.
 *
 * @type {{ Subprocess: *, AsyncShutdown: *, ctypes: * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Subprocess: "resource://gre/modules/Subprocess.sys.mjs",
  AsyncShutdown: "resource://gre/modules/AsyncShutdown.sys.mjs",
  ctypes: "resource://gre/modules/ctypes.sys.mjs",
});

const LOOKS = 3; // times a new process is looked at: it's a copy of what started it for a moment
const COMMAND_MOST = 8192; // bytes of a process's command read
const MAPS_MOST = 4 * 1024 * 1024; // bytes read of what a process has mapped into its memory
/** @type {Record<string, number>} */
const SIZES = { KiB: 1024, MiB: 1024 ** 2, GiB: 1024 ** 3 };
const TICK = 10; // ms: what Linux counts a process's time in
const GRAPHICS_AGAIN = 15; // measures till the graphics card's files are looked for afresh
const STEP_BACK = 40; // the browser's share of the processor beside a game's 100, while both want it
const STEP_FAR_BACK = 10; // the same, all of the browser at the lowest
// Steam's own programs beside a game, in its folder for games or run by Proton.
const NOT_GAMES = /^(steamlinuxruntime|proton|steamworks|steam-runtime)/i;
const HELPERS = new Set(["iscriptevaluator", "steam", "steamwebhelper", "d3ddriverquery64", "winedevice"]);

/**
 * A program's name, from its file's path in either system's way of writing one
 * (a Windows game's process has a Windows path), as the lists of programs have
 * it on Linux: in lower case, with no .exe.
 *
 * @param {string} path
 * @returns {string}
 */
export const nameOf = (path) =>
  (path.split(/[\\/]/).pop() ?? "")
    .trim()
    .toLowerCase()
    .replace(/\.exe$/, "");

/**
 * What a process is, from the command it was started with.
 *
 * @param {string[]} args the command, its parts
 * @returns {{ name: string, game: boolean }} its program's name (the game's,
 *   for what Steam or Proton runs one with), and whether it's a game
 */
export function programOf(args) {
  // (Some programs write over their own command, Discord and others made as it
  // is: all of it in one piece then, its first part the file.)
  const whole = args.filter(Boolean).length === 1 ? args[0].split(/\s--?[a-z]/i)[0] : args[0];
  const own = nameOf(whole ?? "");
  const steam = own === "reaper" && args.includes("SteamLaunch");
  const proton = args.indexOf("waitforexitandrun");
  if (!steam && proton === -1) return { name: own, game: false };
  // The game's file is in Steam's folder for games; so are Proton and the
  // runtime it's run in, before it in the command.
  const inSteam = args.find((arg) => {
    const folder = /[\\/]steamapps[\\/]common[\\/]([^\\/]+)[\\/]/i.exec(arg)?.[1];
    return folder && !NOT_GAMES.test(folder);
  });
  const file = inSteam ?? (proton === -1 ? args[args.lastIndexOf("--") + 1] : args[proton + 1]);
  const name = nameOf(file ?? "");
  if (HELPERS.has(name)) return { name, game: false };
  const id = args.find((arg) => /^AppId=\d+$/.test(arg))?.slice(6);
  return { name: name || `steam ${id ?? ""}`.trim(), game: true };
}

/**
 * The game running, of the processes there are: the one gaming mode is on for,
 * if it still runs; else one listed by the user, or known for a game by how it
 * was started. (The first started of a game's own: it's there till it ends.)
 *
 * @param {Iterable<[number, { name: string, game: boolean }]>} programs by process id
 * @param {string[]} listed the user's list, as nameOf has names
 * @param {number} on the process gaming mode is on for, or 0
 * @returns {{ pid: number, program: string, game: boolean }|null}
 */
export function gameAmong(programs, listed, on) {
  const all = [...programs]
    .filter(([, { name, game }]) => name && (game || listed.includes(name)))
    .map(([pid, { name, game }]) => ({ pid, program: name, game }))
    .sort((a, b) => a.pid - b.pid);
  return all.find(({ pid }) => pid === on) ?? all.find(({ program }) => listed.includes(program)) ?? all[0] ?? null;
}

/**
 * The start of one of /proc's files, which don't say how long they are.
 *
 * @param {string} path
 * @param {number} [most=4096] bytes
 * @returns {Promise<string|null>} null: it's gone, or not the user's to read
 */
async function start(path, most = 4096) {
  try {
    return new TextDecoder().decode(await IOUtils.read(path, { maxBytes: most }));
  } catch {
    return null;
  }
}

/** @type {Map<number, { name: string, game: boolean, looks: number }>} the processes there are, as last looked at */
const processes = new Map();

/** The processes there are looked over: the new ones read, those gone let go. */
async function lookOver() {
  const there = new Set();
  for (const path of await IOUtils.getChildren("/proc")) {
    const pid = Number(path.slice(6));
    if (pid > 0) there.add(pid);
  }
  for (const pid of processes.keys()) if (!there.has(pid)) processes.delete(pid);
  await Promise.all(
    [...there].map(async (pid) => {
      const looks = processes.get(pid)?.looks ?? 0;
      if (looks >= LOOKS) return;
      const command = await start(`/proc/${pid}/cmdline`, COMMAND_MOST);
      if (command !== null) processes.set(pid, { ...programOf(command.split("\0")), looks: looks + 1 });
    }),
  );
}

/**
 * What a control group's path (/proc/self/cgroup) says of the unit the browser
 * is in.
 *
 * @param {string} text the file
 * @returns {{ unit: string, own: boolean }|null} own: it's the browser's
 *   alone, as the desktop starts an app; null: there's no systemd unit
 */
export function unitIn(text) {
  const unit = /^0::.*\/([^/\n]+\.(?:service|scope))$/m.exec(text)?.[1];
  return unit ? { unit, own: /^app-(?:[^/]*-)?mosaic/i.test(unit) } : null;
}

/**
 * A program of the system run, to its end.
 *
 * @param {string} name
 * @param {string[]} args
 * @returns {Promise<string>} what it printed
 * @throws {Error} if there's none, or it says it failed
 */
async function run(name, args) {
  const process = await lazy.Subprocess.call({
    command: await lazy.Subprocess.pathSearch(name),
    arguments: args,
    stderr: "stdout",
  });
  let said = "";
  for (let part; (part = await process.stdout.readString());) said += part;
  const { exitCode } = await process.wait();
  if (exitCode !== 0) throw new Error(`${name} ${args.join(" ")}: ${said.trim().slice(0, 300)}`);
  return said;
}

/**
 * The browser's unit, with what it had before; null if it can't have one.
 *
 * @type {Promise<{ unit: string, had: Record<string, string> }|null>|null}
 */
let unit = null;

/**
 * The browser's unit found, or made, the first time it's wanted.
 *
 * @param {number[]} pids the browser's processes
 */
async function findUnit(pids) {
  try {
    const now = unitIn((await start("/proc/self/cgroup")) ?? "");
    let name = now?.unit;
    if (!now?.own) {
      name = `app-mosaic\\x2dbrowser-${Services.appinfo.processID}.scope`;
      const members = pids.map(String);
      await run("busctl", [
        ...["--user", "--quiet", "call", "org.freedesktop.systemd1", "/org/freedesktop/systemd1"],
        ...["org.freedesktop.systemd1.Manager", "StartTransientUnit", "ssa(sv)a(sa(sv))", name, "fail"],
        ...["2", "PIDs", "au", String(members.length), ...members, "Slice", "s", "app.slice", "0"],
      ]);
    }
    if (!name) return null;
    const told = await run("systemctl", [
      ...["--user", "show", name, "-p", "CPUWeight", "-p", "CPUQuotaPerSecUSec", "-p", "MemoryHigh"],
    ]);
    const had = Object.fromEntries(told.split("\n").map((line) => line.split("=", 2)));
    // (Another profile's browser, started from this one, is in the same unit
    // and may go on without it.)
    lazy.AsyncShutdown.profileChangeTeardown.addBlocker("Mosaic Browser: gaming mode put back", () => restore());
    return { unit: name, had };
  } catch (error) {
    console.error("Mosaic Browser: gaming mode, the browser's own unit", error);
    return null;
  }
}

/**
 * The unit's properties for what's asked, as systemctl takes them; a limit the
 * user has put on the browser themselves is left as it is.
 *
 * @param {{ cpu: boolean, whole: number, heard: boolean, cpuLimit: number,
 *   ramLimit: number, cores: number }} asked as apply's
 * @param {Record<string, string>} had the unit's own (systemctl show)
 * @returns {string[]}
 */
export function propertiesFor({ cpu, whole, heard, cpuLimit, ramLimit, cores }, had) {
  const own = /^\d+$/.test(had.CPUWeight ?? "") ? had.CPUWeight : "";
  const far = whole === 2 || (whole === 1 && !heard);
  const out = [`CPUWeight=${cpu ? (far ? STEP_FAR_BACK : STEP_BACK) : own}`];
  // (A hundred percent is one core's, to systemd.)
  if ((had.CPUQuotaPerSecUSec ?? "infinity") === "infinity")
    out.push(`CPUQuota=${cpuLimit ? `${Math.max(1, Math.round(cpuLimit * cores))}%` : ""}`);
  if ((had.MemoryHigh ?? "infinity") === "infinity")
    out.push(`MemoryHigh=${ramLimit ? Math.round(ramLimit) : "infinity"}`);
  return out;
}

const AS_IT_WAS = { cpu: false, whole: 0, heard: false, cpuLimit: 0, ramLimit: 0, cores: 1 };
let held = ""; // the properties set now, "" for none of ours
/** @type {Promise<void>} */
let setting = Promise.resolve(); // (one change at a time, in turn)

/**
 * The unit's properties set, if they aren't already.
 *
 * @param {{ unit: string, had: Record<string, string> }} its
 * @param {typeof AS_IT_WAS} asked
 */
function setUnit(its, asked) {
  const properties = propertiesFor(asked, its.had);
  const key = asked === AS_IT_WAS ? "" : properties.join(" ");
  setting = setting.then(async () => {
    if (key === held) return;
    held = key; // (one that fails isn't tried again each look)
    try {
      await run("systemctl", ["--user", "set-property", "--runtime", its.unit, ...properties]);
    } catch (error) {
      console.error("Mosaic Browser: gaming mode, the browser's share", error);
    }
  });
  return setting;
}

const cores = () => {
  try {
    return Math.max(1, Number(Services.sysinfo.getProperty("cpucount")));
  } catch {
    return 1;
  }
};

/** @type {string[]|null} the browser's open files that are the graphics card's */
let graphicsFiles = null;
let graphicsAge = 0;
/** @type {{ at: number, work: Record<string, number> }|null} */
let graphicsBefore = null;

/**
 * How much of the graphics card's memory process `pid` holds.
 *
 * @param {number} pid
 * @returns {Promise<number|null>} bytes; null if it doesn't draw with the card,
 *   isn't the user's, or its driver doesn't say
 */
async function drawnWith(pid) {
  const files = await IOUtils.getChildren(`/proc/${pid}/fdinfo`).catch(/** @returns {string[]} */ () => []);
  const texts = await Promise.all(files.map((file) => start(file)));
  return graphicsIn(texts.filter((text) => text !== null))?.memory || null;
}

/**
 * What the graphics card's driver says of the browser, from its files' texts:
 * each part of the card's work so far, and the memory held. (A file opened
 * twice says the same twice: counted once.)
 *
 * @param {string[]} texts
 * @returns {{ work: Record<string, number>, memory: number }|null} ns by the
 *   part's name, and bytes; null: no driver says
 */
export function graphicsIn(texts) {
  const seen = new Set();
  /** @type {Record<string, number>} */
  const work = {};
  let memory = 0;
  for (const text of texts) {
    const lines = Object.fromEntries(
      text
        .split("\n")
        .map((line) => /^(drm-[\w-]+):\s*(.*)$/.exec(line)?.slice(1))
        .filter((pair) => pair !== undefined),
    );
    const id = lines["drm-client-id"];
    if (!lines["drm-driver"] || !id) continue;
    const client = `${lines["drm-pdev"] ?? ""} ${id}`;
    if (seen.has(client)) continue;
    seen.add(client);
    let its = 0;
    for (const [name, value] of Object.entries(lines)) {
      const [amount, measure] = value.split(/\s+/);
      if (name.startsWith("drm-engine-") && measure === "ns") work[name] = (work[name] ?? 0) + Number(amount);
      // (What's in the card's own memory: "vram", or "vram0". An older driver
      // calls it drm-memory-, a newer one says both.)
      const kind = /^drm-(?:resident|memory)-(vram\d*)$/.exec(name);
      const size = SIZES[measure] ?? 1;
      if (kind) its = Math.max(its, Number(amount) * size);
    }
    memory += its;
  }
  return seen.size ? { work, memory } : null;
}

/**
 * The graphics card's work for the browser since the last time (% of its
 * busiest part's), and the memory it holds there. (The browser's main process
 * draws for them all on Linux.)
 *
 * @returns {Promise<{ gpu: number|null, vram: number|null }>}
 */
async function graphics() {
  const folder = "/proc/self/fdinfo";
  if (!graphicsFiles || graphicsAge++ >= GRAPHICS_AGAIN) {
    graphicsAge = 0;
    const files = await IOUtils.getChildren(folder).catch(/** @returns {string[]} */ () => []);
    const texts = await Promise.all(files.map((file) => start(file)));
    graphicsFiles = files.filter((_, i) => texts[i]?.includes("drm-driver"));
  }
  const texts = await Promise.all(graphicsFiles.map((file) => start(file)));
  const told = graphicsIn(texts.filter((text) => text !== null));
  if (!told) return { gpu: null, vram: null };
  const at = Date.now();
  const before = graphicsBefore;
  graphicsBefore = { at, work: told.work };
  const wall = before ? Math.max(1, at - before.at) * 1e6 : 0;
  const busy = before
    ? Object.entries(told.work).map(([name, ns]) => (100 * Math.max(0, ns - (before.work[name] ?? ns))) / wall)
    : [];
  return { gpu: Math.min(100, Math.max(0, ...busy)), vram: told.memory };
}

/**
 * One process's processor time (ms) and memory (bytes): in RAM and its own,
 * and all it holds, with what's in the swap.
 *
 * @param {string|null} stat /proc/<pid>/stat
 * @param {string|null} status /proc/<pid>/status
 * @returns {{ cpu: number, ram: number, held: number }|null} null: it's gone
 */
export function useIn(stat, status) {
  // (Its name, in brackets, may have anything in it: read from after it.)
  const fields = stat?.slice(stat.lastIndexOf(")") + 2).split(" ");
  if (!fields || fields.length < 13 || !status) return null;
  const size = (/** @type {string} */ name) =>
    1024 * Number(new RegExp(`^${name}:\\s*(\\d+) kB`, "m").exec(status)?.[1] ?? 0);
  const ram = size("RssAnon");
  return { cpu: (Number(fields[11]) + Number(fields[12])) * TICK, ram, held: ram + size("VmSwap") };
}

const SOL_SOCKET = 1;
const SO_RCVBUF = 8; // how much a connection may keep unread: set, the system leaves it at that...
const SO_BUF_LOCK = 72; // ...till it's told, with 0, that it may choose again
const MOST_KEPT = 1 << 30; // bytes: as much as the system lets one ask for
const CONNECTIONS_MOST = 4 * 1024 * 1024; // bytes of the system's list of connections read
/** @type {*} the C library's setsockopt; null if it can't be had */
let setsockopt;

/**
 * The sockets of the connections open from `ports`, in one of /proc/net's
 * lists: each by its inode, the number the browser's own files have it by.
 *
 * @param {string} text
 * @param {Iterable<number>} ports of this computer
 * @returns {string[]}
 */
export function socketsAt(text, ports) {
  const wanted = new Set([...ports].map((port) => port.toString(16).toUpperCase().padStart(4, "0")));
  return text
    .split("\n")
    .map((line) => line.trim().split(/\s+/))
    .filter(([, local, , state]) => state === "01" && wanted.has(local?.split(":")[1] ?? ""))
    .map((fields) => fields[9]);
}

/**
 * The browser's connections from `ports` told how much they may keep unread.
 *
 * (Not by TCP_WINDOW_CLAMP: the system widens that again as it's read from.)
 *
 * @param {number[]} ports
 * @param {number|null} bytes null: as the system sees fit, as they were
 */
async function setKept(ports, bytes) {
  try {
    const lists = await Promise.all(["tcp", "tcp6"].map((name) => start(`/proc/self/net/${name}`, CONNECTIONS_MOST)));
    const sockets = new Set(lists.flatMap((list) => socketsAt(list ?? "", ports)));
    if (!sockets.size) return;
    const { ctypes } = lazy;
    const { int: INT, uint32_t: UINT } = ctypes;
    setsockopt ??= ctypes
      .open("libc.so.6")
      .declare("setsockopt", ctypes.default_abi, INT, INT, INT, INT, INT.ptr, UINT);
    const set = (/** @type {number} */ socket, /** @type {number} */ option, /** @type {number} */ value) => {
      const number = INT(value); // (kept while it's read)
      setsockopt(socket, SOL_SOCKET, option, number.address(), INT.size);
    };
    for (const file of await IOUtils.getChildren("/proc/self/fdinfo")) {
      const inode = /^ino:\s*(\d+)$/m.exec((await start(file, 256)) ?? "")?.[1];
      if (!inode || !sockets.has(inode)) continue;
      // (One closed this instant, its number another's since: at worst, that
      // one keeps little.)
      const socket = Number(file.split("/").pop());
      // (The system keeps twice what it's told. Let go, it's told the most
      // first: it doesn't soon widen by itself what's been narrowed.)
      set(socket, SO_RCVBUF, bytes === null ? MOST_KEPT : Math.round(bytes / 2));
      if (bytes === null) set(socket, SO_BUF_LOCK, 0);
    }
  } catch (error) {
    console.error("Mosaic Browser: gaming mode, a download's connection", error);
  }
}

/** @type {Map<number, number>} the ports of the connections narrowed, and to what */
const narrowed = new Map();
let narrowing = Promise.resolve(); // what narrow's doing: one at a time, in the order asked

/** Everything as it was before apply. */
async function restore() {
  const its = await unit;
  if (its && held) await setUnit(its, AS_IT_WAS);
}

/** What Gaming.sys.mjs asks, by its name. */
export const GamingLinux = {
  /**
   * @param {{ games: string[], game: number }} asked the user's list, and the
   *   game's process it's on for, or 0
   * @returns {Promise<{ window: { pid: number, program: string, ours: boolean,
   *   fullScreen: boolean }, gameRunning: boolean }>} fullScreen: it's known
   *   for a game
   */
  async front({ games, game }) {
    await lookOver();
    const gameRunning = game > 0 && processes.has(game);
    // (A window of the browser's has the keyboard: it's in front. Headless,
    // none is ever on a screen.)
    const headless = Cc["@mozilla.org/gfx/info;1"].getService(Ci.nsIGfxInfo).isHeadless;
    const ours = !headless && Services.focus.activeWindow !== null;
    const found = ours ? null : gameAmong(processes, games, game);
    return {
      window: { pid: found?.pid ?? 0, program: found?.program ?? "", ours, fullScreen: found?.game ?? false },
      gameRunning,
    };
  },

  /**
   * The programs running that draw with the graphics card, for the user to
   * pick one: games as they're known first, then whichever holds most of its
   * memory. (On Wayland nothing says which have a window.) Not the browser, nor
   * what's of the desktop itself or Steam's own.
   *
   * @returns {Promise<{ program: string, title: string }[]>} no titles
   */
  async programs() {
    await lookOver();
    const ours = new Set([
      processes.get(Services.appinfo.processID)?.name,
      nameOf(Services.dirsvc.get("XREExeF", Ci.nsIFile).path),
    ]);
    const others = [...processes].filter(([, { name }]) => name && !ours.has(name) && !HELPERS.has(name));
    const looked = await Promise.all(
      others.map(async ([pid, { name, game }]) => {
        const place = await start(`/proc/${pid}/cgroup`);
        const memory = place?.includes("/session.slice/") ? null : await drawnWith(pid);
        return { pid, name, game, memory };
      }),
    );
    // (NVIDIA's own driver doesn't say what a program holds: that it has the
    // card open does, in what's mapped into its memory.)
    if (looked.every(({ memory }) => memory === null))
      await Promise.all(
        looked.map(async (its) => {
          if ((await start(`/proc/${its.pid}/maps`, MAPS_MOST))?.includes("/dev/nvidia")) its.memory = 0;
        }),
      );
    /** @type {Map<string, { game: boolean, memory: number }>} */
    const programs = new Map();
    for (const { name, game, memory } of looked) {
      if (!game && memory === null) continue;
      const had = programs.get(name) ?? { game: false, memory: 0 };
      programs.set(name, { game: had.game || game, memory: had.memory + (memory ?? 0) });
    }
    return [...programs]
      .sort(([, a], [, b]) => Number(b.game) - Number(a.game) || b.memory - a.memory)
      .map(([program]) => ({ program, title: "" }));
  },

  /**
   * @param {{ pids: number[], gpu: boolean }} asked
   * @returns {Promise<{ cores: number, cpu: Record<number, number>, ram:
   *   Record<number, number>, held: Record<number, number>, gpu: number|null,
   *   vram: number|null }>}
   */
  async measure({ pids, gpu }) {
    /** @type {Record<"cpu"|"ram"|"held", Record<number, number>>} */
    const out = { cpu: {}, ram: {}, held: {} };
    await Promise.all(
      pids.map(async (pid) => {
        const use = useIn(await start(`/proc/${pid}/stat`), await start(`/proc/${pid}/status`));
        if (use) for (const what of /** @type {const} */ (["cpu", "ram", "held"])) out[what][pid] = use[what];
      }),
    );
    return { cores: cores(), ...out, ...(gpu ? await graphics() : { gpu: null, vram: null }) };
  },

  /**
   * @param {{ procs: Array<{ pid: number, heard: boolean }>, cpu: boolean,
   *   whole: number, cpuLimit: number, ramLimit: number }} asked cpu: whether
   *   the game goes first; whole: the efficiency mode's choice; the limits, %
   *   of the whole processor and bytes, 0 for none
   * @returns {Promise<{ capped: number }>} how many processes a processor limit holds
   */
  async apply({ procs, cpu, whole, cpuLimit, ramLimit }) {
    const wanted = cpu || cpuLimit > 0 || ramLimit > 0;
    if (!wanted) await restore();
    if (!wanted) return { capped: 0 };
    unit ??= findUnit(procs.map(({ pid }) => pid));
    const its = await unit;
    if (!its) return { capped: 0 };
    const heard = procs.some((p) => p.heard);
    await setUnit(its, { cpu, whole, heard, cpuLimit, ramLimit, cores: cores() });
    return { capped: cpuLimit ? procs.length : 0 };
  },

  restore,

  /**
   * Downloads' connections kept from taking much while they're paused. Linux
   * goes on taking what's sent, up to 32 MB on some, for the browser to read
   * once it's let go on: the network busy when it shouldn't be, all at once.
   *
   * @param {number[]} ports theirs, on this computer: all there are now. One
   *   narrowed before and not among them is as it was again.
   * @param {number} bytes the most that may come unread
   * @returns {Promise<void>}
   */
  narrow(ports, bytes) {
    const more = ports.filter((port) => narrowed.get(port) !== bytes);
    const over = [...narrowed.keys()].filter((port) => !ports.includes(port));
    for (const port of more) narrowed.set(port, bytes);
    for (const port of over) narrowed.delete(port);
    if (over.length) narrowing = narrowing.then(() => setKept(over, null));
    if (more.length) narrowing = narrowing.then(() => setKept(more, bytes));
    return narrowing;
  },
};
