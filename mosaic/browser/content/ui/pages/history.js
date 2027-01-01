// @ts-check
/**
 * @file
 * The history page: the pages visited (window.browsingHistory, from
 * bridge/history.js), newest first, by day, a page once a day, as they
 * change. A page opens from its title (in this tab; a middle click, or Ctrl,
 * for a new one); its × takes it out of history (every visit of it). What's
 * typed searches addresses and titles. Above them, what was closed lately
 * (a tab or a window, opened again from its title; its × takes it off the
 * list), and the sessions saved (a window's tabs, by name: opened in a new
 * window, or in this one; renamed, deleted), as typed for too.
 */

const PAGE = 150; // shown at first, and more each time
const CLOSED_SHOWN = 5; // closed ones listed, till "Show all"
const list = document.getElementById('list');
SiteIcons.setup('.icon img'); // (a dark one, on the dark theme, given a light backing: site-icons.js)
const search = document.getElementById('search');
const empty = document.getElementById('empty');
const more = document.getElementById('more');
const closedSection = document.getElementById('closed');
const closedList = document.getElementById('closed-list');
const closedMore = document.getElementById('closed-more');
const sessionsSection = document.getElementById('sessions');
const sessionsList = document.getElementById('sessions-list');
const visited = document.getElementById('visited');

/** @type {Record<string, string>} */
const ICONS = {
  window: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 6h12"/>',
  session:
    '<rect x="2" y="4.5" width="9.5" height="8" rx="1.5"/><path d="M4.5 4.5V3.75c0-.7.55-1.25 1.25-1.25h7c.7 0 1.25.55 1.25 1.25v6.5c0 .7-.55 1.25-1.25 1.25h-1"/>',
  here: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M8 6v4.5M5.75 8.25 8 10.5l2.25-2.25"/>',
  rename: '<path d="M10.5 2.75 13.25 5.5 6 12.75H3.25V10z"/>',
  globe: '<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c-2 2.2-2 9.8 0 12M8 2c2 2.2 2 9.8 0 12"/>',
  close: '<path d="M4.5 4.5l7 7M11.5 4.5l-7 7"/>',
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

/**
 * The list as it is now, as far as it's been shown (asked again, once, if
 * it changes while it's asked).
 */
async function refresh() {
  if (fetching) {
    again = true;
    return fetching;
  }
  fetching = browsingHistory.list(search.value, { limit }).then(render, () => {});
  await fetching;
  fetching = null;
  if (again) {
    again = false;
    refresh();
  }
}
// (Not while the page isn't in sight, a tab behind others: once it's
// shown again.)
let stale = false;
browsingHistory.onChanged(() => {
  if (document.hidden) stale = true;
  else refresh();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden || !stale) return;
  stale = false;
  refresh();
});

// What a screen reader's told, politely (a page taken out, say).
const said = document.createElement('div');
said.setAttribute('role', 'status');
Object.assign(said.style, {
  position: 'absolute',
  width: '1px',
  height: '1px',
  overflow: 'hidden',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
});
document.body.append(said);
/**
 * `text` told to a screen reader, politely (the same words again are said
 * again).
 *
 * @param {string} text
 */
const say = (text) => {
  said.textContent = '';
  requestAnimationFrame(() => (said.textContent = text));
};

/**
 * The keyboard's place, kept as rows go: the row `row` (going now) hands it
 * to the next row's title in `container`, or the one before, or the search
 * box.
 *
 * @param {HTMLElement} row
 * @param {HTMLElement} container the list it's in
 */
function focusAfter(row, container) {
  if (!row.contains(document.activeElement)) return;
  const rows = [...container.querySelectorAll('.visit')].filter((r) => r === row || !r.classList.contains('going'));
  const at = rows.indexOf(row);
  const next =
    rows.slice(at + 1).find((r) => r !== row) ??
    rows
      .slice(0, at)
      .reverse()
      .find((r) => r !== row);
  /** @type {HTMLElement} */ (next?.querySelector('.title') ?? search).focus();
}

/**
 * `draw()`, the keyboard kept where it was: a row drawn again (by its
 * data-key) has the same button or link focused as before.
 *
 * @param {HTMLElement} container
 * @param {() => void} draw
 */
function keepingFocus(container, draw) {
  const at = document.activeElement;
  const row = at && container.contains(at) ? /** @type {HTMLElement|null} */ (at.closest('[data-key]')) : null;
  const which = row ? [...row.querySelectorAll('a, button')].indexOf(at) : -1;
  draw();
  if (!row || document.activeElement === at) return;
  const again = /** @type {HTMLElement[]} */ ([...container.querySelectorAll('[data-key]')]).find(
    (r) => r.dataset.key === row.dataset.key,
  );
  /** @type {HTMLElement|undefined} */ (again?.querySelectorAll('a, button')[which])?.focus({ preventScroll: true });
}

/** @type {number|null} */
let searchTimer = null;
search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    limit = PAGE;
    refresh();
    renderSessions();
  }, 150);
});
// Typing anywhere on the page searches: what's typed goes into the search
// box, which keeps the keyboard from then on. (Not Space on a button or a
// link, which presses the one and scrolls past the other.) Esc there
// empties it. (search-box.js.)
SearchBox.typeAnywhere(search, { pressed: 'button, a' });
more.addEventListener('click', () => {
  limit += PAGE;
  refresh();
});
document.getElementById('clear').addEventListener('click', () => browsingHistory.clear());
document.getElementById('save-session').addEventListener('click', () => browsingHistory.sessionsAct('save'));

// The rows shown, by day and address, and the days' groups, by day: kept
// from one drawing to the next, so a change (a page visited, a title)
// moves or adds only what it must, and what's focused stays.
let shownRows = new Map();
let shownDays = new Map();
let dayIds = 0;

/**
 * Each day: its heading, and its own list of pages (a list of days, each
 * with a list in it).
 *
 * @param {string} label the day, as `dayOf` says it
 * @returns {{ el: HTMLElement, rows: HTMLElement }} the group, and its list of
 *   pages
 */
function dayGroup(label) {
  const el = document.createElement('div');
  el.className = 'day-group';
  el.setAttribute('role', 'listitem');
  const heading = document.createElement('h2');
  heading.className = 'day';
  heading.id = `day-${++dayIds}`;
  heading.textContent = label;
  const rows = document.createElement('div');
  rows.setAttribute('role', 'list');
  rows.setAttribute('aria-labelledby', heading.id);
  el.append(heading, rows);
  return { el, rows };
}

/**
 * `container`'s children as `wanted`, moving as few as it can.
 *
 * @param {HTMLElement} container
 * @param {HTMLElement[]} wanted in order; any other child is taken out
 */
function arrange(container, wanted) {
  wanted.forEach((el, i) => {
    const there = container.children[i];
    if (there !== el) container.insertBefore(el, there ?? null);
  });
  while (container.children.length > wanted.length) container.lastElementChild.remove();
}

/**
 * The pages visited, drawn from what `browsingHistory.list` answered: by day, a
 * page once a day. A row shown already, with the same title, is kept, and only
 * what must be is moved or added; the keyboard stays where it was. Then whether
 * there are more, or none at all.
 *
 * @param {object} now
 * @param {{ url: string, title: string, at: number }[]} now.items the visits,
 *   newest first (`at`: ms)
 * @param {boolean} now.more whether there are more than were asked for
 */
function render({ items, more: hasMore }) {
  const rows = new Map();
  const days = new Map();
  for (const visit of items) {
    const label = dayOf(visit.at);
    const key = `${label}\n${visit.url}`;
    if (rows.has(key)) continue;
    if (!days.has(label)) days.set(label, { ...(shownDays.get(label) ?? dayGroup(label)), wanted: [] });
    const el = shownRows.get(key)?.visit.title === visit.title ? shownRows.get(key).el : row(visit);
    el.dataset.key = key;
    el.classList.remove('going');
    el.querySelector('.time').textContent = timeOf(visit.at);
    rows.set(key, { el, visit });
    days.get(label).wanted.push(el);
  }
  keepingFocus(list, () => {
    for (const day of days.values()) arrange(day.rows, day.wanted);
    arrange(
      list,
      [...days.values()].map((day) => day.el),
    );
  });
  shownRows = rows;
  shownDays = days;
  more.hidden = !hasMore;
  empty.hidden = items.length > 0;
  showVisitedTitle();
  empty.textContent = search.value.trim() ? t('history-empty-search') : t('history-empty');
}

/**
 * One page visited: when (that day), its icon, its title (a link to it) and
 * its site, and its ×.
 *
 * @param {{ url: string, title: string, at: number }} visit `at`: ms
 * @returns {HTMLElement}
 */
function row(visit) {
  const el = document.createElement('div');
  el.className = 'visit';
  el.setAttribute('role', 'listitem');
  const time = document.createElement('span');
  time.className = 'time';
  time.textContent = timeOf(visit.at);
  const icon = document.createElement('span');
  icon.className = 'icon';
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  img.addEventListener('error', () => (icon.innerHTML = svg('globe')), { once: true });
  img.src = `page-icon:${visit.url}`;
  icon.append(img);
  const link = document.createElement('a');
  link.className = 'title';
  link.dir = 'auto'; // (it runs its own way, so one too long keeps its beginning)
  link.href = visit.url;
  link.textContent = visit.title || visit.url;
  link.title = visit.url;
  // (Shift: a new window, opened by the browser in this tab's sandbox, if
  // it's in one; Firefox's own would be in none.)
  link.addEventListener('click', (e) => {
    if (
      !e.shiftKey ||
      e.button !== 0 ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      !/^(https?|file):/i.test(visit.url) ||
      !browsingHistory.openWindow
    )
      return;
    e.preventDefault();
    browsingHistory.openWindow(visit.url);
  });
  const host = document.createElement('span');
  host.className = 'host';
  host.dir = 'ltr'; // (a web address: one too long keeps its beginning)
  host.textContent = hostOf(visit.url);
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'remove';
  remove.setAttribute('aria-label', t('history-remove-page', { title: visit.title || hostOf(visit.url) }));
  remove.title = t('history-remove');
  remove.innerHTML = svg('close');
  remove.addEventListener('click', () => {
    // (Gone at once here, every day it's under, the keyboard going on to
    // the next; the list's asked again as history says it's gone.)
    const going = [...list.querySelectorAll('.visit')].filter(
      (other) => /** @type {HTMLAnchorElement|null} */ (other.querySelector('.title'))?.href === link.href,
    );
    for (const other of going) other.classList.add('going');
    focusAfter(el, list);
    for (const other of going) other.remove();
    for (const group of list.querySelectorAll('.day-group')) if (!group.querySelector('.visit')) group.remove();
    browsingHistory.remove([visit.url]);
    say(t('history-removed', { title: visit.title || hostOf(visit.url) }));
  });
  el.append(time, icon, link, host, remove);
  return el;
}

// ---- Closed, and saved sessions ----

/** @type {{ closed: ClosedListed[], saved: SavedListed[] }} */
let sessions = { closed: [], saved: [] };
let allClosed = false; // "Show all"

/**
 * What was closed lately and the sessions saved, asked for again and drawn
 * (`renderSessions`): none of either, if they can't be had.
 */
async function refreshSessions() {
  sessions = (await browsingHistory.sessions().catch(/** @returns {null} */ () => null)) ?? { closed: [], saved: [] };
  renderSessions();
}
browsingHistory.onSessionsChanged(refreshSessions);
closedMore.addEventListener('click', () => {
  allClosed = true;
  renderSessions();
});

/**
 * Whether `text` has every word typed.
 *
 * @param {string} text
 * @returns {boolean} true when nothing's typed
 */
function matches(text) {
  const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const hay = String(text).toLowerCase();
  return words.every((w) => hay.includes(w));
}

/**
 * What was closed lately and the sessions saved, drawn: those that have every
 * word typed (of the closed, the first few only, till "Show all" or a search),
 * the keyboard kept where it was. A section with none is hidden.
 */
function renderSessions() {
  const closed = sessions.closed.filter((c) => matches(`${c.title} ${c.url}`));
  const shown = allClosed || search.value.trim() ? closed : closed.slice(0, CLOSED_SHOWN);
  keepingFocus(closedList, () => closedList.replaceChildren(...shown.map(closedRow)));
  closedSection.hidden = !closed.length;
  closedMore.hidden = shown.length === closed.length;
  closedMore.textContent = t('history-closed-show-all', { count: closed.length });
  const saved = sessions.saved.filter((s) => matches(s.name));
  keepingFocus(sessionsList, () => sessionsList.replaceChildren(...saved.map(sessionRow)));
  sessionsSection.hidden = !saved.length;
  showVisitedTitle();
}

/** "Pages visited", over them, once there's something above. */
function showVisitedTitle() {
  visited.hidden = !list.children.length || /** @type {boolean} */ (closedSection.hidden && sessionsSection.hidden);
}

/**
 * A small button showing the icon `icon` (one of ICONS), `label` its tooltip
 * and what a screen reader says; `onClick` as it's clicked.
 *
 * @param {string} label
 * @param {string} icon
 * @param {(event: MouseEvent) => void} onClick
 * @returns {HTMLButtonElement}
 */
function iconButton(label, icon, onClick) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'remove';
  b.title = label;
  b.setAttribute('aria-label', label);
  b.innerHTML = svg(icon);
  b.addEventListener('click', onClick);
  return b;
}

/**
 * A row's title as a button: `name`, with `tip` its tooltip; `onClick` as it's
 * clicked. The name runs its own way, so one too long keeps its beginning:
 * alone, or in an element of its own among our words, which run the
 * interface's (theme.css: .with-name).
 *
 * @param {string} name
 * @param {string} tip
 * @param {(event: MouseEvent) => void} onClick
 * @param {object} [options]
 * @param {string} [options.words] the message the name's among, its { $title };
 *   none: the name alone
 * @returns {HTMLButtonElement}
 */
function titleButton(name, tip, onClick, { words } = {}) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'title';
  if (words) {
    const title = Object.assign(document.createElement('span'), { className: 'name', dir: 'auto', textContent: name });
    const line = document.createElement('span');
    line.className = 'with-name';
    line.append(...tNodes(words, { title }));
    b.append(line);
  } else {
    b.dir = 'auto';
    b.textContent = name;
  }
  b.title = tip;
  b.addEventListener('click', onClick);
  return b;
}

/**
 * One closed: when, its icon (its page's; a window's), its title (opening
 * it again), its site or how many tabs, and its ×.
 *
 * @param {ClosedListed} item { id, kind, title, url, tabs, closedAt }, as
 *   `browsingHistory.sessions` gives it
 * @returns {HTMLElement}
 */
function closedRow(item) {
  const el = document.createElement('div');
  el.className = 'visit closed';
  el.setAttribute('role', 'listitem');
  el.dataset.key = `closed-${item.id}`;
  const time = document.createElement('span');
  time.className = 'time';
  time.textContent = whenOf(item.closedAt);
  const icon = document.createElement('span');
  icon.className = 'icon';
  if (item.kind === 'window') icon.innerHTML = svg('window');
  else {
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.addEventListener('error', () => (icon.innerHTML = svg('globe')), { once: true });
    img.src = `page-icon:${item.url}`;
    icon.append(img);
  }
  const isWindow = item.kind === 'window';
  const title = titleButton(
    item.title,
    isWindow ? t('history-closed-window-tip') : t('history-closed-tab-tip', { url: item.url }),
    () => browsingHistory.sessionsAct('reopen', item.id),
    { words: isWindow ? 'history-closed-window' : undefined },
  );
  const host = document.createElement('span');
  host.className = 'host';
  // (A web address runs left to right, as a page's does; our words, the interface's way.)
  if (!isWindow) host.dir = 'ltr';
  host.textContent = isWindow
    ? t('history-tabs', { count: item.tabs })
    : /^https?:/.test(item.url)
      ? hostOf(item.url)
      : '';
  const remove = iconButton(t('history-closed-forget'), 'close', () => {
    focusAfter(el, closedList);
    el.remove();
    browsingHistory.sessionsAct('forget', item.id);
    say(t('history-closed-forgotten', { title: item.title }));
  });
  el.append(time, icon, title, host, remove);
  return el;
}

/**
 * A saved session: its icon, its name (opening it in a new window), how
 * many tabs and splits and when it was saved; opening it in this window,
 * renaming and deleting it.
 *
 * @param {SavedListed} session { id, name, savedAt, tabs, splits }, as
 *   `browsingHistory.sessions` gives it
 * @returns {HTMLElement}
 */
function sessionRow(session) {
  const el = document.createElement('div');
  el.className = 'visit session';
  el.setAttribute('role', 'listitem');
  el.dataset.key = `session-${session.id}`;
  const icon = document.createElement('span');
  icon.className = 'icon';
  icon.innerHTML = svg('session');
  const name = titleButton(session.name, t('history-session-open'), () =>
    browsingHistory.sessionsAct('open', session.id),
  );
  const about = document.createElement('span');
  about.className = 'host';
  about.textContent = [
    t('history-tabs', { count: session.tabs }),
    session.splits ? t('history-session-splits', { count: session.splits }) : '',
    savedOn(session.savedAt),
  ]
    .filter(Boolean)
    .join(' · ');
  el.append(
    icon,
    name,
    about,
    iconButton(t('history-session-open-here'), 'here', () => browsingHistory.sessionsAct('open-here', session.id)),
    iconButton(t('history-session-rename'), 'rename', () => browsingHistory.sessionsAct('rename', session.id)),
    iconButton(t('history-session-delete'), 'close', () => browsingHistory.sessionsAct('remove', session.id)),
  );
  return el;
}

/**
 * Closed today: the time; before, the day.
 *
 * @param {number} time ms
 * @returns {string}
 */
function whenOf(time) {
  const days = daysAgo(time);
  if (days === 0) return timeOf(time);
  return days === 1
    ? t('history-yesterday')
    : new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

/**
 * "saved today", "saved yesterday", "saved Oct 30" (with the year if it
 * isn't this one).
 *
 * @param {number} time ms
 * @returns {string}
 */
function savedOn(time) {
  const days = daysAgo(time);
  if (days === 0) return t('history-session-saved-today');
  if (days === 1) return t('history-session-saved-yesterday');
  const date = new Date(time);
  return t('history-session-saved-on', {
    date: date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() === new Date().getFullYear() ? undefined : 'numeric',
    }),
  });
}

/**
 * From the palette, or the window: one of these in sight ('closed': all of
 * them listed).
 *
 * @param {string} section 'closed' or 'sessions'; anything else: nothing
 */
function go(section) {
  if (section === 'closed') {
    allClosed = true;
    renderSessions();
  }
  const target = section === 'closed' ? closedSection : section === 'sessions' ? sessionsSection : null;
  if (target && !target.hidden) target.scrollIntoView({ block: 'start' });
}
browsingHistory.onGo(go);

/**
 * `url`'s host, without a "www." before it; '' if it isn't an address.
 *
 * @param {string} url
 * @returns {string}
 */
function hostOf(url) {
  try {
    return new URL(url).host.replace(/^www\./, '');
  } catch {
    return '';
  }
}

/**
 * How many days before today `time` was (0: today), by the computer's clock.
 *
 * @param {number} time ms
 * @returns {number}
 */
function daysAgo(time) {
  const start = (/** @type {Date} */ d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return Math.round((start(new Date()) - start(new Date(time))) / 86400000);
}

/**
 * "Today", "Yesterday", or the date ("Monday, October 13", with the year if
 * it isn't this one).
 *
 * @param {number} time ms
 * @returns {string}
 */
function dayOf(time) {
  const date = new Date(time);
  const today = new Date();
  const days = daysAgo(time);
  if (days === 0) return t('history-today');
  if (days === 1) return t('history-yesterday');
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: date.getFullYear() === today.getFullYear() ? undefined : 'numeric',
  });
}

/**
 * The time of day at `time`, as the user's language writes it (hours and
 * minutes).
 *
 * @param {number} time ms
 * @returns {string}
 */
const timeOf = (time) => new Date(time).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

refresh();
refreshSessions().then(() => go(location.hash.slice(1)));
search.focus();
