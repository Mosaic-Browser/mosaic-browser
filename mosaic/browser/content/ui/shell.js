// @ts-check
/**
 * @file
 * Renders the tab strip, toolbar and pane frames from the state the main
 * process sends. Elements are reused by id between renders so a divider
 * being dragged keeps its pointer capture.
 */

/**
 * An entry's element in the strip, with what its labels for screen readers
 * were last worded from (renderTabs: `labelKey`).
 *
 * @typedef {HTMLElement & { labelKey?: string }} StripTabEl
 */
/**
 * A tab group's label in the strip, with the timer that ends its folding
 * (renderTabGroups: `foldTimer`).
 *
 * @typedef {HTMLElement & { foldTimer?: number }} TabGroupLabelEl
 */
/**
 * A pane whose outline is drawn: one of the state's, or one leaving the
 * split (`leaving`), which has no sandbox said.
 *
 * @typedef {{ id: string, rect: Rect, focused: boolean, loading: boolean,
 *   sandbox?: string|null, leaving?: boolean }} DrawnFrame
 */

/**
 * The page's element with id `id`, as its HTML has it.
 *
 * @type {ElementById}
 */
const $ = (id) => /** @type {*} */ (document.getElementById(id));
// macOS keeps its own window buttons, at the left; the CSS makes room for them.
document.documentElement.classList.toggle('mac', shell.platform === 'darwin');
Tooltips.setup(shell); // our hints for buttons (tooltips.js)
const tabsEl = $('tabs');
const panesEl = $('panes');
const address = $('address');

/** @type {Map<string, StripTabEl>} */
const tabEls = new Map();
/** @type {Map<string, HTMLElement>} */
const frameEls = new Map();
/** @type {Map<string, HTMLElement>} */
const dividerEls = new Map();

/** @type {WindowViewState|null} */
let state = null;
const TOURED_FOR = 900; // ms the window's controls take to come back after the welcome tour

// ---- State ----------------------------------------------------------------

shell.onState((next) => {
  const wasTouring = document.body.classList.contains('touring');
  state = next;
  // (The welcome tour in front: the window's own controls put away; once
  // it's done, they fade back in.)
  document.body.classList.toggle('touring', Boolean(state.touring));
  if (wasTouring && !state.touring) {
    document.body.classList.add('toured');
    setTimeout(() => document.body.classList.remove('toured'), TOURED_FOR);
  }
  document.body.classList.toggle('split', state.split);
  BookmarksBar.show(Boolean(state.bookmarksBar) && !state.popup); // (ui/bookmarks-bar.js)
  // (A page's pop-up: its tab, and its page's address, not to be typed in.)
  document.body.classList.toggle('popup', Boolean(state.popup));
  address.readOnly = Boolean(state.popup);
  if (state.popup) address.tabIndex = -1;
  else address.removeAttribute('tabindex');
  // (Its first tab joins the toolbar's corner: not with the workspace switcher before it.)
  // (Not with its tab group's label before it either: as the tab's own `first`.)
  document.body.classList.toggle(
    'first-tab-active',
    Boolean(state.groups[0]?.active) && !state.workspace && !state.groups[0]?.tabGroup,
  );
  // (Our own pages, like the new tab page, never count as loading: see
  // showsLoading in window/shell/state.mjs.)
  document.body.classList.toggle('page-loading', Boolean(state.nav?.loading));
  renderWorkspace();
  renderTabs();
  renderToolbar();
  renderPanes();
  traceCardRing();
  renderUpdate();
  renderAgents();
  renderGaming();
  renderMedia();
  renderProfile();
  renderWindowKind();
  renderDownloads(state.downloads);
  screenshotButton.hidden = state.screenshotButton !== 'toolbar';
  screenshotButton.dataset.tip = t('shell-screenshot');
  screenshotButton.setAttribute('aria-label', screenshotButton.dataset.tip);
  renderExtensions(state.extensions);
  renderSidebarButton();
  Reorder.apply(toolbarEnd, state.buttonOrder);
});

// A hotfix found (modules/Updates.sys.mjs: hotfix): a button to Settings > About, where it's installed.
const updateButton = $('update');
updateButton.addEventListener('click', () => shell.command('install-update'));
/**
 * The update button from the state: there, with the new version in its hint,
 * once a hotfix is found.
 */
function renderUpdate() {
  updateButton.hidden = !state.update;
  updateButton.dataset.tip = state.update ? t('shell-update-tip', { version: state.update }) : '';
  updateButton.setAttribute('aria-label', updateButton.dataset.tip);
  renderStripActions();
}

// AI agents (window/agents.mjs): while one's using the browser, or did
// lately, a button left of the gaming button's, what they did in a menu under it.
const agentsButton = $('agents');
agentsButton.addEventListener('click', () => {
  const r = agentsButton.getBoundingClientRect();
  shell.openAgentsMenu({ x: r.x, y: r.y, width: r.width, height: r.height });
});
/** The AI agents' button from the state: moving while one's at it, faint while they're paused. */
function renderAgents() {
  const agents = state.agents;
  agentsButton.hidden = !agents;
  agentsButton.classList.toggle('busy', Boolean(agents?.busy && !agents.paused));
  agentsButton.classList.toggle('paused', Boolean(agents?.paused));
  if (agents) {
    agentsButton.dataset.tip = t(
      agents.paused ? 'shell-agents-paused' : agents.busy ? 'shell-agents-working' : 'shell-agents-idle',
    );
    agentsButton.setAttribute('aria-label', agentsButton.dataset.tip);
  }
  renderStripActions();
}

// Gaming mode (window/gaming.mjs): while it's on, a button left of the media
// button's, what it's doing and the browser's readings in a menu under it;
// right-clicked, its own (to the sidebar, or out of the strip).
const gamingButton = $('gaming');
gamingButton.addEventListener('click', () => {
  const r = gamingButton.getBoundingClientRect();
  shell.openGamingMenu({ x: r.x, y: r.y, width: r.width, height: r.height });
});
gamingButton.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const r = gamingButton.getBoundingClientRect();
  shell.openGamingButtonMenu({ x: r.x, y: r.y, width: r.width, height: r.height });
});
/**
 * The gaming button from the state: there while gaming mode's on (and its
 * button's wanted), the game it's on for in its hint.
 */
function renderGaming() {
  const gaming = state.gaming;
  gamingButton.hidden = !gaming;
  gamingButton.classList.toggle('active', Boolean(gaming?.active));
  if (gaming) {
    gamingButton.dataset.tip = gaming.program
      ? t('shell-gaming-on-for', { program: gaming.program })
      : t('shell-gaming-on-by-hand');
    gamingButton.setAttribute('aria-label', gamingButton.dataset.tip);
  }
  renderStripActions();
}

// Media controls (window/media.mjs): every tab with sound, in every window,
// in a list under this button, beside the profile's. There only while a tab
// has sound (and they're put here, not in the sidebar or off).
const mediaButton = $('media');
mediaButton.addEventListener('click', () => {
  const r = mediaButton.getBoundingClientRect();
  shell.openMediaMenu({ x: r.x, y: r.y, width: r.width, height: r.height });
});
mediaButton.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const r = mediaButton.getBoundingClientRect();
  shell.openMediaButtonMenu({ x: r.x, y: r.y, width: r.width, height: r.height });
});
/**
 * The media button from the state: there while a tab has sound, its bars
 * moving while one's playing, and how many in its label.
 */
function renderMedia() {
  const media = state.media;
  mediaButton.hidden = !media;
  mediaButton.classList.toggle('playing', Boolean(media?.playing));
  if (media) {
    mediaButton.dataset.tip = t('shell-media');
    mediaButton.setAttribute('aria-label', t('shell-media-label', { count: media.count }));
  }
  renderStripActions();
}

// This profile (window/profiles.mjs): its avatar beside the window's
// buttons, its menu under it.
const profileButton = $('profile');
profileButton.addEventListener('click', () => {
  const r = profileButton.getBoundingClientRect();
  shell.openProfileMenu({ x: r.x, y: r.y, width: r.width, height: r.height });
});
/**
 * The profile's button from the state: its avatar, and its name in its label
 * and hint. Hidden when the state has no profile.
 */
function renderProfile() {
  const profile = state.profile;
  profileButton.hidden = !profile;
  if (profile) {
    Avatar.paint(/** @type {HTMLElement} */ (profileButton.querySelector('.avatar')), profile);
    profileButton.setAttribute('aria-label', t('shell-profile-label', { name: profile.name }));
    profileButton.dataset.tip = t('shell-profile-tip', { name: profile.name });
  }
  renderStripActions();
}

// A private window or a sandbox window (window/shell/sandboxes.mjs:
// becomeKind): its mark beside the window's buttons, a mask or a box
// (ui/sandbox-marks.js), in its sandboxes' colour.
const windowKind = $('window-kind');
/**
 * The window's mark from the state: a mask (private) or a box (sandbox), in
 * its colour, with its label and hint. Hidden in an ordinary window.
 */
function renderWindowKind() {
  const kind = state.windowKind;
  windowKind.hidden = !kind;
  if (kind) {
    const which = kind.kind === 'private' ? 'private' : 'sandbox';
    if (windowKind.dataset.kind !== which) {
      windowKind.dataset.kind = which;
      windowKind.replaceChildren(SandboxMarks.icon(which));
    }
    windowKind.style.setProperty('--sandbox', kind.color ?? 'var(--accent)');
    windowKind.setAttribute('aria-label', t(`shell-window-${which}`));
    windowKind.dataset.tip = t(`shell-window-${which}-tip`);
  }
  renderStripActions();
}

// The buttons beside the address bar can be dragged into another order,
// kept for every window (ui/reorder.js).
const toolbarEnd = $('toolbar-end');
Reorder.setup(toolbarEnd, (order) => shell.setButtonOrder(order));

// Downloads (window/downloads.mjs): a button beside the address bar once
// there's been one this session (or always, if it's pinned: right-click),
// opening the latest (the browser's menu, under it): ui/downloads-button.js,
// and #downloads in shell.css.
const renderDownloads = DownloadsButton.setup($('downloads'), shell, () => state?.downloadsPinned);

// The screenshot button, if it's put in this bar (Settings > Toolbar, or its
// right-click: window/tools.mjs): a screenshot of the page; its menu moves it to
// the address bar or takes it away.
const screenshotButton = $('screenshot');
screenshotButton.addEventListener('click', () => shell.takeScreenshot());
screenshotButton.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const r = screenshotButton.getBoundingClientRect();
  shell.screenshotMenu({ x: r.x, y: r.y, width: r.width, height: r.height });
});

// Extensions: their button beside the address bar, the list of them under
// it, and those pinned, to the toolbar or inside the address bar at its end
// (ui/extension-buttons.js).
const renderExtensions = ExtensionButtons.setup({
  api: shell,
  button: $('extensions'),
  row: $('toolbar-extensions'),
  addressEnd: $('address-end'),
  /**
   * An extension's button came to the address bar's end, went or moved there:
   * the address bar's drawn again, to make room for them.
   */
  onPlaced: () => addressBar.renderSite(),
});

/**
 * The tabs make room for the strip's own buttons that are showing (40px and
 * a 2px gap each, beside the window's three).
 */
function renderStripActions() {
  const shown = document.querySelectorAll('#window-controls .strip-action:not([hidden])').length;
  const own = document.documentElement.classList.contains('mac') ? 8 : 140; // (macOS's are at the left)
  document.body.style.setProperty('--window-controls', `${own + 42 * shown}px`);
}

// ---- Workspaces -----------------------------------------------------------

// The one in front (window/workspaces.mjs), its name at the start of the
// strip once there are two or more; its menu, under it.
const workspaceButton = $('workspace');
workspaceButton.addEventListener('click', () => {
  const r = workspaceButton.getBoundingClientRect();
  shell.openWorkspaceMenu({ x: r.x, y: r.y, width: r.width, height: r.height });
});
/**
 * The workspace button from the state: the name of the one in front, and how
 * many tabs it has in its label. Hidden when the state has no workspace.
 */
function renderWorkspace() {
  const workspace = state.workspace;
  workspaceButton.hidden = !workspace;
  if (!workspace) return;
  workspaceButton.querySelector('.name').textContent = workspace.name;
  workspaceButton.setAttribute(
    'aria-label',
    t('shell-workspace-label', { name: workspace.name, count: workspace.count }),
  );
  workspaceButton.dataset.tip = t('shell-workspace-tip');
}

// ---- Tab strip ------------------------------------------------------------

// Each entry is a group: a single tab, or a split shown as one entry with a
// miniature of its layout.

const SVG_NS = 'http://www.w3.org/2000/svg';

// A tab playing sound shows a speaker, crossed out when muted; clicking it
// mutes or unmutes the tab. (The same in pane.js.)
const AUDIO_ICONS = `
  <svg class="playing" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6.2a2.5 2.5 0 0 1 0 3.6M12.8 4.4a5 5 0 0 1 0 7.2"/></svg>
  <svg class="silenced" viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6l3.5 4M14.5 6L11 10"/></svg>`;

/**
 * A tab in a sandbox (sign-ins of its own) carries its mark: a box, or a
 * private tab's mask, and its number, in its colour (ui/sandbox-marks.js).
 *
 * @param {HTMLElement} el the tab's element
 * @param {SandboxMark|null} sandbox the tab's sandbox, as the state gives it;
 *   none: no mark
 */
function showSandbox(el, sandbox) {
  el.classList.toggle('sandboxed', Boolean(sandbox));
  if (sandbox) SandboxMarks.show(/** @type {HTMLElement} */ (el.querySelector('.sandbox')), sandbox, { colored: el });
}

/**
 * A new element for strip entry `id`: its icon (or a split's map), title,
 * sandbox mark, sound and close buttons; and what pressing, clicking, dragging
 * and resting on it do. Empty still: renderTabs fills it in and puts it in the
 * strip.
 *
 * @param {string} id
 * @returns {HTMLElement}
 */
function createTabEl(id) {
  const el = document.createElement('div');
  el.className = 'tab';
  el.setAttribute('role', 'tab');
  el.innerHTML = `
    <svg class="tab-ring" aria-hidden="true">
      <rect class="ring-track" pathLength="100"/>
      <rect class="ring-glow wide" pathLength="100"/>
      <rect class="ring-glow" pathLength="100"/>
      <rect class="ring-flow" pathLength="100"/>
    </svg>
    <img class="favicon" alt="" draggable="false">
    <svg class="globe" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c-2 2.2-2 9.8 0 12M8 2c2 2.2 2 9.8 0 12"/></svg>
    <svg class="map" viewBox="0 0 40 28" aria-hidden="true"></svg>
    <span class="spinner" aria-hidden="true"></span>
    <span class="sandbox" aria-hidden="true"></span>
    <span class="title" dir="auto"></span>`;
  // (Its buttons built: the browser's own pages' innerHTML leaves form controls out.)
  // (Not stops of their own for the keyboard: the tab is, and its keys do
  // what they do: "The strip from the keyboard", below.)
  for (const [className, label, markup] of [
    ['audio', t('shell-tab-mute'), AUDIO_ICONS],
    ['close', t('shell-tab-close'), '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8"/></svg>'],
  ]) {
    const button = document.createElement('button');
    button.className = className;
    button.tabIndex = -1;
    button.setAttribute('aria-label', label);
    button.innerHTML = markup;
    el.append(button);
  }
  el.tabIndex = -1;
  el.dataset.id = id;
  el.addEventListener('pointerdown', (e) => TabDrag.press(e, el, () => describeDrag(id, el)));
  el.querySelector('.favicon').addEventListener('error', () => el.classList.remove('has-icon'));
  // A tab is selected once it's clicked, not as it's pressed: so it can be
  // dragged, onto the page in front to split it or into one of a
  // split's panes, without coming to the front first (letting go of a
  // dragged tab isn't a click: tab-drag.js). Pressing it (or its buttons)
  // doesn't take the keyboard from the address bar: closing another tab
  // leaves you typing where you were.
  el.addEventListener('mousedown', (e) => {
    TabDrag.keepKeyboard(e);
    previews.hideNow({ instant: true });
  });
  el.addEventListener('click', (e) => {
    if (e.button === 0 && !(/** @type {Element} */ (e.target).closest('button'))) shell.activateGroup(id);
  });
  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    previews.hideNow();
    shell.openTabMenu(id, { x: e.clientX, y: e.clientY });
  });
  el.querySelector('.audio').addEventListener('click', () => shell.toggleMute(id));
  // The wheel over it turns the entry's volume up or down (by the step in
  // Settings), the level shown in a hint there.
  /** @type {HTMLElement} */ (el.querySelector('.audio')).addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const steps = WheelSteps(e);
      const r = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
      if (steps) shell.stepVolume(id, steps, { x: r.x, y: r.y, width: r.width, height: r.height });
    },
    { passive: false },
  );
  el.addEventListener('mouseenter', () => previews.enter(id, el));
  el.addEventListener('mouseleave', () => previews.leave());
  el.addEventListener('auxclick', (e) => {
    if (e.button === 1) shell.closeGroup(id);
  });
  el.addEventListener('dblclick', (e) => {
    if (el.classList.contains('handle') && !(/** @type {Element} */ (e.target).closest('button')))
      shell.windowControl('maximize');
  });
  el.querySelector('.close').addEventListener('click', () => shell.closeGroup(id));
  return el;
}

// ---- Tab groups ----
//
// A tab group (window/tab-groups.mjs): a label at its start, its colour
// and name (a dot alone, unnamed), its tabs tinted with that colour.
// Clicking the label folds its tabs away behind it (it then says how many)
// or back; its menu, right-clicking it; dragging it moves the whole group.

/** @type {Map<string, TabGroupLabelEl>} */
const tabGroupEls = new Map(); // tab group id -> its label
/**
 * Where `el` is in the page, as the plain box the browser is sent (a menu or a
 * name field goes under it).
 *
 * @param {Element} el
 * @returns {{ x: number, y: number, width: number, height: number }}
 */
const boxOf = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width, height: r.height };
};
const freshAsked = new Set(); // new groups whose name's been asked (window/tab-groups.mjs: fresh)
const GROUP_PRESS_MOVE = 6; // px a label's press may move and still be a click

/**
 * A new label for tab group `id`: its dot, name and count; and what clicking it
 * (its tabs folded away or back), right-clicking it (its menu) and dragging it
 * (the whole group) do. Empty still: renderTabGroups fills it in and puts it
 * before the group's first tab.
 *
 * @param {string} id
 * @returns {HTMLElement}
 */
function createTabGroupEl(id) {
  const el = document.createElement('div');
  el.className = 'tab-group-label';
  el.setAttribute('role', 'button');
  el.tabIndex = -1;
  el.dataset.labelOf = id;
  el.innerHTML =
    '<span class="dot" aria-hidden="true"></span><span class="name" dir="auto"></span><span class="count" aria-hidden="true"></span>';
  /** @type {{ x: number, y: number }|null} */
  let pressedAt = null;
  el.addEventListener('pointerdown', (e) => {
    pressedAt = { x: e.clientX, y: e.clientY };
    if (e.button === 0) TabDrag.press(e, el, () => describeTabGroupDrag(id, el));
  });
  el.addEventListener('mousedown', (e) => {
    TabDrag.keepKeyboard(e);
    previews.hideNow({ instant: true });
  });
  el.addEventListener('click', (e) => {
    if (pressedAt && Math.hypot(e.clientX - pressedAt.x, e.clientY - pressedAt.y) >= GROUP_PRESS_MOVE) return;
    shell.toggleTabGroup(id);
  });
  el.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    previews.hideNow();
    shell.openTabGroupMenu(id, boxOf(el));
  });
  el.addEventListener('dblclick', (e) => e.stopPropagation());
  return el;
}

/**
 * Each group's label, before its first tab; a new one's name asked for
 * under its label, once it's drawn.
 */
function renderTabGroups() {
  const groups = new Map((state.tabGroups ?? []).map(/** @returns {[string, ShownTabGroup]} */ (g) => [g.id, g]));
  for (const [id, el] of tabGroupEls) {
    if (groups.has(id) && state.groups.some((e) => e.tabGroup === id)) continue;
    tabGroupEls.delete(id);
    TabMotion.exit(el);
  }
  for (const g of groups.values()) {
    const members = state.groups.filter((e) => e.tabGroup === g.id);
    if (!members.length) continue;
    let el = tabGroupEls.get(g.id);
    if (!el) {
      el = createTabGroupEl(g.id);
      tabGroupEls.set(g.id, el);
      if (tabsRendered) TabMotion.enter(el);
    }
    el.style.setProperty('--group', g.color);
    // (Folding or unfolding: the highlight, and the row's fades, follow the tabs as they move.)
    if (el.classList.contains('collapsed') !== g.collapsed) {
      el.classList.add('folding');
      clearTimeout(el.foldTimer);
      el.foldTimer = setTimeout(() => {
        el.classList.remove('folding');
        updateFades();
      }, MOTION.select.duration + 60);
      startHighlightLoop();
    }
    el.classList.toggle('collapsed', g.collapsed);
    el.classList.toggle('unnamed', !g.name);
    el.dataset.first = members[0].id;
    el.querySelector('.name').textContent = g.name;
    el.querySelector('.count').textContent = formatCount(g.count); // (in the language's digits, as its label says it)
    el.setAttribute('aria-expanded', String(!g.collapsed));
    el.setAttribute('aria-label', t('shell-tab-group-label', { name: g.name || g.colorLabel, count: g.count }));
    el.dataset.tip = g.name
      ? t('shell-tab-group-tip', { name: g.name, count: g.count })
      : t('shell-tab-group-unnamed', { count: g.count });
    const first = tabEls.get(members[0].id);
    if (first && el.nextElementSibling !== first) tabsEl.insertBefore(el, first);
    if (g.fresh && !freshAsked.has(g.id)) {
      freshAsked.add(g.id);
      // (Asked once it's in its place: under its label, which comes to it a
      // moment after the tabs have, or later on a computer slow to draw.)
      const ask = () => el.isConnected && shell.editTabGroup(g.id, boxOf(el));
      setTimeout(() => Promise.allSettled(el.getAnimations().map((a) => a.finished)).then(ask), MOTION.select.duration);
    }
  }
}

/**
 * What's dragged, once a drag of tab group id's label starts: the whole
 * group (within its strip).
 *
 * @param {string} id
 * @param {HTMLElement} el its label (not used)
 * @returns {TabDescription|null} for TabDrag.press; its payload: { tabGroupId,
 *   groupId }, `groupId` the group's first entry; null if the group's gone
 */
function describeTabGroupDrag(id, el) {
  const g = state.tabGroups?.find((x) => x.id === id);
  const first = state.groups.find((e) => e.tabGroup === id);
  if (!g || !first) return null;
  previews.hideNow({ instant: true });
  const root = getComputedStyle(document.documentElement);
  return {
    payload: { tabGroupId: id, groupId: first.id },
    ghost: {
      title: g.name || t('shell-tab-group-unnamed', { count: g.count }),
      favicon: null,
      map: null,
      height: parseFloat(root.getPropertyValue('--tab-height')),
      radius: parseFloat(root.getPropertyValue('--radius')),
    },
  };
}

// Tabs that exist when the window first renders appear without animating.
let tabsRendered = false;
const ANIMATED_EXITS = 8; // tabs leaving at once that still animate away

/**
 * The browser's language (its texts, and how it writes numbers).
 *
 * @returns {string|undefined} a BCP 47 tag; undefined if it isn't known
 */
const appLocale = () => window.Services?.locale.appLocaleAsBCP47 || document.documentElement.lang || undefined;
/**
 * `n` as the browser's language writes numbers (its digits, its separators); as
 * plain digits if that fails.
 *
 * @param {number} n
 * @returns {string}
 */
function formatCount(n) {
  try {
    return Number(n).toLocaleString(appLocale());
  } catch {
    return String(n);
  }
}

/**
 * Tab elements in strip order, leaving out ones still animating away (and
 * the space opened for a tab being dragged in, tab-drag.js).
 *
 * @param {Element} container the row of tabs
 * @returns {HTMLElement[]}
 */
function liveTabs(container) {
  return /** @type {HTMLElement[]} */ ([...container.children]).filter(
    (c) => c.classList.contains('tab') && !c.classList.contains('leaving'),
  );
}

/**
 * A split's miniature: its panes drawn into `svg` (unless they're as before).
 *
 * @param {SVGElement} svg the entry's `.map`
 * @param {MapPane[]} rects its panes (sandbox: its colour, if it's in one)
 */
function renderMap(svg, rects) {
  const key = JSON.stringify(rects);
  if (svg.dataset.key === key) return; // unchanged; don't rebuild it
  svg.dataset.key = key;
  svg.replaceChildren(
    ...rects.map((r) => {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('x', String(r.x));
      rect.setAttribute('y', String(r.y));
      rect.setAttribute('width', String(r.width));
      rect.setAttribute('height', String(r.height));
      rect.setAttribute('rx', '3');
      if (r.focused) rect.classList.add('focused');
      if (r.sandbox) {
        rect.classList.add('sandboxed');
        rect.style.setProperty('--sandbox', r.sandbox);
      }
      return rect;
    }),
  );
}

/**
 * The strip's entries from the state: new ones in (animating once the
 * window's first shown), gone ones out, each as it is now, in order.
 */
function renderTabs() {
  const ids = new Set(state.groups.map((g) => g.id));
  const gone = [...tabEls].filter(([id]) => !ids.has(id));
  // (Many at once, another workspace's shown say: gone at once, rather than
  // each measured as the one before it starts to go.)
  const animate = gone.length <= ANIMATED_EXITS;
  for (const [id, el] of gone) {
    tabEls.delete(id);
    if (animate) TabMotion.exit(el);
    else el.remove();
  }
  // An entry dropped here flies in from the pointer instead of opening as
  // usual; one moved within the strip leaves a copy to close up its old place.
  const arriving = TabDrag.arriving(
    state.groups.map((g) => g.id),
    droppedEntryId,
    // (A whole tab group: it's where it was let go if what's after its last tab is.)
    (payload, id) =>
      payload.tabGroupId ? (state.groups.findLast((g) => g.tabGroup === payload.tabGroupId)?.id ?? id) : id,
  );
  if (arriving && tabEls.has(arriving)) TabDrag.leaveBehind(tabEls.get(arriving), TabMotion.exit);
  // If tabs swap places (pinning one sends it to the front), they slide to
  // their new places: note where they are now.
  const before = reordering(arriving)
    ? new Map(
        [...tabEls.values()].map(/** @returns {[HTMLElement, number]} */ (el) => [el, el.getBoundingClientRect().left]),
      )
    : null;
  const tabGroups = new Map((state.tabGroups ?? []).map(/** @returns {[string, ShownTabGroup]} */ (g) => [g.id, g]));
  const locale = appLocale();
  // (Taken once, and kept up as tabs are put in their places.)
  const live = liveTabs(tabsEl);

  state.groups.forEach((tab, i) => {
    let el = tabEls.get(tab.id);
    if (!el) {
      el = createTabEl(tab.id);
      tabEls.set(tab.id, el);
      if (tabsRendered && tab.id !== arriving) TabMotion.enter(el);
    }

    const title = tab.title || tab.url || t('shell-tab-untitled');
    const titleEl = el.querySelector('.title');
    if (titleEl.textContent !== title) titleEl.textContent = title;
    el.classList.toggle('focused', tab.active);
    el.classList.toggle('first', i === 0 && !state.workspace && !tab.tabGroup); // flush with the toolbar's left edge
    // (In a tab group: its colour, folded away with it, out of reach of the
    // keyboard and screen readers.)
    const tabGroup = tab.tabGroup && tabGroups.get(tab.tabGroup);
    el.classList.toggle('grouped', Boolean(tabGroup));
    el.classList.toggle('folded', Boolean(tabGroup?.collapsed));
    el.setAttribute('aria-hidden', String(Boolean(tabGroup?.collapsed)));
    el.inert = Boolean(tabGroup?.collapsed);
    if (tabGroup) {
      el.dataset.tabGroup = tabGroup.id;
      el.style.setProperty('--group', tabGroup.color);
    } else delete el.dataset.tabGroup;
    el.classList.toggle('loading', tab.loading);
    el.classList.toggle('split', Boolean(tab.split));
    el.classList.toggle('pinned', tab.pinned);
    el.classList.toggle('last-pinned', tab.pinned && !state.groups[i + 1]?.pinned);
    el.classList.toggle('asleep', tab.asleep);
    el.classList.toggle('hibernating', tab.hibernating);
    el.classList.toggle('audible', tab.audible);
    el.classList.toggle('capturing', Boolean(tab.capturing));
    el.classList.toggle('agent', Boolean(tab.agent));
    el.classList.toggle('muted', tab.muted);
    showSandbox(el, tab.sandbox);
    el.setAttribute('aria-selected', String(tab.active));
    // Labels for screen readers only: no `title` attributes, whose plain
    // tooltips would show up on top of the tab preview card. (Worded again
    // only when what they say changes.)
    const labelKey = JSON.stringify([
      locale,
      title,
      tab.url,
      tab.muted,
      tab.sandbox?.number,
      tab.sandbox?.name,
      tab.sandbox?.private,
      tab.split?.titles,
    ]);
    if (el.labelKey !== labelKey) {
      el.labelKey = labelKey;
      el.querySelector('.audio').setAttribute('aria-label', t(tab.muted ? 'shell-tab-unmute' : 'shell-tab-mute'));
      if (tab.split) {
        el.setAttribute(
          'aria-label',
          t('shell-tab-split-label', { count: tab.split.titles.length, titles: tab.split.titles.join(', ') }),
        );
        el.querySelector('.close').setAttribute('aria-label', t('shell-tab-close-split'));
      } else {
        el.setAttribute('aria-label', SandboxMarks.tabLabel(title, tab.url, tab.sandbox));
        el.querySelector('.close').setAttribute('aria-label', t('shell-tab-close-tab'));
      }
    }
    if (tab.split) renderMap(/** @type {SVGElement} */ (el.querySelector('.map')), tab.split.map);

    const icon = /** @type {HTMLImageElement} */ (el.querySelector('.favicon'));
    if (tab.favicon && icon.dataset.src !== tab.favicon) {
      icon.dataset.src = tab.favicon;
      icon.src = tab.favicon;
      el.classList.add('has-icon');
    } else if (!tab.favicon) {
      delete icon.dataset.src;
      el.classList.remove('has-icon');
    }

    if (live[i] !== el) {
      tabsEl.insertBefore(el, live[i] ?? null);
      const at = live.indexOf(el);
      if (at !== -1) live.splice(at, 1);
      live.splice(i, 0, el);
    }
  });
  renderTabGroups();
  roveStrip();
  tabsRendered = true;
  if (arriving) TabDrag.land(tabEls.get(arriving));
  if (before) slideToPlaces(before);
  updateHandle();
  followHighlight();
}

/**
 * Whether the next render puts tabs already in the strip in another order
 * (leaving out one arriving from a drag, which has its own animation).
 *
 * @param {string|null} arriving the id of an entry dropped here, about to fly
 *   in
 * @returns {boolean}
 */
function reordering(arriving) {
  const next = state.groups.map((g) => g.id).filter((id) => tabEls.has(id) && id !== arriving);
  const now = liveTabs(tabsEl)
    .map((el) => el.dataset.id)
    .filter((id) => next.includes(id));
  return now.some((id, i) => id !== next[i]);
}

/**
 * Each tab slides from where it was (`before`, its left edge) to its new place.
 *
 * @param {Map<HTMLElement, number>} before each tab element's left edge before
 *   the render, px
 */
function slideToPlaces(before) {
  if (reduceMotion.matches) return;
  for (const [el, left] of before) {
    if (!el.isConnected || el.classList.contains('leaving')) continue;
    const dx = left - el.getBoundingClientRect().left;
    if (Math.abs(dx) < 1) continue;
    el.classList.add('sliding');
    const slide = el.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], {
      duration: MOTION.select.duration,
      easing: 'cubic-bezier(0.3, 0.8, 0.2, 1)',
    });
    slide.addEventListener('finish', () => el.classList.remove('sliding'));
    slide.addEventListener('cancel', () => el.classList.remove('sliding'));
  }
}

// ---- Selected tab highlight ------------------------------------------------

// The selected tab's background (and the feet joining it to the toolbar) is
// one shape behind the tabs that slides over to whichever tab is selected.

// It's animated here frame by frame rather than with a CSS transition: each
// frame it measures where its tab is right now and blends towards that, so
// it keeps exact pace with tabs that are still growing in or shrinking away.

const highlight = $('tab-highlight');
const strip = $('tabstrip');

// Same timing as the tab animations in shell.css, so they finish together.
/**
 * A CSS cubic-bezier(x1, y1, x2, y2) curve, as a function.
 *
 * @param {number} x1
 * @param {number} y1
 * @param {number} x2
 * @param {number} y2
 * @returns {(x: number) => number} the curve, as CSS's cubic-bezier(x1, y1, x2,
 *   y2): how far along (0 to 1) at time `x` (0 to 1)
 */
const cubicBezier = (x1, y1, x2, y2) => {
  /**
   * One coordinate of the curve at `t` (0 to 1), its two control points at `a`
   * and `b`.
   *
   * @param {number} a
   * @param {number} b
   * @param {number} t
   * @returns {number}
   */
  const curve = (a, b, t) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x) => {
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i++) {
      const v = curve(x1, x2, t);
      if (Math.abs(v - x) < 1e-4) break;
      if (v < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return curve(y1, y2, t);
  };
};
const MOTION = {
  open: { duration: 340, ease: cubicBezier(0.2, 0.8, 0.2, 1) }, // .tab.entering
  close: { duration: 260, ease: cubicBezier(0.4, 0, 0.2, 1) }, // .tab.leaving-*
  select: { duration: 300, ease: cubicBezier(0.3, 0.8, 0.2, 1) }, // clicking another tab
};
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

/** @type {HTMLElement|null} */
let highlightTab = null; // the tab element the highlight is on (or heading to)
/** @type {{ left: number, width: number }|null} */
let shown = null; // { left, width } as currently drawn
let drawnAs = ''; // what the highlight's styles were last set from (drawHighlight)
/** @type {{ from: { left: number, width: number }, start: number, duration: number, ease: (x: number) => number }|null} */
let slide = null; // { from, start, duration, ease } while moving to a new tab
let looping = false;

/**
 * The selected tab's element (null if no entry is selected, as before the first
 * render).
 *
 * @returns {HTMLElement|null}
 */
const focusedTabEl = () => [...tabEls.values()].find((e) => e.classList.contains('focused')) ?? null;

/**
 * Where `el` is along the strip: its left edge, from the strip's, and its
 * width.
 *
 * @param {Element} el
 * @returns {{ left: number, width: number }} px
 */
function rectOf(el) {
  const s = strip.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return { left: r.left - s.left, width: r.width };
}

/**
 * The highlight drawn at `left`, `width` wide: cut at the row's end where its
 * tab is scrolled partly out of sight, hidden where it's wholly out. The
 * loading outline is traced again to match. Everything's measured before
 * anything's set, and nothing's set that's already so: this runs on every frame
 * of a tab's drag, where measuring after setting lays the strip out again.
 *
 * @param {number} left px from the strip's left edge
 * @param {number} width px
 */
function drawHighlight(left, width) {
  shown = { left, width };
  // (Only where the row shows its tabs, with more than fit: a tab scrolled
  // partly out of sight cut at the row's end, its feet with it; one wholly
  // out, none.)
  const s = strip.getBoundingClientRect();
  const row = tabsEl.getBoundingClientRect();
  const cutLeft = Math.max(0, row.left - s.left - left);
  const cutRight = Math.max(0, left + width - (row.right - s.left));
  const feet = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--radius')) || 0;
  const visibility = cutLeft >= width || cutRight >= width ? 'hidden' : '';
  const clipPath =
    cutLeft || cutRight ? `inset(0 ${cutRight ? cutRight : -feet}px 0 ${cutLeft ? cutLeft : -feet}px)` : '';
  const as = `${left} ${width} ${visibility} ${clipPath}`;
  if (as !== drawnAs) {
    drawnAs = as;
    Object.assign(highlight.style, { left: `${left}px`, width: `${width}px`, visibility, clipPath });
  }
  traceCardRing(); // the loading outline goes over the selected tab, so it moves with it
}

// ---- Loading rings ----------------------------------------------------------

// A loading ring (a single tab's, a pane's) is drawn in four narrow strips
// along its outline's edges: top, bottom, left, right. Each is an SVG as
// large as its strip only, with the whole outline in it, clipped to the
// strip. Drawn as one SVG the size of the window, it was painted and sent
// to the graphics card whole at every step of the animation, and the glow
// (a drop-shadow filter then) took several more pictures that size: a few
// hundred MB of video memory on a large screen, never given back. The glow
// is two wider, fainter strokes under the streaks instead (shell.css).
const RING_REACH = 6; // px a strip reaches each side of the outline: half the widest glow, and a little
const RING_STRIPS = `
  <svg class="ring-strip">
    <path class="ring-track" pathLength="100"/>
    <path class="ring-glow wide" pathLength="100"/>
    <path class="ring-glow" pathLength="100"/>
    <path class="ring-flow" pathLength="100"/>
  </svg>`.repeat(4);

const ringDrawn = new WeakMap(); // ring → what its strips were last drawn from

/**
 * A loading ring's outline put in its four strips (RING_STRIPS, kept from
 * one outline to the next, so their streaks stay in step): the top one
 * down to where only the outline's two sides go on, the bottom one up to
 * there, and one along each side between them. They meet on whole pixels
 * of the screen, so the streaks cross from one to the next unbroken. Nothing's
 * touched if it's drawn so already.
 *
 * @param {HTMLElement} ring what holds the strips
 * @param {string|null} d the outline's path, in the ring's own coordinates;
 *   null: nothing to go round, nothing drawn
 * @param {{ left: number, top: number, right: number, bottom: number }} [box]
 *   the outline's bounds
 * @param {number} [head] px from its top down to where its sides are straight
 *   (past its top corners, a tab over it, a corner cut from it)
 * @param {number} [foot] px from its bottom up to there
 * @param {string|null} [transform] put on the path (a right-to-left window's
 *   mirroring)
 */
function drawRing(ring, d, box = null, head = 0, foot = 0, transform = null) {
  const as = d && JSON.stringify([d, box, head, foot, transform, devicePixelRatio]);
  if (ringDrawn.get(ring) === as) return;
  ringDrawn.set(ring, as);
  if (!d) {
    for (const p of ring.querySelectorAll('path')) p.removeAttribute('d');
    return;
  }
  /**
   * `v` px, moved to the nearest whole pixel of the screen.
   *
   * @param {number} v
   * @returns {number}
   */
  const snap = (v) => Math.round(v * devicePixelRatio) / devicePixelRatio;
  const [x0, x3] = [snap(box.left - RING_REACH), snap(box.right + RING_REACH)];
  const [x1, x2] = [snap(box.left + RING_REACH), snap(box.right - RING_REACH)];
  const [y0, y3] = [snap(box.top - RING_REACH), snap(box.bottom + RING_REACH)];
  const y1 = Math.min(snap(box.top + head), y3);
  const y2 = Math.max(snap(box.bottom - foot), y1);
  const rects = [
    [x0, y0, x3 - x0, y1 - y0],
    [x0, y2, x3 - x0, y3 - y2],
    [x0, y1, x1 - x0, y2 - y1],
    [x2, y1, x3 - x2, y2 - y1],
  ];
  /** @type {NodeListOf<SVGElement>} */ (ring.querySelectorAll('.ring-strip')).forEach((svg, i) => {
    const [x, y] = rects[i];
    const [width, height] = [Math.max(0, rects[i][2]), Math.max(0, rects[i][3])];
    svg.setAttribute('viewBox', `${x} ${y} ${width} ${height}`);
    svg.style.left = `${x}px`;
    svg.style.top = `${y}px`;
    svg.style.width = `${width}px`;
    svg.style.height = `${height}px`;
    for (const p of svg.children) {
      p.setAttribute('d', d);
      if (transform) p.setAttribute('transform', transform);
      else p.removeAttribute('transform');
    }
  });
}

// ---- Loading outline for a single tab -------------------------------------

// Traces the outline of the selected tab, toolbar and page as one shape for
// the loading animation (#card-ring in shell.css): over the tab's rounded
// top, in through its curved feet, round the toolbar and page, and back.
// The path runs 1px outside the shape, since the page would cover anything
// on or inside its edge.

const cardRing = $('card-ring');
cardRing.innerHTML = RING_STRIPS;
const toolbarEl = $('toolbar');
const OUTSIDE = 1; // px between the shape and the centre of the 2px line

/**
 * The loading ring's path around the page and its tab, joined as one shape
 * (the tab's corners, then the page's), sized to where they are now. Not while
 * a tab's dragged here: it's hidden then (shell.css), and traced again after.
 */
function traceCardRing() {
  if (!state || state.split || !document.body.classList.contains('page-loading')) return;
  if (document.documentElement.classList.contains('tab-moving')) return;
  // (The selected tab scrolled out of sight: no shape to go round.)
  if (highlight.style.visibility === 'hidden') {
    drawRing(cardRing, null);
    return;
  }
  const r = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--radius'));
  const o = OUTSIDE;
  const tab = highlight.getBoundingClientRect();
  const card = panesEl.getBoundingClientRect();
  // (Drawn as if from the left; in a right-to-left window, where the first
  // tab is flush with the right edge, drawn mirrored and turned round.)
  const mirror = document.dir === 'rtl';
  const hx = mirror ? card.left + card.right - tab.right : tab.left;
  const hw = tab.width;
  const ht = tab.top;
  const T = toolbarEl.getBoundingClientRect().top; // where the tab meets the toolbar
  const L = card.left;
  const R = card.right;
  const B = card.bottom;
  const convex = r + o; // rounded corners, seen from outside, grow by o
  /**
   * A quarter turn of `radius` to (`x`, `y`), for the path: clockwise if
   * `sweep` is 1, the other way if 0.
   *
   * @param {number} radius
   * @param {number} sweep
   * @param {number} x
   * @param {number} y
   * @returns {string}
   */
  const arc = (radius, sweep, x, y) => `A ${radius} ${radius} 0 0 ${sweep} ${x} ${y}`;

  const d = [
    `M ${hx + r} ${ht - o}`,
    `H ${hx + hw - r}`,
    arc(convex, 1, hx + hw + o, ht + r), // tab's top-right corner
    `V ${T - r}`,
    arc(r - o, 0, hx + hw + r, T - o), // right foot, curving out onto the toolbar
    `H ${R - r}`,
    arc(convex, 1, R + o, T + r), // toolbar's top-right corner
    `V ${B - r}`,
    arc(convex, 1, R - r, B + o),
    `H ${L + r}`,
    arc(convex, 1, L - o, B - r),
  ];
  const gap = hx - L; // from the card's left edge to the tab
  if (gap < 1) {
    // The first tab is flush with the card's left edge: straight up.
    d.push(`V ${ht + r}`);
  } else {
    // The toolbar's top-left corner, then the left foot. Both get smaller if
    // the tab is close to the edge (while it slides away from the first tab).
    const rr = Math.min(r, gap / 2);
    d.push(`V ${T + rr}`, arc(rr + o, 1, L + rr, T - o), `H ${hx - rr}`);
    d.push(rr > o ? arc(rr - o, 0, hx - o, T - rr) : `L ${hx - o} ${T - o}`);
    d.push(`V ${ht + r}`);
  }
  d.push(arc(convex, 1, hx + r, ht - o), 'Z'); // tab's top-left corner
  // (Its sides are straight from under the toolbar's top corners to over
  // the page's bottom ones.)
  drawRing(
    cardRing,
    d.join(' '),
    { left: L - o, top: ht - o, right: R + o, bottom: B + o },
    T + r - (ht - o),
    convex,
    mirror ? `matrix(-1 0 0 1 ${L + R} 0)` : null,
  );
}
addEventListener('resize', traceCardRing);

/**
 * Called after every render: start a slide if the selection moved, then keep
 * the highlight on its tab for as long as anything in the strip is moving.
 */
function followHighlight() {
  const el = focusedTabEl();
  if (!el) return;
  highlight.classList.toggle('first', el.classList.contains('first'));
  if (!shown) {
    const r = rectOf(el); // first render: appear in place
    drawHighlight(r.left, r.width);
  } else if (el !== highlightTab && !reduceMotion.matches) {
    const kind = el.classList.contains('entering') ? 'open' : tabsEl.querySelector('.leaving') ? 'close' : 'select';
    slide = { from: shown, start: performance.now(), ...MOTION[kind] };
  }
  // (With more tabs than fit, a newly selected one brought into view; one
  // still growing in, again once it's full width.)
  if (el !== highlightTab) {
    revealTab(el);
    if (el.classList.contains('entering')) el.addEventListener('animationend', () => revealTab(el), { once: true });
  }
  highlightTab = el;
  updateFades();
  startHighlightLoop();
}

/**
 * The highlight set to follow its tab frame by frame (stepHighlight), unless it
 * already is: whenever something in the strip starts moving.
 */
function startHighlightLoop() {
  if (looping) return;
  looping = true;
  requestAnimationFrame(stepHighlight);
}

/**
 * One frame of the highlight following the selected tab as it moves (a tab
 * dragged, the strip reflowing), until it's where the tab is.
 *
 * @param {number} now the frame's time (requestAnimationFrame's), ms
 */
function stepHighlight(now) {
  const el = highlightTab;
  if (!el?.isConnected) {
    looping = false;
    return;
  }
  const target = rectOf(el);
  if (slide) {
    const p = Math.min(1, (now - slide.start) / slide.duration);
    const e = slide.ease(p);
    drawHighlight(
      slide.from.left + (target.left - slide.from.left) * e,
      slide.from.width + (target.width - slide.from.width) * e,
    );
    if (p === 1) slide = null;
  } else {
    drawHighlight(target.left, target.width);
  }
  // Keep going while sliding, or while tabs are opening, closing, landing,
  // folding into their group's label or making room for a dragged tab
  // around it.
  if (slide || tabsEl.querySelector('.entering, .leaving, .landing, .sliding, .folding, .tab-slot'))
    requestAnimationFrame(stepHighlight);
  else looping = false;
}

new ResizeObserver(startHighlightLoop).observe(tabsEl);

// ---- More tabs than fit ------------------------------------------------------

// With more tabs than fit at their narrowest, the row scrolls sideways
// (shell.css), as a pane's bar can (pane.js): the mouse wheel scrolls it,
// the selected tab's brought into view (revealTab), a dragged tab near an end
// scrolls it (edgeScroll), its ends fade while there are tabs beyond them
// (updateFades), all tab-scroll.js's; and the highlight follows and stops at
// the row's ends (drawHighlight).

const {
  reveal: revealTab,
  fades: updateFades,
  edge: edgeScroll,
} = TabScroll.setup({ list: tabsEl, onScroll: startHighlightLoop });
new ResizeObserver(updateFades).observe(tabsEl);

$('new-tab').addEventListener('click', () => shell.newTopTab());

// ---- Window buttons -----------------------------------------------------------

$('win-minimize').addEventListener('click', () => shell.windowControl('minimize'));
$('win-maximize').addEventListener('click', () => shell.windowControl('maximize'));
$('win-close').addEventListener('click', () => shell.windowControl('close'));

// While a right-click menu is open the title bar stops being one (shell.css).
shell.onMenuOpen((open) => document.body.classList.toggle('menu-open', open));

/**
 * The maximize button's hint and label: Restore while the window's `maximized`,
 * Maximize otherwise.
 *
 * @param {boolean} maximized
 */
function labelMaximize(maximized) {
  const label = t(maximized ? 'shell-restore' : 'shell-maximize');
  $('win-maximize').dataset.tip = label;
  $('win-maximize').setAttribute('aria-label', label);
}
labelMaximize(false);

shell.onWindowState(({ maximized, active, fullscreen }) => {
  document.body.classList.toggle('maximized', maximized);
  document.body.classList.toggle('fullscreen', Boolean(fullscreen));
  document.body.classList.toggle('inactive', !active);
  labelMaximize(maximized);
});

// ---- Dragging tabs -----------------------------------------------------------

// Entries can be dragged to another place in the strip, into a pane's row of
// tabs (pane.js), into another window, or out of every window to tear them
// off into a new one. How it looks is in tab-drag.js.

/**
 * What's dragged, once a drag of entry `id` starts.
 *
 * @param {string} id
 * @param {HTMLElement} el its element
 * @returns {TabDescription|null} for TabDrag.press; its payload: { groupId,
 *   tabId }, or { groupId, split: true } for a split; null: no drag (the entry's
 *   gone, or it's the lone tab, moving the window instead)
 */
function describeDrag(id, el) {
  const group = state.groups.find((g) => g.id === id);
  if (!group) return null;
  previews.hideNow({ instant: true });
  // A lone tab moves the window instead (see updateHandle), unless the system's
  // to carry it into another.
  if (el.classList.contains('handle') && !shell.carriesLoneTab()) {
    shell.moveWindow();
    return null;
  }
  const root = getComputedStyle(document.documentElement);
  return {
    payload: group.split ? { groupId: id, split: true } : { groupId: id, tabId: group.tabId },
    ghost: {
      title: el.querySelector('.title').textContent,
      favicon:
        el.classList.contains('has-icon') && !group.loading
          ? /** @type {HTMLImageElement} */ (el.querySelector('.favicon')).src
          : null,
      map: group.split?.map ?? null,
      height: parseFloat(root.getPropertyValue('--tab-height')),
      radius: parseFloat(root.getPropertyValue('--radius')),
    },
  };
}

// A tab dragged here can be held on a split's entry (its middle; near its
// edges, a space opens beside it as usual): after a moment that split opens,
// the browser keeping the drag going, so the tab can be dropped into any of
// its panes. Let go on the entry, and it goes into that split's focused
// pane. Not a whole split being dragged: that only goes in the strip.
const SPRING_DELAY = 600; // ms held on a split's entry before it opens
const HOLD_EDGE = 0.2; // of an entry's width, at either side, that opens a space instead
/** @type {number|null} */
let springTimer = null;

TabDrag.setup({
  api: shell,
  zone: strip, // the #tabstrip, from the highlight code above; dragged anywhere else in the window, a tab goes at the end
  list: tabsEl,
  /**
   * (In front of a tab group's label: in front of its first entry, outside it.)
   *
   * @param {HTMLElement|null} before the tab or tab group label it's let go in
   *   front of; null: at the end
   * @param {string|null} tabGroup the tab group it goes into, if any
   * @returns {DropAnswer} the drop, for the browser (kind 'strip')
   */
  target: (before, tabGroup) => ({
    kind: 'strip',
    beforeGroupId: (before?.dataset.labelOf ? before.dataset.first : before?.dataset.id) ?? null,
    tabGroup,
  }),
  /**
   * A tab let go among a group's tabs goes into it; just after its last,
   * into it while the pointer's still over that tab; in front of its
   * label, not. (Not a pinned one, nor a whole group.)
   *
   * @param {HTMLElement|null} before what it's let go in front of; null: at the
   *   end
   * @param {HTMLElement|null} previous what it's let go after
   * @param {number} x the pointer, in the page, px
   * @param {Partial<DragInfo>} info about what's dragged
   * @returns {string|null} the tab group's id; null: into none
   */
  groupAt(before, previous, x, info) {
    if (info?.pinned || info?.tabGroup) return null;
    if (before?.dataset.tabGroup) return before.dataset.tabGroup;
    if (before?.dataset.labelOf || !previous?.dataset.tabGroup) return null;
    const r = previous.getBoundingClientRect();
    return (document.dir === 'rtl' ? x > r.left : x < r.right) ? previous.dataset.tabGroup : null;
  },
  /**
   * Tab group `id`'s colour, for the space opened for a tab going into it (''
   * if there's no such group).
   *
   * @param {string} id
   * @returns {string}
   */
  groupColor: (id) => state.tabGroups?.find((g) => g.id === id)?.color ?? '',
  /**
   * A whole group dragged goes in front of another group, never into it.
   *
   * @param {HTMLElement|null} before the tab or label the pointer puts it in
   *   front of
   * @param {Partial<DragInfo>} info about what's dragged
   * @returns {HTMLElement|null} what it really goes in front of: that group's
   *   label, for a whole group over one of another's tabs
   */
  beforeFor: (before, info) =>
    info?.tabGroup && before?.dataset.tabGroup ? (tabGroupEls.get(before.dataset.tabGroup) ?? before) : before,
  onChange: startHighlightLoop, // the selected tab may be sliding along
  onOver: edgeScroll,
  onMoving: traceCardRing, // left as it was for the drag
  sections: true, // pinned tabs first
  hold: {
    /**
     * The split's entry a dragged tab is held on with the pointer at `x`: one
     * not showing now, over its middle (not the fifth of its width at either
     * side, where a space opens instead). Null over none, and for a whole split
     * or tab group dragged.
     *
     * @param {number} x the pointer, in the page, px
     * @param {Partial<DragInfo>} info about what's dragged
     * @param {(el: Element) => DOMRect} naturalRect where an entry would be
     *   without the space open for the tab
     * @returns {HTMLElement|null}
     */
    at(x, info, naturalRect) {
      if (info?.split || info?.tabGroup) return null;
      for (const el of /** @type {NodeListOf<HTMLElement>} */ (
        tabsEl.querySelectorAll('.tab[data-id]:not(.leaving)')
      )) {
        const group = state.groups.find((g) => g.id === el.dataset.id);
        if (!group?.split || group.active) continue;
        const r = naturalRect(el);
        if (x >= r.left + r.width * HOLD_EDGE && x < r.right - r.width * HOLD_EDGE) return el;
      }
      return null;
    },
    /**
     * Letting go on split entry `el`, for the browser: the tab goes into that
     * split.
     *
     * @param {HTMLElement} el
     * @returns {DropAnswer} kind 'split'
     */
    target: (el) => ({ kind: 'split', groupId: el.dataset.id }),
    /**
     * The entry a dragged tab's held on changed: held on `el` for
     * `SPRING_DELAY` ms, its split opens; the wait's called off when it moves
     * on.
     *
     * @param {HTMLElement|null} el null: held on none now
     */
    onChange(el) {
      clearTimeout(springTimer);
      if (el) springTimer = setTimeout(() => shell.springTo(el.dataset.id), SPRING_DELAY);
    },
  },
});

// With a single entry in the strip, that tab is the window's handle:
// dragging it moves the window like dragging the title bar would (Snap and
// all: Windows does the moving, from the press, once it's gone far enough to
// be a drag), double-clicking it maximizes or restores the window, and the
// main process watches the move to put the tab into another window if it's
// let go over one. (On Linux, with another window open, it's dragged as any
// other tab is: carriesLoneTab, window/moving.mjs.) It stays an ordinary part
// of the strip, not of the title bar, so it sees the pointer like any other
// tab: its preview card, a middle click closing it (and the window), its
// menu. The main process needs its width to know a move started on it.
let handleWidth = -1;

/**
 * The window's only entry marked as its handle (class `handle`), or none marked
 * when there are more (or workspaces); the browser's told the handle's width
 * when it changes (0: no handle).
 */
function updateHandle() {
  // (The window's only entry, as the main process sees it (moveFromHandle):
  // not a workspace's only one, with others in the window.)
  const lone = state.groups.length === 1 && !state.workspace;
  for (const el of tabEls.values()) el.classList.toggle('handle', lone);
  const width = lone ? Math.round(tabEls.get(state.groups[0].id)?.offsetWidth ?? 0) : 0;
  if (width !== handleWidth) shell.setHandle((handleWidth = width));
}
new ResizeObserver(() => state && updateHandle()).observe(tabsEl);

/**
 * The strip entry a dragged tab or split becomes here.
 *
 * @param {DragPayload} payload what was dragged: { groupId, tabId }, or {
 *   groupId, split } or { groupId, tabGroupId }
 * @returns {string|null} its id; null if the tab isn't an entry of its own here
 */
function droppedEntryId(payload) {
  if (payload.split || payload.tabGroupId) return payload.groupId;
  return state.groups.find((g) => g.tabId === payload.tabId)?.id ?? null;
}

// ---- The strip from the keyboard ----------------------------------------------

/**
 * The strip is one stop in the Tab order (the tabs pattern): its selected
 * tab, or the tab or group label last moved to. The arrow keys, Home and End
 * go along it; Enter or Space shows a tab, or folds or unfolds a group;
 * Delete closes a tab; the menu key or Shift+F10 opens its menu (its
 * contextmenu, at it). A folded group's tabs aren't stops.
 *
 * @returns {HTMLElement[]} the tabs and group labels the keyboard can go to,
 *   in order
 */
const stripStops = () =>
  /** @type {HTMLElement[]} */ ([...tabsEl.children]).filter(
    (c) =>
      ((c.classList.contains('tab') && c.dataset.id) || c.classList.contains('tab-group-label')) &&
      !c.classList.contains('leaving') &&
      !c.classList.contains('folded'),
  );

/**
 * The strip's one stop in the Tab order set: `to`, or else the stop the
 * keyboard's on, the selected tab, or the first. Every other tab and label is
 * out of the Tab order.
 *
 * @param {HTMLElement|null} [to=null] the tab or label the keyboard's moving to
 * @returns {HTMLElement|undefined} the stop; undefined if the strip has none
 */
function roveStrip(to = null) {
  const stops = stripStops();
  const inside = /** @type {HTMLElement|null} */ (
    document.activeElement?.closest?.('#tabs .tab, #tabs .tab-group-label')
  );
  const stop =
    to ?? (stops.includes(inside) ? inside : (stops.find((c) => c.classList.contains('focused')) ?? stops[0]));
  for (const c of /** @type {NodeListOf<HTMLElement>} */ (tabsEl.querySelectorAll('.tab, .tab-group-label'))) {
    const index = c === stop ? 0 : -1;
    if (c.tabIndex !== index) c.tabIndex = index;
  }
  return stop;
}

tabsEl.addEventListener('keydown', (e) => {
  const el = /** @type {HTMLElement} */ (e.target);
  if (!el.matches?.('.tab, .tab-group-label') || e.altKey || e.ctrlKey || e.metaKey) return;
  const stops = stripStops();
  const i = stops.indexOf(el);
  const rtl = document.dir === 'rtl';
  const label = el.dataset.labelOf;
  /** @type {HTMLElement|null|undefined} */
  let to = null;
  switch (e.key) {
    case 'ArrowLeft':
      to = stops[i + (rtl ? 1 : -1)];
      break;
    case 'ArrowRight':
      to = stops[i + (rtl ? -1 : 1)];
      break;
    case 'Home':
      to = stops[0];
      break;
    case 'End':
      to = stops.at(-1);
      break;
    case 'Enter':
    case ' ':
      e.preventDefault();
      if (label) shell.toggleTabGroup(label);
      else shell.activateGroup(el.dataset.id);
      return;
    case 'Delete':
      if (label || state?.popup) return; // (a pop-up's tab closes only with its window)
      e.preventDefault();
      // (The keyboard on to the next, as the tab goes.)
      to = stops[i + 1] ?? stops[i - 1];
      shell.closeGroup(el.dataset.id);
      break;
    default:
      return;
  }
  e.preventDefault();
  if (!to) return;
  roveStrip(to);
  to.focus();
  revealTab(to);
});

// ---- Tab previews -----------------------------------------------------------

// Resting on a tab shows its preview card (ui/tab-previews.js).
const previews = TabPreviews.setup(shell);

// ---- Toolbar --------------------------------------------------------------

/**
 * The toolbar from the state: back, forward, reload, and the address bar
 * (what was typed kept for its tab: drafts).
 */
function renderToolbar() {
  addressBar.renderEngine();
  // In a split the toolbar is on its way under the pages (or already hidden
  // there): leave it showing the tab it belonged to rather than flicking to
  // the split's address as it goes.
  if (state.split) return;
  const nav = state.nav;
  $('back').disabled = !nav?.canGoBack;
  $('forward').disabled = !nav?.canGoForward;
  $('reload').classList.toggle('loading', Boolean(nav?.loading));
  $('reload').dataset.tip = t(nav?.loading ? 'shell-stop-tip' : 'shell-reload-tip');
  $('reload').setAttribute('aria-label', $('reload').dataset.tip); // (Stop, while it loads)
  // What was typed and left there is for the tab and page it was typed on:
  // another tab being shown puts it away for when that tab comes back, and
  // the page moving on drops it.
  const now = editKey();
  if (addressBar.editing && addressBar.editedFor && addressBar.editedFor.group !== now.group) {
    if (address.value) drafts.set(addressBar.editedFor.group, { url: addressBar.editedFor.url, text: address.value });
    addressBar.editing = false;
    shell.suggest(''); // (its suggestions were for that tab)
  } else if (addressBar.editing && !address.matches(':focus') && addressBar.editedFor?.url !== now.url) {
    addressBar.editing = false;
  }
  // (Those for entries gone from the window go: known only while the strip
  // shows them all, with no other workspaces, whose entries keep theirs.)
  if (!state.workspace)
    for (const group of drafts.keys()) if (!state.groups?.some((g) => g.id === group)) drafts.delete(group);
  const draft = !addressBar.editing && drafts.get(now.group);
  drafts.delete(now.group);
  if (draft && draft.url === now.url) {
    addressBar.editing = true;
    addressBar.editedFor = now;
    addressBar.typed = draft.text;
    address.value = draft.text;
  }
  if (!addressBar.editing) address.value = nav?.url ?? '';
  addressBar.renderSite();
}

// The tab shown and its page: what's typed in the address bar belongs to them.
/** @type {Map<string, { url: string, text: string }>} */
const drafts = new Map(); // what was typed for tabs not shown now: group id → { url, text }
/**
 * The tab shown and its page's address: what's typed in the address bar belongs
 * to them, and is kept or dropped as they change (renderToolbar).
 *
 * @returns {{ group: string, url: string }} the entry's id and the address; ''
 *   where there's none
 */
function editKey() {
  return { group: state?.groups?.find((g) => g.active)?.id ?? '', url: state?.nav?.url ?? '' };
}

$('back').addEventListener('click', () => shell.command('back'));
$('forward').addEventListener('click', () => shell.command('forward'));
// (Shift or Ctrl+click: past what's cached.)
$('reload').addEventListener('click', (e) =>
  shell.command(state?.nav?.loading ? 'stop' : e.shiftKey || e.ctrlKey ? 'hard-reload' : 'reload'),
);
$('reload').dataset.tip = t('shell-reload-tip');
$('reload').setAttribute('aria-label', $('reload').dataset.tip);
// The split button: a click splits side by side, and resting on it opens the
// snap layouts picker beneath it. (The toolbar is folded away in a split, so
// this only happens for a tab that isn't split; panes in a split have their
// own two split buttons.)
const SNAP_HOVER_DELAY = 450; // ms
const splitButton = $('split');
/** @type {number|null} */
let snapTimer = null;
splitButton.addEventListener('click', () => shell.command('split-right'));
splitButton.addEventListener('mouseenter', () => {
  clearTimeout(snapTimer);
  snapTimer = setTimeout(() => openSnapPicker(false), SNAP_HOVER_DELAY);
});
splitButton.addEventListener('mouseleave', () => clearTimeout(snapTimer));
splitButton.addEventListener('mousedown', () => clearTimeout(snapTimer));
shell.onOpenSnap(() => openSnapPicker(true));

/**
 * `keyboard`: opened by its command, so it takes the keyboard.
 *
 * @param {boolean} keyboard
 */
function openSnapPicker(keyboard) {
  if (state?.split) return;
  const r = splitButton.getBoundingClientRect();
  shell.openSnapPicker([
    { command: 'split-right', rect: { x: r.left, y: r.top, width: r.width, height: r.height }, keyboard },
  ]);
}
// The sidebar's button: its icons out beside the page, or all of it away;
// pressed while they're out. And the pointer resting a moment at the
// window's side it's at (Settings > Sidebar), below the tab strip: its icons
// peek out over the page, going once the pointer leaves (window/sidebar/).
const sidebarButton = $('sidebar');
sidebarButton.addEventListener('click', () => shell.toggleSidebar());
/**
 * The sidebar's button from the state: pressed while the sidebar's out, and at
 * the toolbar's end on the side the sidebar's at, its icon showing which.
 * Gone while there's no sidebar (turned off in Settings).
 */
function renderSidebarButton() {
  sidebarButton.hidden = !state.sidebar;
  const open = Boolean(state.sidebar?.shown);
  sidebarButton.classList.toggle('on', open);
  sidebarButton.setAttribute('aria-pressed', String(open));
  // At the toolbar's end on the side the sidebar's at, its icon showing which
  // (the left end first in the toolbar, or last in a right-to-left one).
  const left = state.sidebar?.side === 'left';
  const first = left !== (document.dir === 'rtl');
  const toolbar = sidebarButton.parentElement;
  if (first && toolbar.firstElementChild !== sidebarButton) toolbar.prepend(sidebarButton);
  else if (!first && toolbar.lastElementChild !== sidebarButton) toolbar.append(sidebarButton);
  sidebarButton.classList.toggle('left', left);
}
const SIDEBAR_EDGE = 8; // px of the window's side (its gutter); keep in sync with --gutter
const SIDEBAR_PEEK_AFTER = 250; // ms resting there
/** @type {number|null} */
let sidebarPeek = null;
/**
 * The wait for the sidebar's icons to peek out called off: the pointer's no
 * longer resting at the window's side.
 */
function stopSidebarPeek() {
  clearTimeout(sidebarPeek);
  sidebarPeek = null;
}
document.addEventListener('mousemove', (e) => {
  const sidebar = state?.sidebar;
  const stripHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--strip-height')) || 48;
  const atEdge =
    sidebar?.peek &&
    !sidebar.out &&
    e.buttons === 0 &&
    e.clientY > stripHeight &&
    (sidebar.side === 'left' ? e.clientX < SIDEBAR_EDGE : e.clientX >= innerWidth - SIDEBAR_EDGE);
  if (!atEdge) return stopSidebarPeek();
  sidebarPeek ??= setTimeout(() => {
    sidebarPeek = null;
    shell.peekSidebar();
  }, SIDEBAR_PEEK_AFTER);
  return undefined;
});
document.addEventListener('mouseout', (e) => !e.relatedTarget && stopSidebarPeek());

// The menu button: the command palette, opened under it as a menu.
$('palette').addEventListener('click', (e) => {
  const r = /** @type {Element} */ (e.currentTarget).getBoundingClientRect();
  shell.openMenu({ x: r.left, y: r.top, width: r.width, height: r.height });
});

// The address bar (ui/address-bar.js). What's typed in it belongs to the tab
// shown and its page (editKey), and is put away for that tab while another's
// shown (drafts, renderToolbar).
const addressBar = AddressBar.setup(shell, {
  /**
   * The window's state now, for the address bar (null before the first's come).
   *
   * @returns {WindowViewState|null}
   */
  state: () => state,
  editKey,
  trail: 30,
  /**
   * (With nothing typed, back to the page, as in a pane's bar.)
   *
   * @param {boolean} wasEditing something had been typed: the address is
   *   selected instead
   * @returns {*} nothing of use
   */
  onEscape: (wasEditing) => {
    if (!wasEditing) return shell.focusPage();
    address.select();
    addressBar.renderSite();
  },
});

// ---- Panes ----------------------------------------------------------------

/**
 * `el` put where `rect` is, a box in the window, measured from `origin`'s top
 * left corner.
 *
 * @param {HTMLElement} el
 * @param {{ x: number, y: number, width: number, height: number }} rect
 * @param {DOMRect} origin the box of what `el` is placed in (#panes)
 */
function place(el, rect, origin) {
  el.style.left = `${rect.x - origin.left}px`;
  el.style.top = `${rect.y - origin.top}px`;
  el.style.width = `${rect.width}px`;
  el.style.height = `${rect.height}px`;
}

// While a pane slides into a split, fading in, or one's uncovered as
// another goes, or one slides out, fading out (the browser moves their
// pages), what shows of each and how opaque it is: its outline goes round
// that, rather than where it's going, and fades with it. One leaving is in
// the list (`leaving`) but no longer in the state's panes.
/** @type {MovingPane[]|null} */
let moving = null;
/**
 * What shows of pane `id` and how opaque it is, while it slides in or out or is
 * uncovered (its entry in `moving`), if it's moving.
 *
 * @param {string} id
 * @returns {MovingPane|undefined} undefined if it's still
 */
const movingPane = (id) => moving?.find((m) => m.id === id);
/**
 * Where `pane`'s outline goes: round what shows of it while it's moving,
 * otherwise where the state says it is.
 *
 * @param {DrawnFrame} pane one of the state's panes, or one leaving
 * @returns {{ x: number, y: number, width: number, height: number }} in the
 *   window
 */
const paneRect = (pane) => movingPane(pane.id)?.rect ?? pane.rect;

/**
 * A split's pane frames (outlines and loading rings) and the dividers
 * between them, where the browser says the panes are.
 */
function renderPanes() {
  const origin = panesEl.getBoundingClientRect();
  panesEl.classList.toggle('split', state.split);
  showSlide(state);
  moving = state.moving ?? null;
  placeFrames();
  renderSplitSidebarButton();

  sync(
    dividerEls,
    state.dividers,
    (d) => d.splitId,
    (divider) => {
      const el = document.createElement('div');
      el.addEventListener('pointerdown', (e) => startResize(e, divider.splitId));
      el.addEventListener('dblclick', () => shell.setRatio(divider.splitId, 0.5));
      return el;
    },
    (el, divider) => {
      el.className = `divider ${divider.dir}${el.classList.contains('dragging') ? ' dragging' : ''}`;
      place(el, divider.rect, origin);
    },
  );
}

/**
 * Each pane's frame put round what shows of its page: where it is now (as it
 * slides, too), cut where the sidebar's over it, bent round the sidebar's
 * button at the split's corner, focused, loading or leaving, in its sandbox's
 * colour, and as opaque as its page. None outside a split.
 */
function placeFrames() {
  const origin = panesEl.getBoundingClientRect();
  const leaving = (moving ?? [])
    .filter((m) => m.leaving)
    .map(
      /** @returns {DrawnFrame} */ (m) => ({ id: m.id, rect: m.rect, focused: false, loading: false, leaving: true }),
    );
  /** @type {DrawnFrame[]} */
  const panes = state.split ? [...state.panes, ...leaving] : [];
  sync(
    frameEls,
    panes,
    (p) => p.id,
    (pane) => {
      const el = document.createElement('div');
      el.className = 'pane-frame';
      // While the pane's page loads, light flows around its border (shell.css).
      // (Bent round the sidebar's button, at the split's corner, its card
      // and outline are drawn: .pane-outline.)
      el.innerHTML = `
      <svg class="pane-outline" aria-hidden="true">
        <path class="card"/>
        <path class="edge"/>
      </svg>
      <div class="loading-ring" aria-hidden="true">${RING_STRIPS}</div>`;
      el.addEventListener('mousedown', () => shell.focusPane(pane.id));
      return el;
    },
    (el, pane) => {
      // (Cut where the sidebar's over it, round what shows of its page.)
      const whole = paneRect(pane);
      const rect = uncoveredPart(whole);
      el.hidden = !rect;
      if (!rect) return;
      place(el, rect, origin);
      const notch =
        !pane.leaving && state.notch?.paneId === pane.id && rect.x === whole.x && rect.width === whole.width
          ? state.notch
          : null;
      shapeFrame(el, rect, notch);
      el.classList.toggle('focused', pane.focused);
      el.classList.toggle('loading', pane.loading);
      el.classList.toggle('leaving', Boolean(pane.leaving));
      // A sandboxed pane's outline is in its sandbox's colour.
      el.classList.toggle('sandboxed', Boolean(pane.sandbox));
      if (pane.sandbox) el.style.setProperty('--sandbox', pane.sandbox);
      const opacity = movingPane(pane.id)?.opacity ?? 1;
      el.style.opacity = opacity < 1 ? String(Math.max(0, opacity)) : '';
    },
  );
}

// What of a pane's outline (`rect`, in the window) goes round what shows of
// its page, where the sidebar's over the pages (its panel out over them, or
// its icons peeking): from where the page's cut, its outline's width out;
// null if none of it shows.
const OUTLINE = 2; // px: FRAME in window/common.mjs
/**
 * What of a pane's outline (`rect`, in the window) goes round what shows of its
 * page, where the sidebar's over the pages: from where the page is cut, its
 * outline's width out. All of it while nothing's over them.
 *
 * @param {{ x: number, y: number, width: number, height: number }} rect
 * @returns {{ x: number, y: number, width: number, height: number }|null} null
 *   if none of it shows
 */
function uncoveredPart(rect) {
  const open = state.uncovered;
  if (!open) return rect;
  const left = Math.max(rect.x, open.x - OUTLINE);
  const right = Math.min(rect.x + rect.width, open.x + open.width + OUTLINE);
  return right - left > OUTLINE * 2 ? { ...rect, x: left, width: right - left } : null;
}

/**
 * A pane's outline (its frame's box, `rect`) traced for its loading ring;
 * and at the split's corner (`notch`: the sidebar's button there), its
 * card and outline drawn bending round the button, the corner cut away.
 *
 * @param {HTMLElement} el the pane's frame
 * @param {{ x: number, y: number, width: number, height: number }} rect
 * @param {SidebarNotch|null} notch the state's `notch`; null: no corner cut
 *   from this pane
 */
function shapeFrame(el, rect, notch) {
  const { width, height } = rect;
  el.classList.toggle('notched', Boolean(notch));
  el.style.clipPath = notch ? `path("${paneOutline(width, height, 0, pageRadius + 2, notch)}")` : '';
  if (notch) {
    el.querySelector('.pane-outline .card').setAttribute('d', paneOutline(width, height, 2, pageRadius, notch));
    el.querySelector('.pane-outline .edge').setAttribute('d', paneOutline(width, height, 1, pageRadius + 1, notch));
  }
  // (Its sides are straight from under its top corners, or the corner cut
  // from it, to over its bottom ones.)
  const radius = pageRadius + 1;
  drawRing(
    /** @type {HTMLElement} */ (el.querySelector('.loading-ring')),
    paneOutline(width, height, 1, radius, notch),
    { left: 1, top: 1, right: width - 1, bottom: height - 1 },
    (notch ? notch.size : 0) + radius,
    radius,
  );
}

/**
 * A pane's outline `inset` px in from its frame's box (`width` by
 * `height`), its corners rounded by `radius`, less the corner the sidebar's
 * button takes (`notch`: its side, how far it reaches, how its corner
 * bends), if it's at this pane: an SVG path.
 *
 * @param {number} width px
 * @param {number} height px
 * @param {number} inset px
 * @param {number} radius px
 * @param {SidebarNotch|null} notch null: all four corners
 * @returns {string} the path's `d`
 */
function paneOutline(width, height, inset, radius, notch) {
  const [L, T, R, B] = [inset, inset, width - inset, height - inset];
  if (!notch)
    return roundedOutline([
      [L, T, radius],
      [R, T, radius],
      [R, B, radius],
      [L, B, radius],
    ]);
  const reach = notch.size + inset;
  const bend = notch.bend + inset;
  return roundedOutline(
    notch.side === 'left'
      ? [
          [reach, T, radius],
          [R, T, radius],
          [R, B, radius],
          [L, B, radius],
          [L, reach, radius],
          [reach, reach, bend],
        ]
      : [
          [L, T, radius],
          [width - reach, T, radius],
          [width - reach, reach, bend],
          [R, reach, radius],
          [R, B, radius],
          [L, B, radius],
        ],
  );
}

/**
 * An outline through `points` ([x, y, radius] each, clockwise on the
 * screen, turning a right angle at each), its corners rounded: an SVG path.
 * (The same as window/common.mjs: roundedOutline.)
 *
 * @param {number[][]} points
 * @returns {string} the path's `d`
 */
function roundedOutline(points) {
  const n = points.length;
  /** @type {string[]} */
  const d = [];
  points.forEach(([x, y, radius], i) => {
    const [px, py] = points[(i + n - 1) % n];
    const [nx, ny] = points[(i + 1) % n];
    const r = Math.max(0, Math.min(radius, Math.hypot(x - px, y - py) / 2, Math.hypot(nx - x, ny - y) / 2));
    const [ix, iy, ox, oy] = [Math.sign(x - px), Math.sign(y - py), Math.sign(nx - x), Math.sign(ny - y)];
    d.push(`${i ? 'L' : 'M'} ${x - ix * r} ${y - iy * r}`);
    // (Clockwise round a corner that turns right; the other way round one that turns left.)
    if (r) d.push(`A ${r} ${r} 0 0 ${ix * oy - iy * ox > 0 ? 1 : 0} ${x + ox * r} ${y + oy * r}`);
  });
  return `${d.join(' ')} Z`;
}

// In a split, the toolbar's folded away, and the sidebar's button with it:
// with the sidebar put away, the same button is in the split's top corner
// on the sidebar's side, the pane there bending round it (with it out, the
// button's atop its icons: ui/sidebar.js). (window/sidebar/place.mjs: sidebarNotch.)
const splitSidebarButton = $('split-sidebar');
splitSidebarButton.addEventListener('click', () => shell.toggleSidebar());
/**
 * The sidebar's button in a split's top corner, from the state's `notch`: where
 * and as opaque as the browser says, pressed while the sidebar's out. Hidden
 * outside a split, and while there's no notch.
 */
function renderSplitSidebarButton() {
  const notch = state.split ? state.notch : null;
  splitSidebarButton.hidden = !notch;
  if (!notch) return;
  place(splitSidebarButton, notch.button, panesEl.getBoundingClientRect());
  splitSidebarButton.style.opacity = notch.opacity < 1 ? String(notch.opacity) : '';
  const open = Boolean(state.sidebar?.shown);
  splitSidebarButton.classList.toggle('on', open);
  splitSidebarButton.setAttribute('aria-pressed', String(open));
  splitSidebarButton.classList.toggle('left', notch.side === 'left');
}

// While the pages slide over the toolbar or off it, the browser moves them a
// step on each of this page's frames, so the slide keeps time with the
// screen. The outlines and dividers move with them (shell.css), and their
// corners round off with the pages'.
let sliding = false;
shell.onSlideFrames((on) => {
  if (on && !sliding) requestAnimationFrame(slideFrame);
  sliding = on;
});
/**
 * One frame of the pages' slide: the browser's asked for its next step, and
 * again on the next frame, for as long as the slide lasts.
 */
function slideFrame() {
  if (!sliding) return;
  shell.slideFrame();
  requestAnimationFrame(slideFrame);
}

let pageRadius = 8; // (the pages' corners, as they are now: RADIUS in window/common.mjs)
/**
 * How far the pages have slid over the toolbar and how round their corners are
 * now (`step`), for the outlines and dividers to move and round off with them.
 *
 * @param {{ slide: number, pageRadius: number }} step px: a step of the slide,
 *   or the state
 */
function showSlide(step) {
  pageRadius = step.pageRadius;
  panesEl.style.setProperty('--slide', `${step.slide}px`);
  panesEl.style.setProperty('--page-radius', `${step.pageRadius}px`);
}
shell.onSlide((step) => {
  showSlide(step);
  moving = step.moving ?? null;
  if (!state) return;
  state.notch = step.notch ?? null; // (bending in, once the panes are still)
  state.uncovered = step.uncovered ?? null; // (the sidebar's panel sliding over them, or away)
  placeFrames();
  renderSplitSidebarButton();
});

/**
 * Keyed reconcile: create missing elements, update all, drop stale ones.
 *
 * @template Item
 * @param {Map<string, HTMLElement>} cache the elements there are, by key; kept
 *   up to date
 * @param {Item[]} items what there should be one of each for
 * @param {(item: Item) => string} key
 * @param {(item: Item) => HTMLElement} create the new element; put in #panes
 *   here
 * @param {(el: HTMLElement, item: Item) => void} update
 */
function sync(cache, items, key, create, update) {
  const seen = new Set();
  for (const item of items) {
    const k = key(item);
    seen.add(k);
    let el = cache.get(k);
    if (!el) {
      el = create(item);
      cache.set(k, el);
      panesEl.appendChild(el);
    }
    update(el, item);
  }
  for (const [k, el] of cache) {
    if (!seen.has(k)) {
      el.remove();
      cache.delete(k);
    }
  }
}

/**
 * Dragging the divider of split `splitId`: the ratio follows the pointer,
 * sent to the browser a frame at a time.
 *
 * @param {PointerEvent} event the press on the divider
 * @param {string} splitId
 */
function startResize(event, splitId) {
  if (event.button !== 0) return;
  event.preventDefault();
  const el = /** @type {HTMLElement} */ (event.currentTarget);
  el.setPointerCapture(event.pointerId);
  el.classList.add('dragging');
  const dir = state.dividers.find((d) => d.splitId === splitId)?.dir;
  document.body.classList.add(`resizing-${dir}`);

  /** @type {number|null} */
  let pending = null;
  /**
   * The pointer moved, the divider held: the ratio it asks for is sent on the
   * next frame (the last asked for, if it moves again before then).
   *
   * @param {PointerEvent} e
   */
  const move = (e) => {
    const divider = state.dividers.find((d) => d.splitId === splitId);
    if (!divider) return;
    const s = divider.span;
    const gap = state.gap;
    // (The ratio is the first side's share: on the right, in a right-to-left
    // language, Layout.compute.)
    const across = document.dir === 'rtl' ? s.x + s.width - e.clientX : e.clientX - s.x;
    const ratio =
      divider.dir === 'row' ? (across - gap / 2) / (s.width - gap) : (e.clientY - s.y - gap / 2) / (s.height - gap);
    if (pending === null) {
      requestAnimationFrame(() => {
        shell.setRatio(splitId, pending);
        pending = null;
      });
    }
    pending = ratio;
  };
  /** The divider let go (or the press lost): it's followed no more. */
  const end = () => {
    el.classList.remove('dragging');
    document.body.classList.remove(`resizing-${dir}`);
    el.removeEventListener('pointermove', move);
    el.removeEventListener('pointerup', end);
    el.removeEventListener('pointercancel', end);
  };
  el.addEventListener('pointermove', move);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

// What screen readers are to say (a site's question, with how to answer it).
shell.onAnnounce((text) => {
  const region = document.getElementById('announce');
  region.textContent = '';
  setTimeout(() => (region.textContent = text), 50); // (said again even if it's the same)
});
