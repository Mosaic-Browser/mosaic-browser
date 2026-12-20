// @ts-check
/**
 * @file
 * The settings page: every control shown as the state has it (render), and what
 * General says beside two of them: the interface's language, with a restart
 * offered once another's chosen, and "Continue where you left off" where
 * Firefox's own settings keep it from working.
 */

// The interface's languages, each in its own name, after Windows' (and the
// one it is now); once another's chosen, a restart to see it everywhere
// (what this page and the window wrote before stays as it was till then).
/** @type {string|null} */
let displayLanguageWas = null;
/**
 * The interface's languages in their list, each in its own name, after Windows'
 * (and the one it is now); once another's chosen, a restart offered to see it
 * everywhere.
 */
function renderDisplayLanguage() {
  const { chosen, current, locales } = state.languages.display;
  displayLanguageWas ??= chosen;
  const select = $('display-language');
  const nameOf = (/** @type {string} */ code) => locales.find((l) => l.code === code)?.name ?? code;
  const options = [
    new Option(
      t('settings-display-language-windows', { language: nameOf(chosen ? state.languages.display.windows : current) }),
      '',
    ),
  ];
  for (const { code, name } of locales) {
    const option = new Option(name, code);
    option.lang = code;
    options.push(option);
  }
  if (select.options.length !== options.length || select.options[0].text !== options[0].text)
    select.replaceChildren(...options);
  const changed = chosen !== displayLanguageWas;
  $('display-language-restart').hidden = !changed;
  if (changed) {
    $('display-language-note').textContent = t('settings-display-language-restart-note');
    $('display-language-restart-now').textContent = t('settings-display-language-restart');
  }
}
$('display-language-restart-now').addEventListener('click', () => settings.act('restart'));

/**
 * Every control from the state: each shows what's so now, however it changed.
 * (Nothing before the state's been read.)
 */
function render() {
  if (!state) return;
  // Engines (once), and every control's value.
  const engine = $('engine');
  if (!engine.options.length) {
    for (const e of state.general.engines) engine.append(new Option(e.name, e.id));
  }
  renderDisplayLanguage();
  renderDns();
  renderGaming();
  // (Each read as a field: a box to tick, a slider and a list have what's read of one; a group has its buttons.)
  for (const control of /** @type {NodeListOf<HTMLInputElement>} */ (document.querySelectorAll('[data-setting]'))) {
    const value = VALUES[control.dataset.setting]?.(state);
    if (control.classList.contains('segmented')) {
      for (const b of control.querySelectorAll('button'))
        b.setAttribute('aria-checked', String(b.dataset.value === value));
    } else if (control.getAttribute('role') === 'radiogroup') {
      for (const r of /** @type {NodeListOf<HTMLInputElement>} */ (control.querySelectorAll('input[type="radio"]')))
        r.checked = r.value === value;
    } else if (control.type === 'checkbox') {
      control.checked = Boolean(value);
    } else if (control.type === 'range') {
      if (!sliding) control.value = String(value);
    } else if (control.classList.contains('duration')) {
      showDuration(control, value);
    } else {
      control.value = String(value);
    }
  }
  renderAccent();
  renderShortcuts();
  renderStartupNote();
  // (Strict has nothing to change while secure DNS is off.)
  /** @type {HTMLInputElement} */ (document.querySelector('[data-setting="dnsStrict"]')).disabled =
    state.privacy.secureDns === 'off';
  // The sidebar turned off: nothing else of it to set, nor the media controls to put in it.
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-needs="sidebar"]')))
    el.hidden = !state.sidebar.enabled;
  /** @type {HTMLOptionElement} */ (
    document.querySelector('[data-setting="mediaControls"] option[value="sidebar"]')
  ).disabled = !state.sidebar.enabled;
  // Tabs: how long before they rest, while they do.
  const { restTabs, hibernateAfter, sleepAfter } = state.tabs;
  $('hibernate-row').hidden = $('sleep-row').hidden = !restTabs;
  $('volume-key-row').hidden = !state.tabs.scrollableTabs;
  $('sleep-first').hidden = durationMs(sleepAfter) > durationMs(hibernateAfter);
  $('blur-value').textContent = blurText(Number($('blur').value));
  $('reset-order').disabled = !state.general.buttonOrderChanged;
  const isDefault = state.general.defaultBrowser;
  $('default-browser').textContent =
    isDefault === 'unavailable'
      ? t('settings-default-browser-unavailable')
      : isDefault
        ? t('settings-default-browser-yes')
        : t('settings-default-browser-no');
  $('make-default').hidden = isDefault === 'unavailable' || isDefault === true;
  // Downloads
  $('folder').textContent = state.downloads.folder;
  $('folder-reset-row').hidden = !state.downloads.chosen;
  // (Torrents that only download: nothing's shared, so no how long or how fast to set.)
  $('torrent-seeding-row').hidden = $('torrent-up-row').hidden = state.downloads.torrentDownloadOnly;
  // New tab page
  const bg = state.newtab.background;
  $('background-name').textContent = bg
    ? t(bg.source === 'link' ? 'settings-background-from-link' : 'settings-background-from-pc', { name: bg.name })
    : t('settings-background-none');
  $('background-remove').hidden = !bg;
  $('blur').disabled = !bg; // (as on the page: there's nothing to blur)
  // About
  const { version, chromium, update } = state.about;
  $('version').textContent = t('settings-version', { version, firefox: chromium });
  renderUpdate(update);
  // Sites, spell check's languages, and ad blocking's lists and filters
  renderSites();
  renderLanguages();
  renderAdblock();
  renderTracking();
  renderPanels();
  if (query) search();
}

/**
 * The new tab page's blur as it's said beside the slider: a percentage, or off
 * (0).
 *
 * @param {number} level 0: off
 * @returns {string}
 */
const blurText = (level) => (level ? t('settings-percent', { value: level }) : t('settings-blur-off'));

/**
 * "Continue where you left off" that can't: Firefox's own settings never
 * keep history, or clear it as the browser closes (said under it).
 */
function renderStartupNote() {
  const text = document
    .querySelector('[data-setting="startup"] input[value="restore"]')
    .closest('.row')
    .querySelector('.text');
  let note = $('startup-not-kept');
  if (!note) {
    note = /** @type {HTMLElement} */ (text.appendChild(el('div', 'about error')));
    note.id = 'startup-not-kept';
  }
  note.hidden = !state.general.sessionNotKept;
  note.textContent = note.hidden ? '' : t('settings-startup-not-kept'); // (none to search, hidden)
}
