// @ts-check
/**
 * @file
 * The downloads button and its menu, and the order of the buttons beside
 * the address bar. (Part of a window's Shell: shell.mjs.) The downloads are Firefox's
 * (DownloadsList.sys.mjs), and torrents (Torrents.sys.mjs).
 */
import {
  Mosaic,
  DOWNLOADS_URL,
  BUTTONS,
  RECENT_DOWNLOADS,
  RECENT_FOR,
  isRect,
  withKeyLabels,
  webSite,
  t,
  startX,
  endX,
} from "./common.mjs";

const { Settings } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Settings.sys.mjs");

/**
 * 1.5 MB, 820 KB (as ui/download-text.js writes them).
 *
 * @param {number} bytes
 * @returns {string}
 */
function sizeText(bytes) {
  const units = [
    "downloads-size-b",
    "downloads-size-kb",
    "downloads-size-mb",
    "downloads-size-gb",
    "downloads-size-tb",
  ];
  const number = (/** @type {number} */ value, /** @type {number} */ digits) =>
    value.toLocaleString(undefined, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: false,
    });
  if (!(bytes > 0)) return t(units[0], { size: number(0, 0) });
  const at = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** at;
  return t(units[at], { size: number(value, at === 0 || value >= 100 ? 0 : 1) });
}

/**
 * The Shell's part for downloads: the downloads button's menus, a torrent's
 * questions, and the order of the buttons beside an address bar.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Whose downloads `tab`'s window shows for it (DownloadsList: scopeOf): a
   * private tab's (or a Tor tab's) own, in its sandbox; a Firefox private
   * window's, in it; or everyone else's.
   *
   * @param {MosaicTab|null} [tab=this.focusedTab()]
   * @returns {number} 0: everyone else's
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  downloadsScope(tab = this.focusedTab()) {
    return Mosaic.downloads.scopeOf(tab?.gtab.userContextId || 0, this.private);
  },

  /**
   * The downloads button beside an address bar (the toolbar's, for the tab
   * in front; a pane's, for its `tab`) opens the latest under it, lined up
   * with its right edge. It stays open as they come.
   *
   * @param {UiView} view the view the button's in
   * @param {Rect} rect the
   *   button's, in its view
   * @param {MosaicTab|null} [tab=this.focusedTab()]
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  async openDownloads(view, rect, tab = this.focusedTab()) {
    if (!isRect(rect)) return;
    const origin = view.getBounds();
    const point = { x: endX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 };
    const scope = this.downloadsScope(tab);
    this.openMenu({ kind: "downloads", scope }, await this.downloadsModel(scope), point);
  },

  /**
   * The latest few (from the last day, or still coming or waiting to be
   * kept: `scope`'s), and the way to all of them: the downloads page.
   *
   * @param {number} [scope=this.downloadsScope()] whose downloads
   *   (downloadsScope)
   * @returns {Promise<{ items: (object|string)[], wide: boolean }>} the
   *   menu's model
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  async downloadsModel(scope = this.downloadsScope()) {
    const now = Date.now();
    const list = (await Mosaic.downloads.list({ limit: RECENT_DOWNLOADS, scope })).filter(
      (d) => d.state === "progressing" || d.dangerous || now - d.startedAt < RECENT_FOR,
    );
    /** @type {(object|string)[]} */
    const items = list.map((d) => ({ kind: "download", ...d }));
    if (!items.length) items.push({ id: "none", label: t("downloads-menu-none"), icon: "download", disabled: true });
    items.push(
      "-",
      { id: "page", label: t("downloads-menu-all"), icon: "download", hint: "Ctrl+J" },
      { id: "folder", label: t("downloads-menu-folder"), icon: "folder" },
    );
    return { items, wide: true };
  },

  /**
   * A torrent asked for in the page in `browser` (a magnet link clicked in
   * the frame at `from`: MosaicPageChild): asked first, then downloaded
   * among the downloads, into the downloads folder, or one asked for
   * ("Always ask where to save files"). Never from a private tab, or one
   * with Tor, or a Firefox private window: said so over the page. (A
   * .torrent file: DownloadsList.)
   *
   * @param {FirefoxBrowser} browser the tab's browser
   * @param {object} details
   * @param {string} details.magnet the magnet link
   * @param {string} [details.from=""] the address of the frame it was clicked
   *   in
   * @param {boolean} [details.typed=false] typed in the address bar: no site is
   *   named as asking
   */
  async offerTorrent(browser, { magnet, from = "", typed = false }) {
    const torrents = Mosaic.torrents;
    const at = this.overPage(browser);
    const tell = (/** @type {string} */ title, /** @type {string} */ text) =>
      this.ask(
        { title, text, buttons: [{ id: "ok", label: t("downloads-torrent-ok"), primary: true }] },
        "torrent",
        at,
      );
    try {
      if (
        this.private ||
        browser?.browsingContext?.usePrivateBrowsing ||
        Mosaic.sandboxes.isPrivate(browser?.browsingContext?.originAttributes?.userContextId)
      ) {
        return await tell(t("downloads-torrent-private-title"), t("downloads-torrent-private-text"));
      }
      if (!torrents.available())
        return await tell(t("downloads-torrent-missing-title"), t("downloads-torrent-missing-text"));
      // (Once it's added, it's announced to the trackers the link names and
      // to everyone sharing it, the user's address with it, before its files
      // are known: a link laid over a page's own button mustn't do that by
      // itself. `unasked`: no key meant for the page answers it.)
      const params = new URLSearchParams(magnet.slice(magnet.indexOf("?") + 1));
      const name = (params.get("dn") || String(params.get("xt") ?? "").replace(/^urn:btih:/i, "")).slice(0, 200);
      const site = typed ? null : (webSite(from) ?? webSite(browser?.currentURI?.spec));
      const answer = await this.ask(
        {
          title: t("downloads-torrent-magnet-title"),
          text: site
            ? t("downloads-torrent-magnet-text", { name, site })
            : t("downloads-torrent-magnet-text-unknown", { name }),
          unasked: true,
          buttons: [
            { id: "start", label: t("downloads-torrent-download"), primary: true },
            { id: "cancel", label: t("downloads-torrent-cancel") },
          ],
        },
        "torrent-magnet",
        at,
      );
      if (answer?.choice !== "start") return undefined;
      let folder = "";
      if (!Services.prefs.getBoolPref("browser.download.useDownloadDir", true)) {
        folder = await Settings.pickFolder(this.window, t("downloads-torrent-folder"));
        if (!folder) return undefined;
      }
      await torrents.add({ magnet, folder });
    } catch (error) {
      console.error("Mosaic Browser: a torrent", error);
      await tell(t("downloads-torrent-add-failed"), String(error?.message ?? error)).catch(() => {});
    }
    return undefined;
  },

  /**
   * A torrent's files known (Torrents.sys.mjs: offerChoice): which of them
   * to download, asked over the window, with where it's saved ("Change
   * folder…", what's ticked kept). Download starts it with those; Cancel
   * doesn't download it at all; closed unanswered, it waits, paused, for its
   * row's "Choose files".
   *
   * @param {{ id: string, name: string, size: number, folder: string, files:
   *   { index: number, name: string, size: number }[] }} pending the torrent
   */
  async chooseTorrentFiles(pending) {
    const torrents = Mosaic.torrents;
    const hash = String(pending.id).replace(/^t:/, "");
    let folder = pending.folder;
    let picked = null;
    for (;;) {
      const answer = await this.ask(
        {
          title: t("downloads-torrent-files-title", { name: pending.name }),
          text: t("downloads-torrent-files-text", { count: pending.files.length, size: sizeText(pending.size) }),
          files: pending.files.map((f) => ({ id: String(f.index), name: f.name, size: f.size })),
          picked,
          folder,
          // (A page can have a .torrent file downloaded without a click: no
          // key meant for it answers this.)
          unasked: true,
          buttons: [
            { id: "start", label: t("downloads-torrent-download"), primary: true, needsFile: true },
            { id: "folder", label: t("downloads-torrent-change-folder") },
            { id: "cancel", label: t("downloads-torrent-cancel") },
          ],
        },
        "torrent-files",
      );
      if (!answer) return undefined;
      if (answer.choice === "cancel") return torrents.discard(hash);
      if (answer.choice === "start") {
        try {
          return await torrents.begin(hash, {
            wanted: answer.files.map(Number),
            folder: folder === pending.folder ? "" : folder,
          });
        } catch (error) {
          // (A folder the service can't be let into, say: said, and asked again, where it was.)
          console.error("Mosaic Browser: a torrent's files", error);
          this.showNotice?.(String(error?.message ?? error));
          picked = answer.files;
          folder = pending.folder;
          continue;
        }
      }
      if (answer.choice !== "folder") return undefined;
      picked = answer.files;
      folder = (await Settings.pickFolder(this.window, t("downloads-torrent-folder"))) || folder;
    }
  },

  /**
   * What was chosen in the downloads button's list: `type` done to download
   * `arg` (DownloadsList: act), or, for 'page', the downloads page opened.
   *
   * @param {string} type 'open', 'show', 'folder', 'page', or another of act's
   * @param {*} arg the download's id, where it's about one
   */
  async runDownloadsAction(type, arg) {
    const scope = this.menu?.scope ?? this.downloadsScope();
    if (type === "open" || type === "show" || type === "folder" || type === "page") this.closeMenu({ refocus: false });
    if (type === "page") return this.openDownloadsPage(scope);
    await Mosaic.downloads.act(type, arg, this, { scope });
    return undefined;
  },

  /**
   * Right-clicking the downloads button (for `tab`, as openDownloads):
   * whether it's always there.
   *
   * @param {UiView} view the view the button's in
   * @param {Rect} rect the
   *   button's, in its view
   * @param {MosaicTab|null} [tab=this.focusedTab()]
   */
  // @ts-expect-error (a default that reads `this`: the checker can't tell what that is there)
  openDownloadsButtonMenu(view, rect, tab = this.focusedTab()) {
    if (!isRect(rect)) return;
    const origin = view.getBounds();
    const items = [
      { id: "pin", label: t("downloads-menu-pin"), icon: "pin", checked: this.downloadsPinned() },
      { id: "page", label: t("downloads-menu-all"), icon: "download", hint: "Ctrl+J" },
    ];
    this.openMenu(
      { kind: "downloads-button", scope: this.downloadsScope(tab) },
      { items },
      { x: startX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 },
    );
  },

  /**
   * What was chosen in the downloads button's right-click menu: 'pin' (the
   * button always there, or not any more) or 'page' (the downloads page).
   *
   * @param {string} type
   */
  runDownloadsButtonAction(type) {
    const scope = this.menu?.scope ?? this.downloadsScope();
    this.closeMenu({ refocus: false });
    if (type === "pin") this.pinDownloads(!this.downloadsPinned());
    if (type === "page") this.openDownloadsPage(scope);
  },

  /**
   * Shown always, or (by default) once there's been a download this session.
   *
   * @returns {boolean}
   */
  downloadsPinned() {
    return Boolean(this.store.getSetting("downloadsPinned", false));
  },

  /**
   * The downloads button shown always (`pinned`), or only once there's been a
   * download: kept as a setting, and every window told.
   *
   * @param {boolean} pinned
   */
  pinDownloads(pinned) {
    this.store.setSetting("downloadsPinned", Boolean(pinned));
    Mosaic.forEachShell((shell) => shell.sendState());
  },

  /**
   * Firefox's downloads changed (DownloadsList): the buttons (each its
   * tab's: downloadsScope), their menu if it's open, and the downloads pages
   * show it.
   */
  async downloadsChanged() {
    const downloads = Mosaic.downloads;
    this.shellView.webContents.send("shell:downloads", downloads.summary(this.downloadsScope()));
    for (const [paneId, bar] of this.bars) {
      const active = this.findPane(paneId)?.pane.active;
      bar.view.webContents.send("pane:downloads", downloads.summary(this.downloadsScope(this.tabs.get(active))));
    }
    this.notifyPages(DOWNLOADS_URL, "downloads:changed");
    this.sidebarChanged?.("downloads");
    if (this.menu?.kind !== "downloads") return;
    const scope = this.menu.scope ?? 0;
    if (!downloads.summary(scope).count && !this.downloadsPinned()) return this.closeMenu();
    this.menuView.webContents.send("menu:update", withKeyLabels(await this.downloadsModel(scope)));
  },

  /**
   * The order the user dragged them into (BUTTONS: `bar` is 'toolbar' or
   * 'pane'), or null for as they come. In every window. (A button that's
   * new since goes where it comes among the rest: before the one it comes
   * before.)
   *
   * @param {string} bar
   * @returns {string[]|null} the buttons' ids
   */
  buttonOrder(bar) {
    const order = this.store.getSetting(`buttonOrder.${bar}`, null);
    if (!Array.isArray(order)) return null;
    const known = BUTTONS[bar] ?? [];
    for (const [i, id] of known.entries()) {
      if (order.includes(id)) continue;
      const before = known.slice(i + 1).find((next) => order.includes(next));
      order.splice(before ? order.indexOf(before) : order.length, 0, id);
    }
    return order;
  },

  /**
   * The buttons of `bar` ('toolbar' or 'pane') kept in the order the user
   * dragged them into (`order`: their ids; any left out go after them, as they
   * come), and every window told. Nothing's done for a bar that isn't one, or
   * an order with none of its buttons.
   *
   * @param {string} bar
   * @param {string[]} order
   */
  setButtonOrder(bar, order) {
    const known = BUTTONS[bar];
    if (!known || !Array.isArray(order)) return;
    const ids = [...new Set(order.map(String))].filter((id) => known.includes(id));
    if (!ids.length) return;
    this.store.setSetting(`buttonOrder.${bar}`, [...ids, ...known.filter((id) => !ids.includes(id))]);
    Mosaic.forEachShell((shell) => shell.sendState());
  },
};
