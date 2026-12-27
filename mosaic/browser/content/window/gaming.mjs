// @ts-check
/**
 * @file
 * Gaming mode in a window (part of a window's Shell: shell.mjs; what it does
 * is Gaming.sys.mjs's): its button in the tab strip, left of the media
 * button, there while it's on (unless it's not wanted: Settings > Gaming
 * mode), with what it's doing and the browser's readings in its menu, and
 * its own menu (moving it to the sidebar, or removing it); its panel in the
 * sidebar (sidebar/, ui/sidebar.js), if that's turned on (Settings >
 * Sidebar); and its commands in the palette. The window also tells gaming
 * mode when it comes to the front (nothing's limited from that moment), and
 * which of its pages are heard (they're limited less).
 */
import { Mosaic, isRect, endX, withKeyLabels, t } from "./common.mjs";

const PANEL_WATCH_FOR = 5000; // ms the readings are measured after the sidebar's panel last asked for them

/**
 * `bytes` as text: in GB from 1 GB, in MB under it (as a tab's preview has
 * memory: ui/preview.js), none as 0 MB.
 *
 * @param {number} bytes
 * @returns {string}
 */
function sizeText(bytes) {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) return t("shell-preview-gigabytes", { size: mb / 1024 });
  return mb >= 100 || mb < 0.05
    ? t("shell-preview-megabytes", { size: Math.round(mb) })
    : t("shell-preview-megabytes-tenths", { size: mb });
}

/**
 * The Shell's part for gaming mode.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /** Told as gaming mode turns on or off, makes way or stops, or its readings change. */
  startGaming() {
    // (Any window of ours in front, a pop-up too: the browser's in front.)
    this.gamingLook = () => Mosaic.gaming.look();
    this.window.addEventListener("activate", this.gamingLook);
    if (this.popup) return;
    this.stopGamingListen = Mosaic.gaming.onChange(() => this.gamingChanged());
  },

  /** No more told (the window's closing), and no more readings asked for. */
  stopGaming() {
    this.window.removeEventListener("activate", this.gamingLook);
    this.stopGamingListen?.();
    this.stopGamingListen = null;
    this.stopPanelWatch?.();
  },

  /**
   * The processes of this window's pages that are heard: a tab playing
   * sound, or in a call (with the camera, the microphone or the screen, or
   * connected to someone), each of its frames' processes. Gaming mode
   * leaves them more than other pages (Gaming.sys.mjs: measure), so music
   * and voices aren't broken up.
   *
   * @returns {Set<number>} process ids
   */
  gamingHeardPids() {
    const pids = new Set();
    for (const tab of this.tabs.values()) {
      if (this.asleep(tab)) continue;
      const browser = tab.gtab.linkedBrowser;
      let heard = Boolean(tab.gtab.soundPlaying);
      try {
        heard ||= Boolean(this.window.webrtcUI?.browserHasStreams(browser));
      } catch {}
      try {
        heard ||= Boolean(browser?.browsingContext?.currentWindowGlobal?.hasActivePeerConnections());
      } catch {}
      if (!heard) continue;
      for (const context of /** @type {CanonicalBrowsingContext[]} */ (
        browser?.browsingContext?.getAllBrowsingContextsInSubtree() ?? []
      )) {
        const pid = context.currentWindowGlobal?.osPid;
        if (pid > 0) pids.add(pid);
      }
    }
    return pids;
  },

  /**
   * The gaming button's state, for the strip: null while it isn't there
   * (gaming mode's off, or its button isn't wanted); else whether it's
   * making way now, and what for.
   *
   * @returns {{ active: boolean, why: string, program: string }|null}
   */
  gamingState() {
    if (this.popup) return null;
    const now = Mosaic.gaming.state();
    if (!now.on || !Mosaic.gaming.settings().button) return null;
    return { active: now.active, why: now.why, program: now.program };
  },

  /**
   * Gaming mode changed: the strip's button drawn again if it's changed, its
   * menu if it's open, and the sidebar's panel if it shows.
   */
  gamingChanged() {
    const key = JSON.stringify(this.gamingState());
    if (key !== this.gamingKey) {
      this.gamingKey = key;
      this.sendState();
    }
    if (this.menu?.kind === "gaming") this.menuView.webContents.send("menu:update", withKeyLabels(this.gamingModel()));
    this.sidebarChanged?.("gaming");
  },

  /**
   * What it's doing, in words: on for a game (its file's name), on by hand,
   * or off; and, while it's on, whether it's making way now or waits while
   * the browser's in front.
   *
   * @returns {{ status: string, detail: string }}
   */
  gamingWords() {
    const now = Mosaic.gaming.state();
    if (!now.on)
      return { status: t("shell-gaming-off"), detail: Mosaic.gaming.settings().auto ? t("shell-gaming-off-auto") : "" };
    return {
      status: now.why === "auto" ? t("shell-gaming-on-for", { program: now.program }) : t("shell-gaming-on-by-hand"),
      detail: now.active ? t("shell-gaming-active") : t("shell-gaming-paused"),
    };
  },

  /**
   * The browser's readings, each with its limit if there's one: the
   * processor, memory, the graphics card and its memory; and how many tabs
   * it's put to rest. Each value '' while it's still being measured.
   *
   * @returns {Array<{ id: string, label: string, value: string, limit: string }>}
   */
  gamingReadings() {
    const r = Mosaic.gaming.state().readings;
    const s = Mosaic.gaming.settings();
    const percent = (/** @type {number} */ value) => t("settings-percent", { value: Math.round(value) });
    const rows = [
      {
        id: "cpu",
        label: t("shell-gaming-processor"),
        value: r?.cpu == null ? "" : percent(r.cpu),
        limit: s.cpuLimit ? percent(s.cpuLimit) : "",
      },
      {
        id: "ram",
        label: t("shell-gaming-memory"),
        value: r?.ram == null ? "" : sizeText(r.ram),
        limit: s.ramLimit ? sizeText(s.ramLimit * 1024 ** 3) : "",
      },
      { id: "gpu", label: t("shell-gaming-graphics"), value: r?.gpu == null ? "" : percent(r.gpu), limit: "" },
      {
        id: "vram",
        label: t("shell-gaming-graphics-memory"),
        value: r?.vram == null ? "" : sizeText(r.vram),
        limit: s.vramLimit ? sizeText(s.vramLimit * 1024 ** 3) : "",
      },
    ];
    // (On Linux, some graphics cards' drivers don't tell: NVIDIA's.)
    const untold = Services.appinfo.OS === "Linux" && r?.vram === null;
    return untold ? rows.filter(({ id }) => id !== "gpu" && id !== "vram") : rows;
  },

  /**
   * The gaming button's menu, under it: what it's doing, the browser's
   * readings (measured while it's open), and turning it off, leaving the
   * game out, or its settings.
   *
   * @param {UiView} view the strip's view
   * @param {Rect} rect the button's, in it
   */
  openGamingMenu(view, rect) {
    if (!isRect(rect) || !this.gamingState()) return;
    const origin = view.getBounds();
    const stop = Mosaic.gaming.watch(() => {});
    if (
      !this.openMenu({ kind: "gaming", onClose: stop }, this.gamingModel(), {
        x: endX({ x: origin.x + rect.x, width: rect.width }),
        y: origin.y + rect.y + rect.height + 4,
      })
    )
      stop();
  },

  /**
   * The gaming button's menu's items (openGamingMenu).
   *
   * @returns {{ items: MenuEntry[] }}
   */
  gamingModel() {
    const now = Mosaic.gaming.state();
    const words = this.gamingWords();
    const measuring = t("shell-gaming-measuring");
    const readings = this.gamingReadings().map(
      /** @returns {MenuEntry} */ (row) => ({
        id: `reading-${row.id}`,
        label: row.label,
        hint: row.value
          ? row.limit
            ? t("shell-gaming-of-limit", { value: row.value, limit: row.limit })
            : row.value
          : measuring,
        disabled: true,
      }),
    );
    const rested = now.readings?.rested
      ? [
          {
            id: "reading-rested",
            label: t("shell-gaming-rested", { count: now.readings.rested }),
            icon: "sleep",
            disabled: true,
          },
        ]
      : [];
    return {
      items: [
        { id: "status", label: words.status, icon: "gamepad", strong: true, disabled: true },
        ...(words.detail ? [{ id: "detail", label: words.detail, disabled: true }] : []),
        "-",
        ...readings,
        ...rested,
        "-",
        now.on
          ? { id: "off", label: t("shell-gaming-turn-off"), icon: "stop" }
          : { id: "on", label: t("shell-gaming-turn-on"), icon: "play" },
        ...(now.why === "auto" && now.program
          ? [{ id: "leave-out", label: t("shell-gaming-leave-out", { program: now.program }), icon: "close" }]
          : []),
        { id: "settings", label: t("shell-gaming-settings"), icon: "settings" },
      ],
    };
  },

  /**
   * What was chosen in the gaming button's menu, or the sidebar's panel:
   * 'on', 'off', 'leave-out' (never for this game) or 'settings'.
   *
   * @param {string} type
   */
  runGamingAction(type) {
    const now = Mosaic.gaming.state();
    switch (type) {
      case "on":
        return Mosaic.gaming.turnOn();
      case "off":
        this.closeGamingMenu();
        return Mosaic.gaming.turnOff();
      case "leave-out":
        this.closeGamingMenu();
        return now.program && Mosaic.gaming.leaveOut(now.program);
      case "settings":
        this.closeGamingMenu();
        return this.openSettingsPage("gaming");
    }
    return undefined;
  },

  /** The gaming button's menu put away, if it's open. */
  closeGamingMenu() {
    if (this.menu?.kind === "gaming") this.closeMenu({ refocus: false });
  },

  /**
   * The gaming button's own menu (right-clicked), under it: moving it to the
   * sidebar (its panel there turned on, unless the sidebar's off) or
   * removing it.
   *
   * @param {UiView} view the strip's view
   * @param {Rect} rect the button's, in it
   */
  openGamingButtonMenu(view, rect) {
    if (!isRect(rect) || !this.gamingState()) return;
    const origin = view.getBounds();
    const items = [
      ...(Mosaic.sidebar.settings().enabled
        ? [{ id: "sidebar", label: t("shell-media-to-sidebar"), icon: "sidebar" }]
        : []),
      { id: "remove", label: t("shell-media-remove"), icon: "unpin" },
    ];
    this.openMenu(
      { kind: "gaming-button" },
      { items },
      { x: endX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 },
    );
  },

  /**
   * What was chosen in the gaming button's own menu: 'sidebar' (its panel
   * there instead) or 'remove'.
   *
   * @param {string} type
   */
  runGamingButtonAction(type) {
    this.closeMenu({ refocus: false });
    if (type === "sidebar") Mosaic.sidebar.set("panel.gaming", true);
    if (type === "sidebar" || type === "remove") Mosaic.gaming.set("button", false);
  },

  /**
   * What the sidebar's Gaming mode panel shows (ui/sidebar.js): what it's
   * doing, whether it's on, the readings, and the game it could leave out.
   * Asking keeps the readings measured a while (PANEL_WATCH_FOR): the panel
   * asks again as they change, while it shows.
   *
   * @returns {GamingPanel}
   */
  gamingPanel() {
    this.window.clearTimeout(this.panelWatchTimer);
    if (!this.stopPanelWatch) {
      const stop = Mosaic.gaming.watch(() => {});
      this.stopPanelWatch = () => {
        this.window.clearTimeout(this.panelWatchTimer);
        this.stopPanelWatch = null;
        stop();
      };
    }
    this.panelWatchTimer = this.window.setTimeout(() => this.stopPanelWatch?.(), PANEL_WATCH_FOR);
    const now = Mosaic.gaming.state();
    return {
      ...this.gamingWords(),
      on: now.on,
      active: now.active,
      available: Mosaic.gaming.AVAILABLE,
      program: now.why === "auto" ? now.program : "",
      readings: this.gamingReadings(),
      rested: now.readings?.rested ?? 0,
    };
  },

  /**
   * Something done in the sidebar's Gaming mode panel, as runGamingAction.
   *
   * @param {string} type
   */
  sidebarGamingAct(type) {
    if (["on", "off", "leave-out", "settings"].includes(type)) this.runGamingAction(type);
  },
};
