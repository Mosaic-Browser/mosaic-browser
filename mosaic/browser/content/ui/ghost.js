// @ts-check
/**
 * @file
 * Draws the copy of a dragged tab and its page; the main process moves the
 * window with the pointer (window/moving.mjs).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const el = document.getElementById('ghost');
const tab = /** @type {HTMLElement} */ (el.querySelector('.tab'));
const icon = /** @type {HTMLImageElement} */ (el.querySelector('.favicon'));
const map = el.querySelector('.map');
const pages = /** @type {HTMLElement} */ (el.querySelector('.pages'));
SiteIcons.setup('.favicon'); // (a dark one, on the dark theme, given a light backing: site-icons.js)

ghost.onShow((info) => {
  tab.style.width = `${info.width}px`;
  tab.style.height = `${info.height}px`;
  el.style.setProperty('--radius', `${info.radius}px`);
  el.classList.toggle('compact', info.height < 30);
  el.querySelector('.title').textContent = info.title || t('shell-tab-untitled');

  el.classList.toggle('split', Boolean(info.map));
  map.replaceChildren(
    ...(info.map ?? []).map((/** @type {Record<string, *>} */ r) => {
      const rect = document.createElementNS(SVG_NS, 'rect');
      for (const key of ['x', 'y', 'width', 'height']) rect.setAttribute(key, String(r[key]));
      rect.setAttribute('rx', '3');
      if (r.focused) rect.classList.add('focused');
      return rect;
    }),
  );

  el.classList.toggle('has-icon', Boolean(info.favicon) && !info.map);
  if (info.favicon) icon.src = info.favicon;
  else icon.removeAttribute('src');

  // The page (or a split's pages), empty until the pictures come.
  const picture = info.picture;
  el.classList.toggle('with-card', Boolean(picture));
  pages.style.width = `${picture?.width ?? 0}px`;
  pages.style.height = `${picture?.height ?? 0}px`;
  pages.replaceChildren(
    ...(picture?.panes ?? []).map((p) => {
      const frame = document.createElement('div');
      Object.assign(frame.style, { left: `${p.x}px`, top: `${p.y}px`, width: `${p.width}px`, height: `${p.height}px` });
      return frame;
    }),
  );

  el.classList.remove('hidden');
});

// The last pictures taken first, if there are any, then ones taken now in
// their place.
ghost.onPictures((images) => {
  [...pages.children].forEach((frame, i) => {
    if (!images[i]) return;
    const shown = frame.querySelector('img');
    if (shown) return void (shown.src = images[i]);
    const img = document.createElement('img');
    img.alt = '';
    img.addEventListener('load', () => img.classList.add('loaded'), { once: true });
    img.src = images[i];
    frame.replaceChildren(img);
  });
});

ghost.onHide(() => el.classList.add('hidden'));

icon.addEventListener('error', () => el.classList.remove('has-icon'));
