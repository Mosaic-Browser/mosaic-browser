// @ts-check
/**
 * @file
 * The command palette (Ctrl+K), which is the toolbar's menu and each pane bar's
 * too: a field to type in and, under it, what matches (going there, commands,
 * workspaces, sessions, closed tabs, bookmarks and pages); with nothing typed,
 * the commands laid out as a menu, with a row for the zoom. The window finds
 * what to list and carries out what's chosen (window/palette.mjs), through
 * `window.palette` (bridge/overlay.js). The arrow keys pick, Enter runs the one
 * picked, and Esc or a press outside it closes it.
 *
 * It's also the list of what's found in all open tabs (Ctrl+Shift+F;
 * window/find-all.mjs): what's typed is looked for in the tabs' pages, and
 * every match listed under its tab's title, the words round it with it;
 * Enter goes to the one picked. "All tabs" or "This tab", under the field,
 * says where to look.
 */

const query = document.getElementById('query');
const results = document.getElementById('results');
const panel = document.getElementById('palette');

/** @type {Record<string, string>} */
const ICONS = {
  command: '<path d="M4 5l3 3-3 3M8.5 11H12"/>',
  go: '<path d="M3 8h10M9 4l4 4-4 4"/>',
  page: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
  bookmark: '<path d="m8 2.25 1.75 3.6 3.95.55-2.86 2.77.68 3.93L8 11.25l-3.52 1.85.68-3.93L2.3 6.4l3.95-.55z"/>',
  zoom: '<circle cx="7" cy="7" r="4.25"/><path d="m10.25 10.25 3.25 3.25M5.25 7h3.5M7 5.25v3.5"/>',
  closed: '<path d="M2.75 8a5.25 5.25 0 1 0 1.6-3.8"/><path d="M2.5 2.75v2.5H5"/>',
  workspace: '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 6h12"/>',
  session:
    '<rect x="2" y="4.5" width="9.5" height="8" rx="1.5"/><path d="M4.5 4.5V3.75c0-.7.55-1.25 1.25-1.25h7c.7 0 1.25.55 1.25 1.25v6.5c0 .7-.55 1.25-1.25 1.25h-1"/>',
};
// The commands a browser's menu has, each with its own icon (the rest have
// the command's). A private window's and a sandbox window's are their marks
// (sandbox-marks.js).
/** @type {Record<string, string>} */
const COMMAND_ICONS = {
  'new-tab': '<rect x="2" y="3.5" width="12" height="9" rx="1.5"/><path d="M8 6.25v4.5M5.75 8.5h4.5"/>',
  'new-window':
    '<path d="M13 8.5V12a1.5 1.5 0 0 1-1.5 1.5h-8A1.5 1.5 0 0 1 2 12V4.5A1.5 1.5 0 0 1 3.5 3H8"/><path d="M12 1.5v4.5M9.75 3.75h4.5"/>',
  history: '<path d="M2.75 8a5.25 5.25 0 1 0 1.6-3.8"/><path d="M2.5 2.75v2.5H5M8 5.25V8l2 1.5"/>',
  'reopen-closed-tab': '<path d="M2.75 8a5.25 5.25 0 1 0 1.6-3.8"/><path d="M2.5 2.75v2.5H5"/>',
  'recently-closed': '<path d="M2.75 8a5.25 5.25 0 1 0 1.6-3.8"/><path d="M2.5 2.75v2.5H5"/>',
  'save-session':
    '<rect x="2" y="4.5" width="9.5" height="8" rx="1.5"/><path d="M4.5 4.5V3.75c0-.7.55-1.25 1.25-1.25h7c.7 0 1.25.55 1.25 1.25v6.5c0 .7-.55 1.25-1.25 1.25h-1M6.75 6.75v3.5M5 8.5h3.5"/>',
  'new-workspace': '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 6h12M8 7.75v3.5M6.25 9.5h3.5"/>',
  'next-workspace': '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 6h12M7 8l2 1.5L7 11"/>',
  'previous-workspace': '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 6h12M9 8 7 9.5 9 11"/>',
  sessions:
    '<rect x="2" y="4.5" width="9.5" height="8" rx="1.5"/><path d="M4.5 4.5V3.75c0-.7.55-1.25 1.25-1.25h7c.7 0 1.25.55 1.25 1.25v6.5c0 .7-.55 1.25-1.25 1.25h-1"/>',
  downloads: '<path d="M8 2.5v7M5 6.5l3 3 3-3"/><path d="M3 11.5v1A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5v-1"/>',
  'bookmark-page':
    '<path d="m8 2.25 1.75 3.6 3.95.55-2.86 2.77.68 3.93L8 11.25l-3.52 1.85.68-3.93L2.3 6.4l3.95-.55z"/>',
  bookmarks: '<path d="M4.5 2.5h7a1 1 0 0 1 1 1v10l-4.5-3-4.5 3v-10a1 1 0 0 1 1-1z"/>',
  'toggle-sidebar': '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M10 3v10"/>',
  'toggle-agents-paused':
    '<path d="M7 2.75c.4 3.1 2 4.7 5 5.25-3 .55-4.6 2.15-5 5.25-.4-3.1-2-4.7-5-5.25 3-.55 4.6-2.15 5-5.25z"/><path d="M12.5 1.75v3M11 3.25h3"/>',
  'toggle-gaming-mode':
    '<path d="M5.25 4.75h5.5a3.75 3.75 0 0 1 3.66 4.56l-.43 1.93a1.75 1.75 0 0 1-2.93.86L9.5 10.5h-3l-1.55 1.6a1.75 1.75 0 0 1-2.93-.86l-.43-1.93A3.75 3.75 0 0 1 5.25 4.75z"/><path d="M5.25 6.75v2.5M4 8h2.5M10.5 7.25v.01M11.75 8.5v.01"/>',
  passwords: '<circle cx="5.5" cy="10.5" r="3"/><path d="M7.6 8.4 13.5 2.5M11.25 4.75l1.75 1.75"/>',
  addresses:
    '<path d="M8 14s4.75-4.2 4.75-7.75a4.75 4.75 0 0 0-9.5 0C3.25 9.8 8 14 8 14z"/><circle cx="8" cy="6.25" r="1.75"/>',
  'payment-methods': '<rect x="1.75" y="3.5" width="12.5" height="9" rx="1.5"/><path d="M1.75 6.5h12.5M4.5 10h2.5"/>',
  import:
    '<path d="M8 2.5v7M5 6.5l3 3 3-3"/><path d="M2.5 10.5v1.75c0 .7.55 1.25 1.25 1.25h8.5c.7 0 1.25-.55 1.25-1.25V10.5"/><path d="M2.5 10.5h3l.75 1.25h3.5l.75-1.25h3"/>',
  'clear-browsing-data':
    '<path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.1A1.5 1.5 0 0 0 6.6 14h2.8a1.5 1.5 0 0 0 1.5-1.4l.6-8.1"/>',
  print: '<path d="M4.5 6V2.5h7V6"/><rect x="2" y="6" width="12" height="5.5" rx="1.5"/><path d="M4.5 9.5h7V14h-7z"/>',
  find: '<circle cx="7" cy="7" r="4.25"/><path d="m10.25 10.25 3.25 3.25"/>',
  'find-in-tabs':
    '<path d="M2.5 5V3.75c0-.7.55-1.25 1.25-1.25h8.5c.7 0 1.25.55 1.25 1.25V5"/><circle cx="7.25" cy="9" r="3.25"/><path d="m9.75 11.5 3 3"/>',
  devtools: '<path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5"/>',
  screenshot:
    '<path d="M2.5 5.5v-2a1 1 0 0 1 1-1h2M10.5 2.5h2a1 1 0 0 1 1 1v2M13.5 10.5v2a1 1 0 0 1-1 1h-2M5.5 13.5h-2a1 1 0 0 1-1-1v-2"/><rect x="5.25" y="5.25" width="5.5" height="5.5" rx="1"/>',
  'reader-view':
    '<path d="M2.5 3.5h4a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 0-1.5-1.5h-4zM13.5 3.5h-4A1.5 1.5 0 0 0 8 5v8a1.5 1.5 0 0 1 1.5-1.5h4z"/>',
  'translate-page':
    '<path d="M2 3.5h6M5 2v1.5M3.25 3.5c.5 2.25 2.25 4 4.25 4.75M6.75 3.5c-.5 2.25-2.25 4-4.25 4.75"/><path d="m8.5 14 2.5-6 2.5 6M9.25 12.25h3.5"/>',
  'view-source': '<path d="M5.5 4.5 2 8l3.5 3.5M10.5 4.5 14 8l-3.5 3.5M9 3 7 13"/>',
  'task-manager': '<rect x="2" y="2.5" width="12" height="11" rx="1.5"/><path d="M4.5 9.5 6.5 7l2 2.5L11.5 6"/>',
  'export-bookmarks': '<path d="M4.5 2.5h7v11L8 11l-3.5 2.5z"/><path d="M8 5v3.5M6.5 6.5 8 5l1.5 1.5"/>',
  'import-bookmarks-file': '<path d="M4.5 2.5h7v11L8 11l-3.5 2.5z"/><path d="M8 5v3.5M6.5 7 8 8.5 9.5 7"/>',
  settings:
    '<circle cx="8" cy="8" r="2.25"/><path d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M3.6 12.4l1.05-1.05M11.35 4.65l1.05-1.05"/>',
  quit: '<path d="M9.5 3H12a1.5 1.5 0 0 1 1.5 1.5v7A1.5 1.5 0 0 1 12 13H9.5"/><path d="M6.5 5 3.5 8l3 3M3.5 8H10"/>',
};
// A pane bar's buttons that didn't fit, at the top of its menu: their own icons.
/** @type {Record<string, string>} */
const PANE_ACTION_ICONS = {
  extensions:
    '<path d="M6.5 2.5h3v2a1 1 0 0 0 2 0v-.5h2v3h-.5a1 1 0 0 0 0 2h.5v4h-4v-.5a1 1 0 0 0-2 0v.5h-5v-5h.5a1 1 0 0 0 0-2h-.5v-3.5h4z"/>',
  'split-right': '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M8 3v10"/>',
  'split-down': '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="M2 8h12"/>',
  sticky: '<path d="M9.5 2.5 13.5 6.5 11 7.5 8.5 10l.5 3-6.5-6.5 3 .5L8 4.5z"/><path d="m2.5 13.5 3-3"/>',
  unstick: '<path d="M9.5 2.5 13.5 6.5 11 7.5 8.5 10l.5 3-6.5-6.5 3 .5L8 4.5z"/><path d="m2.5 13.5 3-3"/>',
  'close-pane': '<rect x="2" y="3" width="12" height="10" rx="1.5"/><path d="m6 6.5 4 3M10 6.5l-4 3"/>',
  downloads: '<path d="M8 2.5v7M5 6.5l3 3 3-3"/><path d="M3 11.5v1A1.5 1.5 0 0 0 4.5 14h7a1.5 1.5 0 0 0 1.5-1.5v-1"/>',
};
/** @type {Record<string, string>} */
const MARKS = {
  'new-private-tab': 'private',
  'new-sandbox-tab': 'sandbox',
  'new-private-window': 'private',
  'new-sandbox-window': 'sandbox',
};
const FULL_SCREEN =
  '<path d="M2.5 6V3.5a1 1 0 0 1 1-1H6M10 2.5h2.5a1 1 0 0 1 1 1V6M13.5 10v2.5a1 1 0 0 1-1 1H10M6 13.5H3.5a1 1 0 0 1-1-1V10"/>';

/** @type {PaletteItem[]} */
let items = [];
let selected = 0;
let requestId = 0;
let answered = 0; // the last query whose items are shown
let latest = Promise.resolve(); // (its answer, for Enter to wait on)
// As the list of what's found in the tabs: where it looks ({ scope: 'tabs',
// all of them, or 'page', the one in front }); null as the palette.
/** @type {{ scope: string }|null} */
let finding = null;
const FIND_PAUSE = 140; // ms typing pauses before the tabs are searched
const scopes = document.getElementById('scopes');
const foundCount = document.getElementById('found-count');

/**
 * Where the find list looks, shown: its button pressed, and the field
 * saying so.
 */
function showScope() {
  for (const button of scopes.querySelectorAll('button'))
    button.setAttribute('aria-pressed', String(button.dataset.scope === finding?.scope));
  document.l10n?.setAttributes(
    query,
    !finding
      ? 'shell-palette-query'
      : finding.scope === 'page'
        ? 'shell-findall-query-page'
        : 'shell-findall-query-tabs',
  );
}
for (const button of scopes.querySelectorAll('button')) {
  // (The keyboard stays in the field.)
  button.addEventListener('mousedown', (e) => e.preventDefault());
  button.addEventListener('click', () => {
    if (!finding || finding.scope === button.dataset.scope) return;
    finding.scope = button.dataset.scope;
    showScope();
    update();
    query.focus();
  });
}

// (For screen readers: the field picks among the list, the one picked
// pointed to as the arrows move.)
query.setAttribute('role', 'combobox');
query.setAttribute('aria-expanded', 'true');
query.setAttribute('aria-haspopup', 'listbox');

// Ctrl+K: in the middle of the window. A menu button: under it, as a
// browser's menu opens (`anchor`: the button's place), as far below it as
// it keeps above where the pages end (`bottom`).
const MENU_GAP = 12; // px
const MENU_WIDTH = 400; // px, under a menu button (overlay.css: body.anchored #palette)
const MENU_EDGE = 8; // px it keeps from the window's sides
palette.onOpen(({ anchor, bottom, find }) => {
  finding = find ? { scope: find.scope === 'page' ? 'page' : 'tabs' } : null;
  document.body.classList.toggle('finding', Boolean(finding));
  scopes.hidden = !finding;
  foundCount.textContent = '';
  showScope();
  // (The keys that go through the matches once it's closed, as the user has
  // them; none said if they have none.)
  const key = (/** @type {string} */ text) => Object.assign(document.createElement('kbd'), { textContent: text });
  document
    .getElementById('step-keys')
    .replaceChildren(
      ...(find?.keys?.next && find.keys.previous
        ? tNodes('shell-findall-step', { next: key(find.keys.next), previous: key(find.keys.previous) })
        : []),
    );
  document.body.classList.toggle('anchored', Boolean(anchor));
  if (anchor) {
    panel.style.setProperty('--top', `${Math.round(anchor.y + anchor.height + MENU_GAP)}px`);
    panel.style.setProperty(
      '--bottom',
      `${Math.round((Number.isFinite(bottom) ? bottom : window.innerHeight) - MENU_GAP)}px`,
    );
    // (Its end edge at the button's, its right edge in a left-to-right
    // window, its left in a right-to-left one; moved in as far as it takes
    // for its other edge to stay in the window, its width as overlay.css has
    // it.)
    const width = Math.min(MENU_WIDTH, window.innerWidth - 2 * MENU_EDGE);
    const end = Math.round(document.dir === 'rtl' ? anchor.x : window.innerWidth - anchor.x - anchor.width);
    panel.style.setProperty('--end', `${Math.max(MENU_EDGE, Math.min(end, window.innerWidth - MENU_EDGE - width))}px`);
  }
  query.value = finding ? String(find.text ?? '') : '';
  // (Nothing from the last time it was open, until the first answer.)
  items = [];
  selected = -1;
  results.replaceChildren();
  query.removeAttribute('aria-activedescendant');
  update();
  query.focus();
  // (What was searched for last, ready to type over.)
  if (finding) query.select();
});

/**
 * What's typed asked about (palette.query), and the answer listed, the first
 * that can be chosen picked. An answer that comes after something else was
 * typed is dropped.
 */
function update() {
  const mine = ++requestId;
  // (The find list: the tabs searched once the typing pauses; { items,
  // summary }, or null where another search has overtaken it.)
  const text = query.value;
  const scope = finding?.scope;
  const asked = finding
    ? new Promise((resolve) => setTimeout(resolve, text ? FIND_PAUSE : 0)).then(() =>
        mine === requestId ? palette.find(text, scope) : null,
      )
    : palette.query(text);
  latest = asked
    .catch(/** @returns {*} */ () => (scope ? { items: [], summary: '' } : []))
    // (The palette's list; or the find list's { items, summary }.)
    .then((/** @type {*} */ found) => {
      if (mine !== requestId || !found) return; // a newer query has already been sent
      answered = mine;
      items = scope ? (found.items ?? []) : found;
      if (scope) foundCount.textContent = found.summary ?? '';
      selected = items.findIndex(choosable);
      render();
    });
}

/**
 * Enter: the one picked, among what was found for what's typed now (waiting
 * for that, if it's still being looked for).
 */
async function runPicked() {
  const asked = requestId;
  if (answered !== asked) await latest;
  if (requestId !== asked || answered !== asked) return;
  if (choosable(items[selected])) palette.run(items[selected]);
}

/**
 * The field pointing at the one picked, for screen readers (at none, if none
 * is).
 */
function pointAtPicked() {
  const li = results.children[selected];
  if (li?.id) query.setAttribute('aria-activedescendant', li.id);
  else query.removeAttribute('aria-activedescendant');
}

/**
 * What the keyboard can choose: not a separator, nor the zoom row (which has
 * buttons of its own), nor, in the find list, a tab's title over its
 * matches or a line of words.
 *
 * @param {PaletteItem|undefined} item one of the list
 * @returns {boolean|undefined} undefined for no item
 */
const choosable = (item) =>
  item && item.kind !== 'separator' && item.kind !== 'zoom' && item.kind !== 'found-tab' && item.kind !== 'note';

/**
 * Whether an item's title is a name alone (a tab's, a page's, a bookmark's),
 * not our words, or a name among them: it runs its own way, right to left or
 * left to right, so one too long keeps its beginning. (Ours can begin with a
 * name written the other way, "Mosaic Browser", and still run the
 * interface's.)
 *
 * @param {PaletteItem} item one of the list
 * @returns {boolean}
 */
const isName = (item) => ['found-tab', 'page', 'bookmark'].includes(item.kind);

/**
 * An item's title: a name alone, our words, or a name with ours round it
 * (`before`, `after`: "Switch to workspace “...”"), which then has an element
 * of its own among them, to run its own way (theme.css: .with-name).
 *
 * @param {PaletteItem} item one of the list, not a match
 * @returns {HTMLElement}
 */
function titleOf(item) {
  const title = document.createElement('span');
  title.className = 'title';
  if (item.before === undefined) {
    if (isName(item)) title.dir = 'auto';
    title.textContent = item.title;
    return title;
  }
  const words = document.createElement('span');
  words.className = 'with-name';
  const name = document.createElement('span');
  name.className = 'name';
  name.dir = 'auto';
  name.textContent = item.title;
  words.append(item.before, name, item.after ?? '');
  title.append(words);
  return title;
}

/**
 * What's said at an item's end: its web address, which runs left to right
 * whatever the interface does, so one too long keeps its beginning, the site;
 * or our own words (its keys, a count), which run the interface's way.
 *
 * @param {PaletteItem} item one of the list
 * @returns {HTMLElement}
 */
function hintOf(item) {
  const hint = document.createElement('span');
  hint.className = 'hint';
  if (item.address) hint.dir = 'ltr';
  hint.textContent = item.address ?? item.hint;
  return hint;
}

/**
 * The icon for one of the list: a command's own (a private or sandbox
 * one's: its mark, sandbox-marks.js), one of a pane bar's buttons', or its
 * kind's.
 *
 * @param {{ kind: string, icon?: string }} item
 * @returns {Element} an svg
 */
function iconFor(item) {
  if (item.kind === 'command' && item.icon in MARKS) return SandboxMarks.icon(MARKS[item.icon]);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML =
    (item.kind === 'command' && COMMAND_ICONS[item.icon]) ||
    (item.kind === 'pane-action' && PANE_ACTION_ICONS[item.icon]) ||
    ICONS[item.kind] ||
    ICONS.command;
  // (One pointing the way the interface runs, turned round right to left:
  // overlay.css.)
  if (item.kind === 'go' || item.icon === 'split-right') svg.classList.add('turns');
  return svg;
}

/**
 * The command palette's list: what matched, the one picked marked; with
 * nothing typed, as a menu (window/palette.mjs: separators, the zoom row).
 */
function render() {
  results.replaceChildren();
  if (items.length === 0) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = !finding
      ? t('shell-palette-nothing')
      : query.value.trim()
        ? t('shell-find-none')
        : t('shell-findall-empty');
    results.append(li);
    pointAtPicked();
    return;
  }
  items.forEach((item, i) => {
    const li = document.createElement('li');
    if (item.kind === 'separator') {
      li.className = 'separator';
      li.setAttribute('role', 'separator');
    } else if (item.kind === 'zoom') {
      li.append(zoomRow(item));
    } else if (item.kind === 'found-tab' || item.kind === 'note') {
      // (The find list: a tab's title over its matches, with how many; or a
      // line saying what isn't listed.)
      li.className = item.kind;
      li.setAttribute('role', 'presentation');
      li.append(titleOf(item), hintOf(item));
    } else if (item.kind === 'match') {
      // (A match, in the words of its line: what's before it, itself marked,
      // and what follows, as far as there's room.)
      li.id = `option-${i}`;
      li.className = 'match';
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === selected));
      const title = document.createElement('span');
      title.className = 'title';
      title.dir = 'auto';
      const mark = document.createElement('mark');
      mark.textContent = item.title;
      title.append(item.before ?? '', mark, item.after ?? '');
      li.append(title);
      li.addEventListener('mousemove', () => select(i));
      li.addEventListener('click', () => palette.run(item));
    } else {
      li.id = `option-${i}`;
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', String(i === selected));
      const icon = iconFor(item);
      icon.classList.add('kind');
      li.append(icon, titleOf(item), hintOf(item));
      li.addEventListener('mousemove', () => select(i));
      li.addEventListener('click', () => palette.run(item));
    }
    results.append(li);
  });
  pointAtPicked();
}

/**
 * "Zoom   −  100%  +  ⛶": the tab in front's zoom, a step out or in (or back
 * to 100%, on the number), the palette staying open; and full screen.
 *
 * @param {PaletteItem} item the zoom row's (`zoom`: the tab's now, in percent)
 * @returns {HTMLElement}
 */
function zoomRow(item) {
  const row = document.createElement('div');
  row.className = 'zoom-row';
  const icon = iconFor({ kind: 'zoom' });
  icon.classList.add('kind');
  const label = document.createElement('span');
  label.className = 'title';
  label.textContent = t('shell-palette-zoom');
  const level = document.createElement('button');
  level.className = 'level';
  level.title = t('shell-palette-zoom-reset');
  const show = (/** @type {number} */ zoom) => (level.textContent = t('shell-percent', { value: zoom }));
  show(item.zoom);
  const step = (/** @type {number} */ n) => palette.zoom(n).then(show);
  const button = (/** @type {string} */ text, /** @type {string} */ tip, /** @type {() => void} */ run) => {
    const b = document.createElement('button');
    b.className = 'step';
    b.title = tip;
    b.setAttribute('aria-label', tip);
    b.innerHTML = text;
    b.addEventListener('click', run);
    return b;
  };
  level.addEventListener('click', () => step(0));
  const full = button(
    `<svg viewBox="0 0 16 16" aria-hidden="true">${FULL_SCREEN}</svg>`,
    t('shell-palette-full-screen'),
    () => palette.fullScreen(),
  );
  full.classList.add('full');
  row.append(
    icon,
    label,
    button('−', t('shell-palette-zoom-out'), () => step(-1)),
    level,
    button('+', t('shell-palette-zoom-in'), () => step(1)),
    full,
  );
  return row;
}

/**
 * The next one the keyboard can choose, `step` (1, -1) from the one chosen.
 *
 * @param {number} step
 */
function move(step) {
  if (!items.some(choosable)) return;
  let i = selected;
  do i = (i + step + items.length) % items.length;
  while (!choosable(items[i]));
  select(i);
}

/**
 * The one at `i` picked instead: marked, scrolled into sight, and pointed at.
 * Nothing if it's picked already, or can't be chosen.
 *
 * @param {number} i its place in the list, from 0
 */
function select(i) {
  if (i === selected || !choosable(items[i])) return;
  selected = i;
  [...results.children].forEach(
    (li, n) => li.getAttribute('role') === 'option' && li.setAttribute('aria-selected', String(n === selected)),
  );
  results.children[selected].scrollIntoView({ block: 'nearest' });
  pointAtPicked();
}

query.addEventListener('input', update);

document.addEventListener('keydown', (e) => {
  // (On the zoom row's buttons, Enter presses the button itself.)
  if (e.key !== 'Escape' && /** @type {Element} */ (e.target).closest?.('button')) return;
  if (e.key === 'ArrowDown') move(1);
  else if (e.key === 'ArrowUp') move(-1);
  else if (e.key === 'Enter') runPicked();
  else if (e.key === 'Escape') palette.close();
  else return;
  e.preventDefault();
});

document.getElementById('backdrop').addEventListener('mousedown', (e) => {
  if (/** @type {Element} */ (e.target).id === 'backdrop') palette.close();
});
