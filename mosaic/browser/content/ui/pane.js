// @ts-check
/**
 * @file
 * A pane bar: one pane's tabs and address bar. It appears when the pointer
 * reaches the top of the pane; the main process decides when to show it.
 */

/**
 * The page's element with id `id`, as its HTML has it.
 *
 * @type {ElementById}
 */
const $ = (id) => /** @type {*} */ (document.getElementById(id));
Tooltips.setup(pane); // our hints for buttons (tooltips.js)
SiteIcons.setup('.tab .favicon'); // (a dark one, on the dark theme, given a light backing: site-icons.js)
const bar = $('bar');
const tabsEl = $('tabs');
const address = $('address');
/** @type {Map<string, HTMLElement>} */
const tabEls = new Map();

/** @type {PaneViewState|null} */
let state = null;

pane.onState((next) => {
  state = next;
  // (At the split's corner, its tabs start past the sidebar's button there,
  // the bar cut round it: window/sidebar/place.mjs, sidebarNotch.)
  bar.classList.toggle('notch-left', state.notch?.side === 'left');
  bar.classList.toggle('notch-right', state.notch?.side === 'right');
  if (state.notch) bar.style.setProperty('--notch', `${state.notch.size}px`);
  renderTabs();
  renderNav();
  renderSticky();
  renderDownloads(state.downloads);
  screenshotButton.hidden = state.screenshotButton !== 'toolbar';
  screenshotButton.dataset.tip = t('shell-screenshot');
  screenshotButton.setAttribute('aria-label', screenshotButton.dataset.tip);
  renderExtensions(state.extensions);
  Reorder.apply(paneActions, state.buttonOrder);
  fitBar();
});

// Its buttons beside the address bar can be dragged into another order, kept
// for every pane (ui/reorder.js).
const paneActions = $('pane-actions');
Reorder.setup(paneActions, (order) => pane.setButtonOrder(order));

// Downloads, as in the window's toolbar (ui/downloads-button.js).
const renderDownloads = DownloadsButton.setup($('downloads'), pane, () => state?.downloadsPinned);

// The screenshot button, if it's put in this bar (Settings > Toolbar, or its
// right-click: window/tools.mjs): a screenshot of the page; its menu moves it to
// the address bar or takes it away.
const screenshotButton = $('screenshot');
screenshotButton.addEventListener('click', () => pane.takeScreenshot());
screenshotButton.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const r = screenshotButton.getBoundingClientRect();
  pane.screenshotMenu({ x: r.x, y: r.y, width: r.width, height: r.height });
});

// Extensions, as in the window's toolbar (ui/extension-buttons.js).
const renderExtensions = ExtensionButtons.setup({
  api: pane,
  button: $('extensions'),
  row: $('pane-extensions'),
  addressEnd: $('address-end'),
  /**
   * An extension's button came to the address bar's end, went or moved there:
   * the address's text is given its room beside the buttons again.
   */
  onPlaced: () => addressBar.renderSite(),
});

pane.onReveal(() => {
  // Wait a frame so the view is on screen before the transition starts.
  requestAnimationFrame(() => bar.classList.remove('concealed'));
});
pane.onConceal(() => bar.classList.add('concealed'));

// Clicking anywhere on the bar makes this the focused pane.
document.addEventListener('mousedown', () => pane.focus(), true);

// ---- Tabs -----------------------------------------------------------------

/**
 * A button with an icon (SVG markup) in it: not a stop of its own for the
 * keyboard, as its tab is ("The row from the keyboard", below).
 *
 * @param {string} className
 * @param {string} label what's read out (aria-label)
 * @param {string} svgMarkup
 * @returns {HTMLButtonElement}
 */
function iconButton(className, label, svgMarkup) {
  const button = document.createElement('button');
  button.className = className;
  button.tabIndex = -1;
  button.setAttribute('aria-label', label);
  button.innerHTML = svgMarkup;
  return button;
}

/**
 * The element for the pane's tab `id`: as the strip's (ui/shell.js), for a
 * tab in a pane.
 *
 * @param {string} id
 * @returns {HTMLElement}
 */
function createTabEl(id) {
  const el = document.createElement('div');
  el.className = 'tab';
  el.setAttribute('role', 'tab');
  el.tabIndex = -1;
  el.dataset.id = id;
  el.innerHTML = `
    <img class="favicon" alt="" draggable="false">
    <span class="spinner" aria-hidden="true"></span>
    <span class="sandbox" aria-hidden="true"></span>
    <span class="title" dir="auto"></span>`;
  // (Its buttons built: the browser's own pages' innerHTML leaves form controls out.)
  el.append(
    iconButton(
      'audio',
      t('shell-tab-mute'),
      '<svg class="playing" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6.2a2.5 2.5 0 0 1 0 3.6M12.8 4.4a5 5 0 0 1 0 7.2"/></svg>' +
        '<svg class="silenced" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6l3.5 4M14.5 6L11 10"/></svg>',
    ),
    iconButton(
      'close',
      t('shell-tab-close-tab'),
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>',
    ),
  );
  el.querySelector('.favicon').addEventListener('error', () => el.classList.remove('has-icon'));
  el.addEventListener('pointerdown', (e) => TabDrag.press(e, el, () => describeDrag(id, el)));
  // Pressing it (or its buttons) doesn't take the keyboard from the address
  // bar, and it's shown once it's clicked, not as it's pressed, so it can be
  // dragged off without showing first: as in the window's tab strip
  // (ui/shell.js).
  el.addEventListener('mousedown', (e) => {
    TabDrag.keepKeyboard(e);
    previews.hideNow({ instant: true });
  });
  el.addEventListener('click', (e) => {
    if (e.button === 0 && !(/** @type {Element} */ (e.target).closest('button'))) pane.activateTab(id);
  });
  el.addEventListener('mouseenter', () => previews.enter(id, el));
  el.addEventListener('mouseleave', () => previews.leave());
  el.addEventListener('auxclick', (e) => {
    if (e.button === 1) pane.closeTab(id);
  });
  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    previews.hideNow();
    pane.openTabMenu(id, { x: e.clientX, y: e.clientY });
  });
  el.querySelector('.close').addEventListener('click', () => pane.closeTab(id));
  el.querySelector('.audio').addEventListener('click', () => pane.toggleMute(id));
  // The wheel over it turns the tab's volume up or down (by the step in
  // Settings), the level shown in a hint there. Where the row of tabs
  // scrolls, the wheel scrolls it, unless the key chosen in Settings is held.
  /** @type {HTMLElement} */ (el.querySelector('.audio')).addEventListener(
    'wheel',
    (e) => {
      if (bar.classList.contains('scroll-tabs') && !keyHeld(e, state?.volumeKey)) return; // (on to the row)
      e.preventDefault();
      e.stopPropagation();
      const steps = WheelSteps(e);
      const r = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
      if (steps) pane.stepVolume(id, steps, { x: r.x, y: r.y, width: r.width, height: r.height });
    },
    { passive: false },
  );
  return el;
}

// ---- The row from the keyboard ------------------------------------------------

/**
 * The row is one stop in the Tab order: its tab shown, or the one last moved
 * to. The arrow keys, Home and End go along it; Enter or Space shows a tab;
 * Delete closes it.
 *
 * @param {HTMLElement|null} [to=null] the tab moved to; null: the one the
 *   keyboard's on, or else the one shown
 */
function roveTabs(to = null) {
  const tabs = liveTabs(tabsEl);
  const inside = /** @type {HTMLElement|null} */ (document.activeElement?.closest?.('#tabs .tab'));
  const stop = to ?? (tabs.includes(inside) ? inside : (tabs.find((c) => c.classList.contains('active')) ?? tabs[0]));
  for (const c of /** @type {NodeListOf<HTMLElement>} */ (tabsEl.querySelectorAll('.tab')))
    c.tabIndex = c === stop ? 0 : -1;
}

tabsEl.addEventListener('keydown', (e) => {
  const el = /** @type {HTMLElement} */ (e.target);
  if (!el.matches?.('.tab') || e.altKey || e.ctrlKey || e.metaKey) return;
  const tabs = liveTabs(tabsEl);
  const i = tabs.indexOf(el);
  /** @type {HTMLElement|null|undefined} */
  let to = null;
  switch (e.key) {
    case 'ArrowLeft':
      to = tabs[i + (rtl() ? 1 : -1)];
      break;
    case 'ArrowRight':
      to = tabs[i + (rtl() ? -1 : 1)];
      break;
    case 'Home':
      to = tabs[0];
      break;
    case 'End':
      to = tabs.at(-1);
      break;
    case 'Enter':
    case ' ':
      e.preventDefault();
      pane.activateTab(el.dataset.id);
      return;
    case 'Delete':
      e.preventDefault();
      to = tabs[i + 1] ?? tabs[i - 1];
      pane.closeTab(el.dataset.id);
      break;
    default:
      return;
  }
  e.preventDefault();
  if (!to) return;
  roveTabs(to);
  to.focus();
  revealTab(to);
});

// ---- Tab previews -----------------------------------------------------------

// Resting on a tab shows the same preview card as the main tab strip
// (ui/tab-previews.js).
const previews = TabPreviews.setup(pane);

// The pane's first tab appears with the bar; later ones animate in.
let tabsRendered = false;

/**
 * Tab elements in order, leaving out ones still animating away (and the space
 * opened for a tab being dragged in, tab-drag.js).
 *
 * @param {HTMLElement} container the row
 * @returns {HTMLElement[]}
 */
function liveTabs(container) {
  return /** @type {HTMLElement[]} */ ([...container.children]).filter(
    (c) => c.classList.contains('tab') && !c.classList.contains('leaving'),
  );
}

/**
 * The pane's tabs from the state: new ones in, gone ones out, in order,
 * the one showing kept in view when the row scrolls.
 */
function renderTabs() {
  const ids = new Set(state.tabs.map((t) => t.id));
  for (const [id, el] of tabEls) {
    if (!ids.has(id)) {
      tabEls.delete(id);
      TabMotion.exit(el);
    }
  }
  // A tab dropped here flies in from the pointer instead of opening as usual;
  // one moved within this row leaves a copy to close up its old place.
  const arriving = TabDrag.arriving(
    state.tabs.map((t) => t.id),
    (payload) => payload.tabId,
  );
  if (arriving && tabEls.has(arriving)) TabDrag.leaveBehind(tabEls.get(arriving), TabMotion.exit);

  /** @type {HTMLElement|null} */
  let opened = null; // a tab that's just come in, opened behind the one shown
  state.tabs.forEach((tab, i) => {
    let el = tabEls.get(tab.id);
    if (!el) {
      el = createTabEl(tab.id);
      tabEls.set(tab.id, el);
      if (tabsRendered && tab.id !== arriving) {
        TabMotion.enter(el);
        opened = el;
      }
    }

    const title = tab.title || tab.url || t('shell-tab-untitled');
    el.querySelector('.title').textContent = title;
    // A label for screen readers only: a `title` tooltip would show up on top
    // of the preview card.
    el.setAttribute('aria-label', SandboxMarks.tabLabel(title, tab.url, tab.sandbox));
    el.classList.toggle('active', tab.active);
    el.classList.toggle('loading', tab.loading);
    el.classList.toggle('asleep', tab.asleep);
    el.classList.toggle('hibernating', tab.hibernating);
    el.classList.toggle('audible', tab.audible);
    el.classList.toggle('capturing', Boolean(tab.capturing));
    el.classList.toggle('agent', Boolean(tab.agent));
    el.classList.toggle('muted', tab.muted);
    el.classList.toggle('sandboxed', Boolean(tab.sandbox));
    if (tab.sandbox)
      SandboxMarks.show(/** @type {HTMLElement} */ (el.querySelector('.sandbox')), tab.sandbox, { colored: el });
    el.querySelector('.audio').setAttribute('aria-label', t(tab.muted ? 'shell-tab-unmute' : 'shell-tab-mute'));
    el.setAttribute('aria-selected', String(tab.active));

    const icon = /** @type {HTMLImageElement} */ (el.querySelector('.favicon'));
    if (tab.favicon && icon.dataset.src !== tab.favicon) {
      icon.dataset.src = tab.favicon;
      icon.src = tab.favicon;
      el.classList.add('has-icon');
    } else if (!tab.favicon) {
      delete icon.dataset.src;
      el.classList.remove('has-icon');
    }

    const live = liveTabs(tabsEl);
    if (live[i] !== el) tabsEl.insertBefore(el, live[i] ?? null);
  });
  tabsRendered = true;
  if (arriving) TabDrag.land(tabEls.get(arriving));
  fitTabs();
  roveTabs();

  // With scrollable tabs, bring a newly active tab into view.
  const active = state.tabs.find((t) => t.active)?.id;
  if (bar.classList.contains('scroll-tabs') && active !== revealedTabId) {
    const el = tabEls.get(active);
    revealTab(el);
    // A tab that's still growing in needs another look once it's full width.
    if (el?.classList.contains('entering')) TabMotion.onEnd(el, () => revealTab(el));
  } else if (opened && bar.classList.contains('scroll-tabs')) {
    // (One opened behind: brought into view too, the bar being out to show it.)
    const el = opened;
    revealTab(el);
    TabMotion.onEnd(el, () => revealTab(el));
  }
  revealedTabId = active;
  updateFades();
}

// ---- Scrollable tabs ------------------------------------------------------

/** @type {string|null|undefined} */
let revealedTabId = null;

/**
 * The row scrolls when that's chosen, or when its tabs don't fit even at
 * their narrowest (40px each, 2px apart).
 */
function fitTabs() {
  if (!state) return;
  const was = bar.classList.contains('scroll-tabs');
  const crowded = bar.clientWidth > 0 && state.tabs.length * 42 - 2 > tabsEl.clientWidth; // (once it's laid out)
  bar.classList.toggle('scroll-tabs', state.scrollableTabs || crowded);
  if (!was && bar.classList.contains('scroll-tabs')) revealedTabId = null; // just switched on: show the active tab
}

/**
 * Whether the interface runs right to left.
 *
 * @returns {boolean} whether the interface runs right to left
 */
const rtl = () => document.dir === 'rtl';

// The row's scrolling (tab-scroll.js): by the mouse wheel, a tab brought into
// view (revealTab), a tab dragged near an end (edgeScroll), and its ends
// faded while there are tabs beyond them (updateFades).
const {
  reveal: revealTab,
  fades: updateFades,
  edge: edgeScroll,
} = TabScroll.setup({
  list: tabsEl,
  /**
   * Whether the row scrolls now (fitTabs).
   *
   * @returns {boolean}
   */
  scrolls: () => bar.classList.contains('scroll-tabs'),
});

/**
 * Whether the key chosen in Settings ('ctrl', 'shift' or 'alt') is held
 * through wheel event `e`.
 *
 * @param {WheelEvent} e
 * @param {string|undefined} key anything but 'shift' or 'alt' is taken as
 *   'ctrl'
 * @returns {boolean}
 */
function keyHeld(e, key) {
  return key === 'shift' ? e.shiftKey : key === 'alt' ? e.altKey : e.ctrlKey;
}

tabsEl.addEventListener('animationend', updateFades); // tabs growing in or shrinking away
new ResizeObserver(() => {
  fitTabs();
  if (state && revealedTabId === null) {
    revealedTabId = state.tabs.find((t) => t.active)?.id ?? null;
    revealTab(tabEls.get(revealedTabId));
  }
  updateFades();
}).observe(tabsEl);

$('new-tab').addEventListener('click', () => pane.newTab());
// Right-clicked: a new private tab, or a sandbox, here.
$('new-tab').addEventListener('contextmenu', (e) => {
  e.preventDefault();
  pane.newTabMenu({ x: e.clientX, y: e.clientY });
});
$('split-right').addEventListener('click', () => pane.command('split-right'));
$('split-down').addEventListener('click', () => pane.command('split-down'));
$('sticky').addEventListener('click', () => pane.toggleSticky());

/** A sticky bar is docked: flat, attached to the page, and always visible. */
function renderSticky() {
  const button = $('sticky');
  bar.classList.toggle('docked', state.sticky);
  button.setAttribute('aria-pressed', String(state.sticky));
  button.dataset.tip = t(state.sticky ? 'shell-pane-unstick-tip' : 'shell-pane-sticky-tip');
}
$('close-pane').addEventListener('click', () => pane.closePane());
// The menu: the command palette, for this pane's tab, opened under the button
// (with the bar's buttons that didn't fit at its top: fitBar).
$('menu').addEventListener('click', (e) => {
  const r = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
  pane.openMenu({ x: r.left, y: r.top, width: r.width, height: r.height }, menuActions());
});

// ---- Dragging tabs ----------------------------------------------------------

// A tab can be dragged to another place in this row, into another pane's row
// or a tab strip (in this window or another), or out of every window to tear
// it off into a new one. The row takes single tabs from anywhere; whole
// splits only go into a tab strip. How it looks is in tab-drag.js.

/**
 * What's dragged, once a drag of tab `id` starts.
 *
 * @param {string} id
 * @param {HTMLElement} el its element in the row
 * @returns {TabDescription|null} what it is, for the main process, and how the
 *   copy under the pointer looks (tab-drag.js); null if the tab's gone
 */
function describeDrag(id, el) {
  const tab = state.tabs.find((t) => t.id === id);
  if (!tab) return null;
  previews.hideNow({ instant: true });
  return {
    payload: { tabId: id },
    ghost: {
      title: el.querySelector('.title').textContent,
      favicon:
        el.classList.contains('has-icon') && !tab.loading
          ? /** @type {HTMLImageElement} */ (el.querySelector('.favicon')).src
          : null,
      map: null,
      height: el.offsetHeight,
      radius: parseFloat(getComputedStyle(el).borderTopLeftRadius),
    },
  };
}

TabDrag.setup({
  api: pane,
  zone: $('tabs-row'), // dragged anywhere else over this pane, a tab goes at the end
  list: tabsEl,
  /**
   * A drop into this pane's row, for the main process: in front of tab element
   * `before` (null: at the end).
   *
   * @param {HTMLElement|null} before
   * @returns {DropAnswer} kind: 'pane'
   */
  target: (before) => ({ kind: 'pane', beforeTabId: before?.dataset.id ?? null }),
  onChange: updateFades,
  onOver: edgeScroll,
});

// ---- Navigation -----------------------------------------------------------

/**
 * Back, Forward, Reload (Stop, while the page loads) and the address, from the
 * state. What was typed and left there is for the tab and page it was typed
 * on, as the toolbar's is (ui/shell.js: renderToolbar): another of the pane's
 * tabs being shown puts it away for when that tab comes back (drafts), and
 * the page moving on drops it.
 */
function renderNav() {
  addressBar.renderEngine();
  const nav = state.nav;
  $('back').disabled = !nav.canGoBack;
  $('forward').disabled = !nav.canGoForward;
  $('reload').classList.toggle('loading', nav.loading);
  $('reload').dataset.tip = t(nav.loading ? 'shell-stop-tip' : 'shell-reload-tip');
  $('reload').setAttribute('aria-label', $('reload').dataset.tip); // (Stop, while it loads)
  const now = editKey();
  if (addressBar.editing && addressBar.editedFor && addressBar.editedFor.tab !== now.tab) {
    if (address.value) drafts.set(addressBar.editedFor.tab, { url: addressBar.editedFor.url, text: address.value });
    addressBar.editing = false;
    pane.suggest(''); // (its suggestions were for that tab)
  } else if (addressBar.editing && !address.matches(':focus') && addressBar.editedFor?.url !== now.url) {
    addressBar.editing = false;
  }
  // (Those for tabs gone from the pane go.)
  for (const tab of drafts.keys()) if (!state.tabs?.some((t) => t.id === tab)) drafts.delete(tab);
  const draft = !addressBar.editing && drafts.get(now.tab);
  drafts.delete(now.tab);
  if (draft && draft.url === now.url) {
    addressBar.editing = true;
    addressBar.editedFor = now;
    addressBar.typed = draft.text;
    address.value = draft.text;
  }
  if (!addressBar.editing) address.value = nav.url;
  addressBar.renderSite();
}

/** @type {Map<string, { url: string, text: string }>} */
const drafts = new Map(); // what was typed for the pane's tabs not shown now: tab id → { url, text }
/**
 * The pane's tab shown and its page's address: what's typed belongs to them,
 * and is kept or dropped as they change (renderNav).
 *
 * @returns {{ tab: string, url: string }} the tab's id and the address; ''
 *   where there's none
 */
function editKey() {
  return { tab: state?.tabs?.find((t) => t.active)?.id ?? '', url: state?.nav?.url ?? '' };
}

$('back').addEventListener('click', () => pane.command('back'));
$('forward').addEventListener('click', () => pane.command('forward'));
// (Shift or Ctrl+click: past what's cached.)
$('reload').addEventListener('click', (e) =>
  pane.command(state?.nav.loading ? 'stop' : e.shiftKey || e.ctrlKey ? 'hard-reload' : 'reload'),
);

// ---- Fitting a narrow pane ---------------------------------------------------

// The address bar keeps room to be read and typed in: as the pane narrows,
// what's around it goes, a step at a time, in this order (the first first),
// until it has MIN_ADDRESS: its own small buttons (reader view, translating,
// zoom, the star, extensions pinned in it; not the sandbox's mark or blocked
// pop-ups); Forward, while there's nothing to go forward to; extensions'
// buttons, then the Extensions button; splitting side by side, then top and
// bottom; keeping the bar out; closing the pane; and Downloads. Those that
// go are at the top of the menu (menuActions). Left narrower than
// EXPAND_BELOW all the same, the address bar opens across the whole bar
// while it's typed in.
const MIN_ADDRESS = 160; // px
const EXPAND_BELOW = 200; // px: narrower than this, it opens across the bar to be typed in
const navRow = $('nav-row');
const addressForm = $('address-form');
/** @type {{ id: string, el?: HTMLElement, only?: () => boolean }[]} */
const STEPS = [
  { id: 'address-icons' },
  { id: 'forward', el: $('forward'), only: () => $('forward').disabled },
  { id: 'pane-extensions', el: $('pane-extensions') },
  { id: 'extensions', el: $('extensions') },
  { id: 'split-right', el: $('split-right') },
  { id: 'split-down', el: $('split-down') },
  { id: 'sticky', el: $('sticky') },
  { id: 'close-pane', el: $('close-pane') },
  { id: 'downloads', el: $('downloads') },
];
/** @type {string[]} */
let overflowed = [];

/**
 * The bar fitted to the pane's width: what's around the address bar goes a step
 * at a time (`STEPS`, in order) until it has `MIN_ADDRESS`, what went kept for
 * the menu (`overflowed`); left narrower than `EXPAND_BELOW` all the same, it
 * opens across the bar while it's typed in. Not measured while it's typed in.
 */
function fitBar() {
  // (Not while it's typed in: opened across the bar, it isn't measured.)
  if (address.matches(':focus')) return;
  bar.classList.remove('address-icons-hidden', 'address-expands');
  for (const step of STEPS) step.el?.classList.remove('overflowed');
  overflowed = [];
  /**
   * Whether the address bar has the room it needs.
   *
   * @returns {boolean}
   */
  const roomy = () => addressForm.getBoundingClientRect().width >= MIN_ADDRESS;
  for (const step of STEPS) {
    if (roomy()) break;
    if (step.el && (step.el.hidden || !step.el.getClientRects().length)) continue; // (not shown anyway)
    if (step.only && !step.only()) continue;
    if (step.el) step.el.classList.add('overflowed');
    else bar.classList.add('address-icons-hidden');
    overflowed.push(step.id);
  }
  if (addressForm.getBoundingClientRect().width < EXPAND_BELOW) bar.classList.add('address-expands');
  addressBar.renderSite(); // (the text's room beside its buttons)
}
new ResizeObserver(() => fitBar()).observe(navRow);
pane.onDownloads(() => requestAnimationFrame(fitBar));
pane.onExtensions(() => requestAnimationFrame(fitBar));
address.addEventListener('blur', () => requestAnimationFrame(fitBar));

/**
 * The buttons that went, as the menu offers them (an extension's own among
 * the Extensions list).
 *
 * @returns {string[]} their ids ('unstick' for the button of a bar that's kept
 *   out)
 */
function menuActions() {
  const ids = overflowed
    .map((id) => (id === 'pane-extensions' ? 'extensions' : id))
    .filter((id) => id !== 'address-icons' && id !== 'forward');
  return [...new Set(ids)].map((id) => (id === 'sticky' && state?.sticky ? 'unstick' : id));
}

// The address bar, as in the window's own (ui/address-bar.js). While it has
// the keyboard the bar stays out (setTyping).
const addressBar = AddressBar.setup(pane, {
  /**
   * The pane's state as it was last sent (null before the first).
   *
   * @returns {PaneViewState|null}
   */
  state: () => state,
  editKey,
  trail: 28,
  /**
   * The address bar got the keyboard, or lost it: the main process is told, so
   * the bar stays out meanwhile.
   *
   * @param {boolean} typing
   * @returns {*} nothing of use
   */
  onTyping: (typing) => pane.setTyping(typing),
  /**
   * Esc in the address bar with nothing left to put away: the keyboard goes
   * back to the page.
   *
   * @returns {*} nothing of use
   */
  onEscape: () => pane.focusPage(),
});
