// @ts-check
/**
 * @file
 * The site menu (how safe the connection is, what the site is allowed),
 * blocking an element on a page, and blocked pop-ups. (Part of a window's
 * Shell: shell.mjs.) What's
 * allowed is Firefox's (Sites.sys.mjs); pop-ups are blocked by Firefox, and
 * offered from the address bar here.
 */
import {
  Mosaic,
  isRect,
  webSite,
  shortUrl,
  isPage,
  BLOCKED_URL,
  ERROR_URL,
  CRASHED,
  isCertificateError,
  t,
  startX,
  endX,
} from "./common.mjs";

const { Sites, describe, originOf, KINDS, isAppKind, isBlockOnly } = ChromeUtils.importESModule(
  "chrome://mosaic/content/modules/Sites.sys.mjs",
);
const { ContextualIdentityService } = ChromeUtils.importESModule(
  "moz-src:///toolkit/components/contextualidentity/ContextualIdentityService.sys.mjs",
);
const { Shields } = ChromeUtils.importESModule("resource://mosaic/modules/Shields.sys.mjs");

/**
 * Which of a page's blocked pop-ups Firefox's list entry `popup` is.
 *
 * @param {BlockedPopup} popup
 * @returns {string}
 */
const popupKey = (popup) => `${popup.innerWindowId}:${popup.reportIndex}`;

/**
 * This part of a window's Shell: its methods, added to the Shell's own
 * (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * The tab an address bar is for: the window's (the tab in front) or a pane bar's.
   *
   * @param {UiView} view the strip's view, or a pane bar's
   * @returns {MosaicTab|null} null if it's neither's
   */
  tabForView(view) {
    if (view === this.shellView) return this.focusedTab();
    const paneId = this.paneIdForBar?.(view);
    const found = paneId && this.findPane(paneId);
    return found ? this.tabs.get(found.pane.active) : null;
  },

  /**
   * What a tab's site permissions and pop-ups are kept under: its sandbox's
   * (or a private window's), as Firefox's own prompts and pop-up blocker
   * keep them for it.
   *
   * @param {MosaicTab|null} tab
   * @returns {{ userContextId: number, privateBrowsingId: number }}
   */
  attrsOf(tab) {
    return { userContextId: tab?.gtab.userContextId || 0, privateBrowsingId: this.private ? 1 : 0 };
  },

  /**
   * The site button at the start of an address bar opens a menu about the
   * page: how safe its connection is, and what it's allowed.
   *
   * @param {UiView} view the view the address bar is in
   * @param {Rect} rect the
   *   button's, in that view
   */
  openSiteInfo(view, rect) {
    const tab = this.tabForView(view);
    if (!isRect(rect) || !tab) return;
    const origin = view.getBounds();
    const url = this.displayUrl(tab);
    const security = this.securityOfTab(tab);
    if (!security) return;
    const site = webSite(url);
    const attrs = this.attrsOf(tab);
    const doc = tab.gtab.linkedBrowser?.documentURI?.spec ?? "";
    // (A page stopped or failed, shown by ours in its place: why.)
    const failed = isPage(doc, BLOCKED_URL) || isPage(doc, ERROR_URL);
    // (Each: its message, its icon, and the message for the line under it.)
    const about =
      failed && tab.failedThreat
        ? ({
            http: ["menus-site-not-secure", "warning", "menus-site-http-more"],
            malware: ["menus-site-dangerous", "warning", "menus-site-malware-more"],
            phishing: ["menus-site-dangerous", "warning", "menus-site-phishing-more"],
            listed: ["menus-site-listed", "warning", "menus-site-listed-more"],
          }[tab.failedThreat] ?? ["menus-site-dangerous", "warning", "menus-site-dangerous-more"])
        : failed && tab.failedCode === CRASHED
          ? ["menus-site-crashed", "info", "menus-site-crashed-more"]
          : failed
            ? isCertificateError(tab.failedCode)
              ? ["menus-site-not-secure", "warning", "menus-site-cert-more"]
              : ["menus-site-failed", "info", "menus-site-failed-more"]
            : {
                secure: ["menus-site-secure", "lock", "menus-site-secure-more"],
                onion: ["menus-site-onion", "tor", "menus-site-onion-more"],
                insecure: ["menus-site-not-secure", "warning", "menus-site-insecure-more"],
                local: ["menus-site-local", "info", "menus-site-local-more"],
                file: ["menus-site-file", "info", "menus-site-file-more"],
                other: ["menus-site-other", "info", "menus-site-other-more"],
                unchecked: ["menus-site-unchecked", "info", "menus-site-unchecked-more"],
                dangerous: ["menus-site-dangerous", "warning", "menus-site-dangerous-more"],
              }[security];
    /** @type {MenuEntry[]} */
    const items = [
      { id: "about", label: t(about[0]), icon: about[1], disabled: true, strong: true },
      { id: "about-more", label: t(about[2]), icon: "", disabled: true },
    ];
    if (site) {
      const up = Sites.shieldsUp(site, attrs);
      const blocked = this.blockedOn?.(tab) ?? 0;
      const hidden = Shields.instance.sandboxBlocked(site, attrs.userContextId).length;
      items.push(
        "-",
        { id: "shields", label: t("menus-site-shields", { site }), icon: "shield", checked: up },
        {
          id: "shields-count",
          label: up ? t("menus-site-shields-count", { count: blocked }) : t("menus-site-shields-down"),
          icon: "",
          disabled: true,
        },
        ...(up ? [{ id: "block-element", label: t("menus-site-block-element"), icon: "block-element" }] : []),
        ...(hidden
          ? [{ id: "unblock-elements", label: t("menus-site-unblock-elements", { count: hidden }), icon: "reset" }]
          : []),
        "-",
        {
          id: "popups",
          label: t("menus-site-popups", { site }),
          icon: "popup",
          checked: Sites.popupsAllowed(site, attrs),
        },
      );
      // ("Don't ask again" in its "Leave site?", to undo.)
      if (Sites.leavesQuietly(site, attrs))
        items.push({ id: "leave-ask", label: t("menus-site-leave-ask", { site }), icon: "warning", checked: false });
      // (Extensions kept off it, a bank's or an email's: before any's added too.)
      items.push({
        id: "extensions-off",
        label: t("menus-site-extensions-off", { site }),
        icon: "puzzle",
        checked: Sites.extensionsOff(site),
      });
      // What it keeps: its cookies (how many; each on its page in Settings),
      // forgetting it once none of its tabs is open, and clearing it now.
      const cookies = Sites.cookiesOf(site, attrs).length;
      items.push(
        "-",
        {
          id: "cookies-count",
          label:
            Sites.cookiePolicy(site) === "block"
              ? t("menus-site-cookies-blocked")
              : t("menus-site-cookies", { count: cookies, site }),
          icon: "",
          disabled: true,
        },
        { id: "manage-cookies", label: t("menus-site-manage-cookies"), icon: "settings" },
        {
          id: "forget-on-close",
          label: t("menus-site-forget", { site }),
          icon: "trash",
          checked: Sites.forgets(site, attrs),
        },
        {
          id: "always-sandbox",
          label: t("menus-site-always-sandbox", { site }),
          icon: "sandbox",
          checked: Boolean(Sites.sandboxRule(site, attrs)),
        },
        { id: "clear-site-data", label: t("menus-site-clear-data", { site }), icon: "clear" },
      );
    }
    // What it's been allowed or refused, to change: a tick for allowed,
    // "Blocked" for not, and choosing one turns it round. (A link to another
    // app can't be refused for good, Firefox asking again whatever's kept:
    // not allowed, it asks first. Its asking to handle links can only be
    // refused: chosen, it may ask again.)
    const siteOrigin = originOf(url);
    const decided = siteOrigin ? Sites.of(siteOrigin, attrs) : {};
    const order = Object.keys(KINDS);
    const rank = (/** @type {string} */ kind) => (order.includes(kind) ? order.indexOf(kind) : order.length);
    const kinds = Object.keys(decided)
      .filter((kind) => describe(kind))
      .sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
    if (kinds.length) {
      items.push("-");
      for (const kind of kinds) {
        const { label, icon } = describe(kind);
        const allowed = decided[kind] === "allow";
        items.push({
          id: "permission",
          arg: kind,
          label,
          icon,
          checked: allowed,
          hint: allowed ? "" : t(isAppKind(kind) ? "menus-site-permission-asks" : "menus-site-permission-blocked"),
        });
      }
      items.push({ id: "permissions-reset", label: t("menus-site-permissions-reset"), icon: "reset" });
    }
    if (site) items.push("-", { id: "site-settings", label: t("menus-site-settings"), icon: "settings" });
    // (A Tor tab's: a new circuit, for a site that turned away the last one's exit.)
    if (Mosaic.tor.isTor(tab.gtab.userContextId))
      items.push("-", { id: "tor-circuit", label: t("menus-site-tor-circuit"), icon: "tor" });
    const point = { x: startX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 };
    this.openMenu({ kind: "site", site, origin: siteOrigin, tabId: tab.id, attrs }, { items }, point);
  },

  /**
   * What was chosen in the site menu (openSiteInfo), done for the site and tab
   * it was opened for: `type` is the item's id ('shields', 'popups',
   * 'permission', 'clear-site-data', 'tor-circuit'...).
   *
   * @param {string} type
   * @param {*} arg for 'permission': which (its kind, as Sites.sys.mjs names
   *   it)
   */
  runSiteAction(type, arg) {
    const { site, origin, tabId, attrs } = this.menu;
    this.closeMenu();
    if (type === "tor-circuit") return this.newTorCircuit(this.tabs.get(tabId));
    if (type === "permission" && origin && describe(arg)) {
      const allowed = Sites.decision(origin, arg, attrs) === "allow";
      Sites.set(origin, arg, isBlockOnly(arg) ? null : !allowed ? "allow" : isAppKind(arg) ? null : "block", attrs);
    }
    if (type === "permissions-reset" && origin) Sites.reset(origin, attrs);
    if (type === "popups" && site) Sites.allowPopups(site, !Sites.popupsAllowed(site, attrs), attrs);
    if (type === "leave-ask" && site) Sites.setLeavesQuietly(site, false, attrs);
    if (type === "shields" && site) this.setShieldsFor(site, !Sites.shieldsUp(site, attrs), attrs);
    if (type === "extensions-off" && site) this.setExtensionsOffFor(site, !Sites.extensionsOff(site));
    if (type === "block-element") this.blockElement(this.tabs.get(tabId));
    if (type === "unblock-elements" && site) this.unblockElements(site, attrs.userContextId);
    if ((type === "site-settings" || type === "manage-cookies") && site) this.openSettingsPage(`sites/${site}`);
    if (type === "forget-on-close" && site) Sites.setForgets(site, !Sites.forgets(site, attrs), attrs);
    if (type === "always-sandbox" && site)
      Sites.setSandboxRule(site, Sites.sandboxRule(site, attrs) ? null : "sandbox", attrs);
    if (type === "clear-site-data" && site)
      this.clearSiteData(site, attrs).catch((error) => console.error("Mosaic Browser: clearing a site's data", error));
    this.sendState();
  },

  /**
   * Everything `site` keeps cleared (cookies, storage, cache), once asked:
   * its pages load again, signed out.
   * Where it's asked (`attrs`, the tab's): from a private or Tor tab, in its
   * sandbox alone; from any other, everywhere but private and Tor tabs'
   * sandboxes. (Never both at once: from a Tor tab, the site's everyday
   * tabs reloading signed out with it would tie the Tor visit to them.)
   *
   * @param {string} site its host, without "www."
   * @param {{ userContextId: number, privateBrowsingId: number }|null}
   *   [attrs=null] as attrsOf gives them
   */
  async clearSiteData(site, attrs = null) {
    const answer = await this.ask(
      {
        title: t("prompts-clear-site-title", { site }),
        text: t("prompts-clear-site-text", { site }),
        buttons: [
          { id: "clear", label: t("prompts-clear-site-button"), primary: true },
          { id: "cancel", label: t("prompts-button-cancel") },
        ],
      },
      "clear-site-data",
    );
    if (answer?.choice !== "clear") return;
    const own = Number(attrs?.userContextId) || 0;
    const sandboxes = Mosaic.sandboxes;
    let ids;
    if (sandboxes.isPrivate(own)) ids = new Set([own]);
    else {
      ids = new Set([0, ...sandboxes.live.keys()]);
      try {
        for (const identity of ContextualIdentityService.getPublicIdentities()) ids.add(identity.userContextId);
      } catch {}
      for (const id of [...ids]) if (sandboxes.isPrivate(id)) ids.delete(id);
    }
    for (const userContextId of ids) await Sites.clearData(site, { userContextId, privateBrowsingId: 0 });
    Mosaic.forEachShell((shell) => {
      for (const tab of shell.tabs.values()) {
        if (!ids.has(tab.gtab.userContextId || 0)) continue;
        if (!shell.asleep(tab) && webSite(shell.urlOf(tab)) === site) tab.gtab.linkedBrowser?.reload();
      }
    });
  },

  /**
   * Extensions kept off a site, or let on it again (Sites.setExtensionsOff):
   * its pages, in every window, load again, so what extensions put in them
   * goes, or comes.
   *
   * @param {string} site
   * @param {boolean} off
   */
  setExtensionsOffFor(site, off) {
    Sites.setExtensionsOff(site, off);
    const base = (/** @type {string} */ s) => {
      try {
        return Services.eTLD.getBaseDomainFromHost(s);
      } catch {
        return s;
      }
    };
    const kept = base(site);
    Mosaic.forEachShell((shell) => {
      for (const tab of shell.tabs.values()) {
        const there = webSite(shell.urlOf(tab));
        if (there && !shell.asleep(tab) && base(there) === kept) tab.gtab.linkedBrowser?.reload();
      }
    });
  },

  /**
   * Shields up or down for a site: its pages load again to show it.
   *
   * @param {string} site
   * @param {boolean} up
   * @param {{ userContextId: number, privateBrowsingId: number }|null}
   *   [attrs=null] the tab's it's set from (attrsOf)
   */
  setShieldsFor(site, up, attrs = null) {
    Sites.setShields(site, up, attrs);
    // (From a private tab, for its sandbox alone: only its tabs.)
    const only = Mosaic.sandboxes.isPrivate(attrs?.userContextId) ? attrs.userContextId : 0;
    Mosaic.forEachShell((shell) => {
      for (const tab of shell.tabs.values()) {
        if (only && tab.gtab.userContextId !== only) continue;
        if (!shell.asleep(tab) && webSite(shell.urlOf(tab)) === site) tab.gtab.linkedBrowser?.reload();
      }
    });
  },

  /**
   * How many ads and trackers the shields stopped on the tab's page.
   *
   * @param {MosaicTab} tab
   * @returns {number}
   */
  blockedOn(tab) {
    return Shields.instance.blockedOn(tab.gtab);
  },

  /**
   * Whether an element can be blocked on the tab's page: a site's, with
   * shields up there.
   *
   * @param {MosaicTab|null} tab
   * @returns {boolean}
   */
  canBlockElement(tab) {
    const url = tab && !this.asleep(tab) ? this.urlOf(tab) : "";
    return /^https?:/i.test(url) && Shields.instance.upFor(url, tab.gtab.userContextId);
  },

  /**
   * The picker over the tab's page, to block an element on it
   * (MosaicShieldsChild): `frame`, the browsing context right-clicked in
   * (its frame in the page chosen to start with, if it's not the page
   * itself), `fromMenu`, the element right-clicked chosen to start with.
   *
   * @param {MosaicTab} tab
   * @param {object} [options]
   * @param {BrowsingContext|null} [options.frame=null]
   * @param {boolean} [options.fromMenu=false]
   */
  blockElement(tab, { frame = null, fromMenu = false } = {}) {
    if (!this.canBlockElement(tab)) return;
    const top = tab.gtab.linkedBrowser?.browsingContext;
    let child = frame;
    while (child?.parent && child.parent !== top) child = child.parent;
    try {
      /** @type {*} */ (top.currentWindowGlobal.getActor("MosaicShields")).startPicking({
        frameId: child && child !== top ? child.id : null,
        fromMenu: fromMenu && (!frame || frame === top),
      });
      this.focusPage();
    } catch (error) {
      console.error("Mosaic Browser: blocking an element", error);
    }
  },

  /**
   * An element blocked on `browser`'s page (`filter`: the user's filter
   * that hides it, MosaicShieldsParent): said so, and where to undo it.
   * (A private tab's: its sandbox's alone, till it ends; undone from the site menu.)
   *
   * @param {Element} browser the page's <browser>
   * @param {string} filter "site##selector"
   */
  elementBlocked(browser, filter) {
    const site = filter.slice(0, filter.indexOf("##"));
    const tab = this.tabOf(this.gBrowser.getTabForBrowser(browser));
    if (tab)
      this.showNotice?.(
        t(
          Mosaic.sandboxes.isPrivate(tab.gtab.userContextId)
            ? "prompts-element-hidden-private"
            : "prompts-element-hidden",
          { site },
        ),
      );
  },

  /**
   * What a private tab's sandbox blocked on `site` shown again: its tabs on
   * the site load again to show it.
   *
   * @param {string} site
   * @param {number} userContextId the private tab's sandbox
   */
  unblockElements(site, userContextId) {
    Shields.instance.unblockSandboxElements(site, userContextId);
    Mosaic.forEachShell((shell) => {
      for (const tab of shell.tabs.values()) {
        if (tab.gtab.userContextId === userContextId && !shell.asleep(tab) && webSite(shell.urlOf(tab)) === site)
          tab.gtab.linkedBrowser?.reload();
      }
    });
  },

  // ---- Pop-ups ----
  //
  // Firefox blocks a page's pop-ups (one per click goes through, as in
  // Chrome); the address bar shows how many it blocked on the page, and its
  // button offers them (Firefox's own bar saying so is off: prefs).

  /**
   * (Firefox keeps one that was let through on its list: here it's off it.
   * `tab.popupsLetThrough`: those, for the page
   * showing; onNavigated starts it again.)
   *
   * @param {MosaicTab} tab
   * @returns {{ length: number }} how many of the page's pop-ups are blocked
   *   still
   */
  blockedPopupsOf(tab) {
    try {
      const count = tab.gtab.linkedBrowser?.popupAndRedirectBlocker?.getBlockedPopupCount() ?? 0;
      return { length: Math.max(0, count - (tab.popupsLetThrough?.size ?? 0)) };
    } catch {
      return { length: 0 };
    }
  },

  /**
   * The blocked pop-ups button of an address bar (in `view`, at `rect` there):
   * a menu of the pop-ups Firefox blocked on its tab's page, to open one, or to
   * allow the site's from now on. Nothing if none is blocked still.
   *
   * @param {UiView} view the view the address bar is in
   * @param {Rect} rect
   */
  async openBlockedPopups(view, rect) {
    const tab = this.tabForView(view);
    const blocker = tab?.gtab.linkedBrowser?.popupAndRedirectBlocker;
    if (!isRect(rect) || !blocker) return;
    const popups = /** @type {BlockedPopup[]} */ (
      await blocker.getBlockedPopups().catch(/** @type {() => *[]} */ (() => []))
    ).filter((p) => !tab.popupsLetThrough?.has(popupKey(p)));
    if (!popups.length) return;
    const origin = view.getBounds();
    const site = webSite(this.urlOf(tab));
    /** @type {MenuEntry[]} */
    const items = popups.map(
      /** @returns {MenuEntry} */ (p, i) => ({
        id: "open",
        arg: String(i),
        label: p.popupWindowURISpec ? shortUrl(p.popupWindowURISpec) : t("menus-popups-unnamed"),
        isName: Boolean(p.popupWindowURISpec),
        icon: "popup",
      }),
    );
    if (site) items.push("-", { id: "allow", label: t("menus-popups-allow", { site }), icon: "check" });
    const point = { x: endX({ x: origin.x + rect.x, width: rect.width }), y: origin.y + rect.y + rect.height + 4 };
    this.openMenu({ kind: "popups", tabId: tab.id, site, popups }, { items }, point);
  },

  /**
   * What was chosen in the blocked pop-ups menu (openBlockedPopups): 'open',
   * the pop-up at `arg` in its list let through; 'allow', the site's pop-ups
   * allowed from now on, and all of these let through.
   *
   * @param {string} type
   * @param {*} arg for 'open': the pop-up's place in the list, a number or its
   *   digits
   */
  runPopupsAction(type, arg) {
    /** @type {{ tabId: string, site: string, popups: BlockedPopup[] }} */
    const { tabId, site, popups } = this.menu;
    this.closeMenu();
    const tab = this.tabs.get(tabId);
    const blocker = tab?.gtab.linkedBrowser?.popupAndRedirectBlocker;
    if (!blocker) return;
    const letThrough = (/** @type {BlockedPopup} */ popup) => (tab.popupsLetThrough ??= new Set()).add(popupKey(popup));
    if (type === "open") {
      const popup = popups[Number(arg)];
      if (popup) {
        blocker.unblockPopup(popup.browsingContext, popup.innerWindowId, popup.reportIndex);
        letThrough(popup);
      }
    } else if (type === "allow" && site) {
      Sites.allowPopups(site, true, this.attrsOf(tab));
      blocker.unblockAllPopups?.();
      popups.forEach(letThrough);
    }
    this.sendStateSoon();
  },
};
