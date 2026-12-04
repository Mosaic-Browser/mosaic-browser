/**
 * @file
 * Buttons in a row that can be dragged into another order: the ones beside
 * an address bar (the window's toolbar, shell.js; a pane's bar, pane.js).
 * A press that moves a few pixels sideways picks the button up: it follows
 * the pointer along the row, the others make way, and where it's let go it
 * stays (Esc puts it back). A press that doesn't move is a click, as ever,
 * and a drag isn't one. The order is kept by the browser (onReorder) and
 * comes back to every bar with its state (apply).
 */
const Reorder = (() => {
  const THRESHOLD = 5; // px sideways before a press becomes a drag
  const dragging = new WeakSet(); // rows with a drag going on

  /**
   * `row`: the element the buttons are in (each with an id); `onReorder(ids)`
   * gets them all, hidden ones too, in their new order.
   *
   * @param {HTMLElement} row
   * @param {(ids: string[]) => void} onReorder
   */
  function setup(row, onReorder) {
    let press = null;

    row.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || press) return;
      const button = e.target.closest('button');
      if (!button || button.parentElement !== row || button.hidden) return;
      press = { button, x: e.clientX, pointerId: e.pointerId, lifted: false };
    });

    row.addEventListener('pointermove', (e) => {
      if (!press || e.pointerId !== press.pointerId) return;
      const dx = e.clientX - press.x;
      if (!press.lifted) {
        if (!(e.buttons & 1)) return void (press = null); // (let go somewhere we didn't hear)
        if (Math.abs(dx) < THRESHOLD) return;
        lift(e);
      }
      follow(dx);
    });

    const finish = (e) => {
      if (!press || (e && e.pointerId !== press.pointerId)) return;
      const done = press;
      press = null;
      if (done.lifted) drop(done, e?.type === 'pointerup' ? 'up' : 'cancel');
    };
    row.addEventListener('pointerup', finish);
    row.addEventListener('pointercancel', finish);
    row.addEventListener('lostpointercapture', finish);
    // (A press let go of off the row, before it was picked up: over.)
    const forget = (e) => {
      if (press && !press.lifted && e.pointerId === press.pointerId) press = null;
    };
    document.addEventListener('pointerup', forget, true);
    document.addEventListener('pointercancel', forget, true);
    document.addEventListener(
      'keydown',
      (e) => {
        if (e.key !== 'Escape' || !press?.lifted) return;
        e.preventDefault();
        const done = press;
        press = null;
        drop(done, 'escape');
      },
      true,
    );

    // Picked up: where each visible button is now, to make way from.
    function lift(e) {
      const items = [...row.children].filter((el) => el.tagName === 'BUTTON' && !el.hidden);
      press.lifted = true;
      press.items = items;
      press.from = items.indexOf(press.button);
      press.to = press.from;
      press.rects = items.map((el) => el.getBoundingClientRect());
      press.gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      dragging.add(row);
      try {
        row.setPointerCapture(e.pointerId); // (so it follows outside the row too)
      } catch {}
      row.classList.add('reordering');
      press.button.classList.add('lifted');
      document.body.classList.add('reordering');
    }

    // The button under the pointer (kept within the row); the others step
    // aside for where it would go.
    function follow(dx) {
      const { items, rects, from, gap } = press;
      // (Measured along the row from its start: rightwards, or leftwards in
      // a right-to-left row, where `s` turns them round.)
      const s = document.dir === 'rtl' ? -1 : 1;
      const start = (r) => (s > 0 ? r.left : -r.right);
      const end = (r) => (s > 0 ? r.right : -r.left);
      const first = start(rects[0]) - start(rects[from]);
      const last = end(rects[rects.length - 1]) - end(rects[from]);
      const shift = Math.max(first, Math.min(last, dx * s));
      press.button.style.transform = `translateX(${shift * s}px)`;
      // It takes the place of each one whose middle it reaches, either way.
      // (Held against the end of the row, its middle is on the last one's,
      // which counts: otherwise the first could never get past the second.)
      const centre = start(rects[from]) + rects[from].width / 2 + shift;
      let to = from;
      items.forEach((el, i) => {
        const middle = start(rects[i]) + rects[i].width / 2;
        if (i > from && centre >= middle) to++;
        if (i < from && centre <= middle) to--;
      });
      press.to = to;
      const step = rects[from].width + gap;
      items.forEach((el, i) => {
        if (i === from) return;
        const moved = from < to && i > from && i <= to ? -step : to < from && i >= to && i < from ? step : 0;
        el.style.transform = moved ? `translateX(${moved * s}px)` : '';
      });
    }

    // Let go ('up'), or put back (Esc: 'escape', with the button still held;
    // or 'cancel'): the buttons settle where they belong, the one that moved
    // sliding into its place.
    function drop({ button, items, rects, from, to }, how) {
      if (how !== 'up') to = from;
      const before = rects[from].left + (parseFloat(/-?[\d.]+/.exec(button.style.transform)?.[0]) || 0);
      row.classList.add('settling'); // (no sliding while they're put in place)
      for (const el of items) el.style.transform = '';
      if (to !== from) {
        const order = items.filter((el) => el !== button);
        order.splice(to, 0, button);
        // Hidden buttons keep their places among the rest.
        let next = 0;
        const all = [...row.children].filter((el) => el.tagName === 'BUTTON');
        const placed = all.map((el) => (items.includes(el) ? order[next++] : el));
        for (const el of placed) row.append(el);
        onReorder(placed.map((el) => el.id));
      }
      const after = button.getBoundingClientRect().left;
      button.style.transform = `translateX(${before - after}px)`;
      void button.offsetWidth;
      row.classList.remove('settling');
      button.classList.remove('lifted');
      button.style.transform = '';
      row.classList.remove('reordering');
      document.body.classList.remove('reordering');
      dragging.delete(row);
      // The click a drag ends with isn't one (nor the one when it's let go
      // of after Esc). A cancelled one ends with none.
      if (how === 'cancel') return;
      const swallow = (e) => {
        e.preventDefault();
        e.stopPropagation();
      };
      const unswallow = () => setTimeout(() => window.removeEventListener('click', swallow, { capture: true }), 0);
      window.addEventListener('click', swallow, { capture: true, once: true });
      if (how === 'up') unswallow();
      else window.addEventListener('pointerup', unswallow, { capture: true, once: true });
    }
  }

  /**
   * The order the browser has (ids; null for as they come in the page),
   * unless a drag is going on there.
   *
   * @param {HTMLElement} row
   * @param {string[]|null|undefined} order buttons it doesn't name come after,
   *   as they are
   */
  function apply(row, order) {
    if (!Array.isArray(order) || dragging.has(row)) return;
    const buttons = [...row.children].filter((el) => el.tagName === 'BUTTON');
    const rank = (el) => {
      const at = order.indexOf(el.id);
      return at === -1 ? order.length + buttons.indexOf(el) : at;
    };
    const sorted = [...buttons].sort((a, b) => rank(a) - rank(b));
    if (sorted.every((el, i) => el === buttons[i])) return;
    for (const el of sorted) row.append(el);
  }

  return { setup, apply };
})();
