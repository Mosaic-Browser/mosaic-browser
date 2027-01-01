// @ts-check
/**
 * @file
 * Our interface's views in a browser window: each of its pages (the tab strip and toolbar, a pane's bar, the
 * menus, the palette...) in a view of its own over the pages, placed and
 * shown by the window (shell.mjs). Here a view is a frame in the window's
 * own document (browser.xhtml), positioned over the pages.
 *
 * Each page reaches what's behind it through its bridge (bridge.js), which
 * asks the window for a port (connect, below): the view it is, or for our
 * pages in tabs, the tab. What it sends goes to the window's handler for it;
 * what the window sends it (view.webContents.send) goes to its listeners.
 */

const UI = "chrome://mosaic/content/ui/";

/**
 * What's copied between a page and the window, so neither holds on to the
 * other's objects.
 *
 * @param {object} target the window (or global) it's copied for
 * @param {*} value
 * @returns {*} the copy, without its functions
 */
function copyFor(target, value) {
  return Cu.cloneInto(value, target, { cloneFunctions: false });
}

/**
 * One of our interface's views in a browser window: a page of ours (ui/) in a
 * frame over the window's pages, which the window's Shell places, shows and
 * hides, and sends messages to and has them from.
 */
export class UiView {
  /**
   * `file`: the page (ui/<file>); `layer`: its place over the pages (the
   * stacking order, see window.css); `onMessage(channel, args)`: what it
   * sends; `onInvoke(channel, args)`: what it asks, answered.
   *
   * @param {MosaicShell} shell
   * @param {string} name which view it is: 'shell', 'menu', 'sidebar'...
   * @param {string} file
   * @param {object} options
   * @param {string} options.layer
   * @param {(channel: string, args: *[], view: UiView) => *}
   *   options.onMessage
   * @param {((channel: string, args: *[], view: UiView) => *)|null}
   *   [options.onInvoke=null]
   * @param {boolean} [options.full=false] fills the window, shown from the
   *   start (the others start out of sight)
   */
  constructor(shell, name, file, { layer, onMessage, onInvoke = null, full = false }) {
    this.shell = shell;
    this.name = name;
    this.onMessage = onMessage;
    this.onInvoke = onInvoke;
    /** @type {((channel: string, args: *[]) => void)|null} the page's, once it's connected */
    this.deliver = null;
    /** @type {[string, *[]][]} what was sent before it was */
    this.queue = [];
    this.visible = false;
    this.bounds = { x: 0, y: 0, width: 0, height: 0 };
    const doc = shell.document;
    this.frame = /** @type {ViewFrame} */ (doc.createElementNS("http://www.w3.org/1999/xhtml", "iframe"));
    this.frame.className = `pb-view pb-${name}`;
    this.frame.setAttribute("data-layer", layer);
    this.frame.setAttribute("tabindex", "-1");
    // (The window's frames are its own and run in its process; they never
    // navigate anywhere but their page.)
    this.frame.setAttribute("src", UI + file);
    if (full) {
      this.frame.classList.add("pb-full");
      this.visible = true;
    } else {
      this.frame.toggleAttribute("data-out", true);
    }
    shell.viewHost.appendChild(this.frame);
    this.frame.pbView = this;
    // (The parts of it that move the window, as a title bar does, do: Firefox
    // only lets the window's own document have them otherwise.)
    try {
      this.frame.contentWindow.docShell.windowDraggingAllowed = true;
    } catch {}
    this.webContents = {
      send: (/** @type {string} */ channel, /** @type {*[]} */ ...args) => this.send(channel, args),
      focus: () => this.focus(),
      isFocused: () => this.isFocused(),
      isDestroyed: () => !this.frame.isConnected,
      reload: () => this.frame.contentWindow?.location.reload(),
    };
  }

  /**
   * The window of the view's page (its frame's).
   *
   * @type {Window|null}
   */
  get window() {
    return this.frame.contentWindow;
  }

  /**
   * `fn` each time the view's page has loaded (`once`: the next time only).
   * The frame's own load event doesn't come here: its page's does, on its
   * way in (and load events don't bubble), so it's caught going in, for the
   * page's document only (not its pictures').
   *
   * @param {() => void} fn
   * @param {object} [options]
   * @param {boolean} [options.once=false]
   */
  onLoad(fn, { once = false } = {}) {
    const listener = (/** @type {Event} */ event) => {
      if (event.target !== this.frame.contentDocument) return;
      if (once) this.frame.removeEventListener("load", listener, true);
      fn();
    };
    this.frame.addEventListener("load", listener, true);
  }

  /**
   * The page's bridge has connected (each time it loads).
   *
   * @param {(channel: string, args: *[]) => void} deliver gives the page a
   *   message; what was sent before now goes through it, in order
   */
  connected(deliver) {
    this.deliver = deliver;
    const queued = this.queue;
    this.queue = [];
    for (const [channel, args] of queued) this.send(channel, args);
  }

  /**
   * A message to the view's page: `channel`, with `args`. Before its bridge has
   * connected (or as its page goes), it's kept, and sent once it has.
   *
   * @param {string} channel
   * @param {*[]} args
   */
  send(channel, args) {
    const win = this.frame.contentWindow;
    if (!this.deliver || !win || Cu.isDeadWrapper(win)) {
      this.queue.push([channel, args]);
      return;
    }
    try {
      this.deliver(channel, copyFor(win, args));
    } catch (error) {
      // (Its page is going: what's sent waits for the next.)
      this.deliver = null;
      this.queue.push([channel, args]);
    }
  }

  /**
   * The view placed in the window: at `x`, `y`, `width` by `height` (rounded to
   * whole px).
   *
   * @param {object} bounds
   * @param {number} bounds.x
   * @param {number} bounds.y
   * @param {number} bounds.width
   * @param {number} bounds.height
   */
  setBounds({ x, y, width, height }) {
    this.bounds = {
      x: Math.round(x),
      y: Math.round(y),
      width: Math.max(0, Math.round(width)),
      height: Math.max(0, Math.round(height)),
    };
    const s = this.frame.style;
    s.left = `${this.bounds.x}px`;
    s.top = `${this.bounds.y}px`;
    s.width = `${this.bounds.width}px`;
    s.height = `${this.bounds.height}px`;
  }

  /**
   * Where the view is in the window, as setBounds put it (a copy).
   *
   * @returns {Rect}
   */
  getBounds() {
    return { ...this.bounds };
  }

  /**
   * Only what's in `rect` (in the window) showing of the view; all of it
   * for null. (Set after setBounds, which it's measured from.)
   *
   * @param {Rect|null} rect
   * @returns {*} nothing callers use
   */
  setClip(rect) {
    const s = this.frame.style;
    if (!rect || !this.bounds) return s.removeProperty("clip-path");
    const { x, y, width, height } = this.bounds;
    const top = Math.max(0, Math.round(rect.y) - y);
    const left = Math.max(0, Math.round(rect.x) - x);
    const right = Math.max(0, x + width - Math.round(rect.x + rect.width));
    const bottom = Math.max(0, y + height - Math.round(rect.y + rect.height));
    s.clipPath = `inset(${top}px ${right}px ${bottom}px ${left}px)`;
    return undefined;
  }

  /**
   * Only what's inside `clipPath` (a CSS clip-path, in the view) showing.
   *
   * @param {string} clipPath
   */
  setClipPath(clipPath) {
    this.frame.style.clipPath = clipPath;
  }

  /**
   * How much of the view shows through: `opacity` from 0 (nothing of it) to 1
   * (all of it, as it is by itself).
   *
   * @param {number} opacity
   */
  setOpacity(opacity) {
    if (opacity < 1) this.frame.style.opacity = String(Math.max(0, opacity));
    else this.frame.style.removeProperty("opacity");
  }

  /**
   * The view shown, or put out of sight (still laid out, its page still
   * running).
   *
   * @param {boolean} visible
   */
  setVisible(visible) {
    this.visible = Boolean(visible);
    // (Its hint goes with it: the pointer never leaves a hidden view's button.)
    if (!this.visible && this.shell.tip?.sender === this) this.shell.hideTip?.(this);
    // (Out of sight, still laid out: window.css.)
    this.frame.toggleAttribute("data-out", !this.visible);
  }

  /**
   * Whether the view is shown (setVisible).
   *
   * @returns {boolean}
   */
  getVisible() {
    return this.visible;
  }

  /** The keyboard to the view: its frame, and the page in it. */
  focus() {
    // (Given the keyboard: the frame, and the page in it.)
    this.frame.focus();
    this.frame.contentWindow?.focus();
  }

  /**
   * Whether the view has the keyboard: the window does, and it's in the view's
   * frame.
   *
   * @returns {boolean}
   */
  isFocused() {
    const doc = this.shell.document;
    return doc.hasFocus() && doc.activeElement === this.frame;
  }

  /**
   * A message from the page.
   *
   * @param {string} channel
   * @param {*[]} args
   * @returns {*} what the view's onMessage gave back; nothing if it threw
   */
  receive(channel, args) {
    try {
      return this.onMessage?.(channel, args, this);
    } catch (error) {
      console.error(`Mosaic Browser: ${this.name} ${channel}:`, error);
    }
    return undefined;
  }

  /**
   * What the page asks (`channel`, with `args`), answered by the view's
   * `onInvoke`. Fails if the view has none.
   *
   * @param {string} channel
   * @param {*[]} args
   * @returns {Promise<*>}
   */
  async answer(channel, args) {
    if (!this.onInvoke) throw new Error(`${this.name} answers nothing`);
    return this.onInvoke(channel, args, this);
  }

  /**
   * The view gone: its frame out of the window, and nothing more given to its
   * page.
   */
  destroy() {
    this.deliver = null;
    this.frame.remove();
  }
}

/**
 * The window end of a page's bridge (bridge.js asks for it with
 * window.Mosaic.connect): for one of the window's views, or for one of our
 * pages in a tab. Anything else gets nothing.
 *
 * @param {MosaicShell} shell
 * @returns {(pageWindow: Window, deliver: (channel: string, args: *[]) =>
 *   void) => ViewPort|null} connect:
 *   gives the page's bridge its port ({ send, invoke }), or null
 */
export function connector(shell) {
  return function connect(pageWindow, deliver) {
    try {
      const frame = /** @type {ViewFrame} */ (pageWindow.browsingContext?.embedderElement);
      if (!frame) return null;
      const href = String(pageWindow.location.href);
      if (!href.startsWith(UI)) return null;
      // One of the window's views.
      const view = frame.pbView;
      if (view && view.frame === frame && view.shell === shell) {
        view.connected(deliver);
        return {
          send: (/** @type {string} */ channel, /** @type {*[]} */ args) =>
            Promise.resolve().then(() => view.receive(channel, copyFor(globalThis, args))),
          invoke: (/** @type {string} */ channel, /** @type {*[]} */ args) =>
            Promise.resolve()
              .then(() => view.answer(channel, copyFor(globalThis, args)))
              .then((value) => copyFor(pageWindow, value ?? null)),
        };
      }
      // Our page in a tab of this window (its <browser>).
      const page = shell.ownPageConnected(frame, pageWindow, href, deliver);
      if (!page) return null;
      return {
        send: (/** @type {string} */ channel, /** @type {*[]} */ args) =>
          Promise.resolve().then(() => page.receive(channel, copyFor(globalThis, args))),
        invoke: (/** @type {string} */ channel, /** @type {*[]} */ args) =>
          Promise.resolve()
            .then(() => page.answer(channel, copyFor(globalThis, args)))
            .then((value) => copyFor(pageWindow, value ?? null)),
      };
    } catch (error) {
      console.error("Mosaic Browser: connect", error);
      return null;
    }
  };
}

export { UI };
