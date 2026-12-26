// @ts-check
/**
 * @file
 * The settings page (modules/Settings.sys.mjs keeps them): one section at a
 * time, chosen down the side or by the address's fragment (#privacy,
 * #privacy/clear, #sites/example.com), and the search finds settings in all of
 * them. Each control says what it changes (data-setting) or does (data-act);
 * what's shown is always what's so: the page is told whenever anything changes,
 * from here or anywhere else (the command palette, a site's menu, another
 * window). (window.settings: pages/bridge/settings.js.)
 *
 * Its scripts are this folder's, loaded by settings.html in this order, each
 * one using what those before it define as it loads (and any of them once the
 * page has): base.js, values.js, accent.js, controls.js, dns.js, durations.js,
 * changing.js, clear-data.js, panels.js, adblock.js, tracking.js,
 * spellcheck.js, sites.js, gaming.js, agents.js, updates.js, changelog.js,
 * shortcuts.js, sections.js, search.js, and start.js, which starts the page.
 *
 * Here, what they all share: an element found by its id, one made, a chevron
 * drawn; the sections, the times, and the state as last told.
 */

/**
 * The element with this id: what the page's HTML says it is (a button, a text
 * field...).
 *
 * @type {ElementById}
 */
const $ = (id) => /** @type {*} */ (document.getElementById(id));

const SECTIONS = [
  'general',
  'tabs',
  'sidebar',
  'panels',
  'shortcuts',
  'privacy',
  'adblock',
  'sites',
  'languages',
  'downloads',
  'gaming',
  'agents',
  'newtab',
  'about',
];
const BLUR_EVERY = 80; // ms: the new tab page follows the slider this often
const DAY = 24 * 60 * 60 * 1000;
/** @type {Record<string, number>} */
const SINCE = { hour: 60 * 60 * 1000, day: DAY, week: 7 * DAY, month: 28 * DAY };
/** @type {Record<string, number>} */
const UNIT_MS = { seconds: 1000, minutes: 60 * 1000, hours: 60 * 60 * 1000, days: DAY }; // (as core/rest-times.js has them; and days)
// Times kept within more than their number field says, in ms (as
// Shields.sys.mjs has them): one past is shown as the nearest that can be.
/** @type {Record<string, number[]>} */
const DURATION_LIMITS = { adblockUpdateEvery: [5 * UNIT_MS.minutes, 30 * DAY] };

/** @type {SettingsState|null} */
let state = null;
let route = { section: 'general', sub: '' };
let query = '';

/**
 * A new `tag` element, with its class and its text if they're given.
 *
 * @template {keyof HTMLElementTagNameMap} Tag
 * @param {Tag} tag
 * @param {string} [className='']
 * @param {string} [text='']
 * @returns {HTMLElementTagNameMap[Tag]} a button for 'button', and so on
 */
function el(tag, className = '', text = '') {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/**
 * The small arrow at the end of a row that opens a page of its own.
 *
 * @returns {SVGElement}
 */
function chevron() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'm6.25 4.5 3.5 3.5-3.5 3.5');
  svg.append(path);
  return svg;
}
