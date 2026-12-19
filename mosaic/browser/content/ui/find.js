// @ts-check
/**
 * @file
 * The find bar: what's typed is searched for in the page as it's typed (the
 * browser does the searching and says how it went: onResult). Enter goes to
 * the next match, Shift+Enter to the one before; Esc closes it.
 */

Tooltips.setup(findBar);
const bar = document.getElementById('bar');
const text = /** @type {HTMLInputElement} */ (document.getElementById('text'));
const count = document.getElementById('count');
const highlight = /** @type {HTMLInputElement} */ (document.getElementById('highlight'));

// Opened (or opened again): it slides down from under the toolbar. `initial`
// is the last search, if there's nothing here yet; all of it selected, ready
// to type over. `highlighted`: whether every match is highlighted.
findBar.onOpen((initial, highlighted) => {
  document.body.classList.add('open');
  highlight.checked = highlighted;
  if (!text.value && initial) text.value = initial;
  text.focus();
  text.select();
  if (text.value) search(true, false);
  else show(null);
});

/**
 * `again`: on to the next (or previous) match of the same text, rather than
 * starting over.
 *
 * @param {boolean} forward false: the match before
 * @param {boolean} again
 */
function search(forward, again) {
  findBar.search(text.value, forward, again);
  if (!text.value) show(null);
}

/**
 * How the search went: { active, matches (-1: more than `limit`), limit },
 * or null (nothing to search for: nothing typed).
 *
 * @param {{ active: number, matches: number, limit: number }|null} result
 */
function show(result) {
  if (!text.value) result = null;
  const none = Boolean(result) && result.matches === 0;
  count.textContent = !result
    ? ''
    : none
      ? t('shell-find-none')
      : result.matches < 0
        ? t('shell-find-count-limit', { active: result.active, limit: result.limit })
        : t('shell-find-count', { active: result.active, matches: result.matches });
  bar.classList.toggle('none', none);
}
findBar.onResult(show);
findBar.onClose(() => document.body.classList.remove('open'));
findBar.onStep((forward) => search(forward, true)); // F3, Ctrl+G from elsewhere

text.addEventListener('input', () => search(true, false));
text.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    search(!e.shiftKey, true);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    findBar.close();
  }
});
bar.addEventListener('submit', (e) => e.preventDefault());

// The buttons (and the checkbox) don't take the keyboard from the text.
for (const button of bar.querySelectorAll('button, .check'))
  button.addEventListener('mousedown', (e) => e.preventDefault());
highlight.addEventListener('change', () => findBar.highlight(highlight.checked));
document.getElementById('previous').addEventListener('click', () => search(false, true));
document.getElementById('next').addEventListener('click', () => search(true, true));
// Every match in the page, listed (window/find-all.mjs).
document.getElementById('list').addEventListener('click', () => findBar.list());
document.getElementById('close').addEventListener('click', () => findBar.close());
