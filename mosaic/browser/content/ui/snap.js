// @ts-check
/**
 * @file
 * The snap layer: a transparent page over the whole window. It shows the snap
 * layouts picker under the toolbar's split button, and afterwards a chooser
 * in each new, empty space for filling it with one of the other open tabs.
 */

/**
 * The page's element with id `id`.
 *
 * @param {string} id
 * @returns {HTMLElement|null}
 */
const $ = (id) => document.getElementById(id);
Tooltips.setup(snap); // our hints for buttons (tooltips.js)
SiteIcons.setup('.big-icon, .card-title img'); // (a dark one, on the dark theme, given a light backing: site-icons.js)
const picker = $('picker');
const assist = $('assist');
const anchorsEl = $('anchors');

const CLOSE_DELAY = 350; // ms after the pointer leaves the picker and the buttons
const ANCHOR_SLACK = 4; // px around the buttons that still counts as "on them"

/** @type {'picker'|'assist'|'applying'|null} */
let mode = null;
/** @type {SnapAnchor[]} */
let anchors = [];
/** @type {number|null} */
let closeTimer = null;

/**
 * Whether the point (`x`, `y`) is in box `r`, or no more than `slack` px
 * outside it.
 *
 * @param {{ x: number, y: number, width: number, height: number }} r
 * @param {number} x
 * @param {number} y
 * @param {number} [slack=0] px
 * @returns {boolean}
 */
const within = (r, x, y, slack = 0) =>
  x >= r.x - slack && x < r.x + r.width + slack && y >= r.y - slack && y < r.y + r.height + slack;
/**
 * Whether the layer's laid out right to left (its language's way).
 *
 * @returns {boolean}
 */
const rtl = () => document.dir === 'rtl'; // laid out right to left (its language's way)

/**
 * The layer emptied, for the picker or the choosers to be shown afresh: both
 * hidden, the split button's stand-ins gone, a close under way forgotten.
 */
function reset() {
  clearTimeout(closeTimer);
  closeTimer = null;
  document.body.classList.remove('closing');
  picker.hidden = true;
  assist.hidden = true;
  anchorsEl.replaceChildren();
}

snap.onClose(() => {
  mode = null;
  clearTimeout(closeTimer);
  document.body.classList.add('closing');
});

// ---- Picker ---------------------------------------------------------------

snap.onPicker((data) => {
  reset();
  mode = 'picker';
  anchors = data.anchors;
  anchorsEl.replaceChildren(
    ...anchors.map(({ rect }) => {
      const el = document.createElement('div');
      el.className = 'anchor';
      Object.assign(el.style, {
        left: `${rect.x}px`,
        top: `${rect.y}px`,
        width: `${rect.width}px`,
        height: `${rect.height}px`,
      });
      return el;
    }),
  );
  renderLayouts(data.layouts);
  picker.hidden = false;
  placePicker();
  // (Opened by resting the pointer on the button: the keyboard stays where it was.)
  if (data.focus) /** @type {HTMLElement|null} */ (picker.querySelector('.zone'))?.focus({ preventScroll: true });
});

/**
 * The snap picker's layouts, each split into the spaces a tab can go in.
 *
 * @param {SnapChoice[]} layouts a zone: where that space is in the layout's
 *   tile
 */
function renderLayouts(layouts) {
  const caption = $('caption');
  $('layouts').replaceChildren(
    ...layouts.map((layout) => {
      const tile = document.createElement('div');
      tile.className = 'layout'; // its name shows in the caption as it's pointed at
      layout.zones.forEach((r, zone) => {
        const button = document.createElement('button');
        button.className = 'zone';
        button.setAttribute(
          'aria-label',
          t('shell-snap-space', { layout: layout.title, number: zone + 1, count: layout.zones.length }),
        );
        Object.assign(button.style, {
          left: `${r.x + 4}px`,
          top: `${r.y + 4}px`,
          width: `${r.width}px`,
          height: `${r.height}px`,
        });
        button.addEventListener('mouseenter', () => (caption.textContent = layout.title));
        button.addEventListener('focus', () => (caption.textContent = layout.title));
        button.addEventListener('click', () => {
          mode = 'applying';
          snap.apply(layout.id, zone);
        });
        tile.append(button);
      });
      return tile;
    }),
  );
  caption.textContent = t('shell-snap-caption');
}

/**
 * Below the split button, lined up with its end edge (its right, or its left
 * in a right-to-left language), kept inside the window.
 */
function placePicker() {
  const top = Math.max(...anchors.map((a) => a.rect.y + a.rect.height)) + 6;
  const width = picker.offsetWidth;
  const end = rtl()
    ? Math.min(...anchors.map((a) => a.rect.x))
    : Math.max(...anchors.map((a) => a.rect.x + a.rect.width));
  const left = Math.min(Math.max(8, rtl() ? end : end - width), innerWidth - width - 8);
  picker.style.left = `${left}px`;
  picker.style.top = `${top}px`;
}

// The picker stays while the pointer is on it or on the split button, and
// closes a moment after it leaves both.
document.addEventListener('pointermove', (e) => {
  if (mode !== 'picker') return;
  const inside =
    picker.contains(/** @type {Node} */ (e.target)) ||
    anchors.some((a) => within(a.rect, e.clientX, e.clientY, ANCHOR_SLACK));
  if (inside) {
    clearTimeout(closeTimer);
    closeTimer = null;
  } else if (!closeTimer) {
    closeTimer = setTimeout(() => snap.close(), CLOSE_DELAY);
  }
});
document.documentElement.addEventListener('mouseleave', () => {
  if (mode === 'picker' && !closeTimer) closeTimer = setTimeout(() => snap.close(), CLOSE_DELAY);
});

// Arrow keys move between spaces; Enter picks one.
picker.addEventListener('keydown', (e) => {
  const zones = [...picker.querySelectorAll('.zone')];
  const i = zones.indexOf(document.activeElement);
  const step = { ArrowRight: rtl() ? -1 : 1, ArrowDown: 1, ArrowLeft: rtl() ? 1 : -1, ArrowUp: -1 }[e.key];
  if (step === undefined || i === -1) return;
  e.preventDefault();
  /** @type {HTMLElement} */ (zones[(i + step + zones.length) % zones.length]).focus();
});

// ---- Filling the new spaces -----------------------------------------------

snap.onAssist(({ zones, candidates }) => {
  const first = mode !== 'assist';
  if (first) reset();
  mode = 'assist';
  assist.hidden = false;
  assist.replaceChildren(...zones.map((zone) => renderAssistZone(zone, candidates, first)));
  if (first) /** @type {HTMLElement|null} */ (assist.querySelector('.card'))?.focus({ preventScroll: true });
});

/**
 * One space left to fill after a layout's chosen: the other open tabs to
 * put there, with their pictures, or "Keep new tab".
 *
 * @param {SnapZone} zone the space's pane, and where it is in the window
 * @param {SnapCandidate[]} candidates the other open tabs
 * @param {boolean} animate the choosers have just come: it grows in
 * @returns {HTMLElement}
 */
function renderAssistZone(zone, candidates, animate) {
  const el = document.createElement('section');
  el.className = `assist-zone${animate ? ' entering' : ''}`;
  el.setAttribute('aria-label', t('shell-snap-choose'));
  Object.assign(el.style, {
    left: `${zone.rect.x}px`,
    top: `${zone.rect.y}px`,
    width: `${zone.rect.width}px`,
    height: `${zone.rect.height}px`,
  });

  const header = document.createElement('header');
  const heading = document.createElement('h2');
  heading.textContent = t('shell-snap-choose');
  const keep = document.createElement('button');
  keep.className = 'keep';
  keep.textContent = t('shell-snap-keep');
  keep.addEventListener('click', () => snap.keep(zone.paneId));
  header.append(heading, keep);

  const cards = document.createElement('div');
  cards.className = 'cards';
  candidates.forEach((c, i) => {
    const card = document.createElement('button');
    card.className = 'card';
    card.dataset.tip = c.url ? `${c.title}\n${c.url}` : c.title;
    card.style.animationDelay = `${Math.min(i, 8) * 30}ms`;

    const thumb = document.createElement('div');
    thumb.className = 'thumb';
    const picture = document.createElement('img');
    picture.alt = '';
    if (c.thumbnail) {
      picture.className = 'shot';
      picture.src = c.thumbnail;
    } else if (c.favicon) {
      picture.className = 'big-icon';
      picture.src = c.favicon;
    }
    if (picture.src) thumb.append(picture);

    const title = document.createElement('div');
    title.className = 'card-title';
    if (c.favicon) {
      const icon = document.createElement('img');
      icon.alt = '';
      icon.src = c.favicon;
      icon.addEventListener('error', () => icon.remove());
      title.append(icon);
    }
    const text = document.createElement('span');
    text.dir = 'auto'; // (it runs its own way, so one too long keeps its beginning)
    text.textContent = c.title;
    title.append(text);

    card.append(thumb, title);
    card.addEventListener('click', () => snap.choose(zone.paneId, c.groupId));
    cards.append(card);
  });

  el.append(header, cards);
  return el;
}

// ---- Closing --------------------------------------------------------------

document.addEventListener('pointerdown', (e) => {
  if (mode === 'picker') {
    // The split button is under this layer: pass its clicks on.
    const anchor = anchors.find((a) => within(a.rect, e.clientX, e.clientY));
    if (anchor) return snap.anchor(anchor.command);
    if (!picker.contains(/** @type {Node} */ (e.target))) snap.close();
  } else if (mode === 'assist' && !(/** @type {Element} */ (e.target).closest('.assist-zone'))) {
    snap.close(); // the spaces keep their new tabs
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mode) {
    e.preventDefault();
    snap.close();
  }
});

// Arrow keys move between the tabs offered in a space.
assist.addEventListener('keydown', (e) => {
  const card = /** @type {Element} */ (e.target).closest('.card');
  const step = { ArrowRight: rtl() ? -1 : 1, ArrowDown: 1, ArrowLeft: rtl() ? 1 : -1, ArrowUp: -1 }[e.key];
  if (!card || step === undefined) return;
  const cards = [...card.parentElement.children];
  e.preventDefault();
  /** @type {HTMLElement} */ (cards[(cards.indexOf(card) + step + cards.length) % cards.length]).focus();
});
