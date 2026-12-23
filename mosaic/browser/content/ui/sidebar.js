// @ts-check
/**
 * @file
 * The sidebar (window/sidebar/): its panels' icons at the window's side
 * (the rail), and the panel beside them, sliding in as the window moves it.
 * Its own panels are drawn here (bookmarks, history, downloads, every
 * window's tabs, notes); a pinned site's page is the window's, placed over
 * the panel's body.
 */
Tooltips.setup(sidebar); // our hints for buttons (tooltips.js)

/**
 * The page's element with id `id`, as its HTML has it.
 *
 * @type {ElementById}
 */
const $ = (id) => /** @type {*} */ (document.getElementById(id));
const railEl = $('rail');
const panelEl = $('panel');
const handle = $('handle');
const ownPanels = $('own-panels');
const railLine = $('rail-line');
const sitesEl = $('sites');
const addSiteButton = $('add-site');
const siteNav = $('site-nav');
const backButton = $('site-back');
const forwardButton = $('site-forward');
const reloadButton = $('site-reload');
const titleEl = $('title');
const actionsEl = $('panel-actions');
const pinButton = $('pin');
const hideButton = $('hide');
const body = $('body');

/**
 * A 16 by 16 icon's markup: `paths` in an svg, with class `cls` if given.
 *
 * @param {string} paths the markup of what it draws (one of GLYPHS)
 * @param {string} [cls='']
 * @returns {string}
 */
const SVG = (paths, cls = '') =>
  `<svg ${cls ? `class="${cls}" ` : ''}viewBox="0 0 16 16" aria-hidden="true">${paths}</svg>`;
/** @type {Record<string, string>} */
const GLYPHS = {
  bookmarks: '<path d="M4.5 2.5h7a1 1 0 0 1 1 1v10l-4.5-3-4.5 3v-10a1 1 0 0 1 1-1z"/>',
  history: '<path d="M2.75 8a5.25 5.25 0 1 0 1.6-3.8"/><path d="M2.5 2.75v2.5H5M8 5.25V8l2 1.5"/>',
  downloads: '<path d="M8 2.5v7M5 6.5l3 3 3-3"/><path d="M3 11.5v1A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5v-1"/>',
  tabs: '<rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M2 6.5h12M6.5 3.5v3"/>',
  notes: '<path d="M4 2.5h5.5l2.5 2.5v8.5H4z"/><path d="M6 7.5h4M6 10h4M6 12.5h2"/>',
  gaming:
    '<path d="M5.25 4.75h5.5a3.75 3.75 0 0 1 3.66 4.56l-.43 1.93a1.75 1.75 0 0 1-2.93.86L9.5 10.5h-3l-1.55 1.6a1.75 1.75 0 0 1-2.93-.86l-.43-1.93A3.75 3.75 0 0 1 5.25 4.75z"/><path d="M5.25 6.75v2.5M4 8h2.5M10.5 7.25v.01M11.75 8.5v.01"/>',
  settings:
    '<path d="M12.76 6.82 14.33 7.05v1.9l-1.57.23-.56 1.35.95 1.27-1.35 1.35-1.27-.95-1.35.56-.23 1.57h-1.9l-.23-1.57-1.35-.56-1.27.95-1.35-1.35.95-1.27-.56-1.35-1.57-.23v-1.9l1.57-.23.56-1.35-.95-1.27 1.35-1.35 1.27.95 1.35-.56.23-1.57h1.9l.23 1.57 1.35.56 1.27-.95 1.35 1.35-.95 1.27z"/><circle cx="8" cy="8" r="2"/>',
  globe: '<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c1.9 1.7 1.9 10.3 0 12M8 2c-1.9 1.7-1.9 10.3 0 12"/>',
  folder:
    '<path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.5h5A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z"/>',
  newFolder:
    '<path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.5h5A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z"/><path d="M8 7v4M6 9h4"/>',
  chevron: '<path d="m6 4 4 4-4 4"/>',
  close: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>',
  page: '<path d="M9.5 2.5H12a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 12 13.5H4A1.5 1.5 0 0 1 2.5 12V9.5"/><path d="M2.5 2.5h5v5M2.5 7.5l5-5"/>',
  file: '<path d="M4 2.5h5.5l2.5 2.5v8.5H4z"/><path d="M9.5 2.5V5H12"/>',
  more: '<circle cx="3.5" cy="8" r=".75"/><circle cx="8" cy="8" r=".75"/><circle cx="12.5" cy="8" r=".75"/>',
  sound: '<path d="M3 6.25h2.25L8.5 3.5v9L5.25 9.75H3z"/><path d="M10.75 5.75a3.2 3.2 0 0 1 0 4.5"/>',
  asleep: '<path d="M12.5 9.6A5 5 0 1 1 6.4 3.5a4 4 0 0 0 6.1 6.1z"/>',
  sandbox: '<path d="M8 2 13.5 5v6L8 14l-5.5-3V5z"/><path d="M2.5 5 8 8l5.5-3M8 8v6"/>',
  cancel: '<circle cx="8" cy="8" r="5.75"/><path d="M6 6l4 4M10 6l-4 4"/>',
  pause: '<path d="M5.5 3.5v9M10.5 3.5v9"/>',
  resume: '<path d="M5 3.25v9.5L12.5 8z"/>',
  stop: '<rect x="4" y="4" width="8" height="8" rx="1.5"/>',
  pin: '<path d="M5.5 2h5l-.6 4.2L12 8.5H4l2.1-2.3z"/><path d="M8 8.5V14"/>',
  media: MediaRows.GLYPHS.note,
};

/**
 * A panel's body, once it's made: `fill()` asks for what it shows and draws
 * it again; the Notes panel's `hostChanged()`: the page in front is on
 * another site now.
 *
 * @typedef {{ fill: () => (void|Promise<void>), hostChanged?: () => void }} Mounted
 */
/**
 * A button in a panel's header: its hint (sidebar.ftl's id), its icon (one
 * of GLYPHS), and what it does (`el`: the button).
 *
 * @typedef {{ id: string, tip: string, glyph: string, run: (el: HTMLElement) => void }} PanelAction
 */
/**
 * One of those buttons, with what it does kept on it.
 *
 * @typedef {HTMLButtonElement & { run?: PanelAction["run"] }} ActionButton
 */
/**
 * One of the sidebar's own panels.
 *
 * @typedef {{ title: string, mount: (into: HTMLElement) => Mounted, actions: PanelAction[] }} OwnPanel
 */
/**
 * A list of rows (list()), with what's kept on it while a button's held down
 * in it: that one is (`held`), what to draw once it's let go (`later`), and
 * how, if not by redraw (`redrawWith`).
 *
 * @typedef {HTMLUListElement & { held?: boolean, later?: ((into?: DocumentFragment) => void)|null,
 *   redrawWith?: typeof keepRows }} RowList
 */
/**
 * A row of a list kept in place as it changes (keepRows): what its buttons
 * and a click on it do, as text, which says whether it can be.
 *
 * @typedef {HTMLElement & { shape?: string }} KeptRow
 */
/**
 * A node of a row, as morphRow changes it in place: text, or an element,
 * whose own things are read of it only where it's one.
 *
 * @typedef {Node & Partial<HTMLElement>} RowNode
 */
/**
 * One of a row's buttons: its icon (one of GLYPHS), its hint, what it does.
 *
 * @typedef {{ glyph: string, tip: string, run: () => void }} RowAct
 */

// What the sidebar has of its own: its title, its icon, what's in its
// header (their text: sidebar.ftl's ids), and how its body's made (mount:
// { fill }, filled again as what it shows changes).
/** @type {Record<string, OwnPanel>} */
const PANELS = {
  bookmarks: {
    title: 'sidebar-bookmarks',
    mount: mountBookmarks,
    actions: [
      { id: 'new-folder', tip: 'sidebar-bookmarks-new-folder', glyph: 'newFolder', run: () => sidebar.newFolder(null) },
    ],
  },
  history: {
    title: 'sidebar-history',
    mount: mountHistory,
    actions: [{ id: 'all', tip: 'sidebar-history-all', glyph: 'page', run: () => sidebar.openPage('history') }],
  },
  downloads: {
    title: 'sidebar-downloads',
    mount: mountDownloads,
    actions: [{ id: 'all', tip: 'sidebar-downloads-all', glyph: 'page', run: () => sidebar.openPage('downloads') }],
  },
  tabs: { title: 'sidebar-tabs', mount: mountTabs, actions: [] },
  notes: { title: 'sidebar-notes', mount: mountNotes, actions: [] },
  media: { title: 'sidebar-media', mount: mountMedia, actions: [] },
  gaming: {
    title: 'sidebar-gaming',
    mount: mountGaming,
    actions: [
      { id: 'settings', tip: 'shell-gaming-settings', glyph: 'settings', run: () => sidebar.gamingAct('settings') },
    ],
  },
};

/** @type {SidebarViewState|null} */
let state = null;
/** @type {SidebarGeometry|null} */
let geometry = null;
/** @type {string|null} */
let shown = null; // the panel the body's drawn for
let shownElsewhere = false; // and whether it was drawn as in another window (a custom panel's)
/** @type {Mounted|null} */
let current = null; // its { fill }, while it shows

/**
 * The pinned site that panel `panel` is (`site:<id>`): its id. Null for one of
 * the sidebar's own panels, or none.
 *
 * @param {string|null} panel
 * @returns {string|null}
 */
const siteOf = (panel) => (typeof panel === 'string' && panel.startsWith('site:') ? panel.slice(5) : null);
/**
 * Where the pointer was at `e`, in the page: where a right-click's menu opens.
 *
 * @param {MouseEvent} e
 * @returns {{ x: number, y: number }}
 */
const pointOf = (e) => ({ x: e.clientX, y: e.clientY });
/**
 * The point just under the middle of `el`, in the page: where a button's menu
 * opens.
 *
 * @param {Element} el
 * @returns {{ x: number, y: number }}
 */
const below = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left + r.width / 2, y: r.bottom + 4 };
};
/**
 * The host of address `url`, without a `www.` before it ('' if it isn't an
 * address).
 *
 * @param {string} url
 * @returns {string}
 */
const hostOf = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
};

// ---- Where it is, and its state ----

/**
 * `el` put where `r` is in the page.
 *
 * @param {HTMLElement} el
 * @param {{ x: number, y: number, width: number, height: number }} r
 */
function place(el, r) {
  el.style.left = `${r.x}px`;
  el.style.top = `${r.y}px`;
  el.style.width = `${r.width}px`;
  el.style.height = `${r.height}px`;
}

// Where its icons are, and its panel, each as far as it's slid out and as
// faded in (the window steps them).
sidebar.onGeometry((g) => {
  geometry = g;
  if (!g) return;
  setSide(g.side);
  place(railEl, g.rail);
  railEl.style.opacity = g.railProgress < 1 ? String(Math.max(0, g.railProgress)) : '';
  place(panelEl, g.panel);
  panelEl.style.opacity = g.progress < 1 ? String(Math.max(0, g.progress)) : '';
  panelEl.hidden = !g.open;
  handle.hidden = !g.open;
  place(handle, g.handle);
  handle.setAttribute('aria-valuenow', String(g.panel.width));
});

/**
 * The page laid out for the side of the window the sidebar's at (the body's
 * class `left` or `right`).
 *
 * @param {string} side 'left'; anything else: the right
 */
function setSide(side) {
  document.body.classList.toggle('left', side === 'left');
  document.body.classList.toggle('right', side !== 'left');
}

sidebar.onState((next) => {
  const hostBefore = state?.host;
  const wasOpen = Boolean(state?.open);
  state = next;
  setSide(state.side);
  handle.setAttribute('aria-valuemin', String(state.sizes?.minWidth ?? 280));
  handle.setAttribute('aria-valuemax', String(state.sizes?.maxWidth ?? 900));
  renderRailToggle();
  renderRail();
  renderHeader();
  if (!state.out) {
    shown = null;
    current = null;
    return;
  }
  // (Drawn as it's chosen, ready before it slides out.)
  if (state.panel !== shown || Boolean(state.elsewhere) !== shownElsewhere) {
    shown = state.panel;
    renderBody();
  } else if (shown === 'notes' && hostBefore !== state.host) {
    current?.hostChanged?.();
  } else if (state.open && !wasOpen) {
    current?.fill(); // (what changed while it was away: it isn't told then)
  }
});

sidebar.onChanged((kind) => {
  if (kind === shown) current?.fill();
});

sidebar.onFocus(() => {
  const target = /** @type {HTMLElement|null} */ (
    (state?.open && body.querySelector('input, textarea, .row')) ||
      document.querySelector('.rail-button.chosen') ||
      document.querySelector('.rail-button:not([hidden])')
  );
  target?.focus();
});

// ---- The rail ----

// In a split the toolbar's folded away, and the sidebar's button with it:
// the button's atop the icons instead (and in the split's corner while
// they're put away: ui/shell.js).
const railToggle = $('rail-toggle');
const toggleLine = $('toggle-line');
railToggle.addEventListener('click', () => sidebar.toggle());
/**
 * The sidebar's button atop its icons, from the state: there only in a split,
 * pressed while the icons are out.
 */
function renderRailToggle() {
  railToggle.hidden = toggleLine.hidden = !state.split;
  railToggle.classList.toggle('on', state.shown);
  railToggle.setAttribute('aria-pressed', String(state.shown));
}

/**
 * `items` as children of `container`, each made once (`make(item)`) and kept,
 * brought up to date (`update(el, item)`), in order.
 *
 * @template {{ id: string }} Item
 * @template {HTMLElement} El
 * @param {Element} container
 * @param {Item[]} items each with an `id`, which its element is found by
 * @param {(item: Item) => El} make
 * @param {(el: El, item: Item) => void} update
 */
function sync(container, items, make, update) {
  const byId = new Map(
    /** @type {El[]} */ ([...container.children]).map(/** @returns {[string, El]} */ (el) => [el.dataset.id, el]),
  );
  const wanted = items.map((item) => {
    const el = byId.get(item.id) ?? make(item);
    el.dataset.id = item.id;
    update(el, item);
    return el;
  });
  for (const el of byId.values()) if (!wanted.includes(el)) el.remove();
  wanted.forEach((el, i) => {
    if (container.children[i] !== el) container.insertBefore(el, container.children[i] ?? null);
  });
}

/**
 * The rail from the state: a button for each of the sidebar's own panels, then
 * one for each pinned site, in order, the one whose panel is open marked as
 * chosen.
 */
function renderRail() {
  sync(
    ownPanels,
    state.panels.map((id) => ({ id })),
    (item) => {
      const button = document.createElement('button');
      button.className = 'rail-button';
      button.innerHTML = SVG(GLYPHS[item.id] ?? GLYPHS.globe);
      button.addEventListener('click', () => sidebar.showPanel(button.dataset.id));
      button.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        sidebar.panelMenu(button.dataset.id, pointOf(e));
      });
      return button;
    },
    (button, item) => {
      button.dataset.tip = PANELS[item.id] ? t(PANELS[item.id].title) : item.id;
      button.setAttribute('aria-label', button.dataset.tip);
      button.classList.toggle('chosen', state.open && state.panel === item.id);
      button.setAttribute('aria-pressed', String(button.classList.contains('chosen')));
    },
  );
  railLine.classList.toggle('empty', !state.panels.length || !state.sites.length);
  sync(sitesEl, state.sites, makeSiteButton, updateSiteButton);
  // (Moved by the keyboard: it keeps it.)
  if (movedSite) {
    /** @type {HTMLElement|null} */ (sitesEl.querySelector(`[data-id="${CSS.escape(movedSite)}"]`))?.focus();
    movedSite = null;
  }
}

/** @type {string|null} A pinned site's id, just moved by the keyboard. */
let movedSite = null;

/**
 * A new button on the rail for a pinned site: its icon, badge and sandbox dot.
 * A click shows its panel, a right-click its menu; dragged up or down the rail,
 * or moved by Alt+Up and Alt+Down, it goes to another place among the sites.
 * Empty still: updateSiteButton fills it in.
 *
 * @param {SidebarSiteSummary} site the state's entry for it (not used here)
 * @returns {HTMLElement}
 */
function makeSiteButton(site) {
  const button = document.createElement('button');
  button.className = 'rail-button site';
  button.draggable = true;
  button.setAttribute('aria-keyshortcuts', 'Alt+ArrowUp Alt+ArrowDown');
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  img.addEventListener('error', () => {
    img.hidden = true;
    if (!button.querySelector('svg')) button.insertAdjacentHTML('afterbegin', SVG(GLYPHS.globe));
  });
  const badge = document.createElement('span');
  badge.className = 'badge';
  const dot = document.createElement('span');
  dot.className = 'sandbox';
  button.append(img, badge, dot);
  button.addEventListener('click', () => sidebar.showPanel(`site:${button.dataset.id}`));
  button.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    sidebar.siteMenu(button.dataset.id, pointOf(e));
  });
  // Dragged up or down the rail, into another order.
  button.addEventListener('dragstart', (e) => {
    e.dataTransfer.setData('application/x-mosaic-site', button.dataset.id);
    e.dataTransfer.effectAllowed = 'move';
    button.classList.add('dragging');
  });
  button.addEventListener('dragend', () => {
    button.classList.remove('dragging');
    for (const el of sitesEl.children) el.classList.remove('drop-before', 'drop-after');
  });
  button.addEventListener('dragover', (e) => {
    if (!e.dataTransfer.types.includes('application/x-mosaic-site')) return;
    e.preventDefault();
    const r = button.getBoundingClientRect();
    const after = e.clientY > r.top + r.height / 2;
    for (const el of sitesEl.children) el.classList.remove('drop-before', 'drop-after');
    button.classList.add(after ? 'drop-after' : 'drop-before');
  });
  button.addEventListener('drop', (e) => {
    const id = e.dataTransfer.getData('application/x-mosaic-site');
    if (!id) return;
    e.preventDefault();
    if (id === button.dataset.id) return; // (back where it was)
    const order = /** @type {HTMLElement[]} */ ([...sitesEl.children])
      .map((el) => el.dataset.id)
      .filter((x) => x !== id);
    let index = order.indexOf(button.dataset.id);
    if (button.classList.contains('drop-after')) index += 1;
    sidebar.moveSite(id, Math.max(0, index));
  });
  // Or up or down by Alt+Up and Alt+Down.
  button.addEventListener('keydown', (e) => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const order = /** @type {HTMLElement[]} */ ([...sitesEl.children]).map((el) => el.dataset.id);
    const at = order.indexOf(button.dataset.id);
    const to = e.key === 'ArrowUp' ? at - 1 : at + 1;
    if (at === -1 || to < 0 || to >= order.length) return;
    movedSite = button.dataset.id;
    sidebar.moveSite(button.dataset.id, to);
  });
  return button;
}

/**
 * A pinned site's button as the state has it now: its icon, its badge, its
 * sandbox dot, asleep or not, chosen or not, and its hint and label.
 *
 * @param {HTMLElement} button one of makeSiteButton's
 * @param {SidebarSiteSummary} site the state's entry for it
 */
function updateSiteButton(button, site) {
  const img = button.querySelector('img');
  if (img.dataset.src !== site.icon) {
    img.dataset.src = site.icon;
    img.hidden = false;
    button.querySelector('svg')?.remove();
    img.src = site.icon;
  }
  const badge = /** @type {HTMLElement} */ (button.querySelector('.badge'));
  badge.textContent = site.badge;
  badge.hidden = !site.badge;
  /** @type {HTMLElement} */ (button.querySelector('.sandbox')).hidden = !site.sandbox;
  button.classList.toggle('asleep', !site.loaded);
  button.classList.toggle('chosen', state.open && state.panel === `site:${site.id}`);
  button.setAttribute('aria-pressed', String(button.classList.contains('chosen')));
  const label = site.badge ? t('sidebar-site-badge', { title: site.title, badge: site.badge }) : site.title;
  button.dataset.tip = site.sandbox ? t('sidebar-site-own-sign-in', { site: label }) : label;
  button.setAttribute('aria-label', button.dataset.tip);
}

addSiteButton.addEventListener('click', () => sidebar.addSite(below(addSiteButton)));
$('sidebar-settings').addEventListener('click', () => sidebar.openPage('settings'));

// ---- The header ----

/**
 * The panel's header from the state: its title, the panel's own buttons, and
 * the pin button as it's set. For a pinned site: back, forward and reload as
 * its page allows, and its page's title, or its host where the page is on
 * another site than the one pinned (said in its hint, as is a connection that
 * isn't secure).
 */
function renderHeader() {
  const siteId = siteOf(state.panel);
  const site = siteId && state.sites.find((s) => s.id === siteId);
  document.body.classList.toggle('site', Boolean(site));
  titleEl.dir = ''; // (our words, or a host)
  siteNav.hidden = !site;
  if (site) {
    const nav = state.site;
    // (Its page on another site than the one pinned: that site's host, not
    // its title, which it sets itself; and on one without a secure
    // connection, said so.)
    const where = nav?.where;
    const insecure = Boolean(nav?.security) && nav.security !== 'secure' && nav.security !== 'onion';
    const elsewhere = Boolean(where?.elsewhere && where.host);
    titleEl.textContent = elsewhere ? where.host : nav?.title || site.title;
    if (!elsewhere) titleEl.dir = 'auto'; // (its page's name runs its own way, so one too long keeps its beginning)
    titleEl.classList.toggle('elsewhere', elsewhere);
    titleEl.classList.toggle('insecure', insecure);
    const said = [
      elsewhere ? t('sidebar-site-elsewhere', { site: where.pinned }) : '',
      insecure ? t('sidebar-site-not-secure') : '',
    ]
      .filter(Boolean)
      .join(' ');
    if (said) titleEl.dataset.tip = said;
    else delete titleEl.dataset.tip;
    titleEl.setAttribute('aria-description', said);
    backButton.disabled = !nav?.canGoBack;
    forwardButton.disabled = !nav?.canGoForward;
    reloadButton.classList.toggle('loading', Boolean(nav?.loading));
    reloadButton.dataset.tip = t(nav?.loading ? 'sidebar-site-stop-tip' : 'sidebar-site-reload-tip');
    reloadButton.setAttribute('aria-label', reloadButton.dataset.tip); // (Stop, while it loads)
  } else {
    titleEl.textContent = t(PANELS[state.panel]?.title ?? 'sidebar-title');
  }
  // (What the panel has of its own: a site's, its menu.)
  /** @type {PanelAction[]} */
  const actions = site
    ? [
        {
          id: `site-more:${site.id}`,
          tip: 'sidebar-site-more',
          glyph: 'more',
          run: (el) => sidebar.siteMenu(site.id, below(el)),
        },
      ]
    : (PANELS[state.panel]?.actions ?? []);
  sync(
    actionsEl,
    actions,
    (action) => {
      /** @type {ActionButton} */
      const button = document.createElement('button');
      button.className = 'icon-button';
      button.innerHTML = SVG(GLYPHS[action.glyph]);
      button.addEventListener('click', () => button.run?.(button));
      return button;
    },
    (button, action) => {
      button.run = action.run;
      button.dataset.tip = t(action.tip);
      button.setAttribute('aria-label', button.dataset.tip);
    },
  );
  pinButton.setAttribute('aria-pressed', String(state.pinned));
  pinButton.dataset.tip = t(state.pinned ? 'sidebar-unpin-tip' : 'sidebar-pin-tip');
  pinButton.setAttribute('aria-label', t(state.pinned ? 'sidebar-unpin' : 'sidebar-pin'));
}

backButton.addEventListener('click', () => sidebar.siteNav('back'));
forwardButton.addEventListener('click', () => sidebar.siteNav('forward'));
reloadButton.addEventListener('click', () => sidebar.siteNav('reload'));
pinButton.addEventListener('click', () => sidebar.pin(!state?.pinned));
hideButton.addEventListener('click', () => sidebar.hide());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !e.defaultPrevented) sidebar.escape();
});

// ---- Wider or narrower ----

handle.addEventListener('pointerdown', (e) => {
  if (e.button !== 0 || !geometry) return;
  e.preventDefault();
  handle.setPointerCapture(e.pointerId);
  handle.classList.add('dragging');
  const right = geometry.side !== 'left';
  const edge = right ? geometry.panel.x + geometry.panel.width : geometry.panel.x;
  const gap = geometry.handle.width / 2;
  let width = geometry.panel.width;
  let frame = 0;
  let moved = false; // (a click alone keeps it as it's set, not as this window fits it)
  /**
   * The pointer moved with the handle held: the panel as wide as that makes it,
   * the window told a frame at a time.
   *
   * @param {PointerEvent} ev
   */
  const move = (ev) => {
    moved = true;
    width = Math.round(right ? edge - ev.clientX - gap : ev.clientX - edge - gap);
    frame ||= requestAnimationFrame(() => {
      frame = 0;
      sidebar.resize(width, false);
    });
  };
  /**
   * The handle let go (or the pointer lost): the width it was dragged to is the
   * one kept, if it was dragged at all.
   */
  const end = () => {
    handle.removeEventListener('pointermove', move);
    handle.removeEventListener('pointerup', end);
    handle.removeEventListener('lostpointercapture', end);
    cancelAnimationFrame(frame);
    handle.classList.remove('dragging');
    if (moved) sidebar.resize(width, true);
  };
  handle.addEventListener('pointermove', move);
  handle.addEventListener('pointerup', end);
  handle.addEventListener('lostpointercapture', end);
});
handle.addEventListener('dblclick', () => sidebar.resize(380, true));
// From the keyboard: the arrows, toward the page (wider) or the window's side.
handle.addEventListener('keydown', (e) => {
  if (!geometry || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
  e.preventDefault();
  const wider = (e.key === 'ArrowLeft') === (geometry.side !== 'left');
  const step = e.shiftKey ? 100 : 20;
  // (Wider than this window has room for: as it's set, for wider windows.)
  sidebar.resize(wider ? Math.max(geometry.panel.width, state?.width ?? 0) + step : geometry.panel.width - step, true);
});

// ---- The body ----

/**
 * The panel's body drawn afresh for the panel shown: one of the sidebar's own
 * made (its `mount`) and filled; for a pinned site, a note while its page loads
 * (the window places the page over it), or one saying it's open in another
 * window, with a button to show it here. Empty with no panel.
 */
function renderBody() {
  body.replaceChildren();
  current = null;
  shownElsewhere = Boolean(state?.elsewhere);
  if (!shown) return; // (none: it never comes out)
  if (siteOf(shown) && shownElsewhere) {
    // (A custom panel kept running: one page, in another window's sidebar.)
    const here = document.createElement('button');
    here.className = 'more';
    here.textContent = t('sidebar-show-here');
    here.addEventListener('click', () => sidebar.panelHere());
    body.append(note('empty', t('sidebar-elsewhere')), here);
    return;
  }
  if (siteOf(shown)) {
    body.append(note('site-waiting', t('sidebar-loading')));
    return;
  }
  const panel = PANELS[shown];
  if (!panel) return;
  current = panel.mount(body);
  current.fill();
}

/**
 * A line of text for a panel's body (a heading, what an empty list says): a div
 * with class `className`.
 *
 * @param {string} className
 * @param {string} text
 * @returns {HTMLElement}
 */
function note(className, text) {
  const el = document.createElement('div');
  el.className = className;
  el.textContent = text;
  return el;
}

/**
 * A panel's search field. Esc empties it, while there's something in it.
 *
 * @param {string} placeholder
 * @returns {HTMLInputElement}
 */
function searchField(placeholder) {
  const input = document.createElement('input');
  input.className = 'search';
  input.type = 'search';
  input.placeholder = placeholder;
  input.spellcheck = false;
  input.autocomplete = 'off';
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      input.value = '';
      input.dispatchEvent(new Event('input'));
    }
  });
  return input;
}

/**
 * A panel's list of rows, empty. It notes a button pressed in it (`held`), so
 * redraw and keepRows wait until it's let go.
 *
 * @returns {RowList}
 */
function list() {
  /** @type {RowList} */
  const ul = document.createElement('ul');
  ul.className = 'list';
  ul.addEventListener('pointerdown', () => (ul.held = true));
  return ul;
}

/**
 * A list's rows made again (`build`), kept as they were for the keyboard
 * (the row, or its button, that had it, found by its key) and scrolled as
 * they were. Not while a button's held down in it (a click's press and its
 * release on the same row): once it's let go.
 *
 * @param {RowList} ul one of list()'s
 * @param {() => void} build adds the rows to `ul`, which is empty then
 */
function redraw(ul, build) {
  if (ul.held) {
    ul.later = build;
    return;
  }
  const scroll = ul.scrollTop;
  /** @type {*} (Whichever of the list's has the keyboard: a row, or a button in one.) */
  const focused = ul.contains(document.activeElement) ? document.activeElement : null;
  const key = /** @type {HTMLElement|null} */ (focused?.closest('[data-key]'))?.dataset.key;
  const button = focused && key ? [...focused.closest('[data-key]').querySelectorAll('button')].indexOf(focused) : -1;
  ul.replaceChildren();
  build();
  ul.scrollTop = scroll;
  const again = /** @type {HTMLElement|null} */ (key && ul.querySelector(`[data-key="${CSS.escape(key)}"]`));
  if (again) (again.querySelectorAll('button')[button] ?? again).focus();
}

/**
 * As redraw, for a list that changes many times a second (downloads coming):
 * rows made again (`build(into)`), but one with the same key and `shape`
 * (what its buttons and a click on it do) as before is kept and changed in
 * place, so a button under the pointer isn't drawn again under it (it
 * flickered) and the keyboard stays where it was.
 *
 * @param {RowList} ul one of list()'s
 * @param {(into: DocumentFragment) => void} build adds the rows to `into`
 */
function keepRows(ul, build) {
  if (ul.held) {
    ul.later = build;
    return;
  }
  const fresh = document.createDocumentFragment();
  build(fresh);
  const old = new Map(
    /** @type {KeptRow[]} */ ([...ul.children])
      .filter((el) => el.dataset.key)
      .map(/** @returns {[string, KeptRow]} */ (el) => [el.dataset.key, el]),
  );
  const next = /** @type {KeptRow[]} */ ([...fresh.children]).map((el) => {
    const was = el.dataset.key && old.get(el.dataset.key);
    if (!was || was.shape !== el.shape) return el;
    morphRow(was, el);
    return was;
  });
  const kept = new Set(next);
  for (const el of /** @type {KeptRow[]} */ ([...ul.children])) if (!kept.has(el)) el.remove();
  next.forEach((el, i) => {
    if (ul.children[i] !== el) ul.insertBefore(el, ul.children[i] ?? null);
  });
}

/**
 * `old` made as `now` is, in place: its attributes (its style, a bar's
 * width, as a property: the page's rules allow no style attribute), text and
 * children. A picture that couldn't be loaded keeps what stands in for it.
 *
 * @param {RowNode} old what's in the list
 * @param {RowNode} now what it should be
 * @returns {RowNode} what's in the list after: `old`, or `now` where it had
 *   to take its place
 */
function morphRow(old, now) {
  if (old.dataset?.failed && old.dataset.failed === now.getAttribute?.('src')) return old;
  if (old.nodeType !== now.nodeType || old.nodeName !== now.nodeName) {
    old.replaceWith(now);
    return now;
  }
  if (old.nodeType !== Node.ELEMENT_NODE) {
    if (old.nodeValue !== now.nodeValue) old.nodeValue = now.nodeValue;
    return old;
  }
  for (const { name } of [...old.attributes])
    if (name !== 'style' && !now.hasAttribute(name)) old.removeAttribute(name);
  for (const { name, value } of now.attributes)
    if (name !== 'style' && old.getAttribute(name) !== value) old.setAttribute(name, value);
  if (old.style && old.style.cssText !== now.style.cssText) old.style.cssText = now.style.cssText;
  const had = [...old.childNodes];
  const nodes = [...now.childNodes];
  nodes.forEach((node, i) => {
    if (i < had.length) morphRow(had[i], node);
    else old.append(node);
  });
  for (const extra of had.slice(nodes.length)) extra.remove();
  return old;
}

/**
 * A button held down in a list let go: a moment after (once its click's been
 * heard), each list held is drawn again with what waited meanwhile.
 *
 * @returns {number} the timer's id
 */
const letGo = () =>
  setTimeout(() => {
    for (const ul of /** @type {NodeListOf<RowList>} */ (document.querySelectorAll('ul.list'))) {
      if (!ul.held) continue;
      ul.held = false;
      const build = ul.later;
      ul.later = null;
      if (build) (ul.redrawWith ?? redraw)(ul, build);
    }
  }, 0);
for (const type of ['pointerup', 'pointercancel', 'dragend']) document.addEventListener(type, letGo, true);
window.addEventListener('blur', (e) => e.target === window && letGo()); // (let go elsewhere)

/**
 * A row: its icon (a site's, or a glyph), its name, a line under it, what's
 * at its end (a time), and buttons that show on hover. (`key`: which it is,
 * the same each time it's drawn.)
 *
 * @param {object} details
 * @param {string|number} [details.key='']
 * @param {string} [details.icon] its picture's address
 * @param {string} [details.glyph] the one of GLYPHS shown without a picture, or
 *   when it can't be loaded; a globe by default
 * @param {string} details.name
 * @param {boolean} [details.isName=true] it's a name (a page's, a file's, the
 *   user's own), not our words: it runs its own way, right to left or left to
 *   right, so one too long keeps its beginning
 * @param {string|HTMLElement} [details.detail=''] the line under its name, in our
 *   words (an element: with a site among them)
 * @param {string} [details.address=''] a web address there instead (or its
 *   site), which runs left to right whatever the interface does, so one too
 *   long keeps its beginning
 * @param {string} [details.end='']
 * @param {string} [details.tip=''] its hint
 * @param {RowAct[]} [details.acts=[]] its buttons
 * @returns {HTMLLIElement}
 */
function row({ key = '', icon, glyph, name, isName = true, detail = '', address = '', end = '', tip = '', acts = [] }) {
  const li = document.createElement('li');
  li.className = 'row';
  li.tabIndex = 0;
  if (key !== '') li.dataset.key = String(key);
  if (icon) {
    const img = document.createElement('img');
    img.className = 'icon';
    img.alt = '';
    img.draggable = false;
    img.src = icon;
    img.addEventListener('error', () => {
      const stand = glyphEl(glyph ?? 'globe');
      stand.dataset.failed = icon; // (not tried again as the row's changed in place: keepRows)
      img.replaceWith(stand);
    });
    li.append(img);
  } else {
    li.append(glyphEl(glyph ?? 'globe'));
  }
  const text = document.createElement('div');
  text.className = 'text';
  const nameEl = document.createElement('span');
  nameEl.className = 'name';
  if (isName) nameEl.dir = 'auto';
  nameEl.textContent = name;
  text.append(nameEl);
  if (address || detail) {
    const detailEl = document.createElement('span');
    detailEl.className = 'detail';
    if (address) detailEl.dir = 'ltr';
    detailEl.append(address || detail);
    text.append(detailEl);
  }
  li.append(text);
  for (const act of acts) {
    const button = document.createElement('button');
    button.className = 'act';
    button.innerHTML = SVG(GLYPHS[act.glyph]);
    button.dataset.tip = act.tip;
    button.setAttribute('aria-label', act.tip);
    button.addEventListener('click', (e) => {
      e.stopPropagation();
      act.run();
    });
    li.append(button);
  }
  if (end) {
    const endEl = document.createElement('span');
    endEl.className = 'end';
    endEl.textContent = end;
    li.append(endEl);
  }
  if (tip) li.dataset.tip = tip;
  return li;
}

/**
 * The icon named `name` in GLYPHS, as an element (a globe for a name it
 * hasn't).
 *
 * @param {string} name
 * @returns {SVGElement}
 */
function glyphEl(name) {
  const span = document.createElement('span');
  span.innerHTML = SVG(GLYPHS[name] ?? GLYPHS.globe, 'icon');
  return /** @type {SVGElement} */ (span.firstChild);
}

/**
 * A page in a row opened: here (a click, Enter), in a new tab (Shift), in a
 * tab behind (Ctrl, or the middle button).
 *
 * @param {HTMLElement} li the row
 * @param {string} url
 */
function opens(li, url) {
  /**
   * Where a click or a key press (`e`) opens it, by what's held with it.
   *
   * @param {{ button?: number, ctrlKey: boolean, metaKey: boolean, shiftKey: boolean }} e
   * @returns {string} 'current', 'tab' or 'background'
   */
  const where = (e) => (e.button === 1 || e.ctrlKey || e.metaKey ? 'background' : e.shiftKey ? 'tab' : 'current');
  li.addEventListener('click', (e) => sidebar.open(url, where(e)));
  li.addEventListener('auxclick', (e) => e.button === 1 && sidebar.open(url, 'background'));
  li.addEventListener('keydown', (e) => e.key === 'Enter' && e.target === li && sidebar.open(url, where(e)));
}

/**
 * "Today", "Yesterday", or the date (with the year if it isn't this one's).
 *
 * @param {number} time ms since 1970
 * @returns {string}
 */
function dayOf(time) {
  const date = new Date(time);
  const today = new Date();
  /**
   * When `d`'s day started.
   *
   * @param {Date} d
   * @returns {number} ms since 1970
   */
  const start = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((start(today) - start(date)) / 86400000);
  if (days === 0) return t('sidebar-today');
  if (days === 1) return t('sidebar-yesterday');
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });
}
/**
 * The time of day at `time`, hours and minutes as the system writes them (''
 * without one).
 *
 * @param {number} time ms since 1970; 0 or none: ''
 * @returns {string}
 */
const timeOf = (time) =>
  time ? new Date(time).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : '';

// ---- Bookmarks ----

const openFolders = new Set(); // (kept while the window's open)

/**
 * The bookmarks panel made in `into`: a search field, and the folders and
 * bookmarks under it, a folder opening in place. A bookmark opens its page; a
 * right-click, its menu; and rows are dragged into a folder, or before or after
 * another (not while searching).
 *
 * @param {HTMLElement} into the panel's body
 * @returns {{ fill: () => Promise<void> }} `fill()`: the bookmarks asked for
 *   and drawn again
 */
function mountBookmarks(into) {
  const search = searchField(t('sidebar-bookmarks-search'));
  const ul = list();
  into.append(search, ul);
  /** @type {BookmarkEntry[]} */
  let entries = [];
  /** @type {BookmarkEntry|null} The one being dragged. */
  let dragged = null;
  search.addEventListener('input', draw);

  /** The bookmarks asked for and drawn again. */
  async function fill() {
    const got = await sidebar.bookmarks();
    if (shown !== 'bookmarks' || !ul.isConnected) return;
    entries = Array.isArray(got) ? got : [];
    draw();
  }

  /** The rows drawn again, as they are now. */
  function draw() {
    redraw(ul, drawRows);
  }

  /**
   * The rows: the bookmarks that have every word searched for, in one list;
   * or, with nothing searched, the folders and what's in those that are open.
   */
  function drawRows() {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    if (words.length) {
      /** @type {BookmarkEntry[]} */
      const found = [];
      /**
       * The bookmarks among `items` and in their folders that match, added to `found`.
       *
       * @param {BookmarkEntry[]} items
       */
      const walk = (items) => {
        for (const e of items) {
          if (e.kind === 'folder') walk(e.children ?? []);
          else if (e.kind === 'bookmark' && words.every((w) => `${e.title} ${e.url}`.toLowerCase().includes(w)))
            found.push(e);
        }
      };
      walk(entries);
      for (const e of found) ul.append(bookmarkRow(e, 0));
      if (!found.length) ul.append(note('empty', t('sidebar-bookmarks-none-match')));
      return;
    }
    if (!entries.length) {
      ul.append(note('empty', t('sidebar-bookmarks-empty')));
      return;
    }
    /**
     * A row for each of `items`, and under an open folder its own, a step in.
     *
     * @param {BookmarkEntry[]} items
     * @param {number} depth how far in they are, from 0
     */
    const level = (items, depth) => {
      for (const e of items) {
        if (e.kind === 'separator') {
          const line = document.createElement('li');
          line.className = 'separator-row';
          ul.append(line);
        } else if (e.kind === 'folder') {
          ul.append(folderRow(e, depth));
          if (openFolders.has(e.guid)) level(e.children ?? [], depth + 1);
        } else {
          ul.append(bookmarkRow(e, depth));
        }
      }
    };
    level(entries, 0);
  }

  /**
   * A row set in, as far as it's deep in folders.
   *
   * @param {HTMLElement} li
   * @param {number} depth
   */
  function indent(li, depth) {
    if (depth) li.style.paddingInlineStart = `${8 + depth * 18}px`;
  }

  /**
   * A folder's row: a click opens it in place or closes it, a right-click
   * shows its menu, and bookmarks are dragged into it.
   *
   * @param {BookmarkEntry} e
   * @param {number} depth
   * @returns {HTMLLIElement}
   */
  function folderRow(e, depth) {
    const li = row({ key: e.guid, glyph: 'folder', name: e.title, isName: !e.root });
    li.classList.add('folder');
    li.classList.toggle('open', openFolders.has(e.guid));
    // (Opened and closed by a button in it, saying which it is; the row stays one of the list's.)
    li.removeAttribute('tabindex');
    const button = document.createElement('button');
    button.className = 'toggle';
    button.setAttribute('aria-expanded', String(openFolders.has(e.guid)));
    button.append(glyphEl('chevron'), ...li.childNodes);
    /** @type {Element} */ (button.firstChild).classList.add('chevron');
    li.append(button);
    indent(li, depth);
    /** The folder opened, or closed if it's open. */
    const toggle = () => {
      if (openFolders.has(e.guid)) openFolders.delete(e.guid);
      else openFolders.add(e.guid);
      draw();
    };
    li.addEventListener('click', toggle);
    li.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      sidebar.bookmarkMenu(
        { guid: e.guid, kind: 'folder', title: e.title, root: Boolean(e.root), parent: e.parent ?? null },
        pointOf(ev),
      );
    });
    dragTarget(li, e, true);
    if (!e.root) draggable(li, e);
    return li;
  }

  /**
   * A bookmark's row: it opens its page, and a right-click shows its menu.
   *
   * @param {BookmarkEntry} e
   * @param {number} depth
   * @returns {HTMLLIElement}
   */
  function bookmarkRow(e, depth) {
    const li = row({ key: e.guid, icon: `page-icon:${e.url}`, name: e.title || e.url, tip: e.url });
    indent(li, depth);
    opens(li, e.url);
    li.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      sidebar.bookmarkMenu(
        { guid: e.guid, kind: 'bookmark', title: e.title, url: e.url, parent: e.parent ?? null },
        pointOf(ev),
      );
    });
    if (!search.value.trim()) {
      dragTarget(li, e, false);
      draggable(li, e);
    }
    return li;
  }

  /**
   * A row that can be dragged: into a folder, or before or after another.
   *
   * @param {HTMLElement} li
   * @param {BookmarkEntry} e
   */
  function draggable(li, e) {
    li.draggable = true;
    li.addEventListener('dragstart', (ev) => {
      dragged = e;
      ev.dataTransfer.setData('application/x-mosaic-bookmark', e.guid);
      ev.dataTransfer.effectAllowed = 'move';
      li.classList.add('dragging');
    });
    li.addEventListener('dragend', () => {
      dragged = null;
      li.classList.remove('dragging');
      for (const el of ul.querySelectorAll('.drop-into, .drop-before, .drop-after'))
        el.classList.remove('drop-into', 'drop-before', 'drop-after');
    });
  }

  /**
   * A row that one dragged can be dropped on: before or after it, or, on a
   * folder's middle (anywhere on one of Firefox's own), into it.
   *
   * @param {HTMLElement} li
   * @param {BookmarkEntry} e
   * @param {boolean} isFolder
   */
  function dragTarget(li, e, isFolder) {
    /**
     * Where a drop at `ev` would put it.
     *
     * @param {DragEvent} ev
     * @returns {'into'|'before'|'after'}
     */
    const where = (ev) => {
      const r = li.getBoundingClientRect();
      const y = (ev.clientY - r.top) / r.height;
      if (isFolder && (e.root || (y > 0.25 && y < 0.75))) return 'into';
      return y < 0.5 ? 'before' : 'after';
    };
    li.addEventListener('dragover', (ev) => {
      if (!dragged || dragged.guid === e.guid || !ev.dataTransfer.types.includes('application/x-mosaic-bookmark'))
        return;
      const at = where(ev);
      if (at !== 'into' && !e.parent) return; // (Firefox's own folders stay where they are)
      ev.preventDefault();
      for (const el of ul.querySelectorAll('.drop-into, .drop-before, .drop-after'))
        el.classList.remove('drop-into', 'drop-before', 'drop-after');
      li.classList.add(`drop-${at}`);
    });
    li.addEventListener('dragleave', () => li.classList.remove('drop-into', 'drop-before', 'drop-after'));
    li.addEventListener('drop', (ev) => {
      if (!dragged) return;
      ev.preventDefault();
      const at = where(ev);
      if (at === 'into') return sidebar.moveBookmark(dragged.guid, e.guid, null);
      if (!e.parent) return undefined;
      let index = e.index + (at === 'after' ? 1 : 0);
      if (dragged.parent === e.parent && dragged.index < index) index -= 1;
      return sidebar.moveBookmark(dragged.guid, e.parent, index);
    });
  }

  return { fill };
}

// ---- History ----

/**
 * The history panel made in `into`: a search field, and the pages visited under
 * it, by day, a page more of them at a time. A row opens its page; its button
 * forgets it.
 *
 * @param {HTMLElement} into the panel's body
 * @returns {{ fill: () => Promise<void> }} `fill()`: the pages asked for (those
 *   that match what's searched) and drawn again
 */
function mountHistory(into) {
  const search = searchField(t('sidebar-history-search'));
  const ul = list();
  into.append(search, ul);
  /** @type {ListedVisit[]} */
  let items = [];
  /** @type {number|null} */
  let timer = null;
  search.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(fill, 150);
  });

  /** The pages that match what's searched asked for, and drawn again. */
  async function fill() {
    const got = await sidebar.history(search.value, null);
    if (shown !== 'history' || !ul.isConnected) return;
    items = Array.isArray(got) ? got : [];
    draw();
  }

  /** "Show more": all of it again, a page longer (window/sidebar/). */
  async function more() {
    const got = await sidebar.history(search.value, items.at(-1)?.at ?? null);
    if (shown !== 'history' || !ul.isConnected) return;
    items = Array.isArray(got) ? got : items;
    draw();
  }

  /** The rows drawn again, as they are now. */
  function draw() {
    redraw(ul, drawRows);
  }

  /** The rows: each page under its day's heading, and "Show more" if there may be more. */
  function drawRows() {
    if (!items.length) {
      ul.append(note('empty', t(search.value.trim() ? 'sidebar-history-none-match' : 'sidebar-history-empty')));
      return;
    }
    /** @type {string|null} */
    let day = null;
    for (const item of items) {
      const label = dayOf(item.at);
      if (label !== day) {
        day = label;
        ul.append(note('heading', label));
      }
      const li = row({
        key: `${label}\n${item.url}`,
        icon: `page-icon:${item.url}`,
        name: item.title || item.url,
        address: hostOf(item.url),
        end: timeOf(item.at),
        tip: item.url,
        acts: [{ glyph: 'close', tip: t('sidebar-history-remove'), run: () => sidebar.removeHistory(item.url) }],
      });
      opens(li, item.url);
      ul.append(li);
    }
    if (items.length % 120 === 0) {
      const button = document.createElement('button');
      button.className = 'more';
      button.dataset.key = 'more';
      button.textContent = t('sidebar-history-more');
      button.addEventListener('click', more);
      ul.append(button);
    }
  }

  return { fill };
}

// ---- Downloads ----

/**
 * The downloads panel made in `into`: each download with how it's doing and
 * what can be done with it (cancelled, shown in its folder, removed; a torrent
 * paused or resumed; a dangerous one kept or discarded). A click opens one
 * that's done, or tries again one that failed.
 *
 * @param {HTMLElement} into the panel's body
 * @returns {{ fill: () => Promise<void> }} `fill()`: the downloads asked for
 *   and drawn again, rows that are as they were kept in place
 */
function mountDownloads(into) {
  const ul = list();
  ul.redrawWith = keepRows;
  into.append(ul);

  /** The downloads asked for and drawn again. */
  async function fill() {
    const got = await sidebar.downloads('');
    if (shown !== 'downloads' || !ul.isConnected) return;
    draw(Array.isArray(got) ? got : []);
  }

  /**
   * The rows drawn again for `items`, those that are as they were kept in place.
   *
   * @param {ListedDownload[]} items
   */
  function draw(items) {
    keepRows(ul, (to) => drawRows(items, to));
  }

  /**
   * A row for each of `items`, added to `to`.
   *
   * @param {ListedDownload[]} items
   * @param {DocumentFragment} to
   */
  function drawRows(items, to) {
    if (!items.length) {
      to.append(note('empty', t('sidebar-downloads-empty')));
      return;
    }
    for (const d of items) {
      /** @type {RowAct[]} */
      const acts = [];
      // (A torrent: paused and resumed, its seeding stopped.)
      if (d.torrent && d.state === 'progressing')
        acts.push({ glyph: 'pause', tip: t('sidebar-download-pause'), run: () => sidebar.download('pause', d.id) });
      if (d.torrent?.phase === 'choosing')
        acts.push({ glyph: 'file', tip: t('sidebar-download-choose'), run: () => sidebar.download('choose', d.id) });
      else if (d.torrent && d.state === 'paused')
        acts.push({ glyph: 'resume', tip: t('sidebar-download-resume'), run: () => sidebar.download('resume', d.id) });
      if (d.torrent?.phase === 'seeding')
        acts.push({
          glyph: 'stop',
          tip: t('sidebar-download-stop-seeding'),
          run: () => sidebar.download('stop-seeding', d.id),
        });
      if (d.state === 'progressing' || (d.torrent && d.state === 'paused'))
        acts.push({ glyph: 'cancel', tip: t('sidebar-download-cancel'), run: () => sidebar.download('cancel', d.id) });
      if (d.state === 'completed')
        acts.push({ glyph: 'folder', tip: t('sidebar-download-show'), run: () => sidebar.download('show', d.id) });
      if (d.removable)
        acts.push({ glyph: 'close', tip: t('sidebar-download-remove'), run: () => sidebar.download('remove', d.id) });
      /** @type {KeptRow} */
      const li = row({ key: d.id, icon: d.icon, glyph: 'file', name: d.name || d.host, detail: detailOf(d), acts });
      if (d.dangerous) li.querySelector('.detail')?.classList.add('danger');
      if (d.state === 'progressing' && Number.isFinite(d.progress)) {
        const bar = document.createElement('div');
        bar.className = 'progress';
        const fill = document.createElement('span');
        fill.style.width = `${Math.round(d.progress * 100)}%`; // (as a property: the page's rules allow no style attribute)
        bar.append(fill);
        li.querySelector('.text').append(bar);
      }
      if (d.dangerous) {
        const buttons = document.createElement('div');
        buttons.className = 'buttons';
        for (const [type, label] of [
          ['keep', t('sidebar-download-keep')],
          ['discard', t('sidebar-download-discard')],
        ]) {
          const button = document.createElement('button');
          button.textContent = label;
          button.addEventListener('click', (e) => {
            e.stopPropagation();
            sidebar.download(type, d.id);
          });
          buttons.append(button);
        }
        li.querySelector('.text').append(buttons);
      }
      // (Opened, or tried again: a click, or Enter on the row.)
      const action =
        d.state === 'completed' && !d.dangerous
          ? 'open'
          : d.state === 'cancelled' || d.state === 'interrupted'
            ? 'retry'
            : null;
      if (action) {
        li.addEventListener('click', () => sidebar.download(action, d.id));
        li.addEventListener('keydown', (e) => e.key === 'Enter' && e.target === li && sidebar.download(action, d.id));
      }
      // (What its buttons and a click on it do: the same, and it's changed in place.)
      li.shape = JSON.stringify([d.state, Boolean(d.dangerous), action, acts.map((a) => a.glyph)]);
      to.append(li);
    }
  }

  return { fill };
}

/**
 * The line under download `d`'s name: how far it's got, its size and where it
 * came from once it's done, or how it ended; a torrent's own line; a dangerous
 * one's warning.
 *
 * @param {ListedDownload} d a download, as the window lists it
 * @returns {string|HTMLElement}
 */
function detailOf(d) {
  if (d.torrent) return DownloadText.torrent(d);
  if (d.dangerous)
    return t(
      /** @type {Record<string, string>} */ ({
        insecure: 'sidebar-download-insecure',
        flagged: 'sidebar-download-flagged',
      })[d.risk] ?? 'sidebar-download-harmful',
    );
  switch (d.state) {
    case 'progressing':
      return d.total > 0
        ? t('sidebar-download-progress', { received: DownloadText.size(d.received), total: DownloadText.size(d.total) })
        : DownloadText.size(d.received);
    case 'completed': {
      const size = DownloadText.size(d.total);
      const host = DownloadText.site(d.host);
      if (!host) return size;
      const line = document.createElement('span');
      line.className = 'with-name';
      line.append(...tNodes('sidebar-download-done', { size, host }));
      return line;
    }
    case 'cancelled':
      return t('sidebar-download-cancelled');
    case 'gone':
      return t('sidebar-download-gone');
    case 'blocked':
      return t('sidebar-download-blocked');
    default:
      return t('sidebar-download-failed');
  }
}

// ---- Every window's tabs ----

/**
 * A split's layout, small: its panes (`tree`: as the window's layout has it,
 * its panes numbered in order) as rectangles in their places and sizes, those
 * in `filled` filled in.
 *
 * @param {Template} tree a pane's number, or a split of two: { dir, ratio,
 *   a, b }
 * @param {number[]} filled the numbers of the panes filled in
 * @param {object} [options]
 * @param {number} [options.width=16]
 * @param {number} [options.height=12]
 * @returns {SVGElement}
 */
function layoutGlyph(tree, filled, { width = 16, height = 12 } = {}) {
  const NS = 'http://www.w3.org/2000/svg';
  const gap = 1.5;
  /** @type {{ x: number, y: number, w: number, h: number }[]} Each pane's, by its number. */
  const rects = [];
  /**
   * `node`'s panes given their rectangles, within `r`.
   *
   * @param {Template} node
   * @param {{ x: number, y: number, w: number, h: number }} r
   */
  const walk = (node, r) => {
    if (typeof node === 'number') {
      rects[node] = r;
      return;
    }
    const ratio = Math.min(0.9, Math.max(0.1, Number(node.ratio) || 0.5));
    if (node.dir === 'row') {
      // (The first side on the left, or on the right in a right-to-left
      // language, as the window lays the split out: Layout.compute.)
      const w = (r.w - gap) * ratio;
      const rest = r.w - w - gap;
      const mirror = document.dir === 'rtl';
      walk(node.a, { ...r, x: mirror ? r.x + rest + gap : r.x, w });
      walk(node.b, { x: mirror ? r.x : r.x + w + gap, y: r.y, w: rest, h: r.h });
    } else {
      const h = (r.h - gap) * ratio;
      walk(node.a, { ...r, h });
      walk(node.b, { x: r.x, y: r.y + h + gap, w: r.w, h: r.h - h - gap });
    }
  };
  walk(tree, { x: 0.5, y: 0.5, w: width - 1, h: height - 1 });
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('aria-hidden', 'true');
  svg.classList.add('layout');
  rects.forEach((r, zone) => {
    const rect = document.createElementNS(NS, 'rect');
    rect.setAttribute('x', String(r.x));
    rect.setAttribute('y', String(r.y));
    rect.setAttribute('width', String(Math.max(0.5, r.w)));
    rect.setAttribute('height', String(Math.max(0.5, r.h)));
    rect.setAttribute('rx', '1');
    if (filled.includes(zone)) rect.classList.add('on');
    svg.append(rect);
  });
  return svg;
}

/**
 * Every window's tabs, as their strips have them: a split as a whole (its
 * layout, small, and its name), then its panes in order, each with where
 * it is in the split, and its tabs (stacked: the one showing, then those
 * behind it).
 *
 * @param {HTMLElement} into the panel's body
 * @returns {{ fill: () => Promise<void> }} `fill()`: the tabs asked for and
 *   drawn again
 */
function mountTabs(into) {
  const search = searchField(t('sidebar-tabs-search'));
  const ul = list();
  into.append(search, ul);
  /** @type {ListedWindow[]} */
  let windows = [];
  search.addEventListener('input', draw);

  /** Every window's tabs asked for and drawn again. */
  async function fill() {
    const got = await sidebar.tabs();
    if (shown !== 'tabs' || !ul.isConnected) return;
    windows = Array.isArray(got) ? got : [];
    draw();
  }

  /** The rows drawn again, as they are now. */
  function draw() {
    redraw(ul, drawRows);
  }

  /**
   * The rows: each window's tabs under its heading (with more than one
   * window), a split's under its own row; only those that match, if
   * something's searched.
   */
  function drawRows() {
    const words = search.value.toLowerCase().split(/\s+/).filter(Boolean);
    /**
     * Whether `text` has every word searched for.
     *
     * @param {string} text
     * @returns {boolean}
     */
    const matches = (text) => words.every((word) => text.toLowerCase().includes(word));
    let any = false;
    for (const w of windows) {
      // (Searched: the tabs that match, in their splits; all of a split whose name does.)
      const entries = (w.entries ?? [])
        .map((e) =>
          words.length && e.split && e.name && matches(e.name)
            ? e
            : {
                ...e,
                panes: e.panes.map((p) => ({ ...p, tabs: p.tabs.filter((tab) => matches(`${tab.title} ${tab.url}`)) })),
              },
        )
        .filter((e) => e.panes.some((p) => p.tabs.length));
      if (!entries.length) continue;
      any = true;
      if (windows.length > 1)
        ul.append(note('heading', t('sidebar-tabs-heading', { window: w.title, count: w.count })));
      for (const e of entries) {
        if (!e.split) {
          for (const tab of e.panes[0].tabs) ul.append(tabRow(w, tab, { pinned: e.pinned }));
          continue;
        }
        ul.append(splitRow(w, e));
        for (const p of e.panes)
          p.tabs.forEach((tab, i) => ul.append(tabRow(w, tab, { split: e, pane: p, stacked: i > 0 })));
      }
    }
    if (!any) ul.append(note('empty', t(words.length ? 'sidebar-tabs-none-match' : 'sidebar-tabs-empty')));
  }

  /**
   * A tab: in a split, under it, with where its pane is (the first of a
   * pane's tabs), or a line down from that (those stacked behind it).
   *
   * @param {ListedWindow} w its window
   * @param {ListedTab} tab
   * @param {object} [options]
   * @param {boolean} [options.pinned=false]
   * @param {ListedEntry|null} [options.split=null] the split it's in
   * @param {ListedPane|null} [options.pane=null] and its pane there
   * @param {boolean} [options.stacked=false] behind another of its pane's
   * @returns {HTMLLIElement}
   */
  function tabRow(w, tab, { pinned = false, split = null, pane = null, stacked = false } = {}) {
    const li = row({
      key: `${w.id}:${tab.id}`,
      icon: tab.icon,
      name: tab.title,
      address: hostOf(tab.url) || tab.url,
      tip: tab.url,
      acts: [{ glyph: 'close', tip: t('sidebar-tabs-close'), run: () => sidebar.tab(w.id, tab.id, 'close') }],
    });
    li.classList.toggle('active', tab.active);
    if (split) {
      li.classList.add('in-split');
      li.classList.toggle('behind', !tab.shown);
      const zone = document.createElement('span');
      zone.className = `zone${stacked ? ' stacked' : ''}`;
      if (!stacked) zone.append(layoutGlyph(split.tree, [pane.zone]));
      li.prepend(zone);
    }
    const marks = document.createElement('span');
    marks.className = 'marks';
    if (pinned) marks.innerHTML += SVG(GLYPHS.pin);
    if (tab.playing) marks.innerHTML += SVG(GLYPHS.sound);
    if (tab.asleep) marks.innerHTML += SVG(GLYPHS.asleep);
    if (tab.sandbox) {
      // (As on its tab: a private one's mask in red, a sandbox's box in yellow.)
      const mark = SandboxMarks.icon(tab.sandbox.tor ? 'tor' : tab.sandbox.private ? 'private' : 'sandbox');
      mark.style.color = tab.sandbox.color;
      marks.append(mark);
    }
    if (marks.childElementCount) li.querySelector('.text').after(marks);
    li.addEventListener('click', () => sidebar.tab(w.id, tab.id, 'show'));
    li.addEventListener('keydown', (e) => e.key === 'Enter' && e.target === li && sidebar.tab(w.id, tab.id, 'show'));
    li.addEventListener('auxclick', (e) => e.button === 1 && sidebar.tab(w.id, tab.id, 'close'));
    return li;
  }

  /**
   * A split as a whole: its layout (the focused pane filled), its name, and
   * how many panes and tabs; a click shows it.
   *
   * @param {ListedWindow} w its window
   * @param {ListedEntry} e
   * @returns {HTMLLIElement}
   */
  function splitRow(w, e) {
    const tabs = e.panes.reduce((n, p) => n + p.tabs.length, 0);
    const li = row({
      key: `${w.id}:split:${e.id}`,
      glyph: 'tabs',
      name: e.name || t('sidebar-tabs-split'),
      isName: Boolean(e.name),
      detail: t('sidebar-tabs-split-detail', { panes: e.panes.length, tabs }),
      acts: [{ glyph: 'close', tip: t('sidebar-tabs-close-split'), run: () => sidebar.tab(w.id, e.id, 'close-group') }],
    });
    li.classList.add('split-head');
    li.classList.toggle('front', e.front);
    li.querySelector('.icon').replaceWith(
      layoutGlyph(
        e.tree,
        e.panes.filter((p) => p.focused).map((p) => p.zone),
        { width: 20, height: 15 },
      ),
    );
    if (e.pinned) {
      const marks = document.createElement('span');
      marks.className = 'marks';
      marks.innerHTML = SVG(GLYPHS.pin);
      li.querySelector('.text').after(marks);
    }
    li.addEventListener('click', () => sidebar.tab(w.id, e.id, 'show-group'));
    li.addEventListener(
      'keydown',
      (ev) => ev.key === 'Enter' && ev.target === li && sidebar.tab(w.id, e.id, 'show-group'),
    );
    return li;
  }

  return { fill };
}

// ---- Media ----

/**
 * Every tab with sound, in every window (the media controls, when they're
 * put in the sidebar: window/media.mjs): each with its artwork, what it
 * plays, its buttons and its volume (media-rows.js), kept in place as it
 * changes, so a slider being dragged isn't lost.
 *
 * @param {HTMLElement} into the panel's body
 * @returns {{ fill: () => Promise<void> }} `fill()`: the list asked for and
 *   drawn again
 */
function mountMedia(into) {
  const box = document.createElement('div');
  box.className = 'media-list';
  into.append(box);

  /** The tabs with sound asked for and drawn again. */
  async function fill() {
    const got = await sidebar.media();
    if (shown !== 'media' || !box.isConnected) return;
    draw(Array.isArray(got) ? got : []);
  }

  /**
   * A row for each of `sessions`, in order: one that was there is kept and
   * brought up to date.
   *
   * @param {MediaRow[]} sessions
   */
  function draw(sessions) {
    if (!sessions.length) {
      if (!box.querySelector('.empty')) box.replaceChildren(note('empty', t('sidebar-media-empty')));
      return;
    }
    box.querySelector('.empty')?.remove();
    const rows = new Map(
      /** @type {HTMLElement[]} */ ([...box.querySelectorAll('.media')]).map(
        /** @returns {[string, HTMLElement]} */ (el) => [el.dataset.key, el],
      ),
    );
    const wanted = sessions.map((s) => {
      const had = rows.get(s.key);
      if (had) {
        MediaRows.update(had, s);
        return had;
      }
      return MediaRows.make(s, (action, value) => sidebar.mediaAct(s.key, action, value ?? null));
    });
    for (const el of rows.values()) if (!wanted.includes(el)) el.remove();
    wanted.forEach((el, i) => {
      if (box.children[i] !== el) box.insertBefore(el, box.children[i] ?? null);
    });
  }

  return { fill };
}

// ---- Gaming mode ----

/**
 * Gaming mode (window/gaming.mjs): what it's doing, a button to turn it on
 * or off, the browser's readings (the processor, memory, the graphics card
 * and its memory, each against its limit, if it has one), how many tabs
 * it's put to rest, and, while a game turned it on, leaving that game out.
 * Asked for again as it changes, while it shows (which keeps the readings
 * measured).
 *
 * @param {HTMLElement} into the panel's body
 * @returns {{ fill: () => Promise<void> }} `fill()`: asked for and drawn again
 */
function mountGaming(into) {
  /**
   * A new element with class `className`, added to `parent`.
   *
   * @template {keyof HTMLElementTagNameMap} Tag
   * @param {Tag} tag
   * @param {string} className
   * @param {Element} parent
   * @returns {HTMLElementTagNameMap[Tag]}
   */
  const part = (tag, className, parent) =>
    /** @type {*} */ (
      parent.appendChild(Object.assign(/** @type {HTMLElement} */ (document.createElement(tag)), { className }))
    );
  const box = part('div', 'gaming', into);
  const card = part('div', 'gaming-card', box);
  part('span', 'gaming-icon', card).append(glyphEl('gaming'));
  const words = part('div', 'gaming-text', card);
  const status = part('div', 'gaming-status', words);
  const detail = part('div', 'gaming-detail', words);
  const toggle = part('button', 'gaming-toggle', box);
  toggle.type = 'button';
  const readings = part('dl', 'gaming-readings', box);
  const rested = part('div', 'gaming-rested', box);
  rested.hidden = true;
  const leave = part('button', 'more gaming-leave', box);
  leave.type = 'button';
  leave.hidden = true;
  let on = false;
  toggle.addEventListener('click', () => sidebar.gamingAct(on ? 'off' : 'on'));
  leave.addEventListener('click', () => sidebar.gamingAct('leave-out'));

  /** What gaming mode's doing asked for and drawn again. */
  async function fill() {
    const got = await sidebar.gaming();
    if (shown !== 'gaming' || !box.isConnected || !got) return;
    on = Boolean(got.on);
    box.classList.toggle('on', on);
    box.classList.toggle('active', Boolean(got.active));
    status.textContent = got.status;
    detail.textContent = got.detail;
    detail.hidden = !got.detail;
    toggle.textContent = t(on ? 'shell-gaming-turn-off' : 'shell-gaming-turn-on');
    toggle.hidden = !got.windows;
    readings.replaceChildren(
      ...got.readings.flatMap((r) => {
        const name = Object.assign(document.createElement('dt'), { textContent: r.label });
        const value = Object.assign(document.createElement('dd'), {
          textContent: r.value
            ? r.limit
              ? t('shell-gaming-of-limit', { value: r.value, limit: r.limit })
              : r.value
            : t('shell-gaming-measuring'),
        });
        return [name, value];
      }),
    );
    rested.hidden = !got.rested;
    if (got.rested) rested.textContent = t('shell-gaming-rested', { count: got.rested });
    leave.hidden = !got.program;
    if (got.program) leave.textContent = t('shell-gaming-leave-out', { program: got.program });
  }

  return { fill };
}

// ---- Notes ----

let noteForSite = false; // (the general note, or the page in front's site's)

/**
 * The notes panel made in `into`: a note for everything and one for each site,
 * chosen by two buttons (the site's: that of the page in front), saved a moment
 * after typing stops and when it's left.
 *
 * @param {HTMLElement} into the panel's body
 * @returns {{ fill: () => Promise<void>, hostChanged: () => void }} `fill()`:
 *   the note read again, unless what's typed isn't saved yet; `hostChanged()`:
 *   the page in front is on another site now
 */
function mountNotes(into) {
  const switcher = document.createElement('div');
  switcher.className = 'note-switch';
  switcher.setAttribute('role', 'group');
  const general = document.createElement('button');
  general.textContent = t('sidebar-notes-general');
  const forSite = document.createElement('button');
  const area = document.createElement('textarea');
  area.className = 'note';
  area.spellcheck = true;
  const status = note('note-saved', '');
  switcher.append(general, forSite);
  into.append(switcher, area, status);
  /** @type {string|null} Which note the field has: '' (the general one), a site's host; null: none yet. */
  let key = null;
  /** @type {number|null} */
  let timer = null;
  let dirty = false; // (typed in since it was last saved or filled)

  /**
   * Which note is chosen now: the page in front's site's host, or '' (the general one).
   *
   * @returns {string}
   */
  const keyNow = () => (noteForSite && state?.host ? state.host : '');
  /** The two buttons and the field's placeholder, for the page in front. */
  function renderSwitch() {
    const host = state?.host ?? '';
    forSite.textContent = host || t('sidebar-notes-this-site');
    forSite.disabled = !host;
    forSite.dataset.tip = host ? t('sidebar-notes-site-tip', { host }) : t('sidebar-notes-no-site-tip');
    general.setAttribute('aria-pressed', String(!noteForSite || !host));
    forSite.setAttribute('aria-pressed', String(noteForSite && Boolean(host)));
    area.placeholder =
      noteForSite && host ? t('sidebar-notes-site-placeholder', { host }) : t('sidebar-notes-placeholder');
  }

  /** The note chosen read again, unless what's typed in it isn't saved yet. */
  async function fill() {
    renderSwitch();
    const want = keyNow();
    // (Not over what's typed and not saved yet: it's kept as typed. Else
    // what another window saved shows here, focused or not.)
    if (want === key && dirty) return;
    const got = await sidebar.note(want);
    if (shown !== 'notes' || !area.isConnected) return;
    if (dirty) {
      if (want === key) return;
      save(); // (typed meanwhile, into the note it was)
    }
    const text = got?.text ?? '';
    // (Only then: else the caret stays where it is, and "Saved" too.)
    if (want !== key || area.value !== text) {
      area.value = text;
      status.textContent = '';
    }
    key = want;
  }

  /** What's typed kept, if anything was since it was last saved. */
  function save() {
    clearTimeout(timer);
    timer = null;
    if (key === null || !dirty) return;
    dirty = false;
    sidebar.setNote(key, area.value);
    status.textContent = t('sidebar-notes-saved');
  }

  area.addEventListener('input', () => {
    dirty = true;
    status.textContent = '';
    clearTimeout(timer);
    timer = setTimeout(save, 400);
  });
  area.addEventListener('blur', save);
  general.addEventListener('click', () => {
    save();
    noteForSite = false;
    fill();
  });
  forSite.addEventListener('click', () => {
    save();
    noteForSite = true;
    fill();
  });

  return {
    fill,
    hostChanged: () => {
      if (noteForSite) save();
      fill();
    },
  };
}
