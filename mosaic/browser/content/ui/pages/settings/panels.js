// @ts-check
/**
 * @file
 * The settings page: custom panels (modules/Panels.sys.mjs). The list, the
 * ready-made ones to start from, and one edited: its name, icon, where it
 * shows, what it may do, and its HTML, CSS and JavaScript in code editors.
 */

/**
 * Each one (its icon, how it runs, in the sidebar or not, edited from its
 * button), and the ready-made ones to start a new one from.
 */
function renderPanels() {
  const { list, templates } = state.panels;
  const rows = list.map((panel) => {
    const row = el('div', 'row');
    row.dataset.keywords = t('settings-panel-keywords');
    const text = el('div', 'text');
    const runs = panel.keepRunning ? t('settings-panel-keeps-running') : t('settings-panel-like-a-tab');
    text.append(
      el('div', 'name', panel.title),
      el('div', 'about', panel.pageAccess ? `${runs} · ${t('settings-panel-reads-pages')}` : runs),
    );
    const edit = el('a', 'button', t('settings-panel-edit'));
    edit.href = `#panels/${panel.id}`;
    edit.dataset.key = `edit:${panel.id}`;
    const toggle = el('input', 'toggle');
    toggle.type = 'checkbox';
    toggle.dataset.key = `shown:${panel.id}`;
    toggle.checked = panel.shown;
    toggle.setAttribute('aria-label', t('settings-panel-shown-label', { panel: panel.title }));
    toggle.title = t('settings-panel-shown-title');
    toggle.addEventListener('change', () => settings.act('panel-shown', { id: panel.id, shown: toggle.checked }));
    row.append(el('div', 'panel-icon', panel.icon), text, edit, toggle);
    return row;
  });
  if (!rows.length) {
    const row = el('div', 'row empty');
    row.append(el('div', 'text', t('settings-panels-none')));
    rows.push(row);
  }
  keepingFocus($('panels-card'), () => $('panels-card').replaceChildren(...rows));
  if (!$('panels-templates').childElementCount) {
    $('panels-templates').replaceChildren(
      ...templates.map((template) => {
        const row = el('div', 'row');
        row.dataset.keywords = t('settings-template-keywords');
        const text = el('div', 'text');
        text.append(el('div', 'name', template.name), el('div', 'about', template.about));
        const make = el('button', 'button', t('settings-template-make'));
        make.type = 'button';
        make.setAttribute('aria-label', t('settings-template-make-label', { template: template.name }));
        make.addEventListener('click', async () => {
          make.disabled = true;
          const made = await settings
            .act('panel-save', { template: template.id })
            .catch((error) => ({ error: String(error) }));
          make.disabled = false;
          if (made?.id) location.hash = `panels/${made.id}`;
        });
        row.append(text, make);
        return row;
      }),
      importRow(),
    );
  }
}

/**
 * A panel made from a file another (or this) Mosaic Browser exported.
 *
 * @returns {HTMLElement} its row, with the button that picks the file
 */
function importRow() {
  const row = el('div', 'row');
  row.dataset.keywords = t('settings-panel-import-keywords');
  const text = el('div', 'text');
  const about = el('div', 'about', t('settings-panel-import-about'));
  text.append(el('div', 'name', t('settings-panel-import-name')), about);
  const pick = el('button', 'button', t('settings-panel-import'));
  pick.type = 'button';
  pick.id = 'panel-import';
  pick.addEventListener('click', async () => {
    pick.disabled = true;
    const made = await settings.act('panel-import').catch((error) => ({ error: String(error) }));
    pick.disabled = false;
    if (made?.error) about.textContent = made.error;
    if (!made?.id) return;
    panelNoteAfterOpening = made.readsPages ? t('settings-panel-imported-reads-pages') : t('settings-panel-imported');
    location.hash = `panels/${made.id}`;
  });
  row.append(text, pick);
  return row;
}

// The editor: one panel's name, icon, how it runs and code, as it was
// opened (panelShown), changed here till it's saved.
const codeAreas = ['html', 'css', 'js'].map((code) => /** @type {HTMLTextAreaElement} */ ($(`panel-${code}`)));
const codeEditors = new Map(); // 'html', 'css' or 'js' -> { view, host, extensions }, once made (makeCodeEditors)
/** @type {string|null} */
let panelShown = null; // its id
let panelChanged = false;
let panelNoteAfterOpening = ''; // (what to say once it's open: it was just imported)
/** @type {{ id: string, timer: number }|null} */
let deleteArmed = null; // Delete pressed once for panel `id`: pressed again in a moment, it deletes
$('panel-heading').textContent = t('settings-panel-heading');
$('panel-delete').textContent = t('settings-panel-delete');

/** (Delete as it was, not pressed: another panel opened, or the editor left.) */
function disarmDelete() {
  clearTimeout(deleteArmed?.timer);
  deleteArmed = null;
  $('panel-delete').textContent = t('settings-panel-delete');
}

// (The tab closing or reloading, or the browser restarting, with a panel's
// changes not saved: asked first, as leaving it here is.)
window.addEventListener('beforeunload', (event) => {
  if (panelChanged && panelShown) event.preventDefault();
});

/**
 * The editor on panel `id`: its name, icon, code and how it runs as they're
 * kept, nothing changed yet. Nothing if it's the one open already; one that
 * isn't there is said not to be found.
 *
 * @param {string} id
 */
async function openPanelEditor(id) {
  if (panelShown === id) return;
  disarmDelete();
  panelShown = id;
  panelChanged = false;
  $('panel-note').textContent = panelNoteAfterOpening;
  panelNoteAfterOpening = '';
  const panel = await settings.act('panel-get', { id }).catch(/** @returns {null} */ () => null);
  if (panelShown !== id) return;
  if (!panel) {
    $('panel-heading').textContent = t('settings-panel-not-found');
    return;
  }
  $('panel-heading').textContent = panel.title;
  $('panel-name').value = panel.title;
  $('panel-icon').value = panel.icon;
  makeCodeEditors();
  setCode('html', panel.html);
  setCode('css', panel.css);
  setCode('js', panel.js);
  $('panel-access').checked = panel.pageAccess;
  showRuns(panel.keepRunning);
  showCode('html');
}

/**
 * How the panel in the editor runs, as its choice shows it: kept running, or
 * like a tab, with what that means said under it.
 *
 * @param {boolean} keepRunning
 */
function showRuns(keepRunning) {
  for (const b of $('panel-runs').querySelectorAll('button'))
    b.setAttribute('aria-checked', String((b.dataset.value === 'running') === keepRunning));
  $('panel-runs-about').textContent = keepRunning
    ? t('settings-panel-runs-running-about')
    : t('settings-panel-runs-tab-about');
}

/**
 * The editor's `code` shown, its tab chosen, the other two hidden.
 *
 * @param {string} code 'html', 'css' or 'js'
 */
function showCode(code) {
  for (const tab of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.code-tabs button')))
    tab.setAttribute('aria-selected', String(tab.dataset.code === code));
  for (const area of codeAreas) area.hidden = codeEditors.size > 0 || area.dataset.code !== code;
  for (const [kind, { view, host }] of codeEditors) {
    host.hidden = kind !== code;
    if (kind === code) view.requestMeasure();
  }
}

/**
 * `text` as a panel's `code` ('html', 'css' or 'js'), as it opens: its
 * editor started afresh (nothing to undo), not a change of the user's.
 *
 * @param {string} code 'html', 'css' or 'js'
 * @param {string} text
 */
function setCode(code, text) {
  /** @type {HTMLTextAreaElement} */ ($(`panel-${code}`)).value = text;
  const editor = codeEditors.get(code);
  if (editor) editor.view.setState(CodeMirror.EditorState.create({ doc: text, extensions: editor.extensions }));
}

/**
 * The code, in CodeMirror (../vendor/codemirror.js), if it's there: each
 * kind highlighted, with line numbers, brackets closed and matched, find
 * and replace (Ctrl+F), and Tab indenting (Esc, then Tab, moves on). The
 * text areas behind hold what's written, as they do without it. Each in a
 * shadow root of its own, where CodeMirror's styles go in as stylesheets
 * made in script, which this page's rules (style-src 'self') let in, as
 * they don't the <style> it would put in the page.
 */
function makeCodeEditors() {
  const CM = window.CodeMirror;
  if (!CM || codeEditors.size) return;
  const t = CM.tags;
  const highlight = CM.HighlightStyle.define([
    {
      tag: [t.keyword, t.controlKeyword, t.operatorKeyword, t.modifier, t.definitionKeyword, t.moduleKeyword],
      color: 'var(--code-keyword)',
    },
    { tag: [t.string, t.special(t.string), t.regexp, t.url], color: 'var(--code-string)' },
    { tag: [t.number, t.bool, t.null, t.atom, t.unit, t.color], color: 'var(--code-number)' },
    { tag: [t.comment, t.lineComment, t.blockComment], color: 'var(--code-comment)', fontStyle: 'italic' },
    { tag: [t.tagName, t.typeName, t.className], color: 'var(--code-tag)' },
    { tag: [t.attributeName, t.propertyName], color: 'var(--code-attribute)' },
    { tag: [t.function(t.variableName), t.function(t.propertyName), t.labelName], color: 'var(--code-function)' },
    { tag: [t.punctuation, t.bracket, t.angleBracket, t.separator], color: 'var(--muted)' },
    { tag: t.invalid, color: 'var(--danger)' },
  ]);
  const theme = CM.EditorView.theme({
    '&': { height: '100%', fontSize: '13px', color: 'var(--text)', backgroundColor: 'transparent' },
    '&.cm-focused': { outline: 'none' },
    '.cm-scroller': {
      fontFamily: 'ui-monospace, "Cascadia Mono", Consolas, monospace',
      lineHeight: '1.55',
      padding: '6px 0',
    },
    '.cm-content': { caretColor: 'var(--text)' },
    '.cm-cursor, .cm-dropCursor': { borderLeftColor: 'var(--text)' },
    '.cm-gutters': { backgroundColor: 'transparent', color: 'var(--muted)', border: 'none' },
    '.cm-activeLine, .cm-activeLineGutter': { backgroundColor: 'var(--hover)' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection': {
      backgroundColor: 'var(--code-selection)',
    },
    '.cm-matchingBracket': { backgroundColor: 'var(--accent-soft)', outline: 'none' },
    '.cm-placeholder': { color: 'var(--muted)' },
    '.cm-tooltip, .cm-panels': { backgroundColor: 'var(--bg)', color: 'var(--text)', border: '1px solid var(--line)' },
    '.cm-panels-bottom': { borderTop: '1px solid var(--line)' },
    '.cm-textfield': {
      backgroundColor: 'var(--field)',
      color: 'var(--text)',
      border: '1px solid var(--line)',
      borderRadius: '6px',
    },
    '.cm-button': {
      backgroundImage: 'none',
      backgroundColor: 'var(--field)',
      color: 'var(--text)',
      border: '1px solid var(--line)',
      borderRadius: '6px',
    },
  });
  /** @type {Record<string, () => *>} */
  const languages = { html: () => CM.html(), css: () => CM.css(), js: () => CM.javascript() };
  for (const area of codeAreas) {
    const code = area.dataset.code;
    const extensions = [
      CM.basicSetup,
      CM.keymap.of([CM.indentWithTab]),
      languages[code](),
      CM.syntaxHighlighting(highlight),
      theme,
      CM.placeholder(area.placeholder),
      CM.EditorView.contentAttributes.of({ 'aria-label': area.getAttribute('aria-label') }),
      CM.EditorView.updateListener.of((/** @type {*} */ update) => {
        if (!update.docChanged) return;
        area.value = update.state.doc.toString();
        area.dispatchEvent(new Event('input'));
      }),
    ];
    const host = document.createElement('div');
    host.className = 'code-host';
    host.dataset.code = code;
    const shadow = host.attachShadow({ mode: 'open' });
    area.after(host);
    const view = new CM.EditorView({
      state: CM.EditorState.create({ doc: area.value, extensions }),
      parent: shadow,
      root: shadow,
    });
    codeEditors.set(code, { view, host, extensions });
  }
}

/** The panel in the editor changed and not saved yet: said so under it. */
function changedPanel() {
  panelChanged = true;
  $('panel-note').textContent = t('settings-not-saved');
}

/**
 * The panel in the editor saved as it's written there. Why it couldn't be is
 * said under it.
 *
 * @returns {Promise<boolean|undefined>} whether it was saved; undefined with no
 *   panel open
 */
async function savePanel() {
  if (!panelShown) return;
  const button = $('panel-save');
  button.disabled = true;
  const result = await settings
    .act('panel-save', {
      id: panelShown,
      title: $('panel-name').value,
      icon: $('panel-icon').value,
      keepRunning:
        /** @type {HTMLElement|null} */ ($('panel-runs').querySelector('[aria-checked="true"]'))?.dataset.value ===
        'running',
      pageAccess: $('panel-access').checked,
      html: $('panel-html').value,
      css: $('panel-css').value,
      js: $('panel-js').value,
    })
    .catch((error) => ({ error: String(error) }));
  button.disabled = false;
  if (result?.error) {
    $('panel-note').textContent = result.error;
    return false;
  }
  panelChanged = false;
  $('panel-heading').textContent = $('panel-name').value.trim() || t('settings-panel-default-name');
  $('panel-note').textContent = t('settings-panel-saved');
  return true;
}

for (const tab of /** @type {NodeListOf<HTMLElement>} */ (document.querySelectorAll('.code-tabs button')))
  tab.addEventListener('click', () => showCode(tab.dataset.code));
for (const input of [$('panel-name'), $('panel-icon'), ...codeAreas]) input.addEventListener('input', changedPanel);
$('panel-access').addEventListener('change', changedPanel);
for (const b of $('panel-runs').querySelectorAll('button')) {
  b.addEventListener('click', () => {
    showRuns(b.dataset.value === 'running');
    changedPanel();
  });
}
// In the code, Tab indents and Shift+Tab takes it back, unless Esc came
// first (then Tab moves on, as anywhere).
let codeEscaped = false;
for (const area of codeAreas) {
  area.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      codeEscaped = true;
      return;
    }
    const escaped = codeEscaped;
    codeEscaped = false;
    if (event.key !== 'Tab' || escaped || event.ctrlKey || event.altKey || event.metaKey) return;
    event.preventDefault();
    if (!event.shiftKey) {
      document.execCommand('insertText', false, '  ');
      return;
    }
    const start = area.value.lastIndexOf('\n', area.selectionStart - 1) + 1;
    const spaces = /^ {1,2}/.exec(area.value.slice(start))?.[0].length ?? 0;
    if (!spaces) return;
    area.setSelectionRange(start, start + spaces);
    document.execCommand('delete');
  });
}
document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 's' && (event.ctrlKey || event.metaKey) && !$('panel-editor').hidden) {
    event.preventDefault();
    savePanel();
  }
});
$('panel-save').addEventListener('click', savePanel);
$('panel-export').addEventListener('click', async () => {
  if (panelChanged && !(await savePanel())) return;
  if (!panelShown) return;
  const result = await settings.act('panel-export', { id: panelShown }).catch((error) => ({ error: String(error) }));
  if (result?.error) $('panel-note').textContent = result.error;
  else if (result?.ok) $('panel-note').textContent = t('settings-panel-exported');
});
$('panel-open').addEventListener('click', async () => {
  if (panelChanged) await savePanel();
  if (panelShown) settings.act('panel-open', { id: panelShown });
});
$('panel-delete').addEventListener('click', async () => {
  if (!panelShown) return;
  if (deleteArmed?.id !== panelShown) {
    disarmDelete();
    $('panel-delete').textContent = t('settings-panel-delete-confirm');
    deleteArmed = { id: panelShown, timer: setTimeout(disarmDelete, 4000) };
    return;
  }
  const { id } = deleteArmed;
  disarmDelete();
  const result = await settings.act('panel-delete', { id }).catch((error) => ({ error: String(error) }));
  if (result?.error) {
    $('panel-note').textContent = result.error;
    return;
  }
  panelChanged = false;
  location.hash = 'panels';
});
