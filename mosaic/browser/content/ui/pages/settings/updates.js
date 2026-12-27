// @ts-check
/**
 * @file
 * The settings page: updates (About). Checking, a newer release offered,
 * downloading it, ready to install (modules/Updates.sys.mjs), or why there's
 * none.
 */

// Updates (the About section): checking, a newer release offered,
// downloading it, ready to install (the browser's Updates.sys.mjs), or why
// there's none.
/** @type {UpdateState|null} */
let lastUpdate = null; // (the update check as last told: renderUpdate)

/**
 * Updates (the About section) as `update` says: checking, a newer release
 * offered, downloading it, ready to install, or why there's none, and the
 * buttons that go with each. (The changelog, if it's shown, is drawn again when
 * a newer release is found.)
 *
 * @param {UpdateState} update the update check as Updates.sys.mjs tells it
 */
function renderUpdate(update) {
  const was = lastUpdate;
  lastUpdate = update;
  // (The notes drawn again once a newer release is found signed: marked so now.)
  if (changelogLoaded && update.version && (update.state !== was?.state || update.version !== was?.version))
    loadChangelog();
  const { state: s, version, size, progress, checkedAt, why, byPackage } = update;
  const checked = checkedAt ? 'settings-update-checked' : '';
  const ids = /** @type {Record<string, string[]>} */ ({
    unsupported: [
      /** @type {Record<string, string>} */ ({
        source: 'settings-update-unsupported-source',
        platform: 'settings-update-unsupported-platform',
      })[why] ?? 'settings-update-unsupported',
      'settings-update-unsupported-about',
    ],
    idle: ['settings-update-idle', checked],
    checking: ['settings-update-checking', ''],
    available: [
      'settings-update-available',
      // (On Linux it's the user's to install, as any package: got from the release's page.)
      byPackage
        ? 'settings-update-unsupported-about'
        : size
          ? 'settings-update-available-size'
          : 'settings-update-available-about',
    ],
    downloading: ['settings-update-downloading', progress ? 'settings-percent' : ''],
    ready: ['settings-update-ready', 'settings-update-ready-about'],
    latest: ['settings-update-latest', checked],
    error: /** @type {Record<string, string[]>} */ ({
      incomplete: ['settings-update-incomplete', 'settings-update-incomplete-about'],
      unverified: ['settings-update-unverified', 'settings-update-unverified-about'],
      unsigned: ['settings-update-unsigned', 'settings-update-unsigned-about'],
      download: ['settings-update-download-failed', 'settings-update-download-failed-about'],
    })[why] ?? ['settings-update-failed', 'settings-update-failed-about'],
  })[s] ?? ['', ''];
  const args = { version: version ?? '', size: size ?? 0, value: progress ?? 0, when: checkedAt ? ago(checkedAt) : '' };
  const [stateText, aboutText] = ids.map((id) => (id ? t(id, args) : ''));
  $('update-state').textContent = stateText;
  $('update-about').textContent = aboutText;
  $('update-progress').hidden = s !== 'downloading';
  /** @type {HTMLElement} */ ($('update-progress').firstElementChild).style.width = `${progress ?? 0}%`;
  $('update-check').hidden =
    !['idle', 'latest', 'error', 'checking'].includes(s) || (s === 'error' && why === 'download');
  $('update-check').disabled = s === 'checking';
  $('update-download').hidden = byPackage || (s !== 'available' && !(s === 'error' && why === 'download'));
  // (Only for a release whose signature's been checked: never sending anyone
  // to fetch by hand one that wasn't, or whose download didn't match.)
  $('update-releases').hidden = s !== 'available';
  $('update-install').hidden = s !== 'ready';
}

/**
 * How long ago `time` was, in words: just now, minutes or hours ago; from a
 * day, its date.
 *
 * @param {number} time ms since 1970
 * @returns {string}
 */
function ago(time) {
  const minutes = Math.round((Date.now() - time) / 60000);
  if (minutes < 1) return t('settings-ago-now');
  if (minutes < 60) return t('settings-ago-minutes', { minutes });
  const hours = Math.round(minutes / 60);
  if (hours < 24) return t('settings-ago-hours', { hours });
  return new Date(time).toLocaleDateString();
}
