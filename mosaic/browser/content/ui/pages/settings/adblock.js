// @ts-check
/**
 * @file
 * The settings page: ad blocking (modules/Shields.sys.mjs). The overview, the
 * categories and their lists, lists added by address, the user's own filters,
 * the security level, and checking for new versions.
 */

// The overview: how the last check for new versions went, the rules in use,
// and the categories (each with its lists' count, on and in all, and a
// switch for all of them), or, while lists are searched or shown on or off
// only, the lists that are. A category's own page (#adblock/<its id>) lists
// its lists, searched and shown the same way; Custom's has the lists added
// by address, to add and remove, and the user's own filters. While the
// settings are searched, every list is (so "EasyList" finds it).
/** @type {Record<string, string>} */
const CATEGORY_ICONS = {
  ads: 'M3.5 3h9A1.5 1.5 0 0 1 14 4.5v7a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5v-7A1.5 1.5 0 0 1 3.5 3zM2.75 13.25l10.5-10.5',
  privacy:
    'M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8zM10 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM2.75 13.25l10.5-10.5',
  social:
    'M6 8a1.75 1.75 0 1 1-3.5 0A1.75 1.75 0 0 1 6 8zM13.5 4a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 0 1 3.5 0zM13.5 12a1.75 1.75 0 1 1-3.5 0 1.75 1.75 0 0 1 3.5 0zM5.8 7.1l4.4-2.2M5.8 8.9l4.4 2.2',
  annoyances:
    'M3 2.75h10c.7 0 1.25.55 1.25 1.25v6.5c0 .7-.55 1.25-1.25 1.25H7.25L4.5 14v-2.25H3c-.7 0-1.25-.55-1.25-1.25V4c0-.7.55-1.25 1.25-1.25zM8 5v2.75M8 9.75v.01',
  security: 'M8 1.75 13 3.5v4.25c0 3-2.1 5.4-5 6.5-2.9-1.1-5-3.5-5-6.5V3.5zM5.75 8l1.5 1.5 3-3',
  other: 'M3 4h10M3 8h10M3 12h6',
  language:
    'M2 3.5h6M5 2v1.5M3.25 3.5c.5 2.25 2.25 4 4.25 4.75M6.75 3.5c-.5 2.25-2.25 4-4.25 4.75M8.5 14l2.5-6 2.5 6M9.25 12.25h3.5',
  custom: 'M10.75 2.75l2.5 2.5L6 12.5l-3.25.75.75-3.25zM9.25 4.25l2.5 2.5',
};
// What's typed in each search over the lists, and which it shows: all, on or off.
const listViews = { main: { text: '', show: 'all' }, page: { text: '', show: 'all' } };
let pageCategory = ''; // (the category whose page is open)

/**
 * Ad blocking's section: how the last check for new versions went, the rules in
 * use, the security level, the categories, the lists that show, and the user's
 * own filters (left alone while they're changed and not saved).
 */
function renderAdblock() {
  const a = state.adblock;
  const last = a.lastCheck;
  $('adblock-status').textContent = t('settings-adblock-rules', { count: a.rules });
  const how = a.updating
    ? t('settings-adblock-checking')
    : last && !last.ok
      ? t('settings-adblock-failed', { error: last.error ?? '' })
      : last
        ? last.changed
          ? t('settings-adblock-updated', { count: last.changed })
          : t('settings-adblock-up-to-date')
        : '';
  const failed = last?.ok && last.failed ? t('settings-adblock-lists-failed', { count: last.failed }) : '';
  $('adblock-checked').textContent = [
    how,
    a.checkedAt ? t('settings-adblock-checked', { when: ago(a.checkedAt) }) : t('settings-adblock-not-checked'),
    failed,
  ]
    .filter(Boolean)
    .join(' · ');
  $('adblock-every-row').hidden = !a.autoUpdate;
  $('adblock-update').disabled = a.updating;
  $('adblock-update').textContent = a.updating ? t('settings-adblock-updating') : t('settings-adblock-update');
  showChoice($('security-level'), state.privacy.securityLevel ?? '');
  const categories = $('adblock-categories');
  keepingFocus(categories, () => categories.replaceChildren(...a.categories.map(categoryRow)));
  renderAdblockLists();
  const box = $('adblock-filters');
  if (!filtersChanged) box.value = a.filters;
  $('adblock-filters-save').disabled = !filtersChanged;
  if (!filtersChanged) {
    const unread = a.filterLines - a.filterCount;
    $('adblock-filters-note').textContent = a.filterLines
      ? `${t('settings-adblock-filters-in-use', { count: a.filterCount })}${unread > 0 ? ` · ${t('settings-adblock-filters-unread', { count: unread })}` : ''}`
      : '';
  }
}

/**
 * A category on the overview: its page opened from its name; its switch
 * turns all its lists on, or off (on while all are, mixed while some are:
 * all on, then).
 *
 * @param {{ id: string, name: string, about: string, on: number, total: number
 *   }} category one of state.adblock.categories
 * @returns {HTMLElement}
 */
function categoryRow(category) {
  const row = el('li', 'row category');
  row.dataset.keywords = `${t('settings-adblock-category-keywords')} ${category.id === 'custom' ? t('settings-adblock-custom-keywords') : ''}`;
  const link = el('a', 'category-link');
  link.href = `#adblock/${category.id}`;
  link.dataset.key = `open:${category.id}`;
  const text = el('div', 'text');
  text.append(
    el('div', 'name', category.name),
    el('div', 'about', category.about),
    el('div', 'about count', countText(category)),
  );
  link.append(categoryIcon(category), text, chevron());
  row.append(link, el('span', 'divider'), categorySwitch(category, `on:${category.id}`));
  return row;
}

/**
 * How many of a category's lists are on, of how many it has (or that it has
 * none), as text.
 *
 * @param {{ on: number, total: number }} category one of
 *   state.adblock.categories
 * @returns {string}
 */
const countText = (category) =>
  category.total
    ? t('settings-adblock-category-count', { on: category.on, total: category.total })
    : t('settings-adblock-category-empty');

/**
 * A category's switch: on while all its lists are, mixed while some are,
 * unusable while it has none. Changed, it turns them all on, or off.
 *
 * @param {{ id: string, name: string, about: string, on: number, total: number
 *   }} category one of state.adblock.categories
 * @param {string} key its data-key (what `keepingFocus` knows it by)
 * @param {HTMLInputElement} [toggle=el('input', 'toggle')] the checkbox made
 *   into it; a new one if left out
 * @returns {HTMLInputElement} `toggle`
 */
function categorySwitch(category, key, toggle = el('input', 'toggle')) {
  toggle.type = 'checkbox';
  toggle.checked = category.total > 0 && category.on === category.total;
  toggle.indeterminate = category.on > 0 && category.on < category.total;
  toggle.disabled = !category.total;
  toggle.dataset.key = key;
  toggle.setAttribute('aria-label', t('settings-adblock-category-label', { category: category.name }));
  toggle.onchange = () =>
    settings.act('adblock-category-on', { category: category.id, on: toggle.checked }).catch(() => {});
  return toggle;
}

/**
 * A category's icon in its tile, lit while any of its lists is on (Other's, for
 * a category with none of its own).
 *
 * @param {{ id: string, name: string, about: string, on: number, total: number
 *   }} category one of state.adblock.categories
 * @returns {HTMLElement}
 */
function categoryIcon(category) {
  const tile = el('span', `category-icon${category.on ? ' on' : ''}`);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', CATEGORY_ICONS[category.id] ?? CATEGORY_ICONS.other);
  svg.append(path);
  tile.append(svg);
  return tile;
}

/**
 * The lists that show: the overview's (all of them while the settings are
 * searched; those found or chosen, or none, the categories showing
 * instead), and the open category's.
 */
function renderAdblockLists() {
  if (!state) return;
  const a = state.adblock;
  const main = listViews.main;
  const filtering = Boolean(main.text.trim()) || main.show !== 'all';
  const results = $('adblock-results');
  const shown = query ? a.lists : filtering ? a.lists.filter((list) => listMatches(list, main)) : [];
  results.hidden = !query && !filtering;
  $('adblock-categories').hidden = filtering && !query;
  keepingFocus(results, () =>
    results.replaceChildren(...(shown.length || !filtering ? shown.map((list) => listRow(list, true)) : [noLists()])),
  );
  const category = a.categories.find((c) => c.id === pageCategory);
  if (!category) return;
  const page = listViews.page;
  categorySwitch(category, 'page-on', $('adblock-page-on'));
  const icon = categoryIcon(category);
  $('adblock-page-icon').className = icon.className;
  $('adblock-page-icon').replaceChildren(...icon.childNodes);
  $('adblock-page-name').textContent = category.name;
  $('adblock-page-about').replaceChildren(el('span', '', category.about), el('span', 'count', countText(category)));
  const its = a.lists.filter((list) => list.category === category.id);
  const found = its.filter((list) => listMatches(list, page));
  const card = $('adblock-page-lists');
  const empty = () => {
    const row = noLists();
    if (!its.length)
      row.firstChild.textContent = t(
        category.id === 'custom' ? 'settings-adblock-custom-none' : 'settings-adblock-none',
      );
    return row;
  };
  keepingFocus(card, () =>
    card.replaceChildren(...(found.length ? found.map((list) => listRow(list, false)) : [empty()])),
  );
}

/**
 * A row saying no list matches.
 *
 * @returns {HTMLElement}
 */
function noLists() {
  const row = el('li', 'row empty');
  row.append(el('div', 'text', t('settings-adblock-no-match')));
  return row;
}

/**
 * Whether a list is one to show: on or off as chosen, and all the words
 * typed in its name, what it's for, its tags (with their # or without),
 * its languages or its address.
 *
 * @param {ShownList} list one of state.adblock.lists
 * @param {{ text: string, show: string }} view what's typed, and 'all', 'on' or
 *   'off' (one of `listViews`)
 * @returns {boolean}
 */
function listMatches(list, view) {
  if ((view.show === 'on' && !list.on) || (view.show === 'off' && list.on)) return false;
  const words = fold(view.text.trim()).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = fold(
    [
      list.name,
      list.about,
      list.custom ? list.url : '',
      ...list.tags.map((tag) => `#${tag.name}`),
      languagesText(list.languages),
    ].join(' '),
  );
  return words.every((w) => text.includes(w));
}

// The languages a list is for, by their names in the page's language.
/** @type {Intl.DisplayNames|null} */
let languageNames = null;
/**
 * The languages a list is for (`codes`), by their names in the page's language,
 * as a list in words; '' for none.
 *
 * @param {string[]} codes language codes
 * @returns {string}
 */
function languagesText(codes) {
  if (!codes?.length) return '';
  try {
    languageNames ??= new Intl.DisplayNames([document.documentElement.lang || 'en-US'], { type: 'language' });
    return new Intl.ListFormat(document.documentElement.lang || 'en-US', { type: 'conjunction' }).format(
      codes.map((code) => languageNames.of(code) ?? code),
    );
  } catch {
    return codes.join(', ');
  }
}

/**
 * A date and time, as the page's language writes them.
 *
 * @param {number} time ms since 1970
 * @returns {string}
 */
function dateTime(time) {
  try {
    return new Date(time).toLocaleString(document.documentElement.lang || undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return new Date(time).toLocaleString();
  }
}

/**
 * One list: its name, what it's for, its version and when it was updated
 * (its own date line, or when it changed), its homepage (opened in a tab
 * beside this one), its tags, and its switch; one added by address, its
 * address and Remove.
 *
 * @param {ShownList} list one of state.adblock.lists
 * @param {boolean} withCategory its category's name said too (on the overview)
 * @returns {HTMLElement}
 */
function listRow(list, withCategory) {
  const a = state.adblock;
  const row = el('li', 'row list');
  const category = a.categories.find((c) => c.id === list.category);
  row.dataset.keywords = [
    t('settings-adblock-list-keywords'),
    category?.name ?? '',
    ...list.tags.map((tag) => tag.name),
    languagesText(list.languages),
  ].join(' ');
  const text = el('div', 'text');
  // (Its name, and its tags while they're in English, read in their own direction: "#ads", not "ads#".)
  const name = el('div', 'name');
  name.append(el('bdi', '', list.name));
  text.append(name);
  if (list.about) text.append(el('div', 'about', list.about));
  if (list.custom) text.append(el('div', 'about path', list.url));
  if (list.languages.length)
    text.append(el('div', 'about', t('settings-adblock-for-languages', { languages: languagesText(list.languages) })));
  const container = list.includedIn && a.lists.find((other) => other.key === list.includedIn);
  if (container) text.append(el('div', 'about', t('settings-adblock-included-in', { list: container.name })));
  const facts = [];
  if (withCategory && category) facts.push(category.name);
  if (list.version) facts.push(t('settings-adblock-version', { version: list.version }));
  if (list.updatedAt) facts.push(t('settings-adblock-list-updated', { when: dateTime(list.updatedAt) }));
  if (list.rules) facts.push(t('settings-adblock-filter-count', { count: list.rules }));
  else if (list.on && !list.checkedAt) facts.push(t('settings-adblock-not-fetched'));
  if (facts.length) text.append(el('div', 'about facts', facts.join(' · ')));
  if (list.insecure) text.append(el('div', 'about error', t('settings-adblock-http-off')));
  else if (list.error) text.append(el('div', 'about error', t('settings-adblock-last-error', { error: list.error })));
  const extra = el('div', 'list-extra');
  if (!list.custom && /^https:\/\//i.test(list.homepage)) {
    const home = el('a', 'homepage', t('settings-adblock-homepage'));
    home.href = list.homepage;
    home.dataset.key = `home:${list.key}`;
    home.setAttribute('aria-label', t('settings-adblock-homepage-label', { list: list.name }));
    home.addEventListener('click', (event) => {
      event.preventDefault();
      settings.act('open-link', { url: list.homepage });
    });
    extra.append(home);
  }
  for (const tag of list.tags) {
    const span = el('span', 'tag', `#${tag.name}`);
    span.dir = 'auto';
    extra.append(span);
  }
  if (extra.childElementCount) text.append(extra);
  row.append(text);
  if (list.custom) {
    const remove = el('button', 'button', t('settings-adblock-remove'));
    remove.type = 'button';
    remove.dataset.key = `remove:${list.key}`;
    remove.setAttribute('aria-label', t('settings-adblock-remove-label', { list: list.name }));
    remove.addEventListener('click', async () => {
      remove.disabled = true;
      await settings.act('adblock-remove-list', { url: list.url }).catch(() => {});
    });
    row.append(remove);
  }
  const toggle = el('input', 'toggle');
  toggle.type = 'checkbox';
  toggle.checked = list.on;
  toggle.disabled = Boolean(list.insecure);
  toggle.dataset.key = `on:${list.key}`;
  toggle.setAttribute('aria-label', t('settings-adblock-use-label', { list: list.name }));
  toggle.addEventListener('change', () =>
    settings.act('adblock-list-on', { key: list.key, on: toggle.checked }).catch(() => {}),
  );
  row.append(toggle);
  return row;
}

/**
 * The overview, or a category's page (#adblock/<its id>): the overview
 * while the settings are searched. Coming to a page, its heading has the
 * focus; back, the category it was.
 *
 * @param {{ section: string, sub: string }} [previous] the route left, when
 *   it's the address that changed; none: the focus stays where it is
 */
function showAdblockPage(previous) {
  const id = route.section === 'adblock' && !query ? route.sub : '';
  const known = !state || state.adblock.categories.some((c) => c.id === id);
  const open = Boolean(id) && known;
  $('adblock-main').hidden = open;
  $('adblock-page').hidden = !open;
  if (open && id !== pageCategory) {
    pageCategory = id;
    listViews.page = { text: '', show: 'all' };
    $('adblock-page-find').value = '';
    showChoice($('adblock-page-show'), 'all');
    $('adblock-custom').hidden = id !== 'custom';
    $('adblock-add-note').textContent = '';
  }
  if (!open && !query) pageCategory = ''; // (kept while the settings are searched, to come back to)
  $('adblock-page-find').setAttribute(
    'data-l10n-args',
    JSON.stringify({ category: state?.adblock.categories.find((c) => c.id === id)?.name ?? '' }),
  );
  if (state) renderAdblockLists();
  if (route.section !== 'adblock' || previous?.section !== 'adblock' || previous.sub === route.sub) return;
  if (open) $('adblock-page-name').focus({ preventScroll: true });
  else if (previous.sub)
    /** @type {HTMLElement|null} */ (
      document.querySelector(`#adblock-categories a[href="#adblock/${CSS.escape(previous.sub)}"]`)
    )?.focus();
}

/**
 * A segmented choice showing `value` as the one chosen (none, if no button of
 * its has it).
 *
 * @param {HTMLElement} segmented
 * @param {string} value a button's data-value
 */
function showChoice(segmented, value) {
  for (const b of segmented.querySelectorAll('button'))
    b.setAttribute('aria-checked', String(b.dataset.value === value));
}

// Each search over the lists: as typed (Esc empties it), and All, On or Off.
for (const [view, find, show] of /** @type {['main'|'page', string, string][]} */ ([
  ['main', 'adblock-find', 'adblock-show'],
  ['page', 'adblock-page-find', 'adblock-page-show'],
])) {
  const input = /** @type {HTMLInputElement} */ ($(find));
  input.addEventListener('input', () => {
    listViews[view].text = input.value;
    renderAdblockLists();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !input.value) return;
    input.value = '';
    listViews[view].text = '';
    renderAdblockLists();
    event.preventDefault();
  });
  const segmented = $(show);
  showChoice(segmented, 'all');
  segmented.addEventListener('click', (event) => {
    const button = /** @type {HTMLElement|null} */ (
      /** @type {Element} */ (event.target).closest('button[data-value]')
    );
    if (!button) return;
    showChoice(segmented, button.dataset.value);
    listViews[view].show = button.dataset.value;
    renderAdblockLists();
  });
  arrowsMove(segmented);
}

// The security level (the one last chosen shown): another chosen is asked
// about first, in the window's own dialog, as it replaces the lists and
// options chosen here. Arrow keys only move along it, choosing nothing.
const levels = $('security-level');
let choosingLevel = false;
levels.addEventListener('click', async (event) => {
  const button = /** @type {HTMLElement|null} */ (/** @type {Element} */ (event.target).closest('button[data-value]'));
  if (!button || choosingLevel) return;
  choosingLevel = true;
  try {
    await settings.act('security-level', { level: button.dataset.value });
  } catch {}
  choosingLevel = false;
  showChoice(levels, state?.privacy.securityLevel ?? '');
});
levels.addEventListener('keydown', (event) => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  const buttons = [...levels.querySelectorAll('button')];
  const at = buttons.indexOf(/** @type {HTMLButtonElement} */ (document.activeElement));
  const forward = getComputedStyle(levels).direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  buttons[(at + (event.key === forward ? 1 : -1) + buttons.length) % buttons.length].focus();
  event.preventDefault();
});

let filtersChanged = false; // (the user's filters changed in the box, not saved yet)
$('adblock-filters').addEventListener('input', () => {
  filtersChanged = $('adblock-filters').value !== state?.adblock.filters;
  $('adblock-filters-save').disabled = !filtersChanged;
  $('adblock-filters-note').textContent = filtersChanged ? t('settings-not-saved') : '';
});
$('adblock-filters-save').addEventListener('click', async () => {
  const button = $('adblock-filters-save');
  button.disabled = true;
  const result = await settings
    .act('adblock-filters', { text: $('adblock-filters').value })
    .catch((error) => ({ error: String(error) }));
  if (result?.error) {
    $('adblock-filters-note').textContent = result.error;
    button.disabled = false;
    return;
  }
  filtersChanged = false;
  await refresh();
});
$('adblock-update').addEventListener('click', async () => {
  $('adblock-update').disabled = true;
  await settings.act('adblock-update').catch(() => {});
});
// A list added by its address: a web address (http or https) first, or
// what's wrong is said under it, before it's fetched.
$('adblock-add-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = $('adblock-add-url');
  const button = $('adblock-add');
  const note = $('adblock-add-note');
  let problem = '';
  try {
    if (!/^https?:$/.test(new URL(input.value.trim()).protocol)) problem = t('settings-adblock-not-https');
  } catch {
    problem = t('settings-adblock-not-an-address');
  }
  markInvalid(input, Boolean(problem));
  if (problem) {
    note.textContent = problem;
    return input.focus();
  }
  button.disabled = true;
  note.textContent = t('settings-adblock-adding');
  const result = await settings
    .act('adblock-add-list', { url: input.value.trim() })
    .catch((error) => ({ error: String(error) }));
  button.disabled = false;
  if (result?.error) {
    note.textContent = result.error;
    input.setAttribute('aria-invalid', 'true');
    return;
  }
  input.value = '';
  note.textContent = t('settings-adblock-list-added');
});
$('adblock-add-url').addEventListener('input', () => $('adblock-add-url').removeAttribute('aria-invalid'));

/**
 * A field said to hold what can't be used (aria-invalid), or not.
 *
 * @param {HTMLElement} input
 * @param {boolean} bad
 */
function markInvalid(input, bad) {
  if (bad) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}
