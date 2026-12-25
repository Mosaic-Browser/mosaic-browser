// @ts-check
/**
 * @file
 * Extensions beside the address bar, in the window's toolbar (ui/shell.js)
 * and a pane's bar (ui/pane.js): the extensions button, whose click opens
 * the list of them (the browser's menu, under it), and the buttons of those
 * pinned, to the toolbar beside the address bar or inside the address bar
 * at its end. Each is its extension's icon and badge; a click opens its
 * popup (or tells it it was clicked), the middle button as Firefox's does,
 * and a right-click its menu (where it's pinned, and the rest). One that
 * isn't allowed in the tab's sandbox (a private tab, say) is dimmed, and says
 * so.
 *
 * `api`: window.shell or window.pane; `button`: the extensions button;
 * `row`: where those pinned to the toolbar go; `addressEnd`: the address
 * bar's end; `onPlaced()`: one came, went or moved there (the address bar
 * makes room). Returns render(state), for each state the browser sends
 * ({ pinned: [{ id, place, title, icon, iconDark, badge, ... }] }); it's
 * told of changes itself, as well. Its text: extensions.ftl.
 */
/**
 * What sets a bar's extension buttons to work (the toolbar's and each pane
 * bar's): `setup`.
 */
const ExtensionButtons = {
  /**
   * The extensions button and the pinned extensions' buttons set to work: the
   * extensions button opens the list, and those pinned are made, placed and
   * drawn for each state the browser sends, their clicks told to it.
   *
   * @param {object} options
   * @param {ViewBridge} options.api the page's window.shell or window.pane
   * @param {HTMLElement} options.button the extensions button
   * @param {HTMLElement|null} options.row where those pinned to the toolbar go
   *   (hidden while there are none)
   * @param {HTMLElement|null} options.addressEnd the address bar's end; none:
   *   those pinned there go in `row`
   * @param {() => void} [options.onPlaced] one came to the address bar's end,
   *   went from it or moved there
   * @returns {(state: { pinned: PinnedExtension[] }|null) => void} render: the
   *   pinned buttons drawn for a state; nothing for none
   */
  setup({ api, button, row, addressEnd, onPlaced = () => {} }) {
    const GENERIC = 'chrome://mozapps/skin/extensions/extensionGeneric.svg';
    const dark = matchMedia('(prefers-color-scheme: dark)');
    /** @type {Map<string, HTMLButtonElement>} */
    const els = new Map(); // id -> its button
    /** @type {{ pinned: PinnedExtension[] }|null} The state last drawn. */
    let last = null;
    /**
     * Where `el` is in the page.
     *
     * @param {Element} el
     * @returns {{ x: number, y: number, width: number, height: number }}
     */
    const box = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    button.addEventListener('click', () => api.openExtensions(box(button)));
    button.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      api.openExtensions(box(button));
    });

    /**
     * A pinned extension's button, empty still (render fills it in): a click
     * runs it, the middle button too, and a right-click opens its menu.
     *
     * @param {string} id the extension's
     * @returns {HTMLButtonElement}
     */
    function create(id) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'ext-pin';
      el.dataset.id = id;
      el.innerHTML =
        '<img class="ext-icon" alt="" draggable="false"><span class="ext-badge" aria-hidden="true" hidden></span>';
      const img = el.querySelector('img');
      img.addEventListener('error', () => {
        if (img.getAttribute('src') !== GENERIC) img.src = GENERIC;
      });
      // (Pressing it leaves the keyboard where it is: the address bar, say;
      // and the middle button doesn't start scrolling.)
      el.addEventListener('mousedown', (e) => {
        if (e.button === 0 || e.button === 1) e.preventDefault();
      });
      el.addEventListener('click', () => api.runExtension(id, box(el), 0));
      el.addEventListener('auxclick', (e) => {
        if (e.button === 1) api.runExtension(id, box(el), 1);
      });
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        api.openExtensionMenu(id, box(el));
      });
      return el;
    }

    /**
     * `list` in `target`, after what's there of its own, in order (moved
     * only if they aren't: a button under the pointer stays hovered).
     *
     * @param {HTMLElement|null} target
     * @param {HTMLElement[]} list
     * @returns {boolean} whether any moved
     */
    function place(target, list) {
      if (!target) return false;
      const now = [...target.children].filter((el) => el.classList.contains('ext-pin'));
      if (
        now.length === list.length &&
        now.every((el, i) => el === list[i]) &&
        (!list.length || list.at(-1) === target.lastElementChild)
      )
        return false;
      for (const el of list) target.append(el);
      return true;
    }

    /**
     * The pinned extensions' buttons for `state`: made, taken away, put where
     * each is pinned, and drawn (icon, badge, hint; dimmed if it's kept out).
     *
     * @param {{ pinned: PinnedExtension[] }|null} state none: nothing's done
     */
    function render(state) {
      if (!state) return;
      last = state;
      const pinned = Array.isArray(state.pinned) ? state.pinned : [];
      const ids = new Set(pinned.map((p) => p.id));
      let moved = false;
      for (const [id, el] of els) {
        if (ids.has(id)) continue;
        moved ||= el.parentElement === addressEnd;
        el.remove();
        els.delete(id);
      }
      /** @type {HTMLElement[]} */
      const inRow = [];
      /** @type {HTMLElement[]} */
      const inAddress = [];
      for (const p of pinned) {
        let el = els.get(p.id);
        if (!el) els.set(p.id, (el = create(p.id)));
        const atAddress = p.place === 'address' && addressEnd;
        (atAddress ? inAddress : inRow).push(el);
        el.classList.toggle('icon-button', !atAddress);
        el.classList.toggle('off', !p.enabled || Boolean(p.keptOut));
        const img = el.querySelector('img');
        const src = (dark.matches ? p.iconDark : p.icon) || GENERIC;
        if (img.dataset.src !== src) {
          img.dataset.src = src;
          img.src = src;
        }
        const badge = /** @type {HTMLElement} */ (el.querySelector('.ext-badge'));
        badge.hidden = !p.badge;
        badge.textContent = p.badge ?? '';
        badge.style.backgroundColor = p.badgeColor ?? '';
        badge.style.color = p.badgeTextColor ?? '';
        const tip = p.keptOut
          ? t('extensions-button-kept-out', { name: p.title, kind: p.keptOutKind })
          : p.badge
            ? t('extensions-button-badge', { name: p.title, badge: p.badge })
            : p.title;
        el.dataset.tip = tip;
        el.setAttribute('aria-label', tip);
      }
      place(row, inRow);
      moved = place(addressEnd, inAddress) || moved;
      if (row) row.hidden = !inRow.length;
      if (moved) onPlaced();
    }

    dark.addEventListener('change', () => render(last));
    api.onExtensions(render);
    return render;
  },
};
