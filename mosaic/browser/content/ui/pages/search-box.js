// @ts-check
/**
 * @file
 * A page's search box that takes what's typed anywhere on the page: a
 * letter typed with nothing to type in goes into the box, which keeps the
 * keyboard from then on; Esc there empties it. The box hears 'input' either
 * way, as if it had been typed in. Shared by the downloads and history
 * pages.
 */
const SearchBox = {
  /**
   * Makes `search` such a box.
   *
   * @param {HTMLInputElement} search
   * @param {object} [options]
   * @param {string} [options.pressed='button'] what Space is left to while
   *   it has the keyboard (a selector): it presses a button, and scrolls
   *   past a link
   */
  typeAnywhere(search, { pressed = 'button' } = {}) {
    document.addEventListener('keydown', (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.key.length !== 1) return;
      const at = document.activeElement;
      if (at === search || at?.matches?.('input, textarea, [contenteditable]')) return;
      if (e.key === ' ' && at?.matches?.(pressed)) return;
      e.preventDefault();
      search.focus();
      search.setRangeText(e.key, search.value.length, search.value.length, 'end');
      search.dispatchEvent(new Event('input'));
    });
    search.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || !search.value) return;
      e.preventDefault();
      search.value = '';
      search.dispatchEvent(new Event('input'));
    });
  },
};
