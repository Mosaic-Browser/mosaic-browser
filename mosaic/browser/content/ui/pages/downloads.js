// @ts-check
/**
 * @file
 * The downloads page: every download (window.downloads, from
 * pages/bridge/downloads.js), newest first, by day, as they change. A finished
 * file opens from its name; the buttons show it in its folder, copy its
 * link, delete it (to the Recycle Bin, and off the list) or take it off the
 * list. Delete on a row takes it off the list; Shift+Delete deletes it.
 * In a private tab's (or a Tor tab's) sandbox, it's that sandbox's own
 * downloads, kept apart from the others (DownloadsList.sys.mjs: scopeOf).
 */

const PAGE = 200; // shown at first, and more each time
const list = document.getElementById('list');
const search = document.getElementById('search');
const empty = document.getElementById('empty');
const more = document.getElementById('more');
const clear = document.getElementById('clear');
const title = document.getElementById('title');
const privateNote = document.getElementById('private-note');
const confirmBox = document.getElementById('confirm');

/** @type {Record<string, string>} */
const ICONS = {
  file: '<path d="M4 1.75h5L12.25 5v8.25a1 1 0 0 1-1 1h-7.25a1 1 0 0 1-1-1V2.75a1 1 0 0 1 1-1z"/><path d="M9 1.75V5h3.25"/>',
  warning: '<path d="M8 2.5 14 13H2z"/><path d="M8 6.5v3M8 11.25v.01"/>',
  folder:
    '<path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.5 1.5h4.9A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z"/>',
  link: '<path d="M6.75 9.25l2.5-2.5"/><path d="M7.25 4.75l.9-.9a2.6 2.6 0 0 1 3.7 3.7l-.9.9M8.75 11.25l-.9.9a2.6 2.6 0 0 1-3.7-3.7l.9-.9"/>',
  trash: '<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.4a1 1 0 0 0 1 .9h3.8a1 1 0 0 0 1-.9l.6-8.4"/>',
  close: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>',
  retry: '<path d="M13 8a5 5 0 1 1-1.46-3.54"/><path d="M13.25 2.25V5h-2.75"/>',
  pause: '<path d="M5.5 3.5v9M10.5 3.5v9"/>',
  resume: '<path d="M5 3.25v9.5L12.5 8z"/>',
  stop: '<rect x="4" y="4" width="8" height="8" rx="1.5"/>',
  more: '<path d="M4.5 6.25 8 9.75l3.5-3.5"/>',
  choose: '<path d="M3 4.5h10M3 8h10M3 11.5h6"/>',
};
/**
 * The icon `name` (one of ICONS), as SVG markup.
 *
 * @param {string} name
 * @returns {string}
 */
const svg = (name) => `<svg viewBox="0 0 16 16" aria-hidden="true">${ICONS[name]}</svg>`;

let limit = PAGE;
/** @type {Promise<*>|null} */
let fetching = null;
let again = false;
const opened = new Set(); // torrents whose details are open (their ids)
const detailsOf = new Map(); // id -> the details element drawn for it, kept across redraws

// The list as it is now (asked again, once, if it changes while it's asked).
// Not while a button's held down on it (what's pressed would be drawn
// again under the pointer, and the click lost), or while the page isn't
// seen: once it's let go of, or seen again.
let pressed = false;
let held = false;
/**
 * The list asked for again (what's searched for, as many as are shown) and
 * drawn (`render`). Put off while a button's held down on the list or the page
 * isn't seen (`unheld` does it then); called while it's being asked for, it's
 * asked once more after.
 */
async function refresh() {
  if (pressed || document.hidden) {
    held = true;
    return;
  }
  if (fetching) {
    again = true;
    return fetching;
  }
  fetching = downloads.list(search.value, limit).then(
    (now) => {
      // (Not drawn under a button pressed while it was asked for, either.)
      if (pressed) held = true;
      else render(now);
    },
    () => {},
  );
  await fetching;
  fetching = null;
  if (again) {
    again = false;
    refresh();
  }
}
downloads.onChanged(refresh);
/**
 * A refresh that was put off, done now: unless a button's still held down, or
 * the page still isn't seen.
 */
const unheld = () => {
  if (!held || pressed || document.hidden) return;
  held = false;
  refresh();
};
list.addEventListener('pointerdown', () => (pressed = true));
for (const type of ['pointerup', 'pointercancel', 'blur']) {
  addEventListener(type, () => {
    pressed = false;
    unheld();
  });
}
document.addEventListener('visibilitychange', unheld);

/** @type {number|null} */
let searchTimer = null;
search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    limit = PAGE;
    refresh();
  }, 120);
});
// Typing anywhere on the page searches: what's typed goes into the search
// box, which keeps the keyboard from then on. (Not Space on a button, which
// presses it.) Esc there empties it. (search-box.js.)
SearchBox.typeAnywhere(search);
more.addEventListener('click', () => {
  limit += PAGE;
  refresh();
});
document.getElementById('folder').addEventListener('click', () => downloads.act('folder'));
clear.addEventListener('click', () => {
  confirmBox.hidden = false;
  document.getElementById('confirm-no').focus();
});
document.getElementById('confirm-no').addEventListener('click', () => {
  confirmBox.hidden = true;
  clear.focus();
});
document.getElementById('confirm-yes').addEventListener('click', () => {
  confirmBox.hidden = true;
  downloads.act('clear');
});

/**
 * Whose downloads they are: everyone's, or (`own`: { number, tor }) a
 * private tab's sandbox's alone.
 *
 * @param {{ number: number, tor: boolean }|null} own null: everyone's
 */
function renderWhose(own) {
  const name = own && t(own.tor ? 'downloads-sandbox-tor' : 'downloads-sandbox-private', { number: own.number });
  title.textContent = own ? t('downloads-title-in', { name }) : t('downloads-title');
  document.title = title.textContent;
  privateNote.hidden = !own;
  privateNote.classList.toggle('tor', Boolean(own?.tor));
  if (own) privateNote.textContent = t('downloads-private-note', { name });
}

// { items, more, private }: drawn again, the keyboard kept where it was.
// A row that hasn't changed is kept as it is, and one that has (a download
// coming, many times a second) is changed where it is, not drawn anew: its
// buttons stay the same ones, so one under the pointer isn't drawn again
// under it (it flickered) and a click on it isn't lost.
const drawn = new Map(); // id -> { as: what it was drawn from, el: its row, box: it with its details, if open }
const latest = new Map(); // id -> the download as it is now (for what its row does)
const headings = new Map(); // a day's label -> its heading
/**
 * The list drawn from what `downloads.list` answered: a heading for each day, a
 * row for each download (a torrent's with its details, if they're open), whose
 * downloads they are, and whether there are more. A row that hasn't changed is
 * kept as it is, and one that has is changed where it is (`patch`); the
 * keyboard stays where it was.
 *
 * @param {object} now
 * @param {ListedDownload[]} now.items the downloads, newest first
 * @param {boolean} now.more whether there are more than were asked for
 * @param {{ number: number, tor: boolean }|null} now.private the sandbox whose
 *   own they are; null: everyone's
 */
function render({ items, more: hasMore, private: own }) {
  renderWhose(own);
  const focused =
    /** @type {HTMLElement|null} */ (document.activeElement?.closest?.('[data-key]'))?.dataset.key ?? null;
  const parts = [];
  const ids = new Set();
  const labels = new Set();
  let day = null;
  for (const d of items) {
    const label = dayOf(d.startedAt);
    if (label !== day) {
      day = label;
      labels.add(label);
      let heading = headings.get(label);
      if (!heading) {
        heading = document.createElement('h2');
        heading.className = 'day';
        heading.textContent = label;
        headings.set(label, heading);
      }
      parts.push(heading);
    }
    latest.set(d.id, d);
    const as = JSON.stringify([d, opened.has(d.id)]);
    let was = drawn.get(d.id);
    if (!was) {
      was = { as, el: row(d), box: null };
      drawn.set(d.id, was);
    } else if (was.as !== as) {
      was.as = as;
      was.el = patch(was.el, row(d));
    }
    ids.add(d.id);
    parts.push(withDetails(d.id, was));
  }
  for (const id of drawn.keys()) {
    if (ids.has(id)) continue;
    drawn.delete(id);
    latest.delete(id);
  }
  for (const label of headings.keys()) if (!labels.has(label)) headings.delete(label);
  const kept = new Set(parts);
  for (const el of [...list.children]) if (!kept.has(el)) el.remove();
  parts.forEach((el, i) => {
    if (list.children[i] !== el) list.insertBefore(el, list.children[i] ?? null);
  });
  more.hidden = !hasMore;
  empty.hidden = items.length > 0;
  empty.textContent = search.value.trim() ? t('downloads-empty-search') : t('downloads-empty');
  clear.disabled = !items.some((d) => d.removable);
  if (
    focused &&
    /** @type {HTMLElement|null} */ (document.activeElement?.closest?.('[data-key]'))?.dataset.key !== focused
  )
    /** @type {HTMLElement|null} */ (list.querySelector(`[data-key="${CSS.escape(focused)}"]`))?.focus({
      focusVisible: false,
    });
}

/**
 * The row for download `d`: its name, what's happened to it, and what can
 * be done with it now (open, show, keep, retry...).
 *
 * @param {ListedDownload} d a download, as `downloads.list` gives it
 * @returns {HTMLElement}
 */
function row(d) {
  const el = document.createElement('div');
  el.className = `download ${d.state}${d.dangerous ? ' dangerous' : ''}`;
  el.setAttribute('role', 'listitem');
  el.tabIndex = 0;
  el.dataset.key = `row:${d.id}`;
  el.addEventListener('keydown', (e) => {
    const now = latest.get(d.id) ?? d;
    if (e.target !== el || e.key !== 'Delete' || !now.removable) return;
    e.preventDefault();
    downloads.act(e.shiftKey && now.state === 'completed' ? 'delete' : 'remove', d.id);
  });

  const icon = document.createElement('span');
  icon.className = 'icon';
  if (d.icon && !d.dangerous) {
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.src = d.icon;
    icon.append(img);
  } else icon.innerHTML = svg(d.dangerous ? 'warning' : 'file');

  const text = document.createElement('div');
  text.className = 'text';
  const opens = d.state === 'completed' && !d.dangerous;
  const name = document.createElement(opens ? 'button' : 'span');
  name.className = 'name';
  name.dir = 'auto'; // (it runs its own way, so one too long keeps its beginning)
  name.textContent = d.name;
  if (opens) {
    /** @type {HTMLButtonElement} */ (name).type = 'button';
    name.title = t('downloads-open', { name: d.name });
    name.dataset.key = `open:${d.id}`;
    name.addEventListener('click', () => downloads.act('open', d.id));
  }
  text.append(name);
  if (d.state === 'progressing') {
    const bar = document.createElement('div');
    bar.className = `bar${d.progress === null ? ' unknown' : ''}`;
    const fill = document.createElement('span');
    if (d.progress !== null) fill.style.width = `${Math.round(d.progress * 100)}%`;
    bar.append(fill);
    text.append(bar);
  }
  const detail = document.createElement('div');
  detail.className = 'detail';
  detail.append(detailOf(d));
  detail.title = d.url;
  text.append(detail);

  const actions = document.createElement('div');
  actions.className = 'actions';
  const action = (
    /** @type {string} */ type,
    /** @type {string} */ label,
    { glyph = null, risky = false, extra = '' } = {},
  ) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `action${glyph ? '' : ' text'}${risky ? ' risky' : ''}${extra ? ` ${extra}` : ''}`;
    button.dataset.key = `${type}:${d.id}`;
    button.setAttribute('aria-label', t('downloads-action-for', { action: label, name: d.name }));
    if (glyph) {
      button.title = label;
      button.innerHTML = svg(glyph);
    } else button.textContent = label;
    button.addEventListener('click', () => (type === 'details' ? toggleDetails(d.id) : downloads.act(type, d.id)));
    actions.append(button);
  };
  if (d.torrent) {
    // (A torrent: paused and resumed, its seeding stopped; its details.)
    action('details', opened.has(d.id) ? t('downloads-action-hide-details') : t('downloads-action-details'), {
      glyph: 'more',
      extra: `details${opened.has(d.id) ? ' open' : ''}`,
    });
    if (d.torrent.phase === 'choosing') {
      action('choose', t('downloads-action-choose'), { glyph: 'choose' });
      action('cancel', t('downloads-action-cancel'));
    } else if (d.state === 'progressing') {
      action('pause', t('downloads-action-pause'), { glyph: 'pause' });
      action('cancel', t('downloads-action-cancel'));
    } else if (d.state === 'paused') {
      action('resume', t('downloads-action-resume'), { glyph: 'resume' });
      action('cancel', t('downloads-action-cancel'));
    } else {
      if (d.state === 'completed') action('show', t('downloads-action-show'), { glyph: 'folder' });
      if (d.torrent.phase === 'seeding') action('stop-seeding', t('downloads-action-stop-seeding'), { glyph: 'stop' });
      if (d.state === 'interrupted') action('retry', t('downloads-action-retry'), { glyph: 'retry' });
      if (d.url) action('copy', t('downloads-action-copy-magnet'), { glyph: 'link' });
      if (d.state === 'completed')
        action('delete', t('downloads-action-delete-files'), { glyph: 'trash', extra: 'delete' });
      action('remove', t('downloads-action-remove'), { glyph: 'close' });
    }
  } else if (d.dangerous) {
    action('discard', t('downloads-action-discard'));
    action('keep', t('downloads-action-keep'), { risky: true });
  } else if (d.state === 'progressing') {
    action('cancel', t('downloads-action-cancel'));
  } else {
    if (d.state === 'completed') action('show', t('downloads-action-show'), { glyph: 'folder' });
    if (d.state === 'blocked') action('retry', t('downloads-action-download-anyway'));
    else if (d.state === 'cancelled' || d.state === 'interrupted')
      action('retry', t('downloads-action-retry'), { glyph: 'retry' });
    if (d.url) action('copy', t('downloads-action-copy-link'), { glyph: 'link' });
    if (d.state === 'completed')
      action('delete', t('downloads-action-delete-file'), { glyph: 'trash', extra: 'delete' });
    action('remove', t('downloads-action-remove'), { glyph: 'close' });
  }

  el.append(icon, text, actions);
  return el;
}

/**
 * A torrent's row with its details under it, if they're open (both kept as
 * they're drawn again, the details filled in afresh); or the row alone.
 *
 * @param {string} id
 * @param {{ as: string, el: HTMLElement, box: HTMLElement|null }} was what's
 *   drawn for it (`drawn`); its `box` is set here
 * @returns {HTMLElement}
 */
function withDetails(id, was) {
  if (!opened.has(id) || !latest.get(id)?.torrent) {
    was.box = null;
    return was.el;
  }
  let details = detailsOf.get(id);
  if (!details) {
    details = document.createElement('div');
    details.className = 'torrent-details';
    details.textContent = t('downloads-details-loading');
    detailsOf.set(id, details);
  }
  if (!was.box) {
    was.box = document.createElement('div');
    was.box.className = 'download-with-details';
  }
  if (was.box.childNodes.length !== 2 || was.box.firstChild !== was.el || was.box.lastChild !== details)
    was.box.replaceChildren(was.el, details);
  fillDetails(id, details);
  return was.box;
}

/**
 * `old` (in the page) made the same as `now` (drawn afresh), changing only
 * what differs. An element of the same kind, for the same thing (its
 * data-key, data-file), is kept, with what it does, and given `now`'s
 * attributes, text and children; any other is replaced by `now`. Returns
 * what's in the page now.
 *
 * @typedef {ChildNode & { dataset?: DOMStringMap, localName?: string, checked?:
 *   boolean }} PatchedNode a node of either kind: text, or an element (a box
 *   to tick among them)
 * @param {PatchedNode} old
 * @param {PatchedNode} now
 * @returns {Node} `old`, or `now` if it took its place
 */
function patch(old, now) {
  const element = old.nodeType === Node.ELEMENT_NODE;
  const same =
    old.nodeType === now.nodeType &&
    old.nodeName === now.nodeName &&
    (!element || (old.dataset?.key === now.dataset?.key && old.dataset?.file === now.dataset?.file));
  if (!same) {
    old.replaceWith(now);
    return now;
  }
  if (!element) {
    if (old.nodeValue !== now.nodeValue) old.nodeValue = now.nodeValue;
    return old;
  }
  sameAttributes(/** @type {HTMLElement} */ (old), /** @type {HTMLElement} */ (now));
  if (old.localName === 'input' && old.checked !== now.checked) old.checked = now.checked;
  patchChildren(/** @type {Element} */ (old), [...now.childNodes]);
  return old;
}

/**
 * `old` given `now`'s attributes; its style (a bar's width) as a property,
 * as the page's rules allow no style attribute.
 *
 * @param {HTMLElement} old
 * @param {HTMLElement} now
 */
function sameAttributes(old, now) {
  for (const { name } of [...old.attributes])
    if (name !== 'style' && !now.hasAttribute(name)) old.removeAttribute(name);
  for (const { name, value } of now.attributes)
    if (name !== 'style' && old.getAttribute(name) !== value) old.setAttribute(name, value);
  if (old.style && old.style.cssText !== now.style.cssText) old.style.cssText = now.style.cssText;
}

/**
 * `parent`'s children made the same as `nodes`, each in its place (`patch`):
 * those `parent` hasn't are added, and those past the last of `nodes` taken
 * out.
 *
 * @param {Element} parent
 * @param {PatchedNode[]} nodes drawn afresh, not in the page
 */
function patchChildren(parent, nodes) {
  const had = [...parent.childNodes];
  nodes.forEach((node, i) => {
    if (i < had.length) patch(had[i], node);
    else parent.append(node);
  });
  for (const extra of had.slice(nodes.length)) extra.remove();
}

/**
 * Torrent `id`'s details opened, or closed if they're open (what was drawn of
 * them let go of); the list is drawn again.
 *
 * @param {string} id
 */
function toggleDetails(id) {
  if (opened.has(id)) {
    opened.delete(id);
    detailsOf.delete(id);
  } else opened.add(id);
  refresh();
}

// ---- A torrent's details ----

let detailsAsked = new Map(); // id -> when its details were last asked for
const DETAILS_EVERY = 1000; // ms: asked for again at most this often

/**
 * Torrent `id`'s details asked for and drawn in `box` (`drawDetails`): once
 * filled, at most once a second, and not under a button held down or text being
 * selected in it. If there are none, `box` says it's gone.
 *
 * @param {string} id
 * @param {HTMLElement} box its details element (`detailsOf`)
 */
async function fillDetails(id, box) {
  if (Date.now() - (detailsAsked.get(id) ?? 0) < DETAILS_EVERY && box.dataset.filled) return;
  detailsAsked.set(id, Date.now());
  const info = await downloads.details(id).catch(/** @returns {null} */ () => null);
  if (!info) {
    box.textContent = t('downloads-details-gone');
    return;
  }
  // (Not drawn again under a button held down, or text being selected in it.)
  const selection = getSelection();
  if (box.dataset.filled && (pressed || (!selection.isCollapsed && box.contains(selection.anchorNode)))) return;
  drawDetails(id, info, box);
  box.dataset.filled = '1';
}

/**
 * What's known of it, in two columns; then its files, each with how much of
 * it is here (and, while it's coming, a box to download it or not); then
 * what its trackers say.
 *
 * @param {string} id
 * @param {TorrentDetails} info its details (Torrents.sys.mjs: details)
 * @param {HTMLElement} box
 */
function drawDetails(id, info, box) {
  const coming = ['downloading', 'paused', 'finding', 'checking'].includes(info.phase);
  const size = DownloadText.size;
  const date = (/** @type {number} */ ms) =>
    ms ? new Date(ms).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '';
  const percentOf = (/** @type {number} */ number) => t('downloads-percent', { percent: number });
  const percent = (/** @type {number} */ part, /** @type {number} */ whole) =>
    whole > 0 ? percentOf(Math.floor((part / whole) * 1000) / 10) : '';
  const created = date(info.createdAt);
  const peers = info.peers && [
    t('downloads-fact-peers-value', {
      connected: info.peers.connected,
      sending: info.peers.sending,
      getting: info.peers.getting,
    }),
    info.peers.webseeds ? t('downloads-web-seeds', { count: info.peers.webseeds }) : '',
  ];
  const facts = [
    [
      'downloads-fact-downloaded',
      t('downloads-fact-downloaded-value', {
        got: DownloadText.progress(info.have, info.selected),
        percent: percent(info.have, info.selected) || percentOf(0),
      }),
    ],
    ['downloads-fact-down-speed', coming ? DownloadText.speed(info.down) : ''],
    ['downloads-fact-up-speed', info.phase === 'done' ? '' : DownloadText.speed(info.up)],
    ['downloads-fact-time-left', coming && info.down > 0 ? DownloadText.time(info.left / info.down) : ''],
    [
      'downloads-fact-uploaded',
      t('downloads-fact-uploaded-value', { size: size(info.uploaded), ratio: DownloadText.number(info.ratio || 0, 2) }),
    ],
    ['downloads-fact-peers', peers ? peers.filter(Boolean).join(' · ') : ''],
    ['downloads-fact-available', coming ? percent(info.available, info.selected) : ''],
    [
      'downloads-fact-size',
      info.selected !== info.size
        ? t('downloads-fact-size-chosen', { size: size(info.size), chosen: size(info.selected) })
        : size(info.size),
    ],
    ['downloads-fact-pieces', info.pieces ? `${info.pieces.count.toLocaleString()} × ${size(info.pieces.size)}` : ''],
    ['downloads-fact-wasted', info.wasted > 0 ? t('downloads-fact-wasted-value', { size: size(info.wasted) }) : ''],
    ['downloads-fact-location', info.folder],
    ['downloads-fact-added', date(info.addedAt)],
    ['downloads-fact-completed', date(info.doneAt)],
    [
      'downloads-fact-created',
      created && info.creator
        ? t('downloads-fact-created-by', { date: created, creator: info.creator })
        : created || info.creator,
    ],
    ['downloads-fact-comment', info.comment],
    ['downloads-fact-private', info.private ? t('downloads-fact-private-yes') : ''],
    ['downloads-fact-hash', info.hash],
    ['downloads-fact-problem', info.problem],
  ].filter(([, value]) => value);
  const grid = document.createElement('dl');
  grid.className = 'facts';
  for (const [label, value] of facts) {
    const dt = document.createElement('dt');
    dt.textContent = t(label);
    const dd = document.createElement('dd');
    dd.textContent = value;
    if (label === 'downloads-fact-location') {
      const open = document.createElement('button');
      open.type = 'button';
      open.className = 'link';
      open.textContent = t('downloads-open-folder');
      open.addEventListener('click', () => downloads.act('show', id));
      dd.append(' ', open);
    }
    if (label === 'downloads-fact-hash' || label === 'downloads-fact-location' || label === 'downloads-fact-comment')
      dd.classList.add('selectable');
    grid.append(dt, dd);
  }
  /** @type {HTMLElement[]} */
  const parts = [grid];

  if (info.files.length) {
    const heading = document.createElement('h3');
    heading.textContent = t('downloads-files', { count: info.files.length });
    const list = document.createElement('div');
    list.className = 'files';
    const SHOWN = 500;
    for (const f of info.files.slice(0, SHOWN)) {
      const row = document.createElement(coming ? 'label' : 'div');
      row.className = `file${f.wanted ? '' : ' skipped'}`;
      if (coming) {
        const box = document.createElement('input');
        box.type = 'checkbox';
        box.checked = f.wanted;
        box.dataset.file = String(f.index);
        box.title = f.wanted ? t('downloads-file-untick') : t('downloads-file-tick');
        box.addEventListener('change', () => downloads.files(id, [f.index], box.checked));
        row.append(box);
      }
      const name = document.createElement('span');
      name.className = 'name';
      name.dir = 'auto';
      name.textContent = f.name;
      name.title = f.name;
      const bar = document.createElement('span');
      bar.className = 'bar';
      const fill = document.createElement('span');
      fill.style.width = `${f.size ? Math.round((f.done / f.size) * 100) : 100}%`;
      bar.append(fill);
      const how = document.createElement('span');
      how.className = 'how';
      how.textContent = f.wanted
        ? t('downloads-file-done', { percent: percent(f.done, f.size) || percentOf(100), size: size(f.size) })
        : t('downloads-file-skipped', { size: size(f.size) });
      row.append(name, bar, how);
      list.append(row);
    }
    if (info.files.length > SHOWN)
      list.append(
        Object.assign(document.createElement('div'), {
          className: 'file more',
          textContent: t('downloads-files-more', { count: info.files.length - SHOWN }),
        }),
      );
    parts.push(heading, list);
  }

  if (info.trackers.length) {
    const heading = document.createElement('h3');
    heading.textContent = t('downloads-trackers');
    const list = document.createElement('div');
    list.className = 'trackers';
    for (const tr of info.trackers) {
      const row = document.createElement('div');
      row.className = 'tracker';
      const counts =
        tr.seeders >= 0 || tr.leechers >= 0
          ? t('downloads-tracker-peers', { seeding: Math.max(0, tr.seeders), downloading: Math.max(0, tr.leechers) })
          : '';
      row.append(
        Object.assign(document.createElement('span'), { className: 'name', textContent: tr.host }),
        Object.assign(document.createElement('span'), {
          className: 'how',
          textContent: [counts, tr.result].filter(Boolean).join(' · '),
        }),
      );
      list.append(row);
    }
    parts.push(heading, list);
  }
  // (Changed where it is each time it's updated, not drawn anew: each list
  // stays where it was scrolled to, and a file's box keeps the keyboard.)
  patchChildren(box, parts);
}

/**
 * The line under a download: how far it's got, or what happened to it and when.
 *
 * @param {ListedDownload} d a download, as `downloads.list` gives it
 * @returns {string|HTMLElement}
 */
function detailOf(d) {
  if (d.torrent) {
    const said = DownloadText.torrent(d);
    const over = ['completed', 'gone'].includes(d.state) && d.torrent.phase !== 'seeding';
    return over ? withTime([said], d.startedAt) : said;
  }
  if (d.dangerous)
    return t(
      /** @type {Record<string, string>} */ ({ insecure: 'downloads-insecure', flagged: 'downloads-flagged' })[
        d.risk
      ] ?? 'downloads-harmful',
    );
  const site = DownloadText.site(d.host);
  switch (d.state) {
    case 'progressing': {
      if (!(d.total > 0)) return DownloadText.line([DownloadText.size(d.received), site]);
      const left = d.speed > 0 ? DownloadText.timeLeft((d.total - d.received) / d.speed) : '';
      return DownloadText.line([DownloadText.progress(d.received, d.total), left, site]);
    }
    case 'completed':
      return withTime([DownloadText.size(d.total), site], d.startedAt);
    case 'cancelled':
      return withTime([t('downloads-cancelled'), site], d.startedAt);
    case 'gone':
      return withTime([t('downloads-gone'), site], d.startedAt);
    case 'blocked':
      return t('downloads-blocked');
    default:
      return withTime([t('downloads-failed'), site], d.startedAt);
  }
}

/**
 * What's said of a download (DownloadText.line), and when it was, last. The
 * time's in an element of its own, as "1:17 AM" has a number and letters,
 * which part where the interface runs the other way; and it's left out where
 * there's little room (downloads.css), which the site has more use for.
 *
 * @param {(string|Node|null)[]} said
 * @param {number} time ms; 0: not known
 * @returns {HTMLElement}
 */
function withTime(said, time) {
  const line = DownloadText.line(said);
  if (!time) return line;
  const at = document.createElement('bdi');
  at.textContent = timeOf(time);
  const when = document.createElement('span');
  when.className = 'when';
  when.append(' · ', at);
  line.append(when);
  return line;
}

/**
 * "Today", "Yesterday", or the date ("Monday, October 13", with the year if
 * it isn't this one's).
 *
 * @param {number} time ms
 * @returns {string}
 */
function dayOf(time) {
  const date = new Date(time);
  const today = new Date();
  const start = (/** @type {Date} */ d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((start(today) - start(date)) / 86400000);
  if (days === 0) return t('downloads-today');
  if (days === 1) return t('downloads-yesterday');
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });
}

/**
 * The time of day at `time`, as the user's language writes it (hours and
 * minutes); empty if there's none.
 *
 * @param {number} time ms; 0: none
 * @returns {string}
 */
const timeOf = (time) =>
  time ? new Date(time).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' }) : '';

renderWhose(null);
refresh();
