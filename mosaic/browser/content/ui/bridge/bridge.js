// @ts-check
/**
 * @file
 * How each page of our interface talks to what's behind it: a
 * `contextBridge` and an `ipcRenderer` (window.__bridge), with which each
 * page's part of the bridge (bridge/*.js, pages/bridge/*.js) gives the page
 * its `window.shell`, `window.pane`...
 *
 *   ipcRenderer.send(channel, ...args)    a message to what's behind the page
 *                                         (the window's Shell, or for our
 *                                         pages in tabs, Mosaic.sys.mjs)
 *   ipcRenderer.invoke(channel, ...args)  the same, answered (a promise)
 *   ipcRenderer.on(channel, callback)     messages from it
 *
 * Our pages are the browser's own (chrome://mosaic), in its own process:
 * what's behind them is reached directly, through the browser window they're
 * in (Mosaic.connect), not over IPC. What goes either way is copied
 * (structured clone), so neither side holds on
 * to the other's objects; and it arrives a moment later, never in the middle
 * of what sent it.
 *
 * HTML a page puts in with innerHTML is Firefox's to parse, as in any of
 * its own privileged pages: scripts, handler attributes and javascript:
 * links are taken out of it, and so are form controls (buttons, fields,
 * sliders), which the pages build with createElement instead.
 */
(() => {
  // (The browser window the page is in. Anything, to the checker: Firefox's
  // types don't say a page's own context has one.)
  /** @type {*} */
  const chromeWindow =
    /** @type {CanonicalBrowsingContext} */ (window.browsingContext)?.topChromeWindow ??
    /** @type {*} */ (window.docShell?.chromeEventHandler)?.documentGlobal ??
    window.parent;
  // (A page of ours in a tab; one that's a part of the window follows it.)
  ChromeUtils.importESModule('chrome://mosaic/content/modules/HighContrast.sys.mjs').followHighContrast(window);
  const listeners = new Map(); // channel -> Set of callbacks
  /** @type {[string, *[]][]} */
  const later = [];
  let flushing = false;
  // (Held until the page's own scripts have run and are listening.)
  let ready = document.readyState !== 'loading';
  if (!ready) {
    addEventListener(
      'DOMContentLoaded',
      () => {
        ready = true;
        flush();
      },
      { once: true },
    );
  }

  /**
   * Messages from behind the page, each to its listeners in turn.
   *
   * @param {string} channel
   * @param {*[]} args what was sent with it
   */
  function deliver(channel, args) {
    later.push([channel, args]);
    flush();
  }

  /**
   * The messages held given to their listeners, in the order they came, a
   * moment later (never in the middle of what sent them). Nothing while the
   * page is still loading, or while it's already under way; a listener that
   * throws doesn't stop the rest.
   */
  function flush() {
    if (flushing || !ready || !later.length) return;
    flushing = true;
    Promise.resolve().then(() => {
      while (later.length) {
        const [name, values] = later.shift();
        for (const callback of [...(listeners.get(name) ?? [])]) {
          try {
            callback({}, ...values); // (an event first, then what was sent)
          } catch (error) {
            console.error(error);
          }
        }
      }
      flushing = false;
    });
  }

  const port = chromeWindow?.Mosaic?.connect(window, deliver) ?? null;
  if (!port) console.error('Mosaic Browser: this page has no browser behind it');

  /** @type {MosaicBridge["ipcRenderer"]} */
  const ipcRenderer = Object.freeze({
    send(channel, ...args) {
      port?.send(String(channel), args);
    },
    invoke(channel, ...args) {
      return port ? port.invoke(String(channel), args) : Promise.reject(new Error('No browser behind this page'));
    },
    on(channel, callback) {
      if (!listeners.has(channel)) listeners.set(channel, new Set());
      listeners.get(channel).add(callback);
      return ipcRenderer;
    },
  });

  /** @type {MosaicBridge["contextBridge"]} */
  const contextBridge = Object.freeze({
    exposeInMainWorld(name, api) {
      const given = Object.freeze({ ...api });
      Object.defineProperty(window, name, { value: given, enumerable: true });
      return given;
    },
  });

  // (Which system it's on, as the pages' bridges ask it.)
  /** @type {MosaicBridge["process"]} */
  const process = Object.freeze({ platform: navigator.platform.startsWith('Mac') ? 'darwin' : 'win32' });

  Object.defineProperty(window, '__bridge', { value: Object.freeze({ contextBridge, ipcRenderer, process }) });
})();
