// @ts-check
/**
 * @file
 * Firefox's picture-in-picture window, ours: in our look (ui/pip.css, over
 * Firefox's player.css), and any size it's dragged to. (Firefox locks it to
 * the video's shape, Windows keeping it so as it's dragged: lockaspectratio,
 * as it opens. Without, the video's letterboxed in it, as Firefox's player
 * draws it: the whole of it, on black.)
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   Native: typeof import("chrome://mosaic/content/modules/Native.sys.mjs").Native,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  Native: "chrome://mosaic/content/modules/Native.sys.mjs",
});

const PLAYER_URI = "chrome://global/content/pictureinpicture/player.xhtml";
const SHEET = "chrome://mosaic/content/ui/pip.css";
// Shapes this near (width over height, as a fraction) are one video's: a new
// quality of it, say. Its window's left at the size the user made it.
const SAME_SHAPE = 0.02;
// A window narrower or shorter than this (px) hasn't been given its size yet.
const NO_SIZE = 10;

/**
 * Firefox's picture-in-picture window made ours as it opens: in our look, and
 * any size it's dragged to.
 */
export const PipPlayer = {
  players: new WeakSet(), // the windows made ours

  /** As the browser starts: each player as it opens. */
  init() {
    Services.ww.registerNotification((/** @type {*} */ win, topic) => {
      if (topic !== "domwindowopened") return;
      const loaded = (/** @type {Event} */ event) => {
        if (event.target !== win.document) return;
        win.removeEventListener("DOMContentLoaded", loaded);
        if (win.location.href === PLAYER_URI) this.adopt(win);
      };
      win.addEventListener("DOMContentLoaded", loaded);
    });
  },

  /**
   * A player's window (`win`) made ours, once: our look over Firefox's, no
   * longer kept to the video's shape, a size the user chose kept (keepSize),
   * and its corners rounded.
   *
   * @param {Window} win
   */
  adopt(win) {
    if (this.players.has(win)) return;
    this.players.add(win);
    try {
      win.windowUtils.loadSheetUsingURIString(SHEET, win.windowUtils.AUTHOR_SHEET);
    } catch (error) {
      console.error("Mosaic Browser: picture-in-picture's look", error);
    }
    try {
      win.docShell.treeOwner
        .QueryInterface(Ci.nsIInterfaceRequestor)
        .getInterface(Ci.nsIAppWindow)
        .lockAspectRatio(false);
    } catch (error) {
      console.error("Mosaic Browser: picture-in-picture's size", error);
    }
    this.keepSize(win);
    // (Its corners rounded a little, as our windows' are: once Windows has
    // made it, which may be a moment after it loads.)
    let tries = 0;
    const round = () => {
      if (win.closed || lazy.Native.roundCorners(win) || ++tries > 10) return;
      win.setTimeout(round, 100);
    };
    round();
  },

  /**
   * Firefox fits the window to its video again whenever the video's size
   * changes (PictureInPicture:Resize: another quality of it, or another
   * video): only for another shape, so a size the user chose stays.
   *
   * @param {Window} win a player's
   */
  keepSize(win) {
    const fit = win.resizeToVideo;
    if (typeof fit !== "function") return;
    // (Opened before its video had a size, the window has none yet (1 by 1,
    // seen headless): no shape to keep, and the first fit is the video's.
    // Taken for square, a square video's would never be fitted.)
    const sized = win.outerWidth >= NO_SIZE && win.outerHeight >= NO_SIZE;
    let shape = sized ? win.outerWidth / win.outerHeight : null;
    win.resizeToVideo = (/** @type {{ width: number, height: number }} */ rect) => {
      const next = rect.width / rect.height;
      if (shape !== null && Number.isFinite(next) && Math.abs(next / shape - 1) < SAME_SHAPE) return;
      shape = Number.isFinite(next) ? next : null;
      fit(rect);
    };
  },
};
