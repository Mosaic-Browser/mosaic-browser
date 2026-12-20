// @ts-check
/**
 * @file
 * The settings page: secure DNS (Privacy). The providers by what they block,
 * one of the user's own, and each one's check (its answer's time, DNSSEC).
 */

/**
 * Secure DNS's providers, by what they block: each group a heading to open or
 * close, with a card of them (the group of the one chosen open to start with,
 * the first if it's none of ours). Made once; then one of the user's own kept
 * as it is, but for what's being typed.
 */
function renderDns() {
  const { dnsProviders, dnsGroups, dnsDefault, secureDns, secureDnsUri, secureDnsOwn } = state.privacy;
  const box = $('dns-groups');
  if (!box.childElementCount) {
    const open = dnsProviders.find((provider) => provider.id === secureDns)?.group ?? dnsGroups[0];
    for (const group of dnsGroups) {
      const own = dnsProviders.filter((provider) => provider.group === group);
      const heading = el('h3', 'dns-group');
      const button = el('button', '', t(`settings-dns-group-${group}`));
      button.type = 'button';
      button.setAttribute('aria-expanded', String(group === open));
      button.setAttribute('aria-controls', `dns-group-${group}`);
      button.prepend(chevron());
      button.append(
        el('span', 'count', new Intl.NumberFormat(document.documentElement.lang || undefined).format(own.length)),
      );
      const card = el('div', 'card');
      card.id = `dns-group-${group}`;
      card.classList.toggle('folded', group !== open);
      button.addEventListener('click', () => {
        const folded = card.classList.toggle('folded');
        button.setAttribute('aria-expanded', String(!folded));
      });
      card.append(...own.map((provider) => dnsRow(provider, provider.id === dnsDefault)));
      heading.append(button);
      box.append(heading, card);
    }
  }
  const other = $('dns-other');
  if (!other.querySelector('.dns-checks')) {
    $('dns-own').append(dnsChecks('custom', t('settings-dns-custom-name')));
    other
      .querySelector('input[value="off"]')
      .closest('.row')
      .append(dnsChecks('off', t('settings-dns-off-name')));
  }
  const address = $('dns-own-address');
  if (document.activeElement !== address) address.value = secureDns === 'custom' ? secureDnsUri : secureDnsOwn;
}

/**
 * A secure DNS provider's row: its name, what it blocks, then where it's at (its
 * plain address, or the name it's asked by) and its country.
 *
 * @param {DnsProvider} provider one of DnsProviders.sys.mjs's
 * @param {boolean} isDefault
 * @returns {HTMLElement}
 */
function dnsRow(provider, isDefault) {
  const host = new URL(provider.url).hostname;
  const row = el('label', 'row check');
  row.dataset.keywords = `${t('settings-dns')} doh dns over https ${host}`;
  const radio = el('input');
  radio.type = 'radio';
  radio.name = 'dns';
  radio.value = provider.id;
  const lang = document.documentElement.lang || undefined;
  const said = [];
  if (provider.blocks.length) {
    const what = new Intl.ListFormat(lang, { type: 'unit', style: 'long' }).format(
      provider.blocks.map((each) => t(`settings-dns-what-${each}`)),
    );
    said.push(t(provider.unlessStrict ? 'settings-dns-blocks-strict' : 'settings-dns-blocks', { what }));
  } else {
    said.push(t('settings-dns-group-none'));
  }
  if (provider.safeSearch) said.push(t('settings-dns-safe-search'));
  if (provider.ecs) said.push(t('settings-dns-ecs'));
  const about = el('div', 'about');
  said.forEach((each, i) => about.append(i ? ' · ' : '', el('bdi', '', each)));
  const where = el('div', 'about where');
  const at = el('bdi', '', provider.at ?? host);
  at.dir = 'ltr';
  where.append(at);
  try {
    where.append(' · ', el('bdi', '', new Intl.DisplayNames(lang, { type: 'region' }).of(provider.country)));
  } catch {} // (a country it has no name for: left out)
  const text = el('div', 'text');
  text.append(
    el('div', 'name', isDefault ? t('settings-dns-default', { name: provider.name }) : provider.name),
    about,
    where,
  );
  row.append(radio, text, dnsChecks(provider.id, provider.name));
  return row;
}

/**
 * A DNS option's checks, each a button with what it found beside it (asked
 * again each time): Ping, how long it takes to answer; DNSSEC, whether it
 * refuses forged answers.
 *
 * @param {string} id the provider's, 'custom' (at the address typed) or 'off'
 * @param {string} name as it's said, for the buttons' labels
 * @returns {HTMLElement}
 */
function dnsChecks(id, name) {
  const box = el('div', 'dns-checks');
  box.append(
    ...dnsCheck(id, {
      act: 'dns-ping',
      text: t('settings-dns-ping'),
      label: t('settings-dns-ping-label', { name }),
      about: t('settings-dns-ping-about'),
      say: ({ ms }) => [
        ms === null
          ? t('settings-dns-ping-failed')
          : new Intl.NumberFormat(document.documentElement.lang || undefined, {
              style: 'unit',
              unit: 'millisecond',
              maximumFractionDigits: 0,
            }).format(Math.max(1, ms)),
        ms === null,
      ],
    }),
    ...dnsCheck(id, {
      act: 'dns-dnssec',
      text: 'DNSSEC',
      label: t('settings-dns-dnssec-label', { name }),
      about: t('settings-dns-dnssec-about'),
      say: ({ checks }) => [
        checks === null ? t('settings-dns-ping-failed') : t(`settings-dns-dnssec-${checks}`),
        [null, 'no', 'sometimes'].includes(checks),
      ],
    }),
  );
  return box;
}

/**
 * One of a DNS option's checks: what it found, then its button.
 *
 * @param {string} id the option's
 * @param {object} check
 * @param {string} check.act what's asked for
 * @param {string} check.text the button's
 * @param {string} check.label the button's, for a screen reader
 * @param {string} check.about its tooltip
 * @param {(result: *) => [string, boolean]} check.say what's said of what came back, and whether it's bad
 * @returns {HTMLElement[]}
 */
function dnsCheck(id, { act, text, label, about, say }) {
  const found = el('span', 'found');
  found.setAttribute('role', 'status');
  const button = el('button', 'button', text);
  button.type = 'button';
  button.dataset.check = act;
  button.title = about;
  button.setAttribute('aria-label', label);
  button.addEventListener('click', async () => {
    button.disabled = true;
    found.classList.remove('bad');
    found.textContent = '…';
    const address = id === 'custom' ? $('dns-own-address').value : '';
    const result = await settings.act(act, { id, address }).catch(/** @returns {null} */ () => null);
    button.disabled = false;
    if (id === 'custom' && address !== $('dns-own-address').value) {
      found.textContent = '';
      return; // (of another address than the one there now)
    }
    if (id === 'custom' && result?.wrong) {
      found.textContent = '';
      markInvalid($('dns-own-address'), true);
      $('dns-own-note').textContent = t('settings-dns-own-wrong');
      $('dns-own-address').focus();
      return;
    }
    const [said, bad] = result ? say(result) : [t('settings-dns-ping-failed'), true];
    found.classList.toggle('bad', bad);
    found.textContent = said;
  });
  return [found, button];
}

// One of the user's own, by its address: what's wrong with it said under it.
// (Its button chosen with no address yet: the address asked for.)
$('dns-own-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = $('dns-own-address');
  const result = await settings.act('dns-own', { address: input.value }).catch(/** @returns {null} */ () => null);
  markInvalid(input, !result?.ok);
  $('dns-own-note').textContent = result?.ok ? '' : t('settings-dns-own-wrong');
  if (!result?.ok) return input.focus();
  return input.blur();
});
$('dns-own-address').addEventListener('input', () => {
  markInvalid($('dns-own-address'), false);
  $('dns-own-note').textContent = '';
  for (const found of document.querySelectorAll('#dns-own .found')) found.textContent = '';
});
document.querySelector('#dns-own input[type="radio"]').addEventListener('change', () => {
  if (!state?.privacy.secureDnsOwn && state?.privacy.secureDns !== 'custom') $('dns-own-address').focus();
});
