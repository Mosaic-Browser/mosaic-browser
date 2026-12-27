// @ts-check
/**
 * @file
 * What the browser asks of Windows directly (through js-ctypes):
 *  - where the pointer is on the screen, and whether its buttons are held:
 *    pages take the pointer's events, so the pane bars, focusing a pane by
 *    pointing at it and tab drags watch it this way; and which window is in
 *    front there (a tab dragged over one);
 *  - moving a process's memory out of RAM, for hibernating tabs
 *    (EmptyWorkingSet);
 *  - a window moved by Windows from a press already held (moveWithPress),
 *    for dragging a window by its lone tab;
 *  - a new window kept out of sight until it's ready: an empty region of
 *    it shown, while
 *    it's drawn as usual, without Windows' animations or its acrylic;
 *  - a window faded whole, acrylic and all (a layered window), for one
 *    being moved over another's tabs;
 *  - no title bar of Windows' own color over a window's acrylic;
 *  - whether Windows is locked (the passwords' vault locks with it);
 *  - a secret sealed so only this Windows account opens it (Windows' data
 *    protection, DPAPI): the key of the fingerprints of the sites with
 *    sign-ins (SignInSites.sys.mjs);
 *  - a file put in the Recycle Bin (a download deleted);
 *  - where a file really is, whatever links its path goes through
 *    (AI agents: agents/visit.sys.mjs).
 * Elsewhere than Windows, or if a call can't be made, each does nothing
 * (and says so: null or false). But on Linux the pointer's known, from our
 * windows' own events (core/pointer.sys.mjs: watchPointer); a window's moved
 * from a press (GDK); a file's put in the Trash (GIO); the desktop says whether
 * the screen's locked (desktop-worker.js); and a secret's sealed with a key
 * its keyring keeps (KWallet, GNOME's: Firefox's own OS key store).
 */

const { Pointer } = ChromeUtils.importESModule("chrome://mosaic/content/modules/core/pointer.sys.mjs");

/**
 * Loaded when first used. (For the checker: Firefox's own, as anything, their
 * types not being among those it has.)
 *
 * @type {{
 *   ctypes: *,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  ctypes: "resource://gre/modules/ctypes.sys.mjs",
});

const WIN = Services.appinfo.OS === "WINNT";
const LINUX = Services.appinfo.OS === "Linux";
// (Headless, nothing's on the screen to point at: the pointer that is
// isn't in its windows.)
const HEADLESS = Boolean(Services.env.get("MOZ_HEADLESS"));
const VK_LBUTTON = 0x01;
const PROCESS_QUERY_LIMITED_INFORMATION = 0x1000;
const PROCESS_SET_QUOTA = 0x0100;
const WM_NCLBUTTONDOWN = 0x00a1;
const HTCAPTION = 2;
const DWMWA_TRANSITIONS_FORCEDISABLED = 3;
const DWMWA_WINDOW_CORNER_PREFERENCE = 33;
const DWMWCP_ROUND = 2;
const GWL_STYLE = -16;
const WS_CAPTION = 0x00c00000; // (its border and dialog frame)
const WS_THICKFRAME = 0x00040000;
const SWP_FRAME_ONLY = 0x0001 | 0x0002 | 0x0004 | 0x0010 | 0x0020 | 0x0200; // NOSIZE NOMOVE NOZORDER NOACTIVATE FRAMECHANGED NOOWNERZORDER
const DWMWA_CAPTION_COLOR = 35;
const DWMWA_COLOR_NONE = 0xfffffffe;
const DWMWA_SYSTEMBACKDROP_TYPE = 38;
const GWL_EXSTYLE = -20;
const WS_EX_LAYERED = 0x00080000;
const WS_EX_TRANSPARENT = 0x00000020;
const WS_POPUP = 0x80000000;
const DWMWA_CLOAKED = 14;
const GW_HWNDNEXT = 2;
const GA_ROOT = 2;
const LWA_ALPHA = 0x2;
const DESKTOP_SWITCHDESKTOP = 0x0100;
const FO_DELETE = 3;
const FILE_SHARE_ALL = 0x7; // (read, write, delete)
const OPEN_EXISTING = 3;
const FILE_FLAG_BACKUP_SEMANTICS = 0x02000000; // (a folder too)
const LONGEST_PATH = 32768; // characters
const PATH_MAX = 4096; // bytes: Linux's longest path
// SILENT NOCONFIRMATION ALLOWUNDO NOERRORUI, and WANTNUKEWARNING: Windows asks
// before deleting for good one too big for the Recycle Bin.
const FOF_RECYCLE = 0x0004 | 0x0010 | 0x0040 | 0x0400 | 0x4000;

/**
 * Windows' functions and the types they take, as load() gives them. (They're
 * js-ctypes', which the checker has no types for: anything.)
 *
 * @typedef {*} WinApi
 */

/** @type {WinApi|null|undefined} */
let api = undefined;

/**
 * Windows' own word on a session (wtsapi32): left out where it can't be
 * had, the rest still there.
 *
 * @param {*} ctypes js-ctypes
 * @param {*} BOOL its type for a BOOL
 * @param {*} HANDLE for a HANDLE
 * @param {*} DWORD for a DWORD
 * @returns {{ WTSQuerySessionInformationW?: Function, WTSFreeMemory?: Function }}
 */
function sessionApi(ctypes, BOOL, HANDLE, DWORD) {
  try {
    const wtsapi32 = ctypes.open("wtsapi32.dll");
    return {
      WTSQuerySessionInformationW: wtsapi32.declare(
        "WTSQuerySessionInformationW",
        ctypes.winapi_abi,
        BOOL,
        HANDLE,
        DWORD,
        ctypes.int,
        ctypes.voidptr_t.ptr,
        DWORD.ptr,
      ),
      WTSFreeMemory: wtsapi32.declare("WTSFreeMemory", ctypes.winapi_abi, ctypes.void_t, ctypes.voidptr_t),
    };
  } catch (error) {
    console.error("Mosaic Browser: Windows' sessions", error);
    return {};
  }
}

// Whether Windows says this session is locked (WTSINFOEXW's SessionFlags:
// 0 locked, 1 unlocked); null if it doesn't say.
const WTS_CURRENT_SESSION = 0xffffffff;
const WTS_SESSION_INFO_EX = 25;
/**
 * Whether Windows says this session is locked; null if it doesn't say.
 *
 * @param {WinApi} w Windows' functions (load())
 * @returns {boolean|null}
 */
function sessionSaysLocked(w) {
  if (!w.WTSQuerySessionInformationW) return null;
  const { ctypes } = lazy;
  const buffer = ctypes.voidptr_t();
  const length = ctypes.uint32_t(0);
  try {
    if (
      !w.WTSQuerySessionInformationW(
        null,
        WTS_CURRENT_SESSION,
        WTS_SESSION_INFO_EX,
        buffer.address(),
        length.address(),
      ) ||
      buffer.isNull()
    )
      return null;
    try {
      // (Level, padding, then level 1's SessionId, SessionState, SessionFlags.)
      if (length.value < 20) return null;
      const words = ctypes.cast(buffer, ctypes.int32_t.array(5).ptr).contents;
      if (words[0] !== 1) return null;
      return words[4] === 0 ? true : words[4] === 1 ? false : null;
    } finally {
      w.WTSFreeMemory(buffer);
    }
  } catch (error) {
    console.error("Mosaic Browser: whether Windows is locked", error);
    return null;
  }
}

/**
 * Windows' functions and the types they take (js-ctypes), loaded the first time
 * they're asked for. Null elsewhere than Windows, or if they can't be loaded.
 *
 * @returns {WinApi|null}
 */
function load() {
  if (api !== undefined) return api;
  api = null;
  if (!WIN) return api;
  try {
    const { ctypes } = lazy;
    const user32 = ctypes.open("user32.dll");
    const kernel32 = ctypes.open("kernel32.dll");
    const gdi32 = ctypes.open("gdi32.dll");
    const dwmapi = ctypes.open("dwmapi.dll");
    const crypt32 = ctypes.open("crypt32.dll");
    const shell32 = ctypes.open("shell32.dll");
    const POINT = new ctypes.StructType("POINT", [{ x: ctypes.long }, { y: ctypes.long }]);
    const RECT = new ctypes.StructType("RECT", [
      { left: ctypes.long },
      { top: ctypes.long },
      { right: ctypes.long },
      { bottom: ctypes.long },
    ]);
    const BOOL = ctypes.int32_t;
    const HANDLE = ctypes.voidptr_t;
    const DWORD = ctypes.uint32_t;
    const DATA_BLOB = new ctypes.StructType("DATA_BLOB", [{ cbData: DWORD }, { pbData: ctypes.uint8_t.ptr }]);
    const SHFILEOPSTRUCTW = new ctypes.StructType("SHFILEOPSTRUCTW", [
      { hwnd: HANDLE },
      { wFunc: ctypes.uint32_t },
      { pFrom: ctypes.char16_t.ptr },
      { pTo: ctypes.char16_t.ptr },
      { fFlags: ctypes.uint16_t },
      { fAnyOperationsAborted: BOOL },
      { hNameMappings: ctypes.voidptr_t },
      { lpszProgressTitle: ctypes.char16_t.ptr },
    ]);
    const protecting = (/** @type {string} */ name) =>
      crypt32.declare(
        name,
        ctypes.winapi_abi,
        BOOL,
        DATA_BLOB.ptr,
        ctypes.char16_t.ptr,
        DATA_BLOB.ptr,
        ctypes.voidptr_t,
        ctypes.voidptr_t,
        DWORD,
        DATA_BLOB.ptr,
      );
    api = {
      ctypes,
      POINT,
      RECT,
      BOOL,
      DATA_BLOB,
      SHFILEOPSTRUCTW,
      SHFileOperationW: shell32.declare("SHFileOperationW", ctypes.winapi_abi, ctypes.int, SHFILEOPSTRUCTW.ptr),
      GetCursorPos: user32.declare("GetCursorPos", ctypes.winapi_abi, BOOL, POINT.ptr),
      GetAsyncKeyState: user32.declare("GetAsyncKeyState", ctypes.winapi_abi, ctypes.short, ctypes.int),
      GetSystemMetrics: user32.declare("GetSystemMetrics", ctypes.winapi_abi, ctypes.int, ctypes.int),
      ReleaseCapture: user32.declare("ReleaseCapture", ctypes.winapi_abi, BOOL),
      PostMessageW: user32.declare(
        "PostMessageW",
        ctypes.winapi_abi,
        BOOL,
        HANDLE,
        ctypes.uint32_t,
        ctypes.uintptr_t,
        ctypes.intptr_t,
      ),
      IsWindowVisible: user32.declare("IsWindowVisible", ctypes.winapi_abi, BOOL, HANDLE),
      GetTopWindow: user32.declare("GetTopWindow", ctypes.winapi_abi, HANDLE, HANDLE),
      GetWindow: user32.declare("GetWindow", ctypes.winapi_abi, HANDLE, HANDLE, ctypes.uint32_t),
      GetWindowRect: user32.declare("GetWindowRect", ctypes.winapi_abi, BOOL, HANDLE, RECT.ptr),
      GetAncestor: user32.declare("GetAncestor", ctypes.winapi_abi, HANDLE, HANDLE, ctypes.uint32_t),
      GetWindowThreadProcessId: user32.declare("GetWindowThreadProcessId", ctypes.winapi_abi, DWORD, HANDLE, DWORD.ptr),
      SetWindowRgn: user32.declare("SetWindowRgn", ctypes.winapi_abi, ctypes.int, HANDLE, HANDLE, BOOL),
      GetWindowLongPtrW: user32.declare("GetWindowLongPtrW", ctypes.winapi_abi, ctypes.intptr_t, HANDLE, ctypes.int),
      SetWindowLongPtrW: user32.declare(
        "SetWindowLongPtrW",
        ctypes.winapi_abi,
        ctypes.intptr_t,
        HANDLE,
        ctypes.int,
        ctypes.intptr_t,
      ),
      SetWindowPos: user32.declare(
        "SetWindowPos",
        ctypes.winapi_abi,
        BOOL,
        HANDLE,
        HANDLE,
        ctypes.int,
        ctypes.int,
        ctypes.int,
        ctypes.int,
        ctypes.uint32_t,
      ),
      SetLayeredWindowAttributes: user32.declare(
        "SetLayeredWindowAttributes",
        ctypes.winapi_abi,
        BOOL,
        HANDLE,
        DWORD,
        ctypes.uint8_t,
        DWORD,
      ),
      OpenInputDesktop: user32.declare("OpenInputDesktop", ctypes.winapi_abi, HANDLE, DWORD, BOOL, DWORD),
      CloseDesktop: user32.declare("CloseDesktop", ctypes.winapi_abi, BOOL, HANDLE),
      ...sessionApi(ctypes, BOOL, HANDLE, DWORD),
      CreateRectRgn: gdi32.declare(
        "CreateRectRgn",
        ctypes.winapi_abi,
        HANDLE,
        ctypes.int,
        ctypes.int,
        ctypes.int,
        ctypes.int,
      ),
      DeleteObject: gdi32.declare("DeleteObject", ctypes.winapi_abi, BOOL, HANDLE),
      // (Its HRESULT as a number: a ctypes.long would come back as an object.)
      DwmSetWindowAttribute: dwmapi.declare(
        "DwmSetWindowAttribute",
        ctypes.winapi_abi,
        ctypes.int32_t,
        HANDLE,
        DWORD,
        ctypes.voidptr_t,
        DWORD,
      ),
      DwmGetWindowAttribute: dwmapi.declare(
        "DwmGetWindowAttribute",
        ctypes.winapi_abi,
        ctypes.int32_t,
        HANDLE,
        DWORD,
        ctypes.voidptr_t,
        DWORD,
      ),
      OpenProcess: kernel32.declare("OpenProcess", ctypes.winapi_abi, HANDLE, DWORD, BOOL, DWORD),
      CreateFileW: kernel32.declare(
        "CreateFileW",
        ctypes.winapi_abi,
        HANDLE,
        ctypes.char16_t.ptr,
        DWORD,
        DWORD,
        ctypes.voidptr_t,
        DWORD,
        DWORD,
        HANDLE,
      ),
      GetFinalPathNameByHandleW: kernel32.declare(
        "GetFinalPathNameByHandleW",
        ctypes.winapi_abi,
        DWORD,
        HANDLE,
        ctypes.char16_t.ptr,
        DWORD,
        DWORD,
      ),
      CloseHandle: kernel32.declare("CloseHandle", ctypes.winapi_abi, BOOL, HANDLE),
      EmptyWorkingSet: kernel32.declare("K32EmptyWorkingSet", ctypes.winapi_abi, BOOL, HANDLE),
      LocalFree: kernel32.declare("LocalFree", ctypes.winapi_abi, HANDLE, HANDLE),
      CryptProtectData: protecting("CryptProtectData"),
      // (Its description out: a null.)
      CryptUnprotectData: crypt32.declare(
        "CryptUnprotectData",
        ctypes.winapi_abi,
        BOOL,
        DATA_BLOB.ptr,
        ctypes.voidptr_t,
        DATA_BLOB.ptr,
        ctypes.voidptr_t,
        ctypes.voidptr_t,
        DWORD,
        DATA_BLOB.ptr,
      ),
    };
  } catch (error) {
    console.error("Mosaic Browser: Windows' functions couldn't be loaded", error);
    api = null;
  }
  return api;
}

// The pointer on Linux, as our windows' events have it (Native.watchPointer).
// (Headless, there's none: as on Windows, below.)
const pointer = LINUX && !HEADLESS ? new Pointer() : null;

/** @type {WinApi|null|undefined} GDK's functions, as loadGdk() gives them */
let gdkApi = undefined;

/**
 * GDK's functions that move a window, loaded the first time; null if they
 * can't be. (GDK is what Firefox has its windows from on Linux.)
 *
 * @returns {WinApi|null}
 */
function loadGdk() {
  if (gdkApi !== undefined) return gdkApi;
  try {
    const { ctypes } = lazy;
    const { voidptr_t: P, int: INT, uint32_t: UINT } = ctypes;
    const gdk = ctypes.open("libgdk-3.so.0");
    const declare = (/** @type {string} */ name, /** @type {*[]} */ ...types) =>
      gdk.declare(name, ctypes.default_abi, ...types);
    gdkApi = {
      ctypes,
      toplevel: declare("gdk_window_get_toplevel", P, P),
      display: declare("gdk_display_get_default", P),
      seat: declare("gdk_display_get_default_seat", P, P),
      pointerOf: declare("gdk_seat_get_pointer", P, P),
      positionOf: declare("gdk_device_get_position", ctypes.void_t, P, P.ptr, INT.ptr, INT.ptr),
      beginMove: declare("gdk_window_begin_move_drag", ctypes.void_t, P, INT, INT, INT, UINT),
      screenOf: declare("gdk_window_get_screen", P, P),
      atom: declare("gdk_atom_intern", P, ctypes.char.ptr, INT),
      // (Not in a GDK for Wayland alone.)
      supports: Services.appinfo.isWayland ? null : declare("gdk_x11_screen_supports_net_wm_hint", INT, P, P),
    };
  } catch (error) {
    console.error("Mosaic Browser: GDK's functions couldn't be loaded", error);
    gdkApi = null;
  }
  return gdkApi;
}

/**
 * Word of drags let go, had from GDK on Wayland: `arm` has the next one's
 * counted in `count` (once, till it's armed again: `armed` is the count then).
 *
 * @type {{ arm: () => void, count: *, armed: number }|null|undefined} null if
 *   it can't be had
 */
let drops = undefined;

/**
 * That word's means, made the first time.
 *
 * Nothing of ours may be called from GDK's own events (the browser crashes),
 * so it's all the system's: a hook on the signal, GTK's function that answers
 * "no", which has the hook taken away once it's been called, and, as it's taken
 * away, GLib's that adds one to a number.
 *
 * @returns {typeof drops}
 */
function loadDrops() {
  if (drops !== undefined) return drops;
  drops = null;
  if (!Services.appinfo.isWayland) return drops; // (Firefox tells there)
  try {
    const { ctypes } = lazy;
    const { voidptr_t: P, int: INT, uint32_t: UINT, unsigned_long: ULONG, size_t: TYPE } = ctypes;
    const abi = ctypes.default_abi;
    const objects = ctypes.open("libgobject-2.0.so.0");
    const type = ctypes.open("libgdk-3.so.0").declare("gdk_drag_context_get_type", abi, TYPE)();
    objects.declare("g_type_class_ref", abi, P, TYPE)(type); // (its signals there to be found)
    const signal = objects.declare("g_signal_lookup", abi, UINT, ctypes.char.ptr, TYPE)("drop-performed", type);
    if (!signal) return drops;
    const no = ctypes.cast(ctypes.open("libgtk-3.so.0").declare("gtk_false", abi, INT), P);
    const addOne = ctypes.cast(
      ctypes.open("libglib-2.0.so.0").declare("g_atomic_int_inc", abi, ctypes.void_t, INT.ptr),
      P,
    );
    const hook = objects.declare("g_signal_add_emission_hook", abi, ULONG, UINT, UINT, P, P, P);
    const count = INT(0);
    drops = {
      count,
      armed: -1,
      arm() {
        if (this.armed === count.value) return; // (the last one's still there: cancelled)
        this.armed = count.value;
        hook(signal, 0, no, ctypes.cast(count.address(), P), addOne);
      },
    };
  } catch (error) {
    console.error("Mosaic Browser: hearing of drags let go", error);
  }
  return drops;
}

/** @type {WinApi|null|undefined} GIO's functions, as loadGio() gives them */
let gioApi = undefined;

/**
 * GIO's functions that put a file in the Trash and tell what one is on its
 * disk, loaded the first time; null if they can't be.
 *
 * @returns {WinApi|null}
 */
function loadGio() {
  if (gioApi !== undefined) return gioApi;
  try {
    const { ctypes } = lazy;
    const { voidptr_t: P, int: INT, char: CHAR, void_t: VOID } = ctypes;
    const gio = ctypes.open("libgio-2.0.so.0"); // (GObject's come with it)
    const declare = (/** @type {string} */ name, /** @type {*[]} */ ...types) =>
      gio.declare(name, ctypes.default_abi, ...types);
    gioApi = {
      fileAt: declare("g_file_new_for_path", P, CHAR.ptr),
      trash: declare("g_file_trash", INT, P, P, P),
      about: declare("g_file_query_info", P, P, CHAR.ptr, INT, P, P),
      textOf: declare("g_file_info_get_attribute_string", CHAR.ptr, P, CHAR.ptr),
      release: declare("g_object_unref", VOID, P),
    };
  } catch (error) {
    console.error("Mosaic Browser: GIO's functions couldn't be loaded", error);
    gioApi = null;
  }
  return gioApi;
}

/**
 * Files put in the Trash, on Linux.
 *
 * @param {string[]} paths
 * @returns {boolean} whether they all went (one can't from where there's no
 *   Trash: /tmp, say)
 */
function trashByGio(paths) {
  const g = loadGio();
  if (!g) return false;
  try {
    return paths
      .map((path) => {
        const file = g.fileAt(path);
        const went = g.trash(file, null, null) !== 0;
        g.release(file);
        return went;
      })
      .every(Boolean);
  } catch (error) {
    console.error("Mosaic Browser: putting a file in the Trash", error);
    return false;
  }
}

/** @type {WinApi|null|undefined} the C library's function that follows links, as loadLibc() gives it */
let libcApi = undefined;

/**
 * The C library's realpath, loaded the first time; null if it can't be.
 *
 * @returns {WinApi|null}
 */
function loadLibc() {
  if (libcApi !== undefined) return libcApi;
  try {
    const { ctypes } = lazy;
    const text = ctypes.char.ptr;
    libcApi = { ctypes, realpath: ctypes.open("libc.so.6").declare("realpath", ctypes.default_abi, text, text, text) };
  } catch (error) {
    console.error("Mosaic Browser: the C library's functions couldn't be loaded", error);
    libcApi = null;
  }
  return libcApi;
}

/**
 * Native.realPath, on Linux.
 *
 * @param {string} path
 * @returns {string|null}
 */
function realPathByLibc(path) {
  const c = loadLibc();
  if (!c || !path || path.includes("\0")) return null;
  try {
    const buffer = c.ctypes.char.array(PATH_MAX + 1)();
    return c.realpath(path, buffer.addressOfElement(0)).isNull() ? null : buffer.readString();
  } catch (error) {
    console.error("Mosaic Browser: where a file is", error);
    return null; // (a name that isn't text)
  }
}

/** @type {ChromeWorker|null} desktop-worker.js, once it's been asked something */
let desktop = null;
let nextAsk = 1;
/** @type {Map<number, (result: boolean|null) => void>} what waits for its answer, by its id */
const asked = new Map();

/**
 * Something asked of the desktop, on Linux (desktop-worker.js).
 *
 * @param {'locked'|'keyring'} op
 * @returns {Promise<boolean|null>} null if it can't say
 */
function askDesktop(op) {
  if (!desktop) {
    desktop = new ChromeWorker("resource://mosaic/modules/desktop-worker.js");
    desktop.onmessage = (/** @type {MessageEvent} */ { data: { id, result } }) => {
      asked.get(id)?.(result);
      asked.delete(id);
    };
    desktop.onerror = (event) => {
      console.error("Mosaic Browser: asking the desktop", event.message);
      for (const answer of asked.values()) answer(null);
      asked.clear();
      desktop = null;
    };
  }
  const id = nextAsk++;
  return new Promise((resolve) => {
    asked.set(id, resolve);
    desktop.postMessage({ id, op });
  });
}

/**
 * Firefox's store of keys in the desktop's keyring, on Linux, if the keyring's
 * there and open. (Not headless: it's someone's own, and there's nobody to
 * ask.)
 *
 * @returns {Promise<nsIOSKeyStore|null>}
 */
async function keyring() {
  if (HEADLESS || !(await askDesktop("keyring"))) return null;
  return Cc["@mozilla.org/security/oskeystore;1"].getService(Ci.nsIOSKeyStore);
}

/**
 * `window` moved by the desktop from the press that's held in it, on Linux.
 * Its release never comes to us: the desktop has it.
 *
 * @param {Window} window
 * @returns {boolean} whether it was asked to
 */
function moveByGdk(window) {
  const g = loadGdk();
  if (!g || !pointer?.held(true)) return false;
  try {
    const handle = handleOf(g, window);
    const top = handle && g.toplevel(handle);
    if (!top || top.isNull()) return false;
    // (On X11, GDK fails for good if the window manager can't do it, so it's
    // asked first, as Firefox does.)
    if (g.supports && !g.supports(g.screenOf(top), g.atom("_NET_WM_MOVERESIZE", 0))) return false;
    // (Where the press is, which only X11 goes by.)
    const [x, y] = [g.ctypes.int(0), g.ctypes.int(0)];
    g.positionOf(g.pointerOf(g.seat(g.display())), null, x.address(), y.address());
    g.beginMove(top, 1, x.value, y.value, 0);
    pointer.letGo();
    return true;
  } catch (error) {
    console.error("Mosaic Browser: moving the window", error);
    return false;
  }
}

/**
 * What the browser asks of Windows directly. Elsewhere than Windows, or if a
 * call can't be made, each does nothing (and says so: null or false); on
 * Linux, those about the pointer answer too.
 */
export const Native = {
  /**
   * A window of ours that the pointer's to be known in: on Linux its events
   * say where it is, so it has to be told of here before cursorIn is asked.
   * Nothing on Windows, which knows by itself.
   *
   * @param {Window} window
   */
  watchPointer(window) {
    pointer?.watch(window);
  },

  /**
   * `send` run, which sends a view of ours mouse events made up for it: they
   * aren't taken for the pointer's own.
   *
   * @template T
   * @param {() => T} send
   * @returns {T}
   */
  madeUp(send) {
    return pointer ? pointer.unheard(send) : send();
  },

  /**
   * Where the pointer is, in `window`'s CSS pixels from the top-left of its
   * content; null if that can't be known. (On Linux it's known in the
   * windows watched, and far outside the ones it isn't in.)
   *
   * @param {Window} window
   * @returns {{ x: number, y: number }|null}
   */
  cursorIn(window) {
    if (pointer) return pointer.in(window);
    const w = load();
    if (!w || HEADLESS) return null;
    try {
      const point = new w.POINT();
      if (!w.GetCursorPos(point.address())) return null;
      const scale = window.devicePixelRatio || 1;
      return { x: point.x / scale - window.mozInnerScreenX, y: point.y / scale - window.mozInnerScreenY };
    } catch {
      return null;
    }
  },

  /**
   * Whether a tab's dragged as a file or a link is, by the system: on Linux,
   * where (Wayland) a window hears of a pointer held down from another only
   * so, and nothing of ours can be shown outside the window otherwise.
   */
  systemDrags: pointer !== null,

  /** One of those drags begins (systemDragLetGo). */
  systemDragBegins() {
    loadDrops()?.arm();
  },

  /**
   * Whether one's under way, as the system has it.
   *
   * @returns {boolean}
   */
  systemDragOn() {
    // (Headless there's no such service.)
    const service = Cc["@mozilla.org/widget/dragservice;1"]?.getService(Ci.nsIDragService);
    return Boolean(service?.getCurrentSession());
  },

  /**
   * Whether the last of them was let go, not cancelled (Escape). Firefox can't
   * tell those apart on Wayland, where neither found any that would take it.
   *
   * @returns {boolean|null} null if that can't be told here either
   */
  systemDragLetGo() {
    return drops ? drops.count.value !== drops.armed : null;
  },

  /**
   * Whether a link, say, is dragged over `window`, for all that nothing's
   * said of it: on Linux a drag that rests has no dragover events, as it goes
   * on having on Windows (false there: they say it).
   *
   * @param {Window} window
   * @returns {boolean}
   */
  dragRestsOver(window) {
    return Boolean(pointer?.dragsOver(window));
  },

  /**
   * The pointer on the screen, in physical pixels; null if unknown. (On
   * Linux, where one of our windows last saw it.)
   *
   * @returns {{ x: *, y: * }|null} x and y as ctypes gives a long (an Int64
   *   object, not a number)
   */
  cursor() {
    if (pointer) return pointer.onScreen();
    const w = load();
    if (!w) return null;
    try {
      const point = new w.POINT();
      return w.GetCursorPos(point.address()) ? { x: point.x, y: point.y } : null;
    } catch {
      return null;
    }
  },

  /**
   * Whether `window` is the one in front where the pointer is: not under
   * another (an app's, or another of ours), nor on another of Windows'
   * desktops. (`passing`: one being moved over it, left out, as are those
   * the pointer goes through and our own pop-ups, the dragged tab's ghost
   * under the pointer among them.) Null if that can't be told.
   *
   * @param {Window} window
   * @param {Window|null} [passing=null]
   * @returns {boolean|null}
   */
  inFrontAtCursor(window, passing = null) {
    const w = load();
    if (!w || HEADLESS) return null;
    try {
      const handle = handleOf(w, window);
      if (!handle) return null;
      const point = new w.POINT();
      if (!w.GetCursorPos(point.address())) return null;
      const address = (/** @type {*} */ h) => w.ctypes.cast(h, w.ctypes.uintptr_t).value.toString();
      const cloaked = (/** @type {*} */ h) => {
        const value = new w.ctypes.uint32_t(0);
        return w.DwmGetWindowAttribute(h, DWMWA_CLOAKED, value.address(), 4) === 0 && value.value !== 0;
      };
      if (cloaked(handle)) return false;
      const own = address(handle);
      const passingOwn = passing && !passing.closed ? handleOf(w, passing) : null;
      const skipped = passingOwn ? address(passingOwn) : null;
      const [x, y] = [Number(point.x), Number(point.y)]; // (longs: Int64 objects)
      const rect = new w.RECT();
      const pid = new w.ctypes.uint32_t(0);
      const ourPopup = (/** @type {*} */ h) =>
        (Number(w.GetWindowLongPtrW(h, GWL_STYLE)) & WS_POPUP) !== 0 &&
        w.GetWindowThreadProcessId(h, pid.address()) !== 0 &&
        pid.value === Services.appinfo.processID;
      // (A limit, should the order keep changing as it's walked.)
      let h = w.GetTopWindow(null);
      for (let i = 0; i < 10000 && h && !h.isNull(); i++, h = w.GetWindow(h, GW_HWNDNEXT)) {
        if (!w.IsWindowVisible(h) || address(h) === skipped || cloaked(h)) continue;
        if (Number(w.GetWindowLongPtrW(h, GWL_EXSTYLE)) & WS_EX_TRANSPARENT || ourPopup(h)) continue;
        if (!w.GetWindowRect(h, rect.address())) continue;
        if (x < Number(rect.left) || x >= Number(rect.right) || y < Number(rect.top) || y >= Number(rect.bottom))
          continue;
        return address(w.GetAncestor(h, GA_ROOT)) === own;
      }
      return null;
    } catch {
      return null;
    }
  },

  /**
   * Whether the main mouse button is held down now (null: can't tell).
   *
   * @returns {boolean|null}
   */
  mainButtonHeld() {
    if (pointer) return pointer.held(true);
    const w = load();
    if (!w) return null;
    try {
      // (Swapped buttons: the main one is the right.)
      const SM_SWAPBUTTON = 23;
      const key = w.GetSystemMetrics(SM_SWAPBUTTON) ? 0x02 : VK_LBUTTON;
      return (w.GetAsyncKeyState(key) & 0x8000) !== 0;
    } catch {
      return null;
    }
  },

  /**
   * Whether any mouse button is held down now (null: can't tell).
   *
   * @returns {boolean|null}
   */
  buttonHeld() {
    if (HEADLESS) return false;
    if (pointer) return pointer.held();
    const w = load();
    if (!w) return null;
    try {
      return [VK_LBUTTON, 0x02, 0x04].some((key) => (w.GetAsyncKeyState(key) & 0x8000) !== 0);
    } catch {
      return null;
    }
  },

  /**
   * A process's memory out of RAM, to the page file: it comes back as it's
   * touched. True if it was.
   *
   * @param {number} pid the process's id
   * @returns {boolean}
   */
  emptyWorkingSet(pid) {
    const w = load();
    if (!w || !pid) return false;
    let handle = null;
    try {
      handle = w.OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION | PROCESS_SET_QUOTA, 0, pid);
      if (!handle || handle.isNull()) return false;
      return Boolean(w.EmptyWorkingSet(handle));
    } catch {
      return false;
    } finally {
      try {
        if (handle && !handle.isNull()) w.CloseHandle(handle);
      } catch {}
    }
  },

  /**
   * Windows moves `window` from the press that's held, as it would from its
   * title bar (Snap and all), or the desktop on Linux. True if it was asked to.
   *
   * @param {Window} window
   * @returns {boolean}
   */
  moveWithPress(window) {
    if (LINUX) return moveByGdk(window);
    const w = load();
    if (!w || !this.mainButtonHeld()) return false;
    try {
      const handle = handleOf(w, window);
      if (!handle) return false;
      w.ReleaseCapture();
      return Boolean(w.PostMessageW(handle, WM_NCLBUTTONDOWN, HTCAPTION, 0));
    } catch (error) {
      console.error("Mosaic Browser: moving the window", error);
      return false;
    }
  },

  /**
   * Whether `window` is on the screen yet (null: can't tell).
   *
   * @param {Window} window
   * @returns {boolean|null}
   */
  isShown(window) {
    const w = load();
    if (!w) return null;
    try {
      const handle = handleOf(w, window);
      return handle ? Boolean(w.IsWindowVisible(handle)) : null;
    } catch {
      return null;
    }
  },

  /**
   * `window` out of sight, though shown and drawn as usual (none of it in
   * its region), or back. True if it was.
   *
   * @param {Window} window
   * @param {boolean} hidden false: back in sight
   * @returns {boolean}
   */
  hide(window, hidden) {
    const w = load();
    if (!w) return false;
    let region = null;
    try {
      const handle = handleOf(w, window);
      if (!handle) return false;
      region = hidden ? w.CreateRectRgn(0, 0, 0, 0) : null;
      if (hidden && region.isNull()) return false;
      if (!w.SetWindowRgn(handle, region, hidden ? 0 : 1)) {
        if (region) w.DeleteObject(region);
        return false;
      }
      return true; // (The region's Windows' now.)
    } catch {
      return false;
    }
  },

  /**
   * Whether Windows animates `window` showing, hiding, minimizing... (its
   * own animations). True if it was set.
   *
   * @param {Window} window
   * @param {boolean} on
   * @returns {boolean}
   */
  animate(window, on) {
    return setFlag(window, DWMWA_TRANSITIONS_FORCEDISABLED, !on);
  },

  // What Windows draws behind `window` (its acrylic, say: a DWMSBT_ value),
  // and setting it. Null or false if that can't be done.
  NO_BACKDROP: 1, // (DWMSBT_NONE)
  /**
   * What Windows draws behind `window` (its acrylic, say: a DWMSBT_ value);
   * null if that can't be told.
   *
   * @param {Window} window
   * @returns {number|null}
   */
  backdrop(window) {
    const w = load();
    if (!w) return null;
    try {
      const handle = handleOf(w, window);
      if (!handle) return null;
      const value = new w.ctypes.int32_t(0);
      return w.DwmGetWindowAttribute(handle, DWMWA_SYSTEMBACKDROP_TYPE, value.address(), 4) === 0 ? value.value : null;
    } catch {
      return null;
    }
  },

  /**
   * What Windows draws behind `window` set to `type` (a DWMSBT_ value:
   * NO_BACKDROP for nothing). True if it was set.
   *
   * @param {Window} window
   * @param {number} type
   * @returns {boolean}
   */
  setBackdrop(window, type) {
    return setFlag(window, DWMWA_SYSTEMBACKDROP_TYPE, type);
  },

  /**
   * With the accent color on title bars (Windows' setting), Windows draws a
   * title bar in it where one would be, the window's top, over the acrylic:
   * told the window's has no color, it draws none. (Windows 11; elsewhere,
   * or with the setting off, nothing changes.)
   *
   * @param {Window} window
   * @returns {boolean} whether Windows was told
   */
  noTitleBarColor(window) {
    return setFlag(window, DWMWA_CAPTION_COLOR, DWMWA_COLOR_NONE | 0); // (as the int32 it's passed as)
  },

  /**
   * `window` with no frame at all (no border, nor the edge to resize it
   * by), all of it its page; and on Windows 11 its corners rounded, with
   * their edge, as Windows' own small windows. True if it was rounded.
   *
   * @param {Window} window
   * @returns {boolean}
   */
  frameless(window) {
    const w = load();
    if (!w) return false;
    try {
      const handle = handleOf(w, window);
      if (!handle) return false;
      const style = Number(w.GetWindowLongPtrW(handle, GWL_STYLE)) >>> 0;
      const without = (style & ~(WS_CAPTION | WS_THICKFRAME)) >>> 0;
      if (without !== style) {
        w.SetWindowLongPtrW(handle, GWL_STYLE, without);
        w.SetWindowPos(handle, null, 0, 0, 0, 0, SWP_FRAME_ONLY);
      }
    } catch {
      return false;
    }
    return setFlag(window, DWMWA_WINDOW_CORNER_PREFERENCE, DWMWCP_ROUND);
  },

  /**
   * `window`'s corners rounded by Windows (11 and later: as its own windows'
   * are, not much), for one that has no frame of its own. True if it was done.
   *
   * @param {Window} window
   * @returns {boolean}
   */
  roundCorners(window) {
    return setFlag(window, DWMWA_WINDOW_CORNER_PREFERENCE, DWMWCP_ROUND);
  },

  /**
   * `window` faded whole, by Windows (0 to 1): what's in it and its acrylic
   * alike. Below 1 it's a layered window, at that alpha; at 1 it's an
   * ordinary one again. True if it was done.
   *
   * @param {Window} window
   * @param {number} opacity
   * @returns {boolean}
   */
  setOpacity(window, opacity) {
    const w = load();
    if (!w) return false;
    try {
      const handle = handleOf(w, window);
      if (!handle) return false;
      const style = Number(w.GetWindowLongPtrW(handle, GWL_EXSTYLE));
      if (opacity >= 1) {
        if (style & WS_EX_LAYERED) w.SetWindowLongPtrW(handle, GWL_EXSTYLE, style & ~WS_EX_LAYERED);
        return true;
      }
      if (!(style & WS_EX_LAYERED)) w.SetWindowLongPtrW(handle, GWL_EXSTYLE, style | WS_EX_LAYERED);
      const alpha = Math.round(Math.max(0, Math.min(1, opacity)) * 255);
      return Boolean(w.SetLayeredWindowAttributes(handle, 0, alpha, LWA_ALPHA));
    } catch (error) {
      console.error("Mosaic Browser: fading the window", error);
      return false;
    }
  },

  /**
   * Whether Windows is locked (or another user's at the screen): the desktop
   * taking input then isn't ours to open. On Linux, whether the screen's
   * locked. False if that can't be told.
   *
   * @returns {Promise<boolean>}
   */
  async sessionLocked() {
    if (LINUX) return (await askDesktop("locked")) === true;
    const w = load();
    if (!w) return false;
    // (As Windows itself says of this session, first: with Windows' lock
    // screen showing, the desktop taking input is still one of ours to
    // open, so that alone never said it was locked (Win+L); and it isn't
    // ours while Windows asks for an administrator's permission, when
    // nothing's locked.)
    const told = sessionSaysLocked(w);
    if (told !== null) return told;
    try {
      const desktop = w.OpenInputDesktop(0, 0, DESKTOP_SWITCHDESKTOP);
      if (desktop.isNull()) return true;
      w.CloseDesktop(desktop);
      return false;
    } catch {
      return false;
    }
  },

  /**
   * `bytes` sealed by Windows for this Windows account alone (`purpose`:
   * what it's for, mixed in, so it opens only for the same); null if it
   * can't be. On Linux, with a key for that purpose in the desktop's keyring.
   *
   * @param {Uint8Array} bytes
   * @param {string} purpose
   * @returns {Promise<Uint8Array<ArrayBuffer>|null>}
   */
  async protect(bytes, purpose) {
    if (!LINUX) return dataProtection("CryptProtectData", bytes, purpose);
    try {
      const store = await keyring();
      if (!store) return null;
      const label = `${NAME}: ${purpose}`;
      // (Made once: another would leave what's sealed with it closed for good.)
      if (!(await store.asyncSecretAvailable(label))) await store.asyncGenerateSecret(label);
      return new TextEncoder().encode(await store.asyncEncryptBytes(label, [...bytes]));
    } catch (error) {
      console.error("Mosaic Browser: sealing with the desktop's keyring", error);
      return null;
    }
  },

  /**
   * What `sealed` (from protect) was; null if it doesn't open here.
   *
   * @param {Uint8Array} sealed
   * @param {string} purpose the one it was sealed for
   * @returns {Promise<Uint8Array<ArrayBuffer>|null>}
   */
  async unprotect(sealed, purpose) {
    if (!LINUX) return dataProtection("CryptUnprotectData", sealed, purpose);
    try {
      const store = await keyring();
      if (!store) return null;
      return new Uint8Array(await store.asyncDecryptBytes(`${NAME}: ${purpose}`, new TextDecoder().decode(sealed)));
    } catch {
      return null; // (another account's, or its key's gone from the keyring)
    }
  },

  /**
   * Where a file or folder really is: its path with every link on the way
   * (a junction, a symbolic link, a drive made of a folder) followed and
   * every short name whole, as Windows has it (on Linux: every symbolic link
   * followed). Nothing of it is read.
   *
   * @param {string} path whole
   * @returns {string|null} null: there's none, or it can't be told
   */
  realPath(path) {
    if (LINUX) return realPathByLibc(path);
    const w = load();
    if (!w || !path || path.includes("\0")) return null;
    const { ctypes } = w;
    try {
      const file = w.CreateFileW(path, 0, FILE_SHARE_ALL, null, OPEN_EXISTING, FILE_FLAG_BACKUP_SEMANTICS, null);
      // (INVALID_HANDLE_VALUE: -1.)
      if (file.isNull() || ctypes.cast(file, ctypes.intptr_t).value.toString() === "-1") return null;
      try {
        const buffer = ctypes.char16_t.array(LONGEST_PATH)();
        const length = w.GetFinalPathNameByHandleW(file, buffer.addressOfElement(0), LONGEST_PATH, 0);
        if (!length || length >= LONGEST_PATH) return null;
        return buffer
          .readString()
          .replace(/^\\\\\?\\UNC\\/i, "\\\\")
          .replace(/^\\\\\?\\/, "");
      } finally {
        w.CloseHandle(file);
      }
    } catch (error) {
      console.error("Mosaic Browser: where a file is", error);
      return null;
    }
  },

  /**
   * What a file or folder is on its disk, on Linux: the same however it's
   * reached, and no other's.
   *
   * @param {string} path
   * @returns {string|null} null: there's none, or it can't be told
   */
  idOnDisk(path) {
    const g = LINUX ? loadGio() : null;
    if (!g || path.includes("\0")) return null;
    try {
      const file = g.fileAt(path);
      const about = g.about(file, "id::file", 0, null, null);
      g.release(file);
      if (about.isNull()) return null;
      const id = g.textOf(about, "id::file");
      const told = id.isNull() ? null : id.readString();
      g.release(about);
      return told;
    } catch (error) {
      console.error("Mosaic Browser: what a file is on its disk", error);
      return null;
    }
  },

  /**
   * The file at `path` (a full one, or a list of them) put in the Recycle
   * Bin, or the Trash on Linux. True if it went. (`window`: the browser window asking, whose
   * Windows' "delete for good?" question is, for a file the bin can't take.)
   *
   * @param {string|string[]} path
   * @param {Window|null} window null: the question is no window's
   * @returns {boolean}
   */
  recycle(path, window) {
    const paths = (Array.isArray(path) ? path : [path]).map(String).filter((p) => p && !p.includes("\0"));
    if (LINUX) return paths.length > 0 && trashByGio(paths);
    const w = load();
    if (!w || !paths.length) return false;
    try {
      // (A list of paths, ended by an empty one: two NULs.)
      const from = w.ctypes.char16_t.array()(paths.join("\0") + "\0");
      const op = new w.SHFILEOPSTRUCTW();
      if (window && !window.closed) op.hwnd = handleOf(w, window);
      op.wFunc = FO_DELETE;
      op.pFrom = from.addressOfElement(0);
      op.fFlags = FOF_RECYCLE;
      return w.SHFileOperationW(op.address()) === 0 && !op.fAnyOperationsAborted;
    } catch (error) {
      console.error("Mosaic Browser: putting a file in the Recycle Bin", error);
      return false;
    }
  },
};

const CRYPTPROTECT_UI_FORBIDDEN = 0x1;
const NAME = "Mosaic Browser";

/**
 * `bytes` sealed by Windows' data protection for this Windows account and
 * `purpose` alone, or opened again (`call`: "CryptProtectData" or
 * "CryptUnprotectData"); null if it can't be.
 *
 * @param {string} call
 * @param {Uint8Array} bytes
 * @param {string} purpose
 * @param {string} [name=NAME] whose it is, mixed in before `purpose`
 * @returns {Uint8Array<ArrayBuffer>|null}
 */
function dataProtection(call, bytes, purpose, name = NAME) {
  const w = load();
  if (!w) return null;
  const { ctypes } = w;
  const blobOf = (/** @type {Uint8Array} */ data) => {
    const buffer = ctypes.uint8_t.array(Math.max(data.length, 1))([...data, ...(data.length ? [] : [0])]);
    const blob = new w.DATA_BLOB();
    blob.cbData = data.length;
    blob.pbData = ctypes.cast(buffer.address(), ctypes.uint8_t.ptr);
    return { blob, buffer };
  };
  const input = blobOf(bytes);
  const entropy = blobOf(new TextEncoder().encode(`${name}: ${purpose}`));
  const out = new w.DATA_BLOB();
  try {
    const ok =
      call === "CryptProtectData"
        ? w.CryptProtectData(
            input.blob.address(),
            `${name}: ${purpose}`,
            entropy.blob.address(),
            null,
            null,
            CRYPTPROTECT_UI_FORBIDDEN,
            out.address(),
          )
        : w.CryptUnprotectData(
            input.blob.address(),
            null,
            entropy.blob.address(),
            null,
            null,
            CRYPTPROTECT_UI_FORBIDDEN,
            out.address(),
          );
    if (!ok || out.pbData.isNull()) return null;
    const view = ctypes.cast(out.pbData, ctypes.uint8_t.array(out.cbData).ptr).contents;
    const result = new Uint8Array(out.cbData);
    for (let i = 0; i < out.cbData; i++) result[i] = view[i];
    return result;
  } catch {
    return null;
  } finally {
    if (!out.pbData.isNull()) {
      // (What came out wiped before Windows frees it.)
      const view = ctypes.cast(out.pbData, ctypes.uint8_t.array(out.cbData).ptr).contents;
      for (let i = 0; i < out.cbData; i++) view[i] = 0;
      w.LocalFree(ctypes.cast(out.pbData, ctypes.voidptr_t));
    }
  }
}

/**
 * (`on`: a boolean, or the number to set.)
 *
 * @param {Window} window
 * @param {number} attribute one of Windows' window attributes (a DWMWA_ value)
 * @param {boolean|number} on
 * @returns {boolean} whether it was set
 */
function setFlag(window, attribute, on) {
  const w = load();
  if (!w) return false;
  try {
    const handle = handleOf(w, window);
    if (!handle) return false;
    const value = new w.BOOL(typeof on === "number" ? on : on ? 1 : 0);
    return w.DwmSetWindowAttribute(handle, attribute, value.address(), w.BOOL.size) === 0;
  } catch {
    return false;
  }
}

/**
 * `window`'s own handle in Windows, or in GDK (null if it has none yet).
 *
 * @param {WinApi} w Windows' functions (load()), or GDK's (loadGdk())
 * @param {Window} window
 * @returns {*} a ctypes pointer, or null
 */
function handleOf(w, window) {
  const hwnd = window.docShell.treeOwner.QueryInterface(Ci.nsIBaseWindow).nativeHandle;
  return hwnd ? w.ctypes.voidptr_t(w.ctypes.UInt64(hwnd)) : null;
}
