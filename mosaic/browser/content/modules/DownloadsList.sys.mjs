// @ts-check
/**
 * @file
 * Downloads, as the toolbar's button, its menu and the downloads page show
 * them (summary, list, act). They're Firefox's own downloads (its download manager and history, kept
 * between sessions, Mark of the Web and all), with Firefox's verdicts on
 * them: one it held back (a program from an unusual site, a file that came
 * over plain http...) waits until it's kept or
 * thrown away. One from a sandbox (a private tab's, a Tor tab's) isn't
 * written in download history (Sandboxes.sys.mjs), and comes off the list
 * once its sandbox ends (sandboxEnded), its file left where it was saved.
 * And a private tab's (or a Tor tab's) are its own (scopeOf): listed only
 * from its tabs, as a private window's are only in it; not among the
 * others, nor theirs among its.
 * Torrents (Torrents.sys.mjs) are listed among them, as downloads too: a
 * .torrent file downloaded is handed to it once it's here (not from a
 * private tab: there it's just a file).
 */

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{
 *   Downloads: *,
 *   DownloadHistory: *,
 *   PlacesUtils: *,
 *   DownloadsCommon: *,
 *   DownloadIntegration: *,
 *   DownloadPaths: *,
 *   AsyncShutdown: *,
 *   FileUtils: *,
 *   L10n: typeof import("chrome://mosaic/content/modules/L10n.sys.mjs").L10n,
 *   Native: typeof import("chrome://mosaic/content/modules/Native.sys.mjs").Native,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   Torrents: typeof import("chrome://mosaic/content/modules/Torrents.sys.mjs").Torrents,
 *   Sandboxes: typeof import("chrome://mosaic/content/modules/Sandboxes.sys.mjs").Sandboxes,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Downloads: "resource://gre/modules/Downloads.sys.mjs",
  DownloadHistory: "resource://gre/modules/DownloadHistory.sys.mjs",
  PlacesUtils: "resource://gre/modules/PlacesUtils.sys.mjs",
  DownloadsCommon: "moz-src:///browser/components/downloads/DownloadsCommon.sys.mjs",
  DownloadIntegration: "resource://gre/modules/DownloadIntegration.sys.mjs",
  DownloadPaths: "resource://gre/modules/DownloadPaths.sys.mjs",
  AsyncShutdown: "resource://gre/modules/AsyncShutdown.sys.mjs",
  FileUtils: "resource://gre/modules/FileUtils.sys.mjs",
  L10n: "chrome://mosaic/content/modules/L10n.sys.mjs",
  Native: "chrome://mosaic/content/modules/Native.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  Torrents: "chrome://mosaic/content/modules/Torrents.sys.mjs",
  Sandboxes: "chrome://mosaic/content/modules/Sandboxes.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const CHANGED_EVERY = 250; // ms: progress reaches the windows this often at most
const KEPT = 5000; // downloads listed, at most
const PRIVATE_WINDOW = -1; // the scope of a Firefox private window's downloads (scopeOf)
// Firefox's verdict on the downloads held back here (holdBack: one its own
// reputation service gives, without a key, never).
const HELD_BACK = "Uncommon";
// Why one Firefox held back waits, by its verdict: Malware and
// PotentiallyUnwanted would be its address on Google's lists for downloads,
// which a key like ours isn't given (firefox-branding.js), so not for now.
// Google is never asked about a download.
/** @type {Record<string, string>} */
const VERDICT_RISKS = { Insecure: "insecure", Malware: "flagged", PotentiallyUnwanted: "flagged" };

// Types of file that can run code when they're opened, or open something
// that does (after Chromium's list for Windows, and ones found since).
const DANGEROUS = new Set(
  (
    "ade adp app application appinstaller appref-ms appx appxbundle asp bas bat cer apk cab chi chm cmd com cpl crt crx csh der diagcab dll drv exe fxp gadget grp hlp hta htt img inf ins iqy iso isp jar jnlp js jse ksh library-ms lnk mad maf mag mam maq mar mas mat mau mav maw mda mdb mde mdt mdw mdz mht mhtml mmc mof msc msh msh1 msh1xml msh2 msh2xml mshxml msi msix msixbundle msp mst ocx one onepkg ops pcd pif pl plg prf prg ps1 ps1xml ps2 ps2xml psc1 psc2 psd1 psm1 pst py pyc pyo pyw pyz pyzw rdp reg scf scr sct search-ms searchconnector-ms settingcontent-ms shb shs slk sys tmp u3p url vb vbe vbs vhd vhdx vsmacros vsw website ws wsb wsc wsf wsh xbap xll xnk xpi " +
    "theme themepack deskthemepack desktopthemepackfile msu ppkg xla xlam ppa ppam wbk pyd pyp pyt ahk au3 hpj cdxml mcf oqy rqy ad appcontent-ms glk sldm pptm potm ppsm xlsm xltm xlsb docm dotm accda accde accdr accdt"
  ).split(" "),
);

// Types that are only risky when a page downloads one by itself: a web
// page or picture, whose script runs once
// it's opened from the disk.
const RISKY_UNASKED = new Set(["htm", "html", "xht", "xhtm", "xhtml", "shtml", "svg", "svgz", "xml", "xsl", "xslt"]);
const ACTIVATION_FOR = 5000; // ms after a click or key in its page that a download counts as asked for

/**
 * The type of the file at `path`: its extension, lowercase and without the dot,
 * as Windows would open it (dots and spaces after it don't count, nor a
 * stream's name after a colon); '' if it has none.
 *
 * @param {string} path a path or just a name
 * @returns {string}
 */
function extensionOf(path) {
  // (As Windows opens it: "a.exe." and "a.exe " are a.exe, "a.exe:x" a
  // stream of it.)
  const name = String(path ?? "")
    .replace(/^.*[\\/]/, "")
    .split(":")[0]
    .replace(/[.\s]+$/, "")
    .toLowerCase();
  return name.includes(".") ? name.slice(name.lastIndexOf(".") + 1) : "";
}

/**
 * The icon of the file at `path`, by its type (Windows' for ".pdf"), not by
 * the file itself: given the file, Windows would read it in the browser's
 * process to find its icon (a program's own, from inside it), a file
 * downloaded from anyone.
 *
 * @param {string} path
 * @returns {string} a moz-icon: address
 */
export function fileIcon(path) {
  const extension = extensionOf(path);
  return /^[a-z0-9]{1,16}$/.test(extension) ? `moz-icon://.${extension}?size=32` : "moz-icon://file?size=32";
}

/**
 * Whether the file at `path` is of a type that can run code (DANGEROUS):
 * a torrent's is shown in its folder rather than opened (Torrents.sys.mjs).
 *
 * @param {string} path
 * @returns {boolean}
 */
export function runsCode(path) {
  return DANGEROUS.has(extensionOf(path));
}

/**
 * One of Firefox's downloads (a Download, of its DownloadCore.sys.mjs), with
 * what's kept on it here (`pbScope`, `pbAskedAt`, `pbRisk`, `pbTorrent`).
 * (Anything, to the checker: Firefox's types for it aren't among those it
 * has.)
 *
 * @typedef {*} FirefoxDownload
 */

/**
 * Why a download waits to be kept: a
 * type that can run code, or one of those above not asked for ('type'), or
 * one that came over plain http ('insecure'); null if it needn't.
 * (`activatedAt`: askedAt's.)
 *
 * @param {FirefoxDownload} download Firefox's Download
 * @param {number} activatedAt ms
 * @returns {string|null} 'type', 'insecure' or null
 */
function riskOf(download, activatedAt) {
  const extension = extensionOf(download.target?.path);
  if (DANGEROUS.has(extension)) return "type";
  if (RISKY_UNASKED.has(extension) && !wasAsked(download, activatedAt)) return "type";
  try {
    const u = new URL(String(download.source?.url ?? "").replace(/^blob:/i, ""));
    if (u.protocol === "http:" && !/^(localhost|127(\.\d+){3}|\[::1\])$/i.test(u.hostname)) return "insecure";
  } catch {}
  return null;
}

/**
 * Whether a download was asked for: its request made just after a click or
 * key in its page (as Firefox marks it, however long the site then took to
 * answer); the user asked where to save it ("Always ask where to save
 * files", for one saved: one Firefox opens itself isn't asked about); or it
 * started soon after a click or key (`activatedAt`).
 *
 * @param {FirefoxDownload} download Firefox's Download
 * @param {number} activatedAt ms; askedAt's
 * @returns {boolean}
 */
function wasAsked(download, activatedAt) {
  try {
    const request = download.saver?.request;
    if (request instanceof Ci.nsIChannel && request.loadInfo?.hasValidUserGestureActivation) return true;
  } catch {}
  if (
    !Services.prefs.getBoolPref("browser.download.useDownloadDir", true) &&
    !download.launchWhenSucceeded &&
    !download.handleInternally
  )
    return true;
  return whenOf(download) - activatedAt <= ACTIVATION_FOR;
}

/**
 * When the user last clicked or typed in the page (the tab's) a download
 * came from, in ms; now for one from no page (the browser's own: asked
 * for), 0 if it can't be told (one from an extension's popup, say, which
 * has no MosaicPage).
 *
 * @param {FirefoxDownload} download Firefox's Download
 * @returns {Promise<number>}
 */
async function askedAt(download) {
  const page = /** @type {CanonicalBrowsingContext} */ (BrowsingContext.get(download.source?.browsingContextId ?? 0))
    ?.top?.currentWindowGlobal;
  if (!page) return Date.now();
  try {
    return await page.getActor("MosaicPage").sendQuery("MosaicPage:AskedAt");
  } catch {
    return 0;
  }
}

/**
 * When a download started (or, for one only in history, ended), in ms.
 *
 * @param {FirefoxDownload} d Firefox's Download
 * @returns {number} 0 if neither is known
 */
const whenOf = (d) => d.startTime?.getTime?.() ?? (Number(d.endTime) || 0);
/**
 * Its size: what's come so far, or the file's (one only in history).
 *
 * @param {FirefoxDownload} d Firefox's Download
 * @returns {number} bytes; 0 if it isn't known
 */
const sizeOf = (d) => d.totalBytes || d.target?.size || d.currentBytes || 0;

/**
 * A site's host as it's shown (without "www."); '' for what isn't an address.
 *
 * @param {string} url
 * @returns {string}
 */
function shownHost(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

/**
 * The downloads list: Firefox's downloads and the torrents, as the windows and
 * the downloads page are shown them, and what the user does with one. There's
 * one for the whole browser (`DownloadsList.instance`).
 */
class DownloadsListImpl {
  /**
   * Which downloads are listed together (`scope`): a private tab's sandbox's
   * (or a Tor tab's) are its own, under its userContextId; a Firefox private
   * window's (`privateWindow`: one opened from the taskbar, or "Never
   * remember history") theirs, PRIVATE_WINDOW; everyone else's, a plain
   * sandbox's too, 0.
   *
   * @param {number} userContextId the tab's sandbox; 0 or none: no sandbox
   * @param {boolean} [privateWindow=false]
   * @returns {number}
   */
  scopeOf(userContextId, privateWindow = false) {
    if (privateWindow) return PRIVATE_WINDOW;
    const id = Number(userContextId) || 0;
    return id && lazy.Sandboxes.isPrivate(id) ? id : 0;
  }

  /**
   * A download's, as it was when it started (kept: its sandbox may have
   * ended since).
   *
   * @param {FirefoxDownload} d Firefox's Download
   * @returns {number} its scope (scopeOf)
   */
  scopeOfDownload(d) {
    d.pbScope ??= this.scopeOf(d.source?.userContextId, Boolean(d.source?.isPrivate));
    return d.pbScope;
  }

  /**
   * The list, empty until Firefox's downloads are loaded into it (`ready` is
   * kept once they are). From here on risky downloads are held back, quitting
   * while one's coming is asked about, and the windows are told when a torrent
   * changes.
   */
  constructor() {
    this.ids = new WeakMap(); // download -> id
    this.byId = new Map(); // id -> download
    this.nextId = 1;
    this.downloads = /** @type {FirefoxDownload[]} */ ([]); // newest first
    this.startedAt = Date.now(); // (what counts as this session's)
    this.changeTimer = null;
    this.holdBack();
    this.guardQuit();
    this.ready = this.load().catch((error) => console.error("Mosaic Browser: downloads", error));
    lazy.Torrents.instance.onChanged(() => this.changed());
  }

  /**
   * A file that can run code, or that came over plain http, waits under a
   * name that can't be run until it's kept:
   * Firefox's own verdict on each finished download (its reputation
   * service's, without Google's lists for downloads) with ours added, so
   * Firefox
   * holds them back as it would one it judged. One never kept is deleted
   * as the browser quits (or the next time it starts, if it didn't get to).
   */
  holdBack() {
    const integration = lazy.DownloadIntegration;
    const firefox = integration.shouldBlockForReputationCheck.bind(integration);
    integration.shouldBlockForReputationCheck = async (/** @type {FirefoxDownload} */ download) => {
      const result = await firefox(download).catch(() => ({
        shouldBlock: false,
        verdict: Ci.nsIApplicationReputationService.VERDICT_SAFE,
      }));
      if (result.shouldBlock) return result;
      // (One saved straight under its own name, no ".part" file beside it:
      // the browser's own "Save link as", the user having said where and as
      // what. Held back, Firefox deletes it rather than keeping it waiting
      // (only a .part file is kept), and Keep would have nothing to keep,
      // however often it's tried again: it's kept as it's saved.)
      if (!download.target?.partFilePath) return result;
      let risk = null;
      try {
        risk = riskOf(download, await Promise.resolve(download.pbAskedAt ?? askedAt(download)).catch(() => 0));
      } catch (error) {
        // (Not failed for it: Firefox's verdict stands.)
        console.error("Mosaic Browser: a download's risk", error);
        return result;
      }
      if (!risk) return result;
      download.pbRisk = risk;
      // (Without the empty file Firefox holds its name with meanwhile, which
      // looks like one that could be run: it's named as it's kept; "keep".)
      if (download.target.partFilePath) {
        const placeholder = await IOUtils.stat(download.target.path).catch(/** @returns {null} */ () => null);
        if (placeholder?.size === 0) await IOUtils.remove(download.target.path).catch(() => {});
      }
      return { shouldBlock: true, verdict: Ci.nsIApplicationReputationService.VERDICT_UNCOMMON }; // (HELD_BACK)
    };
    try {
      lazy.AsyncShutdown.profileBeforeChange.addBlocker("Mosaic Browser: downloads never kept", () =>
        this.discardHeldBack(),
      );
    } catch (error) {
      console.error("Mosaic Browser: downloads", error);
    }
  }

  /**
   * Quitting (or closing the last window, which quits) while something's
   * still downloading, a torrent included: asked first, in the window in
   * front, and quit only if the user says so. (Firefox's own question, for
   * its downloads alone, is passed by, through its tests' way round it:
   * ours asks for all of them.)
   */
  guardQuit() {
    try {
      Object.defineProperty(lazy.DownloadIntegration, "_testPromptDownloads", {
        configurable: true,
        get: () => 1,
        set() {},
      });
    } catch (error) {
      console.error("Mosaic Browser: downloads", error);
    }
    let confirmed = false;
    Services.obs.addObserver((subject, topic, data) => {
      // (A profile being deleted has asked already, and quits itself once
      // it's gone: profiles.mjs.)
      if (confirmed || data === "delete-profile" || !(subject instanceof Ci.nsISupportsPRBool) || subject.data) return;
      const going = this.stillGoing();
      if (!going.length) return;
      // (Not now: asked first; quit again if the answer's yes.)
      subject.data = true;
      // (Asked meanwhile: an update waiting for this quit to install still
      // does, if the answer's yes; told, if it's no: Updates.sys.mjs.)
      this.askingToQuit = true;
      this.askToQuit(going, data)
        .then(
          /** @returns {void} */ (quit) => {
            this.askingToQuit = false;
            if (!quit) return void Services.obs.notifyObservers(null, "mosaic-quit-declined");
            confirmed = true;
            Services.startup.quit(Ci.nsIAppStartup.eAttemptQuit | (data === "restart" ? Ci.nsIAppStartup.eRestart : 0));
          },
        )
        .catch((error) => {
          this.askingToQuit = false;
          Services.obs.notifyObservers(null, "mosaic-quit-declined");
          console.error("Mosaic Browser: quitting while downloading", error);
        });
    }, "quit-application-requested");
    // (A sandbox's still coming won't be back: stopped, its partial data gone.)
    Services.obs.addObserver(() => {
      for (const d of this.downloads)
        if (!d.succeeded && lazy.Sandboxes.wasSandbox(d.source?.userContextId)) d.finalize(true).catch(() => {});
    }, "quit-application-granted");
  }

  /**
   * What's still downloading: Firefox's downloads coming, and torrents
   * downloading (or finding their peers). { name, torrent, private }: a
   * private tab's isn't named (the question's asked in any window).
   *
   * @returns {{ name: string, torrent: boolean, private?: boolean }[]}
   *   `private` only for Firefox's downloads
   */
  stillGoing() {
    const files = this.downloads
      .filter((d) => this.stateOf(d) === "progressing")
      .map((d) => {
        const isPrivate = this.scopeOfDownload(d) !== 0;
        return {
          name: !isPrivate && d.target?.path ? PathUtils.filename(d.target.path) : "",
          torrent: false,
          private: isPrivate,
        };
      });
    const torrents = lazy.Torrents.instance
      .items()
      .filter((t) => ["downloading", "finding", "checking"].includes(t.torrent.phase))
      .map((t) => ({ name: t.name, torrent: true }));
    return [...files, ...torrents];
  }

  /**
   * The user asked, in the window in front, whether to quit (or restart) with
   * `going` still downloading. True if they said to quit; true too if there's
   * no window to ask in.
   *
   * @param {{ name: string, torrent: boolean, private?: boolean }[]} going
   *   what's still downloading (stillGoing's), at least one
   * @param {string|null} [data] 'restart' for a restart; anything else is a quit
   * @returns {Promise<boolean>}
   */
  async askToQuit(going, data) {
    const shell = Services.wm.getMostRecentWindow("navigator:browser")?.pbShell;
    if (!shell?.ask) return true;
    const torrents = going.filter((g) => g.torrent).length;
    const privately = going.filter((g) => g.private).length;
    const count = going.length;
    const title =
      count > 1
        ? lazy.L10n.t("downloads-quit-title", { count })
        : going[0].private
          ? lazy.L10n.t("downloads-quit-title-private")
          : lazy.L10n.t("downloads-quit-title-one", { name: going[0].name });
    let then = !torrents
      ? lazy.L10n.t("downloads-quit-stop", { count })
      : torrents === count
        ? lazy.L10n.t("downloads-quit-torrents", { count })
        : lazy.L10n.t("downloads-quit-torrents-and-others");
    // (A private tab's isn't kept to be tried again: its tab won't be back.)
    if (privately === count) then = lazy.L10n.t("downloads-quit-private", { count });
    else if (privately) then = lazy.L10n.t("downloads-quit-private-too", { then });
    const answer = await shell.ask(
      {
        title,
        text: lazy.L10n.t(data === "restart" ? "downloads-quit-restart-text" : "downloads-quit-text", { then }),
        buttons: [
          { id: "stay", label: lazy.L10n.t("downloads-quit-keep"), primary: true },
          {
            id: "quit",
            label: lazy.L10n.t(data === "restart" ? "downloads-quit-restart-anyway" : "downloads-quit-anyway"),
          },
        ],
      },
      "quit-downloads",
    );
    return answer?.choice === "quit";
  }

  /**
   * Their files deleted, and they're taken off the list.
   * (`before`: only those from before then. One deleted at quit and left in
   * history, with Firefox's history closing too, comes off the next time.)
   *
   * @param {number} [before=Infinity] ms
   */
  async discardHeldBack(before = Infinity) {
    for (const d of [...this.downloads]) {
      if (whenOf(d) >= before) continue;
      if (d.hasBlockedData) await d.confirmBlock().catch(() => {});
      if (d.error?.becauseBlockedByReputationCheck && d.error.reputationCheckVerdict === HELD_BACK)
        await this.forget(d);
    }
  }

  /**
   * Firefox's downloads listed (this session's, those in history, and a Firefox
   * private window's), and kept up with from then on: each new one in its place
   * and given an id, one Firefox removes taken off, a .torrent file that's
   * finished handed to the torrents. Then those held back last time and never
   * kept are thrown away.
   */
  async load() {
    // (This session's and those in history, as Firefox's own downloads page has them.)
    this.firefoxList = await lazy.DownloadHistory.getList({ type: lazy.Downloads.PUBLIC, maxHistoryResults: KEPT });
    // (And a Firefox private window's, never in history: listed in it alone,
    // PRIVATE_WINDOW's. Firefox takes them off as its last one closes.)
    const privateList = await lazy.Downloads.getList(lazy.Downloads.PRIVATE);
    const view = {
      onDownloadAdded: (/** @type {FirefoxDownload} */ d) => {
        // (Whether it was asked for, as it starts: holdBack.)
        if (!d.stopped) d.pbAskedAt ??= askedAt(d);
        this.scopeOfDownload(d);
        this.idOf(d);
        // (In its place, newest first: there can be thousands, added one by one as it starts.)
        const when = whenOf(d);
        let low = 0;
        let high = this.downloads.length;
        while (low < high) {
          const middle = (low + high) >> 1;
          if (whenOf(this.downloads[middle]) > when) low = middle + 1;
          else high = middle;
        }
        this.downloads.splice(low, 0, d);
        this.changed();
      },
      onDownloadChanged: (/** @type {FirefoxDownload} */ d) => {
        // (One from a sandbox that ended while it was still coming: off the
        // list now that it's done.)
        if (d.pbForgetWhenDone && d.stopped) {
          d.pbForgetWhenDone = false;
          this.drop(d).catch(() => {});
        }
        if (d.succeeded && !d.pbTorrent && /\.torrent$/i.test(d.target?.path ?? "")) {
          this.torrentFile(d).catch((error) => {
            // (Said, as for a magnet link: it stays just a file.)
            console.error("Mosaic Browser: a .torrent file", error);
            const shell = Services.wm.getMostRecentWindow("navigator:browser")?.pbShell;
            shell
              ?.ask?.(
                {
                  title: lazy.L10n.t("downloads-torrent-add-failed"),
                  text: String(error?.message ?? error),
                  buttons: [{ id: "ok", label: lazy.L10n.t("downloads-torrent-ok"), primary: true }],
                },
                "torrent",
              )
              ?.catch?.(() => {});
          });
        }
        this.changed();
      },
      onDownloadRemoved: (/** @type {FirefoxDownload} */ d) => {
        const at = this.downloads.indexOf(d);
        if (at >= 0) this.downloads.splice(at, 1);
        this.byId.delete(this.ids.get(d));
        this.changed();
      },
    };
    await this.firefoxList.addView(view);
    await privateList.addView(view);
    // (Held back last time, and never kept: the browser didn't get to quit.)
    await this.discardHeldBack(this.startedAt);
  }

  /**
   * A .torrent file downloaded (not from a private tab, or one with Tor):
   * handed to the torrents (its data downloaded beside it), and its own row
   * taken off the list and out of history (its file left where it is).
   *
   * @param {FirefoxDownload} d Firefox's Download, finished
   */
  async torrentFile(d) {
    d.pbTorrent = true;
    // (As it was when it started: its tab may have closed since, its sandbox
    // ended with it.)
    if (this.scopeOfDownload(d) !== 0 || !lazy.Torrents.instance.available()) return;
    // (A page can have one downloaded without a click: nothing of it reaches
    // the torrents' service, started for it, its folder granted it, until
    // the user's said so. Not answered: it stays just a file.)
    const shell = Services.wm.getMostRecentWindow("navigator:browser")?.pbShell;
    let site = null;
    try {
      site = Services.io.newURI(d.source?.referrerInfo?.originalReferrer?.spec || d.source?.url).host || null;
    } catch {}
    const name = PathUtils.filename(d.target.path)
      .replace(/\.torrent$/i, "")
      .slice(0, 200);
    const answer = await shell
      ?.ask?.(
        {
          title: lazy.L10n.t("downloads-torrent-magnet-title"),
          text: site
            ? lazy.L10n.t("downloads-torrent-magnet-text", { name, site })
            : lazy.L10n.t("downloads-torrent-magnet-text-unknown", { name }),
          unasked: true,
          buttons: [
            { id: "start", label: lazy.L10n.t("downloads-torrent-download"), primary: true },
            { id: "cancel", label: lazy.L10n.t("downloads-torrent-cancel") },
          ],
        },
        "torrent-file",
      )
      ?.catch?.(/** @returns {null} */ () => null);
    if (answer?.choice !== "start") return;
    const bytes = await IOUtils.read(d.target.path, { maxBytes: 16 * 1024 * 1024 });
    await lazy.Torrents.instance.add({ metainfo: bytes, folder: PathUtils.parent(d.target.path) });
    await this.forget(d);
  }

  /**
   * A download's id here ('d1', 'd2'...), given the first time it's asked for:
   * what the windows and the downloads page name it by (`act`).
   *
   * @param {FirefoxDownload} d Firefox's Download
   * @returns {string}
   */
  idOf(d) {
    let id = this.ids.get(d);
    if (!id) {
      id = `d${this.nextId++}`;
      this.ids.set(d, id);
      this.byId.set(id, d);
    }
    return id;
  }

  /** Every window (its button and menu) and downloads page is told, soon. */
  changed() {
    if (this.changeTimer) return;
    this.changeTimer = lazy.setTimeout(() => {
      this.changeTimer = null;
      lazy.Mosaic.forEachShell((shell) => shell.downloadsChanged?.());
    }, CHANGED_EVERY);
  }

  /**
   * The folder downloads are saved in (the one chosen in Firefox's settings;
   * failing that, Windows' own for downloads): its path.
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
   * The downloads folder shown in File Explorer. Nothing happens if it can't
   * be.
   */
  async openFolder() {
    try {
      new lazy.FileUtils.File(await this.folder()).reveal();
    } catch {}
  }

  /**
   * Off the list (and out of history), its file left alone. (A Firefox
   * private window's was never in history: what's there of its address is
   * from elsewhere, and stays.)
   *
   * @param {FirefoxDownload} d Firefox's Download
   */
  async forget(d) {
    try {
      const uri = URL.parse(d.source.url)?.URI;
      if (uri && !d.source.isPrivate && lazy.PlacesUtils.history.canAddURI(uri))
        await lazy.PlacesUtils.history.remove(uri);
    } catch {}
    try {
      const list = await lazy.Downloads.getList(lazy.Downloads.ALL);
      await list.remove(d);
    } catch {}
  }

  /**
   * Off the list, its file left alone (and history not touched: it was
   * never in it). One held back and never kept: its file goes with it, as
   * at quit.
   *
   * @param {FirefoxDownload} d Firefox's Download
   */
  async drop(d) {
    try {
      if (d.hasBlockedData) await d.confirmBlock().catch(() => {});
      const list = await lazy.Downloads.getList(lazy.Downloads.ALL);
      await list.remove(d);
    } catch {}
  }

  /**
   * A sandbox ended (Sandboxes.sys.mjs): what was downloaded in it comes off
   * the list, as a private window's downloads do when it closes; one still
   * coming, once it's done.
   *
   * @param {number} userContextId the sandbox's
   */
  async sandboxEnded(userContextId) {
    await this.ready;
    for (const d of [...this.downloads]) {
      if ((d.source?.userContextId || 0) !== userContextId) continue;
      if (d.stopped) await this.drop(d);
      else d.pbForgetWhenDone = true;
    }
  }

  /**
   * What each is: 'progressing', 'completed',
   * 'cancelled', 'interrupted' or 'blocked'; and whether it waits to be
   * kept (dangerous).
   *
   * @param {FirefoxDownload} d Firefox's Download
   * @returns {string} one held back and waiting to be kept is 'completed'
   */
  stateOf(d) {
    if (d.hasBlockedData) return "completed";
    if (d.succeeded) return "completed";
    if (d.canceled) return "cancelled";
    if (d.error?.becauseBlocked) return "blocked";
    if (d.error) return "interrupted";
    if (!d.stopped) return "progressing";
    return "cancelled";
  }

  /**
   * Whether a download waits to be kept or thrown away: Firefox held it back,
   * and what came of it is still there.
   *
   * @param {FirefoxDownload} d Firefox's Download
   * @returns {boolean}
   */
  dangerous(d) {
    return Boolean(d.hasBlockedData);
  }

  /**
   * What the button shows (`scope`: whose: scopeOf): how many this
   * session, how many coming, how far they've got together, and whether one
   * waits to be kept.
   *
   * @param {number} [scope=0]
   * @returns {{ count: number, active: number, progress: number|null,
   *   attention: boolean }} `progress` 0 to 1, null if nothing's coming or a size
   *   isn't known
   */
  summary(scope = 0) {
    const recent = this.downloads.filter((d) => whenOf(d) >= this.startedAt && this.scopeOfDownload(d) === scope);
    const coming = recent.filter((d) => this.stateOf(d) === "progressing");
    const known = coming.filter((d) => d.hasProgress && d.totalBytes > 0);
    // (Torrents this session's, or still going, among them; never a private
    // tab's.)
    const torrents = scope
      ? []
      : lazy.Torrents.instance
          .items()
          .filter(
            (t) =>
              t.startedAt >= this.startedAt ||
              t.state === "progressing" ||
              t.state === "paused" ||
              t.torrent.phase === "seeding",
          );
    const torrentsComing = torrents.filter((t) => t.state === "progressing");
    const torrentsKnown = torrentsComing.filter((t) => t.total > 0);
    const total = known.reduce((sum, d) => sum + d.totalBytes, 0) + torrentsKnown.reduce((sum, t) => sum + t.total, 0);
    const received =
      known.reduce((sum, d) => sum + d.currentBytes, 0) + torrentsKnown.reduce((sum, t) => sum + t.received, 0);
    const active = coming.length + torrentsComing.length;
    return {
      count: recent.length + torrents.length,
      active,
      progress: active && known.length + torrentsKnown.length === active && total ? received / total : null,
      attention: recent.some((d) => this.dangerous(d)),
    };
  }

  /**
   * The list, as the menu and the downloads page show it (`scope`: whose:
   * scopeOf): the newest `limit`, or those whose name or address has
   * `query` in it. A finished file that's no longer there is 'gone'.
   *
   * @param {object} [options]
   * @param {number} [options.limit=Infinity]
   * @param {string} [options.query=""] words, all of which must be in it
   * @param {number} [options.scope=0]
   * @returns {Promise<ListedDownload[]>} newest first, torrents (Torrents' items) among
   *   them; a download: { id, name, state, dangerous, risk, progress, received,
   *   total, speed, host, url, icon, startedAt, removable }
   */
  async list({ limit = Infinity, query = "", scope = 0 } = {}) {
    await this.ready;
    const words = String(query).toLowerCase().split(/\s+/).filter(Boolean);
    const nameOf = (/** @type {FirefoxDownload} */ d) => (d.target?.path ? PathUtils.filename(d.target.path) : "");
    const theirs = this.downloads.filter((d) => this.scopeOfDownload(d) === scope);
    const matching = words.length
      ? theirs.filter((d) =>
          words.every(
            (w) =>
              nameOf(d).toLowerCase().includes(w) ||
              String(d.source?.url ?? "")
                .toLowerCase()
                .includes(w),
          ),
        )
      : theirs;
    // (Those done with that are no longer on the disk: looked for now and
    // then, off the main thread; told once that changes.)
    if (!scope) lazy.Torrents.instance.checkGone().catch(() => {});
    const torrents = scope
      ? []
      : lazy.Torrents.instance.items().filter((t) => words.every((w) => t.name.toLowerCase().includes(w)));
    const files = matching.slice(0, limit).map((d) => {
      const state = this.stateOf(d);
      const gone = state === "completed" && !this.dangerous(d) && d.target && d.target.exists === false;
      const url = String(d.source?.url ?? "");
      return {
        id: this.idOf(d),
        name: nameOf(d),
        state: gone ? "gone" : state,
        dangerous: this.dangerous(d),
        risk: this.dangerous(d) ? (d.pbRisk ?? VERDICT_RISKS[d.error?.reputationCheckVerdict] ?? "type") : null,
        progress: state === "progressing" && d.hasProgress ? d.progress / 100 : null,
        received: d.currentBytes || sizeOf(d),
        total: sizeOf(d),
        speed: d.speed ?? 0,
        host: shownHost(url),
        url: /^(https?|ftp):/i.test(url) ? url : "",
        icon: d.target?.path && state === "completed" && !gone ? fileIcon(d.target.path) : null,
        startedAt: whenOf(d),
        removable: state !== "progressing" && !this.dangerous(d),
      };
    });
    return [...files, ...torrents].sort((a, b) => b.startedAt - a.startedAt).slice(0, limit);
  }

  /**
   * What the user chose for download `id` (from the menu or the downloads
   * page). 'remove' takes it off the list; 'delete' deletes its file too.
   * 'clear' takes everything that's done off the list (`scope`'s: whose
   * list it was), files left alone.
   *
   * @param {string} type 'open', 'show', 'copy', 'cancel', 'retry', 'keep',
   *   'discard', 'remove', 'delete'; and, for no one download, 'clear' and
   *   'folder' (the downloads folder shown)
   * @param {string} id the download's (list's), or a torrent's ("t:" and its
   *   hash): passed on to Torrents
   * @param {MosaicShell|null} [shell=null] the window it was chosen in (its Shell):
   *   a file is sent to the Recycle Bin from it
   * @param {object} [options]
   * @param {number} [options.scope=0] for 'clear'
   * @returns {Promise<*>} nothing meant for the caller
   */
  async act(type, id, shell = null, { scope = 0 } = {}) {
    await this.ready;
    if (type === "folder") return this.openFolder();
    if (type === "clear") {
      for (const d of [...this.downloads]) {
        if (this.scopeOfDownload(d) === scope && this.stateOf(d) !== "progressing" && !this.dangerous(d))
          await this.forget(d);
      }
      if (!scope) lazy.Torrents.instance.clearFinished();
      return undefined;
    }
    if (String(id).startsWith("t:")) return lazy.Torrents.instance.act(type, id);
    const d = this.byId.get(id);
    if (!d) return undefined;
    switch (type) {
      case "open":
        if (d.succeeded && !this.dangerous(d)) return lazy.DownloadsCommon.openDownload(d).catch(() => {});
        return undefined;
      case "show":
        return d.showContainingDirectory().catch(() => {});
      case "copy":
        // (A private or Tor tab's: kept out of Windows' clipboard history.)
        Cc["@mozilla.org/widget/clipboardhelper;1"]
          .getService(Ci.nsIClipboardHelper)
          .copyString(
            String(d.source?.url ?? ""),
            null,
            this.scopeOfDownload(d) !== 0 ? Ci.nsIClipboardHelper.Sensitive : Ci.nsIClipboardHelper.NotSensitive,
          );
        return undefined;
      case "delete":
        if (this.stateOf(d) === "progressing" || this.dangerous(d)) return undefined;
        // (A finished one's file to the Recycle Bin, as it says: Firefox's own
        // deleting is for good. One that can't go there stays, and on the
        // list. One that didn't finish has only partial data: Firefox's.)
        if (!d.succeeded) await lazy.DownloadsCommon.deleteDownloadFiles(d, 2).catch(() => {});
        // (Only ever a file: never a folder its recorded path names now.)
        else if ((await IOUtils.stat(d.target.path).catch(/** @returns {null} */ () => null))?.type === "directory")
          return undefined;
        else if (
          (await IOUtils.exists(d.target.path).catch(() => false)) &&
          !lazy.Native.recycle(
            d.target.path,
            shell?.window ?? /** @type {Window} */ (Services.wm.getMostRecentWindow("navigator:browser")),
          )
        )
          return undefined;
        return this.forget(d);
      case "cancel":
        // (What came of it goes too, as in Firefox's own: its partial file,
        // and the placeholder made under its name.)
        d.cancel().catch(() => {});
        return d
          .removePartialData()
          .catch(() => {})
          .finally(() => d.target.refresh().catch(() => {}));
      case "retry":
        if (!["cancelled", "interrupted", "blocked"].includes(this.stateOf(d))) return undefined;
        if (lazy.Sandboxes.leftOver(d.source?.userContextId)) return undefined;
        // (Asked for, now: holdBack.)
        d.pbAskedAt = Promise.resolve(Date.now());
        return d.start().catch(() => {});
      case "keep":
        if (!this.dangerous(d)) return undefined;
        // (Its name taken while it waited: the next free one.)
        if (d.hasBlockedData && (await IOUtils.exists(d.target.path))) {
          d.target.path = lazy.DownloadPaths.createNiceUniqueFile(new lazy.FileUtils.File(d.target.path)).path;
        }
        return d.unblock().catch(() => {});
      case "discard":
        if (!this.dangerous(d)) return undefined;
        await d.confirmBlock().catch(() => {});
        return this.forget(d);
      case "remove":
        if (this.stateOf(d) === "progressing" || this.dangerous(d)) return undefined;
        return this.forget(d);
    }
    return shell ? undefined : undefined;
  }
}

/** @type {DownloadsListImpl|null} */
let instance = null;

/** The way to the one downloads list: `DownloadsList.instance`. */
export const DownloadsList = {
  /**
   * The downloads list, made (and Firefox's downloads loaded) the first time
   * it's asked for.
   *
   * @type {DownloadsListImpl}
   */
  get instance() {
    instance ??= new DownloadsListImpl();
    return instance;
  },
};
