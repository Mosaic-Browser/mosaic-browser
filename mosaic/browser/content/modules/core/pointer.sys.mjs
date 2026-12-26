// @ts-check
/**
 * @file
 * Where the pointer is, and which of its buttons are held, as our windows' own
 * events have it. For Linux, where nothing says where the pointer is on the
 * screen (Wayland keeps it from apps): Native.sys.mjs answers from this there.
 *
 * A window hears of the pointer while it's over it, over a page too (Firefox's
 * window sees a page's mouse events on their way to it), and, with a button
 * held from a press in it, wherever it goes. Over another window it hears
 * nothing, only that it left.
 */

/**
 * What was last seen of the pointer: the window it was seen in, where (CSS px
 * from the top left of its content), whether it's still in it or on a drag from
 * it, the buttons held (as MouseEvent.buttons), and whether it has something
 * with it (`drag`: a link, a picture, a file).
 *
 * @typedef {{ window: Window, x: number, y: number, here: boolean, buttons: number, drag: boolean }} Seen
 */

const MOUSE = ["mousemove", "mousedown", "mouseup", "mouseover", "mouseleave"];
const DRAG = ["dragover", "dragleave", "drop", "dragend"]; // (which has no mouse events meanwhile)
// Where it is for a window it isn't in: far from anything of it.
const AWAY = -100000;
const MAIN = 1; // the main button, in MouseEvent.buttons

/** The pointer, as the windows watched tell of it. */
export class Pointer {
  /** Nothing seen of it yet. */
  constructor() {
    /** @type {Seen|null} */
    this.seen = null;
    this.deaf = false;
  }

  /**
   * `window` watched, until it closes.
   *
   * @param {Window} window
   */
  watch(window) {
    // (On its way in, so before any view of ours has it: one may ask at once,
    // a menu that a press closes, say.)
    const options = { capture: true };
    const see = (/** @type {Event} */ event) => this.see(window, /** @type {MouseEvent} */ (event));
    for (const type of [...MOUSE, ...DRAG]) window.addEventListener(type, see, options);
    window.addEventListener("unload", (event) => {
      if (event.target === window.document && this.seen?.window === window) this.seen = null;
    });
  }

  /**
   * What an event of the pointer's in `window` says of it.
   *
   * @param {Window} window
   * @param {MouseEvent} event
   */
  see(window, event) {
    if (this.deaf) return;
    const { type } = event;
    if (type === "mouseleave" || type === "dragleave" || type === "dragend") {
      // (An element of the window's left isn't the window left. After a drag
      // it's as if it had: it may have ended anywhere, and moving says where.)
      if (type === "mouseleave" && event.target !== window.document.documentElement) return;
      if (type === "dragleave" && event.relatedTarget) return;
      if (this.seen?.window !== window) return;
      this.seen = { ...this.seen, here: false, drag: false, buttons: type === "dragend" ? 0 : event.buttons };
      return;
    }
    this.seen = {
      window,
      // (From the screen's: an event in one of our views has its place in that.)
      x: event.screenX - window.mozInnerScreenX,
      y: event.screenY - window.mozInnerScreenY,
      here: true,
      buttons: type === "drop" ? 0 : event.buttons,
      drag: type === "dragover",
    };
  }

  /**
   * Whether something (a link, say) is being dragged over `window`, moving or
   * not: GTK says nothing of a drag that rests.
   *
   * @param {Window} window
   * @returns {boolean}
   */
  dragsOver(window) {
    return Boolean(this.seen?.drag && this.seen.here && this.seen.window === window);
  }

  /**
   * Where it is in `window`, in CSS px from the top left of its content: far
   * outside it if it isn't in it; null if it hasn't been seen at all.
   *
   * @param {Window} window
   * @returns {{ x: number, y: number }|null}
   */
  in(window) {
    if (!this.seen) return null;
    const { x, y, here } = this.seen;
    return here && this.seen.window === window ? { x, y } : { x: AWAY, y: AWAY };
  }

  /**
   * Where it was last seen on the screen, in physical px, as that window's
   * place on it is known (on Wayland it isn't: from the window's own corner);
   * null if it hasn't been.
   *
   * @returns {{ x: number, y: number }|null}
   */
  onScreen() {
    if (!this.seen || this.seen.window.closed) return null;
    const { window, x, y } = this.seen;
    const scale = window.devicePixelRatio || 1;
    return { x: (window.mozInnerScreenX + x) * scale, y: (window.mozInnerScreenY + y) * scale };
  }

  /**
   * Whether a button's held; null if it can't be told yet.
   *
   * @param {boolean} [main=false] the main one only
   * @returns {boolean|null}
   */
  held(main = false) {
    return this.seen ? (this.seen.buttons & (main ? MAIN : ~0)) !== 0 : null;
  }

  /** Its buttons let go, for all we'll hear of it (the system moves the window with it). */
  letGo() {
    if (this.seen) this.seen = { ...this.seen, buttons: 0 };
  }

  /**
   * `send` run, which sends a view of ours events made up for it: no word of
   * the pointer.
   *
   * @template T
   * @param {() => T} send
   * @returns {T}
   */
  unheard(send) {
    const was = this.deaf;
    this.deaf = true;
    try {
      return send();
    } finally {
      this.deaf = was;
    }
  }
}
