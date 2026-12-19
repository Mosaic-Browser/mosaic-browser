// @ts-check
/**
 * @file
 * Pictures from outside (a site's icon, a search engine's logo, a background
 * picture from a file or a link) are never decoded in the browser's own
 * process, which isn't sandboxed: our pages (the new tab page...) are in it.
 * They're decoded in a content process of their own, sandboxed as a site's
 * is: a hidden page (about:blank, a null principal's process, no other page
 * in it) in a windowless browser, as Firefox's background thumbnails have
 * one. Its actor (actors/MosaicDecoderChild.sys.mjs) is handed the bytes,
 * reads the picture's size first (a huge one isn't decoded), draws it no
 * larger than it's shown (an SVG rasterised there; an animated one's first
 * frame) and hands back only its pixels. Here those are checked and
 * written out afresh, as a PNG (or a JPEG, for a large photo): what our
 * pages show is only ever what we made. It fetches nothing (it's handed
 * bytes), so it's the same for a private tab's or Tor's. Made as it's first
 * needed, kept for the next picture, and closed after a while unused; if it
 * fails or crashes, there's no picture (it's never decoded here instead).
 */

/**
 * Loaded when first used. (Their types, for the checker.)
 *
 * @type {{
 *   setTimeout: typeof setTimeout,
 *   clearTimeout: typeof clearTimeout,
 * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  setTimeout: "resource://gre/modules/Timer.sys.mjs",
  clearTimeout: "resource://gre/modules/Timer.sys.mjs",
});

const GROUP = "mosaic-decoder"; // (its browser's message manager group: the actor's alone)
const HOST_URL = "chrome://global/content/backgroundPageThumbs.xhtml";
const START_TIMEOUT = 15000; // ms for its process to be there
const DECODE_TIMEOUT = 20000; // ms for a picture
const IDLE = 2 * 60 * 1000; // ms unused before its process is closed
const MAX_BYTES = 64 * 1024 * 1024;

/**
 * A picture decoded: its size and its pixels (RGBA).
 *
 * @typedef {{ width: number, height: number, pixels:
 *   Uint8ClampedArray<ArrayBuffer>, failed?: undefined }} Decoded
 */
/**
 * One that wasn't, and why ("big": larger than was asked for). (Which of
 * the two one is, the checker can't tell by its `pixels`: said where it's
 * known, a cast.)
 *
 * @typedef {{ failed: string, width?: undefined, height?: undefined,
 *   pixels?: undefined }} NotDecoded
 */

/**
 * A promise kept `ms` ms from now.
 *
 * @param {number} ms
 */
const wait = (ms) => new Promise((resolve) => lazy.setTimeout(resolve, ms));

/**
 * What `test` answers, once it answers something (it's asked every 20 ms).
 * Fails if it hasn't within `timeout` ms.
 *
 * @param {() => *} test asked until what it gives is truthy
 * @param {number} timeout ms
 * @returns {Promise<*>} what `test` gave
 */
async function until(test, timeout) {
  const end = Date.now() + timeout;
  for (;;) {
    const value = test();
    if (value) return value;
    if (Date.now() > end) throw new Error("timed out");
    await wait(20);
  }
}

/**
 * Bytes as base64.
 *
 * @param {Uint8Array} bytes
 * @returns {string}
 */
function bytesToBase64(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(binary);
}

/**
 * The decoder: the hidden page in a process of its own that pictures are
 * decoded in, and what's asked of it. There's one for the whole browser
 * (`Decoder.instance`).
 */
class DecoderImpl {
  /**
   * A decoder not started yet: its process is made when the first picture needs
   * it.
   */
  constructor() {
    this.ready = null; // promise of its <browser>
    this.host = null; // the windowless browser it's in
    this.browser = null;
    this.busy = 0;
    this.idleTimer = null;
    this.last = null; // where the last picture was decoded: { remoteType, pid } (the checks')
  }

  /**
   * A picture's pixels, decoded in the decoder's process: { width, height,
   * pixels } (RGBA, no larger than `box` px across and down), { failed:
   * 'big' } (more than `maxPixels`, not decoded), or null (it couldn't be).
   *
   * @param {Uint8Array} bytes the picture's file, as fetched or read (at most
   *   64 MB)
   * @param {string} type the MIME type it came with, if any
   * @param {object} options
   * @param {number} options.box px
   * @param {number} options.maxPixels the largest picture (width x height)
   *   that's decoded
   * @returns {Promise<Decoded|NotDecoded|null>} its pixels, or `failed`
   */
  async pixels(bytes, type, { box, maxPixels }) {
    if (Object.prototype.toString.call(bytes) !== "[object Uint8Array]" || !bytes.length || bytes.length > MAX_BYTES)
      return null;
    this.busy++;
    lazy.clearTimeout(this.idleTimer);
    try {
      const browser = await this.start();
      const global = browser.browsingContext?.currentWindowGlobal;
      const actor = global?.getActor("MosaicDecoder");
      if (!actor) return null;
      /** @type {number|undefined} */
      let timer;
      const answer = await Promise.race([
        actor.sendQuery("MosaicDecoder:Decode", { bytes, type: String(type ?? ""), box, maxPixels }),
        new Promise((resolve) => (timer = lazy.setTimeout(() => resolve(null), DECODE_TIMEOUT))),
      ]).finally(() => lazy.clearTimeout(timer));
      this.last = { remoteType: global.domProcess?.remoteType ?? null, pid: global.osPid };
      if (answer?.failed === "big") return { failed: "big" };
      return checked(answer, box);
    } catch {
      return null;
    } finally {
      if (!--this.busy) this.idleTimer = lazy.setTimeout(() => this.stop(), IDLE);
    }
  }

  /**
   * A picture as a data: address of a PNG we made, at most `box` px across
   * and down; or null.
   *
   * @param {Uint8Array} bytes
   * @param {string} type the MIME type it came with, if any
   * @param {object} options
   * @param {number} options.box px
   * @param {number} [options.maxPixels=4096 * 4096] the largest picture (width
   *   x height) that's decoded
   * @returns {Promise<string|null>} null too if the picture is larger than
   *   `maxPixels`
   */
  async dataUrl(bytes, type, { box, maxPixels = 4096 * 4096 }) {
    const got = await this.pixels(bytes, type, { box, maxPixels });
    if (!got?.pixels) return null;
    const png = await encode(/** @type {Decoded} */ (got), "image/png");
    return png && `data:image/png;base64,${bytesToBase64(png)}`;
  }

  /**
   * A picture to keep (a background): { bytes, type } of ours, a PNG if it's
   * see-through in places (and not too big as one), else a JPEG; or {
   * failed: 'big' }, or null.
   *
   * @param {Uint8Array} bytes
   * @param {string} type the MIME type it came with, if any
   * @param {object} options
   * @param {number} options.box px
   * @param {number} options.maxPixels the largest picture (width x height)
   *   that's decoded
   * @param {number} options.maxBytes the largest file of ours that's kept
   * @returns {Promise<{ bytes?: Uint8Array, type?: string, failed?: string
   *   }|null>} { bytes, type }, or { failed }
   */
  async picture(bytes, type, { box, maxPixels, maxBytes }) {
    const got = await this.pixels(bytes, type, { box, maxPixels });
    if (!got?.pixels) return /** @type {NotDecoded|null} */ (got);
    if (seeThrough(got.pixels)) {
      const png = await encode(/** @type {Decoded} */ (got), "image/png");
      if (png && png.length <= maxBytes) return { bytes: png, type: "image/png" };
    }
    for (const quality of [0.9, 0.8, 0.65]) {
      const jpeg = await encode(/** @type {Decoded} */ (got), "image/jpeg", quality);
      if (!jpeg) return null;
      if (jpeg.length <= maxBytes) return { bytes: jpeg, type: "image/jpeg" };
    }
    return { failed: "big" };
  }

  /**
   * The decoder's `<browser>`, its process made first if it isn't there (once,
   * however many ask at the same time). If it can't be made, everything is let
   * go of and it fails.
   *
   * @returns {Promise<TabBrowser>} the `<browser>` its page is in
   */
  start() {
    this.ready ??= this.open().catch((error) => {
      this.stop();
      throw error;
    });
    return this.ready;
  }

  /**
   * The decoder's process made: a windowless browser, and in it a `<browser>`
   * with about:blank in a null principal's own process. Its actor is registered
   * first. Fails if either isn't there in time, or if the decoder is stopped
   * meanwhile.
   *
   * @returns {Promise<Element>} the `<browser>`
   */
  async open() {
    registerActor();
    const flags = Ci.nsIWebBrowserChrome.CHROME_REMOTE_WINDOW | Ci.nsIWebBrowserChrome.CHROME_FISSION_WINDOW;
    const host = Services.appShell.createWindowlessBrowser(true, flags);
    this.host = host;
    host.loadURI(Services.io.newURI(HOST_URL), {
      triggeringPrincipal: Services.scriptSecurityManager.getSystemPrincipal(),
    });
    const doc = await until(
      () => host.document?.documentURI === HOST_URL && host.document.readyState === "complete" && host.document,
      START_TIMEOUT,
    );
    if (this.host !== host) throw new Error("closed");
    // (A null principal's own process: no site's, nor any other page's.)
    const principal = Services.scriptSecurityManager.createNullPrincipal({});
    const remoteType = `webIsolated=${principal.originNoSuffix}`;
    const browser = doc.createXULElement("browser");
    for (const [name, value] of Object.entries({
      type: "content",
      remote: "true",
      maychangeremoteness: "true",
      disableglobalhistory: "true",
      messagemanagergroup: GROUP,
      manualactiveness: "true",
    })) {
      browser.setAttribute(name, value);
    }
    browser.style.width = browser.style.height = "16px";
    doc.documentElement.appendChild(browser);
    browser.docShellIsActive = false;
    browser.addEventListener("oop-browser-crashed", () => {
      if (this.browser === browser) this.stop();
    });
    this.browser = browser;
    browser.loadURI(Services.io.newURI("about:blank"), {
      triggeringPrincipal: principal,
      remoteTypeOverride: remoteType,
    });
    await until(() => {
      const global = browser.browsingContext?.currentWindowGlobal;
      return global && !global.isInitialDocument && global.domProcess?.remoteType === remoteType;
    }, START_TIMEOUT);
    if (this.browser !== browser) throw new Error("closed");
    Services.obs.addObserver(this, "profile-before-change");
    return browser;
  }

  /**
   * The browser is closing (profile-before-change, the only thing observed):
   * stopped.
   */
  observe() {
    this.stop();
  }

  /** Its process let go of (made again for the next picture). */
  stop() {
    lazy.clearTimeout(this.idleTimer);
    if (this.ready) {
      try {
        Services.obs.removeObserver(this, "profile-before-change");
      } catch {}
    }
    this.ready = null;
    try {
      this.browser?.remove();
    } catch {}
    try {
      this.host?.close();
    } catch {}
    this.browser = null;
    this.host = null;
  }
}

let registered = false;

/**
 * The decoder's actor registered, the first time only: for its browser's
 * message manager group, no other page's.
 */
function registerActor() {
  if (registered) return;
  registered = true;
  ChromeUtils.registerWindowActor("MosaicDecoder", {
    parent: { esModuleURI: "resource://mosaic/actors/MosaicDecoderParent.sys.mjs" },
    child: { esModuleURI: "resource://mosaic/actors/MosaicDecoderChild.sys.mjs" },
    messageManagerGroups: [GROUP],
    // (Its process is a web one; what it says is checked: checked().)
    safeForUntrustedWebProcess: true,
  });
}

/**
 * What the decoder's process said, as pixels to draw, if it's what was
 * asked for (that process is no more trusted than a site's).
 *
 * @param {*} answer what the actor answered; expected: { width, height, pixels
 *   }
 * @param {number} box px, the most it may be across and down
 * @returns {Decoded|null} null if it isn't
 */
function checked(answer, box) {
  const { width, height, pixels } = answer ?? {};
  const fits = (/** @type {*} */ n, /** @type {number} */ most) => Number.isInteger(n) && n >= 1 && n <= most;
  if (!fits(width, box) || !fits(height, box)) return null;
  if (Object.prototype.toString.call(pixels) !== "[object Uint8ClampedArray]" || pixels.length !== width * height * 4)
    return null;
  return { width, height, pixels };
}

/**
 * Whether any pixel is less than opaque.
 *
 * @param {Uint8ClampedArray} pixels RGBA
 * @returns {boolean}
 */
function seeThrough(pixels) {
  for (let i = 3; i < pixels.length; i += 4) if (pixels[i] !== 255) return true;
  return false;
}

/**
 * Pixels written out as `type` (bytes), or null.
 *
 * @param {object} picture
 * @param {number} picture.width
 * @param {number} picture.height
 * @param {Uint8ClampedArray<ArrayBuffer>} picture.pixels RGBA
 * @param {string} type 'image/png' or 'image/jpeg'
 * @param {number} [quality] 0 to 1, for a JPEG
 * @returns {Promise<Uint8Array|null>}
 */
async function encode({ width, height, pixels }, type, quality) {
  try {
    const canvas = new OffscreenCanvas(width, height);
    canvas.getContext("2d").putImageData(new ImageData(pixels, width, height), 0, 0);
    const blob = await canvas.convertToBlob(quality === undefined ? { type } : { type, quality });
    return blob.type === type ? new Uint8Array(await blob.arrayBuffer()) : null;
  } catch {
    return null;
  }
}

let instance = /** @type {DecoderImpl|null} */ (null);

/** The way to the one decoder: `Decoder.instance`. */
export const Decoder = {
  /**
   * The decoder, made the first time it's asked for.
   *
   * @type {DecoderImpl}
   */
  get instance() {
    instance ??= new DecoderImpl();
    return instance;
  },
};
