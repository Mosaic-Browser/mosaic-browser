// @ts-check
/**
 * @file
 * The settings page: a time kept in milliseconds, shown and changed as a number
 * and its unit (seconds, minutes, hours, days).
 */

/**
 * A length of time ({ value, unit }) in its number field and unit list; the
 * number's left alone while it's being typed in.
 *
 * @param {HTMLElement} control a .duration: a number field and a unit list
 * @param {{ value: number, unit: string }} time
 */
function showDuration(control, time) {
  const input = control.querySelector('input');
  if (document.activeElement !== input) input.value = String(time.value);
  control.querySelector('select').value = time.unit;
  unitsFor(control, Number(input.value));
}

/**
 * Units that are said to suit the number (data-l10n-args: { count }), said so.
 *
 * @param {HTMLElement} control a .duration
 * @param {number} count nothing's said unless it's a whole number
 */
function unitsFor(control, count) {
  if (!Number.isInteger(count)) return;
  for (const option of control.querySelectorAll('option[data-l10n-args]'))
    option.setAttribute('data-l10n-args', JSON.stringify({ count }));
}
document.addEventListener('input', (event) => {
  const control = /** @type {HTMLElement|null} */ (
    /** @type {Element} */ (event.target).closest('.duration[data-setting]')
  );
  if (control) unitsFor(control, Number(/** @type {HTMLInputElement} */ (event.target).value));
});

/**
 * A length of time ({ value, unit }) in ms.
 *
 * @param {{ value: number, unit: string }} time unit: 'seconds', 'minutes',
 *   'hours' or 'days'
 * @returns {number} ms
 */
const durationMs = (time) => time.value * UNIT_MS[time.unit];

/**
 * One changed, its number or its unit: kept if the number's a whole one from
 * 1 to 9999 (the field says so), as the nearest within DURATION_LIMITS;
 * otherwise both show what's kept again.
 *
 * @param {HTMLElement} control a .duration with a data-setting
 */
function changeDuration(control) {
  const input = control.querySelector('input');
  const select = control.querySelector('select');
  const value = Number(input.value);
  if (!input.checkValidity() || !Number.isInteger(value)) {
    const kept = VALUES[control.dataset.setting](state);
    input.value = String(kept.value);
    select.value = kept.unit;
    return;
  }
  const [least, most] = DURATION_LIMITS[control.dataset.setting] ?? [0, Infinity];
  const time = {
    value: Math.min(most, Math.max(least, value * UNIT_MS[select.value])) / UNIT_MS[select.value],
    unit: select.value,
  };
  input.value = String(time.value);
  unitsFor(control, time.value);
  settings.set(control.dataset.setting, time);
}
