// @ts-check
/**
 * @file
 * The settings page: tracking protection (modules/TrackingProtection.sys.mjs).
 * Its options, and the sites whose cookies are kept.
 */

/**
 * Its options (data-setting: tracking.<name>), each but its own switch
 * unusable while it's off, and a cookie lifetime's minutes while that kind
 * isn't deleted; the minutes left alone while they're being typed in. The
 * sites whose cookies are kept, each to take off the list.
 */
function renderTracking() {
  const tr = state.tracking;
  for (const control of /** @type {NodeListOf<HTMLInputElement>} */ (
    $('tracking-options').querySelectorAll('[data-setting]')
  ))
    control.disabled = !tr.enabled;
  for (const input of /** @type {NodeListOf<HTMLInputElement>} */ (document.querySelectorAll('input[data-minutes]'))) {
    const kind = input.dataset.minutes === 'thirdPartyMinutes' ? tr.thirdPartyCookies : tr.firstPartyCookies;
    if (document.activeElement !== input) input.value = String(kind.minutes);
    input.max = String(tr.mostMinutes);
    input.disabled = !tr.enabled || !kind.on;
  }
  const list = $('tracking-kept');
  keepingFocus(list, () =>
    list.replaceChildren(
      ...tr.keptSites.map((site) => {
        const item = el('li', 'kept-site');
        const remove = el('button', 'button', t('settings-tracking-kept-remove'));
        remove.type = 'button';
        remove.dataset.key = `kept:${site}`;
        remove.setAttribute('aria-label', t('settings-tracking-kept-remove-label', { site }));
        remove.addEventListener('click', () =>
          settings.act('tracking-keep-site', { site, keep: false }).catch(() => {}),
        );
        item.append(el('span', 'path', site), remove);
        return item;
      }),
    ),
  );
  list.hidden = !tr.keptSites.length;
}

// A lifetime typed in: kept if it's whole minutes in range, or as it was.
for (const input of /** @type {NodeListOf<HTMLInputElement>} */ (document.querySelectorAll('input[data-minutes]'))) {
  input.addEventListener('change', () => {
    const minutes = Number(input.value);
    if (!input.checkValidity() || !Number.isInteger(minutes)) {
      const tr = state?.tracking;
      if (tr)
        input.value = String(
          (input.dataset.minutes === 'thirdPartyMinutes' ? tr.thirdPartyCookies : tr.firstPartyCookies).minutes,
        );
      return;
    }
    settings.set(`tracking.${input.dataset.minutes}`, minutes);
  });
}

// A site whose cookies are to be kept: by its name or any address on it.
$('tracking-kept-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = $('tracking-kept-site');
  const note = $('tracking-kept-note');
  const typed = input.value.trim();
  let host = '';
  try {
    host = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(typed) ? typed : `https://${typed}`).hostname;
  } catch {}
  const ok = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(host) || host === 'localhost';
  markInvalid(input, !ok);
  if (!ok) {
    note.textContent = typed ? t('settings-tracking-kept-not-a-site') : '';
    return input.focus();
  }
  const result = await settings
    .act('tracking-keep-site', { site: host, keep: true })
    .catch(/** @returns {null} */ () => null);
  if (!result?.ok) {
    note.textContent = t('settings-tracking-kept-not-a-site');
    return;
  }
  note.textContent = '';
  input.value = '';
});
$('tracking-kept-site').addEventListener('input', () => {
  $('tracking-kept-site').removeAttribute('aria-invalid');
  $('tracking-kept-note').textContent = '';
});
