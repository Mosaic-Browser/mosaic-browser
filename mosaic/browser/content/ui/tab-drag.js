/**
 * @file
 * Dragging tabs, shared by the tab strip (shell.js) and the pane bars
 * (pane.js), in any window.
 *
 * Pressing a tab and moving the pointer a little starts a drag. The tab holds
 * on to the pointer from then on (pointer capture), so the drag can't be
 * mistaken for anything else and the pointer stays an ordinary arrow; the
 * main process follows the pointer and tells the strip or pane bar under it
 * where it is (window/moving.mjs). The tab stays where it is, dimmed, and a
 * see-through copy of it and its page follows the pointer: a window of its
 * own (ui/ghost.*), since the pointer can leave this page and
 * the browser altogether. Over a row of tabs, a space opens where the tab
 * would go and moves along as the pointer does. Let go there, and the tab
 * flies from the pointer into the space and firms up, while the dimmed
 * original closes up behind it. Moving the tab is up to the main process;
 * the row finds out from its next state.
 */

const TabDrag = (() => {
  const DRAG_DISTANCE = 6; // px the pointer must move, pressed, before a tab drag starts
  const SLOT_CLOSE = 240; // ms; must outlast the .tab-slot transition in the page's CSS
  const LANDING_WAIT = 1000; // ms to wait for the state that shows a dropped tab
  const UNDIM_WAIT = 700; // ms after letting go to wait for a tab to move away before it comes back
  const LANDING = { duration: 340, easing: 'cubic-bezier(0.2, 0.8, 0.2, 1)' }; // the open-tab motion
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  /**
   * Whether the tabs run from the right (a window laid out right to left).
   *
   * @returns {boolean}
   */
  const rtl = () => document.dir === 'rtl'; // the tabs running from the right

  let api = null; // window.shell or window.pane
  let zone = null; // where the pointer must be to place a tab among the others
  let list = null; // the element holding the tabs
  /**
   * A drop in front of a tab, described for the main process: the page's own
   * `target(before, group)`, once setup's been given it (null until then).
   *
   * @returns {object|null}
   */
  let target = () => null;
  /**
   * Tabs started or stopped moving about in the row: the page's `onChange`,
   * once setup's been given one (nothing until then).
   */
  let changed = () => {};
  let onOver = null;
  let onMoving = null;
  let hold = null; // { at, target, onChange }: entries a tab can be held on, instead of placed beside (see setup)
  let held = null; // the entry it's held on now
  let sections = false; // the row has pinned tabs first (the strip), kept apart from the rest
  let dragInfo = {}; // about the tab being dragged over here: { pinned, sandboxed, split, tabGroup }
  let groupAt = null; // (before, previous, x, info): the tab group a tab let go there goes into (see setup)
  let beforeFor = null; // (before, info): where it really goes, given the entry it's in front of
  let groupColor = null; // (id): a tab group's colour

  let pressed = null; // { el, describe, x, y, pointerId } until the pointer has moved far enough
  let dragged = null; // { el, released } a tab from here being dragged, until it's dealt with
  let lastPoint = null; // where the pointer last was over this page during a drag
  let slot = null; // { el, before } the space open for a tab dragged over here
  let landing = null; // { payload, from, beforeId, slot, timer } from a drop here until it shows
  const LINK_GONE = 250; // ms with no link dragged over the row before its space closes
  let linkLeft = null; // the timer that closes it

  /**
   * Whether a drag (the system's, not one of our tabs) carries a link to
   * open here: not files, nor Firefox's own tabs.
   *
   * @param {DataTransfer|null} transfer
   * @returns {boolean}
   */
  function carriesLink(transfer) {
    const types = transfer ? [...transfer.types] : [];
    return (
      (types.includes('text/x-moz-url') || types.includes('text/uri-list')) &&
      !types.includes('Files') &&
      !types.includes('application/x-moz-tabbrowser-tab')
    );
  }

  /** A link dragged over the row has left it: its space closes up. */
  function leaveLink() {
    lastPoint = null;
    markMoving();
    closeSlot();
    setHeld(null);
  }

  /**
   * (And tab groups' labels, which a tab can go before; not the tabs of a
   * folded group.)
   *
   * @returns {Element[]} the row's tabs, in order
   */
  const tabsIn = () =>
    [...list.children].filter(
      (c) =>
        (c.classList.contains('tab') || c.classList.contains('tab-group-label')) &&
        !c.classList.contains('leaving') &&
        !c.classList.contains('folded'),
    );
  /**
   * Whether `x` falls on `el`, from its left edge up to its right.
   *
   * @param {Element} el
   * @param {number} x in the page, px
   * @returns {boolean}
   */
  const within = (el, x) => {
    const r = el.getBoundingClientRect();
    return x >= r.left && x < r.right;
  };

  /**
   * `zone` and `list` as above; `target(before)` describes a drop in front
   * of tab element `before` (null: at the end) for the main process.
   * `onChange` hears when tabs start or stop moving about; `onOver(x, y)`
   * hears every move of a drag over this page; `onMoving(moving)` when a drag
   * from or over it starts or ends (markMoving). `sections`: pinned tabs
   * (class "pinned") come first, and a tab can only go among its own kind.
   * `hold`: entries a dragged tab can be held on rather than placed beside
   * (the strip's splits): `at(x, info, naturalRect)` gives the entry it's
   * over, if any (naturalRect: where an entry would be without the space
   * open for the tab, which moves the entries after it); while it's held
   * there, no space opens and the entry has the class "held";
   * `onChange(entry or null)` hears when that changes; `target(entry)`
   * describes letting go there. `groupAt(before, previous, x, info)`: the
   * tab group (an id, or null) a tab let go in front of `before` (after
   * `previous`) goes into, with the pointer at `x` (as the row is shown); the
   * space opened for it has the class "grouped" and that group's colour then
   * (`groupColor(id)`); `target(before, group)` is told it. `beforeFor(before,
   * info)`: the element it really goes in front of (a whole tab group's
   * label, dragged: before another group, not into it).
   *
   * @param {object} options
   * @param {object} options.api the page's window.shell or window.pane
   * @param {Element} options.zone
   * @param {Element} options.list
   * @param {(before: Element|null, group: string|null) => object}
   *   options.target
   * @param {() => void} [options.onChange]
   * @param {(x: number, y: number) => void} [options.onOver]
   * @param {(moving: boolean) => void} [options.onMoving]
   * @param {boolean} [options.sections]
   * @param {{ at: Function, target: Function, onChange: Function }}
   *   [options.hold]
   * @param {(before: Element|null, previous: Element|null, x: number, info:
   *   object) => (string|null)} [options.groupAt]
   * @param {(id: string) => string} [options.groupColor]
   * @param {(before: Element|null, info: object) => (Element|null)}
   *   [options.beforeFor]
   */
  /**
   * The row's document marked while a tab's dragged from it or over it
   * (tab-moving): its loading rings, redrawn on every frame (their dashes
   * move), are still meanwhile, so the drag gets every frame. The page hears
   * when that changes (onMoving).
   */
  function markMoving() {
    const root = document.documentElement;
    const was = root.classList.contains('tab-moving');
    const moving = Boolean((dragged && !dragged.released) || lastPoint);
    if (moving === was) return;
    root.classList.toggle('tab-moving', moving);
    onMoving?.(moving);
  }

  function setup(options) {
    ({ api, zone, list, target } = options);
    changed = options.onChange ?? changed;
    onOver = options.onOver ?? null;
    onMoving = options.onMoving ?? null;
    hold = options.hold ?? null;
    sections = Boolean(options.sections);
    groupAt = options.groupAt ?? null;
    groupColor = options.groupColor ?? null;
    beforeFor = options.beforeFor ?? null;

    api.onDragOver((x, y, info) => {
      dragInfo = info ?? {};
      lastPoint = { x, y };
      onOver?.(x, y);
      placeSlot(x, y);
      markMoving();
    });
    api.onDragLeave(() => {
      lastPoint = null;
      closeSlot();
      setHeld(null);
      markMoving();
    });
    api.onDropHere((payload, from) => drop(payload, from));
    // A link dragged over this row (out of a page, a bookmark, another
    // program's): a space opens for it, as for a tab; let go, it's a new tab
    // there (the browser reads the link itself: window/link-drops.mjs).
    zone.addEventListener('dragover', (e) => {
      if (!carriesLink(e.dataTransfer) || busy()) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'link';
      dragInfo = {};
      lastPoint = { x: e.clientX, y: e.clientY };
      onOver?.(e.clientX, e.clientY);
      placeSlot(e.clientX, e.clientY);
      markMoving();
      // (Gone, with no word of it as it leaves: the space closes up.)
      clearTimeout(linkLeft);
      linkLeft = setTimeout(leaveLink, LINK_GONE);
    });
    zone.addEventListener('drop', (e) => {
      if (!carriesLink(e.dataTransfer) || busy()) return;
      e.preventDefault();
      clearTimeout(linkLeft);
      if (held) {
        const entry = held;
        setHeld(null);
        lastPoint = null;
        markMoving();
        return api.dropTab({ link: true }, hold.target(entry));
      }
      const point = slot ? { before: slot.before, group: slot.group } : pointAt(e.clientX, e.clientY);
      if (point && !slot) point.group = groupFor(point.before, e.clientX);
      lastPoint = null;
      markMoving();
      // (The new tab comes in as any new tab does: no landing for it.)
      closeSlot();
      api.dropTab({ link: true }, target(point?.before ?? null, point?.group ?? null));
    });
    // Over, as the main process saw it: cancelled, or let go (`released`)
    // where this page didn't hear it.
    api.onDragCancel((released) => {
      setHeld(null);
      if (dragged && !dragged.released) finish(released, { tell: false });
    });

    // (A tab let go of a moment ago, still settling, doesn't hold up the next.)
    document.addEventListener('pointermove', (e) => {
      if (!pressed || (dragged && !dragged.released)) return;
      if (!(e.buttons & 1)) return void (pressed = null);
      if (Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) >= DRAG_DISTANCE) begin();
    });
    document.addEventListener('pointerup', () => {
      pressed = null;
      if (dragged && !dragged.released) finish(true);
    });
  }

  // ---- The tab being dragged from here ----

  /**
   * On pointerdown on a tab. `describe()` is asked once the drag starts, for
   * { payload, ghost }: what it is, for the main process, and what the copy
   * that follows the pointer shows ({ title, favicon, map, height, radius }).
   *
   * @param {PointerEvent} e
   * @param {HTMLElement} el the tab (or tab group's label) pressed
   * @param {() => ({ payload: object, ghost: object }|null)} describe null: no
   *   drag after all
   */
  function press(e, el, describe) {
    if (e.button !== 0 || e.target.closest('button') || el.classList.contains('leaving')) return;
    pressed = { el, describe, x: e.clientX, y: e.clientY, pointerId: e.pointerId };
  }

  /**
   * The press has moved far enough: the drag starts. The browser runs it
   * from there (window/moving.mjs), with a copy of the tab following the pointer.
   */
  function begin() {
    const { el, describe, x, y, pointerId } = pressed;
    pressed = null;
    const description = el.isConnected && describe();
    if (!description) return;
    if (dragged) settle(dragged);
    // (Still flying into its place, say: there now, so it's held where it's pressed.)
    for (const animation of el.getAnimations()) animation.finish();
    const { payload, ghost } = description;
    const r = el.getBoundingClientRect();
    // Held where it was pressed.
    const grab = { x: Math.round(x - r.left), y: Math.round(Math.max(0, Math.min(ghost.height - 1, y - r.top))) };
    try {
      el.setPointerCapture(pointerId);
    } catch {
      return; // the press is already over
    }
    el.addEventListener('lostpointercapture', lostCapture);
    el.classList.add('dragging');
    dragged = { el, released: false };
    markMoving();
    api.dragStarted({ ...ghost, width: Math.round(r.width), grab }, { ...payload, grab });
  }

  /**
   * A tab here is pressed, or being dragged (no tab's card meanwhile:
   * tab-previews.js).
   *
   * @returns {boolean}
   */
  function busy() {
    return Boolean(pressed || (dragged && !dragged.released));
  }

  /** The pointer was taken away some other way (the window lost focus, say). */
  function lostCapture() {
    if (dragged && !dragged.released) finish(false);
  }

  /**
   * `released`: let go, rather than cancelled. `tell`: the main process
   * doesn't already know.
   *
   * @param {boolean} released
   * @param {object} [options]
   * @param {boolean} [options.tell=true]
   */
  function finish(released, { tell = true } = {}) {
    const own = dragged;
    own.released = true;
    markMoving();
    own.el.removeEventListener('lostpointercapture', lostCapture);
    // Letting go of a dragged tab isn't a click on it.
    const swallow = (e) => e.stopImmediatePropagation();
    own.el.addEventListener('click', swallow, { capture: true, once: true });
    setTimeout(() => own.el.removeEventListener('click', swallow, { capture: true }));
    if (tell) api.dragEnded(released);
    // Unless it moves away (and animates out) or settles in again, it comes
    // back to full strength: at once if cancelled.
    setTimeout(() => settle(own), released ? UNDIM_WAIT : 0);
  }

  /**
   * A tab let go of is done with (sooner if another's dragged meanwhile).
   *
   * @param {{ el: HTMLElement, released: boolean }} own what `dragged` was for
   *   it
   */
  function settle(own) {
    if (dragged === own) dragged = null;
    else if (dragged?.el === own.el) return; // (being dragged again)
    if (own.el.isConnected && !own.el.classList.contains('leaving')) own.el.classList.remove('dragging');
  }

  // ---- The space for a tab dragged over here ----

  /**
   * The tab being dragged, if it's from here and one of `tabs` (null
   * otherwise).
   *
   * @param {Element[]} tabs
   * @returns {HTMLElement|null}
   */
  const ownTab = (tabs) => (dragged && tabs.includes(dragged.el) ? dragged.el : null);

  /**
   * Where a drop at (x, y) would put the tab: { before } (a tab element, or
   * null for the end), or null where that changes nothing.
   *
   * @param {number} x in the page, px
   * @param {number} y
   * @returns {{ before: Element|null }|null}
   */
  function pointAt(x, y) {
    const tabs = tabsIn();
    if (!zone.contains(document.elementFromPoint(x, y))) {
      // Away from the tabs (over the page, say): at the end (of its section),
      // unless it's from here, when that would just be a confusing reshuffle.
      return ownTab(tabs) ? null : { before: inSection(null, tabs) };
    }
    if (slot && within(slot.el, x)) return { before: slot.before };
    let before = inSection(
      tabs.find((t) => {
        // (Before a tab: short of its middle, coming from the row's start.)
        const r = t.getBoundingClientRect();
        return rtl() ? x > r.left + r.width / 2 : x < r.left + r.width / 2;
      }) ?? null,
      tabs,
    );
    if (beforeFor) before = beforeFor(before, dragInfo);
    // Right beside where it already is: no change. (A whole tab group, its
    // label dragged: anywhere just after one of its tabs either.)
    const own = ownTab(tabs);
    const previous = before ? tabs[tabs.indexOf(before) - 1] : tabs.at(-1);
    if (own && (before === own || previous === own)) return null;
    if (own && dragInfo.tabGroup && own.dataset.labelOf && previous?.dataset.tabGroup === own.dataset.labelOf)
      return null;
    return { before };
  }

  /**
   * Keeps a place among the dragged tab's own kind: a pinned one no further
   * than the end of the pinned tabs, others no earlier than just after them.
   *
   * @param {Element|null} before the tab it would go in front of; null: at the
   *   end
   * @param {Element[]} tabs the row's tabs, in order
   * @returns {Element|null} the tab it goes in front of, kept to its section
   *   (`before` itself in a row without sections)
   */
  function inSection(before, tabs) {
    if (!sections) return before;
    const pinned = (t) => t?.classList.contains('pinned');
    const firstUnpinned = tabs.find((t) => !pinned(t)) ?? null;
    if (dragInfo.pinned) return pinned(before) ? before : firstUnpinned;
    return pinned(before) ? firstUnpinned : before;
  }

  /**
   * Where entry `el` would be without the space open for the tab: the space
   * pushes the entries after it along by its width (and the gap after it),
   * leftwards in a right-to-left row.
   *
   * @param {Element} el
   * @returns {DOMRect}
   */
  function naturalRect(el) {
    const r = el.getBoundingClientRect();
    if (!slot || !(slot.el.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING)) return r;
    const shift =
      slot.el.getBoundingClientRect().width +
      parseFloat(getComputedStyle(list).columnGap || 0) +
      parseFloat(getComputedStyle(slot.el).marginInlineEnd || 0);
    return new DOMRect(rtl() ? r.x + shift : r.x - shift, r.y, r.width, r.height);
  }

  /**
   * The entry the dragged tab's held on is `el` now: it gets the class `held`,
   * the one before loses it, and the page's `hold.onChange` hears. Nothing if
   * it's the same as before.
   *
   * @param {Element|null} el null: held on none
   */
  function setHeld(el) {
    if (el === held) return;
    held?.classList.remove('held');
    held = el;
    held?.classList.add('held');
    hold?.onChange(held);
  }

  /**
   * Where a tab dragged over this row would go: a space opened there, or a
   * split's entry held, to open it.
   *
   * @param {number} x the pointer, in the page, px
   * @param {number} y
   */
  function placeSlot(x, y) {
    const over = hold && zone.contains(document.elementFromPoint(x, y)) ? hold.at(x, dragInfo, naturalRect) : null;
    setHeld(over);
    if (over) return closeSlot();
    const point = pointAt(x, y);
    if (!point) return closeSlot();
    // (Over the space itself: as it was, though the tabs moved round it.)
    const keep = slot && slot.before === point.before && within(slot.el, x);
    const group = keep ? slot.group : groupFor(point.before, x);
    if (slot && slot.before === point.before) return showGroup(slot, group);
    closeSlot();
    const el = document.createElement('div');
    el.className =
      sections && dragInfo.pinned ? `tab-slot pinned${dragInfo.sandboxed ? ' sandboxed' : ''}` : 'tab-slot'; // the size of what's coming
    el.setAttribute('aria-hidden', 'true');
    list.insertBefore(el, point.before);
    el.getBoundingClientRect(); // open from nothing
    el.classList.add('open');
    slot = { el, before: point.before, group: null };
    showGroup(slot, group);
    changed();
  }

  /**
   * The tab group a tab let go in front of `before` goes into (groupAt).
   *
   * @param {Element|null} before null: at the end
   * @param {number} x the pointer, in the page, px
   * @returns {string|null} its id; null: none (or the row has no tab groups)
   */
  function groupFor(before, x) {
    if (!groupAt) return null;
    const tabs = tabsIn().filter((t) => t !== dragged?.el);
    const previous = before ? tabs[tabs.indexOf(before) - 1] : tabs.at(-1);
    return groupAt(before, previous ?? null, x, dragInfo) ?? null;
  }

  /**
   * The space opened, as part of tab group `group` (or none).
   *
   * @param {{ el: HTMLElement, before: Element|null, group: string|null }} open
   *   the space (`slot`)
   * @param {string|null} group its id
   */
  function showGroup(open, group) {
    if (open.group === group) return;
    open.group = group;
    open.el.classList.toggle('grouped', Boolean(group));
    if (group) open.el.style.setProperty('--group', groupColor?.(group) ?? '');
  }

  /** The space open for a dragged tab closes up, if there is one. */
  function closeSlot() {
    if (!slot) return;
    shut(slot.el);
    slot = null;
  }

  /**
   * Space `el` closes up, and is gone from the row once it has; the page hears
   * that tabs are moving.
   *
   * @param {HTMLElement} el
   */
  function shut(el) {
    el.classList.remove('open');
    setTimeout(() => el.remove(), SLOT_CLOSE);
    changed();
  }

  /**
   * Let go over this page. `from` is where the ghost of the tab was, here.
   *
   * @param {object} payload what was dragged, as the row it came from described
   *   it
   * @param {{ x: number, y: number }} from in the page, px
   */
  function drop(payload, from) {
    // On an entry it's held on: it goes in there (not into this row).
    if (held) {
      const entry = held;
      setHeld(null);
      lastPoint = null;
      markMoving();
      api.dropTab(payload, hold.target(entry));
      api.landed();
      return;
    }
    const point = slot ? { before: slot.before, group: slot.group } : lastPoint && pointAt(lastPoint.x, lastPoint.y);
    if (point && !slot) point.group = groupFor(point.before, lastPoint.x);
    lastPoint = null;
    markMoving();
    if (!point) {
      // Where it already is: just settle it back in.
      closeSlot();
      const own = dragged?.el;
      if (own?.isConnected) flyIn(own, from);
      api.landed();
      return;
    }
    cancelLanding();
    landing = {
      payload,
      from,
      beforeId: entryId(point.before),
      slot: slot?.el ?? null, // kept open until the tab takes its place
      timer: setTimeout(cancelLanding, LANDING_WAIT),
    };
    slot = null;
    api.dropTab(payload, target(point.before, point.group ?? null));
  }

  /**
   * The id of the entry a tab let go in front of `el` goes before: a tab
   * group's label stands for its first entry (or, when that's the tab being
   * dragged out in front of it, the next).
   *
   * @param {HTMLElement|null} el a tab or a tab group's label; null: at the end
   * @returns {string|null} null: at the end
   */
  function entryId(el) {
    if (!el) return null;
    if (!el.dataset.labelOf) return el.dataset.id ?? null;
    if (!dragged || el.dataset.first !== dragged.el.dataset.id) return el.dataset.first ?? null;
    let next = el.nextElementSibling;
    while (
      next &&
      (!next.classList.contains('tab') || next === dragged.el || next.classList.contains('leaving') || !next.dataset.id)
    )
      next = next.nextElementSibling;
    return next?.dataset.id ?? null;
  }

  // ---- A dropped tab arriving ----

  /**
   * Given a new state's tab ids in order and a way to find a dropped tab's
   * id in it, the id of the tab dropped here if this state puts it where it
   * was dropped (null otherwise). The render then lays it out without its
   * usual entrance and calls land(). `lastOf(payload, id)`: the last entry
   * of what was dropped, if it's more than one (a whole tab group's).
   *
   * @param {string[]} ids
   * @param {(payload: object) => (string|null)} idOf
   * @param {((payload: object, id: string) => string)|null} [lastOf=null]
   * @returns {string|null}
   */
  function arriving(ids, idOf, lastOf = null) {
    if (!landing) return null;
    const id = idOf(landing.payload);
    if (!id || !ids.includes(id)) return null;
    const last = lastOf?.(landing.payload, id) ?? id;
    return (ids[ids.indexOf(last) + 1] ?? null) === landing.beforeId ? id : null;
  }

  /**
   * A tab moving within this row: before the render moves it, leave a copy
   * of it behind to close up its old place.
   *
   * @param {HTMLElement} el the tab, still in its old place
   * @param {(copy: HTMLElement) => void} playExit plays the copy's exit and
   *   removes it (TabMotion.exit)
   */
  function leaveBehind(el, playExit) {
    if (!el.isConnected) return;
    const copy = el.cloneNode(true);
    copy.classList.remove('focused', 'active', 'landing', 'handle');
    copy.removeAttribute('data-id');
    copy.inert = true; // (not for the keyboard, nor read out)
    el.before(copy);
    playExit(copy);
  }

  /**
   * The dropped tab is in place: swap it for its space and fly it in.
   *
   * @param {HTMLElement} el the tab's element, where arriving() said it would
   *   be
   */
  function land(el) {
    const { from, slot: space, timer } = landing;
    clearTimeout(timer);
    landing = null;
    space?.remove();
    flyIn(el, from);
    api.landed();
  }

  /**
   * A drop here given up on, if one's still waiting to show (the state that
   * puts the tab in its place didn't come in time, or another's been dropped):
   * the space kept open for it closes.
   */
  function cancelLanding() {
    if (!landing) return;
    clearTimeout(landing.timer);
    if (landing.slot) shut(landing.slot);
    landing = null;
  }

  /**
   * From where the ghost was into its place, firming up as it goes.
   *
   * @param {HTMLElement} el the tab, in its place
   * @param {{ x: number, y: number }} from where the ghost was, in the page, px
   */
  function flyIn(el, from) {
    el.classList.remove('dragging', 'entering');
    const r = el.getBoundingClientRect();
    el.classList.add('landing');
    const animation = el.animate(
      [
        { transform: `translate(${from.x - r.left}px, ${from.y - r.top}px)`, opacity: 0.55 },
        { transform: 'none', opacity: 1 },
      ],
      reduceMotion.matches ? { duration: 1 } : LANDING,
    );
    const done = () => {
      el.classList.remove('landing');
      changed();
    };
    animation.addEventListener('finish', done);
    animation.addEventListener('cancel', done);
    changed();
  }

  return { setup, press, busy, arriving, leaveBehind, land };
})();
