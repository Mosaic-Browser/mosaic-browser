// @ts-check
/**
 * @file
 * The settings page: the AI agents' section (Agents.sys.mjs), past what its
 * controls show (settings/controls.js): the port they connect to; the agents
 * let in, each with how much it may do, when it was last here, and a new key
 * or none; one added; and how to connect it, which has its key, shown that
 * once.
 */

/** The words for each access, and for what it lets an agent do past the one before. @type {Record<string, { name: string, about: string }>} */
const ACCESS_WORDS = {
  look: { name: 'settings-agents-access-look', about: 'settings-agents-access-look-about' },
  browse: { name: 'settings-agents-access-browse', about: 'settings-agents-access-browse-about' },
  full: { name: 'settings-agents-access-full', about: 'settings-agents-access-full-about' },
};

/** How to connect the agent just added, or given a new key (its key in it); null: nothing to show. @type {AgentConnection|null} */
let connecting = null;

/**
 * The section from the state: the port, and what's wrong with it if
 * something is; the agents; and how to connect one, while that shows.
 */
function renderAgents() {
  const agents = state.agents;
  /** @type {HTMLInputElement} */ (document.querySelector('[data-setting="agents.paused"]')).disabled = !agents.on;
  const port = $('agents-port');
  if (document.activeElement !== port) port.value = String(agents.port);
  $('agents-port-about').textContent = t('settings-agents-port-about', { url: `\u2066${agents.url}\u2069` });
  $('agents-port-taken').hidden = !agents.problem;
  for (const id of ['agents-list', 'agents-form', 'agents-list-name']) $(id).hidden = !agents.on;
  // (Not again for each time one's been here: only what shows counts.)
  const list = $('agents-list');
  const key = JSON.stringify([agents.list.map((agent) => ({ ...agent, usedAt: agent.usedAt && ago(agent.usedAt) }))]);
  if (list.dataset.key !== key) {
    list.dataset.key = key;
    keepingFocus(list, () => list.replaceChildren(...agents.list.map(agentCard)));
  }
  if (!agents.on || !agents.list.some((agent) => agent.id === connecting?.id)) connecting = null;
  renderConnecting();
}

/**
 * An agent, as a card: its name, when it was last here, a new key and
 * removing it; how much it may do; and whether it has only its own tabs.
 *
 * @param {ShownAgent} agent
 * @returns {HTMLElement}
 */
function agentCard(agent) {
  const card = el('div', 'card agent');
  const nameId = `agent-${agent.id}-name`;
  /**
   * A row of it.
   *
   * @param {'div'|'label'} tag
   * @param {string} name
   * @param {string} about
   * @returns {HTMLElement}
   */
  const row = (tag, name, about) => {
    const line = el(tag, 'row');
    const text = el('div', 'text');
    text.append(el('div', 'name', name), el('div', 'about', about));
    line.append(text);
    return line;
  };
  /**
   * A button of it, named for a screen reader with the agent's name after.
   *
   * @param {string} what
   * @param {string} text
   * @param {() => Promise<void>} act
   * @returns {HTMLButtonElement}
   */
  const button = (what, text, act) => {
    const made = el('button', 'button', text);
    made.type = 'button';
    made.id = `agent-${agent.id}-${what}`;
    made.dataset.key = `${agent.id}:${what}`;
    made.setAttribute('aria-labelledby', `${made.id} ${nameId}`);
    made.addEventListener('click', async () => {
      made.disabled = true;
      await act().catch(() => {});
      made.disabled = false;
      refresh().catch(() => render());
    });
    return made;
  };

  const head = row(
    'div',
    agent.name,
    agent.usedAt ? t('settings-agents-used', { when: ago(agent.usedAt) }) : t('settings-agents-never-used'),
  );
  const name = /** @type {HTMLElement} */ (head.querySelector('.name'));
  name.id = nameId;
  name.classList.add('strong');
  name.dir = 'auto';
  head.append(
    button('key', t('settings-agents-new-key'), async () =>
      showConnecting(await settings.act('agent-new-key', { id: agent.id })),
    ),
    button('remove', t('settings-gaming-remove'), async () => {
      await settings.act('agent-remove', { id: agent.id });
    }),
  );

  // (Each lets it do what the ones before do too: all of it's said, a line each.)
  const access = row('div', t('settings-agents-access'), '');
  const levels = Object.keys(ACCESS_WORDS);
  for (const level of levels.slice(0, levels.indexOf(agent.access) + 1))
    access.querySelector('.about').append(el('div', '', t(ACCESS_WORDS[level].about)));
  const choice = el('select', 'select');
  choice.dataset.key = `${agent.id}:access`;
  const accessName = /** @type {HTMLElement} */ (access.querySelector('.name'));
  accessName.id = `agent-${agent.id}-access`;
  choice.setAttribute('aria-labelledby', `${accessName.id} ${nameId}`);
  for (const [value, words] of Object.entries(ACCESS_WORDS)) choice.append(new Option(t(words.name), value));
  choice.value = agent.access;
  choice.addEventListener('change', () => settings.act('agent-update', { id: agent.id, access: choice.value }));
  access.append(choice);

  const own = row('label', t('settings-agents-own-tabs'), t('settings-agents-own-tabs-about'));
  const only = el('input', 'toggle');
  only.type = 'checkbox';
  only.checked = agent.ownTabs;
  only.dataset.key = `${agent.id}:own`;
  only.addEventListener('change', () => settings.act('agent-update', { id: agent.id, ownTabs: only.checked }));
  own.append(only);

  card.append(head, access, own);
  return card;
}

/**
 * Shows how to connect an agent, just added or given a new key, and goes to it.
 *
 * @param {AgentConnection|null} connection null: it wasn't
 */
async function showConnecting(connection) {
  connecting = connection;
  await refresh().catch(() => render());
  if (!connecting) return;
  $('agents-connect').scrollIntoView();
  $('agents-connect-name').focus({ preventScroll: true });
}

/** How to connect the agent just added, for each kind of program; or nothing. */
function renderConnecting() {
  const box = $('agents-connect');
  box.hidden = !connecting;
  if (!connecting) {
    for (const code of box.querySelectorAll('code')) code.textContent = ''; // (its key's in them)
    return;
  }
  $('agents-connect-name').textContent = t('settings-agents-connect', { agent: connecting.name });
  $('agents-claude-code').textContent = connecting.claudeCode;
  $('agents-claude-desktop').textContent = connecting.claudeDesktop;
  $('agents-other').textContent = connecting.json;
  $('agents-claude-desktop-block').hidden = !state.agents.windows;
}

for (const button of /** @type {NodeListOf<HTMLButtonElement>} */ (document.querySelectorAll('[data-copies]'))) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($(button.dataset.copies).textContent);
    } catch (error) {
      return console.error("Mosaic Browser: how to connect an agent wasn't copied", error);
    }
    button.textContent = t('settings-agents-copied');
    setTimeout(() => (button.textContent = t('settings-agents-copy')), 2000);
    return undefined;
  });
}

$('agents-connect-done').addEventListener('click', () => {
  connecting = null;
  renderConnecting();
  $('agents-new-name').focus();
});

$('agents-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const input = $('agents-new-name');
  const name = input.value.trim();
  if (!name) return input.focus();
  const added = await settings.act('agent-add', { name }).catch(/** @returns {null} */ () => null);
  if (!added) return undefined;
  input.value = '';
  return showConnecting(added);
});

$('agents-port').addEventListener('change', () => {
  const port = $('agents-port');
  if (port.checkValidity()) settings.set('agents.port', Number(port.value));
});
