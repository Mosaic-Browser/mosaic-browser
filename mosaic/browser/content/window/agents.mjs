// @ts-check
/**
 * @file
 * AI agents in a window (part of a window's Shell: shell.mjs; what they are
 * and do is Agents.sys.mjs's): a button in the tab strip, left of gaming
 * mode's, there while one's using the browser or did lately, and while
 * they're paused; its menu, with what they did, pausing them, and their
 * settings. The tab one's using has a mark on it (shell/state.mjs: agent).
 */
import { Mosaic, isRect, endX, withKeyLabels, t } from "./common.mjs";

const DEEDS_SHOWN = 8; // of what they did last
/** What each kind of thing done is, in words (agents/uses.sys.mjs: Deed). */
const DID = {
  read: "shell-agents-did-read",
  act: "shell-agents-did-act",
  open: "shell-agents-did-open",
  tabs: "shell-agents-did-tabs",
  script: "shell-agents-did-script",
  browser: "shell-agents-did-browser",
};
/** @type {Record<string, string>} */
const DID_ICONS = {
  read: "file",
  act: "rename",
  open: "globe",
  tabs: "window",
  script: "inspect",
  browser: "settings",
};

/**
 * The Shell's part for AI agents.
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /** Told as agents start on something, are done with it, or are paused. */
  startAgents() {
    if (this.popup) return;
    this.stopAgentsListen = Mosaic.agents.onChange(() => this.agentsChanged());
  },

  /** No more told (the window's closing). */
  stopAgents() {
    this.stopAgentsListen?.();
    this.stopAgentsListen = null;
  },

  /**
   * The agents' button's state, for the strip: null while it isn't there
   * (none's done anything lately; or in a private window, which they can't use).
   *
   * @returns {{ busy: boolean, paused: boolean }|null}
   */
  agentsState() {
    if (this.popup || this.private) return null;
    const now = Mosaic.agents.activity();
    return now && { busy: now.busy, paused: now.paused };
  },

  /** What they're doing changed: the strip drawn again (its button, the mark on a tab), and its menu if it's open. */
  agentsChanged() {
    const used = [...this.tabs.values()].filter((tab) => Mosaic.agents.using(tab)).map((tab) => tab.id);
    const key = JSON.stringify([this.agentsState(), used]);
    if (key !== this.agentsKey) {
      this.agentsKey = key;
      this.sendState();
    }
    if (this.menu?.kind === "agents") this.menuView.webContents.send("menu:update", withKeyLabels(this.agentsModel()));
  },

  /**
   * The agents' button's menu, under it.
   *
   * @param {UiView} view the strip's view
   * @param {Rect} rect the button's, in it
   */
  openAgentsMenu(view, rect) {
    if (!isRect(rect) || !this.agentsState()) return;
    const origin = view.getBounds();
    this.openMenu({ kind: "agents" }, this.agentsModel(), {
      x: endX({ x: origin.x + rect.x, width: rect.width }),
      y: origin.y + rect.y + rect.height + 4,
    });
  },

  /**
   * The agents' button's menu's items: how things are, what was done last
   * (which agent, and on which site), pausing or not, and their settings.
   *
   * @returns {{ items: MenuEntry[] }}
   */
  agentsModel() {
    const now = Mosaic.agents.activity() ?? { busy: false, paused: Mosaic.agents.state().paused, deeds: [] };
    const status = now.paused ? "shell-agents-paused" : now.busy ? "shell-agents-working" : "shell-agents-idle";
    const deeds = now.deeds.slice(0, DEEDS_SHOWN).map(
      /** @returns {MenuEntry} */ (deed, i) => ({
        id: `deed-${i}`,
        label: t(DID[deed.did]),
        // (Each in its own direction, whichever the menu's is.)
        hint: [deed.agent, deed.site]
          .filter(Boolean)
          .map((name) => `\u2068${name}\u2069`)
          .join(" · "),
        icon: DID_ICONS[deed.did],
        disabled: true,
      }),
    );
    return {
      items: [
        { id: "status", label: t(status), icon: "agent", strong: true, disabled: true },
        ...(deeds.length ? /** @type {MenuEntry[]} */ (["-", ...deeds]) : []),
        "-",
        now.paused
          ? { id: "resume", label: t("shell-agents-resume"), icon: "play" }
          : { id: "pause", label: t("shell-agents-pause"), icon: "pause" },
        { id: "settings", label: t("shell-agents-settings"), icon: "settings" },
      ],
    };
  },

  /**
   * What was chosen in the agents' button's menu: 'pause', 'resume' or
   * 'settings'.
   *
   * @param {string} type
   * @returns {*} nothing callers use
   */
  runAgentsAction(type) {
    this.closeMenu();
    if (type === "pause" || type === "resume") return Mosaic.agents.set("paused", type === "pause");
    if (type === "settings") return this.openSettingsPage("agents");
    return undefined;
  },
};
