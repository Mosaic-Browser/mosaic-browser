// @ts-check
/**
 * @file
 * The welcome page (ui/pages/welcome.*): what the browser does, a step at a
 * time (Next, Back, Skip), in a new profile's first window, as its first
 * page; with a step for importing from another browser on this computer
 * (Import.sys.mjs), which the menu also opens on its own ("Import from
 * another browser"). Before it, the first time, how protected to be: a
 * security level (Settings.applySecurityLevel), Maximum unless another's
 * chosen (Skip too). Until it's finished (or skipped) it's the tour: it
 * comes back as the browser starts, and while it's in front the window has
 * nothing else of its own to use: no new tab, no closing its tab, no
 * toolbar, no menus, no shortcuts (they come back, fading in, once it's
 * done). (Part of a window's Shell: shell.mjs.)
 */
import { Mosaic, WELCOME_URL, NEW_TAB_URL, SETTINGS_URL, isPage, t } from "./common.mjs";

const { Import } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Import.sys.mjs");
const { Settings } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Settings.sys.mjs");

const WELCOMED = "mosaic.welcomed"; // (a pref: whether the profile's finished, or skipped, its welcome)
const SECURITY_CHOSEN = "mosaic.securityChosen"; // (a pref: whether its security level's been chosen, or skipped)
const SECURITY_STARTED = "mosaic.securityStarted"; // (a pref: whether SECURITY_SKIPPED was put in force before it was answered)
const SECURITY_SKIPPED = "maximum"; // (the level Skip takes, as the one chosen to start with)
// What the tour leaves working of the window's own, from its strip: its
// buttons (minimize, maximize, close), moving it, the tab itself, hints.
const TOUR_LEAVES = new Set([
  "shell:window",
  "shell:move-window",
  "shell:handle",
  "shell:slide-frame",
  "shell:activate-group",
  "shell:spring",
  "ui:tip",
  "ui:tip-hide",
]);

/**
 * The welcome page's part of a window's Shell: its methods, added to the
 * Shell's own (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * As the window's shown: the tour, if this profile hasn't finished it
   * (the first page already, as the browser starts: Mosaic.init). Never in
   * a page's pop-up.
   */
  maybeWelcome() {
    if (this.popup || Services.prefs.getBoolPref(WELCOMED, false)) return;
    // (Its security level, the one it starts on, in force at once, once: not
    // only when it's answered. The answer changes it.)
    if (!Services.prefs.getBoolPref(SECURITY_CHOSEN, false) && !Services.prefs.getBoolPref(SECURITY_STARTED, false)) {
      if (Settings.applySecurityLevel(SECURITY_SKIPPED)) Services.prefs.setBoolPref(SECURITY_STARTED, true);
    }
    const shown = [...this.tabs.values()].find((t) => this.showsWelcome(t));
    if (shown) this.showTab(shown);
    else this.openWelcomePage();
    this.sendState();
    this.focusPage();
  },

  /**
   * Whether the tour's in front (not finished yet, its page in the tab in
   * front, not importing alone; or, as the browser starts, that tab still
   * blank, about to have it): the window's own controls put away. (As the
   * tour's page connects, the window's told again: pages.mjs.)
   *
   * @returns {boolean}
   */
  touringNow() {
    if (this.popup || Services.prefs.getBoolPref(WELCOMED, false)) return false;
    const front = this.focusedTab();
    if (!front || front.welcomeAlone) return false;
    return this.showsWelcome(front) || (this.tabs.size === 1 && this.blankTab(front));
  },

  /**
   * Whether `tab` has nothing in it yet (no page, no history).
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  blankTab(tab) {
    const url = this.urlOf(tab);
    if (url && url !== "about:blank") return false;
    try {
      return !JSON.parse(this.window.SessionStore.getTabState(tab.gtab)).entries?.length;
    } catch {
      return true;
    }
  },

  /**
   * Whether `tab` shows the welcome page, or will (restored as the browser
   * starts, and not loaded yet: what it's to load).
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  showsWelcome(tab) {
    if (isPage(this.urlOf(tab), WELCOME_URL)) return true;
    try {
      const { entries = [], index = entries.length } = JSON.parse(this.window.SessionStore.getTabState(tab.gtab));
      return isPage(entries[index - 1]?.url ?? "", WELCOME_URL);
    } catch {
      return false;
    }
  },

  /**
   * Every shortcut (ours, Firefox's) off while the tour's in front, and
   * those back on after.
   */
  syncTouring() {
    const on = this.touringNow();
    if (on === Boolean(this.keysOffForTour)) return;
    this.keysOffForTour = on;
    for (const key of /** @type {NodeListOf<HTMLElement>} */ (this.document.querySelectorAll("key"))) {
      if (on && !key.hasAttribute("disabled")) {
        key.setAttribute("disabled", "true");
        key.dataset.pbTour = "off";
      } else if (!on && key.dataset.pbTour) {
        key.removeAttribute("disabled");
        delete key.dataset.pbTour;
      }
    }
  },

  /**
   * What the strip asks, while the tour's in front: only what it leaves.
   *
   * @param {string} channel the strip's message: 'shell:window', 'ui:tip'...
   * @returns {boolean} always true when the tour isn't in front
   */
  touringAllows(channel) {
    return !this.touringNow() || TOUR_LEAVES.has(channel);
  },

  /**
   * The tour finished (or skipped): never again, and the new tab page the
   * first page again; every window's controls back.
   */
  finishTour() {
    Services.prefs.setBoolPref(WELCOMED, true);
    Services.prefs.getDefaultBranch("").setStringPref("browser.startup.homepage", NEW_TAB_URL);
    Mosaic.forEachShell((shell) => shell.sendState());
  },

  /**
   * Brought to the front if it's open in this window; or in the tab in
   * front, if that's only a new tab page; or opened beside it. `step`:
   * "import", for that step alone.
   *
   * @param {string} [step=""]
   */
  openWelcomePage(step = "") {
    const url = step ? `${WELCOME_URL}#${step}` : WELCOME_URL;
    const open = [...this.tabs.values()].find((t) => this.showsWelcome(t));
    const front = this.focusedTab();
    if (!open && front && this.onlyNewTabPage(front.gtab)) {
      front.welcomeAlone = step === "import";
      this.load(front, url);
      return;
    }
    this.openOwnPage(url, (shown) => isPage(shown, WELCOME_URL), {
      // (A new one goes there itself, from its address.)
      onOpen: (/** @type {MosaicTab} */ tab, /** @type {boolean} */ fresh) => {
        tab.welcomeAlone = step === "import";
        if (!fresh) this.tellPage(tab, WELCOME_URL, "welcome:go", step);
      },
    });
  },

  /**
   * What the welcome page in `tab` asks, answered: the browsers there are to
   * import from ('welcome:sources'), an import run ('welcome:import': from
   * which, what of it, and the passwords' file picked in this tab, if any),
   * something done ('welcome:act': welcomePageAct), or how the security level's
   * asked ('welcome:security'). Null for anything else.
   *
   * @param {MosaicTab} tab
   * @param {string} channel
   * @param {*[]} args what came with it, three at most
   * @returns {Promise<*>}
   */
  async answerWelcomePage(tab, channel, [a, b, c]) {
    switch (channel) {
      case "welcome:sources":
        return Import.list();
      case "welcome:import": {
        // (The passwords' file: the one the user picked in this tab, named
        // by the token the page was given for it, never a path from the
        // page: it reads it, and may delete it.)
        const picked = tab.pickedPasswordsFile;
        const passwordsFile = picked && c?.passwordsFile && String(c.passwordsFile) === picked.token ? picked.path : "";
        return Import.run(String(a), Array.isArray(b) ? b.map(String) : [], {
          passwordsFile,
          deleteFile: Boolean(c?.deleteFile),
        });
      }
      case "welcome:act":
        return this.welcomePageAct(tab, String(a), b ?? null);
      case "welcome:security":
        return {
          ask: !Services.prefs.getBoolPref(SECURITY_CHOSEN, false) && !Services.prefs.getBoolPref(WELCOMED, false),
          levels: Settings.SECURITY_LEVELS,
          chosen: SECURITY_SKIPPED,
        };
    }
    return null;
  },

  /**
   * What the page asks done: a security level chosen (or skipped: null,
   * Maximum); a file of passwords another browser exported
   * picked ({ token, name }: the token names it to welcome:import; or
   * null); one of our pages opened, or the
   * palette; and, done, the new tab page in its place (or, importing alone,
   * `close`, its tab closed, unless it's the window's only one), the tour
   * finished; or finished with Settings in its place.
   *
   * @param {MosaicTab} tab the welcome page's
   * @param {string} type 'security', 'pick-passwords-file', 'open', 'done' or
   *   'settings'
   * @param {*} arg a level's id or null ('security'); which page ('open'); {
   *   close } ('done')
   * @returns {Promise<*>} 'security': whether the level's in force;
   *   'pick-passwords-file': { token, name } or null; the rest: nothing meant
   */
  async welcomePageAct(tab, type, arg) {
    switch (type) {
      case "security": {
        if (!Settings.applySecurityLevel(arg === null ? SECURITY_SKIPPED : String(arg))) return false;
        Services.prefs.setBoolPref(SECURITY_CHOSEN, true);
        return true;
      }
      case "pick-passwords-file": {
        const path = await this.pickFile(Ci.nsIFilePicker.modeOpen, t("welcome-file-picker"), {
          filter: [t("welcome-file-picker-filter"), "*.csv"],
        });
        if (!path) return null;
        const token = ChromeUtils.base64URLEncode(/** @type {*} */ (crypto.getRandomValues(new Uint8Array(16))), {
          pad: false,
        });
        tab.pickedPasswordsFile = { token, path };
        return { token, name: PathUtils.filename(path) };
      }
      case "open":
        if (arg === "settings") return this.openSettingsPage();
        if (arg === "passwords") return this.openPasswordsPage?.();
        if (arg === "extensions") return this.openExtensionsPage?.();
        if (arg === "palette") return this.openPalette?.();
        return undefined;
      case "done":
        if (!arg?.close) this.finishTour();
        if (arg?.close && this.tabs.size > 1) return this.askToClose([tab]);
        this.load(tab, NEW_TAB_URL);
        return this.focusPage();
      case "settings":
        this.finishTour();
        this.load(tab, SETTINGS_URL);
        return this.focusPage();
    }
    return undefined;
  },
};
