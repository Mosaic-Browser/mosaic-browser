// @ts-check
/**
 * @file
 * Dialogs over a tab's page, in our own style (the menu view): a page's alert(),
 * confirm() and prompt(), a site asking for a username and password, a page
 * asking to be stayed on, and Firefox's own questions about a tab. Firefox
 * asks them all through the tab's dialog box (PromptParent, with its common
 * dialog's arguments); here they're answered from ours, and the arguments
 * filled in as its common dialog would have. (Part of a window's Shell:
 * shell.mjs.)
 */
import { Mosaic, readAnswer, webSite, t } from "./common.mjs";

const { Sites } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sites.sys.mjs");

const COMMON_DIALOG = "chrome://global/content/commonDialog.xhtml";
// Firefox asking before a link opens another app, and which app.
const OPEN_APP_DIALOG = "chrome://mozapps/content/handling/permissionDialog.xhtml";
const APP_CHOOSER = "chrome://mozapps/content/handling/appChooser.xhtml";
const OURS = new Set([
  "alert",
  "alertCheck",
  "confirm",
  "confirmCheck",
  "confirmEx",
  "prompt",
  "promptUserAndPass",
  "promptPassword",
]);
const TEXT_MAX = 4000; // characters of a page's message shown
const VALUE_MAX = 2000;
const DIALOG_RETRY = 250; // ms: one kept waiting by a menu (or the palette) looked at again, until it's gone

/**
 * A button's label without its access key (Firefox's "&Leave" or "Leave (&L)").
 *
 * @param {string} label
 * @returns {string}
 */
function plainLabel(label) {
  return String(label ?? "")
    .replace(/ *\(&[^&]\)(:?)$/, "$1")
    .replace(/(^|[^&])&([^&])/, "$1$2")
    .replace(/&&/g, "&");
}

/**
 * A web page's host (with its port), from its principal; null for anything else.
 *
 * @param {nsIPrincipal|null|undefined} principal
 * @returns {string|null}
 */
function hostOf(principal) {
  try {
    const uri = principal?.URI;
    return uri && (uri.schemeIs("https") || uri.schemeIs("http")) ? uri.hostPort : null;
  } catch {
    return null;
  }
}

/**
 * The Shell's part for dialogs over a tab's page: Firefox's common dialogs for
 * a tab asked as ours, each waiting its turn in its tab until that shows.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Firefox's tab dialog box, for each of the window's tabs: the common
   * dialogs it opens are ours (openTabDialog); anything else stays Firefox's.
   */
  hookTabDialogs() {
    const gBrowser = this.gBrowser;
    const getBox = gBrowser.getTabDialogBox.bind(gBrowser);
    const hooked = new WeakSet();
    gBrowser.getTabDialogBox = (browser) => {
      const box = getBox(browser);
      if (!hooked.has(box)) {
        hooked.add(box);
        const open = box.open.bind(box);
        box.open = (/** @type {string} */ url, options = {}, /** @type {*[]} */ ...params) =>
          this.openTabDialog(browser, url, params[0], options) ?? open(url, options, ...params);
      }
      return box;
    };
  },

  /**
   * A common dialog for `browser`'s tab, with its arguments (`bag`): asked
   * as ours, and { closedPromise, dialog } given back as Firefox's dialog box
   * does, the arguments filled in once it's answered. Null: not ours.
   *
   * @param {FirefoxBrowser} browser the tab's browser
   * @param {string} url the dialog Firefox would open
   * @param {DialogBag} bag a common dialog's: Firefox's property bag
   * @param {{ hideContent?: boolean }} [options={}] the dialog box's; with `hideContent`, the page
   *   is hidden meanwhile
   * @returns {{ closedPromise: Promise<void>, dialog: object }|null} dialog: {
   *   promptID, abort() }
   */
  openTabDialog(browser, url, bag, options = {}) {
    if (url === OPEN_APP_DIALOG || url === APP_CHOOSER) return this.openAppDialog(browser, url, bag);
    if (url !== COMMON_DIALOG || !bag) return null;
    const get = (/** @type {string} */ name) => {
      try {
        return bag.getProperty(name);
      } catch {
        return undefined;
      }
    };
    const type = get("promptType");
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    if (!OURS.has(type) || !tab || this.window.closed) return null;
    /** @type {(value?: *) => void} */
    let resolve;
    const closedPromise = new Promise((r) => (resolve = r));
    let finished = false;
    const done = (/** @type {object} */ answers) => {
      if (finished) return;
      finished = true;
      for (const [name, value] of Object.entries(answers)) {
        try {
          bag.setProperty(name, value);
        } catch {}
      }
      resolve();
    };
    const dialog = this.dialogFor(tab, type, get, done);
    // (What Firefox holds on to: aborted when the page goes, or its frame.)
    /** @type {{ promptID: string|null, abort: () => void }} */
    const handle = {
      promptID: null,
      abort: () => {
        if (dialog) this.finishDialog(tab, dialog, null, { aborted: true });
        done({ promptAborted: true, ok: false, buttonNumClicked: 1 });
      },
    };
    if (dialog && !finished) {
      // (Another site than the page's asking to sign in, at the top: the
      // page it could pass for is hidden meanwhile, and the address bar says
      // whose it is (Firefox's currentAuthPromptURI, as currentURI), as in
      // Firefox. Once it's answered, as it was.)
      if (options?.hideContent) {
        browser.style.visibility = "hidden";
        this.sendState();
        closedPromise.then(() => {
          browser.style.removeProperty("visibility");
          if (!this.window.closed) this.window.setTimeout(() => this.sendState(), 0);
        });
      }
      this.queueDialog(tab, dialog);
    }
    return { closedPromise, dialog: handle };
  },

  /**
   * A link to another app: whether to open it is the site's question (our
   * prompt, permissions.mjs); which app opens it is Windows' to say (its
   * default for the kind of link), so Firefox's
   * chooser isn't shown: its answer is the default app, as it is.
   *
   * @param {FirefoxBrowser} browser the tab's browser
   * @param {string} url Firefox's dialog: asking whether to open the app, or
   *   its chooser
   * @param {{ handler?: nsIHandlerInfo, outArgs?: DialogBag, [name: string]: *
   *   }} args the dialog's arguments (the chooser's: handler
   *   and outArgs)
   * @returns {{ closedPromise: Promise<void>, dialog: object }|null} as
   *   openTabDialog's; null: not ours
   */
  openAppDialog(browser, url, args) {
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    if (!tab || this.window.closed) return null;
    /** @type {(value?: *) => void} */
    let resolve;
    const closedPromise = new Promise((r) => (resolve = r));
    /** @type {{ promptID: string|null, abort: () => void }} */
    const handle = { promptID: null, abort: () => resolve() };
    if (url === OPEN_APP_DIALOG) {
      if (!this.askToOpen?.(tab, args, resolve)) return null;
      return { closedPromise, dialog: handle };
    }
    const handler = args?.handler;
    const outArgs = args?.outArgs;
    if (!handler || !outArgs) return null;
    try {
      // (None from a Tor tab: it'd go online outside Tor. permissions.mjs, askToOpen.)
      const open = Boolean(handler.hasDefaultHandler) && !Mosaic.tor.isTor(tab.gtab.userContextId);
      outArgs.setProperty("openHandler", open);
      if (open) outArgs.setProperty("preferredAction", Ci.nsIHandlerInfo.useSystemDefault);
    } catch {}
    resolve();
    return { closedPromise, dialog: handle };
  },

  /**
   * What's asked: { model(), answer(result),
   * always } (`always`: it waits for the tab to show, rather than being
   * answered at once while it doesn't), or null if it's been answered already.
   *
   * @param {MosaicTab} tab
   * @param {string} type the common dialog's promptType ('alert', 'confirmEx',
   *   'promptUserAndPass'...)
   * @param {(name: string) => *} get one of the dialog's arguments (undefined
   *   if it has none by that name)
   * @param {(answers: object) => void} done fills in the arguments and ends the
   *   dialog
   * @returns {TabDialog|null}
   */
  dialogFor(tab, type, get, done) {
    // A page asking to be stayed on, as it's left (or its tab or window closed).
    if (get("inPermitUnload")) return this.leaveDialog(tab, done);
    if (type === "promptUserAndPass" || type === "promptPassword") return this.signInDialog(tab, type, get, done);
    if (
      get("modalType") === Ci.nsIPrompt.MODAL_TYPE_CONTENT &&
      ["alert", "alertCheck", "confirm", "confirmCheck", "prompt"].includes(type)
    ) {
      return this.pageDialog(tab, type, get, done);
    }
    return this.firefoxDialog(type, get, done);
  },

  /**
   * A page's alert(), confirm() or prompt(): over its tab, saying whose it
   * is. A tab that isn't showing gets no say: its page is answered at once
   * (OK, or no), as is one told not to show more; from the second on, it can
   * be told so (until another page loads: onNavigated).
   *
   * @param {MosaicTab} tab
   * @param {string} type 'alert', 'alertCheck', 'confirm', 'confirmCheck' or
   *   'prompt'
   * @param {(name: string) => *} get one of the dialog's arguments
   * @param {(answers: object) => void} done
   * @returns {TabDialog|null} null: answered at
   *   once
   */
  pageDialog(tab, type, get, done) {
    const prompt = type === "prompt";
    const alert = type.startsWith("alert");
    const no = () => done(alert ? { ok: true, buttonNumClicked: 0 } : { ok: false, buttonNumClicked: 1 });
    if (tab.dialogsBlocked || this.asleep(tab) || !this.tabShowing(tab)) {
      no();
      return null;
    }
    tab.dialogCount = (tab.dialogCount ?? 0) + 1;
    const more = tab.dialogCount > 1;
    const title = this.dialogSource(get("owningBrowsingContext"), get("promptPrincipal"));
    const text = String(get("text") ?? "").slice(0, TEXT_MAX);
    const value = String(get("value") ?? "").slice(0, VALUE_MAX);
    return {
      model: () => ({
        title,
        text,
        long: true,
        fields: prompt ? [{ id: "value", type: "text", value }] : null,
        checkbox: more ? t("prompts-page-no-more") : null,
        buttons: alert
          ? [{ id: "ok", label: t("prompts-button-ok"), primary: true }]
          : [
              { id: "ok", label: t("prompts-button-ok"), primary: true },
              { id: "cancel", label: t("prompts-button-cancel") },
            ],
      }),
      answer: (/** @type {*} */ result) => {
        if (result?.quiet) tab.dialogsBlocked = true;
        const ok = alert || result?.button === "ok";
        // (Firefox's own "no more dialogs", where it offered one: so the page
        // is stopped there too.)
        const checked = Boolean(result?.quiet) && type.endsWith("Check");
        done({
          ok,
          buttonNumClicked: ok ? 0 : 1,
          checked,
          ...(prompt && ok ? { value: String(result?.fields?.value ?? "") } : {}),
        });
      },
    };
  },

  /**
   * "example.com says", or "An embedded page at example.com says" for a
   * frame from another site (`frame`: its browsing context).
   *
   * @param {CanonicalBrowsingContext|null|undefined} frame
   * @param {nsIPrincipal|null|undefined} principal who asks, if the frame has
   *   no page to say
   * @returns {string}
   */
  dialogSource(frame, principal) {
    const host = hostOf(frame?.currentWindowGlobal?.documentPrincipal ?? principal);
    if (!host) return t("prompts-page-says");
    const top = frame?.top;
    return !top || top === frame || hostOf(top.currentWindowGlobal?.documentPrincipal) === host
      ? t("prompts-site-says", { host })
      : t("prompts-frame-says", { host });
  },

  /**
   * A site (or a proxy) that needs a username and password: asked in its
   * tab, saying who asks, and that it's not private over http. (A frame or
   * a picture from another site can't ask: Firefox's
   * network.auth.subresource-http-auth-allow, branding prefs.)
   *
   * @param {MosaicTab} tab
   * @param {string} type 'promptUserAndPass', or 'promptPassword' (a password
   *   only)
   * @param {(name: string) => *} get one of the dialog's arguments
   * @param {(answers: object) => void} done
   * @returns {TabDialog}
   */
  signInDialog(tab, type, get, done) {
    const text = String(get("text") ?? "");
    let channel = null;
    try {
      channel = get("channel")?.QueryInterface(Ci.nsIHttpChannel) ?? null;
    } catch {}
    // (A proxy's: its answer says so, 407, as Firefox's words do in English.)
    let proxy = /^The proxy /.test(text);
    try {
      proxy ||= channel?.responseStatus === 407;
    } catch {}
    let host = String(get("authOrigin") ?? "");
    // (Not what a site says, its realm: the site words it, and could pass
    // for another, so Firefox only shows it for a proxy, in its own words.)
    try {
      host = channel.URI.hostPort || host;
    } catch {}
    const insecure = Boolean(get("isInsecureAuth")) && !proxy;
    const passwordOnly = type === "promptPassword";
    return {
      always: true, // (the page waits on it, shown or not: it's asked when the tab is)
      model: () => ({
        title: t("prompts-sign-in-title"),
        text: [proxy ? text : t("prompts-sign-in-needs", { host }), insecure ? t("prompts-sign-in-insecure") : ""]
          .filter(Boolean)
          .join("\n"),
        long: true,
        fields: [
          passwordOnly
            ? null
            : { id: "username", type: "text", label: t("prompts-sign-in-username"), value: String(get("user") ?? "") },
          { id: "password", type: "password", label: t("prompts-sign-in-password"), value: String(get("pass") ?? "") },
        ].filter(Boolean),
        buttons: [
          { id: "ok", label: t("prompts-sign-in-button"), primary: true },
          { id: "cancel", label: t("prompts-button-cancel") },
        ],
      }),
      answer: (/** @type {*} */ result) => {
        if (result?.button !== "ok") return done({ ok: false, buttonNumClicked: 1 });
        const fields = result.fields ?? {};
        done({
          ok: true,
          buttonNumClicked: 0,
          user: String(fields.username ?? ""),
          pass: String(fields.password ?? ""),
        });
      },
    };
  },

  /**
   * "Leave site?": Leave goes on (the page's objection set aside); Stay (or
   * Esc) keeps it. With "Don't ask again on (site)", from then on its pages
   * asking to be stayed on are just left (undone from the site menu).
   *
   * @param {MosaicTab} tab
   * @param {(answers: object) => void} done
   * @returns {TabDialog|null}
   *   null: left without asking, as its site was told to be
   */
  leaveDialog(tab, done) {
    const site = webSite(this.urlOf(tab));
    const attrs = this.attrsOf(tab);
    if (site && Sites.leavesQuietly(site, attrs)) {
      done({ ok: true, buttonNumClicked: 0 });
      return null;
    }
    return {
      always: true,
      model: () => ({
        title: t("prompts-leave-title"),
        text: t("prompts-leave-text"),
        checkbox: site ? t("prompts-leave-quiet", { site }) : null,
        buttons: [
          { id: "leave", label: t("prompts-leave-button"), primary: true },
          { id: "stay", label: t("prompts-stay-button") },
        ],
      }),
      answer: (/** @type {*} */ result) => {
        if (result?.quiet && site) Sites.setLeavesQuietly(site, true, attrs);
        const leave = result?.button === "leave";
        done({ ok: leave, buttonNumClicked: leave ? 0 : 1 });
      },
    };
  },

  /**
   * One of Firefox's own questions about a tab (resending a form, say): its
   * words and buttons, in our style.
   *
   * @param {string} type the common dialog's promptType
   * @param {(name: string) => *} get one of the dialog's arguments
   * @param {(answers: object) => void} done
   * @returns {TabDialog|null}
   *   null: it has no buttons, and stays Firefox's
   */
  firefoxDialog(type, get, done) {
    const prompt = type === "prompt";
    const labels =
      type === "confirmEx"
        ? [0, 1, 2, 3].map((n) => get(`button${n}Label`))
        : type.startsWith("alert")
          ? [get("button0Label") || t("prompts-button-ok")]
          : [get("button0Label") || t("prompts-button-ok"), get("button1Label") || t("prompts-button-cancel")];
    const primary = Number(get("defaultButtonNum") ?? 0);
    const buttons = labels
      .map((label, n) => (label ? { id: String(n), label: plainLabel(label), primary: n === primary } : null))
      .filter(Boolean);
    if (!buttons.length) return null; // (Firefox's own, then: it can show one with none)
    const checkLabel = get("checkLabel");
    return {
      always: true,
      model: () => ({
        title: String(get("title") ?? ""),
        text: String(get("text") ?? "").slice(0, TEXT_MAX),
        long: true,
        fields: prompt ? [{ id: "value", type: "text", value: String(get("value") ?? "").slice(0, VALUE_MAX) }] : null,
        checkbox: checkLabel ? plainLabel(checkLabel) : null,
        buttons,
      }),
      answer: (/** @type {*} */ result) => {
        const n = result ? Number(result.button) : 1;
        const clicked = Number.isInteger(n) ? n : 1;
        done({
          ok: clicked === 0,
          buttonNumClicked: clicked,
          checked: Boolean(result?.quiet),
          ...(prompt && clicked === 0 ? { value: String(result?.fields?.value ?? "") } : {}),
        });
      },
    };
  },

  /**
   * Whether `tab`'s page is showing (in the entry in front, in any pane).
   *
   * @param {MosaicTab} tab
   * @returns {boolean}
   */
  tabShowing(tab) {
    const group = this.activeGroup();
    if (this.sidebarShows?.(tab)) return true;
    return Boolean(group && !this.window.closed && group.layout.panes().some((p) => p.active === tab.id));
  },

  // ---- Waiting their turn (dialogs.js) ----

  /**
   * What a tab's page or site needs answered waits its turn in the tab, and
   * comes up over its page while the tab is showing. Going on to another
   * page, or closing the tab, answers whatever's waiting: no.
   *
   * @param {MosaicTab} tab
   * @param {TabDialog} dialog as dialogFor makes them
   * @returns {TabDialog} `dialog`, given an id
   */
  queueDialog(tab, dialog) {
    dialog.id = Mosaic.ids.dialog++;
    tab.dialogs ??= [];
    tab.dialogs.push(dialog);
    this.updateDialogs();
    return dialog;
  },

  /**
   * Shows the first dialog waiting in a tab that's showing (the focused
   * one first), unless something else is open over the window; one up for
   * a tab that's gone out of sight waits again.
   */
  updateDialogs() {
    if (this.window.closed || !this.menuView || !this.shown) return;
    const focused = this.focusedTab();
    const showing = [focused, ...this.tabs.values(), this.sidebarShownTab?.()].filter(
      (t) => t && !this.asleep(t) && this.tabShowing(t) && t.dialogs?.length,
    );
    const tab = showing[0] ?? null;
    const next = tab?.dialogs[0] ?? null;
    if (this.menu?.kind === "dialog") {
      if (this.menu.dialog === next) return;
      this.closeMenu({ refocus: false }); // (it waits, unanswered)
    }
    this.window.clearTimeout(this.dialogsTimer);
    if (!next) return;
    // (A menu or the palette open: it comes up once that's put away.)
    if (this.menu || this.paletteOpen) {
      this.dialogsTimer = this.window.setTimeout(() => this.updateDialogs(), DIALOG_RETRY);
      return;
    }
    const pane = this.geometry?.panes.find((p) => p.tabId === tab.id);
    const area = (tab.sidebarSite && this.sidebarGeometry?.()?.content) || pane?.rect || this.pageArea();
    const point = { x: area.x + area.width / 2, y: area.y + 16 };
    // (One of a page the keyboard isn't in, another pane's or the
    // sidebar's, or the address bar's being typed in: it doesn't take the
    // keyboard, so what's typed there goes on going there, and no key
    // answers it; it's clicked to answer.)
    const keyboard = this.document.hasFocus() ? this.document.activeElement : null;
    const inIt = keyboard === tab.gtab.linkedBrowser || keyboard === this.menuView.frame;
    const field = /** @type {HTMLElement|null} */ (
      keyboard?.localName === "iframe"
        ? /** @type {HTMLIFrameElement} */ (keyboard).contentDocument?.activeElement
        : null
    );
    const typingElsewhere =
      Boolean(keyboard) &&
      !inIt &&
      (keyboard.localName === "browser" ||
        field?.localName === "input" ||
        field?.localName === "textarea" ||
        Boolean(field?.isContentEditable));
    const elsewhere = !inIt && (tab !== focused || typingElsewhere);
    const model = next.model();
    if (elsewhere) model.unasked = true;
    this.openMenu({ kind: "dialog", tabId: tab.id, dialog: next }, { dialog: model }, point, { focus: !elsewhere });
  },

  /**
   * Answered (or, `type` 'close', not: Esc, or a click outside it).
   *
   * @param {string} type the id of the button chosen, or 'close'
   * @param {*} arg what else was answered (readAnswer)
   */
  runDialogAction(type, arg) {
    const { tabId, dialog } = this.menu;
    this.closeMenu({ refocus: false });
    const tab = this.anyTab?.(tabId) ?? this.tabs.get(tabId);
    this.finishDialog(tab, dialog, type === "close" ? null : { button: type, ...readAnswer(arg) });
    this.focusPage();
  },

  /**
   * (`aborted`: Firefox took it back, its page or frame gone; nothing to answer.)
   *
   * @param {MosaicTab|null|undefined} tab the dialog's tab, if it's still there
   * @param {TabDialog} dialog
   * @param {object|null} result { button, quiet, fields, choice }; null: no
   * @param {object} [options]
   * @param {boolean} [options.aborted=false]
   */
  finishDialog(tab, dialog, result, { aborted = false } = {}) {
    if (tab?.dialogs) tab.dialogs = tab.dialogs.filter((d) => d !== dialog);
    if (this.menu?.kind === "dialog" && this.menu.dialog === dialog) this.closeMenu({ refocus: false });
    if (!aborted) {
      try {
        dialog.answer(result);
      } catch (error) {
        console.error("Mosaic Browser: answering a dialog", error);
      }
    }
    this.updateDialogs();
  },

  /**
   * Everything waiting in `tab` is answered: no.
   *
   * @param {MosaicTab|null|undefined} tab
   */
  dropDialogs(tab) {
    const waiting = tab?.dialogs ?? [];
    if (!waiting.length) return;
    tab.dialogs = [];
    if (this.menu?.kind === "dialog" && waiting.includes(this.menu.dialog)) this.closeMenu({ refocus: false });
    for (const dialog of waiting) {
      try {
        dialog.answer(null);
      } catch {}
    }
    this.updateDialogs();
  },
};
