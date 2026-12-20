// @ts-check
/**
 * @file
 * The settings page: a setting changed by its control (data-setting), something
 * done by its button (data-act) and what it says if it couldn't be, the arrow
 * keys in a group of choices, and the new tab page's blur as its slider moves.
 */

document.addEventListener('change', (event) => {
  // (A box to tick, a field or a list: each read as a field.)
  const control = /** @type {HTMLInputElement|null} */ (
    /** @type {Element} */ (event.target).closest('[data-setting]')
  );
  const group = /** @type {HTMLElement|null} */ (
    /** @type {Element} */ (event.target).closest('[role="radiogroup"][data-setting]')
  );
  if (group && /** @type {HTMLInputElement} */ (event.target).type === 'radio')
    return settings.set(group.dataset.setting, /** @type {HTMLInputElement} */ (event.target).value);
  if (!control || control.type === 'range') return;
  if (control.classList.contains('duration')) return changeDuration(control);
  if (control.type === 'checkbox') return settings.set(control.dataset.setting, control.checked);
  if (control.tagName === 'SELECT') return settings.set(control.dataset.setting, control.value);
});

for (const segmented of /** @type {NodeListOf<HTMLElement>} */ (
  document.querySelectorAll('.segmented[data-setting]')
)) {
  segmented.addEventListener('click', (event) => {
    const button = /** @type {HTMLElement|null} */ (
      /** @type {Element} */ (event.target).closest('button[data-value]')
    );
    if (!button) return;
    for (const b of segmented.querySelectorAll('button')) b.setAttribute('aria-checked', String(b === button));
    settings.set(segmented.dataset.setting, button.dataset.value);
  });
  arrowsMove(segmented);
}

/**
 * Arrow keys move along a segmented choice, as in a radio group (the way it
 * runs: from the right in a right-to-left language, unless it's a choice of
 * sides).
 *
 * @param {HTMLElement} segmented
 */
function arrowsMove(segmented) {
  segmented.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const buttons = [...segmented.querySelectorAll('button')];
    const at = buttons.indexOf(/** @type {HTMLButtonElement} */ (document.activeElement));
    const forward = getComputedStyle(segmented).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
    const next = buttons[(at + (event.key === forward ? 1 : -1) + buttons.length) % buttons.length];
    next.focus();
    next.click();
    event.preventDefault();
  });
}

// The blur slider: the new tab page follows it as it's dragged.
let sliding = false;
/** @type {number|null} */
let blurTimer = null;
const blurSlider = $('blur');
blurSlider.addEventListener('pointerdown', () => (sliding = true));
window.addEventListener('pointerup', () => (sliding = false));
blurSlider.addEventListener('input', () => {
  $('blur-value').textContent = blurText(Number(blurSlider.value));
  if (blurTimer) return;
  blurTimer = setTimeout(() => {
    blurTimer = null;
    settings.set('newtab.blur', Number(blurSlider.value));
  }, BLUR_EVERY);
});
blurSlider.addEventListener('change', () => settings.set('newtab.blur', Number(blurSlider.value)));

// Buttons and links that do something; then everything read afresh, as
// what was done may have changed it (the default browser, say). Why one
// couldn't be done, said under it.
document.addEventListener('click', async (event) => {
  // (A button, or a link: read as a button.)
  const control = /** @type {HTMLButtonElement|null} */ (/** @type {Element} */ (event.target).closest('[data-act]'));
  if (!control) return;
  event.preventDefault();
  if (control.disabled) return;
  control.disabled = control.tagName === 'BUTTON';
  let result = null;
  try {
    result = await settings.act(control.dataset.act);
  } finally {
    control.disabled = false;
    showActError(control, result?.error);
    refresh().catch(() => render());
  }
});

/**
 * Why what `control` does couldn't be done (`error`), said under its row's
 * text; taken away again when there's none. Nothing for a control that isn't in
 * a row.
 *
 * @param {Element} control the button or link (data-act)
 * @param {string|undefined} error undefined: it was done
 */
function showActError(control, error) {
  const text = control.closest('.row')?.querySelector('.text');
  if (!text) return;
  let note = text.querySelector('.act-error');
  if (!error) return note?.remove();
  if (!note) {
    note = /** @type {Element} */ (text.appendChild(el('div', 'about error act-error')));
    note.setAttribute('role', 'alert');
  }
  note.textContent = error;
}

// (Back from Windows' settings, where the default browser is chosen: whether it's this one now.)
window.addEventListener('focus', () => {
  if (state?.general.defaultBrowser === false) refresh();
});
