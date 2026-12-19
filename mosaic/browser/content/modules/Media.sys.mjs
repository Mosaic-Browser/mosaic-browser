// @ts-check
/**
 * @file
 * Every tab with sound, in every window, for the media controls
 * (window/media.mjs): those whose page has a player Firefox controls (playing,
 * or paused: Firefox lets one go a day after it's paused, or once it ends),
 * and those only playing sound (a call, a game), each with what it plays
 * (its page's media session: title, artist, artwork; or its tab's title),
 * whether it's playing, which of previous and next its page offers, and its
 * volume. Sidebar sites and custom panels too. What's done from the controls
 * (play, pause, previous, next, its volume, going to it) is done here.
 *
 * Firefox's controller for each tab (its top browsing context's
 * mediaController) is listened to once it's had sound, and taken again as
 * the tab's page moves to another process; the tabs are looked at again as
 * any of that changes, and every window told once what they show changed.
 *
 * Artwork is fetched with nothing of the user's (Icons.fetchBytes: no
 * cookies, no referrer, nowhere on this computer or its network, nothing on
 * the safe browsing lists), kept nowhere on disk, decoded only in the
 * decoder's sandboxed process, and kept in memory only while its tab plays
 * it. None for a Tor tab, which would be fetched past Tor: its site's icon
 * stands in, as for a tab whose page gives none.
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Decoder: typeof import("chrome://mosaic/content/modules/Decoder.sys.mjs").Decoder,
 *   fetchBytes: typeof import("chrome://mosaic/content/modules/Icons.sys.mjs").fetchBytes,
 *   sizeOf: typeof import("chrome://mosaic/content/modules/Icons.sys.mjs").sizeOf,
 *   Mosaic: typeof import("chrome://mosaic/content/modules/Mosaic.sys.mjs").Mosaic,
 *   webSite: typeof import("chrome://mosaic/content/modules/core/url.sys.mjs").webSite,
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Decoder: "chrome://mosaic/content/modules/Decoder.sys.mjs",
  fetchBytes: "chrome://mosaic/content/modules/Icons.sys.mjs",
  sizeOf: "chrome://mosaic/content/modules/Icons.sys.mjs",
  Mosaic: "chrome://mosaic/content/modules/Mosaic.sys.mjs",
  webSite: "chrome://mosaic/content/modules/core/url.sys.mjs",
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const CHANGED_AFTER = 120; // ms: changes that come together, looked at once
const ARTWORK_BOX = 96; // px: the artwork as it's kept (shown at 40, sharp at 2x)
const ARTWORK_BYTES = 2 * 1024 * 1024; // the most an artwork may be
const ARTWORK_TIMEOUT = 8000; // ms
export const SEEK = 10; // s: how far back and forward go (keep in sync with ui/media-rows.js)
const EVENTS = [
  "activated",
  "deactivated",
  "metadatachange",
  "playbackstatechange",
  "supportedkeyschange",
  "audiblechange",
];
const TAB_EVENTS = ["TabClose", "TabRemotenessChange", "TabBrowserDiscarded", "TabBrowserInserted"];
const SOUND = new Set(["soundplaying", "muted"]);

/**
 * The artwork to show of those a page gives: a web address, the smallest at
 * least ARTWORK_BOX across, else the largest (one whose size isn't said,
 * last). Firefox's own stand-in (a file of its own) never.
 *
 * @param {{ src?: string, sizes?: string, type?: string }[]} artwork the
 *   media session's
 * @returns {string|null} its address
 */
export function pickArtwork(artwork) {
  const usable = (Array.isArray(artwork) ? artwork : []).filter((a) => /^https?:\/\//i.test(String(a?.src ?? "")));
  const rank = (/** @type {{ sizes?: string }} */ a) => {
    const size = lazy.sizeOf(a.sizes);
    if (!size) return 1e6;
    return size >= ARTWORK_BOX ? size - ARTWORK_BOX : 1e5 - size;
  };
  return usable.sort((a, b) => rank(a) - rank(b))[0]?.src ?? null;
}

/**
 * A tab with sound: its window's Shell, our tab, and where it is (`site`: a
 * sidebar site's id, or null).
 *
 * @typedef {{ shell: MosaicShell, tab: MosaicTab, site: string|null }} Sounding
 */

/**
 * The tabs with sound, and what's done with them.
 */
export const Media = {
  listeners: new Set(),
  watched: new WeakSet(), // controllers listened to
  windows: new WeakSet(), // windows whose tabs are listened to
  seen: new Map(), // key -> when it was first listed (newest first)
  artwork: new Map(), // address -> data: address, null (none to be had), or a promise
  watchedTabs: new WeakSet(), // Firefox's tabs whose controller's been asked for
  timer: /** @type {number|null} */ (null),
  told: "", // what was last told (as JSON), so the same isn't told again
  list: /** @type {MosaicMediaSession[]} */ ([]),

  /**
   * `fn()` each time the tabs with sound, or what they show, change.
   *
   * @param {() => void} fn
   * @returns {() => void} stops it
   */
  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  },

  /**
   * A window's tabs listened to, for sound starting and stopping, being
   * muted, and their pages moving to another process or going (once a
   * window).
   *
   * @param {MosaicShell} shell the window's Shell
   */
  watchWindow(shell) {
    const window = shell.window;
    if (this.windows.has(window)) return;
    this.windows.add(window);
    const container = shell.gBrowser?.tabContainer;
    if (!container) return;
    container.addEventListener("TabAttrModified", (/** @type {CustomEvent} */ e) => {
      if ((e.detail?.changed ?? []).some((/** @type {string} */ name) => SOUND.has(name))) this.changed();
    });
    for (const type of TAB_EVENTS) container.addEventListener(type, () => this.changed());
    this.changed();
  },

  /**
   * Something changed: the tabs looked at again in a moment (CHANGED_AFTER),
   * once for however many changes come meanwhile.
   */
  changed() {
    if (this.timer) return;
    this.timer = lazy.setTimeout(() => {
      this.timer = null;
      this.refresh();
    }, CHANGED_AFTER);
  },

  /**
   * The tabs looked at now, and everyone told if what they show changed.
   */
  refresh() {
    /** @type {MosaicMediaSession[]} */
    let list = [];
    try {
      list = this.collect();
    } catch (error) {
      console.error("Mosaic Browser: media", error);
    }
    this.list = list;
    const now = JSON.stringify(list);
    if (now === this.told) return;
    this.told = now;
    for (const fn of [...this.listeners]) {
      try {
        fn();
      } catch (error) {
        console.error("Mosaic Browser: media", error);
      }
    }
  },

  /**
   * Each window's tabs (and sidebar sites) with sound: the window's Shell,
   * our tab, and where it is (`site`: a sidebar site's id, or null).
   *
   * @returns {Sounding[]}
   */
  tabs() {
    /** @type {Sounding[]} */
    const found = [];
    lazy.Mosaic.forEachShell((shell) => {
      if (shell.window.closed || shell.abandoned) return;
      shell.uid ??= lazy.Mosaic.ids.window = (lazy.Mosaic.ids.window ?? 0) + 1;
      for (const tab of shell.tabs?.values() ?? []) found.push({ shell, tab, site: null });
      for (const [site, tab] of shell.sidebarTabs ?? []) found.push({ shell, tab, site });
    });
    return found;
  },

  /**
   * `tab`'s Firefox controller, listened to (once each: a page moved to
   * another process has a new one); null if it has none (asleep, say).
   *
   * @param {MosaicTab} tab ours
   * @returns {MediaController|null}
   */
  controllerOf(tab) {
    /** @type {MediaController|null} */
    let controller = null;
    try {
      controller = tab.gtab?.linkedBrowser?.browsingContext?.mediaController ?? null;
    } catch {}
    if (controller && !this.watched.has(controller)) {
      this.watched.add(controller);
      for (const type of EVENTS) controller.addEventListener(type, () => this.changed());
    }
    return controller;
  },

  /**
   * What the media controls list, newest first: each tab that has a player
   * Firefox controls, or is playing sound.
   *
   * @returns {MosaicMediaSession[]} `state`:
   *   'playing', 'paused', or 'none' (sound, with no player to control)
   */
  collect() {
    /** @type {(MosaicMediaSession & { seen: number })[]} */
    const list = [];
    const wanted = new Set();
    const keys = new Set();
    for (const { shell, tab, site } of this.tabs()) {
      const gtab = tab.gtab;
      if (!gtab?.linkedBrowser) continue;
      // (A page whose sound hasn't started isn't asked: asking makes it a
      // controller.)
      const controller = gtab.soundPlaying || this.watchedTab(gtab) ? this.controllerOf(tab) : null;
      const active = Boolean(controller?.isActive);
      if (!active && !gtab.soundPlaying) continue;
      if (controller) this.watchedTabs.add(gtab);
      const key = `${shell.uid}:${site ? `site:${site}` : tab.id}`;
      keys.add(key);
      if (!this.seen.has(key)) this.seen.set(key, Date.now());
      let metadata = null;
      if (active) {
        try {
          metadata = controller.getMetadata();
        } catch {}
      }
      const supported = active ? [...(controller.supportedKeys ?? [])] : [];
      const url = shell.urlOf(tab);
      const mark = shell.markOf?.(tab) ?? null;
      const tor = Boolean(mark?.tor);
      const tabTitle = shell.titleOf(tab);
      // (Firefox's private windows have only its stand-in title: the tab's own is better.)
      const title = (!shell.private && String(metadata?.title ?? "").trim()) || tabTitle;
      const source = tor ? null : pickArtwork(metadata?.artwork);
      if (source) wanted.add(source);
      list.push({
        key,
        windowId: shell.uid,
        tabId: tab.id,
        site,
        title,
        artist: String(metadata?.artist ?? "").trim(),
        host: lazy.webSite(url) ?? "",
        artwork: source ? this.artworkFor(source, url) : null,
        icon: shell.faviconOf(tab) || null,
        state: active ? (controller.isPlaying ? "playing" : "paused") : "none",
        keys: {
          previous: supported.includes("previoustrack"),
          next: supported.includes("nexttrack"),
          back: supported.includes("seekbackward"),
          forward: supported.includes("seekforward"),
        },
        volume: Number.isFinite(tab.volume) ? tab.volume : 1,
        muted: Boolean(gtab.muted),
        tor,
        seen: this.seen.get(key),
      });
    }
    for (const key of this.seen.keys()) if (!keys.has(key)) this.seen.delete(key);
    // (What's no longer shown, let go of.)
    for (const source of this.artwork.keys()) if (!wanted.has(source)) this.artwork.delete(source);
    // (Newest first, each staying where it is as it's paused and played: a
    // row doesn't move from under the pointer.)
    return list.sort((a, b) => b.seen - a.seen).map(({ seen, ...entry }) => entry);
  },

  /**
   * Whether `gtab`'s controller has been asked for already (so it's looked at
   * once its sound has stopped too: it's paused).
   *
   * @param {Element} gtab
   * @returns {boolean}
   */
  watchedTab(gtab) {
    return this.watchedTabs.has(gtab);
  },

  /**
   * `source`'s artwork, as it's shown (a PNG, as a data: address), if it's
   * been had; fetched if it hasn't been asked for yet (everyone told once
   * it's here). Null until then, or if it can't be had.
   *
   * @param {string} source its address
   * @param {string} page the address of the page that gives it
   * @returns {string|null}
   */
  artworkFor(source, page) {
    const had = this.artwork.get(source);
    if (typeof had === "string") return had;
    if (had !== undefined) return null; // (on its way, or none to be had)
    const site = (() => {
      try {
        return new URL(page).origin;
      } catch {
        return source;
      }
    })();
    const fetching = (async () => {
      const got = await lazy.fetchBytes(source, ARTWORK_BYTES, site, { timeout: ARTWORK_TIMEOUT, store: false });
      if (!got?.bytes) return null;
      return lazy.Decoder.instance.dataUrl(got.bytes, got.type || "image/jpeg", { box: ARTWORK_BOX });
    })();
    this.artwork.set(source, fetching);
    fetching
      .catch(/** @returns {null} */ () => null)
      .then((url) => {
        if (this.artwork.get(source) !== fetching) return; // (let go of meanwhile)
        this.artwork.set(source, url || null);
        if (url) {
          this.told = "";
          this.changed();
        }
      });
    return null;
  },

  /**
   * What the controls list now, as last looked at.
   *
   * @returns {MosaicMediaSession[]} as collect gives them
   */
  sessions() {
    return this.list;
  },

  /**
   * The tab `key` names (as collect gave it), with its window.
   *
   * @param {string} key
   * @returns {Sounding|null}
   */
  find(key) {
    const entry = this.list.find((e) => e.key === key);
    if (!entry) return null;
    return (
      this.tabs().find(
        ({ shell, tab, site }) =>
          shell.uid === entry.windowId && (entry.site ? site === entry.site : tab.id === entry.tabId),
      ) ?? null
    );
  },

  /**
   * Something done from the media controls to tab `key`: 'show' (its tab
   * shown, its window brought forward; a sidebar site's panel opened),
   * 'play', 'pause', 'previous', 'next', 'back' and 'forward' (SEEK seconds),
   * 'mute' (or unmute), 'volume'
   * (`value`, 0 to 1; raised above 0, a muted tab's heard again).
   *
   * @param {string} key
   * @param {string} action
   * @param {number} [value]
   * @param {MosaicShell} [from=null] the Shell whose controls it came from
   * @returns {boolean} whether there was such a tab
   */
  act(key, action, value, from = null) {
    const found = this.find(String(key));
    if (!found) return false;
    const { shell, tab, site } = found;
    const controller = this.controllerOf(tab);
    // (A paused tab's page may have hibernated meanwhile, frozen: woken
    // first, so it hears play, previous or next.)
    if (["play", "previous", "next", "back", "forward"].includes(action) && tab.hibernating) shell.wakeTab?.(tab);
    try {
      switch (action) {
        case "show":
          if (site) shell.showSidebarPanel?.(`site:${site}`);
          else shell.showTab(tab);
          shell.applyLayout?.();
          if (shell !== from) shell.window.focus();
          break;
        case "play":
          controller?.play();
          break;
        case "pause":
          controller?.pause("user");
          break;
        case "previous":
          controller?.prevTrack();
          break;
        case "next":
          controller?.nextTrack();
          break;
        case "back":
          controller?.seekBackward(SEEK);
          break;
        case "forward":
          controller?.seekForward(SEEK);
          break;
        case "mute":
          shell.setMuted([tab], !tab.gtab.muted);
          break;
        case "volume": {
          const level = Number(value);
          if (!Number.isFinite(level)) return true;
          shell.setVolume([tab], level);
          if (tab.gtab.muted && level > 0) shell.setMuted([tab], false);
          break;
        }
        default:
          return true;
      }
    } catch (error) {
      console.error("Mosaic Browser: media", error);
    }
    this.changed();
    return true;
  },
};
