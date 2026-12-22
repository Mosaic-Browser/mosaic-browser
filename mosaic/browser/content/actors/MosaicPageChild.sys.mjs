// @ts-check
/**
 * @file
 * In each page and frame (in its own process): what the browser does to it
 * from outside: what it can measure of the computer varied per site
 * (FARBLE), its tab's volume, and freezing it while its tab hibernates;
 * and its sign-in fields: the vault unlocked for one gone to, its sign-ins
 * listed under it; and a two-factor code field gone to: a saved code
 * offered under it, and filled.
 * (The parent end: MosaicPageParent.sys.mjs.)
 *
 * A tab's volume is put into each of its frames (Gecko has no volume of
 * its own for a window any more):
 * the frame's audio and video play at their own volume times the tab's, the
 * page still reading back what it set. Players are remembered as the page
 * sets their volume or plays them, so later changes reach them too. Put in
 * only once it's something other than full; never in our own pages. (Its
 * control is the frame's window's, kept with it in the back-forward cache.)
 */

// Run in the frame's own world, as the shields' scriptlets are (no Xrays):
// what it hands back sets the volume. (Its own built-ins are the sandbox's,
// which the page can't change; the page's players are wrapped in proxies,
// which read as the page's own functions.)
const VOLUME_CONTROL = `(() => {
  const media = HTMLMediaElement.prototype;
  const own = Object.getOwnPropertyDescriptor(media, "volume");
  const wanted = new WeakMap(); // what the page set each to
  const known = new WeakSet();
  const seen = new Set(); // (WeakRefs to those known)
  let factor = 1;
  const put = (el) => {
    if (!known.has(el)) {
      known.add(el);
      seen.add(new WeakRef(el));
      if (!wanted.has(el)) wanted.set(el, Reflect.apply(own.get, el, []));
    }
    Reflect.apply(own.set, el, [wanted.get(el) * factor]);
  };
  Object.defineProperty(media, "volume", {
    configurable: own.configurable,
    enumerable: own.enumerable,
    get: new Proxy(own.get, { apply: (get, self, args) => (wanted.has(self) ? wanted.get(self) : Reflect.apply(get, self, args)) }),
    set: new Proxy(own.set, {
      apply: (set, self, args) => {
        Reflect.apply(set, self, args); // (throws for bad values, as it would anyway)
        wanted.set(self, Reflect.apply(own.get, self, []));
        put(self);
      },
    }),
  });
  media.play = new Proxy(media.play, {
    apply: (play, self, args) => {
      try {
        put(self);
      } catch {}
      return Reflect.apply(play, self, args);
    },
  });
  // (Handed a player, it's put in: one that started by itself, autoplay, or
  // in a shadow root, which the page's own sweep doesn't see.)
  return (next) => {
    if (typeof next !== "number") {
      try {
        put(next);
      } catch {}
      return;
    }
    factor = Math.max(0, Math.min(1, next || 0));
    for (const el of document.querySelectorAll("audio, video")) put(el);
    for (const ref of seen) {
      const el = ref.deref();
      if (el) Reflect.apply(own.set, el, [wanted.get(el) * factor]);
      else seen.delete(ref);
    }
  };
})()`;

// What a page can measure of the computer that Firefox's fingerprinting
// protection leaves as it is, varied (after Brave's "farbling") the same way
// every time for a site in a session, and differently for every other site
// and session (and sandbox: modules/Sandboxes.sys.mjs): audio rendered and
// analysed, scaled by a hair (inaudible). (Canvas and WebGL pixels are
// Firefox's to vary: CanvasRandomization and WebGLRandomization, per site
// and session too; and processor cores Firefox's to give as 4 or 8, in
// workers too: NavigatorHWConcurrencyTiered.) Put in before the frame's
// scripts, with the site's seed, from a world of its own, as Firefox puts in
// its extensions' content scripts (an expanded principal, seeing the page
// through Xrays): what the page changes of its own (Reflect.apply, a
// getter) never reaches it, and an error the page's call makes shows none of
// it in its stack. Firefox's own functions are what's called, so an error
// is the one Firefox would throw; the replacements are made by
// exportFunction, so they look built in, their names, lengths and all. The
// samples are scaled by SCALE's function (a buffer's at once, in a world of
// the page's principal, which never throws or calls the page's code).
const FARBLE = `((seed, scaleSamples) => {
  const random = (salt) => {
    let t = (seed ^ Math.imul(salt >>> 0, 2654435761)) >>> 0;
    return () => {
      t = (t + 0x6d2b79f5) >>> 0;
      let r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  };
  // (A millionth to two either way: enough to change every sample as a
  // float32 holds it, which a smaller one may not.)
  const audioRandom = random(0xa0d10);
  const audioScale = 1 + (audioRandom() < 0.5 ? -1 : 1) * (1 + audioRandom()) * 1e-6;
  // (What a worklet hears goes through a gain, which the engine keeps as a
  // float32 itself: as near to 1 as the scale above, there are 28 of those, and
  // two sites had the same one time in 23. Up to a ten-thousandth either way,
  // which is no more to be heard, there are some 2,500.)
  const gainScale = 1 + (audioRandom() < 0.5 ? -1 : 1) * (1e-6 + audioRandom() * 1e-4);
  const apply = Reflect.apply;
  const page = window.wrappedJSObject;
  // (Each method named as the one it replaces, with as many arguments, and
  // not a constructor, as built-in ones aren't. Anything the page passes
  // goes on to Firefox's own, a window of another site's too.)
  const replace = (owner, method) => {
    const d = Object.getOwnPropertyDescriptor(owner, method.name);
    if (d && typeof d.value === "function") Object.defineProperty(owner, method.name, { ...d, value: exportFunction(method, owner, { allowCrossOriginArguments: true }) });
  };
  const isWorklet = (node) => {
    try {
      return typeof AudioWorkletNode === "function" && node instanceof AudioWorkletNode;
    } catch {
      return false;
    }
  };
  // Audio: every channel of a buffer scaled the first time any is read
  // (their data is the buffer's own after), and what an analyser hands back.
  const audioBuffer = page.AudioBuffer.prototype;
  const analyser = page.AnalyserNode.prototype;
  const { getChannelData, copyFromChannel } = audioBuffer;
  const channelCount = Object.getOwnPropertyDescriptor(audioBuffer, "numberOfChannels").get;
  const { getFloatFrequencyData, getFloatTimeDomainData } = analyser;
  const scaled = new WeakSet(); // buffers
  const scaleBuffer = (buffer) => {
    try {
      if (scaled.has(buffer)) return;
      const channels = apply(channelCount, buffer, []);
      for (let i = 0; i < channels; i++) scaleSamples(apply(getChannelData, buffer, [i]), audioScale);
      scaled.add(buffer);
    } catch {}
  };
  replace(audioBuffer, {
    getChannelData(channel) {
      scaleBuffer(this);
      return apply(getChannelData, this, arguments);
    },
  }.getChannelData);
  replace(audioBuffer, {
    copyFromChannel(destination, channelNumber) {
      scaleBuffer(this);
      return apply(copyFromChannel, this, arguments);
    },
  }.copyFromChannel);
  replace(analyser, {
    getFloatFrequencyData(array) {
      const result = apply(getFloatFrequencyData, this, arguments);
      scaleSamples(array, audioScale);
      return result;
    },
  }.getFloatFrequencyData);
  replace(analyser, {
    getFloatTimeDomainData(array) {
      const result = apply(getFloatTimeDomainData, this, arguments);
      scaleSamples(array, audioScale);
      return result;
    },
  }.getFloatTimeDomainData);
  // And an AudioWorklet's (its processor reads its inputs' samples as they
  // are): what's connected to one goes through a gain of its own scale.
  // (Connected as asked first, so whatever's wrong throws as it would, then
  // moved behind the gain.)
  const audioNode = page.AudioNode.prototype;
  const { connect, disconnect } = audioNode;
  const gains = new WeakMap(); // worklet node -> Map(its input -> the gain in front of it)
  const numbers = (args) => [args[1], args[2]].every((n) => n === undefined || typeof n === "number");
  replace(audioNode, {
    connect(destination) {
      const result = apply(connect, this, arguments);
      if (!isWorklet(destination) || !numbers(arguments)) return result;
      try {
        const output = arguments[1] >>> 0;
        const at = arguments[2] >>> 0;
        let mine = gains.get(destination);
        if (!mine) gains.set(destination, (mine = new Map()));
        let gain = mine.get(at);
        if (!gain) {
          gain = destination.context.createGain();
          gain.gain.value = gainScale;
          apply(connect, gain, [destination, 0, at]);
          mine.set(at, gain);
        }
        apply(disconnect, this, [destination, output, at]);
        apply(connect, this, [gain, output]);
      } catch {}
      return result;
    },
  }.connect);
  // (Disconnecting from one: from the gain in front of it, as it's
  // connected to that; or, connected to none, as Firefox's own would.)
  replace(audioNode, {
    disconnect() {
      const destination = arguments[0];
      const mine = isWorklet(destination) && numbers(arguments) ? gains.get(destination) : null;
      if (!mine) return apply(disconnect, this, arguments);
      const output = arguments.length > 1 ? [arguments[1] >>> 0] : [];
      const ones = arguments.length > 2 ? [mine.get(arguments[2] >>> 0)] : [...mine.values()];
      let any = false;
      for (const gain of ones) {
        try {
          if (gain) apply(disconnect, this, [gain, ...output]);
          if (gain) any = true;
        } catch {}
      }
      if (!any) return apply(disconnect, this, arguments);
      return undefined;
    },
  }.disconnect);
})`;

// The samples scaled, an array (Float32Array) of the page's at once: copied
// out, scaled, copied back, by functions of this world's own.
const SCALE = `(() => {
  const apply = Reflect.apply;
  const typedArray = Object.getPrototypeOf(Float32Array.prototype);
  const { set } = typedArray;
  const length = Object.getOwnPropertyDescriptor(typedArray, "length").get;
  return (data, by) => {
    try {
      const copy = new Float32Array(apply(length, data, []));
      apply(set, copy, [data]);
      for (let i = 0; i < copy.length; i++) copy[i] *= by;
      apply(set, data, [copy]);
    } catch {}
  };
})()`;

// (Where Shields.sys.mjs shares the session's key, the sites where
// shields are down, and those put up or down in a private tab's sandbox
// alone: { key, down, own: { userContextId: { site: up } } }.)
const FARBLING_KEY = "mosaic:farbling";
const LINK_TOLD = 400; // ms between words about a link dragged over the page, while it's the same (dragOver)
// (Settings' fingerprinting protection: off, nothing's varied.)
const FINGERPRINTING_ON = "privacy.fingerprintingProtection";
// (Where Tor.sys.mjs shares which sandboxes are Tor's: { contexts }.)
const TOR_KEY = "mosaic:tor";

// In a Tor tab's frames, WebRTC gone (it can reach out round Tor, and say
// where the computer is), in the frame's own world, as FARBLE is put in.
// Speech recognition too, were it on (firefox-branding.js has it off): its
// models are fetched by the browser, round Tor. And protected content (DRM):
// its plugin keeps the site's name on disk, wherever it was used from.
const NO_WEBRTC = `(() => {
  try {
    delete Navigator.prototype.requestMediaKeySystemAccess;
  } catch {}
  for (const name of ["RTCPeerConnection", "webkitRTCPeerConnection", "mozRTCPeerConnection", "RTCDataChannel", "RTCRtpSender", "RTCRtpReceiver", "RTCRtpTransceiver", "RTCIceCandidate", "RTCSessionDescription", "SpeechRecognition", "webkitSpeechRecognition", "SpeechRecognitionEvent", "SpeechRecognitionErrorEvent", "SpeechRecognitionAlternative", "SpeechRecognitionResult", "SpeechRecognitionResultList", "SpeechGrammar", "SpeechGrammarList", "webkitSpeechGrammar", "webkitSpeechGrammarList"]) {
    try {
      delete window[name];
    } catch {}
  }
})()`;

// (Where Sandboxes.sys.mjs shares which sandboxes are private tabs', Tor's
// among them: { contexts }.)
const PRIVATE_KEY = "mosaic:private";

// In a private or Tor tab's frames, no service workers: Firefox keeps their
// registrations, and what they cache, on disk for a container (as it
// doesn't for a private window) until the sandbox ends.
const NO_SERVICE_WORKERS = `(() => {
  try {
    delete Navigator.prototype.serviceWorker;
  } catch {}
  for (const name of ["ServiceWorker", "ServiceWorkerContainer", "ServiceWorkerRegistration"]) {
    try {
      delete window[name];
    } catch {}
  }
})()`;

/**
 * 64 bits (as hex) from `key` and `text` (a site): two independent 32-bit
 * mixes of the two together. (Not a cryptographic hash: what a site can see
 * of it, an inaudible scale, says nothing usable of the key, which is random
 * each session.)
 *
 * @param {string} key the session's key, or Firefox's for the site (hex)
 * @param {string} text
 * @returns {string} 16 hex digits
 */
function keyedHex(key, text) {
  const input = `${key}|${text}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}

// (Extensions' content scripts kept out of the sandboxes they aren't
// allowed in, in this process, from its first page on.)
ChromeUtils.importESModule("resource://mosaic/modules/ExtensionsContent.sys.mjs");

/**
 * Loaded when first used. (Their types, for the checker: ours as they are;
 * Firefox's own as anything, their types not being among those it has.)
 *
 * @type {{ ContentDOMReference: * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  ContentDOMReference: "resource://gre/modules/ContentDOMReference.sys.mjs",
});

const VAULT_KEY = "mosaic:vault"; // the passwords' vault: "none", "locked" or "unlocked" (Passwords.sys.mjs)
const SIGN_IN_OFFERED_EVERY = 1000; // ms: a sign-in field gone to and clicked at once offers its menu once
const signInOffered = new WeakMap(); // a sign-in field -> when its menu was last offered
const SCREENSHOT_INSET = 10; // px between Screenshots' buttons and the area's right edge (and the page's)
const fullscreenInPlace = new WeakSet(); // frames (their WindowGlobalChild) going full screen within their place
/** @type {WeakMap<Window, ReturnType<MosaicPageChild["makeVolumeControl"]>>} */
const volumeControls = new WeakMap(); // a frame's window -> its volume control (VOLUME_CONTROL)

/**
 * A frame going full screen, Firefox sizes its page to the screen at once,
 * before the window's resize that's to follow (nsDOMWindowUtils::
 * HandleFullscreenRequests), and back to its old size on leaving. For one
 * going full screen within its place (video sandboxing, tools.mjs), no resize
 * follows: its page is put back to the frame's size (its docshell's, which
 * that leaves alone) as soon as it's in, and as soon as it's out (the pane
 * may have changed size meanwhile). (Once a process, as such a frame's about
 * to go full screen: receiveMessage.)
 */
function keepFullscreenInPlace() {
  try {
    const { DOMFullscreenChild } = ChromeUtils.importESModule("resource:///actors/DOMFullscreenChild.sys.mjs");
    const receive = DOMFullscreenChild.prototype.receiveMessage;
    if (receive.pbInPlace) return;
    /**
     * Firefox's own receiveMessage, then the page put back to its frame's size.
     *
     * @this {JSWindowActorChild} the frame's DOMFullscreenChild
     * @param {{ name: string, data: * }} message
     * @returns {*} what Firefox's own gave
     */
    const kept = function (message) {
      const result = receive.call(this, message);
      try {
        const asked = message.name === "DOMFullscreen:Entered" && !message.data?.remoteFrameBC;
        if ((asked || message.name === "DOMFullscreen:CleanUp") && fullscreenInPlace.has(this.manager)) {
          if (!asked) fullscreenInPlace.delete(this.manager);
          const frame = this.docShell.QueryInterface(Ci.nsIBaseWindow);
          const [x, y, width, height] = /** @type {{ value?: number }[]} */ ([{}, {}, {}, {}]);
          frame.getPositionAndSize(x, y, width, height);
          frame.setPositionAndSize(x.value, y.value, width.value, height.value, Ci.nsIBaseWindow.eRepaint);
        }
      } catch (error) {
        console.error("Mosaic Browser: a page's full screen in its pane", error);
      }
      return result;
    };
    kept.pbInPlace = true;
    DOMFullscreenChild.prototype.receiveMessage = kept;
  } catch (error) {
    console.error("Mosaic Browser: a page's full screen in its pane", error);
  }
}

/**
 * Firefox's Screenshots, over a page in this process (its ScreenshotsOverlay),
 * puts its buttons for an area flush with the area's right edge, and with
 * the page's when the area reaches it: here, a little in from both, while
 * there's room for them. (Once a process, as a screenshot's about to start:
 * receiveMessage.)
 */
function insetScreenshotButtons() {
  try {
    const { ScreenshotsOverlay } = ChromeUtils.importESModule(
      "moz-src:///browser/components/screenshots/ScreenshotsOverlayChild.sys.mjs",
    );
    const draw = ScreenshotsOverlay.prototype.drawButtonsContainer;
    if (typeof draw !== "function" || draw.pbInset) return;
    /**
     * Firefox's own drawButtonsContainer, then the buttons moved in.
     *
     * @this {*} Firefox's ScreenshotsOverlay
     */
    const inset = function () {
      draw.call(this);
      const box = this.buttonsContainer;
      const right = parseFloat(box?.style.right);
      // (Right to left, they're placed by their left: left as they are.)
      if (!box || box.hidden || !Number.isFinite(right)) return;
      const { scrollX, scrollWidth } = this.windowDimensions.dimensions;
      const width = Math.ceil(this.buttonsContainerRect?.width ?? box.getBoundingClientRect().width);
      const most = scrollWidth - scrollX - width - SCREENSHOT_INSET; // (their left edge that far in from the page's)
      box.style.right = `${Math.max(right, Math.min(right + SCREENSHOT_INSET, most))}px`;
    };
    inset.pbInset = true;
    ScreenshotsOverlay.prototype.drawButtonsContainer = inset;
  } catch (error) {
    console.error("Mosaic Browser: Screenshots' buttons", error);
  }
}
// Find in all open tabs (window/find-all.mjs): what's found in this frame.
const FOUND_MOST = 1000; // matches counted in a frame, at most
const FOUND_FOR = 400; // ms a frame is searched for, at most
const FOUND_BEFORE = 36; // characters of its line told before a match, at most
const FOUND_AFTER = 110; // and after it
const FOUND_TEXT = 120; // and of the match itself
const CODE_OFFERED_EVERY = 1000; // ms: a code field gone to and clicked at once is offered its codes once
const codeOffered = new WeakMap(); // a code field -> when its codes were last offered
// What a two-factor code field's name, id, placeholder, label or
// description says (not a card's security code, which is never one).
const CODE_WORDS =
  /(^|[^a-z])(otp|totp|2fa|mfa|one[-_ ]?time|onetime|verification[-_ ]?code|verify[-_ ]?code|auth(entication|enticator)?[-_ ]?code|two[-_ ]?factor|2[-_ ]?step|passcode)([^a-z]|$)/i;
const NOT_CODE_WORDS = /cvc|cvv|csc|card|postal|zip|phone/i;

/**
 * Whether `input`'s page is a site's own, as Firefox decides whose sign-ins
 * it has (its principal, not its address): not a sandboxed page's (no
 * origin of its own, though its address is the site's), nor pdf.js's.
 *
 * @param {HTMLInputElement} input
 * @returns {boolean}
 */
function aSite(input) {
  const principal = input.nodePrincipal;
  return (
    Boolean(principal?.isContentPrincipal) &&
    !principal.isNullPrincipal &&
    (principal.schemeIs("https") || principal.schemeIs("http"))
  );
}

const MIN_FIELD = 4; // px a code field must be, at least, each way, for its codes to be offered under it

/**
 * Whether `input` is where a two-factor code goes: said to be one
 * (autocomplete="one-time-code"), or named so, and long enough for a whole code
 * (not one box a digit). Never a password field, nor one that can't be typed
 * in.
 *
 * @param {HTMLInputElement} input
 * @returns {boolean}
 */
function isCodeField(input) {
  if (
    input.hasBeenTypePassword ||
    !["text", "tel", "number", ""].includes(input.type) ||
    input.readOnly ||
    input.disabled
  )
    return false;
  // (As written: Firefox's own reading of it doesn't know "one-time-code".)
  const autocomplete = String(input.getAttribute("autocomplete") ?? "").toLowerCase();
  if (/\bone-time-code\b/.test(autocomplete)) return true;
  if (/\b(cc-|postal-code|tel|email|username)/.test(autocomplete)) return false;
  const max = input.maxLength;
  if (max > 0 && (max < 6 || max > 10)) return false;
  const said = [
    input.name,
    input.id,
    input.placeholder,
    input.getAttribute("aria-label"),
    input.title,
    ...Array.from(input.labels ?? [], (label) => label.textContent),
  ]
    .join(" ")
    .slice(0, 1000);
  return CODE_WORDS.test(said) && !NOT_CODE_WORDS.test(said);
}

/**
 * Whether `input` is where a sign-in goes: a password field, or one for a
 * username or email in a form (or page) with one, or said to be one.
 *
 * @param {HTMLInputElement} input
 * @returns {boolean}
 */
function isSignInField(input) {
  if (input.hasBeenTypePassword) return true;
  if (!["text", "email", "tel", ""].includes(input.type)) return false;
  if (/\b(username|email)\b/.test(input.autocomplete)) return true;
  return Boolean((input.form ?? input.ownerDocument).querySelector("input[type=password]"));
}

/**
 * The actor in each page and frame: puts in what the browser does to it from
 * outside (the variation, its tab's volume, freezing), and tells the browser of
 * a sign-in field, a code field or a magnet link the user's gone to.
 */
export class MosaicPageChild extends JSWindowActorChild {
  /**
   * The frame's events. A field gone to or clicked: a sign-in's or a code's,
   * told to the browser. A click: a magnet link's, taken. Its window made
   * (DOMWindowCreated): a Tor or private tab's removals and the variation put
   * in, and its tab's state asked for (again each time the page comes back from
   * the back-forward cache).
   *
   * @param {Event} event
   */
  handleEvent(event) {
    if (event.type === "dragover") return this.dragOver(/** @type {DragEvent} */ (event));
    if (event.type === "focusin") {
      this.codeFieldUsed(event);
      return this.signInFocused(event);
    }
    if (event.type === "click") this.signInFocused(event);
    if (event.type === "click") this.codeFieldUsed(event);
    if (event.type === "click" || event.type === "auxclick")
      return this.magnetClicked(/** @type {MouseEvent} */ (event));
    if (event.type !== "DOMWindowCreated") return;
    this.torProof();
    this.privateProof();
    this.farble();
    // (A page back from the back-forward cache asks again: the tab's volume
    // may have changed meanwhile, its messages going to the page then.)
    const win = this.contentWindow;
    win?.addEventListener(
      "pageshow",
      (shown) => {
        try {
          if (shown.persisted && shown.target === win.document)
            win.windowGlobalChild?.getActor("MosaicPage").askState();
        } catch {}
      },
      { mozSystemGroup: true },
    );
    this.askState();
  }

  /**
   * A link dragged over the page (after the page's own listeners): whether
   * the page takes it itself, told to the browser (window/link-drops.mjs),
   * which offers to open it beside the page only where it doesn't. `takes`:
   * a field under it, or the page's own drag and drop (it called
   * preventDefault). `own`: a field, or something of the page's under it
   * (below its body) listening for drags, not only the page as a whole: a
   * page that takes a drag anywhere (Google's results, for a picture let go
   * on them) still leaves its edges to the browser. Told as it changes, and
   * again every LINK_TOLD ms while it lasts.
   *
   * @param {DragEvent} event
   */
  dragOver(event) {
    try {
      const types = [...(event.dataTransfer?.types ?? [])];
      if (!types.includes("text/x-moz-url") && !types.includes("text/uri-list")) return;
      let el = /** @type {HTMLElement|null} */ (event.composedTarget ?? event.originalTarget);
      if (el?.nodeType === 3) el = el.parentElement;
      const field = Boolean(
        el?.closest?.("input, textarea, select") || el?.isContentEditable || this.document?.designMode === "on",
      );
      const takes = field || Boolean(event.defaultPreventedByContent);
      const own = field || (takes && this.dropTargetUnder(event));
      const now = Date.now();
      if (takes === this.dragTakes && own === this.dragOwn && now - (this.dragToldAt ?? 0) < LINK_TOLD) return;
      /** @type {boolean|undefined} */
      this.dragTakes = takes;
      /** @type {boolean|undefined} */
      this.dragOwn = own;
      /** @type {number|undefined} */
      this.dragToldAt = now;
      this.sendAsyncMessage("MosaicPage:DragTakes", { takes, own });
    } catch {}
  }

  /**
   * Whether something under a drag, below the page's body, listens for it
   * itself (an element, or a component's shadow root): not the window, the
   * document, its root or its body, where a page that takes a drag anywhere
   * listens (and this actor too, on the window).
   *
   * @param {DragEvent} event
   * @returns {boolean}
   */
  dropTargetUnder(event) {
    const below = (/** @type {Node} */ node) =>
      node.nodeType === 1
        ? node !== node.ownerDocument.documentElement && node !== node.ownerDocument.body
        : node.nodeType === 11;
    return event
      .composedPath()
      .some(
        (/** @type {Node} */ node) =>
          below(node) && (Services.els.hasListenersFor(node, "dragover") || Services.els.hasListenersFor(node, "drop")),
      );
  }

  /**
   * A frame starting: its tab's volume, if the tab has one, and frozen if
   * the tab's hibernating.
   */
  askState() {
    this.sendQuery("MosaicPage:State")
      .then((state) => {
        if (state && typeof state.volume === "number") this.setVolume(state.volume);
        if (state?.frozen) this.freeze(true);
      })
      .catch(() => {});
  }

  /**
   * A sign-in field the user's gone to or clicked (a click, a key: not the
   * page's own focusing as it loads) while the passwords' vault is locked:
   * the browser offers its menu under it (passwords/fields.sys.mjs: offerSignInsFor),
   * to see the site's sign-ins, unlocking the vault there, or manage them;
   * from where it is on the screen (device pixels).
   *
   * @param {Event} event a focusin or a click
   */
  signInFocused(event) {
    try {
      if (!event.isTrusted || Services.cpmm.sharedData.get(VAULT_KEY) !== "locked") return;
      const input = event.composedTarget ?? event.target;
      if (
        !(/** @type {GeckoClass<typeof HTMLInputElement>} */ (HTMLInputElement).isInstance(input)) ||
        !isSignInField(input) ||
        !aSite(input)
      )
        return;
      if (event.type === "focusin" && !this.contentWindow?.windowUtils.isHandlingUserInput) return;
      if (Date.now() - (signInOffered.get(input) ?? 0) < SIGN_IN_OFFERED_EVERY) return;
      signInOffered.set(input, Date.now());
      const box = input.getBoundingClientRect();
      const rect = this.contentWindow.windowUtils.toScreenRect(box.left, box.top, box.width, box.height);
      this.sendAsyncMessage("MosaicPage:SignInField", {
        field: lazy.ContentDOMReference.get(input),
        rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      });
    } catch {}
  }

  /**
   * A two-factor code field the user's gone to or clicked (not the page's
   * own focusing, nor the browser's: its codes' menu closing, or a code
   * filled in, which would offer them again), with a vault: the browser
   * offers the site's codes under it (asking to unlock the vault first, as
   * a sign-in field does), from where it is on the screen (device pixels).
   *
   * @param {Event} event a focusin or a click
   */
  codeFieldUsed(event) {
    try {
      if (!event.isTrusted || Services.cpmm.sharedData.get(VAULT_KEY) === "none") return;
      const input = event.composedTarget ?? event.target;
      if (
        !(/** @type {GeckoClass<typeof HTMLInputElement>} */ (HTMLInputElement).isInstance(input)) ||
        !isCodeField(input) ||
        input.value ||
        !aSite(input)
      )
        return;
      if (event.type === "focusin" && !this.contentWindow?.windowUtils.isHandlingUserInput) return;
      if (Date.now() - (codeOffered.get(input) ?? 0) < CODE_OFFERED_EVERY) return;
      const box = input.getBoundingClientRect();
      // (One the user can see: not one a page hides to have a code typed into.)
      if (
        box.width < MIN_FIELD ||
        box.height < MIN_FIELD ||
        !input.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      )
        return;
      codeOffered.set(input, Date.now());
      const rect = this.contentWindow.windowUtils.toScreenRect(box.left, box.top, box.width, box.height);
      this.sendAsyncMessage("MosaicPage:CodeField", {
        field: lazy.ContentDOMReference.get(input),
        rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      });
    } catch {}
  }

  /**
   * A code put into a code field (`field`: its reference), as typed would,
   * if it's still there and empty.
   *
   * @param {object} field as ContentDOMReference gave it
   * @param {string} code 6 to 8 digits
   */
  fillCode(field, code) {
    try {
      const input = lazy.ContentDOMReference.resolve(field);
      if (
        !(/** @type {GeckoClass<typeof HTMLInputElement>} */ (HTMLInputElement).isInstance(input)) ||
        !input.isConnected ||
        input.value ||
        !aSite(input) ||
        !/^\d{6,8}$/.test(String(code))
      )
        return;
      input.focus();
      input.setUserInput(String(code));
    } catch {}
  }

  /**
   * A magnet link clicked (or middle-clicked) by the user: downloaded among
   * the browser's own downloads (Torrents.sys.mjs), not handed to another
   * app. (One the page itself took the click for is left to it. Heard as the
   * click's system-group capture begins: the page's own listeners have had
   * it, and the link hasn't been followed yet, which it is on the way back.)
   *
   * @param {MouseEvent} event a click or an auxclick
   */
  magnetClicked(event) {
    try {
      if (!event.isTrusted || event.defaultPrevented || (event.button !== 0 && event.button !== 1)) return;
      // (From where it was clicked, in a shadow root too: the link's found
      // across them.)
      let link = null;
      for (
        let node = /** @type {*} */ (event.composedTarget ?? event.target);
        node && !link;
        node = node.parentNode ?? node.host
      ) {
        if (node.nodeType === 1 && node.matches("a[href], area[href]")) link = node;
      }
      const href = String(link?.href?.baseVal ?? link?.href ?? "").trim();
      if (!/^magnet:\?/i.test(href)) return;
      event.preventDefault();
      this.sendAsyncMessage("MosaicPage:Magnet", { magnet: href });
    } catch (error) {
      console.error("Mosaic Browser: a magnet link", error);
    }
  }

  /**
   * What the browser tells or asks this frame: its tab's volume (Volume),
   * frozen or not (Freeze), a code to fill in (FillCode), the page's text
   * (Read), Screenshots or a full screen within its place about to start
   * (Screenshot, FullscreenInPlace), whose list Safe Browsing stopped the page
   * for (Matched), and when the user last clicked or typed in it (AskedAt).
   *
   * @param {{ name: string, data: * }} message
   * @returns {{ text: string, selection: string }|{ list: string, provider:
   *   string }|{ total: number, more: boolean, matches: object[] }|boolean|number|void}
   *   Read's, Matched's, FindAll's, FindShow's or AskedAt's answer (ms since
   *   1970; 0: never); nothing for the rest
   */
  receiveMessage(message) {
    switch (message.name) {
      case "MosaicPage:Volume":
        return this.setVolume(message.data?.volume);
      case "MosaicPage:Freeze":
        return this.freeze(Boolean(message.data?.frozen));
      case "MosaicPage:FindAll":
        return this.findAll(String(message.data?.text ?? ""), Number(message.data?.list) || 0);
      case "MosaicPage:FindShow":
        return this.showFound(Number(message.data?.n) || 0);
      case "MosaicPage:FillCode":
        return this.fillCode(message.data?.field, message.data?.code);
      case "MosaicPage:Read":
        return this.read();
      case "MosaicPage:Screenshot":
        return insetScreenshotButtons();
      case "MosaicPage:FullscreenInPlace":
        keepFullscreenInPlace();
        fullscreenInPlace.add(this.manager);
        return undefined;
      case "MosaicPage:Matched":
        // Whose list Firefox's Safe Browsing stopped this page for (its
        // blocked page's own question: BlockedSiteChild).
        try {
          const channel = this.docShell.failedChannel?.QueryInterface(Ci.nsIClassifiedChannel);
          return { list: channel?.matchedList ?? "", provider: channel?.matchedProvider ?? "" };
        } catch {
          return { list: "", provider: "" };
        }
      case "MosaicPage:AskedAt": {
        // When the user last clicked or typed in this page, or a frame in it
        // (ms since 1970; 0 for never), as a download from it asks.
        const doc = this.document;
        return doc?.hasBeenUserGestureActivated
          ? this.contentWindow.performance.timeOrigin + doc.lastUserGestureTimeStamp
          : 0;
      }
    }
    return undefined;
  }

  /**
   * Every match of `text` in this frame's page, as Find in page would find
   * them (Gecko's own finder: any case, accents or none, not what isn't
   * shown, nor a password): how many, and the first `list` of them with the
   * words round each, in the page's order. They're kept, for showFound. A
   * frame that shows nothing has none.
   *
   * @param {string} text what to find
   * @param {number} list how many to tell of, at most
   * @returns {{ total: number, more: boolean, matches: Array<{ before: string,
   *   text: string, after: string }> }} `more`: it stopped counting (at
   *   FOUND_MOST, or after FOUND_FOR)
   */
  findAll(text, list) {
    this.plainSelection();
    this.found = null;
    /** @type {ReturnType<MosaicPageChild["findAll"]>} */
    const none = { total: 0, more: false, matches: [] };
    try {
      const win = this.contentWindow;
      const doc = this.document;
      const body = doc?.body ?? doc?.documentElement;
      if (!text || !body || !win || !win.innerWidth || !win.innerHeight) return none;
      const finder = Cc["@mozilla.org/embedcomp/rangefind;1"].createInstance(Ci.nsIFind);
      finder.caseSensitive = false;
      finder.entireWord = false;
      finder.matchDiacritics = false;
      const all = doc.createRange();
      all.selectNodeContents(body);
      let from = all.cloneRange();
      from.collapse(true);
      const to = all.cloneRange();
      to.collapse(false);
      const ranges = [];
      const matches = [];
      const started = Date.now();
      let total = 0;
      let more = false;
      for (let range; (range = finder.Find(text, all, from, to));) {
        if (total >= FOUND_MOST || Date.now() - started > FOUND_FOR) {
          more = true;
          break;
        }
        total++;
        if (ranges.length < list) {
          ranges.push(range);
          matches.push(this.aroundFound(range));
        }
        from = range.cloneRange();
        from.collapse(false);
      }
      this.found = { text, ranges };
      return { total, more, matches };
    } catch (error) {
      console.error("Mosaic Browser: finding in a page", error);
      return none;
    }
  }

  /**
   * A match with the words of its line round it, on one line: what's just
   * before it in its paragraph, itself, and what follows.
   *
   * @param {Range} range the match
   * @returns {{ before: string, text: string, after: string }}
   */
  aroundFound(range) {
    const flat = (/** @type {string} */ text) => text.replace(/\s+/g, " ");
    let before = "";
    let after = "";
    try {
      const start = range.startContainer;
      const end = range.endContainer;
      if (start.nodeType === 3) before = /** @type {Text} */ (start).data.slice(0, range.startOffset);
      if (end.nodeType === 3) after = /** @type {Text} */ (end).data.slice(range.endOffset);
      // (The rest of its paragraph: the nearest thing round it that isn't
      // part of a line.)
      const win = this.contentWindow;
      let block = /** @type {Element|null} */ (start.nodeType === 1 ? start : start.parentElement);
      for (
        let up = 0;
        block?.parentElement && up < 8 && /^(inline|contents|ruby)/.test(win.getComputedStyle(block).display);
        up++
      )
        block = block.parentElement;
      if (block?.contains(start) && block.contains(end)) {
        const walker = this.document.createTreeWalker(block, 4 /* text */);
        walker.currentNode = start;
        while (before.length < FOUND_BEFORE * 2 && walker.previousNode())
          before = /** @type {Text} */ (walker.currentNode).data + before;
        walker.currentNode = end;
        while (after.length < FOUND_AFTER * 2 && walker.nextNode())
          after += /** @type {Text} */ (walker.currentNode).data;
      }
    } catch {}
    before = flat(before).trimStart();
    if (before.length > FOUND_BEFORE) {
      // (From a word's start, where there's one near.)
      before = before.slice(-FOUND_BEFORE);
      const space = before.indexOf(" ");
      if (space >= 0 && space < 12) before = before.slice(space + 1);
      before = "\u2026" + before;
    }
    return {
      before,
      text: flat(range.toString()).slice(0, FOUND_TEXT),
      after: flat(after).trimEnd().slice(0, FOUND_AFTER),
    };
  }

  /**
   * One of the matches findAll kept shown: selected, standing out as a
   * match Find in page is at does, and scrolled to the middle of what shows
   * (in a field: the field's own text). Till the page is next clicked or
   * typed in (plainSelection).
   *
   * @param {number} n which of them, from 0
   * @returns {boolean} whether it's shown (not if the page has changed
   *   since, and it's gone)
   */
  showFound(n) {
    this.plainSelection();
    try {
      const range = this.found?.ranges[n];
      const win = this.contentWindow;
      if (!range || !win || range.collapsed || !range.startContainer.isConnected) return false;
      // (In a field: its own selection, its text being apart from the page's.)
      /** @type {HTMLInputElement|null} */
      let field = null;
      for (let node = /** @type {*} */ (range.startContainer); node && !field; node = node.parentNode) {
        if (node.nodeType === 1 && node.editor && /^(input|textarea)$/i.test(node.localName)) field = node;
      }
      const SC = Ci.nsISelectionController;
      const controller = field
        ? field.editor.selectionController
        : this.docShell
            .QueryInterface(Ci.nsIInterfaceRequestor)
            .getInterface(Ci.nsISelectionDisplay)
            .QueryInterface(SC);
      const selection = field ? field.editor.selection : win.getSelection();
      if (!controller || !selection) return false;
      if (field) field.scrollIntoView({ block: "center", inline: "nearest" });
      else win.getSelection()?.removeAllRanges();
      selection.removeAllRanges();
      selection.addRange(range);
      controller.setDisplaySelection(SC.SELECTION_ATTENTION);
      controller.scrollSelectionIntoView(SC.SELECTION_NORMAL, SC.SELECTION_WHOLE_SELECTION, SC.SCROLL_VERTICAL_CENTER);
      controller.repaintSelection(SC.SELECTION_NORMAL);
      const plain = () => this.plainSelection();
      this.foundShown = { controller, win, plain };
      for (const type of ["mousedown", "keydown"])
        win.addEventListener(type, plain, { capture: true, mozSystemGroup: true });
      return true;
    } catch (error) {
      console.error("Mosaic Browser: showing what was found", error);
      return false;
    }
  }

  /**
   * What showFound made stand out is an ordinary selection again: the page
   * clicked or typed in, or another search.
   */
  plainSelection() {
    const shown = this.foundShown;
    if (!shown) return;
    this.foundShown = null;
    try {
      for (const type of ["mousedown", "keydown"])
        shown.win.removeEventListener(type, shown.plain, { capture: true, mozSystemGroup: true });
      shown.controller.setDisplaySelection(Ci.nsISelectionController.SELECTION_ON);
      shown.controller.repaintSelection(Ci.nsISelectionController.SELECTION_NORMAL);
    } catch {}
  }

  /**
   * The variation above put into this frame, with its site's seed: Firefox's
   * own key for varying a canvas on the tab's page's site (per site, sandbox
   * and session; made anew as the site's data is cleared, and every day), or,
   * where Firefox has none for it, one from the browser's key for the session
   * (shared by Shields.sys.mjs). Not with fingerprinting protection off, nor
   * where shields are down (on the tab's page's site), nor in our own pages.
   * (A frame with no origin of its own, sandboxed or data:, gets its page's
   * too: a page's script could measure there otherwise.)
   */
  farble() {
    try {
      const principal = this.document?.nodePrincipal;
      if (!principal || !(principal.isContentPrincipal || principal.isNullPrincipal)) return;
      if (!Services.prefs.getBoolPref(FINGERPRINTING_ON, true)) return;
      const shared = Services.cpmm.sharedData.get(FARBLING_KEY);
      const top = shared && this.topPage();
      if (!top) return;
      // (A page in another process is known by its site alone: shields down
      // anywhere on that site count for it.)
      const baseDomain = (/** @type {string} */ host) => {
        try {
          return Services.eTLD.getBaseDomainFromHost(host);
        } catch {
          return host;
        }
      };
      // (A private tab's sandbox's own choice first.)
      const box = principal.originAttributes.userContextId || 0;
      const own = shared.own?.[box] ?? {};
      const isDown = (/** @type {string} */ site) =>
        Object.hasOwn(own, site) ? !own[site] : shared.down.includes(site);
      const down = top.host
        ? isDown(top.host.replace(/^www\./, ""))
        : [...shared.down, ...Object.keys(own)].some((site) => baseDomain(site) === top.site && isDown(site));
      if (down) return;
      // (In a sandbox, another browser again: its own variation for the site,
      // as Firefox's canvas variation is its own there too.)
      let firefoxKey = null;
      try {
        firefoxKey = this.document.cookieJarSettings.fingerprintingRandomizationKey;
      } catch {}
      const hex = firefoxKey?.length
        ? keyedHex(firefoxKey.map((b) => b.toString(16).padStart(2, "0")).join(""), "audio")
        : keyedHex(shared.key, box ? `${top.site}#${box}` : top.site);
      const win = this.contentWindow;
      const sandbox = Cu.Sandbox([principal], {
        sandboxPrototype: win,
        wantXrays: true,
        wantExportHelpers: true,
        sameZoneAs: win,
        sandboxName: "Mosaic Browser fingerprinting",
      });
      // (SCALE's world made the first time it's needed: most frames never are.)
      let scale = /** @type {((data: Float32Array, by: number) => void)|null} */ (null);
      const scaleSamples = (/** @type {Float32Array} */ data, /** @type {number} */ by) => {
        try {
          scale ??= Cu.evalInSandbox(
            SCALE,
            Cu.Sandbox(principal, {
              wantXrays: false,
              sameZoneAs: win,
              sandboxName: "Mosaic Browser fingerprinting (samples)",
            }),
          );
          scale(data, by);
        } catch {}
      };
      Cu.evalInSandbox(FARBLE, sandbox)(parseInt(hex.slice(0, 8), 16) >>> 0, Cu.exportFunction(scaleSamples, sandbox));
    } catch {}
  }

  /**
   * A frame of a Tor tab's (a sandbox Tor.sys.mjs says is one): no names
   * looked up ahead of its links (that's done here, not through Tor), and
   * no WebRTC.
   */
  torProof() {
    try {
      const userContextId = this.browsingContext.originAttributes?.userContextId || 0;
      if (!userContextId || !Services.cpmm.sharedData.get(TOR_KEY)?.contexts?.includes(userContextId)) return;
      if (this.docShell) this.docShell.allowDNSPrefetch = false;
      const win = this.contentWindow;
      if (!win) return;
      const sandbox = Cu.Sandbox(/** @type {*} */ (win), {
        sandboxPrototype: win,
        wantXrays: false,
        sameZoneAs: win,
        sandboxName: "Mosaic Browser Tor",
      });
      Cu.evalInSandbox(NO_WEBRTC, sandbox);
    } catch {}
  }

  /**
   * The page's text and what's selected in it, for a custom panel the user
   * let read the page they're on (asked by the browser: MosaicPanelParent).
   *
   * @returns {{ text: string, selection: string }} text: its first 200000
   *   characters at most
   */
  read() {
    const doc = this.document;
    return {
      text: doc?.body ? doc.body.innerText.slice(0, 200000) : "",
      selection: String(this.contentWindow?.getSelection() ?? ""),
    };
  }

  /** A frame of a private or Tor tab's: no service workers (NO_SERVICE_WORKERS). */
  privateProof() {
    try {
      const userContextId = this.browsingContext.originAttributes?.userContextId || 0;
      if (!userContextId || !Services.cpmm.sharedData.get(PRIVATE_KEY)?.contexts?.includes(userContextId)) return;
      const win = this.contentWindow;
      if (!win) return;
      const sandbox = Cu.Sandbox(/** @type {*} */ (win), {
        sandboxPrototype: win,
        wantXrays: false,
        sameZoneAs: win,
        sandboxName: "Mosaic Browser private",
      });
      Cu.evalInSandbox(NO_SERVICE_WORKERS, sandbox);
    } catch {}
  }

  /**
   * The host and site (its domain) of the page in the tab this frame is in:
   * its own, for the page; the page's, for a frame (in the same process, as
   * it is; elsewhere, the site only (host null): the one Firefox keeps the
   * frame's storage under, which is the page's). Null if neither can be told.
   *
   * @returns {{ host: string|null, site: string }|null}
   */
  topPage() {
    const top = this.browsingContext.top;
    let principal = null;
    try {
      principal = (top === this.browsingContext ? this.contentWindow : top.window)?.document?.nodePrincipal;
    } catch {}
    if (principal?.isContentPrincipal) return { host: principal.host, site: principal.baseDomain || principal.host };
    let key = "";
    try {
      key = this.document.cookieJarSettings?.partitionKey ?? "";
    } catch {}
    const partition = /^\(https?,([^,)]+)/.exec(key);
    return partition ? { host: null, site: partition[1] } : null;
  }

  /**
   * Whether this frame is the first of its tab in this process.
   *
   * @type {boolean}
   */
  get processRoot() {
    const parent = this.browsingContext.parent;
    // (A frame's context in another process has no docShell here.)
    return !parent || !parent.docShell;
  }

  /**
   * The tab's volume put into this frame: its players play at their own volume
   * times `volume`, those in shadow roots too. Nothing's put in while it's full
   * and never was otherwise, nor in our own pages; anything but a number is
   * ignored.
   *
   * @param {number} volume 0 to 1 (kept within them)
   */
  setVolume(volume) {
    if (typeof volume !== "number" || !Number.isFinite(volume)) return;
    const factor = Math.max(0, Math.min(1, volume));
    const win = this.contentWindow;
    if (!win || (factor === 1 && !volumeControls.has(win))) return;
    try {
      if (!volumeControls.has(win)) volumeControls.set(win, this.makeVolumeControl());
      const control = volumeControls.get(win);
      if (!control) return;
      control(factor);
      for (const el of this.shadowMedia()) control(el);
    } catch {}
  }

  /**
   * This frame's volume control (VOLUME_CONTROL, run in the frame's own world),
   * also handed each player that starts playing by itself. Null in our own
   * pages, or with no window.
   *
   * @returns {((what: number|HTMLMediaElement) => void)|null} handed a number, sets the volume; handed a player,
   *   puts it in
   */
  makeVolumeControl() {
    const win = this.contentWindow;
    if (!win || this.document?.nodePrincipal?.isSystemPrincipal) return null;
    const sandbox = Cu.Sandbox(/** @type {*} */ (win), {
      sandboxPrototype: win,
      wantXrays: false,
      sameZoneAs: win,
      sandboxName: "Mosaic Browser volume",
    });
    const control = Cu.evalInSandbox(VOLUME_CONTROL, sandbox);
    // (A player starting without the page's play(): autoplay.)
    win.addEventListener(
      "play",
      (event) => {
        try {
          const el = event.composedTarget ?? event.target;
          if (/** @type {GeckoClass<typeof HTMLMediaElement>} */ (HTMLMediaElement).isInstance(el)) control(el);
        } catch {}
      },
      { capture: true, mozSystemGroup: true },
    );
    return control;
  }

  /**
   * The players in the page's shadow roots, open or closed.
   *
   * @returns {HTMLMediaElement[]}
   */
  shadowMedia() {
    /** @type {HTMLMediaElement[]} */
    const found = [];
    const look = (/** @type {Document|ShadowRoot} */ root) => {
      for (const el of root.querySelectorAll("*")) {
        const shadow = el.openOrClosedShadowRoot;
        if (!shadow) continue;
        found.push(.../** @type {NodeListOf<HTMLMediaElement>} */ (shadow.querySelectorAll("audio, video")));
        look(shadow);
      }
    };
    if (this.document) look(this.document);
    return found;
  }

  /**
   * A hibernating tab's page stops: its timers, animation frames and sound.
   *
   * @param {boolean} frozen false: it goes on again
   */
  freeze(frozen) {
    if (!this.processRoot || this.frozen === frozen) return;
    try {
      const utils = this.contentWindow.windowUtils;
      if (frozen) utils.suspendTimeouts();
      else utils.resumeTimeouts();
      /** @type {boolean|undefined} */
      this.frozen = frozen;
    } catch {}
  }
}
