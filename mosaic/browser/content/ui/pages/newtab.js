// @ts-check
/**
 * @file
 * The new tab page: a clock, website shortcuts and saved splits. Its data
 * comes from the browser through `window.home` (pages/bridge/newtab.js); the
 * browser tells it when that changes, in this tab or any other. Its text:
 * newtab.ftl.
 */

/**
 * A part of the page, as fractions of the whole: where one of a saved layout's
 * panes goes.
 *
 * @typedef {{ x: number, y: number, w: number, h: number }} Zone
 */

/**
 * The page's element with the id `id`: what its HTML says it is (a button, a
 * text field), to the checker.
 *
 * @type {ElementById}
 */
const $ = (id) => /** @type {*} */ (document.getElementById(id));
document.title = t('newtab-title');
const shortcutsEl = $('shortcuts');
const splitsEl = $('splits');
const UNDO_TIME = 5000; // ms a removal can be undone for

/** @type {Record<string, string>} */
const ICONS = {
  plus: '<path d="M8 3v10M3 8h10"/>',
  edit: '<path d="M10.5 2.5l3 3L6 13H3v-3z"/><path d="M9 4l3 3"/>',
  remove: '<path d="M4 4l8 8M12 4l-8 8"/>',
  pin: '<path class="pin-head" d="M5.5 2h5l-.6 4.2L12 8.5H4l2.1-2.3z"/><path d="M8 8.5V14"/>',
  check: '<path d="m3.5 8.25 3 3 6-6.5"/>',
  note: '<circle cx="8" cy="8" r="5.75"/><path d="M8 5.25v3.25M8 10.75v.01"/>',
};
/**
 * The icon `name` (one of ICONS), as SVG markup.
 *
 * @param {string} name
 * @returns {string}
 */
const svg = (name) => `<svg viewBox="0 0 16 16" aria-hidden="true">${ICONS[name]}</svg>`;

// (Till the browser's answered, this much of it.)
let data = /** @type {HomePageData} */ ({ shortcuts: [], splits: [], inSplit: false, suggestions: [] });
// (`item`: a shortcut or a saved split, as `kind` says.)
/** @type {{ kind?: string, item?: *, index?: number, timer: number }|null} */
let undo = null; // the last removal, while it can be undone: { kind, item, index, timer }

// ---- Clock -------------------------------------------------------------------

/** The clock: the time and the date as they are now, and again on each minute. */
function tick() {
  const now = new Date();
  $('time').textContent = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  $('date').textContent = now.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' });
  setTimeout(tick, 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50); // on the minute
}
tick();

// ---- Data ----------------------------------------------------------------------

/**
 * The page's data asked for from the browser and drawn (`render`): as it is,
 * with no browser behind the page. Customize opens, if the page was opened for
 * it (from settings).
 */
async function load() {
  if (!window.home) return render();
  data = (await home.get()) ?? data;
  render();
  if (data.customize && !customizeDialog.open) openCustomize(); // (from settings)
}

// ---- A private tab's page (and a private tab with Tor's) -----------------------

// In a private tab, the page is its own, not the clock, shortcuts and
// saved splits: its mark, what's private there and what isn't, and (one
// with Tor) how Tor's getting on (modules/Tor.sys.mjs); in a plain private
// tab, Tor to be had in it.
/** @type {Record<string, { title: string, points: string[][] }>} */
const PRIVATE = {
  private: {
    title: 'newtab-private-title',
    points: [
      ['check', 'newtab-private-history'],
      ['check', 'newtab-private-apart'],
      ['note', 'newtab-private-seen'],
    ],
  },
  tor: {
    title: 'newtab-tor-title',
    points: [
      ['check', 'newtab-tor-address'],
      ['check', 'newtab-tor-private'],
      ['check', 'newtab-tor-wait'],
      ['note', 'newtab-tor-not-tor-browser'],
    ],
  },
};
/** @type {string|null} */
let privateKind = null; // the kind the page's drawn for

/**
 * A private tab's page (`data.privately`: which kind, and its colour): its mark
 * and title, what's private there and what isn't, and Tor to be had in it (a
 * plain private tab) or how Tor's getting on (one with Tor). Built again only
 * when the kind changes; the first time, the page fades in.
 */
function renderPrivate() {
  const { kind, color } = data.privately;
  const page = PRIVATE[kind] ?? PRIVATE.private;
  document.body.classList.add('private');
  document.body.style.setProperty('--kind', color);
  $('private').hidden = false;
  if (privateKind !== kind) {
    privateKind = kind;
    document.title = t(page.title);
    $('private-title').textContent = t(page.title);
    $('private-mark').replaceChildren(SandboxMarks.icon(kind));
    $('private-points').replaceChildren(
      ...page.points.map(([icon, text]) => {
        const li = document.createElement('li');
        li.className = icon;
        li.innerHTML = svg(icon);
        const words = document.createElement('span');
        words.textContent = t(text);
        li.append(words);
        return li;
      }),
    );
    $('use-tor').hidden = kind === 'tor';
  }
  showTor(kind === 'tor' ? data.tor : null);
  if (!document.body.classList.contains('ready')) reveal();
}

/**
 * What Tor's doing as it connects, in words of the page's language: Tor
 * says it only in English, a tag (tor.tag) and a summary (tor.phase), told
 * apart here in three steps. (The first, before Tor's said anything, is
 * already ours.)
 *
 * @param {TorInfo} tor how Tor's getting on
 * @returns {string} '' when there's nothing to say
 */
function torPhase(tor) {
  const said = `${tor.tag ?? ''} ${tor.phase ?? ''}`;
  if (/circuit|ap_/i.test(said)) return t('newtab-tor-phase-circuit');
  if (/status|consensus|descriptor|key|dir/i.test(said)) return t('newtab-tor-phase-directory');
  if (/conn|handshak|relay|transport|proxy/i.test(said)) return t('newtab-tor-phase-connecting');
  return !tor.progress && !/^\s*starting\s*$/i.test(said) ? tor.phase : '';
}

/**
 * How Tor's getting on: connecting (how far, and what it's doing), connected,
 * or not able to (what to do, and trying again; what went wrong, as Tor
 * said it, under Details).
 *
 * @param {TorInfo|null} tor null: nothing shown
 */
function showTor(tor) {
  const el = $('tor');
  el.hidden = !tor;
  if (!tor) return;
  el.dataset.status = tor.status;
  const status = /** @type {Record<string, string>} */ ({
    ready: 'newtab-tor-ready',
    failed: 'newtab-tor-failed',
    off: 'newtab-tor-off',
  })[tor.status];
  $('tor-text').textContent = status ? t(status) : t('newtab-tor-connecting', { progress: tor.progress });
  $('tor-phase').textContent =
    tor.status === 'starting' ? torPhase(tor) : tor.status === 'failed' ? t('newtab-tor-failed-about') : '';
  torDetails.hidden = tor.status !== 'failed' || !tor.problem;
  torDetails.querySelector('p').textContent = tor.status === 'failed' ? tor.problem : '';
  $('tor-progress').style.width = `${tor.status === 'ready' ? 100 : tor.progress}%`;
  $('tor-retry').hidden = tor.status !== 'failed' && tor.status !== 'off';
}
const torDetails = document.createElement('details');
torDetails.className = 'tor-details';
torDetails.hidden = true;
torDetails.append(document.createElement('summary'), document.createElement('p'));
torDetails.querySelector('summary').textContent = t('newtab-tor-details');
$('tor-phase').after(torDetails);
window.home?.onTor?.((info) => {
  if (!data.tor) return;
  data.tor = info;
  showTor(info);
});
$('use-tor').addEventListener('click', () => window.home?.useTor());
$('tor-retry').addEventListener('click', () => window.home?.retryTor());

// The tiles and cards are built again only when they've changed: an icon
// that's come since (they're fetched as the page asks for them, so they
// come one after another as the browser starts) is put in its place alone.
/** @type {string|null} */
let rendered = null; // what the tiles and cards were built from

/**
 * Everything drawn from `data`. In a private tab, its own page
 * (`renderPrivate`). Otherwise the shortcuts and saved splits (built again only
 * if they've changed: else their icons alone, `refreshIcons`), the shortcuts'
 * layout, the hints' keys, the background, and Customize if it's open; the
 * first time, the page fades in.
 */
function render() {
  if (data.privately) return renderPrivate();
  document.body.classList.toggle('in-split', data.inSplit);
  const now = JSON.stringify([data.shortcuts, data.splits]);
  if (now === rendered) refreshIcons();
  else {
    rendered = now;
    renderShortcuts();
    renderSplits();
  }
  layOutShortcuts();
  showKeys();
  showBackground();
  if (customizeDialog.open) fillCustomize();
  if (!document.body.classList.contains('ready')) reveal();
}

/**
 * The first render fades the page in (see "Opening" in newtab.css): the tiles
 * and cards are numbered for their turn, and the cascade is only for now.
 * Turned off in Customize (`data.animated` false), it's all there at once
 * (body.still).
 */
function reveal() {
  if (data.animated === false) {
    document.body.classList.add('still', 'ready');
    return;
  }
  /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.shortcut, .split-card')).forEach((el, i) =>
    el.style.setProperty('--i', String(i)),
  );
  document.body.classList.add('entering');
  // A frame drawn without it first, so the fade has somewhere to start from.
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add('ready')));
  setTimeout(() => document.body.classList.remove('entering'), 1200);
}

/**
 * `url`'s host name, without a "www." before it; '' if it isn't an address.
 *
 * @param {string} url
 * @returns {string}
 */
function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * The icon the browser has for `url` ('' for none yet).
 *
 * @param {string} url
 * @returns {string}
 */
const iconOf = (url) => (hostOf(url) && data.icons?.[url]) || '';

/**
 * A site's icon: its favicon (a PNG the browser made of it, the site's own
 * decoded only in its sandboxed decoder: modules/Icons.sys.mjs),
 * or failing that its first letter on a colour of its own.
 *
 * @param {string} url
 * @returns {HTMLElement} an img, or the letter's span
 */
function siteIcon(url) {
  const host = hostOf(url);
  const letter = document.createElement('span');
  letter.className = 'letter';
  letter.textContent = (host[0] ?? '?').toUpperCase();
  let hash = 0;
  for (const ch of host) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  letter.style.background = `hsl(${hash} 45% 46%)`;
  const icon = iconOf(url);
  letter.dataset.site = url;
  letter.dataset.icon = icon; // (what it's shown for: refreshIcons)
  if (!icon) return letter;
  const img = document.createElement('img');
  img.alt = '';
  img.src = icon;
  img.dataset.site = url;
  img.dataset.icon = icon;
  img.addEventListener('error', () => img.replaceWith(letter), { once: true });
  // A large one (a site's touch or app icon) shown larger, sharp; one that's
  // a square picture of its own, edge to edge, filling the tile.
  img.addEventListener(
    'load',
    () => {
      if (img.naturalWidth < LARGE_ICON) return;
      img.classList.add('large');
      if (squareIcon(img)) img.classList.add('full');
    },
    { once: true },
  );
  return img;
}

const LARGE_ICON = 64; // px across

/**
 * Whether an icon is a square picture of its own: its corners all painted
 * in (not a logo on a see-through background).
 *
 * @param {HTMLImageElement} img loaded
 * @returns {boolean}
 */
function squareIcon(img) {
  try {
    const size = 16;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, size, size);
    const { data: px } = ctx.getImageData(0, 0, size, size);
    /**
     * How solid the pixel at (`x`, `y`) is.
     *
     * @param {number} x
     * @param {number} y
     * @returns {number} 0 (see-through) to 255
     */
    const alphaAt = (x, y) => px[(y * size + x) * 4 + 3];
    return [
      [1, 1],
      [size - 2, 1],
      [1, size - 2],
      [size - 2, size - 2],
    ].every(([x, y]) => alphaAt(x, y) > 230);
  } catch {
    return false;
  }
}

/**
 * Each icon shown as it is now: those that have come (or changed) since
 * fade in where the letter was.
 */
function refreshIcons() {
  for (const shown of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('[data-site]'))) {
    const { site, icon } = shown.dataset;
    if (iconOf(site) === icon) continue;
    const fresh = siteIcon(site);
    fresh.classList.add('arrived');
    shown.replaceWith(fresh);
  }
}

/**
 * A button showing the icon `icon` (one of ICONS), `label` what a screen reader
 * says; `onClick()` as it's clicked, the click going no further (not to the
 * tile or card it's on).
 *
 * @param {string} className
 * @param {string} icon
 * @param {string} label
 * @param {() => void} onClick
 * @returns {HTMLButtonElement}
 */
function button(className, icon, label, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = className;
  b.innerHTML = svg(icon);
  b.setAttribute('aria-label', label);
  b.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    onClick();
  });
  return b;
}

// ---- Shortcuts ---------------------------------------------------------------------

/**
 * The shortcut tiles, each with its site's icon (or its first letter), the
 * last one for adding another.
 */
function renderShortcuts() {
  const tiles = data.shortcuts.map((s) => {
    const a = document.createElement('a');
    a.className = 'shortcut';
    a.href = s.url;
    a.dataset.id = s.id;
    a.draggable = true;
    const icon = document.createElement('span');
    icon.className = 'icon';
    icon.append(siteIcon(s.url));
    const name = document.createElement('span');
    name.className = 'name';
    name.dir = 'auto'; // (it runs its own way, so one too long keeps its beginning)
    name.textContent = s.name;
    const actions = document.createElement('span');
    actions.className = 'actions';
    actions.append(
      button('edit', 'edit', t('newtab-shortcut-edit', { name: s.name }), () => editShortcut(s)),
      button('remove', 'remove', t('newtab-shortcut-remove', { name: s.name }), () => remove('shortcut', s)),
    );
    a.append(icon, name, actions);
    // (Opened elsewhere by the browser, in this tab's sandbox if it's in one:
    // Firefox's own would open it in none.)
    /**
     * The shortcut opened in a new window or a tab behind, if the click asks
     * for that (not one on its own buttons).
     *
     * @param {MouseEvent} e
     */
    const elsewhere = (e) => {
      const where = e.shiftKey ? 'window' : e.ctrlKey || e.metaKey || e.button === 1 ? 'tab' : null;
      if (!where || /** @type {Element} */ (e.target).closest('.actions')) return;
      e.preventDefault();
      home.openShortcut(s.url, where);
    };
    a.addEventListener('click', elsewhere);
    a.addEventListener('auxclick', (e) => e.button === 1 && elsewhere(e));
    return a;
  });
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'shortcut add';
  add.innerHTML = `<span class="icon">${svg('plus')}</span>`;
  const addName = document.createElement('span');
  addName.className = 'name';
  addName.textContent = t('newtab-shortcut-add');
  add.append(addName);
  add.addEventListener('click', () =>
    shortcutsFull() ? notice(t('newtab-shortcuts-full', { count: data.maxShortcuts })) : editShortcut(null),
  );
  shortcutsEl.replaceChildren(...tiles, add);
}

/**
 * With as many shortcuts as there's room for, none's added (the Add tile
 * and a link dropped say so).
 *
 * @returns {boolean}
 */
const shortcutsFull = () => Boolean(data.maxShortcuts) && data.shortcuts.length >= data.maxShortcuts;

/**
 * How the shortcuts are laid out (Customize: Shortcuts): each row lined up
 * to the left, the middle or the right, and at most so many in a row.
 */
function layOutShortcuts() {
  const { align = 'center', perRow = 0 } = data.shortcutsLayout ?? {};
  shortcutsEl.dataset.align = align;
  if (perRow) shortcutsEl.style.setProperty('--per-row', String(perRow));
  else shortcutsEl.style.removeProperty('--per-row');
  shortcutsEl.toggleAttribute('data-per-row', Boolean(perRow));
}

const shortcutDialog = $('shortcut-dialog');
// (Its fields, by their names.)
const shortcutForm = /** @type {HTMLFormElement & { elements: { name: HTMLInputElement, url: HTMLInputElement } }} */ (
  shortcutDialog.querySelector('form')
);
/** @type {HomeShortcut|null} */
let editing = null; // the shortcut being edited (null: a new one)

/**
 * The shortcut dialog, for `shortcut` (or a new one, for null).
 *
 * @param {HomeShortcut|null} shortcut
 */
function editShortcut(shortcut) {
  editing = shortcut;
  shortcutDialog.querySelector('h3').textContent = shortcut
    ? t('newtab-shortcut-dialog-edit')
    : t('newtab-shortcut-dialog-add');
  shortcutForm.elements.name.value = shortcut?.name ?? '';
  shortcutForm.elements.url.value = shortcut?.url ?? '';
  // Often-visited sites, one click to fill in.
  const chips = shortcut
    ? []
    : data.suggestions.map((s) => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.append(siteIcon(s.url), s.name);
        chip.addEventListener('click', () => {
          shortcutForm.elements.url.value = s.url;
          if (!shortcutForm.elements.name.value) shortcutForm.elements.name.value = s.name;
          shortcutForm.elements.name.focus();
        });
        return chip;
      });
  shortcutDialog.querySelector('.suggestions').replaceChildren(...chips);
  shortcutDialog.returnValue = ''; // (Esc then isn't taken for what was chosen last time)
  shortcutDialog.showModal();
  (shortcut ? shortcutForm.elements.name : shortcutForm.elements.url).focus();
}

shortcutDialog.addEventListener('close', () => {
  if (shortcutDialog.returnValue !== 'save') return;
  home.saveShortcut({ id: editing?.id, name: shortcutForm.elements.name.value, url: shortcutForm.elements.url.value });
});

// Reordering, by dragging a shortcut before or after another. A link dragged
// in from a page becomes a new shortcut. A shortcut dragged out is a link,
// as any page's is: let go near a page's edge it opens beside it, on a row
// of tabs a new tab there (window/link-drops.mjs).
/** @type {string|null} */
let draggedId = null;
/** @type {{ tile: HTMLElement, after: boolean }|null} */
let dropTarget = null;

shortcutsEl.addEventListener('dragstart', (e) => {
  const tile = /** @type {HTMLElement|null} */ (/** @type {Element} */ (e.target).closest('.shortcut[data-id]'));
  if (!tile) return;
  draggedId = tile.dataset.id;
  e.dataTransfer.setData('text/x-mosaic-shortcut', draggedId);
  e.dataTransfer.effectAllowed = 'linkMove';
  tile.classList.add('dragging');
});
shortcutsEl.addEventListener('dragend', () => {
  shortcutsEl.querySelector('.dragging')?.classList.remove('dragging');
  clearDropTarget();
  draggedId = null;
});
shortcutsEl.addEventListener('dragover', (e) => {
  const types = e.dataTransfer.types;
  if (!types.includes('text/x-mosaic-shortcut') && !types.includes('text/uri-list')) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = types.includes('text/x-mosaic-shortcut') ? 'move' : 'copy';
  const tile = /** @type {HTMLElement|null} */ (/** @type {Element} */ (e.target).closest('.shortcut[data-id]'));
  clearDropTarget();
  if (!tile || tile.dataset.id === draggedId) return;
  const r = tile.getBoundingClientRect();
  // (After it: its right half, or its left half in a right-to-left row.)
  dropTarget = { tile, after: e.clientX > r.left + r.width / 2 !== (document.dir === 'rtl') };
  tile.classList.add(dropTarget.after ? 'drop-after' : 'drop-before');
});
shortcutsEl.addEventListener('dragleave', (e) => {
  if (!shortcutsEl.contains(/** @type {Node} */ (e.relatedTarget))) clearDropTarget();
});
shortcutsEl.addEventListener('drop', (e) => {
  e.preventDefault();
  const target = dropTarget;
  clearDropTarget();
  if (draggedId) {
    if (!target) return;
    const next = /** @type {HTMLElement|null} */ (target.after ? target.tile.nextElementSibling : target.tile);
    home.moveShortcut(draggedId, next?.dataset.id ?? null);
    return;
  }
  // (One dragged from another new tab page, in another pane: it's there
  // already, and isn't added again; moved, if it's over a place.)
  if (e.dataTransfer.types.includes('text/x-mosaic-shortcut')) {
    const id = e.dataTransfer.getData('text/x-mosaic-shortcut');
    const next = /** @type {HTMLElement|null} */ (
      target && (target.after ? target.tile.nextElementSibling : target.tile)
    );
    if (id && target && data.shortcuts.some((s) => s.id === id)) home.moveShortcut(id, next?.dataset.id ?? null);
    return;
  }
  const url = e.dataTransfer
    .getData('text/uri-list')
    .split('\n')
    .find((line) => line && !line.startsWith('#'));
  if (!url) return;
  if (shortcutsFull()) notice(t('newtab-shortcuts-full', { count: data.maxShortcuts }));
  else home.saveShortcut({ url: url.trim() });
});

/** No tile marked any more as where what's dragged would go. */
function clearDropTarget() {
  dropTarget?.tile.classList.remove('drop-before', 'drop-after');
  dropTarget = null;
}

// ---- Saved splits -------------------------------------------------------------------

// (Nothing dragged out of a saved split: a site's icon in it would be a link
// to the icon, opened beside a page.)
splitsEl.addEventListener('dragstart', (e) => e.preventDefault());

/**
 * Where each pane of a saved layout goes, as fractions of the whole.
 *
 * @param {Template} tree a saved split's layout: { dir, ratio, a, b }, down to
 *   panes' numbers
 * @returns {Zone[]} by pane's number
 */
function zoneRects(tree) {
  /** @type {Zone[]} */
  const rects = [];
  /**
   * `node`'s panes given their places within `r`: a pane all of it, a split
   * its two sides' shares.
   *
   * @param {Template} node
   * @param {Zone} r
   * @returns {void}
   */
  const walk = (node, r) => {
    if (typeof node === 'number') return void (rects[node] = r);
    if (node.dir === 'row') {
      // (The first side on the right in a right-to-left language, as the
      // window lays the split out.)
      const [a, b] = document.dir === 'rtl' ? [r.x + r.w * (1 - node.ratio), r.x] : [r.x, r.x + r.w * node.ratio];
      walk(node.a, { ...r, x: a, w: r.w * node.ratio });
      walk(node.b, { ...r, x: b, w: r.w * (1 - node.ratio) });
    } else {
      walk(node.a, { ...r, h: r.h * node.ratio });
      walk(node.b, { ...r, y: r.y + r.h * node.ratio, h: r.h * (1 - node.ratio) });
    }
  };
  walk(tree, { x: 0, y: 0, w: 1, h: 1 });
  return rects;
}

// How many of a saved split's pages are of each kind, listed as the
// language lists them: "1 sandboxed, 2 private".
const KINDS_LIST = new Intl.ListFormat(undefined, { style: 'short', type: 'unit' });

/**
 * A fraction as a CSS percentage ("33.333%").
 *
 * @param {number} v 0 to 1
 * @returns {string}
 */
const percent = (v) => `${(v * 100).toFixed(3)}%`;
/**
 * `el` put where `r` says, in fractions of what it's in (its style's left, top,
 * width and height).
 *
 * @param {HTMLElement} el
 * @param {Zone} r
 * @returns {CSSStyleDeclaration} `el`'s style
 */
const place = (el, r) =>
  Object.assign(el.style, { left: percent(r.x), top: percent(r.y), width: percent(r.w), height: percent(r.h) });

/**
 * A private tab's colour, one with Tor's, or a sandbox's (as on tabs:
 * modules/Sandboxes.sys.mjs).
 *
 * @param {SessionTab} tab one of a saved split's pages
 * @returns {string} a CSS colour
 */
const sandboxColor = (tab) => {
  const kind = tab.tor ? 'tor' : tab.private ? 'private' : 'sandbox';
  return data.sandboxColors?.[kind] ?? { tor: '#a77bf3', private: '#f0525f', sandbox: '#f2b31b' }[kind];
};

/**
 * A pane, or a page in the edit dialog, saved as sandboxed: its mark (a
 * box, or a private tab's mask, and its number), in its colour
 * (../sandbox-marks.js).
 *
 * @param {HTMLElement} el what's coloured for it
 * @param {SessionTab} tab one of a saved split's pages
 * @returns {HTMLElement} the mark, to put in `el`
 */
function sandboxMark(el, tab) {
  el.classList.add('sandboxed');
  const badge = document.createElement('span');
  badge.className = 'sandbox';
  SandboxMarks.show(
    badge,
    { number: tab.sandbox, color: sandboxColor(tab), private: tab.private, tor: tab.tor },
    { colored: el },
  );
  return badge;
}

/**
 * The saved splits: each as a card drawing its layout, its panes' sites in
 * their places; a click opens it again. A pane saved as sandboxed is marked
 * so: it opens in a new sandbox, signed out (window/pages.mjs).
 */
function renderSplits() {
  const cards = data.splits.map((split) => {
    const card = document.createElement('div');
    card.className = 'split-card';
    card.dataset.id = split.id;

    const layout = document.createElement('div');
    layout.className = 'layout';
    zoneRects(split.tree).forEach((r, zone) => {
      const pane = split.panes[zone];
      const shown = pane.tabs[pane.active] ?? pane.tabs[0];
      const cell = document.createElement('div');
      // A pane whose bar is pinned shows it docked along its top.
      cell.className = pane.sticky ? 'zone sticky' : 'zone';
      place(cell, r);
      const inner = document.createElement('div');
      const host = document.createElement('span');
      host.className = 'host';
      host.textContent = shown.url ? hostOf(shown.url) : t('newtab-split-new-tab');
      inner.append(siteIcon(shown.url), host);
      if (shown.sandbox) inner.append(sandboxMark(cell, shown));
      cell.append(inner);
      layout.append(cell);
    });

    const meta = document.createElement('div');
    meta.className = 'meta';
    const name = document.createElement('span');
    name.className = 'name';
    name.dir = 'auto';
    name.textContent = split.name;
    const count = document.createElement('span');
    count.className = 'count';
    const pages = split.panes.reduce((n, p) => n + p.tabs.length, 0);
    const tabs = split.panes.flatMap((p) => p.tabs);
    const sandboxed = tabs.filter((t) => t.sandbox).length;
    const withTor = tabs.filter((t) => t.sandbox && t.tor).length;
    const privately = tabs.filter((t) => t.sandbox && t.private && !t.tor).length;
    const kinds = [
      sandboxed - privately - withTor && t('newtab-split-sandboxed', { count: sandboxed - privately - withTor }),
      privately && t('newtab-split-private', { count: privately }),
      withTor && t('newtab-split-tor', { count: withTor }),
    ].filter(Boolean);
    count.textContent = kinds.length
      ? t('newtab-split-count-kinds', { count: pages, kinds: KINDS_LIST.format(kinds) })
      : t('newtab-split-count', { count: pages });
    meta.append(name, count);

    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(
      button('edit', 'edit', t('newtab-split-edit', { name: split.name }), () => editSplit(split)),
      button('remove', 'remove', t('newtab-split-remove', { name: split.name }), () => remove('split', split)),
    );

    // (Opening it: a button over the whole card, under its own buttons,
    // which are beside it, not in it.)
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'open';
    open.setAttribute(
      'aria-label',
      sandboxed
        ? t('newtab-split-label-sandboxed', { name: split.name, summary: count.textContent })
        : t('newtab-split-label', { name: split.name, summary: count.textContent }),
    );
    if (sandboxed) open.title = t('newtab-split-sandboxed-tip');
    open.addEventListener('click', () => home.openSplit(split.id));
    layout.setAttribute('aria-hidden', 'true');
    meta.setAttribute('aria-hidden', 'true');
    card.append(layout, meta, open, actions);
    return card;
  });
  splitsEl.replaceChildren(...cards);
  $('splits-empty').hidden = data.splits.length > 0;
}

const splitDialog = $('split-dialog');
// (Its field, by its name.)
const splitForm = /** @type {HTMLFormElement & { elements: { name: HTMLInputElement } }} */ (
  splitDialog.querySelector('form')
);
/** @type {SavedSplit|null} */
let editingSplit = null;

/**
 * Its name, and for each pane its pages (it needs at least one; an empty
 * address opens a new tab there) and whether its bar is pinned.
 *
 * @param {SavedSplit} split a saved split
 */
function editSplit(split) {
  editingSplit = split;
  splitForm.elements.name.value = split.name;
  const rects = zoneRects(split.tree);
  const panes = split.panes.map((pane, zone) => {
    const section = document.createElement('div');
    section.className = 'pane-edit';
    const header = document.createElement('header');
    const where = document.createElement('span');
    where.className = 'where';
    rects.forEach((r, i) => {
      const cell = document.createElement('div');
      if (i === zone) cell.className = 'this';
      place(cell, r);
      where.append(cell);
    });
    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = t('newtab-split-pane', { number: zone + 1 });
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'pin';
    /**
     * The pane's Pin button, saying whether its bar is pinned.
     *
     * @param {boolean} pinned
     */
    const showPin = (pinned) => {
      pin.setAttribute('aria-pressed', String(pinned));
      pin.innerHTML = svg('pin');
      const words = document.createElement('span');
      words.textContent = pinned ? t('newtab-split-pinned') : t('newtab-split-pin');
      pin.append(words);
    };
    showPin(Boolean(pane.sticky));
    pin.addEventListener('click', () => showPin(pin.getAttribute('aria-pressed') !== 'true'));
    header.append(where, label, pin);
    const rows = document.createElement('div');
    rows.className = 'rows';
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'add-page';
    add.innerHTML = svg('plus');
    add.append(` ${t('newtab-split-add-page')}`);
    add.addEventListener('click', () => {
      rows.append(pageRow('', rows));
      updateRemovable(rows);
      rows.lastElementChild.querySelector('input').focus();
    });
    for (const tab of pane.tabs) rows.append(pageRow(tab.url, rows, tab));
    updateRemovable(rows);
    section.append(header, rows, add);
    return section;
  });
  splitDialog.querySelector('.panes').replaceChildren(...panes);
  splitDialog.returnValue = ''; // (Esc then isn't taken for what was chosen last time)
  splitDialog.showModal();
  splitForm.elements.name.focus();
}

/**
 * One of a saved split's pages in its edit dialog: its address, to change;
 * marked if it was sandboxed (which goes with the row, its address changed
 * or not).
 *
 * @param {string} url '': a new tab
 * @param {HTMLElement} rows its pane's rows, which it's to go in
 * @param {SessionTab|null} [tab=null] the page as it was saved; null: one added now
 * @returns {HTMLElement}
 */
function pageRow(url, rows, tab = null) {
  const sandbox = tab?.sandbox || 0;
  const row = document.createElement('div');
  row.className = 'page-row';
  row.dataset.sandbox = String(sandbox);
  row.dataset.private = String(Boolean(sandbox && tab.private));
  row.dataset.tor = String(Boolean(sandbox && tab.tor));
  const input = document.createElement('input');
  input.value = url;
  input.placeholder = t('newtab-split-new-tab');
  input.spellcheck = false;
  input.setAttribute('aria-label', t('newtab-dialog-address'));
  const remove = button('', 'remove', t('newtab-split-remove-page'), () => {
    row.remove();
    updateRemovable(rows);
  });
  row.append(input, remove);
  if (sandbox) {
    const badge = sandboxMark(row, tab);
    const which = SandboxMarks.label({ number: sandbox, private: tab.private, tor: tab.tor });
    badge.title = tab.tor
      ? t('newtab-split-page-sandboxed-tor', { sandbox: which })
      : t('newtab-split-page-sandboxed', { sandbox: which });
    row.prepend(badge);
  }
  return row;
}

/**
 * A pane keeps at least one page.
 *
 * @param {HTMLElement} rows a pane's rows in the edit dialog
 */
function updateRemovable(rows) {
  const buttons = /** @type {NodeListOf<HTMLButtonElement>} */ (rows.querySelectorAll('.page-row button'));
  for (const b of buttons) b.disabled = buttons.length === 1;
}

// The dialogs' Cancel and Delete close them as clicked. (Not submit buttons:
// Enter in a field is Save, the form's only one.)
for (const dialog of [shortcutDialog, splitDialog]) {
  for (const b of /** @type {NodeListOf<HTMLButtonElement>} */ (
    dialog.querySelectorAll('.buttons button[type="button"]')
  ))
    b.addEventListener('click', () => dialog.close(b.value));
}

splitDialog.addEventListener('close', () => {
  const split = editingSplit;
  if (!split) return;
  if (splitDialog.returnValue === 'delete') {
    remove('split', split);
  } else if (splitDialog.returnValue === 'save') {
    const panes = [...splitDialog.querySelectorAll('.pane-edit')].map((section, zone) => {
      const old = split.panes[zone];
      const rows = [.../** @type {NodeListOf<HTMLElement>} */ (section.querySelectorAll('.page-row'))];
      const urls = rows.map((row) => row.querySelector('input').value.trim());
      return {
        // Pages left as they were keep their titles; each keeps its sandbox.
        tabs: urls.map((url, i) => ({
          url,
          title: old.tabs.find((t) => t.url === url)?.title ?? '',
          sandbox: Number(rows[i].dataset.sandbox) || 0,
          private: rows[i].dataset.private === 'true',
          tor: rows[i].dataset.tor === 'true',
        })),
        active: Math.min(old.active, urls.length - 1),
        sticky: section.querySelector('.pin').getAttribute('aria-pressed') === 'true',
      };
    });
    home.updateSplit({ id: split.id, name: splitForm.elements.name.value.trim(), panes });
  }
  editingSplit = null;
});

// ---- Background ------------------------------------------------------------------------

// The picture comes from the browser itself (it keeps the one it made of
// the original, never the original: modules/Home.sys.mjs), shown once it's
// decoded so it fades in whole.
const wallpaper = $('wallpaper');
/** @type {number|null} */
let wallpaperVersion = null; // which picture is up (its updatedAt), or null
/** @type {string|null} */
let wallpaperUrl = null;

/**
 * The background picture (handed over as bytes: background.js), frosted or
 * not, and how blurred.
 */
async function showBackground() {
  const bg = data.background;
  document.body.classList.toggle('has-background', Boolean(bg));
  document.body.classList.toggle('frosted', Boolean(bg) && data.frosted);
  showBlur(data.blur);
  const version = bg?.updatedAt ?? null;
  if (version === wallpaperVersion) return;
  wallpaperVersion = version;
  if (!bg) {
    wallpaper.classList.remove('shown');
    return setWallpaperUrl(null);
  }
  const image = await window.home?.backgroundImage();
  if (!image || wallpaperVersion !== version) return;
  const url = URL.createObjectURL(new Blob([/** @type {BlobPart} */ (image.bytes)], { type: image.type }));
  const img = new Image();
  img.src = url;
  await img.decode().catch(() => {});
  if (wallpaperVersion !== version) return URL.revokeObjectURL(url);
  wallpaper.classList.remove('shown');
  wallpaper.style.backgroundImage = `url("${url}")`;
  setWallpaperUrl(url);
  wallpaper.getBoundingClientRect(); // fade in from nothing, even in place of another
  wallpaper.classList.add('shown');
  if (customizeDialog.open) fillCustomize();
}

/**
 * The object URL of the picture that's up, `url` from now on: the one before is
 * let go of.
 *
 * @param {string|null} url null: none
 */
function setWallpaperUrl(url) {
  if (wallpaperUrl) URL.revokeObjectURL(wallpaperUrl);
  wallpaperUrl = url;
}

const customizeDialog = $('customize-dialog');

/**
 * Customize's controls as things are now: the picture's preview and where it's
 * from, Remove, the frosted panels, the blur, the shortcuts' alignment and
 * how many in a row, and whether the page's animated as it opens.
 */
function fillCustomize() {
  const bg = data.background;
  const preview = /** @type {HTMLImageElement} */ (customizeDialog.querySelector('.bg-preview img'));
  if (bg && wallpaperUrl) preview.src = wallpaperUrl;
  else preview.removeAttribute('src');
  customizeDialog.querySelector('.bg-name').textContent = !bg
    ? ''
    : bg.source === 'link'
      ? t('newtab-background-from-link', { name: bg.name })
      : t('newtab-background-from-pc', { name: bg.name });
  $('bg-remove').disabled = !bg;
  $('frosted').checked = data.frosted;
  $('animated').checked = data.animated !== false;
  blurSlider.disabled = !bg;
  if (document.activeElement !== blurSlider) blurSlider.value = String(data.blur ?? 0);
  showBlurLevel();
  const { align = 'center', perRow = 0 } = data.shortcutsLayout ?? {};
  for (const b of /** @type {NodeListOf<HTMLElement>} */ ($('shortcuts-align').querySelectorAll('[data-align]')))
    b.setAttribute('aria-checked', String(b.dataset.align === align));
  // (In the language's own digits: the root's lang is the app's once the page is translated.)
  for (const o of $('per-row').options)
    if (o.value !== '0') o.textContent = Number(o.value).toLocaleString(document.documentElement.lang || undefined);
  $('per-row').value = String(perRow);
}

/** Customize opened, filled in as things are now, with no error showing. */
function openCustomize() {
  fillCustomize();
  customizeDialog.querySelector('.bg-error').textContent = '';
  customizeDialog.showModal();
}
$('customize').addEventListener('click', openCustomize);

/**
 * Picking or fetching a picture takes a moment; meanwhile its buttons rest.
 *
 * @param {() => Promise<{ ok?: boolean, error?: string, cancelled?: boolean }>} task answers { ok }, or { error }:
 *   why not
 * @returns {Promise<boolean>} whether it was set (if not, the dialog says why,
 *   when there's a reason)
 */
async function setBackground(task) {
  const error = customizeDialog.querySelector('.bg-error');
  error.textContent = '';
  const buttons = /** @type {NodeListOf<HTMLButtonElement>} */ (
    customizeDialog.querySelectorAll('.bg-actions button, .link-row button')
  );
  for (const b of buttons) b.disabled = true;
  try {
    const result = await task();
    if (result?.error) error.textContent = result.error;
    return Boolean(result?.ok);
  } catch {
    error.textContent = t('newtab-background-failed');
    return false;
  } finally {
    for (const b of buttons) b.disabled = false;
    $('bg-remove').disabled = !data.background;
  }
}

$('bg-pick').addEventListener('click', () => setBackground(() => home.pickBackground()));

/**
 * The picture at the link typed in Customize, as the background; the field is
 * emptied once it's set. (Nothing, with no link typed.)
 */
async function useLink() {
  const link = $('bg-link').value.trim();
  if (!link) return;
  if (await setBackground(() => home.backgroundFromLink(link))) $('bg-link').value = '';
}
$('bg-link-use').addEventListener('click', useLink);
$('bg-link').addEventListener('keydown', (e) => {
  if (e.key !== 'Enter') return;
  e.preventDefault(); // not the dialog's Done
  useLink();
});

$('bg-remove').addEventListener('click', () => {
  home.removeBackground();
  // Gone at once, without waiting for the browser to say so.
  data.background = null;
  showBackground();
  fillCustomize();
});

// Blur: the picture follows the slider as it moves, and the level is kept
// when it's let go.
const blurSlider = $('blur');

/**
 * The background picture blurred by `level`.
 *
 * @param {number} [level=0] 0 (not at all) to 100
 */
function showBlur(level = 0) {
  document.body.style.setProperty('--blur', String(level));
  document.body.classList.toggle('blurred', level > 0);
}

/** The slider's level shown: its fill, and in words (that it's off, at 0). */
function showBlurLevel() {
  const level = Number(blurSlider.value);
  blurSlider.style.setProperty('--fill', `${level}%`);
  $('blur-value').textContent = level ? t('newtab-blur-level', { level }) : t('newtab-blur-off');
}

blurSlider.addEventListener('input', () => {
  data.blur = Number(blurSlider.value);
  showBlur(data.blur);
  showBlurLevel();
});
blurSlider.addEventListener('change', () => home.setBlur(data.blur));

$('frosted').addEventListener('change', () => {
  data.frosted = $('frosted').checked;
  document.body.classList.toggle('frosted', Boolean(data.background) && data.frosted); // at once, not when the browser answers
  home.setFrosted(data.frosted);
});

// (For the next new tab page opened: this one's here already.)
$('animated').addEventListener('change', () => {
  data.animated = $('animated').checked;
  home.setAnimated(data.animated);
});

/**
 * The shortcuts' layout: shown at once, and kept (every new tab page).
 *
 * @param {{ align?: string, perRow?: number }} change what's changed of it
 */
function setShortcutsLayout(change) {
  data.shortcutsLayout = { align: 'center', perRow: 0, ...data.shortcutsLayout, ...change };
  layOutShortcuts();
  fillCustomize();
  home.setShortcutsLayout(data.shortcutsLayout);
}
$('shortcuts-align').addEventListener('click', (e) => {
  const b = /** @type {HTMLElement|null} */ (/** @type {Element} */ (e.target).closest('[data-align]'));
  if (b) setShortcutsLayout({ align: b.dataset.align });
});
$('per-row').addEventListener('change', () => setShortcutsLayout({ perRow: Number($('per-row').value) }));

// ---- Removing, with undo -------------------------------------------------------------

// A shortcut or saved split goes at once (in every new tab page). For a few
// seconds, Undo puts it back where it was.
/**
 * The tile or card of the shortcut or saved split `id`, if it's shown.
 *
 * @param {string} id
 * @returns {Element|null} the tile or card of the shortcut or saved split `id`
 */
const elementFor = (id) => document.querySelector(`[data-id="${CSS.escape(id)}"]`);
const toast = $('toast');

/**
 * Shortcut or saved split `item` removed: gone from the page at once, and for a
 * few seconds the toast offers Undo (in place of any earlier one). Nothing, if
 * it isn't in the list.
 *
 * @param {string} kind 'split', or 'shortcut'
 * @param {HomeShortcut|SavedSplit} item the shortcut or saved split, as in `data`
 */
function remove(kind, item) {
  const list = kind === 'split' ? data.splits : data.shortcuts;
  const index = list.findIndex((x) => x.id === item.id);
  if (index === -1) return;
  elementFor(item.id)?.classList.add('removing'); // gone now, without waiting for the browser
  if (kind === 'split') home.removeSplit(item.id);
  else home.removeShortcut(item.id);
  clearTimeout(undo?.timer);
  undo = { kind, item, index, timer: setTimeout(dismissUndo, UNDO_TIME) };
  toast.querySelector('.message').textContent = t('newtab-removed', { name: item.name });
  /** @type {HTMLElement} */ (toast.querySelector('.undo')).hidden = false;
  toast.hidden = false;
}

/**
 * Something said for a moment, in the same place, with nothing to undo.
 *
 * @param {string} text
 */
function notice(text) {
  clearTimeout(undo?.timer);
  undo = { timer: setTimeout(dismissUndo, UNDO_TIME) };
  toast.querySelector('.message').textContent = text;
  /** @type {HTMLElement} */ (toast.querySelector('.undo')).hidden = true;
  toast.hidden = false;
}

/** The toast put away, and with it the chance to undo. */
function dismissUndo() {
  clearTimeout(undo?.timer);
  undo = null;
  toast.hidden = true;
}

toast.querySelector('.undo').addEventListener('click', () => {
  if (!undo?.item) return;
  const { kind, item, index } = undo;
  dismissUndo();
  if (kind === 'split') home.restoreSplit(item, index);
  else home.restoreShortcut(item, index);
});

// ---- Typing -----------------------------------------------------------------------------

// The address bar is this page's search box: typing or pasting here, other
// than in a field of the page's own, carries on there.
/**
 * Whether typing belongs to the page itself just now: a dialog's open, or a
 * field of the page's own has the keyboard.
 *
 * @returns {boolean} whether a dialog's open, or a field of the page's own has
 *   the keyboard
 */
const busy = () =>
  Boolean(
    document.querySelector('dialog[open]') ||
    document.activeElement?.closest('input, textarea, select, [contenteditable]'),
  );

document.addEventListener('keydown', (e) => {
  if (!window.home || e.defaultPrevented || e.isComposing || e.key.length !== 1) return;
  if ((e.ctrlKey || e.metaKey || e.altKey) && !e.getModifierState('AltGraph')) return; // shortcuts
  if (busy() || (e.key === ' ' && document.activeElement !== document.body)) return; // (Space presses a tile or card)
  e.preventDefault();
  home.typeInAddress(e.key);
});

document.addEventListener('paste', (e) => {
  const text = e.clipboardData?.getData('text/plain');
  if (!window.home || !text || busy()) return;
  e.preventDefault();
  home.typeInAddress(text);
});

// ---- The hints at the foot ----------------------------------------------------------

/**
 * Each command's keys as they are now ("Strg+K" in German; "⌘K" on a
 * Mac), a key each; a hint whose command has none, not shown.
 */
function showKeys() {
  for (const [command, label] of Object.entries(data.keys ?? {})) {
    const hint = /** @type {HTMLElement|null} */ (document.querySelector(`[data-keys-for="${command}"]`));
    if (!hint) continue;
    hint.hidden = !label;
    if (!label) continue;
    const keys = label.endsWith('++') ? [...label.slice(0, -2).split('+'), '+'] : label.split('+');
    hint.querySelector('.keys').replaceChildren(
      ...keys.flatMap((key, i) => {
        const kbd = document.createElement('kbd');
        kbd.textContent = key;
        return i ? [' ', kbd] : [kbd];
      }),
    );
  }
}

// ---- Start ---------------------------------------------------------------------------

// Last, once everything above is set up.
window.home?.onChanged(load);
load();

// On macOS the shortcuts are Cmd ones.
if (navigator.platform.startsWith('Mac')) for (const kbd of document.querySelectorAll('kbd.mod')) kbd.textContent = '⌘';
