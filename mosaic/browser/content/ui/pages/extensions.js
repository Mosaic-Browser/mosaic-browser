// @ts-check
/**
 * @file
 * The extensions page: every extension installed, a card each, which opens
 * for its settings (where its button shows, private windows, updates...)
 * and its permissions; and their keyboard shortcuts. Chosen down the side
 * or by the address's fragment (#shortcuts; #<an extension's id>: its card,
 * opened); the search finds them by name. What's shown is always what's so:
 * the page is told whenever anything about them changes, from here or
 * anywhere else (the extensions button's list, a pinned button's menu,
 * another window). (window.extensions: bridge/extensions.js; $, element and
 * svg: elements.js.)
 */

const STATUS_FOR = 5000; // ms a tool's result ("Your extensions are up to date") shows
const REFRESH_AFTER = 80; // ms: changes that come together are shown once
const GENERIC_ICON = 'chrome://mozapps/skin/extensions/extensionGeneric.svg';
// Where its button shows; how it's updated (each with its label's id).
/** @type {[string|null, string][]} */
const PLACES = [
  ['toolbar', 'extensions-place-toolbar'],
  ['address', 'extensions-place-address'],
  [null, 'extensions-place-list'],
];
/** @type {[string|null, string][]} */
const UPDATES = [
  ['default', 'extensions-updates-default'],
  ['on', 'extensions-updates-on'],
  ['off', 'extensions-updates-off'],
];
// The keys a shortcut can have, as Firefox's add-ons manager names them.
const KEYS = new Set([
  ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789',
  ...[
    'Home',
    'End',
    'PageUp',
    'PageDown',
    'Insert',
    'Delete',
    'Up',
    'Down',
    'Left',
    'Right',
    'Comma',
    'Period',
    'Space',
  ],
  ...['MediaNextTrack', 'MediaPlayPause', 'MediaPrevTrack', 'MediaStop'],
  ...Array.from({ length: 19 }, (_, i) => `F${i + 1}`),
]);

let route = 'list';
let query = '';
/** @type {ExtensionSummary[]} */
let list = []; // every extension (Extensions.summary)
/** @type {ExtensionCommands[]} */
let shortcuts = []; // every running one's commands
const opened = new Map(); // id -> its details, for each card open (null while they're coming)
const notes = new Map(); // id -> what its "Check now" found, for a while
const errors = new Map(); // "id\ncommand" -> why its new shortcut can't be had
/** @type {{ id: string, name: string, button: HTMLElement }|null} */
let recording = null; // the keys being taken for a command
/** @type {string|null} */
let toShow = null; // the card to bring into sight once it's drawn
let refreshing = 0;
/** @type {number|null} */
let refreshTimer = null;
/** @type {number|null} */
let statusTimer = null;

// ---- Where it is --------------------------------------------------------------

/**
 * Where the page is, from the address's fragment: the shortcuts (#shortcuts),
 * or the list, with an extension's card opened and brought into sight (#<its
 * id>). The side's links and the search say so, and what's there is asked for
 * and drawn (`refresh`).
 */
function showRoute() {
  const hash = decodeURIComponent(location.hash.slice(1));
  route = hash === 'shortcuts' ? 'shortcuts' : 'list';
  for (const a of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('nav a')))
    a.classList.toggle('on', a.dataset.section === route);
  $('list').hidden = route !== 'list';
  $('shortcuts').hidden = route !== 'shortcuts';
  const placeholder = route === 'list' ? t('extensions-search') : t('extensions-search-shortcuts');
  $('search').placeholder = placeholder;
  $('search').setAttribute('aria-label', placeholder);
  // (An extension's: its card, opened, in sight.)
  if (route === 'list' && hash) {
    opened.set(hash, opened.get(hash) ?? null);
    toShow = hash;
  }
  refresh();
}
window.addEventListener('hashchange', showRoute);
extensions.onGo((section) => {
  const wanted = section ? `#${encodeURIComponent(section)}` : '';
  if (location.hash === wanted || (!wanted && !location.hash)) showRoute();
  else location.hash = wanted;
});

// ---- What's so ------------------------------------------------------------------

/**
 * What's so, asked for and drawn again: the shortcuts, or the list with the
 * details of each card that's open (one whose extension is gone closes). An
 * answer a later call has overtaken is dropped.
 */
async function refresh() {
  const run = ++refreshing;
  if (route === 'shortcuts') {
    const next = (await extensions.shortcuts()) ?? [];
    if (run !== refreshing) return;
    shortcuts = next;
    renderShortcuts();
    return;
  }
  const next = (await extensions.list()) ?? [];
  const details = new Map();
  for (const id of opened.keys()) {
    if (next.some((e) => e.id === id)) details.set(id, await extensions.details(id));
  }
  if (run !== refreshing) return;
  list = next;
  opened.clear();
  for (const [id, d] of details) if (d) opened.set(id, d);
  renderList();
}

/**
 * A refresh in a moment (REFRESH_AFTER): changes that come together are shown
 * once.
 */
function refreshSoon() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(refresh, REFRESH_AFTER);
}
extensions.onChanged(refreshSoon);

/**
 * A tool's result, under the search for a few seconds.
 *
 * @param {string} text '': none shown
 */
function say(text) {
  const el = $('status');
  el.textContent = text;
  el.hidden = !text;
  clearTimeout(statusTimer);
  if (text) statusTimer = setTimeout(() => (el.hidden = true), STATUS_FOR);
}

// ---- Pieces --------------------------------------------------------------------------

/**
 * An extension's icon, from `src`: the generic one if there's none, or if it
 * can't be loaded.
 *
 * @param {string|null} src
 * @returns {HTMLImageElement}
 */
function icon(src) {
  const img = element('img', 'ext-icon');
  img.alt = '';
  img.draggable = false;
  img.addEventListener('error', () => img.src !== GENERIC_ICON && (img.src = GENERIC_ICON), { once: true });
  img.src = src || GENERIC_ICON;
  return img;
}

/**
 * A setting's row: what it is, a line about it, and its controls.
 *
 * @param {string} label
 * @param {string} about '': no line about it
 * @param {...HTMLElement} controls falsy ones are left out
 * @returns {HTMLElement}
 */
function row(label, about, ...controls) {
  const el = element('div', 'row');
  const text = element('div', 'text');
  text.append(element('div', 'label', label));
  if (about) text.append(element('div', 'about', about));
  el.append(text, ...controls.filter(Boolean));
  return el;
}

/**
 * A switch (`key`: which, so the keyboard stays on it as the page is
 * drawn again); `act(on)` as it's flipped.
 *
 * @param {boolean} checked
 * @param {string} label what a screen reader says it is
 * @param {string} key
 * @param {(on: boolean) => void} act
 * @param {object} [options]
 * @param {boolean} [options.disabled=false]
 * @returns {HTMLInputElement}
 */
function toggle(checked, label, key, act, { disabled = false } = {}) {
  const input = element('input', 'toggle');
  input.type = 'checkbox';
  input.checked = checked;
  input.disabled = disabled;
  input.dataset.key = key;
  input.setAttribute('aria-label', label);
  input.addEventListener('change', () => act(input.checked));
  return input;
}

/**
 * One of a few, side by side (`options`: [value, its label's id]).
 *
 * @param {Array<[string|null, string]>} options
 * @param {string|null} value the one chosen now
 * @param {string} label what a screen reader says the group is
 * @param {string} key which, so the keyboard stays on it as the page is drawn
 *   again
 * @param {(value: string|null) => void} act called with the value chosen, when
 *   another is
 * @returns {HTMLElement}
 */
function segmented(options, value, label, key, act) {
  const group = element('div', 'segmented');
  group.setAttribute('role', 'radiogroup');
  group.setAttribute('aria-label', label);
  for (const [option, text] of options) {
    const button = element('button', '', t(text));
    button.type = 'button';
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', String(option === value));
    button.dataset.key = `${key}:${option}`;
    // (Chosen at once, before the browser says so: a quick click on
    // another counts, as does one back.)
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-checked') === 'true') return;
      for (const other of group.children) other.setAttribute('aria-checked', String(other === button));
      act(option);
    });
    group.append(button);
  }
  return group;
}

/**
 * A button saying `text`; `act` as it's clicked (`key`: which, so the keyboard
 * stays on it as the page is drawn again).
 *
 * @param {string} text
 * @param {string} key
 * @param {(event: MouseEvent) => void} act
 * @param {object} [options]
 * @param {string} [options.className='button']
 * @returns {HTMLButtonElement}
 */
function button(text, key, act, { className = 'button' } = {}) {
  const el = element('button', className, text);
  el.type = 'button';
  el.dataset.key = key;
  el.addEventListener('click', act);
  return el;
}

/**
 * Drawn again, the keyboard stays where it was (each control has a key).
 *
 * @param {() => void} draw
 */
function keepingFocus(draw) {
  const key = /** @type {HTMLElement|null} */ (document.activeElement)?.dataset?.key;
  draw();
  if (key)
    /** @type {HTMLElement|null} */ (document.querySelector(`[data-key="${CSS.escape(key)}"]`))?.focus({
      focusVisible: false,
    });
}

/**
 * Whether any of `texts` has what's searched for (in any case); always, when
 * nothing is.
 *
 * @param {...string} texts
 * @returns {boolean}
 */
const matches = (...texts) =>
  !query ||
  texts.some((t) =>
    String(t ?? '')
      .toLowerCase()
      .includes(query.toLowerCase()),
  );

// ---- Your extensions ---------------------------------------------------------------

/**
 * The list drawn: a card for each extension whose name or description matches
 * the search (or what to say when there are none), the keyboard kept where it
 * was. A card the address asked for is brought into sight once its details are
 * here.
 */
function renderList() {
  const shown = list.filter((e) => matches(e.name, e.description));
  keepingFocus(() => $('cards').replaceChildren(...shown.map(card)));
  $('empty').hidden = shown.length > 0;
  $('empty-text').textContent = list.length ? t('extensions-none-match', { query }) : t('extensions-none');
  $('empty-find').textContent = list.length ? t('extensions-search-amo') : t('extensions-find');
  if (toShow && opened.get(toShow)) {
    document.querySelector(`.card[data-id="${CSS.escape(toShow)}"]`)?.scrollIntoView({ block: 'center' });
    toShow = null;
  }
}

/**
 * An extension's card: its top (pressed, it opens or closes), and opened,
 * what's in it.
 *
 * @param {ExtensionSummary} e an extension, as `extensions.list` gives it
 * @returns {HTMLElement}
 */
function card(e) {
  const details = opened.get(e.id);
  const el = element('div', `card${e.on ? '' : ' off'}${details ? ' open' : ''}`);
  el.dataset.id = e.id;
  const head = element('div', 'head');
  const opener = element('button', 'opener');
  opener.type = 'button';
  opener.dataset.key = `open:${e.id}`;
  opener.setAttribute('aria-expanded', String(Boolean(details)));
  const text = element('div', 'text');
  const name = nameElement('div', 'name', e.name);
  if (e.version) name.append(element('span', 'version', e.version));
  text.append(name);
  if (e.description) text.append(nameElement('div', 'description', e.description));
  if (e.notice) text.append(element('div', `notice ${e.notice.level}`, e.notice.text));
  const chevron = svg(['m4.5 6.25 3.5 3.5 3.5-3.5']);
  chevron.classList.add('chevron');
  opener.append(icon(e.icon), text, chevron);
  opener.addEventListener('click', () => {
    if (opened.has(e.id)) opened.delete(e.id);
    else opened.set(e.id, null);
    refresh();
  });
  // (Drawn again once it's done: switching on may be turned down, in its
  // question of what it may do, leaving it as it was.)
  const flip = (/** @type {boolean} */ on) =>
    Promise.resolve(extensions.act('switch', e.id, on))
      .catch(() => {})
      .then(refresh);
  head.append(
    opener,
    toggle(e.on, t('extensions-switch', { name: e.name }), `switch:${e.id}`, flip, { disabled: !e.canSwitch }),
  );
  el.append(head);
  if (details) el.append(cardBody(details));
  return el;
}

/**
 * Opened: where its button shows, where it runs (private tabs, Tor tabs,
 * sandboxes) and whether on restricted sites, how it's updated, what it may
 * do (and what it may once allowed), who made it, and its options and
 * removing it.
 *
 * @param {ExtensionDetails} d its details (`extensions.details`)
 * @returns {HTMLElement}
 */
function cardBody(d) {
  const body = element('div', 'body');
  /** @type {(type: string, arg?: *) => Promise<*>} */
  const act = (type, arg) => extensions.act(type, d.id, arg);
  if (d.hasButton) {
    body.append(
      row(
        t('extensions-its-button'),
        t('extensions-its-button-about'),
        segmented(PLACES, d.place, t('extensions-its-button-place'), `place:${d.id}`, (place) => act('pin', place)),
      ),
    );
  }
  body.append(placesRow(d));
  if (d.restricted !== null) {
    body.append(
      row(
        t('extensions-restricted'),
        t('extensions-restricted-about'),
        toggle(d.restricted, t('extensions-restricted'), `restricted:${d.id}`, (on) => act('restricted', on)),
      ),
    );
  }
  if (d.updates !== null) {
    const note = notes.get(d.id);
    const check = button(t('extensions-check-now'), `check:${d.id}`, async () => {
      check.disabled = true;
      const found = await act('check-updates');
      notes.set(d.id, found ? t('extensions-check-now-found') : t('extensions-check-now-none'));
      setTimeout(() => notes.delete(d.id), STATUS_FOR);
      refresh();
    });
    body.append(
      row(
        t('extensions-updates'),
        note ?? t('extensions-updates-about'),
        segmented(UPDATES, d.updates, t('extensions-updates'), `updates:${d.id}`, (value) => act('updates', value)),
        check,
      ),
    );
  }
  body.append(...permissionRows(d));
  body.append(factsRow(d));
  const actions = element('div', 'row actions');
  if (d.options) actions.append(button(t('extensions-options'), `options:${d.id}`, () => act('options')));
  if (d.canRemove)
    actions.append(
      button(t('extensions-remove'), `remove:${d.id}`, () => act('remove'), { className: 'button danger' }),
    );
  if (actions.children.length) body.append(actions);
  return body;
}

/**
 * Where it runs besides your other tabs: private tabs (and private
 * windows, which go with them), Tor tabs, sandboxes; each a checkbox. Those
 * that aren't the user's to say (its maker's: never in private windows, or
 * always) can't be changed, and the line under says why.
 *
 * @param {ExtensionDetails} d its details (`extensions.details`)
 * @returns {HTMLElement}
 */
function placesRow(d) {
  const checks = element('div', 'checks');
  const check = (
    /** @type {string} */ kind,
    /** @type {string} */ label,
    /** @type {boolean} */ checked,
    /** @type {boolean} */ disabled,
  ) => {
    const el = element('label', 'check');
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.checked = checked;
    input.disabled = disabled;
    input.dataset.key = `access:${d.id}:${kind}`;
    input.addEventListener('change', () =>
      kind === 'private'
        ? extensions.act('private', d.id, input.checked)
        : extensions.act('access', d.id, { kind, on: input.checked }),
    );
    el.append(input, element('span', '', label));
    checks.append(el);
  };
  const never = d.privately === 'never';
  check(
    'private',
    t('extensions-runs-private'),
    d.privately === 'allowed' || d.privately === 'always',
    never || d.privately === 'always',
  );
  check('tor', t('extensions-runs-tor'), d.tor === true, d.tor === null);
  check('sandbox', t('extensions-runs-sandbox'), d.sandbox, false);
  const about = never
    ? t('extensions-runs-never')
    : d.privately === 'always'
      ? t('extensions-runs-always')
      : t('extensions-runs-about');
  return row(t('extensions-runs'), about, checks);
}

/**
 * What it may do, as Firefox says it; and what it may do once allowed,
 * each with a switch.
 *
 * @param {ExtensionDetails} d its details (`extensions.details`)
 * @returns {HTMLElement[]}
 */
function permissionRows(d) {
  const { required, dataCollection, optional } = d.permissions;
  const first = element('div', 'row');
  const text = element('div', 'text');
  text.append(element('div', 'label', t('extensions-can-do')));
  const said = [...required, ...(dataCollection ? [dataCollection] : [])];
  if (said.length) {
    const ul = element('ul', 'permissions');
    for (const line of said) ul.append(element('li', '', line));
    text.append(ul);
  } else if (!optional.length) {
    text.append(element('div', 'about', t('extensions-can-do-nothing')));
  }
  if (optional.length) text.append(element('div', 'about', t('extensions-can-do-if-allowed')));
  first.append(text);
  const rows = [first];
  for (const p of optional) {
    const el = element('div', 'row optional');
    el.append(
      element('div', 'text', p.label),
      toggle(p.granted, p.label, `permission:${d.id}:${p.type}:${p.key}`, (on) =>
        extensions.act('permission', d.id, { key: p.key, type: p.type, on }),
      ),
    );
    rows.push(el);
  }
  return rows;
}

/**
 * Its version, when it was last updated, who made it, its homepage; and
 * its full description, where it says more than its card does.
 *
 * @param {ExtensionDetails} d its details (`extensions.details`)
 * @returns {HTMLElement|DocumentFragment} a fragment (the full description's
 *   row, then the facts') when there's more to say
 */
function factsRow(d) {
  const el = element('div', 'row facts');
  const text = element('div', 'text');
  const facts = [
    d.version && t('extensions-version', { version: d.version }),
    d.updated &&
      t('extensions-updated', {
        date: new Date(d.updated).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }),
      }),
    d.author && t('extensions-author', { author: d.author }),
  ].filter(Boolean);
  for (const fact of facts) text.append(element('span', '', fact));
  if (d.homepage)
    text.append(
      button(t('extensions-homepage'), `homepage:${d.id}`, () => extensions.act('homepage', d.id), {
        className: 'link',
      }),
    );
  el.append(text);
  const more = String(d.fullDescription ?? '').trim();
  if (!more || more === d.description.trim()) return el;
  const wrap = document.createDocumentFragment();
  const about = element('div', 'row');
  about.append(element('div', 'text about', more));
  wrap.append(about, el);
  return wrap;
}

// ---- Keyboard shortcuts -----------------------------------------------------------------

/**
 * The shortcuts drawn: a card for each extension with a command that matches
 * the search (the extension's name, the command's description or its keys), or
 * what to say when there are none; the keyboard kept where it was. Not while a
 * command's keys are being taken.
 */
function renderShortcuts() {
  if (recording) return; // (drawn once the keys are taken)
  const shown = shortcuts
    .map((s) => ({ ...s, commands: s.commands.filter((c) => matches(s.name, c.description, c.shortcut)) }))
    .filter((s) => s.commands.length);
  keepingFocus(() => $('shortcut-cards').replaceChildren(...shown.map(shortcutCard)));
  $('shortcuts-empty').hidden = shown.length > 0;
  $('shortcuts-empty').textContent = shortcuts.length
    ? t('extensions-shortcuts-none-match', { query })
    : t('extensions-shortcuts-none');
}

/**
 * An extension's shortcuts: its icon and name, then a row for each command,
 * with its keys (pressed: new ones are taken, `record`), why new ones couldn't
 * be had or that another command has the same, and a link back to the
 * extension's own.
 *
 * @param {ExtensionCommands} s as `extensions.shortcuts` gives it
 * @returns {HTMLElement}
 */
function shortcutCard(s) {
  const el = element('div', 'card');
  const head = element('div', 'row extension-name');
  head.append(icon(s.icon), element('h3', '', s.name));
  el.append(head);
  for (const c of s.commands) {
    const r = element('div', 'row command');
    const text = element('div', 'text');
    text.append(element('div', 'label', c.description));
    const why = errors.get(`${s.id}\n${c.name}`);
    if (why) text.append(element('div', 'about error', why));
    else if (c.taken) text.append(element('div', 'about warning', t('extensions-shortcut-taken')));
    const keys = button(
      c.shortcut || t('extensions-shortcut-not-set'),
      `keys:${s.id}:${c.name}`,
      () => record(s.id, c.name, keys),
      { className: `keys${c.shortcut ? '' : ' none'}` },
    );
    keys.setAttribute(
      'aria-label',
      c.shortcut
        ? t('extensions-shortcut-change', { command: c.description, keys: c.shortcut })
        : t('extensions-shortcut-change-none', { command: c.description }),
    );
    keys.addEventListener('blur', () => recording?.button === keys && stopRecording());
    const reset = button(
      t('extensions-shortcut-reset'),
      `reset:${s.id}:${c.name}`,
      () => setShortcut(s.id, c.name, null),
      { className: 'link' },
    );
    reset.title = t('extensions-shortcut-reset-tip');
    r.append(text, keys, reset);
    el.append(r);
  }
  return el;
}

/**
 * The next keys pressed are the command's: shown as they're held; Esc
 * leaves it as it was, Backspace (or Delete) sets none.
 *
 * @param {string} id the extension's
 * @param {string} name the command's
 * @param {HTMLButtonElement} keys the command's keys, on the page
 */
function record(id, name, keys) {
  if (recording) stopRecording();
  recording = { id, name, button: keys };
  keys.classList.add('recording');
  keys.textContent = t('extensions-shortcut-press');
}

/**
 * No keys taken any more: the shortcuts drawn again, as they are. (Nothing, if
 * none were being.)
 */
function stopRecording() {
  if (!recording) return;
  recording = null;
  renderShortcuts();
}

document.addEventListener(
  'keydown',
  (e) => {
    if (!recording) return;
    if (e.key === 'Tab') return stopRecording();
    e.preventDefault();
    e.stopPropagation();
    if (e.key === 'Escape') return stopRecording();
    const held = [e.ctrlKey && 'Ctrl', e.altKey && 'Alt', e.shiftKey && 'Shift'].filter(Boolean);
    if (!held.length && (e.key === 'Backspace' || e.key === 'Delete'))
      return setShortcut(recording.id, recording.name, '');
    const key = keyOf(e);
    recording.button.textContent = [...held, key || '…'].join('+');
    if (key) setShortcut(recording.id, recording.name, [...held, key].join('+'));
    return undefined;
  },
  true,
);

/**
 * The key pressed as a shortcut names it ("A", "3", "F5", "Comma"...), or
 * '' for one that can't be had (or a modifier alone).
 *
 * @param {KeyboardEvent} e
 * @returns {string}
 */
function keyOf(e) {
  const ways = [
    () => String.fromCharCode(e.which), // (a letter)
    () => e.code.replace(/^(?:Key|Digit|Numpad|Arrow)/, ''), // (where it is: a letter on any keyboard's layout)
    () => e.key.replace(/^(?:Digit|Numpad|Arrow)/, ''),
    () => ({ ',': 'Comma', '.': 'Period', ' ': 'Space' })[e.key] ?? e.key,
  ];
  for (const way of ways) {
    const key = way();
    if (KEYS.has(key)) return key;
  }
  return '';
}

/**
 * `shortcut`: its keys ('' for none, null for the extension's own). The
 * browser says why not, if it can't be.
 *
 * @param {string} id the extension's
 * @param {string} name the command's
 * @param {string|null} shortcut as "Ctrl+Shift+U"
 */
async function setShortcut(id, name, shortcut) {
  const why = await extensions.act('shortcut', id, { name, shortcut });
  const which = `${id}\n${name}`;
  if (why) errors.set(which, String(why));
  else errors.delete(which);
  recording = null;
  refresh();
}

// ---- The tools, and the ways elsewhere -------------------------------------------------

$('search').addEventListener('input', () => {
  query = $('search').value.trim();
  if (route === 'list') renderList();
  else renderShortcuts();
});

$('check-updates').addEventListener('click', async () => {
  const check = $('check-updates');
  check.disabled = true;
  say(t('extensions-checking'));
  try {
    const found = await extensions.act('check-updates');
    say(found ? t('extensions-updating', { count: found }) : t('extensions-up-to-date'));
  } finally {
    check.disabled = false;
  }
});
$('install-file').addEventListener('click', () => extensions.act('install-file'));
$('empty-find').addEventListener('click', () => extensions.act('find', '', list.length ? query : ''));
for (const link of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.nav-link')))
  link.addEventListener('click', () => extensions.act(link.dataset.act));

showRoute();
