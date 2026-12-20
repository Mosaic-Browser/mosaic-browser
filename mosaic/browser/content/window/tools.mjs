// @ts-check
/**
 * @file
 * Tools for the page in front: Ctrl+1 to 9 in the strip; a screenshot (an
 * area of the page, or the whole of it, scrolled-off parts too: Firefox's
 * Screenshots); reader view (Firefox's: its button in our address bar
 * while a page can be read so); translating the page (Firefox's, on this
 * computer: the address bar's button while it's in another language); the
 * page's source; the task manager (Firefox's about:processes); and
 * bookmarks exported to an HTML file, or imported from one; and video
 * sandboxing, a tab's choice: its page's full screen (a video's) filling
 * only the tab's own place, its pane in a split, the window left as it is.
 * (Part of a window's Shell: shell.mjs.)
 */
import { Mosaic, isRect, t, endX } from "./common.mjs";

/**
 * Firefox's own, loaded when first used. (Anything, to the checker: their
 * classes are changed here, and what's used of them isn't in Firefox's types.)
 *
 * @type {{ AboutReaderParent: *, BookmarkHTMLUtils: *, ScreenshotsUtils: *,
 *   TranslationsParent: *, DOMFullscreenParent: * }}
 */
const lazy = /** @type {*} */ ({});
ChromeUtils.defineESModuleGetters(lazy, {
  AboutReaderParent: "resource:///actors/AboutReaderParent.sys.mjs",
  BookmarkHTMLUtils: "resource://gre/modules/BookmarkHTMLUtils.sys.mjs",
  ScreenshotsUtils: "moz-src:///browser/components/screenshots/ScreenshotsUtils.sys.mjs",
  TranslationsParent: "resource://gre/actors/TranslationsParent.sys.mjs",
  DOMFullscreenParent: "resource:///actors/DOMFullscreenParent.sys.mjs",
});

const VIDEO_IN_PANE = "pbVideoInPane"; // (SessionStore, a tab's) "1": its page's full screen kept in its place; "0": not, whatever the default
const VIDEO_IN_SPLITS = "videoInPaneInSplits"; // (our store) video sandboxing on by default for a split's tabs

const READER = "about:reader?url=";
// Where the screenshot button is, if anywhere (Settings > Toolbar): among
// the toolbar's buttons (a pane bar's too), or at the address bar's end.
const SCREENSHOT_PLACES = ["off", "toolbar", "address"];
const SCREENSHOT_SETTING = "screenshotButton";

/**
 * A language as it's said, in the interface's ("fr" -> "French").
 *
 * @param {string} tag a language tag
 * @returns {string} the tag itself if it has no name
 */
function languageName(tag) {
  try {
    return new Intl.DisplayNames(undefined, { type: "language" }).of(tag) ?? tag;
  } catch {
    return tag;
  }
}

/**
 * A language tag's language alone, in lower case ("fr-CA" -> "fr").
 *
 * @param {string} tag
 * @returns {string}
 */
const primary = (tag) =>
  String(tag ?? "")
    .split("-")[0]
    .toLowerCase();

/**
 * This part of a window's Shell: its methods, added to the Shell's own
 * (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * As the window starts (shell.mjs): the address bar told as a page can be
   * read in reader view (Firefox's own button, which says so, isn't shown),
   * and as its language is found or it's translated.
   */
  watchTools() {
    const ReaderParent = lazy.AboutReaderParent;
    if (!ReaderParent.prototype.pbWatched) {
      ReaderParent.prototype.pbWatched = true;
      const update = ReaderParent.prototype.updateReaderButton;
      ReaderParent.prototype.updateReaderButton = function (/** @type {*} */ browser) {
        try {
          const shell = browser?.documentGlobal?.pbShell;
          if (shell?.shownBrowsers?.().includes(browser)) shell.sendStateSoon();
        } catch {}
        return update.call(this, browser);
      };
    }
    // (In a moment, not at once: Firefox's translations actor says so as it's
    // made, and sendState asks for it, so at once it'd be made again, round
    // and round till the stack ran out.)
    this.window.addEventListener("TranslationsParent:LanguageState", () => this.sendStateSoon());
    // (A screenshot's preview, Firefox's dialog over the page: marked, so
    // window.css can draw it flowing out of the toolbar.)
    this.window.addEventListener("dialogopen", (/** @type {*} */ e) => {
      const dialog = e.detail?.dialog;
      if (String(dialog?._openedURL ?? "").startsWith("chrome://browser/content/screenshots/screenshots-preview.html"))
        dialog._box?.setAttribute("pb-screenshot-preview", "");
    });
    // (A video-sandboxed tab's page going full screen: within its place.)
    const FullscreenParent = lazy.DOMFullscreenParent;
    if (!FullscreenParent.prototype.pbContained) {
      FullscreenParent.prototype.pbContained = true;
      const receive = FullscreenParent.prototype.receiveMessage;
      FullscreenParent.prototype.receiveMessage = function (/** @type {*} */ message) {
        let shell = null;
        try {
          const browser = this.browsingContext?.top?.embedderElement;
          shell = browser?.documentGlobal?.pbShell;
          if (shell?.fullscreenInPlace?.(this, message, browser) && shell.containFullscreen(this, message, browser))
            return undefined;
        } catch (error) {
          console.error("Mosaic Browser: a page's full screen in its pane", error);
        }
        return receive.call(this, message);
      };
      // (A frame of one gone, its tab closed or its page left, while it was
      // waiting on the next: the rest of its page's frames told to leave, as
      // Firefox would, but not the window: Firefox's cleaning up after it,
      // the window's part, would take another tab's full screen out from
      // under it.)
      const destroyed = FullscreenParent.prototype.didDestroy;
      FullscreenParent.prototype.didDestroy = function () {
        try {
          const browser = this.browsingContext?.top?.embedderElement;
          if (this.pbInPlace && browser?.pbFullscreenRun) {
            const waiting = this.waitingForChildEnterFullscreen || this.waitingForChildExitFullscreen;
            this.waitingForChildEnterFullscreen = false;
            this.waitingForChildExitFullscreen = false;
            this._didDestroy = true;
            if (waiting) browser.documentGlobal?.pbShell?.leaveFullscreenInPlace(this, browser);
          }
        } catch (error) {
          console.error("Mosaic Browser: a page's full screen in its pane", error);
        }
        return destroyed.call(this);
      };
    }
  },

  // ---- Video sandboxing ----
  //
  // A page asks to go full screen; Firefox makes the window full screen,
  // the tab's <browser> over everything in it, then has the page's frames
  // enter it (browser-fullScreenAndPointerLock.js, DOMFullscreenParent).
  // For a tab with video sandboxing on, the window's part is left out: the
  // frames are told straight away, so the page's full screen element fills
  // the page, where it is (its pane, in a split), and the window, the strip
  // and the other panes stay as they are. Leaving is the same the other way.
  // Switching tabs doesn't end it, as it would Firefox's.

  /**
   * Whether `tab` has video sandboxing on: as it's been set for the tab,
   * or else as it is by default (on for a split's tabs, if Settings say so).
   *
   * @param {MosaicTab|null} tab
   * @returns {boolean}
   */
  videoInPane(tab) {
    if (!tab) return false;
    let set = "";
    try {
      set = this.window.SessionStore.getCustomTabValue(tab.gtab, VIDEO_IN_PANE);
    } catch {}
    return set === "1" || (set !== "0" && this.videoInPaneByDefault(tab));
  },

  /**
   * Whether video sandboxing is on for `tab` by default: it's in a split, and
   * Settings have it on for a split's tabs.
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  videoInPaneByDefault(tab) {
    return Boolean(this.store.getSetting(VIDEO_IN_SPLITS, false) && this.groupForTab(tab.id)?.layout.isSplit);
  },

  /**
   * Set for the tab; set as the default is, it goes with the default again
   * (a split's tab taken out of it, say).
   *
   * @param {MosaicTab} tab
   * @param {boolean} on
   */
  setVideoInPane(tab, on) {
    try {
      if (on === this.videoInPaneByDefault(tab)) this.window.SessionStore.deleteCustomTabValue(tab.gtab, VIDEO_IN_PANE);
      else this.window.SessionStore.setCustomTabValue(tab.gtab, VIDEO_IN_PANE, on ? "1" : "0");
    } catch (error) {
      console.error("Mosaic Browser: video sandboxing", error);
    }
  },

  /**
   * Whether a full screen message from `browser`'s frames (`actor`: the
   * frame's) is ours. A request: if its tab has video sandboxing on (and
   * isn't full screen Firefox's way already), or it's full screen within its
   * place already. The rest: as the full screen they're part of went in (the
   * setting changed since, it leaves as it went in).
   *
   * @param {*} actor Firefox's DOMFullscreenParent
   * @param {{ name: string, data?: * }} message as its receiveMessage takes it
   * @param {FirefoxBrowser|null} browser the tab's <browser>
   * @returns {boolean}
   */
  fullscreenInPlace(actor, message, browser) {
    if (!browser) return false;
    if (message.name !== "DOMFullscreen:Request") return Boolean(actor.pbInPlace && browser.pbFullscreenRun);
    if (browser.pbFullscreenInPlace) return true;
    const inPlace =
      this.document.fullscreenElement !== browser &&
      this.videoInPane(this.tabOf(this.gBrowser.getTabForBrowser(browser)));
    if (!inPlace) {
      delete browser.pbFullscreenRun;
      delete actor.pbInPlace;
    }
    return inPlace;
  },

  /**
   * Firefox's full screen messages from `browser`'s frames (`actor`: the
   * frame's), as Firefox has them but for the window's part. Answers whether
   * it took the message; the rest are Firefox's (the page drawn).
   * `browser.pbFullscreenInPlace`: true while it is; `pbFullscreenRun`, its
   * last: { origin (the frame that asked, as Firefox's request origin is,
   * but this tab's alone), keyboardLock }.
   *
   * @param {*} actor Firefox's DOMFullscreenParent
   * @param {{ name: string, data?: * }} message as its receiveMessage takes it
   * @param {FirefoxBrowser} browser the tab's <browser>
   * @returns {boolean}
   */
  containFullscreen(actor, message, browser) {
    let run = browser.pbFullscreenRun;
    const on = Boolean(browser.pbFullscreenInPlace);
    const keyboardLock = () =>
      Services.prefs.getBoolPref("dom.fullscreen.keyboard_lock.enabled", false) &&
      message.data?.fullscreenKeyboardLock === "browser";
    switch (message.name) {
      case "DOMFullscreen:Request":
        if (!on || !run) run = browser.pbFullscreenRun = {};
        browser.pbFullscreenInPlace = true;
        run.origin = Cu.getWeakReference(actor);
        run.keyboardLock = keyboardLock();
        actor.pbInPlace = true;
        actor.fullscreenKeyboardLock = "none";
        actor.manager.fullscreen = true;
        actor.waitingForChildExitFullscreen = false;
        this.enterFullscreenInPlace(actor, browser);
        this.noticeFullscreenInPlace(browser);
        return true;
      // (A frame between the page and the one that asked, in: on to the next.)
      case "DOMFullscreen:Entered":
        actor.manager.fullscreen = true;
        actor.nextMsgRecipient = null;
        actor.waitingForChildEnterFullscreen = false;
        this.enterFullscreenInPlace(actor, browser);
        return true;
      // (Out: from the frame that asked, as Firefox's is.)
      case "DOMFullscreen:Exit": {
        actor.manager.fullscreen = false;
        actor.waitingForChildEnterFullscreen = false;
        const origin = run?.origin?.get();
        this.leaveFullscreenInPlace(origin && !origin.hasBeenDestroyed() ? origin : actor, browser);
        return true;
      }
      // (A frame between, out: on to the next.)
      case "DOMFullscreen:Exited":
        actor.manager.fullscreen = false;
        actor.waitingForChildExitFullscreen = false;
        this.leaveFullscreenInPlace(actor, browser);
        return true;
      case "DOMFullscreen:NewOrigin":
        if (on) this.noticeFullscreenInPlace(browser);
        return true;
      case "DOMFullscreen:UpdateKeyboardLock":
        if (on && run && run.keyboardLock !== keyboardLock()) {
          run.keyboardLock = keyboardLock();
          this.noticeFullscreenInPlace(browser);
        }
        return true;
    }
    return false;
  },

  /**
   * Our notice for a page gone full screen within its place: how to get out
   * (Esc held, if the page takes the keyboard).
   *
   * @param {FirefoxBrowser} browser the tab's <browser>
   */
  noticeFullscreenInPlace(browser) {
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    if (tab) this.showFullscreenNotice?.(tab, { keyboardLock: Boolean(browser.pbFullscreenRun?.keyboardLock) });
  },

  /**
   * The next of the page's frames to be told (Firefox's way of finding it:
   * `actor`'s nearest ancestor in another process, up to the page itself,
   * then the frame that asked: this tab's, not the window's last).
   *
   * @param {*} actor Firefox's DOMFullscreenParent, the frame's that was
   *   just told
   * @param {FirefoxBrowser} browser the tab's <browser>
   * @param {boolean} cached the one Firefox kept for `actor`, if it has one
   *   (leaving)
   * @returns {*[]} [its actor or null, the browsing context of its frame
   *   that's in another process; null for the frame that asked]
   */
  nextInPlace(actor, browser, cached) {
    let [target, inProcessBC] = this.window.FullScreen._getNextMsgRecipientActor(actor, cached);
    if (!inProcessBC) {
      target = browser.pbFullscreenRun?.origin?.get() ?? null;
      if (target?.hasBeenDestroyed() || target?.windowContext?.isInBFCache) target = null;
    }
    return [target, inProcessBC];
  },

  /**
   * The next of the page's frames told to leave full screen; once it's the
   * frame that asked, the page is out (the window, and its notice for
   * another tab's full screen, left as they are).
   *
   * @param {*} actor Firefox's DOMFullscreenParent, the frame's that's out
   * @param {FirefoxBrowser} browser the tab's <browser>
   */
  leaveFullscreenInPlace(actor, browser) {
    const [target, inProcessBC] = this.nextInPlace(actor, browser, true);
    if (target) {
      target.waitingForChildExitFullscreen = true;
      target.sendAsyncMessage("DOMFullscreen:CleanUp", { remoteFrameBC: inProcessBC });
      if (inProcessBC) return;
    }
    if (browser.pbFullscreenInPlace) {
      delete browser.pbFullscreenInPlace;
      if (!this.document.fullscreen) this.hideFullscreenNotice?.();
    }
  },

  /**
   * The next of the page's frames told to enter full screen.
   *
   * @param {*} actor Firefox's DOMFullscreenParent, the frame's that's in
   * @param {FirefoxBrowser} browser the tab's <browser>
   */
  enterFullscreenInPlace(actor, browser) {
    const [target, inProcessBC] = this.nextInPlace(actor, browser, false);
    if (!target) return;
    // (The frame that asked: its page kept to the frame's size, MosaicPageChild.)
    if (!inProcessBC) {
      try {
        target.manager.getActor("MosaicPage").sendAsyncMessage("MosaicPage:FullscreenInPlace");
      } catch (error) {
        console.error("Mosaic Browser: a page's full screen in its pane", error);
      }
    }
    target.pbInPlace = true;
    target.waitingForChildEnterFullscreen = true;
    target.sendAsyncMessage("DOMFullscreen:Entered", { remoteFrameBC: inProcessBC });
  },

  /**
   * The strip's entry at `index` (a tab, or a split) in front; -1: its last.
   *
   * @param {number} index from 0
   */
  selectStripEntry(index) {
    const strip = this.stripGroups();
    const group = index < 0 ? strip.at(-1) : strip[index];
    if (group) this.activateGroup(group.id);
  },

  /**
   * A screenshot of `tab`'s page: Firefox's, over it, which asks for an
   * area dragged out (or clicked, an element), or offers the visible part,
   * or the whole page; then copied or saved.
   *
   * @param {MosaicTab} tab
   */
  takeScreenshot(tab) {
    const browser = tab.gtab.linkedBrowser;
    if (!browser || !/^(https?|file|about|moz-extension):/i.test(this.urlOf(tab))) return;
    try {
      // (Its buttons over an area set in from the edges: MosaicPageChild.)
      browser.browsingContext?.currentWindowGlobal?.getActor("MosaicPage")?.sendAsyncMessage("MosaicPage:Screenshot");
      lazy.ScreenshotsUtils.start(browser, "Shortcut");
    } catch (error) {
      console.error("Mosaic Browser: a screenshot", error);
    }
  },

  /**
   * Where the screenshot button is: 'off' (the default: nowhere, Ctrl+Shift+S
   * and the palette still take one), 'toolbar' or 'address'.
   *
   * @returns {string}
   */
  screenshotPlace() {
    const place = this.store.getSetting(SCREENSHOT_SETTING, "off");
    return SCREENSHOT_PLACES.includes(place) ? place : "off";
  },

  /**
   * The screenshot button put at `place` (as screenshotPlace), kept, and every
   * window's bars told.
   *
   * @param {string} place
   */
  setScreenshotPlace(place) {
    if (!SCREENSHOT_PLACES.includes(place)) return;
    this.store.setSetting(SCREENSHOT_SETTING, place);
    Mosaic.forEachShell((shell) => shell.sendState());
  },

  /**
   * The screenshot button right-clicked (in `view`, at `rect` there): its
   * menu under it, to move it to the other place or take it away.
   *
   * @param {UiView} view the view the button's in (the toolbar's, a pane bar's)
   * @param {Rect} rect the
   *   button's, in its view
   */
  openScreenshotButtonMenu(view, rect) {
    const place = this.screenshotPlace();
    if (!isRect(rect) || place === "off") return;
    const origin = view.getBounds();
    const items =
      place === "toolbar"
        ? [
            { id: "address", label: t("shell-screenshot-to-address"), icon: "pin-address" },
            { id: "off", label: t("shell-media-remove"), icon: "unpin" },
          ]
        : [
            { id: "toolbar", label: t("sidebar-menu-to-toolbar"), icon: "toolbar" },
            { id: "off", label: t("shell-screenshot-remove-address"), icon: "unpin" },
          ];
    this.openMenu(
      { kind: "screenshot-button" },
      { items },
      { x: endX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 },
    );
  },

  /**
   * What was chosen in the screenshot button's menu: 'toolbar', 'address' or
   * 'off'.
   *
   * @param {string} type
   */
  runScreenshotButtonAction(type) {
    this.closeMenu({ refocus: false });
    this.setScreenshotPlace(type);
  },

  /**
   * The page's source, in a tab beside it (in its sandbox, if it's in one).
   *
   * @param {MosaicTab} tab
   */
  viewSource(tab) {
    const url = this.urlOf(tab);
    if (/^(https?|file):/i.test(url)) this.openFromPage(tab, `view-source:${url}`, "foreground");
  },

  /**
   * Firefox's task manager (about:processes: each tab's memory and
   * processor use, to close one that's too much), a tab of its own.
   */
  openTaskManager() {
    const tab = this.openTab("about:processes", {
      userContextId: 0,
      place: (t) => {
        this.groups.push(this.newGroup(t.id));
        this.orderGroups();
      },
    });
    this.activeGroupId = this.groupForTab(tab.id).id;
    this.applyLayout();
  },

  /**
   * Reader view, for the address bar: "on" (the page is in it), "available"
   * (it can be read so: Firefox found an article in it), or null.
   *
   * @param {MosaicTab} tab
   * @returns {string|null}
   */
  readerState(tab) {
    const url = this.urlOf(tab);
    if (url.startsWith(READER)) return "on";
    return tab.gtab.linkedBrowser?.isArticle ? "available" : null;
  },

  /**
   * Reader view, in or out (back to the page as it was).
   *
   * @param {MosaicTab} tab
   */
  toggleReaderView(tab) {
    const url = this.urlOf(tab);
    if (url.startsWith(READER)) {
      const original = new URL(url).searchParams.get("url");
      if (original && /^https?:/i.test(original)) this.load(tab, original);
      return;
    }
    if (/^https?:/i.test(url)) this.load(tab, `${READER}${encodeURIComponent(url)}`);
  },

  /**
   * Firefox's translations actor for `tab`'s page (TranslationsParent), which
   * knows its language and translates it; null if it has none.
   *
   * @param {MosaicTab} tab
   * @returns {*} Firefox's own
   */
  translationsOf(tab) {
    try {
      return lazy.TranslationsParent.getTranslationsActor(tab.gtab.linkedBrowser);
    } catch {
      return null;
    }
  },

  /**
   * Translating, for the address bar: { from, to, translated } (language
   * tags, and names to show), or null where there's nothing to: a page in
   * the user's language, one Firefox can't translate, or not a web page.
   *
   * @param {MosaicTab} tab
   * @returns {{ from: string, to: string, fromName: string, toName: string,
   *   translated: boolean }|null}
   */
  translateState(tab) {
    if (!/^https?:/i.test(this.urlOf(tab))) return null;
    const state = this.translationsOf(tab)?.languageState;
    if (!state) return null;
    const pair = state.requestedLanguagePair;
    if (pair?.sourceLanguage && pair?.targetLanguage) {
      return {
        from: pair.sourceLanguage,
        to: pair.targetLanguage,
        fromName: languageName(pair.sourceLanguage),
        toName: languageName(pair.targetLanguage),
        translated: true,
      };
    }
    const found = state.detectedLanguages;
    if (
      !found?.docLangTag ||
      !found.isDocLangTagSupported ||
      !found.userLangTag ||
      primary(found.docLangTag) === primary(found.userLangTag)
    )
      return null;
    return {
      from: found.docLangTag,
      to: found.userLangTag,
      fromName: languageName(found.docLangTag),
      toName: languageName(found.userLangTag),
      translated: false,
    };
  },

  /**
   * Translated into the user's language, or back to the original.
   *
   * @param {MosaicTab} tab
   */
  translatePage(tab) {
    const state = this.translateState(tab);
    const actor = this.translationsOf(tab);
    if (!state || !actor) return;
    if (state.translated) actor.restorePage();
    else
      actor
        .translate({ sourceLanguage: state.from, targetLanguage: state.to }, false)
        ?.catch?.((/** @type {*} */ error) => console.error("Mosaic Browser: translating a page", error));
  },

  /**
   * The address bar's translate button: translate, or show the original.
   *
   * @param {UiView} view the view the address bar is in
   * @param {Rect} rect the
   *   button's, in that view
   */
  openTranslateMenu(view, rect) {
    const tab = this.tabForView?.(view);
    const state = tab && this.translateState(tab);
    if (!isRect(rect) || !state) return;
    const origin = view.getBounds();
    const point = { x: origin.x + rect.x, y: origin.y + rect.y + rect.height + 4 };
    /** @type {MenuEntry[]} */
    const items = state.translated
      ? [
          {
            id: "about",
            label: t("menus-translate-done", { from: state.fromName, to: state.toName }),
            icon: "translate",
            disabled: true,
            strong: true,
          },
          "-",
          { id: "original", label: t("menus-translate-original"), icon: "reset" },
        ]
      : [
          {
            id: "about",
            label: t("menus-translate-language", { language: state.fromName }),
            icon: "translate",
            disabled: true,
            strong: true,
          },
          "-",
          { id: "translate", label: t("menus-translate-to", { language: state.toName }), icon: "translate" },
        ];
    this.openMenu({ kind: "translate", tabId: tab.id }, { items }, point);
  },

  /**
   * What was chosen in the translate menu (openTranslateMenu): 'translate' or
   * 'original', the page of the tab it was opened for translated, or put back.
   *
   * @param {string} type
   */
  runTranslateAction(type) {
    const tab = this.tabs.get(this.menu?.tabId);
    this.closeMenu();
    if (tab && (type === "translate" || type === "original")) this.translatePage(tab);
  },

  /**
   * Every bookmark, into an HTML file (as every browser reads one), saved
   * where the user picks.
   */
  async exportBookmarks() {
    const path = await this.pickFile(Ci.nsIFilePicker.modeSave, t("prompts-bookmarks-export-pick"), {
      name: "bookmarks.html",
      filter: [t("prompts-bookmarks-export-kind"), "*.html; *.htm"],
    });
    if (!path) return;
    const ok = [{ id: "ok", label: t("prompts-button-ok"), primary: true }];
    try {
      await lazy.BookmarkHTMLUtils.exportToFile(path);
      await this.ask(
        {
          title: t("prompts-bookmarks-exported"),
          text: t("prompts-bookmarks-exported-text", { file: PathUtils.filename(path) }),
          buttons: ok,
        },
        "bookmarks-exported",
      );
    } catch (error) {
      console.error("Mosaic Browser: exporting bookmarks", error);
      await this.ask(
        {
          title: t("prompts-bookmarks-export-failed"),
          text: t("prompts-bookmarks-export-failed-text", { file: PathUtils.filename(path) }),
          buttons: ok,
        },
        "bookmarks-exported",
      );
    }
  },

  /** Bookmarks from an HTML file (another browser's export), added to these. */
  async importBookmarksFile() {
    const path = await this.pickFile(Ci.nsIFilePicker.modeOpen, t("prompts-bookmarks-import-pick"), {
      filter: [t("prompts-bookmarks-import-kind"), "*.html; *.htm"],
    });
    if (!path) return;
    const ok = [{ id: "ok", label: t("prompts-button-ok"), primary: true }];
    try {
      const count = await lazy.BookmarkHTMLUtils.importFromFile(path, { replace: false });
      await this.ask(
        { title: t("prompts-bookmarks-imported"), text: t("prompts-bookmarks-imported-text", { count }), buttons: ok },
        "bookmarks-imported",
      );
    } catch (error) {
      console.error("Mosaic Browser: importing bookmarks", error);
      await this.ask(
        { title: t("prompts-bookmarks-import-failed"), text: t("prompts-bookmarks-import-failed-text"), buttons: ok },
        "bookmarks-imported",
      );
    }
  },
};
