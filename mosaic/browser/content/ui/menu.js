// @ts-check
/**
 * @file
 * The right-click menus. A tab's (pin, sleep, volume, save split, close)
 * comes as its state (Shell.tabMenuModel); a page's or a text field's as a
 * list of items (window/menus.mjs), any of which can have a submenu
 * of its own (an extension's several items, under its name), opening beside
 * it as the pointer rests on it, or with the right arrow key. The main
 * process carries out whatever is chosen.
 */

/**
 * An item's button, with its submenu's entries kept on it, if it has one.
 *
 * @typedef {HTMLButtonElement & { submenu?: MenuEntry[] }} ItemButton
 */
/**
 * An entry's element, with what it was made from kept on it (as JSON).
 *
 * @typedef {HTMLElement & { entry?: string }} EntryElement
 */
/**
 * A submenu's box (or the menu over the others'), with the item it's from kept
 * on it.
 *
 * @typedef {HTMLDivElement & { opener?: HTMLElement|null }} Submenu
 */

const panel = document.getElementById('panel');
panel.dataset.depth = '0'; // (submenus beside it are 1, 2...)
const EDGE = 8; // px kept clear of the window's edges
/**
 * Whether it's laid out right to left (its language's way).
 *
 * @returns {boolean}
 */
const rtl = () => document.dir === 'rtl'; // laid out right to left (its language's way)
const SUBMENU_AFTER = 200; // ms the pointer rests on an item before its submenu opens (or another's closes)
const CHEVRON = '<path d="m6.25 4 4 4-4 4"/>';

/** @type {Record<string, string>} */
const ICONS = {
  pin: '<path d="M5.5 2h5l-.6 4.2L12 8.5H4l2.1-2.3z"/><path d="M8 8.5V14"/>',
  unpin: '<path d="M5.5 2h5l-.6 4.2L12 8.5H4l2.1-2.3z"/><path d="M8 8.5V14M2.5 2.5l11 11"/>',
  hibernate: '<path d="M8 1.5v13M2.4 4.75l11.2 6.5M2.4 11.25l11.2-6.5M6.4 2.9 8 4.4l1.6-1.5M6.4 13.1 8 11.6l1.6 1.5"/>',
  sleep: '<path d="M13 9.5A5.5 5.5 0 1 1 6.5 3a4.5 4.5 0 0 0 6.5 6.5z"/>',
  wake: '<circle cx="8" cy="8" r="3"/><path d="M8 1.5v1.5M8 13v1.5M1.5 8H3M13 8h1.5M3.4 3.4l1 1M11.6 11.6l1 1M3.4 12.6l1-1M11.6 4.4l1-1"/>',
  save: '<path d="M10 4.5H3a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 3 13.5h9a1.5 1.5 0 0 0 1.5-1.5V9"/><path d="M7.5 4.5v9M13 1.5v5M10.5 4h5"/>',
  close: '<path d="M4 4l8 8M12 4l-8 8"/>',
  pause: '<path d="M5.5 3.5v9M10.5 3.5v9"/>',
  resume: '<path d="M5 3.25v9.5L12.5 8z"/>',
  stop: '<rect x="4" y="4" width="8" height="8" rx="1.5"/>',
  // Pages and text fields
  back: '<path d="M13 8H3M7 4 3 8l4 4"/>',
  forward: '<path d="M3 8h10M9 4l4 4-4 4"/>',
  reload: '<path d="M13 8a5 5 0 1 1-1.46-3.54"/><path d="M13.25 2.25V5h-2.75"/>',
  print:
    '<path d="M4.5 5.5v-3h7v3"/><rect x="2" y="5.5" width="12" height="5.5" rx="1.5"/><path d="M4.5 9h7v4.5h-7z"/>',
  inspect: '<path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/>',
  'block-element': '<rect x="2" y="3" width="12" height="10" rx="1.75"/><path d="m5 10.5 6-5"/>',
  'new-tab': '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M8 5.75v4.5M5.75 8h4.5"/>',
  split: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M8 3v10"/>',
  'split-right': '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M8 3v10M11 6.5v3M9.5 8h3"/>',
  'split-left': '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M8 3v10M5 6.5v3M3.5 8h3"/>',
  'split-top': '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M2 8h12M8 4.25v2.5M6.75 5.5h2.5"/>',
  'split-bottom': '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M2 8h12M8 9.25v2.5M6.75 10.5h2.5"/>',
  sandbox: '<path d="M8 1.75 13.75 5v6L8 14.25 2.25 11V5z"/><path d="M2.25 5 8 8.25 13.75 5M8 8.25v6"/>',
  private:
    '<path d="M2 6.5c0-1.4 1.2-2.5 2.6-2.5 1.1 0 2 .6 2.4 1.5h2c.4-.9 1.3-1.5 2.4-1.5C12.8 4 14 5.1 14 6.5S12.8 9 11.4 9c-1.2 0-2.2-.8-2.5-2H7.1C6.8 8.2 5.8 9 4.6 9 3.2 9 2 7.9 2 6.5z"/><path d="M4 12h8"/>',
  tor: '<path d="M8 1.75v1.5M8 3.25c1.9 1.2 5 3.1 5 6.25a5 5 0 0 1-10 0c0-3.15 3.1-5.05 5-6.25zM8 6.25c1.2.8 2.75 1.85 2.75 3.25a2.75 2.75 0 0 1-5.5 0c0-1.4 1.55-2.45 2.75-3.25z"/>',
  'tor-split':
    '<rect x="1.5" y="3" width="13" height="10" rx="2"/><path d="M6 3v10"/><path d="M10.25 5.5c.95.6 2.25 1.5 2.25 2.85a2.25 2.25 0 0 1-4.5 0c0-1.35 1.3-2.25 2.25-2.85z"/>',
  'private-split':
    '<rect x="1.5" y="3" width="13" height="10" rx="2"/><path d="M6 3v10"/><path d="M8.25 7.5c0-.7.55-1.25 1.25-1.25.5 0 .9.3 1.05.7h.9c.15-.4.55-.7 1.05-.7.7 0 1.25.55 1.25 1.25s-.55 1.25-1.25 1.25c-.6 0-1-.4-1.15-.9h-.75c-.15.5-.55.9-1.15.9-.7 0-1.25-.55-1.25-1.25z"/>',
  'sandbox-split':
    '<rect x="1.5" y="3" width="13" height="10" rx="2"/><path d="M6 3v10"/><path d="M10.5 5.5 12.75 6.75v2.5L10.5 10.5 8.25 9.25v-2.5z"/>',
  window: '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M2 6h12"/>',
  link: '<path d="M6.75 9.25l2.5-2.5"/><path d="M7.25 4.75l.9-.9a2.6 2.6 0 0 1 3.7 3.7l-.9.9M8.75 11.25l-.9.9a2.6 2.6 0 0 1-3.7-3.7l.9-.9"/>',
  download: '<path d="M8 2.5v8M4.5 7 8 10.5 11.5 7M3 13.5h10"/>',
  image:
    '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M2.5 11.5 6 8l2.5 2.5 2-2 3 3"/><circle cx="10.5" cy="5.75" r="1"/>',
  copy: '<rect x="5.5" y="5.5" width="8" height="8" rx="1.5"/><path d="M10.5 5.5V4A1.5 1.5 0 0 0 9 2.5H4A1.5 1.5 0 0 0 2.5 4v5A1.5 1.5 0 0 0 4 10.5h1.5"/>',
  cut: '<circle cx="4.5" cy="11.5" r="2"/><circle cx="11.5" cy="11.5" r="2"/><path d="M6 10.1 12 2.5M10 10.1 4 2.5"/>',
  paste:
    '<path d="M10.5 3H12a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h1.5"/><rect x="5.5" y="1.75" width="5" height="2.5" rx="1"/>',
  undo: '<path d="M5.5 3.5 2.5 6.5l3 3"/><path d="M2.5 6.5h7a3.5 3.5 0 0 1 0 7H7"/>',
  redo: '<path d="M10.5 3.5l3 3-3 3"/><path d="M13.5 6.5h-7a3.5 3.5 0 0 0 0 7H9"/>',
  'select-all':
    '<path d="M2.5 5V4A1.5 1.5 0 0 1 4 2.5h1M11 2.5h1A1.5 1.5 0 0 1 13.5 4v1M13.5 11v1a1.5 1.5 0 0 1-1.5 1.5h-1M5 13.5H4A1.5 1.5 0 0 1 2.5 12v-1M7.25 2.5h1.5M7.25 13.5h1.5M2.5 7.25v1.5M13.5 7.25v1.5"/>',
  rename: '<path d="M10.5 2.75 13.25 5.5 6 12.75H3.25V10z"/>',
  key: '<circle cx="5.5" cy="10.5" r="3"/><path d="M7.6 8.4 13.5 2.5M11.25 4.75l1.75 1.75"/>',
  group: '<rect x="1.75" y="4" width="12.5" height="8" rx="2"/><path d="M5 4v8"/>',
  'group-add':
    '<path d="M8.5 12H3.75a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h8.5a2 2 0 0 1 2 2v2.5"/><path d="M5 4v8M12.5 10.5v4M10.5 12.5h4"/>',
  ungroup: '<rect x="1.75" y="4" width="12.5" height="8" rx="2" stroke-dasharray="2.5 2"/><path d="M5 4v8"/>',
  collapse: '<path d="m10 4.5-3.5 3.5 3.5 3.5"/>',
  expand: '<path d="m6 4.5 3.5 3.5-3.5 3.5"/>',
  'person-add':
    '<circle cx="6.5" cy="5" r="2.75"/><path d="M1.75 13.5c0-2.6 2.1-4.5 4.75-4.5 1.1 0 2.1.3 2.9.9M12.5 9.5v4.5M10.25 11.75h4.5"/>',
  dictionary:
    '<path d="M3 12.5V3.5A1.5 1.5 0 0 1 4.5 2H13v9.5H4.5A1.5 1.5 0 0 0 3 13a1.5 1.5 0 0 0 1.5 1.5H13"/><path d="M8 4.5v4M6 6.5h4"/>',
  search: '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14"/>',
  translate:
    '<path d="M2 3.5h6M5 2v1.5M3.25 3.5c.5 2.25 2.25 4 4.25 4.75M6.75 3.5c-.5 2.25-2.25 4-4.25 4.75"/><path d="m8.5 14 2.5-6 2.5 6M9.25 12.25h3.5"/>',
  'zoom-in': '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14M5 7h4M7 5v4"/>',
  'zoom-out': '<circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5 14 14M5 7h4"/>',
  // A page's site and connection (the address bar's site button)
  lock: '<rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>',
  warning: '<path d="M8 2.5 14 13H2z"/><path d="M8 6.5v3M8 11.25v.01"/>',
  info: '<circle cx="8" cy="8" r="6"/><path d="M8 7.5V11M8 5.25v.01"/>',
  shield: '<path d="M8 1.75 13 3.5v4.25c0 3-2.1 5.4-5 6.5-2.9-1.1-5-3.5-5-6.5V3.5z"/>',
  popup: '<rect x="2" y="4" width="9" height="9" rx="1.5"/><path d="M6.5 2H14v7.5"/>',
  check: '<path d="M3.5 8.5 6.5 11.5 12.5 4.5"/>',
  // Extensions: theirs (a puzzle piece), and pinned inside the address bar
  // (at its end)
  puzzle: '<path d="M2.5 5H6V4a1.5 1.5 0 0 1 3 0v1h2.5v2.5h1a1.5 1.5 0 0 1 0 3h-1v3H2.5z"/>',
  'pin-address':
    '<rect x="1.5" y="4" width="13" height="8" rx="2.5"/><rect x="9.5" y="6.5" width="3" height="3" rx="0.75"/>',
  // What a site's been allowed (window/permissions.mjs; also in ui/prompt.js)
  camera: '<rect x="1.75" y="4.25" width="9" height="7.5" rx="1.5"/><path d="M10.75 7 14.25 5v6l-3.5-2"/>',
  microphone:
    '<rect x="5.75" y="1.75" width="4.5" height="8" rx="2.25"/><path d="M3.5 7.5a4.5 4.5 0 0 0 9 0M8 12v2.25"/>',
  location:
    '<path d="M8 14.25s4.5-4.1 4.5-7.75a4.5 4.5 0 0 0-9 0c0 3.65 4.5 7.75 4.5 7.75z"/><circle cx="8" cy="6.5" r="1.6"/>',
  bell: '<path d="M4 11V7a4 4 0 0 1 8 0v4l1.25 1.5H2.75z"/><path d="M6.5 14a1.6 1.6 0 0 0 3 0"/>',
  midi: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M6 13V8.5M10 13V8.5M5 3v5.5h2V3M9 3v5.5h2V3"/>',
  'open-app':
    '<path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5"/><path d="M12 9.5v3a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h3"/>',
  reset: '<path d="M3 8a5 5 0 1 0 1.46-3.54"/><path d="M2.75 2.25V5h2.75"/>',
  gamepad:
    '<path d="M5.25 4.75h5.5a3.75 3.75 0 0 1 3.66 4.56l-.43 1.93a1.75 1.75 0 0 1-2.93.86L9.5 10.5h-3l-1.55 1.6a1.75 1.75 0 0 1-2.93-.86l-.43-1.93A3.75 3.75 0 0 1 5.25 4.75z"/><path d="M5.25 6.75v2.5M4 8h2.5M10.5 7.25v.01M11.75 8.5v.01"/>',
  settings:
    '<path d="M12.76 6.82 14.33 7.05v1.9l-1.57.23-.56 1.35.95 1.27-1.35 1.35-1.27-.95-1.35.56-.23 1.57h-1.9l-.23-1.57-1.35-.56-1.27.95-1.35-1.35.95-1.27-.56-1.35-1.57-.23v-1.9l1.57-.23.56-1.35-.95-1.27 1.35-1.35 1.27.95 1.35-.56.23-1.57h1.9l.23 1.57 1.35.56 1.27-.95 1.35 1.35-.95 1.27z"/><circle cx="8" cy="8" r="2"/>',
  // Downloads
  folder:
    '<path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.5 1.5h4.9A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z"/>',
  file: '<path d="M4 1.75h5L12.25 5v8.25a1 1 0 0 1-1 1h-7.25a1 1 0 0 1-1-1V2.75a1 1 0 0 1 1-1z"/><path d="M9 1.75V5h3.25"/>',
  clear: '<path d="M3 4h10M3 8h6M3 12h4M10.5 10.5l3 3M13.5 10.5l-3 3"/>',
  trash: '<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.4a1 1 0 0 0 1 .9h3.8a1 1 0 0 0 1-.9l.6-8.4"/>',
  globe: '<circle cx="8" cy="8" r="6"/><path d="M2 8h12M8 2c1.9 1.7 1.9 10.3 0 12M8 2c-1.9 1.7-1.9 10.3 0 12"/>',
  phone: '<rect x="4.5" y="1.75" width="7" height="12.5" rx="1.5"/><path d="M7 12h2"/>',
  sidebar: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M10 3v10"/>',
  toolbar: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 6.5h12"/>',
  star: '<path d="m8 2.25 1.75 3.6 3.95.55-2.86 2.77.68 3.93L8 11.25l-3.52 1.85.68-3.93L2.3 6.4l3.95-.55z"/>',
  'new-folder':
    '<path d="M2 4.5A1.5 1.5 0 0 1 3.5 3h2.6l1.4 1.5h5A1.5 1.5 0 0 1 14 6v5.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 2 11.5z"/><path d="M8 7v4M6 9h4"/>',
  play: '<path d="M5 3.25v9.5L12.5 8z"/>', // (pause: with the downloads', above)
  mute: '<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6l3.5 4M14.5 6L11 10"/>',
  unmute: '<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6.2a2.5 2.5 0 0 1 0 3.6M12.8 4.4a5 5 0 0 1 0 7.2"/>',
  loop: '<path d="M2.5 7.5V7a2.5 2.5 0 0 1 2.5-2.5h8M11 2.5l2 2-2 2M13.5 8.5V9a2.5 2.5 0 0 1-2.5 2.5H3M5 13.5l-2-2 2-2"/>',
  controls:
    '<rect x="2" y="3" width="12" height="10" rx="2"/><path d="M4.5 10.5h7"/><circle cx="7" cy="10.5" r="0.75"/>',
  pip: '<rect x="1.5" y="3" width="13" height="10" rx="1.75"/><rect x="8" y="8" width="4.5" height="3" rx="0.75"/>',
  contain:
    '<rect x="1.5" y="3" width="13" height="10" rx="1.75"/><path d="M4.5 7.5V6h1.5M10 6h1.5v1.5M11.5 8.5V10H10M6 10H4.5V8.5"/>',
  // The window, as on its buttons (shell.html)
  minimize: '<path d="M3.5 8h9"/>',
  maximize: '<rect x="3.5" y="3.5" width="9" height="9" rx="2"/>',
  restore: '<rect x="3" y="5.5" width="7.5" height="7.5" rx="1.75"/><path d="M5.75 3h5A2.25 2.25 0 0 1 13 5.25v5"/>',
};
const CHECK = '<path d="M3.5 8.5 6.5 11.5 12.5 4.5"/>';
const SPEAKER = {
  muted: '<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6l3.5 4M14.5 6L11 10"/>',
  low: '<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6.2a2.5 2.5 0 0 1 0 3.6"/>',
  high: '<path d="M2.5 6h2.5L8.5 3v10L5 10H2.5z"/><path d="M11 6.2a2.5 2.5 0 0 1 0 3.6M12.8 4.4a5 5 0 0 1 0 7.2"/>',
};
// (`turns`: one pointing the way the interface runs, turned round right to
// left: menu.css.)
const TURNS = new Set(['back', 'forward', 'undo', 'redo', 'split-right', 'split-left']);
/**
 * An icon, as HTML: an svg of `paths`. (`turns`: one pointing the way the
 * interface runs, turned round right to left.)
 *
 * @param {string} paths what's inside the svg (one of ICONS')
 * @param {boolean} [turns=false]
 * @returns {string}
 */
const svg = (paths, turns = false) =>
  `<svg viewBox="0 0 16 16" aria-hidden="true"${turns ? ' class="turns"' : ''}>${paths}</svg>`;
// Where up and down stop in a menu, in order: its items, a volume slider, a
// download's or an extension's buttons, and a tab's media controls.
const STOPS =
  '.item:not(:disabled), .volume input, .download .action, .extension .action, .media .control:not([hidden]), .media input';

/** @type {MenuModel|null} */
let model = null;
/** @type {{ x: number, y: number, area?: { x: number, y: number, width: number, height: number }|null }|null} */
let openedAt = null; // the point it was opened at

/**
 * What of the window is on its screen (`area` with the point it's opened at:
 * not past the monitor's edge, nor under the taskbar), which menus, their
 * submenus and questions keep within; the whole window, if that's not said.
 *
 * @returns {{ x: number, y: number, width: number, height: number }}
 */
function area() {
  const a = openedAt?.area;
  return a && [a.x, a.y, a.width, a.height].every(Number.isFinite)
    ? a
    : { x: 0, y: 0, width: innerWidth, height: innerHeight };
}
/**
 * Its edges, kept clear of by EDGE.
 *
 * @returns {{ left: number, top: number, right: number, bottom: number }}
 */
function bounds() {
  const a = area();
  return { left: a.x + EDGE, top: a.y + EDGE, right: a.x + a.width - EDGE, bottom: a.y + a.height - EDGE };
}
// A question's answers count only once it's been up a moment: a click, or
// Enter or Space, meant for what was there before (a page's button, a field
// typed in) doesn't answer it. (As ui/prompt.js.)
const ARM_DELAY = 500; // ms
const ARM_MOST = 20; // (early answers put it off, but by no more than this many delays, as in Firefox)
let armedAt = 0;
let armedFrom = 0; // (when it would have counted, before any early answers put it off)
/**
 * (A question, and a menu a page can bring up by itself, `unasked`: its
 * codes or sign-ins, under a field.) One too soon puts the wait off again,
 * from then; none counts while the window's in the background, and the
 * wait starts over as it comes to the front (the click that brings it
 * forward isn't an answer). As ui/prompt.js.
 *
 * @returns {boolean} true: this answer doesn't count
 */
const tooSoon = () => {
  if (!model?.dialog && !model?.unasked) return false;
  let inactive = false;
  try {
    inactive = document.documentElement.matches(':-moz-window-inactive');
  } catch {}
  const now = Date.now();
  if (!inactive && now >= armedAt) return false;
  armedAt = Math.max(armedAt, Math.min(now + ARM_DELAY, armedFrom + ARM_MOST * ARM_DELAY));
  return true;
};
window.addEventListener('focus', () => {
  armedFrom = Date.now() + ARM_DELAY;
  armedAt = Math.max(armedAt, armedFrom);
});
for (const type of ['keydown', 'keypress', 'keyup']) {
  window.addEventListener(
    type,
    (/** @type {KeyboardEvent} */ e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      // (A space typed in a question's field is text: it answers nothing, so
      // it's let in, and puts nothing off. Enter answers from there too.)
      if (e.key === ' ' && /** @type {Element} */ (e.target).matches?.('.dialog-field input')) return;
      if (!tooSoon()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
}

menu.onOpen((next, point) => {
  // (The last one's submenus go with it, in case this takes its place.)
  closeSubmenus(1, { quiet: true });
  held = null;
  model = next;
  openedAt = point;
  armedAt = armedFrom = Date.now() + ARM_DELAY;
  panel.classList.toggle('wide', Boolean(model.wide || model.dialog?.files));
  panel.classList.remove('nudged');
  panel.classList.toggle('dialog', Boolean(model.dialog));
  panel.classList.toggle('anchored', Boolean(model.dialog?.anchored));
  document.body.classList.toggle('dialog-open', Boolean(model.dialog) && !model.dialog.anchored);
  panel.setAttribute('role', model.dialog ? 'alertdialog' : 'menu');
  // (A question is named by its title, and described by what it's about.)
  if (model.dialog) {
    panel.setAttribute('aria-labelledby', 'dialog-title');
    panel.setAttribute('aria-describedby', 'dialog-text');
  } else {
    panel.removeAttribute('aria-labelledby');
    panel.removeAttribute('aria-describedby');
  }
  panel.style.maxHeight = `${area().height - 2 * EDGE}px`;
  if (model.dialog?.unasked || model.unasked) panel.tabIndex = -1;
  else panel.removeAttribute('tabindex');
  if (model.dialog) {
    renderDialog();
    if (model.dialog.anchored) place(point);
    else placeDialog(point);
    // (One a page can bring up by itself, `unasked`: the keyboard on the
    // question, not on an answer, so keys meant for the page answer nothing.)
    if (model.dialog.unasked) return panel.focus({ focusVisible: false });
    /** @type {HTMLElement|null} */ (
      panel.querySelector('.dialog-field input') ??
        panel.querySelector('.dialog-choice input') ??
        panel.querySelector('.dialog-pick') ??
        panel.querySelector('.dialog-button.primary')
    )?.focus();
    return;
  }
  if (model.items) renderItems();
  else render();
  place(point);
  // (One a page brought up: the keyboard on the menu, not its first item,
  // so a key meant for the page chooses nothing; down goes to it.)
  if (model.unasked) return panel.focus({ focusVisible: false });
  /** @type {HTMLElement|null} */ (panel.querySelector(STOPS))?.focus({ focusVisible: false });
});

// A question for the user ("Leave site?", a page's alert(), signing in to a
// site, choosing a device): a title, what it's about (`long`: a page's own
// words, kept as written, scrolling if there's a lot), fields to fill in,
// things to choose among (`choices`, with `empty` said while there are
// none), a choice that goes with the answer (`checkbox`: "Don't ask again
// on ..."), and its answers as buttons, the first (primary) one taking
// Enter. Esc, or a click outside it (not one that `stays`), is the same as not
// answering. What's filled in, chosen and ticked goes with the answer. `anchored`: placed as a
// menu is, from `point` (under a page's field), not centred across it.
/** @type {string|null} */
let dialogChoice = null; // the one chosen among `choices`, kept as they change
/**
 * The question in the model (`model.dialog`) drawn in the panel: its title and
 * what it's about, its fields, what there is to choose among (choices, files,
 * profiles, a profile's look), its checkbox, and its answers as buttons.
 */
function renderDialog() {
  const { title, text, buttons, fields, checkbox, long, files, folder, look } = model.dialog;
  // (One may come chosen: a bookmark's folder, say.)
  dialogChoice = model.dialog.chosen ?? null;
  const heading = document.createElement('div');
  heading.className = 'dialog-title';
  heading.id = 'dialog-title';
  heading.textContent = title;
  const line = document.createElement('div');
  line.className = `dialog-text${long ? ' long' : ''}${model.dialog.problem ? ' problem' : ''}`;
  line.id = 'dialog-text';
  // (What was wrong with the last answer: said at once to a screen reader too.)
  if (model.dialog.problem) line.setAttribute('role', 'alert');
  line.textContent = text ?? '';
  const inputs = (fields ?? []).map((f) => {
    const label = document.createElement('label');
    label.className = 'dialog-field';
    const input = document.createElement('input');
    input.type = f.type === 'password' ? 'password' : 'text';
    input.value = f.value ?? '';
    if (f.placeholder) input.placeholder = f.placeholder;
    input.dataset.id = f.id;
    input.spellcheck = false;
    input.autocomplete = 'off';
    if (f.label) {
      const name = document.createElement('span');
      name.textContent = f.label;
      label.append(name);
    }
    label.append(input);
    // (A new primary password: how strong it is, as it's typed.)
    if (f.strength) label.append(strengthMeter(input));
    return label;
  });
  const choices = document.createElement('div');
  choices.className = 'dialog-choices';
  choices.setAttribute('role', 'radiogroup');
  choices.setAttribute('aria-labelledby', 'dialog-title');
  let check = null;
  if (checkbox) {
    check = document.createElement('label');
    check.className = 'dialog-check';
    const box = document.createElement('input');
    box.type = 'checkbox';
    check.append(box, checkbox);
  }
  const row = document.createElement('div');
  row.className = 'dialog-buttons';
  for (const b of buttons) {
    const button = document.createElement('button');
    button.className = `dialog-button${b.primary ? ' primary' : ''}${b.danger ? ' danger' : ''}`;
    button.textContent = b.label;
    button.dataset.id = b.id;
    if (b.needsChoice) button.dataset.needsChoice = '';
    if (b.needsFile) button.dataset.needsFile = '';
    // (`detail`: a click of the pointer's, not the keyboard's.)
    button.addEventListener('click', (e) => (e.detail && tooSoon() ? undefined : answer(b.id)));
    row.append(button);
  }
  const list = files ? fileList(files, model.dialog.picked) : null;
  const place = folder ? Object.assign(document.createElement('div'), { className: 'dialog-folder' }) : null;
  if (place) {
    place.append(
      Object.assign(document.createElement('span'), { textContent: t('shell-menu-save-in') }),
      Object.assign(document.createElement('span'), {
        className: 'path',
        textContent: folder,
        title: folder,
        dir: 'ltr',
      }),
    );
  }
  // (A profile's: how it looks, beside its title, as it's chosen.)
  const preview =
    look && look.preview !== false ? Avatar.make({ initial: '', color: '' }, 'avatar dialog-avatar') : null;
  const head = preview ? Object.assign(document.createElement('div'), { className: 'dialog-head' }) : null;
  if (head) head.append(preview, heading);
  const looks = look ? lookRow(look, inputs[0]?.querySelector('input'), preview) : null;
  if (!look) dialogLook = null;
  // (Profiles to pick one of, each a click: a link from another app's.)
  const picks = model.dialog.pick ? pickList(model.dialog.pick) : null;
  if (picks) line.classList.add('link');
  panel.replaceChildren(
    ...[
      head ?? heading,
      line,
      ...inputs,
      looks,
      picks,
      model.dialog.choices ? choices : null,
      list,
      place,
      check,
      row,
    ].filter(Boolean),
  );
  renderChoices();
  syncFiles();
}

/**
 * Profiles to pick one of (window/profiles.mjs: askForLinkProfile), each a
 * row of its own, its avatar and name (and a hint): picking one answers
 * 'pick', it chosen.
 *
 * @param {DialogModel["pick"]} picks each with how its avatar looks
 * @returns {HTMLElement}
 */
function pickList(picks) {
  const list = document.createElement('div');
  list.className = 'dialog-picks';
  for (const p of picks) {
    const button = document.createElement('button');
    button.className = 'dialog-pick';
    button.dataset.id = p.id;
    const name = Object.assign(document.createElement('span'), { className: 'name', textContent: p.label });
    // (One of ours instead of an avatar: where a link from another app opens, say.)
    if (!p.icon) name.dir = 'auto';
    const lead =
      p.icon && ICONS[p.icon]
        ? Object.assign(document.createElement('span'), { className: 'pick-icon', innerHTML: svg(ICONS[p.icon]) })
        : Avatar.make(p, 'avatar');
    button.append(lead, name);
    if (p.hint)
      button.append(Object.assign(document.createElement('span'), { className: 'hint', textContent: p.hint }));
    button.addEventListener('click', () => {
      dialogChoice = p.id;
      answer('pick');
    });
    list.append(button);
  }
  return list;
}

/**
 * Files to choose among (a torrent's: `files`, { id, name, size }), each
 * ticked or not (`picked`: those ticked; all, if it's not said), with one
 * box for all of them, and how much is chosen, of how much.
 *
 * @param {{ id: string, name: string, size: number }[]} files size: bytes
 * @param {string[]|null} [picked=null] their ids
 * @returns {HTMLElement}
 */
function fileList(files, picked = null) {
  const box = document.createElement('div');
  box.className = 'dialog-files';
  const head = document.createElement('label');
  head.className = 'dialog-files-head';
  const all = document.createElement('input');
  all.type = 'checkbox';
  all.className = 'all';
  const total = document.createElement('span');
  total.className = 'total';
  head.append(
    all,
    Object.assign(document.createElement('span'), { className: 'name', textContent: t('shell-menu-all-files') }),
    total,
  );
  const rows = document.createElement('div');
  rows.className = 'dialog-file-list';
  for (const f of files) {
    const label = document.createElement('label');
    label.className = 'dialog-file';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.dataset.id = f.id;
    input.dataset.size = String(f.size);
    input.checked = picked ? picked.includes(f.id) : true;
    input.addEventListener('change', syncFiles);
    label.append(
      input,
      Object.assign(document.createElement('span'), {
        className: 'name',
        textContent: f.name,
        title: f.name,
        dir: 'auto',
      }),
      Object.assign(document.createElement('span'), { className: 'size', textContent: DownloadText.size(f.size) }),
    );
    rows.append(label);
  }
  all.addEventListener('change', () => {
    for (const input of rows.querySelectorAll('input')) input.checked = all.checked;
    syncFiles();
  });
  box.append(head, rows);
  return box;
}

/**
 * The box for all of them, the total and the buttons that need a file, as
 * what's ticked changes.
 */
function syncFiles() {
  const inputs = [.../** @type {NodeListOf<HTMLInputElement>} */ (panel.querySelectorAll('.dialog-file input'))];
  if (!inputs.length) return;
  const ticked = inputs.filter((i) => i.checked);
  const all = /** @type {HTMLInputElement} */ (panel.querySelector('.dialog-files-head .all'));
  all.checked = ticked.length === inputs.length;
  all.indeterminate = ticked.length > 0 && ticked.length < inputs.length;
  /**
   * How much the files of `list` come to.
   *
   * @param {HTMLInputElement[]} list their boxes
   * @returns {number} bytes
   */
  const size = (list) => list.reduce((sum, i) => sum + Number(i.dataset.size || 0), 0);
  panel.querySelector('.dialog-files-head .total').textContent = t('shell-menu-files-chosen', {
    chosen: DownloadText.size(size(ticked)),
    total: DownloadText.size(size(inputs)),
  });
  for (const button of /** @type {NodeListOf<HTMLButtonElement>} */ (
    panel.querySelectorAll('.dialog-button[data-needs-file]')
  ))
    button.disabled = !ticked.length;
}

// How strong what's typed into `input` is, shown under it as it's typed:
// four bars, and what's wrong (Strength.sys.mjs, through the window).
const STRENGTHS = [
  'shell-menu-strength-very-weak',
  'shell-menu-strength-weak',
  'shell-menu-strength-fair',
  'shell-menu-strength-good',
  'shell-menu-strength-strong',
];
/**
 * How strong what's typed into `input` (a new primary password) is, shown under
 * it as it's typed: four bars, and what's wrong, said to screen readers too.
 * The window is asked (menu.strength).
 *
 * @param {HTMLInputElement} input
 * @returns {HTMLElement} the meter, to go under the field
 */
function strengthMeter(input) {
  const meter = document.createElement('div');
  meter.className = 'dialog-strength';
  meter.dataset.score = '';
  const bars = document.createElement('div');
  bars.className = 'bars';
  for (let i = 0; i < 4; i++) bars.append(document.createElement('span'));
  const said = document.createElement('div');
  said.className = 'said';
  // (Said to screen readers too, as it changes.)
  said.id = 'dialog-strength';
  said.setAttribute('aria-live', 'polite');
  input.setAttribute('aria-describedby', said.id);
  meter.append(bars, said);
  let asked = 0;
  /** @type {number|null} */
  let timer = null;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    const text = input.value;
    if (!text) {
      meter.dataset.score = '';
      said.textContent = '';
      return;
    }
    timer = setTimeout(async () => {
      const ask = ++asked;
      const result = await menu.strength(text).catch(/** @returns {null} */ () => null);
      if (ask !== asked || !result) return;
      meter.dataset.score = String(result.score);
      const strength = t(STRENGTHS[result.score]);
      said.textContent = result.good
        ? t('shell-menu-strength-enough', { strength })
        : t('shell-menu-strength-said', { strength, said: result.said });
    }, 120);
  });
  return meter;
}

/**
 * The things to choose among, kept chosen as the list changes (devices
 * coming and going).
 */
function renderChoices() {
  const list = panel.querySelector('.dialog-choices');
  if (!list || !model?.dialog?.choices) return;
  const { choices, empty } = model.dialog;
  if (!choices.some((c) => c.id === dialogChoice)) dialogChoice = null;
  const focused = /** @type {HTMLElement|null} */ (document.activeElement?.closest('.dialog-choice'))?.dataset.id;
  list.replaceChildren(
    ...(choices.length
      ? choices.map((c) => {
          const label = document.createElement('label');
          label.className = 'dialog-choice';
          label.dataset.id = c.id;
          // (Folders in folders, each further in.)
          if (c.depth) label.style.paddingInlineStart = `${10 + Math.min(6, c.depth) * 14}px`;
          const radio = document.createElement('input');
          radio.type = 'radio';
          radio.name = 'choice';
          radio.checked = c.id === dialogChoice;
          radio.addEventListener('change', () => {
            dialogChoice = c.id;
            syncButtons();
          });
          const name = document.createElement('span');
          name.className = 'name';
          name.dir = 'auto';
          name.textContent = c.label;
          label.append(radio, name);
          if (c.detail) {
            const detail = document.createElement('span');
            detail.className = 'detail';
            detail.textContent = c.detail;
            label.append(detail);
          }
          return label;
        })
      : [
          Object.assign(document.createElement('div'), {
            className: 'dialog-empty',
            textContent: empty ?? t('shell-menu-nothing-to-choose'),
          }),
        ]),
  );
  if (focused)
    /** @type {HTMLElement|null} */ (list.querySelector(`[data-id="${CSS.escape(focused)}"] input`))?.focus();
  syncButtons();
}

/** Buttons that need something chosen wait for it. */
function syncButtons() {
  for (const button of /** @type {NodeListOf<HTMLButtonElement>} */ (
    panel.querySelectorAll('.dialog-button[data-needs-choice]')
  ))
    button.disabled = !dialogChoice;
}

// How a profile looks (window/profiles.mjs: askProfileLook): a colour, its
// name's first letter on it, or a picture, which is picked from a file
// (answered as 'picture', then asked again with it); `preview` showing it,
// with the name as it's typed (`nameInput`).
/** @type {string|null} */
let dialogLook = null;
/**
 * The row a profile's look is chosen in: a swatch for each colour, and one for
 * a picture (picked from a file: the question is answered 'picture', and asked
 * again with it). What's chosen is kept in `dialogLook`, and shown in
 * `preview`, with the first letter of the name as it's typed.
 *
 * @param {DialogModel["look"]} look
 * @param {HTMLInputElement|null|undefined} nameInput the field the profile's
 *   name is typed in
 * @param {HTMLElement|null} preview the avatar beside the title; null: none
 * @returns {HTMLElement}
 */
function lookRow(look, nameInput, preview) {
  dialogLook = look.chosen;
  const box = document.createElement('div');
  box.className = 'dialog-look';
  const label = document.createElement('span');
  label.className = 'dialog-look-label';
  label.textContent = look.label;
  const row = document.createElement('div');
  row.className = 'swatches';
  row.setAttribute('role', 'radiogroup');
  row.setAttribute('aria-label', look.label);
  /**
   * A swatch added to the row: `id` the look it chooses, `name` what it's
   * called.
   *
   * @param {string} id a colour, or 'picture'
   * @param {string} name
   * @returns {HTMLButtonElement}
   */
  const swatch = (id, name) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.dataset.look = id;
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-label', name);
    button.title = name;
    row.append(button);
    return button;
  };
  /** The swatches and the preview, as what's chosen now. */
  const sync = () => {
    for (const s of /** @type {HTMLCollectionOf<HTMLElement>} */ (row.children)) {
      const on = s.dataset.look === dialogLook;
      s.setAttribute('aria-checked', String(on));
      s.tabIndex = on ? 0 : -1;
    }
    if (preview)
      Avatar.paint(
        preview,
        dialogLook === 'picture'
          ? { picture: look.picture }
          : { initial: Avatar.initialOf(nameInput?.value), color: dialogLook },
      );
  };
  look.colors.forEach((color, i) => {
    const s = swatch(color, look.names?.[i] ?? t('shell-menu-profile-colour', { number: i + 1 }));
    s.style.setProperty('--avatar', color);
    s.addEventListener('click', () => {
      dialogLook = color;
      sync();
    });
  });
  // (A picture too, where there can be one.)
  const picture = look.noPicture ? document.createElement('button') : swatch('picture', look.pictureLabel);
  picture.classList.add('picture');
  if (look.picture)
    picture.append(Object.assign(document.createElement('img'), { src: look.picture, alt: '', draggable: false }));
  else picture.innerHTML = svg(ICONS.image);
  // (The picture there chosen; chosen already, or none yet: another picked.)
  picture.addEventListener('click', () => {
    if (look.picture && dialogLook !== 'picture') {
      dialogLook = 'picture';
      sync();
    } else answer('picture');
  });
  nameInput?.addEventListener('input', sync);
  box.append(label, row);
  sync();
  if (![.../** @type {HTMLCollectionOf<HTMLElement>} */ (row.children)].some((s) => s.dataset.look === dialogLook))
    /** @type {HTMLElement} */ (row.firstElementChild).tabIndex = 0;
  return box;
}

/**
 * The question answered `id` (one of its buttons', or 'pick' or 'picture'):
 * told to the window with what's filled in, chosen and ticked. Nothing if that
 * button can't be pressed yet.
 *
 * @param {string} id
 */
function answer(id) {
  const button = /** @type {HTMLButtonElement|null} */ (
    panel.querySelector(`.dialog-button[data-id="${CSS.escape(id)}"]`)
  );
  if (button?.disabled) return;
  /** @type {Record<string, string>} */
  const fields = {};
  for (const input of /** @type {NodeListOf<HTMLInputElement>} */ (panel.querySelectorAll('.dialog-field input')))
    fields[input.dataset.id] = input.value;
  const quiet = Boolean(/** @type {HTMLInputElement|null} */ (panel.querySelector('.dialog-check input'))?.checked);
  const files = [.../** @type {NodeListOf<HTMLInputElement>} */ (panel.querySelectorAll('.dialog-file input'))]
    .filter((i) => i.checked)
    .map((i) => i.dataset.id);
  menu.choose(id, JSON.stringify({ quiet, fields, choice: dialogChoice, files, look: dialogLook }));
}

/**
 * Centred across `point`, its top there (the top of the page it's about).
 * (`middle`: its middle there, not its top.)
 *
 * @param {{ x: number, y: number }} point
 */
function placeDialog(point) {
  panel.hidden = false;
  const { width, height } = panel.getBoundingClientRect();
  const top = model.dialog?.middle ? point.y - height / 2 : point.y;
  const b = bounds();
  panel.style.left = `${Math.max(b.left, Math.min(point.x - width / 2, b.right - width))}px`;
  panel.style.top = `${Math.max(b.top, Math.min(top, b.bottom - height))}px`;
}
// The window resized with a question up (Shell keeps those open): kept
// within it. (The screen area it was opened in no longer fits: the window's.)
window.addEventListener('resize', () => {
  if (!model?.dialog || panel.hidden) return;
  if (openedAt) openedAt = { ...openedAt, area: null };
  panel.style.maxHeight = `${area().height - 2 * EDGE}px`;
  const { width, height } = panel.getBoundingClientRect();
  const b = bounds();
  panel.style.left = `${Math.max(b.left, Math.min(parseFloat(panel.style.left) || 0, b.right - width))}px`;
  panel.style.top = `${Math.max(b.top, Math.min(parseFloat(panel.style.top) || 0, b.bottom - height))}px`;
});
// A tab menu's sound changes; the downloads list as they come: drawn again,
// keeping the keyboard where it was. (Not while a button's pressed, until
// after its click, so the row it's in isn't drawn again under it.)
let pressed = false;
/** @type {MenuModel|null} */
let held = null;
panel.addEventListener('pointerdown', () => (pressed = true));
/**
 * A press on the panel is over: a moment later (after its click), what changed
 * meanwhile is drawn.
 */
function release() {
  if (!pressed) return;
  pressed = false;
  setTimeout(() => {
    if (pressed || !held) return;
    const next = held;
    held = null;
    if (model) update(next);
  });
}
for (const type of ['pointerup', 'pointercancel']) document.addEventListener(type, release);
window.addEventListener('blur', release);
menu.onUpdate((next) => {
  if (pressed) held = next;
  else update(next);
});

/**
 * The menu that's open drawn again as `next` has it, the keyboard kept where it
 * was: a question's choices, a tab menu's volume, or a list's items (placed
 * again, as its size may have changed).
 *
 * @param {MenuModel} next its model now, as menu.onUpdate gives it
 */
function update(next) {
  if (next?.dialog && model?.dialog) {
    model = next;
    return renderChoices(); // (only what to choose among changes)
  }
  model = next;
  if (!model.items) return updateVolume();
  const focused = /** @type {HTMLElement|null} */ (document.activeElement)?.dataset?.key;
  const visible = Boolean(document.activeElement?.matches(':focus-visible'));
  updateItems();
  place(openedAt);
  // (Not from a submenu, or the menu over it, the keyboard still there.)
  if (focused && !panel.contains(document.activeElement) && !document.activeElement?.closest?.('.submenu'))
    /** @type {HTMLElement|null} */ (panel.querySelector(`[data-key="${CSS.escape(focused)}"]`))?.focus({
      focusVisible: visible,
    });
}

/**
 * The items again, as they've changed (the downloads list, as they come):
 * those that haven't kept as they are, and a download's or an extension's
 * row with the same buttons changed in place, so that a click on one isn't
 * lost to the refresh, nor the keyboard there.
 */
function updateItems() {
  const old = /** @type {EntryElement[]} */ ([...panel.children]);
  const next = model.items.map(entryElement);
  next.forEach((el, i) => {
    const was = old[i];
    if (!was) return;
    if (was.entry === el.entry) next[i] = was;
    else if (was.matches('.media') && was.dataset.key === el.dataset.key) {
      // (A tab with sound: drawn again in place, its slider and buttons kept.)
      MediaRows.update(was, JSON.parse(el.entry));
      was.entry = el.entry;
      next[i] = was;
    } else if (was.matches('.download, .extension') && partsOf(was) === partsOf(el)) {
      morph(was, el);
      was.entry = el.entry;
      next[i] = was;
    }
  });
  // (Those kept stay where they are; the rest go out, and in around them.)
  const kept = new Set(next);
  for (const el of old) if (!kept.has(el)) el.remove();
  next.forEach((el, i) => {
    if (panel.children[i] !== el) panel.insertBefore(el, panel.children[i] ?? null);
  });
  if (submenus.length && !submenus[0].opener?.isConnected) closeSubmenus();
}

/**
 * A row's buttons, and whether each can be pressed: the same, and it can be
 * changed in place (each button's click is still its own).
 *
 * @param {Element} row
 * @returns {string}
 */
const partsOf = (row) => [...row.querySelectorAll('button')].map((b) => `${b.dataset.key}:${b.disabled}`).join('|');

/**
 * `old` made as `next` is: its attributes, and its text, in place.
 *
 * @param {HTMLElement} old
 * @param {HTMLElement} next
 */
function morph(old, next) {
  if (old.isEqualNode(next) || old.localName === 'img') return; // (a picture: as it's loaded, or stood in for)
  // (Its style, a bar's width, as a property: the page's rules allow no
  // style attribute.)
  for (const { name } of [...old.attributes])
    if (name !== 'style' && !next.hasAttribute(name)) old.removeAttribute(name);
  for (const { name, value } of next.attributes)
    if (name !== 'style' && old.getAttribute(name) !== value) old.setAttribute(name, value);
  if (old.style && old.style.cssText !== next.style.cssText) old.style.cssText = next.style.cssText;
  const was = [...old.childNodes];
  const now = [...next.childNodes];
  if (was.length !== now.length || was.some((n, i) => n.nodeName !== now[i].nodeName))
    return old.replaceChildren(...now);
  was.forEach((n, i) => {
    if (n.nodeType !== Node.ELEMENT_NODE) {
      if (n.nodeValue !== now[i].nodeValue) n.nodeValue = now[i].nodeValue;
    } else morph(/** @type {HTMLElement} */ (n), /** @type {HTMLElement} */ (now[i]));
  });
}

menu.onClose(() => {
  held = null;
  closeSubmenus(1, { quiet: true });
  panel.hidden = true;
  document.body.classList.remove('dialog-open');
  model = null;
});

/**
 * `image`: a picture for the icon (a search engine's logo, say), in place of
 * one of ours; if it can't be loaded, the search glass stands in.
 * `imageFallback`: the icon in its place if it can't be loaded (none: the
 * space kept). `submenu`: its items, opening beside it (not chosen itself).
 *
 * @param {string} id told to the window when it's chosen
 * @param {string} label
 * @param {string|null} icon one of ICONS' names; none: its space kept
 * @param {object} [options]
 * @param {boolean} [options.disabled=false]
 * @param {boolean} [options.danger=false]
 * @param {string} [options.hint=''] text at its end (not on one ticked, or with
 *   a submenu)
 * @param {boolean|null} [options.checked=null] ticked or not; null: not one
 *   that is
 * @param {boolean} [options.strong=false]
 * @param {string|null} [options.arg=null] sent with `id` when it's chosen
 * @param {string|null} [options.image=null] its address
 * @param {string} [options.imageFallback='search'] one of ICONS' names
 * @param {MenuEntry[]|null} [options.submenu=null] entries, as a menu's items
 *   ('-': a separator)
 * @param {string|null} [options.swatch=null] a tab group's colour, shown as a
 *   dot where the icon would be
 * @param {string|null} [options.guid=null] a bookmark's or a folder's, in the
 *   bookmarks bar's menus: the middle button opens a bookmark in a tab behind,
 *   a right-click opens its own menu
 * @param {boolean} [options.isName=false] its label's a name (the user's own, a
 *   page's), not our words: it runs its own way, so one too long keeps its
 *   beginning. (Not every label: one of ours can begin with a name written the
 *   other way, "Tor" or a site's, and still runs the interface's.)
 * @returns {ItemButton}
 */
function item(
  id,
  label,
  icon,
  {
    disabled = false,
    danger = false,
    hint = '',
    checked = null,
    strong = false,
    arg = null,
    image = null,
    imageFallback = 'search',
    submenu = null,
    swatch = null,
    guid = null,
    isName = false,
  } = {},
) {
  const button = /** @type {ItemButton} */ (document.createElement('button'));
  button.className = `item${danger ? ' danger' : ''}${strong ? ' strong' : ''}`;
  button.setAttribute('role', checked === null ? 'menuitem' : 'menuitemcheckbox');
  if (checked !== null) button.setAttribute('aria-checked', String(checked));
  button.disabled = disabled;
  // Items without an icon (spelling suggestions) keep its space, so the labels line up.
  const lead = image
    ? '<img class="image" alt="" draggable="false">'
    : ICONS[icon]
      ? svg(ICONS[icon], TURNS.has(icon))
      : '<span class="no-icon"></span>';
  const tail = submenu
    ? `<span class="chevron">${svg(CHEVRON, true)}</span>`
    : checked
      ? `<span class="check">${svg(CHECK)}</span>`
      : hint
        ? '<span class="hint"></span>'
        : '';
  button.innerHTML = `${lead}<span class="label"></span>${tail}`;
  if (image) {
    const img = /** @type {HTMLImageElement} */ (button.querySelector('.image'));
    img.addEventListener(
      'error',
      () => {
        img.outerHTML = ICONS[imageFallback] ? svg(ICONS[imageFallback]) : '<span class="no-icon"></span>';
      },
      { once: true },
    );
    img.src = image;
  }
  const text = /** @type {HTMLElement} */ (button.querySelector('.label'));
  text.textContent = label;
  if (isName) text.dir = 'auto';
  // (A tab group's colour, for its icon.)
  if (swatch) {
    const dot = Object.assign(document.createElement('span'), { className: 'swatch-dot' });
    dot.style.setProperty('--group', swatch);
    button.querySelector('.no-icon')?.replaceWith(dot);
  }
  if (hint && !checked && !submenu) button.querySelector('.hint').textContent = hint;
  if (submenu) {
    button.setAttribute('aria-haspopup', 'menu');
    button.setAttribute('aria-expanded', 'false');
    button.submenu = submenu;
    button.addEventListener('click', () => openSubmenu(button, { focus: true }));
  } else button.addEventListener('click', (e) => (e.detail && tooSoon() ? undefined : choose(button, id, arg)));
  if (guid) {
    // (The middle button doesn't start scrolling here.)
    button.addEventListener('mousedown', (e) => e.button === 1 && e.preventDefault());
    button.addEventListener('auxclick', (e) => e.button === 1 && !submenu && menu.choose('open-background', arg));
    // (Its own menu comes over this one, from it: menu.onLayer.)
    button.addEventListener('contextmenu', (e) => {
      layerFrom = button;
      menu.choose('context', JSON.stringify({ guid, x: e.clientX, y: e.clientY }));
    });
  }
  return button;
}

/**
 * The line between groups of items.
 *
 * @returns {HTMLElement}
 */
function separator() {
  const line = document.createElement('div');
  line.className = 'separator';
  line.setAttribute('role', 'separator');
  return line;
}

/**
 * A tab menu's volume slider, with its mute button.
 *
 * @returns {HTMLElement}
 */
function volumeRow() {
  const row = document.createElement('div');
  row.className = 'volume';
  // (Built, not written as HTML: the browser's own pages' innerHTML leaves
  // form controls out, buttons and sliders among them.)
  const mute = document.createElement('button');
  mute.className = 'mute';
  mute.setAttribute('aria-label', t('shell-tab-mute'));
  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = '0';
  slider.max = '100';
  slider.step = '1';
  slider.setAttribute('aria-label', t('shell-menu-volume'));
  const level = document.createElement('span');
  level.className = 'level';
  row.append(mute, slider, level);
  mute.addEventListener('click', () => menu.choose('mute'));
  slider.addEventListener('input', () => {
    showLevel(row, Number(slider.value), false);
    menu.volume(Number(slider.value) / 100);
  });
  return row;
}

/**
 * A tab's menu (or a split's): pinning, resting, volume, saving a split,
 * and the ways to close.
 */
function render() {
  const split = Boolean(model.split);
  /** @type {HTMLElement[]} */
  const parts = [];
  if (model.pinned !== null) {
    parts.push(
      model.pinned
        ? item('unpin', t(split ? 'shell-menu-unpin-split' : 'shell-menu-unpin-tab'), 'unpin')
        : item('pin', t(split ? 'shell-menu-pin-split' : 'shell-menu-pin-tab'), 'pin'),
    );
  }
  // Into the sidebar, as a site pinned there, its page as it is.
  if (model.sidebar) parts.push(item('to-sidebar', t('shell-menu-to-sidebar'), 'sidebar'));
  // Into another workspace of the window's (or a new one).
  if (model.workspaces) {
    const others = model.workspaces.map((w) => ({
      id: 'to-workspace',
      arg: w.id,
      label: w.name,
      isName: true,
      icon: 'window',
    }));
    parts.push(
      item('workspace', t('shell-menu-to-workspace'), 'window', {
        submenu: [
          ...others,
          .../** @type {MenuEntry[]} */ (others.length ? ['-'] : []),
          { id: 'to-new-workspace', label: t('shell-menu-new-workspace'), icon: 'new-tab' },
        ],
      }),
    );
  }
  // Its tab group: into a new one, or one of the strip's; out of its own.
  if (model.tabGroups) {
    const { in: own, others } = model.tabGroups;
    const choices = others.map((g) => ({
      id: 'to-tab-group',
      arg: g.id,
      label: g.name,
      isName: true,
      swatch: g.color,
    }));
    if (own) {
      parts.push(item('from-tab-group', t('shell-menu-from-tab-group'), 'ungroup'));
      if (choices.length)
        parts.push(
          item('tab-group', t('shell-menu-move-to-tab-group'), 'group', {
            submenu: [
              ...choices,
              '-',
              { id: 'to-new-tab-group', label: t('shell-menu-new-tab-group'), icon: 'group-add' },
            ],
          }),
        );
    } else {
      parts.push(item('to-new-tab-group', t('shell-menu-to-new-tab-group'), 'group-add'));
      if (choices.length) parts.push(item('tab-group', t('shell-menu-to-tab-group'), 'group', { submenu: choices }));
    }
  }
  // Sandboxing (a tab, not a split): its page with sign-ins of its own,
  // wiped once its sandbox's last tab closes; here, or beside it.
  if (model.sandbox) {
    const box = model.sandbox.in;
    // (A saved sandbox, window/kept-sandboxes.mjs: one the user named, whose
    // sign-ins stay until it's deleted. The one the tab's in, to rename or
    // delete; a sandbox's tab, its sandbox to save; and, as a tab's
    // sandboxed, or a sandboxed copy opened beside it, its site's saved ones
    // to open it in, with a new one, as before, after them.)
    const kept = model.sandbox.kept;
    if (kept) {
      parts.push(
        item('sandboxed', t('shell-menu-in-kept', { name: kept.name }), 'sandbox', {
          disabled: true,
          hint: t('shell-menu-kept-sign-ins'),
        }),
        item('to-normal', t('shell-menu-to-normal'), 'new-tab', { hint: t('shell-menu-signs-in') }),
        item('rename-kept-sandbox', t('shell-menu-kept-rename'), 'rename'),
        item('delete-kept-sandbox', t('shell-menu-kept-delete'), 'trash'),
      );
    } else if (box) {
      const kind = box.tor ? 'tor' : box.private ? 'private' : 'sandbox';
      parts.push(
        item('sandboxed', t('shell-menu-in-sandbox', { kind, number: box.number }), kind, {
          disabled: true,
          hint: t('shell-menu-own-sign-ins'),
        }),
      );
      // (Its page in a normal tab instead, signed in: a link from another app opened signed out, trusted after all.)
      parts.push(item('to-normal', t('shell-menu-to-normal'), 'new-tab', { hint: t('shell-menu-signs-in') }));
      // (A new circuit, for a site that turned away the last one's exit.)
      if (box.tor) parts.push(item('tor-circuit', t('shell-menu-tor-circuit'), 'tor'));
      if (!box.private && model.sandbox.offered)
        parts.push(
          item('keep-sandbox', t('shell-menu-keep-sandbox'), 'sandbox', { hint: t('shell-menu-keeps-sign-ins') }),
        );
    } else {
      const saved = (model.sandbox.saved ?? []).map((k) => ({
        id: 'to-kept-sandbox',
        arg: String(k.id),
        label: k.name,
        isName: true,
        swatch: k.color,
      })); // (what goes with a choice is text: bridge/menu.js)
      parts.push(
        saved.length
          ? item('sandbox-in', t('shell-menu-sandbox'), 'sandbox', {
              submenu: [...saved, '-', { id: 'sandbox', label: t('shell-menu-sandbox-new'), icon: 'sandbox' }],
            })
          : item('sandbox', t('shell-menu-sandbox'), 'sandbox', { hint: t('shell-menu-signs-out') }),
        item('private', t('shell-menu-private'), 'private', { hint: t('shell-menu-signs-out') }),
      );
    }
    // (Where they're renamed and deleted: Settings > Site settings.)
    if (model.sandbox.offered && model.sandbox.any)
      parts.push(item('manage-kept-sandboxes', t('shell-menu-manage-kept'), 'settings'));
    // (A copy beside it: in one of its site's saved sandboxes too, the one it's in aside, or a new one.)
    const beside = (model.sandbox.saved ?? [])
      .filter((k) => k.id !== kept?.id)
      .map((k) => ({ id: 'kept-beside', arg: String(k.id), label: k.name, isName: true, swatch: k.color }));
    parts.push(
      beside.length
        ? item('sandbox-beside-in', t('shell-menu-sandbox-beside'), 'sandbox-split', {
            submenu: [...beside, '-', { id: 'sandbox-beside', label: t('shell-menu-sandbox-new'), icon: 'sandbox' }],
          })
        : item('sandbox-beside', t('shell-menu-sandbox-beside'), 'sandbox-split'),
      item('private-beside', t('shell-menu-private-beside'), 'private-split'),
      item('tor-beside', t('shell-menu-tor-beside'), 'tor-split'),
      separator(),
    );
  }
  // Resting: hibernating keeps the page as it is (its memory goes to disk);
  // sleeping closes it, freeing everything (it loads again when opened).
  // A tab showing rests where it is, blurred, till it's woken.
  const rest = model.rest;
  if (rest.wake) parts.push(item('wake', t('shell-menu-wake'), 'wake'));
  parts.push(
    item('hibernate', t('shell-menu-hibernate'), 'hibernate', {
      disabled: !rest.hibernate,
      hint: t('shell-menu-hibernate-hint'),
    }),
    item('sleep', t('shell-menu-sleep'), 'sleep', { disabled: !rest.sleep, hint: t('shell-menu-sleep-hint') }),
  );
  parts.push(separator());
  // Its video into a window of its own, on top of the others (or back).
  if (model.pip) parts.push(item('pip', t(model.pip.on ? 'shell-menu-pip-exit' : 'shell-menu-pip'), 'pip'));
  // Video sandboxing: a page's full screen filling only its tab's place (its pane).
  if (model.videoInPane)
    parts.push(item('video-in-pane', t('shell-menu-video-in-pane'), 'contain', { checked: model.videoInPane.on }));
  parts.push(volumeRow());
  if (model.split) parts.push(separator(), item('save-split', t('shell-menu-save-split'), 'save'));
  // ('close' is the menu itself going away: menu.close)
  // Closing several: each only where it would close something (main/window/tabs.js).
  /** @type {Partial<TabMenuModel["close"]>} */
  const close = model.close ?? {};
  parts.push(
    separator(),
    item('close-tab', t(split ? 'shell-menu-close-split' : 'shell-menu-close-tab'), 'close', { danger: true }),
  );
  if (close.others) parts.push(item('close-others', t('shell-menu-close-others'), 'close', { danger: true }));
  if (close.left) parts.push(item('close-left', t('shell-menu-close-left'), 'close', { danger: true }));
  if (close.right) parts.push(item('close-right', t('shell-menu-close-right'), 'close', { danger: true }));
  if (close.all) parts.push(item('close-all', t('shell-menu-close-all'), 'close', { danger: true }));
  panel.replaceChildren(...parts);
  updateVolume();
}

/**
 * A page's or a text field's menu: its items, with '-' between groups (and
 * the downloads list's rows: downloadRow).
 */
function renderItems() {
  closeSubmenus(1, { quiet: true });
  panel.replaceChildren(...model.items.map(entryElement));
}

/**
 * The element for one of a menu's entries (entryElementOf), with what it was
 * made from kept on it, so one that hasn't changed is kept as the list is drawn
 * again (updateItems).
 *
 * @param {MenuEntry} entry '-': a separator
 * @returns {EntryElement}
 */
function entryElement(entry) {
  const el = /** @type {EntryElement} */ (entryElementOf(entry));
  el.entry = JSON.stringify(entry); // (what it was made from: updateItems)
  return el;
}

/**
 * The element for one of a menu's entries: a separator ('-'), a download's or
 * an extension's row, a profile's card or row, or an item.
 *
 * @param {MenuEntry} entry by its `kind`; none: an item ({ id, label, icon,
 *   ... }: item's options)
 * @returns {HTMLElement}
 */
function entryElementOf(entry) {
  if (entry === '-') return separator();
  if (entry.kind === 'download') return downloadRow(entry);
  if (entry.kind === 'extension') return extensionRow(entry);
  if (entry.kind === 'profile-card') return profileCard(entry);
  if (entry.kind === 'profile') return profileRow(entry);
  // (A tab with sound, in the media button's list: media-rows.js.)
  if (entry.kind === 'media')
    return MediaRows.make(entry, (action, value) =>
      menu.choose('media', JSON.stringify({ key: entry.key, action, value: value ?? null })),
    );
  const button = item(entry.id, entry.label, entry.icon, entry);
  button.dataset.key = entry.id;
  return button;
}

/**
 * A profile's menu (window/profiles.mjs): this profile first, its avatar
 * large, its name, and editing it; the others each a row, its avatar for
 * an icon.
 *
 * @param {MenuProfileRow} entry with how its avatar looks
 * @returns {HTMLButtonElement}
 */
function profileCard(entry) {
  const button = item(entry.id, entry.label, null, { arg: entry.arg, isName: true });
  button.classList.add('profile-card');
  button.dataset.key = entry.id;
  const name = button.querySelector('.label');
  const text = Object.assign(document.createElement('span'), { className: 'text' });
  name.replaceWith(text);
  text.append(name, Object.assign(document.createElement('span'), { className: 'edit', textContent: entry.hint }));
  button.querySelector('.no-icon').replaceWith(Avatar.make(entry, 'avatar'));
  button.insertAdjacentHTML('beforeend', `<span class="pencil">${svg(ICONS.rename)}</span>`);
  return button;
}

/**
 * Another profile's row in the profile's menu: its avatar for an icon, and its
 * name.
 *
 * @param {MenuProfileRow} entry with how its avatar looks
 * @returns {HTMLButtonElement}
 */
function profileRow(entry) {
  const button = item(entry.id, entry.label, null, { arg: entry.arg, isName: true });
  button.classList.add('profile');
  button.dataset.key = `${entry.id}:${entry.arg}`;
  button.querySelector('.no-icon').replaceWith(Avatar.make(entry, 'avatar'));
  return button;
}

// ---- Submenus ----

/** @type {Submenu[]} */
const submenus = []; // those open, outermost first (the first is at depth 1)
/** @type {number|null} */
let restTimer = null;
// A menu over those open, they staying as they are beneath it (a bookmark's
// own, right-clicked in a folder's menu on the bookmarks bar; an extension's,
// in the extensions list): kept with the submenus, after theirs, with its own
// submenus after it. What's chosen in it goes as 'layer' ({ id, arg }); put
// away by itself (Esc, a press on the menus beneath), as 'layer-close'.
/** @type {Submenu|null} */
let layer = null;
/** @type {HTMLElement|null} */
let layerFrom = null; // the item right-clicked for it, lit while it's open
let eaten = false; // a press on the menus beneath put it away: its click does nothing more

/**
 * `id` chosen, with `arg`, in `button`'s menu: in the menu over the others
 * (`layer`), or a submenu of it, as that one's.
 *
 * @param {HTMLElement} button the item
 * @param {string} id
 * @param {string|null} [arg=null]
 */
function choose(button, id, arg = null) {
  if (button.closest('.layer, .of-layer')) return menu.choose('layer', JSON.stringify({ id, arg }));
  return menu.choose(id, arg);
}

menu.onLayer((next, point) => {
  if (!model || !Array.isArray(next?.items) || !Number.isFinite(point?.x) || !Number.isFinite(point?.y)) return;
  clearTimeout(restTimer);
  // (Deeper than the item it's from, closed: another folder's, say. The
  // window has this one in place of any before it.)
  const from = layerFrom?.isConnected ? layerFrom : null;
  closeSubmenus(
    from ? Number(/** @type {HTMLElement} */ (from.closest('[data-depth]')).dataset.depth) + 1 : submenus.length + 1,
    { quiet: true },
  );
  if (layer) closeSubmenus(Number(layer.dataset.depth), { quiet: true });
  const sub = /** @type {Submenu} */ (document.createElement('div'));
  sub.className = 'submenu layer';
  sub.dataset.depth = String(submenus.length + 1);
  sub.setAttribute('role', 'menu');
  sub.opener = from;
  sub.append(...next.items.map(entryElement));
  document.body.append(sub);
  submenus.push(sub);
  layer = sub;
  from?.classList.add('lit');
  document.body.classList.add('layered');
  sub.style.maxHeight = `${area().height - 2 * EDGE}px`;
  place(point, sub);
  /** @type {HTMLElement|null} */ (sub.querySelector(STOPS))?.focus({ focusVisible: false });
});

/**
 * `opener`'s submenu, beside its menu (at its right, or at its left where
 * there's no room), its first item level with it; those deeper than its
 * menu closed first.
 *
 * @param {ItemButton} opener the item it opens from (one with a `submenu`)
 * @param {object} [options]
 * @param {boolean} [options.focus=false] the keyboard to its first item
 */
function openSubmenu(opener, { focus = false } = {}) {
  if (opener.disabled || !opener.submenu || !opener.closest('[data-depth]')) return;
  const depth = Number(/** @type {HTMLElement} */ (opener.closest('[data-depth]')).dataset.depth);
  if (opener.getAttribute('aria-expanded') === 'true') {
    if (focus) /** @type {HTMLElement|null} */ (submenus[depth]?.querySelector('.item:not(:disabled)'))?.focus();
    return;
  }
  closeSubmenus(depth + 1);
  const sub = /** @type {Submenu} */ (document.createElement('div'));
  sub.className = `submenu${opener.closest('.layer, .of-layer') ? ' of-layer' : ''}`;
  sub.dataset.depth = String(depth + 1);
  sub.setAttribute('role', 'menu');
  sub.opener = opener;
  sub.append(...opener.submenu.map(entryElement));
  document.body.append(sub);
  submenus.push(sub);
  opener.setAttribute('aria-expanded', 'true');
  const at = opener.getBoundingClientRect();
  const from = opener.closest('[data-depth]').getBoundingClientRect();
  sub.style.maxHeight = `${area().height - 2 * EDGE}px`;
  const { width, height } = sub.getBoundingClientRect();
  // (Beside the menu it's from, on its end side: the right, or the left in a
  // right-to-left language; the other side where there's no room.)
  const b = bounds();
  const toRight = from.right + width <= b.right;
  const toLeft = from.left - width >= b.left;
  const x = (rtl() ? toLeft || !toRight : !toRight && toLeft)
    ? Math.max(b.left, from.left - width)
    : Math.min(from.right, b.right - width);
  const y = Math.max(b.top, Math.min(at.top - 6, b.bottom - height)); // (its padding and border: its first item level with the opener)
  sub.style.left = `${x}px`;
  sub.style.top = `${y}px`;
  if (focus)
    /** @type {HTMLElement|null} */ (sub.querySelector('.item:not(:disabled)'))?.focus({ focusVisible: false });
}

/**
 * Those at `depth` and deeper closed. (The menu over the others among them:
 * the window's told, but not when it's put away with them, `quiet`.)
 *
 * @param {number} [depth=1] 1: all of them
 * @param {object} [options]
 * @param {boolean} [options.quiet=false]
 */
function closeSubmenus(depth = 1, { quiet = false } = {}) {
  clearTimeout(restTimer);
  while (submenus.length >= depth) {
    const sub = submenus.pop();
    if (sub === layer) {
      layer = null;
      sub.opener?.classList.remove('lit');
      document.body.classList.remove('layered');
      if (!quiet) menu.choose('layer-close');
    } else sub.opener?.setAttribute('aria-expanded', 'false');
    sub.remove();
  }
}

// The pointer resting on an item: its submenu opens; on another in a menu
// with one open, that closes. (After a moment, so passing over on the way to
// a submenu doesn't change it.) Not in those beneath the menu over them.
document.addEventListener('mouseover', (e) => {
  const button = /** @type {ItemButton|null} */ (/** @type {Element} */ (e.target).closest?.('.item'));
  const level = /** @type {HTMLElement|null} */ (/** @type {Element} */ (e.target).closest?.('[data-depth]'));
  if (!button || !level) return;
  if (layer && Number(level.dataset.depth) < Number(layer.dataset.depth)) return;
  clearTimeout(restTimer);
  const depth = Number(level.dataset.depth);
  if (button.submenu) restTimer = setTimeout(() => openSubmenu(button), SUBMENU_AFTER);
  else if (submenus.length > depth) restTimer = setTimeout(() => closeSubmenus(depth + 1), SUBMENU_AFTER);
});

/**
 * A download: its file's icon, name and how it's doing (a bar while it's
 * coming), opening it once it's here; and buttons for what else can be done.
 * A file that could harm the computer says so, and is kept or deleted.
 *
 * @param {MenuDownloadRow} d a download, as the downloads list has it ({ id,
 *   name, state, icon, dangerous, progress, torrent, ... })
 * @returns {HTMLElement}
 */
function downloadRow(d) {
  const row = document.createElement('div');
  row.className = `download ${d.state}${d.dangerous ? ' dangerous' : ''}`;
  const main = document.createElement('button');
  main.className = 'item download-main';
  main.dataset.key = `open:${d.id}`;
  const opens = d.state === 'completed' && !d.dangerous;
  main.disabled = !opens;
  const icon = d.dangerous
    ? svg(ICONS.warning)
    : d.icon
      ? '<img class="file-icon" alt="" draggable="false">'
      : svg(ICONS.file);
  main.innerHTML = `${icon}<span class="text"><span class="name" dir="auto"></span><span class="detail"></span></span>`;
  if (d.icon && !d.dangerous) /** @type {HTMLImageElement} */ (main.querySelector('.file-icon')).src = d.icon;
  main.querySelector('.name').textContent = d.name;
  main.querySelector('.detail').replaceChildren(downloadDetail(d));
  if (d.state === 'progressing') {
    const bar = document.createElement('span');
    bar.className = `bar${d.progress === null ? ' unknown' : ''}`;
    bar.append(document.createElement('span'));
    if (d.progress !== null)
      /** @type {HTMLElement} */ (bar.firstChild).style.width = `${Math.round(d.progress * 100)}%`;
    main.querySelector('.text').append(bar);
  }
  if (opens) {
    main.title = t('shell-menu-download-open', { name: d.name });
    main.addEventListener('click', () => menu.choose('open', d.id));
  }

  const actions = document.createElement('div');
  actions.className = 'actions';
  /**
   * A button added to its row: `type` what's told to the window when it's
   * pressed, `label` what it says (or, with an icon, its tooltip).
   *
   * @param {string} type
   * @param {string} label
   * @param {object} [options]
   * @param {string|null} [options.icon=null] one of ICONS' names; none: its
   *   label, as text
   * @param {boolean} [options.risky=false] one to think twice about
   */
  const action = (type, label, { icon = null, risky = false } = {}) => {
    const button = document.createElement('button');
    button.className = `action${icon ? '' : ' text'}${risky ? ' risky' : ''}`;
    button.dataset.key = `${type}:${d.id}`;
    button.setAttribute('aria-label', t('shell-menu-action-on', { action: label, name: d.name }));
    if (icon) {
      button.title = label;
      button.innerHTML = svg(ICONS[icon]);
    } else button.textContent = label;
    button.addEventListener('click', () => menu.choose(type, d.id));
    actions.append(button);
  };
  if (d.torrent) {
    // (A torrent: paused and resumed, its seeding stopped.)
    if (d.torrent.phase === 'choosing') {
      action('choose', t('shell-menu-download-choose-files'));
      action('cancel', t('shell-menu-download-cancel'), { icon: 'close' });
    } else if (d.state === 'progressing') {
      action('pause', t('shell-menu-download-pause'), { icon: 'pause' });
      action('cancel', t('shell-menu-download-cancel'), { icon: 'close' });
    } else if (d.state === 'paused') {
      action('resume', t('shell-menu-download-resume'), { icon: 'resume' });
      action('cancel', t('shell-menu-download-cancel'), { icon: 'close' });
    } else if (d.state === 'completed') {
      action('show', t('shell-menu-download-show'), { icon: 'folder' });
      if (d.torrent.phase === 'seeding')
        action('stop-seeding', t('shell-menu-download-stop-seeding'), { icon: 'stop' });
      action('remove', t('shell-menu-download-remove'), { icon: 'close' });
    } else {
      if (d.state === 'interrupted') action('retry', t('shell-menu-download-retry'), { icon: 'reload' });
      action('remove', t('shell-menu-download-remove'), { icon: 'close' });
    }
  } else if (d.dangerous) {
    action('discard', t('shell-menu-download-discard'));
    action('keep', t('shell-menu-download-keep'), { risky: true });
  } else if (d.state === 'progressing') action('cancel', t('shell-menu-download-cancel'), { icon: 'close' });
  else if (d.state === 'completed') {
    // Its folder; the file to the Recycle Bin, and off the list; off the list.
    action('show', t('shell-menu-download-show'), { icon: 'folder' });
    action('delete', t('shell-menu-download-delete'), { icon: 'trash' });
    action('remove', t('shell-menu-download-remove'), { icon: 'close' });
  } else if (d.state === 'gone') action('remove', t('shell-menu-download-remove'), { icon: 'close' });
  else if (d.state === 'blocked') {
    action('retry', t('shell-menu-download-anyway'));
    action('remove', t('shell-menu-download-remove'), { icon: 'close' });
  } else {
    action('retry', t('shell-menu-download-retry'), { icon: 'reload' });
    action('remove', t('shell-menu-download-remove'), { icon: 'close' });
  }
  row.append(main, actions);
  return row;
}

// An extension, in the extensions button's list: its icon and name, a click
// pressing its button (or, for one without, opening its page in the add-ons
// manager); and where it's pinned, at the end: the toolbar, and inside the
// address bar, each lit while it's there (a click pins it there, or back
// off). A right-click: its own menu.
const GENERIC_EXTENSION = 'chrome://mozapps/skin/extensions/extensionGeneric.svg';
/**
 * An extension's row in the extensions button's list: its icon and name, a
 * click pressing its button (or, for one without, opening its page in the
 * add-ons manager); and at its end, where it's pinned: the toolbar, and inside
 * the address bar, each lit while it's there (a click pins it there, or back
 * off). A right-click: its own menu.
 *
 * @param {MenuExtensionRow} e
 * @returns {HTMLElement}
 */
function extensionRow(e) {
  const row = document.createElement('div');
  row.className = `extension${e.enabled ? '' : ' off'}`;
  const main = document.createElement('button');
  main.className = 'item extension-main';
  main.dataset.key = `run:${e.id}`;
  main.innerHTML = '<img class="ext-icon" alt="" draggable="false"><span class="label" dir="auto"></span>';
  const img = /** @type {HTMLImageElement} */ (main.querySelector('.ext-icon'));
  img.addEventListener('error', () => (img.src = GENERIC_EXTENSION), { once: true });
  img.src = (matchMedia('(prefers-color-scheme: dark)').matches ? e.iconDark : e.icon) || GENERIC_EXTENSION;
  main.querySelector('.label').textContent = e.name;
  // (Not allowed in the tab in front, or with no button: said at its end.)
  const hint = e.keptOut
    ? t('shell-menu-extension-kept-out', { kind: e.keptOut })
    : e.hasButton
      ? ''
      : t('shell-menu-extension-no-button');
  if (hint) {
    main.insertAdjacentHTML('beforeend', '<span class="hint"></span>');
    main.querySelector('.hint').textContent = hint;
  }
  if (!e.hasButton) main.title = t('shell-menu-extension-manage', { name: e.name });
  main.addEventListener('click', () => menu.choose('run', e.id));
  const actions = document.createElement('div');
  actions.className = 'actions';
  /**
   * A button added to its row that pins it somewhere, lit while it's there.
   *
   * @param {string} type what's told to the window when it's pressed
   * @param {string} label what pinning it there is called
   * @param {string} unpin what taking it back off is called
   * @param {string} icon one of ICONS' names
   * @param {boolean} on whether it's pinned there
   */
  const pin = (type, label, unpin, icon, on) => {
    const button = document.createElement('button');
    button.className = `action${on ? ' on' : ''}`;
    button.dataset.key = `${type}:${e.id}`;
    button.title = on ? unpin : label;
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', t('shell-menu-action-on', { action: label, name: e.name }));
    button.innerHTML = svg(ICONS[icon]);
    button.addEventListener('click', () => menu.choose(type, e.id));
    actions.append(button);
  };
  if (e.hasButton) {
    pin(
      'pin-toolbar',
      t('shell-menu-extension-pin-toolbar'),
      t('shell-menu-extension-unpin-toolbar'),
      'pin',
      e.place === 'toolbar',
    );
    pin(
      'pin-address',
      t('shell-menu-extension-pin-address'),
      t('shell-menu-extension-unpin-address'),
      'pin-address',
      e.place === 'address',
    );
  }
  // (Its own menu comes over the list, from it: menu.onLayer.)
  row.addEventListener('contextmenu', (ev) => {
    ev.preventDefault();
    layerFrom = main;
    menu.choose('context', JSON.stringify({ id: e.id, x: ev.clientX, y: ev.clientY }));
  });
  row.append(main, actions);
  return row;
}

/**
 * The line under a download in the downloads menu: how far it's got, or
 * what happened to it.
 *
 * @param {MenuDownloadRow} d a download, as the downloads list has it
 * @returns {string|HTMLElement}
 */
function downloadDetail(d) {
  if (d.torrent) return DownloadText.torrent(d);
  if (d.dangerous)
    return t(
      /** @type {Record<string, string>} */ ({
        insecure: 'shell-menu-download-insecure',
        flagged: 'shell-menu-download-flagged',
      })[d.risk] ?? 'shell-menu-download-harmful',
    );
  switch (d.state) {
    case 'progressing': {
      if (!(d.total > 0)) return DownloadText.size(d.received);
      const got = { received: DownloadText.size(d.received), total: DownloadText.size(d.total) };
      return d.speed > 0
        ? t('shell-menu-download-progress-left', {
            ...got,
            left: DownloadText.timeLeft((d.total - d.received) / d.speed),
          })
        : t('shell-menu-download-progress', got);
    }
    case 'completed':
      return DownloadText.line([DownloadText.size(d.total), DownloadText.site(d.host)]);
    case 'cancelled':
      return t('shell-menu-download-cancelled');
    case 'gone':
      return t('shell-menu-download-gone');
    case 'blocked':
      return t('shell-menu-download-blocked');
    default:
      return t('shell-menu-download-failed');
  }
}

/**
 * A tab menu's volume row as the model has it now: its slider, its level and
 * its speaker. Nothing in a menu without one.
 */
function updateVolume() {
  const row = /** @type {HTMLElement|null} */ (panel.querySelector('.volume'));
  if (!row || !model) return;
  const level = Math.round(model.volume * 100);
  const slider = row.querySelector('input');
  if (document.activeElement !== slider || Number(slider.value) !== level) slider.value = String(level);
  showLevel(row, level, model.muted);
}

/**
 * A volume row showing `level`: the slider's fill, the percentage, and the
 * speaker (its icon, and whether pressing it mutes or unmutes).
 *
 * @param {HTMLElement} row
 * @param {number} level 0 to 100
 * @param {boolean} muted
 */
function showLevel(row, level, muted) {
  row.classList.toggle('muted', muted);
  row.querySelector('input').style.setProperty('--fill', `${level}%`);
  row.querySelector('.level').textContent = t('shell-percent', { value: level });
  const mute = row.querySelector('.mute');
  mute.innerHTML = svg(muted || level === 0 ? SPEAKER.muted : level < 50 ? SPEAKER.low : SPEAKER.high);
  mute.setAttribute('aria-label', t(muted ? 'shell-tab-unmute' : 'shell-tab-mute'));
}

/**
 * At the pointer, running on from it to the right (to the left in a
 * right-to-left language), flipped to the other side where it would run off
 * the window, or its screen (area). (`el`: the menu's own box, or the one
 * over it, `layer`.)
 *
 * @param {{ x: number, y: number }} point
 * @param {HTMLElement} [el=panel]
 */
function place(point, el = panel) {
  el.hidden = false;
  const { width, height } = el.getBoundingClientRect();
  const b = bounds();
  const leftward = rtl() ? point.x - width >= b.left : point.x + width > b.right;
  const flipY = point.y + height > b.bottom;
  const x = leftward ? Math.max(b.left, point.x - width) : Math.min(point.x, Math.max(b.left, b.right - width));
  const y = flipY ? Math.max(b.top, point.y - height) : point.y;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
}

// Anywhere outside the menu closes it, as does Esc.
// (Where, and with which button: a press on the tab strip's empty space goes
// on to move the window, Shell.pressThrough.)
// (A question that stays: it keeps the keyboard, and the window's told all the
// same: the window's buttons and its title bar go on working, Shell.pressBeside.)
// (One on the menus beneath the one over them: only that one put away, the
// press going no further, as in Firefox's.)
document.addEventListener('mousedown', (e) => {
  eaten = false;
  if (
    layer &&
    /** @type {Element} */ (e.target).closest?.('#panel, .submenu') &&
    !(/** @type {Element} */ (e.target).closest('.layer, .of-layer'))
  ) {
    e.preventDefault();
    eaten = true;
    return closeSubmenus(Number(layer.dataset.depth));
  }
  if (/** @type {Element} */ (e.target).closest?.('#panel, .submenu')) return;
  if (model?.dialog?.stays) e.preventDefault();
  menu.close({ x: e.clientX, y: e.clientY, button: e.button });
});
for (const type of ['click', 'auxclick']) {
  document.addEventListener(
    type,
    (e) => {
      if (!eaten) return;
      eaten = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );
}
// (Pressed beside one that stays: it's still to be answered.)
menu.onNudge(() => {
  panel.classList.remove('nudged');
  panel.getBoundingClientRect(); // (from its start, if it's at it)
  panel.classList.add('nudged');
});
panel.addEventListener('animationend', (e) => {
  if (e.target === panel) panel.classList.remove('nudged');
});
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Up and down move between the items (the slider counts as one); left and
// right on the slider change the volume, as usual.
document.addEventListener('keydown', (e) => {
  // (In a submenu: Esc, or the arrow back towards the menu it's from (left,
  // or right in a right-to-left language), back to the item it's from; the
  // other arrow, on one with a submenu, into it. In the menu over the others,
  // Esc alone puts it away, back to the item right-clicked.)
  const level = /** @type {Submenu} */ (document.activeElement?.closest?.('[data-depth]') ?? panel);
  const depth = Number(level.dataset.depth);
  const [back, into] = rtl() ? ['ArrowRight', 'ArrowLeft'] : ['ArrowLeft', 'ArrowRight'];
  if ((e.key === 'Escape' || (e.key === back && level !== layer)) && depth > 0) {
    e.preventDefault();
    const opener = level.opener;
    closeSubmenus(depth);
    opener?.focus();
    return undefined;
  }
  if (e.key === into && /** @type {ItemButton|null} */ (document.activeElement)?.submenu) {
    e.preventDefault();
    return openSubmenu(/** @type {ItemButton} */ (document.activeElement), { focus: true });
  }
  if (e.key === 'Escape') return menu.close();
  // Enter in a question answers it with its first (primary) answer, from
  // wherever in it the keyboard is (a field, a choice); a button takes it
  // as itself.
  // (Not one a page can bring up by itself: there, only a button takes it.)
  if (
    model?.dialog &&
    e.key === 'Enter' &&
    !model.dialog.unasked &&
    !(/** @type {Element} */ (e.target).closest('.dialog-button, .dialog-pick, .swatch'))
  ) {
    e.preventDefault();
    const primary = /** @type {HTMLElement|null} */ (panel.querySelector('.dialog-button.primary'));
    if (primary) answer(primary.dataset.id);
    return;
  }
  // A profile's colours: left and right choose the one beside. (The
  // picture before there is one: only gone to, for Enter or Space to pick
  // one from a file.)
  if (
    model?.dialog &&
    (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
    /** @type {Element} */ (e.target).closest('.swatch')
  ) {
    e.preventDefault();
    const swatches = [.../** @type {NodeListOf<HTMLElement>} */ (panel.querySelectorAll('.swatch'))];
    const at = swatches.indexOf(/** @type {HTMLElement} */ (document.activeElement));
    const next = swatches[(at + (e.key === into ? 1 : -1) + swatches.length) % swatches.length];
    next?.focus();
    if (next && (next.dataset.look !== 'picture' || next.querySelector('img'))) next.click();
    return;
  }
  // A question's answers, side by side: left and right move between them.
  if (
    model?.dialog &&
    (e.key === 'ArrowLeft' || e.key === 'ArrowRight') &&
    /** @type {Element} */ (e.target).closest('.dialog-button')
  ) {
    e.preventDefault();
    const buttons = [.../** @type {NodeListOf<HTMLElement>} */ (panel.querySelectorAll('.dialog-button'))];
    const at = buttons.indexOf(/** @type {HTMLElement} */ (document.activeElement));
    buttons[(at + (e.key === into ? 1 : -1) + buttons.length) % buttons.length]?.focus();
    return;
  }
  if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
  // (Profiles to pick one of: up and down move between them.)
  if (model?.dialog && /** @type {Element} */ (e.target).closest('.dialog-pick')) {
    e.preventDefault();
    const picks = [.../** @type {NodeListOf<HTMLElement>} */ (panel.querySelectorAll('.dialog-pick'))];
    const at = picks.indexOf(/** @type {HTMLElement} */ (document.activeElement));
    picks[(at + (e.key === 'ArrowDown' ? 1 : -1) + picks.length) % picks.length]?.focus();
    return;
  }
  if (model?.dialog) return; // (a question's fields and choices move as they do)
  e.preventDefault();
  const stops = [.../** @type {NodeListOf<HTMLElement>} */ (level.querySelectorAll(STOPS))];
  const at = stops.indexOf(/** @type {HTMLElement} */ (document.activeElement));
  const next = stops[(at + (e.key === 'ArrowDown' ? 1 : -1) + stops.length) % stops.length];
  next?.focus();
});
