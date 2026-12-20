// @ts-check
/**
 * @file
 * The settings page: spell check's languages (Languages). Those there are,
 * turned on and off or removed, and those offered to download.
 */

/**
 * Each there is: its name, turned on or off (not the last on), and removed
 * if it was downloaded.
 */
function renderLanguages() {
  const card = $('spell-languages');
  const { languages, enabled } = state.languages;
  const on = languages.filter((l) => l.inUse).length;
  keepingFocus(card, () =>
    card.replaceChildren(
      ...languages.map((language) => {
        const row = el('div', 'row');
        row.dataset.keywords = t('settings-spell-keywords');
        const text = el('div', 'text');
        text.append(
          el('div', 'name', language.name),
          el('div', 'about', language.removable ? t('settings-spell-downloaded') : t('settings-spell-built-in')),
        );
        row.append(text);
        if (language.removable) {
          const remove = el('button', 'button', t('settings-spell-remove'));
          remove.type = 'button';
          remove.dataset.key = `remove:${language.code}`;
          remove.setAttribute('aria-label', t('settings-spell-remove-label', { language: language.name }));
          remove.addEventListener('click', async () => {
            remove.disabled = true;
            await settings.act('spell-remove', { code: language.code }).catch(() => {});
          });
          row.append(remove);
        }
        const toggle = el('input', 'toggle');
        toggle.type = 'checkbox';
        toggle.checked = language.inUse;
        toggle.disabled = !enabled || (language.inUse && on === 1);
        toggle.dataset.key = `use:${language.code}`;
        toggle.setAttribute('aria-label', t('settings-spell-use-label', { language: language.name }));
        toggle.addEventListener('change', () => settings.act('spell-use', { code: language.code, on: toggle.checked }));
        row.append(toggle);
        return row;
      }),
    ),
  );
}

/**
 * `draw()` a list (`box`) afresh, the control in it that had the focus (by
 * its data-key) given it back, or, gone (removed) or turned off, the first
 * there is; as the sites' and shortcuts' lists keep it.
 *
 * @param {HTMLElement} box
 * @param {() => void} draw
 */
function keepingFocus(box, draw) {
  const had = box.contains(document.activeElement)
    ? /** @type {HTMLElement} */ (document.activeElement).dataset?.key
    : null;
  draw();
  if (!had) return;
  /** @type {HTMLElement|null} */ (
    box.querySelector(`[data-key="${CSS.escape(had)}"]:not(:disabled)`) ??
      box.querySelector('[data-key]:not(:disabled)')
  )?.focus();
}

// Mozilla's dictionaries, as "Add languages…" lists them: found as typed,
// each added (downloaded) from its button. While the list's coming, or
// once it couldn't be had, that's said whatever's typed; and "Add
// languages…" is back, to try again.
/** @type {OfferedDictionary[]|null} */
let offered = null;
let offeredProblem = ''; // (why Mozilla's list couldn't be had)
$('spell-add').addEventListener('click', async () => {
  $('spell-picker').hidden = false;
  $('spell-add').hidden = true;
  $('spell-find').focus();
  offered = null;
  offeredProblem = '';
  renderOffered();
  const list = await settings.act('spell-offered').catch((error) => ({ error: String(error) }));
  offered = Array.isArray(list) ? list : null;
  if (!offered) {
    offeredProblem = t('settings-spell-offered-failed', { error: list?.error ?? t('settings-spell-no-answer') });
    $('spell-add').hidden = false;
  }
  renderOffered();
});
$('spell-find').addEventListener('input', () => renderOffered());

/**
 * Mozilla's dictionaries that match what's typed, each added (downloaded) from
 * its button; or, in their place, that the list's coming, why it couldn't be
 * had, that none match, or that there are none left to add.
 */
function renderOffered() {
  const card = $('spell-offered');
  const message = offered ? '' : offeredProblem || t('settings-spell-getting');
  const words = fold($('spell-find').value.trim()).split(/\s+/).filter(Boolean);
  const shown = (offered ?? []).filter((d) => words.every((w) => fold(`${d.name} ${d.code}`).includes(w)));
  if (message || !shown.length) {
    const row = el('div', 'row empty');
    row.append(
      el('div', 'text', message || (offered?.length ? t('settings-spell-no-match') : t('settings-spell-has-all'))),
    );
    return card.replaceChildren(row);
  }
  card.replaceChildren(
    ...shown.map((dictionary) => {
      const row = el('div', 'row');
      const text = el('div', 'text');
      const about = el('div', 'about', [dictionary.title, dictionary.code].filter(Boolean).join(' · '));
      text.append(el('div', 'name', dictionary.name), about);
      const add = el('button', 'button', t('settings-spell-offer-add'));
      add.type = 'button';
      add.setAttribute('aria-label', t('settings-spell-offer-add-label', { language: dictionary.name }));
      add.addEventListener('click', async () => {
        add.disabled = true;
        add.textContent = t('settings-spell-adding');
        const result = await settings
          .act('spell-add', { guid: dictionary.guid })
          .catch((error) => ({ error: String(error) }));
        if (result?.error) {
          add.disabled = false;
          add.textContent = t('settings-spell-offer-add');
          about.textContent = t('settings-spell-add-failed', { error: result.error });
          return;
        }
        offered = offered.filter((d) => d !== dictionary);
        renderOffered();
      });
      row.append(text, add);
      return row;
    }),
  );
}
