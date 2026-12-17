/**
 * @file
 * The media controls (part of a window's Shell: shell.mjs): every tab with
 * sound, in every window (Media.sys.mjs), with its artwork, what it plays,
 * play and pause, previous and next, and its volume. Where they are is the
 * user's to choose (Settings > Toolbar): beside the profile button in the
 * tab strip (the media button, there only while a tab has sound, its list
 * under it: ui/menu.js), in the sidebar (its Media panel, its icon there only
 * while a tab has sound or it's open: sidebar/, ui/sidebar.js), or
 * nowhere. Each row is drawn by ui/media-rows.js, the same in both.
 */
import { Mosaic, isRect, withKeyLabels, endX, t } from "./common.mjs";

const PLACES = ["strip", "sidebar", "off"];
const SETTING = "mediaControls";

/**
 * The Shell's part for the media controls.
 */
export const part = {
  /**
   * The window's tabs listened to for sound, and the window told as any
   * tab's changes (Media.sys.mjs).
   */
  startMedia() {
    if (this.popup) return;
    const media = Mosaic.media;
    this.stopMediaWatch = media.onChange(() => this.mediaChanged());
    media.watchWindow(this);
  },

  /** No more told of tabs' sound (the window's closing). */
  stopMedia() {
    this.stopMediaWatch?.();
    this.stopMediaWatch = null;
    Mosaic.media.changed(); // (its tabs gone from every other window's list)
  },

  /**
   * Where the media controls are: 'strip' (beside the profile button, the
   * default), 'sidebar' or 'off'. Put in the sidebar while it's turned off
   * (sidebar/place.mjs: sidebarOn), they're beside the profile button till it's on.
   *
   * @returns {string}
   */
  mediaPlace() {
    const place = this.store.getSetting(SETTING, "strip");
    if (place === "sidebar" && !Mosaic.sidebar.settings().enabled) return "strip";
    return PLACES.includes(place) ? place : "strip";
  },

  /**
   * The media controls put elsewhere (`place`: as mediaPlace), kept as a
   * setting, and every window told: its button, and its sidebar's icons.
   *
   * @param {string} place
   */
  setMediaPlace(place) {
    if (!PLACES.includes(place)) return;
    this.store.setSetting(SETTING, place);
    Mosaic.forEachShell((shell) => {
      if (shell.menu?.kind === "media" && place !== "strip") shell.closeMenu({ refocus: false });
      shell.sidebarSettingsChanged?.(SETTING);
      shell.sendState();
    });
  },

  /**
   * The tabs with sound, as this window's controls show them: each with
   * whether it's in another window.
   *
   * @returns {object[]} { key, title, artist, site, artwork, icon, state,
   *   keys, volume, muted, elsewhere } each (ui/media-rows.js)
   */
  mediaSessions() {
    return Mosaic.media.sessions().map((s) => ({
      key: s.key,
      title: s.title,
      artist: s.artist,
      site: s.host,
      artwork: s.artwork,
      icon: s.icon,
      state: s.state,
      keys: s.keys,
      volume: s.volume,
      muted: s.muted,
      elsewhere: s.windowId !== this.uid,
    }));
  },

  /**
   * The media button's state, for the strip: null while it isn't there (the
   * controls are elsewhere, or no tab has sound; never in a pop-up).
   *
   * @returns {{ count: number, playing: boolean }|null}
   */
  mediaState() {
    if (this.popup || this.mediaPlace() !== "strip") return null;
    const sessions = Mosaic.media.sessions();
    if (!sessions.length) return null;
    return { count: sessions.length, playing: sessions.some((s) => s.state === "playing") };
  },

  /**
   * Whether the sidebar has its Media panel now: the controls are put there,
   * and a tab has sound, or the panel's open (it stays till it's put away).
   *
   * @returns {boolean}
   */
  mediaInSidebar() {
    if (this.popup || this.mediaPlace() !== "sidebar") return false;
    return Mosaic.media.sessions().length > 0 || (this.sidebar?.panel === "media" && Boolean(this.sidebar?.open));
  },

  /**
   * The media button (in `view`, at `rect` there) opens the list under it,
   * lined up with its end. It stays open as tabs' sound changes.
   *
   * @param {UiView} view the view the button's in
   * @param {{ x: number, y: number, width: number, height: number }} rect the
   *   button's, in its view
   */
  openMediaMenu(view, rect) {
    if (!isRect(rect)) return;
    const model = this.mediaModel();
    if (!model) return;
    const origin = view.getBounds();
    this.openMenu({ kind: "media" }, model, {
      x: endX({ x: origin.x + rect.x, width: rect.width }),
      y: origin.y + rect.y + rect.height + 4,
    });
  },

  /**
   * The media button right-clicked (in `view`, at `rect` there): its menu,
   * under it, to put the controls in the sidebar (unless it's turned off) or
   * take them out of the toolbar.
   *
   * @param {UiView} view the view the button's in
   * @param {{ x: number, y: number, width: number, height: number }} rect the
   *   button's, in its view
   */
  openMediaButtonMenu(view, rect) {
    if (!isRect(rect) || this.mediaPlace() !== "strip") return;
    const origin = view.getBounds();
    const items = [
      ...(Mosaic.sidebar.settings().enabled
        ? [{ id: "sidebar", label: t("shell-media-to-sidebar"), icon: "sidebar" }]
        : []),
      { id: "off", label: t("shell-media-remove"), icon: "unpin" },
    ];
    this.openMenu(
      { kind: "media-button" },
      { items },
      { x: endX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 },
    );
  },

  /**
   * What was chosen in the media button's menu: 'sidebar' (the controls put
   * there) or 'off' (nowhere).
   *
   * @param {string} type
   */
  runMediaButtonAction(type) {
    this.closeMenu({ refocus: false });
    if (type === "sidebar" || type === "off") this.setMediaPlace(type);
  },

  /**
   * The media list's model: a row for each tab with sound; null if none has.
   *
   * @returns {{ items: object[], wide: boolean }|null}
   */
  mediaModel() {
    const items = this.mediaSessions().map((s) => ({ kind: "media", ...s }));
    return items.length ? { items, wide: true } : null;
  },

  /**
   * Something done in the media list (`arg`: { key, action, value }, as JSON):
   * done to its tab (Media.act); going to it puts the list away.
   *
   * @param {string} type 'media'
   * @param {string|null} arg
   */
  runMediaAction(type, arg) {
    let act = null;
    try {
      act = JSON.parse(arg);
    } catch {}
    if (type !== "media" || !act || typeof act !== "object") return;
    if (act.action === "show") this.closeMenu({ refocus: false });
    Mosaic.media.act(String(act.key), String(act.action), Number(act.value), this);
  },

  /**
   * Something done in the sidebar's Media panel, as runMediaAction.
   *
   * @param {object} act { key, action, value }
   */
  sidebarMediaAct(act) {
    if (!act || typeof act !== "object") return;
    Mosaic.media.act(String(act.key), String(act.action), Number(act.value), this);
  },

  /**
   * Tabs' sound changed (Media.sys.mjs): the media button, its list if it's
   * open (put away once there's nothing to list), and the sidebar's Media
   * panel and icon follow.
   */
  mediaChanged() {
    if (this.window.closed) return;
    this.sendStateSoon();
    if (this.menu?.kind === "media") {
      const model = this.mediaPlace() === "strip" ? this.mediaModel() : null;
      if (model) this.menuView.webContents.send("menu:update", withKeyLabels(model));
      else this.closeMenu({ refocus: "back" });
    }
    if (!this.sidebar) return;
    const had = Boolean(this.sidebarMediaShown);
    this.sidebarMediaShown = this.mediaInSidebar();
    if (had !== this.sidebarMediaShown) this.sidebarSettingsChanged?.(SETTING);
    this.sidebarChanged?.("media");
  },
};
