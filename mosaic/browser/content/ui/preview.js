// @ts-check
/**
 * @file
 * The tab hover preview card. The main process sends what to show; the card
 * lays itself out and reports its height so the view can be sized to it.
 */

const card = document.getElementById('card');
SiteIcons.setup('.cell .icon, .rows img'); // (a dark one, on the dark theme, given a light backing: site-icons.js)

preview.onShow((data) => {
  render(data);
  preview.setSize(card.offsetHeight);
});

preview.onReveal(() => {
  // Wait a frame so the view is on screen before the transition starts.
  requestAnimationFrame(() => card.classList.remove('hidden'));
});

preview.onHide(() => card.classList.add('hidden'));

// ---- Rendering --------------------------------------------------------------

/**
 * A new `tag` element with `props` set on it and `children` in it (any that's
 * null, false or empty left out).
 *
 * @param {string} tag
 * @param {Record<string, *>} [props={}] properties to set (className, textContent...)
 * @param {...(Node|string|false|null|undefined)} children
 * @returns {HTMLElement}
 */
function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(.../** @type {(Node|string)[]} */ (children.filter(Boolean)));
  return node;
}

/**
 * A picture of `src`, which takes itself out again if it can't be loaded; null
 * with no `src`.
 *
 * @param {string|null|undefined} src
 * @param {string} [className]
 * @returns {HTMLElement|null}
 */
function image(src, className) {
  if (!src) return null;
  const img = el('img', { className, src, alt: '' });
  img.addEventListener('error', () => img.remove());
  return img;
}

/**
 * A page's site (its address's host); the address as it is, if it has none or
 * can't be read.
 *
 * @param {string} url
 * @returns {string}
 */
function siteOf(url) {
  try {
    return new URL(url).host || url;
  } catch {
    return url;
  }
}

/**
 * An amount of memory as text: megabytes (to a tenth under 100), gigabytes from
 * 1024 MB; a dash for none.
 *
 * @param {number|null|undefined} bytes 0 or none: a dash
 * @returns {string}
 */
function formatBytes(bytes) {
  if (!bytes) return '—';
  const mb = bytes / (1024 * 1024);
  if (mb >= 1024) return t('shell-preview-gigabytes', { size: mb / 1024 });
  return mb >= 100
    ? t('shell-preview-megabytes', { size: Math.round(mb) })
    : t('shell-preview-megabytes-tenths', { size: mb });
}

const CHIP_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="3.5" width="9" height="9" rx="1.5"/><path d="M6 1.5v2M10 1.5v2M6 12.5v2M10 12.5v2M1.5 6h2M1.5 10h2M12.5 6h2M12.5 10h2"/></svg>';

const MOON_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.5 4.5 0 0 0 6.5 6.5z"/></svg>';

/**
 * A tab's memory, as its line on the card: how much, and how many other tabs
 * share its process (if any do).
 *
 * @param {number|null|undefined} bytes
 * @param {number|undefined} sharedWith how many other tabs; 0 or none: not said
 * @returns {HTMLElement}
 */
function memoryLine(bytes, sharedWith) {
  const line = el('div', { className: 'memory' });
  line.innerHTML = CHIP_ICON;
  const size = el('strong', { textContent: formatBytes(bytes) });
  line.append(
    ...(sharedWith
      ? tNodes('shell-preview-memory-shared', { size, count: sharedWith })
      : tNodes('shell-preview-memory', { size })),
  );
  return line;
}

/**
 * A sleeping tab's page is closed: it uses no memory until it wakes.
 *
 * @returns {HTMLElement} its line on the card, in place of memory
 */
function sleepingLine() {
  const line = el('div', { className: 'memory' });
  line.innerHTML = MOON_ICON;
  line.append(
    ...tNodes('shell-preview-sleeping-line', { sleeping: el('strong', { textContent: t('shell-preview-sleeping') }) }),
  );
  return line;
}

const SNOW_ICON =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5v13M2.4 4.75l11.2 6.5M2.4 11.25l11.2-6.5M6.4 2.9 8 4.4l1.6-1.5M6.4 13.1 8 11.6l1.6 1.5"/></svg>';

/**
 * A hibernating tab is frozen with most of its memory moved to disk; it
 * wakes instantly, as it was.
 *
 * @param {number|null|undefined} inRam bytes still in memory
 * @returns {HTMLElement} its line on the card, in place of memory
 */
function hibernatingLine(inRam) {
  const line = el('div', { className: 'memory' });
  line.innerHTML = SNOW_ICON;
  line.append(
    ...tNodes('shell-preview-hibernating-line', {
      hibernating: el('strong', { textContent: t('shell-preview-hibernating') }),
      size: formatBytes(inRam),
    }),
  );
  return line;
}

/**
 * The card drawn from what the main process sent: a split's (`kind`: 'split'),
 * or a tab's.
 *
 * @param {PreviewCard} data what `renderTab` or `renderSplit` takes, with its `kind`
 */
function render(data) {
  card.replaceChildren(...(data.kind === 'split' ? renderSplit(data) : renderTab(data)));
}

/**
 * A resting tab's picture is a snapshot from before it rested, so it's
 * faded, as the tab is in the strip; and it's labelled in place of memory.
 *
 * @param {string|null|undefined} rest 'asleep', 'hibernating', or none: awake
 * @returns {string} the class to add (after a space), or ''
 */
const restClass = (rest) => (rest === 'asleep' ? ' asleep' : rest === 'hibernating' ? ' hibernating' : '');
/**
 * What a resting tab says in place of its memory: Sleeping, or Hibernating;
 * null for one that's awake.
 *
 * @param {string|null|undefined} rest 'asleep', 'hibernating', or none: awake
 * @returns {string|null}
 */
const restLabel = (rest) =>
  rest === 'asleep' ? t('shell-preview-sleeping') : rest === 'hibernating' ? t('shell-preview-hibernating') : null;

/**
 * A tab's card: its picture (if there's one), its title, its site, and its
 * memory, or that it's asleep or hibernating.
 *
 * @param {PreviewCard} tab a tab's
 * @returns {HTMLElement[]}
 */
function renderTab(tab) {
  const rest = tab.asleep ? 'asleep' : tab.hibernating ? 'hibernating' : null;
  return [
    image(tab.thumbnail, `shot${restClass(rest)}`),
    el(
      'div',
      { className: 'details' },
      el('div', { className: 'title', dir: 'auto', textContent: tab.title }),
      // (Marked left to right, so its dots stay in place as it's cut at its start: preview.css.)
      tab.url && el('div', { className: 'site', textContent: `‎${siteOf(tab.url)}‎` }),
      tab.asleep
        ? sleepingLine()
        : tab.hibernating
          ? hibernatingLine(tab.inRam)
          : memoryLine(tab.memory, tab.sharedWith),
    ),
  ].filter(Boolean);
}

/**
 * A split's card: its layout, each pane's page in its place, and its memory.
 *
 * @param {PreviewCard} split a split's
 * @returns {HTMLElement[]} the map, and the details under it
 */
function renderSplit(split) {
  const map = el('div', { className: 'map' });
  for (const pane of split.panes) {
    const cell = el('div', { className: `cell${restClass(pane.rest)}` });
    Object.assign(cell.style, {
      left: `${pane.rect.x}px`,
      top: `${pane.rect.y}px`,
      width: `${pane.rect.width}px`,
      height: `${pane.rect.height}px`,
    });
    const picture = image(pane.thumbnail, 'shot') ?? image(pane.favicon, 'icon');
    if (picture) cell.append(picture);
    map.append(cell);
  }

  const rows = el('ul', { className: 'rows' });
  for (const pane of split.panes) {
    rows.append(
      el(
        'li',
        {},
        image(pane.favicon) ?? el('span', { className: 'no-icon' }), // keeps the titles lined up
        el('span', { className: 'name', dir: 'auto', textContent: pane.title }),
        pane.tabCount > 1 &&
          el('span', { className: 'count', textContent: t('shell-preview-tabs', { count: pane.tabCount }) }),
        el('span', {
          className: `amount${restClass(pane.rest)}`,
          textContent: restLabel(pane.rest) ?? formatBytes(pane.memory),
        }),
      ),
    );
  }

  const heading = el('div', { className: 'heading' });
  heading.append(
    el('span', { textContent: t('shell-preview-split', { count: split.panes.length }) }),
    el('span', {
      className: `total${restClass(split.rest)}`,
      textContent: restLabel(split.rest) ?? formatBytes(split.memory),
    }),
  );

  return [map, el('div', { className: 'details' }, heading, rows)];
}
