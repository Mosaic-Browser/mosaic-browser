// @ts-check
/**
 * @file
 * Links from other apps (an email's, a chat's: Windows hands them to the
 * browser): where they open, as Settings > General has it. In a normal tab
 * (Firefox's way, and the default); in a sandbox, a private tab or a private
 * tab with Tor, signed out, so a link that's a trap can't use the user's
 * sign-ins; or asked each time, with the choice to keep. (Part of a window's
 * Shell: shell/sandboxes.mjs, takeExternalLinks, has them as Firefox opens them; one
 * the browser starts for, Profiles.sys.mjs, once its first window is up.)
 * A private or sandbox window keeps its own ways: its new tabs are its own.
 * Only web links (http, https): a file opened from another app opens as
 * ever. One the browser starts for that's neither (one of the browser's own
 * pages, say, from a program that starts the browser with an address of its
 * own choosing) isn't opened at all.
 */
import { t } from "./common.mjs";

export const PLACES = ["normal", "sandbox", "private", "tor", "ask"];
const SETTING = "externalLinks";
const LINK_SHOWN = 120; // characters of a link shown, asking where it opens
const FIRST_PAGE_WAIT = 5000; // ms, at most, a window starting waits for its first page before links from another app open
const ASK_RETRY = 250; // ms: a question put away by something else looked at again
// What the browser starts for besides a web link: a file, or a mail link.
// Nothing else (chrome:, about:, resource:, javascript:, data:), which would
// open with the browser's own authority; Firefox refuses chrome: here too.
const OTHER_LINKS = /^(file|mailto):/i;
/** @type {Record<string, string>} by place */
const ICONS = { normal: "new-tab", sandbox: "sandbox", private: "private", tor: "tor" };

/**
 * The Shell's part for links from other apps.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Where links from other apps open: 'normal', 'sandbox', 'private', 'tor'
   * or 'ask'.
   *
   * @returns {string}
   */
  externalLinksPlace() {
    const place = this.store.getSetting(SETTING, "normal");
    return PLACES.includes(place) ? place : "normal";
  },

  /**
   * Where links from other apps open from now on (as externalLinksPlace).
   *
   * @param {string} place one that isn't: nothing's done
   */
  setExternalLinksPlace(place) {
    if (PLACES.includes(place)) this.store.setSetting(SETTING, place);
  },

  /**
   * A link from another app, opened where they're set to open. Undefined: it's
   * Firefox's to open, as it does (a normal tab, or not a web link); null:
   * where's asked first (askWhereLinksOpen), and it opens once that's answered.
   *
   * @param {string} url
   * @param {object} [options]
   * @param {boolean} [options.background=false] behind the tab in front
   * @param {boolean} [options.ours=false] opened by us even in a normal tab (one
   *   the browser started for: Firefox's way has passed)
   * @returns {MosaicTab|null|undefined} the tab it's in
   */
  openExternalLink(url, { background = false, ours = false } = {}) {
    if (!/^https?:/i.test(String(url))) return ours ? this.openLinkIn(url, "normal", { background }) : undefined;
    const place = this.externalLinksPlace();
    if (place === "ask") {
      this.askWhereLinksOpen([url]);
      return null;
    }
    if (place === "normal" && !ours) return undefined;
    return this.openLinkIn(url, place, { background });
  },

  /**
   * Links from another app the browser started for (Profiles.sys.mjs:
   * handleFirstLinks), opened here once the window's first page is in (Firefox
   * loads that into the tab in front, which would be theirs, put there
   * before), or FIRST_PAGE_WAIT has passed: where they're set to open, or
   * asked. A file or a mail link opens as ever, in a normal tab; anything
   * else that isn't a web link (OTHER_LINKS) isn't opened.
   *
   * @param {string[]} urls
   * @returns {Promise<void>}
   */
  async openFirstLinks(urls) {
    const front = this.gBrowser.selectedTab;
    const starting = () =>
      this.gBrowser.selectedTab === front &&
      !front.hasAttribute("pending") &&
      (front.linkedBrowser?.currentURI?.spec ?? "about:blank") === "about:blank";
    for (let waited = 0; starting() && waited < FIRST_PAGE_WAIT && !this.window.closed; waited += 50)
      await new Promise((done) => this.window.setTimeout(done, 50));
    const web = urls.filter((url) => /^https?:/i.test(url));
    for (const url of urls.filter((u) => !web.includes(u) && OTHER_LINKS.test(u))) this.openLinkIn(url, "normal");
    if (!web.length) return;
    if (this.externalLinksPlace() === "ask") this.askWhereLinksOpen(web);
    else for (const url of web) this.openExternalLink(url, { ours: true });
  },

  /**
   * `url` in a new tab of `place`'s: a normal one, or a new sandbox, private
   * tab or private tab with Tor (its page once Tor's connected); in front,
   * unless `background`. The window comes forward.
   *
   * @param {string} url
   * @param {string} place 'normal', 'sandbox', 'private' or 'tor'
   * @param {object} [options]
   * @param {boolean} [options.background=false]
   * @returns {MosaicTab|undefined} the tab
   */
  openLinkIn(url, place, { background = false } = {}) {
    if (this.window.closed) return undefined;
    this.window.focus();
    if (place === "sandbox" || place === "private" || place === "tor")
      return this.openPrivately(url, { kept: place === "sandbox", tor: place === "tor" });
    const tab = this.openTab(url, { background });
    if (!background) this.showTab(tab);
    this.applyLayout();
    return tab;
  },

  /**
   * Where `urls` (from another app) open, asked in the middle of this window,
   * brought forward: a normal tab, a sandbox, a private tab or a private tab
   * with Tor; and, ticked, the same for every link from now on. Cancel (or
   * Esc) opens none; a click beside it does nothing. Asked one question at a
   * time, once nothing else of ours is open over the window.
   *
   * @param {string[]} urls
   * @returns {Promise<string|null>} where they opened; null: nowhere
   */
  askWhereLinksOpen(urls) {
    const asking = (this.whereAsking ?? Promise.resolve()).then(() => this.askWhereNow(urls));
    this.whereAsking = asking.catch(() => {});
    return asking;
  },

  /**
   * The question itself (askWhereLinksOpen's), and the links opened as it's
   * answered.
   *
   * @param {string[]} urls
   * @returns {Promise<string|null>}
   */
  async askWhereNow(urls) {
    if (this.window.closed) return null;
    const shown = urls.map((url) => {
      let text = url;
      try {
        text = Services.textToSubURI.unEscapeURIForUI(url);
      } catch {}
      return text.length > LINK_SHOWN ? `${text.slice(0, LINK_SHOWN - 1)}…` : text;
    });
    const model = {
      title: t("prompts-external-link-title", { count: urls.length }),
      text: shown.join("\n"),
      middle: true,
      stays: true,
      pick: ["normal", "sandbox", "private", "tor"].map((place) => ({
        id: place,
        label: t(`prompts-external-link-${place}`),
        hint: t(`prompts-external-link-${place}-hint`),
        icon: ICONS[place],
      })),
      checkbox: t("prompts-external-link-always"),
      buttons: [{ id: "cancel", label: t("prompts-button-cancel") }],
    };
    const answer = await this.askTillAnswered(model, "external-link");
    const place =
      answer?.choice === "pick" && ["normal", "sandbox", "private", "tor"].includes(answer.chosen)
        ? answer.chosen
        : null;
    if (!place) return null;
    if (answer.quiet) this.setExternalLinksPlace(place);
    for (const url of urls) this.openLinkIn(url, place);
    return place;
  },

  /**
   * Our dialog (as ask's) in the middle of this window, brought forward, once
   * nothing else of ours is open over it; and again, once it's gone, if
   * something else takes its place.
   *
   * @param {DialogModel} model as ask's
   * @param {string} about as ask's
   * @returns {Promise<DialogAnswer|null>} as ask's; null: cancelled, or the window's
   *   closed
   */
  async askTillAnswered(model, about) {
    for (let first = true; ; first = false) {
      while (!this.window.closed && (this.menu || this.paletteOpen || this.extensionPopup)) {
        if (this.menu) await this.menuPutAway(this.menu);
        await new Promise((resolve) => this.window.setTimeout(resolve, ASK_RETRY));
      }
      if (this.window.closed) return null;
      if (first) this.window.focus();
      const answered = await new Promise((resolve) => {
        /** @type {AskMenu} */
        const menu = { kind: "ask", about, stays: true, answered: false, resolve: (answer) => resolve({ answer }) };
        menu.onClose = () => menu.answered || resolve(null);
        if (!this.openMenu(menu, { dialog: model }, { x: this.window.innerWidth / 2, y: this.window.innerHeight / 2 }))
          resolve(null);
      });
      if (answered) return answered.answer;
      await new Promise((resolve) => this.window.setTimeout(resolve, ASK_RETRY));
    }
  },
};
