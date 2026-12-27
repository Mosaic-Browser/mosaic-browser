/**
 * @file
 * The checks that aren't run on Linux, or on Linux alone, and why: said beside
 * each, in its third part ([title, body, { notOnLinux }]).
 *
 * - `notOnLinux`: what it checks isn't there (gaming mode), or doesn't work
 *   there yet; or the check itself is made with what only Windows has.
 * - `notHeadlessOnLinux`: it passes there in a window, and can't headless.
 * - `onlyOnLinux`: what it checks is Linux's own.
 *
 * A run says each as "skipped", with its reason, and counts none of them as ok
 * or not. `npm test -- --skipped-too` runs them all the same, to see whether one
 * passes by now. On Windows every check but Linux's own is run.
 */

/**
 * Why a check isn't run on this computer.
 *
 * @param {[string, string, { notOnLinux?: string, notHeadlessOnLinux?: string, onlyOnLinux?: string }?]} check
 * @param {{ platform?: string, headless?: boolean }} [on] another computer's, for the unit test
 * @returns {string|null} null: it's run
 */
function whySkipped(check, { platform = process.platform, headless = Boolean(process.env.MOZ_HEADLESS) } = {}) {
  const { notOnLinux, notHeadlessOnLinux, onlyOnLinux } = check[2] ?? {};
  if (platform !== 'linux') return onlyOnLinux ?? null;
  return notOnLinux ?? (headless ? notHeadlessOnLinux : null) ?? null;
}

module.exports = { whySkipped };
