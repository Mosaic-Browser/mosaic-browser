// @ts-check
/**
 * @file
 * Tabs arriving in a row of tabs and leaving it: the window's tab strip
 * (ui/shell.js) and a pane's bar (ui/pane.js) alike.
 */
/**
 * How a tab comes into a row of tabs and goes from it: `enter` and `exit`, the
 * animations themselves in the page's CSS.
 */
const TabMotion = {
  /**
   * A tab appearing grows in (`entering`, in the page's CSS).
   *
   * @param {HTMLElement} el the tab's element, in its row
   */
  enter(el) {
    el.classList.add('entering');
    TabMotion.onEnd(el, () => el.classList.remove('entering'));
  },

  /**
   * A closing tab stays in the row until its animation ends. With tabs to
   * its right it shrinks away and they close the gap; as the last tab it
   * slides off to the left. Either way it fades out.
   *
   * @param {HTMLElement} el the tab's element; removed from the page once it's
   *   gone
   */
  exit(el) {
    let next = el.nextElementSibling;
    while (next?.classList.contains('leaving')) next = next.nextElementSibling;
    el.style.setProperty('--from-width', `${el.getBoundingClientRect().width}px`);
    el.classList.remove('entering');
    el.classList.add('leaving', next ? 'leaving-shrink' : 'leaving-slide');
    TabMotion.onEnd(el, () => el.remove());
    setTimeout(() => el.remove(), 600); // in case the animation never runs
  },

  /**
   * `callback` once the tab's own animation ends (not one inside it, like
   * the spinner's).
   *
   * @param {HTMLElement} el
   * @param {() => void} callback called once
   */
  onEnd(el, callback) {
    /**
     * An animation ended: if it's the tab's own, `callback` is called, once.
     *
     * @param {AnimationEvent} e
     */
    const handler = (e) => {
      if (e.target !== el) return;
      el.removeEventListener('animationend', handler);
      callback();
    };
    el.addEventListener('animationend', handler);
  },
};
