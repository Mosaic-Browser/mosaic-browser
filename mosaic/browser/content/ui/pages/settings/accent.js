// @ts-check
/**
 * @file
 * The settings page: the accent colour (General). Ours as swatches, Windows'
 * own, and one to pick.
 */

// Ours as swatches (each as it is on the theme showing), Windows' own, and
// one to pick (a colour well, filled with it once it's chosen); the one
// chosen ringed. (modules/Accent.sys.mjs.)
const accentEl = $('accent');
const HEX = /^#[0-9a-f]{6}$/i;
/** @type {number|null} */
let picking = null; // (a colour being picked: sent a moment after it last moved)
/** @type {{ value: string, accent: string, sent: boolean }|null} */
let opened = null; // the colour well's colour, and the accent chosen, as its dialog opened; whether one's been sent since

/**
 * A swatch that chooses the accent `value` when it's clicked, called `name`;
 * one of ours shows its `colors`.
 *
 * @param {string} value what's kept as the accent: one of ours' id, or
 *   'windows'
 * @param {string} name its title, and what's read out
 * @param {{ light: string, dark: string }|null} [colors=null] its colour on
 *   each theme; null: as the stylesheet colours it
 * @returns {HTMLButtonElement}
 */
function swatch(value, name, colors = null) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'swatch';
  button.setAttribute('role', 'radio');
  button.dataset.value = value;
  button.title = name;
  button.setAttribute('aria-label', name);
  if (colors) {
    button.style.setProperty('--light', colors.light);
    button.style.setProperty('--dark', colors.dark);
  }
  button.addEventListener('click', () => settings.set('accent', value));
  return button;
}

/**
 * The accent's swatches, made once (ours, Windows' own, and the colour well to
 * pick one), the one chosen ringed; the colour well holds the colour showing
 * now, unless one's being picked.
 */
function renderAccent() {
  const { accent, accents } = state.general;
  if (!accentEl.childElementCount) {
    for (const p of accents ?? []) accentEl.append(swatch(p.id, p.name, p));
    const windows = swatch('windows', t('settings-accent-windows'));
    windows.classList.add('windows');
    const own = document.createElement('label');
    own.className = 'swatch own';
    own.title = t('settings-accent-own');
    const input = document.createElement('input');
    input.type = 'color';
    input.setAttribute('aria-label', t('settings-accent-own-field'));
    // (Windows' colour dialog says its first colour again when it's
    // cancelled: that, or closing it on the colour it opened with, puts
    // back what was chosen before, and saves nothing new. Whether there's
    // one to put back is known here: the page may not have heard of it yet.)
    const send = () => {
      clearTimeout(picking);
      picking = null;
      if (opened && input.value.toLowerCase() === opened.value) {
        if (opened.sent) settings.set('accent', opened.accent);
        opened.sent = false;
        return;
      }
      if (opened) opened.sent = true;
      settings.set('accent', input.value);
    };
    input.addEventListener('click', () => {
      opened = { value: input.value.toLowerCase(), accent: state.general.accent, sent: false };
    });
    input.addEventListener('input', () => {
      clearTimeout(picking);
      picking = setTimeout(send, 120);
    });
    input.addEventListener('change', send);
    own.append(input);
    accentEl.append(windows, own);
  }
  for (const b of /** @type {NodeListOf<HTMLElement>} */ (accentEl.querySelectorAll('button[data-value]')))
    b.setAttribute('aria-checked', String(b.dataset.value === accent));
  /** @type {HTMLElement} */
  const own = accentEl.querySelector('.own');
  const picked = HEX.test(accent ?? '');
  own.classList.toggle('picked', picked);
  if (picked) own.style.setProperty('--picked', accent);
  // (Its colour well holds the colour showing now, so the dialog opens on
  // it rather than on black.)
  if (!picking) own.querySelector('input').value = accentHex(accent);
}

/**
 * The accent showing now, as #rrggbb: one picked; one of ours, on the theme
 * showing; Windows' own.
 *
 * @param {string|null} accent one of ours' id, 'windows', or #rrggbb
 * @returns {string} lower case
 */
function accentHex(accent) {
  if (HEX.test(accent ?? '')) return accent.toLowerCase();
  const dark = matchMedia('(prefers-color-scheme: dark)').matches;
  const preset = (state.general.accents ?? []).find((p) => p.id === accent) ?? (state.general.accents ?? [])[0];
  if (accent === 'windows') {
    const rgb = getComputedStyle(accentEl.querySelector('.windows')).backgroundColor.match(/\d+/g);
    if (rgb?.length >= 3)
      return `#${rgb
        .slice(0, 3)
        .map((n) => Number(n).toString(16).padStart(2, '0'))
        .join('')}`;
  }
  return (preset ? (dark ? preset.dark : preset.light) : '#2f6fde').toLowerCase();
}
