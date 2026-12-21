// @ts-check
/**
 * @file
 * A row of tabs that scrolls sideways when it has more than fit: the mouse
 * wheel scrolls it, smoothly; a tab's brought into view; a tab dragged near
 * an end scrolls it on to the tabs beyond; and an end fades only while
 * there are tabs beyond it (--fade-left, --fade-right: bar.css). Shared by
 * the tab strip (shell.js) and the pane bars (pane.js).
 */
const TabScroll = {
  /**
   * Makes `list` such a row.
   *
   * @param {object} options
   * @param {HTMLElement} options.list the row: the element that scrolls
   * @param {() => boolean} [options.scrolls] whether it scrolls now (a pane's
   *   bar: while that's chosen, or its tabs are crowded); without it,
   *   whenever it has more tabs than fit
   * @param {() => void} [options.onScroll] called as it scrolls, its fades set
   * @returns {{ reveal: (el: HTMLElement|null|undefined) => void, edge: (x:
   *   number, y: number) => void, fades: () => void }} `reveal`: tab element
   *   `el` brought into view; `edge`: a tab dragged to (x, y) in the page
   *   scrolls the row if that's near an end of it; `fades`: its ends faded
   *   or not, for where it is now (after its tabs or its width change)
   */
  setup({ list, scrolls, onScroll }) {
    const EDGE = 32; // px from an end of the row where dragging scrolls it
    const FADE = 24; // px of an end that fades; a tab brought into view stays clear of it
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    /** @type {number|null} */
    let target = null; // where it's scrolling to (a `pos` value); null while it's still
    let frame = 0;

    // How far the row's scrolled, from its left end (0) to its right (max),
    // in either direction: right to left, its scrollLeft runs from 0 at the
    // right end down to -max at the left.
    /**
     * Whether the interface runs right to left.
     *
     * @returns {boolean}
     */
    const rtl = () => document.dir === 'rtl';
    /**
     * How far the row can scroll: 0 when its tabs all fit.
     *
     * @returns {number} px
     */
    const max = () => Math.max(0, list.scrollWidth - list.clientWidth);
    /**
     * How far it's scrolled, from its left end (0) to its right (`max()`),
     * whichever way the interface runs.
     *
     * @returns {number} px
     */
    const pos = () => (rtl() ? list.scrollLeft + max() : list.scrollLeft);
    /**
     * The row scrolled to `p` (a `pos` value), at once.
     *
     * @param {number} p px from the row's left end
     */
    const setPos = (p) => {
      list.scrollLeft = rtl() ? p - max() : p;
    };
    /**
     * Whether the row scrolls now.
     *
     * @returns {boolean}
     */
    const on = () => (scrolls ? scrolls() : max() > 0);

    /**
     * One frame of the row scrolling to where `to` sent it: a quarter of
     * what's left each time, until it's there or can go no further.
     */
    const step = () => {
      const before = pos();
      const diff = target - before;
      setPos(Math.abs(diff) < 2 ? target : before + diff * 0.25);
      if (Math.abs(diff) < 2 || pos() === before) {
        target = null;
        frame = 0;
        return;
      }
      frame = requestAnimationFrame(step);
    };

    /**
     * Scrolled smoothly towards `p` (a `pos` value).
     *
     * @param {number} p px; kept between 0 and `max()`
     */
    const to = (p) => {
      target = Math.max(0, Math.min(max(), p));
      if (reduceMotion.matches) {
        setPos(target);
        target = null;
        return;
      }
      if (!frame) frame = requestAnimationFrame(step);
    };

    /**
     * Tab element `el` brought into view, clear of the fade at the row's
     * ends: scrolled just far enough.
     *
     * @param {HTMLElement|null|undefined} el nothing happens without one, or
     *   while the row doesn't scroll
     */
    const reveal = (el) => {
      if (!el || !on()) return;
      const at = el.getBoundingClientRect().left - list.getBoundingClientRect().left - list.clientLeft + pos(); // from the row's left end
      const left = at - FADE;
      const right = at + el.offsetWidth + FADE - list.clientWidth;
      const current = target ?? pos();
      if (left < current) to(left);
      else if (right > current) to(right);
    };

    /** An end faded only while there are tabs beyond it. */
    const fades = () => {
      const scrolling = on();
      list.style.setProperty('--fade-left', scrolling && pos() > 1 ? `${FADE}px` : '0px');
      list.style.setProperty('--fade-right', scrolling && pos() < max() - 1 ? `${FADE}px` : '0px');
    };

    /**
     * A tab dragged near an end of the row scrolls it to the tabs beyond.
     *
     * @param {number} x the pointer, in the page, px
     * @param {number} y
     */
    const edge = (x, y) => {
      if (!on()) return;
      const r = list.getBoundingClientRect();
      if (y < r.top || y >= r.bottom) return;
      const current = target ?? pos();
      if (x < r.left + EDGE) to(current - 16);
      else if (x > r.right - EDGE) to(current + 16);
    };

    // The mouse wheel scrolls the row sideways (not where something in it
    // took the wheel for itself: a tab's sound icon, whose wheel turns its
    // volume).
    list.addEventListener(
      'wheel',
      (e) => {
        if (e.defaultPrevented || !on() || max() <= 0) return;
        const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        if (!delta) return;
        e.preventDefault();
        // (Down: on towards the last tabs, leftwards in a right-to-left row.)
        const pixels =
          (e.deltaMode === WheelEvent.DOM_DELTA_LINE ? delta * 40 : delta) * (rtl() && delta === e.deltaY ? -1 : 1);
        to((target ?? pos()) + pixels);
      },
      { passive: false },
    );
    list.addEventListener(
      'scroll',
      () => {
        fades();
        onScroll?.();
      },
      { passive: true },
    );

    return { reveal, edge, fades };
  },
};
