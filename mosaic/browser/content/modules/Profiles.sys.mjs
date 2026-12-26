// @ts-check
/**
 * @file
 * Profiles: each a folder of its own, everything in it apart from the
 * others' (tabs and sessions, the passwords' vault, history, bookmarks,
 * extensions, settings), each open in windows of its own (a browser of its
 * own, running beside the others'). Underneath they're Firefox's own
 * (SelectableProfileService: an install's profiles kept as a group, in a
 * database every running one shares), shown as ours: a name, and an avatar,
 * the name's first letter on a colour (PALETTE) or a picture.
 *
 * The avatar's kept as Firefox's custom avatar for the profile too, a
 * picture of it drawn by the window (window/profiles.mjs: drawAvatar), so
 * Windows' taskbar badges each window with it once there are two or more
 * (Firefox does that). What it's drawn from (its colour, or a picture) is
 * kept beside the group's database in its META file, with each profile's
 * folders: the uninstaller removes every profile of the group, from that
 * (installer/Uninstall.cs).
 *
 * Offered only where Firefox's are (not in a profile opened by its folder,
 * -profile, which isn't one of an install's: isEnabled).
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   SelectableProfileService: *,
 *   ProfilesDatastoreService: *,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   AsyncShutdown: *,
 *   WinTaskbarJumpList: *,
 *   setTimeout: typeof setTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  SelectableProfileService: "resource:///modules/profiles/SelectableProfileService.sys.mjs",
  ProfilesDatastoreService: "moz-src:///toolkit/profile/ProfilesDatastoreService.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  AsyncShutdown: "resource://gre/modules/AsyncShutdown.sys.mjs",
  WinTaskbarJumpList: "resource:///modules/WindowsJumpLists.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
});

// Links from other apps (Profiles.handleLink): a command line handler of
// ours, run before Firefox's (they're run in the order of their entries'
// names), registered as the browser starts.
const LINK_HANDLER_CID = Components.ID("{e5b0c9a2-6f8d-4d1c-9a5e-3c2b7f1d4a60}");
const LINK_HANDLER_CONTRACT = "@mosaic-browser/profiles-link-clh;1";
const LINK_HANDLER_ENTRY = "k-mosaic-profiles";
const REFRESH_EVERY = 2000; // ms: read again no more often, as a window comes to the front
const SHORTCUT_NAME_MAX = 60; // characters of a profile's name in its Start menu shortcut's
const ASK_RUNNING = "--profiles-updated"; // (what Firefox tells running profiles as they change: harmless, and it fails where none's running)

// The colours an avatar can be, each with white on it.
export const PALETTE = ["#2563eb", "#7c3aed", "#db2777", "#dc2626", "#ea580c", "#16a34a", "#0d9488", "#475569"];
export const MAX_NAME = 40; // characters a profile's name is cut to
const META_VERSION = 1;
const META_SUFFIX = ".mosaic.json"; // beside the group's database (<storeID>.sqlite): its META file
const SOURCE = "mosaic"; // (where a new profile came from, as Firefox notes it)
const JUMP_LIST = "browser.taskbar.lists.enabled";
const WIN = Services.appinfo.OS === "WINNT"; // (Firefox has no jump lists elsewhere: not even their module)
const JUMP_LIST_OFF = "mosaic.profiles.jumpListOff"; // (turned off by us, for a profile not the first: syncJumpList)
const LAST_GROUP = "mosaic.profiles.taskbarGroup"; // its taskbar button, as last read (lastTaskbarGroup)
const NAMED = "mosaic.profiles.named"; // (its install's profile named for the browser: nameInstallProfile)
const TASKBAR_IDS = "Taskbar"; // beside the group's database: each profile's pinnable shortcut's button id, for the installer (syncShortcut)
const JUMP_LIST_RETRY = 15000; // ms: the jump list's tasks tried again after, before Firefox's list has started
const JUMP_LIST_TRIES = 8;
// The jump list's tasks of ours (ownTasks), and their flags (handleTask):
// a private tab; our private window (a window of private tabs, not
// Firefox's private browsing, whose page is Firefox's). Each its flag, its
// title's id, and the window's command it runs.
const TASK_PRIVATE_WINDOW = "mosaic-private-window";
const OUR_TASKS = [
  { flag: "mosaic-private-tab", titleId: "menus-command-new-private-tab", command: "new-private-tab" },
  { flag: TASK_PRIVATE_WINDOW, titleId: "menus-command-new-private-window", command: "new-private-window" },
];
// Those 1.1.3 had for Tor, which the browser no longer has: Windows shows the
// list as it was until the browser has started and made it again, so one can
// still be chosen. The window's command each is nearest to (askInPlaceOfTor).
/** @type {{ flag: string, command: "new-private-tab"|"new-private-window" }[]} */
const TOR_TASKS = [
  { flag: "mosaic-tor-tab", command: "new-private-tab" },
  { flag: "mosaic-tor-window", command: "new-private-window" },
];
const FIREFOX_NAME = /^default(-release|-esr|-nightly|-beta)?(-\d+)?$/; // (the names Firefox gives an install's profile)

const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" });

/**
 * A name as kept: on one line, trimmed, cut to MAX_NAME characters.
 *
 * @param {string|null|undefined} name null or undefined: an empty one
 * @returns {string}
 */
export function cleanName(name) {
  const flat = String(name ?? "")
    .replace(/[\0-\x1f\x7f]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return [...segmenter.segment(flat)]
    .slice(0, MAX_NAME)
    .map((s) => s.segment)
    .join("");
}

/**
 * The first letter of `name` (a whole one, an emoji too), as a capital.
 *
 * @param {string|null|undefined} name
 * @returns {string} "?" if the name is empty
 */
export function initialOf(name) {
  const first = segmenter.segment(cleanName(name))[Symbol.iterator]().next().value?.segment ?? "";
  return first ? first.toLocaleUpperCase() : "?";
}

/**
 * The install's profiles as this browser shows them: what's read of them
 * (`summary`, from state()), the changes to them (a new one, this one renamed
 * or deleted), each one's taskbar button, shortcut and jump list, and links
 * from other apps handed from one to another.
 */
export const Profiles = {
  service: /** @type {*} */ (null), // (a stand-in for Firefox's, for the smoke tests)
  /** @type {ProfilesSummary|null} */
  summary: null, // what's shown (state()), once it's been read
  listeners: new Set(),
  pictures: new Map(), // a picture avatar's file name → its data: URL
  reading: /** @type {Promise<*>|null} */ (null),
  readAt: 0, // when they were last read (refresh)
  jumpListOff: /** @type {boolean|null} */ (null), // (true or false: the jump list to be turned off, or on again, as the browser quits: syncJumpList)
  jumpListWaiting: false,
  jumpListTasksWaiting: false, // (its tasks to be made ours once it's started: syncJumpListTasks)
  jumpListTasksTries: 0,
  deletedId: /** @type {number|undefined} */ (undefined), // (this profile's id once it's being deleted: deleteCurrent)
  metaWritten: /** @type {Promise<*>|null} */ (null), // (the META file's last write, done or still under way: writeMeta waits for it)

  /**
   * Firefox's profile service (SelectableProfileService), or the smoke tests'
   * stand-in for it (`service`). (Anything, to the checker: Firefox's types
   * for it aren't among those it has.)
   *
   * @type {*}
   */
  get sps() {
    return this.service ?? lazy.SelectableProfileService;
  },

  /**
   * The folder Firefox keeps the profile groups' databases in: the META file
   * and the buttons' ids (TASKBAR_IDS) are kept there too.
   *
   * @type {string}
   */
  get groupsDir() {
    return this.service?.groupsDir ?? lazy.ProfilesDatastoreService.constructor.PROFILE_GROUPS_DIR;
  },

  /**
   * As the browser starts: what's shown read, and again as any running
   * profile changes one (Firefox tells every one).
   */
  start() {
    this.startOthersAsOurs();
    Services.obs.addObserver(() => this.refresh(), "sps-profiles-updated");
    this.refresh();
    this.nameInstallProfile();
    this.watchOtherWindows();
    lazy.AsyncShutdown.appShutdownConfirmed.addBlocker("Mosaic: another profile opened by default", () =>
      this.handOverDefault(),
    );
  },

  /**
   * What the program's started with, before `args`, to be Mosaic Browser: on
   * Linux, the file that says so (scripts/build.js: identityAsOurs), which
   * Firefox takes only as its first argument, and forgets once it's running.
   *
   * @param {string[]} args
   * @returns {string[]} `args` themselves elsewhere, or if there's no such file
   */
  programArgs(args) {
    if (Services.appinfo.OS !== "Linux") return args;
    const ini = Services.dirsvc.get("XREExeF", Ci.nsIFile).parent;
    ini.append("browser");
    ini.append("mosaic.ini");
    return ini.exists() ? ["-app", ini.path, ...args] : args;
  },

  /**
   * Another profile, which Firefox starts as its program alone, started as
   * Mosaic Browser too (programArgs): it would be Firefox to the desktop, with
   * its icon, and no link from here would reach it.
   */
  startOthersAsOurs() {
    const sps = lazy.SelectableProfileService;
    const start = sps.execProcess;
    sps.execProcess = (/** @type {string[]} */ args) => start.call(sps, this.programArgs(args));
  },

  /**
   * Firefox's other windows (the Library, say) on this profile's taskbar
   * button too: the browser's own put themselves there (window/profiles.mjs).
   */
  watchOtherWindows() {
    Services.ww.registerNotification((/** @type {*} */ subject, topic) => {
      if (topic !== "domwindowopened") return;
      subject.addEventListener(
        "load",
        () => {
          const group = this.taskbarGroup();
          if (
            !group ||
            this.service ||
            subject.document.documentElement.getAttribute("windowtype") === "navigator:browser"
          )
            return;
          try {
            this.taskbar?.setGroupIdForWindow(subject, group);
          } catch {}
        },
        { once: true },
      );
    });
  },

  /**
   * As this profile quits with another still open, that one's made what
   * opens by default (a link from another app, the install's button), not
   * this one, closed: Firefox makes it the one whose window was last in
   * front. (Not as it's deleted: deleteCurrent chooses.)
   */
  async handOverDefault() {
    const sps = this.sps;
    if (
      this.service ||
      !this.available ||
      !sps.currentProfile ||
      sps.currentProfile.id === this.deletedId ||
      typeof sps.setDefaultProfileForGroup !== "function"
    )
      return;
    try {
      const running = this.runningOthers();
      if (!running.length) return;
      const profile = await sps.getProfile(running[0].id);
      if (profile) await sps.setDefaultProfileForGroup(profile);
    } catch (error) {
      console.error("Mosaic Browser: another profile opened by default", error);
    }
  },

  /**
   * The install's own profile, as Firefox lists it (its about:profiles and
   * profile manager, which another Firefox on this computer shares), named
   * for the browser rather than "default-release", once: so it's never
   * taken for Firefox's own.
   */
  nameInstallProfile() {
    if (this.service || Services.prefs.getBoolPref(NAMED, false)) return;
    try {
      const service = Cc["@mozilla.org/toolkit/profile-service;1"].getService(Ci.nsIToolkitProfileService);
      const profile = service.currentProfile;
      if (!profile || !this.isInstallsOwn()) return;
      if (FIREFOX_NAME.test(profile.name)) {
        const brand = lazy.L10n.t("settings-about-name") || "Mosaic Browser";
        const taken = new Set([...service.profiles].map((p) => p.name));
        let name = brand;
        for (let n = 2; taken.has(name) && n < 100; n++) name = `${brand} ${n}`;
        if (taken.has(name)) return;
        profile.name = name;
        service.asyncFlush().then(
          () => Services.prefs.setBoolPref(NAMED, true),
          (error) => console.error("Mosaic Browser: naming the install's profile", error),
        );
        return;
      }
      Services.prefs.setBoolPref(NAMED, true);
    } catch (error) {
      console.error("Mosaic Browser: naming the install's profile", error);
    }
  },

  /**
   * Whether this is the install's own profile, not one of another
   * install's (the user's Firefox's, say, opened from about:profiles):
   * that one's not ours to make profiles of, or delete.
   *
   * @returns {boolean} true too where it can't be told
   */
  isInstallsOwn() {
    try {
      const service = Cc["@mozilla.org/toolkit/profile-service;1"].getService(Ci.nsIToolkitProfileService);
      const current = service.currentProfile;
      let own = null;
      try {
        own = service.defaultProfile;
      } catch {}
      return !current || !own || current === own;
    } catch {
      return true;
    }
  },

  /**
   * Read again, if it wasn't just now: a window of this profile come to the
   * front (another profile may have changed, or gone, meanwhile: one deleted
   * tells the others only as it closes).
   */
  refreshSoon() {
    if (Date.now() - (this.readAt ?? 0) >= REFRESH_EVERY) this.refresh();
  },

  /**
   * `fn` called with what's shown (as state() gives it) each time it's read
   * again. Gives back what stops that.
   *
   * @param {(summary: object) => void} fn
   * @returns {Function} call it to stop listening
   */
  onChanged(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  /**
   * Whether there can be profiles here at all.
   *
   * @type {boolean}
   */
  get available() {
    try {
      return Boolean(this.sps.isEnabled) && (Boolean(this.service) || this.isInstallsOwn());
    } catch {
      return false;
    }
  },

  /** Read again, then every window told. */
  refresh() {
    this.readAt = Date.now();
    const reading = (this.reading = this.state()
      .then((summary) => {
        if (reading !== this.reading) return;
        this.summary = summary;
        this.syncShortcut(summary).catch((error) => console.error("Mosaic Browser: a profile's shortcut", error));
        if (!this.service) {
          this.syncJumpList(summary);
          this.syncJumpListTasks(summary);
          if (summary.current?.id !== this.deletedId)
            Services.prefs.setStringPref(LAST_GROUP, this.taskbarGroup(summary) ?? "");
        }
        for (const fn of this.listeners) {
          try {
            fn(summary);
          } catch (error) {
            console.error("Mosaic Browser: profiles", error);
          }
        }
      })
      .catch((error) => console.error("Mosaic Browser: profiles", error)));
    return reading;
  },

  /**
   * { available, current, others }: each profile { id, name, initial,
   * color, picture (a data: URL, or null) }; the one this browser's in
   * first, the others by name. Before there's ever been a second, this one
   * isn't one of Firefox's yet (id null), named as a first profile is.
   *
   * @returns {Promise<ProfilesSummary>}
   */
  async state() {
    if (!this.available) return { available: false, current: null, others: [] };
    const sps = this.sps;
    await sps.init();
    const meta = await this.readMeta();
    if (!sps.currentProfile) {
      const name = lazy.L10n.t("prompts-profile-first-name");
      return {
        available: true,
        current: { id: null, name, initial: initialOf(name), color: PALETTE[0], picture: null },
        others: [],
      };
    }
    const all = await sps.getAllProfiles();
    /** @type {ShownProfile[]} */
    const shown = await Promise.all(all.map((/** @type {*} */ p) => this.describe(p, meta)));
    const current =
      shown.find((p) => p.id === sps.currentProfile.id) ?? (await this.describe(sps.currentProfile, meta));
    const others = shown.filter((p) => p.id !== current.id).sort((a, b) => a.name.localeCompare(b.name));
    return { available: true, current, others };
  },

  /**
   * A profile of Firefox's as it's shown: its name (cleaned, or an unnamed
   * one's), its initial, its colour (`meta`'s, else one of the PALETTE by its
   * id), its picture if it has one, its folder, and whether it's had a taskbar
   * button of its own.
   *
   * @param {*} profile one of Firefox's (a SelectableProfile)
   * @param {{ version: number, profiles: Record<string, Record<string, *>> }}
   *   meta as readMeta gives it
   * @returns {Promise<ShownProfile>}
   */
  async describe(profile, meta) {
    const look = meta.profiles[String(profile.id)] ?? {};
    const name = cleanName(profile.name) || lazy.L10n.t("prompts-profile-unnamed");
    const color = PALETTE.includes(look.color) ? look.color : PALETTE[(Math.max(1, profile.id) - 1) % PALETTE.length];
    const picture = look.picture && profile.hasCustomAvatar ? await this.pictureOf(profile) : null;
    return {
      id: profile.id,
      name,
      initial: initialOf(name),
      color,
      picture,
      path: profile.path,
      ownButton: Boolean(look.ownButton),
    };
  },

  /**
   * A picture avatar's file, as a data: URL (each read once).
   *
   * @param {*} profile one of Firefox's (a SelectableProfile)
   * @returns {Promise<string|null>} null if its file can't be read
   */
  async pictureOf(profile) {
    const key = profile.avatar;
    if (this.pictures.has(key)) return this.pictures.get(key);
    let url = null;
    try {
      const bytes = await IOUtils.read(profile.getAvatarPath());
      url = `data:image/png;base64,${btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(""))}`;
    } catch {}
    this.pictures.set(key, url);
    return url;
  },

  // ---- What's kept beside the group's database ----

  /**
   * The path of the group's META file, beside its database (null: there's no
   * group yet).
   *
   * @type {string|null}
   */
  get metaPath() {
    const store = this.sps.storeID;
    return store ? PathUtils.join(this.groupsDir, `${store}${META_SUFFIX}`) : null;
  },

  /**
   * The META file as it is: { version, profiles }, each profile's look,
   * folders, avatar file and shortcut by its id. An empty one if there's none,
   * or it can't be read.
   *
   * @returns {Promise<{ version: number, profiles: Record<string, Record<string, *>> }>}
   */
  async readMeta() {
    const path = this.metaPath;
    const empty = { version: META_VERSION, profiles: {} };
    if (!path) return empty;
    try {
      const meta = await IOUtils.readJSON(path);
      return meta?.profiles && typeof meta.profiles === "object" ? meta : empty;
    } catch {
      return empty;
    }
  },

  /**
   * Each profile's look (`changes`: by id, { color, picture }; null: gone),
   * and every profile's folders and avatar file, as they are now. One write
   * at a time: each starts from the file as the one before left it, so two
   * changes made close together are both kept (a write that failed doesn't
   * hold up the next).
   *
   * @param {Record<string, object|null>} [changes={}] by profile id: what to
   *   keep for it, merged with what's there; null: forgotten
   * @returns {Promise<void>} once it's written
   */
  writeMeta(changes = {}) {
    const write = () => this.writeMetaNow(changes);
    this.metaWritten = (this.metaWritten ?? Promise.resolve()).then(write, write);
    return this.metaWritten;
  },

  /**
   * The META file read, changed and written (writeMeta, which sees that only
   * one's doing so at a time).
   *
   * @param {Record<string, Record<string, *>|null>} changes as writeMeta's
   */
  async writeMetaNow(changes) {
    const path = this.metaPath;
    if (!path) return;
    const meta = await this.readMeta();
    for (const [id, look] of Object.entries(changes)) {
      if (look) meta.profiles[id] = { ...meta.profiles[id], ...look };
      else delete meta.profiles[id];
    }
    const all = await this.sps.getAllProfiles();
    const ids = new Set(all.map((/** @type {*} */ p) => String(p.id)));
    for (const id of Object.keys(meta.profiles)) if (!ids.has(id)) delete meta.profiles[id];
    for (const profile of all) {
      const entry = (meta.profiles[String(profile.id)] ??= {});
      entry.avatar = profile.hasCustomAvatar ? profile.avatar : null;
      try {
        entry.path = (await profile.rootDir).path;
        entry.local = (await profile.localDir).path;
      } catch {}
    }
    meta.version = META_VERSION;
    await IOUtils.makeDirectory(this.groupsDir, { ignoreExisting: true });
    await IOUtils.writeJSON(path, meta, { tmpPath: `${path}.tmp` });
  },

  // ---- Changes ----

  /**
   * This profile made one of Firefox's, if it isn't yet, as `first` says
   * ({ name, png, look }: as for setLook). Firefox would ask which to open
   * each time the browser starts once there are two: the one used last opens.
   *
   * @param {{ name: string, png: Uint8Array|null, look: { color: string,
   *   picture: boolean } }} first
   * @returns {Promise<object>} this profile, as Firefox's (a SelectableProfile)
   */
  async ensureGroup(first) {
    const sps = this.sps;
    if (sps.currentProfile) return sps.currentProfile;
    await sps.maybeSetupDataStore();
    await sps.setShowProfileSelectorWindow(false);
    const profile = sps.currentProfile;
    await profile.setNameAsync(cleanName(first.name) || lazy.L10n.t("prompts-profile-first-name"));
    await this.setLook(profile, first.png, first.look);
    return profile;
  },

  /**
   * `profile`'s look: `png` (it drawn: drawAvatar; null: as it is) and
   * what it's drawn from ({ color, picture }), kept; the file it had, if it
   * was one of ours, deleted.
   *
   * @param {*} profile one of Firefox's (a SelectableProfile)
   * @param {Uint8Array|null} png the avatar's PNG bytes
   * @param {{ color: string, picture: boolean }} look
   */
  async setLook(profile, png, look) {
    const old = profile.hasCustomAvatar ? profile.getAvatarPath() : null;
    await this.writeMeta({ [profile.id]: { color: look.color, picture: Boolean(look.picture) } });
    if (!png) return;
    await profile.setAvatar(
      new File([/** @type {Uint8Array<ArrayBuffer>} */ (png)], "avatar.png", { type: "image/png" }),
    );
    await this.writeMeta(); // (its new file's name, for the uninstaller)
    if (old && PathUtils.parent(old) === PathUtils.join(this.groupsDir, "avatars") && old !== profile.getAvatarPath()) {
      this.pictures.delete(PathUtils.filename(old));
      await IOUtils.remove(old, { ignoreAbsent: true }).catch(() => {});
    }
  },

  /**
   * A new profile ({ name, png, look }), its first window opened (its
   * welcome, as any new profile's); `first`: this one, as ensureGroup.
   *
   * @param {{ name: string, png: Uint8Array|null, look: { color: string,
   *   picture: boolean } }} made
   * @param {{ name: string, png: Uint8Array|null, look: { color: string,
   *   picture: boolean } }} first
   * @returns {Promise<object>} the new profile, as Firefox's (a
   *   SelectableProfile)
   */
  async create(made, first) {
    await this.ensureGroup(first);
    const profile = await this.sps.createNewProfile(false, null, SOURCE);
    await profile.setNameAsync(cleanName(made.name) || lazy.L10n.t("prompts-profile-unnamed"));
    await this.setLook(profile, made.png, made.look);
    this.sps.launchInstance(profile);
    await this.refresh();
    return profile;
  },

  /**
   * This one renamed, and its avatar as `look` ({ name, png, look }).
   *
   * @param {{ name: string, png: Uint8Array|null, look: { color: string,
   *   picture: boolean } }} changed an empty name: kept as it is
   */
  async edit(changed) {
    if (!this.sps.currentProfile) {
      await this.ensureGroup(changed);
      return this.refresh();
    }
    const profile = this.sps.currentProfile;
    const clean = cleanName(changed.name);
    if (clean && clean !== profile.name) await profile.setNameAsync(clean);
    await this.setLook(profile, changed.png, changed.look);
    return this.refresh();
  },

  /**
   * Profile `id`'s windows: in front if it's running, else it's started;
   * with `urls` opened there in new tabs.
   *
   * @param {number|string} id
   * @param {string[]} [urls=undefined]
   * @returns {Promise<boolean>} false if there's no such profile
   */
  async open(id, urls = undefined) {
    const profile = await this.sps.getProfile(Number(id));
    if (!profile) return false;
    this.sps.launchInstance(profile, urls);
    return true;
  },

  // ---- Its taskbar button ----

  /**
   * Windows' taskbar service (null: there's none, or it isn't available).
   *
   * @type {nsIWinTaskbar|null}
   */
  get taskbar() {
    if (this.service) return this.service.taskbar ?? null;
    try {
      const taskbar = Cc["@mozilla.org/windows-taskbar;1"]?.getService(Ci.nsIWinTaskbar);
      return taskbar?.available ? taskbar : null;
    } catch {
      return null;
    }
  },

  /**
   * Windows' shell service, which makes and deletes shortcuts (null: there's
   * none).
   *
   * @type {nsIWindowsShellService|null}
   */
  get shellService() {
    if (this.service) return this.service.shell ?? null;
    try {
      return Cc["@mozilla.org/browser/shell-service;1"].getService(Ci.nsIWindowsShellService);
    } catch {
      return null;
    }
  },

  /**
   * The taskbar button this profile's windows are on (Windows'
   * AppUserModelID): with two or more profiles, one of its own, so each
   * profile is a button of its own; but the group's first (the one there
   * was before any other) stays on the install's, with its pinned button
   * and shortcuts (null: that one, or no profiles). One that's had a button
   * of its own keeps it, the first now too: pinned, it still lights up.
   *
   * @param {ProfilesSummary|null} [summary=this.summary] as state() gives it
   * @returns {string|null}
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  taskbarGroup(summary = this.summary) {
    const current = summary?.current;
    if (!summary?.available || current?.id == null) return null;
    if (!current.ownButton && (!summary.others.length || summary.others.every((p) => p.id > current.id))) return null;
    const taskbar = this.taskbar;
    return taskbar ? `${taskbar.defaultGroupId}.Profile${current.id}` : null;
  },

  /**
   * Its taskbar button as it was last read (taskbarGroup), for a window
   * opened before the profiles are (null: the install's).
   *
   * @returns {string|null}
   */
  lastTaskbarGroup() {
    const taskbar = this.taskbar;
    if (this.service || !taskbar) return null;
    const group = Services.prefs.getStringPref(LAST_GROUP, "");
    return group.startsWith(`${taskbar.defaultGroupId}.Profile`) ? group : null;
  },

  /**
   * Its Start menu shortcut, on a taskbar button of its own: named for it
   * ("Mosaic Browser (Work)"), with that button's id, opening this profile;
   * so its windows' button shows as it, and pinned, opens it, its windows
   * on it. Made again as it's renamed, or if it's gone; gone once it's on
   * the install's button (Firefox logs it, so the uninstaller removes it
   * too). Its button's id is noted beside the group's database too
   * (TASKBAR_IDS), under its name: the installer, which gives every pinned
   * shortcut of the program the install's id, gives a profile's pinned one
   * its own back from there (shared.nsh: FixShortcutAppModelIDs).
   *
   * @param {ProfilesSummary} summary as state() gives it
   */
  async syncShortcut(summary) {
    const shell = this.shellService;
    const current = summary?.current;
    if (!shell || current?.id == null || current.id === this.deletedId || !this.metaPath) return;
    const group = this.taskbarGroup(summary);
    const name = group ? this.shortcutName(current, summary) : null;
    const key = group ? `${group}|${name}|${current.path}` : null;
    const meta = await this.readMeta();
    const kept = meta.profiles[String(current.id)] ?? {};
    // (Made again, once, if it was made before its button was kept and noted.)
    if ((kept.shortcutKey ?? null) === key && (!group || kept.ownButton) && (!name || (await this.shortcutThere(name))))
      return;
    if (kept.shortcut) {
      await shell.deleteShortcut("Programs", kept.shortcut).catch(() => {});
      await this.noteTaskbarId(kept.shortcut, null);
    }
    if (group) {
      const exe = Services.dirsvc.get("XREExeF", Ci.nsIFile);
      await shell.createShortcut(exe, ["--profile", current.path], current.name, exe, 0, group, "Programs", name);
      await this.noteTaskbarId(name, group);
    }
    await this.writeMeta({ [current.id]: { shortcut: name, shortcutKey: key, ...(group ? { ownButton: true } : {}) } });
  },

  /**
   * Whether the Start menu shortcut `name` is there. (Another profile of
   * the same name had it once, and took it with it as it went.)
   *
   * @param {string} name its file name
   * @returns {Promise<boolean>} true too where it can't be told
   */
  async shortcutThere(name) {
    if (this.service) return true;
    try {
      return await IOUtils.exists(PathUtils.join(Services.dirsvc.get("Progs", Ci.nsIFile).path, name));
    } catch {
      return true;
    }
  },

  /**
   * The button id (`group`; null: none) of the shortcut `name`, for the installer.
   *
   * @param {string} name the shortcut's file name
   * @param {string|null} group
   */
  async noteTaskbarId(name, group) {
    if (this.service) return;
    const file = PathUtils.join(this.groupsDir, TASKBAR_IDS, `${name}.aumid`);
    try {
      if (!group) return await IOUtils.remove(file, { ignoreAbsent: true });
      await IOUtils.makeDirectory(PathUtils.parent(file), { ignoreExisting: true, createAncestors: true });
      await IOUtils.writeUTF8(file, group);
    } catch (error) {
      console.error("Mosaic Browser: a profile's taskbar button", error);
    }
  },

  /**
   * Windows' jump list (the taskbar button's right-click menu, with the
   * most visited pages) is the install's, on the first profile's button:
   * another profile doesn't fill it with its own pages. (Off in this one's
   * prefs, so it's off from the start next time; on again if it becomes the
   * first, unless the user turned it off.) Changed only as the browser
   * quits, once Firefox's jump list has stopped: changed while it runs, it
   * would clear the first profile's list.
   *
   * @param {ProfilesSummary} summary as state() gives it
   */
  syncJumpList(summary) {
    const current = summary?.current;
    if (!summary?.available || current?.id == null) return;
    const first = summary.others.every((p) => p.id > current.id);
    const ours = Services.prefs.getBoolPref(JUMP_LIST_OFF, false);
    this.jumpListOff =
      !first && !ours && !Services.prefs.prefHasUserValue(JUMP_LIST) ? true : first && ours ? false : null;
    if (this.jumpListOff == null || this.jumpListWaiting) return;
    this.jumpListWaiting = true;
    // (After Firefox's own profile-before-change, and before the prefs are
    // last saved.)
    Services.obs.addObserver(() => {
      if (this.jumpListOff) {
        Services.prefs.setBoolPref(JUMP_LIST, false);
        Services.prefs.setBoolPref(JUMP_LIST_OFF, true);
      } else if (this.jumpListOff === false) {
        Services.prefs.clearUserPref(JUMP_LIST);
        Services.prefs.clearUserPref(JUMP_LIST_OFF);
      }
    }, "profile-before-change-qm");
  },

  /**
   * The jump list's tasks (a new tab or window, a private tab or window:
   * ownTasks) open the profile that fills it, the first, with others there: not whichever was used last, as the program alone would.
   * (Firefox's list, built from its tasks' arguments, once it's started:
   * browser-idle-startup.)
   *
   * @param {ProfilesSummary|null} summary as state() gives it; null: no profile's path
   *   in the tasks
   */
  syncJumpListTasks(summary) {
    if (!WIN) return;
    const current = summary?.current;
    const first =
      summary?.available &&
      current?.id != null &&
      current.id !== this.deletedId &&
      current.path &&
      summary.others.length &&
      summary.others.every((p) => p.id > current.id);
    const path = first ? current.path : null;
    let jumpList;
    try {
      jumpList = lazy.WinTaskbarJumpList;
    } catch {
      return;
    }
    const tasks = jumpList?._builder?._tasks;
    if (!Array.isArray(tasks)) {
      // (Not started yet: tried again in a while, a few times, and as it's
      // read again. There's none if Windows' taskbar has no jump lists.)
      if (!this.jumpListTasksWaiting && (this.jumpListTasksTries ?? 0) < JUMP_LIST_TRIES) {
        this.jumpListTasksWaiting = true;
        this.jumpListTasksTries = (this.jumpListTasksTries ?? 0) + 1;
        lazy.setTimeout(() => {
          this.jumpListTasksWaiting = false;
          this.syncJumpListTasks(this.summary);
        }, JUMP_LIST_RETRY);
      }
      return;
    }
    let changed = this.ownTasks(tasks);
    for (const task of tasks) {
      task.mosaicArgs ??= task.args;
      const args = path ? ["--profile", path, ...task.mosaicArgs] : task.mosaicArgs;
      if (args.join("\n") === task.args.join("\n")) continue;
      task.args = args;
      changed = true;
    }
    if (changed) jumpList.update();
  },

  /**
   * Its shortcut's file name: the browser's name and the profile's; with a
   * number after it if one with a lower id, and a shortcut, has a name that
   * makes the same ("Mosaic Browser (Work) (2).lnk").
   *
   * @param {ShownProfile} profile as state() gives one
   * @param {ProfilesSummary} summary as state() gives it
   * @returns {string}
   */
  shortcutName(profile, summary) {
    const brand = lazy.L10n.t("settings-about-name");
    const clean = (/** @type {*} */ text) =>
      String(text ?? "")
        .replace(/[<>:"/\\|?*\x00-\x1f]+/g, "")
        .trim();
    const base = (/** @type {ShownProfile} */ p) =>
      `${clean(brand) || "Mosaic Browser"} (${clean(p.name).slice(0, SHORTCUT_NAME_MAX) || lazy.L10n.t("prompts-profile-unnamed")})`;
    const mine = base(profile).toLowerCase();
    const all = [summary?.current, ...(summary?.others ?? [])].filter((p) => p && p.id != null);
    const lowest = Math.min(...all.map((p) => p.id));
    const before = all.filter(
      (p) => p.id < profile.id && (p.ownButton || p.id !== lowest) && base(p).toLowerCase() === mine,
    ).length;
    return before ? `${base(profile)} (${before + 1}).lnk` : `${base(profile)}.lnk`;
  },

  // ---- Links from other apps ----

  /** As the browser starts. */
  registerLinkHandler() {
    const handler = {
      QueryInterface: ChromeUtils.generateQI(["nsICommandLineHandler"]),
      helpInfo: "",
      handle: (/** @type {nsICommandLine} */ cmdLine) => {
        try {
          this.handleTask(cmdLine);
        } catch (error) {
          console.error("Mosaic Browser: a task from the taskbar", error);
        }
        try {
          this.handleLink(cmdLine);
        } catch (error) {
          console.error("Mosaic Browser: a link from another app", error);
        }
        try {
          this.handleFirstLinks(cmdLine);
        } catch (error) {
          console.error("Mosaic Browser: a link from another app, as the browser starts", error);
        }
        // (Left on the command line, Firefox takes it away on Windows alone: a flag it doesn't know elsewhere.)
        if (Services.appinfo.OS !== "WINNT") cmdLine.handleFlag("osint", false);
      },
    };
    const factory = /** @type {nsIFactory} */ (
      /** @type {*} */ ({
        QueryInterface: ChromeUtils.generateQI(["nsIFactory"]),
        createInstance: (/** @type {nsID} */ iid) => handler.QueryInterface(iid),
      })
    );
    Components.manager
      .QueryInterface(Ci.nsIComponentRegistrar)
      .registerFactory(
        LINK_HANDLER_CID,
        "Mosaic: links from other apps, between profiles",
        LINK_HANDLER_CONTRACT,
        factory,
      );
    Services.catMan.addCategoryEntry("command-line-handler", LINK_HANDLER_ENTRY, LINK_HANDLER_CONTRACT, false, true);
  },

  /**
   * A task chosen in the taskbar button's jump list (ownTasks): done in the
   * window in front, which comes forward, Firefox's window for the command
   * line not opened; the browser starting for it, once its first window's
   * up. One for Tor, left from 1.1.3 (TOR_TASKS): never a normal window as
   * if it were, but said, and a private tab or window offered.
   *
   * @param {nsICommandLine} cmdLine
   */
  handleTask(cmdLine) {
    const chosen = OUR_TASKS.filter((task) => cmdLine.handleFlag(task.flag, false));
    const forTor = TOR_TASKS.filter((task) => cmdLine.handleFlag(task.flag, false));
    if (!chosen.length && !forTor.length) return;
    const run = (/** @type {MosaicShell} */ shell) => {
      shell.window.focus();
      for (const task of chosen) shell.runCommand?.(task.command);
      for (const task of forTor)
        shell
          .askInPlaceOfTor(task.command)
          .catch((/** @type {*} */ error) => console.error("Mosaic Browser: a task from the taskbar", error));
    };
    const shell = lazy.Mosaic.frontShell();
    if (cmdLine.state !== Ci.nsICommandLine.STATE_INITIAL_LAUNCH && shell) {
      cmdLine.preventDefault = true;
      run(shell);
      return;
    }
    const started = (/** @type {*} */ win) => {
      Services.obs.removeObserver(started, "browser-delayed-startup-finished");
      const first = win?.pbShell && !win.pbShell.popup ? win.pbShell : lazy.Mosaic.frontShell();
      if (first) run(first);
    };
    Services.obs.addObserver(started, "browser-delayed-startup-finished");
  },

  /**
   * The jump list's tasks made ours (OUR_TASKS), after Firefox's new tab
   * and new window: its private window ours (Firefox's opens a private
   * browsing window, with Firefox's page in it; where its private browsing
   * is off, there's none), with a private tab before it. Whether any
   * changed.
   *
   * @param {*[]} tasks Firefox's list of them, changed in place
   * @returns {boolean}
   */
  ownTasks(tasks) {
    const firefoxPrivate = tasks.find((t) => !t.mosaicTask && (t.mosaicArgs ?? t.args)?.[0] === "-private-window");
    const ours = OUR_TASKS.map((task) => {
      const made =
        tasks.find((t) => t.mosaicTask === task.flag) ?? (task.flag === TASK_PRIVATE_WINDOW ? firefoxPrivate : null);
      if (made) {
        if (made.mosaicTask !== task.flag) {
          made.mosaicTask = task.flag;
          made.mosaicArgs = [`-${task.flag}`];
        }
        return made;
      }
      return {
        mosaicTask: task.flag,
        get title() {
          return lazy.L10n.t(task.titleId);
        },
        get description() {
          return lazy.L10n.t(task.titleId);
        },
        args: [],
        mosaicArgs: [`-${task.flag}`],
        iconIndex: 4,
        open: true,
        close: true,
      };
    });
    const before = tasks.slice();
    const rest = tasks.filter((t) => !ours.includes(t));
    tasks.splice(0, tasks.length, ...rest, ...ours);
    return tasks.length !== before.length || tasks.some((t, i) => t !== before[i]);
  },

  /**
   * A link (or a file) Windows hands over from another app ("-osint -url", as
   * our command on Linux says it too, mosaic/installer/linux; to this
   * profile, the one used last): with another profile running too,
   * which to open it in is asked first, in the window in front
   * (window/profiles.mjs: askForLinkProfile); else it opens here, as ever.
   * (What we send another profile isn't "-osint", so it isn't asked again.)
   *
   * @param {nsICommandLine} cmdLine
   */
  handleLink(cmdLine) {
    if (cmdLine.state !== Ci.nsICommandLine.STATE_REMOTE_AUTO) return;
    if (cmdLine.findFlag("osint", false) !== 0 || cmdLine.findFlag("url", false) < 0) return;
    if (!this.summary?.available || !this.summary.others.length) return;
    const running = this.runningOthers();
    const shell = lazy.Mosaic.frontShell();
    if (!running.length || !shell?.askForLinkProfile) return;
    cmdLine.handleFlag("osint", false);
    /** @type {string[]} */
    const urls = [];
    let arg;
    while ((arg = cmdLine.handleFlagWithParam("url", false))) {
      try {
        urls.push(cmdLine.resolveURI(arg).spec);
      } catch {
        urls.push(arg);
      }
    }
    let where = null;
    try {
      where = cmdLine.workingDirectory;
    } catch {}
    cmdLine.preventDefault = true;
    shell.askForLinkProfile(urls, running).then(
      (choice) => {
        if (choice === "here") this.openHere(urls, where);
        else if (choice != null) this.open(choice, urls);
      },
      (error) => {
        console.error("Mosaic Browser: a link from another app", error);
        this.openHere(urls, where);
      },
    );
  },

  /**
   * Links from another app the browser starts for ("-osint -url" as it
   * starts, which Firefox would open in its first window's first tab), where
   * links from other apps are set to open (window/links.mjs), once that
   * window is up: unless that's a normal tab, they're taken from Firefox
   * here, and the window starts as it otherwise would. (Once it's running,
   * each window has them as Firefox opens them: takeExternalLinks.)
   *
   * @param {nsICommandLine} cmdLine
   */
  handleFirstLinks(cmdLine) {
    if (cmdLine.state !== Ci.nsICommandLine.STATE_INITIAL_LAUNCH) return;
    if (cmdLine.findFlag("osint", false) !== 0 || cmdLine.findFlag("url", false) < 0) return;
    const place = lazy.Mosaic.store.getSetting("externalLinks", "normal");
    if (!["sandbox", "private", "ask"].includes(place)) return;
    cmdLine.handleFlag("osint", false);
    /** @type {string[]} */
    const urls = [];
    let arg;
    while ((arg = cmdLine.handleFlagWithParam("url", false))) {
      try {
        urls.push(cmdLine.resolveURI(arg).spec);
      } catch {
        urls.push(arg);
      }
    }
    if (!urls.length) return;
    const started = (/** @type {*} */ win) => {
      Services.obs.removeObserver(started, "browser-delayed-startup-finished");
      const shell = win?.pbShell && !win.pbShell.popup ? win.pbShell : lazy.Mosaic.frontShell();
      shell
        ?.openFirstLinks?.(urls)
        .catch((/** @type {*} */ error) =>
          console.error("Mosaic Browser: a link from another app, as the browser starts", error),
        );
    };
    Services.obs.addObserver(started, "browser-delayed-startup-finished");
  },

  /**
   * The other profiles running now.
   *
   * @returns {ShownProfile[]} each as state() gives one
   */
  runningOthers() {
    return (this.summary?.others ?? []).filter((p) => {
      if (!p.path) return false;
      try {
        this.sps.sendCommandLine(p.path, [ASK_RUNNING], false);
        return true;
      } catch {
        return false;
      }
    });
  },

  /**
   * `urls` opened here as Firefox opens a link from another app.
   *
   * @param {string[]} urls
   * @param {nsIFile|null} [where=null] the folder the other app's command line
   *   was run in
   */
  openHere(urls, where = null) {
    const line = /** @type {nsICommandLine} */ (
      Cu.createCommandLine(
        urls.flatMap((url) => ["-url", url]),
        where,
        Ci.nsICommandLine.STATE_REMOTE_AUTO,
      )
    );
    Cc["@mozilla.org/browser/final-clh;1"].getService(Ci.nsICommandLineHandler).handle(line);
  },

  /**
   * Which opens once this one's deleted: the first of the others.
   *
   * @returns {Promise<{ id: number, name: string, [field: string]: *
   *   }|null>} one of Firefox's (a SelectableProfile);
   *   null: there's no other, or this isn't one yet
   */
  async heir() {
    const current = this.sps.currentProfile;
    if (!current) return null;
    return (await this.sps.getAllProfiles()).find((/** @type {*} */ p) => p.id !== current.id) ?? null;
  },

  /**
   * This profile deleted (its folders soon after it's closed: Firefox's
   * background task), and `heir` opened. The browser's closed after, by the
   * window (window/profiles.mjs).
   * (Read again meanwhile, it isn't made a shortcut again, nor given the
   * jump list's tasks or the default: deletedId.)
   *
   * @param {*} heir one of Firefox's (as heir() gives); null: none
   *   opened
   */
  async deleteCurrent(heir) {
    const sps = this.sps;
    const current = sps.currentProfile;
    this.deletedId = current?.id;
    if (!this.service) this.syncJumpListTasks(null);
    const old = current?.hasCustomAvatar ? current.getAvatarPath() : null;
    const shortcut = (await this.readMeta()).profiles[String(current?.id)]?.shortcut;
    if (shortcut) {
      await this.shellService?.deleteShortcut("Programs", shortcut).catch(() => {});
      await this.noteTaskbarId(shortcut, null);
    }
    try {
      await sps.deleteCurrentProfile();
    } catch (error) {
      this.deletedId = undefined;
      throw error;
    }
    await this.writeMeta({ [current.id]: null }).catch((error) => console.error("Mosaic Browser: profiles", error));
    if (old && PathUtils.parent(old) === PathUtils.join(this.groupsDir, "avatars"))
      await IOUtils.remove(old, { ignoreAbsent: true }).catch(() => {});
    if (heir) sps.launchInstance(heir);
  },
};
