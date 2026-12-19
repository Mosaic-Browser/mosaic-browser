// @ts-check
/**
 * @file
 * Tabs resting out of sight (hibernating, sleeping), their sound and volume
 * (Part of a window's Shell: shell.mjs.)
 *
 * Like Edge's sleeping tabs, tabs out of sight rest at two depths:
 *  - Hibernating: the page is frozen (its timers, animation frames and sound
 *    stop: MosaicPageChild) and its process's memory handed to Windows to
 *    keep on disk (Native.emptyWorkingSet), unless a page showing shares the
 *    process. It wakes instantly, exactly as it was.
 *  - Sleeping: the page is closed (Firefox's discarding), its history kept.
 *    It wakes by loading again where it was.
 * A tab left in the background hibernates after a while and sleeps after a
 * longer one (Settings > Tabs; core/rest-times.js), unless it's playing
 * sound or pinned; or either from its menu, the tab in front too. A tab
 * wakes as soon as it's shown (applyLayout); unless it's held: put to rest
 * while it showed, or any, with "Keep resting tabs asleep" (keepAsleep).
 * A held tab shows blurred under a card with a Wake up button (coverRest):
 * a hibernating one its frozen page, a sleeping one the picture of it last
 * taken. A sleeping one has no page, and Firefox's selected tab must have
 * one, and loads it as it's selected: it's given an empty one, and kept
 * from loading it (quietSelect).
 */
import { Mosaic, t } from "./common.mjs";

const { Native } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Native.sys.mjs");
const { TabStateFlusher } = ChromeUtils.importESModule(
  "moz-src:///browser/components/sessionstore/TabStateFlusher.sys.mjs",
);
const { restMs, restCheckEvery } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/core/rest-times.sys.mjs",
);
const { Settings } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Settings.sys.mjs");

const RETRIM_AFTER = 20_000; // ms after hibernating to move its memory out of RAM again
const VOLUME_TIP_FOR = 1200; // ms the volume's hint stays after the wheel's last turn over a sound icon

/**
 * A message to every frame of a tab's page (MosaicPageChild).
 *
 * @param {MosaicTab} tab
 * @param {string} name the message's name ('MosaicPage:Freeze',
 *   'MosaicPage:Volume')
 * @param {object} data
 */
function tellFrames(tab, name, data) {
  const top = tab.gtab.linkedBrowser?.browsingContext;
  if (!top) return;
  for (const context of /** @type {CanonicalBrowsingContext[]} */ (top.getAllBrowsingContextsInSubtree())) {
    try {
      context.currentWindowGlobal?.getActor("MosaicPage").sendAsyncMessage(name, data);
    } catch {}
  }
}

/**
 * The Shell's methods for tabs resting: hibernating, sleeping and waking them,
 * holding one at rest under its cover, and their sound and volume.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * As the window starts: the check for tabs to put to rest begins
   * (scheduleRest), and a quiet select is kept from Firefox (watchQuietSelect).
   */
  startResting() {
    this.watchQuietSelect();
    this.scheduleRest();
  },

  /** As the window goes: the check for tabs to put to rest stops. */
  stopResting() {
    this.window.clearInterval(this.restTimer);
  },

  /**
   * The check for tabs to put to rest (restTabs), every so often, by the times
   * in Settings > Tabs; set again when those change.
   */
  scheduleRest() {
    this.window.clearInterval(this.restTimer);
    this.restTimer = this.window.setInterval(() => this.restTabs(), restCheckEvery(this.store));
  },

  /**
   * Each tab out of sight long enough hibernates, or sleeps (the times in
   * Settings > Tabs). Not one playing sound, pinned, kept awake (keptAwake) or
   * asleep already; none at all with resting turned off.
   */
  restTabs() {
    if (!this.store.getSetting("restTabs", true)) return;
    const hibernateAfter = restMs(this.store, "hibernateAfter");
    const sleepAfter = restMs(this.store, "sleepAfter");
    const now = Date.now();
    const shown = new Set(this.geometry.panes.map((p) => p.tabId));
    let slept = false;
    for (const tab of this.tabs.values()) {
      if (!tab.hiddenAt || this.asleep(tab) || tab.gtab.soundPlaying || shown.has(tab.id)) continue;
      if (this.groupForTab(tab.id)?.pinned || this.keptAwake(tab)) continue;
      const idle = now - tab.hiddenAt;
      if (idle >= sleepAfter) {
        this.sleepTab(tab);
        slept = true;
      } else if (idle >= hibernateAfter && !tab.hibernating) this.hibernateTab(tab);
    }
    if (slept) this.dropSleepingBars();
  },

  /**
   * The tabs gaming mode may put to rest over its memory limits
   * (Gaming.sys.mjs: relieve), whatever Settings > Tabs says: those out of
   * sight and not asleep, but none playing sound, pinned or kept awake, as
   * restTabs has it. (Some can only hibernate: canSleep.)
   *
   * @returns {MosaicTab[]} tabs, each with `hiddenAt`
   */
  tabsToRestForGaming() {
    const shown = new Set(this.geometry.panes.map((p) => p.tabId));
    return [...this.tabs.values()].filter(
      (tab) =>
        tab.hiddenAt &&
        !this.asleep(tab) &&
        !tab.gtab.soundPlaying &&
        !shown.has(tab.id) &&
        !this.groupForTab(tab.id)?.pinned &&
        !this.keptAwake(tab),
    );
  },

  /**
   * A split out of sight whose tabs are all asleep lets its panes' bars go
   * too; they're made again when it's shown, pinned if they were.
   */
  dropSleepingBars() {
    for (const group of this.groups) {
      if (group.id === this.activeGroupId || !group.layout.isSplit) continue;
      if (!group.layout.tabs().every((id) => this.asleep(this.tabs.get(id)))) continue;
      for (const pane of group.layout.panes()) {
        const bar = this.bars.get(pane.id);
        if (!bar) continue;
        pane.barSticky = bar.sticky;
        this.dropBar(pane.id);
      }
    }
  },

  /**
   * A tab that doesn't rest: one in a call or sharing the camera, the
   * microphone or the screen, one playing in picture-in-picture, one that
   * asks before it's left (unsaved work), or one kept loaded (by an
   * extension, say).
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  keptAwake(tab) {
    const gtab = tab.gtab;
    const browser = gtab.linkedBrowser;
    if (gtab.pictureinpicture || gtab.undiscardable || browser?.hasBeforeUnload) return true;
    try {
      if (this.window.webrtcUI?.browserHasStreams(browser)) return true;
    } catch {}
    try {
      if (browser?.browsingContext?.currentWindowGlobal?.hasActivePeerConnections()) return true;
    } catch {}
    return false;
  },

  /**
   * Whether `tab` shows now: in a pane of the entry in front, as the layout
   * last placed them.
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  isShown(tab) {
    return this.geometry.panes.some((p) => p.tabId === tab.id);
  },

  /**
   * Whether `tab`, resting, stays so while it shows. (Woken by hand, a
   * sleeping tab isn't, though it's still loading: `awoken`, till it rests
   * again.)
   *
   * @param {MosaicTab|null|undefined} tab none: false
   * @returns {boolean}
   */
  holdsRest(tab) {
    return Boolean(
      tab &&
      !tab.awoken &&
      (this.asleep(tab) || tab.hibernating) &&
      (tab.held || this.store.getSetting("keepAsleep", false)),
    );
  },

  /**
   * `tab`, showing, put to rest where it is (`depth`: 'hibernate' or
   * 'sleep'), held so till it's woken; a picture of it taken first, for
   * its cover.
   *
   * @param {MosaicTab} tab
   * @param {string} depth 'hibernate' or 'sleep'
   */
  async restHere(tab, depth) {
    if (tab.restingHere || this.keptAwake(tab) || (depth === "sleep" && !this.canSleepHere(tab))) return;
    tab.restingHere = true;
    try {
      await this.thumbnail?.(tab);
    } finally {
      tab.restingHere = false;
    }
    if (!this.tabs.has(tab.id) || this.keptAwake(tab)) return;
    tab.held = true;
    if (depth === "sleep") this.sleepTab(tab, { here: true });
    else this.hibernateTab(tab, { here: true });
    this.applyLayout();
    if (tab === this.focusedTab()) this.focusPage();
  },

  /**
   * Whether a tab showing can sleep: Firefox's selected tab can't, so
   * another of the window's, with a page, stands in for it a moment.
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  canSleepHere(tab) {
    return this.canSleep(tab) && (!tab.gtab.selected || Boolean(this.standIn(tab)));
  },

  /**
   * Another of the window's tabs (Firefox's) to be its selected one while `tab`
   * goes to sleep: one with a page, a loaded one for choice; null if there's
   * none.
   *
   * @param {MosaicTab} tab
   * @returns {FirefoxTab|null} Firefox's
   */
  standIn(tab) {
    const others = [...this.gBrowser.tabs].filter((g) => g !== tab.gtab && !g.closing && g.linkedPanel);
    return others.find((g) => !g.hasAttribute("pending")) ?? others[0] ?? null;
  },

  /**
   * Firefox's selected tab made `gtab` without its TabSelect heard: a
   * sleeping tab's page isn't loaded as it would be (SessionStore), nor do
   * we take it for the user's choice (onTabSelect).
   *
   * @param {FirefoxTab} gtab Firefox's tab
   */
  quietSelect(gtab) {
    if (this.gBrowser.selectedTab === gtab) return;
    // (Its empty page made before it's selected: made as it's selected,
    // Firefox would load its own into it at once.)
    if (gtab.hasAttribute("pending") && !gtab.linkedPanel) {
      try {
        this.gBrowser.insertBrowser(gtab);
      } catch {}
    }
    this.selecting = true;
    this.selectingQuietly = true;
    try {
      this.gBrowser.selectedTab = gtab;
    } finally {
      this.selecting = false;
      this.selectingQuietly = false;
    }
  },

  /** (Heard before Firefox's own: window capture.) */
  watchQuietSelect() {
    this.window.addEventListener("TabSelect", (e) => this.selectingQuietly && e.stopPropagation(), true);
  },

  /**
   * A held tab's page, showing in `panel`: blurred, under its card (its
   * picture, a sleeping one's, behind it); or the card gone, it awake.
   *
   * @param {MosaicTab} tab
   * @param {Element} panel its page's panel (Firefox's)
   */
  coverRest(tab, panel) {
    let cover = /** @type {HTMLElement|null} */ (panel.querySelector(":scope > .pb-rest-cover"));
    if (!this.holdsRest(tab)) {
      panel.classList.remove("pb-resting");
      cover?.remove();
      return;
    }
    const sleeping = this.asleep(tab);
    panel.classList.add("pb-resting");
    if (!cover) {
      const html = (/** @type {string} */ name, /** @type {string} */ className) => {
        const el = this.document.createElementNS("http://www.w3.org/1999/xhtml", name);
        if (className) el.className = className;
        return el;
      };
      cover = html("div", "pb-rest-cover");
      const picture = html("div", "pb-rest-picture");
      const card = html("div", "pb-rest-card");
      const title = html("div", "pb-rest-title");
      const about = html("div", "pb-rest-about");
      const wake = /** @type {HTMLButtonElement} */ (html("button", "pb-rest-wake"));
      wake.type = "button";
      wake.addEventListener("click", () => this.wakeHeld(this.tabs.get(cover.dataset.tabId)));
      card.append(title, about, wake);
      cover.append(picture, card);
      panel.append(cover);
    }
    const kind = sleeping ? "sleeping" : "hibernating";
    if (cover.dataset.kind !== kind || cover.dataset.tabId !== tab.id) {
      cover.dataset.kind = kind;
      cover.dataset.tabId = tab.id;
      cover.querySelector(".pb-rest-title").textContent = t(`shell-rest-${kind}`);
      cover.querySelector(".pb-rest-about").textContent = t(`shell-rest-${kind}-about`);
      cover.querySelector(".pb-rest-wake").textContent = t("shell-menu-wake");
    }
    const picture = /** @type {HTMLElement} */ (cover.querySelector(".pb-rest-picture"));
    const image = sleeping && tab.thumbnail ? `url("${tab.thumbnail}")` : "none";
    if (picture.style.backgroundImage !== image) picture.style.backgroundImage = image;
  },

  /**
   * A held tab woken (its card's button, or its menu): shown as it was.
   *
   * @param {MosaicTab|undefined} tab none, or one gone since: nothing happens
   */
  wakeHeld(tab) {
    if (!tab || !this.tabs.has(tab.id)) return;
    tab.held = false;
    tab.awoken = true;
    this.wakeTab(tab, { load: true });
    this.applyLayout();
    if (tab === this.focusedTab()) this.focusPage();
  },

  /**
   * Hibernating: `tab`'s page frozen, and its process's memory moved out of RAM
   * a moment after (trimTab), and once more later. Not one showing (unless
   * `here`), hibernating or asleep already, or kept awake (keptAwake).
   *
   * @param {MosaicTab} tab
   * @param {object} options
   * @param {boolean} [options.here=false] though it's showing (restHere)
   */
  hibernateTab(tab, { here = false } = {}) {
    if (this.asleep(tab) || tab.hibernating || (this.isShown(tab) && !here) || this.keptAwake(tab)) return;
    tab.awoken = false;
    tab.hibernating = true;
    tellFrames(tab, "MosaicPage:Freeze", { frozen: true });
    this.sendState();
    const trim = () => tab.hibernating && this.tabs.get(tab.id) === tab && this.trimTab(tab);
    this.window.setTimeout(trim, 500);
    this.window.clearTimeout(tab.retrim);
    tab.retrim = this.window.setTimeout(trim, RETRIM_AFTER);
  },

  /**
   * A hibernating tab's process's memory goes out of RAM, unless the process
   * also has a page that's showing (tabs from one site share a process).
   * (Not a private or Tor tab's: frozen only, its memory not sent to Windows'
   * page file on disk.)
   *
   * @param {MosaicTab} tab
   * @returns {boolean} whether it went
   */
  trimTab(tab) {
    if (this.sandboxOf?.(tab)?.private) return false;
    const pid = this.pidOf?.(tab);
    if (!pid) return false;
    for (const shell of Mosaic.shells) {
      for (const other of shell.tabs.values()) {
        if (other === tab || shell.asleep(other) || !shell.isShown(other)) continue;
        if (shell.pidOf?.(other) === pid) return false;
      }
    }
    return Native.emptyWorkingSet(pid);
  },

  /**
   * (Firefox only discards a page from a page process: not one of ours.)
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  canSleep(tab) {
    return Boolean(tab.gtab.linkedBrowser?.isRemoteBrowser);
  },

  /**
   * Sleeping: Firefox discards the page (its history is kept, and it loads
   * again where it was once shown).
   * (Firefox brings a sleeping tab back from what it keeps of it, which for
   * a page only just loaded may not be there yet: it's asked for first, and
   * the tab sleeps once it's in.)
   *
   * @param {MosaicTab} tab
   * @param {object} options
   * @param {boolean} [options.here=false] though it's showing (restHere)
   */
  sleepTab(tab, { here = false } = {}) {
    if (
      this.asleep(tab) ||
      (this.isShown(tab) && !here) ||
      tab.fallingAsleep ||
      !this.canSleep(tab) ||
      this.keptAwake(tab)
    )
      return;
    if (tab.hibernating) {
      tab.hibernating = false;
      this.window.clearTimeout(tab.retrim);
    }
    tab.fallingAsleep = true;
    tab.awoken = false;
    TabStateFlusher.flush(tab.gtab.linkedBrowser)
      .catch(() => {})
      .then(() => {
        tab.fallingAsleep = false;
        if (
          !this.tabs.has(tab.id) ||
          this.asleep(tab) ||
          (this.isShown(tab) && !(here && tab.held)) ||
          this.keptAwake(tab)
        )
          return;
        // (Firefox's selected tab can't sleep: another stands in meanwhile;
        // it's selected again, without its page, as the layout's applied.)
        const selected = tab.gtab.selected;
        const other = selected && this.standIn(tab);
        if (selected && !other) return;
        if (other) this.quietSelect(other);
        try {
          this.gBrowser.discardBrowser(tab.gtab, false);
        } catch (error) {
          console.error("Mosaic Browser: putting a tab to sleep", error);
        }
        if (selected) {
          this.applyLayout();
          if (tab === this.focusedTab()) this.focusPage();
        }
        this.dropSleepingBars?.();
        this.sendStateSoon();
      });
  },

  /**
   * Brings `tab` back: a hibernating page unfrozen; a sleeping one loads
   * again once it's shown, or now (`load`, from its menu).
   *
   * @param {MosaicTab} tab
   * @param {object} options
   * @param {boolean} [options.load=false] a sleeping one loads now, not once
   *   it's shown
   */
  wakeTab(tab, { load = false } = {}) {
    if (tab.hibernating) {
      tab.hibernating = false;
      this.window.clearTimeout(tab.retrim);
      tellFrames(tab, "MosaicPage:Freeze", { frozen: false });
      this.applyVolume(tab);
      return;
    }
    if (!load || !this.asleep(tab)) return;
    try {
      if (!tab.gtab.linkedPanel) this.gBrowser.insertBrowser(tab.gtab);
      tab.gtab.dispatchEvent(
        new this.window.CustomEvent("TabSplitViewActivate", { bubbles: true, detail: { tabs: [tab.gtab] } }),
      );
    } catch {}
  },

  /**
   * The sound icon on a tab: mute it, or unmute it.
   *
   * @param {{ groupId?: string, tabId?: string }} subject an entry in the strip
   *   (all its tabs), or a tab in a pane's bar
   */
  toggleMute(subject) {
    const tabs = this.menuTabs(subject);
    if (tabs.length) this.setMuted(tabs, !tabs.every((t) => t.gtab.muted));
  },

  /**
   * `tabs` muted, or heard again (`muted`: which), and the UI told.
   *
   * @param {MosaicTab[]} tabs
   * @param {boolean} muted
   */
  setMuted(tabs, muted) {
    for (const tab of tabs) if (Boolean(tab.gtab.muted) !== muted) tab.gtab.toggleMuteAudio();
    this.sendState();
  },

  /**
   * `tabs`' volume, their pages playing at it from now (a sleeping one's once
   * it wakes).
   *
   * @param {MosaicTab[]} tabs
   * @param {number} volume 0 to 1 (kept within)
   */
  setVolume(tabs, volume) {
    for (const tab of tabs) {
      tab.volume = Math.max(0, Math.min(1, volume));
      this.applyVolume(tab);
    }
    Mosaic.media?.changed(); // (the media controls' sliders follow: media.mjs)
  },

  /**
   * The wheel over a tab's sound icon (in `view`, at `rect` there): its
   * volume `steps` steps up or down, by the step in Settings, onto the
   * step's marks (37% and a step of 5: up to 40%, down to 35%); turned up, a
   * muted tab is heard again, as with the menu's slider (turned down, it's
   * left muted). The level is shown in a hint by the icon for a moment.
   *
   * @param {{ groupId?: string, tabId?: string }} subject an entry in the strip
   *   (all its tabs), or a tab in a pane's bar
   * @param {number} steps a whole number, up (more than 0) or down; anything
   *   else: nothing happens
   * @param {Rect} rect the
   *   icon's place in `view`
   * @param {UiView} view the view the icon is in (the strip's, or a pane bar's)
   */
  stepVolume(subject, steps, rect, view) {
    const tabs = this.menuTabs(subject);
    if (!tabs.length || !Number.isInteger(steps) || !steps) return;
    const step = Settings.volumeStep();
    const now = Math.round((tabs[0].volume ?? 1) * 100);
    const from = steps > 0 ? Math.floor(now / step) * step : Math.ceil(now / step) * step;
    const level = Math.max(0, Math.min(100, from + steps * step));
    this.setVolume(tabs, level / 100);
    if (steps > 0 && level > 0 && tabs.some((t) => t.gtab.muted)) this.setMuted(tabs, false);
    this.showTip?.(view, t("prompts-volume", { level }), "", rect);
    this.window.clearTimeout(this.volumeTipTimer);
    this.volumeTipTimer = this.window.setTimeout(() => this.hideTip?.(view), VOLUME_TIP_FOR);
  },

  /**
   * Each frame of the tab's page plays its sound at the tab's volume (frames
   * that come later ask for it as they start: MosaicPageParent).
   *
   * @param {MosaicTab} tab
   */
  applyVolume(tab) {
    if (this.asleep(tab)) return;
    tellFrames(tab, "MosaicPage:Volume", { volume: tab.volume });
  },
};
