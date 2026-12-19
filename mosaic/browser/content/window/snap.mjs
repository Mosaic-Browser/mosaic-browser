// @ts-check
/**
 * @file
 * Snap layouts: the picker, and filling the new spaces from the other tabs
 * (Part of a window's Shell: shell.mjs.)
 */
import {
  Layout,
  SNAP_LAYOUTS,
  zoneCount,
  NEW_TAB_URL,
  FRAME,
  SNAP_PREVIEW,
  SNAP_PREVIEW_GAP,
  SNAP_ANCHOR_COMMANDS,
  SNAP_HIDE_ANIMATION,
  isRect,
  insetRect,
  t,
  rtl,
} from "./common.mjs";

/**
 * This part of a window's Shell: its methods, added to the Shell's own
 * (shell.mjs).
 *
 * @satisfies {ThisType<MosaicShell>}
 */
export const part = {
  /**
   * Resting on the toolbar's split button opens a grid of ready-made layouts
   * (like Windows' Snap Layouts). Only for a tab that isn't split.
   *
   * @param {{ command: string, rect: Rect, keyboard?: boolean }[]} anchors the
   *   split buttons it opens from (keyboard: opened from the keyboard)
   */
  openSnapPicker(anchors) {
    const group = this.activeGroup();
    if (!group || group.layout.isSplit || this.paletteOpen || this.snap) return;
    const valid = (Array.isArray(anchors) ? anchors : [])
      .filter((a) => SNAP_ANCHOR_COMMANDS.has(a?.command) && isRect(a.rect))
      .map(
        /** @returns {SnapAnchor} */ (a) => ({
          command: a.command,
          rect: { x: a.rect.x, y: a.rect.y, width: a.rect.width, height: a.rect.height },
        }),
      );
    if (valid.length === 0) return;
    // (Opened from the keyboard, it takes the keyboard; opened by resting the
    // pointer on the button, it leaves it where it is, the address bar say.
    // Either way, it goes back there after.)
    const keyboard = anchors.some((a) => a?.keyboard === true);
    this.hidePreview();
    this.hideTip();
    this.snap = {
      mode: /** @type {const} */ ("picker"),
      back: this.document.activeElement,
      backTarget: this.focusTarget,
    };
    this.showSnapView({ focus: keyboard });
    this.snapView.webContents.send("snap:picker", {
      anchors: valid,
      focus: keyboard,
      layouts: SNAP_LAYOUTS.map(
        /** @returns {SnapChoice} */ (l) => ({ id: l.id, title: l.title, zones: this.previewZones(l.tree) }),
      ),
    });
  },

  /**
   * The zones of a ready-made layout (`tree`, as snap-layouts.sys.mjs has it),
   * as the picker draws them in miniature: a rect each, in the zones' order.
   *
   * @param {Template} tree
   * @returns {Rect[]}
   */
  previewZones(tree) {
    // (Each zone's number in place of a tab's id.)
    const { layout } = Layout.fromTemplate(tree, /** @type {(zone: number) => *} */ ((zone) => zone), 0);
    return layout
      .compute(SNAP_PREVIEW, SNAP_PREVIEW_GAP, null, rtl())
      .panes.sort((/** @type {*} */ a, /** @type {*} */ b) => a.tabId - b.tabId)
      .map((p) => p.rect);
  },

  /**
   * The snap view shown, over the whole window; with the keyboard, unless
   * `focus` is false.
   *
   * @param {object} [options]
   * @param {boolean} [options.focus=true]
   */
  showSnapView({ focus = true } = {}) {
    this.window.clearTimeout(this.snapHideTimer);
    this.snapView.setBounds({ x: 0, y: 0, width: this.window.innerWidth, height: this.window.innerHeight });
    this.snapView.setVisible(true);
    if (focus) this.giveFocus(this.snapView);
  },

  /**
   * The picker, or the offer of tabs for the new spaces, put away (its view
   * hidden once it's faded out). Nothing if neither is open. `refocus`: the
   * keyboard back where it was before the picker, if the picker has it; to the
   * page, after the offer.
   *
   * @param {object} [options]
   * @param {boolean} [options.refocus=true]
   * @returns {*} nothing callers use
   */
  closeSnap({ refocus = true } = {}) {
    const snap = this.snap;
    if (!snap) return;
    this.snap = null;
    this.snapView.webContents.send("snap:close");
    this.window.clearTimeout(this.snapHideTimer);
    this.snapHideTimer = this.window.setTimeout(
      () => !this.snap && this.snapView.setVisible(false),
      SNAP_HIDE_ANIMATION,
    );
    if (!refocus) return;
    if (snap.mode !== "picker") return this.focusPage();
    // (The picker: the keyboard back where it was, if the picker has it.)
    if (this.document.activeElement !== this.snapView.frame) return;
    const { back } = snap;
    if (
      back?.isConnected &&
      back.localName === "iframe" &&
      back !== this.snapView.frame &&
      !back.hasAttribute("data-out")
    ) {
      this.focusTarget = snap.backTarget ?? null;
      back.focus();
      back.contentWindow?.focus();
    } else {
      this.focusPage();
    }
  },

  /**
   * The current tab goes into the chosen zone and every other zone gets a
   * new tab. Then the other open tabs are offered for those spaces.
   *
   * @param {string} layoutId one of SNAP_LAYOUTS'
   * @param {number} zone the zone for the current tab, from 0
   * @returns {*} nothing callers use
   */
  applySnapLayout(layoutId, zone) {
    const template = SNAP_LAYOUTS.find((l) => l.id === layoutId);
    const group = this.activeGroup();
    if (!template || !group || group.layout.isSplit || !(zone >= 0 && zone < zoneCount(template.tree))) {
      return this.closeSnap();
    }
    const current = /** @type {Pane} */ (group.layout.root).active;
    /** @type {number[]} */
    const freshZones = [];
    const { layout, zones } = Layout.fromTemplate(
      template.tree,
      (z) => {
        if (z === zone) return current;
        freshZones.push(z);
        return this.openTab(NEW_TAB_URL, { place: () => {} }).id;
      },
      zone,
    );
    group.layout = layout;
    this.applyLayout();
    this.focusPage();
    this.snap = {
      mode: /** @type {const} */ ("assist"),
      groupId: group.id,
      paneIds: freshZones.map((z) => zones[z].id),
    };
    this.sendAssist();
    return undefined;
  },

  /**
   * Like Windows' Snap Assist: each new, still-empty space shows the other
   * open tabs to pick from. Split groups can't be moved into a pane.
   *
   * @returns {Promise<*>} nothing callers use
   */
  async sendAssist() {
    const snap = this.snap;
    const group = this.activeGroup();
    if (snap?.mode !== "assist" || group?.id !== snap.groupId) return this.closeSnap();
    const zones = this.geometry.panes
      .filter((p) => snap.paneIds.includes(p.id))
      .map(/** @returns {SnapZone} */ (p) => ({ paneId: p.id, rect: insetRect(p.rect, FRAME) }));
    const sources = this.stripGroups().filter((g) => g !== group && !g.layout.isSplit);
    if (zones.length === 0 || sources.length === 0) return this.closeSnap();
    const candidates = await Promise.all(
      sources.map(
        /** @returns {Promise<SnapCandidate>} */ async (g) => {
          const tab = this.tabs.get(/** @type {Pane} */ (g.layout.root).active);
          return {
            groupId: g.id,
            title: this.titleOf(tab) || this.displayUrl(tab) || t("prompts-new-tab-title"),
            url: this.displayUrl(tab),
            favicon: this.faviconOf(tab),
            thumbnail: await this.thumbnail(tab),
          };
        },
      ),
    );
    if (this.snap !== snap) return undefined;
    this.snapView.webContents.send("snap:assist", { zones, candidates });
    this.giveFocus(this.snapView);
    return undefined;
  },

  /**
   * Move a tab from the strip into one of the new spaces, replacing the new
   * tab that was holding it (which closes).
   *
   * @param {string} paneId the new space
   * @param {string} groupId the tab's entry in the strip
   */
  assistChoose(paneId, groupId) {
    const snap = this.snap;
    const group = this.activeGroup();
    if (snap?.mode !== "assist" || group?.id !== snap.groupId || !snap.paneIds.includes(paneId)) return;
    const pane = group.layout.pane(paneId);
    const source = this.stripGroups().find((g) => g.id === groupId && g !== group && !g.layout.isSplit);
    if (!pane || !source) return;
    const tabId = /** @type {Pane} */ (source.layout.root).active;
    const placeholder = this.tabs.get(pane.active);
    this.removeGroup(source);
    pane.tabs = [tabId];
    pane.active = tabId;
    snap.paneIds = snap.paneIds.filter((id) => id !== paneId);
    if (placeholder) {
      // (It's in no entry now: closing it changes nothing in the strip.)
      this.gBrowser.removeTab(placeholder.gtab, { animate: false, skipPermitUnload: true });
    }
    this.applyLayout();
    this.sendAssist();
  },

  /**
   * A new space left as it is, with its new tab (`paneId`): no tabs are offered
   * for it any more.
   *
   * @param {string} paneId
   */
  assistKeep(paneId) {
    if (this.snap?.mode !== "assist") return;
    this.snap.paneIds = this.snap.paneIds.filter((id) => id !== paneId);
    this.sendAssist();
  },

  /**
   * A message from the snap view (ui/snap.js), while it's open: 'close';
   * 'anchor' (a split button of the picker's: that command run); 'apply' (a
   * layout's zone chosen); 'choose' (a tab for a new space); 'keep' (a new
   * space left as it is).
   *
   * @param {string} type
   * @param {*} arg what comes with it: a command's id, { layoutId, zone }, {
   *   paneId, groupId }, or a pane's id
   * @returns {*} nothing callers use
   */
  handleSnapMessage(type, arg) {
    if (!this.snap) return undefined;
    switch (type) {
      case "close":
        return this.closeSnap();
      case "anchor":
        if (!SNAP_ANCHOR_COMMANDS.has(arg)) return undefined;
        this.closeSnap({ refocus: false });
        return this.runCommand(arg);
      case "apply":
        return this.snap?.mode === "picker" && this.applySnapLayout(String(arg?.layoutId), Number(arg?.zone));
      case "choose":
        return this.assistChoose(String(arg?.paneId), String(arg?.groupId));
      case "keep":
        return this.assistKeep(String(arg));
    }
    return undefined;
  },
};
