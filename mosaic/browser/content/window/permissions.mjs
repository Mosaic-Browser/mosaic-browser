// @ts-check
/**
 * @file
 * A site's questions (location, notifications...), asked by our prompt
 * (ui/prompt.*) hanging from under the start of the address bar where the
 * site is; what's
 * answered is Firefox's to keep (its permission manager: the site menu and
 * settings show it, Sites.sys.mjs). Firefox works out each question
 * (PermissionUI) and would show it in its own panel (PopupNotifications);
 * those our prompt asks are taken from there, and the answer given is the
 * one its panel would have given. A camera, microphone, screen or speakers
 * come with a choice of which: Firefox's own lists of them, which its panel
 * would show, read into ours, and set to what's chosen before it answers.
 * The rest (saving a password...) stay in Firefox's own panels, hung from
 * the same spot. (Part of a window's Shell: shell.mjs.)
 */
import {
  PROMPT_LEFT,
  PROMPT_WIDTH,
  PROMPT_WIDE,
  PROMPT_SIDES,
  PROMPT_BELOW,
  PROMPT_HIDE_ANIMATION,
  FRAME,
  Mosaic,
  keyLabel,
  t,
  rtl,
} from "./common.mjs";

const { describe } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sites.sys.mjs");

/**
 * The address of the site a page's `principal` is: a site's (http or
 * https) alone, null for any other (a sandboxed page's, a file's).
 *
 * @param {nsIPrincipal} principal
 * @returns {nsIURI|null}
 */
function askingSite(principal) {
  try {
    return principal?.isContentPrincipal && (principal.schemeIs("https") || principal.schemeIs("http"))
      ? principal.URI
      : null;
  } catch {
    return null;
  }
}

/**
 * The site at `uri`, as it's said: its host (and port, if any). Null for an
 * address that isn't a site's (http or https).
 *
 * @param {nsIURI|null} uri
 * @returns {string|null}
 */
function hostOf(uri) {
  try {
    return uri && (uri.schemeIs("https") || uri.schemeIs("http")) ? uri.hostPort : null;
  } catch {
    return null;
  }
}

// A site wanting a camera, microphone, screen or speakers (Firefox's one
// question for them all, shown from an anchor that says which): what, from
// which of Firefox's questions it is (askedFor: in whatever language it's
// in), else the anchor and the question's English words. (Firefox's lists,
// filled once it's asked, say for sure: mediaChoices.)
/** @type {MediaKind[]} */
const MEDIA_ORDER = ["camera", "screen", "microphone", "speaker"];
/**
 * What a site wanting a camera, microphone, screen or speakers is asking for
 * (in MEDIA_ORDER's order): by which of Firefox's questions `message` is
 * (askedFor), else by the anchor it's shown from and the question's English
 * words; a camera, if nothing says. Null for any other question of Firefox's
 * (`id`).
 *
 * @param {string} id Firefox's notification's id; "webRTC-shareDevices" is the
 *   one
 * @param {string} anchorId the id of the icon Firefox would show it from
 * @param {string} message the question, as Firefox words it
 * @param {string} origin the asking site, as Firefox names it (not looked at)
 * @returns {MediaKind[]|null}
 */
function mediaKinds(id, anchorId, message, origin) {
  if (id !== "webRTC-shareDevices") return null;
  const words = String(message ?? "");
  /** @type {Set<string>} */
  const kinds = new Set();
  const asked = askedFor(words);
  if (asked) {
    for (const what of asked.split("-and-")) kinds.add(what === "audio-capture" ? "microphone" : what);
    return MEDIA_ORDER.filter((kind) => kinds.has(kind));
  }
  if (anchorId === "webRTC-shareScreen-notification-icon") kinds.add("screen");
  else if (anchorId === "webRTC-shareSpeaker-notification-icon") kinds.add("speaker");
  else if (anchorId === "webRTC-shareMicrophone-notification-icon") kinds.add("microphone");
  if (/camera/i.test(words)) kinds.add("camera");
  if (/microphone/i.test(words)) kinds.add("microphone");
  if (/speaker/i.test(words)) kinds.add("speaker");
  if (!kinds.size) kinds.add("camera");
  return MEDIA_ORDER.filter((kind) => kinds.has(kind));
}

// Which of Firefox's questions (webrtcIndicator.ftl, as it words them for
// `origin`) `message` is: what it asks for ("camera-and-microphone"...), or
// null (one we don't know, or for a frame of another site's).
const MEDIA_QUESTIONS = [
  "camera",
  "microphone",
  "screen",
  "speaker",
  "audio-capture",
  "camera-and-microphone",
  "camera-and-audio-capture",
  "screen-and-microphone",
  "screen-and-audio-capture",
];
/** @type {Localization|null} */
let firefoxQuestions = null;
/**
 * Which of Firefox's questions for a camera, microphone, screen or speakers
 * `message` is, in whatever language it's in: what it asks for
 * ("camera-and-microphone"...). Null for one that isn't known, or that's for a
 * frame of another site's.
 *
 * @param {string} message the question, as Firefox words it
 * @returns {string|null} one of MEDIA_QUESTIONS
 */
function askedFor(message) {
  if (!message) return null;
  try {
    firefoxQuestions ??= new Localization(["browser/webrtcIndicator.ftl", "branding/brand.ftl"], true);
    for (const what of MEDIA_QUESTIONS) {
      // (As Firefox words it: the site's name put in after, where "<>" is.)
      if (
        firefoxQuestions.formatValueSync(`webrtc-allow-share-${what}`, { origin: "<>", thirdParty: "{}" }) === message
      )
        return what;
    }
  } catch {}
  return null;
}

// Firefox's lists in its panel (filled as it shows, read when it's
// answered), for each kind: the section that's shown for it, and its list.
/** @type {Record<string, { section: string, list: string }>} */
const MEDIA_LISTS = {
  camera: { section: "webRTC-selectCamera", list: "webRTC-selectCamera-menulist" },
  screen: { section: "webRTC-selectWindowOrScreen", list: "webRTC-selectWindow-menulist" },
  microphone: { section: "webRTC-selectMicrophone", list: "webRTC-selectMicrophone-menulist" },
  speaker: { section: "webRTC-selectSpeaker", list: "webRTC-selectSpeaker-richlistbox" },
};

/**
 * The choices in one of those lists: { value, label, type, scary }, the
 * placeholder ("Select a window or screen") and separators left out.
 *
 * @param {string} kind "camera", "screen", "microphone" or "speaker"
 * @param {DeviceList|null} list Firefox's list for it (a menulist; the speakers',
 *   a richlistbox)
 * @returns {MediaChoice[]} a screen's or window's with its deviceId and source too
 */
function listItems(kind, list) {
  if (!list) return [];
  const items =
    kind === "speaker"
      ? [...(list.itemChildren ?? [])]
      : [...(list.menupopup?.children ?? [])].filter((i) => i.localName === "menuitem");
  return items
    .filter((i) => !i.hasAttribute("disabled") && i.getAttribute("value") !== "-1")
    .map((i) => ({
      value: String(i.getAttribute("value") ?? ""),
      label: String(
        i.getAttribute("tooltiptext") ||
          i.getAttribute("label") ||
          i.querySelector?.("label")?.getAttribute("value") ||
          "",
      ),
      type: i.getAttribute("devicetype") || kind,
      scary: Boolean(i.scary),
      // (A screen's or window's: what it's captured as, for its picture.)
      ...(kind === "screen" && i.deviceId != null
        ? { deviceId: String(i.deviceId), source: String(i.mediaSource ?? "") }
        : {}),
    }));
}

// Firefox's questions our prompt asks: its notification's id, and what it's
// for (Sites.sys.mjs's KINDS).
/** @type {Record<string, string>} */
const OURS = {
  geolocation: "location",
  "web-notifications": "notifications",
  "persistent-storage": "storage",
  xr: "xr",
};

/**
 * What a window's Shell does for a site's questions, asked by our prompt: these
 * are added to its methods (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Firefox's panels anchored to a spot of ours, and the questions that are
   * ours taken from them (once they're there).
   */
  hookPrompts() {
    const doc = this.document;
    const anchor = doc.createElementNS("http://www.w3.org/1999/xhtml", "div");
    anchor.id = "pb-prompt-anchor";
    anchor.style.cssText = "position: fixed; width: 24px; height: 2px; pointer-events: none; left: 0; top: 0;";
    doc.body.appendChild(anchor);
    this.promptAnchor = anchor;
    this.prompt = null; // the question showing: { tabId, askId, height, shown }
    this.promptHideTimer = null;
    const hook = () => {
      try {
        const notifications = this.window.PopupNotifications;
        if (!notifications || notifications.pbHooked) return;
        notifications.pbHooked = true;
        // (Those Firefox hangs from its extensions button, at its toolbar's
        // right, their right edge under its: adding an extension, and how
        // that's going. From ours, the same way: extensions.mjs.)
        notifications._getVisibleAnchorElement = (/** @type {Element|null} */ asked) => {
          if (asked?.closest?.("#unified-extensions-button") && this.extensionAnchor) {
            return this.extensionAnchor(this.extensionButtonRect(null), "pb-notice-anchor");
          }
          this.placePromptAnchor();
          return anchor;
        };
        const show = notifications.show.bind(notifications);
        notifications.show = (/** @type {*[]} */ ...args) => this.takeQuestion(show, args);
      } catch (error) {
        console.error("Mosaic Browser: prompts", error);
      }
    };
    const onLoad = (/** @type {Event} */ event) => {
      if (event.target !== this.document) return;
      this.window.removeEventListener("load", onLoad);
      this.window.setTimeout(hook, 0);
    };
    this.window.addEventListener("load", onLoad);
    // (The window come to the front: the prompt's answers wait again, as
    // Firefox's panel's do; ui/prompt.js.)
    this.window.addEventListener("activate", () => {
      if (this.prompt?.revealed && !this.window.closed) this.promptView?.webContents.send("prompt:reveal");
    });
  },

  /**
   * A question Firefox is about to show in its panel: one of ours is kept
   * out of it (Firefox keeps it, unshown, until it's answered or goes) and
   * waits its turn in its tab.
   *
   * @param {Function} show Firefox's own PopupNotifications.show
   * @param {*[]} args what it was called with: [browser, id, message,
   *   anchorId, mainAction, secondaryActions, options]
   * @returns {*} Firefox's notification, as `show` gives it; null if the
   *   question was refused here
   */
  takeQuestion(show, args) {
    const [browser, id, message, anchorId, mainAction, secondaryActions, options] =
      /** @type {[FirefoxBrowser, string, string, string, PromptAction, PromptAction[], *]} */ (args);
    // (Adding an extension: where it may run asked too, extensions.mjs.)
    if (id === "addon-webext-permissions" && options?.customElementOptions && this.askExtensionAccess)
      return this.askExtensionAccess(show, args);
    const kinds = OURS[id] ? [OURS[id]] : mediaKinds(id, anchorId, message, options?.name);
    const tab = kinds && mainAction && !options?.dismissed ? this.tabOf(this.gBrowser.getTabForBrowser(browser)) : null;
    if (!tab) return show(...args);
    // (A private tab's site asking to show notifications: refused,
    // as Firefox's private windows refuse them. Shown, they'd stay in
    // Windows' notification centre once the sandbox has ended.)
    if (id === "web-notifications" && this.sandboxOf?.(tab)?.private) {
      try {
        secondaryActions?.[0]?.callback?.({ checkboxChecked: false, source: "button" });
      } catch {}
      return null;
    }
    // (Some say the site in their message instead: displayURI false.) The
    // site's the asking page's own (its principal's), never the tab's
    // address: that can be another site's while one's sign-in is asked for
    // over the page (currentAuthPromptURI). One it isn't asked of, the page
    // gone since, isn't answered (answerPrompt).
    const page = browser.browsingContext?.currentWindowGlobal;
    const uri = options.displayURI || askingSite(page?.documentPrincipal);
    const pageId = page?.innerWindowId ?? null;
    const media = !OURS[id];
    // (A camera's, microphone's or screen's question comes from the page's
    // process as it's asked, and Firefox names who asked (options.name: the
    // asking page's own site). The tab can have gone on to another site's
    // page by now, which ours would name, and be answered for the first:
    // refused, as the page that asked isn't there to be asked about.)
    if (media && typeof options.name === "string" && options.name && hostOf(uri) && options.name !== hostOf(uri)) {
      try {
        secondaryActions?.[0]?.callback?.({ checkboxChecked: false, source: "button" });
      } catch (error) {
        console.error("Mosaic Browser: a question from a page that's gone", error);
      }
      return null;
    }
    // (A camera or microphone can be allowed from now on where Firefox's
    // panel would have offered to remember it: not for a screen, or over
    // plain http. Its checkbox, sharing a screen, is another: whether to
    // silence notifications meanwhile, left off.)
    const remembers =
      media &&
      Boolean(options.checkbox) &&
      !options.checkbox.checkedState?.disableMainAction &&
      !kinds.includes("screen") &&
      !kinds.includes("speaker");
    /** @type {SiteAsk} */
    const ask = {
      id: Mosaic.ids.ask++, // (a number: the prompt's bridge says so)
      kinds,
      site: hostOf(uri), // (null: a page whose site isn't known)
      pageId, // (the page asking: its window's innerWindowId)
      browser,
      // (A frame of another site's that the page let ask, as Firefox names it.)
      other: options.secondName ? String(options.secondName).slice(0, 200) : null,
      // (Allowed this time only, or from now on: when Firefox's panel would
      // have asked whether to remember it.)
      // (Never from now on in a private tab: for this time only,
      // nothing of it kept once its sandbox ends.)
      once: this.sandboxOf?.(tab)?.private ? false : media ? remembers : Boolean(options.checkbox?.show),
      media,
      choices: null, // (a camera's, a screen's...: which there are, and which is chosen: mediaChoices)
      mainAction,
      secondaryActions: secondaryActions ?? [],
      notification: null,
    };
    const eventCallback = options.eventCallback;
    const shell = this;
    const ourOptions = {
      ...options,
      dismissed: true,
      neverShow: true, // (a permission's question is "persistent": shown even dismissed, otherwise)
      // (Called as Firefox calls it, on its notification.)
      eventCallback(/** @type {string} */ topic, /** @type {*[]} */ ...rest) {
        // (Its tab moving to another window: it's dropped, and the site
        // asks again there if it still wants to.)
        if (topic === "swapping") return false;
        if (topic === "removed") shell.dropAsk(tab, ask);
        return eventCallback?.call(this, topic, ...rest);
      },
    };
    ask.notification = show(browser, id, args[2], args[3], mainAction, secondaryActions, ourOptions);
    if (!ask.notification) return null;
    tab.asks.push(ask);
    this.updatePrompt();
    return ask.notification;
  },

  /**
   * A link in `tab`'s page to another app (mailto:, zoommtg:...), which
   * Firefox asks about before opening it (its permission dialog: `args`,
   * answered in its `outArgs`; dialogs.mjs takes it from its dialog box).
   * Asked here, with "Always allow" for the
   * site and kind of link (Firefox's open-protocol-handler permission, which
   * it then keeps). A magnet link's in a private tab, with what a torrent
   * program gives away. `done()` once it's answered, or gone.
   *
   * @param {MosaicTab} tab
   * @param {{ handler?: { type?: string }, principal?: nsIPrincipal,
   *   canPersistPermission?: boolean, outArgs?: DialogBag }} args the dialog's
   *   arguments, as Firefox gives them
   * @param {Function} done
   * @returns {boolean} false if it can't be asked here (no kind of link, or
   *   nowhere to answer)
   */
  askToOpen(tab, args, done) {
    const outArgs = args?.outArgs;
    const scheme = String(args?.handler?.type ?? "").toLowerCase();
    if (!outArgs || !scheme) return false;
    const refuse = () => {
      try {
        outArgs.setProperty("granted", false);
        outArgs.setProperty("remember", false);
        outArgs.setProperty("resetHandlerChoice", false);
      } catch {}
      done();
      return true;
    };
    // (One question for another app at a time from a tab, as Firefox asks:
    // a page asking again and again meanwhile isn't heard.)
    if (tab.asks.some((a) => a.app)) return refuse();
    const site = hostOf(args.principal?.URI);
    /** @type {SiteAsk} */
    const ask = {
      id: Mosaic.ids.ask++,
      kinds: [`app:${scheme}`],
      site,
      app: {
        scheme,
        canRemember: Boolean(args.canPersistPermission) && Boolean(site),
        private: this.private || Mosaic.sandboxes.isPrivate(tab.gtab.userContextId),
        answer: (open, always) => {
          try {
            outArgs.setProperty("granted", Boolean(open));
            outArgs.setProperty("remember", Boolean(open && always));
            outArgs.setProperty("resetHandlerChoice", false);
          } catch {}
          done();
        },
      },
    };
    tab.asks.push(ask);
    // (Its tab closed, or moved to another window, first: answered no, so
    // Firefox isn't left waiting.)
    tab.gtab.addEventListener("TabClose", () => this.dropAsk(tab, ask), { once: true });
    this.updatePrompt();
    return true;
  },

  /**
   * A magnet link clicked in the page in `browser` with no app on this
   * computer that opens them (MosaicPageParent): Firefox does nothing then,
   * and says nothing; that it takes a torrent program is said over the page.
   * (Not for a page out of sight, nor again while it's said.)
   *
   * @param {FirefoxBrowser} browser the tab's browser
   */
  tellNoMagnetApp(browser) {
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    if (!tab || !this.tabShowing(tab) || this.menu?.about === "magnet-no-app") return;
    this.ask(
      {
        title: t("prompts-magnet-no-app-title"),
        text: t("prompts-magnet-no-app-text"),
        buttons: [{ id: "ok", label: t("prompts-button-ok"), primary: true }],
      },
      "magnet-no-app",
      this.overPage(browser),
    ).then(() => this.focusPage());
  },

  /**
   * Firefox's lists for a camera's, microphone's, screen's or speakers'
   * question, filled as its panel would fill them as it shows ("showing":
   * the panel itself stays out of sight), read into `ask.choices`
   * ({ [kind]: { items, value } }: what's chosen to begin with, Firefox's
   * default; for a screen, nothing: one has to be chosen). False if it's
   * allowed for the site already: Firefox answered it then.
   *
   * @param {SiteAsk} ask the question (takeQuestion's)
   * @returns {boolean}
   */
  mediaChoices(ask) {
    try {
      if (ask.notification.options.eventCallback.call(ask.notification, "showing")) return false;
      const doc = this.document;
      /** @type {MediaChoices} */
      const choices = {};
      for (const kind of MEDIA_ORDER) {
        const { section, list: listId } = MEDIA_LISTS[kind];
        const shown = doc.getElementById(section);
        if (!shown || shown.hidden) continue;
        const list = /** @type {DeviceList|null} */ (doc.getElementById(listId));
        const items = listItems(kind, list);
        const value = kind === "screen" ? "" : String(list?.value ?? items[0]?.value ?? "");
        choices[kind] = {
          items,
          value: items.some((i) => i.value === value) ? value : kind === "screen" ? "" : (items[0]?.value ?? ""),
        };
      }
      ask.choices = choices;
      if (Object.keys(choices).length) ask.kinds = MEDIA_ORDER.filter((kind) => choices[kind]);
      // (Pictures of each screen and window to choose from, captured by our
      // prompt, a page of the browser's own: allowed for the browser itself,
      // this session, as Firefox's panel allows it for its preview.)
      if (choices.screen)
        Services.perms.addFromPrincipal(
          Services.scriptSecurityManager.getSystemPrincipal(),
          "MediaManagerVideo",
          Services.perms.ALLOW_ACTION,
          Services.perms.EXPIRE_SESSION,
        );
      // (A screen or speakers among them: nothing to remember from now on.)
      if (choices.screen || choices.speaker) ask.once = false;
    } catch (error) {
      console.error("Mosaic Browser: a site's devices", error);
      ask.choices = {}; // (Firefox's own first choices, then)
    }
    return true;
  },

  /**
   * Firefox's lists filled again for `ask` (another question may have
   * filled them since), then set to what was chosen (`picks`: { [kind]:
   * value }). False if it's allowed for the site already.
   *
   * @param {SiteAsk} ask the question (takeQuestion's)
   * @param {Record<string, string>} picks
   * @returns {boolean}
   * @throws {Error} if the screen or window chosen is no longer listed
   */
  setMediaChoices(ask, picks) {
    if (ask.notification.options.eventCallback.call(ask.notification, "showing")) return false;
    const doc = this.document;
    for (const [kind, { items, value }] of Object.entries(ask.choices ?? {})) {
      const wanted = items.some((i) => i.value === picks?.[kind]) ? picks[kind] : value;
      if (!wanted) continue;
      const list = /** @type {DeviceList|null} */ (doc.getElementById(MEDIA_LISTS[kind].list));
      const item = (kind === "speaker" ? [...(list?.itemChildren ?? [])] : [...(list?.menupopup?.children ?? [])]).find(
        (i) => i.getAttribute("value") === wanted,
      );
      if (item) list.selectedItem = item;
      // (A screen or window shared only if it's the one chosen: Firefox's
      // answer, with none set, takes its first, the whole screen, maybe.)
      else if (kind === "screen") throw new Error("the chosen screen or window is gone");
    }
    return true;
  },

  /**
   * A question gone without being answered here (its page went, or Firefox
   * took it back).
   *
   * @param {MosaicTab} tab the tab it waits in
   * @param {SiteAsk} ask the question (takeQuestion's or askToOpen's)
   */
  dropAsk(tab, ask) {
    const at = tab.asks.indexOf(ask);
    if (at === -1) return;
    tab.asks.splice(at, 1);
    ask.app?.answer(false, false);
    if (this.prompt?.askId === ask.id) this.hidePrompt();
  },

  /**
   * The prompt: the first question waiting from the tab in front (in a
   * split, the focused pane's), hanging from under the start of the address
   * bar, where the site is; a page can't draw there. It doesn't take the
   * keyboard, so what's being typed in a page can't answer it, and the page
   * can still be used while it waits. Other questions wait their turn, and
   * a tab's wait while it's out of sight. Called whenever that may have
   * changed (sendState).
   *
   * @returns {void}
   */
  updatePrompt() {
    if (!this.promptView || this.window.closed || this.promptHideTimer) return;
    // (The page in front's first; else the sidebar's site's, while it shows.)
    const asking = (/** @type {MosaicTab|null|undefined} */ t) =>
      t && !this.asleep(t) && !this.fullscreenBrowser() && t.asks.length ? t : null;
    const tab = asking(this.focusedTab()) ?? asking(this.sidebarShownTab?.()) ?? this.focusedTab();
    const ask = tab && !this.asleep(tab) && !this.fullscreenBrowser() ? tab.asks[0] : null;
    if (this.prompt && this.prompt.askId !== ask?.id) return this.hidePrompt();
    if (this.prompt) return this.placePrompt();
    if (!ask) return;
    // (A camera's, a screen's...: which there are, as it comes up. Allowed
    // for the site already: answered, and gone; the next, if any.)
    if (ask.media && !ask.choices && !this.mediaChoices(ask)) {
      this.dropAsk(tab, ask);
      return this.updatePrompt();
    }
    const model = this.promptModel(ask);
    // (Wider for a screen's or window's pictures side by side.)
    this.prompt = {
      tabId: tab.id,
      askId: ask.id,
      height: 0,
      shown: false,
      width: model.wide ? PROMPT_WIDE : PROMPT_WIDTH,
    };
    // (Said for screen readers, with how to answer it: it never takes the keyboard by itself.)
    const asks = new Intl.ListFormat(undefined, { type: "unit" }).format(
      model.note ? [model.text, model.note] : (model.lines ?? []).map((l) => l.text),
    );
    this.announce(t("prompts-permission-announce", { question: model.title, asks, keys: keyLabel("Alt+Shift+A") }));
    // Laid out at its width, out of sight, to be measured; shown once it
    // says how tall it is ('size').
    this.promptView.setBounds({ x: 0, y: 0, width: this.prompt.width + PROMPT_SIDES * 2, height: 400 });
    this.promptView.webContents.send("prompt:show", model);
  },

  /**
   * What the prompt says: a link to open in another app, each time unless
   * it's always allowed; a permission allowed or blocked from now on, or
   * where Firefox can, allowed this time.
   *
   * @param {SiteAsk} ask the question (takeQuestion's or askToOpen's)
   * @returns {PromptModel} what ui/prompt.js draws: its id (the question's),
   *   title, buttons, and its text, note and checkbox or its lines and choices
   */
  promptModel(ask) {
    if (ask.app) {
      const { scheme, canRemember, private: privately } = ask.app;
      return {
        id: ask.id,
        app: true, // (its answers wait longer: ui/prompt.js)
        title: t("prompts-app-title"),
        text: ask.site ? t("prompts-app-text", { site: ask.site, scheme }) : t("prompts-app-text-unknown", { scheme }),
        note: privately && scheme === "magnet" ? t("prompts-app-magnet-private") : null,
        checkbox: canRemember ? t("prompts-app-always", { site: ask.site, scheme }) : null,
        buttons: [
          { id: "open", label: t("prompts-app-open"), primary: true },
          { id: "cancel", label: t("prompts-button-cancel") },
        ],
      };
    }
    // (A screen: shared this time, once one's chosen.)
    const screen = Boolean(ask.choices?.screen) || ask.kinds.includes("screen");
    /** @type {PromptModel["buttons"]} */
    const buttons = [
      {
        id: "allow",
        label: t(screen ? "prompts-permission-share" : "prompts-permission-allow"),
        primary: true,
        needs: screen ? ["screen"] : [],
      },
    ];
    // (A camera, microphone, location or VR device: this time first, and
    // the one Enter chooses, as Firefox's own lasts the visit; from now on
    // only chosen as such.)
    const thisTimeFirst =
      ask.once && ask.kinds.some((kind) => ["camera", "microphone", "location", "xr"].includes(kind));
    if (thisTimeFirst) {
      buttons[0].primary = false;
      buttons.unshift({ id: "once", label: t("prompts-permission-once"), primary: true });
    } else if (ask.once) buttons.push({ id: "once", label: t("prompts-permission-once") });
    buttons.push({ id: "block", label: t("prompts-permission-block") });
    return {
      id: ask.id,
      title: ask.other
        ? ask.site
          ? t("prompts-permission-title-other", { site: ask.site, other: ask.other })
          : t("prompts-permission-title-other-unknown", { other: ask.other })
        : ask.site
          ? t("prompts-permission-title", { site: ask.site })
          : t("prompts-permission-title-unknown"),
      lines: ask.kinds.map((kind) => ({
        kind,
        icon: describe(kind)?.icon ?? "window",
        text: describe(kind)?.ask ?? kind,
      })),
      // Which camera, microphone, screen or window, or speakers.
      choices: Object.entries(ask.choices ?? {}).map(([kind, { items, value }]) => ({ kind, items, value })),
      wide: Boolean(ask.choices?.screen),
      close: true,
      buttons,
    };
  },

  /** Under the address bar, over its tab's page, as wide as there's room for. */
  placePrompt() {
    this.placePromptAnchor();
    const tab = this.prompt?.shown && (this.anyTab?.(this.prompt.tabId) ?? this.tabs.get(this.prompt.tabId));
    // (A site's in the sidebar: at the top of its page there.)
    const content = tab?.sidebarSite && this.sidebarGeometry?.()?.content;
    if (content) {
      const width = Math.max(0, Math.min(this.prompt.width, content.width - 24));
      this.setPromptBounds({
        x: Math.round(content.x + (content.width - width) / 2 - PROMPT_SIDES),
        y: Math.round(content.y),
        width: width + PROMPT_SIDES * 2,
        height: this.prompt.height + PROMPT_BELOW,
      });
      return;
    }
    const pane = tab && this.geometry?.panes.find((p) => p.tabId === tab.id);
    if (!pane) return;
    // (At the start of what shows of the page, under the site's menu: its
    // left, or its right in a right-to-left language. The sidebar may cover
    // some of the page.)
    const whole = this.pageBounds(pane, this.activeGroup()?.layout.isSplit ? FRAME : 0);
    const page = this.clipBySidebar?.(whole, null) ?? whole;
    const { y, overlap } = this.hangPoint(pane, whole);
    const width = Math.max(0, Math.min(this.prompt.width, page.width - 24));
    const left = Math.max(12, Math.min(PROMPT_LEFT, page.width - width - 12));
    this.setPromptBounds({
      x: Math.round((rtl() ? page.x + page.width - left - width : page.x + left) - PROMPT_SIDES),
      y: Math.round(y),
      width: width + PROMPT_SIDES * 2,
      height: overlap + this.prompt.height + PROMPT_BELOW,
    });
  },

  /**
   * (Moved or resized once it's in sight: its answers wait again, as
   * Firefox's panel's do, so a page can't slide one under a click.)
   *
   * @param {Rect} bounds in the window
   */
  setPromptBounds(bounds) {
    const before = this.promptView.getBounds();
    this.promptView.setBounds(bounds);
    const after = this.promptView.getBounds();
    const moved = /** @type {(keyof Rect)[]} */ (["x", "y", "width", "height"]).some((k) => before[k] !== after[k]);
    if (moved && this.prompt?.revealed) this.promptView.webContents.send("prompt:reveal");
  },

  /**
   * It slides back up under the toolbar, then its view is hidden and the
   * next question, if there is one, comes down.
   *
   * @returns {void}
   */
  hidePrompt() {
    const shown = this.prompt?.shown;
    this.prompt = null;
    if (!shown) {
      this.promptView?.setVisible(false);
      return this.updatePrompt();
    }
    this.promptView.webContents.send("prompt:hide");
    this.promptHideTimer = this.window.setTimeout(() => {
      this.promptHideTimer = null;
      if (this.window.closed) return;
      this.promptView?.setVisible(false);
      this.updatePrompt();
    }, PROMPT_HIDE_ANIMATION);
    return undefined;
  },

  /**
   * From the prompt: 'size' ({ id, height }: how tall it's come out, for
   * the question `id`), or 'choose' ({ id, choice, always, picks }).
   *
   * @param {string} type
   * @param {*} arg
   */
  handlePromptMessage(type, arg) {
    if (type === "size") {
      if (!this.prompt || arg?.id !== this.prompt.askId || !(Number(arg.height) > 0)) return;
      this.prompt.height = Math.min(Math.ceil(Number(arg.height)), 600);
      const first = !this.prompt.shown;
      this.prompt.shown = true;
      this.placePrompt();
      if (first) {
        this.promptView.setVisible(true);
        this.prompt.revealed = true;
        this.promptView.webContents.send("prompt:reveal");
      }
      return;
    }
    if (type === "choose") {
      /** @type {Record<string, string>} */
      const picks = {};
      for (const [kind, value] of Object.entries(arg?.picks && typeof arg.picks === "object" ? arg.picks : {})) {
        if (MEDIA_LISTS[kind] && typeof value === "string") picks[kind] = value;
      }
      this.answerPrompt(arg?.id, String(arg?.choice), arg?.always === true, picks);
    }
  },

  /**
   * The answer, as Firefox's panel would have given it: 'allow' or 'block'
   * (from now on, where Firefox keeps it), 'once' (this time: while the tab stays on the page),
   * 'dismiss' (not now: blocked this time where Firefox can, or the
   * question dropped). For a link to another app: 'open' (`always`: from
   * now on, for the site) or not. For a camera, microphone, screen or
   * speakers, `picks` says which ({ [kind]: value }, of ask.choices).
   *
   * @param {number} askId the question's id; only the one the prompt shows is
   *   answered
   * @param {string} choice
   * @param {boolean} [always=false]
   * @param {Record<string, string>} [picks={}]
   */
  answerPrompt(askId, choice, always = false, picks = {}) {
    const tab =
      this.prompt?.askId === askId ? (this.anyTab?.(this.prompt.tabId) ?? this.tabs.get(this.prompt.tabId)) : null;
    const ask = tab?.asks.find((a) => a.id === askId);
    if (!ask) return;
    // (A screen has to be chosen to be shared: one of those listed. Its
    // list unread, none can be.)
    const allowing = choice === "allow" || choice === "once";
    const screenAsked = ask.kinds.includes("screen") || Boolean(ask.choices?.screen);
    if (ask.media && allowing && screenAsked && !ask.choices?.screen?.items.some((i) => i.value === picks?.screen))
      return;
    tab.asks = tab.asks.filter((a) => a !== ask);
    // (Another page in the tab since it was asked: nothing's allowed it.)
    if (
      allowing &&
      ask.pageId != null &&
      ask.browser?.browsingContext?.currentWindowGlobal?.innerWindowId !== ask.pageId
    ) {
      this.hidePrompt();
      try {
        ask.notification?.remove();
      } catch {}
      this.updatePrompt();
      return;
    }
    if (ask.app) {
      ask.app.answer(choice === "open", always);
      const hadKeyboard = this.promptView?.isFocused();
      this.hidePrompt();
      if (hadKeyboard) this.focusPage();
      return;
    }
    const block = ask.secondaryActions[0];
    const act = (/** @type {PromptAction|undefined} */ action, /** @type {boolean} */ remember) => {
      try {
        action?.callback?.({ checkboxChecked: remember, source: "button" });
      } catch (error) {
        console.error("Mosaic Browser: answering a site", error);
      }
    };
    let answered = true;
    if (ask.media) {
      // Firefox's answer reads its lists: set to what was chosen first.
      // Allowed from now on only where it can be (`once`: the choice was
      // offered); blocked from now on; or, not now, just turned down.
      if (allowing) {
        let set;
        try {
          set = this.setMediaChoices(ask, picks);
        } catch (error) {
          // (Unsure what Firefox's lists hold now: not allowed, rather than
          // whatever's in them.)
          console.error("Mosaic Browser: a site's devices", error);
          set = null;
        }
        if (set === false) {
          this.hidePrompt();
          return;
        }
        if (set) act(ask.mainAction, choice === "allow" && ask.once);
        else answered = false;
      } else if (choice === "block") {
        // (Its second, where there is one, is "Always block"; the first
        // blocks from now on when it's told to remember.)
        if (ask.secondaryActions[1]) act(ask.secondaryActions[1], true);
        else act(block, true);
      } else answered = false;
    } else if (choice === "allow") {
      // (Kept from now on only where Firefox offered to: not for a frame of
      // another site's, or in a private window. Notifications and storage
      // are kept anyway, as Firefox's own answer says. Blocked likewise.)
      act(ask.mainAction, ask.once);
    } else if (choice === "once" && ask.once) act(ask.mainAction, false);
    else if (choice === "block") act(block, ask.once);
    else if (ask.once && block) act(block, false);
    else answered = false;
    try {
      this.window.PopupNotifications.remove(ask.notification, !answered);
    } catch {}
    const hadKeyboard = this.promptView?.isFocused();
    this.hidePrompt();
    if (hadKeyboard) this.focusPage();
  },

  /**
   * Under the start of the focused page's address bar: the toolbar's, or in
   * a split, the top of the pane's page (for Firefox's own panels).
   */
  placePromptAnchor() {
    const tab = this.focusedTab();
    const pane = tab && this.geometry.panes.find((p) => p.tabId === tab.id);
    if (!pane || !this.promptAnchor) return;
    const split = this.activeGroup()?.layout.isSplit;
    const page = this.pageBounds(pane, split ? FRAME : 0);
    // (Firefox lines its panel up with the anchor's start edge: its right
    // edge, in a right-to-left window.)
    const inset = Math.min(PROMPT_LEFT, Math.max(0, page.width - PROMPT_WIDTH));
    const width = this.promptAnchor.offsetWidth;
    this.promptAnchor.style.left = `${Math.round(rtl() ? page.x + page.width - inset - width : page.x + inset)}px`;
    this.promptAnchor.style.top = `${Math.round(page.y - 2)}px`;
  },

  /**
   * Alt+Shift+A: the keyboard to the site's question, if one's up: ours,
   * or Firefox's panel.
   */
  focusPrompt() {
    if (this.prompt?.shown) {
      this.giveFocus(this.promptView);
      this.promptView.webContents.send("prompt:focus");
      return;
    }
    try {
      const panel = this.window.PopupNotifications?.panel;
      if (panel?.state === "open") panel.querySelector("button")?.focus();
    } catch {}
  },
};
