// @ts-check
/**
 * @file
 * The settings page: keyboard shortcuts. Every command and its keys, by group;
 * one chosen takes the next keys pressed, with what another command has asked
 * about first.
 */

// Every command and its keys, by group (Settings.sys.mjs: shortcuts). A
// shortcut chosen takes the next keys pressed in its place, every
// shortcut in the window held off meanwhile (shortcuts-hold) so they reach
// this page; Backspace takes it away, Esc leaves it. Add takes another for
// the command; one changed can go back to its own. Keys another command
// has are asked about first: taken from it, or not.
/** @type {{ id: string, index: number|null }|null} */
let recording = null; // the keys being taken (index null: another one)
/**
 * @type {{ id: string, text?: string, keys?: string[], conflicts?: { combo:
 *   string, id: string, title: string }[] }|null}
 */
let shortcutNote = null; // said under a command, until the next change
/** @type {{ id: string, what: string }|null} */
let shortcutFocus = null; // what to focus once the list is drawn again

// KeyboardEvent.code -> the key as shortcuts are written (core/commands.sys.mjs).
/** @type {Record<string, string>} */
const KEY_NAMES = {
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  Home: 'Home',
  End: 'End',
  PageUp: 'PageUp',
  PageDown: 'PageDown',
  Insert: 'Insert',
  Delete: 'Delete',
  Backspace: 'Backspace',
  Enter: 'Enter',
  NumpadEnter: 'Enter',
  Space: 'Space',
  Tab: 'Tab',
  Backslash: '\\',
  Equal: '=',
  Minus: '-',
  Comma: ',',
  Period: '.',
  Slash: '/',
  Semicolon: ';',
  Quote: "'",
  Backquote: '`',
  BracketLeft: '[',
  BracketRight: ']',
  NumpadAdd: 'NumpadAdd',
  NumpadSubtract: 'NumpadSubtract',
  Numpad0: 'Numpad0',
};

// The signs a shortcut can have (core/commands.sys.mjs: KEYS).
const SIGNS = ['\\', '=', '-', ',', '.', '/', ';', "'", '`', '[', ']'];

/**
 * The keys pressed, as a shortcut ("Ctrl+Shift+K"); null for a key that can't be one.
 * A letter or sign is the one the keyboard's layout types (AZERTY's A, where
 * QWERTY has Q), as Firefox matches a shortcut's key. Where the key is
 * (event.code) only for keys with no letter (F keys, arrows...), digits
 * (Firefox matches those on AZERTY too), another alphabet's letters
 * (matched as the same keys' Latin ones), a sign with Shift (which
 * types another), and a letter Ctrl+Alt made (AltGr on Windows: Polish's ą
 * for A).
 *
 * @param {KeyboardEvent} event
 * @returns {string|null}
 */
function comboOf(event) {
  const typed = event.key.length === 1 ? event.key.toUpperCase() : '';
  let key = null;
  if (/^(Digit\d|F\d{1,2})$/.test(event.code)) key = event.code.replace('Digit', '');
  else if (/^[A-Z]$/.test(typed) || (SIGNS.includes(typed) && !event.shiftKey)) key = typed;
  else if (!/\p{Script=Latin}/u.test(typed)) key = /^Key([A-Z])$/.exec(event.code)?.[1] ?? KEY_NAMES[event.code];
  else if (event.ctrlKey && event.altKey) key = /^Key([A-Z])$/.exec(event.code)?.[1];
  if (!key) return null;
  return [event.ctrlKey && 'Ctrl', event.altKey && 'Alt', event.shiftKey && 'Shift', key].filter(Boolean).join('+');
}

/**
 * The command with this id, among the shortcuts' groups; null if there's none
 * (or no state yet).
 *
 * @param {string} id
 * @returns {{ id: string, title: string, keys: string[], defaults: string[]
 *   }|null}
 */
const commandOf = (id) => state?.shortcuts.flatMap((g) => g.commands).find((c) => c.id === id) ?? null;
/**
 * Whether two lists of shortcuts are the same, in the same order.
 *
 * @param {string[]} a
 * @param {string[]} b
 * @returns {boolean}
 */
const sameKeys = (a, b) => a.join('\n') === b.join('\n');

/**
 * A shortcut's keys ("Ctrl+Shift+K": "Ctrl" "Shift" "K"), each named as the
 * interface's language names it ("Strg" in German: Settings.sys.mjs, keyNames);
 * and the same as text ("Strg+Umschalt+K").
 *
 * @param {string} combo
 * @returns {string[]}
 */
function keyParts(combo) {
  const parts = combo.endsWith('++') ? [...combo.slice(0, -2).split('+'), '+'] : combo.split('+');
  return parts.map((part) => state?.keyNames?.[part] ?? part);
}
/**
 * A shortcut as text, its keys named as the interface's language names them
 * ("Strg+Umschalt+K").
 *
 * @param {string} combo as shortcuts are written ("Ctrl+Shift+K")
 * @returns {string}
 */
const keysText = (combo) => keyParts(combo).join('+');

/**
 * Every command and its keys, by group, drawn afresh (not while keys are being
 * taken). Reset all is usable once any command's keys aren't its own; the focus
 * goes where the last change left it (`shortcutFocus`).
 */
function renderShortcuts() {
  if (!state?.shortcuts || recording) return; // (not while keys are being taken: the row's as it is)
  const box = $('shortcut-groups');
  const groups = [];
  let changed = false;
  for (const group of state.shortcuts) {
    const card = el('div', 'card');
    for (const command of group.commands) {
      card.append(shortcutRow(command));
      changed ||= !sameKeys(command.keys, command.defaults);
    }
    groups.push(el('h2', '', group.name), card);
  }
  box.replaceChildren(...groups);
  $('shortcuts-reset').disabled = !changed;
  if (shortcutFocus) {
    /** @type {HTMLElement|null} */ (
      box.querySelector(`[data-command="${CSS.escape(shortcutFocus.id)}"] [data-what="${shortcutFocus.what}"]`)
    )?.focus();
    shortcutFocus = null;
  }
  if (query) search();
}

/**
 * One command's row: its name, what's to know (its own keys, if they're
 * changed; why new keys can't be; whose they are), and its keys.
 *
 * @param {{ id: string, title: string, keys: string[], defaults: string[] }}
 *   command
 * @returns {HTMLElement}
 */
function shortcutRow(command) {
  const row = el('div', 'row shortcut');
  row.dataset.command = command.id;
  row.dataset.keywords =
    `${t('settings-shortcut-keywords')} ${command.keys.join(' ')} ${command.defaults.join(' ')} ${[...command.keys, ...command.defaults].map(keysText).join(' ')}`.toLowerCase();
  const text = el('div', 'text');
  text.append(el('div', 'name', command.title));
  const changed = !sameKeys(command.keys, command.defaults);
  const note = shortcutNote?.id === command.id ? shortcutNote : null;
  if (note?.conflicts) {
    const [first] = note.conflicts;
    const others = new Intl.ListFormat(undefined, { type: 'conjunction' }).format([
      ...new Set(note.conflicts.map((c) => t('settings-shortcut-command', { command: c.title }))),
    ]);
    text.append(el('div', 'about', t('settings-shortcut-taken', { keys: keysText(first.combo), commands: others })));
    const choice = el('div', 'choice');
    const take = el('button', 'button primary', t('settings-shortcut-take'));
    take.type = 'button';
    take.dataset.what = 'take';
    take.addEventListener('click', () => saveShortcut(command.id, note.keys, true));
    const keep = el('button', 'button', t('settings-shortcut-keep'));
    keep.type = 'button';
    keep.addEventListener('click', () => {
      shortcutNote = null;
      shortcutFocus = { id: command.id, what: 'add' };
      renderShortcuts();
    });
    choice.append(take, keep);
    text.append(choice);
  } else if (note?.text) {
    text.append(el('div', 'about problem', note.text));
  } else if (changed) {
    text.append(
      el(
        'div',
        'about',
        command.defaults.length
          ? t('settings-shortcut-defaults', { keys: command.defaults.map(keysText).join(', ') })
          : t('settings-shortcut-no-defaults'),
      ),
    );
  }
  const keys = el('div', 'keys');
  command.keys.forEach((combo, index) => {
    const chip = keyChip(combo);
    chip.dataset.what = `key-${index}`;
    chip.title = t('settings-shortcut-change-title');
    chip.setAttribute(
      'aria-label',
      t('settings-shortcut-change-label', { keys: keysText(combo), command: command.title }),
    );
    chip.addEventListener('click', () => startRecording(command.id, index, chip));
    keys.append(chip);
  });
  if (!command.keys.length) keys.append(el('span', 'none', t('settings-shortcut-none')));
  if (command.keys.length < 4) {
    const add = el(
      'button',
      'key add',
      command.keys.length ? t('settings-shortcut-add') : t('settings-shortcut-add-first'),
    );
    add.type = 'button';
    add.dataset.what = 'add';
    add.setAttribute('aria-label', t('settings-shortcut-add-label', { command: command.title }));
    add.addEventListener('click', () => startRecording(command.id, null, add));
    keys.append(add);
  }
  if (changed) {
    const reset = el('button', 'key reset');
    reset.type = 'button';
    reset.dataset.what = 'reset';
    reset.title = t('settings-shortcut-reset-title');
    reset.setAttribute('aria-label', t('settings-shortcut-reset-label', { command: command.title }));
    reset.innerHTML =
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8a5 5 0 1 0 1.5-3.5M3 2.5V5h2.5"/></svg>';
    reset.addEventListener('click', async () => {
      shortcutNote = null;
      shortcutFocus = { id: command.id, what: 'add' };
      await settings.act('shortcut-reset', { id: command.id });
    });
    keys.append(reset);
  }
  row.append(text, keys);
  return row;
}

/**
 * A shortcut drawn as its keys ("Ctrl" "Shift" "K"), in a button.
 *
 * @param {string} combo
 * @returns {HTMLButtonElement}
 */
function keyChip(combo) {
  const chip = el('button', 'key');
  chip.type = 'button';
  for (const part of keyParts(combo)) chip.append(el('kbd', '', part));
  return chip;
}

/**
 * The next keys pressed taken for command `id` (in place of its key at
 * `index`; null: another), `chip` showing it's listening.
 *
 * @param {string} id
 * @param {number|null} index
 * @param {HTMLElement} chip the key's button, or Add
 */
function startRecording(id, index, chip) {
  if (recording) stopRecording();
  recording = { id, index };
  shortcutNote = null;
  settings.act('shortcuts-hold', { on: true });
  chip.classList.add('recording');
  chip.replaceChildren(el('span', '', t('settings-shortcut-press')));
  chip.focus();
  const row = chip.closest('.row');
  const about =
    row.querySelector('.text .about') ??
    /** @type {Element} */ (row.querySelector('.text').appendChild(el('div', 'about')));
  about.className = 'about';
  about.textContent = t('settings-shortcut-recording');
}

/**
 * No keys being taken any more: the window's shortcuts work again, the list is
 * drawn afresh, and what was listening has the focus. Nothing if none were.
 */
function stopRecording() {
  if (!recording) return;
  shortcutFocus = { id: recording.id, what: recording.index === null ? 'add' : `key-${recording.index}` };
  recording = null;
  settings.act('shortcuts-hold', { on: false });
  renderShortcuts();
}

/**
 * Command `id` given `keys` as its shortcuts, then everything read afresh. Keys
 * another command has are asked about under it first, unless `take` (then
 * they're taken from it); why they can't be its is said there too.
 *
 * @param {string} id
 * @param {string[]} keys all its shortcuts, as they're written ("Ctrl+Shift+K")
 * @param {boolean} [take=false]
 */
async function saveShortcut(id, keys, take = false) {
  const result = await settings.act('shortcut-set', { id, keys, take });
  if (result?.conflicts?.length) shortcutNote = { id, keys, conflicts: result.conflicts };
  else if (result?.error) shortcutNote = { id, text: result.error };
  else shortcutNote = null;
  shortcutFocus = { id, what: result?.conflicts?.length ? 'take' : 'add' };
  await refresh();
}

window.addEventListener(
  'keydown',
  (event) => {
    if (!recording) return;
    if (['Control', 'Shift', 'Alt', 'Meta', 'OS'].includes(event.key)) return; // (the rest of the keys still to come)
    event.preventDefault();
    event.stopPropagation();
    const plain = !event.ctrlKey && !event.altKey && !event.shiftKey && !event.metaKey;
    const { id, index } = recording;
    const command = commandOf(id);
    if (!command || (plain && event.key === 'Escape')) return stopRecording();
    let keys;
    if (plain && (event.key === 'Backspace' || event.key === 'Delete')) {
      if (index === null) return stopRecording();
      keys = command.keys.filter((_, i) => i !== index);
    } else {
      const combo = comboOf(event);
      if (!combo) return; // (a key that can't be one: still listening)
      keys = [...command.keys];
      if (index === null) keys.push(combo);
      else keys[index] = combo;
    }
    stopRecording();
    saveShortcut(id, keys);
  },
  true,
);
// (Gone elsewhere, or the page closing, while listening: nothing taken, and the shortcuts back.)
window.addEventListener('blur', () => stopRecording());
window.addEventListener('pagehide', () => stopRecording());
document.addEventListener('click', (event) => {
  if (recording && !(/** @type {Element} */ (event.target).closest('.key.recording'))) stopRecording();
});
