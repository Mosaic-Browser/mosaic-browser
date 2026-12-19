// @ts-check
/**
 * @file
 * Torrents: magnet links and .torrent files, downloaded among the browser's
 * other downloads (DownloadsList.sys.mjs lists them together: the
 * downloads button, its menu, the downloads page and the sidebar's panel),
 * by Transmission's background service (transmission-daemon, bundled in
 * dist/bin/transmission: scripts/build.js), run as its own process. A
 * torrent engine takes data from strangers all day: a bug in it can't reach
 * the browser's memory (passwords, tabs) from there. It's driven over a
 * local connection: its RPC (JSON-RPC 2.0) on 127.0.0.1 at a free port, with
 * a password made new each time it starts and its session token (against
 * requests from pages). No web interface is bundled.
 *
 * It runs only while a torrent's downloading, paused or seeding (started as
 * the browser starts if one was, and ended as it quits, and with it if it
 * ends, a crash too: tieToBrowser). One finished, done
 * seeding, is let go of by it (its files kept), and listed from what's kept
 * here (FINISHED, in our store), so nothing stays connected to the
 * BitTorrent network for nothing.
 *
 * Its settings: no local peer discovery (it would tell the local network
 * what's downloaded), no opening of the router's ports (UPnP, NAT-PMP),
 * encryption preferred; DHT and peer exchange on (magnet links need them).
 * Seeding (Settings > Downloads): until as much has been uploaded as was
 * downloaded, as soon as it's done, or until it's stopped; speed limits, if
 * set. Or download only (DOWNLOAD_ONLY): nothing of a torrent uploaded,
 * while it downloads or after. Each finished file is marked as from the
 * internet (Windows' Mark of the Web), as Firefox marks a download, so
 * Windows warns before running it; one that can run code is shown in its
 * folder, not opened.
 *
 * Never from a private tab, or one with Tor (window/torrents.mjs):
 * everyone sharing a torrent sees the computer's IP address, and BitTorrent
 * can give it away through Tor.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Subprocess: *,
 *   AsyncShutdown: *,
 *   Confine: typeof import("chrome://mosaic/content/modules/Confine.sys.mjs").Confine,
 *   Downloads: *,
 *   runsCode: typeof import("chrome://mosaic/content/modules/DownloadsList.sys.mjs").runsCode,
 *   fileIcon: typeof import("chrome://mosaic/content/modules/DownloadsList.sys.mjs").fileIcon,
 *   FileUtils: *,
 *   Gaming: typeof import("chrome://mosaic/content/modules/Gaming.sys.mjs").Gaming,
 *   mayFetch: typeof import("chrome://mosaic/content/modules/Icons.sys.mjs").mayFetch,
 *   Native: typeof import("chrome://mosaic/content/modules/Native.sys.mjs").Native,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   NetUtil: *,
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 *   ctypes: *,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Subprocess: "resource://gre/modules/Subprocess.sys.mjs",
  AsyncShutdown: "resource://gre/modules/AsyncShutdown.sys.mjs",
  Confine: "chrome://mosaic/content/modules/Confine.sys.mjs",
  Downloads: "resource://gre/modules/Downloads.sys.mjs",
  runsCode: "chrome://mosaic/content/modules/DownloadsList.sys.mjs",
  fileIcon: "chrome://mosaic/content/modules/DownloadsList.sys.mjs",
  FileUtils: "resource://gre/modules/FileUtils.sys.mjs",
  Gaming: "chrome://mosaic/content/modules/Gaming.sys.mjs",
  mayFetch: "chrome://mosaic/content/modules/Icons.sys.mjs",
  Native: "chrome://mosaic/content/modules/Native.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  NetUtil: "resource://gre/modules/NetUtil.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
  ctypes: "resource://gre/modules/ctypes.sys.mjs",
});

export const SEEDING = "mosaic.torrents.seeding"; // "even" (until 1:1), "done" (not at all) or "always" (until stopped)
export const DOWN_LIMIT = "mosaic.torrents.downLimit"; // KB/s, 0 for none
export const UP_LIMIT = "mosaic.torrents.upLimit";
// Download only: nothing of a torrent is uploaded, while it downloads or
// after, whatever SEEDING and UP_LIMIT say. (The service refuses every
// peer's request for a piece while its upload limit is 0, and each torrent
// is let go of as soon as it's all there.)
export const DOWNLOAD_ONLY = "mosaic.torrents.downloadOnly";
/** @type {Record<string, number>} */
const SEEDING_RATIO = { even: 1, done: 0 };
const FINISHED = "torrentsFinished"; // our store's: those done with, as listed
const FINISHED_KEPT = 500;
const CHOOSING = "torrentsChoosing"; // our store's: those whose files are still to be chosen (hash -> { magnet, asked })
const PEER_PORT = "torrentsPeerPort"; // our store's: this profile's port for peers (peerPort)
// Our store's: the folders the user chose to download torrents into, which
// the confined service is granted (foldersInUse). Never read from its own
// files: it can write those.
const FOLDERS = "torrentsFolders";
const READY_WITHIN = 15000; // ms for the service to answer once started
const SALT_LETTERS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ./"; // (what the service salts a password with: keepSignIn)
const POLL_ACTIVE = 1000; // ms between looks while one's coming or going
const POLL_IDLE = 5000;
const ALL_PAUSED_FOR = 60 * 1000; // ms every torrent's been paused before the service closes
const POLL_FAILED_MAX = 60000; // ms between looks, at most, while it doesn't answer
const GONE_EVERY = 5000; // ms: those done with looked for on the disk this often at most (checkGone)
const CLOSE_WITHIN = 5000; // ms it's given to close as the browser quits
const FIELDS = [
  "id",
  "hash_string",
  "name",
  "status",
  "percent_done",
  "size_when_done",
  "have_valid",
  "downloaded_ever",
  "uploaded_ever",
  "rate_download",
  "rate_upload",
  "peers_connected",
  "webseeds_sending_to_us",
  "error",
  "error_string",
  "eta",
  "is_finished",
  "metadata_percent_complete",
  "download_dir",
  "added_date",
  "done_date",
  "magnet_link",
  "files",
  "download_limited",
  "download_limit",
];
// What its details (the downloads page's, opened) add.
const DETAIL_FIELDS = [
  ...FIELDS,
  "total_size",
  "left_until_done",
  "corrupt_ever",
  "upload_ratio",
  "peers_sending_to_us",
  "peers_getting_from_us",
  "desired_available",
  "piece_count",
  "piece_size",
  "comment",
  "creator",
  "date_created",
  "is_private",
  "file_stats",
  "tracker_stats",
  "seconds_downloading",
  "seconds_seeding",
];
/**
 * A torrent's or its file's name as shown: without the marks that turn text
 * around (a .torrent's names are anyone's: "exe.pdf" shown for fdp.exe).
 *
 * @param {string} name
 * @returns {string}
 */
const shown = (name) => String(name ?? "").replace(/[؜‎‏‪-‮⁦-⁩]/g, "");
const HELD_TO = 1; // KB/s: a magnet link's download, while its files are found and chosen
// Its status: 0 stopped, 1 waiting to check, 2 checking, 3 waiting to download, 4 downloading, 5 waiting to seed, 6 seeding.
const SEEDING_STATUSES = new Set([5, 6]);

/**
 * The browser's store (Store.instance), where what's kept of torrents is: those
 * done with, those to be chosen, the peers' port and the folders.
 *
 * @returns {typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store.instance}
 */
const store = () => lazy.Store.instance;
/**
 * What's at `at` in bencoded `bytes` (a .torrent file's form): where it
 * starts and ends, and its `text` (a string's bytes), its `list` (what's in
 * one), or its `dict` ([{ key, start, end, value }]: each entry, with
 * where the whole of it is); a number has neither. Throws for what isn't
 * bencoded.
 *
 * @param {Uint8Array} bytes
 * @param {number} [at=0] where it starts in `bytes`
 * @param {number} [depth=0] how deep in lists and dicts it is (32 at most)
 * @returns {Bencoded}
 */
function bdecode(bytes, at = 0, depth = 0) {
  if (depth > 32 || at >= bytes.length) throw new Error("not bencoded");
  const c = bytes[at];
  const latin1 = (/** @type {Uint8Array} */ part) => String.fromCharCode(...part.subarray(0, 4096));
  if (c === 0x69) {
    const e = bytes.indexOf(0x65, at);
    if (e === -1) throw new Error("not bencoded");
    return { start: at, end: e + 1 };
  }
  if (c === 0x6c) {
    const list = [];
    let p = at + 1;
    while (bytes[p] !== 0x65) {
      const item = bdecode(bytes, p, depth + 1);
      list.push(item);
      p = item.end;
    }
    return { start: at, end: p + 1, list };
  }
  if (c === 0x64) {
    const dict = [];
    let p = at + 1;
    while (bytes[p] !== 0x65) {
      const key = bdecode(bytes, p, depth + 1);
      if (!key.text) throw new Error("not bencoded");
      const value = bdecode(bytes, key.end, depth + 1);
      dict.push({ key: latin1(key.text), start: p, end: value.end, value });
      p = value.end;
    }
    return { start: at, end: p + 1, dict };
  }
  if (c >= 0x30 && c <= 0x39) {
    const colon = bytes.indexOf(0x3a, at);
    const length = colon === -1 || colon - at > 12 ? NaN : Number(latin1(bytes.subarray(at, colon)));
    const end = colon + 1 + length;
    if (!Number.isSafeInteger(length) || end > bytes.length) throw new Error("not bencoded");
    return { start: at, end, text: bytes.subarray(colon + 1, end) };
  }
  throw new Error("not bencoded");
}

/**
 * `bytes` as base64 (standard, padded), however many there are.
 * (In pieces: a large file's bytes at once are more than a call takes.)
 *
 * @param {Uint8Array} bytes
 * @returns {string}
 */
function b64(bytes) {
  let text = "";
  for (let at = 0; at < bytes.length; at += 0x8000) text += String.fromCharCode(...bytes.subarray(at, at + 0x8000));
  return btoa(text);
}

/**
 * The torrents, and the service that downloads them (Transmission's, a process
 * of its own): started and closed as they need it, asked over its RPC, and
 * listed for the downloads list along with those done with. One for the whole
 * browser (Torrents.instance).
 */
/**
 * A bencoded value as bdecode reads it: where it is in the bytes, and what's
 * in it.
 *
 * @typedef {{ start: number, end: number, text?: Uint8Array, list?: Bencoded[],
 *   dict?: { key: string, start: number, end: number, value: Bencoded }[] }} Bencoded
 */
/**
 * A torrent as the service says it: Transmission's own fields (FIELDS), by
 * their names.
 *
 * @typedef {Record<string, *>} ServiceTorrent
 */
/**
 * One done with, as it's kept (FINISHED).
 *
 * @typedef {{ hash: string, name: string, path: string, single: boolean,
 *   size: number, uploaded: number, magnet: string, addedAt: number, doneAt:
 *   number, files?: { name: string, size: number }[], dir?: string, root?:
 *   string }} FinishedTorrent
 */
/**
 * The service's program as Firefox's Subprocess started it, as far as it's
 * used here.
 *
 * @typedef {{ pid: number, stdout: { readString(): Promise<string> },
 *   wait(): Promise<{ exitCode: number }>, kill(): Promise<*> }} ServiceProcess
 */

class TorrentsImpl {
  /**
   * Nothing's running yet, and nothing's known of any torrent: init starts the
   * service if one was left downloading, paused or seeding.
   */
  constructor() {
    this.process = /** @type {ServiceProcess|null} */ (null);
    this.starting = null;
    this.closing = null;
    this.stopping = false;
    this.port = 0;
    this.auth = "";
    this.session = "";
    this.torrents = new Map(); // hash -> what the service says of it
    this.marked = new Set(); // files marked as from the internet ("<hash>/<index>")
    this.choosing = new Map(); // hash -> { magnet, asked }: added, its files to be chosen before it starts (kept: CHOOSING)
    this.pollTimer = null;
    this.refreshing = false;
    this.refreshAgain = false;
    this.failedPolls = 0;
    this.looked = false; // (since it started)
    this.problem = "";
    this.lastLine = ""; // what the service last wrote
    this.kept = /** @type {FinishedTorrent[]|null} */ (null); // FINISHED, read once (finished)
    this.unwatchKept = /** @type {(() => void)|null} */ (null); // (stops being told of FINISHED changing)
    this.localSeedsAllowed = false; // (the smoke test's: its own web seed is on this computer)
    this.gone = new Map(); // hash -> whether one done with is no longer on the disk (checkGone)
    this.goneAt = 0;
    this.checkingGone = false;
    this.jobApi = undefined; // (tieToBrowser's)
    this.job = null; // the running service's job, { handle } (tieToBrowser)
    this.dropped = new Set(); // hashes taken off the list while it was stopped (act)
    this.listeners = new Set();
  }

  // ---- The service ----

  /**
   * Where the service's program is (the program's folder:
   * transmission\transmission-daemon.exe), and where it keeps its own files
   * (the profile's torrents folder).
   *
   * @returns {{ exe: nsIFile, config: nsIFile }}
   */
  files() {
    const exe = Services.dirsvc.get("GreBinD", Ci.nsIFile);
    exe.append("transmission");
    exe.append("transmission-daemon.exe");
    const config = Services.dirsvc.get("ProfD", Ci.nsIFile);
    config.append("torrents");
    return { exe, config };
  }

  /**
   * Whether torrents can be downloaded here: Windows, with the service's
   * program there.
   *
   * @returns {boolean}
   */
  available() {
    return Services.appinfo.OS === "WINNT" && this.files().exe.exists();
  }

  /**
   * As the browser starts: the service again if a torrent was downloading,
   * paused or seeding; and closed as the browser quits.
   */
  init() {
    try {
      lazy.AsyncShutdown.profileBeforeChange.addBlocker("Mosaic Browser: torrents' service closed", () => this.stop());
      // (Asked to close as quitting's confirmed, while it can still be
      // reached: by the time the profile closes, the network has. Ended then
      // if it hasn't closed.)
      lazy.AsyncShutdown.appShutdownConfirmed.addBlocker("Mosaic Browser: torrents' service asked to close", () =>
        this.askToClose(),
      );
    } catch (error) {
      console.error("Mosaic Browser: torrents", error);
    }
    // (Download only turned on: those seeding are let go of at the next look, which is now.)
    for (const pref of [SEEDING, DOWN_LIMIT, UP_LIMIT, DOWNLOAD_ONLY])
      Services.prefs.addObserver(pref, () =>
        this.applySettings()
          .then(() => this.refresh())
          .catch(() => {}),
      );
    // (One whose files weren't chosen yet: still asked about, not started without.)
    const choosing = store().getSetting(CHOOSING, {});
    for (const [hash, c] of Object.entries(choosing && typeof choosing === "object" ? choosing : {}))
      this.choosing.set(hash, { magnet: Boolean(c?.magnet), asked: Boolean(c?.asked) });
    const kept = this.files().config;
    kept.append("torrents");
    // (A magnet link's is kept as a .magnet until its files are known.)
    if (
      this.available() &&
      kept.exists() &&
      [...kept.directoryEntries].some((f) => /\.(torrent|magnet)$/.test(f.leafName))
    ) {
      this.start().catch((error) => console.error("Mosaic Browser: torrents", error));
    }
  }

  /**
   * A port on this computer nothing's listening on now.
   *
   * @returns {number}
   */
  freePort() {
    const socket = Cc["@mozilla.org/network/server-socket;1"].createInstance(Ci.nsIServerSocket);
    socket.init(-1, true, -1);
    const port = socket.port;
    socket.close();
    return port;
  }

  /**
   * The service's user name and password for this run, put in its own
   * settings file (settings.json in its folder) for it to read as it
   * starts: the password as it keeps one itself, "{", the SHA-1 of the
   * password and a salt, the salt. So neither is on its command line, and
   * the password itself is nowhere but here, in memory. The rest of the
   * file is left as the service wrote it. Throws if it can't be written:
   * the service isn't started without them.
   *
   * @param {nsIFile} config the service's folder
   * @param {string} user
   * @param {string} password
   * @returns {Promise<void>}
   */
  async keepSignIn(config, user, password) {
    const file = PathUtils.join(config.path, "settings.json");
    let settings = null;
    try {
      settings = JSON.parse(await IOUtils.readUTF8(file));
    } catch {}
    if (!settings || typeof settings !== "object" || Array.isArray(settings)) settings = {};
    // (Under either way it spells them: with dashes as it writes them, or underscores.)
    for (const name of ["authentication-required", "username", "password"]) {
      delete settings[`rpc-${name}`];
      delete settings[`rpc_${name.replace("-", "_")}`];
    }
    const salt = Array.from(
      crypto.getRandomValues(new Uint8Array(8)),
      (byte) => SALT_LETTERS[byte % SALT_LETTERS.length],
    ).join("");
    const hash = Cc["@mozilla.org/security/hash;1"].createInstance(Ci.nsICryptoHash);
    hash.init(Ci.nsICryptoHash.SHA1);
    const bytes = new TextEncoder().encode(password + salt);
    hash.update(bytes, bytes.length);
    const digest = Array.from(hash.finish(false), (c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
    settings["rpc-authentication-required"] = true;
    settings["rpc-username"] = user;
    settings["rpc-password"] = `{${digest}${salt}`;
    await IOUtils.writeUTF8(file, JSON.stringify(settings), { tmpPath: `${file}.tmp` });
  }

  /**
   * With download only on (DOWNLOAD_ONLY): that nothing's uploaded and
   * nothing's seeded, put in the service's settings file for it to read as
   * it starts, so it holds from its first moment, not only once it's given
   * its settings (applySettings): one it left downloading starts again by
   * itself. The rest of the file is left; with download only off, all of
   * it (applySettings says how much may be uploaded). Throws if it can't be
   * written: the service isn't started to upload what it was told not to.
   *
   * @param {nsIFile} config the service's folder
   * @returns {Promise<void>}
   */
  async keepDownloadOnly(config) {
    if (!this.downloadOnly()) return;
    const file = PathUtils.join(config.path, "settings.json");
    let settings = null;
    try {
      settings = JSON.parse(await IOUtils.readUTF8(file));
    } catch {}
    if (!settings || typeof settings !== "object" || Array.isArray(settings)) settings = {};
    const only = { "speed-limit-up-enabled": true, "speed-limit-up": 0, "ratio-limit-enabled": true, "ratio-limit": 0 };
    // (Under either way it spells them, as in keepSignIn.)
    for (const [name, value] of Object.entries(only)) {
      delete settings[name.replaceAll("-", "_")];
      settings[name] = value;
    }
    await IOUtils.writeUTF8(file, JSON.stringify(settings), { tmpPath: `${file}.tmp` });
  }

  /**
   * Whose `port` of this computer's is, as Windows has it
   * (GetExtendedTcpTable: who's listening, IPv4): "ours" if `pid`'s process
   * listens on it and no other does; "another" if another process does;
   * "none" if nothing does yet. Throws if Windows can't be asked.
   *
   * @param {number} port
   * @param {number} pid the service's process
   * @returns {string}
   */
  listenerOn(port, pid) {
    const { ctypes } = lazy;
    const library = ctypes.open("iphlpapi.dll");
    try {
      const DWORD = ctypes.uint32_t;
      const table = library.declare(
        "GetExtendedTcpTable",
        ctypes.winapi_abi,
        DWORD,
        ctypes.voidptr_t,
        DWORD.ptr,
        ctypes.int32_t,
        DWORD,
        ctypes.int32_t,
        DWORD,
      );
      const size = DWORD(0);
      table(null, size.address(), 0, 2, 3, 0); // (how big: AF_INET, TCP_TABLE_OWNER_PID_LISTENER)
      for (let tries = 0; tries < 5; tries++) {
        const words = Math.ceil(size.value / 4) + 96; // (and room for those that come meanwhile)
        const buffer = DWORD.array(words)();
        size.value = words * 4;
        const result = table(buffer.address(), size.address(), 0, 2, 3, 0);
        if (result === 122) continue; // (ERROR_INSUFFICIENT_BUFFER: more of them now)
        if (result !== 0) throw new Error(`GetExtendedTcpTable: ${result}`);
        // (A count, then for each six numbers: its state, the address and
        // port here, those there, its process. The port in the network's
        // byte order, in its low half.)
        const owners = [];
        for (let i = 0; i < buffer[0]; i++) {
          const local = buffer[1 + i * 6 + 2];
          if ((((local & 0xff) << 8) | ((local >> 8) & 0xff)) === port) owners.push(buffer[1 + i * 6 + 5]);
        }
        if (!owners.length) return "none";
        return owners.every((owner) => owner === pid) ? "ours" : "another";
      }
      throw new Error("GetExtendedTcpTable: its list kept growing");
    } finally {
      library.close();
    }
  }

  /**
   * Its port for peers: this profile's own, chosen once and kept, so another
   * profile's service running meanwhile doesn't have it already (both on
   * Transmission's usual one, the second would be left without incoming
   * peers, or DHT for magnet links).
   *
   * @returns {number} 20000 to 49151
   */
  peerPort() {
    let port = Number(store().getSetting(PEER_PORT, 0));
    if (!(port >= 20000 && port < 49152) || port === this.port) {
      port = 20000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 29152);
      store().setSetting(PEER_PORT, port);
    }
    return port;
  }

  /**
   * The service's process (`proc`) ended with the browser, even if it
   * crashes or is ended from Task Manager: put in a job of Windows' that
   * ends what's in it once the browser's handle to it closes, as it does
   * when the browser's process ends however it does. (Left running, it
   * would go on sharing with no way to stop it, and the next one started
   * would have the same files.)
   *
   * @param {ServiceProcess} proc the service's process (Subprocess's)
   */
  tieToBrowser(proc) {
    try {
      const { ctypes } = lazy;
      if (this.jobApi === undefined) {
        this.jobApi = null;
        const kernel32 = ctypes.open("kernel32.dll");
        const HANDLE = ctypes.voidptr_t;
        const DWORD = ctypes.uint32_t;
        const BOOL = ctypes.int32_t;
        const BASIC = new ctypes.StructType("JOBOBJECT_BASIC_LIMIT_INFORMATION", [
          { PerProcessUserTimeLimit: ctypes.int64_t },
          { PerJobUserTimeLimit: ctypes.int64_t },
          { LimitFlags: DWORD },
          { MinimumWorkingSetSize: ctypes.size_t },
          { MaximumWorkingSetSize: ctypes.size_t },
          { ActiveProcessLimit: DWORD },
          { Affinity: ctypes.uintptr_t },
          { PriorityClass: DWORD },
          { SchedulingClass: DWORD },
        ]);
        const IO_COUNTERS = new ctypes.StructType(
          "IO_COUNTERS",
          ["Read", "Write", "Other", "ReadTransfer", "WriteTransfer", "OtherTransfer"].map((name) => ({
            [name]: ctypes.uint64_t,
          })),
        );
        const EXTENDED = new ctypes.StructType("JOBOBJECT_EXTENDED_LIMIT_INFORMATION", [
          { BasicLimitInformation: BASIC },
          { IoInfo: IO_COUNTERS },
          { ProcessMemoryLimit: ctypes.size_t },
          { JobMemoryLimit: ctypes.size_t },
          { PeakProcessMemoryUsed: ctypes.size_t },
          { PeakJobMemoryUsed: ctypes.size_t },
        ]);
        this.jobApi = {
          kernel32,
          EXTENDED,
          CreateJobObjectW: kernel32.declare(
            "CreateJobObjectW",
            ctypes.winapi_abi,
            HANDLE,
            ctypes.voidptr_t,
            ctypes.char16_t.ptr,
          ),
          SetInformationJobObject: kernel32.declare(
            "SetInformationJobObject",
            ctypes.winapi_abi,
            BOOL,
            HANDLE,
            ctypes.int,
            ctypes.voidptr_t,
            DWORD,
          ),
          AssignProcessToJobObject: kernel32.declare(
            "AssignProcessToJobObject",
            ctypes.winapi_abi,
            BOOL,
            HANDLE,
            HANDLE,
          ),
          OpenProcess: kernel32.declare("OpenProcess", ctypes.winapi_abi, HANDLE, DWORD, BOOL, DWORD),
          CloseHandle: kernel32.declare("CloseHandle", ctypes.winapi_abi, BOOL, HANDLE),
        };
      }
      const api = this.jobApi;
      if (!api) return;
      // (A job for each one started: Subprocess puts each in its own job, so
      // ours is nested in that one and can't take the next.)
      const job = api.CreateJobObjectW(null, null);
      if (!job || job.isNull()) throw new Error(`no job: ${ctypes.winLastError}`);
      let tied = false;
      try {
        const limits = new api.EXTENDED();
        // (It ends with the browser; it starts nothing else; it doesn't reach
        // the desktop, the clipboard, or other processes' windows and handles.)
        limits.BasicLimitInformation.LimitFlags = 0x2000 | 0x0008 | 0x0400; // KILL_ON_JOB_CLOSE, ACTIVE_PROCESS, DIE_ON_UNHANDLED_EXCEPTION
        limits.BasicLimitInformation.ActiveProcessLimit = 1;
        // (9: JobObjectExtendedLimitInformation.)
        if (!api.SetInformationJobObject(job, 9, limits.address(), api.EXTENDED.size))
          throw new Error(`job not set: ${ctypes.winLastError}`);
        const ui = ctypes.uint32_t(0xff); // (JOBOBJECT_BASIC_UI_RESTRICTIONS: all)
        if (!api.SetInformationJobObject(job, 4, ui.address(), 4))
          throw new Error(`job's UI limits not set: ${ctypes.winLastError}`);
        const handle = api.OpenProcess(0x0100 | 0x0001, 0, proc.pid); // PROCESS_SET_QUOTA, PROCESS_TERMINATE
        if (!handle || handle.isNull()) throw new Error(`not opened: ${ctypes.winLastError}`);
        try {
          if (!api.AssignProcessToJobObject(job, handle)) throw new Error(`not assigned: ${ctypes.winLastError}`);
          tied = true;
        } finally {
          api.CloseHandle(handle);
        }
      } finally {
        // (Kept open while it runs, and closed once it's ended: the browser's
        // process ending closes it before that.)
        const close = () => {
          if (this.job?.handle === job) this.job = null;
          api.CloseHandle(job);
        };
        if (tied) {
          this.job = { handle: job };
          proc.wait().then(close, close);
        } else close();
      }
    } catch (error) {
      console.error("Mosaic Browser: torrents' service not tied to the browser", error);
      this.notTiedBecause = String(error?.message ?? error);
    }
  }

  /**
   * (Once at a time: a second start waits for the first to answer; one
   * while it's closing, for it to close.)
   */
  async start() {
    if (this.closing) await this.closing;
    if (this.starting) return this.starting;
    if (this.process) return undefined;
    this.starting = this.startNow().finally(() => (this.starting = null));
    return this.starting;
  }

  /**
   * The service started (confined, its RPC on a free port, with a new
   * password, kept in its settings file: keepSignIn; and, with download only
   * on, that it uploads nothing: keepDownloadOnly), waited for till the
   * port is its own (listenerOn) and it answers (READY_WITHIN: or it's
   * ended), then given its settings and looked at (refresh). Throws, saying
   * why in the user's language, if its program isn't there, it can't be
   * confined, or it doesn't answer.
   */
  async startNow() {
    if (!this.available()) throw new Error(lazy.L10n.t("downloads-torrent-not-built"));
    const { exe, config } = this.files();
    if (!config.exists()) config.create(Ci.nsIFile.DIRECTORY_TYPE, 0o700);
    this.port = this.freePort();
    // (In hex: never starting with "{", which the service would read as a password hashed already.)
    const random = () =>
      Array.from(crypto.getRandomValues(new Uint8Array(24)), (byte) => byte.toString(16).padStart(2, "0")).join("");
    const user = random();
    const password = random();
    this.auth = `Basic ${btoa(`${user}:${password}`)}`;
    this.session = "";
    this.stopping = false;
    // (Its user name and password in its own settings file, the password
    // salted and hashed as it keeps one itself: not on its command line,
    // which other programs can read.)
    await this.keepSignIn(config, user, password);
    await this.keepDownloadOnly(config);
    const args = [
      "--foreground",
      "--config-dir",
      config.path,
      "--port",
      String(this.port),
      "--peerport",
      String(this.peerPort()),
      "--rpc-bind-address",
      "127.0.0.1",
      "--allowed",
      "127.0.0.1",
      "--auth",
      "--download-dir",
      await this.folder(),
      "--no-incomplete-dir",
      "--no-portmap",
      "--no-lpd",
      // (Left unset, it binds its web requests, IPv4 ones too, to the IPv6
      // address it takes as the computer's own: a VPN's, say, and then no
      // web seed or tracker over HTTP is reached.)
      "--bind-address-ipv6",
      "::",
      "--no-blocklist",
      "--no-watch-dir",
      "--encryption-preferred",
      "--log-level=error",
    ];
    // (Started with less than the browser has, Confine.sys.mjs: its own
    // folder and those it downloads into, granted it first, the only ones
    // of the user's it reaches. A folder that can't be granted, left out:
    // its torrents can't be written. Where it can't be confined at all, it
    // isn't started, and the downloads say why: never with all the
    // browser has.)
    let confined = null;
    try {
      confined = await lazy.Confine.prepare("transmission", {
        folder: config,
        programFolder: exe.parent,
        low: false,
      });
      if (!confined && lazy.Confine.enabled) throw new Error("no restricted token"); // (none at all: turned off, mosaic.helpers.confined)
    } catch (error) {
      console.error("Mosaic Browser: torrents' service not confined, so not started", error);
      this.notConfinedBecause = String(error?.message ?? error);
      this.problem = lazy.L10n.t("downloads-torrent-not-confined");
      this.changed();
      throw new Error(lazy.L10n.t("downloads-torrent-not-started", { problem: this.problem }));
    }
    try {
      for (const folder of confined ? await this.foldersInUse() : []) {
        if (!(await lazy.Confine.allow(folder, confined.sid)))
          console.error("Mosaic Browser: a torrents' folder not granted the service", folder);
      }
    } catch (error) {
      console.error("Mosaic Browser: torrents' folders", error);
    }
    let proc;
    try {
      proc = await lazy.Subprocess.call({
        command: exe.path,
        arguments: args,
        stderr: "stdout",
        workdir: config.path,
        token: confined?.token,
        environment: confined?.environment,
      });
    } finally {
      confined?.close();
    }
    this.confined = Boolean(confined);
    this.process = proc;
    // (Confined, it's in the job Subprocess made for it, which ends it with the
    // browser already, and can't be put in another: patches/toolkit-modules-
    // subprocess-subprocess_win.worker.js.patch.)
    if (this.confined) this.job = null;
    else this.tieToBrowser(proc);
    this.drain(proc);
    // (Ended by itself: its torrents listed as failed, why with them, until
    // it's started again: act.)
    proc.wait().then((/** @type {{ exitCode: number }} */ { exitCode }) => {
      if (this.process !== proc) return;
      this.process = null;
      lazy.clearTimeout(this.pollTimer);
      if (!this.stopping) {
        this.problem = lazy.L10n.t("downloads-torrent-stopped", { code: String(exitCode) });
        console.error("Mosaic Browser: torrents' service stopped", exitCode, this.lastLine);
      }
      this.changed();
    });
    // (Answering once it's up; not in time, ended, not left running unseen.)
    // (And asked, with its password, only once Windows says the port is
    // the service's own: it was free when picked, but another program
    // could have taken it before the service did. One that has: the
    // service ended, nothing sent there.)
    const end = Date.now() + READY_WITHIN;
    for (;;) {
      let whose = "";
      try {
        whose = this.listenerOn(this.port, proc.pid);
        if (whose !== "ours") throw new Error(`the service's port: ${whose}`);
        await this.rpc("session_get", { fields: ["version"] });
        break;
      } catch (error) {
        if (!this.process)
          throw new Error(
            lazy.L10n.t("downloads-torrent-not-started", {
              problem: this.problem || lazy.L10n.t("downloads-torrent-no-answer"),
            }),
          );
        if (whose === "another")
          console.error(
            "Mosaic Browser: another program is listening on the port picked for the torrents' service, which isn't used",
            this.port,
          );
        else if (whose === "" && Date.now() > end)
          console.error("Mosaic Browser: whose the torrents' service's port is couldn't be asked", error);
        if (whose === "another" || Date.now() > end) {
          this.stopping = true;
          this.process = null;
          await proc.kill().catch(() => {});
          this.problem = lazy.L10n.t("downloads-torrent-no-answer");
          this.changed();
          throw new Error(lazy.L10n.t("downloads-torrent-not-started", { problem: this.problem }));
        }
        await new Promise((resolve) => lazy.setTimeout(resolve, 200));
      }
    }
    this.problem = "";
    this.failedPolls = 0;
    this.looked = false;
    if (this.dropped.size) {
      await this.rpc("torrent_remove", { ids: [...this.dropped], delete_local_data: false }).catch((error) =>
        console.error("Mosaic Browser: torrents", error),
      );
      this.dropped.clear();
    }
    await this.applySettings();
    await this.refresh();
  }

  /**
   * What it writes (kept from filling the pipe; its last line, for why it stopped).
   *
   * @param {ServiceProcess} proc the service's process, read till it ends
   */
  async drain(proc) {
    try {
      for (;;) {
        const text = await proc.stdout.readString();
        if (!text) break;
        const last = text.trim().split(/\r?\n/).pop();
        if (last) this.lastLine = last.slice(0, 300);
      }
    } catch {}
  }

  /**
   * Closed (asked to, then ended if it doesn't in time); once at a time, and
   * once it's started if it's starting.
   */
  stop() {
    if (!this.closing) this.closing = this.stopNow().finally(() => (this.closing = null));
    return this.closing;
  }

  /**
   * stop's work: once a start under way is done, the service asked to close
   * (unless it has been already), given CLOSE_WITHIN to, and ended if it
   * hasn't. Nothing if it isn't running.
   */
  async stopNow() {
    if (this.starting) await this.starting.catch(() => {});
    const proc = this.process;
    if (!proc) return;
    const asked = this.stopping;
    this.stopping = true;
    lazy.clearTimeout(this.pollTimer);
    if (!asked) await this.rpc("session_close").catch(() => {});
    const closed = await Promise.race([
      proc.wait().then(() => true),
      new Promise((resolve) => lazy.setTimeout(() => resolve(false), CLOSE_WITHIN)),
    ]);
    if (!closed) await proc.kill().catch(() => {});
    this.process = null;
  }

  /** Quitting: asked to close (stop waits for it, or ends it). */
  async askToClose() {
    if (this.starting) await this.starting.catch(() => {});
    if (!this.process || this.stopping) return;
    this.stopping = true;
    lazy.clearTimeout(this.pollTimer);
    // (Not waited for long: one that doesn't answer is ended by stop.)
    await Promise.race([
      this.rpc("session_close").catch(() => {}),
      new Promise((resolve) => lazy.setTimeout(resolve, CLOSE_WITHIN)),
    ]);
  }

  /**
   * One request to the service: its result, or why not (the engine's own
   * words for a refusal).
   *
   * @param {string} method Transmission's: "torrent_get", "session_set"...
   * @param {Record<string, *>} [params={}] what that method takes
   * @returns {Promise<Record<string, *>>} {} if it gave none
   * @throws {Error} if it doesn't answer, or refuses
   */
  async rpc(method, params = {}) {
    for (let attempt = 0; attempt < 2; attempt++) {
      let response;
      try {
        response = await fetch(`http://127.0.0.1:${this.port}/transmission/rpc`, {
          method: "POST",
          credentials: "omit",
          cache: "no-store",
          headers: {
            Authorization: this.auth,
            "X-Transmission-Session-Id": this.session,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ jsonrpc: "2.0", method, params, id: 1 }),
        });
      } catch {
        throw new Error(lazy.L10n.t("downloads-torrent-no-answer"));
      }
      // (Its token, given with a refusal the first time: asked again with it.)
      if (response.status === 409) {
        this.session = response.headers.get("X-Transmission-Session-Id") ?? "";
        continue;
      }
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      /** @type {*} */
      const answer = await response.json();
      if (answer.error) throw new Error(answer.error.message ?? "refused");
      return answer.result ?? {};
    }
    throw new Error("no session");
  }

  /**
   * The settings given the service, if it's running: seeding (SEEDING), the
   * speed limits (DOWN_LIMIT, UP_LIMIT; gaming mode's, Gaming.sys.mjs, while
   * it's making way for a game, if they're lower), DHT and peer exchange on,
   * local peer discovery and port forwarding off. With download only on (DOWNLOAD_ONLY),
   * whatever the others say: an upload limit of 0, at which the service
   * gives no peer a piece (a limit of 0 isn't "none" to it), and no seeding.
   */
  async applySettings() {
    if (!this.process) return;
    const only = this.downloadOnly();
    const seeding = only ? "done" : this.seeding();
    const gaming = lazy.Gaming.torrentLimits();
    const lower = (/** @type {number} */ a, /** @type {number} */ b) => (a > 0 && b > 0 ? Math.min(a, b) : a || b);
    const down = lower(Services.prefs.getIntPref(DOWN_LIMIT, 0), gaming?.down ?? 0);
    const up = lower(Services.prefs.getIntPref(UP_LIMIT, 0), gaming?.up ?? 0);
    await this.rpc("session_set", {
      seed_ratio_limited: seeding !== "always",
      seed_ratio_limit: SEEDING_RATIO[seeding] ?? 1,
      speed_limit_down_enabled: down > 0,
      speed_limit_down: Math.max(1, down),
      speed_limit_up_enabled: only || up > 0,
      speed_limit_up: only ? 0 : Math.max(1, up),
      dht_enabled: true,
      pex_enabled: true,
      lpd_enabled: false,
      port_forwarding_enabled: false,
    });
  }

  /**
   * The seeding setting (SEEDING): "even", "done" or "always"; "even" for
   * anything else.
   *
   * @returns {string}
   */
  seeding() {
    const value = Services.prefs.getStringPref(SEEDING, "even");
    return ["even", "done", "always"].includes(value) ? value : "even";
  }

  /**
   * Whether torrents only download (DOWNLOAD_ONLY): nothing uploaded, while
   * one downloads or after.
   *
   * @returns {boolean}
   */
  downloadOnly() {
    return Services.prefs.getBoolPref(DOWNLOAD_ONLY, false);
  }

  /**
   * The downloads folder, as Firefox has it (the one chosen; Windows' own, if
   * that can't be had).
   *
   * @returns {Promise<string>}
   */
  async folder() {
    try {
      return await lazy.Downloads.getPreferredDownloadsDirectory();
    } catch {
      return Services.dirsvc.get("DfltDwnld", Ci.nsIFile).path;
    }
  }

  /**
   * The folders the service's granted: the downloads folder, and those the
   * user chose for torrents (FOLDERS). (Once, as there's no list yet, from
   * before it was kept: those its torrents were in then.)
   *
   * @returns {Promise<Set<string>>}
   */
  async foldersInUse() {
    let chosen = store().getSetting(FOLDERS, null);
    if (!Array.isArray(chosen)) {
      chosen = [...(await this.foldersFromBefore())];
      store().setSetting(FOLDERS, chosen);
    }
    return new Set([
      await this.folder(),
      ...chosen.filter((/** @type {*} */ f) => typeof f === "string" && PathUtils.isAbsolute(f)),
    ]);
  }

  /**
   * `folder` added to those the service's granted (FOLDERS).
   *
   * @param {string} folder
   */
  keepFolder(folder) {
    const chosen = store().getSetting(FOLDERS, []);
    if (Array.isArray(chosen) && !chosen.includes(folder)) store().setSetting(FOLDERS, [...chosen, folder]);
  }

  /**
   * The folders the service's torrents are in, from what it keeps of them (its
   * resume files' "destination"): for foldersInUse, the once there's no list
   * yet.
   *
   * @returns {Promise<Set<string>>}
   */
  async foldersFromBefore() {
    const folders = new Set();
    const resume = PathUtils.join(this.files().config.path, "resume");
    for (const file of await IOUtils.getChildren(resume).catch(/** @returns {string[]} */ () => [])) {
      if (!file.endsWith(".resume")) continue;
      const bytes = await IOUtils.read(file).catch(/** @returns {null} */ () => null);
      if (!bytes) continue;
      // (Bencoded: 11:destination, then its length, a colon, its UTF-8.)
      const text = new TextDecoder("latin1").decode(bytes.subarray(0, 65536));
      const at = /11:destination(\d+):/.exec(text);
      if (!at) continue;
      const start = at.index + at[0].length;
      const folder = new TextDecoder().decode(bytes.subarray(start, start + Number(at[1])));
      if (PathUtils.isAbsolute(folder)) folders.add(folder);
    }
    return folders;
  }

  /**
   * `folder`, the user's choice, made one the service can download into:
   * granted it, and kept among those it's granted as it starts again. One
   * that can't be (a folder the user can't change, a drive without
   * permissions, FAT's, say): refused, saying so; never by starting the
   * service with all the browser has.
   *
   * @param {string} folder "": nothing done
   * @throws {Error} if the service can't be granted it; its message says so
   */
  async reach(folder) {
    if (!folder) return;
    if (lazy.Confine.enabled && !(await lazy.Confine.allow(folder, lazy.Confine.sidFor("transmission")))) {
      console.error("Mosaic Browser: a folder the torrents' service can't be granted", folder);
      throw new Error(
        lazy.L10n.t("downloads-torrent-folder-refused", { folder: PathUtils.filename(folder) || folder }),
      );
    }
    this.keepFolder(folder);
  }

  // ---- Torrents ----

  /**
   * `magnet` less the trackers, web seeds and peers it names (tr=, ws=,
   * x.pe=) on this computer or its network: a page's link mustn't have the
   * service ask those (a router's page, a printer), as the page itself
   * couldn't.
   *
   * @param {string} magnet
   * @returns {Promise<string>}
   */
  async publicOnly(magnet) {
    const at = magnet.indexOf("?");
    const kept = [];
    // (Each part as written, only those named dropped: the rest as the
    // service reads them.)
    for (const part of magnet.slice(at + 1).split("&")) {
      const [[key, value] = ["", ""]] = new URLSearchParams(part);
      if (key === "tr" || /^tr\./.test(key) || key === "ws" || key === "x.pe") {
        const asHttp = key === "x.pe" ? `http://${value}/` : String(value).replace(/^[a-z][a-z0-9+.-]*:/i, "http:");
        if (!(await lazy.mayFetch(asHttp, "").catch(() => false))) continue;
      }
      kept.push(part);
    }
    return `${magnet.slice(0, at)}?${kept.join("&")}`;
  }

  /**
   * A .torrent file (`bytes`) less the trackers and web seeds it names on
   * this computer or its network (its announce, announce-list, url-list and
   * httpseeds), as publicOnly does for a magnet link: a page can have one
   * downloaded without a click, and the service would ask them. The rest
   * of the file byte for byte (what a torrent is known by, the hash of its
   * "info", is of those bytes). One that can't be read: as it is, for the
   * service to refuse.
   *
   * @param {Uint8Array} bytes
   * @returns {Promise<Uint8Array>} `bytes` itself if nothing was taken out
   */
  async publicOnlyFile(bytes) {
    // (The smoke test's own web seed is on this computer: it says so.)
    if (this.localSeedsAllowed) return bytes;
    let top;
    try {
      top = bdecode(bytes);
    } catch {
      return bytes;
    }
    if (!top.dict) return bytes;
    const text = new TextDecoder("utf-8");
    const answers = new Map();
    const may = (/** @type {Bencoded} */ node) => {
      if (!node.text) return true; // (not an address: left for the service to make of it)
      const asHttp = text.decode(node.text).replace(/^[a-z][a-z0-9+.-]*:/i, "http:");
      if (!answers.has(asHttp))
        answers.set(
          asHttp,
          lazy.mayFetch(asHttp, "").then(Boolean, () => false),
        );
      return answers.get(asHttp);
    };
    const raw = (/** @type {{ start: number, end: number }} */ node) => bytes.subarray(node.start, node.end);
    const mark = (/** @type {string} */ letter) => Uint8Array.of(letter.charCodeAt(0));
    /** @type {Uint8Array[]} */
    const parts = [mark("d")];
    let changed = false;
    /**
     * The items of a list that stay: an address the service may ask, a list
     * of them (a tier) with any left in it, anything else as it is.
     *
     * @param {Bencoded[]} list
     * @param {number} [depth=0]
     * @returns {Promise<Uint8Array[]>}
     */
    const kept = async (list, depth = 0) => {
      /** @type {Uint8Array[]} */
      const out = [];
      for (const item of list) {
        if (item.list && depth < 2) {
          const inner = await kept(item.list, depth + 1);
          if (inner.length) out.push(mark("l"), ...inner, mark("e"));
          else if (item.list.length) changed = true;
          else out.push(raw(item));
        } else if (await may(item)) out.push(raw(item));
        else changed = true;
      }
      return out;
    };
    for (const entry of top.dict) {
      const { value } = entry;
      if (!["announce", "announce-list", "url-list", "httpseeds"].includes(entry.key)) parts.push(raw(entry));
      else if (value.list) {
        const items = await kept(value.list);
        if (items.length || !value.list.length)
          parts.push(bytes.subarray(entry.start, value.start), mark("l"), ...items, mark("e"));
        else changed = true;
      } else if (await may(value)) parts.push(raw(entry));
      else changed = true;
    }
    if (!changed) return bytes;
    parts.push(mark("e"));
    const whole = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
    let at = 0;
    for (const part of parts) {
      whole.set(part, at);
      at += part.length;
    }
    return whole;
  }

  /**
   * A magnet link (`magnet`) or a .torrent file's bytes (`metainfo`), to
   * download into `folder` (the downloads folder, if none). Which of its
   * files to download is asked first, once they're known (offerChoice): a
   * .torrent file says at once, and it's added paused; a magnet link once
   * its peers have said, meanwhile held to HELD_TO and paused as soon as
   * they have. Answers its name, and whether it was there already.
   *
   * @param {object} options
   * @param {string} [options.magnet=""]
   * @param {Uint8Array|null} [options.metainfo=null]
   * @param {string} [options.folder=""]
   * @returns {Promise<{ name: string, duplicate: boolean }>}
   * @throws {Error} if it's neither, the folder's refused, or the service can't
   *   be started or refuses it; its message says why
   */
  async add({ magnet = "", metainfo = null, folder = "" }) {
    await this.startToUse();
    try {
      return await this.addNow({ magnet, metainfo, folder });
    } catch (error) {
      // (Started for it, and nothing in it after all: not left running,
      // connected, with nothing to do.)
      if (this.process && !this.torrents.size && !this.choosing.size) this.stop().catch(() => {});
      throw error;
    }
  }

  /**
   * add's work, the service running: the folder made one it can reach (reach),
   * the trackers and seeds on this computer or its network taken out
   * (publicOnly, publicOnlyFile), and the torrent added, its files to be
   * chosen. Throws if it's neither a magnet link nor a .torrent file the
   * service can read.
   *
   * @param {object} options
   * @param {string} options.magnet
   * @param {Uint8Array|null} options.metainfo
   * @param {string} options.folder "": the downloads folder
   * @returns {Promise<{ name: string, duplicate: boolean }>}
   */
  async addNow({ magnet, metainfo, folder }) {
    /** @type {Record<string, *>} */
    const params = { download_dir: folder || (await this.folder()), paused: Boolean(metainfo) };
    await this.reach(params.download_dir);
    if (metainfo) params.metainfo = b64(await this.publicOnlyFile(metainfo));
    else if (/^magnet:\?/i.test(magnet)) params.filename = await this.publicOnly(magnet);
    else throw new Error(lazy.L10n.t("downloads-torrent-not-torrent"));
    const result = await this.rpc("torrent_add", params).catch((error) => {
      // (One it can't read, said in the user's language.)
      throw /invalid|corrupt/i.test(error?.message) ? new Error(lazy.L10n.t("downloads-torrent-not-torrent")) : error;
    });
    const added = result.torrent_added ?? result.torrent_duplicate ?? {};
    if (result.torrent_added) {
      this.choosing.set(added.hash_string, { magnet: !metainfo, asked: false });
      this.keepChoosing();
      if (!metainfo)
        await this.rpc("torrent_set", { ids: [added.id], download_limited: true, download_limit: HELD_TO });
    }
    await this.refresh();
    return { name: added.name ?? "", duplicate: Boolean(result.torrent_duplicate) };
  }

  /**
   * Its files known (`t`): paused, if it's a magnet link's, and the window
   * in front asks which to download (window/downloads.mjs:
   * chooseTorrentFiles). Always asked, one with a single file too: a page
   * can have a .torrent file downloaded without a click, and nothing's
   * downloaded or shared (the user's address seen by everyone in its swarm)
   * until the user's said so.
   *
   * @param {ServiceTorrent} t the torrent, as the service says it (FIELDS)
   * @returns {Promise<void>}
   */
  async offerChoice(t) {
    const choosing = this.choosing.get(t.hash_string);
    choosing.asked = true;
    if (choosing.magnet) await this.rpc("torrent_stop", { ids: [t.id] });
    this.keepChoosing();
    // (Asked without waiting for the answer: meanwhile the rest go on.)
    this.askToChoose(t.hash_string)?.catch?.((error) => console.error("Mosaic Browser: a torrent's files", error));
    return undefined;
  }

  /**
   * The window in front asked which of torrent `hash`'s files to download (its
   * chooseTorrentFiles, given what pending gives, the names as shown). Nothing
   * asked if the torrent's gone, or no window can ask.
   *
   * @param {string} hash
   * @returns {Promise<*>|undefined} the window's asking; undefined if nothing's
   *   asked
   */
  askToChoose(hash) {
    const t = this.torrents.get(hash);
    const shell = Services.wm.getMostRecentWindow("navigator:browser")?.pbShell;
    if (!t || !shell?.chooseTorrentFiles) return undefined;
    const pending = this.pending(t);
    return shell.chooseTorrentFiles({
      ...pending,
      name: shown(pending.name),
      files: pending.files.map((f) => ({ ...f, name: shown(f.name) })),
    });
  }

  /**
   * What's asked about it: its name, folder and files (each with its path in
   * the torrent, less the folder they're all in).
   *
   * @param {ServiceTorrent} t the torrent, as the service says it
   * @returns {{ id: string, name: string, folder: string, size: number, files:
   *   { index: number, name: string, size: number }[], root: string }} root:
   *   the folder they're all in ("<name>/"), or ""
   */
  pending(t) {
    /** @type {{ index: number, name: string, size: number }[]} */
    const files = (t.files ?? []).map((/** @type {*} */ f, /** @type {number} */ index) => ({
      index,
      name: String(f.name),
      size: f.length,
    }));
    const root = files.length > 1 && files.every((f) => f.name.startsWith(`${t.name}/`)) ? `${t.name}/` : "";
    return {
      id: `t:${t.hash_string}`,
      name: t.name,
      folder: t.download_dir,
      size: files.reduce((sum, f) => sum + f.size, 0),
      files: files.map((f) => ({ ...f, name: f.name.slice(root.length) })),
      root,
    };
  }

  /**
   * Started, with the files chosen (`wanted`: their indexes; none: it's not
   * downloaded at all), into `folder` if one was chosen.
   *
   * @param {string} hash
   * @param {object} [options={}]
   * @param {number[]} [options.wanted=[]]
   * @param {string} [options.folder=""]
   * @throws {Error} if `folder` is refused (reach): the choice is still to be
   *   made
   */
  async begin(hash, { wanted = [], folder = "" } = {}) {
    const t = this.torrents.get(hash);
    if (!t) return;
    /** @type {number[]} */
    const all = (t.files ?? []).map((/** @type {*} */ _, /** @type {number} */ i) => i);
    const keep = new Set(wanted.map(Number).filter((i) => all.includes(i)));
    if (!keep.size) return this.discard(hash);
    // (Another folder: one the service can be let into, or it's refused,
    // said why, with the choice still to be made.)
    const moved = Boolean(folder) && folder !== t.download_dir;
    if (moved) await this.reach(folder);
    this.choosing.delete(hash);
    this.keepChoosing();
    const unwanted = all.filter((i) => !keep.has(i));
    if (unwanted.length) await this.rpc("torrent_set", { ids: [t.id], files_unwanted: unwanted });
    await this.rpc("torrent_set", { ids: [t.id], files_wanted: [...keep], download_limited: false });
    if (moved) await this.rpc("torrent_set_location", { ids: [t.id], location: folder, move: true });
    await this.rpc("torrent_start", { ids: [t.id] });
    await this.refresh();
  }

  /**
   * Not downloaded after all: gone, with what came of it.
   *
   * @param {string} hash
   */
  async discard(hash) {
    const t = this.torrents.get(hash);
    this.choosing.delete(hash);
    this.keepChoosing();
    if (t) await this.rpc("torrent_remove", { ids: [t.id], delete_local_data: true });
    await this.refresh();
  }

  /**
   * Which of its files are downloaded, changed as it goes (the downloads
   * page's details): `indexes` wanted, or not.
   *
   * @param {string} id "t:" and its hash
   * @param {number[]} indexes
   * @param {boolean} wanted
   */
  async setWanted(id, indexes, wanted) {
    const t = this.torrents.get(String(id).replace(/^t:/, ""));
    /** @type {number[]} */
    const all = (t?.files ?? []).map((/** @type {*} */ _, /** @type {number} */ i) => i);
    const which = (Array.isArray(indexes) ? indexes : []).map(Number).filter((i) => all.includes(i));
    if (!t || !which.length) return;
    await this.rpc("torrent_set", { ids: [t.id], [wanted ? "files_wanted" : "files_unwanted"]: which });
    await this.refresh();
  }

  /**
   * Everything about it, for its details on the downloads page: its sizes,
   * speeds and totals, its peers and the trackers' word, its pieces, when
   * it was added and finished, where it is, and each of its files (how much
   * of it is here, and whether it's wanted). One done with, what was kept of
   * it. Null if there's none.
   *
   * @param {string} id "t:" and its hash
   * @returns {Promise<Record<string, *>|null>}
   */
  async details(id) {
    const hash = String(id).replace(/^t:/, "");
    const t = this.torrents.get(hash);
    if (!t) {
      const f = this.finished().find((x) => x.hash === hash);
      if (!f) return null;
      return {
        hash,
        name: shown(f.name),
        phase: "done",
        problem: "",
        size: f.size,
        selected: f.size,
        have: f.size,
        left: 0,
        downloaded: f.size,
        uploaded: f.uploaded,
        ratio: f.size ? f.uploaded / f.size : 0,
        wasted: 0,
        down: 0,
        up: 0,
        eta: -1,
        peers: null,
        available: f.size,
        pieces: null,
        folder: PathUtils.parent(f.path),
        path: f.path,
        addedAt: f.addedAt,
        doneAt: f.doneAt,
        comment: "",
        creator: "",
        createdAt: 0,
        private: false,
        magnet: f.magnet,
        trackers: [],
        files: (f.files ?? []).map((x, index) => ({
          index,
          name: shown(x.name),
          size: x.size,
          done: x.size,
          wanted: true,
        })),
        downloadingFor: 0,
        seedingFor: 0,
      };
    }
    const [d] = (await this.rpc("torrent_get", { ids: [t.id], fields: DETAIL_FIELDS })).torrents ?? [];
    if (!d) return null;
    const item = this.items().find((x) => x.id === `t:${hash}`);
    const { files } = this.pending(d);
    const stats = d.file_stats ?? [];
    return {
      hash,
      name: shown(d.name),
      phase: item?.torrent.phase ?? "",
      problem: d.error_string || "",
      size: d.total_size,
      selected: d.size_when_done,
      have: d.have_valid,
      left: d.left_until_done,
      downloaded: d.downloaded_ever,
      uploaded: d.uploaded_ever,
      ratio: Math.max(0, d.upload_ratio),
      wasted: d.corrupt_ever,
      down: d.rate_download,
      up: d.rate_upload,
      eta: d.eta,
      peers: {
        connected: d.peers_connected,
        sending: d.peers_sending_to_us,
        getting: d.peers_getting_from_us,
        webseeds: d.webseeds_sending_to_us,
      },
      available: d.desired_available + d.have_valid,
      pieces: { count: d.piece_count, size: d.piece_size },
      folder: d.download_dir,
      path: PathUtils.join(d.download_dir, ...String(d.name).split(/[\\/]/)),
      addedAt: (d.added_date || 0) * 1000,
      doneAt: (d.done_date || 0) * 1000,
      comment: d.comment || "",
      creator: d.creator || "",
      createdAt: (d.date_created || 0) * 1000,
      private: Boolean(d.is_private),
      magnet: d.magnet_link || "",
      trackers: (d.tracker_stats ?? []).map((/** @type {*} */ x) => ({
        host: x.sitename || x.host || "",
        seeders: x.seeder_count,
        leechers: x.leecher_count,
        result: x.last_announce_result || "",
        ok: Boolean(x.last_announce_succeeded),
        at: (x.last_announce_time || 0) * 1000,
      })),
      files: files.map((f) => ({
        ...f,
        name: shown(f.name),
        done: stats[f.index]?.bytes_completed ?? 0,
        wanted: stats[f.index]?.wanted !== false,
      })),
      downloadingFor: d.seconds_downloading,
      seedingFor: d.seconds_seeding,
    };
  }

  /**
   * What the service says of each, again; each finished, its files marked;
   * each done seeding, let go of (and listed from what's kept here). Then
   * looked at again soon, while there's any.
   * (One at a time: asked for meanwhile, from inside one, say, as a torrent
   * starts, it's done once more after.)
   */
  async refresh() {
    if (this.refreshing) {
      this.refreshAgain = true;
      return;
    }
    this.refreshing = true;
    try {
      do {
        this.refreshAgain = false;
        await this.refreshNow();
      } while (this.refreshAgain);
    } finally {
      this.refreshing = false;
    }
  }

  /**
   * refresh's work, one look: what the service says of each torrent taken up;
   * one whose files are known and not yet asked about, asked (offerChoice); the
   * others' finished files marked, and one done seeding let go of (finish). The
   * listeners are told if anything shows differently. The service is closed
   * once none's left, or all have been paused for ALL_PAUSED_FOR; otherwise
   * it's looked at again soon. Not answering: what was known is kept, and it's
   * asked again, less often each time.
   */
  async refreshNow() {
    lazy.clearTimeout(this.pollTimer);
    if (!this.process || this.stopping) return;
    /** @type {ServiceTorrent[]} */
    let torrents = [];
    try {
      torrents = (await this.rpc("torrent_get", { fields: FIELDS })).torrents ?? [];
    } catch (error) {
      // (Not answering this once, busy checking a large one, say: what was
      // known kept, and asked again in a while, less often each time.)
      this.problem = String(error?.message ?? error);
      this.failedPolls++;
      if (this.process && !this.stopping)
        this.pollTimer = lazy.setTimeout(() => this.refresh(), Math.min(POLL_IDLE * this.failedPolls, POLL_FAILED_MAX));
      return;
    }
    this.failedPolls = 0;
    const first = !this.looked;
    this.looked = true;
    const had = this.torrents.size;
    const before = JSON.stringify(
      [...this.torrents.values()].map((t) => [
        t.hash_string,
        t.status,
        t.percent_done,
        t.rate_download,
        t.rate_upload,
        t.peers_connected,
        t.uploaded_ever,
        t.error,
      ]),
    );
    this.torrents = new Map(torrents.map((t) => [t.hash_string, t]));
    for (const t of torrents) {
      // (One the service kept held to HELD_TO for its files to be chosen, by
      // a version that didn't keep that: still asked about.)
      if (
        first &&
        !this.choosing.has(t.hash_string) &&
        t.download_limited &&
        t.download_limit === HELD_TO &&
        t.percent_done < 1
      ) {
        this.choosing.set(t.hash_string, { magnet: true, asked: false });
        this.keepChoosing();
      }
      // (Its files known, and not asked about yet: asked.)
      const choosing = this.choosing.get(t.hash_string);
      if (choosing && !choosing.asked && t.metadata_percent_complete >= 1)
        await this.offerChoice(t).catch((error) => console.error("Mosaic Browser: a torrent's files", error));
      if (choosing) continue;
      await this.markFiles(t);
      // (Done seeding, by the ratio set: let go of.)
      if (t.status === 0 && t.percent_done >= 1 && t.is_finished) await this.finish(t);
      // (With download only on, one all there is stopped and let go of here,
      // whether or not the service has stopped it by its ratio of 0 yet: one
      // that was seeding as it was turned on, too.)
      else if (SEEDING_STATUSES.has(t.status) && t.percent_done >= 1 && this.downloadOnly()) {
        await this.rpc("torrent_stop", { ids: [t.id] }).catch(() => {});
        await this.finish(t);
      }
    }
    const after = JSON.stringify(
      [...this.torrents.values()].map((t) => [
        t.hash_string,
        t.status,
        t.percent_done,
        t.rate_download,
        t.rate_upload,
        t.peers_connected,
        t.uploaded_ever,
        t.error,
      ]),
    );
    if (before !== after) this.changed();
    if (!this.torrents.size) {
      // (The last gone: nothing to stay connected for. Just started, with
      // none yet: one's about to be added.)
      if (had) this.stop().catch(() => {});
      return;
    }
    // (Every one paused for a while, none waiting for its files to be
    // chosen: nothing to stay connected for either. The first resumed starts
    // it again: act.)
    const paused = !this.choosing.size && [...this.torrents.values()].every((t) => t.status === 0);
    if (!paused) this.pausedSince = 0;
    else if (!this.pausedSince) this.pausedSince = Date.now();
    else if (Date.now() - this.pausedSince >= ALL_PAUSED_FOR) {
      this.pausedSince = 0;
      this.stop().catch(() => {});
      return;
    }
    const busy = [...this.torrents.values()].some((t) => t.status !== 0);
    this.pollTimer = lazy.setTimeout(() => this.refresh(), busy ? POLL_ACTIVE : POLL_IDLE);
  }

  /**
   * Its files marked as from the internet (Windows' Mark of the Web), as
   * Firefox marks a download (with no address: as from a private window):
   * each as soon as it's all there (its ".part" gone), not once the whole
   * torrent is, so one opened while the rest come is warned of too; one
   * ticked later, once it's come.
   *
   * @param {ServiceTorrent} t the torrent, as the service says it
   */
  async markFiles(t) {
    try {
      let platform = null;
      for (const [index, f] of (t.files ?? []).entries()) {
        const key = `${t.hash_string}/${index}`;
        const done = f.bytes_completed ?? f.bytesCompleted ?? 0;
        if (this.marked.has(key) || !f.length || done < f.length) continue;
        const file = new lazy.FileUtils.File(PathUtils.join(t.download_dir, ...String(f.name).split(/[\\/]/)));
        if (!file.exists()) continue;
        platform ??= Cc["@mozilla.org/toolkit/download-platform;1"].getService(Ci.mozIDownloadPlatform);
        await platform
          .maybeWriteDownloadOriginInformation(file, lazy.NetUtil.newURI("about:internet"), null, true)
          .catch(() => {});
        this.marked.add(key);
      }
    } catch (error) {
      console.error("Mosaic Browser: marking a torrent's files", error);
    }
  }

  /**
   * Done with (done seeding, or stopped): let go of by the service, its files
   * kept, and listed from what's kept here.
   *
   * @param {ServiceTorrent} t the torrent, as the service says it
   */
  async finish(t) {
    const pending = this.pending(t);
    const finished = this.finished().filter((f) => f.hash !== t.hash_string);
    finished.unshift({
      hash: t.hash_string,
      name: t.name,
      path: PathUtils.join(t.download_dir, ...String(t.name).split(/[\\/]/)),
      single: (t.files ?? []).length === 1,
      size: t.size_when_done,
      uploaded: t.uploaded_ever,
      magnet: t.magnet_link ?? "",
      addedAt: (t.added_date || 0) * 1000,
      doneAt: (t.done_date || 0) * 1000 || Date.now(),
      files: pending.files.slice(0, 2000).map((f) => ({ name: f.name, size: f.size })),
      // (What it downloaded, exactly: its folder, and each file's path in it,
      // `root` and its name, to delete only those: deleteFinished.)
      dir: t.download_dir,
      root: pending.root,
    });
    store().setSetting(FINISHED, finished.slice(0, FINISHED_KEPT));
    await this.rpc("torrent_remove", { ids: [t.id], delete_local_data: false }).catch(() => {});
    this.torrents.delete(t.hash_string);
    this.changed();
    // (The last gone: nothing to stay connected for. While it's starting,
    // with only ones that are done: closed once it has, not waited for
    // here, which would be the start waiting for itself.)
    if (!this.torrents.size) {
      const closed = this.stop();
      if (this.starting) closed.catch(() => {});
      else await closed;
    }
  }

  /**
   * Started, and staying so: one that closes as it starts (nothing in it
   * but torrents done with: finish) is started again, empty.
   */
  async startToUse() {
    await this.start();
    if (!this.closing) return;
    await this.closing.catch(() => {});
    await this.start();
  }

  /**
   * (Read once, not each time it's listed: read again only once it's
   * changed. Not to be changed in place.)
   *
   * @returns {FinishedTorrent[]} those done with, as kept (FINISHED), newest
   *   first
   */
  finished() {
    if (!this.kept) {
      this.unwatchKept ??= store().onChange((change) => {
        if (change.kind === "setting" && change.key === FINISHED) this.kept = null;
      });
      const kept = store().getSetting(FINISHED, []);
      this.kept = Array.isArray(kept) ? kept : [];
    }
    return this.kept;
  }

  /**
   * Which of those done with are no longer where they were, looked for
   * off the main thread (a drive that's asleep or gone can take a while to
   * say), now and then, as the downloads page or menu lists them; told if
   * that's changed.
   */
  async checkGone() {
    if (this.checkingGone || Date.now() - this.goneAt < GONE_EVERY) return;
    this.checkingGone = true;
    let changed = false;
    try {
      for (const f of this.finished()) {
        if (this.torrents.has(f.hash)) continue;
        const gone = !(await IOUtils.exists(f.path).catch(() => true));
        if (gone !== (this.gone.get(f.hash) ?? false)) changed = true;
        this.gone.set(f.hash, gone);
      }
    } finally {
      this.goneAt = Date.now();
      this.checkingGone = false;
    }
    if (changed) this.changed();
  }

  /**
   * The files of torrent `f`, done with, deleted: only those it downloaded,
   * each strictly inside its folder (a torrent's name can be a folder of the
   * user's own, "Photos", which it downloaded into: what else is there
   * stays), then the folders they leave empty. (A record without its folder
   * and its files' paths, `dir` and `root`: nothing's deleted.)
   *
   * @param {FinishedTorrent} f one of finished()'s
   * @throws {Error} if its files couldn't be put in the Recycle Bin
   */
  async deleteFinished(f) {
    const within = f.dir;
    const relative = typeof f.root === "string" ? (f.files ?? []).map((x) => `${f.root}${x.name}`) : [];
    if (typeof within !== "string" || !within || !PathUtils.isAbsolute(within)) return;
    const inside = (/** @type {string} */ p) =>
      p.toLowerCase().startsWith(`${within.toLowerCase()}\\`) || p.toLowerCase().startsWith(`${within.toLowerCase()}/`);
    const folders = new Set();
    const files = [];
    for (const name of relative) {
      const parts = name.split(/[\\/]/);
      // (Nothing that could lead out of it, or be it.)
      if (
        !parts.length ||
        parts.some((part) => !part.trim() || part === "." || part === ".." || /[.\s]$/.test(part) || part.includes(":"))
      )
        continue;
      const path = PathUtils.join(within, ...parts);
      if (!inside(path)) continue;
      for (const file of [path, `${path}.part`]) {
        const info = await IOUtils.stat(file).catch(/** @returns {null} */ () => null);
        if (info?.type === "regular") files.push(file);
      }
      for (let folder = PathUtils.parent(path); folder && inside(folder); folder = PathUtils.parent(folder))
        folders.add(folder);
    }
    // (To the Recycle Bin, as a download's are, all at once: nothing deleted
    // for good on what a record says. Not gone there: nothing more's done.)
    if (
      files.length &&
      !lazy.Native.recycle(files, /** @type {Window} */ (Services.wm.getMostRecentWindow("navigator:browser")))
    )
      throw new Error("not put in the Recycle Bin");
    // (Deepest first; one with anything left in it isn't removed.)
    for (const folder of [...folders].sort((a, b) => b.length - a.length)) await IOUtils.remove(folder).catch(() => {});
  }

  /**
   * Each, as the downloads list shows it (DownloadsList.list), newest first.
   * (Failed: the service stopped, or the files can't be written (Transmission's
   * error 3). A tracker's warning or error (1, 2) doesn't stop it: in its
   * details.)
   *
   * @returns {ListedDownload[]} each as a download's item is (id, name, state,
   *   progress, received, total, speed...), with `torrent`: { phase, peers,
   *   webseeds, uploaded, upSpeed, eta, problem }
   */
  items() {
    const items = [];
    // (With download only on, one all there isn't seeding: it's done, and let go of at the next look, refreshNow.)
    const only = this.downloadOnly();
    for (const t of this.torrents.values()) {
      const finding = t.metadata_percent_complete < 1;
      const choosing = this.choosing.has(t.hash_string);
      // (A paused one stays paused with the service closed: refresh.)
      const failed = (!this.process && t.status !== 0) || t.error === 3;
      const phase = failed
        ? "failed"
        : choosing
          ? finding
            ? "finding"
            : "choosing"
          : SEEDING_STATUSES.has(t.status)
            ? only
              ? "done"
              : "seeding"
            : t.status === 0
              ? t.percent_done >= 1
                ? "done"
                : "paused"
              : finding
                ? "finding"
                : t.status <= 2
                  ? "checking"
                  : "downloading";
      const single = (t.files ?? []).length === 1;
      const path = PathUtils.join(t.download_dir, ...String(t.name).split(/[\\/]/));
      items.push({
        id: `t:${t.hash_string}`,
        name: shown(t.name),
        state:
          /** @type {Record<string, string>} */ ({
            failed: "interrupted",
            seeding: "completed",
            done: "completed",
            paused: "paused",
            choosing: "paused",
          })[phase] ?? "progressing",
        dangerous: false,
        risk: null,
        progress: phase === "downloading" || phase === "checking" ? t.percent_done : null,
        received: t.have_valid,
        total: t.size_when_done,
        speed: t.rate_download,
        host: "",
        url: t.magnet_link ?? "",
        icon: t.percent_done >= 1 && single ? lazy.fileIcon(path) : null,
        startedAt: (t.added_date || 0) * 1000,
        // (One still coming, or to be chosen: cancelled, not just taken off the list.)
        removable: ["seeding", "done", "failed"].includes(phase),
        torrent: {
          phase,
          peers: t.peers_connected,
          webseeds: t.webseeds_sending_to_us ?? 0,
          uploaded: t.uploaded_ever,
          upSpeed: t.rate_upload,
          eta: t.eta,
          problem: (!this.process && this.problem) || t.error_string || "",
        },
      });
    }
    for (const f of this.finished()) {
      if (this.torrents.has(f.hash)) continue;
      // (As checkGone last found.)
      const gone = this.gone.get(f.hash) ?? false;
      items.push({
        id: `t:${f.hash}`,
        name: shown(f.name),
        state: gone ? "gone" : "completed",
        dangerous: false,
        risk: null,
        progress: null,
        received: f.size,
        total: f.size,
        speed: 0,
        host: "",
        url: f.magnet,
        icon: !gone && f.single ? lazy.fileIcon(f.path) : null,
        startedAt: f.addedAt || f.doneAt,
        removable: true,
        torrent: { phase: "done", peers: 0, webseeds: 0, uploaded: f.uploaded, upSpeed: 0, eta: -1, problem: "" },
      });
    }
    return items.sort((a, b) => b.startedAt - a.startedAt);
  }

  /**
   * What the user chose for torrent `id` ("t:" and its hash): as for a
   * download (DownloadsList.act), and pause, resume, stop seeding.
   *
   * @param {string} type "choose", "pause", "resume", "retry", "stop-seeding",
   *   "cancel", "remove", "delete", "open", "show" or "copy"
   * @param {string} id
   * @returns {Promise<*>} nothing meant for the caller
   */
  async act(type, id) {
    const hash = String(id).replace(/^t:/, "");
    let t = this.torrents.get(hash);
    const f = t ? null : this.finished().find((x) => x.hash === hash);
    if (!t && !f) return undefined;
    // (Taken off the list while the service is stopped: not started for it,
    // and let go of by it once it's started again.)
    if (t && !this.process && !this.starting && type === "remove") {
      this.torrents.delete(hash);
      this.dropped.add(hash);
      if (this.choosing.delete(hash)) this.keepChoosing();
      this.changed();
      return undefined;
    }
    // (The service stopped by itself: started again, and asked then.)
    if (t && !this.process && !["open", "show", "copy"].includes(type)) {
      await this.startToUse().catch((error) => console.error("Mosaic Browser: torrents", error));
      t = this.process && this.torrents.get(hash);
      if (!t) return undefined;
    }
    const path = t ? PathUtils.join(t.download_dir, ...String(t.name).split(/[\\/]/)) : f.path;
    const file = () => new lazy.FileUtils.File(path);
    switch (type) {
      case "choose":
        if (t && this.choosing.get(hash)?.asked) await this.askToChoose(hash);
        return undefined;
      case "pause":
        if (t) await this.rpc("torrent_stop", { ids: [t.id] });
        break;
      case "resume":
      case "retry":
        // (One whose files are still to be chosen: asked, not started with
        // all of them.)
        if (t && this.choosing.has(hash) && t.metadata_percent_complete >= 1) {
          if (this.choosing.get(hash).asked) await this.askToChoose(hash);
          return undefined;
        }
        if (t) await this.rpc("torrent_start", { ids: [t.id] });
        break;
      case "stop-seeding":
        if (t && t.percent_done >= 1) {
          await this.rpc("torrent_stop", { ids: [t.id] });
          await this.finish({ ...t, uploaded_ever: t.uploaded_ever });
        }
        break;
      case "cancel":
        // (Not finished: what came of it goes too.)
        this.choosing.delete(hash);
        this.keepChoosing();
        if (t && t.percent_done < 1) await this.rpc("torrent_remove", { ids: [t.id], delete_local_data: true });
        break;
      case "remove":
        // (Not one still coming: that's cancelled, its partial files with it.)
        if (t && !this.items().find((x) => x.id === `t:${hash}`)?.removable) return undefined;
        if (t) await this.rpc("torrent_remove", { ids: [t.id], delete_local_data: false });
        else this.forget(hash);
        break;
      case "delete":
        if (t) await this.rpc("torrent_remove", { ids: [t.id], delete_local_data: true });
        else {
          // (Its files that couldn't go to the Recycle Bin: left, and on the list.)
          const deleted = await this.deleteFinished(f).then(
            () => true,
            (error) => console.error("Mosaic Browser: deleting a torrent's files", error),
          );
          if (deleted) this.forget(hash);
        }
        break;
      case "open":
        // (One that can run code, as DownloadsList holds back, or several
        // files: shown in their folder.)
        if (file().exists()) {
          if (file().isDirectory() || lazy.runsCode(path)) file().reveal();
          else file().launch();
        }
        break;
      case "show":
        if (file().exists()) file().reveal();
        break;
      case "copy":
        if (t?.magnet_link || f?.magnet)
          Cc["@mozilla.org/widget/clipboardhelper;1"]
            .getService(Ci.nsIClipboardHelper)
            .copyString(t?.magnet_link || f.magnet);
        break;
    }
    if (t) await this.refresh();
    else this.changed();
    return undefined;
  }

  /**
   * Those whose files are still to be chosen, kept in our store (CHOOSING) as
   * they are now.
   */
  keepChoosing() {
    store().setSetting(CHOOSING, Object.fromEntries(this.choosing));
  }

  /**
   * Torrent `hash`, done with, taken off the list (its files left as they are),
   * and the listeners told.
   *
   * @param {string} hash
   */
  forget(hash) {
    store().setSetting(
      FINISHED,
      this.finished().filter((f) => f.hash !== hash),
    );
    this.changed();
  }

  /**
   * Those done with taken off the list (their files kept): the downloads
   * page's "Clear".
   */
  clearFinished() {
    store().setSetting(FINISHED, []);
    this.changed();
  }

  /**
   * `listener()` is called whenever what's listed of torrents changes.
   *
   * @param {() => void} listener
   */
  onChanged(listener) {
    this.listeners.add(listener);
  }

  /** Every listener (onChanged) told. One that throws doesn't stop the rest. */
  changed() {
    for (const listener of this.listeners) {
      try {
        listener();
      } catch (error) {
        console.error("Mosaic Browser: torrents", error);
      }
    }
  }
}

/** @type {TorrentsImpl|null} */
let instance = null;

/** What the rest of the browser reaches torrents by: its one instance. */
export const Torrents = {
  /**
   * The one TorrentsImpl, made as it's first asked for.
   *
   * @type {TorrentsImpl}
   */
  get instance() {
    instance ??= new TorrentsImpl();
    return instance;
  },
};
