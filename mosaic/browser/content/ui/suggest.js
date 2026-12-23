// @ts-check
/**
 * @file
 * Suggestions under an address bar as it's typed in: what's typed, the
 * search engine's suggestions and pages from history
 * (window/address-bar.mjs), in a panel joined to the address bar that grows and
 * shrinks to fit. The address bar keeps the keyboard and moves the pick
 * itself; a click on one goes there, on the press (by the time the button
 * comes up, the address bar has lost the keyboard and put these away).
 */

const panel = document.getElementById('panel');
const rows = document.getElementById('rows');

/** @type {Record<string, string>} */
const ICONS = {
  search: '<circle cx="7" cy="7" r="4.25"/><path d="m10.25 10.25 3.25 3.25"/>',
  url: '<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c1.9 1.7 1.9 10.3 0 12M8 2c-1.9 1.7-1.9 10.3 0 12"/>',
  page: '<circle cx="8" cy="8" r="6"/><path d="M8 4.75V8l2.25 1.5"/>', // from history
  bookmark: '<path d="m8 2.25 1.75 3.6 3.95.55-2.86 2.77.68 3.93L8 11.25l-3.52 1.85.68-3.93L2.3 6.4l3.95-.55z"/>',
};

/**
 * The title, with what it adds to what's typed in bold. It runs its own way,
 * right to left or left to right (a page's name, an address, what's typed:
 * none are our words), so one too long keeps its beginning.
 *
 * @param {string} text the suggestion's title
 * @param {string} typed what's typed; '': nothing in bold
 * @returns {HTMLElement}
 */
function title(text, typed) {
  const el = document.createElement('span');
  el.className = 'title';
  el.dir = 'auto';
  const start = typed.trim();
  if (start && text.length > start.length && text.toLowerCase().startsWith(start.toLowerCase())) {
    const rest = document.createElement('b');
    rest.textContent = text.slice(start.length);
    el.append(text.slice(0, start.length), rest);
  } else {
    el.textContent = text;
  }
  return el;
}

/**
 * What's said after a suggestion's title, past a dash (suggest.css): a page's
 * or a bookmark's address, which runs left to right whatever the interface
 * does, so one too long keeps its beginning, the site; or our own words
 * ("Search with ..."), which run the interface's way.
 *
 * @param {Suggestion} item
 * @returns {HTMLElement} empty if there's nothing to say
 */
function hint(item) {
  const el = document.createElement('span');
  el.className = 'hint';
  if (!item.hint) return el;
  // (In an element of its own: the dash before it stays on the title's side.)
  const text = document.createElement('span');
  if (item.kind === 'page' || item.kind === 'bookmark') text.dir = 'ltr';
  text.textContent = item.hint;
  el.append(text);
  return el;
}

/**
 * A suggestion's row: what was typed standing out in it, and where it goes.
 *
 * @param {Suggestion} item its `kind`: 'search', 'url', 'page' (from
 *   history) or 'bookmark'
 * @param {number} i which it is in the list; 0: what's typed, as it is
 * @param {string} typed
 * @param {number} selected the index of the one picked
 * @returns {HTMLElement}
 */
function row(item, i, typed, selected) {
  const el = document.createElement('li');
  el.className = 'row';
  el.setAttribute('role', 'option');
  el.setAttribute('aria-selected', String(i === selected));
  el.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${ICONS[item.kind] ?? ICONS.search}</svg>`;
  el.append(
    item.kind === 'page' || item.kind === 'bookmark' || i === 0 ? title(item.title, '') : title(item.title, typed),
    hint(item),
  );
  el.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    suggest.choose(i);
  });
  return el;
}

// `panel`: where the address bar's edges fall in this view, and how tall the
// panel is to be (it grows or shrinks there, from wherever it is now).
suggest.onShow(({ items, typed, selected, panel: at }) => {
  rows.replaceChildren(...items.map((item, i) => row(item, i, typed, selected)));
  panel.classList.remove('closing');
  Object.assign(panel.style, {
    left: `${at.left}px`,
    top: `${at.top}px`,
    width: `${at.width}px`,
    height: `${at.height}px`,
  });
});

// Back into the address bar; `instant` when it's moving, so it just goes.
suggest.onHide((instant) => {
  if (instant) {
    panel.style.transition = 'none';
    panel.style.height = '0px';
    panel.getBoundingClientRect();
    panel.style.transition = '';
  } else {
    panel.classList.add('closing');
    panel.style.height = '0px';
  }
});

suggest.onSelect((index) => {
  [...rows.children].forEach((el, i) => el.setAttribute('aria-selected', String(i === index)));
});

document.addEventListener('contextmenu', (e) => e.preventDefault());
