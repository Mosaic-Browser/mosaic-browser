// @ts-check
/**
 * @file
 * A profile's avatar (window/profiles.mjs), round: its picture, or its
 * name's first letter on its colour. The profile button's (shell.js) and
 * its menu's (menu.js).
 */
/**
 * A profile's avatar drawn: into an element (paint) or as a new one (make), and
 * a name's letter for it (initialOf).
 */
const Avatar = {
  /**
   * `el` showing `p` ({ initial, color, picture }).
   *
   * @param {HTMLElement} el
   * @param {{ initial?: string, color?: string, picture?: string }} p a
   *   profile, or just how one looks; picture: its address, shown instead of the
   *   letter
   */
  paint(el, p) {
    el.classList.add('avatar');
    el.style.setProperty('--avatar', p.color ?? '');
    el.classList.toggle('picture', Boolean(p.picture));
    if (p.picture) {
      let img = el.querySelector('img');
      if (!img) {
        img = document.createElement('img');
        img.alt = '';
        img.draggable = false;
        el.replaceChildren(img);
      }
      if (img.getAttribute('src') !== p.picture) img.src = p.picture;
    } else if (el.textContent !== p.initial || el.firstElementChild) {
      el.textContent = p.initial ?? '';
    }
  },

  /**
   * The first letter of `name` (a whole one, an emoji too), as a capital
   * (as modules/Profiles.sys.mjs: initialOf).
   *
   * @param {string|undefined} name
   * @returns {string} '?' if it has none
   */
  initialOf(name) {
    const flat = String(name ?? '')
      .replace(/[\0-\x1f\x7f]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const first =
      new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(flat)[Symbol.iterator]().next().value
        ?.segment ?? '';
    return first ? first.toLocaleUpperCase() : '?';
  },

  /**
   * A new element showing `p`'s avatar (as paint), with the classes
   * `className`; not there for screen readers.
   *
   * @param {{ initial?: string, color?: string, picture?: string }} p a
   *   profile, or just how one looks
   * @param {string} [className='']
   * @returns {HTMLElement} a span
   */
  make(p, className = '') {
    const el = document.createElement('span');
    el.className = className;
    el.setAttribute('aria-hidden', 'true');
    Avatar.paint(el, p);
    return el;
  },
};
