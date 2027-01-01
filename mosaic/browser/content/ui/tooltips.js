// @ts-check
/**
 * @file
 * Hints for buttons and such, shared by our UI pages (the tab strip and
 * toolbar, pane bars, the snap picker). They replace Windows' plain tooltips
 * (`title` attributes) with our own, styled like the rest of the browser.
 *
 * An element with data-tip="…" (and optionally data-keys="Ctrl+K") gets a
 * hint when the pointer rests on it. The hint is drawn by the main process
 * in a view above everything, pages included (ui/tooltip.*), so it can hang
 * below a button over the page; this only says what and where.
 *
 * (A `title`, where these aren't, is one of ours as well: Firefox's tooltips
 * are taken by the window, window/tooltips.mjs. Theirs come when Firefox's
 * would, and have no keys.)
 */

const Tooltips = (() => {
  const DELAY = 500; // ms resting on something before its hint shows
  const WARM = 600; // ms after a hint goes in which the next one shows at once
  const MOVING = 100; // ms since the pointer last moved, within which it's still moving

  /** @type {TipsApi|null} */
  let api = null;
  /** @type {Element|null} */
  let current = null; // the element the pointer is on, if it has a hint
  /** @type {number|null} */
  let timer = null;
  let shown = false;
  let hiddenAt = -Infinity;
  let pressed = false; // clicked: no hint again until the pointer leaves
  let armed = false; // the pointer's moved over `current`: its hint's on its way
  let movedAt = -Infinity;
  // Its hint changed while showing (Reload → Stop, say), or it was hidden.
  const watch = new MutationObserver(() => shown && show());

  /**
   * The page's hints set to work, through `theApi`: from then on, anything with
   * `data-tip` shows its hint once the pointer has moved onto it and rested
   * there, until it leaves, something's pressed or scrolled, or the window
   * loses the keyboard. Once, as the page loads.
   *
   * @typedef {{ showTip: (text: string, keys: string, rect: { x: number, y:
   *   number, width: number, height: number }) => void, hideTip: () => void }}
   *   TipsApi
   * @param {TipsApi} theApi the page's window.shell, window.pane or the like
   */
  function setup(theApi) {
    api = theApi;
    document.addEventListener('mouseover', (e) => {
      const el = /** @type {Element} */ (e.target).closest?.('[data-tip]') ?? null;
      if (el !== current) enter(el);
    });
    document.addEventListener('mouseleave', () => enter(null));
    // (Out onto a page, or another of our views: no mouseleave comes, but a
    // mouseout to nothing here does.)
    document.addEventListener('mouseout', (e) => !e.relatedTarget && enter(null));
    // Something that comes under a pointer at rest (a button appearing
    // where it is, or moving there) gets a mouseover but no mousemove: its
    // hint waits until the pointer moves.
    document.addEventListener('mousemove', () => {
      movedAt = performance.now();
      if (current && !armed && !pressed) arm();
    });
    document.addEventListener(
      'mousedown',
      () => {
        pressed = true;
        hide();
      },
      true,
    );
    addEventListener('blur', () => enter(null));
    document.addEventListener('scroll', () => hide(), true);
  }

  /**
   * The pointer's on `el` now (an element with a hint), or on nothing that has
   * one (null): the last one's hint goes, and `el`'s is on its way if the
   * pointer moved onto it; if `el` came under a pointer at rest, not until it
   * moves.
   *
   * @param {Element|null} el
   */
  function enter(el) {
    clearTimeout(timer);
    watch.disconnect();
    current = el;
    pressed = false;
    armed = false;
    if (!el) return hide();
    watch.observe(el, { attributes: true, attributeFilter: ['data-tip', 'data-keys', 'hidden'] });
    // (The pointer moving onto it: on its way. Come under it at rest: once it moves.)
    if (performance.now() - movedAt < MOVING) arm();
    else hide();
    return undefined;
  }

  /**
   * The hint of the element the pointer's on is on its way: after a rest there,
   * or at once if a hint's showing or one went a moment ago.
   */
  function arm() {
    armed = true;
    const warm = shown || performance.now() - hiddenAt < WARM;
    if (shown) hide({ quietly: true });
    timer = setTimeout(show, warm ? 0 : DELAY);
  }

  /**
   * The hint of the element the pointer's on asked for from the browser, with
   * its keys and where the element is. None (and one showing goes) if the
   * element's gone, hidden or pressed, or has nothing to say.
   */
  function show() {
    const el = /** @type {HTMLElement|null} */ (current);
    if (!el?.isConnected || pressed || !el.dataset.tip) return hide();
    const r = el.getBoundingClientRect();
    if (!r.width) return hide(); // not on screen (hidden, say)
    shown = true;
    api.showTip(el.dataset.tip, el.dataset.keys ?? '', { x: r.x, y: r.y, width: r.width, height: r.height });
  }

  /**
   * `quietly`: about to show another one, so no need to tell the browser.
   *
   * @param {object} [options]
   * @param {boolean} [options.quietly=false]
   */
  function hide({ quietly = false } = {}) {
    clearTimeout(timer);
    if (!shown) return;
    shown = false;
    hiddenAt = performance.now();
    if (!quietly) api.hideTip();
  }

  return { setup };
})();
