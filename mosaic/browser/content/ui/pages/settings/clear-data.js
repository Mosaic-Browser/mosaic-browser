// @ts-check
/**
 * @file
 * The settings page: clear browsing data (Privacy). What to clear, since when,
 * and Clear.
 */

/**
 * The checkboxes of what to clear (data-clear).
 *
 * @returns {HTMLInputElement[]}
 */
const clearBoxes = () => [.../** @type {NodeListOf<HTMLInputElement>} */ (document.querySelectorAll('[data-clear]'))];
/** Clear is usable only while something's ticked to clear. */
function clearReady() {
  $('clear-now').disabled = !clearBoxes().some((b) => b.checked);
}
for (const box of clearBoxes())
  box.addEventListener('change', () => {
    $('clear-done').textContent = '';
    clearReady();
  });
$('clear-range').addEventListener('change', () => ($('clear-done').textContent = ''));

$('clear-now').addEventListener('click', async () => {
  const range = $('clear-range').value;
  const what = Object.fromEntries(clearBoxes().map((b) => [b.dataset.clear, b.checked]));
  const button = $('clear-now');
  button.disabled = true;
  $('clear-done').textContent = t('settings-clearing');
  try {
    const result = await settings.act('clear-data', { since: SINCE[range] ? Date.now() - SINCE[range] : 0, ...what });
    $('clear-done').textContent = result?.cleared === false ? t('settings-clear-failed') : t('settings-cleared');
  } catch {
    $('clear-done').textContent = t('settings-clear-failed');
  } finally {
    clearReady();
  }
});
