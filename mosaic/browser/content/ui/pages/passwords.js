// @ts-check
/**
 * @file
 * The Passwords page: every sign-in kept in the vault, a row each, which
 * opens to show its password, change it (or make up a strong one) and
 * delete it, and its two-factor code (now, and how long it's good for;
 * copied; added from what its site gave, or taken off); the addresses and payment cards kept there too (a card's
 * number shown only once the user's given the primary password again); a
 * checkup of weak and reused passwords; and the vault's
 * settings (locking by itself, Windows Hello, the recovery key, the primary
 * password, backups, importing). Chosen down the side or by the address's
 * fragment (#addresses, #cards, #checkup, #settings; #find=<text>: the
 * list, searched). Locked,
 * or with no vault yet, the list and the checkup are the way in instead:
 * the primary password's always asked in the window's own dialog, never
 * typed into this page. What's shown is always what's so: the page is told
 * whenever anything changes, here or anywhere else (a sign-in kept from a
 * site, the vault locking by itself). (window.passwords: bridge/passwords.js;
 * $, element and svg: elements.js.)
 */

/**
 * What's typed of a sign-in: the opened row's (it has a `guid`, and what it
 * `was`), or the one being added (it has an `origin`).
 *
 * @typedef {object} LoginDraft
 * @property {string} [guid] the opened sign-in's; the one being added has none
 * @property {string} [origin] the site of the one being added
 * @property {string} username
 * @property {string} password
 * @property {boolean} shown whether the password is shown
 * @property {string} problem why it couldn't be kept; '': nothing to say
 * @property {{ username: string, password: string }} [was] the opened one's, as
 *   they're kept
 * @property {string} [setup] a two-factor code's setup key, while one's being
 *   added: as it's typed
 * @property {string} [setupProblem] why that one couldn't be kept
 */
/**
 * An address or a card, where the page takes either: read as having the
 * fields of both (which it has, its `kind` says).
 *
 * @typedef {ListedAddress & ListedCard} ListedRecord
 */
/**
 * The address or card opened, or being added.
 *
 * @typedef {object} RecordDraft
 * @property {string} kind 'address' or 'card'
 * @property {string|null} guid null: one being added
 * @property {ListedRecord} [item] the one opened, as it's kept
 * @property {Record<string, *>} fields its fields, as they're typed
 * @property {string} problem why it couldn't be kept; '': nothing to say
 */

const STATUS_FOR = 6000; // ms what was just done ("Password copied") shows
const REFRESH_AFTER = 80; // ms: changes that come together are shown once
// How long the computer's idle, or the browser's unused, before it locks
// (minutes; 0: never for that), as it's said.
/** @type {[number, () => string][]} */
const AUTO_LOCK = [
  [1, () => t('passwords-lock-minutes', { count: 1 })],
  [5, () => t('passwords-lock-minutes', { count: 5 })],
  [15, () => t('passwords-lock-minutes', { count: 15 })],
  [30, () => t('passwords-lock-minutes', { count: 30 })],
  [60, () => t('passwords-lock-hours', { count: 1 })],
  [240, () => t('passwords-lock-hours', { count: 4 })],
  [0, () => t('passwords-lock-never')],
];
/** @type {Record<string, string[]>} */
const ICONS = {
  copyUser: [
    'M8 7.5a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5zM3.75 13.25c.5-2.25 2.2-3.5 4.25-3.5s3.75 1.25 4.25 3.5',
  ],
  copy: [
    'M5.5 5.5V3.75A1.25 1.25 0 0 1 6.75 2.5h5.5a1.25 1.25 0 0 1 1.25 1.25v5.5a1.25 1.25 0 0 1-1.25 1.25H10.5',
    'M3.75 5.5h5.5a1.25 1.25 0 0 1 1.25 1.25v5.5a1.25 1.25 0 0 1-1.25 1.25h-5.5A1.25 1.25 0 0 1 2.5 12.25v-5.5A1.25 1.25 0 0 1 3.75 5.5z',
  ],
  key: ['M7.6 8.4 13.5 2.5M11.25 4.75l1.75 1.75', 'M5.5 13.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z'],
  show: ['M1.75 8S4 3.75 8 3.75 14.25 8 14.25 8 12 12.25 8 12.25 1.75 8 1.75 8z', 'M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4z'],
  hide: [
    'M1.75 8S4 3.75 8 3.75c1.3 0 2.4.45 3.3 1.05M14.25 8S12 12.25 8 12.25c-1.3 0-2.4-.45-3.3-1.05',
    'M2.5 13.5l11-11',
  ],
  generate: [
    'M2.75 8a5.25 5.25 0 0 1 9.2-3.45M13.25 8a5.25 5.25 0 0 1-9.2 3.45',
    'M12.25 2.25v2.5h-2.5M3.75 13.75v-2.5h2.5',
  ],
  chevron: ['m4.5 6.25 3.5 3.5 3.5-3.5'],
  open: [
    'M9.5 2.5h4v4M13.5 2.5 7.75 8.25',
    'M12 9.5v2.75A1.25 1.25 0 0 1 10.75 13.5h-7A1.25 1.25 0 0 1 2.5 12.25v-7A1.25 1.25 0 0 1 3.75 4H6.5',
  ],
  code: ['M2.5 4.5h11a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1z', 'M4.75 7v2M8 7v2M11.25 7v2'],
  card: [
    'M3.25 3.5h9.5a1.5 1.5 0 0 1 1.5 1.5v6a1.5 1.5 0 0 1-1.5 1.5h-9.5a1.5 1.5 0 0 1-1.5-1.5V5a1.5 1.5 0 0 1 1.5-1.5z',
    'M1.75 6.5h12.5M4.5 10h2.5',
  ],
};

let route = 'list';
let query = '';
/** @type {VaultState|null} */
let state = null; // the vault and its settings (Passwords.state)
/** @type {ListedLogin[]} */
let logins = []; // every sign-in kept (Passwords.list), by site
/** @type {ListedAutofill} */
let autofill = { addresses: [], cards: [] }; // the addresses and cards kept (Autofill.list)
/** @type {RecordDraft|null} */
let record = null; // the address or card opened, or being added: { kind, guid, item, fields, problem }
/** @type {string|null} */
let openGuid = null; // the row opened
/** @type {LoginDraft|null} */
let draft = null; // what's being typed into the opened row: { guid, username, password, shown, problem, setup?, setupProblem? }
/** @type {{ guid: string, code: string, until: number, period: number }|null} */
let live = null; // the opened row's two-factor code: { guid, code, until (ms), period (ms) }
/** @type {number|null} */
let liveTimer = null;
/** @type {LoginDraft|null} */
let adding = null; // the one being added, as it's typed: { origin, username, password, shown, problem }
/** @type {string|null} */
let recoveryCode = null; // a recovery key just made: shown once
/** @type {string|null} */
let toShow = null; // the row to bring into sight once it's drawn
let refreshing = 0;
/** @type {number|null} */
let refreshTimer = null;
/** @type {number|null} */
let statusTimer = null;

// ---- Where it is --------------------------------------------------------------

/**
 * Where the page is, from the address's fragment: the addresses, the cards, the
 * checkup, the settings, or the list (#find=<text>: searched for it). An
 * address or card opened elsewhere closes; the side's links say where it is,
 * and what's so is asked for and drawn (`refresh`).
 */
function showRoute() {
  const hash = decodeURIComponent(location.hash.slice(1));
  if (hash.startsWith('find=')) {
    query = hash.slice(5);
    $('search').value = query;
    route = 'list';
  } else route = ['addresses', 'cards', 'checkup', 'settings'].includes(hash) ? hash : 'list';
  if (record && record.kind !== { addresses: 'address', cards: 'card' }[route]) record = null;
  for (const a of /** @type {NodeListOf<HTMLAnchorElement>} */ (document.querySelectorAll('nav a')))
    a.classList.toggle('on', a.dataset.section === route);
  refresh();
}
window.addEventListener('hashchange', showRoute);
passwords.onGo((section) => {
  // (Not what was searched for before, elsewhere.)
  query = '';
  $('search').value = '';
  if (location.hash === `#${section}`) showRoute();
  else location.hash = section;
});
passwords.onFind((text) => {
  query = text;
  $('search').value = text;
  if (location.hash) location.hash = '';
  else showRoute();
});

// ---- What's so ------------------------------------------------------------------

/**
 * What's so, asked for and drawn again (`render`): the vault's state and,
 * unlocked, the sign-ins (by site, then username), the addresses and the cards.
 * Not unlocked, everything opened or being typed is let go of; a row whose
 * sign-in, address or card is gone closes. An answer a later call has overtaken
 * is dropped.
 */
async function refresh() {
  const run = ++refreshing;
  const next = await passwords.state();
  const list = next?.status === 'unlocked' ? ((await passwords.list()) ?? []) : [];
  const kept =
    next?.status === 'unlocked'
      ? ((await passwords.autofill()) ?? { addresses: [], cards: [] })
      : { addresses: [], cards: [] };
  if (run !== refreshing) return;
  state = next;
  autofill = kept;
  if (record?.guid && !(record.kind === 'card' ? kept.cards : kept.addresses).some((item) => item.guid === record.guid))
    record = null;
  logins = list.sort((a, b) => a.site.localeCompare(b.site) || a.username.localeCompare(b.username));
  if (state?.status !== 'unlocked') {
    openGuid = null;
    draft = null;
    adding = null;
    recoveryCode = null;
    record = null;
  } else if (openGuid && !logins.some((l) => l.guid === openGuid)) {
    openGuid = null;
    draft = null;
  }
  render();
}

/**
 * A refresh in a moment (REFRESH_AFTER): changes that come together are shown
 * once. At once, while the page is out of sight.
 *
 * @returns {Promise<void>|undefined} the refresh, when it's done at once
 */
function refreshSoon() {
  clearTimeout(refreshTimer);
  // (Out of sight, its timers are slowed: at once, so nothing of them is
  // left on it once they're locked.)
  if (document.hidden) return refresh();
  refreshTimer = setTimeout(refresh, REFRESH_AFTER);
}
passwords.onChanged(refreshSoon);

// What was just done, under the search for a few seconds. (Always there,
// empty when there's nothing: a screen reader says what's put in it.)
$('status').hidden = false;
/**
 * What was just done, said under the search for a few seconds (and by a screen
 * reader).
 *
 * @param {string} text '': nothing said
 */
function say(text) {
  const el = $('status');
  el.textContent = text ?? '';
  clearTimeout(statusTimer);
  if (text) statusTimer = setTimeout(() => (el.textContent = ''), STATUS_FOR);
}

/**
 * The focused control (and where in it the caret is) found again once
 * `container` is drawn anew by `draw`: by its row, part, name and text, and
 * which of those alike it was.
 *
 * @param {HTMLElement} container
 * @param {() => void} draw
 */
function keepFocus(container, draw) {
  // (Read as a text field: its caret is asked for only if it has one.)
  const was = /** @type {HTMLInputElement|null} */ (document.activeElement);
  const inside = was && was !== document.body && container.contains(was);
  /**
   * What tells a control from the others: its tag, row, part, name and text.
   *
   * @param {HTMLElement} el
   * @returns {string}
   */
  const keyOf = (el) =>
    [
      el.tagName,
      /** @type {HTMLElement|null} */ (el.closest('[data-guid]'))?.dataset.guid ?? '',
      el.dataset.part ?? '',
      el.getAttribute('aria-label') ?? '',
      el.textContent,
    ].join('\n');
  /**
   * `container`'s controls that are alike by that (`key`), in their order.
   *
   * @param {string} key
   * @returns {HTMLInputElement[]}
   */
  const alike = (key) =>
    [
      .../** @type {NodeListOf<HTMLInputElement>} */ (
        container.querySelectorAll('button, input, select, a, [tabindex]')
      ),
    ].filter((el) => keyOf(el) === key);
  const key = inside ? keyOf(was) : null;
  const index = key ? alike(key).indexOf(was) : -1;
  /** @type {[number, number]|null} */
  const caret = inside && typeof was.selectionStart === 'number' ? [was.selectionStart, was.selectionEnd] : null;
  draw();
  if (!key || was.isConnected) return;
  const again = alike(key)[Math.max(0, index)];
  if (!again) return;
  again.focus();
  if (caret) {
    try {
      again.setSelectionRange(...caret);
    } catch {}
  }
}

// ---- Pieces --------------------------------------------------------------------------

/**
 * A button saying `label`; `onClick` as it's clicked.
 *
 * @param {string} label
 * @param {(event: MouseEvent) => void} onClick
 * @param {string} [className='button']
 * @returns {HTMLButtonElement}
 */
function button(label, onClick, className = 'button') {
  const el = element('button', className, label);
  el.type = 'button';
  el.addEventListener('click', onClick);
  return el;
}

/**
 * A button showing the icon `icon` (one of ICONS), `label` its tooltip and what
 * a screen reader says; `onClick` as it's clicked, the click going no further
 * (not to the row it's on).
 *
 * @param {string} icon
 * @param {string} label
 * @param {(event: MouseEvent) => void} onClick
 * @returns {HTMLButtonElement}
 */
function iconButton(icon, label, onClick) {
  const el = element('button', 'icon-button');
  el.type = 'button';
  el.title = label;
  el.setAttribute('aria-label', label);
  el.append(svg(ICONS[icon]));
  el.addEventListener('click', (event) => {
    event.stopPropagation();
    onClick(event);
  });
  return el;
}

/**
 * A setting's row: what it is, a line about it, and its controls.
 *
 * @param {string} label
 * @param {string|null} about null: no line about it
 * @param {...HTMLElement} controls
 * @returns {HTMLElement}
 */
function row(label, about, ...controls) {
  const el = element('div', 'row');
  const text = element('div', 'text');
  text.append(element('div', 'label', label));
  if (about) text.append(element('div', 'about', about));
  el.append(text, ...controls);
  return el;
}

/**
 * A switch, `label` what a screen reader says it is; `onChange(on, input)` as
 * it's flipped.
 *
 * @param {boolean} on
 * @param {string} label
 * @param {(on: boolean, input: HTMLInputElement) => void} onChange
 * @param {boolean} [disabled=false]
 * @returns {HTMLInputElement}
 */
function toggle(on, label, onChange, disabled = false) {
  const input = element('input', 'toggle');
  input.type = 'checkbox';
  input.checked = on;
  input.disabled = disabled;
  input.setAttribute('aria-label', label);
  input.addEventListener('change', () => onChange(input.checked, input));
  return input;
}

/**
 * When (`ms`) a sign-in was saved, last used...: said by `id`, or by
 * `never` for never.
 *
 * @param {number} ms 0: never
 * @param {string} id a message's id (passwords.ftl), given `date`
 * @param {string} never a message's id
 * @returns {string}
 */
function date(ms, id, never) {
  return ms
    ? t(id, { date: new Date(ms).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) })
    : t(never);
}

/**
 * What's wrong with a sign-in's password, said short (its row's flag) or
 * long (opened, and the checkup).
 *
 * @param {ListedLogin} login a sign-in, as `passwords.list` gives it
 * @param {boolean} [long=false]
 * @returns {string} '' if nothing is
 */
function weakness(login, long = false) {
  if (login.weak && login.reused)
    return long ? t('passwords-weak-reused', { count: login.reused }) : t('passwords-flag-weak-reused');
  if (login.weak) return long ? t('passwords-weak') : t('passwords-flag-weak');
  if (login.reused) return long ? t('passwords-reused', { count: login.reused }) : t('passwords-flag-reused');
  return '';
}

/**
 * Whether sign-in `login`'s site, address or username has what's searched for
 * (in any case); always, when nothing is.
 *
 * @param {ListedLogin} login a sign-in, as `passwords.list` gives it
 * @returns {boolean}
 */
function matches(login) {
  if (!query) return true;
  const q = query.toLowerCase();
  return (
    login.site.toLowerCase().includes(q) ||
    login.origin.toLowerCase().includes(q) ||
    login.username.toLowerCase().includes(q)
  );
}

// ---- Drawing ----------------------------------------------------------------------

/**
 * The page drawn for the vault's state and where it is. Locked, unreadable or
 * with no vault yet: the way in (but in the settings), and nothing of what was
 * kept left in the page. Unlocked: the list, the addresses, the cards or the
 * checkup. And over them, what's wrong: saving and filling switched off (and
 * why), Firefox's sign-ins that couldn't be moved in, the vault's file not
 * written.
 */
function render() {
  const vault = state?.status ?? 'none';
  const unlocked = vault === 'unlocked';
  const gated = !unlocked && route !== 'settings';
  $('locked').hidden = !(gated && vault === 'locked');
  $('welcome').hidden = !(gated && vault === 'none');
  $('unreadable').hidden = !(gated && vault === 'unreadable');
  $('use-recovery').hidden = !state?.ways?.recovery;
  $('list').hidden = !(unlocked && route === 'list');
  $('addresses').hidden = !(unlocked && route === 'addresses');
  $('cards').hidden = !(unlocked && route === 'cards');
  $('checkup').hidden = !(unlocked && route === 'checkup');
  $('settings').hidden = route !== 'settings';
  $('lock').hidden = !unlocked;
  $('lock-divider').hidden = !unlocked;
  $('broken').hidden = !state?.broken;
  if (state?.broken) $('broken').textContent = t('passwords-broken', { problems: state.broken });
  // (Firefox's sign-ins the vault couldn't take in: Passwords.moveFromFirefox.)
  if (!$('not-moved'))
    $('broken').after(
      Object.assign(document.createElement('p'), { id: 'not-moved', className: 'broken', hidden: true }),
    );
  $('not-moved').hidden = !(state?.notMoved > 0);
  if (state?.notMoved > 0) $('not-moved').textContent = t('passwords-not-moved', { count: state.notMoved });
  // (The vault's file not written, what's changed still only in memory: Vault.save.)
  if (!$('not-written'))
    $('not-moved').after(
      Object.assign(document.createElement('p'), { id: 'not-written', className: 'broken', hidden: true }),
    );
  $('not-written').hidden = !state?.notWritten;
  if (state?.notWritten) $('not-written').textContent = t('passwords-not-written');
  $('add').hidden = !(unlocked && ['list', 'addresses', 'cards'].includes(route));
  $('add').textContent = t(
    { addresses: 'passwords-add-address', cards: 'passwords-add-card' }[route] ?? 'passwords-add-login',
  );
  const searching = t(
    { addresses: 'passwords-search-addresses', cards: 'passwords-search-cards' }[route] ?? 'passwords-search-list',
  );
  $('search').placeholder = searching;
  $('search').setAttribute('aria-label', searching);
  /** @type {HTMLElement} */ ($('search').closest('.search')).hidden = !(unlocked && route !== 'settings');
  // (Locked: nothing of them left in the page, not even hidden.)
  if (!unlocked)
    for (const id of ['logins', 'adding', 'checkup-cards', 'addresses-body', 'cards-body']) $(id).replaceChildren();
  if (unlocked && route === 'list') renderList();
  if (unlocked && route === 'addresses') renderAutofill('address');
  if (unlocked && route === 'cards') renderAutofill('card');
  if (unlocked && route === 'checkup') renderCheckup();
  if (route === 'settings') renderSettings();
}

/** Every sign-in found, a row each; the one being added over them. */
function renderList() {
  const found = logins.filter(matches);
  $('list-title').textContent = logins.length
    ? t('passwords-list-title-count', { count: logins.length })
    : t('passwords-list-title');
  keepFocus($('list'), () => {
    $('logins').replaceChildren(...found.map(loginRow));
    $('logins').hidden = !found.length;
    const empty = $('list-empty');
    empty.hidden = Boolean(found.length);
    empty.textContent = logins.length ? t('passwords-list-none-match', { query }) : t('passwords-list-empty');
    $('adding').hidden = !adding;
    $('adding').replaceChildren(...(adding ? [addCard()] : []));
  });
  if (toShow) {
    document.querySelector(`[data-guid="${CSS.escape(toShow)}"]`)?.scrollIntoView({ block: 'center' });
    toShow = null;
  }
}

/**
 * A sign-in's row: its site and username (pressed, it opens or closes), what's
 * wrong with its password, and buttons to copy its two-factor code, its
 * username and its password. Opened, what's in it (`loginBody`).
 *
 * @param {ListedLogin} login a sign-in, as `passwords.list` gives it
 * @returns {HTMLElement}
 */
function loginRow(login) {
  const open = login.guid === openGuid;
  const el = element('div', `login${open ? ' open' : ''}`);
  el.dataset.guid = login.guid;
  const head = element('div', 'head');
  const opener = element('button', 'opener');
  opener.type = 'button';
  opener.dataset.part = 'opener';
  opener.setAttribute('aria-expanded', String(open));
  const text = element('span', 'text');
  text.append(
    element('span', 'site', login.site),
    login.username ? nameElement('span', 'user', login.username) : element('span', 'user', t('passwords-no-username')),
  );
  opener.append(element('span', 'letter', login.site.replace(/[^a-z0-9]/gi, '').charAt(0) || '?'), text);
  const flag = weakness(login);
  if (flag) opener.append(element('span', 'flag', flag));
  opener.addEventListener('click', () => toggleOpen(login.guid));
  head.append(opener);
  if (login.code) head.append(iconButton('code', t('passwords-copy-code'), () => copy(login.guid, 'code')));
  if (login.username)
    head.append(iconButton('copyUser', t('passwords-copy-username'), () => copy(login.guid, 'username')));
  head.append(iconButton('copy', t('passwords-copy-password'), () => copy(login.guid, 'password')));
  const chevron = svg(ICONS.chevron);
  chevron.classList.add('chevron');
  head.append(chevron);
  el.append(head);
  if (open && draft) el.append(loginBody(login));
  return el;
}

/**
 * Opened: its username and password (shown or not, made up, changed), its
 * site, its dates, what's wrong with it; deleting it.
 *
 * @param {ListedLogin} login the sign-in opened (`draft`: what's typed of it)
 * @returns {HTMLElement}
 */
function loginBody(login) {
  const body = element('div', 'body');
  body.append(row(t('passwords-username'), null, field(draft, 'username', { label: t('passwords-username') })));
  body.append(
    row(t('passwords-password'), null, field(draft, 'password', { label: t('passwords-password'), secret: true })),
  );
  body.append(codeRow(login));
  const facts = element('div', 'row facts');
  const site = button(login.origin.replace(/^https:\/\//, ''), () => passwords.act('open', login.origin), 'link');
  site.title = t('passwords-login-open', { origin: login.origin });
  facts.append(
    site,
    element('span', '', date(login.created, 'passwords-login-saved', 'passwords-login-saved-never')),
    element('span', '', date(login.used, 'passwords-login-used', 'passwords-login-used-never')),
    element('span', '', date(login.changed, 'passwords-login-changed', 'passwords-login-changed-never')),
  );
  body.append(facts);
  const wrong = weakness(login, true);
  if (wrong) {
    const warn = element('div', 'row warn');
    warn.append(
      element('span', 'text', wrong),
      button(t('passwords-change-on-site'), () => passwords.act('open', login.origin), 'link'),
    );
    body.append(warn);
  }
  const actions = element('div', 'row actions');
  const remove = button(
    t('passwords-delete'),
    async () => {
      if (await passwords.act('remove', login.guid)) say(t('passwords-deleted-login', { site: login.site }));
    },
    'button danger',
  );
  actions.append(remove, element('span', 'spacer'));
  if (draft.problem) actions.append(element('span', 'problem', draft.problem));
  const changed = draft.username !== draft.was.username || draft.password !== draft.was.password;
  const cancel = button(t('passwords-cancel'), () => toggleOpen(login.guid));
  const save = button(t('passwords-save'), () => saveDraft(login), 'button primary');
  save.disabled = !changed;
  actions.append(cancel, save);
  body.append(actions);
  return body;
}

/**
 * Its two-factor code: now, with how long it's good for, to copy; or, with
 * none, added from what its site gave (the setup key, or the otpauth://
 * link its QR code holds), typed or pasted here.
 *
 * @param {ListedLogin} login the sign-in opened
 * @returns {HTMLElement}
 */
function codeRow(login) {
  if (login.code) {
    const box = element('div', 'code-box');
    const digits = element('span', 'code-digits', live?.guid === login.guid ? spaced(live.code) : '··· ···');
    digits.dataset.part = 'code';
    const left = element('span', 'code-left');
    left.dataset.part = 'code-left';
    box.append(
      digits,
      left,
      iconButton('copy', t('passwords-copy-code'), () => copy(login.guid, 'code')),
      button(
        t('passwords-remove'),
        async () => {
          if (await passwords.act('remove-code', login.guid)) forgetCode();
        },
        'link',
      ),
    );
    if (live?.guid !== login.guid) fetchCode(login.guid);
    else tick();
    return row(t('passwords-code'), null, box);
  }
  if (draft.setup === undefined)
    return row(
      t('passwords-code'),
      t('passwords-code-none'),
      button(t('passwords-code-add'), () => {
        draft.setup = '';
        render();
        /** @type {HTMLElement|null} */ (document.querySelector('[data-part="setup"]'))?.focus();
      }),
    );
  const box = element('div', 'code-add');
  const input = element('input');
  input.type = 'text';
  input.value = draft.setup;
  input.placeholder = t('passwords-code-setup-placeholder');
  input.spellcheck = false;
  input.autocomplete = 'off';
  input.dataset.part = 'setup';
  input.setAttribute('aria-label', t('passwords-code-setup-label'));
  const add = button(
    t('passwords-add'),
    async () => {
      const problem = await passwords.act('set-code', { guid: login.guid, text: input.value });
      if (problem) {
        draft.setup = input.value;
        draft.setupProblem = problem;
        return render();
      }
      delete draft.setup;
      delete draft.setupProblem;
      forgetCode();
      say(t('passwords-code-kept', { site: login.site }));
    },
    'button primary',
  );
  add.disabled = !draft.setup.trim();
  input.addEventListener('input', () => {
    draft.setup = input.value;
    add.disabled = !input.value.trim();
  });
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !add.disabled) add.click();
    if (event.key === 'Escape') cancel.click();
  });
  const cancel = button(t('passwords-cancel'), () => {
    delete draft.setup;
    delete draft.setupProblem;
    render();
  });
  box.append(input, add, cancel);
  const about = draft.setupProblem || t('passwords-code-about');
  const el = row(t('passwords-code'), about, box);
  if (draft.setupProblem) el.querySelector('.about')?.classList.add('problem');
  return el;
}

/** (Its code as it was, let go of: a new setup key's isn't that one's.) */
function forgetCode() {
  live = null;
  clearInterval(liveTimer);
  liveTimer = null;
  render();
}

/**
 * "123 456", "1234 5678".
 *
 * @param {string} code six or eight digits; any other is left as it is
 * @returns {string}
 */
const spaced = (code) =>
  code.length === 6
    ? `${code.slice(0, 3)} ${code.slice(3)}`
    : code.length === 8
      ? `${code.slice(0, 4)} ${code.slice(4)}`
      : code;

/**
 * The opened row's code, asked for now (and again as each runs out).
 *
 * @param {string} guid the sign-in's
 */
async function fetchCode(guid) {
  const now = await passwords.act('code', guid).catch(/** @returns {null} */ () => null);
  if (openGuid !== guid) return;
  live = now ? { guid, code: now.code, until: Date.now() + now.remaining, period: now.period } : null;
  clearInterval(liveTimer);
  liveTimer = live ? setInterval(tick, 1000) : null;
  tick();
}

/**
 * Its code and how long it has left, drawn where they are (not the whole
 * list again: what's being typed elsewhere is left be); a new one once it's
 * run out.
 *
 * @returns {Promise<void>|undefined} the new code's asking, once this one's run
 *   out
 */
function tick() {
  const row = live && document.querySelector(`[data-guid="${CSS.escape(live.guid)}"]`);
  if (!row || openGuid !== live.guid) {
    clearInterval(liveTimer);
    liveTimer = null;
    return;
  }
  const left = Math.ceil((live.until - Date.now()) / 1000);
  if (left <= 0) return fetchCode(live.guid);
  const digits = row.querySelector('[data-part="code"]');
  if (digits) digits.textContent = spaced(live.code);
  const count = row.querySelector('[data-part="code-left"]');
  if (count) {
    count.textContent = t('passwords-code-left', { seconds: left });
    count.classList.toggle('ending', left <= 5);
  }
}

/**
 * One of a draft's fields; a password's shown or not, and can be made up.
 *
 * @param {LoginDraft} target the draft (`draft`, or `adding`), changed as it's
 *   typed
 * @param {'origin'|'username'|'password'} key which of its fields ('origin', 'username', 'password')
 * @param {object} options
 * @param {string} options.label what a screen reader says it is
 * @param {boolean} [options.secret=false] a password
 * @param {string} [options.placeholder='']
 * @returns {HTMLElement}
 */
function field(target, key, { label, secret = false, placeholder = '' }) {
  const box = element('div', 'field');
  const input = element('input', secret ? 'secret' : '');
  input.type = secret && !target.shown ? 'password' : 'text';
  input.value = target[key] ?? '';
  input.placeholder = placeholder;
  input.spellcheck = false;
  input.autocomplete = 'off';
  input.dataset.part = key;
  input.setAttribute('aria-label', label);
  input.addEventListener('input', () => {
    target[key] = input.value;
    target.problem = '';
    syncSave(box, target);
  });
  input.addEventListener('keydown', (event) => {
    // (Its own Save, in its row of actions: not another button of the same
    // look in between, a two-factor code's Add.)
    if (event.key === 'Enter')
      /** @type {HTMLElement|null} */ (
        box.closest('.body, .card')?.querySelector('.row.actions .button.primary:not(:disabled)')
      )?.click();
    if (event.key === 'Escape')
      /** @type {HTMLElement|null} */ (
        box.closest('.body, .card')?.querySelector('[data-cancel], .row.actions .button:not(.primary):not(.danger)')
      )?.click();
  });
  box.append(input);
  if (secret) {
    box.append(
      iconButton(
        target.shown ? 'hide' : 'show',
        target.shown ? t('passwords-hide-password') : t('passwords-show-password'),
        () => {
          target.shown = !target.shown;
          render();
          /** @type {HTMLElement|null} */ (
            document.querySelector(
              `${target.guid ? `[data-guid="${CSS.escape(target.guid)}"]` : '#adding'} [data-part="${key}"]`,
            )
          )?.focus();
        },
      ),
      iconButton('generate', t('passwords-generate'), async () => {
        target[key] = await passwords.generate();
        target.shown = true;
        target.problem = '';
        render();
      }),
    );
  }
  return box;
}

/**
 * (Save, once something's changed: without drawing it all again as it's typed.)
 *
 * @param {HTMLElement} box the field typed in
 * @param {LoginDraft} target its draft
 */
function syncSave(box, target) {
  const save = /** @type {HTMLButtonElement|null} */ (
    box.closest('.body, .card')?.querySelector('.row.actions .button.primary')
  );
  if (!save || !target) return;
  save.disabled = target.guid
    ? target.username === target.was.username && target.password === target.was.password
    : !target.password;
}

/**
 * Sign-in `guid`'s row opened (its password fetched, and a draft made of it to
 * change), any other closing; or closed, if it's the one open. If its password
 * can't be had, or it's gone, what's so is asked for again instead.
 *
 * @param {string} guid
 */
async function toggleOpen(guid) {
  live = null;
  if (openGuid === guid) {
    openGuid = null;
    draft = null;
    return render();
  }
  const password = await passwords.reveal(guid);
  const login = logins.find((l) => l.guid === guid);
  if (password === null || !login) return refresh();
  openGuid = guid;
  draft = {
    guid,
    username: login.username,
    password,
    shown: false,
    problem: '',
    was: { username: login.username, password },
  };
  render();
}

/**
 * The opened row's username and password kept as typed (`draft`): said so, and
 * the row closed; or why not, shown in it.
 *
 * @param {ListedLogin} login the sign-in opened
 */
async function saveDraft(login) {
  const problem = await passwords.act('edit', { guid: login.guid, username: draft.username, password: draft.password });
  if (problem) {
    draft.problem = problem;
    return render();
  }
  say(t('passwords-saved-login', { site: login.site }));
  openGuid = null;
  draft = null;
  refresh();
}

/**
 * What `type` came to, said; or, if it failed with nothing to say, that it did.
 *
 * @param {string} type as `passwords.act` takes it
 * @param {*} [arg=null]
 * @returns {Promise<*>} what to say (a sentence), or nothing
 */
function actSaying(type, arg = null) {
  return passwords.act(type, arg).catch(() => t('passwords-try-again'));
}

/**
 * Sign-in `guid`'s username, password or two-factor code copied, and said so.
 *
 * @param {string} guid
 * @param {string} what 'username', 'password' or 'code'
 */
async function copy(guid, what) {
  if (!(await passwords.act('copy', { guid, what }))) return;
  say(
    what === 'password'
      ? t('passwords-copied-password')
      : what === 'code'
        ? t('passwords-copied-code')
        : t('passwords-copied-username'),
  );
}

/**
 * Adding one: its site, username and password (`adding`, its own draft:
 * one opened meanwhile has another).
 *
 * @returns {HTMLElement}
 */
function addCard() {
  const draft = adding;
  const card = element('div', 'card');
  card.append(element('div', 'row title-row', t('passwords-add-login-title')));
  card.append(
    row(t('passwords-site'), null, field(draft, 'origin', { label: t('passwords-site'), placeholder: 'example.com' })),
  );
  card.append(row(t('passwords-username'), null, field(draft, 'username', { label: t('passwords-username') })));
  card.append(
    row(t('passwords-password'), null, field(draft, 'password', { label: t('passwords-password'), secret: true })),
  );
  const actions = element('div', 'row actions');
  actions.append(element('span', 'spacer'));
  if (draft.problem) actions.append(element('span', 'problem', draft.problem));
  const cancel = button(t('passwords-cancel'), () => {
    adding = null;
    render();
  });
  cancel.dataset.cancel = '';
  const save = button(
    t('passwords-save'),
    async () => {
      const problem = await passwords.act('add', {
        origin: draft.origin,
        username: draft.username,
        password: draft.password,
      });
      if (problem) {
        draft.problem = problem;
        return render();
      }
      say(t('passwords-added-login'));
      if (adding === draft) adding = null;
      refresh();
    },
    'button primary',
  );
  save.disabled = !draft.password;
  actions.append(cancel, save);
  card.append(actions);
  return card;
}

$('add').addEventListener('click', () => {
  if (route === 'addresses' || route === 'cards') {
    const kind = route === 'cards' ? 'card' : 'address';
    record = { kind, guid: null, fields: {}, problem: '' };
    render();
    /** @type {HTMLElement|null} */ (document.querySelector('.adding-record input'))?.focus();
    return;
  }
  openGuid = null;
  draft = null;
  adding = { origin: query.includes('.') ? query : '', username: '', password: '', shown: false, problem: '' };
  render();
  /** @type {HTMLElement|null} */ (document.querySelector('#adding [data-part="origin"]'))?.focus();
});

$('search').addEventListener('input', () => {
  query = $('search').value.trim();
  if (route === 'list') renderList();
  else if (route === 'checkup') renderCheckup();
  else if (route === 'addresses') renderAutofill('address');
  else if (route === 'cards') renderAutofill('card');
});

// ---- Addresses and payment methods ----------------------------------------------

// Their fields, as the page edits them: [key, what it's called (its id in
// passwords.ftl), how it's typed].
const ADDRESS_FIELDS = [
  ['name', 'passwords-address-name'],
  ['organization', 'passwords-address-organization'],
  ['street', 'passwords-address-street'],
  ['city', 'passwords-address-city'],
  ['region', 'passwords-address-region'],
  ['postal', 'passwords-address-postal'],
  ['country', 'passwords-address-country'],
  ['tel', 'passwords-address-tel', 'tel'],
  ['email', 'passwords-address-email', 'email'],
];
const CARD_FIELDS = [
  ['name', 'passwords-card-name'],
  ['number', 'passwords-card-number', 'number'],
  ['month', 'passwords-card-month', 'numeric'],
  ['year', 'passwords-card-year', 'numeric'],
];
/** @type {Record<string, string>} */
const NETWORKS = {
  visa: 'Visa',
  mastercard: 'Mastercard',
  amex: 'American Express',
  discover: 'Discover',
  diners: 'Diners Club',
  jcb: 'JCB',
  mir: 'Mir',
  unionpay: 'UnionPay',
  cartebancaire: 'Carte Bancaire',
};

/**
 * A card's expiry as "MM/YY"; '' without both its month and its year.
 *
 * @param {ListedCard} card a card, as `passwords.autofill` gives it
 * @returns {string}
 */
const expiry = (card) =>
  card.month && card.year ? `${String(card.month).padStart(2, '0')}/${String(card.year).slice(-2)}` : '';
/**
 * An address in a line: its street's first line, city, postal code and country,
 * those it has.
 *
 * @param {ListedAddress} a an address, as `passwords.autofill` gives it
 * @returns {string}
 */
const addressLine = (a) => [a.street.split('\n')[0], a.city, a.postal, a.country].filter(Boolean).join(', ');
/**
 * What a card's called: its network, if it's one known (NETWORKS), and its last
 * four digits.
 *
 * @param {ListedCard} c a card, as `passwords.autofill` gives it
 * @returns {string}
 */
const cardTitle = (c) =>
  NETWORKS[c.network]
    ? t('passwords-card-title', { network: NETWORKS[c.network], last4: c.last4 })
    : t('passwords-card-title-plain', { last4: c.last4 });

/**
 * The line under a card's title: the name on it and when it expires, those
 * there are. The name runs its own way, so one too long keeps its beginning:
 * alone, or in an element of its own before our words, which run the
 * interface's (theme.css: .with-name).
 *
 * @param {ListedCard} c a card, as `passwords.autofill` gives it
 * @returns {HTMLElement}
 */
function cardLine(c) {
  const date = expiry(c);
  const expires = date ? t('passwords-card-expires', { date }) : '';
  if (!c.name) return element('span', 'user', expires || ' ');
  if (!expires) return nameElement('span', 'user', c.name);
  const words = element('span', 'with-name');
  words.append(nameElement('span', 'name', c.name), ` · ${expires}`);
  const line = element('span', 'user');
  line.append(words);
  return line;
}

/**
 * Whether any of an address's or a card's fields has what's searched for (in
 * any case); always, when nothing is.
 *
 * @param {ListedRecord} item an address or a card, as `passwords.autofill` gives it
 * @returns {boolean}
 */
function matchesRecord(item) {
  if (!query) return true;
  const q = query.toLowerCase();
  return Object.entries(item).some(
    ([key, value]) => key !== 'guid' && typeof value === 'string' && value.toLowerCase().includes(q),
  );
}

/**
 * The addresses, or the cards (`kind`), drawn: how many there are, the one
 * being added first, then a row for each the search finds (or what to say when
 * there are none); the keyboard kept where it was.
 *
 * @param {string} kind 'address' or 'card'
 */
function renderAutofill(kind) {
  const card = kind === 'card';
  // (Either list, its rows read alike: ListedRecord.)
  const all = /** @type {ListedRecord[]} */ (card ? autofill.cards : autofill.addresses);
  const found = all.filter(matchesRecord);
  const title = card
    ? all.length
      ? 'passwords-cards-title-count'
      : 'passwords-cards-title'
    : all.length
      ? 'passwords-addresses-title-count'
      : 'passwords-addresses-title';
  $(card ? 'cards-title' : 'addresses-title').textContent = t(title, { count: all.length });
  /** @type {HTMLElement[]} */
  const parts = [];
  const adding = record?.kind === kind && !record.guid;
  if (adding) parts.push(recordEditor(record, true));
  if (found.length) {
    const list = element('div', 'card');
    list.append(...found.map((item) => recordRow(kind, item)));
    parts.push(list);
  } else if (!adding) {
    parts.push(
      element(
        'p',
        'nothing',
        all.length
          ? t('passwords-records-none-match', { query })
          : card
            ? t('passwords-cards-empty')
            : t('passwords-addresses-empty'),
      ),
    );
  }
  const body = $(card ? 'cards-body' : 'addresses-body');
  keepFocus(body, () => body.replaceChildren(...parts));
  if (toShow) {
    document.querySelector(`[data-guid="${CSS.escape(toShow)}"]`)?.scrollIntoView({ block: 'center' });
    toShow = null;
  }
}

/**
 * An address's or a card's row: what it's called and a line about it (pressed,
 * it opens or closes). Opened, its fields to change (`recordEditor`).
 *
 * @param {string} kind 'address' or 'card'
 * @param {ListedRecord} item the address or card, as `passwords.autofill` gives it
 * @returns {HTMLElement}
 */
function recordRow(kind, item) {
  const open = record?.guid === item.guid;
  const el = element('div', `login${open ? ' open' : ''}`);
  el.dataset.guid = item.guid;
  const head = element('div', 'head');
  const opener = element('button', 'opener');
  opener.type = 'button';
  opener.setAttribute('aria-expanded', String(open));
  const text = element('span', 'text');
  const mark = element('span', 'letter');
  if (kind === 'card') {
    mark.append(svg(ICONS.card));
    text.append(element('span', 'site', cardTitle(item)), cardLine(item));
  } else {
    const name = item.name || item.organization || item.street || item.email;
    mark.textContent = (item.name || item.street || '?').charAt(0);
    text.append(
      name ? nameElement('span', 'site', name) : element('span', 'site', t('passwords-address-untitled')),
      nameElement('span', 'user', addressLine(item) || item.email || item.tel || ' '),
    );
  }
  opener.append(mark, text);
  opener.addEventListener('click', () => {
    record = open
      ? null
      : {
          kind,
          guid: item.guid,
          item,
          fields: kind === 'card' ? { name: item.name, number: '', month: item.month, year: item.year } : { ...item },
          problem: '',
        };
    render();
  });
  head.append(opener);
  const chevron = svg(ICONS.chevron);
  chevron.classList.add('chevron');
  head.append(chevron);
  el.append(head);
  if (open) el.append(recordEditor(record, false));
  return el;
}

/**
 * Its fields, to change (or, `adding`, fill in), and keeping, cancelling or
 * deleting it.
 *
 * @param {RecordDraft} draft the one opened or being added (`record`)
 * @param {boolean} adding
 * @returns {HTMLElement}
 */
function recordEditor(draft, adding) {
  const card = draft.kind === 'card';
  const box = element('div', adding ? 'card adding-record' : 'body');
  if (adding)
    box.append(
      element('div', 'row title-row', card ? t('passwords-add-card-title') : t('passwords-add-address-title')),
    );
  for (const [key, labelId, how] of card ? CARD_FIELDS : ADDRESS_FIELDS) {
    const label = t(labelId);
    const field = element('div', 'field');
    const input = element('input', how === 'number' ? 'secret' : '');
    input.value = draft.fields[key] ?? '';
    input.spellcheck = false;
    input.autocomplete = 'off';
    input.dataset.part = key;
    input.setAttribute('aria-label', label);
    if (how === 'numeric' || how === 'number') input.inputMode = 'numeric';
    if (how === 'tel' || how === 'email') input.type = how;
    if (key === 'number' && draft.guid)
      input.placeholder = t('passwords-card-number-kept', { last4: draft.item.last4 });
    if (key === 'month') input.placeholder = t('passwords-card-month-placeholder');
    if (key === 'year') input.placeholder = t('passwords-card-year-placeholder');
    if (key === 'country') input.placeholder = t('passwords-address-country-placeholder');
    input.addEventListener('input', () => {
      draft.fields[key] = input.value;
      draft.problem = '';
    });
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') saveRecord(draft);
      if (event.key === 'Escape') cancelRecord();
    });
    field.append(input);
    if (key === 'number' && draft.guid) {
      field.append(
        iconButton('show', t('passwords-card-show-number'), async () => {
          const number = await passwords.act('reveal-card', draft.guid);
          if (!number) return;
          draft.fields.number = number;
          input.value = number;
          input.focus();
        }),
      );
    }
    box.append(row(label, null, field));
  }
  const actions = element('div', 'row actions');
  if (!adding) {
    actions.append(
      button(
        t('passwords-delete'),
        async () => {
          const label = card ? draft.item.last4 : draft.item.name || '';
          if (await passwords.act(card ? 'remove-card' : 'remove-address', { guid: draft.guid, label })) {
            record = null;
            say(card ? t('passwords-card-deleted') : t('passwords-address-deleted'));
          }
        },
        'button danger',
      ),
    );
  }
  actions.append(element('span', 'spacer'));
  if (draft.problem) actions.append(element('span', 'problem', draft.problem));
  actions.append(
    button(t('passwords-cancel'), cancelRecord),
    button(t('passwords-save'), () => saveRecord(draft), 'button primary'),
  );
  box.append(actions);
  return box;
}

/**
 * The address or card kept as its fields say (a new one, without a `guid`):
 * said so, and closed; or why not, shown in it.
 *
 * @param {RecordDraft} draft the one opened or being added (`record`)
 */
async function saveRecord(draft) {
  const card = draft.kind === 'card';
  const problem = await passwords.act(card ? 'save-card' : 'save-address', { guid: draft.guid, fields: draft.fields });
  if (problem) {
    draft.problem = problem;
    return render();
  }
  say(card ? t('passwords-card-saved') : t('passwords-address-saved'));
  record = null;
  refresh();
}

/** The address or card opened (or being added) closed, nothing of it kept. */
function cancelRecord() {
  record = null;
  render();
}

// ---- The checkup ----------------------------------------------------------------

/**
 * The checkup drawn: of the sign-ins the search finds, those whose passwords
 * are weak, and those whose passwords are used elsewhere too, a card for each
 * kind.
 */
function renderCheckup() {
  const found = logins.filter(matches);
  const weak = found.filter((l) => l.weak);
  const reused = found.filter((l) => l.reused);
  const cards = [
    summaryCard(weak, 'weak', t('passwords-checkup-weak-title'), t('passwords-checkup-weak-about')),
    summaryCard(reused, 'reused', t('passwords-checkup-reused-title'), t('passwords-checkup-reused-about')),
  ];
  keepFocus($('checkup-cards'), () => $('checkup-cards').replaceChildren(...cards));
}

/**
 * One of the checkup's cards: how many sign-ins it's about, `title` and `about`
 * (or, with none, that there are none), then each of them: what's wrong with
 * it, its site opened to change it there, and its row in the list to edit it.
 *
 * @param {ListedLogin[]} list the sign-ins it's about
 * @param {string} kind 'weak' or 'reused'
 * @param {string} title
 * @param {string} about
 * @returns {HTMLElement}
 */
function summaryCard(list, kind, title, about) {
  const card = element('div', 'card');
  const head = element('div', 'row summary');
  const count = element('span', `count${list.length ? '' : ' good'}`, String(list.length));
  const text = element('div', 'text');
  text.append(
    element('div', 'label', title),
    element(
      'div',
      'about',
      list.length ? about : kind === 'weak' ? t('passwords-checkup-weak-none') : t('passwords-checkup-reused-none'),
    ),
  );
  head.append(count, text);
  card.append(head);
  for (const login of list) {
    const r = element('div', 'row checked');
    const said = element('div', 'text');
    said.append(
      element('span', 'site', login.site),
      element('span', 'user', `${login.username || t('passwords-no-username')} · ${weakness(login, true)}`),
    );
    r.append(
      said,
      button(t('passwords-checkup-change'), () => passwords.act('open', login.origin)),
      button(t('passwords-checkup-edit'), () => goTo(login.guid)),
    );
    card.append(r);
  }
  return card;
}

/**
 * Its row in the list, opened.
 *
 * @param {string} guid the sign-in's
 */
async function goTo(guid) {
  query = '';
  $('search').value = '';
  toShow = guid;
  openGuid = null;
  if (location.hash) location.hash = '';
  await toggleOpen(guid);
  toShow = guid;
  renderList();
}

// ---- Settings -----------------------------------------------------------------------

/**
 * The settings drawn, as cards: keeping and filling in (sign-ins, addresses,
 * cards, the sites sign-ins are never offered for); security (locked:
 * unlocking; unlocked: always asking, locking by itself, Windows Hello, the
 * recovery key, the primary password); backing up, restoring, importing and
 * exporting; and clearing. Which of them there are goes by the vault's state.
 */
function renderSettings() {
  /** @type {HTMLElement[]} */
  const cards = [];
  const vault = state?.status ?? 'none';
  const unlocked = vault === 'unlocked';

  cards.push(element('h3', 'card-title', t('passwords-settings-saving')));
  const saving = element('div', 'card');
  /**
   * Whether a switch can't be flipped: one the guard switched off, which isn't
   * back on till what's wrong is put right.
   *
   * @param {boolean} on whether it's on
   * @returns {boolean}
   */
  const held = (on) => Boolean(state?.broken) && !on;
  saving.append(
    row(
      t('passwords-settings-offer-save'),
      t('passwords-settings-offer-save-about'),
      toggle(
        Boolean(state?.saving),
        t('passwords-settings-offer-save'),
        (on) => passwords.act('saving', on),
        held(state?.saving),
      ),
    ),
  );
  saving.append(
    row(
      t('passwords-settings-fill'),
      t('passwords-settings-fill-about'),
      toggle(
        Boolean(state?.filling),
        t('passwords-settings-fill'),
        (on) => passwords.act('filling', on),
        held(state?.filling),
      ),
    ),
  );
  /** @type {Partial<VaultState["autofill"]>} */
  const auto = state?.autofill ?? {};
  /**
   * One of the addresses' and cards' settings: its row, with its switch.
   *
   * @param {'addressCapture'|'addresses'|'cards'} setting
   * @param {string} label
   * @param {string} about
   * @returns {HTMLElement}
   */
  const autofillToggle = (setting, label, about) =>
    row(
      label,
      about,
      toggle(
        Boolean(auto[setting]),
        label,
        (on) => passwords.act('autofill-setting', { setting, on }),
        setting !== 'addressCapture' && held(auto[setting]),
      ),
    );
  saving.append(
    autofillToggle('addresses', t('passwords-settings-fill-addresses'), t('passwords-settings-fill-addresses-about')),
  );
  saving.append(
    autofillToggle(
      'addressCapture',
      t('passwords-settings-save-addresses'),
      t('passwords-settings-save-addresses-about'),
    ),
  );
  saving.append(autofillToggle('cards', t('passwords-settings-cards'), t('passwords-settings-cards-about')));
  const never = state?.neverFor ?? [];
  if (never.length) {
    saving.append(row(t('passwords-settings-never'), t('passwords-settings-never-about')));
    for (const site of never) {
      const r = element('div', 'row');
      r.style.paddingInlineStart = '34px';
      r.append(
        element('div', 'text', site.site),
        button(t('passwords-settings-offer-again'), () => passwords.act('allow-saving', site.origin)),
      );
      saving.append(r);
    }
  }
  cards.push(saving);

  if (vault === 'locked' || vault === 'unreadable') {
    cards.push(element('h3', 'card-title', t('passwords-settings-security')));
    const locked = element('div', 'card');
    locked.append(
      row(
        vault === 'locked' ? t('passwords-locked-title') : t('passwords-unreadable-title'),
        vault === 'locked' ? t('passwords-settings-locked-about') : null,
        ...(vault === 'locked' ? [button(t('passwords-unlock'), unlock, 'button primary')] : []),
      ),
    );
    cards.push(locked);
  }

  if (unlocked) {
    cards.push(element('h3', 'card-title', t('passwords-settings-security')));
    const security = element('div', 'card');
    security.append(
      row(
        t('passwords-settings-always-ask'),
        t('passwords-settings-always-ask-about'),
        toggle(Boolean(state.alwaysAsk), t('passwords-settings-always-ask'), (on) => passwords.act('always-ask', on)),
      ),
    );
    if (!state.alwaysAsk)
      security.append(
        row(
          t('passwords-settings-idle-lock'),
          t('passwords-settings-idle-lock-about'),
          minutesSelect(state.autoLock, t('passwords-settings-idle-lock'), 'auto-lock'),
        ),
      );
    if (!state.alwaysAsk)
      security.append(
        row(
          t('passwords-settings-browser-lock'),
          t('passwords-settings-browser-lock-about'),
          minutesSelect(state.browserLock, t('passwords-settings-browser-lock'), 'browser-lock'),
        ),
      );
    // (Only Windows has it; a vault brought from there with it on can let go of it.)
    if (navigator.platform.startsWith('Win') || state.ways?.windows)
      security.append(
        row(
          t('passwords-settings-hello'),
          !state.hello
            ? t('passwords-settings-hello-missing')
            : state.windowsRotated && !state.ways?.windows
              ? t('passwords-settings-hello-rotated')
              : t('passwords-settings-hello-about'),
          toggle(
            Boolean(state.ways?.windows),
            t('passwords-settings-hello'),
            async (on, input) => {
              input.disabled = true;
              const problem = await actSaying('windows', on);
              if (problem) say(problem);
              refresh();
            },
            !state.hello && !state.ways?.windows,
          ),
        ),
      );
    if (recoveryCode) {
      const shown = element('div', 'row shown-once');
      const text = element('div', 'text');
      text.append(
        element('div', 'label', t('passwords-recovery-shown')),
        element('div', 'code', recoveryCode),
        element('div', 'about', t('passwords-recovery-shown-about')),
      );
      const buttons = element('div', 'buttons');
      buttons.append(
        button(t('passwords-copy'), async () => {
          await passwords.act('copy-secret', recoveryCode);
          say(t('passwords-copied-recovery'));
        }),
        button(
          t('passwords-done'),
          () => {
            recoveryCode = null;
            render();
          },
          'button primary',
        ),
      );
      shown.append(text, buttons);
      security.append(shown);
    } else {
      const has = Boolean(state.ways?.recovery);
      const dropped = Boolean(state.recoveryDropped) && !has;
      const make = button(has ? t('passwords-recovery-make-new') : t('passwords-recovery-make'), async () => {
        const made = await passwords.act('recovery-make');
        if (made?.code) {
          recoveryCode = made.code;
          refresh();
        }
      });
      const controls = has
        ? [make, button(t('passwords-remove'), () => passwords.act('recovery-remove'), 'button danger')]
        : [make];
      const buttons = element('div', 'buttons');
      buttons.append(...controls);
      const recoveryRow = row(
        t('passwords-recovery'),
        dropped ? t('passwords-recovery-dropped') : has ? t('passwords-recovery-has') : t('passwords-recovery-none'),
        buttons,
      );
      if (dropped) recoveryRow.querySelector('.about').classList.add('warning');
      security.append(recoveryRow);
    }
    security.append(
      row(
        t('passwords-primary-password'),
        t('passwords-settings-primary-about'),
        button(t('passwords-change'), async () => {
          const said = await actSaying('change-password');
          if (said) say(said);
        }),
      ),
    );
    cards.push(security);
  }

  if (vault !== 'unreadable') {
    cards.push(element('h3', 'card-title', t('passwords-settings-files')));
    const files = element('div', 'card');
    /**
     * What a button does that asks for `type` and says what came of it.
     *
     * @param {string} type as `passwords.act` takes it
     * @returns {() => Promise<void>}
     */
    const act = (type) => async () => {
      const said = await actSaying(type);
      if (said) say(said);
    };
    if (vault !== 'none')
      files.append(
        row(t('passwords-back-up'), t('passwords-back-up-about'), button(t('passwords-back-up'), act('back-up'))),
      );
    files.append(
      row(t('passwords-restore-backup'), t('passwords-restore-about'), button(t('passwords-restore'), act('restore'))),
    );
    files.append(
      row(
        t('passwords-import-browser'),
        t('passwords-import-browser-about'),
        button(t('passwords-import'), act('import-browser')),
      ),
    );
    files.append(
      row(t('passwords-import-csv'), t('passwords-import-csv-about'), button(t('passwords-import'), act('import'))),
    );
    if (vault !== 'none')
      files.append(
        row(t('passwords-export-csv'), t('passwords-export-csv-about'), button(t('passwords-export'), act('export'))),
      );
    cards.push(files);
  }

  if (vault !== 'none') {
    cards.push(element('h3', 'card-title', t('passwords-settings-clearing')));
    const clearing = element('div', 'card');
    clearing.append(
      row(
        t('passwords-clear-data'),
        t('passwords-clear-data-about'),
        button(
          t('passwords-clear'),
          async () => {
            const said = await actSaying('clear');
            if (said) say(said);
          },
          'button danger',
        ),
      ),
    );
    cards.push(clearing);
  }
  keepFocus($('settings-cards'), () => $('settings-cards').replaceChildren(...cards));
}

/**
 * How long, in minutes (`minutes` chosen), changed by `act`.
 *
 * @param {number} minutes 0: never
 * @param {string} label what a screen reader says it is
 * @param {string} act what `passwords.act` is asked with the minutes chosen:
 *   'auto-lock' or 'browser-lock'
 * @returns {HTMLSelectElement}
 */
function minutesSelect(minutes, label, act) {
  const select = element('select', 'select');
  select.setAttribute('aria-label', label);
  /** @type {[number, () => string][]} */
  const options = AUTO_LOCK.some(([m]) => m === minutes)
    ? AUTO_LOCK
    : [...AUTO_LOCK, [minutes, () => t('passwords-lock-minutes', { count: minutes })]];
  for (const [m, said] of options) {
    const option = element('option', '', said());
    option.value = String(m);
    option.selected = m === minutes;
    select.append(option);
  }
  select.addEventListener('change', () => passwords.act(act, Number(select.value)));
  return select;
}

// ---- The way in -----------------------------------------------------------------

/**
 * The vault unlocked, or made if there's none (asked in the window's own
 * dialog); then what's so, drawn again.
 */
async function unlock() {
  await passwords.act('unlock');
  refresh();
}

$('unlock').addEventListener('click', unlock);
$('create').addEventListener('click', unlock);
$('use-recovery').addEventListener('click', async () => {
  await passwords.act('recovery');
  refresh();
});
for (const [id, type] of [
  ['welcome-import', 'import'],
  ['welcome-restore', 'restore'],
]) {
  $(id).addEventListener('click', async () => {
    const said = await actSaying(type);
    if (said) say(said);
    refresh();
  });
}
$('lock').addEventListener('click', () => passwords.act('lock'));

// (Narrow, the sections and Lock now are their icons alone, their names
// hidden but read out: and shown as tooltips.)
const narrow = matchMedia('(max-width: 760px)');
/**
 * Narrow, the sections' links and Lock now (icons alone then) have their names
 * as tooltips; wide, none.
 */
function nameIcons() {
  for (const el of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('nav a, #lock'))) {
    const id = /** @type {HTMLElement|null} */ (el.querySelector('span[data-l10n-id]'))?.dataset.l10nId;
    if (narrow.matches && id) el.title = t(id);
    else el.removeAttribute('title');
  }
}
narrow.addEventListener('change', nameIcons);
nameIcons();

showRoute();
