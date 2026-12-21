// @ts-check
/**
 * @file
 * Resting on a tab shows its preview card (drawn by the browser in a view of
 * its own, since it overlaps the page). Once a card is up, moving to another
 * tab switches it straight away, as does coming back to the row just after
 * leaving it. Not while a tab is pressed or dragged (ui/tab-drag.js): a
 * press takes the card away at once, so the copy of a dragged tab is all
 * that shows. For the window's tab strip (ui/shell.js) and a pane's bar
 * (ui/pane.js): `api` is their window.shell or window.pane.
 */
/**
 * What decides when a tab's preview card shows and goes, for a row of tabs:
 * `setup`.
 */
const TabPreviews = {
  /**
   * A row of tabs' preview cards set to work, through `api`: the row says when
   * the pointer comes onto a tab and leaves it, and when the card's to go at
   * once; this asks the browser for the card after a rest, straight away when
   * one's up or just went, and never while a tab's pressed or dragged. Once, as
   * the page loads.
   *
   * @param {ViewBridge} api the page's window.shell or window.pane (showPreview,
   *   hidePreview, onPreviewCancel)
   * @returns {{ enter: (id: string, el: HTMLElement) => void, leave: () =>
   *   void, hideNow: (options?: { instant?: boolean }) => void }} `enter`: the
   *   pointer came onto tab `id`; `leave`: it left; `hideNow`: the card goes now
   *   (`instant`: not faded out)
   */
  setup(api) {
    const DELAY = 500; // ms resting on a tab before its card appears
    const LINGER = 120; // ms after leaving a tab before the card goes
    const RETURN = 400; // ms after a card went in which a new one appears at once
    /** @type {number|null} */
    let timer = null;
    /** @type {number|null} */
    let hideTimer = null;
    let shown = false;
    let hiddenAt = 0;

    /**
     * Where the tab takes the pointer: itself, and the gap below it its
     * ::after reaches into (the strip's, shell.css), as far as its row goes.
     * The card hangs below that, so it never covers what's still the tab.
     *
     * @param {HTMLElement} el the tab's
     * @returns {{ x: number, y: number, width: number, height: number }}
     */
    const reachOf = (el) => {
      const r = el.getBoundingClientRect();
      const after = getComputedStyle(el, '::after');
      const below = after.content !== 'none' && after.position === 'absolute' ? parseFloat(after.height) || 0 : 0;
      const row = el.parentElement?.getBoundingClientRect().bottom ?? r.bottom;
      const bottom = Math.max(r.bottom, Math.min(r.bottom + below, row));
      return { x: r.left, y: r.top, width: r.width, height: bottom - r.top };
    };

    /**
     * The card goes now: a press or a drag (instantly), a menu.
     *
     * @param {object} [options]
     * @param {boolean} [options.instant=false] gone at once, not faded out
     */
    const hideNow = ({ instant = false } = {}) => {
      clearTimeout(timer);
      clearTimeout(hideTimer);
      if (!shown) return;
      shown = false;
      hiddenAt = performance.now();
      api.hidePreview(instant);
    };

    // The browser hid the card itself (a menu opened, the window is moving,
    // it lost the focus...): forget it was up, so resting on a tab waits the
    // usual delay again, and drop any card about to be asked for.
    api.onPreviewCancel(() => {
      clearTimeout(timer);
      clearTimeout(hideTimer);
      shown = false;
      hiddenAt = 0;
    });

    return {
      /**
       * The pointer came onto tab `id` (its element `el`).
       *
       * @param {string} id
       * @param {HTMLElement} el
       */
      enter(id, el) {
        if (TabDrag.busy()) return;
        clearTimeout(hideTimer);
        clearTimeout(timer);
        const instant = shown || performance.now() - hiddenAt < RETURN;
        timer = setTimeout(
          () => {
            if (!el.isConnected || el.classList.contains('leaving')) return;
            shown = true;
            api.showPreview(id, reachOf(el));
          },
          instant ? 0 : DELAY,
        );
      },
      /** It left (the card goes in a moment, unless it's onto another tab). */
      leave() {
        clearTimeout(timer);
        clearTimeout(hideTimer);
        hideTimer = setTimeout(() => hideNow(), LINGER);
      },
      // At once: a press or a drag (instantly), a menu.
      hideNow,
    };
  },
};
