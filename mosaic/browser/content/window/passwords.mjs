/**
 * @file
 * Saved passwords in a window (Passwords.sys.mjs, Vault.sys.mjs), asked in
 * our dialog (the menu view, as our other questions): a sign-in typed into
 * a page kept, or its new password; and the vault's primary password made
 * (the first time a sign-in's kept) or given to unlock it (a sign-in field
 * clicked while it's locked, one kept, the Passwords page), or Windows
 * asked instead, where it's set to. An address or card typed into a page
 * kept; a card's number filled (or shown) once the user's said it's them.
 * And the Passwords page's questions (ui/pages/passwords.*): what's kept,
 * and what's done to it and the vault.
 * (Part of a window's Shell: shell.mjs.)
 */
import { Mosaic, PASSWORDS_URL, isPage, t, startX } from "./common.mjs";

const { Vault, VaultError } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Vault.sys.mjs");
const { Autofill } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Autofill.sys.mjs");
const { Sync } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Sync.sys.mjs");
const { Settings } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Settings.sys.mjs");

const { Strength } = ChromeUtils.importESModule("chrome://mosaic/content/modules/Strength.sys.mjs");

/**
 * A site's name, as it's said: its host without "www.".
 *
 * @param {string} origin the site's origin ("https://www.example.com")
 * @returns {string}
 */
function siteOf(origin) {
  try {
    return new URL(origin).host.replace(/^www\./, "");
  } catch {
    return String(origin ?? t("passwords-this-site"));
  }
}

/**
 * What a window's Shell does for saved passwords, addresses and cards, and for
 * the Passwords page: these are added to its methods (shell.mjs).
 */
export const part = {
  // ---- Keeping sign-ins ----

  /**
   * A sign-in typed into the page in `browser`: kept? Its username and
   * password as typed, which can be changed first; or never for that site.
   *
   * @param {Element} browser the page's <browser>
   * @param {nsILoginInfo} login
   */
  askToSaveLogin(browser, login) {
    const site = siteOf(login.origin);
    const model = {
      title: t("passwords-save-title", { site }),
      text: t("passwords-save-text"),
      fields: [
        { id: "username", label: t("passwords-username"), value: login.username },
        { id: "password", type: "password", label: t("passwords-password"), value: login.password },
      ],
      buttons: [
        { id: "save", label: t("passwords-save"), primary: true },
        { id: "never", label: t("passwords-save-never") },
        { id: "later", label: t("passwords-not-now") },
      ],
    };
    this.openLoginDialog(browser, { kind: "login", ask: "save", login }, model);
  },

  /**
   * A new password typed for a sign-in that's kept: updated?
   *
   * @param {Element} browser the page's <browser>
   * @param {nsILoginInfo} oldLogin the sign-in as it's kept
   * @param {nsILoginInfo} newLogin as typed
   */
  askToUpdateLogin(browser, oldLogin, newLogin) {
    const site = siteOf(oldLogin.origin);
    const who = oldLogin.username || newLogin.username;
    const model = {
      title: t("passwords-update-title", { site }),
      text: who ? t("passwords-update-text-for", { username: who }) : t("passwords-update-text"),
      buttons: [
        { id: "update", label: t("passwords-update"), primary: true },
        { id: "later", label: t("passwords-not-now") },
      ],
    };
    this.openLoginDialog(browser, { kind: "login", ask: "update", login: oldLogin, typed: newLogin }, model);
  },

  /**
   * A new password typed where several accounts are kept for the site, none
   * said: whose?
   *
   * @param {Element} browser the page's <browser>
   * @param {nsILoginInfo[]} logins the site's sign-ins that are kept
   * @param {nsILoginInfo} newLogin as typed
   */
  askWhichLoginToUpdate(browser, logins, newLogin) {
    const site = siteOf(newLogin.origin);
    const choices = logins.map((login, i) => ({ id: String(i), label: login.username || t("passwords-no-username") }));
    const model = {
      title: t("passwords-which-title", { site }),
      text: t("passwords-which-text"),
      choices,
      chosen: choices.length === 1 ? "0" : null,
      buttons: [
        { id: "update", label: t("passwords-update"), primary: true, needsChoice: true },
        { id: "later", label: t("passwords-not-now") },
      ],
    };
    this.openLoginDialog(browser, { kind: "login", ask: "which", logins, typed: newLogin }, model);
  },

  /**
   * Over the top of the page it's about (or the window's, if that isn't
   * showing).
   *
   * @param {Element} browser the <browser> of the page it's about
   * @param {object} menu what the question is, kept while it's open ({ kind:
   *   "login", ask, login... })
   * @param {object} model the dialog as it's drawn: its title, text, fields and
   *   buttons
   */
  openLoginDialog(browser, menu, model) {
    this.openMenu(menu, { dialog: model }, this.overPage(browser));
  },

  /**
   * Where a question about the page in `browser` goes, in the window: over the
   * top of that page, in its middle; over the window's top if the page isn't
   * showing.
   *
   * @param {Element} browser
   * @returns {{ x: number, y: number }}
   */
  overPage(browser) {
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    const page = tab && this.geometry.panes.some((p) => p.tabId === tab.id) ? this.boundsOfPage(tab) : null;
    return page ? { x: page.x + page.width / 2, y: page.y + 16 } : { x: this.window.innerWidth / 2, y: 120 };
  },

  // ---- Keeping an address or card ----

  /**
   * One typed into the page in `browser` (`type`: "address" or
   * "creditCard"; `update`: adding to one kept): kept? Answers "save",
   * "never" (for any), or null.
   *
   * @param {Element} browser
   * @param {string} type
   * @param {object} details
   * @param {boolean} details.update
   * @param {object} details.record the address or card as typed, by Firefox's
   *   autofill field names
   * @returns {Promise<string|null>}
   */
  async askToKeepAutofill(browser, type, { update, record }) {
    const card = type === "creditCard";
    const model = {
      title: card
        ? update
          ? t("passwords-keep-card-update-title")
          : t("passwords-keep-card-title")
        : update
          ? t("passwords-keep-address-update-title")
          : t("passwords-keep-address-title"),
      text: card ? cardSummary(record) : addressSummary(record),
      long: true,
      buttons: [
        { id: "save", label: update ? t("passwords-update") : t("passwords-save"), primary: true },
        { id: "never", label: card ? t("passwords-keep-never-cards") : t("passwords-keep-never-addresses") },
        { id: "later", label: t("passwords-not-now") },
      ],
    };
    const answer = await this.ask(model, card ? "keep-card" : "keep-address", this.overPage(browser));
    this.focusPage();
    return answer?.choice === "save" || answer?.choice === "never" ? answer.choice : null;
  },

  /**
   * The card ending in `last4` filled (`why`: "fill"), or shown ("show"),
   * once the user's given the primary password, or Windows Hello, again.
   * Answers whether they did.
   * (`site`: where it's to be filled, named in the question.)
   *
   * @param {string} last4 the card's last four digits
   * @param {string} why
   * @param {string} [site=""]
   * @returns {Promise<boolean>}
   */
  async askToUseCard(last4, why, site = "") {
    const ways = await Vault.ways().catch(() => ({}));
    const title =
      why === "show"
        ? t("passwords-use-card-show-title", { last4 })
        : site
          ? t("passwords-use-card-fill-site-title", { last4, site })
          : t("passwords-use-card-fill-title", { last4 });
    return this.askUntil(
      {
        title,
        text: t("passwords-use-card-text"),
        fields: [{ id: "password", type: "password", label: t("passwords-primary-password") }],
        buttons: [
          { id: "go", label: why === "show" ? t("passwords-show") : t("passwords-fill"), primary: true },
          ...(ways.windows ? [{ id: "windows", label: t("passwords-use-hello") }] : []),
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      why === "show" ? "show-card" : "fill-card",
      async ({ choice, fields }) => {
        if (choice === "windows") {
          await Vault.checkWithWindows(this.window, t("passwords-hello-card-reason"));
          return "";
        }
        const password = String(fields.password ?? "");
        if (!password) return t("passwords-type-primary");
        return (await Vault.checkPassword(password)) ? "" : t("passwords-wrong-primary");
      },
    );
  },

  /**
   * A question about keeping a sign-in answered (`type`: the button pressed, or
   * "close"): the sign-in kept, with its username and password as changed in
   * the dialog (`arg`); never for that site; or its new password kept, for the
   * account chosen. The dialog closes, and the keyboard goes back to the page.
   *
   * @param {string} type "save", "never", "update", "later" or "close"
   * @param {*} arg what was typed and chosen, as JSON ({ fields, choice })
   * @returns {Promise<*>} nothing meant
   */
  async runLoginDialogAction(type, arg) {
    const menu = this.menu;
    this.closeMenu({ refocus: false });
    if (menu?.kind !== "login" || type === "close" || type === "later") return this.focusPage();
    let answer = {};
    try {
      answer = JSON.parse(String(arg ?? "{}")) ?? {};
    } catch {}
    const passwords = Mosaic.passwords;
    try {
      if (type === "never") passwords.setSavingFor(menu.login.origin, false);
      else if (type === "save")
        await passwords.keep(menu.login, {
          username: answer.fields?.username,
          password: answer.fields?.password || menu.login.password,
        });
      else if (type === "update" && menu.ask === "update") await passwords.update(menu.login, menu.typed);
      else if (type === "update" && menu.ask === "which") {
        const login = menu.logins[Number(answer.choice)];
        if (login) await passwords.update(login, menu.typed);
      }
    } catch (error) {
      // (The vault not unlocked, or made, when asked: nothing's kept.)
      if (error?.result !== Cr.NS_ERROR_ABORT) console.error("Mosaic Browser: keeping a sign-in", error);
    }
    return this.focusPage();
  },

  // ---- Our questions ----

  /**
   * Our dialog (the menu view's), over the window's top: answers the button
   * pressed and what was typed ({ choice, fields }), or null if it's closed
   * unanswered (Esc, a click outside, another menu in its place). (`about`:
   * what it asks, for whoever looks.)
   *
   * @param {object} model the dialog as it's drawn: its title, text, fields and
   *   buttons
   * @param {string} [about=""]
   * @param {{ x: number, y: number }} [at] where in the window
   * @returns {Promise<{ choice: string, quiet: boolean, fields: object, files:
   *   string[], look: string|null, chosen: string|null }|null>} quiet: its
   *   checkbox ticked
   */
  ask(model, about = "", at = { x: this.window.innerWidth / 2, y: 120 }) {
    return new Promise((resolve) => {
      const menu = { kind: "ask", about, resolve, answered: false };
      menu.onClose = () => menu.answered || resolve(null);
      if (!this.openMenu(menu, { dialog: model }, at)) resolve(null);
    });
  },

  /**
   * Our dialog asking, as a new primary password's typed, how strong it is.
   *
   * @param {string} channel "menu:strength"
   * @param {Array} args [text]: the password as typed so far
   * @returns {Promise<{ score: number, good: boolean, said: string }>|null}
   *   null for anything else it asks, or while no dialog of ours is open
   */
  answerMenu(channel, [text]) {
    if (channel === "menu:strength" && this.menu?.kind === "ask")
      return Strength.check(String(text ?? "").slice(0, 200));
    return null;
  },

  /**
   * Our dialog answered (`type`: the button pressed, or "close"; `arg`: what
   * was typed and chosen in it, as JSON): it closes, and whoever asked (ask)
   * has the answer, null for "close".
   *
   * @param {string} type
   * @param {*} arg
   */
  runAskAction(type, arg) {
    const menu = this.menu;
    if (menu?.kind !== "ask") return this.closeMenu({ refocus: false });
    menu.answered = true;
    this.closeMenu({ refocus: false });
    let answer = {};
    try {
      answer = JSON.parse(String(arg ?? "{}")) ?? {};
    } catch {}
    return menu.resolve(
      type === "close"
        ? null
        : {
            choice: type,
            quiet: answer.quiet === true,
            fields: answer.fields ?? {},
            files: Array.isArray(answer.files) ? answer.files.map(String) : [],
            look: typeof answer.look === "string" ? answer.look : null,
            chosen: typeof answer.choice === "string" ? answer.choice : null,
          },
    );
  },

  /**
   * Asked again (with what was wrong in place of its text) until `attempt`
   * takes the answer (it answers what's wrong with it, or nothing), or it's
   * cancelled. Answers whether it was taken.
   *
   * @param {object} model the dialog, as ask's
   * @param {string} about as ask's
   * @param {(answer: object) => Promise<string>|string} attempt given ask's
   *   answer; a VaultError it throws is what's wrong, said
   * @returns {Promise<boolean>}
   */
  async askUntil(model, about, attempt) {
    let problem = "";
    try {
      for (;;) {
        // (What was wrong, in place of its text, and marked as that: the dialog draws it in the colour of something wrong.)
        const answer = await this.ask(problem ? { ...model, text: problem, problem: true } : model, about);
        if (!answer || answer.choice === "cancel") return false;
        try {
          problem = await attempt(answer);
        } catch (error) {
          if (!(error instanceof VaultError)) console.error("Mosaic Browser: passwords", error);
          problem = error instanceof VaultError ? error.message : t("passwords-try-again");
        }
        if (!problem) return true;
      }
    } finally {
      this.focusPage();
    }
  },

  // ---- The vault ----

  /**
   * The vault unlocked (`kind`: "unlock") or made ("create"), asking the
   * user here: the question says which site is asking (`site`), or what
   * for (`why`), so they know. Answers whether it is.
   *
   * @param {string} kind
   * @param {object} [options]
   * @param {string} [options.ask="unlock"] "save": it's to keep a sign-in
   * @param {string} [options.site=""]
   * @param {string} [options.why=""]
   * @returns {Promise<boolean>}
   */
  askAboutVault(kind, { ask = "unlock", site = "", why = "" } = {}) {
    return kind === "create" ? this.askToCreateVault({ site, why }) : this.askToUnlockVault({ ask, site, why });
  },

  /**
   * The vault made, asking the user here for a new primary password (typed
   * twice, and strong enough). The question says which site is asking (`site`),
   * or what for (`why`). Answers whether it was made.
   *
   * @param {object} [options]
   * @param {string} [options.site=""]
   * @param {string} [options.why=""]
   * @returns {Promise<boolean>}
   */
  askToCreateVault({ site = "", why = "" } = {}) {
    const model = {
      title: t("passwords-create-title"),
      text: why
        ? t("passwords-create-text-why", { why })
        : site
          ? t("passwords-create-text-site", { site })
          : t("passwords-create-text"),
      fields: [
        { id: "password", type: "password", label: t("passwords-primary-password"), strength: true },
        { id: "again", type: "password", label: t("passwords-again") },
      ],
      buttons: [
        { id: "create", label: t("passwords-create"), primary: true },
        { id: "cancel", label: t("passwords-cancel") },
      ],
    };
    return this.askUntil(model, "vault-create", async ({ fields }) => {
      const problem = await newPasswordProblem(fields);
      if (problem) return problem;
      await Mosaic.passwords.createVault(String(fields.password));
      return "";
    });
  },

  /**
   * The vault unlocked, asking the user here for its primary password, or
   * Windows Hello where that's set up. The question says which site is asking
   * (`site`: to fill a sign-in or, with `ask` "save", to keep one), or what for
   * (`why`). Answers whether it's unlocked.
   *
   * @param {object} [options]
   * @param {string} [options.ask="unlock"]
   * @param {string} [options.site=""]
   * @param {string} [options.why=""]
   * @returns {Promise<boolean>}
   */
  async askToUnlockVault({ ask = "unlock", site = "", why = "" } = {}) {
    const ways = await Vault.ways().catch(() => ({}));
    const forWhat = why
      ? t("passwords-unlock-text-why", { why })
      : site
        ? ask === "save"
          ? t("passwords-unlock-text-save", { site })
          : t("passwords-unlock-text-fill", { site })
        : t("passwords-unlock-text");
    const model = {
      title: site ? t("passwords-unlock-title-site", { site }) : t("passwords-unlock-title"),
      text: Vault.alwaysAsk() ? t("passwords-unlock-text-again", { text: forWhat }) : forWhat,
      fields: [{ id: "password", type: "password", label: t("passwords-primary-password") }],
      buttons: [
        { id: "unlock", label: t("passwords-unlock"), primary: true },
        ...(ways.windows ? [{ id: "windows", label: t("passwords-use-hello") }] : []),
        { id: "cancel", label: t("passwords-cancel") },
      ],
    };
    return this.askUntil(model, "vault-unlock", async ({ choice, fields }) => {
      if (choice === "windows") {
        await Vault.unlockWithWindows(this.window, t("passwords-hello-unlock-reason"));
        return "";
      }
      const password = String(fields.password ?? "");
      if (!password) return t("passwords-type-primary");
      await Vault.unlock(password);
      this.maybeStrengthen(password);
      return "";
    });
  },

  /**
   * Unlocked with a primary password that's easy to guess (one from before
   * they had to be strong): asked, once a session, to change it for a
   * stronger one, the one just given standing in for the current. (Looked
   * at once a session too: a new one can't be weak.)
   *
   * @param {string} current the primary password just given
   */
  async maybeStrengthen(current) {
    if (Passwords_nudged.done) return;
    Passwords_nudged.done = true;
    if ((await Strength.check(current).catch(() => ({ good: true }))).good) return;
    this.window.setTimeout(async () => {
      const hello = await this.helloWas();
      this.askUntil(
        {
          title: t("passwords-strengthen-title"),
          text: t("passwords-strengthen-text"),
          fields: [
            { id: "password", type: "password", label: t("passwords-new-primary"), strength: true },
            { id: "again", type: "password", label: t("passwords-again") },
          ],
          buttons: [
            { id: "change", label: t("passwords-change"), primary: true },
            { id: "cancel", label: t("passwords-later") },
          ],
        },
        "vault-strengthen",
        // (As a use of the vault: "always ask" locks it again after, where
        // the change, opening it for itself, left it open.)
        async ({ fields }) =>
          (await newPasswordProblem(fields)) ||
          (await Mosaic.passwords.using(() =>
            Vault.changePassword(current, String(fields.password)).then(() => this.helloAgain(hello, fields.password)),
          ),
          ""),
      );
    }, 400);
  },

  /**
   * Whether Windows Hello unlocks the vault now: asked before its key
   * changes, which undoes that (Vault.rotateKey).
   *
   * @returns {Promise<boolean>}
   */
  async helloWas() {
    return Boolean((await Vault.ways().catch(() => null))?.windows);
  },

  /**
   * Windows Hello set up again, once a new vault key has undone it
   * (`was`: helloWas, before), with the primary password just given
   * (`password`): Windows asks it's the user, as when it was first set up.
   * Not confirmed, it stays off, and the Passwords page says why.
   *
   * @param {boolean} was
   * @param {string} password
   */
  async helloAgain(was, password) {
    if (!was || !Vault.key) return;
    try {
      await Vault.setWindowsUnlock(true, this.window, t("passwords-hello-set-up-reason"), String(password));
    } catch (error) {
      if (!(error instanceof VaultError)) console.error("Mosaic Browser: Windows Hello, set up again", error);
    }
    Mosaic.passwords.changed();
  },

  /**
   * Unlocked by the recovery key (the primary password forgotten): and then
   * a new primary password, if the user likes.
   *
   * @returns {Promise<boolean>} whether it's unlocked
   */
  async askToUnlockWithRecoveryKey() {
    let code = "";
    const unlocked = await this.askUntil(
      {
        title: t("passwords-recovery-unlock-title"),
        text: t("passwords-recovery-unlock-text"),
        fields: [{ id: "code", label: t("passwords-recovery") }],
        buttons: [
          { id: "unlock", label: t("passwords-unlock"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      "vault-recovery",
      async ({ fields }) => {
        code = String(fields.code ?? "").trim();
        if (!code) return t("passwords-type-recovery");
        await Vault.unlockWithRecoveryKey(code);
        return "";
      },
    );
    if (!unlocked) return false;
    const hello = await this.helloWas();
    await this.askUntil(
      {
        title: t("passwords-reset-title"),
        text: t("passwords-reset-text"),
        fields: [
          { id: "password", type: "password", label: t("passwords-new-primary"), strength: true },
          { id: "again", type: "password", label: t("passwords-again") },
        ],
        buttons: [
          { id: "set", label: t("passwords-reset-set"), primary: true },
          { id: "cancel", label: t("passwords-not-now") },
        ],
      },
      "vault-reset",
      async ({ fields }) =>
        (await newPasswordProblem(fields)) ||
        (await Vault.resetPassword(String(fields.password), code), await this.helloAgain(hello, fields.password), ""),
    );
    return true;
  },

  /**
   * The primary password changed, asking the user here for the current one and
   * a new one (typed twice, and strong enough); Windows Hello's set up again
   * after, where it was on. Answers whether it was changed.
   *
   * @returns {Promise<boolean>}
   */
  async askToChangePrimaryPassword() {
    const hello = await this.helloWas();
    const model = {
      title: t("passwords-change-title"),
      text: t("passwords-change-text"),
      fields: [
        { id: "current", type: "password", label: t("passwords-current-primary") },
        { id: "password", type: "password", label: t("passwords-new-primary"), strength: true },
        { id: "again", type: "password", label: t("passwords-again") },
      ],
      buttons: [
        { id: "change", label: t("passwords-change"), primary: true },
        { id: "cancel", label: t("passwords-cancel") },
      ],
    };
    return this.askUntil(model, "vault-change", async ({ fields }) => {
      if (!fields.current) return t("passwords-type-current");
      const problem = await newPasswordProblem(fields);
      if (problem) return problem;
      await Vault.changePassword(String(fields.current), String(fields.password));
      await this.helloAgain(hello, fields.password);
      return "";
    });
  },

  // ---- The Passwords page (ours, in place of Firefox's about:logins) ----

  /**
   * Brought to the front if it's open in this window, or opened beside the
   * tab in front; `find`: what to search it for (a site); `section`: where
   * on it ("addresses", "cards"...).
   *
   * @param {string} [find=""]
   * @param {string} [section=""]
   */
  openPasswordsPage(find = "", section = "") {
    const url = find
      ? `${PASSWORDS_URL}#find=${encodeURIComponent(find)}`
      : section
        ? `${PASSWORDS_URL}#${section}`
        : PASSWORDS_URL;
    this.openOwnPage(url, (shown) => isPage(shown, PASSWORDS_URL), {
      // (A new one goes there itself, from its address; one not loaded yet,
      // restored as the browser started, is told once it's connected:
      // ownPageConnected.)
      onOpen: (tab, fresh) => {
        if (fresh || (!find && !section)) return;
        if (!tab.page) tab.passwordsWanted = { find: String(find), section: String(section) };
        else if (find) tab.page.send("passwords:find", String(find));
        else tab.page.send("passwords:go", String(section));
      },
    });
  },

  /**
   * (Each question one use of the vault; and while it's unlocked, set to
   * "always ask", the page keeps it so only while it's in front: the tab
   * shown, in this window, in front of every other.)
   *
   * @param {object} tab the tab the page is in
   * @param {string} channel
   * @param {Array} args
   * @returns {Promise<*>} the answer (answerPasswordsPageNow's)
   */
  answerPasswordsPage(tab, channel, args) {
    const passwords = Mosaic.passwords;
    return passwords.using(async () => {
      const answer = await this.answerPasswordsPageNow(tab, channel, args);
      passwords.holdForPage(
        () =>
          !this.window.closed &&
          Services.focus.activeWindow === this.window &&
          this.focusedTab() === tab &&
          isPage(this.urlOf(tab), PASSWORDS_URL),
        tab,
      );
      return answer;
    });
  },

  /**
   * What the Passwords page asks, answered: the vault's state, the sign-ins
   * kept, a password shown, one made up, the addresses and cards kept, or
   * something done ("passwords:act": passwordsPageAct). Null for anything else.
   *
   * @param {object} tab the tab the page is in
   * @param {string} channel
   * @param {Array} args [a, b]: what came with it
   * @returns {Promise<*>}
   */
  async answerPasswordsPageNow(tab, channel, [a, b]) {
    const passwords = Mosaic.passwords;
    switch (channel) {
      case "passwords:state":
        return passwords.state();
      case "passwords:list":
        return passwords.list();
      case "passwords:reveal":
        return passwords.reveal(String(a));
      case "passwords:generate":
        return passwords.generate();
      case "passwords:autofill":
        return Autofill.list();
      case "passwords:act":
        return this.passwordsPageAct(tab, String(a), b ?? null);
    }
    return null;
  },

  /**
   * `type` done from the page (`arg`: to what, with what): the vault
   * unlocked (or made), locked; a sign-in copied, added, changed, removed
   * (asked first), its site opened; the vault's settings; backing it up,
   * restoring a backup, importing a CSV file. Answers what the page shows
   * of it: why not (a sentence), or what came of it.
   *
   * @param {object} tab the tab the page is in
   * @param {string} type "unlock", "lock", "copy", "add", "remove",
   *   "back-up"...
   * @param {*} arg
   * @returns {Promise<*>}
   */
  async passwordsPageAct(tab, type, arg) {
    const passwords = Mosaic.passwords;
    switch (type) {
      case "unlock":
        return passwords.ready({ ask: "save" });
      case "recovery":
        return this.askToUnlockWithRecoveryKey();
      case "lock":
        return Vault.lock();
      case "copy":
        return passwords.copy(
          String(arg?.guid ?? ""),
          ["password", "code"].includes(arg?.what) ? arg.what : "username",
        );
      // A sign-in's two-factor code: now (for the page to show), set from
      // what its site gave, or taken off (asked first).
      case "code":
        return passwords.code(String(arg ?? ""));
      case "set-code":
        return passwords.setCode(String(arg?.guid ?? ""), String(arg?.text ?? ""));
      case "remove-code":
        return this.askToRemoveCode(String(arg ?? ""));
      case "copy-secret":
        return passwords.copySecret(String(arg ?? ""));
      case "add":
        return passwords.add({ origin: arg?.origin, username: arg?.username, password: arg?.password });
      case "edit":
        return passwords.edit(String(arg?.guid ?? ""), { username: arg?.username, password: arg?.password });
      case "remove":
        return this.askToRemoveLogin(String(arg ?? ""));
      case "open": {
        const origin = String(arg ?? "");
        return /^https?:\/\//i.test(origin) ? this.openFromPage(tab, origin, "foreground") : undefined;
      }
      case "auto-lock":
        Vault.setAutoLockMinutes(Number(arg));
        return passwords.changed();
      case "always-ask":
        return passwords.setAlwaysAsk(Boolean(arg));
      case "browser-lock":
        Vault.setBrowserLockMinutes(Number(arg));
        return passwords.changed();
      case "windows":
        return this.setWindowsUnlock(Boolean(arg));
      case "recovery-make":
        return this.makeRecoveryKey();
      case "recovery-remove":
        return this.removeRecoveryKey();
      case "change-password":
        if (!(await this.askToChangePrimaryPassword())) return null;
        return Vault.recoveryDropped ? t("passwords-changed-recovery-dropped") : t("passwords-changed");
      case "sync-start":
        return this.startSync();
      case "sync-code":
        return this.showSyncCode();
      case "sync-stop":
        return this.stopSync();
      case "sync-now":
        await Sync.run({ all: true });
        return Sync.state().problem ?? t("passwords-sync-done");
      case "back-up":
        return this.backUpPasswords();
      case "restore":
        return this.restorePasswords();
      case "import":
        return this.importPasswords();
      case "import-browser":
        return this.openWelcomePage?.("import");
      case "save-address":
        return Autofill.saveAddress(arg?.guid ? String(arg.guid) : null, arg?.fields ?? {});
      case "save-card":
        return Autofill.saveCard(arg?.guid ? String(arg.guid) : null, arg?.fields ?? {});
      case "remove-address":
      case "remove-card":
        return this.askToRemoveAutofill(type === "remove-card" ? "card" : "address", arg ?? {});
      case "reveal-card":
        return Autofill.revealCard(String(arg ?? ""));
      case "autofill-setting":
        return Autofill.set(String(arg?.setting ?? ""), Boolean(arg?.on));
      case "export":
        return this.exportPasswords();
      case "clear":
        return this.clearPasswords();
      case "saving":
        return passwords.setSaving(Boolean(arg));
      case "filling":
        return passwords.setFilling(Boolean(arg));
      case "allow-saving":
        return passwords.setSavingFor(String(arg ?? ""), true);
    }
    return undefined;
  },

  /**
   * The sign-in `guid` removed, asked first. Answers whether it was: not if
   * there's none such, or the user said no.
   *
   * @param {string} guid
   * @returns {Promise<boolean>}
   */
  async askToRemoveLogin(guid) {
    const passwords = Mosaic.passwords;
    const login = await passwords.loginByGuid(guid);
    if (!login) return false;
    const answer = await this.ask(
      {
        title: t("passwords-remove-login-title", { site: siteOf(login.origin) }),
        text: login.username
          ? t("passwords-remove-login-text-for", { username: login.username })
          : t("passwords-gone-for-good"),
        buttons: [
          { id: "delete", label: t("passwords-delete"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      "remove-login",
    );
    this.focusPage();
    if (answer?.choice !== "delete") return false;
    await passwords.remove(guid);
    return true;
  },

  /**
   * A sign-in's two-factor code taken off, asked first: without it, the
   * site's codes come only from wherever else they're kept.
   *
   * @param {string} guid the sign-in's
   * @returns {Promise<boolean>} whether it was taken off
   */
  async askToRemoveCode(guid) {
    const passwords = Mosaic.passwords;
    const login = await passwords.loginByGuid(guid);
    if (!login) return false;
    const site = siteOf(login.origin);
    const answer = await this.ask(
      {
        title: t("passwords-remove-code-title", { site }),
        text: t("passwords-remove-code-text", { site }),
        buttons: [
          { id: "remove", label: t("passwords-remove"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      "remove-code",
    );
    this.focusPage();
    if (answer?.choice !== "remove") return false;
    return !(await passwords.setCode(guid, null));
  },

  // ---- Two-factor codes in pages ----

  /**
   * A page's code field gone to (Passwords.offerCodes; `rect`: where it is
   * on the screen, in device pixels): the site's codes offered in a menu
   * under it, the one last used first; one chosen is filled in.
   *
   * @param {BrowsingContext} browsingContext the field's page's (a frame's,
   *   maybe)
   * @param {object} field the field's reference (ContentDOMReference's)
   * @param {{ x: number, y: number, width: number, height: number }} rect
   * @param {object[]} codes each { guid, username, host... }
   *   (Passwords.codesFor)
   */
  offerCodes(browsingContext, field, rect, codes) {
    if (this.window.closed || !codes.length || this.menu) return;
    // (Only for the tab the user's in: not one in another pane, or behind.)
    const browser = browsingContext?.top?.embedderElement;
    if (!browser || this.focusedTab()?.gtab.linkedBrowser !== browser) return;
    const point = this.pointUnder(rect);
    if (!point) return;
    const items = [
      { id: "about", label: t("passwords-codes-fill"), icon: "", disabled: true, strong: true },
      // (One of another origin of the site's, a subdomain's, say: whose it is, beside it.)
      ...codes.map((c) => ({
        id: "fill",
        arg: c.guid,
        label: c.username || t("passwords-no-username"),
        hint: c.host || "",
        icon: "key",
      })),
    ];
    this.openMenu({ kind: "codes", browsingContext, field }, { items, unasked: true }, point);
  },

  /**
   * Just under a page's field (`rect`: where it is on the screen, in device
   * pixels), in this window, at its start (its right edge, right to left);
   * null if it can't be told.
   *
   * @param {{ x: number, y: number, width: number, height: number }} rect
   * @returns {{ x: number, y: number }|null}
   */
  pointUnder(rect) {
    const scale = this.window.devicePixelRatio || 1;
    const x = startX({ x: Number(rect?.x), width: Number(rect?.width) || 0 }) / scale - this.window.mozInnerScreenX;
    const y = (Number(rect?.y) + Number(rect?.height)) / scale - this.window.mozInnerScreenY + 4;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x: Math.max(0, x), y: Math.max(0, y) };
  },

  /**
   * An item chosen in the codes' menu: the menu closes and, for "fill", the
   * code of the sign-in `arg` (its guid) is filled into the field.
   *
   * @param {string} type
   * @param {*} arg
   */
  runCodesAction(type, arg) {
    const { browsingContext, field } = this.menu;
    this.closeMenu();
    if (type === "fill")
      Mosaic.passwords
        .fillCode(browsingContext, field, String(arg ?? ""))
        .catch((error) => console.error("Mosaic Browser: filling a two-factor code", error));
  },

  // ---- A sign-in field's own menu ----

  /**
   * A page's sign-in field gone to while the vault's locked
   * (Passwords.offerSignInsFor; `rect`: where it is on the screen, in device
   * pixels; `site`: its site, as it's said): a menu under it, to see the
   * site's sign-ins or manage them. Seeing them unlocks the vault in the
   * menu itself (the primary password, or Windows Hello), then lists them;
   * the one picked is filled in. With "always ask", picking one, closing the
   * menu (Esc, a click outside) or managing them locks the vault again at
   * once.
   *
   * @param {BrowsingContext} browsingContext the field's page's (a frame's,
   *   maybe)
   * @param {object} field the field's reference (ContentDOMReference's)
   * @param {{ x: number, y: number, width: number, height: number }} rect
   * @param {string} site
   */
  offerSignIns(browsingContext, field, rect, site) {
    if (this.window.closed || this.menu) return;
    const point = this.pointUnder(rect);
    if (!point) return;
    const menu = { kind: "signins", browsingContext, field, site: String(site ?? ""), point, held: false, away: false };
    menu.onClose = () => this.signInsMenuClosed(menu);
    this.openMenu(
      menu,
      {
        items: [
          this.signInsHeading(menu),
          { id: "show", label: t("passwords-field-show"), icon: "key" },
          { id: "manage", label: t("passwords-field-manage"), icon: "settings" },
        ],
        unasked: true,
      },
      point,
    );
  },

  /**
   * The heading of a sign-in field's menu: whose sign-ins they are (its site's,
   * or this page's), as an item that can't be chosen.
   *
   * @param {object} menu offerSignIns'
   * @returns {object} a menu item
   */
  signInsHeading(menu) {
    return {
      id: "about",
      label: menu.site ? t("passwords-field-for", { site: menu.site }) : t("passwords-field-for-page"),
      icon: "",
      disabled: true,
      strong: true,
    };
  },

  /**
   * An item chosen in a sign-in field's menu, or its question answered. "show":
   * the site's sign-ins listed, the vault unlocked first in the menu itself.
   * "unlock" (the primary password typed: `arg`, as JSON) and "windows"
   * (Windows Hello): unlocked, and they're listed, or asked again with what was
   * wrong. "fill": the sign-in `arg` (its guid) filled in, and the menu closed.
   * "manage": the Passwords page, searched for the site. Anything else closes
   * the menu.
   *
   * @param {string} type
   * @param {*} arg
   * @returns {Promise<*>} for "fill", whether it was filled
   */
  async runSignInsAction(type, arg) {
    const menu = this.menu;
    if (menu?.kind !== "signins") return undefined;
    switch (type) {
      case "show":
        return Vault.unlocked ? this.listSignIns(menu) : this.unlockInSignInsMenu(menu);
      case "unlock": {
        let fields = {};
        try {
          fields = JSON.parse(String(arg ?? "{}"))?.fields ?? {};
        } catch {}
        const password = String(fields.password ?? "");
        if (!password) return this.unlockInSignInsMenu(menu, t("passwords-type-primary"));
        try {
          await Vault.unlock(password);
        } catch (error) {
          if (!(error instanceof VaultError))
            console.error("Mosaic Browser: unlocking in a sign-in field's menu", error);
          return this.unlockInSignInsMenu(menu, error instanceof VaultError ? error.message : t("passwords-try-again"));
        }
        return this.listSignIns(menu);
      }
      case "windows": {
        // (Windows' own prompt takes the window's focus, which closes menus:
        // this one comes back once it's answered, where it was.)
        menu.away = true;
        let problem = "";
        try {
          await Vault.unlockWithWindows(this.window, t("passwords-hello-unlock-reason"));
        } catch (error) {
          problem = error instanceof VaultError ? error.message : t("passwords-try-again");
        }
        menu.away = false;
        if (this.window.closed || (this.menu && this.menu !== menu)) {
          if (!menu.held) Mosaic.passwords.relockSoon(0);
          return undefined;
        }
        return problem ? this.unlockInSignInsMenu(menu, problem) : this.listSignIns(menu);
      }
      case "fill": {
        const filled = await Mosaic.passwords
          .fillSignIn(menu.browsingContext, menu.field, String(arg ?? ""))
          .catch((error) => {
            console.error("Mosaic Browser: filling a sign-in", error);
            return false;
          });
        if (this.menu === menu) this.closeMenu();
        return filled;
      }
      case "manage":
        if (this.menu === menu) this.closeMenu({ refocus: false });
        return this.openPasswordsPage?.(menu.site);
      default:
        if (this.menu === menu) this.closeMenu();
        return undefined;
    }
  },

  /**
   * The vault unlocked in the menu: its primary password asked for there,
   * or Windows Hello; `problem`: what was wrong last time, in place of what
   * it's for.
   *
   * @param {object} menu offerSignIns'
   * @param {string} [problem=""]
   */
  async unlockInSignInsMenu(menu, problem = "") {
    const ways = await Vault.ways().catch(() => ({}));
    if (this.window.closed || (this.menu && this.menu !== menu)) return;
    const forWhat = menu.site ? t("passwords-unlock-text-fill", { site: menu.site }) : t("passwords-unlock-text");
    const dialog = {
      title: menu.site ? t("passwords-unlock-title-site", { site: menu.site }) : t("passwords-unlock-title"),
      text: problem || (Vault.alwaysAsk() ? t("passwords-unlock-text-again", { text: forWhat }) : forWhat),
      fields: [{ id: "password", type: "password", label: t("passwords-primary-password") }],
      buttons: [
        { id: "unlock", label: t("passwords-unlock"), primary: true },
        ...(ways.windows ? [{ id: "windows", label: t("passwords-use-hello") }] : []),
        { id: "cancel", label: t("passwords-cancel") },
      ],
      // (Not under the page's field, the window not dimmed: a page could draw
      // one just like it there, and have the primary password typed in.
      // As every question of ours is, over a dimmed window.)
    };
    this.openMenu(menu, { dialog }, menu.point);
  },

  /**
   * The site's sign-ins, the vault unlocked (kept so while they're listed).
   *
   * @param {object} menu offerSignIns'
   */
  async listSignIns(menu) {
    if (!Vault.unlocked) return this.unlockInSignInsMenu(menu);
    if (!menu.held) {
      Mosaic.passwords.holdForMenu();
      menu.held = true;
    }
    const signIns = await Mosaic.passwords.signInsFor(menu.browsingContext).catch(() => []);
    if (this.window.closed || (this.menu && this.menu !== menu)) return this.signInsMenuClosed(menu);
    const items = [
      this.signInsHeading(menu),
      ...(signIns.length
        ? signIns.map((s) => ({
            id: "fill",
            arg: s.guid,
            label: s.username || t("passwords-no-username"),
            hint: s.host || "",
            icon: "key",
          }))
        : [{ id: "none", label: t("passwords-field-none"), icon: "", disabled: true }]),
      "-",
      { id: "manage", label: t("passwords-field-manage"), icon: "settings" },
    ];
    this.openMenu(menu, { items, unasked: true }, menu.point);
  },

  /**
   * Closed, answered or not: the vault let go of (locked at once, "always
   * ask"), unless it's only Windows Hello's prompt in front for now.
   *
   * @param {object} menu offerSignIns'
   */
  signInsMenuClosed(menu) {
    if (menu.away || !menu.held) return;
    menu.held = false;
    Mosaic.passwords.letMenuGo();
  },

  /**
   * An address or card deleted, asked first (`what`: its guid, and what
   * the page calls it: a card's last four digits, an address's name).
   *
   * @param {string} kind "card" or "address"
   * @param {object} what
   * @param {string} what.guid
   * @param {string} what.label
   * @returns {Promise<boolean>} whether it was deleted
   */
  async askToRemoveAutofill(kind, { guid, label }) {
    const answer = await this.ask(
      {
        title:
          kind === "card"
            ? label
              ? t("passwords-remove-card-title-ending", { last4: String(label) })
              : t("passwords-remove-card-title")
            : label
              ? t("passwords-remove-address-title-for", { name: String(label) })
              : t("passwords-remove-address-title"),
        text: t("passwords-gone-for-good"),
        buttons: [
          { id: "delete", label: t("passwords-delete"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      kind === "card" ? "remove-card" : "remove-address",
    );
    this.focusPage();
    if (answer?.choice !== "delete") return false;
    await Autofill.remove(kind, String(guid ?? ""));
    return true;
  },

  /**
   * Windows to unlock it too, or not. Answers why not, if it can't. (On:
   * the primary password asked first, as a lasting way in.)
   *
   * @param {boolean} on
   * @returns {Promise<string|null>} a sentence; null if there's nothing to say
   */
  async setWindowsUnlock(on) {
    if (on) {
      await this.askUntil(
        {
          title: t("passwords-settings-hello"),
          text: t("passwords-hello-on-text"),
          fields: [{ id: "password", type: "password", label: t("passwords-primary-password") }],
          buttons: [
            { id: "on", label: t("passwords-use-hello"), primary: true },
            { id: "cancel", label: t("passwords-cancel") },
          ],
        },
        "hello-on",
        // (Set up from the question itself: Windows not confirming it's the
        // user, or having no Windows Hello, is said there, in its place, to
        // try again or leave; not in the page's own line of what was just
        // done, which is easy to miss.)
        async ({ fields }) => {
          if (!fields.password) return t("passwords-type-primary");
          if (!(await Vault.checkPassword(String(fields.password)))) return t("passwords-wrong-primary");
          await Vault.setWindowsUnlock(true, this.window, t("passwords-hello-set-up-reason"), String(fields.password));
          return "";
        },
      );
      Mosaic.passwords.changed();
      return null;
    }
    try {
      await Vault.setWindowsUnlock(false, this.window, t("passwords-hello-set-up-reason"));
      return null;
    } catch (error) {
      if (error instanceof VaultError) return error.message;
      console.error("Mosaic Browser: Windows Hello for the passwords", error);
      return t("passwords-try-again");
    } finally {
      Mosaic.passwords.changed();
    }
  },

  /**
   * A recovery key made, for the page to show this once: { code }; or
   * nothing. The primary password's asked first (Vault.makeRecoveryKey
   * checks it); in place of one there was, the vault's key changes, so the
   * old one stops opening anything.
   *
   * @returns {Promise<{ code: string }|null>}
   */
  async makeRecoveryKey() {
    let code = null;
    const replacing = (await Vault.ways()).recovery;
    const hello = replacing && (await this.helloWas());
    await this.askUntil(
      {
        title: t(replacing ? "passwords-recovery-replace-title" : "passwords-recovery-new-title"),
        text: t(replacing ? "passwords-recovery-replace-text" : "passwords-recovery-new-text"),
        fields: [{ id: "password", type: "password", label: t("passwords-primary-password") }],
        buttons: [
          {
            id: "make",
            label: t(replacing ? "passwords-recovery-make-new" : "passwords-recovery-make"),
            primary: true,
          },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      replacing ? "recovery-replace" : "recovery-new",
      async ({ fields }) => {
        if (!fields.password) return t("passwords-type-primary");
        code = await Vault.makeRecoveryKey(String(fields.password));
        await this.helloAgain(hello, fields.password);
        return "";
      },
    );
    Mosaic.passwords.changed();
    return code ? { code } : null;
  },

  /**
   * The recovery key removed: the primary password's asked, and the
   * vault's key changes, so the old one stops opening anything.
   */
  async removeRecoveryKey() {
    const hello = await this.helloWas();
    await this.askUntil(
      {
        title: t("passwords-recovery-remove-title"),
        text: t("passwords-recovery-remove-text"),
        fields: [{ id: "password", type: "password", label: t("passwords-primary-password") }],
        buttons: [
          { id: "remove", label: t("passwords-remove"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      "recovery-remove",
      async ({ fields }) => {
        if (!fields.password) return t("passwords-type-primary");
        await Vault.removeRecoveryKey(String(fields.password));
        await this.helloAgain(hello, fields.password);
        return "";
      },
    );
    Mosaic.passwords.changed();
  },

  // ---- Sync ----

  /**
   * Sync turned on, through a folder the user picks: one no computer syncs
   * through yet starts it, with a new code for the page to show this once
   * ({ code }); one that others sync through is joined, their code asked.
   * The primary password's asked either way (Sync.start, Sync.join check
   * it): everything in the vault goes to the folder. What came of it
   * otherwise.
   *
   * @param {string|null} [through=null] the folder, picked already (the
   *   checks': Windows' picker can't be answered by them)
   * @returns {Promise<{ code: string }|string|null>} null if it was given up
   */
  async startSync(through = null) {
    const picked = through
      ? { path: through }
      : await Settings.pickFolderOrShare(this.window, t("passwords-sync-picker"));
    if (!picked) return null;
    // (One on another computer, by its name there: Firefox won't open it.)
    if (!picked.path) return t("passwords-sync-share");
    if (!(await Mosaic.passwords.ready({ ask: "save" }))) return null;
    const folder = picked.path;
    let inUse;
    try {
      inUse = await Sync.inUse(folder);
    } catch (error) {
      if (error instanceof VaultError) return error.message;
      console.error("Mosaic Browser: sync, turned on", error);
      return t("passwords-try-again");
    }
    if (!inUse) {
      let code = null;
      await this.askUntil(
        {
          title: t("passwords-sync-start-title"),
          text: t("passwords-sync-start-text", { folder }),
          fields: [{ id: "password", type: "password", label: t("passwords-primary-password") }],
          buttons: [
            { id: "start", label: t("passwords-sync-start"), primary: true },
            { id: "cancel", label: t("passwords-cancel") },
          ],
        },
        "sync-start",
        async ({ fields }) => {
          if (!fields.password) return t("passwords-type-primary");
          code = await Sync.start(folder, String(fields.password));
          return "";
        },
      );
      return code ? { code } : null;
    }
    const joined = await this.askUntil(
      {
        title: t("passwords-sync-join-title"),
        text: t("passwords-sync-join-text"),
        fields: [
          { id: "code", label: t("passwords-sync-code") },
          { id: "password", type: "password", label: t("passwords-primary-password") },
        ],
        buttons: [
          { id: "join", label: t("passwords-sync-join"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      "sync-join",
      async ({ fields }) => {
        const code = String(fields.code ?? "").trim();
        if (!code) return t("passwords-sync-type-code");
        if (!fields.password) return t("passwords-type-primary");
        await Sync.join(folder, code, String(fields.password));
        return "";
      },
    );
    return joined ? t("passwords-sync-joined") : null;
  },

  /**
   * The sync code, for the page to show ({ code }), to type on another
   * computer: the primary password's asked first.
   *
   * @returns {Promise<{ code: string }|null>}
   */
  async showSyncCode() {
    let code = null;
    await this.askUntil(
      {
        title: t("passwords-sync-code-title"),
        text: t("passwords-sync-code-text"),
        fields: [{ id: "password", type: "password", label: t("passwords-primary-password") }],
        buttons: [
          { id: "show", label: t("passwords-sync-show-code"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      "sync-code",
      async ({ fields }) => {
        if (!fields.password) return t("passwords-type-primary");
        code = await Sync.code(String(fields.password));
        return "";
      },
    );
    return code ? { code } : null;
  },

  /**
   * Sync turned off on this computer, asked first. What came of it.
   *
   * @returns {Promise<string|null>} a sentence; null if it wasn't
   */
  async stopSync() {
    const answer = await this.ask(
      {
        title: t("passwords-sync-stop-title"),
        text: t("passwords-sync-stop-text"),
        buttons: [
          { id: "stop", label: t("passwords-sync-stop"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      "sync-stop",
    );
    this.focusPage();
    if (answer?.choice !== "stop") return null;
    await Sync.stop();
    return t("passwords-sync-stopped");
  },

  /**
   * The vault, encrypted as it is, saved where the user picks. What came of it.
   *
   * @returns {Promise<string|null>} a sentence; null if no file was picked
   */
  async backUpPasswords() {
    const date = new Date().toISOString().slice(0, 10);
    const path = await this.pickFile(Ci.nsIFilePicker.modeSave, t("passwords-back-up-picker"), {
      name: t("passwords-backup-file-name", { date }),
      filter: [t("passwords-backup-filter"), "*.vault"],
    });
    if (!path) return null;
    try {
      await Mosaic.passwords.backUp(path);
    } catch (error) {
      console.error("Mosaic Browser: backing up the passwords", error);
      return error instanceof VaultError
        ? error.message
        : t("passwords-back-up-failed", { file: PathUtils.filename(path) });
    }
    return t("passwords-backed-up", { file: PathUtils.filename(path) });
  },

  /**
   * A backup the user picks, opened with its primary password (asked), its
   * sign-ins into the vault (unlocked, or made, first). What came of it.
   *
   * @returns {Promise<string|null>} a sentence; null if it was given up
   */
  async restorePasswords() {
    const passwords = Mosaic.passwords;
    const path = await this.pickFile(Ci.nsIFilePicker.modeOpen, t("passwords-restore-picker"), {
      filter: [t("passwords-backup-filter"), "*.vault"],
    });
    if (!path || !(await passwords.ready({ ask: "save" }))) return null;
    let result = null;
    await this.askUntil(
      {
        title: t("passwords-restore-title"),
        text: t("passwords-restore-text", { file: PathUtils.filename(path) }),
        fields: [{ id: "password", type: "password", label: t("passwords-backup-primary") }],
        buttons: [
          { id: "open", label: t("passwords-restore"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      "restore",
      async ({ fields }) => {
        if (!fields.password) return t("passwords-type-backup-primary");
        result = await passwords.restore(path, String(fields.password));
        return result.error ?? "";
      },
    );
    return result && !result.error ? imported(result) : null;
  },

  /**
   * A CSV file of sign-ins the user picks (Chrome's, Edge's, Firefox's...),
   * into the vault (unlocked, or made, first). What came of it.
   *
   * @returns {Promise<string|null>} a sentence; null if it was given up
   */
  async importPasswords() {
    const passwords = Mosaic.passwords;
    const path = await this.pickFile(Ci.nsIFilePicker.modeOpen, t("passwords-import-picker"), {
      filter: [t("passwords-csv-filter"), "*.csv;*.tsv"],
    });
    if (!path || !(await passwords.ready({ ask: "save" }))) return null;
    try {
      return imported(await passwords.importCSV(path));
    } catch (error) {
      console.error("Mosaic Browser: importing passwords", error);
      return t("passwords-import-unreadable");
    }
  },

  /**
   * Every sign-in to a CSV file the user picks: asking for the primary
   * password every time, unlocked or not (and only it: not Windows), since
   * what's written isn't encrypted. What came of it.
   *
   * @returns {Promise<string|null>} a sentence; null if it was given up
   */
  async exportPasswords() {
    const asked = await this.askUntil(
      {
        title: t("passwords-export-title"),
        text: t("passwords-export-text"),
        fields: [{ id: "password", type: "password", label: t("passwords-primary-password") }],
        buttons: [
          { id: "export", label: t("passwords-export"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      "export",
      async ({ fields }) => {
        const password = String(fields.password ?? "");
        if (!password) return t("passwords-type-primary");
        if (!Vault.unlocked) await Vault.unlock(password);
        else if (!(await Vault.checkPassword(password))) return t("passwords-wrong-primary");
        return "";
      },
    );
    if (!asked) return null;
    const date = new Date().toISOString().slice(0, 10);
    const path = await this.pickFile(Ci.nsIFilePicker.modeSave, t("passwords-export-title"), {
      name: t("passwords-export-file-name", { date }),
      filter: [t("passwords-csv-filter"), "*.csv"],
    });
    if (!path) return null;
    let count;
    try {
      count = await Mosaic.passwords.exportCSV(path);
    } catch (error) {
      console.error("Mosaic Browser: exporting the passwords", error);
      return error instanceof VaultError
        ? error.message
        : t("passwords-export-failed", { file: PathUtils.filename(path) });
    }
    return t("passwords-exported", { count, file: PathUtils.filename(path) });
  },

  /**
   * Everything of the passwords cleared (Passwords.clearAll), once the user
   * has given the primary password (only it: not Windows) and typed that
   * they mean it. (A vault that can't be read has no password to check:
   * CLEAR alone.) What came of it.
   *
   * @returns {Promise<string|null>} a sentence; null if it was given up
   */
  async clearPasswords() {
    const readable = (await Mosaic.passwords.state()).status !== "unreadable";
    const cleared = await this.askUntil(
      {
        title: t("passwords-clear-title"),
        text: readable ? t("passwords-clear-text") : t("passwords-clear-text-unreadable"),
        fields: [
          ...(readable ? [{ id: "password", type: "password", label: t("passwords-primary-password") }] : []),
          { id: "confirm", label: t("passwords-clear-type") },
        ],
        buttons: [
          { id: "clear", label: t("passwords-clear-everything"), primary: true },
          { id: "cancel", label: t("passwords-cancel") },
        ],
      },
      "clear-passwords",
      async ({ fields }) => {
        const password = String(fields.password ?? "");
        if (readable && !password) return t("passwords-type-primary");
        // (The word, in the interface's language: CLEAR in English; case and
        // accents aside, as XOA for XÓA.)
        if (
          new Intl.Collator("und", { sensitivity: "base" }).compare(
            String(fields.confirm ?? "").trim(),
            t("passwords-clear-word"),
          ) !== 0
        )
          return t("passwords-clear-type-wrong");
        if (readable && !(await Vault.checkPassword(password))) return t("passwords-wrong-primary");
        await Mosaic.passwords.clearAll();
        return "";
      },
    );
    return cleared ? t("passwords-cleared") : null;
  },

  /**
   * A file the user picks (`mode`: nsIFilePicker's), or null.
   *
   * @param {number} mode Ci.nsIFilePicker.modeOpen, modeSave...
   * @param {string} title the picker's
   * @param {object} [options]
   * @param {string} [options.name=""] the file name it starts with
   * @param {string[]|null} [options.filter=null] [what the files are called,
   *   their patterns ("*.csv")]
   * @returns {Promise<string|null>} its path
   */
  pickFile(mode, title, { name = "", filter = null } = {}) {
    const picker = Cc["@mozilla.org/filepicker;1"].createInstance(Ci.nsIFilePicker);
    picker.init(this.window.browsingContext, title, mode);
    if (name) picker.defaultString = name;
    try {
      if (filter) picker.appendFilter(...filter);
      picker.appendFilters(Ci.nsIFilePicker.filterAll);
    } catch {}
    return new Promise((resolve) => {
      picker.open((result) => {
        if (result !== Ci.nsIFilePicker.returnOK && result !== Ci.nsIFilePicker.returnReplace) return resolve(null);
        // (A place it can't give as a file, a share's, say: as if none.)
        try {
          resolve(picker.file.path);
        } catch {
          resolve(null);
        }
        return undefined;
      });
    });
  },
};

/**
 * An address, as our question shows it: a line each.
 *
 * @param {object} record the address, by Firefox's autofill field names
 * @returns {string}
 */
function addressSummary(record) {
  const name =
    record.name || [record["given-name"], record["additional-name"], record["family-name"]].filter(Boolean).join(" ");
  const place = [record["address-level2"], record["address-level1"], record["postal-code"]].filter(Boolean).join(", ");
  return [name, record.organization, record["street-address"], place, record.country, record.tel, record.email]
    .filter(Boolean)
    .join("\n");
}

/**
 * A card, as it's shown: its last digits, its name, when it expires.
 *
 * @param {object} record the card, by Firefox's autofill field names
 * @returns {string}
 */
function cardSummary(record) {
  const last4 = String(record["cc-number"] ?? "")
    .replace(/\D/g, "")
    .slice(-4);
  const expires =
    record["cc-exp-month"] && record["cc-exp-year"]
      ? t("passwords-card-expires", {
          date: `${String(record["cc-exp-month"]).padStart(2, "0")}/${record["cc-exp-year"]}`,
        })
      : "";
  const lines = [t("passwords-keep-card-ending", { last4 }), record["cc-name"], expires].filter(Boolean);
  return `${lines.join("\n")}\n\n${t("passwords-keep-card-note")}`;
}

// Whether the primary password's weakness has been pointed out (once a
// session: maybeStrengthen).
const Passwords_nudged = { done: false };

/**
 * What's wrong with a new primary password typed twice (`password`,
 * `again`): not strong enough (Strength.sys.mjs), or not the same twice; or
 * nothing.
 *
 * @param {object} fields what was typed in our dialog, by field
 * @returns {Promise<string>} a sentence; "": nothing
 */
async function newPasswordProblem(fields) {
  const password = String(fields.password ?? "");
  const strength = await Strength.check(password);
  if (!strength.good) return t("passwords-new-weak", { said: strength.said });
  if (password !== String(fields.again ?? "")) return t("passwords-new-mismatch");
  return "";
}

/**
 * What came of an import or a restore, said.
 *
 * @param {object} counts how many sign-ins...
 * @param {number} counts.added
 * @param {number} counts.modified
 * @param {number} counts.same were there already
 * @param {number} counts.errors couldn't come
 * @param {number} [counts.addresses=0]
 * @param {number} [counts.cards=0]
 * @returns {string}
 */
function imported({ added, modified, same, errors, addresses = 0, cards = 0 }) {
  const parts = [];
  if (added) parts.push(t("passwords-imported-added", { count: added }));
  if (modified) parts.push(t("passwords-imported-updated", { count: modified }));
  if (same) parts.push(t("passwords-imported-same", { count: same }));
  if (errors) parts.push(t("passwords-imported-errors", { count: errors }));
  if (addresses) parts.push(t("passwords-imported-addresses", { count: addresses }));
  if (cards) parts.push(t("passwords-imported-cards", { count: cards }));
  return parts.length
    ? t("passwords-imported", { list: new Intl.ListFormat(undefined, { type: "unit", style: "long" }).format(parts) })
    : t("passwords-imported-none");
}
