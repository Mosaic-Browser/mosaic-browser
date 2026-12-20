// @ts-check
/**
 * @file
 * The settings page: site settings. The sites something's kept for, and one
 * site's page: what's decided for it, its saved sandboxes, the user's own ad
 * blocking filters that name it, and its cookies and data.
 */

/**
 * What's been decided for each site, in a word or two.
 *
 * @param {SiteItem} item one thing kept for a site: { type, value, label... }
 * @returns {string} '' for a type that isn't known
 */
function summary(item) {
  switch (item.type) {
    case 'shields':
      return t('settings-site-shields-summary');
    case 'popups':
      return t('settings-site-popups-summary');
    case 'leave':
      return t('settings-site-leave-summary');
    case 'cookies':
      return item.value === 'block'
        ? t('settings-site-cookies-blocked-summary')
        : t('settings-site-cookies-session-summary');
    case 'forget':
      return t('settings-site-forget-summary');
    case 'sandbox':
      return item.value === 'private' ? t('settings-site-private-summary') : t('settings-site-sandbox-summary');
    case 'extensions':
      return t('settings-site-extensions-summary');
    case 'permission':
      return t(item.value === 'allow' ? 'settings-site-permission-allowed' : 'settings-site-permission-blocked', {
        permission: item.label,
      });
    case 'zoom':
      return t('settings-site-zoom-summary', { zoom: item.value });
  }
  return '';
}

/** The list of sites something's been changed for (the Sites section). */
/**
 * Saved sandboxes listed in `card`: each with its name (its first letter
 * in its colour), the sites it's for, and buttons to rename and delete it
 * (the window asks first).
 *
 * @param {HTMLElement} card
 * @param {SettingsState["keptSandboxes"]} list of state.keptSandboxes
 */
function fillKept(card, list) {
  card.replaceChildren();
  for (const k of list) {
    const row = el('div', 'row');
    const mark = el('span', 'site-icon kept-mark', ([...k.name][0] ?? '?').toUpperCase());
    mark.style.setProperty('--kept', k.color);
    const text = el('div', 'text');
    text.append(
      el('div', 'name', k.name),
      el('div', 'about', k.sites.length ? k.sites.join(', ') : t('settings-kept-no-sites')),
    );
    const button = (/** @type {string} */ label, /** @type {string} */ act) => {
      const b = el('button', 'button', t(label));
      b.type = 'button';
      b.setAttribute('aria-label', `${t(label)}: ${k.name}`);
      b.addEventListener('click', () => settings.act(act, { id: k.id }));
      return b;
    };
    row.append(
      mark,
      text,
      button('settings-kept-rename', 'kept-rename'),
      button('settings-kept-delete', 'kept-delete'),
    );
    card.append(row);
  }
}

function renderSites() {
  // (The saved sandboxes, over the sites; none: not shown.)
  $('kept-list').hidden = !(state.keptSandboxes ?? []).length;
  fillKept($('kept-card'), state.keptSandboxes ?? []);
  const card = $('sites-card');
  const focused = document.activeElement?.closest('#sites-card a')?.getAttribute('href');
  card.replaceChildren();
  if (!state.sites.length) {
    const row = el('div', 'row empty');
    row.append(el('div', 'text', t('settings-sites-none')));
    card.append(row);
  }
  for (const { site, items } of state.sites) {
    const row = el('a', 'row link');
    row.href = `#sites/${encodeURIComponent(site)}`;
    const text = el('div', 'text');
    text.append(el('div', 'name', site), el('div', 'about', items.map(summary).join(' · ')));
    row.append(el('span', 'site-icon', site[0] ?? '?'), text, chevron());
    card.append(row);
  }
  if (focused) /** @type {HTMLElement|null} */ (card.querySelector(`a[href="${CSS.escape(focused)}"]`))?.focus();
  if (route.section === 'sites' && route.sub) renderSite(route.sub);
}

// One site (#sites/example.com): every setting kept for it, to change, and
// what any site has (ad blocking, pop-ups) though it's as it is for all.
// What's been put back as it was stays shown while the site is (`shown`),
// so the rows don't move from under the pointer.
/** @type {{ site: string|null, items: Map<string, SiteItem> }} */
let shown = { site: null, items: new Map() };
/** @type {Record<string, boolean|string|number>} */
const DEFAULTS = {
  shields: true,
  popups: false,
  leave: true,
  cookies: 'allow',
  forget: false,
  sandbox: 'none',
  extensions: false,
  permission: 'ask',
  zoom: 100,
};
/**
 * What tells one thing kept for a site from the others: its type and, if it has
 * one, its kind.
 *
 * @param {SiteItem} item one thing kept for a site: { type, kind... }
 * @returns {string} "type:kind" ("type:" with no kind)
 */
const itemId = (item) => `${item.type}:${item.kind ?? ''}`;

/**
 * One site's page: everything kept for it, each to change or reset.
 *
 * @param {string} site its name (example.com)
 */
function renderSite(site) {
  if (shown.site !== site) shown = { site, items: new Map() };
  const group = state.sites.find((g) => g.site === site);
  const now = new Map((group?.items ?? []).map((item) => [itemId(item), item]));
  // (Ad blocking, pop-ups, cookies and forgetting: every site has them.)
  for (const [type, label] of [
    ['shields', 'settings-site-shields-label'],
    ['popups', 'settings-site-popups-name'],
    ['cookies', 'settings-site-cookies-name'],
    ['forget', 'settings-site-forget-summary'],
    ['sandbox', 'settings-site-sandbox-summary'],
    ['extensions', 'settings-site-extensions-summary'],
  ]) {
    const id = `${type}:`;
    if (!shown.items.has(id)) shown.items.set(id, { type, key: site, label: t(label) });
  }
  for (const [id, item] of now) shown.items.set(id, item);
  $('site-name').textContent = site;
  const card = $('site-card');
  const focused = /** @type {HTMLElement|null} */ (document.activeElement?.closest('#site-card [data-item]'))?.dataset
    .item;
  card.replaceChildren();
  const order = ['shields', 'popups', 'cookies', 'forget', 'sandbox', 'extensions', 'leave', 'permission', 'zoom'];
  const items = [...shown.items.values()].sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  for (const item of items) {
    const current = now.get(itemId(item));
    const value = current ? current.value : DEFAULTS[item.type];
    const row = siteRow(item, value);
    row.dataset.item = itemId(item);
    card.append(row);
  }
  if (focused)
    /** @type {HTMLElement|null} */ (
      card.querySelector(`[data-item="${CSS.escape(focused)}"]`)?.querySelector('input, select, button')
    )?.focus();
  $('site-reset').disabled = now.size === 0;
  // (The saved sandboxes that are for it.)
  const tied = (state.keptSandboxes ?? []).filter((k) => k.sites.includes(site));
  $('site-kept').hidden = !tied.length;
  fillKept($('site-kept-card'), tied);
  renderSiteFilters(site);
  renderCookies(site);
}

/**
 * Whether `domain` (as a filter names it) is `site`'s: the site itself, one
 * of its subdomains, or a domain it's under.
 *
 * @param {string} domain
 * @param {string} site
 * @returns {boolean}
 */
const ofSite = (domain, site) => {
  const d = domain.toLowerCase().replace(/^\*\./, '').replace(/\.\*$/, '');
  return Boolean(d) && (d === site || d.endsWith(`.${site}`) || site.endsWith(`.${d}`));
};

/**
 * Which of the user's own filters (one a line) name `site`, each with what it
 * does: a hiding rule for it (example.com##.banner, and its exceptions and
 * scriptlets), and a rule for requests to it, or for its pages ($domain=).
 * Rules for every site, and ones that leave it out (~example.com), aren't its.
 *
 * @param {string} text the user's filters
 * @param {string} site
 * @returns {{ line: string, kind: string }[]} kind: 'hides', 'shows',
 *   'script', 'blocks' or 'allows'
 */
function filtersFor(text, site) {
  const found = [];
  for (const raw of String(text ?? '').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('!') || line.startsWith('[')) continue;
    const cosmetic = /^([^#]*?)(#@?[$%?]{0,2}#)(.*)$/.exec(line);
    if (cosmetic) {
      const domains = cosmetic[1]
        .split(',')
        .map((d) => d.trim())
        .filter((d) => d && !d.startsWith('~'));
      if (!domains.some((d) => ofSite(d, site))) continue;
      const kind = cosmetic[2].includes('@')
        ? 'shows'
        : cosmetic[2].includes('$') || cosmetic[3].startsWith('+js(')
          ? 'script'
          : 'hides';
      found.push({ line, kind });
      continue;
    }
    const allows = line.startsWith('@@');
    const body = allows ? line.slice(2) : line;
    const at = body.lastIndexOf('$');
    const options = at > 0 && /^[\w~-]/.test(body.slice(at + 1)) ? body.slice(at + 1).split(',') : [];
    const pattern = options.length ? body.slice(0, at) : body;
    const host = /^\|\|([^/^$|*:]+)/.exec(pattern)?.[1] ?? '';
    const pages = options
      .flatMap((o) => (/^(domain|from)=/.test(o) ? o.split('=')[1].split('|') : []))
      .filter((d) => d && !d.startsWith('~'));
    if ((host && ofSite(host, site)) || pages.some((d) => ofSite(d, site)))
      found.push({ line, kind: allows ? 'allows' : 'blocks' });
  }
  return found;
}

/**
 * The user's own ad blocking filters that name `site` (filtersFor), each with
 * what it does and a button that takes it out of them (saved at once, as
 * Your filters' Save would). None: not shown.
 *
 * @param {string} site
 */
function renderSiteFilters(site) {
  const mine = filtersFor(state.adblock?.filters, site);
  $('site-filters').hidden = !mine.length;
  if (!mine.length) return;
  $('site-filters-lead').textContent = t('settings-site-filters-lead', { site });
  const card = $('site-filters-card');
  const focused = /** @type {HTMLElement|null} */ (document.activeElement?.closest('#site-filters-card [data-line]'))
    ?.dataset.line;
  card.replaceChildren();
  for (const { line, kind } of mine) {
    const row = el('div', 'row');
    row.dataset.line = line;
    const text = el('div', 'text');
    text.append(el('div', 'name filter-text', line), el('div', 'about', t(`settings-site-filter-${kind}`)));
    const remove = el('button', 'button', t('settings-site-filter-remove'));
    remove.type = 'button';
    remove.setAttribute('aria-label', t('settings-site-filter-remove-label', { filter: line }));
    remove.addEventListener('click', async () => {
      remove.disabled = true;
      const lines = String(state.adblock.filters ?? '').split('\n');
      const at = lines.findIndex((l) => l.trim() === line);
      if (at !== -1) lines.splice(at, 1);
      const result = await settings
        .act('adblock-filters', { text: lines.join('\n') })
        .catch((error) => ({ error: String(error) }));
      if (result?.error) {
        remove.disabled = false;
        return;
      }
      // (Changes in the Your filters box not saved yet: kept there, without it too.)
      if (filtersChanged) {
        const box = $('adblock-filters');
        const kept = box.value.split('\n');
        const i = kept.findIndex((l) => l.trim() === line);
        if (i !== -1) kept.splice(i, 1);
        box.value = kept.join('\n');
      }
      await refresh();
    });
    row.append(text, remove);
    card.append(row);
  }
  if (focused)
    /** @type {HTMLElement|null} */ (card.querySelector(`[data-line="${CSS.escape(focused)}"] button`))?.focus();
}

// One site's cookies (outside sandboxes and private tabs), each to delete:
// its name, where it's sent, when it goes.
let cookiesFor = null;
/**
 * One site's cookies (outside sandboxes and private tabs), each to delete: its
 * name, where it's sent, when it goes. (Not drawn if another site's were asked
 * for meanwhile.)
 *
 * @param {string} site its name (example.com)
 */
async function renderCookies(site) {
  cookiesFor = site;
  const cookies = await settings.act('site-cookie-list', { site }).catch(/** @returns {*[]} */ () => []);
  if (cookiesFor !== site) return;
  const card = $('site-cookies');
  card.replaceChildren();
  $('site-cookies-lead').textContent = cookies.length
    ? t('settings-site-cookies-lead', { count: cookies.length, site })
    : t('settings-site-cookies-none', { site });
  $('site-cookies-delete').disabled = !cookies.length;
  for (const cookie of cookies) {
    const row = el('div', 'row');
    const text = el('div', 'text');
    const goes = cookie.expires
      ? t('settings-cookie-until', { date: new Date(cookie.expires).toLocaleDateString() })
      : t('settings-cookie-session');
    const where = `${cookie.host}${cookie.path === '/' ? '' : cookie.path}`;
    text.append(
      el('div', 'name', cookie.name || t('settings-cookie-no-name')),
      el(
        'div',
        'about',
        [where, goes, cookie.partitionedOn ? t('settings-cookie-partitioned', { site: cookie.partitionedOn }) : '']
          .filter(Boolean)
          .join(' · '),
      ),
    );
    const remove = el('button', 'button', t('settings-cookie-delete'));
    remove.type = 'button';
    remove.setAttribute('aria-label', t('settings-cookie-delete-label', { cookie: cookie.name }));
    remove.addEventListener('click', async () => {
      await settings.act('site-cookie-delete', { key: cookie.key });
      renderCookies(site);
    });
    row.append(text, remove);
    card.append(row);
  }
}

$('site-cookies-delete').addEventListener('click', async () => {
  await settings.act('site-cookies-delete', { site: shown.site });
  renderCookies(shown.site);
});
$('site-clear-data').textContent = t('settings-site-clear-data');
$('site-clear-data').addEventListener('click', async () => {
  const button = $('site-clear-data');
  button.disabled = true;
  button.textContent = t('settings-clearing');
  try {
    const result = await settings.act('site-clear-data', { site: shown.site });
    button.textContent = result?.cleared === false ? t('settings-clear-failed') : t('settings-cleared');
  } finally {
    setTimeout(() => {
      button.textContent = t('settings-site-clear-data');
      button.disabled = false;
    }, 1500);
    renderCookies(shown.site);
  }
});

/**
 * A row for one thing kept for a site (`item`): a switch, a choice, or its
 * zoom, and what changing it does.
 *
 * @param {SiteItem} item { type, key, kind, label... }
 * @param {*} value a boolean, a string or a number, as its type has: what's kept for it now, or what every
 *   site has (`DEFAULTS`)
 * @returns {HTMLElement} an empty one for a type that isn't known
 */
function siteRow(item, value) {
  /** @type {(type: string, v?: *) => Promise<*>} (no value: as every site has it) */
  const act = (type, v) => settings.act(type, { key: item.key, kind: item.kind, value: v });
  const text = el('div', 'text');
  const name = el('div', 'name');
  const about = el('div', 'about');
  text.append(name, about);
  switch (item.type) {
    case 'shields':
    case 'popups':
    case 'leave': {
      const row = el('label', 'row');
      const toggle = el('input', 'toggle');
      toggle.type = 'checkbox';
      toggle.checked = Boolean(value);
      name.textContent = /** @type {Record<string, string>} */ ({
        shields: t('settings-site-shields-name'),
        popups: t('settings-site-popups-name'),
        leave: t('settings-site-leave-name'),
      })[item.type];
      about.textContent = /** @type {Record<string, string>} */ ({
        shields: value ? t('settings-site-shields-on') : t('settings-site-shields-off'),
        popups: value ? t('settings-site-popups-on') : t('settings-site-popups-off'),
        leave: value ? t('settings-site-leave-on') : t('settings-site-leave-off'),
      })[item.type];
      toggle.addEventListener('change', () => act(`site-${item.type}`, toggle.checked));
      row.append(text, toggle);
      return row;
    }
    case 'extensions': {
      const row = el('label', 'row');
      const toggle = el('input', 'toggle');
      toggle.type = 'checkbox';
      toggle.checked = Boolean(value);
      name.textContent = t('settings-site-extensions-name');
      about.textContent = value ? t('settings-site-extensions-on') : t('settings-site-extensions-off');
      toggle.addEventListener('change', () => act('site-extensions', toggle.checked));
      row.append(text, toggle);
      return row;
    }
    case 'forget': {
      const row = el('label', 'row');
      const toggle = el('input', 'toggle');
      toggle.type = 'checkbox';
      toggle.checked = Boolean(value);
      name.textContent = t('settings-site-forget-name');
      about.textContent = value ? t('settings-site-forget-on') : t('settings-site-forget-off');
      toggle.addEventListener('change', () => act('site-forget', toggle.checked));
      row.append(text, toggle);
      return row;
    }
    case 'sandbox': {
      const row = el('div', 'row');
      name.textContent = t('settings-site-sandbox-name');
      about.textContent =
        /** @type {Record<string, string>} */ ({
          none: t('settings-site-sandbox-none-about'),
          sandbox: t('settings-site-sandbox-sandbox-about'),
          private: t('settings-site-sandbox-private-about'),
        })[value] ?? '';
      const select = el('select', 'select');
      select.setAttribute('aria-label', t('settings-site-sandbox-name'));
      for (const [v, label] of [
        ['none', 'settings-site-sandbox-none'],
        ['sandbox', 'settings-site-sandbox-sandbox'],
        ['private', 'settings-site-sandbox-private'],
      ])
        select.append(new Option(t(label), v));
      select.value = value;
      select.addEventListener('change', () => act('site-sandbox', select.value));
      row.append(text, select);
      return row;
    }
    case 'cookies': {
      const row = el('div', 'row');
      name.textContent = t('settings-site-cookies-name');
      about.textContent =
        /** @type {Record<string, string>} */ ({
          allow: t('settings-site-cookies-allow-about'),
          session: t('settings-site-cookies-session-about'),
          block: t('settings-site-cookies-block-about'),
        })[value] ?? '';
      const select = el('select', 'select');
      select.setAttribute('aria-label', t('settings-site-cookies-name'));
      for (const [v, label] of [
        ['allow', 'settings-site-cookies-allow'],
        ['session', 'settings-site-cookies-session'],
        ['block', 'settings-site-cookies-block'],
      ])
        select.append(new Option(t(label), v));
      select.value = value;
      select.addEventListener('change', () => act('site-cookies', select.value));
      row.append(text, select);
      return row;
    }
    case 'permission': {
      const row = el('div', 'row');
      name.textContent = item.label;
      about.textContent = item.app ? t('settings-site-permission-app-about') : t('settings-site-permission-about');
      const select = el('select', 'select');
      select.setAttribute('aria-label', item.label);
      // (A site's asking to handle links: only ever refused, or asked again.)
      for (const [v, label] of [
        ['ask', 'settings-site-permission-ask'],
        ...(item.blockOnly ? [] : [['allow', 'settings-site-permission-allow']]),
        ['block', 'settings-site-permission-block'],
      ])
        select.append(new Option(t(label), v));
      select.value = value;
      select.addEventListener('change', () => act('site-permission', select.value === 'ask' ? null : select.value));
      row.append(text, select);
      return row;
    }
    case 'zoom': {
      const row = el('div', 'row');
      name.textContent = t('settings-site-zoom-name');
      about.textContent = value === 100 ? t('settings-site-zoom-default') : t('settings-percent', { value });
      const button = el('button', 'button', t('settings-site-zoom-reset'));
      button.type = 'button';
      button.disabled = value === 100;
      button.addEventListener('click', () => act('site-zoom'));
      row.append(text, button);
      return row;
    }
  }
  return el('div');
}

$('site-reset').addEventListener('click', () => settings.act('site-reset', { site: shown.site }));
