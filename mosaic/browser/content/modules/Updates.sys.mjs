// @ts-check
/**
 * @file
 * Updates: a newer Mosaic Browser, from the project's releases on GitHub
 * (its repository's: REPO). There's
 * no update server, and Firefox's own updater isn't built
 * (build/mozconfig.common): once a day, as it starts (unless that's turned
 * off in the settings page's About: a newer one told of in a popup, or by
 * the toolbar's update button alone if it's only a hotfix), and
 * when asked from there, the latest release is looked up (GitHub's API, anonymously:
 * nothing sent but the request) and one newer than this copy is offered
 * there. "Download" fetches its installer into the profile (updates/) and
 * checks it against the SHA-256 the release carries (its SHA256SUMS,
 * written beside the installer by `npm run package`): only one that checks
 * out can be installed. "Install and restart" quits the browser and, once
 * that's certain, runs it; the installer (ours: src/mosaic/installer,
 * told --update) puts the new one over this one at once, its progress
 * showing, and starts it. A copy run
 * from where it was built (firefox.exe, or mosaic.exe in the build
 * folder) checks nothing: installing is for an installed copy.
 *
 * On Linux the browser's a package, which the system's package manager installs
 * and only an administrator may: a newer version is looked up, checked and told
 * of all the same, if the release has a package for Linux (byPackage), but it's
 * the user's to download and install.
 *
 * What the check is good for: a download that didn't arrive whole, or isn't
 * the file the release lists; and a release made by someone
 * who got into the project's GitHub account. Its SHA256SUMS must be signed
 * (SHA256SUMS.sig, Ed25519, `npm run sign` in the build folder) by one of
 * SIGNERS, keys whose private halves never leave the project's computer
 * (and are kept under a passphrase there): one unsigned, or signed by
 * another key, isn't offered. What's signed says the release's version
 * ("version 1.0", its first line), which must be its tag's: an old signed
 * release can't be put out again as a newer one. (The installer and the
 * program themselves aren't code-signed yet: Windows' SmartScreen.)
 *
 * Versions: Mosaic Browser's own (mosaic.version,
 * branding/pref/firefox-branding.js), "0.1b", the release tagged v0.1b.
 * Numbers, then perhaps letters and a number (a beta: b, b2, rc...), which
 * come before the same numbers without: 0.1b < 0.1b2 < 0.1rc < 0.1 < 0.2b.
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Settings: typeof import("chrome://mosaic/content/modules/Settings.sys.mjs").Settings,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   Profiles: typeof import("chrome://mosaic/content/modules/Profiles.sys.mjs").Profiles,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   Store: typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store,
 *   DownloadsList: typeof import("chrome://mosaic/content/modules/DownloadsList.sys.mjs").DownloadsList,
 *   FileUtils: *,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Settings: "chrome://mosaic/content/modules/Settings.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  Profiles: "chrome://mosaic/content/modules/Profiles.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Store: "chrome://mosaic/content/modules/Store.sys.mjs",
  DownloadsList: "chrome://mosaic/content/modules/DownloadsList.sys.mjs",
  FileUtils: "resource://gre/modules/FileUtils.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

// (The project's one repository, public: its code, its documentation and its
// releases, each with its installer, its checksums and their signature.
// GitHub's API, asked without signing in as this asks, shows a public
// repository's releases.)
const REPO = "Mosaic-Browser/mosaic-browser";
const INSTALLER = /^[\w.-]+\.win64\.installer\.exe$/i; // the release's installer, among its files (a plain name: it's saved under it)
const PACKAGE = /^mosaic-browser-[\w.-]+-x86_64\.pkg\.tar\.zst$/; // its package for Arch Linux and what's made from it (mosaic/installer/linux)
const SUMS = "SHA256SUMS"; // and its checksums
const SIGNATURE = "SHA256SUMS.sig"; // and their signature (base64 of Ed25519's 64 bytes)
const FIRST_CHECK_AFTER = 30 * 1000; // ms after starting
const CHECK_TIMEOUT = 20 * 1000; // ms
// Bytes a release's description (GitHub's), its SHA256SUMS and their
// signature may be, at most (readText), and its installer (download).
const MOST_RELEASE = 4 * 1024 * 1024;
const MOST_SUMS = 64 * 1024;
const MOST_SIGNATURE = 4 * 1024;
const MOST_INSTALLER = 1024 * 1024 * 1024;
const DOWNLOAD_TIMEOUT = 20 * 60 * 1000; // ms, the whole download
const RETRY_AFTER = 60 * 60 * 1000; // ms after a check that couldn't be made
const INSTALL_WAIT = 2 * 60 * 1000; // ms the browser may take to close (asked first) for the installer to run
const CHECKED_AT = "updateCheckedAt"; // (our state: when the releases were last looked up)
const SKIPPED = "updateSkipped"; // (our state: the version the popup was last told to skip)
const CHECK_ON_LAUNCH = "mosaic.update.checkOnLaunch"; // (Settings > About: checked on every launch, a newer version told of in a popup)
const CHANGELOG_KEPT = 30 * 60 * 1000; // ms the releases' notes are kept, once looked up
const NOTES_MAX = 20000; // characters of a release's notes kept

/**
 * The browser's store (Store.instance), where when the releases were last
 * looked up is kept.
 *
 * @returns {typeof import("chrome://mosaic/content/modules/Store.sys.mjs").Store.instance}
 */
const store = () => lazy.Store.instance;

/**
 * Bytes from base64 (standard, padded or not).
 *
 * @param {string} text
 * @returns {Uint8Array<ArrayBuffer>} throws if it isn't base64
 */
function fromBase64(text) {
  const url = String(text ?? "")
    .trim()
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return new Uint8Array(ChromeUtils.base64URLDecode(url, { padding: "reject" }));
}

/**
 * "0.1b2" (or a tag, "v0.1b2") -> { numbers: [0, 1], letters: "b", number: 2 }
 * ("0.1": letters ""); null for anything else.
 *
 * @param {string} text
 * @returns {{ numbers: number[], letters: string, number: number }|null}
 */
function parseVersion(text) {
  const found = /^v?(\d+(?:\.\d+)*)(?:([a-z]+)(\d*))?$/i.exec(String(text ?? "").trim());
  return found
    ? {
        numbers: found[1].split(".").map(Number),
        letters: (found[2] ?? "").toLowerCase(),
        number: Number(found[3]) || 0,
      }
    : null;
}

/**
 * A release, as it's read (Updates.read): its installer (`size`: bytes; 0
 * if not known), its SHA256SUMS' address and its signature's, and its
 * installer's checksum, once that's found signed (else `unsigned`).
 *
 * @typedef {{ version: string, page: string, installer: { name: string, url:
 *   string, size: number }|null, sums: string|null, signature: string|null,
 *   sha256: string|null, unsigned?: boolean }} Release
 */
/**
 * What the settings page shows of the updater (Updates.state).
 *
 * @typedef {{ state: string, checkedAt?: number, version?: string|null,
 *   size?: number, progress?: number, why?: string, release?: Release|null,
 *   path?: string|null, byPackage?: boolean }} UpdateState
 */

/**
 * The updater, one for the whole browser: where releases are looked up and who
 * must have signed them, the state the settings page shows, and what checks for
 * a newer version, downloads it and installs it.
 */
export const Updates = {
  LATEST: `https://api.github.com/repos/${REPO}/releases/latest`, // (the smoke test points it at its own)
  // Every release, with its notes: the About section's changelog. (The
  // smoke test points it at its own.)
  CHANGELOG: `https://api.github.com/repos/${REPO}/releases?per_page=100`,
  changelogKept: /** @type {{ at: number, list: *[] }|null} */ (null), // the changelog as last looked up
  // The keys a release's SHA256SUMS must be signed by (raw Ed25519 public
  // keys, base64): the one releases are signed with, and a spare kept
  // offline, for when that one's lost or leaked (npm run signing-keys, in
  // the build folder, wrote them here; BUILDING.md: Signing keys). (The smoke test
  // puts its own.)
  SIGNERS: ["MtyQylRs5aEejAIF+1/GtGhwhqswcc7CJNzAIIE2DK8=", "DBqbdZF/2ROMIrqjKWexieYhYbO6vUWjmodUcfZxCeo="],
  RELEASES: `https://github.com/${REPO}/releases`,
  // Where a release's files may come from: the web over https, and nowhere
  // else. (The smoke test puts its own here, for its own release on this
  // computer: nothing a pref or a file can change.)
  FROM: /^https:\/\//,
  // The latest release's files, and every release's, as plain downloads:
  // not counted against GitHub's API's 60 an hour for an address
  // (latestFromDownloads). (The smoke test points them at its own.)
  LATEST_DOWNLOADS: `https://github.com/${REPO}/releases/latest/download/`,
  DOWNLOADS: `https://github.com/${REPO}/releases/download/`,
  // What the settings page shows: { state, version, size, progress,
  // checkedAt, why, release, path }. `state`: 'unsupported' (why: 'source',
  // 'platform'), 'idle', 'checking', 'latest', 'available', 'downloading',
  // 'ready', 'error' (why: 'offline', 'unsigned', 'unverified', 'download').
  state: /** @type {UpdateState} */ ({ state: "idle", checkedAt: 0 }),
  timer: /** @type {number|null} */ (null),
  offered: false, // (a newer version told of in a popup, this launch: offer)

  /**
   * This copy's: Mosaic Browser's version, as it was built (the default,
   * not a value a program could set in the profile, so a release withheld
   * since could pass for one this copy has).
   *
   * @returns {string} "1.0.1", say; "0" if it isn't set
   */
  version() {
    return Services.prefs.getDefaultBranch("").getStringPref("mosaic.version", "0");
  },

  /**
   * `response`'s body as text, read as it comes: at most `most` bytes,
   * within `timeout` of starting (the fetch's own ends with its headers).
   *
   * @param {Response} response
   * @param {number} most bytes; more throws
   * @param {number} [timeout=CHECK_TIMEOUT] ms; slower throws
   * @returns {Promise<string>}
   */
  async readText(response, most, timeout = CHECK_TIMEOUT) {
    const reader = response.body?.getReader?.();
    if (!reader) return String(await response.text()).slice(0, most);
    let late = false;
    const timer = lazy.setTimeout(() => {
      late = true;
      reader.cancel().catch(() => {});
    }, timeout);
    const decoder = new TextDecoder();
    const parts = [];
    let size = 0;
    try {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > most) {
          reader.cancel().catch(() => {});
          throw new Error(`more than ${most} bytes`);
        }
        parts.push(decoder.decode(value, { stream: true }));
      }
    } finally {
      lazy.clearTimeout(timer);
    }
    if (late) throw new Error("too slow");
    parts.push(decoder.decode());
    return parts.join("");
  },

  /**
   * Negative, zero or positive as `a` is older than, the same as, or newer
   * than `b` ("0.1b"); the same, if either can't be read.
   *
   * @param {string} a
   * @param {string} b
   * @returns {number}
   */
  compareVersions(a, b) {
    const x = parseVersion(a);
    const y = parseVersion(b);
    if (!x || !y) return 0;
    for (let i = 0; i < Math.max(x.numbers.length, y.numbers.length); i++) {
      const difference = (x.numbers[i] ?? 0) - (y.numbers[i] ?? 0);
      if (difference) return difference;
    }
    // (The same numbers: one with letters, a beta, before one without.)
    if (x.letters !== y.letters) {
      if (!x.letters) return 1;
      if (!y.letters) return -1;
      return x.letters < y.letters ? -1 : 1;
    }
    return x.number - y.number;
  },

  /**
   * Whether this copy can install another: Windows, and installed (the
   * package's mosaic.exe), not run from where
   * it was built (the build folder's src\obj-<name>\dist\bin, whose program
   * npm run run starts too: it checks nothing).
   *
   * @returns {boolean}
   */
  installable() {
    try {
      const exe = Services.dirsvc.get("XREExeF", Ci.nsIFile);
      const inBuildFolder = /[\\/]dist[\\/]bin$/i.test(exe.parent.path);
      return Services.appinfo.OS === "WINNT" && /^mosaic\.exe$/i.test(exe.leafName) && !inBuildFolder;
    } catch {
      return false;
    }
  },

  /**
   * Whether this copy is a package of Linux's, installed: started by its
   * command (mosaic/installer/linux), not from where it was built.
   *
   * @returns {boolean}
   */
  byPackage() {
    try {
      const { parent } = Services.dirsvc.get("XREExeF", Ci.nsIFile);
      const started = Services.env.get("MOZ_APP_LAUNCHER") !== "";
      return Services.appinfo.OS === "Linux" && started && !/\/dist\/bin$/.test(parent.path);
    } catch {
      return false;
    }
  },

  /**
   * The kind of file a release has for this copy.
   *
   * @returns {RegExp} its name's
   */
  wants() {
    return this.byPackage() ? PACKAGE : INSTALLER;
  },

  /**
   * As the browser starts: the first check soon, or when the last one's a
   * day old, then daily. (Checked on every launch, if that's chosen: the
   * first check soon whatever, and it's the one that tells, checkOnLaunch;
   * the daily ones count from it.)
   */
  init() {
    const byPackage = this.byPackage();
    if (!this.installable() && !byPackage) {
      this.state = { state: "unsupported", why: Services.appinfo.OS === "WINNT" ? "source" : "platform" };
      return;
    }
    this.state = { state: "idle", checkedAt: Number(store().getState(CHECKED_AT, 0)) || 0, byPackage };
    const onLaunch = Services.prefs.getBoolPref(CHECK_ON_LAUNCH, true);
    this.schedule(onLaunch ? FIRST_CHECK_AFTER : this.due(), { onLaunch });
    // (An installer downloaded before, installed or not, goes: a session
    // never installs one it didn't download. Not at once: the installer that
    // started this copy may still be finishing.)
    lazy.setTimeout(() => {
      if (this.state.path || ["downloading", "ready"].includes(this.state.state)) return;
      IOUtils.remove(PathUtils.join(PathUtils.profileDir, "updates"), { recursive: true, ignoreAbsent: true }).catch(
        () => {},
      );
    }, FIRST_CHECK_AFTER);
  },

  /**
   * The time between daily checks: Firefox's app.update.interval (seconds; a
   * day unless changed), an hour at least.
   *
   * @returns {number} ms
   */
  interval() {
    return Math.max(60 * 60, Services.prefs.getIntPref("app.update.interval", 86400)) * 1000;
  },

  /**
   * When the next daily check falls (not before FIRST_CHECK_AFTER).
   *
   * @returns {number} ms from now
   */
  due() {
    return Math.max(FIRST_CHECK_AFTER, this.state.checkedAt + this.interval() - Date.now());
  },

  /**
   * The next check, `after` ms from now (in place of one waiting), and from it
   * the one after: a day on, or RETRY_AFTER if the look-up couldn't be made.
   * `onLaunch`: it's the check as the browser starts (checkOnLaunch), which
   * tells of a newer version.
   *
   * @param {number} after ms
   * @param {object} [options={}]
   * @param {boolean} [options.onLaunch=false]
   */
  schedule(after, { onLaunch = false } = {}) {
    lazy.clearTimeout(this.timer);
    this.timer = lazy.setTimeout(async () => {
      const made = onLaunch ? await this.checkOnLaunch() : await this.check();
      // (Turned off since the browser started: the daily check as it falls.)
      if (made === null) return this.schedule(this.due());
      return this.schedule(made ? this.interval() : RETRY_AFTER);
    }, after);
  },

  /**
   * The check as the browser starts, if that's chosen (CHECK_ON_LAUNCH): a
   * newer version found is told of (offer). True if the look-up could be
   * made; null if it's not chosen (nothing looked up).
   *
   * @returns {Promise<boolean|null>}
   */
  async checkOnLaunch() {
    if (!Services.prefs.getBoolPref(CHECK_ON_LAUNCH, true)) return null;
    const made = await this.check();
    if (made) this.offer().catch((error) => console.error("Mosaic Browser: telling of an update", error));
    return made;
  },

  /**
   * The newer version found, if it's only a hotfix: of this copy's version, or
   * of the one skipped (the same first two numbers: 1.1 and 1.1.2). The
   * toolbar's update button tells of it (window/shell/state.mjs), not the
   * popup (offer).
   *
   * @returns {string|null}
   */
  hotfix() {
    const version = this.state.release?.version;
    if (!version) return null;
    const skipped = store().getState(SKIPPED);
    if (version === skipped) return null;
    const series = (/** @type {string} */ v) => parseVersion(v)?.numbers.concat(0).slice(0, 2).join(".");
    return [this.version(), skipped].some((v) => series(v) === series(version)) ? version : null;
  },

  /**
   * A newer version told of in a small popup, in the window in front (not a
   * private or sandbox one), once a launch: "Go to the update" opens
   * Settings at About, where it's offered. Not a hotfix, nor one skipped: with
   * "Skip this version" ticked, it isn't told of again.
   */
  async offer() {
    const { state, version } = this.state;
    if (this.offered || !["available", "downloading", "ready"].includes(state)) return;
    if (this.hotfix() || version === store().getState(SKIPPED)) return;
    const shell = lazy.Mosaic.frontShell();
    if (!shell?.ask || shell.private || shell.kind) return;
    this.offered = true;
    const answer = await shell.ask(
      {
        title: lazy.L10n.t("settings-update-offer-title", { version }),
        text: lazy.L10n.t(this.byPackage() ? "settings-update-unsupported-about" : "settings-update-offer-text"),
        checkbox: lazy.L10n.t("settings-update-offer-skip"),
        buttons: [
          { id: "go", label: lazy.L10n.t("settings-update-offer-go"), primary: true },
          { id: "not-now", label: lazy.L10n.t("settings-update-offer-not-now") },
        ],
      },
      "update-available",
    );
    if (answer?.quiet) store().setState(SKIPPED, version);
    if (answer?.choice === "go" && !shell.window.closed) shell.openSettingsPage("about");
  },

  /**
   * Its state changed by `changes`, and the settings page told
   * (Settings.notify); the windows too, if their update button changes.
   *
   * @param {Partial<UpdateState>} changes the state's fields that change
   */
  set(changes) {
    const was = this.hotfix();
    this.state = { ...this.state, ...changes };
    lazy.Settings.notify();
    if (this.hotfix() !== was) lazy.Mosaic.forEachShell((shell) => shell.sendStateSoon());
  },

  /**
   * The latest release looked up, and offered if it's newer than this copy.
   * True if the look-up could be made.
   *
   * @returns {Promise<boolean>} true too if a check or a download is under way
   *   already (nothing looked up)
   */
  async check() {
    if (["checking", "downloading"].includes(this.state.state)) return true;
    const kept = {
      state: this.state.state,
      checkedAt: this.state.checkedAt,
      release: this.state.release ?? null,
      path: this.state.path ?? null,
    };
    this.set({ state: "checking" });
    try {
      const release = await this.latest();
      const checkedAt = Date.now();
      store().setState(CHECKED_AT, checkedAt);
      // (Downloaded and checked already, this session: still ready.)
      if (
        release &&
        kept.path &&
        kept.release?.version === release.version &&
        this.compareVersions(release.version, this.version()) > 0 &&
        (await IOUtils.exists(kept.path))
      ) {
        this.set({ state: "ready", checkedAt, version: release.version, release: kept.release, path: kept.path });
        return true;
      }
      // (One downloaded for a release since superseded, or withdrawn: gone.)
      if (kept.path) await IOUtils.remove(kept.path, { ignoreAbsent: true }).catch(() => {});
      // (A release for Windows alone is none for Linux.)
      const notForUs = this.byPackage() && !release?.installer;
      if (!release || notForUs || this.compareVersions(release.version, this.version()) <= 0) {
        this.set({ state: "latest", checkedAt, version: null, size: 0, release: null, path: null });
        return true;
      }
      // (Not offered, nor pointed to, unless its installer's checksum is in
      // a SHA256SUMS signed for its own version: one without, or without
      // an installer of ours, is as one not signed.)
      if (release.unsigned || !release.installer || !release.sha256) {
        this.set({ state: "error", why: "unsigned", checkedAt, version: release.version, release: null, path: null });
        return true;
      }
      this.set({
        state: "available",
        checkedAt,
        version: release.version,
        size: Math.round(release.installer.size / 1e6),
        release,
        path: null,
      });
      return true;
    } catch (error) {
      console.warn("Mosaic Browser: checking for updates", error);
      // (One downloaded and checked stays ready to install: it needn't be
      // looked up again for that.)
      const ready = kept.state === "ready" && kept.path && (await IOUtils.exists(kept.path).catch(() => false));
      this.set({
        state: ready ? "ready" : "error",
        why: "offline",
        checkedAt: kept.checkedAt,
        release: kept.release,
        path: kept.path,
      });
      return false;
    }
  },

  /**
   * Every release's notes, newest first, as GitHub has them (looked up
   * only as the About section's shown, then kept a while: CHANGELOG_KEPT;
   * `fresh`: looked up again): [{ version, date (ms), page (its page on
   * GitHub), notes (Markdown: the page draws it, as text), current (this
   * copy's) }]. Not drafts or pre-releases. Throws where GitHub can't be
   * reached, or doesn't answer as it should.
   *
   * @param {object} [options={}]
   * @param {boolean} [options.fresh=false]
   * @returns {Promise<ChangelogRelease[]>}
   */
  async changelog({ fresh = false } = {}) {
    const kept = this.changelogKept;
    if (!fresh && kept && Date.now() - kept.at < CHANGELOG_KEPT) return kept.list;
    const response = await this.fetch(this.CHANGELOG, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const json = JSON.parse(await this.readText(response, 4 * MOST_RELEASE));
    if (!Array.isArray(json)) throw new Error("GitHub's answer isn't a list of releases");
    const mine = this.version();
    const ours = `https://github.com/${REPO}/releases/`;
    const list = json
      .filter((r) => r && !r.draft && !r.prerelease && parseVersion(r.tag_name))
      .map((r) => {
        const version = String(r.tag_name).trim().replace(/^v/, "");
        return {
          version,
          date: Date.parse(r.published_at) || null,
          page: typeof r.html_url === "string" && r.html_url.startsWith(ours) ? r.html_url : this.RELEASES,
          notes: typeof r.body === "string" ? r.body.slice(0, NOTES_MAX) : "",
          current: this.compareVersions(version, mine) === 0,
        };
      })
      .sort((a, b) => this.compareVersions(b.version, a.version));
    this.changelogKept = { at: Date.now(), list };
    return list;
  },

  /**
   * A fetch from the browser itself: no cookies, no cache shared with pages,
   * given up after `timeout` ms.
   *
   * @param {string} url
   * @param {object} [options={}]
   * @param {Record<string, string>} [options.headers={}]
   * @param {number} [options.timeout=CHECK_TIMEOUT] ms, till its headers have
   *   come
   * @returns {Promise<Response>}
   */
  async fetch(url, { headers = {}, timeout = CHECK_TIMEOUT } = {}) {
    const controller = new AbortController();
    const timer = lazy.setTimeout(() => controller.abort(), timeout);
    try {
      return await fetch(url, {
        headers,
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
    } finally {
      lazy.clearTimeout(timer);
    }
  },

  /**
   * The latest release, as GitHub tells it (read); null if there's none yet.
   *
   * @returns {Promise<Release|null>} what read gives, its sha256 filled in if
   *   its SHA256SUMS is signed for its version, or else unsigned: true
   */
  async latest() {
    const response = await this.fetch(this.LATEST, { headers: { Accept: "application/vnd.github+json" } });
    if (response.status === 404) return null;
    // (GitHub's API's allowance for this address used up, behind a shared
    // VPN say: the release found from its signed SHA256SUMS instead.)
    if (response.status === 403 || response.status === 429) return this.latestFromDownloads();
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    const release = this.read(JSON.parse(await this.readText(response, MOST_RELEASE)));
    if (release?.sums && release.installer) {
      const [sums, signature] = await Promise.all([
        this.fetch(release.sums),
        release.signature ? this.fetch(release.signature) : null,
      ]);
      // (A file the release has that didn't come, GitHub busy say: tried
      // again as for no answer at all, not taken as unsigned.)
      if (!sums.ok || (signature && !signature.ok))
        throw new Error(`a release file answered ${sums.ok ? signature.status : sums.status}`);
      const text = await this.readText(sums, MOST_SUMS);
      // (Its checksum taken only from what's signed, for its own version: one
      // that says none isn't taken for any.)
      const said = this.signedVersion(text);
      if (
        signature &&
        said &&
        (await this.signed(text, await this.readText(signature, MOST_SIGNATURE))) &&
        this.compareVersions(said, release.version) === 0 &&
        parseVersion(said)
      ) {
        release.sha256 = this.sumFor(text, release.installer.name);
      } else {
        release.unsigned = true;
      }
    }
    return release;
  },

  /**
   * The latest release, from its SHA256SUMS and its signature alone (plain
   * downloads, not GitHub's API): its version and installer's name as the
   * signed file says them, the installer's address made from ours (never
   * one the file gives). Null if there's none; one not signed, as such.
   *
   * @returns {Promise<Release|null>} as read gives it (installer.size: 0; sums
   *   and signature: null), with sha256, or unsigned: true
   */
  async latestFromDownloads() {
    const [sums, signature] = await Promise.all([
      this.fetch(this.LATEST_DOWNLOADS + SUMS),
      this.fetch(this.LATEST_DOWNLOADS + SIGNATURE),
    ]);
    if (sums.status === 404) return null;
    if (!sums.ok || !signature.ok)
      throw new Error(`a release file answered ${sums.ok ? signature.status : sums.status}`);
    const text = await this.readText(sums, MOST_SUMS);
    const version = this.signedVersion(text);
    if (!version) return null;
    /** @type {Release} */
    const release = {
      version,
      page: `${this.RELEASES}/tag/v${version}`,
      installer: null,
      sums: null,
      signature: null,
      sha256: null,
    };
    if (!(await this.signed(text, await this.readText(signature, MOST_SIGNATURE))))
      return { ...release, unsigned: true };
    const name = String(text)
      .split(/\r?\n/)
      .map((line) => /^[0-9a-f]{64}\s+\*?(.+?)\s*$/i.exec(line)?.[1])
      .find((n) => n && this.wants().test(n));
    if (!name) return release;
    release.installer = {
      name,
      url: `${this.DOWNLOADS}v${encodeURIComponent(version)}/${encodeURIComponent(name)}`,
      size: 0,
    };
    release.sha256 = this.sumFor(text, name);
    return release;
  },

  /**
   * Whether `text` (a SHA256SUMS file's) is signed by one of SIGNERS with
   * `signature` (base64).
   *
   * @param {string} text
   * @param {string} signature
   * @returns {Promise<boolean>}
   */
  async signed(text, signature) {
    let bytes;
    try {
      bytes = fromBase64(signature);
    } catch {
      return false;
    }
    if (bytes.length !== 64) return false;
    const data = new TextEncoder().encode(text);
    for (const signer of this.SIGNERS) {
      try {
        const key = await crypto.subtle.importKey("raw", fromBase64(signer), { name: "Ed25519" }, false, ["verify"]);
        if (await crypto.subtle.verify({ name: "Ed25519" }, key, bytes, data)) return true;
      } catch (error) {
        console.error("Mosaic Browser: a release's signature", error);
      }
    }
    return false;
  },

  /**
   * The version a SHA256SUMS file says it's for ("version 1.0"); null if none.
   *
   * @param {string} text
   * @returns {string|null}
   */
  signedVersion(text) {
    const found = /^version\s+(\S+)\s*$/m.exec(String(text ?? ""));
    return found && parseVersion(found[1]) ? found[1] : null;
  },

  /**
   * A release as GitHub's API gives it, read: { version, page, installer:
   * { name, url, size } | null, sums (its SHA256SUMS' address) | null,
   * signature (SHA256SUMS.sig's) | null, sha256: null (sumFor, once it's
   * found signed) }. Null for a draft or a pre-release, or one whose
   * tag isn't a version of ours.
   *
   * @param {*} json GitHub's answer, parsed
   * @returns {Release|null}
   */
  read(json) {
    if (!json || json.draft || json.prerelease || !parseVersion(json.tag_name)) return null;
    /** @type {*[]} */
    const assets = Array.isArray(json.assets) ? json.assets : [];
    const from = (/** @type {*} */ asset) =>
      typeof asset?.browser_download_url === "string" && this.FROM.test(asset.browser_download_url)
        ? asset.browser_download_url
        : null;
    const installer = assets.find((a) => this.wants().test(String(a?.name ?? "")) && from(a));
    const sums = assets.find((a) => a?.name === SUMS && from(a));
    const signature = assets.find((a) => a?.name === SIGNATURE && from(a));
    return {
      version: String(json.tag_name).trim().replace(/^v/, ""),
      page: typeof json.html_url === "string" && /^https:\/\//.test(json.html_url) ? json.html_url : this.RELEASES,
      installer: installer
        ? { name: String(installer.name), url: from(installer), size: Number(installer.size) || 0 }
        : null,
      sums: sums ? from(sums) : null,
      signature: signature ? from(signature) : null,
      sha256: null,
    };
  },

  /**
   * The SHA-256 a SHA256SUMS file ("<hex>  <name>" lines) gives for `name`,
   * in lower case; null if it has none.
   *
   * @param {string} text
   * @param {string} name a file's name, as the line has it
   * @returns {string|null}
   */
  sumFor(text, name) {
    for (const line of String(text ?? "").split(/\r?\n/)) {
      const found = /^([0-9a-f]{64})\s+\*?(.+?)\s*$/i.exec(line);
      if (found && found[2] === name) return found[1].toLowerCase();
    }
    return null;
  },

  /**
   * The offered release's installer, into the profile, checked against the
   * release's checksum: ready to install, or deleted and said so.
   */
  async download() {
    const { release } = this.state;
    if (!["available", "error"].includes(this.state.state) || !release?.installer || !release.sha256) return;
    if (this.byPackage()) return;
    // (In a folder of its own, new, named at random: nothing put beside it
    // beforehand, where it would be run from. What was downloaded before goes.)
    const updates = PathUtils.join(PathUtils.profileDir, "updates");
    const dir = PathUtils.join(updates, Services.uuid.generateUUID().toString().slice(1, 13));
    const path = PathUtils.join(dir, release.installer.name);
    this.set({ state: "downloading", version: release.version, progress: 0, path: null });
    const controller = new AbortController();
    const timer = lazy.setTimeout(() => controller.abort(), DOWNLOAD_TIMEOUT);
    try {
      await IOUtils.remove(updates, { recursive: true, ignoreAbsent: true });
      await IOUtils.makeDirectory(dir, { createAncestors: true });
      const response = await fetch(release.installer.url, {
        credentials: "omit",
        cache: "no-store",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
      if (!response.ok || !response.body) throw new Error(`the installer's download answered ${response.status}`);
      const total = Number(response.headers.get("content-length")) || release.installer.size || 0;
      const reader = response.body.getReader();
      let received = 0;
      let shown = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        await IOUtils.write(path, value, { mode: "appendOrCreate" });
        received += value.byteLength;
        if (received > (release.installer.size || MOST_INSTALLER) || received > MOST_INSTALLER)
          throw new Error("the installer's download is bigger than it should be");
        const progress = total ? Math.min(99, Math.floor((received / total) * 100)) : 0;
        if (progress !== shown) {
          shown = progress;
          this.set({ progress });
        }
      }
      const digest = (await IOUtils.computeHexDigest(path, "sha256")).toLowerCase();
      if (digest !== release.sha256) {
        await IOUtils.remove(path, { ignoreAbsent: true });
        this.set({ state: "error", why: "unverified", progress: 0, path: null });
        return;
      }
      this.set({ state: "ready", progress: 100, path });
    } catch (error) {
      console.warn("Mosaic Browser: downloading an update", error);
      await IOUtils.remove(path, { ignoreAbsent: true }).catch(() => {});
      this.set({ state: "error", why: "download", progress: 0, path: null });
    } finally {
      lazy.clearTimeout(timer);
    }
  },

  /**
   * The downloaded installer run (checked once more, right before), and the
   * browser closed for it.
   */
  async install() {
    const { release, path } = this.state;
    if (this.state.state !== "ready" || !path || !release?.sha256 || !this.installable()) return;
    // (The installer replaces the browser only once every profile's has
    // closed: with another open beside this one, the user's asked to close
    // it first.)
    const others = lazy.Profiles.runningOthers?.() ?? [];
    if (others.length) {
      const names = new Intl.ListFormat(Services.locale.appLocalesAsBCP47, { type: "conjunction" }).format(
        others.map((p) => String(p.name)),
      );
      await lazy.Mosaic.frontShell()?.ask(
        {
          title: lazy.L10n.t("settings-update-profiles-title"),
          text: lazy.L10n.t("settings-update-profiles-text", { names, count: others.length }),
          buttons: [{ id: "ok", label: lazy.L10n.t("settings-update-profiles-ok"), primary: true }],
        },
        "update-profiles",
      );
      return;
    }
    try {
      if ((await IOUtils.computeHexDigest(path, "sha256")).toLowerCase() !== release.sha256)
        throw new Error("the installer changed since it was checked");
      if (!(await this.alone(path))) throw new Error("something put beside the installer");
    } catch (error) {
      console.error("Mosaic Browser: installing an update", error);
      await IOUtils.remove(path, { ignoreAbsent: true }).catch(() => {});
      this.set({ state: "error", why: "unverified", path: null });
      return;
    }
    // (Run once the browser's sure to close, not before: a page's "Leave
    // site?" can keep it open, and the installer would wait for it in vain.
    // Granted, if at all, within this quit: a later one, the user just
    // closing the window, doesn't run it.)
    this.installAskedAt = Date.now();
    if (!this.watchingQuit) {
      this.watchingQuit = true;
      Services.obs.addObserver(() => this.runInstaller(), "quit-application-granted");
      // (Downloads still coming, the user asked first and saying no: not at a later quit either.)
      Services.obs.addObserver(() => (this.installAskedAt = 0), "mosaic-quit-declined");
    }
    Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit);
    // (Not closing: a page's "Leave site?" kept it open. Unless it's only
    // waiting for the answer about downloads still coming, which quits
    // again if it's yes: DownloadsList.sys.mjs, guardQuit.)
    if (!Services.startup.shuttingDown && !lazy.DownloadsList.instance.askingToQuit) this.installAskedAt = 0;
  },

  /**
   * Whether the installer at `path` is alone in its folder, as it was
   * downloaded: anything beside it (a .config, a DLL) could be run with it.
   *
   * @param {string} path
   * @returns {Promise<boolean>}
   */
  async alone(path) {
    const beside = await IOUtils.getChildren(PathUtils.parent(path)).catch(/** @returns {string[]} */ () => []);
    return beside.length === 1 && beside[0] === path;
  },

  /**
   * (As alone and a file's SHA-256, at once: as the browser quits, there's
   * no waiting on a promise.)
   *
   * @param {nsIFile} file the installer
   * @returns {boolean} whether it's there, alone in its folder
   */
  aloneNow(file) {
    const entries = file.parent.directoryEntries;
    let count = 0;
    while (entries.hasMoreElements()) {
      entries.getNext();
      count++;
    }
    return count === 1 && file.exists();
  },

  /**
   * `file`'s SHA-256 (hex, lower case), worked out at once, as aloneNow is: for
   * as the browser quits.
   *
   * @param {nsIFile} file
   * @returns {string}
   */
  sha256Now(file) {
    const stream = Cc["@mozilla.org/network/file-input-stream;1"].createInstance(Ci.nsIFileInputStream);
    stream.init(file, 0x01, 0, 0);
    try {
      const hash = Cc["@mozilla.org/security/hash;1"].createInstance(Ci.nsICryptoHash);
      hash.init(Ci.nsICryptoHash.SHA256);
      hash.updateFromStream(stream, -1);
      return [...hash.finish(false)].map((c) => c.charCodeAt(0).toString(16).padStart(2, "0")).join("");
    } finally {
      stream.close();
    }
  },

  installAskedAt: 0,
  watchingQuit: false,

  /** The installer started, as the browser closes after "Install and restart". */
  runInstaller() {
    const { release, path } = this.state;
    const asked = this.installAskedAt;
    this.installAskedAt = 0;
    if (!asked || Date.now() - asked > INSTALL_WAIT || this.state.state !== "ready" || !path || !release?.sha256)
      return;
    try {
      // (Checked once more, right before it's run, as the browser closes:
      // the same file, alone in its folder. Since install() checked it, a
      // while may have passed waiting for the browser to close.)
      const file = new lazy.FileUtils.File(path);
      if (!this.aloneNow(file) || this.sha256Now(file) !== release.sha256)
        throw new Error("the installer changed before it was run");
      // (--update: over this copy, at once, then started again. Firefox's
      // own installer, in a release from before ours, takes no notice.)
      const installer = Cc["@mozilla.org/process/util;1"].createInstance(Ci.nsIProcess);
      installer.init(file);
      // (--folder: this copy's, to be updated, not another the installer finds.)
      installer.runw(false, ["--update", "--folder", Services.dirsvc.get("XREExeF", Ci.nsIFile).parent.path], 3);
    } catch (error) {
      console.error("Mosaic Browser: installing an update", error);
    }
  },

  /** Back to the start, what was downloaded deleted (the smoke test). */
  async reset() {
    lazy.clearTimeout(this.timer);
    this.timer = null;
    this.offered = false;
    await IOUtils.remove(PathUtils.join(PathUtils.profileDir, "updates"), {
      recursive: true,
      ignoreAbsent: true,
    }).catch(() => {});
    this.state = { state: "idle", checkedAt: 0 };
  },
};
