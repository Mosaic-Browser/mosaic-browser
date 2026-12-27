/* global ctypes */

/**
 * @file
 * Gaming mode's part off the main thread (Gaming.sys.mjs): what it asks of
 * Windows directly (js-ctypes). Each message is { id, op, args } and is
 * answered { id, result } or { id, error }:
 *  - front: the program in front: its process, its file's name, whether
 *    it's the browser, and whether its window fills its screen (a game, full
 *    screen or borderless); and whether the game's still running;
 *  - programs: the programs with a window open, and its title, for the user
 *    to pick one: the last used first, the browser left out;
 *  - measure: each of the browser's processes' processor time, memory in
 *    RAM (its private working set, as Task Manager has it) and memory it
 *    holds, in RAM or not (what it's committed), and the
 *    graphics card's work and memory the browser uses (Windows' GPU
 *    counters, as Task Manager reads them);
 *  - apply: the browser's processes yielding to the game: a lower priority
 *    and Windows' efficiency mode (EcoQoS; with the lowest priority, what
 *    Task Manager shows as "Efficiency mode"), a lower priority on the
 *    graphics card, a hard cap on the processor (a job's CPU rate
 *    control, each process its share), and a hard limit on its memory in
 *    RAM (a hard maximum to each process's working set, its share: Windows
 *    moves the rest of what it holds out of RAM, to the page file once
 *    the RAM's wanted, and back as it's used);
 *  - restore: each process as it was before (given the processes there
 *    are now: one started since is put right too).
 *
 * Firefox sets its page processes' priority and efficiency mode itself
 * (hal/windows/WindowsProcessPriority.cpp: a page showing normal, one out
 * of sight the lowest and in efficiency mode, one out of sight that's heard
 * a step above the lowest and out of it), whenever one changes: what
 * Firefox last set is what's kept as "how it was", a page is never put
 * above it, and what Firefox has set since isn't undone.
 *
 * Windows starts a process at its parent's priority when that's below
 * normal, and at normal otherwise: so a process the browser starts while
 * its main one is lowered begins lowered, and Firefox sets the priority of
 * none but its pages. "How it was" for one first seen at the main one's
 * lowered priority is normal, then (begunAt): it's taken for one of the
 * others, not for a page that's heard, and is at normal once it's over,
 * one started since the last look too (restore). One that's in efficiency
 * mode as well isn't such: no process begins in it, so that's a page
 * Firefox has put out of sight, and its own stands.
 *
 * A hard cap: each child process is already in a job of its own, made by
 * Firefox's sandbox, whose handle the browser holds (it's found among the
 * browser's own handles), and Windows caps a job's processes together. The
 * browser itself is put in a job of ours (its children leave it at once, as
 * they do Firefox's launcher's: JOB_OBJECT_LIMIT_SILENT_BREAKAWAY_OK).
 * Firefox's sandbox jobs limit what their processes do with the desktop,
 * and Windows nests no job in one that does: a job round them all can't be
 * had, so each is capped on its own.
 */

const HANDLE = ctypes.voidptr_t;
const DWORD = ctypes.uint32_t;
const BOOL = ctypes.int;
const SIZE = ctypes.uintptr_t;
const WINAPI = ctypes.winapi_abi;

const PROCESS_TERMINATE = 0x0001;
const PROCESS_SET_QUOTA = 0x0100;
const PROCESS_SET_INFORMATION = 0x0200;
const PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;
const IDLE_PRIORITY_CLASS = 0x40;
const BELOW_NORMAL_PRIORITY_CLASS = 0x4000;
const NORMAL_PRIORITY_CLASS = 0x20;
// A working set's limits (SetProcessWorkingSetSizeEx): whether its least and
// its most are hard.
const HARD_MIN_ENABLE = 0x1;
const HARD_MIN_DISABLE = 0x2;
const HARD_MAX_ENABLE = 0x4;
const HARD_MAX_DISABLE = 0x8;
const RAM_LEAST = 1024 * 1024; // a working set's least, given with its most (not hard: it means nothing)
const RAM_STEP = 8 * 1024 * 1024; // a share isn't raised for less (nor for a tenth of it)
// Windows' priority classes, the lowest first.
const PRIORITIES = [IDLE_PRIORITY_CLASS, BELOW_NORMAL_PRIORITY_CLASS, 0x20, 0x8000, 0x80, 0x100];
const ECO = 1; // PROCESS_POWER_THROTTLING_EXECUTION_SPEED
const STILL_ACTIVE = 259;
const GW_HWNDNEXT = 2;
const WINDOWS_MOST = 5000; // windows looked through for programs (they may change places meanwhile)
const DWMWA_CLOAKED = 14;
const GWL_STYLE = -16;
const WS_MAXIMIZE = 0x01000000;
const WS_CAPTION = 0x00c00000;
const WS_THICKFRAME = 0x00040000;
const STORE_FRAME = "applicationframehost.exe"; // Windows' frame round a Store app's window
const PROCESS_POWER_THROTTLING = 4; // (PROCESS_INFORMATION_CLASS: ProcessPowerThrottling)
const PROCESS_HANDLE_INFORMATION = 51; // (NtQueryInformationProcess: ProcessHandleInformation)
const JOB_EXTENDED_LIMITS = 9; // JobObjectExtendedLimitInformation
const JOB_CPU_RATE = 15; // JobObjectCpuRateControlInformation
const JOB_OBJECT_LIMIT_SILENT_BREAKAWAY_OK = 0x1000;
const CPU_RATE_ENABLE = 0x1;
const CPU_RATE_HARD_CAP = 0x4;
const GPU_BELOW_NORMAL = 1; // D3DKMT_SCHEDULINGPRIORITYCLASS_BELOW_NORMAL
const GPU_NORMAL = 2;
const QUNS_RUNNING_D3D_FULL_SCREEN = 3;
const MONITOR_DEFAULTTONEAREST = 2;
const PDH_FMT_DOUBLE = 0x200;
const PDH_FMT_LARGE = 0x400;
const PDH_MORE_DATA = 0x800007d2 | 0;
const MEMORY_BASIC = 8 + 8 * SIZE.size; // PROCESS_MEMORY_COUNTERS' size: what every Windows fills in
// The browser's own: a lower priority than the game, but not the lowest
// (pages, the network and the window are drawn here). Pages: the lowest,
// as Firefox gives pages out of sight.
const CORE = new Set(["main", "gpu", "rdd", "socket", "utility", "extension", "gmpPlugin", "forkServer"]);
// Windows' own windows that fill the screen and are no game: the desktop,
// the taskbar, Start, search, the task switcher, the lock screen.
const SHELL_CLASSES = new Set([
  "Progman",
  "WorkerW",
  "Shell_TrayWnd",
  "Shell_SecondaryTrayWnd",
  "Windows.UI.Core.CoreWindow",
  "XamlExplorerHostIslandWindow",
  "MultitaskingViewFrame",
  "TaskSwitcherWnd",
  "ForegroundStaging",
  "LockScreenBackstopFrame",
]);

let api = null;
let jobType = null; // the type number Windows gives job objects, in a handle list
let ownJob = null; // the job the browser itself is put in, for a cap
let ownJobHolds = false;
const procs = new Map(); // pid -> what's kept of it: its handle, how it was, what was done to it
let handles = null; // the browser's own handles, listed once an apply (ownHandles)
let pdh = null;

/**
 * What's used of Windows, declared once.
 *
 * @returns {object}
 */
function lib() {
  if (api) return api;
  const kernel32 = ctypes.open("kernel32.dll");
  const user32 = ctypes.open("user32.dll");
  const shell32 = ctypes.open("shell32.dll");
  const gdi32 = ctypes.open("gdi32.dll");
  const ntdll = ctypes.open("ntdll.dll");
  const dwmapi = ctypes.open("dwmapi.dll");
  const RECT = new ctypes.StructType("RECT", [
    { left: ctypes.int32_t },
    { top: ctypes.int32_t },
    { right: ctypes.int32_t },
    { bottom: ctypes.int32_t },
  ]);
  const MONITORINFO = new ctypes.StructType("MONITORINFO", [
    { cbSize: DWORD },
    { rcMonitor: RECT },
    { rcWork: RECT },
    { dwFlags: DWORD },
  ]);
  const MEMORY = new ctypes.StructType("PROCESS_MEMORY_COUNTERS_EX2", [
    { cb: DWORD },
    { PageFaultCount: DWORD },
    { PeakWorkingSetSize: SIZE },
    { WorkingSetSize: SIZE },
    { QuotaPeakPagedPoolUsage: SIZE },
    { QuotaPagedPoolUsage: SIZE },
    { QuotaPeakNonPagedPoolUsage: SIZE },
    { QuotaNonPagedPoolUsage: SIZE },
    { PagefileUsage: SIZE },
    { PeakPagefileUsage: SIZE },
    { PrivateUsage: SIZE },
    { PrivateWorkingSetSize: SIZE },
    { SharedCommitUsage: ctypes.uint64_t },
  ]);
  const THROTTLING = new ctypes.StructType("PROCESS_POWER_THROTTLING_STATE", [
    { Version: DWORD },
    { ControlMask: DWORD },
    { StateMask: DWORD },
  ]);
  const RATE = new ctypes.StructType("JOBOBJECT_CPU_RATE_CONTROL_INFORMATION", [
    { ControlFlags: DWORD },
    { CpuRate: DWORD },
  ]);
  const LIMITS = new ctypes.StructType("JOBOBJECT_EXTENDED_LIMIT_INFORMATION", [
    { PerProcessUserTimeLimit: ctypes.int64_t },
    { PerJobUserTimeLimit: ctypes.int64_t },
    { LimitFlags: DWORD },
    { MinimumWorkingSetSize: SIZE },
    { MaximumWorkingSetSize: SIZE },
    { ActiveProcessLimit: DWORD },
    { Affinity: SIZE },
    { PriorityClass: DWORD },
    { SchedulingClass: DWORD },
    { IoInfo: ctypes.ArrayType(ctypes.uint64_t, 6) },
    { ProcessMemoryLimit: SIZE },
    { JobMemoryLimit: SIZE },
    { PeakProcessMemoryUsed: SIZE },
    { PeakJobMemoryUsed: SIZE },
  ]);
  const ENTRY = new ctypes.StructType("PROCESS_HANDLE_TABLE_ENTRY_INFO", [
    { HandleValue: SIZE },
    { HandleCount: SIZE },
    { PointerCount: SIZE },
    { GrantedAccess: DWORD },
    { ObjectTypeIndex: DWORD },
    { HandleAttributes: DWORD },
    { Reserved: DWORD },
  ]);
  api = {
    RECT,
    MONITORINFO,
    MEMORY,
    THROTTLING,
    RATE,
    LIMITS,
    ENTRY,
    OpenProcess: kernel32.declare("OpenProcess", WINAPI, HANDLE, DWORD, BOOL, DWORD),
    CloseHandle: kernel32.declare("CloseHandle", WINAPI, BOOL, HANDLE),
    GetCurrentProcess: kernel32.declare("GetCurrentProcess", WINAPI, HANDLE),
    GetPriorityClass: kernel32.declare("GetPriorityClass", WINAPI, DWORD, HANDLE),
    SetPriorityClass: kernel32.declare("SetPriorityClass", WINAPI, BOOL, HANDLE, DWORD),
    GetProcessInformation: kernel32.declare(
      "GetProcessInformation",
      WINAPI,
      BOOL,
      HANDLE,
      ctypes.int,
      ctypes.voidptr_t,
      DWORD,
    ),
    SetProcessInformation: kernel32.declare(
      "SetProcessInformation",
      WINAPI,
      BOOL,
      HANDLE,
      ctypes.int,
      ctypes.voidptr_t,
      DWORD,
    ),
    GetProcessTimes: kernel32.declare(
      "GetProcessTimes",
      WINAPI,
      BOOL,
      HANDLE,
      ctypes.uint64_t.ptr,
      ctypes.uint64_t.ptr,
      ctypes.uint64_t.ptr,
      ctypes.uint64_t.ptr,
    ),
    GetProcessMemoryInfo: kernel32.declare("K32GetProcessMemoryInfo", WINAPI, BOOL, HANDLE, MEMORY.ptr, DWORD),
    GetProcessWorkingSetSizeEx: kernel32.declare(
      "GetProcessWorkingSetSizeEx",
      WINAPI,
      BOOL,
      HANDLE,
      SIZE.ptr,
      SIZE.ptr,
      DWORD.ptr,
    ),
    SetProcessWorkingSetSizeEx: kernel32.declare("SetProcessWorkingSetSizeEx", WINAPI, BOOL, HANDLE, SIZE, SIZE, DWORD),
    QueryFullProcessImageNameW: kernel32.declare(
      "QueryFullProcessImageNameW",
      WINAPI,
      BOOL,
      HANDLE,
      DWORD,
      ctypes.char16_t.ptr,
      DWORD.ptr,
    ),
    GetActiveProcessorCount: kernel32.declare("GetActiveProcessorCount", WINAPI, DWORD, ctypes.uint16_t),
    GetExitCodeProcess: kernel32.declare("GetExitCodeProcess", WINAPI, BOOL, HANDLE, DWORD.ptr),
    CreateJobObjectW: kernel32.declare("CreateJobObjectW", WINAPI, HANDLE, ctypes.voidptr_t, ctypes.char16_t.ptr),
    IsProcessInJob: kernel32.declare("IsProcessInJob", WINAPI, BOOL, HANDLE, HANDLE, BOOL.ptr),
    AssignProcessToJobObject: kernel32.declare("AssignProcessToJobObject", WINAPI, BOOL, HANDLE, HANDLE),
    SetInformationJobObject: kernel32.declare(
      "SetInformationJobObject",
      WINAPI,
      BOOL,
      HANDLE,
      ctypes.int,
      ctypes.voidptr_t,
      DWORD,
    ),
    NtQueryInformationProcess: ntdll.declare(
      "NtQueryInformationProcess",
      WINAPI,
      ctypes.int32_t,
      HANDLE,
      ctypes.int,
      ctypes.voidptr_t,
      ctypes.uint32_t,
      ctypes.uint32_t.ptr,
    ),
    GetForegroundWindow: user32.declare("GetForegroundWindow", WINAPI, HANDLE),
    GetTopWindow: user32.declare("GetTopWindow", WINAPI, HANDLE, HANDLE),
    GetWindow: user32.declare("GetWindow", WINAPI, HANDLE, HANDLE, ctypes.uint32_t),
    GetWindowTextW: user32.declare("GetWindowTextW", WINAPI, ctypes.int, HANDLE, ctypes.char16_t.ptr, ctypes.int),
    DwmGetWindowAttribute: dwmapi.declare(
      "DwmGetWindowAttribute",
      WINAPI,
      ctypes.int32_t,
      HANDLE,
      DWORD,
      ctypes.voidptr_t,
      DWORD,
    ),
    GetWindowThreadProcessId: user32.declare("GetWindowThreadProcessId", WINAPI, DWORD, HANDLE, DWORD.ptr),
    GetWindowRect: user32.declare("GetWindowRect", WINAPI, BOOL, HANDLE, RECT.ptr),
    IsWindowVisible: user32.declare("IsWindowVisible", WINAPI, BOOL, HANDLE),
    IsIconic: user32.declare("IsIconic", WINAPI, BOOL, HANDLE),
    GetClassNameW: user32.declare("GetClassNameW", WINAPI, ctypes.int, HANDLE, ctypes.char16_t.ptr, ctypes.int),
    GetWindowLongW: user32.declare("GetWindowLongW", WINAPI, ctypes.int32_t, HANDLE, ctypes.int),
    FindWindowExW: user32.declare(
      "FindWindowExW",
      WINAPI,
      HANDLE,
      HANDLE,
      HANDLE,
      ctypes.char16_t.ptr,
      ctypes.char16_t.ptr,
    ),
    MonitorFromWindow: user32.declare("MonitorFromWindow", WINAPI, HANDLE, HANDLE, DWORD),
    GetMonitorInfoW: user32.declare("GetMonitorInfoW", WINAPI, BOOL, HANDLE, MONITORINFO.ptr),
    SHQueryUserNotificationState: shell32.declare(
      "SHQueryUserNotificationState",
      WINAPI,
      ctypes.int32_t,
      ctypes.int.ptr,
    ),
    GetGpuPriority: gdi32.declare(
      "D3DKMTGetProcessSchedulingPriorityClass",
      WINAPI,
      ctypes.int32_t,
      HANDLE,
      ctypes.int.ptr,
    ),
    SetGpuPriority: gdi32.declare(
      "D3DKMTSetProcessSchedulingPriorityClass",
      WINAPI,
      ctypes.int32_t,
      HANDLE,
      ctypes.int,
    ),
  };
  return api;
}

/**
 * `n` (a ctypes 64-bit number) as a JS number.
 *
 * @param {*} n
 * @returns {number}
 */
const num = (n) => Number(String(n));

/**
 * The file name of the program `handle` is (cs2.exe), and its whole path.
 *
 * @param {*} handle a process's, with PROCESS_QUERY_LIMITED_INFORMATION
 * @returns {{ path: string, name: string }}
 */
function imageOf(handle) {
  const w = lib();
  const buffer = ctypes.char16_t.array(1024)();
  const size = DWORD(1024);
  if (!w.QueryFullProcessImageNameW(handle, 0, buffer, size.address())) return { path: "", name: "" };
  const path = buffer.readString();
  return { path, name: path.split("\\").pop() };
}

/**
 * Whether process `pid` is still running.
 *
 * @param {number} pid
 * @returns {boolean}
 */
function running(pid) {
  const w = lib();
  const handle = pid ? w.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid) : HANDLE(0);
  if (handle.isNull()) return false;
  const alive = stillRuns(handle);
  w.CloseHandle(handle);
  return alive;
}

/**
 * Whether the process `handle` is of hasn't ended.
 *
 * @param {*} handle
 * @returns {boolean}
 */
function stillRuns(handle) {
  const code = DWORD(0);
  return Boolean(lib().GetExitCodeProcess(handle, code.address())) && code.value === STILL_ACTIVE;
}

/**
 * The program in front: its process (`pid`), its file's name, whether it's
 * the browser (the same program file as `exe`: this profile's, or
 * another's), and whether its window fills its screen (or Windows says a
 * game has the screen to itself); and whether process `game` (a game's,
 * or 0) is still running. `window` is null if there's no window in front
 * (for a moment, as windows change places).
 * (A maximized window with its frame fills a screen that has no taskbar, or
 * a hidden one: that's no game. A game's window, full screen or borderless,
 * has no frame.)
 *
 * @param {{ exe: string, game: number }} args
 * @returns {{ window: object|null, gameRunning: boolean }}
 */
function front({ exe, game }) {
  return { window: inFront(exe), gameRunning: running(game) };
}

/**
 * The program window `win` is of: its process, and its file's path and
 * name ('' if Windows won't say).
 *
 * @param {*} win a window's handle
 * @returns {{ pid: number, path: string, name: string }}
 */
function programOf(win) {
  const w = lib();
  const pidOut = DWORD(0);
  w.GetWindowThreadProcessId(win, pidOut.address());
  const pid = pidOut.value;
  const handle = w.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, 0, pid);
  const { path, name } = handle.isNull() ? { path: "", name: "" } : imageOf(handle);
  if (!handle.isNull()) w.CloseHandle(handle);
  return { pid, path, name };
}

/**
 * The app whose window `win` is. (A Store app's window is Windows' frame's, the
 * app's own inside it: the app is the program, as its name's known and listed.)
 *
 * @param {*} win a window's handle
 * @returns {{ pid: number, path: string, name: string }} as programOf's
 */
function appOf(win) {
  const w = lib();
  const its = programOf(win);
  if (its.name.toLowerCase() !== STORE_FRAME) return its;
  try {
    const inside = w.FindWindowExW(win, null, "Windows.UI.Core.CoreWindow", null);
    const app = inside.isNull() ? null : programOf(inside);
    if (app?.name && app.pid !== its.pid) return app;
  } catch {}
  return its;
}

/**
 * The programs with a window open (minimized too), each once with its title,
 * the last used first. Not the browser (`exe`), nor a window Windows keeps out
 * of sight (a Store app's at rest, one on another desktop).
 *
 * @param {{ exe: string }} args
 * @returns {{ program: string, title: string }[]}
 */
function programs({ exe }) {
  const w = lib();
  /** @type {Map<string, { program: string, title: string }>} */
  const found = new Map();
  let win = w.GetTopWindow(null);
  for (let i = 0; i < WINDOWS_MOST && !win.isNull(); i++, win = w.GetWindow(win, GW_HWNDNEXT)) {
    if (!w.IsWindowVisible(win)) continue;
    const cloaked = DWORD(0);
    if (w.DwmGetWindowAttribute(win, DWMWA_CLOAKED, cloaked.address(), DWORD.size) === 0 && cloaked.value) continue;
    const title = ctypes.char16_t.array(256)();
    if (!w.GetWindowTextW(win, title, 256)) continue;
    const { path, name } = appOf(win);
    const key = name.toLowerCase();
    if (!name || found.has(key) || path.toLowerCase() === exe.toLowerCase()) continue;
    found.set(key, { program: name, title: title.readString() });
  }
  return [...found.values()];
}

/**
 * The window in front, as front has it.
 *
 * @param {string} exe the browser's program file
 * @returns {object|null}
 */
function inFront(exe) {
  const w = lib();
  const win = w.GetForegroundWindow();
  if (win.isNull()) return null;
  const { pid, path, name } = appOf(win);
  if (path && exe && path.toLowerCase() === exe.toLowerCase())
    return { pid, program: name, ours: true, fullScreen: false };
  const cls = ctypes.char16_t.array(256)();
  w.GetClassNameW(win, cls, 256);
  let fullScreen = false;
  if (!SHELL_CLASSES.has(cls.readString()) && w.IsWindowVisible(win) && !w.IsIconic(win)) {
    const rect = w.RECT();
    const info = w.MONITORINFO();
    info.cbSize = w.MONITORINFO.size;
    const style = w.GetWindowLongW(win, GWL_STYLE);
    const maximized =
      Boolean(style & WS_MAXIMIZE) && ((style & WS_CAPTION) === WS_CAPTION || Boolean(style & WS_THICKFRAME));
    if (
      !maximized &&
      w.GetWindowRect(win, rect.address()) &&
      w.GetMonitorInfoW(w.MonitorFromWindow(win, MONITOR_DEFAULTTONEAREST), info.address())
    ) {
      const m = info.rcMonitor;
      fullScreen = rect.left <= m.left && rect.top <= m.top && rect.right >= m.right && rect.bottom >= m.bottom;
    }
    const state = ctypes.int(0);
    if (!fullScreen && w.SHQueryUserNotificationState(state.address()) === 0)
      fullScreen = state.value === QUNS_RUNNING_D3D_FULL_SCREEN;
  }
  return { pid, program: name, ours: false, fullScreen };
}

/**
 * What's kept of process `pid`: its handle, opened once (null if it can't
 * be). One that's ended is let go, and opened afresh (its number may be
 * another's by then).
 *
 * @param {number} pid
 * @returns {object|null}
 */
function proc(pid) {
  const w = lib();
  let kept = procs.get(pid);
  if (kept) {
    if (stillRuns(kept.handle)) return kept;
    forget(pid);
  }
  let handle = w.OpenProcess(
    PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_SET_INFORMATION | PROCESS_SET_QUOTA | PROCESS_TERMINATE,
    0,
    pid,
  );
  if (handle.isNull()) handle = w.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_SET_INFORMATION, 0, pid);
  if (handle.isNull()) return null;
  kept = { handle, priority: null, eco: null, gpu: null, job: null, capped: false, ram: null, set: null };
  procs.set(pid, kept);
  return kept;
}

/**
 * Process `pid` let go of (it's ended, or isn't the browser's now).
 *
 * @param {number} pid
 */
function forget(pid) {
  const kept = procs.get(pid);
  if (!kept) return;
  lib().CloseHandle(kept.handle);
  procs.delete(pid);
}

/**
 * Each of the processes `pids`: its processor time so far (ms) and its
 * memory in RAM (bytes); how many processors there are (logical ones, every
 * group's); and, with `gpu`, the graphics card's work (the
 * busiest of its engines, %) and its memory (bytes) the processes use
 * together (null till Windows has two readings, or if it can't say).
 *
 * @param {{ pids: number[], gpu: boolean }} args
 * @returns {{ cpu: object, ram: object, cores: number, gpu: number|null, vram: number|null }}
 */
function measure({ pids, gpu }) {
  const w = lib();
  const cpu = {};
  const ram = {};
  const held = {}; // (what each has committed: what it holds, in RAM or not)
  for (const pid of pids) {
    const kept = proc(pid);
    if (!kept) continue;
    const created = ctypes.uint64_t(0);
    const exited = ctypes.uint64_t(0);
    const kernel = ctypes.uint64_t(0);
    const user = ctypes.uint64_t(0);
    if (w.GetProcessTimes(kept.handle, created.address(), exited.address(), kernel.address(), user.address())) {
      cpu[pid] = (num(kernel.value) + num(user.value)) / 10000;
    }
    const memory = w.MEMORY();
    memory.cb = w.MEMORY.size;
    if (w.GetProcessMemoryInfo(kept.handle, memory.address(), w.MEMORY.size)) {
      ram[pid] = num(memory.PrivateWorkingSetSize);
      held[pid] = num(memory.PagefileUsage);
    } else {
      // (A Windows 10 from before 2023 hasn't that: its whole working set, then.)
      memory.cb = MEMORY_BASIC;
      if (w.GetProcessMemoryInfo(kept.handle, memory.address(), MEMORY_BASIC)) {
        ram[pid] = num(memory.WorkingSetSize);
        held[pid] = num(memory.PagefileUsage);
      }
    }
  }
  // (One no longer the browser's is let go of, unless it's still to be put back as it was.)
  for (const [pid, kept] of [...procs]) if (!pids.includes(pid) && (!kept.set || !stillRuns(kept.handle))) forget(pid);
  const card = gpu ? gpuUse(new Set(pids)) : { gpu: null, vram: null };
  return { cpu, ram, held, cores: w.GetActiveProcessorCount(0xffff) || 1, ...card }; // (ALL_PROCESSOR_GROUPS)
}

/**
 * Windows' GPU counters (pdh.dll), as Task Manager reads them: the memory
 * each process has on the graphics card, and how busy it keeps each of the
 * card's engines. Opened once, and kept.
 *
 * @returns {object|null}
 */
function counters() {
  if (pdh) return pdh.ok ? pdh : null;
  pdh = { ok: false };
  try {
    const lib = ctypes.open("pdh.dll");
    const open = lib.declare("PdhOpenQueryW", WINAPI, ctypes.int32_t, ctypes.char16_t.ptr, SIZE, HANDLE.ptr);
    const add = lib.declare(
      "PdhAddEnglishCounterW",
      WINAPI,
      ctypes.int32_t,
      HANDLE,
      ctypes.char16_t.ptr,
      SIZE,
      HANDLE.ptr,
    );
    const query = HANDLE();
    if (open(null, 0, query.address()) !== 0) return null;
    const memory = HANDLE();
    const engines = HANDLE();
    if (add(query, "\\GPU Process Memory(*)\\Dedicated Usage", 0, memory.address()) !== 0) return null;
    if (add(query, "\\GPU Engine(*)\\Utilization Percentage", 0, engines.address()) !== 0) return null;
    pdh = {
      ok: true,
      query,
      memory,
      engines,
      collect: lib.declare("PdhCollectQueryData", WINAPI, ctypes.int32_t, HANDLE),
      array: lib.declare(
        "PdhGetFormattedCounterArrayW",
        WINAPI,
        ctypes.int32_t,
        HANDLE,
        DWORD,
        DWORD.ptr,
        DWORD.ptr,
        ctypes.voidptr_t,
      ),
      LARGE: new ctypes.StructType("PDH_FMT_COUNTERVALUE_ITEM_W", [
        { szName: ctypes.char16_t.ptr },
        { CStatus: DWORD },
        { pad: DWORD },
        { value: ctypes.int64_t },
      ]),
      DOUBLE: new ctypes.StructType("PDH_FMT_COUNTERVALUE_ITEM_W_D", [
        { szName: ctypes.char16_t.ptr },
        { CStatus: DWORD },
        { pad: DWORD },
        { value: ctypes.double },
      ]),
      first: true,
    };
    return pdh;
  } catch {
    return null;
  }
}

/**
 * A counter's every instance: [its name, its value].
 *
 * @param {object} c counters()
 * @param {*} counter
 * @param {boolean} large a whole number (bytes), not a fraction (%)
 * @returns {Array<[string, number]>|null}
 */
function instances(c, counter, large) {
  const size = DWORD(0);
  const count = DWORD(0);
  if (c.array(counter, large ? PDH_FMT_LARGE : PDH_FMT_DOUBLE, size.address(), count.address(), null) !== PDH_MORE_DATA)
    return null;
  const buffer = ctypes.uint8_t.array(size.value)();
  if (c.array(counter, large ? PDH_FMT_LARGE : PDH_FMT_DOUBLE, size.address(), count.address(), buffer.address()) !== 0)
    return null;
  const items = ctypes.cast(buffer.address(), (large ? c.LARGE : c.DOUBLE).array(count.value).ptr).contents;
  const all = [];
  for (let i = 0; i < count.value; i++)
    all.push([items[i].szName.readString(), large ? num(items[i].value) : items[i].value]);
  return all;
}

/**
 * The graphics card's work (%: the busiest engine, the processes' work on
 * each added up) and memory (bytes) the processes `pids` use.
 *
 * @param {Set<number>} pids
 * @returns {{ gpu: number|null, vram: number|null }}
 */
function gpuUse(pids) {
  const c = counters();
  if (!c || c.collect(c.query) !== 0) return { gpu: null, vram: null };
  const pidOf = (name) => Number(/^pid_(\d+)_/.exec(name)?.[1]);
  let vram = 0;
  for (const [name, bytes] of instances(c, c.memory, true) ?? []) if (pids.has(pidOf(name))) vram += bytes;
  let gpu = null;
  if (!c.first) {
    const byEngine = new Map();
    for (const [name, percent] of instances(c, c.engines, false) ?? []) {
      if (!pids.has(pidOf(name))) continue;
      const engine = name.replace(/^pid_\d+_/, "");
      byEngine.set(engine, (byEngine.get(engine) ?? 0) + percent);
    }
    gpu = Math.min(100, Math.max(0, ...byEngine.values()));
  }
  c.first = false;
  return { gpu, vram };
}

/**
 * The job process `pid` is in that the browser holds a handle to (its
 * sandbox's), found among the browser's own handles; for the browser
 * itself (`self`), ours, that it's put in. Null if there's none (it's
 * left uncapped): a process is put in its job as it starts, so one found
 * in none isn't looked for again.
 *
 * @param {number} pid
 * @param {object} kept proc(pid)
 * @param {boolean} self
 * @returns {*} a job's handle, or null
 */
function jobOf(pid, kept, self) {
  const w = lib();
  const isIn = (job) => {
    const result = BOOL(0);
    return Boolean(w.IsProcessInJob(kept.handle, job, result.address()) && result.value);
  };
  if (kept.job === false) return null;
  if (kept.job && isIn(kept.job)) return kept.job;
  kept.job = null;
  if (!ownJob) {
    ownJob = w.CreateJobObjectW(null, null);
    if (ownJob.isNull()) return null;
    const limits = w.LIMITS();
    limits.LimitFlags = JOB_OBJECT_LIMIT_SILENT_BREAKAWAY_OK;
    w.SetInformationJobObject(ownJob, JOB_EXTENDED_LIMITS, limits.address(), w.LIMITS.size);
  }
  if (self) {
    if (!ownJobHolds) ownJobHolds = Boolean(w.AssignProcessToJobObject(ownJob, kept.handle));
    return ownJobHolds ? (kept.job = ownJob) : null;
  }
  handles ??= ownHandles();
  jobType ??= handles.find((h) => h.value === num(ctypes.cast(ownJob, SIZE).value))?.type ?? null;
  if (jobType === null) return null;
  for (const h of handles) {
    if (h.type !== jobType || h.value === num(ctypes.cast(ownJob, SIZE).value)) continue;
    const job = ctypes.cast(SIZE(h.value), HANDLE);
    if (isIn(job)) return (kept.job = job);
  }
  kept.job = false;
  return null;
}

/**
 * The browser's own handles: each one's value and its object's type number.
 *
 * @returns {Array<{ value: number, type: number }>}
 */
function ownHandles() {
  const w = lib();
  let size = 64 * 1024;
  for (let tries = 0; tries < 6; tries++) {
    const buffer = ctypes.uint8_t.array(size)();
    const needed = ctypes.uint32_t(0);
    if (
      w.NtQueryInformationProcess(
        w.GetCurrentProcess(),
        PROCESS_HANDLE_INFORMATION,
        buffer.address(),
        size,
        needed.address(),
      ) === 0
    ) {
      const count = num(ctypes.cast(buffer.address(), SIZE.ptr).contents);
      const entries = ctypes.cast(buffer.addressOfElement(2 * SIZE.size), w.ENTRY.array(count).ptr).contents;
      const list = [];
      for (let i = 0; i < count; i++)
        list.push({ value: num(entries[i].HandleValue), type: entries[i].ObjectTypeIndex });
      return list;
    }
    size = Math.max(size * 2, needed.value + 4096);
  }
  return [];
}

/**
 * A job's processor capped at `rate` hundredths of a percent of the whole
 * processor (every core), or not at all (0).
 *
 * @param {*} job
 * @param {number} rate 0, or 1 to 10000
 * @returns {boolean} whether Windows took it
 */
function capJob(job, rate) {
  const w = lib();
  const info = w.RATE();
  if (rate > 0) {
    info.ControlFlags = CPU_RATE_ENABLE | CPU_RATE_HARD_CAP;
    info.CpuRate = Math.max(1, Math.min(10000, Math.round(rate)));
  }
  return Boolean(w.SetInformationJobObject(job, JOB_CPU_RATE, info.address(), w.RATE.size));
}

/**
 * A process's efficiency mode (EcoQoS), as Windows has it: whether it's
 * been set at all (`control`) and to what (`state`); null if Windows
 * won't say.
 *
 * @param {object} kept proc(pid)
 * @returns {{ control: number, state: number }|null}
 */
function ecoOf(kept) {
  const w = lib();
  const now = w.THROTTLING();
  now.Version = 1;
  if (!w.GetProcessInformation(kept.handle, PROCESS_POWER_THROTTLING, now.address(), w.THROTTLING.size)) return null;
  return { control: now.ControlMask & ECO, state: now.StateMask & ECO };
}

/**
 * A process's efficiency mode set (ecoOf).
 *
 * @param {object} kept proc(pid)
 * @param {number} control
 * @param {number} state
 * @returns {boolean} whether Windows took it
 */
function setEco(kept, control, state) {
  const w = lib();
  const eco = w.THROTTLING();
  eco.Version = 1;
  eco.ControlMask = control;
  eco.StateMask = state;
  return Boolean(w.SetProcessInformation(kept.handle, PROCESS_POWER_THROTTLING, eco.address(), w.THROTTLING.size));
}

/**
 * The browser's processes (`procs`: { pid, type, heard } each, `self` the
 * browser's own) yielding to the game: `cpu`, a lower priority and
 * efficiency mode; `gpu`, a lower priority on the graphics card; `caps`,
 * each process's share of the processor (hundredths of a percent; none: no
 * cap). Pages go to the lowest priority, as Firefox has pages out of sight:
 * with efficiency mode, that's what Task Manager shows as "Efficiency
 * mode". A page that's heard (`heard`: playing sound, or in a call; or one
 * out of sight Firefox itself keeps above the lowest for it) stays a step
 * under the game and out of efficiency mode, so its sound isn't broken up.
 * The browser's own processes (CORE: they carry its sound, its downloads
 * and every page's traffic) go a step under the game, in efficiency mode;
 * or, by `whole` (Settings > Gaming mode, "Efficiency mode"), to the lowest
 * too: 1, while no page is heard; 2, whatever's heard. How each was is kept the
 * first time, for restore; if Firefox changes it meanwhile (a tab shown, or
 * heard), that's kept instead, and none is put above where Firefox has it.
 *
 * `ram`: each process's share of the memory limit, in bytes (none: no hard
 * limit): the most of it Windows keeps in RAM (holdRam).
 *
 * @param {{ procs: Array<{ pid: number, type: string, heard: boolean }>, self: number, cpu: boolean, gpu: boolean, caps: object|null, whole?: number, ram?: object|null }} args
 * @returns {{ capped: number }} how many processes are capped
 */
function apply({ procs: list, self, cpu, gpu, caps, whole = 0, ram = null }) {
  const w = lib();
  let capped = 0;
  handles = null;
  const begun = begunAt(self); // (as it was before this look: what's new since began at it)
  let anyLoud = false;
  // (Pages first: whether one's heard says how far the browser's own go.)
  const ordered = [...list].sort((a, b) => Number(CORE.has(a.type)) - Number(CORE.has(b.type)));
  for (const { pid, type, heard } of ordered) {
    const kept = proc(pid);
    if (!kept) continue;
    kept.set ??= {};
    if (cpu) {
      const core = CORE.has(type);
      const now = w.GetPriorityClass(kept.handle);
      const eco = ecoOf(kept);
      const on = Boolean(eco?.control && eco.state);
      // (How it was; or as Firefox has made it since. One started while the
      // main one was lowered began at that, though: normal, as it would be;
      // unless it's in efficiency mode, which no process begins in: a page
      // Firefox has put out of sight since.)
      if (now && kept.set.priority !== now)
        kept.priority = kept.priority === null && now === begun && !on ? NORMAL_PRIORITY_CLASS : now;
      const loud = !core && (Boolean(heard) || kept.priority === BELOW_NORMAL_PRIORITY_CLASS);
      if (loud) anyLoud = true;
      const lowest = core ? whole === 2 || (whole === 1 && !anyLoud) : !loud;
      let want = lowest ? IDLE_PRIORITY_CLASS : BELOW_NORMAL_PRIORITY_CLASS;
      if (PRIORITIES.includes(kept.priority) && PRIORITIES.indexOf(want) > PRIORITIES.indexOf(kept.priority))
        want = kept.priority;
      if (now && (now === want || w.SetPriorityClass(kept.handle, want))) kept.set.priority = want;
      if (eco) {
        if (!(kept.set.eco && on)) kept.eco = eco; // (how it was; or as Firefox has made it since)
        if (loud) {
          if (kept.set.eco && on) setEco(kept, kept.eco.control, kept.eco.state);
          delete kept.set.eco;
        } else if (on || setEco(kept, ECO, ECO)) kept.set.eco = true;
      }
    } else unsetCpu(kept);
    if (gpu) {
      if (kept.gpu === null) {
        const was = ctypes.int(-1);
        if (w.GetGpuPriority(kept.handle, was.address()) === 0) kept.gpu = was.value; // (a process that's never used the card has none)
      }
      if (kept.gpu !== null && kept.gpu >= GPU_NORMAL && w.SetGpuPriority(kept.handle, GPU_BELOW_NORMAL) === 0)
        kept.set.gpu = true;
    } else unsetGpu(kept);
    const rate = caps?.[pid] ?? 0;
    if (rate > 0) {
      const job = jobOf(pid, kept, pid === self);
      if (job && capJob(job, rate)) {
        kept.capped = true;
        capped++;
      }
    } else unsetCap(kept);
    const most = ram?.[pid] ?? 0;
    if (most > 0) holdRam(kept, most);
    else unsetRam(kept);
  }
  handles = null;
  return { capped };
}

/**
 * A process's memory in RAM held to `most` bytes: a hard maximum to its
 * working set, so Windows keeps no more of it in RAM, whatever it does (the
 * rest stays its own, out of RAM: on the page file once the RAM's wanted,
 * and back as it's used). How its working set's limits were is kept the
 * first time, for unsetRam. Lowered whenever its share is; raised only for
 * a share that's grown by RAM_STEP or a tenth, not at each look.
 *
 * @param {object} kept a process's
 * @param {number} most bytes
 * @returns {boolean} whether it's held
 */
function holdRam(kept, most) {
  const w = lib();
  if (kept.ram === false) return false; // (it can't be: not ours to limit)
  if (!kept.ram) {
    const least = SIZE(0);
    const top = SIZE(0);
    const flags = DWORD(0);
    if (!w.GetProcessWorkingSetSizeEx(kept.handle, least.address(), top.address(), flags.address())) {
      kept.ram = false;
      return false;
    }
    kept.ram = { least: least.value, top: top.value, flags: flags.value, set: 0 };
  }
  const { set } = kept.ram;
  if (set && most >= set && most - set < Math.max(RAM_STEP, set / 10)) return true;
  if (
    !w.SetProcessWorkingSetSizeEx(
      kept.handle,
      RAM_LEAST,
      Math.max(2 * RAM_LEAST, Math.floor(most)),
      HARD_MAX_ENABLE | HARD_MIN_DISABLE,
    )
  ) {
    if (!set) kept.ram = false;
    return Boolean(set);
  }
  kept.ram.set = most;
  return true;
}

/** @param {object} kept a process's: its working set's limits as they were. */
function unsetRam(kept) {
  if (!kept.ram?.set) return;
  const { least, top, flags } = kept.ram;
  lib().SetProcessWorkingSetSizeEx(
    kept.handle,
    least,
    top,
    (flags & HARD_MAX_ENABLE ? HARD_MAX_ENABLE : HARD_MAX_DISABLE) |
      (flags & HARD_MIN_ENABLE ? HARD_MIN_ENABLE : HARD_MIN_DISABLE),
  );
  kept.ram.set = 0;
}

/**
 * A process's priority and efficiency mode as they were, unless Firefox has
 * set them since (they're no longer what was set here): its own stand.
 *
 * @param {object} kept a process's
 */
function unsetCpu(kept) {
  const w = lib();
  if (kept.set?.priority && kept.priority && w.GetPriorityClass(kept.handle) === kept.set.priority)
    w.SetPriorityClass(kept.handle, kept.priority);
  if (kept.set?.eco && kept.eco) {
    const eco = ecoOf(kept);
    if (eco?.control && eco.state) setEco(kept, kept.eco.control, kept.eco.state);
  }
  if (kept.set) {
    delete kept.set.priority;
    delete kept.set.eco;
  }
}

/** @param {object} kept a process's: its priority on the graphics card as it was. */
function unsetGpu(kept) {
  if (kept.set?.gpu && kept.gpu !== null) lib().SetGpuPriority(kept.handle, kept.gpu);
  if (kept.set) delete kept.set.gpu;
}

/** @param {object} kept a process's: no cap on its processor. */
function unsetCap(kept) {
  if (kept.capped && kept.job) capJob(kept.job, 0);
  kept.capped = false;
}

/**
 * The priority the browser's processes begin at while its main one
 * (`self`) is lowered by us: Windows starts a process whose parent is below
 * normal at the parent's priority. 0: it isn't lowered (they begin at
 * normal).
 *
 * @param {number} self the main process
 * @returns {number} a priority class, or 0
 */
function begunAt(self) {
  const main = procs.get(self);
  return main?.set?.priority && main.priority && main.set.priority !== main.priority ? main.set.priority : 0;
}

/**
 * Every process as it was: no lower priorities, no caps, no limit to its
 * memory in RAM; and let go of.
 * One of `pids` (the browser's children now) started since they were last
 * looked at, so still at the priority it began at (begunAt): at normal.
 *
 * @param {{ self?: number, pids?: number[] }} args
 * @returns {boolean}
 */
function restore({ self = 0, pids = [] } = {}) {
  const w = lib();
  const begun = begunAt(self);
  if (begun) {
    for (const pid of pids) {
      const kept = proc(pid);
      if (!kept || kept.priority !== null || w.GetPriorityClass(kept.handle) !== begun) continue;
      const eco = ecoOf(kept);
      if (!(eco?.control && eco.state)) w.SetPriorityClass(kept.handle, NORMAL_PRIORITY_CLASS); // (in efficiency mode: Firefox's own doing, a page out of sight)
    }
  }
  for (const [pid, kept] of procs) {
    unsetCpu(kept);
    unsetGpu(kept);
    unsetCap(kept);
    unsetRam(kept);
    forget(pid);
  }
  return true;
}

const OPS = { front, programs, measure, apply, restore };

onmessage = ({ data: { id, op, args } }) => {
  try {
    postMessage({ id, result: OPS[op](args ?? {}) });
  } catch (error) {
    postMessage({ id, error: String(error?.message ?? error) });
  }
};
