// @ts-check
/**
 * @file
 * The bar for while a screen, window or tab is shared (indicator.xhtml), in
 * place of Firefox's: Firefox (webrtcUI) opens it as sharing starts, calls
 * updateIndicatorState() as what's shared changes, and closingInternally()
 * before it closes it once sharing stops. It does what Firefox's does
 * (browser/base/content/webrtcIndicator.js), in our look:
 *
 * - shown while a screen, window or tab is shared (a camera or microphone
 *   alone only has its icon in Windows' notification area, Firefox's, as
 *   there), at the top of the page that's sharing, until it's dragged
 *   elsewhere;
 * - what's shared, and with which site, which goes back to its tab;
 * - Stop sharing, and Hide (to the taskbar);
 * - closed any other way (Alt+F4, the taskbar), sharing stops: it's never
 *   left going unseen;
 * - the microphone and camera turned off from it, where Firefox's setting
 *   for that is on (privacy.webrtc.globalMuteToggles).
 */

const { webrtcUI, showStreamSharingMenu } = ChromeUtils.importESModule('resource:///modules/webrtcUI.sys.mjs');
const { AppConstants } = ChromeUtils.importESModule('resource://gre/modules/AppConstants.sys.mjs');
const { Native } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Native.sys.mjs');

/** Called by webrtcUI: what's shared has changed. */
function updateIndicatorState() {
  SharingBar.update();
}

/** Called by webrtcUI just before it closes the bar (sharing's over). */
function closingInternally() {
  SharingBar.closingInternally = true;
}

/**
 * Who it's shared with, as it's said: a site's host (or an extension's
 * name); a page opened from a file on this computer, its file's name;
 * anything else, nothing (Firefox would say "Unknown origin").
 *
 * @param {string} href the address of the page it's shared with
 * @returns {string} '' for nothing
 */
function siteOf(href) {
  let uri;
  try {
    uri = Services.io.newURI(href);
  } catch {
    return '';
  }
  if (uri.schemeIs('file')) {
    try {
      return decodeURIComponent(new URL(href).pathname.split('/').pop() || '') || t('shell-indicator-local-file');
    } catch {
      return t('shell-indicator-local-file');
    }
  }
  if (uri.schemeIs('http') || uri.schemeIs('https') || uri.schemeIs('moz-extension'))
    return webrtcUI.getHostOrExtensionName(uri);
  return '';
}

/**
 * What the microphone's or the camera's button (`what`) does, while it's
 * on, or once it's been turned off (`off`).
 *
 * @param {string} what 'microphone' or 'camera'
 * @param {boolean} off
 * @returns {string}
 */
function toggleTitle(what, off) {
  if (what === 'camera') return t(off ? 'shell-indicator-camera-on' : 'shell-indicator-camera-off');
  return t(off ? 'shell-indicator-microphone-unmute' : 'shell-indicator-microphone-mute');
}

/**
 * The bar: what it shows of what's shared, where it is on the screen, and what
 * its buttons and its closing do.
 */
const SharingBar = {
  loaded: false,
  closingInternally: false,
  // (Dragged by the user: left where it's put.)
  moved: false,
  updating: false,
  statusBar: /** @type {*} */ (null), // (the system's notification area: Firefox's, on macOS)
  statusBarMenus: new Set(),
  muteToggles: Services.prefs.getBoolPref('privacy.webrtc.globalMuteToggles', false),
  hidden: Services.prefs.getBoolPref('privacy.webrtc.hideGlobalIndicator', false) || Services.appinfo.isWayland,

  /**
   * As its window opens: the rest waits for it to load (onLoad), and it's out
   * of sight from the start where it's to be hidden (Firefox's setting for
   * that, or on Wayland).
   */
  init() {
    addEventListener('load', () => this.onLoad(), { once: true });
    addEventListener('unload', () => this.onUnload(), { once: true });
    if (this.hidden) this.setVisible(false);
  },

  /**
   * The bar's window in sight (`on`), or out of sight, still open.
   *
   * @param {boolean} on
   */
  setVisible(on) {
    window.docShell.treeOwner.QueryInterface(Ci.nsIBaseWindow).visibility = on;
    document.documentElement.setAttribute('visible', String(on));
  },

  /**
   * The screens, windows and tabs shared, newest last.
   *
   * @returns {*[]} webrtcUI's streams
   */
  shared() {
    return webrtcUI.getActiveStreams(false, false, true, true, true);
  },

  /**
   * Drawn again for what's shared now: the notification area's icons, whether
   * the bar's in sight, what's shared and with whom, and its buttons; then
   * sized to fit, kept on the screen and, unless it's been dragged, placed over
   * the page that's sharing. Nothing until it's loaded.
   */
  update() {
    if (!this.loaded) return; // (it updates itself once it's loaded)
    this.updating = true;
    const kind = webrtcUI.showScreenSharingIndicator ?? ''; // Screen, Window, Browser, or ...Paused
    const camera = webrtcUI.showCameraIndicator;
    const microphone = webrtcUI.showMicrophoneIndicator;

    // Windows' notification area: an icon for each kind in use, Firefox's.
    if (this.statusBar) {
      for (const [name, shown] of [
        ['Camera', camera],
        ['Microphone', microphone],
        ['Screen', kind],
      ]) {
        const menu = document.getElementById(`webRTC-sharing${name}-menu`);
        if (shown && !this.statusBarMenus.has(menu)) {
          this.statusBar.addItem(menu);
          this.statusBarMenus.add(menu);
        } else if (!shown && this.statusBarMenus.has(menu)) {
          this.statusBar.removeItem(menu);
          this.statusBarMenus.delete(menu);
        }
      }
    }

    // (A camera or microphone alone too: Firefox hides this then, as its
    // tab and address bar say so, which ours don't show.)
    if (!this.muteToggles && !kind && !camera && !microphone) this.setVisible(false);
    else if (!this.hidden) this.setVisible(true);

    // What's shared, and with whom.
    const streams = this.shared();
    const browserWindow =
      kind.startsWith('Window') &&
      streams.some((s) => s.types.window && s.devices?.some((/** @type {*} */ d) => d.scary));
    let title = 'shell-indicator-window';
    if (kind.startsWith('Screen')) title = 'shell-indicator-screen';
    else if (kind.startsWith('Browser')) title = 'shell-indicator-tab';
    else if (browserWindow) title = 'shell-indicator-browser-window';
    else if (!kind) title = camera ? 'shell-indicator-camera' : 'shell-indicator-microphone';
    document.getElementById('title').textContent = kind.endsWith('Paused')
      ? t('shell-indicator-paused', { what: t(title) })
      : t(title);
    // (With whom: those a screen's shared with, else those using a camera or microphone.)
    const named = streams.length ? streams : webrtcUI.getActiveStreams(true, true, false, false, false);
    const sites = [...new Set(named.map((/** @type {*} */ s) => siteOf(s.uri)).filter(Boolean))];
    const site = sites.at(-1);
    document.getElementById('site').textContent = !site
      ? ''
      : sites.length > 1
        ? t('shell-indicator-with-more', { site, more: sites.length - 1 })
        : t('shell-indicator-with', { site });
    document.documentElement.classList.toggle(
      'scary',
      kind.startsWith('Screen') || kind.startsWith('Browser') || browserWindow,
    );
    document.getElementById('stop-sharing').hidden = !kind;

    const mic = document.getElementById('microphone-toggle');
    const cam = document.getElementById('camera-toggle');
    mic.hidden = !(this.muteToggles && microphone);
    cam.hidden = !(this.muteToggles && camera);

    if (window.windowState != window.STATE_MINIMIZED) {
      window.sizeToContent();
      this.keepOnScreen();
      if (!this.moved) {
        this.placeOverPage();
        this.keepOnScreen();
      }
    }
    this.updating = false;
  },

  /** Wider now, perhaps: none of it off the screen's edge. */
  keepOnScreen() {
    const x = Math.max(window.screenX, screen.availLeft);
    const max = screen.availLeft + screen.availWidth - document.documentElement.clientWidth;
    window.moveTo(Math.min(x, max), window.screenY);
  },

  /**
   * At the top of the page that's sharing, in the middle, a little below
   * its edge. (Worked out in the screen's own pixels: the browser's window
   * and this one can be on screens of different scales, each one's CSS
   * pixels its own. Moved onto a screen of another scale, placed again in
   * its.)
   */
  placeOverPage() {
    const browser = this.newest()?.browser;
    if (!browser) return;
    const win = browser.documentGlobal;
    const rect = win.windowUtils.getBoundsWithoutFlushing(browser);
    const place = () => {
      const { width } = window.windowUtils.getBoundsWithoutFlushing(document.documentElement);
      const theirs = win.devicePixelRatio || 1;
      const ours = window.devicePixelRatio || 1;
      const x = (win.mozInnerScreenX + rect.left + rect.width / 2) * theirs - (width * ours) / 2;
      const y = (win.mozInnerScreenY + rect.top + 8) * theirs;
      window.moveTo(Math.round(x / ours), Math.round(y / ours));
    };
    const scale = window.devicePixelRatio;
    place();
    if (window.devicePixelRatio !== scale) place();
  },

  /**
   * The newest sharing (a screen's first; else a camera's or microphone's).
   *
   * @returns {*} one of webrtcUI's streams; null if nothing's shared
   */
  newest() {
    const streams = this.shared();
    if (streams.length) return streams.at(-1);
    return webrtcUI.getActiveStreams(true, true, false, false, false).at(-1) ?? null;
  },

  /**
   * Its tab to the front, in its window.
   *
   * @param {*} stream one of webrtcUI's (its `browser` and `tab`); nothing for
   *   none
   */
  goTo(stream) {
    const browser = stream?.browser;
    const win = browser?.documentGlobal;
    if (!win) return;
    win.focus();
    const shell = win.pbShell;
    const tab = stream.tab && shell?.tabOf(stream.tab);
    if (tab) shell.showTab(tab);
    else if (stream.tab) win.gBrowser.selectedTab = stream.tab;
  },

  /**
   * The screens, windows and tabs shared, shared no more (a camera or
   * microphone stays on).
   */
  stopSharing() {
    const streams = this.shared();
    if (streams.length) webrtcUI.stopSharingStreams(streams, false, false, true, true);
  },

  /**
   * Loaded: Windows' frame taken off it, the notification area's icons and
   * their menus set up, the bar drawn for what's shared, its buttons set to
   * work, and its closing and its being moved watched.
   */
  onLoad() {
    this.loaded = true;
    // The window is the bar: Windows' frame round it taken off (it would
    // show as a white edge), and on Windows 11 its corners rounded.
    if (AppConstants.platform == 'win') document.documentElement.classList.toggle('rounded', Native.frameless(window));
    if (AppConstants.platform == 'win' || AppConstants.platform == 'macosx') {
      this.statusBar = Cc['@mozilla.org/widget/systemstatusbar;1'].getService(Ci.nsISystemStatusBar);
      addEventListener('popupshowing', (e) => {
        if (!this.isDeviceMenu(e)) return;
        // (Opened from the notification area while the bar's hidden: still hidden.)
        if (document.documentElement.getAttribute('visible') != 'true')
          window.docShell.treeOwner.QueryInterface(Ci.nsIBaseWindow).visibility = false;
        showStreamSharingMenu(window, e, true);
      });
      addEventListener('popuphiding', (e) => {
        if (this.isDeviceMenu(e)) /** @type {Element} */ (e.target).replaceChildren();
      });
      // (A tab chosen from those menus: back to it.)
      addEventListener('command', (e) => this.goTo(/** @type {*} */ (e.target).stream));
    }
    this.update();

    document.getElementById('what').addEventListener('click', () => this.goTo(this.newest()));
    document.getElementById('stop-sharing').addEventListener('click', () => this.stopSharing());
    document.getElementById('minimize').addEventListener('click', () => window.minimize());
    document
      .getElementById('microphone-toggle')
      .addEventListener('click', (e) =>
        this.toggle(/** @type {HTMLElement} */ (e.currentTarget), 'WebRTC:GlobalMicrophoneMute', 'microphone'),
      );
    document
      .getElementById('camera-toggle')
      .addEventListener('click', (e) =>
        this.toggle(/** @type {HTMLElement} */ (e.currentTarget), 'WebRTC:GlobalCameraMute', 'camera'),
      );
    document.getElementById('microphone-toggle').title = toggleTitle('microphone', false);
    document.getElementById('camera-toggle').title = toggleTitle('camera', false);
    addEventListener('sizemodechange', () => {
      if (window.windowState != window.STATE_MINIMIZED) this.update();
    });
    // (Closed by Windows, or by Firefox: see onClose.)
    addEventListener('DOMWindowClose', (e) => this.onClose(e));
    addEventListener('close', (e) => this.onClose(e));
    window.windowRoot.addEventListener('MozUpdateWindowPos', () => {
      if (!this.updating) this.moved = true;
    });
    // (Said by screen readers, once.)
    document.documentElement.dispatchEvent(new CustomEvent('AlertActive', { bubbles: true, cancelable: true }));
  },

  /**
   * Whether `event` comes from one of the notification area's menus (the
   * camera's, the microphone's or the screen's).
   *
   * @param {Event} event
   * @returns {boolean}
   */
  isDeviceMenu(event) {
    return ['Camera', 'Microphone', 'Screen'].includes(/** @type {Element} */ (event.target).getAttribute?.('type'));
  },

  /**
   * Closed, but not by Firefox (sharing's over): sharing stopped, so it's
   * never left going unseen. (A camera or microphone in use keeps its icons
   * in the notification area: the bar stays, out of sight.)
   *
   * @param {Event} event
   */
  onClose(event) {
    if (!this.muteToggles && (webrtcUI.showCameraIndicator || webrtcUI.showMicrophoneIndicator)) {
      event.preventDefault();
      this.setVisible(false);
    }
    if (this.closingInternally) return;
    const streams = webrtcUI.getActiveStreams(this.muteToggles, this.muteToggles, true, true, true);
    webrtcUI.stopSharingStreams(streams, this.muteToggles, this.muteToggles, true, true);
  },

  /**
   * Its window gone: the microphone and camera on again everywhere, and its
   * icons out of the notification area.
   */
  onUnload() {
    Services.ppmm.sharedData.set('WebRTC:GlobalCameraMute', false);
    Services.ppmm.sharedData.set('WebRTC:GlobalMicrophoneMute', false);
    Services.ppmm.sharedData.flush();
    for (const menu of this.statusBarMenus) this.statusBar?.removeItem(menu);
  },

  /**
   * The microphone or camera turned off everywhere (or on again).
   *
   * @param {HTMLElement} button the one pressed
   * @param {string} key what Firefox's processes share it by:
   *   'WebRTC:GlobalMicrophoneMute' or 'WebRTC:GlobalCameraMute'
   * @param {string} what 'microphone' or 'camera'
   */
  toggle(button, key, what) {
    const off = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(off));
    button.title = toggleTitle(what, off);
    Services.ppmm.sharedData.set(key, off);
    Services.ppmm.sharedData.flush();
  },
};

SharingBar.init();
