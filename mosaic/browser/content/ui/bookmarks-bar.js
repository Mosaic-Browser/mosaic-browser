// @ts-check
/**
 * @file
 * The bookmarks bar, under the toolbar (window/bookmarks-bar.mjs says what's
 * on it, and does what's asked here): each bookmark of the "Bookmarks bar"
 * folder a button (its site's icon and its name), a folder one that opens a
 * menu of what's in it; those that don't fit go into a menu at its end
 * (fit); "Bookmarks", ours, a folder after them. A bookmark's clicked to
 * open it (with Ctrl or the middle button, in a new tab behind; with Shift,
 * one in front), right-clicked for its menu, dragged along the bar or into
 * a folder of it (one dragged from the sidebar's Bookmarks panel too).
 */
const BookmarksBar = (() => {
  const DRAG_TYPE = 'application/x-mosaic-bookmark'; // (the sidebar's panel's too: ui/sidebar.js)
  const TIP_ADDRESS = 120; // characters of a bookmark's address in its hint
  const FOLDER =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.5 1.5h4.9A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z"/></svg>';
  const GLOBE =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c1.9 1.7 1.9 10.3 0 12M8 2c-1.9 1.7-1.9 10.3 0 12"/></svg>';

  const bar = document.getElementById('bookmarks-bar');
  const list = document.getElementById('bookmarks-items');
  const more = document.getElementById('bookmarks-more');
  const other = document.getElementById('bookmarks-other');
  const api = window.shell;
  /**
   * Something done on the bar, told to the browser (window/bookmarks-bar.mjs).
   *
   * @param {string} type 'open', 'folder', 'other', 'more', 'menu', 'bar-menu'
   *   or 'move'
   * @param {object} arg which, and where
   */
  const send = (type, arg) => api.bookmarksBar(type, arg);

  /** @type {BookmarkEntry[]} */
  let items = []; // what's on it: { guid, kind: 'bookmark' | 'folder' | 'separator', title, url }
  /** @type {string[]} */
  let hidden = []; // those that don't fit (their guids), in the menu at its end
  let fitting = 0;

  /**
   * Where `el` is in the page.
   *
   * @param {Element} el
   * @returns {{ x: number, y: number, width: number, height: number }}
   */
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left, y: r.top, width: r.width, height: r.height };
  };
  /**
   * Whether the page runs right to left.
   *
   * @returns {boolean}
   */
  const rtl = () => document.documentElement.matches(':dir(rtl)');

  /**
   * The element for one of the bar's entries: a button (a bookmark's with its
   * site's icon, its name and its hint; a folder's with a folder's icon and its
   * name), or a line for a separator.
   *
   * @param {BookmarkEntry} entry with its title and, a bookmark's, its address
   * @returns {HTMLElement}
   */
  function itemElement(entry) {
    if (entry.kind === 'separator') {
      const line = document.createElement('span');
      line.className = 'bm-separator';
      line.dataset.guid = entry.guid;
      line.dataset.kind = 'separator';
      return line;
    }
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'bm';
    button.dataset.guid = entry.guid;
    button.dataset.kind = entry.kind;
    button.draggable = true;
    const name = document.createElement('span');
    name.className = 'bm-label';
    name.dir = 'auto'; // (it runs its own way, so one too long keeps its beginning)
    if (entry.kind === 'folder') {
      button.innerHTML = FOLDER;
      name.textContent = entry.title;
      button.setAttribute('aria-haspopup', 'menu');
    } else {
      const icon = document.createElement('img');
      icon.alt = '';
      icon.draggable = false;
      icon.addEventListener('error', () => (icon.outerHTML = GLOBE), { once: true });
      icon.src = `page-icon:${entry.url}`;
      button.append(icon);
      name.textContent = entry.title;
      const address = entry.url.length > TIP_ADDRESS ? `${entry.url.slice(0, TIP_ADDRESS - 1)}…` : entry.url;
      button.dataset.tip = entry.title ? `${entry.title}\n${address}` : address;
      if (!entry.title) button.classList.add('unnamed');
    }
    button.append(name);
    return button;
  }

  /**
   * Drawn again: `shown.items`, and `shown.other` (whether "Bookmarks" has
   * anything, for its folder at the end).
   *
   * @param {BookmarksBarShown} shown
   */
  function render(shown) {
    items = Array.isArray(shown?.items) ? shown.items : [];
    other.hidden = !shown?.other;
    list.replaceChildren(...items.map(itemElement));
    if (!items.length) {
      const hint = document.createElement('span');
      hint.className = 'bm-hint';
      hint.textContent = t('shell-bookmarks-bar-empty');
      list.append(hint);
    }
    fit();
  }

  /** Those that don't fit put away, from its end, into the menu there. */
  function fit() {
    cancelAnimationFrame(fitting);
    fitting = 0;
    const all = /** @type {HTMLElement[]} */ ([...list.querySelectorAll('.bm, .bm-separator')]);
    for (const el of all) el.hidden = false;
    more.hidden = true;
    hidden = [];
    if (bar.hidden || !all.length) return;
    /**
     * Whether what shows is wider than the bar.
     *
     * @returns {boolean}
     */
    const over = () => list.scrollWidth > list.clientWidth + 1;
    if (!over()) return;
    more.hidden = false;
    let from = all.length;
    while (from > 0 && over()) all[--from].hidden = true;
    // (No separator left dangling at the end of what shows.)
    while (from > 0 && all[from - 1].dataset.kind === 'separator') all[--from].hidden = true;
    hidden = all
      .slice(from)
      .filter((el) => el.dataset.kind !== 'separator')
      .map((el) => el.dataset.guid);
    if (!hidden.length) more.hidden = true;
  }
  /**
   * fit, on the next frame (once, however often it's asked meanwhile).
   *
   * @returns {number} the frame's request, for fit to call off
   */
  const fitSoon = () => (fitting ||= requestAnimationFrame(fit));
  new ResizeObserver(fitSoon).observe(bar);

  /**
   * Shown, or put away (the window's state: ui/shell.js).
   *
   * @param {boolean} shown
   */
  function show(shown) {
    if (bar.hidden === !shown) return;
    bar.hidden = !shown;
    document.body.classList.toggle('bookmarks-bar', shown);
    if (shown) fitSoon();
  }

  // ---- Opened, and their menus ----

  /**
   * Where a click opens a bookmark: 'background' (the middle button, or with
   * Ctrl), 'tab' (with Shift) or 'current'.
   *
   * @param {MouseEvent} e
   * @returns {string}
   */
  const where = (e) => (e.button === 1 || e.ctrlKey || e.metaKey ? 'background' : e.shiftKey ? 'tab' : 'current');
  /**
   * The bar's button (a bookmark's or a folder's) that `e` happened on.
   *
   * @param {Event} e
   * @returns {HTMLElement|null} null: not on one
   */
  const itemAt = (e) =>
    /** @type {HTMLElement|null} */ (/** @type {Element} */ (e.target).closest?.('.bm[data-guid]') ?? null);

  list.addEventListener('click', (e) => {
    const el = itemAt(e);
    if (!el) return;
    if (el.dataset.kind === 'folder') send('folder', { guid: el.dataset.guid, rect: rectOf(el) });
    else send('open', { guid: el.dataset.guid, where: where(e) });
  });
  list.addEventListener('auxclick', (e) => {
    const el = itemAt(e);
    if (e.button === 1 && el && el.dataset.kind === 'bookmark')
      send('open', { guid: el.dataset.guid, where: 'background' });
  });
  // (The middle button doesn't start scrolling here.)
  bar.addEventListener('mousedown', (e) => e.button === 1 && e.preventDefault());
  more.addEventListener('click', () => send('more', { guids: hidden, rect: rectOf(more) }));
  other.addEventListener('click', () => send('other', { rect: rectOf(other) }));
  bar.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    e.stopPropagation();
    const el = itemAt(e);
    const point = { x: e.clientX, y: e.clientY };
    if (el) send('menu', { guid: el.dataset.guid, point });
    else send('bar-menu', { point });
  });

  // ---- Dragged ----

  /** @type {string|null} */
  let dragging = null; // the one of the bar's being dragged (its guid)

  /** The marks of where a drop would go, taken off. */
  const clearMarks = () => {
    for (const el of bar.querySelectorAll('.drop-before, .drop-after, .drop-into'))
      el.classList.remove('drop-before', 'drop-after', 'drop-into');
  };

  /**
   * Where what's dragged would go: { el, at: 'before' | 'after' | 'into' },
   * { other: true } (into "Bookmarks"), or { end: true } (the bar's end).
   *
   * @param {DragEvent} e
   * @returns {{ el?: HTMLElement, at?: string, other?: boolean, end?: boolean }}
   *   one of those three
   */
  function dropPlace(e) {
    if (/** @type {Element} */ (e.target).closest?.('#bookmarks-other')) return { other: true };
    const shown = /** @type {HTMLElement[]} */ ([...list.querySelectorAll('.bm, .bm-separator')]).filter(
      (el) => !el.hidden,
    );
    for (const el of shown) {
      const r = el.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right) continue;
      const along = (e.clientX - r.left) / Math.max(1, r.width);
      const from = rtl() ? 1 - along : along; // (from its start, the way the bar runs)
      if (el.dataset.kind === 'folder' && el.dataset.guid !== dragging && from > 0.25 && from < 0.75)
        return { el, at: 'into' };
      return { el, at: from < 0.5 ? 'before' : 'after' };
    }
    return { end: true };
  }

  list.addEventListener('dragstart', (e) => {
    const el = itemAt(e);
    if (!el) return;
    dragging = el.dataset.guid;
    const entry = items.find((i) => i.guid === dragging);
    e.dataTransfer.setData(DRAG_TYPE, dragging);
    if (entry?.url) e.dataTransfer.setData('text/plain', entry.url);
    e.dataTransfer.effectAllowed = 'move';
    el.classList.add('dragging');
    api.hideTip?.();
  });
  list.addEventListener('dragend', () => {
    dragging = null;
    clearMarks();
    for (const el of list.querySelectorAll('.dragging')) el.classList.remove('dragging');
  });
  bar.addEventListener('dragover', (e) => {
    if (!e.dataTransfer.types.includes(DRAG_TYPE)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    clearMarks();
    const place = dropPlace(e);
    if (place.other) other.classList.add('drop-into');
    else if (place.el && place.el.dataset.guid !== dragging) place.el.classList.add(`drop-${place.at}`);
    else if (place.end)
      /** @type {HTMLElement[]} */ ([...list.querySelectorAll('.bm, .bm-separator')])
        .filter((el) => !el.hidden)
        .at(-1)
        ?.classList.add('drop-after');
  });
  bar.addEventListener('dragleave', (e) => !bar.contains(/** @type {Node|null} */ (e.relatedTarget)) && clearMarks());
  bar.addEventListener('drop', (e) => {
    const guid = e.dataTransfer.getData(DRAG_TYPE);
    clearMarks();
    if (!guid) return;
    e.preventDefault();
    const place = dropPlace(e);
    if (place.other) return void send('move', { guid, into: 'other' });
    if (place.end) {
      // (After the last that shows: before the first put away, if any are.)
      return void send('move', { guid, before: hidden[0] ?? null });
    }
    const target = place.el.dataset.guid;
    if (target === guid) return;
    if (place.at === 'into') return void send('move', { guid, into: target });
    const at = items.findIndex((i) => i.guid === target);
    const before = place.at === 'before' ? target : (items[at + 1]?.guid ?? null);
    if (before !== guid) send('move', { guid, before });
  });

  api.onBookmarksBar(render);
  return { show, fit };
})();
