// @ts-check
/**
 * @file
 * The settings page: Gaming mode's section (Gaming.sys.mjs), past what its
 * controls show (settings/controls.js): what it's doing now, with a button
 * to turn it on or off by hand; and its two lists of programs, by their
 * files' names (cs2.exe): those it always turns on for and those it never
 * does, each added to by typing a name or picking the file, and taken out
 * of.
 */

/**
 * Gaming mode's section from the state: what it's doing (and, while it's
 * on, whether it's making way now: the page may show beside a game), which
 * of its buttons shows, its efficiency mode's choice only with "Let the game
 * go first" on, its hard memory limit only with a memory limit, and its
 * lists of programs.
 */
function renderGaming() {
  const g = state.gaming;
  $('gaming-now').textContent = !g.on
    ? t('shell-gaming-off')
    : g.why === 'auto'
      ? t('shell-gaming-on-for', { program: g.program })
      : t('shell-gaming-on-by-hand');
  const detail = $('gaming-now-detail');
  detail.textContent = g.on
    ? t(g.active ? 'shell-gaming-active' : 'shell-gaming-paused')
    : g.auto
      ? t('shell-gaming-off-auto')
      : '';
  detail.hidden = !detail.textContent;
  $('gaming-turn-on').hidden = g.on || !g.available;
  $('gaming-turn-off').hidden = !g.on;
  $('gaming-windows-only').hidden = g.available;
  // (Linux gives no program's work on the graphics card a priority: GamingLinux.sys.mjs.)
  $('gaming-yield-gpu').hidden = navigator.platform.startsWith('Linux');
  /** @type {HTMLInputElement} */ (document.querySelector('[data-setting="gaming.efficiency"]')).disabled = !g.yieldCpu; // (it's how far "Let the game go first" goes)
  /** @type {HTMLInputElement} */ (document.querySelector('[data-setting="gaming.ramHard"]')).disabled = !g.ramLimit; // (there's no limit to hold it to)
  renderGamingList('games', g.games, 'settings-gaming-remove', 'settings-gaming-remove-label', 'gaming-remove-game');
  renderGamingList(
    'left',
    g.left,
    'settings-gaming-bring-back',
    'settings-gaming-bring-back-label',
    'gaming-bring-back',
  );
}

/**
 * One of gaming mode's lists of programs (`list`: 'games' or 'left'), each
 * program with a button that takes it out (`act`, with the button's text
 * and its label for a screen reader, which names the program).
 *
 * @param {string} list
 * @param {string[]} programs
 * @param {string} text the button's text's id
 * @param {string} label its label's id (taking $program)
 * @param {string} act what takes a program out (Settings.sys.mjs: act)
 */
function renderGamingList(list, programs, text, label, act) {
  const box = $(`gaming-${list}`);
  const key = JSON.stringify(programs);
  box.hidden = !programs.length;
  if (box.dataset.key === key) return;
  box.dataset.key = key;
  keepingFocus(box, () =>
    box.replaceChildren(
      ...programs.map((program) => {
        const item = el('li', 'kept-site');
        const out = el('button', 'button', t(text));
        out.type = 'button';
        out.dataset.key = `${list}:${program}`;
        out.setAttribute('aria-label', t(label, { program }));
        out.addEventListener('click', async () => {
          out.disabled = true;
          await settings.act(act, { program }).catch(() => {});
          out.disabled = false; // (still there if it couldn't be taken out)
          refresh().catch(() => render());
        });
        const name = el('span', 'path', program);
        name.dir = 'ltr';
        item.append(name, out);
        return item;
      }),
    ),
  );
}

// A program added to one of the lists: its file's name typed (with or
// without .exe; a whole path does too), or its file picked.
for (const form of [$('gaming-games-form'), $('gaming-left-form')]) {
  const list = form.dataset.list;
  const input = /** @type {HTMLInputElement} */ ($(`gaming-${list}-program`));
  const note = $(`gaming-${list}-note`);
  /**
   * What adding said: the list drawn again, or why it wasn't added.
   *
   * @param {{ ok?: boolean, error?: string, cancelled?: boolean }|null} result
   */
  const added = (result) => {
    if (result?.cancelled) return;
    markInvalid(input, !result?.ok);
    note.textContent = result?.ok ? '' : (result?.error ?? t('settings-gaming-not-a-program'));
    if (!result?.ok) return;
    input.value = '';
    refresh().catch(() => render());
  };
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const program = input.value.trim();
    if (!program) return input.focus();
    added(await settings.act('gaming-add-program', { list, program }).catch(/** @returns {null} */ () => null));
  });
  $(`gaming-${list}-choose`).addEventListener('click', async () =>
    added(await settings.act('gaming-pick-program', { list }).catch(/** @returns {null} */ () => null)),
  );
  input.addEventListener('input', () => {
    input.removeAttribute('aria-invalid');
    note.textContent = '';
  });
}
